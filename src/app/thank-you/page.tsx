'use client';

import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { CheckCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

function ThankYouContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id') || '#ORD-UNKNOWN';

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#111', padding: '4rem 1rem' }}>
      <div className="container max-w-4xl mx-auto" style={{ maxWidth: '800px', margin: '0 auto' }}>
        
        <div className="text-center mb-8">
          <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '80px', height: '80px', backgroundColor: '#2bdc3f', borderRadius: '50%', marginBottom: '1.5rem' }}>
            <CheckCircle size={40} color="#000" />
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Thank you.</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>Your order has been received.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mt-8">
          {/* Order Details */}
          <div className="card" style={{ border: '2px solid #9333ea' }}> {/* Purple border based on design */}
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              Order Details
            </h3>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', borderBottom: '1px solid #333', paddingBottom: '0.5rem', marginBottom: '1rem' }}>
              <span>PRODUCT</span>
              <span>TOTAL</span>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #333', paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '60px', height: '60px', backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden', padding: '5px' }}>
                  <Image src="/product.png" alt="XXXL" width={50} height={50} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 'bold' }}>XXXL Essential Oil</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Quantity: 1</div>
                </div>
              </div>
              <div style={{ fontWeight: 'bold' }}>750.00৳</div>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Subtotal</span>
              <span>750.00৳</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
              <span>Shipping</span>
              <span style={{ color: '#2bdc3f' }}>Free</span>
            </div>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #333', fontSize: '1.5rem', fontWeight: 'bold' }}>
              <span>Total</span>
              <span style={{ color: '#fff' }}>750.00৳</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Order Info */}
            <div className="card" style={{ border: '1px solid #9333ea' }}>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Order Number</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>#{orderId.slice(-6).toUpperCase()}</div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Date</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Payment Method</div>
                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Cash on Delivery</div>
              </div>
            </div>

            <div className="text-center mt-4">
               <Link href="/" className="btn btn-primary" style={{ padding: '1rem 2rem' }}>
                 CONTINUE SHOPPING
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
