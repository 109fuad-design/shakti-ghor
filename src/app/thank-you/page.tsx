'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense, useState, useEffect } from 'react';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

function ThankYouContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || '';
  const [order, setOrder] = useState<any>(null);
  const [product, setProduct] = useState<any>(null);

  useEffect(() => {
    // Fetch order details
    if (orderId) {
      fetch(`/api/order-details?id=${orderId}`).then(r => r.json()).then(d => {
        if (d && !d.error) setOrder(d);
      }).catch(() => {});
    }
    // Fetch active product for name/image
    fetch('/api/active-product').then(r => r.json()).then(d => {
      if (d && !d.error) setProduct(d);
    }).catch(() => {});
  }, [orderId]);

  const qty = order?.quantity || 1;
  const total = order?.total || 699;
  const unitPrice = total / qty;
  const pName = product?.name || 'XXXL Essential Oil';
  const pImg = product?.imageUrl || '/product.png';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#111', padding: '4rem 1rem' }}>
      <div className="container max-w-4xl mx-auto" style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        <div className="text-center mb-8">
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#2bdc3f', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <CheckCircle size={40} color="#000" />
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>আপনাকে ধন্যবাদ।</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>আপনার অর্ডারটি সফলভাবে গৃহীত হয়েছে।</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-8">
          {/* Order Details */}
          <div className="card" style={{ border: '2px solid #9333ea' }}>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>অর্ডারের বিবরণ</h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', borderBottom: '1px solid #333', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <span>প্রোডাক্ট</span>
              <span>মোট</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '60px', height: '60px', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden', padding: '5px' }}>
                  <img src={pImg} alt={pName} width={50} height={50} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 'bold' }}>{pName}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>পরিমাণ: {qty} × ৳{unitPrice}</div>
                </div>
              </div>
              <div style={{ fontWeight: 'bold' }}>৳{total}</div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>সাবটোটাল</span>
              <span>৳{total}</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>ডেলিভারি চার্জ</span>
              <span style={{ color: '#2bdc3f' }}>ফ্রি</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #333', fontSize: '1.5rem', fontWeight: 'bold' }}>
              <span>মোট</span>
              <span style={{ color: '#fff' }}>৳{total}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Order Info */}
            <div className="card" style={{ border: '1px solid #9333ea' }}>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>অর্ডার নাম্বার</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>#{orderId.slice(-6).toUpperCase()}</div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>তারিখ</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{new Date().toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>পেমেন্ট মেথড</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>ক্যাশ অন ডেলিভারি</div>
              </div>
            </div>

            <div className="text-center mt-4">
               <Link href="/" className="btn btn-primary" style={{ padding: '1rem 2rem' }}>
                 হোমপেজে ফিরে যান
               </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ThankYou() {
  return (
    <Suspense fallback={<div className="text-center text-white mt-20">Loading...</div>}>
      <ThankYouContent />
    </Suspense>
  );
}
