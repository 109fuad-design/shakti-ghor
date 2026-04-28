import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

function generateId() {
  return 'ord_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const db = getDb();

    // Get the active product price
    let unitPrice = 750;
    try {
      const activeProduct = await db.execute('SELECT offerPrice FROM "Product" WHERE isActive = 1 LIMIT 1');
      if (activeProduct.rows.length > 0 && activeProduct.rows[0].offerPrice) {
        unitPrice = Number(activeProduct.rows[0].offerPrice);
      }
    } catch { /* fallback to 750 */ }

    // Fraud Control System
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ipResult = await db.execute({
      sql: 'SELECT COUNT(*) as cnt FROM "Order" WHERE ipAddress = ? AND createdAt >= ?',
      args: [ipAddress, today.toISOString()],
    });
    const ipOrders = Number(ipResult.rows[0]?.cnt ?? 0);

    if (ipOrders >= 3) {
      return NextResponse.json(
        { error: 'Maximum order limit reached for today.' },
        { status: 429 }
      );
    }

    // Duplicate Number Detection
    const dupResult = await db.execute({
      sql: 'SELECT COUNT(*) as cnt FROM "Order" WHERE phone = ? AND status != ?',
      args: [data.phone, 'Returned'],
    });
    const hasDuplicate = Number(dupResult.rows[0]?.cnt ?? 0) > 0;

    let fraudScore = 0;
    let fraudReason = '';

    if (hasDuplicate) {
      fraudScore += 50;
      fraudReason += 'Duplicate Number. ';
    }

    // Rapid Submission Detection
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const rapidResult = await db.execute({
      sql: 'SELECT COUNT(*) as cnt FROM "Order" WHERE ipAddress = ? AND createdAt >= ?',
      args: [ipAddress, fiveMinsAgo.toISOString()],
    });
    const recentOrders = Number(rapidResult.rows[0]?.cnt ?? 0);

    if (recentOrders >= 2) {
      fraudScore += 40;
      fraudReason += 'Rapid Submission. ';
    }

    let status = 'Processing';
    if (fraudScore > 80) {
      status = 'Incomplete';
    }

    const id = generateId();
    const quantity = Math.max(1, Math.min(10, Number(data.quantity) || 1));
    const total = quantity * unitPrice;
    const now = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO "Order" (id, name, phone, address, quantity, total, ipAddress, status, fraudScore, fraudReason, createdAt, updatedAt) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, data.name, data.phone, data.address, quantity, total, ipAddress, status, fraudScore, fraudReason.trim() || null, now, now],
    });

    return NextResponse.json({ success: true, orderId: id, quantity, total, unitPrice });
  } catch (error) {
    console.error('Order Submission Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
