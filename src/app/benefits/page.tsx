import Link from 'next/link';
import { Zap, Clock, PackageOpen, ShieldCheck, Heart, Sparkles, Activity, ShieldPlus } from 'lucide-react';

export default function BenefitsPage() {
  const benefits = [
    {
      icon: <Zap className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'লং লাস্টিং পারফরম্যান্স',
      desc: 'এর বিশেষ ফর্মুলা দীর্ঘস্থায়ী ফলাফল নিশ্চিত করে, যা আপনাকে আরও কনফিডেন্ট করে তোলে।'
    },
    {
      icon: <Clock className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'ফাস্ট অ্যাবসরপশন',
      desc: 'ত্বকে দ্রুত মিশে যায় এবং কাজ শুরু করে দেয়। কোনো চটচটে ভাব থাকে না।'
    },
    {
      icon: <PackageOpen className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'প্রাকৃতিক উপাদান',
      desc: 'সম্পূর্ণ অর্গানিক উপাদান দিয়ে তৈরি, কোনো ক্ষতিকর কেমিক্যাল নেই।'
    },
    {
      icon: <ShieldCheck className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'কোনো পার্শ্বপ্রতিক্রিয়া নেই',
      desc: 'ত্বকের জন্য সম্পূর্ণ নিরাপদ এবং পরীক্ষিত।'
    },
    {
      icon: <Heart className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'কনফিডেন্স বুস্টার',
      desc: 'আপনার মানসিক জোর ও আত্মবিশ্বাস বহুগুণে বাড়িয়ে দেয়।'
    },
    {
      icon: <Activity className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'রক্ত সঞ্চালন বৃদ্ধি',
      desc: 'প্রাকৃতিক উপাদানের মিশ্রণ রক্ত সঞ্চালন স্বাভাবিক ও উন্নত করতে সাহায্য করে।'
    },
    {
      icon: <Sparkles className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'সহজ ব্যবহার',
      desc: 'খুব সহজেই প্রতিদিনের রুটিনে অন্তর্ভুক্ত করা যায়। ব্যবহারের নিয়ম খুব সহজ।'
    },
    {
      icon: <ShieldPlus className="w-12 h-12 text-warning mb-4" style={{ color: '#eab308' }} />,
      title: 'প্রিমিয়াম কোয়ালিটি',
      desc: 'উন্নত মানের কাঁচামাল এবং আধুনিক প্রযুক্তিতে প্রক্রিয়াজাত।'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div style={{ backgroundColor: '#111', padding: '1rem 0', textAlign: 'center', borderBottom: '1px solid #333' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>
          <Link href="/"><span className="text-gradient">XXXL</span> <span style={{ color: '#fff', fontWeight: '300' }}>Essential Oil</span></Link>
        </h2>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">বিস্তারিত উপকারিতা</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">কেন হাজারো মানুষ আমাদের প্রোডাক্টের উপর আস্থা রাখছেন, তা জেনে নিন</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {benefits.map((benefit, index) => (
            <div key={index} className="card bg-[#111] p-6 rounded-xl border border-[#333] hover:border-[#2bdc3f] transition-colors duration-300">
              {benefit.icon}
              <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
              <p className="text-gray-400 leading-relaxed">{benefit.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center bg-[#111] p-12 rounded-2xl border border-[#333] max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-6">নিজেকে পরিবর্তন করার সময় এখনই!</h2>
          <p className="text-xl text-gray-400 mb-8">আজই অর্ডার করুন এবং বিশেষ ডিসকাউন্ট উপভোগ করুন।</p>
          <Link href="/#order-form" className="btn btn-primary animate-pulse inline-block" style={{ padding: '1.2rem 3rem', fontSize: '1.3rem' }}>
            অর্ডার করতে চাই →
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ padding: '2rem 0', textAlign: 'center', borderTop: '1px solid #333', backgroundColor: '#111', marginTop: '4rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>© {new Date().getFullYear()} XXXL Essential Oil. All Rights Reserved.</p>
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <Link href="/benefits" className="hover:text-white text-[#2bdc3f] transition-colors">উপকারিতা</Link>
          <Link href="/reviews" className="hover:text-white text-gray-400 transition-colors">গ্রাহক রিভিউ</Link>
          <Link href="/honesty" className="hover:text-white text-gray-400 transition-colors">আমাদের সততা</Link>
        </div>
      </footer>
    </div>
  );
}
