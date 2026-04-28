import Link from 'next/link';
import { Star, Quote } from 'lucide-react';
import Image from 'next/image';

export default function ReviewsPage() {
  const reviews = [
    {
      name: 'রাকিবুল ইসলাম',
      location: 'ঢাকা',
      rating: 5,
      date: '২ দিন আগে',
      text: 'প্রোডাক্টটি সত্যিই অনেক ভালো। মাত্র এক সপ্তাহ ব্যবহারেই আমি ভালো পরিবর্তন লক্ষ্য করেছি। প্যাকেজিং এবং ডেলিভারি সিস্টেমও অসাধারণ।'
    },
    {
      name: 'সোহেল রানা',
      location: 'চট্টগ্রাম',
      rating: 5,
      date: '৫ দিন আগে',
      text: 'প্রথমে বিশ্বাস করিনি, কিন্তু ব্যবহার করার পর বুঝতে পারলাম এটি সত্যিই কাজ করে। কোনো পার্শ্বপ্রতিক্রিয়া নেই, এটি সবচেয়ে ভালো দিক।'
    },
    {
      name: 'আরিফ হোসেন',
      location: 'সিলেট',
      rating: 4,
      date: '১ সপ্তাহ আগে',
      text: 'অর্ডার করার ২ দিনের মধ্যেই প্রোডাক্ট হাতে পেয়েছি। কোয়ালিটি বেশ প্রিমিয়াম। কাজও করছে ভালো।'
    },
    {
      name: 'মাহমুদ হাসান',
      location: 'রাজশাহী',
      rating: 5,
      date: '২ সপ্তাহ আগে',
      text: 'ভাই, আপনাদের প্রোডাক্ট আসলেই ১০০% অরিজিনাল। অনেক জায়গা থেকে ঠকেছি, কিন্তু আপনাদেরটা বেস্ট। ধন্যবাদ।'
    },
    {
      name: 'তারেক রহমান',
      location: 'খুলনা',
      rating: 5,
      date: '৩ সপ্তাহ আগে',
      text: 'আমি সাধারণত রিভিউ দেই না, কিন্তু এটা নিয়ে কিছু না বলে পারলাম না। অত্যন্ত কার্যকরী এবং সেফ একটি অয়েল।'
    },
    {
      name: 'ইমরান শেখ',
      location: 'বরিশাল',
      rating: 5,
      date: '১ মাস আগে',
      text: 'গোপনীয়তা বজায় রেখে ডেলিভারি দেওয়ার জন্য ধন্যবাদ। প্রোডাক্টের মান নিয়ে কোনো অভিযোগ নেই। অসাধারণ!'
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
          <div className="inline-flex items-center justify-center p-3 bg-[#111] rounded-full mb-6 border border-[#333]">
            <div className="flex text-yellow-400 mr-2">
              {[...Array(5)].map((_, i) => <Star key={i} className="fill-current w-5 h-5" />)}
            </div>
            <span className="font-bold">৪.৯/৫ এভারেজ রেটিং</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">সন্তুষ্ট গ্রাহকদের মতামত</h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">আমাদের প্রোডাক্ট ব্যবহার করে হাজারো গ্রাহক উপকৃত হয়েছেন। তাদের অভিজ্ঞতা জানুন।</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {reviews.map((review, index) => (
            <div key={index} className="card bg-[#111] p-8 rounded-xl border border-[#333] relative">
              <Quote className="absolute top-6 right-6 text-[#222] w-12 h-12" />
              <div className="flex text-yellow-400 mb-4">
                {[...Array(review.rating)].map((_, i) => <Star key={i} className="fill-current w-4 h-4" />)}
              </div>
              <p className="text-gray-300 leading-relaxed mb-6 italic">"{review.text}"</p>
              <div className="flex items-center mt-auto">
                <div className="w-10 h-10 bg-[#333] rounded-full flex items-center justify-center font-bold text-[#2bdc3f] mr-3">
                  {review.name.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold">{review.name}</h4>
                  <div className="flex items-center text-xs text-gray-500">
                    <span>{review.location}</span>
                    <span className="mx-2">•</span>
                    <span>{review.date}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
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
          <Link href="/reviews" className="hover:text-white text-[#2bdc3f] transition-colors">গ্রাহক রিভিউ</Link>
          <Link href="/honesty" className="hover:text-white text-gray-400 transition-colors">আমাদের সততা</Link>
        </div>
      </footer>
    </div>
  );
}
