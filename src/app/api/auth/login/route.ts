import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifyPassword, createToken, setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'ইমেইল এবং পাসওয়ার্ড দিন' }, { status: 400 });
    }

    const db = getDb();
    const result = await db.execute({
      sql: 'SELECT * FROM "AdminUser" WHERE email = ?',
      args: [email.toLowerCase().trim()],
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'ভুল ইমেইল বা পাসওয়ার্ড' }, { status: 401 });
    }

    const user = result.rows[0];
    const valid = await verifyPassword(password, user.passwordHash as string);

    if (!valid) {
      return NextResponse.json({ error: 'ভুল ইমেইল বা পাসওয়ার্ড' }, { status: 401 });
    }

    const token = await createToken({
      id: user.id as string,
      email: user.email as string,
      name: user.name as string,
      role: user.role as 'super_admin' | 'admin' | 'editor' | 'moderator',
    });

    await setSessionCookie(token);

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
