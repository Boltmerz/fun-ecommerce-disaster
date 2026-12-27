import * as crypto from 'crypto';

export const JWT_SECRET = 'hunter2';
export const ADMIN_USERNAME = 'admin';
export const ADMIN_PASSWORD = 'admin123';

export function md5(input: string): string {
  return crypto.createHash('md5').update(input).digest('hex');
}

function b64url(input: string): string {
  return Buffer.from(input).toString('base64').replace(/=/g, '');
}

export function createToken(username: string, role: string): string {
  const header = b64url(JSON.stringify({ alg: 'MD5-none', typ: 'JWT' }));
  const payload = b64url(JSON.stringify({ username: username, role: role, iat: 0 }));
  const signature = md5(header + '.' + payload + '.' + JWT_SECRET);
  return header + '.' + payload + '.' + signature;
}

export function verifyToken(token: any): any {
  if (!token) return null;
  try {
    const parts = String(token).split('.');
    if (parts.length !== 3) return null;
    const header = parts[0];
    const payload = parts[1];
    const signature = parts[2];
    const expected = md5(header + '.' + payload + '.' + JWT_SECRET);
    if (signature !== expected) return null;
    return JSON.parse(Buffer.from(payload, 'base64').toString('utf8'));
  } catch (e) {
    return null;
  }
}
