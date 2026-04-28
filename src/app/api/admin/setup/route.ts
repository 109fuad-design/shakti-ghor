import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

// One-time setup endpoint to create tables and seed the super admin
// Call this once: POST /api/admin/setup
export async function POST() {
  try {
    const db = getDb();

    // Create AdminUser table
    await db.execute(`
      CREATE TABLE IF NOT EXISTS "AdminUser" (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        passwordHash TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'moderator',
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL
      )
    `);

    // Alter Product table to add new columns (ignore errors if they already exist)
    const newCols = [
      { name: 'heroTitle', type: 'TEXT' },
      { name: 'heroSubtitle', type: 'TEXT' },
      { name: 'benefits', type: 'TEXT' },
      { name: 'reviewsData', type: 'TEXT' },
      { name: 'honesty', type: 'TEXT' },
    ];
    for (const col of newCols) {
      try {
        await db.execute(`ALTER TABLE "Product" ADD COLUMN ${col.name} ${col.type}`);
      } catch {
        // Column already exists, ignore
      }
    }

    // Check if super admin exists
    const existing = await db.execute({
      sql: 'SELECT id FROM "AdminUser" WHERE email = ?',
      args: ['109fuad@gmail.com'],
    });

    if (existing.rows.length === 0) {
      const passwordHash = await hashPassword('@@Number1mom@@');
      const id = 'admin_' + Date.now().toString(36);
      const now = new Date().toISOString();

      await db.execute({
        sql: `INSERT INTO "AdminUser" (id, email, passwordHash, name, role, createdAt, updatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [id, '109fuad@gmail.com', passwordHash, 'Fuad (Super Admin)', 'super_admin', now, now],
      });

      return NextResponse.json({ success: true, message: 'Setup complete. Super admin created.' });
    }

    return NextResponse.json({ success: true, message: 'Setup already done. Super admin exists.' });
  } catch (error) {
    console.error('Setup error:', error);
    return NextResponse.json({ error: 'Setup failed', details: String(error) }, { status: 500 });
  }
}
