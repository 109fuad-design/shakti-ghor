import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const ipAddress = request.headers.get('x-forwarded-for') || '127.0.0.1';
    
    // Fraud Control System
    // 1. IP Limit System
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const ipOrders = await prisma.order.count({
      where: {
        ipAddress,
        createdAt: { gte: today }
      }
    });

    if (ipOrders >= 3) {
      return NextResponse.json(
        { error: 'Maximum order limit reached for today.' },
        { status: 429 }
      );
    }

    // 2. Duplicate Number Detection
    const duplicatePhone = await prisma.order.findFirst({
      where: { phone: data.phone, status: { not: 'Returned' } }
    });

    let fraudScore = 0;
    let fraudReason = '';

    if (duplicatePhone) {
      fraudScore += 50;
      fraudReason += 'Duplicate Number. ';
    }

    // 3. Rapid Submission Detection
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentOrders = await prisma.order.count({
      where: {
        ipAddress,
        createdAt: { gte: fiveMinsAgo }
      }
    });

    if (recentOrders >= 2) {
      fraudScore += 40;
      fraudReason += 'Rapid Submission. ';
    }

    // Determine status
    let status = 'Processing';
    if (fraudScore > 80) {
       status = 'Incomplete'; // Or mark as high risk
    }

    const order = await prisma.order.create({
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
        quantity: data.quantity || 1,
        total: (data.quantity || 1) * 750,
        ipAddress,
        status,
        fraudScore,
        fraudReason: fraudReason.trim() || null
      }
    });

    return NextResponse.json({ success: true, orderId: order.id });
  } catch (error) {
    console.error('Order Submission Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
