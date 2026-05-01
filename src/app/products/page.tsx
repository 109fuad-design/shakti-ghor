'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, ArrowRight, Star } from 'lucide-react';

export default function ProductCatalog() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(d => { if (Array.isArray(d)) setProducts(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#0a0a0a', color: '#fff' }}>
      {/* Header */}
      <div style={{ backgroundColor: '#111', padding: '1rem 0', textAlign: 'center', borderBottom: '1px solid #333' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>
          <span className="text-gradient">SHAKTI</span> <span style={{ color: '#fff', fontWeight: '300' }}>GHOR</span>
        </h2>
      </div>

      {/* Hero */}
      <section style={{ padding: '4rem 0 2rem', textAlign: 'center' }}>
        <div className="container">
          <ShoppingBag size={48} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }} />
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>আমাদের প্রোডাক্ট সমূহ</h1>
          <p style={{ color: '#888', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto' }}>
            সেরা মানের প্রোডাক্ট, সেরা দামে। আপনার পছন্দের প্রোডাক্টটি বেছে নিন।
          </p>
        </div>
      </section>

      {/* Products Grid */}
      <section style={{ padding: '2rem 0 5rem' }}>
        <div className="container" style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 1rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#666' }}>Loading...</div>
          ) : products.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: '#666' }}>
              <p>কোনো প্রোডাক্ট পাওয়া যায়নি।</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product: any) => {
                const startPrice = product.pricingTiers?.[0]?.price || product.offerPrice;
                const slug = product.slug || product.id;
                return (
                  <Link href={`/product/${slug}`} key={product.id} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{
                      backgroundColor: '#111',
                      borderRadius: '16px',
                      border: '1px solid #333',
                      overflow: 'hidden',
                      transition: 'all 0.3s',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#2bdc3f'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = '#333'; e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                      <div style={{ height: '200px', backgroundColor: '#1a1a1a', overflow: 'hidden', position: 'relative' }}>
                        <img
                          src={product.imageUrl || '/product.png'}
                          alt={product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => (e.currentTarget.src = '/product.png')}
                        />
                        {product.isActive && (
                          <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem', backgroundColor: '#2bdc3f', color: '#000', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                            BESTSELLER
                          </div>
                        )}
                      </div>
                      <div style={{ padding: '1.25rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.5rem' }}>
                          {[...Array(5)].map((_, i) => <Star key={i} size={12} style={{ color: '#eab308', fill: '#eab308' }} />)}
                          <span style={{ color: '#888', fontSize: '0.75rem', marginLeft: '0.3rem' }}>৪.৯</span>
                        </div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.3rem' }}>{product.name}</h3>
                        <p style={{ color: '#888', fontSize: '0.85rem', marginBottom: '1rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {product.heroSubtitle || 'প্রিমিয়াম কোয়ালিটি প্রোডাক্ট'}
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div>
                            <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#2bdc3f' }}>৳{startPrice}</span>
                            {product.regularPrice && (
                              <del style={{ color: '#666', fontSize: '0.9rem', marginLeft: '0.5rem' }}>৳{product.regularPrice}</del>
                            )}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: '#2bdc3f', fontSize: '0.85rem', fontWeight: 'bold' }}>
                            অর্ডার করুন <ArrowRight size={14} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '2rem 0', textAlign: 'center', borderTop: '1px solid #333', backgroundColor: '#0a0a0a' }}>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>© {new Date().getFullYear()} Shakti Ghor। সর্বস্বত্ব সংরক্ষিত।</p>
      </footer>
    </div>
  );
}
