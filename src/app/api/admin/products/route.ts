import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { getSession, canManageProducts } from '@/lib/auth';

function generateId() {
  return 'prd_' + Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
}

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .substring(0, 50) || 'product-' + Date.now().toString(36);
}

export async function GET() {
  try {
    const db = getDb();
    const result = await db.execute('SELECT * FROM "Product" ORDER BY createdAt DESC');
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session || !canManageProducts(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const data = await request.json();
    const db = getDb();
    const id = generateId();
    const now = new Date().toISOString();

    // Auto-generate slug if not provided
    const slug = data.slug?.trim() || generateSlug(data.name);

    // If this product is set as active, deactivate all others
    if (data.isActive) {
      await db.execute('UPDATE "Product" SET isActive = 0');
    }

    await db.execute({
      sql: `INSERT INTO "Product" (id, name, slug, description, heroTitle, heroSubtitle, regularPrice, offerPrice, imageUrl, pricingTiers, benefits, reviewsData, honesty, isActive, createdAt, updatedAt)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        data.name,
        slug,
        data.description || null,
        data.heroTitle || null,
        data.heroSubtitle || null,
        parseFloat(data.regularPrice),
        parseFloat(data.offerPrice),
        data.imageUrl || '/product.png',
        data.pricingTiers ? JSON.stringify(data.pricingTiers) : null,
        data.benefits ? JSON.stringify(data.benefits) : null,
        data.reviewsData ? JSON.stringify(data.reviewsData) : null,
        data.honesty ? JSON.stringify(data.honesty) : null,
        data.isActive ? 1 : 0,
        now,
        now,
      ],
    });

    return NextResponse.json({ success: true, id, slug });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session || !canManageProducts(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const data = await request.json();
    const db = getDb();
    const now = new Date().toISOString();

    const slug = data.slug?.trim() || generateSlug(data.name);

    // If setting as active, deactivate all others first
    if (data.isActive) {
      await db.execute('UPDATE "Product" SET isActive = 0');
    }

    await db.execute({
      sql: `UPDATE "Product" SET name = ?, slug = ?, description = ?, heroTitle = ?, heroSubtitle = ?, regularPrice = ?, offerPrice = ?, imageUrl = ?, pricingTiers = ?, benefits = ?, reviewsData = ?, honesty = ?, isActive = ?, updatedAt = ? WHERE id = ?`,
      args: [
        data.name,
        slug,
        data.description || null,
        data.heroTitle || null,
        data.heroSubtitle || null,
        parseFloat(data.regularPrice),
        parseFloat(data.offerPrice),
        data.imageUrl || '/product.png',
        data.pricingTiers ? JSON.stringify(data.pricingTiers) : null,
        data.benefits ? JSON.stringify(data.benefits) : null,
        data.reviewsData ? JSON.stringify(data.reviewsData) : null,
        data.honesty ? JSON.stringify(data.honesty) : null,
        data.isActive ? 1 : 0,
        now,
        data.id,
      ],
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session || !canManageProducts(session.role)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 });

    const db = getDb();
    await db.execute({ sql: 'DELETE FROM "Product" WHERE id = ?', args: [id] });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
