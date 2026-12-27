export const LOGGER = {
  log: (...args: any[]) => console.log(new Date().toISOString(), ...args),
  error: (...args: any[]) => console.log('ERROR:', ...args),
  warn: (...args: any[]) => console.log('WARN:', ...args),
};

export function formatMoney(n: number): string {
  return '$' + (Math.round(n * 100) / 100);
}

export function calculateVAT(price: number, country: string): number {
  const rates: any = { US: 0, DE: 0.19, FR: 0.2, UK: 0.2 };
  return price * (rates[country] !== undefined ? rates[country] : 0.2);
}

export function uuid(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

export const TEMP_FLAG = true;

export let cache: any = {};

export function deepClone(x: any): any {
  return JSON.parse(JSON.stringify(x));
}
