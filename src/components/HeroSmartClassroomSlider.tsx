import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Stethoscope } from 'lucide-react';
import smartAnatomyImg from '../assets/images/smart_classroom_anatomy_1795973510089.jpg';
import smartProfessorImg from '../assets/images/smart_classroom_professor_1795973510919.jpg';
import smartSimulationImg from '../assets/images/smart_classroom_simulation_1795973511483.jpg';
import smartMicroscopeImg from '../assets/images/smart_classroom_microscope_1795973512641.jpg';
import smartAuditoriumImg from '../assets/images/smart_classroom_auditorium_1795973512192.jpg';
import smartStudyPodImg from '../assets/images/smart_classroom_study_pod_1795973512841.jpg';
import smartLibraryImg from '../assets/images/hero_white_coat_dream_1795542509912.jpg';

type ClassroomBoardVariant = 'cardiac' | 'nephron' | 'omr';

interface SmartClassroomSlide {
  id: string;
  indexLabel: string;
  title: string;
  caption: string;
  image?: string;
  alt?: string;
  boardVariant?: ClassroomBoardVariant;
}

const SMART_CLASSROOM_SLIDES: SmartClassroomSlide[] = [
  {
    id: 'anatomy-lecture',
    indexLabel: '০১',
    title: '৩ডি হৃৎপিণ্ড ও অ্যানাটমি স্মার্ট লেকচার হল',
    caption: '৪কে ইন্টারঅ্যাক্টিভ ডিসপ্লেতে রক্ত সংবহনতন্ত্র ও হৃৎপিণ্ডের কপাটিকা পাঠদান',
    image: smartAnatomyImg,
    alt: 'মেডিকেল স্মার্ট ক্লাসরুমে বড় ৪কে ডিসপ্লেতে থ্রিডি মানব হৃৎপিণ্ডের অ্যানাটমি লেকচার ও সাদা অ্যাপ্রোন পরা শিক্ষার্থীরা',
  },
  {
    id: 'biology-professor',
    indexLabel: '০২',
    title: 'কোষতত্ত্ব ও DNA হেলিক্স ডিজিটাল হোয়াইটবোর্ড',
    caption: 'ট্যাবলেট ও স্মার্ট বোর্ডে মাইটোসিস, মায়োসিস ও জেনেটিক্সের সরাসরি অনুশীলন',
    image: smartProfessorImg,
    alt: 'মেডিকেল কলেজের স্মার্ট ক্লাসরুমে অধ্যাপক ডিজিটাল বোর্ডে কোষ বিভাজন ও ডিএনএ গঠন পড়াচ্ছেন',
  },
  {
    id: 'clinical-simulation',
    indexLabel: '০৩',
    title: 'ভার্চুয়াল ডিসেকশন টেবিল ও ক্লিনিক্যাল সিমুলেশন ল্যাব',
    caption: 'লাইভ ইসিজি তরঙ্গ, ভাইটাল সাইন মনিটর ও ডিজিটাল ক্যাডাভার বিশ্লেষণ',
    image: smartSimulationImg,
    alt: 'ইন্টারঅ্যাক্টিভ অ্যানাটমি টেবিল ও ওয়াল ইসিজি মনিটরের সামনে মেডিকেল শিক্ষার্থীদের দলগত অনুশীলন',
  },
  {
    id: 'histology-lab',
    indexLabel: '০৪',
    title: 'ডিজিটাল মাইক্রোস্কোপি ও হিস্টোলজি স্মার্ট ল্যাব',
    caption: 'প্রতিটি মাইক্রোস্কোপ যুক্ত রয়েছে মনিটরে—কোষ ও টিস্যুর সূক্ষ্ম প্রস্থচ্ছেদ পর্যবেক্ষণ',
    image: smartMicroscopeImg,
    alt: 'আধুনিক হিস্টোলজি স্মার্ট ল্যাবে ডিজিটাল মাইক্রোস্কোপ ও ওভারহেড মনিটরে টিস্যু স্লাইড বিশ্লেষণ',
  },
  {
    id: 'respiratory-auditorium',
    indexLabel: '০৫',
    title: 'ডুয়াল-স্ক্রিন শ্বসন ও ফিজিওলজি অডিটোরিয়াম',
    caption: 'ফুসফুসের অ্যালভিওলাস, বোর প্রভাব ও এক্স-রে কেস স্টাডির সমন্বিত ক্লাস',
    image: smartAuditoriumImg,
    alt: 'আধুনিক মেডিকেল অডিটোরিয়ামে দ্বৈত স্মার্ট স্ক্রিনে শ্বসনতন্ত্রের ফিজিওলজি ক্লাস ও শিক্ষার্থীরা',
  },
  {
    id: 'pharmacology-pod',
    indexLabel: '০৬',
    title: 'কোলাবোরেটিভ স্মার্ট স্টাডি পড ও কঙ্কাল মডেল',
    caption: 'ক্ষুদ্র দলে ফার্মাকোলজি, স্নায়ুতন্ত্র ও কঙ্কালতন্ত্রের তুলনামূলক আলোচনা',
    image: smartStudyPodImg,
    alt: 'মেডিকেল স্মার্ট স্টাডি পডে কঙ্কাল মডেল ও ফার্মাকোলজি চার্টসহ চারজন শিক্ষার্থীর দলগত পড়াশোনা',
  },
  {
    id: 'smart-library',
    indexLabel: '০৭',
    title: 'মেডিকেল ডিজিটাল লাইব্রেরি ও রিসার্চ কর্নার',
    caption: 'মূল পাঠ্যবই, অ্যাটলাস ও ডিজিটাল প্রশ্নব্যাংকের সমন্বিত স্ব-অধ্যয়ন পরিবেশ',
    image: smartLibraryImg,
    alt: 'মেডিকেল কলেজের আধুনিক লাইব্রেরিতে সাদা অ্যাপ্রোন ও স্টেথোস্কোপসহ পাঠ্যবই অধ্যয়নরত শিক্ষার্থী',
  },
  {
    id: 'cardiac-board',
    indexLabel: '০৮',
    title: 'স্মার্ট বোর্ড: ০.৮ সেকেন্ড কার্ডিয়াক চক্র ও ECG মনিটর',
    caption: 'SA ও AV নোডের উদ্দীপনা পরিবহন এবং P-QRS-T তরঙ্গের রিয়েল-টাইম ভিজ্যুয়ালাইজেশন',
    boardVariant: 'cardiac',
  },
  {
    id: 'nephron-board',
    indexLabel: '০৯',
    title: 'স্মার্ট বোর্ড: নেফ্রন আল্ট্রাফিল্ট্রেশন ও GFR প্রবাহ',
    caption: 'PCT, হেনলির লুপ ও DCT-তে ADH ও অ্যালডোস্টেরনের অসমোরেগুলেশন প্রক্রিয়া',
    boardVariant: 'nephron',
  },
  {
    id: 'omr-board',
    indexLabel: '১০',
    title: 'স্মার্ট ক্লাসরুম OMR ও ১০০ নম্বরের মানবণ্টন প্যানেল',
    caption: 'জীববিজ্ঞান ৩০ · রসায়ন ২৫ · পদার্থ ২০ · ইংরেজি ১৫ · জিকে ১০ এবং -০.২৫ নেগেটিভ হিসাব',
    boardVariant: 'omr',
  },
];

const SmartBoardInteractiveVisual: React.FC<{ variant: ClassroomBoardVariant }> = ({ variant }) => {
  if (variant === 'cardiac') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#130D29] via-[#1B133B] to-[#0D091D] p-5 sm:p-7 flex flex-col justify-between text-white select-none">
        <div className="flex items-center justify-between text-xs text-violet-200/90 border-b border-white/10 pb-2.5">
          <span className="font-semibold">স্মার্ট বোর্ড ০৮ · কার্ডিয়াক সাইকেল ও ECG বিশ্লেষণ</span>
          <span className="font-mono-tabular tabular-nums text-emerald-300">HR ৭২/মি. · ০.৮ সে.</span>
        </div>

        <div className="grid grid-cols-12 gap-4 items-center my-auto py-3">
          <div className="col-span-5 flex items-center justify-center">
            <svg viewBox="0 0 180 180" className="w-full max-w-[165px] h-auto" aria-hidden="true">
              <defs>
                <linearGradient id="heartGlow" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#9F1239" stopOpacity="0.88" />
                </linearGradient>
              </defs>
              <circle cx="90" cy="90" r="78" fill="none" stroke="rgba(167,139,250,0.2)" strokeWidth="1.5" strokeDasharray="4 4" />
              <path
                d="M90 144 C52 118, 36 86, 46 60 C55 38, 82 40, 90 58 C98 40, 125 38, 134 60 C144 86, 128 118, 90 144 Z"
                fill="url(#heartGlow)"
                stroke="#FDA4AF"
                strokeWidth="2"
              />
              <line x1="90" y1="58" x2="90" y2="136" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
              <line x1="50" y1="86" x2="130" y2="86" stroke="rgba(255,255,255,0.35)" strokeWidth="1.5" />
              <circle cx="68" cy="68" r="5" fill="#FDE047" />
              <circle cx="88" cy="84" r="4" fill="#38BDF8" />
              <text x="53" y="59" fill="#FEF08A" fontSize="9" fontWeight="700">SA</text>
              <text x="95" y="82" fill="#BAE6FD" fontSize="9" fontWeight="700">AV</text>
            </svg>
          </div>

          <div className="col-span-7 space-y-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="text-[11px] text-violet-200 mb-1.5 font-medium">লাইভ লিড-II ECG তরঙ্গ</div>
              <svg viewBox="0 0 260 64" className="w-full h-14" aria-hidden="true">
                <polyline
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="0,38 24,38 32,31 40,38 56,38 62,44 69,10 77,54 84,38 104,38 116,28 128,38 156,38 164,31 172,38 188,38 194,44 201,10 209,54 216,38 236,38 248,28 260,38"
                />
              </svg>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono-tabular tabular-nums">
              <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <div className="text-violet-300 text-[11px]">অলিন্দ সিস্টোল</div>
                <div className="font-bold text-white">০.১ সেকেন্ড</div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2">
                <div className="text-violet-300 text-[11px]">নিলয় সিস্টোল</div>
                <div className="font-bold text-white">০.৩ সেকেন্ড</div>
              </div>
            </div>
          </div>
        </div>

        <div className="h-8" />
      </div>
    );
  }

  if (variant === 'nephron') {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#0B1120] p-5 sm:p-7 flex flex-col justify-between text-white select-none">
        <div className="flex items-center justify-between text-xs text-sky-200/90 border-b border-white/10 pb-2.5">
          <span className="font-semibold">স্মার্ট বোর্ড ০৯ · নেফ্রন ও মূত্র সৃষ্টি ফিজিওলজি</span>
          <span className="font-mono-tabular tabular-nums text-sky-300">GFR ১২৫ mL/মিনিট</span>
        </div>

        <div className="grid grid-cols-12 gap-4 items-center my-auto py-3">
          <div className="col-span-6">
            <svg viewBox="0 0 220 155" className="w-full h-auto" aria-hidden="true">
              <path
                d="M42 40 C22 40, 22 72, 42 72 L75 72 C85 72, 92 80, 92 94 L92 128 C92 142, 114 142, 114 128 L114 66 C114 50, 128 48, 146 48 L178 48 L178 136"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <circle cx="44" cy="56" r="14" fill="#F43F5E" fillOpacity="0.85" stroke="#FDA4AF" strokeWidth="2" />
              <line x1="178" y1="74" x2="196" y2="74" stroke="#A78BFA" strokeWidth="3" />
              <line x1="178" y1="104" x2="196" y2="104" stroke="#A78BFA" strokeWidth="3" />
              <text x="16" y="28" fill="#BAE6FD" fontSize="9.5" fontWeight="600">গ্লোমেরুলাস</text>
              <text x="64" y="61" fill="#E0F2FE" fontSize="9">PCT</text>
              <text x="86" y="150" fill="#7DD3FC" fontSize="9">হেনলির লুপ</text>
              <text x="128" y="38" fill="#E0F2FE" fontSize="9">DCT</text>
              <text x="150" y="148" fill="#C4B5FD" fontSize="9">সংগ্রাহী</text>
            </svg>
          </div>

          <div className="col-span-6 space-y-2.5 text-xs">
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="font-semibold text-sky-200">১. অতিপরিস্রাবণ (Ultrafiltration)</div>
              <div className="text-white/80 text-[11px] mt-0.5 font-mono-tabular tabular-nums">
                দৈনিক ১৮০ লিটার ফিল্ট্রেট → ১.৫ লিটার মূত্র
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
              <div className="font-semibold text-violet-200">২. ADH ও অ্যালডোস্টেরন</div>
              <div className="text-white/80 text-[11px] mt-0.5">
                DCT ও সংগ্রাহী নালিকায় পানি ও Na⁺ পুনঃশোষণ
              </div>
            </div>
          </div>
        </div>

        <div className="h-8" />
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-[#17102E] via-[#221647] to-[#110B22] p-5 sm:p-7 flex flex-col justify-between text-white select-none">
      <div className="flex items-center justify-between text-xs text-violet-200/90 border-b border-white/10 pb-2.5">
        <span className="font-semibold">স্মার্ট বোর্ড ১০ · মেডিকেল ভর্তি পরীক্ষার মানবণ্টন</span>
        <span className="font-mono-tabular tabular-nums text-amber-300">১০০ নম্বর · ৬০ মিনিট</span>
      </div>

      <div className="grid grid-cols-12 gap-4 items-center my-auto py-3">
        <div className="col-span-7 space-y-2 text-xs">
          {[
            { name: 'জীববিজ্ঞান (১ম ও ২য়)', marks: '৩০', pct: '92%', color: 'bg-emerald-400' },
            { name: 'রসায়ন (১ম ও ২য়)', marks: '২৫', pct: '78%', color: 'bg-violet-400' },
            { name: 'পদার্থবিজ্ঞান (১ম ও ২য়)', marks: '২০', pct: '64%', color: 'bg-sky-400' },
            { name: 'ইংরেজি', marks: '১৫', pct: '50%', color: 'bg-amber-400' },
            { name: 'সাধারণ জ্ঞান', marks: '১০', pct: '36%', color: 'bg-rose-400' },
          ].map((row) => (
            <div key={row.name} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-white/90">
                <span>{row.name}</span>
                <span className="font-mono-tabular tabular-nums font-bold">{row.marks} নম্বর</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className={`h-full rounded-full ${row.color}`} style={{ width: row.pct }} />
              </div>
            </div>
          ))}
        </div>

        <div className="col-span-5 rounded-xl border border-white/12 bg-white/[0.04] p-3 space-y-2.5">
          <div className="text-[11px] font-semibold text-violet-200">ডিজিটাল ওএমআর শিট</div>
          <div className="space-y-1.5 font-mono-tabular tabular-nums text-[10px]">
            {[
              { q: '০১', ans: 1 },
              { q: '০২', ans: 0 },
              { q: '০৩', ans: 2 },
              { q: '০৪', ans: 3 },
            ].map((item) => (
              <div key={item.q} className="flex items-center justify-between">
                <span className="text-white/75">{item.q}</span>
                <div className="flex items-center gap-1.5">
                  {['ক', 'খ', 'গ', 'ঘ'].map((opt, idx) => (
                    <span
                      key={opt}
                      className={`w-4 h-4 rounded-full inline-flex items-center justify-center border text-[9px] ${
                        idx === item.ans
                          ? 'bg-[#8B5CF6] border-violet-300 text-white font-bold'
                          : 'border-white/25 text-white/60'
                      }`}
                    >
                      {opt}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="text-[10px] text-amber-200/90 border-t border-white/10 pt-1.5 font-mono-tabular tabular-nums">
            ভুল উত্তরে -০.২৫ কর্তন
          </div>
        </div>
      </div>

      <div className="h-8" />
    </div>
  );
};

export const HeroSmartClassroomSlider: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [failedSlides, setFailedSlides] = useState<Record<string, boolean>>({});
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const totalSlides = SMART_CLASSROOM_SLIDES.length;
  const activeSlide = SMART_CLASSROOM_SLIDES[activeIndex];

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setPrefersReducedMotion(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (isPaused || isHovered || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, isHovered, prefersReducedMotion, totalSlides]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <div
      className="w-full flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#6D4ACF] rounded-2xl"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-roledescription="carousel"
      aria-label="১০টি মেডিকেল স্মার্ট ক্লাসরুম স্লাইডার"
    >
      {/* 16:9 Main Visual Viewport */}
      <div className="relative w-full aspect-[16/9] min-h-[240px] sm:min-h-[300px] lg:min-h-[340px] rounded-2xl overflow-hidden border border-white/85 dark:border-white/15 bg-[#160F2E]">
        {SMART_CLASSROOM_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const imgFailed = Boolean(failedSlides[slide.id]);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-300 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {slide.image && !imgFailed ? (
                <img
                  src={slide.image}
                  alt={slide.alt || slide.title}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedSlides((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className="w-full h-full object-cover object-center"
                />
              ) : slide.boardVariant ? (
                <SmartBoardInteractiveVisual variant={slide.boardVariant} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-8 bg-gradient-to-br from-[#2B1C54] via-[#1C123A] to-[#110B24] text-white text-center">
                  <Stethoscope className="w-11 h-11 text-violet-300" />
                  <p className="text-base font-semibold">{slide.title}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Measured Contrast Scrim for Active Classroom Caption */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/90 via-black/55 to-transparent px-4 sm:px-5 pt-10 pb-3.5 sm:pb-4">
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-0.5 max-w-lg">
              <div className="text-[11px] sm:text-xs font-medium text-violet-200/95 font-mono-tabular tabular-nums">
                স্মার্ট ক্লাসরুম {activeSlide.indexLabel} / ১০
              </div>
              <h2 className="text-sm sm:text-base font-bold text-white leading-snug">
                {activeSlide.title}
              </h2>
              <p className="text-[11px] sm:text-xs text-white/85 line-clamp-1">
                {activeSlide.caption}
              </p>
            </div>
          </div>
        </div>

        {/* Left / Right Controls (>= 40px touch target) */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={goPrev}
            aria-label="পূর্ববর্তী ক্লাসরুম স্লাইড"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-black/55 hover:bg-black/75 text-white border border-white/20 backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'স্লাইডশো চালু করুন' : 'স্লাইডশো থামান'}
            title={isPaused ? 'চালু করুন' : 'বিরতি'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-black/55 hover:bg-black/75 text-white border border-white/20 backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="পরবর্তী ক্লাসরুম স্লাইড"
            className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-black/55 hover:bg-black/75 text-white border border-white/20 backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-white"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 10-Slide Selector Bar (Single-Line Tabular Controls) */}
      <div
        role="tablist"
        aria-label="স্মার্ট ক্লাসরুম স্লাইড তালিকা"
        className="grid grid-cols-5 sm:grid-cols-10 gap-1.5 p-1.5 glass-segment-track rounded-xl"
      >
        {SMART_CLASSROOM_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`স্লাইড ${slide.indexLabel}: ${slide.title}`}
              title={slide.title}
              onClick={() => setActiveIndex(idx)}
              className={`h-9 sm:h-8 rounded-lg text-xs font-mono-tabular tabular-nums font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#6D4ACF] ${
                isActive
                  ? 'glass-segment-active text-[#6D4ACF] dark:text-white'
                  : 'text-[#554578] dark:text-[#B6ABD6] hover:text-[#1D1336] dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10'
              }`}
            >
              {slide.indexLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
};
