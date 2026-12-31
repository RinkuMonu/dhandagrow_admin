'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Globe, ArrowLeft, Loader2 } from 'lucide-react';
import { GeneratedWebsiteRenderer, GeneratedWebsiteData } from '@/components/GeneratedWebsiteRenderer';

export default function StandaloneSitePreviewPage() {
  const params = useParams();
  const siteId = String(params?.id || '');
  const [siteData, setSiteData] = useState<GeneratedWebsiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/admin/website-builder?id=${encodeURIComponent(siteId)}`);
        const json = await res.json();
        if (!res.ok || !json?.site) {
          throw new Error(json?.error || 'Website project not found');
        }
        if (active) setSiteData(json.site);
      } catch (err: any) {
        if (active) setError(err?.message || 'Failed to load generated website');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [siteId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#060c1d] text-white gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        <p className="text-xs text-slate-300">Loading generated storefront from database...</p>
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#060c1d] text-slate-900 dark:text-white p-6 text-center gap-3">
        <Globe className="w-10 h-10 text-purple-500" />
        <h1 className="text-lg font-bold">Storefront Preview Unavailable</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md">{error}</p>
        <Link
          href="/dashboard/website-builder"
          className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Website Builder
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Thin Admin Preview Ribbon */}
      <div className="bg-slate-900 text-white px-4 py-2 flex items-center justify-between text-xs border-b border-white/10">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/website-builder"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition text-[11px]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Admin Panel
          </Link>
          <span className="font-semibold truncate">{siteData.business_name}</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] uppercase bg-purple-500/25 text-purple-200 border border-purple-400/30">
            {siteData.status || 'draft'}
          </span>
        </div>
        <span className="text-[11px] text-slate-400 hidden sm:inline">
          Live Preview • {siteData.pages?.length || 0} Generated Pages
        </span>
      </div>

      <div className="flex-1">
        <GeneratedWebsiteRenderer siteData={siteData} />
      </div>
    </div>
  );
}
