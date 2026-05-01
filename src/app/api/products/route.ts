import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const result = await db.execute('SELECT id, name, slug, offerPrice, regularPrice, imageUrl, pricingTiers, heroSubtitle FROM "Product" ORDER BY isActive DESC, createdAt DESC');
    
    const products = result.rows.map((p: any) => ({
      ...p,
      pricingTiers: p.pricingTiers ? JSON.parse(p.pricingTiers as string) : [],
    }));

    return NextResponse.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
