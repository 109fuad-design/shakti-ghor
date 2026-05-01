import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    const db = getDb();
    const result = await db.execute({
      sql: 'SELECT * FROM "Product" WHERE slug = ? LIMIT 1',
      args: [slug]
    });

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const p = result.rows[0];
    return NextResponse.json({
      ...p,
      pricingTiers: p.pricingTiers ? JSON.parse(p.pricingTiers as string) : [
        { qty: 1, price: Number(p.offerPrice) || 699, label: '১ পিস' },
      ],
      benefits: p.benefits ? JSON.parse(p.benefits as string) : [],
      reviewsData: p.reviewsData ? JSON.parse(p.reviewsData as string) : [],
      honesty: p.honesty ? JSON.parse(p.honesty as string) : []
    });
  } catch (error) {
    console.error('Error fetching product by slug:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
