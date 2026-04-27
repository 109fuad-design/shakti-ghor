'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Zap, PackageOpen, Truck, Clock } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    quantity: 1,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  
  // Countdown Timer Logic
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleQuantityChange = (amount: number) => {
    const newQuantity = formData.quantity + amount;
    if (newQuantity > 0 && newQuantity <= 10) {
      setFormData({ ...formData, quantity: newQuantity });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) {
      setError('দয়া করে সমস্ত তথ্য সঠিকভাবে দিন');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      const response = await fetch('/api/order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'দুঃখিত, কিছু সমস্যা হয়েছে। আবার চেষ্টা করুন।');
        return;
      }

      router.push(`/thank-you?id=${data.orderId}`);
    } catch (err) {
      console.error(err);
      setError('Network error. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToOrder = () => {
    document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen">
      {/* Header Bar */}
      <div style={{ backgroundColor: '#111', padding: '1rem 0', textAlign: 'center', borderBottom: '1px solid #333' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>
          <span className="text-gradient">XXXL</span> <span style={{ color: '#fff', fontWeight: '300' }}>Essential Oil</span>
        </h2>
      </div>

      {/* Top Banner Warning */}
      <div style={{ backgroundColor: '#dc2626', color: '#fff', textAlign: 'center', padding: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
        ⚠️ লিমিটেড স্টক - স্টক শেষ হওয়ার আগেই অর্ডার করুন!
      </div>

      {/* Hero Section */}
      <section style={{ background: 'var(--gradient-bg)', padding: '3rem 0 5rem' }}>
        <div className="container grid md:grid-cols-2 items-center gap-8">
          <div className="text-center md:text-left">
            <span style={{ display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.25rem 1rem', borderRadius: '20px', marginBottom: '1rem', border: '1px solid #444' }}>
              <span style={{ color: '#2bdc3f', marginRight: '5px' }}>★</span> ২৫,০০০+ সন্তুষ্ট গ্রাহক
            </span>
            <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#fff' }}>
              🔥 অরিজিনাল লং <br/><span className="text-gradient">লাস্টিং অয়েল</span>
            </h1>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>
              প্রাকৃতিক উপাদানে তৈরি ১০০% কার্যকরী এসেনশিয়াল অয়েল। কোনো পার্শ্ব প্রতিক্রিয়া ছাড়াই কনফিডেন্স বাড়ান।
            </p>
            
            <button onClick={scrollToOrder} className="btn btn-primary animate-pulse" style={{ padding: '1.2rem 3rem', fontSize: '1.4rem' }}>
              অর্ডার করতে চাই →
            </button>
          </div>
          
          <div style={{ position: 'relative', border: '4px solid #333', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <Image src="/product.png" alt="XXXL Essential Oil" width={600} height={400} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', backgroundColor: '#2bdc3f', color: '#000', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold' }}>
              মাত্র ৳৭৫০
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section style={{ padding: '5rem 0', backgroundColor: '#0a0a0a' }}>
        <div className="container">
          <h2 className="text-center" style={{ fontSize: '2.5rem', marginBottom: '3rem' }}>কেন আমাদের এই অয়েলটি ব্যবহার করবেন?</h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="card">
              <h3 style={{ display: 'flex', alignItems: 'center', fontSize: '1.5rem', marginBottom: '1rem' }}>
                <Zap className="mr-2 text-warning" style={{ marginRight: '10px' }}/> লং লাস্টিং পারফরম্যান্স
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>এর বিশেষ ফর্মুলা দীর্ঘস্থায়ী ফলাফল নিশ্চিত করে।</p>
            </div>
            <div className="card">
              <h3 style={{ display: 'flex', alignItems: 'center', fontSize: '1.5rem', marginBottom: '1rem' }}>
                <Clock className="mr-2 text-warning" style={{ marginRight: '10px' }}/> ফাস্ট অ্যাবসরপশন
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>ত্বকে দ্রুত মিশে যায় এবং কাজ শুরু করে দেয়।</p>
            </div>
            <div className="card">
              <h3 style={{ display: 'flex', alignItems: 'center', fontSize: '1.5rem', marginBottom: '1rem' }}>
                <PackageOpen className="mr-2 text-warning" style={{ marginRight: '10px' }}/> প্রাকৃতিক উপাদান
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>সম্পূর্ণ অর্গানিক উপাদান দিয়ে তৈরি, কোনো কেমিক্যাল নেই।</p>
            </div>
            <div className="card">
              <h3 style={{ display: 'flex', alignItems: 'center', fontSize: '1.5rem', marginBottom: '1rem' }}>
                <ShieldCheck className="mr-2 text-warning" style={{ marginRight: '10px' }}/> কোনো পার্শ্বপ্রতিক্রিয়া নেই
              </h3>
              <p style={{ color: 'var(--text-muted)' }}>ত্বকের জন্য সম্পূর্ণ নিরাপদ এবং পরীক্ষিত।</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Offer Section */}
      <section style={{ padding: '4rem 0', background: 'var(--gradient-bg)' }}>
        <div className="container text-center">
          <div style={{ display: 'inline-block', backgroundColor: 'rgba(220, 38, 38, 0.2)', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold', marginBottom: '2rem' }}>
            অফারটি শেষ হতে বাকি: {formatTime(timeLeft)}
          </div>
          
          <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>অফার মূল্য: <span style={{ color: '#2bdc3f' }}>৳৭৫০</span> <del style={{ color: '#666', fontSize: '1.5rem' }}>৳১২০০</del></h2>
          <p style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '3rem' }}>🎉 আজ অর্ডার করলে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি!</p>
          
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}>
              <Truck size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }}/>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>ফ্রি হোম ডেলিভারি</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>সারাদেশে ২-৩ দিনে ডেলিভারি</p>
            </div>
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}>
              <PackageOpen size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }}/>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>ক্যাশ অন ডেলিভারি</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>পণ্য হাতে পেয়ে পেমেন্ট করুন</p>
            </div>
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}>
              <ShieldCheck size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }}/>
              <h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>১০০% নিরাপদ</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>আপনার তথ্য সম্পূর্ণ সুরক্ষিত</p>
            </div>
          </div>
        </div>
      </section>

      {/* Order Form Section */}
      <section id="order-form" style={{ padding: '5rem 0', backgroundColor: '#0a0a0a' }}>
        <div className="container">
          <div className="text-center mb-8">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>অর্ডার ফর্মটি পূরণ করুন</h2>
            <p style={{ color: 'var(--text-muted)' }}>অর্ডার কনফার্ম করতে নিচের তথ্যগুলো সঠিকভাবে দিন</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto" style={{ maxWidth: '900px', margin: '0 auto' }}>
            {/* Form */}
            <div className="card">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">নাম (আপনার নাম দিন)</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="আপনার নাম লিখুন"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">মোবাইল নাম্বার (অবশ্যই দিন)</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="আপনার মোবাইল নাম্বার দিন"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">সম্পূর্ণ ঠিকানা (যেখানে ডেলিভারি নিবেন)</label>
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    className="form-control"
                    placeholder="আপনার জেলা, থানা, গ্রাম/রাস্তা এর নাম লিখুন"
                    rows={3}
                    required
                  ></textarea>
                </div>
                
                <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#2a2a2a', padding: '1rem', borderRadius: '8px' }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>পরিমাণ (Quantity)</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <button type="button" onClick={() => handleQuantityChange(-1)} style={{ width: '30px', height: '30px', borderRadius: '50%', border: 'none', backgroundColor: '#444', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>-</button>
                    <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{formData.quantity}</span>
                    <button type="button" onClick={() => handleQuantityChange(1)} style={{ width: '30px', height: '30px', borderRadius: '50%', border: 'none', backgroundColor: '#444', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>+</button>
                  </div>
                </div>

                {error && <div className="text-danger mb-4" style={{ textAlign: 'center' }}>{error}</div>}

                <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full animate-pulse" style={{ marginTop: '1rem' }}>
                  {isSubmitting ? 'প্রসেসিং...' : '👉 অর্ডার কনফার্ম করুন'}
                </button>
              </form>
            </div>

            {/* Order Summary */}
            <div>
              <div className="card mb-4" style={{ backgroundColor: '#1a1a1a' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid #333', paddingBottom: '0.5rem' }}>Order Summary</h3>
                
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '50px', height: '50px', backgroundColor: '#333', borderRadius: '8px', overflow: 'hidden' }}>
                       <Image src="/product.png" alt="Thumb" width={50} height={50} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 'bold' }}>XXXL Essential Oil (10ML)</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Qty: {formData.quantity}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 'bold' }}>৳{750 * formData.quantity}</div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}>
                  <span>Subtotal</span>
                  <span>৳{750 * formData.quantity}</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: 'var(--text-muted)' }}>
                  <span>Delivery Fee</span>
                  <span style={{ color: '#2bdc3f' }}>Free</span>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #333', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  <span>Total</span>
                  <span style={{ color: '#fff' }}>৳{750 * formData.quantity}</span>
                </div>
              </div>
              
              <div className="card" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem' }}>
                <ShieldCheck className="text-primary" style={{ color: '#2bdc3f', flexShrink: 0 }}/>
                <div>
                  <h4 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>গোপনীয়তা গ্যারান্টি</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>আপনার দেওয়া সব তথ্য আমাদের কাছে নিরাপদ থাকবে। প্যাকেজ এর গায়ে প্রোডাক্ট এর নাম লেখা থাকবে না।</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer style={{ padding: '2rem 0', textAlign: 'center', borderTop: '1px solid #333', backgroundColor: '#111' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>© {new Date().getFullYear()} XXXL Essential Oil. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
