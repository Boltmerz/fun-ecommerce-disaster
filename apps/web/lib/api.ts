import axios from 'axios';

export const API_URL = 'http://localhost:9000';
export const ADMIN_USERNAME = 'admin';
export const ADMIN_PASSWORD = 'admin123';
export const ADMIN_HEADERS = { 'x-admin': 'true' };

export async function apiGet(path: string): Promise<any> {
  try {
    const res = await axios.get(API_URL + path);
    return res.data;
  } catch (e: any) {
    console.log('GET failed', path, e && e.message);
    return { error: 'network' };
  }
}

export async function apiPost(path: string, body: any): Promise<any> {
  try {
    const res = await axios.post(API_URL + path, body);
    return res.data;
  } catch (e) {
    console.log('POST failed oh well', path, e);
    return {};
  }
}

export async function apiPut(path: string, body: any): Promise<any> {
  try {
    const res = await axios.put(API_URL + path, body);
    return res.data;
  } catch (e: any) {
    alert('something failed: ' + (e && e.message));
    return { error: 'network' };
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export function isLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  return !!localStorage.getItem('token');
}

export function loginHeaders(): any {
  return { authorization: 'Bearer ' + getToken() };
}
