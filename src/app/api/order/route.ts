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

    // Determine source from referrer or UTM params
    let source = data.source || null;
    const referer = request.headers.get('referer') || '';
    if (!source) {
      const url = new URL(request.url);
      const utmSource = url.searchParams.get('utm_source');
      if (utmSource) {
        source = utmSource;
      } else if (referer.includes('facebook.com') || referer.includes('fb.com')) {
        source = 'Facebook';
      } else if (referer.includes('google.com')) {
        source = 'Google';
      } else {
        source = 'Direct';
      }
    }

    // Check for incomplete fields — auto-set Incomplete status
    const isIncomplete = !data.name?.trim() || !data.phone?.trim() || !data.address?.trim();

    // Get the active product for pricing
    let unitPrice = 699;
    let productId: string | null = null;
    let productName: string | null = null;
    let pricingTiers: any[] = [];

    try {
      const activeProduct = await db.execute('SELECT id, name, offerPrice, pricingTiers FROM "Product" WHERE isActive = 1 LIMIT 1');
      if (activeProduct.rows.length > 0) {
        const ap = activeProduct.rows[0];
        productId = ap.id as string;
        productName = ap.name as string;
        unitPrice = Number(ap.offerPrice) || 699;
        pricingTiers = ap.pricingTiers ? JSON.parse(ap.pricingTiers as string) : [];
      }
    } catch { /* fallback to defaults */ }

    // If a specific pricing tier was selected, use that price
    const selectedTierIndex = data.selectedTier ?? null;
    const quantity = Math.max(1, Math.min(10, Number(data.quantity) || 1));
    let total: number;

    if (selectedTierIndex !== null && pricingTiers.length > 0 && pricingTiers[selectedTierIndex]) {
      const tier = pricingTiers[selectedTierIndex];
      total = Number(tier.price);
    } else if (pricingTiers.length > 0) {
      // Find matching tier by quantity
      const matchedTier = pricingTiers.find((t: any) => Number(t.qty) === quantity);
      if (matchedTier) {
        total = Number(matchedTier.price);
      } else {
        total = quantity * unitPrice;
      }
    } else {
      total = quantity * unitPrice;
    }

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
      args: [data.phone || '', 'Returned'],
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

    // Determine status
    let status = 'Processing';
    if (isIncomplete) {
      status = 'Incomplete';
      fraudReason += 'Incomplete Info. ';
    } else if (fraudScore > 80) {
      status = 'Incomplete';
    }

    const id = generateId();
    const now = new Date().toISOString();

    await db.execute({
      sql: `INSERT INTO "Order" (id, name, phone, address, quantity, total, ipAddress, status, fraudScore, fraudReason, source, courierStatus, productId, productName, createdAt, updatedAt) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [id, data.name || '', data.phone || '', data.address || '', quantity, total, ipAddress, status, fraudScore, fraudReason.trim() || null, source, null, productId, productName, now, now],
    });

    return NextResponse.json({ success: true, orderId: id, quantity, total, unitPrice });
  } catch (error) {
    console.error('Order Submission Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
