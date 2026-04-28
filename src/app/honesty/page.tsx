import Link from 'next/link';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';

export default function HonestyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      {/* Header */}
      <div style={{ backgroundColor: '#111', padding: '1rem 0', textAlign: 'center', borderBottom: '1px solid #333' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px' }}>
          <Link href="/"><span className="text-gradient">XXXL</span> <span style={{ color: '#fff', fontWeight: '300' }}>Essential Oil</span></Link>
        </h2>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <ShieldCheck size={64} className="mx-auto mb-4 text-[#2bdc3f]" />
          <h1 className="text-4xl md:text-5xl font-bold mb-4">আমাদের সততা ও গ্যারান্টি</h1>
          <p className="text-xl text-gray-400">আমরা আমাদের গ্রাহকদের সাথে সম্পূর্ণ স্বচ্ছতায় বিশ্বাসী</p>
        </div>

        <div className="space-y-8">
          <div className="card bg-[#111] p-8 rounded-xl border border-[#333]">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <CheckCircle2 className="mr-3 text-[#2bdc3f]" /> ১০০% অরিজিনাল প্রোডাক্ট
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg">
              আমরা প্রতিশ্রুতি দিচ্ছি যে আমাদের প্রতিটি প্রোডাক্ট সম্পূর্ণ আসল এবং ল্যাব-টেস্টেড। আমরা কোনো নকল বা ক্ষতিকর উপাদান ব্যবহার করি না। আপনার স্বাস্থ্য এবং সুরক্ষা আমাদের প্রথম অগ্রাধিকার।
            </p>
          </div>

          <div className="card bg-[#111] p-8 rounded-xl border border-[#333]">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <CheckCircle2 className="mr-3 text-[#2bdc3f]" /> গোপনীয়তার নিশ্চয়তা
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg">
              আপনার ব্যক্তিগত তথ্য এবং অর্ডারের বিবরণ সম্পূর্ণ গোপন রাখা হয়। ডেলিভারি প্যাকেজের গায়ে প্রোডাক্টের কোনো নাম বা বিবরণ লেখা থাকে না, যাতে আপনার সর্বোচ্চ প্রাইভেসি নিশ্চিত হয়।
            </p>
          </div>

          <div className="card bg-[#111] p-8 rounded-xl border border-[#333]">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <CheckCircle2 className="mr-3 text-[#2bdc3f]" /> নো হিডেন চার্জ
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg">
              আমাদের কোনো লুকানো চার্জ নেই। আপনি ওয়েবসাইটে যে দাম দেখছেন, ঠিক সেই দামই প্রদান করবেন। ডেলিভারি চার্জ ফ্রি হলে তা সম্পূর্ণ ফ্রি, কোনো অতিরিক্ত শর্ত নেই।
            </p>
          </div>
          
          <div className="card bg-[#111] p-8 rounded-xl border border-[#333]">
            <h2 className="text-2xl font-bold mb-4 flex items-center">
              <CheckCircle2 className="mr-3 text-[#2bdc3f]" /> মানি ব্যাক পলিসি (শর্তসাপেক্ষ)
            </h2>
            <p className="text-gray-400 leading-relaxed text-lg">
              প্রোডাক্ট ড্যামেজ বা ভুল প্রোডাক্ট ডেলিভারি হলে আমরা রিপ্লেসমেন্ট বা মানি ব্যাক গ্যারান্টি প্রদান করি। আমাদের কাস্টমার সাপোর্ট টিম সবসময় আপনার সমস্যা সমাধানে প্রস্তুত।
            </p>
          </div>
        </div>

        <div className="mt-12 text-center">
          <Link href="/#order-form" className="btn btn-primary animate-pulse inline-block" style={{ padding: '1rem 2.5rem', fontSize: '1.2rem' }}>
            অর্ডার করতে চাই →
          </Link>
        </div>
      </div>
      
      {/* Footer */}
      <footer style={{ padding: '2rem 0', textAlign: 'center', borderTop: '1px solid #333', backgroundColor: '#111', marginTop: '4rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>© {new Date().getFullYear()} XXXL Essential Oil. All Rights Reserved.</p>
        <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
          <Link href="/benefits" className="hover:text-white text-gray-400 transition-colors">উপকারিতা</Link>
          <Link href="/reviews" className="hover:text-white text-gray-400 transition-colors">গ্রাহক রিভিউ</Link>
          <Link href="/honesty" className="hover:text-white text-[#2bdc3f] transition-colors">আমাদের সততা</Link>
        </div>
      </footer>
    </div>
  );
}
