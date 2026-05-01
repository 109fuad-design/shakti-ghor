'use client';

import { useState, useEffect, use } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Zap, PackageOpen, Truck, Clock, Heart, Sparkles, Activity, ShieldPlus, Star, Quote, CheckCircle2 } from 'lucide-react';

export default function ProductLandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const router = useRouter();
  const [formData, setFormData] = useState({ name: '', phone: '', address: '', quantity: 1, selectedTier: 0 });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(600);

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then(r => r.json())
      .then(d => { if (d && !d.error) setProduct(d); else router.push('/products'); })
      .catch(() => router.push('/products'))
      .finally(() => setLoading(false));
  }, [slug, router]);

  useEffect(() => {
    const timer = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(timer);
  }, []);

  if (loading || !product) return <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#111', color: '#fff' }}>Loading...</div>;

  const pricingTiers = product.pricingTiers?.length ? product.pricingTiers : [{ qty: 1, price: product.offerPrice || 699, label: '১ পিস' }];
  const selectedTier = pricingTiers[formData.selectedTier] || pricingTiers[0];
  const price = selectedTier.price;
  const regPrice = product.regularPrice || 1200;
  const pName = product.name;
  const pImg = product.imageUrl || '/product.png';

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleTierSelect = (idx: number) => { const tier = pricingTiers[idx]; setFormData({ ...formData, selectedTier: idx, quantity: tier.qty }); };
  const scrollToOrder = () => document.getElementById('order-form')?.scrollIntoView({ behavior: 'smooth' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.address) { setError('দয়া করে সমস্ত তথ্য সঠিকভাবে দিন'); return; }
    setIsSubmitting(true); setError('');
    try {
      const response = await fetch('/api/order', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, selectedTier: formData.selectedTier, productSlug: slug }),
      });
      const data = await response.json();
      if (!response.ok) { setError(data.error || 'দুঃখিত, কিছু সমস্যা হয়েছে।'); return; }
      router.push(`/thank-you?id=${data.orderId}`);
    } catch { setError('নেটওয়ার্ক সমস্যা হয়েছে।'); } finally { setIsSubmitting(false); }
  };

  const defaultBenefits = [
    { title: 'লং লাস্টিং পারফরম্যান্স', desc: 'দীর্ঘস্থায়ী ফলাফল নিশ্চিত করে।' },
    { title: 'প্রাকৃতিক উপাদান', desc: 'সম্পূর্ণ অর্গানিক উপাদান দিয়ে তৈরি।' },
    { title: 'কোনো পার্শ্বপ্রতিক্রিয়া নেই', desc: 'ত্বকের জন্য সম্পূর্ণ নিরাপদ।' },
    { title: 'প্রিমিয়াম কোয়ালিটি', desc: 'উন্নত মানের কাঁচামাল দিয়ে প্রক্রিয়াজাত।' },
  ];
  const benefits = product.benefits?.length ? product.benefits : defaultBenefits;
  const reviews = product.reviewsData?.length ? product.reviewsData : [];
  const honesty = product.honesty?.length ? product.honesty : [
    { title: '১০০% অরিজিনাল প্রোডাক্ট', desc: 'প্রতিটি প্রোডাক্ট সম্পূর্ণ আসল এবং পরীক্ষিত।' },
    { title: 'গোপনীয়তার নিশ্চয়তা', desc: 'আপনার ব্যক্তিগত তথ্য সম্পূর্ণ গোপন রাখা হয়।' },
  ];
  const Icons = [Zap, Clock, PackageOpen, ShieldCheck, Heart, Activity, Sparkles, ShieldPlus];

  return (
    <div className="min-h-screen">
      <div style={{ backgroundColor: '#111', padding: '1rem 0', textAlign: 'center', borderBottom: '1px solid #333' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>
          <span className="text-gradient">{pName.split(' ')[0]}</span> <span style={{ color: '#fff', fontWeight: '300' }}>{pName.split(' ').slice(1).join(' ')}</span>
        </h2>
      </div>
      <div style={{ backgroundColor: '#dc2626', color: '#fff', textAlign: 'center', padding: '0.5rem', fontSize: '0.9rem', fontWeight: 'bold' }}>
        ⚠️ লিমিটেড স্টক - স্টক শেষ হওয়ার আগেই অর্ডার করুন!
      </div>

      {/* Hero */}
      <section style={{ background: 'var(--gradient-bg)', padding: '3rem 0 5rem' }}>
        <div className="container grid md:grid-cols-2 items-center gap-8">
          <div className="text-center md:text-left">
            <span style={{ display: 'inline-block', backgroundColor: 'rgba(255,255,255,0.1)', padding: '0.25rem 1rem', borderRadius: '20px', marginBottom: '1rem', border: '1px solid #444' }}>
              <span style={{ color: '#2bdc3f', marginRight: '5px' }}>★</span> ২৫,০০০+ সন্তুষ্ট গ্রাহক
            </span>
            <h1 style={{ fontSize: '3rem', marginBottom: '1rem', color: '#fff' }} dangerouslySetInnerHTML={{ __html: product.heroTitle || `🔥 ${pName}` }} />
            <p style={{ fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '2rem' }}>{product.heroSubtitle || 'প্রিমিয়াম কোয়ালিটি প্রোডাক্ট।'}</p>
            <button onClick={scrollToOrder} className="btn btn-primary animate-pulse" style={{ padding: '1.2rem 3rem', fontSize: '1.4rem' }}>অর্ডার করতে চাই →</button>
          </div>
          <div style={{ position: 'relative', border: '4px solid #333', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
            <img src={pImg} alt={pName} width={600} height={400} style={{ width: '100%', height: 'auto', display: 'block' }} />
            <div style={{ position: 'absolute', bottom: '1rem', right: '1rem', backgroundColor: '#2bdc3f', color: '#000', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold' }}>৳{pricingTiers[0]?.price} থেকে</div>
          </div>
        </div>
      </section>

      {/* Pricing Tiers */}
      <section style={{ padding: '4rem 0', background: 'var(--gradient-bg)' }}>
        <div className="container text-center">
          <div style={{ display: 'inline-block', backgroundColor: 'rgba(220,38,38,0.2)', color: '#ef4444', padding: '0.5rem 1rem', borderRadius: '8px', fontWeight: 'bold', marginBottom: '2rem' }}>অফারটি শেষ হতে বাকি: {formatTime(timeLeft)}</div>
          <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>অফার মূল্য: <span style={{ color: '#2bdc3f' }}>৳{pricingTiers[0]?.price}</span> থেকে <del style={{ color: '#666', fontSize: '1.5rem' }}>৳{regPrice}</del></h2>
          <p style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '2rem' }}>🎉 আজ অর্ডার করলে ডেলিভারি চার্জ সম্পূর্ণ ফ্রি!</p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap', marginBottom: '3rem' }}>
            {pricingTiers.map((tier: any, idx: number) => {
              const isSelected = formData.selectedTier === idx;
              const savings = (regPrice * tier.qty) - tier.price;
              return (
                <div key={idx} onClick={() => handleTierSelect(idx)} style={{ cursor: 'pointer', padding: '1.5rem 2rem', borderRadius: '16px', border: isSelected ? '3px solid #2bdc3f' : '2px solid #444', backgroundColor: isSelected ? 'rgba(43,220,63,0.1)' : '#1a1a1a', minWidth: '180px', textAlign: 'center', transition: 'all 0.3s', transform: isSelected ? 'scale(1.05)' : 'scale(1)', position: 'relative' }}>
                  {isSelected && <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: 'linear-gradient(90deg,#2bdc3f,#22c55e)' }} />}
                  <div style={{ fontSize: '0.85rem', color: '#aaa', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>{tier.label}</div>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', color: isSelected ? '#2bdc3f' : '#fff', marginBottom: '0.5rem' }}>৳{tier.price}</div>
                  {savings > 0 && <div style={{ fontSize: '0.8rem', color: '#eab308', backgroundColor: 'rgba(234,179,8,0.15)', padding: '0.2rem 0.6rem', borderRadius: '4px', display: 'inline-block' }}>সেভ ৳{savings}</div>}
                </div>
              );
            })}
          </div>
          <div className="grid md:grid-cols-3 gap-4 text-center">
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}><Truck size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }} /><h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>ফ্রি হোম ডেলিভারি</h4><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>সারাদেশে ২-৩ দিনে ডেলিভারি</p></div>
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}><PackageOpen size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }} /><h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>ক্যাশ অন ডেলিভারি</h4><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>পণ্য হাতে পেয়ে পেমেন্ট করুন</p></div>
            <div style={{ padding: '2rem', border: '1px solid #333', borderRadius: '12px' }}><ShieldCheck size={40} style={{ margin: '0 auto 1rem', color: '#2bdc3f' }} /><h4 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>১০০% নিরাপদ</h4><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>আপনার তথ্য সম্পূর্ণ সুরক্ষিত</p></div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section style={{ padding: '5rem 0', backgroundColor: '#0a0a0a' }}>
        <div className="container">
          <div className="text-center mb-12"><h2 style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>কেন এই প্রোডাক্টটি ব্যবহার করবেন?</h2></div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((b: any, i: number) => { const IC = Icons[i % 8]; return (
              <div key={i} className="card bg-[#111] p-6 rounded-xl border border-[#333] hover:border-[#2bdc3f] transition-colors duration-300">
                <IC className="w-12 h-12 mb-4" style={{ color: '#eab308' }} />
                <h3 className="text-xl font-bold mb-3">{b.title}</h3>
                <p className="text-gray-400 leading-relaxed">{b.desc}</p>
              </div>
            ); })}
          </div>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section style={{ padding: '5rem 0', backgroundColor: '#111' }}>
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">সন্তুষ্ট গ্রাহকদের মতামত</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {reviews.map((r: any, i: number) => (
                <div key={i} className="card bg-[#0a0a0a] p-8 rounded-xl border border-[#333] relative">
                  <Quote className="absolute top-6 right-6 text-[#222] w-12 h-12" />
                  <div className="flex text-yellow-400 mb-4">{[...Array(r.rating || 5)].map((_: any, j: number) => <Star key={j} className="fill-current w-4 h-4" />)}</div>
                  <p className="text-gray-300 leading-relaxed mb-6 italic">&quot;{r.text}&quot;</p>
                  <div className="flex items-center mt-auto">
                    <div className="w-10 h-10 bg-[#333] rounded-full flex items-center justify-center font-bold text-[#2bdc3f] mr-3">{r.name?.charAt(0)}</div>
                    <div><h4 className="font-bold">{r.name}</h4><div className="text-xs text-gray-500"><span>{r.location}</span> • <span>{r.date}</span></div></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Honesty */}
      <section style={{ padding: '5rem 0', backgroundColor: '#0a0a0a' }}>
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12"><ShieldCheck size={48} className="mx-auto mb-4 text-[#2bdc3f]" /><h2 className="text-3xl font-bold mb-4">আমাদের সততা ও গ্যারান্টি</h2></div>
          <div className="space-y-6">
            {honesty.map((item: any, i: number) => (
              <div key={i} className="card bg-[#111] p-6 rounded-xl border border-[#333]">
                <h3 className="text-xl font-bold mb-3 flex items-center"><CheckCircle2 className="mr-3 text-[#2bdc3f] flex-shrink-0" /> {item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Order Form */}
      <section id="order-form" style={{ padding: '5rem 0', backgroundColor: '#111' }}>
        <div className="container">
          <div className="text-center mb-8"><h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>অর্ডার ফর্মটি পূরণ করুন</h2></div>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto" style={{ maxWidth: '900px', margin: '0 auto' }}>
            <div className="card bg-[#0a0a0a] border border-[#333]">
              <form onSubmit={handleSubmit}>
                <div className="form-group"><label className="form-label">নাম</label><input type="text" name="name" value={formData.name} onChange={handleInputChange} className="form-control" placeholder="আপনার নাম লিখুন" required /></div>
                <div className="form-group"><label className="form-label">মোবাইল নাম্বার</label><input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className="form-control" placeholder="আপনার মোবাইল নাম্বার দিন" required /></div>
                <div className="form-group"><label className="form-label">সম্পূর্ণ ঠিকানা</label><textarea name="address" value={formData.address} onChange={handleInputChange} className="form-control" placeholder="জেলা, থানা, গ্রাম/রাস্তা" rows={3} required></textarea></div>
                <div className="form-group" style={{ backgroundColor: '#2a2a2a', padding: '1rem', borderRadius: '8px' }}>
                  <label className="form-label" style={{ marginBottom: '0.75rem' }}>প্যাকেজ সিলেক্ট করুন</label>
                  <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                    {pricingTiers.map((tier: any, idx: number) => (
                      <button key={idx} type="button" onClick={() => handleTierSelect(idx)} style={{ flex: 1, padding: '0.75rem', borderRadius: '8px', border: formData.selectedTier === idx ? '2px solid #2bdc3f' : '1px solid #555', backgroundColor: formData.selectedTier === idx ? 'rgba(43,220,63,0.15)' : '#333', color: '#fff', cursor: 'pointer', textAlign: 'center' }}>
                        <div style={{ fontWeight: 'bold' }}>{tier.label}</div>
                        <div style={{ color: formData.selectedTier === idx ? '#2bdc3f' : '#aaa', fontWeight: 'bold' }}>৳{tier.price}</div>
                      </button>
                    ))}
                  </div>
                </div>
                {error && <div className="text-danger mb-4" style={{ textAlign: 'center' }}>{error}</div>}
                <button type="submit" disabled={isSubmitting} className="btn btn-primary btn-full animate-pulse" style={{ marginTop: '1rem' }}>{isSubmitting ? 'প্রসেসিং...' : '👉 অর্ডার কনফার্ম করুন'}</button>
              </form>
            </div>
            <div>
              <div className="card mb-4 bg-[#0a0a0a] border border-[#333]">
                <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: '1px solid #333', paddingBottom: '0.5rem' }}>অর্ডার সামারি</h3>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ width: '50px', height: '50px', backgroundColor: '#333', borderRadius: '8px', overflow: 'hidden' }}>
                      <Image src={pImg} alt={pName} width={50} height={50} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                    <div><div style={{ fontWeight: 'bold' }}>{pName}</div><div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{selectedTier.label} (×{selectedTier.qty})</div></div>
                  </div>
                  <div style={{ fontWeight: 'bold' }}>৳{price}</div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-muted)' }}><span>ডেলিভারি</span><span style={{ color: '#2bdc3f' }}>ফ্রি</span></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '1rem', borderTop: '1px solid #333', fontSize: '1.5rem', fontWeight: 'bold' }}><span>মোট</span><span>৳{price}</span></div>
              </div>
              <div className="card bg-[#0a0a0a] border border-[#333]" style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem', padding: '1.5rem' }}>
                <ShieldCheck className="text-primary" style={{ color: '#2bdc3f', flexShrink: 0 }} />
                <div><h4 style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>গোপনীয়তা গ্যারান্টি</h4><p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>আপনার দেওয়া সব তথ্য আমাদের কাছে নিরাপদ থাকবে।</p></div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <footer style={{ padding: '2rem 0', textAlign: 'center', borderTop: '1px solid #333', backgroundColor: '#0a0a0a' }}>
        <p style={{ color: '#666', fontSize: '0.9rem' }}>© {new Date().getFullYear()} Shakti Ghor। সর্বস্বত্ব সংরক্ষিত।</p>
      </footer>
    </div>
  );
}
