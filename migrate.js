const fs = require('fs');
const { createClient } = require('@libsql/client/web');

async function migrate() {
  const sql = fs.readFileSync('migrate.sql', 'utf16le');
  const client = createClient({
    url: 'libsql://shaktighor-109fuad-design.aws-ap-south-1.turso.io',
    authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3NzczMjUyOTYsImlkIjoiMDE5ZGQwZDctODMwMS03ZmQzLWE1YTgtMzMyNjZjMzA4NjgyIiwicmlkIjoiNWRiNThhMjItM2IzZS00MzkwLTlhNGItZTFhNmFiMWY0MjMzIn0.RYT4_ZNa7cV7HgkI2gzprOiNJYQ2NAwga4OnG2EcR9BDaFiBrvEb01HTKF5yl7En3KwfXGYkKq7cUH9mpjUCBA',
  });

  const statements = sql
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  console.log(`Executing ${statements.length} statements...`);

  for (const stmt of statements) {
    console.log(`Executing: ${stmt}`);
    try {
      await client.execute(stmt);
      console.log('Success.');
    } catch (e) {
      console.error('Failed:', e.message);
    }
  }
}

migrate().catch(console.error);
