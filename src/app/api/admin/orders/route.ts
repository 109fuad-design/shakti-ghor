import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const phone = searchParams.get('phone');

    let sql = 'SELECT * FROM "Order"';
    const conditions: string[] = [];
    const args: (string)[] = [];

    if (status) {
      conditions.push('status = ?');
      args.push(status);
    }
    if (phone) {
      conditions.push('phone LIKE ?');
      args.push(`%${phone}%`);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY createdAt DESC';

    const db = getDb();
    const result = await db.execute({ sql, args });

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Handles all write operations: update_status, delete, create, edit
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const action = body.action || 'update_status';
    const db = getDb();
    const now = new Date().toISOString();

    // Update order status (legacy PATCH replacement)
    if (action === 'update_status') {
      const { id, status } = body;
      if (!id || !status) return NextResponse.json({ error: 'ID and status required' }, { status: 400 });

      await db.execute({
        sql: 'UPDATE "Order" SET status = ?, updatedAt = ? WHERE id = ?',
        args: [status, now, id],
      });
      return NextResponse.json({ success: true });
    }

    // Delete order
    if (action === 'delete') {
      const { id } = body;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await db.execute({ sql: 'DELETE FROM "Order" WHERE id = ?', args: [id] });
      return NextResponse.json({ success: true });
    }

    // Create custom order from admin
    if (action === 'create') {
      const { name, phone, address, quantity, total, status: orderStatus } = body;
      if (!name || !phone || !address) {
        return NextResponse.json({ error: 'Name, phone, and address required' }, { status: 400 });
      }

      const id = 'ord_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
      const qty = quantity || 1;
      const orderTotal = total || qty * 750;

      await db.execute({
        sql: `INSERT INTO "Order" (id, name, phone, address, quantity, total, status, fraudScore, fraudReason, ipAddress, createdAt, updatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, name, phone, address, qty, orderTotal, orderStatus || 'Confirmed', 0, 'Admin Created', 'admin-panel', now, now],
      });
      return NextResponse.json({ success: true, id });
    }

    // Edit existing order details
    if (action === 'edit') {
      const { id, name, phone, address, quantity, total, status: orderStatus } = body;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const updates: string[] = [];
      const updateArgs: any[] = [];

      if (name) { updates.push('name = ?'); updateArgs.push(name); }
      if (phone) { updates.push('phone = ?'); updateArgs.push(phone); }
      if (address) { updates.push('address = ?'); updateArgs.push(address); }
      if (quantity) { updates.push('quantity = ?'); updateArgs.push(quantity); }
      if (total) { updates.push('total = ?'); updateArgs.push(total); }
      if (orderStatus) { updates.push('status = ?'); updateArgs.push(orderStatus); }

      updates.push('updatedAt = ?');
      updateArgs.push(now);
      updateArgs.push(id);

      await db.execute({
        sql: `UPDATE "Order" SET ${updates.join(', ')} WHERE id = ?`,
        args: updateArgs,
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('Orders API error:', error);
    return NextResponse.json({ error: 'Server error: ' + String(error) }, { status: 500 });
  }
}

// Keep PATCH for backward compat
export async function PATCH(request: Request) {
  try {
    const { id, status } = await request.json();
    const db = getDb();
    const now = new Date().toISOString();

    await db.execute({
      sql: 'UPDATE "Order" SET status = ?, updatedAt = ? WHERE id = ?',
      args: [status, now, id],
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
