import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function distinctNumericOpts(
  correctVal: number,
  candidates: number[],
  format: (n: number) => string,
  stepFallback = 5
): string[] {
  const seen = new Set<string>([format(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = format(c);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    if (out.length === 4) break;
  }
  let offset = stepFallback;
  while (out.length < 4) {
    const s = format(correctVal + offset);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    offset += stepFallback;
  }
  return out;
}

function distinctStringOpts(correctVal: string, pool: string[], seedIdx: number): string[] {
  const seen = new Set<string>([correctVal]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const item = pool[(seedIdx * 5 + i) % pool.length];
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function buildBio2StructuredAG(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio2_ag_${String(seq++).padStart(4, '0')}`;

  // 1. WBC Differential Counts (15 totals × 4 cell types = 60 MCQs)
  const wbcTotals = [4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000, 12000, 14000, 15000, 16000, 18000, 20000, 25000];
  wbcTotals.forEach((tot) => {
    const neut = Math.round(tot * 0.65);
    const lymph = Math.round(tot * 0.25);
    const mono = Math.round(tot * 0.06);
    const eos = Math.round(tot * 0.03);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `একজন রোগীর মোট শ্বেত রক্তকণিকা (WBC) ${toBnDigits(tot)}/mm³ এবং নিউট্রোফিলের হার ৬৫% হলে প্রতি ঘনমিলিমিটার রক্তে নিউট্রোফিলের সংখ্যা কত?`,
        correct: `${toBnDigits(neut)}টি/mm³`,
        distractors: distinctNumericOpts(neut, [lymph, mono, neut + 650, Math.max(200, neut - 550)], (n) => `${toBnDigits(n)}টি/mm³`, 400),
        explanation: `${toBnDigits(tot)}-এর ৬৫% = ${toBnDigits(neut)}টি নিউট্রোফিল/mm³।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · WBC ডিফারেন্সিয়াল কাউন্ট',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch10_immunity',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `রক্তে মোট WBC ${toBnDigits(tot)}/mm³ ও লিম্ফোসাইটের হার ২৫% হলে প্রতি ঘনমিলিমিটারে লিম্ফোসাইট (B, T ও NK কোষ) সংখ্যা কত?`,
        correct: `${toBnDigits(lymph)}টি/mm³`,
        distractors: distinctNumericOpts(lymph, [neut, mono, lymph + 450, Math.max(100, lymph - 350)], (n) => `${toBnDigits(n)}টি/mm³`, 300),
        explanation: `${toBnDigits(tot)}-এর ২৫% (১/৪) = ${toBnDigits(lymph)}টি লিম্ফোসাইট/mm³।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১০ · লিম্ফোসাইট গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch10_immunity',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `যদি মোট WBC ${toBnDigits(tot)}/mm³ হয় এবং মনোসাইট ৬% থাকে, তবে প্রতি ঘনমিলিমিটার রক্তে কতটি মনোসাইট পাওয়া যাবে?`,
        correct: `${toBnDigits(mono)}টি/mm³`,
        distractors: distinctNumericOpts(mono, [eos, lymph, mono + 180, Math.max(40, mono - 120)], (n) => `${toBnDigits(n)}টি/mm³`, 95),
        explanation: `${toBnDigits(tot)}-এর ৬% = ${toBnDigits(mono)}টি মনোসাইট/mm³।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১০ · মনোসাইট গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch10_immunity',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `মোট WBC ${toBnDigits(tot)}/mm³ রক্তে ইওসিনোফিল ৩% হলে এর পরম সংখ্যা কতটি/mm³ হবে?`,
        correct: `${toBnDigits(eos)}টি/mm³`,
        distractors: distinctNumericOpts(eos, [mono, eos + 90, eos + 210, Math.max(20, eos - 60)], (n) => `${toBnDigits(n)}টি/mm³`, 55),
        explanation: `${toBnDigits(tot)}-এর ৩% = ${toBnDigits(eos)}টি ইওসিনোফিল/mm³ (অ্যালার্জি ও কৃমিতে এটি বাড়ে)।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ইওসিনোফিল গণনা',
      })
    );
  });

  // 2. Fever & Hypothermia Body Temperature Scale Conversions (12 MCQs)
  const tempPairs = [
    { c: 35.0, f: 95.0, state: 'হাইপোথার্মিয়া' },
    { c: 36.0, f: 96.8, state: 'স্বাভাবিকের নিচে মৃদু শীতলতা' },
    { c: 37.0, f: 98.6, state: 'আদর্শ স্বাভাবিক দেহতাপমাত্রা' },
    { c: 37.5, f: 99.5, state: 'স্বাভাবিকের ঊর্ধ্বসীমা' },
    { c: 38.0, f: 100.4, state: 'মৃদু জ্বর' },
    { c: 38.5, f: 101.3, state: 'মাঝারি জ্বর' },
    { c: 39.0, f: 102.2, state: 'মাঝারি-উচ্চ জ্বর' },
    { c: 39.5, f: 103.1, state: 'উচ্চ জ্বর' },
    { c: 40.0, f: 104.0, state: 'উচ্চ জ্বর (ঝুঁকিপূর্ণ)' },
    { c: 40.5, f: 104.9, state: 'অতি উচ্চ জ্বর' },
    { c: 41.0, f: 105.8, state: 'হাইপারপাইরেক্সিয়া (মস্তিষ্কের প্রোটিন ঝুঁকি)' },
    { c: 41.5, f: 106.7, state: 'প্রাণঘাতী হাইপারপাইরেক্সিয়া' },
  ];
  tempPairs.forEach((tp) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch10_immunity',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `থার্মোমিটারে কোনো রোগীর দেহের তাপমাত্রা ${toBnDigits(tp.f)}°F (${tp.state}) পাওয়া গেলে সেলসিয়াস স্কেলে এই তাপমাত্রা কত °C?`,
        correct: `${toBnDigits(tp.c)}°C`,
        distractors: distinctNumericOpts(tp.c, [tp.c + 1.2, tp.c - 1.1, tp.c + 2.4, tp.c - 2.3], (n) => `${toBnDigits(Number(n.toFixed(1)))}°C`, 0.9),
        explanation: `C = (F − ৩২) × (৫/৯) = (${toBnDigits(tp.f)} − ৩২) × (৫/৯) = ${toBnDigits(tp.c)}°C।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১০ · জ্বর ও থার্মোরেগুলেশন',
      })
    );
  });

  // 3. CO2 Transport Forms Partition Drills (15 × 3 = 45 MCQs)
  const co2Vols = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1200, 1500, 2000, 2500, 3000];
  co2Vols.forEach((v) => {
    const bicarb = Math.round(v * 0.7);
    const carbamino = Math.round(v * 0.23);
    const diss = Math.round(v * 0.07);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কলাকোষ থেকে শিরার রক্তে মোট ${toBnDigits(v)} mL CO₂ পরিবাহিত হলে তার মধ্যে প্রায় কত mL বাইকার্বনেট (HCO₃⁻ — ৭০%) আয়নরূপে পরিবাহিত হয়?`,
        correct: `${toBnDigits(bicarb)} mL`,
        distractors: distinctNumericOpts(bicarb, [carbamino, diss, bicarb + 85, Math.max(10, bicarb - 80)], (n) => `${toBnDigits(n)} mL`, 45),
        explanation: `রক্তে মোট CO₂-এর ~৭০% বাইকার্বনেট রূপে পরিবাহিত হয়। তাই ${toBnDigits(v)} × ৭০% = ${toBnDigits(bicarb)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · বাইকার্বনেট রূপে CO₂',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'dental',
        question: `রক্তে ${toBnDigits(v)} mL CO₂-এর মধ্যে ২৩% কার্বামিনো যৌগরূপে পরিবাহিত হলে এর আয়তন কত mL?`,
        correct: `${toBnDigits(carbamino)} mL`,
        distractors: distinctNumericOpts(carbamino, [bicarb, diss, carbamino + 35, Math.max(5, carbamino - 25)], (n) => `${toBnDigits(n)} mL`, 18),
        explanation: `প্রায় ২৩% CO₂ গ্লোবিনের –NH₂ গ্রুপের সাথে যুক্ত হয়ে কার্বামিনোহিমোগ্লোবিন তৈরি করে = ${toBnDigits(carbamino)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · কার্বামিনোহিমোগ্লোবিন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `মোট ${toBnDigits(v)} mL CO₂ পরিবহনে প্লাজমায় ভৌত দ্রবণরূপে (প্রায় ৭%) কত mL CO₂ দ্রবীভূত থাকে?`,
        correct: `${toBnDigits(diss)} mL`,
        distractors: distinctNumericOpts(diss, [carbamino, bicarb, diss + 19, Math.max(2, diss - 12)], (n) => `${toBnDigits(n)} mL`, 11),
        explanation: `মোট CO₂-এর প্রায় ৭% (বা ৫–৭%) প্লাজমার পানিতে ভৌত দ্রবণে থাকে = ${toBnDigits(diss)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · দ্রবীভূত CO₂',
      })
    );
  });

  // 4. Clotting Factors I–XIII Matrix (13 × 3 = 39 MCQs)
  const clottingFactors = [
    { roman: 'ফ্যাক্টর I', name: 'ফাইব্রিনোজেন (Fibrinogen)', role: 'যকৃতে তৈরি দ্রবণীয় প্রোটিন যা থ্রম্বিনের ক্রিয়ায় অদ্রবণীয় ফাইব্রিন জালক তৈরি করে' },
    { roman: 'ফ্যাক্টর II', name: 'প্রোথ্রম্বিন (Prothrombin)', role: 'ভিটামিন K-নির্ভর প্রোটিন যা সক্রিয় থ্রম্বিনে পরিণত হয়ে তঞ্চনের কেন্দ্রীয় এনজাইম হয়' },
    { roman: 'ফ্যাক্টর III', name: 'টিস্যু থ্রম্বোপ্লাস্টিন (Tissue Factor)', role: 'ক্ষতিগ্রস্ত টিস্যু ও অণুচক্রিকা থেকে নিঃসৃত হয়ে বহিঃস্থ তঞ্চন পথ শুরু করে' },
    { roman: 'ফ্যাক্টর IV', name: 'ক্যালসিয়াম আয়ন (Ca²⁺)', role: 'অভ্যন্তরীণ ও বহিঃস্থ প্রায় সব তঞ্চন বিক্রিয়ায় অপরিহার্য ধাতব কো-ফ্যাক্টর' },
    { roman: 'ফ্যাক্টর V', name: 'প্রো-অ্যাকসিলারিন (Labile Factor)', role: 'ফ্যাক্টর X-এর সাথে যুক্ত হয়ে প্রোথ্রম্বিনকে থ্রম্বিনে রূপান্তর দ্রুততর করে' },
    { roman: 'ফ্যাক্টর VII', name: 'প্রোকনভার্টিন (Stable Factor)', role: 'টিস্যু ফ্যাক্টরের সাথে মিলে বহিঃস্থ পথ (Extrinsic pathway) সক্রিয় করে' },
    { roman: 'ফ্যাক্টর VIII', name: 'অ্যান্টিহিমোফিলিক ফ্যাক্টর A', role: 'অভ্যন্তরীণ পথে ফ্যাক্টর IX-এর সহায়ক (এর অভাবে ক্লাসিক হিমোফিলিয়া A হয়)' },
    { roman: 'ফ্যাক্টর IX', name: 'ক্রিসমাস ফ্যাক্টর (প্লাজমা থ্রম্বোপ্লাস্টিন কম্পোনেন্ট)', role: 'অ্যান্টিহিমোফিলিক ফ্যাক্টর B (এর অভাবে হিমোফিলিয়া B বা ক্রিসমাস ডিজিজ হয়)' },
    { roman: 'ফ্যাক্টর X', name: 'স্টুয়ার্ট-প্রাওয়ার ফ্যাক্টর', role: 'অভ্যন্তরীণ ও বহিঃস্থ উভয় পথের মিলনবিন্দু যা প্রোথ্রম্বিনেজ কমপ্লেক্স গড়ে' },
    { roman: 'ফ্যাক্টর XI', name: 'প্লাজমা থ্রম্বোপ্লাস্টিন অ্যান্টিসিডেন্ট (PTA)', role: 'সক্রিয় XII দ্বারা উদ্দীপিত হয়ে অভ্যন্তরীণ পথে ফ্যাক্টর IX-কে সক্রিয় করে (হিমোফিলিয়া C)' },
    { roman: 'ফ্যাক্টর XII', name: 'হেগম্যান ফ্যাক্টর (Glass/Contact Factor)', role: 'কাচের নল বা ক্ষতিগ্রস্ত কোলাজেনের সংস্পর্শে সক্রিয় হয়ে অভ্যন্তরীণ পথ আরম্ভ করে' },
    { roman: 'ফ্যাক্টর XIII', name: 'ফাইব্রিন স্থিতিকারী ফ্যাক্টর (FSF / Laki-Lorand)', role: 'ফাইব্রিন সূত্রগুলোর মাঝে শক্ত সমযোজী ক্রস-লিঙ্ক তৈরি করে জমাট স্থায়ী করে' },
  ];

  const allCfNames = clottingFactors.map((c) => c.name);
  const allCfRomans = clottingFactors.map((c) => c.roman);
  const allCfRoles = clottingFactors.map((c) => c.role);

  clottingFactors.forEach((cf, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `রক্ত তঞ্চনের (Blood Clotting) ${cf.roman}-এর প্রকৃত নাম কোনটি?`,
        correct: cf.name,
        distractors: distinctStringOpts(cf.name, allCfNames, idx),
        explanation: `${cf.roman} হলো ${cf.name}: ${cf.role}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · রক্ত তঞ্চন ফ্যাক্টর',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `রক্ত তঞ্চন ফ্যাক্টর "${cf.name}" কত নম্বর ফ্যাক্টর হিসেবে পরিচিত?`,
        correct: cf.roman,
        distractors: distinctStringOpts(cf.roman, allCfRomans, idx + 3),
        explanation: `${cf.name} হলো ${cf.roman}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · তঞ্চন ফ্যাক্টর ক্রম',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `রক্ত তঞ্চন ক্যাসকেডে "${cf.name} (${cf.roman})"-এর সুনির্দিষ্ট কাজ কী?`,
        correct: cf.role,
        distractors: distinctStringOpts(cf.role, allCfRoles, idx + 5),
        explanation: `${cf.roman}-এর ভূমিকা: ${cf.role}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · তঞ্চন কৌশল',
      })
    );
  });

  // 5. Menstrual Cycle Ovulation & Fertile Window Predictions (14 × 2 = 28 MCQs)
  const cycleLengths = [24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37];
  cycleLengths.forEach((len) => {
    const ovDay = len - 14;
    const fertStart = ovDay - 4;
    const fertEnd = ovDay + 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একজন নারীর নিয়মিত রজঃচক্রের মোট দৈর্ঘ্য যদি ${toBnDigits(len)} দিন হয়, তবে লুটিয়াল দশা স্থির ১৪ দিন ধরে তার ডিম্বপাত (Ovulation) চক্রের কততম দিনে সংঘটিত হবে?`,
        correct: `${toBnDigits(ovDay)}তম দিনে`,
        distractors: distinctNumericOpts(ovDay, [Math.round(len / 2), ovDay + 4, Math.max(6, ovDay - 4), len - 7], (n) => `${toBnDigits(n)}তম দিনে`, 3),
        explanation: `রজঃচক্রের লুটিয়াল দশা (ওভুলেশন থেকে পরবর্তী মাসিক শুরু) স্থির ১৪ দিন থাকে। তাই ওভুলেশন = ${toBnDigits(len)} − ১৪ = ${toBnDigits(ovDay)}তম দিন।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ওভুলেশন দিন গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${toBnDigits(len)} দিনের রজঃচক্রে ওভুলেশন ${toBnDigits(ovDay)}তম দিনে হলে এবং শুক্রাণু ৪ দিন ও ডিম্বাণু ১ দিন নিষেকক্ষম থাকলে প্রাকৃতিক গর্ভধারণের সর্বাধিক সম্ভাবনাময় উর্বর কাল (Fertile window) কোনটি?`,
        correct: `${toBnDigits(fertStart)}তম – ${toBnDigits(fertEnd)}তম দিন`,
        distractors: distinctNumericOpts(
          fertStart,
          [1, ovDay + 3, Math.max(2, fertStart - 5), fertStart + 6],
          (n) => `${toBnDigits(n)}তম – ${toBnDigits(n + 5)}তম দিন`,
          4
        ),
        explanation: `ওভুলেশন (${toBnDigits(ovDay)}তম দিন)-এর ৪ দিন আগে থেকে ১ দিন পর অর্থাৎ ${toBnDigits(fertStart)}–${toBnDigits(fertEnd)}তম দিন হলো উর্বর কাল।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · উর্বর কাল নির্ণয়',
      })
    );
  });

  // 6. GI Hormones & Classic Ethology Scenarios Matrix (10 × 3 + 16 × 3 = 78 MCQs)
  const giHormones = [
    { h: 'গ্যাস্ট্রিন (Gastrin)', site: 'পাকস্থলির পাইলোরিক অ্যান্ট্রামের G-কোষ', fn: 'প্যারাইটাল কোষে HCl ও চিফ কোষে পেপসিনোজেন ক্ষরণ বাড়ানো ও পাকস্থলির চলন বৃদ্ধি' },
    { h: 'সিক্রেটিন (Secretin)', site: 'ডিওডেনামের S-কোষ (অম্লীয় কাইমের প্রতিক্রিয়ায়)', fn: 'অগ্ন্যাশয় নালি থেকে বাইকার্বনেটসমৃদ্ধ পানি ক্ষরণ বাড়ানো ও গ্যাস্ট্রিক অ্যাসিড কমানো' },
    { h: 'কোলেসিস্টোকাইনিন (CCK)', site: 'ডিওডেনাম ও জেজুনামের I-কোষ (চর্বি-প্রোটিন পেলে)', fn: 'পিত্তথলি সংকোচন করে পিত্ত ছাড়া, ওড্ডির স্ফিংকটার খোলা ও অগ্ন্যাশয়িক এনজাইম ক্ষরণ' },
    { h: 'GIP (গ্যাস্ট্রিক ইনহিবিটরি পেপটাইড)', site: 'ডিওডেনাম ও জেজুনামের K-কোষ', fn: 'পাকস্থলির HCl ও খালি হওয়া ধীর করা এবং রক্তে গ্লুকোজ এলে অগ্ন্যাশয় থেকে ইনসুলিন বাড়ানো' },
    { h: 'সোমাটোস্ট্যাটিন (GI D-কোষ)', site: 'পাকস্থলি, অন্ত্র ও অগ্ন্যাশয়ের δ-কোষ', fn: 'সকল পরিপাক হরমোন ও পাচক রস ক্ষরণকে সামগ্রিকভাবে বাধা দেওয়া (সর্বজনীন ব্রেক)' },
    { h: 'ঘ্রেলিন (Ghrelin — "ক্ষুধার হরমোন")', site: 'খালি পাকস্থলির ফান্ডাস কোষ', fn: 'মস্তিষ্কের হাইপোথ্যালামাসে সংকেত পাঠিয়ে তীব্র ক্ষুধা উদ্রেক করা (খাওয়ার আগে বাড়ে)' },
    { h: 'লেপ্টিন (Leptin — "তৃপ্তির হরমোন")', site: 'দেহের সাদা মেদকলা (Adipocytes)', fn: 'হাইপোথ্যালামাসে ক্ষুধা দমন করে পর্যাপ্ত শক্তি-তৃপ্তি ও বিপাকীয় হার বজায় রাখা' },
    { h: 'এন্টারোক্রিনিন (Enterocrinin)', site: 'ক্ষুদ্রান্ত্রের মিউকোসাল কোষ', fn: 'ক্রিপ্ট অব লিবারকুন থেকে ক্ষুদ্রান্ত্রের আন্ত্রিক রস (Succus entericus) ক্ষরণ বাড়ানো' },
  ];

  const allGiNames = giHormones.map((g) => g.h);
  const allGiSites = giHormones.map((g) => g.site);
  const allGiFns = giHormones.map((g) => g.fn);

  giHormones.forEach((gi, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পৌষ্টিকতন্ত্রের হরমোন "${gi.h}" কোন স্থান থেকে ক্ষরিত হয়?`,
        correct: gi.site,
        distractors: distinctStringOpts(gi.site, allGiSites, idx),
        explanation: `${gi.h} ক্ষরিত হয় ${gi.site} থেকে; কাজ: ${gi.fn}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · জিআই হরমোন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${gi.fn}" — পরিপাকে এই কাজটি কোন হরমোন নিয়ন্ত্রণ করে?`,
        correct: gi.h,
        distractors: distinctStringOpts(gi.h, allGiNames, idx + 3),
        explanation: `${gi.site} থেকে ক্ষরিত ${gi.h} এই ভূমিকা পালন করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · হরমোনাল নিয়ন্ত্রণ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${gi.h}" ক্ষরিত হওয়ার পর পরিপাকতন্ত্রে কোন মুখ্য প্রভাব ফেলে?`,
        correct: gi.fn,
        distractors: distinctStringOpts(gi.fn, allGiFns, idx + 5),
        explanation: `${gi.h}-এর কাজ: ${gi.fn}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · পরিপাক সমন্বয়',
      })
    );
  });

  // 7. Ethology Textbook Examples Matrix (16 × 3 = 48 MCQs)
  const ethologyEx = [
    { ex: 'তীব্র আলোর উৎসের দিকে অ্যামিবা বা ইউজ্লিনার সাঁতরে যাওয়া', cat: 'ধনাত্মক ফটোট্যাক্সিস (Positive Phototaxis)', bio: 'ইউজ্লিনা ফ্ল্যাজেলা ও চক্ষুবিন্দু ব্যবহার করে সালোকসংশ্লেষণের জন্য আলোয় যায়' },
    { ex: 'পুরুষ ফার্নের শুক্রাণু (অ্যান্থেরোজয়েড) ম্যালিক অ্যাসিডের টানে আর্কিগোনিয়ামে যাওয়া', cat: 'ধনাত্মক কেমোট্যাক্সিস (Positive Chemotaxis)', bio: 'রাসায়নিক পদার্থের ঘনত্বের গ্রেডিয়েন্ট অনুসরণ করে দিকমুখী চলন' },
    { ex: 'তৈলাক্ত/মিঠাপানির মাছ (রুই/স্যামন) নদীর স্রোতের বিপরীত দিকে মুখ করে সাঁতরানো', cat: 'ধনাত্মক রিওট্যাক্সিস (Positive Rheotaxis)', bio: 'জলস্রোতের বিপরীতে অবস্থান ধরে রাখা ও ডিম পাড়তে উজানে যাওয়া' },
    { ex: 'রাতের বন্য মথ বা উড়ন্ত উইপোকা চাঁদ-তারকার সাপেক্ষে নির্দিষ্ট কোণে উড়তে গিয়ে বাতির চারপাশে ঘোরা', cat: 'ট্রান্সভার্স আলোক-অরিয়েন্টেশন / মেনোট্যাক্সিস', bio: 'সূর্য বা চাঁদের সাথে স্থির কোণ বজায় রেখে চলার সহজাত প্রক্রিয়া' },
    { ex: 'আলো কম-বেশি হলে কাঠবিচি/ইউজ্লিনা-পতঙ্গের গতি পরিবর্তিত হয়ে অন্ধকার-আর্দ্র স্থানে স্থির হওয়া (দিকহীন)', cat: 'অর্থোকাইনেসিস / ক্লিনোকাইনেসিস (Kinesis)', bio: 'এখানে প্রাণী নির্দিষ্ট দিকে মুখ না করে কেবল উদ্দীপকের তীব্রতা অনুযায়ী চলার বেগ বদলায়' },
    { ex: 'নারী স্টিকলব্যাক মাছ পুরুষের লাল পেট দেখলেই প্রজনন নাচ বা অন্য পুরুষ আক্রমণ করা', cat: 'সাইন স্টিমুলাস ও FAP (নিকো টিনবার্জেন)', bio: 'লাল রঙের উদ্দীপক না থাকলে মাছের মডেল দেখতে নিখুঁত হলেও আক্রমণ করে না' },
    { ex: 'গ্রে-ল্যাগ রাজহাঁস বাসা থেকে ডিম গড়িয়ে পড়লে ঠোঁটের নিচে টেনে এনে ভেতরে তোলা (বল সরালেও থামে না)', cat: 'ফিক্সড অ্যাকশন প্যাটার্ন (FAP)', bio: 'অন্তর্জাত রিলিজিং মেকানিজমে শুরু হয়ে শেষ পর্যন্ত চলতে থাকা বাঁধাধরা সহজাত আচরণ' },
    { ex: 'সদ্য ডিম ফোটা হাঁসের ছানা কনরাড লরেঞ্জকে মা ভেবে সারিবদ্ধভাবে অনুসরণ করা', cat: 'ইমপ্রিন্টিং (Imprinting / মুদ্রণ শিখন)', bio: 'ক্রিটিক্যাল সংবেদনশীল পিরিয়ডে (প্রথম কয়েক ঘণ্টায়) গঠিত অপরিবর্তনীয় বন্ধন' },
    { ex: 'কাকতাড়ুয়া দেখে প্রথমে ভয় পেলেও কোনো ক্ষতি না হওয়ায় চড়ুই পাখির আর ভয় না পাওয়া', cat: 'হ্যাবিচুয়েশন (Habituation / অভ্যাসগত নিবৃত্তি)', bio: 'নিরীহ বারবার আসা উদ্দীপকের প্রতি সাড়া কমিয়ে শক্তি সাশ্রয় করা' },
    { ex: 'ঘণ্টার শব্দের পর মাংস গুঁড়ো দেওয়ায় পরে শুধু ঘণ্টা বাজলেই পাভলভের কুকুরের লালা ঝরা', cat: 'ক্লাসিক্যাল কন্ডিশনিং (সাপেক্ষ প্রতিবর্ত)', bio: 'নিরপেক্ষ উদ্দীপক ও স্বাভাবিক উদ্দীপকের সহযোগী শিখন (Pavlov)' },
    { ex: 'খাঁচায় ক্ষুধার্ত ইঁদুর লিভার চাপলে খাবার পড়ায় দ্রুত ইচ্ছাকৃতভাবে লিভার চাপা শিখে নেওয়া', cat: 'অপারেন্ট কন্ডিশনিং (স্কিনার)', bio: 'পজিটিভ রিইনফোর্সমেন্ট বা পুরস্কার-শাস্তির মাধ্যমে চেষ্টা-ভুল শিখন' },
    { ex: 'ক্ষুধার্ত শিম্পাঞ্জি "সুলতান"-এর দুটি ছোট লাঠি জোড়া লাগিয়ে ছাদের কলা পেড়ে খাওয়া', cat: 'ইনসাইট লার্নিং (অন্তর্দৃষ্টিমূলক শিখন — কোহলার)', bio: 'পূর্ব-অভিজ্ঞতা ও যুক্তি কাজে লাগিয়ে হঠাৎ সমস্যার সমাধান খুঁজে পাওয়া' },
    { ex: 'মৌচাকে ফিরে স্কাউট মৌমাছি >১০০ মিটার দূরের ফুলের সন্ধান দিতে "৮"-আকৃতির নৃত্য করা', cat: 'ওয়াগল ড্যান্স (কার্ল ফন ফ্রিশ)', bio: 'নৃত্যের সোজা রানের কোণ সূর্যের দিক ও স্থায়িত্ব-কম্পন দূরত্ব জানায়' },
    { ex: 'শিকারি বাজপাখি দেখলে বেল্ডিং স্কুইরেলের নিজের জীবন বিপন্ন করেও দলের বাকিদের সতর্ক ডাক দেওয়া', cat: 'অ্যালট্রুইজম ও কিন সিলেকশন', bio: 'নিকটাত্মীয়দের মাধ্যমে নিজের জিনের টিকে থাকার সম্ভাবনা বাড়ানোর বিবর্তনীয় পরোপকার' },
    { ex: 'পূর্ণিমা-অমাবস্যার জোয়ার-ভাটার সাথে সামঞ্জস্য রেখে সমুদ্রের প্যালোলো কৃমি বা হর্সশু কাঁকড়ার ডিম ছাড়া', cat: 'লুনার ও টাইডাল জৈবিক ছন্দ', bio: 'চাঁদের আকর্ষণ ও জোয়ার-ভাটা চক্রের সাথে সমন্বিত প্রজনন আচরণ' },
    { ex: 'শীতকালে সাইবেরিয়া থেকে অতিথি পাখির বাংলাদেশের হাওর-বাঁওড়ে হাজার মাইল পাড়ি দিয়ে আসা ও বসন্তে ফেরা', cat: 'ঋতুকালীন দ্বিমুখী পরিযান (Migration)', bio: 'খাদ্য প্রাপ্যতা ও প্রজননের অনুকূল তাপমাত্রার জন্য জন্মগত ও পরিবেশগত ন্যাভিগেশন' },
  ];

  const allEthoCats = ethologyEx.map((x) => x.cat);
  const allEthoExs = ethologyEx.map((x) => x.ex);

  ethologyEx.forEach((et, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch12_behavior',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${et.ex}" — প্রাণি-আচরণের এই ধ্রুপদী উদাহরণটি কোন ধরনের আচরণের প্রতিনিধিত্ব করে?`,
        correct: et.cat,
        distractors: distinctStringOpts(et.cat, allEthoCats, idx),
        explanation: `${et.cat}: ${et.bio}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১২ · আচরণগত উদাহরণ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch12_behavior',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `ইথোলজিতে "${et.cat}"-এর সর্বাধিক পরিচিত বা পাঠ্যবই-উল্লিখিত উদাহরণ নিচের কোনটি?`,
        correct: et.ex,
        distractors: distinctStringOpts(et.ex, allEthoExs, idx + 4),
        explanation: `${et.ex} হলো ${et.cat}-এর প্রকৃষ্ট উদাহরণ (${et.bio})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১২ · ইথোলজি উদাহরণ',
      })
    );
  });

  return list;
}
