import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const phone = searchParams.get('phone');
    const withCounts = searchParams.get('counts');

    const db = getDb();

    // If counts requested, return status counts
    if (withCounts === '1') {
      const countResult = await db.execute(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN status = 'Processing' THEN 1 ELSE 0 END) as processing,
          SUM(CASE WHEN status = 'Confirmed' THEN 1 ELSE 0 END) as confirmed,
          SUM(CASE WHEN status = 'Called' THEN 1 ELSE 0 END) as called,
          SUM(CASE WHEN status = 'Phone Off' THEN 1 ELSE 0 END) as phone_off,
          SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed,
          SUM(CASE WHEN status = 'Returned' THEN 1 ELSE 0 END) as returned,
          SUM(CASE WHEN status = 'Incomplete' THEN 1 ELSE 0 END) as incomplete,
          SUM(CASE WHEN status = 'Cancelled' THEN 1 ELSE 0 END) as cancelled,
          SUM(CASE WHEN courierStatus = 'Courier Entry Done' THEN 1 ELSE 0 END) as courier_entry,
          SUM(CASE WHEN courierStatus = 'Delivered' THEN 1 ELSE 0 END) as delivered,
          SUM(CASE WHEN courierStatus = 'Confirmed by Funds' THEN 1 ELSE 0 END) as confirmed_funds
        FROM "Order"
      `);
      const counts = countResult.rows[0] || {};
      // Also fetch orders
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

      const result = await db.execute({ sql, args });
      return NextResponse.json({ orders: result.rows, counts });
    }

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

    const result = await db.execute({ sql, args });

    return NextResponse.json(result.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// Handles all write operations: update_status, delete, create, edit, update_courier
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

    // Update courier status
    if (action === 'update_courier') {
      const { id, courierStatus } = body;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      await db.execute({
        sql: 'UPDATE "Order" SET courierStatus = ?, updatedAt = ? WHERE id = ?',
        args: [courierStatus || null, now, id],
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
      const { name, phone, address, quantity, total, status: orderStatus, source } = body;
      if (!name || !phone || !address) {
        return NextResponse.json({ error: 'Name, phone, and address required' }, { status: 400 });
      }

      const id = 'ord_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 6);
      const qty = quantity || 1;
      const orderTotal = total || qty * 699;

      await db.execute({
        sql: `INSERT INTO "Order" (id, name, phone, address, quantity, total, status, fraudScore, fraudReason, ipAddress, source, courierStatus, productId, productName, createdAt, updatedAt)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [id, name, phone, address, qty, orderTotal, orderStatus || 'Confirmed', 0, 'Admin Created', 'admin-panel', source || 'Admin', null, null, null, now, now],
      });
      return NextResponse.json({ success: true, id });
    }

    // Edit existing order details
    if (action === 'edit') {
      const { id, name, phone, address, quantity, total, status: orderStatus, source, courierStatus } = body;
      if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

      const updates: string[] = [];
      const updateArgs: any[] = [];

      if (name !== undefined) { updates.push('name = ?'); updateArgs.push(name); }
      if (phone !== undefined) { updates.push('phone = ?'); updateArgs.push(phone); }
      if (address !== undefined) { updates.push('address = ?'); updateArgs.push(address); }
      if (quantity !== undefined) { updates.push('quantity = ?'); updateArgs.push(quantity); }
      if (total !== undefined) { updates.push('total = ?'); updateArgs.push(total); }
      if (orderStatus !== undefined) { updates.push('status = ?'); updateArgs.push(orderStatus); }
      if (source !== undefined) { updates.push('source = ?'); updateArgs.push(source); }
      if (courierStatus !== undefined) { updates.push('courierStatus = ?'); updateArgs.push(courierStatus); }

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
