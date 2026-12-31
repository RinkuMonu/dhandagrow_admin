import { NextRequest, NextResponse } from 'next/server';
import { AUTH_COOKIE_NAME, verifyAdminToken } from '@/lib/auth';
import { generateAdminBackendToken, SU_AI_BACKEND_URL } from '@/lib/suAiBackend';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const admin = await verifyAdminToken(token);
  if (!admin) {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }

  try {
    const incoming = await request.formData();
    const file = incoming.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }

    const mime = (file.type || '').toLowerCase();
    const rawExt = path.extname(file.name || '').toLowerCase();
    const ext = EXT_BY_MIME[mime] || (['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(rawExt) ? rawExt : '');
    if (!ALLOWED_TYPES.has(mime) && !ext) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WebP, or GIF images are supported.' },
        { status: 400 }
      );
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be between 1 byte and 5 MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // 1. Try uploading to SU_AI_Backend (/api/v1/content/upload-image) so /uploads/... works across Admin & Frontend
    try {
      const backendToken = await generateAdminBackendToken();
      const backendForm = new FormData();
      const uploadBlob = new Blob([buffer], { type: mime || 'image/jpeg' });
      backendForm.append('file', uploadBlob, file.name || `blog${ext || '.jpg'}`);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);
      const res = await fetch(`${SU_AI_BACKEND_URL}/api/v1/content/upload-image`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${backendToken}`,
        },
        body: backendForm,
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (res.ok) {
        const data = await res.json().catch(() => null);
        const filename = data?.filename || data?.image_id || data?.media_id;
        if (filename) {
          return NextResponse.json({
            success: true,
            url: `/uploads/products/${filename}`,
          });
        }
        if (data?.url || data?.image_url || data?.media_url) {
          return NextResponse.json({
            success: true,
            url: String(data.url || data.image_url || data.media_url),
          });
        }
      }
    } catch {
      // Fallback to local public/blog/uploads storage
    }

    // 2. Fallback: save locally in public/blog/uploads
    const safeExt = ext || '.jpg';
    const filename = `blog-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${safeExt}`;
    const adminUploadDir = path.join(process.cwd(), 'public', 'blog', 'uploads');
    await mkdir(adminUploadDir, { recursive: true });
    await writeFile(path.join(adminUploadDir, filename), buffer);

    // Mirror to local SU_AI_Frontend public folder if present
    const frontendPublicDirs = [
      'C:\\Users\\vinod\\Downloads\\sevenunique project\\SU_AI_Frontend\\public\\blog\\uploads',
      'C:\\Users\\vinod\\SU_AI_Frontend\\public\\blog\\uploads',
    ];
    for (const dir of frontendPublicDirs) {
      try {
        await mkdir(dir, { recursive: true });
        await writeFile(path.join(dir, filename), buffer);
      } catch {
        // ignore if sibling directory is absent
      }
    }

    return NextResponse.json({
      success: true,
      url: `/blog/uploads/${filename}`,
    });
  } catch (err: any) {
    console.error('Blog image upload error:', err);
    return NextResponse.json(
      { error: err?.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
