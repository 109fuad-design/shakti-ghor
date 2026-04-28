import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession, hashPassword, canManageUsers, canAddAdmin } from '@/lib/auth';

export async function GET() {
  const session = await getSession();
  if (!session || !canManageUsers(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const db = getDb();
  const result = await db.execute('SELECT id, email, name, role, createdAt FROM "AdminUser" ORDER BY createdAt DESC');
  return NextResponse.json(result.rows);
}

// Handles all write operations via action field
export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !canManageUsers(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const action = body.action || 'create';

    if (action === 'create') {
      const { email, password, name, role } = body;
      if (!email || !password || !name || !role) {
        return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
      }
      if ((role === 'super_admin' || role === 'admin') && !canAddAdmin(session.role)) {
        return NextResponse.json({ error: 'Only Super Admin can add admin roles' }, { status: 403 });
      }

      const db = getDb();
      const existing = await db.execute({
        sql: 'SELECT id FROM "AdminUser" WHERE email = ?',
        args: [email.toLowerCase().trim()],
      });
      if (existing.rows.length > 0) {
        return NextResponse.json({ error: 'This email already exists' }, { status: 409 });
      }

      const id = 'usr_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
      const passwordHash = await hashPassword(password);
      const now = new Date().toISOString();

      await db.execute({
        sql: `INSERT INTO "AdminUser" (id, email, passwordHash, name, role, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [id, email.toLowerCase().trim(), passwordHash, name, role, now, now],
      });
      return NextResponse.json({ success: true, id });
    }

    if (action === 'delete') {
      const { id } = body;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
      if (id === session.id) return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });

      const db = getDb();
      await db.execute({ sql: 'DELETE FROM "AdminUser" WHERE id = ?', args: [id] });
      return NextResponse.json({ success: true });
    }

    if (action === 'update_role') {
      const { id, role } = body;
      if (!id || !role) return NextResponse.json({ error: 'ID and role required' }, { status: 400 });
      if (id === session.id) return NextResponse.json({ error: 'Cannot change your own role' }, { status: 400 });

      const validRoles = ['super_admin', 'admin', 'editor', 'moderator'];
      if (!validRoles.includes(role)) return NextResponse.json({ error: 'Invalid role' }, { status: 400 });

      const db = getDb();
      const now = new Date().toISOString();
      await db.execute({
        sql: 'UPDATE "AdminUser" SET role = ?, updatedAt = ? WHERE id = ?',
        args: [role, now, id],
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Users API error:', error);
    return NextResponse.json({ error: 'Server error: ' + String(error) }, { status: 500 });
  }
}
