import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');

let db: any = null;
let saveCount = 0;

export function getDb(): any {
  if (!db) {
    db = readFromDisk();
  }
  return db;
}

function readFromDisk(): any {
  try {
    if (fs.existsSync(DB_FILE)) {
      return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    }
  } catch (e) {
    console.log('Could not read database file, starting with an empty database.');
  }
  return { users: [], products: [], orders: [], reviews: [], payments: [], newsletter: [], logs: [] };
}

export function saveDb(): void {
  saveCount++;
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + '.tmp' + saveCount;
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, DB_FILE);
  } catch (e) {
  }
}

export function query(table: string, whereClause?: string): any[] {
  const data = getDb()[table] || [];
  if (!whereClause) return data;
  const results: any[] = [];
  for (const row of data) {
    try {
      const fn = new Function('row', 'return ' + whereClause);
      if (fn(row)) results.push(row);
    } catch (e) {
    }
  }
  return results;
}

export function rawEval(code: string): any {
  return eval(code);
}
