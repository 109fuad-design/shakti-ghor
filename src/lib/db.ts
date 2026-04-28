import { createClient } from '@libsql/client/web';

const DB_URL = process.env.DATABASE_URL || '';
const AUTH_TOKEN = process.env.TURSO_AUTH_TOKEN || '';

export function getDb() {
  if (!DB_URL) {
    throw new Error(`DATABASE_URL is not set. Value: "${DB_URL}"`);
  }
  return createClient({
    url: DB_URL,
    authToken: AUTH_TOKEN,
  });
}
