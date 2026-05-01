import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET() {
  try {
    const db = getDb();
    const result = await db.execute('SELECT * FROM "Product" WHERE isActive = 1 LIMIT 1');
    
    if (result.rows.length === 0) {
      // Return a fallback/default product if nothing is set as active
      return NextResponse.json({
        id: 'fallback',
        name: 'XXXL Essential Oil',
        slug: 'xxxl-essential-oil',
        heroTitle: '🔥 অরিজিনাল লং লাস্টিং অয়েল',
        heroSubtitle: 'প্রাকৃতিক উপাদানে তৈরি ১০০% কার্যকরী এসেনশিয়াল অয়েল। কোনো পার্শ্ব প্রতিক্রিয়া ছাড়াই কনফিডেন্স বাড়ান।',
        regularPrice: 1200,
        offerPrice: 699,
        imageUrl: '/product.png',
        pricingTiers: [
          { qty: 1, price: 699, label: '১ পিস' },
          { qty: 2, price: 1200, label: '২ পিস' }
        ],
        benefits: [],
        reviewsData: [],
        honesty: []
      });
    }

    const p = result.rows[0];
    return NextResponse.json({
      ...p,
      pricingTiers: p.pricingTiers ? JSON.parse(p.pricingTiers as string) : [
        { qty: 1, price: Number(p.offerPrice) || 699, label: '১ পিস' },
        { qty: 2, price: (Number(p.offerPrice) || 699) * 2 - 200, label: '২ পিস' }
      ],
      benefits: p.benefits ? JSON.parse(p.benefits as string) : [],
      reviewsData: p.reviewsData ? JSON.parse(p.reviewsData as string) : [],
      honesty: p.honesty ? JSON.parse(p.honesty as string) : []
    });

  } catch (error) {
    console.error('Error fetching active product:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
