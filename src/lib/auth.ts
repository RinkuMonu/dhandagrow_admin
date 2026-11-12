import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { AUTH_COOKIE_NAME, JWT_SECRET } from './constants';

export { AUTH_COOKIE_NAME };

export interface TokenPayload {
  id: string;
  email: string;
  name: string;
  role: string;
  requires2FA?: boolean;
  [key: string]: unknown;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminToken(payload: TokenPayload, expiresIn: string = '24h'): Promise<string> {
  const jwt = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(JWT_SECRET);
  return jwt;
}

export async function verifyAdminToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as TokenPayload;
  } catch {
    return null;
  }
}
