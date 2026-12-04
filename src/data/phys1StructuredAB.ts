import { McqQuestion } from '../types/learning';
import { BioFactEntry, buildMcq, synthesizeFromFacts, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
}

function distinctNums(
  correctVal: number,
  candidates: number[],
  fmt: (n: number) => string,
  step = 2
): string[] {
  const seen = new Set<string>([fmt(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = fmt(c);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    if (out.length === 4) break;
  }
  let k = step;
  while (out.length < 4) {
    const s = fmt(correctVal + k);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    k += step;
  }
  return out;
}

const PHYS1_HIGH_YIELD_FACTS_AB: BioFactEntry[] = [
  {
    chapterId: 'phys1_ch1_measurement',
    visualLessonId: 'circuits_optics',
    entity: 'শূন্য ত্রুটি সংশোধন (Zero Error Correction)',
    category: 'পরিমাপ যন্ত্রপাতি',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১',
    hallmark: 'প্রকৃত পাঠ পেতে পর্যবেক্ষিত পাঠ থেকে চিহ্নসহ যান্ত্রিক ত্রুটি বিয়োগ করতে হয়',
    metric: 'L = M + V×VC - (±e)',
    metricPrompt: 'ভার্নিয়ার স্কেলে যান্ত্রিক ত্রুটি (±e) থাকলে প্রকৃত দৈর্ঘ্যের সঠিক সমীকরণ কোনটি?',
    note: 'ধনাত্মক শূন্য ত্রুটি পাঠ বেশি দেখায় তাই বিয়োগ হয়; ঋণাত্মক শূন্য ত্রুটি যোগ হয়ে যায়।',
  },
  {
    chapterId: 'phys1_ch2_vector',
    visualLessonId: 'circuits_optics',
    entity: 'অঘূর্ণনশীল ভেক্টর ক্ষেত্র (Irrotational Field)',
    category: 'ভেক্টর ক্যালকুলাস',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২',
    hallmark: 'যেকোনো ভেক্টর ক্ষেত্রের কার্ল (∇ × F) শূন্য হলে ক্ষেত্রটি অঘূর্ণনশীল ও সংরক্ষণশীল হয়',
    metric: '∇ × F = ০',
    metricPrompt: 'কোনো ভেক্টর ক্ষেত্র F সংরক্ষণশীল ও অঘূর্ণনশীল হওয়ার শর্ত কী?',
    note: 'আর ∇·F = ০ হলে ভেক্টর ক্ষেত্রটি সলিনয়ডাল (Solenoidal) হয়।',
  },
  {
    chapterId: 'phys1_ch3_dynamics',
    visualLessonId: 'circuits_optics',
    entity: 'প্রাসের সর্বাধিক উচ্চতা বিন্দু',
    category: 'প্রাস ও গতিবিদ্যা',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩',
    hallmark: 'গতিপথের শীর্ষবিন্দুতে প্রাসের উল্লম্ব বেগ শূন্য এবং বেগ ও ত্বরণের মধ্যবর্তী কোণ ৯০°',
    metric: '৯০°',
    metricPrompt: 'প্রাসের সর্বাধিক উচ্চতায় বেগ ও অভিকর্ষজ ত্বরণের মধ্যবর্তী কোণ কত?',
    note: 'শীর্ষবিন্দুতে কেবল অনুভূমিক বেগ u cosθ বজায় থাকে এবং ত্বরণ g খাড়া নিচের দিকে ক্রিয়া করে।',
  },
  {
    chapterId: 'phys1_ch4_newtonian',
    visualLessonId: 'circuits_optics',
    entity: 'চক্রগতির ব্যাসার্ধ (Radius of Gyration)',
    category: 'ঘূর্ণন গতি',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪',
    hallmark: 'I = MK² সমীকরণের K যা বস্তুর ভরের বণ্টন ও ঘূর্ণন অক্ষের অবস্থানের ওপর নির্ভর করে',
    metric: 'K = √(I/M)',
    metricPrompt: 'M ভর ও I জড়তার ভ্রামকবিশিষ্ট দৃঢ় বস্তুর চক্রগতির ব্যাসার্ধ K কত?',
    note: 'চক্রগতির ব্যাসার্ধ বস্তুর মোট ভরের ওপর নির্ভর করে না, কেবল আকৃতি ও অক্ষের অবস্থানের ওপর নির্ভরশীল।',
  },
  {
    chapterId: 'phys1_ch5_work_energy',
    visualLessonId: 'circuits_optics',
    entity: 'অশ্বক্ষমতা (Horsepower, HP)',
    category: 'ক্ষমতা ও শক্তি',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫',
    hallmark: 'বৈদ্যুতিক মোটর ও পানির পাম্পের ক্ষমতা পরিমাপে ব্যবহৃত ব্যবহারিক একক',
    metric: '৭৪৬ ওয়াট',
    metricPrompt: '১ অশ্বক্ষমতা (1 HP) সমান কত ওয়াট (W)?',
    note: '১ কিলোওয়াট সমান প্রায় ১.৩৪ অশ্বক্ষমতা।',
  },
  {
    chapterId: 'phys1_ch6_gravitation',
    visualLessonId: 'circuits_optics',
    entity: 'ভূ-স্থির উপগ্রহ (Geostationary Satellite)',
    category: 'মহাকর্ষ ও উপগ্রহ',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬',
    hallmark: 'বিষুবীয় তলে পশ্চিম থেকে পূর্বে ২৪ ঘণ্টা পর্যায়কালে আবর্তনরত কৃত্রিম উপগ্রহ',
    metric: 'প্রায় ৩৬০০০ km',
    metricPrompt: 'ভূ-পৃষ্ঠ থেকে ভূ-স্থির উপগ্রহের উচ্চতা প্রায় কত km?',
    note: 'এর আবর্তনকাল ২৪ ঘণ্টা ও কক্ষীয় বেগ প্রায় ৩.০৮ km/s।',
  },
  {
    chapterId: 'phys1_ch7_matter',
    visualLessonId: 'circuits_optics',
    entity: 'পয়সনের অনুপাত (Poisson Ratio, σ)',
    category: 'স্থিতিস্থাপকতা',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭',
    hallmark: 'স্থিতিস্থাপক সীমার মধ্যে পার্শ্ব বিকৃতি ও দৈর্ঘ্য বিকৃতির মাত্রাহীন অনুপাত',
    metric: '-১ থেকে ০.৫',
    metricPrompt: 'তাত্ত্বিকভাবে পয়সনের অনুপাত (σ)-এর মান কোন সীমার মধ্যে থাকে?',
    note: 'বাস্তব কঠিন পদার্থের ক্ষেত্রে σ-এর মান সাধারণত ০ থেকে ০.৫-এর মধ্যে থাকে।',
  },
  {
    chapterId: 'phys1_ch8_periodic_motion',
    visualLessonId: 'circuits_optics',
    entity: 'সেকেন্ড দোলক (Second Pendulum)',
    category: 'সরল ছন্দিত স্পন্দন',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮',
    hallmark: 'এক প্রান্ত থেকে অন্য প্রান্তে যেতে ১ সেকেন্ড এবং পূর্ণ দোলনে ২ সেকেন্ড সময় নেয়',
    metric: '৯৯.৩ cm (প্রায় ১ m)',
    metricPrompt: 'আদর্শ সেকেন্ড দোলকের কার্যকর দৈর্ঘ্য প্রায় কত?',
    note: 'গ্রীষ্মকালে তাপমাত্রা বাড়লে কার্যকর দৈর্ঘ্য বৃদ্ধি পাওয়ায় দোলনকাল বাড়ে ও ঘড়ি ধীরে চলে।',
  },
  {
    chapterId: 'phys1_ch9_waves',
    visualLessonId: 'circuits_optics',
    entity: 'শব্দের প্রমাণ তীব্রতা (Threshold of Hearing)',
    category: 'শব্দ ও তরঙ্গ',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯',
    hallmark: 'মানুষের কান ১ kHz কম্পাঙ্কের যে ন্যূনতম শব্দ তীব্রতা অনুভব করতে পারে',
    metric: '১০⁻¹² W/m²',
    metricPrompt: 'মানুষের শ্রাব্যতার প্রারম্ভ বা শব্দের প্রমাণ তীব্রতা I₀-এর মান কত?',
    note: 'এই মানের জন্য তীব্রতা লেভেল ০ dB এবং ১ W/m² (১২০ dB) হলো বেদনার সীমা।',
  },
  {
    chapterId: 'phys1_ch10_ideal_gas',
    visualLessonId: 'thermodynamics',
    entity: 'বোল্টজম্যান ধ্রুবক (Boltzmann Constant, k_B)',
    category: 'গ্যাসের গতিতত্ত্ব',
    reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০',
    hallmark: 'একটি মাত্র গ্যাস অণুর গড় গতিশক্তি (৩/২)k_B T নির্ধারণে ব্যবহৃত মৌলিক ধ্রুবক',
    metric: '১.৩৮ × ১০⁻²³ J/K',
    metricPrompt: 'বোল্টজম্যান ধ্রুবক k_B = R / N_A -এর সঠিক মান কত?',
    note: 'গ্যাস অণুর গড় গতিশক্তি কেবল পরম তাপমাত্রার সমানুপাতিক, গ্যাসের প্রকৃতির ওপর নির্ভরশীল নয়।',
  },
];

export function buildPhys1StructuredAB(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sab_${String(seq++).padStart(4, '0')}`;

  // Synthesize high-yield conceptual facts first
  const factMcqs = synthesizeFromFacts({
    prefix: 'p1sab_fact',
    subjectId: 'phys_1',
    hscLevel: '11',
    facts: PHYS1_HIGH_YIELD_FACTS_AB,
    categoryPools: {
      'পরিমাপ যন্ত্রপাতি': ['লঘিষ্ঠ গণন', 'ভার্নিয়ার ধ্রুবক', 'শতাংশ ত্রুটি', 'মাত্রা বিশ্লেষণ'],
      'ভেক্টর ক্যালকুলাস': ['গ্রেডিয়েন্ট', 'ডাইভারজেন্স', 'সলিনয়ডাল ক্ষেত্র', 'কার্ল'],
      'প্রাস ও গতিবিদ্যা': ['সর্বাধিক পাল্লা ৪৫°', 'সমবেগ অঞ্চল', 'অভিকর্ষজ পতন', 'আপেক্ষিক ত্বরণ'],
      'ঘূর্ণন গতি': ['টর্ক', 'কৌণিক ভরবেগ', 'জড়তার ভ্রামক', 'ব্যাংকিং কোণ'],
      'ক্ষমতা ও শক্তি': ['কাজ-শক্তি উপপাদ্য', 'যান্ত্রিক দক্ষতা', 'সংরক্ষণশীল বল', 'স্প্রিং বল'],
      'মহাকর্ষ ও উপগ্রহ': ['মুক্তিবেগ', 'কেপলারের সূত্র', 'মহাকর্ষীয় বিভব', 'অপকেন্দ্রিক বল'],
      'স্থিতিস্থাপকতা': ['ইয়ং-এর গুণাঙ্ক', 'পয়সনের অনুপাত', 'পৃষ্ঠশক্তি', 'সান্দ্রতা গুণাঙ্ক'],
      'সরল ছন্দিত স্পন্দন': ['দোলনকাল', 'দশা পার্থক্য', 'সেকেন্ড দোলক', 'অনুনাদ'],
      'শব্দ ও তরঙ্গ': ['স্থির তরঙ্গ', 'ডপলার ক্রিয়া', 'বিট গঠন', 'তীব্রতা লেভেল'],
      'গ্যাসের গতিতত্ত্ব': ['স্বাধীনতার মাত্রা', 'বোল্টজম্যান ধ্রুবক', 'শিশিরাঙ্ক', 'গড় মুক্ত পথ'],
    },
    hallmarkPool: PHYS1_HIGH_YIELD_FACTS_AB.map((f) => f.hallmark || ''),
    discovererPool: ['নিউটন', 'কেপলার', 'হুক', 'ইয়ং', 'স্টোকস', 'ল্যাপ্লাস', 'বোল্টজম্যান', 'গ্যালিলিও'],
    sitePool: ['শীর্ষবিন্দু', 'বিষুবীয় তল', 'মেরু অঞ্চল', 'পৃথিবীর কেন্দ্র', 'সাম্যাবস্থান'],
    metricPool: PHYS1_HIGH_YIELD_FACTS_AB.map((f) => f.metric || ''),
    examplePool: ['ইস্পাত', 'পারদ', 'সাবান বুদবুদ', 'বায়ুস্তম্ভ'],
  });
  list.push(...factMcqs);

  // 1. SHM v_max, a_max & KE=n*PE / Pendulum Clock Gain-Loss Grid (5 A × 5 ω × 2 + 6 dL% + 5 spring combos = ~180 MCQs)
  const shmAmps = [0.05, 0.1, 0.2, 0.25, 0.4]; // meters
  const shmOmegas = [4, 6, 10, 12, 20]; // rad/s
  shmAmps.forEach((A) => {
    shmOmegas.forEach((w) => {
      const vmax = Number((w * A).toFixed(2));
      const amax = Number((w * w * A).toFixed(2));
      const period = Number(((2 * Math.PI) / w).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি সরল ছন্দিত স্পন্দনরত কণার বিস্তার ${fmtNum(A, 2)} m এবং কৌণিক কম্পাঙ্ক ${toBnDigits(w)} rad/s হলে কণাটির সর্বোচ্চ বেগ (v_max) কত m/s?`,
          correct: `${fmtNum(vmax, 2)} m/s`,
          distractors: distinctNums(vmax, [amax, vmax * 2, Number((vmax / 2).toFixed(2)), vmax + 1.5], (n) => `${fmtNum(n, 2)} m/s`, 1),
          explanation: `সর্বোচ্চ বেগ v_max = ωA = ${toBnDigits(w)} × ${fmtNum(A, 2)} = ${fmtNum(vmax, 2)} m/s (সাম্যাবস্থানে)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · সরল ছন্দিত স্পন্দন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `x = ${fmtNum(A, 2)} sin(${toBnDigits(w)}t) m সমীকরণ অনুযায়ী গতিশীল কণার সর্বোচ্চ ত্বরণের মান (a_max) কত m/s²?`,
          correct: `${fmtNum(amax, 2)} m/s²`,
          distractors: distinctNums(amax, [vmax, amax * 2, Number((amax / 2).toFixed(2)), amax + 4], (n) => `${fmtNum(n, 2)} m/s²`, 3),
          explanation: `সর্বোচ্চ ত্বরণ a_max = ω²A = (${toBnDigits(w)})² × ${fmtNum(A, 2)} = ${fmtNum(amax, 2)} m/s² (বিস্তারের প্রান্তে)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · SHM-এর ত্বরণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি স্পন্দিত কণার কৌণিক কম্পাঙ্ক ${toBnDigits(w)} rad/s হলে এর দোলনকাল (T) প্রায় কত সেকেন্ড?`,
          correct: `${fmtNum(period, 2)} s`,
          distractors: distinctNums(period, [period * 2, Number((period / 2).toFixed(2)), Number((w / (2 * Math.PI)).toFixed(2)), period + 1.2], (n) => `${fmtNum(n, 2)} s`, 0.8),
          explanation: `দোলনকাল T = 2π / ω = ৬.২৮৩ / ${toBnDigits(w)} ≈ ${fmtNum(period, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · দোলনকাল',
        })
      );
    });
  });

  // Pendulum length change -> daily time lost/gained (5 pct × 4 = 20 MCQs) + SHM KE=n*PE (20) + Spring Series/Parallel (60)
  const dlPcts = [0.2, 0.4, 0.5, 1.0, 2.0];
  dlPcts.forEach((pct) => {
    const lossSec = Number((43200 * (pct / 100)).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch8_periodic_motion',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `তাপমাত্রা বৃদ্ধির কারণে একটি সেকেন্ড দোলকের কার্যকর দৈর্ঘ্য ${fmtNum(pct, 1)}% বৃদ্ধি পেলে ঘড়িটি দিনে কত সেকেন্ড ধীরে চলবে (সময় হারাবে)?`,
        correct: `${fmtNum(lossSec, 1)} s`,
        distractors: distinctNums(lossSec, [lossSec * 2, lossSec / 2, lossSec + 40, lossSec + 100], (n) => `${fmtNum(n, 1)} s`, 30),
        explanation: `দৈর্ঘ্য ΔL/L বাড়লে দিনে সময় হারায় Δt ≈ ½ × (ΔL/L) × ৮৬৪০০ = ৪৩২০০ × (${fmtNum(pct, 1)}/১০০) = ${fmtNum(lossSec, 1)} s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · সেকেন্ড দোলক ও সময় ত্রুটি',
      })
    );
  });

  const springPairs: Array<[number, number]> = [
    [100, 100],
    [100, 300],
    [200, 200],
    [200, 600],
    [300, 600],
    [400, 400],
    [150, 300],
    [120, 240],
  ];
  const spMasses = [1, 2, 4, 5];
  springPairs.forEach(([k1, k2]) => {
    const ks = Number(((k1 * k2) / (k1 + k2)).toFixed(1));
    const kp = k1 + k2;
    spMasses.forEach((m) => {
      const Ts = Number((2 * Math.PI * Math.sqrt(m / ks)).toFixed(2));
      const Tp = Number((2 * Math.PI * Math.sqrt(m / kp)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(k1)} N/m এবং ${toBnDigits(k2)} N/m বল ধ্রুবকের দুটি স্প্রিংকে শ্রেণি সমবায়ে যুক্ত করে ${toBnDigits(m)} kg ভর ঝুলালে তুল্য বল ধ্রুবক কত N/m হবে?`,
          correct: `${fmtNum(ks, 1)} N/m`,
          distractors: distinctNums(ks, [kp, (k1 + k2) / 2, ks * 2, ks + 45], (n) => `${fmtNum(n, 1)} N/m`, 30),
          explanation: `শ্রেণি সমবায়ে তুল্য বল ধ্রুবক k_s = k₁k₂ / (k₁ + k₂) = ${fmtNum(ks, 1)} N/m (দোলনকাল T ≈ ${fmtNum(Ts, 2)} s)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিংয়ের সমবায়',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(k1)} N/m ও ${toBnDigits(k2)} N/m ধ্রুবকের দুটি স্প্রিংকে সমান্তরাল সমবায়ে যুক্ত করে ${toBnDigits(m)} kg ভর ঝুলালে দোলনকাল কত সেকেন্ড হবে?`,
          correct: `${fmtNum(Tp, 2)} s`,
          distractors: distinctNums(Tp, [Ts, Tp * 2, Number((Tp / 2).toFixed(2)), Tp + 0.8], (n) => `${fmtNum(n, 2)} s`, 0.4),
          explanation: `সমান্তরাল সমবায়ে k_p = k₁ + k₂ = ${toBnDigits(kp)} N/m; তাই T = 2π√(m/k_p) = ${fmtNum(Tp, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিং-ভর দোলক',
        })
      );
    });
  });

  // 2. Acoustic Decibel Intensity Level & Organ Pipes & Beats Grid (~240 MCQs)
  const dbPowers = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  const dbMults = [1, 2, 4, 5, 8]; // I = mult * 10^(-p) W/m^2 => beta = 10*(12 - p) + 10*log10(mult)
  dbPowers.forEach((p) => {
    dbMults.forEach((mult) => {
      const beta = Number((10 * (12 - p) + 10 * Math.log10(mult)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো শব্দের তীব্রতা ${toBnDigits(mult)} × ১০⁻${toBnDigits(p)} W/m² হলে শব্দের তীব্রতা লেভেল (Intensity Level) কত ডেসিবেল (dB)? (I₀ = ১০⁻¹² W/m²)`,
          correct: `${fmtNum(beta, 1)} dB`,
          distractors: distinctNums(beta, [beta + 10, Math.max(5, beta - 10), beta + 20, Number((beta * 0.5).toFixed(1))], (n) => `${fmtNum(n, 1)} dB`, 6),
          explanation: `β = 10 log₁₀(I / I₀) = ১০ × log₁₀(${toBnDigits(mult)} × ১০^(${toBnDigits(12 - p)})) ≈ ${fmtNum(beta, 1)} dB।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · শব্দের তীব্রতা লেভেল',
        })
      );
    });
  });

  // Organ Pipes Open vs Closed (5 lengths × 4 sound speeds × 2 = 40 + 40 = 80 MCQs)
  const pipeLengthsCm = [20, 25, 40, 50, 80];
  const soundVs = [320, 330, 340, 350];
  pipeLengthsCm.forEach((Lcm) => {
    const L = Lcm / 100;
    soundVs.forEach((v) => {
      const fOpen = Number((v / (2 * L)).toFixed(1));
      const fClosed = Number((v / (4 * L)).toFixed(1));
      const fClosed3rd = Number(((3 * v) / (4 * L)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(Lcm)} cm দীর্ঘ একটি দুই মুখ খোলা অর্গান নলে শব্দের বেগ ${toBnDigits(v)} m/s হলে মূল সুরের (Fundamental) কম্পাঙ্ক কত Hz?`,
          correct: `${fmtNum(fOpen, 1)} Hz`,
          distractors: distinctNums(fOpen, [fClosed, fOpen * 2, fClosed3rd, fOpen + 80], (n) => `${fmtNum(n, 1)} Hz`, 50),
          explanation: `খোলা অর্গান নলের মূল কম্পাঙ্ক f₁ = v / (2L) = ${toBnDigits(v)} / (২ × ${fmtNum(L, 2)}) = ${fmtNum(fOpen, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · খোলা অর্গান নল',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(Lcm)} cm দীর্ঘ একটি এক মুখ বন্ধ অর্গান নলে শব্দের বেগ ${toBnDigits(v)} m/s হলে এর মূল সুর ও প্রথম উপসুরের (৩য় হারমোনিক) কম্পাঙ্ক কত Hz?`,
          correct: `${fmtNum(fClosed, 1)} Hz ও ${fmtNum(fClosed3rd, 1)} Hz`,
          distractors: [
            `${fmtNum(fOpen, 1)} Hz ও ${fmtNum(fOpen * 2, 1)} Hz`,
            `${fmtNum(fClosed, 1)} Hz ও ${fmtNum(fClosed * 2, 1)} Hz`,
            `${fmtNum(fClosed * 2, 1)} Hz ও ${fmtNum(fClosed * 4, 1)} Hz`,
          ],
          explanation: `বন্ধ নলে কেবল বিজোড় হারমোনিক সৃষ্টি হয়; মূল সুর f₁ = v/(4L) = ${fmtNum(fClosed, 1)} Hz এবং প্রথম উপসুর f₃ = 3f₁ = ${fmtNum(fClosed3rd, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বন্ধ অর্গান নল',
        })
      );
    });
  });

  // Beat Frequency unknown tuning fork with waxing/filing (6 fA × 5 beats × 2 = 60 MCQs)
  const fAList = [256, 288, 320, 384, 480, 512];
  const beatCounts = [3, 4, 5, 6, 8];
  fAList.forEach((fA) => {
    beatCounts.forEach((b) => {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `A ও B দুটি সুরশলাকা একত্রে শব্দায়িত করলে প্রতি সেকেন্ডে ${toBnDigits(b)}টি বিট উৎপন্ন হয়। A-এর কম্পাঙ্ক ${toBnDigits(fA)} Hz। B-এর বাহুতে সামান্য মোম লাগালে বিট সংখ্যা কমে যায়। B-এর মূল কম্পাঙ্ক কত Hz?`,
          correct: `${toBnDigits(fA + b)} Hz`,
          distractors: distinctNums(fA + b, [fA - b, fA + 2 * b, fA - 2 * b, fA + b + 10], (n) => `${toBnDigits(Math.round(n))} Hz`, 4),
          explanation: `B-এর কম্পাঙ্ক হতে পারে ${toBnDigits(fA + b)} বা ${toBnDigits(fA - b)} Hz। মোম লাগালে B-এর কম্পাঙ্ক কমে; যেহেতু বিট কমেছে তাই f_B > f_A অর্থাৎ f_B = ${toBnDigits(fA + b)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বিট ও অজানা সুরশলাকার কম্পাঙ্ক',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(fA)} Hz কম্পাঙ্কের একটি সুরশলাকা B সুরশলাকার সাথে ${toBnDigits(b)}টি বিট/সেকেন্ড তৈরি করে। B-কে ঘষলে (ফাইলিং করলে) বিট সংখ্যা বেড়ে গেলে B-এর আদি কম্পাঙ্ক কত Hz ছিল?`,
          correct: `${toBnDigits(fA + b)} Hz`,
          distractors: distinctNums(fA + b, [fA - b, fA + 2 * b, fA, fA + b + 12], (n) => `${toBnDigits(Math.round(n))} Hz`, 5),
          explanation: `ঘষলে কম্পাঙ্ক বাড়ে; কম্পাঙ্ক বাড়ায় বিট সংখ্যাও বেড়েছে, অর্থাৎ f_B আগে থেকেই f_A-এর চেয়ে বেশি ছিল (f_B = ${toBnDigits(fA + b)} Hz)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বিট বিশ্লেষণ',
        })
      );
    });
  });

  // 3. Ideal Gas RMS Speed, Translational KE & Relative Humidity Grid (~240 MCQs)
  const gases = [
    { name: 'হাইড্রোজেন (H₂)', M: 0.002 },
    { name: 'হিলিয়াম (He)', M: 0.004 },
    { name: 'মিথেন (CH₄)', M: 0.016 },
    { name: 'নাইট্রোজেন (N₂)', M: 0.028 },
    { name: 'অক্সিজেন (O₂)', M: 0.032 },
    { name: 'কার্বন ডাই-অক্সাইড (CO₂)', M: 0.044 },
  ];
  const tempsC = [0, 27, 127, 227, 327];
  const R = 8.314;
  gases.forEach((gas) => {
    tempsC.forEach((tc) => {
      const T = tc + 273;
      const vRms = Number(Math.sqrt((3 * R * T) / gas.M).toFixed(1));
      const molarKE = Number((1.5 * R * T).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${gas.name} গ্যাস অণুর মূল গড় বর্গবেগ (v_rms) প্রায় কত m/s? (R = ৮.৩১৪ J/mol·K)`,
          correct: `${fmtNum(vRms, 1)} m/s`,
          distractors: distinctNums(vRms, [Number((vRms * 0.7).toFixed(1)), Number((vRms * 1.4).toFixed(1)), Number((vRms / 2).toFixed(1)), vRms + 180], (n) => `${fmtNum(n, 1)} m/s`, 110),
          explanation: `T = ${toBnDigits(tc)} + ২৭৩ = ${toBnDigits(T)} K; v_rms = √(3RT/M) = √(৩×৮.৩১৪×${toBnDigits(T)} / ${fmtNum(gas.M, 3)}) ≈ ${fmtNum(vRms, 1)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · মূল গড় বর্গবেগ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ১ মোল ${gas.name} গ্যাসের মোট রৈখিক গতিশক্তি (৩/২ RT) কত জুল (J)?`,
          correct: `${fmtNum(molarKE, 1)} J`,
          distractors: distinctNums(molarKE, [Number((R * T).toFixed(1)), Number((2.5 * R * T).toFixed(1)), Number((0.5 * R * T).toFixed(1)), molarKE + 600], (n) => `${fmtNum(n, 1)} J`, 400),
          explanation: `১ মোল আদর্শ গ্যাসের গড় রৈখিক গতিশক্তি E_k = (3/2)RT = ১.৫ × ৮.৩১৪ × ${toBnDigits(T)} ≈ ${fmtNum(molarKE, 1)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যাসের গতিশক্তি',
        })
      );
    });
  });

  // Relative Humidity RH = (f/F) * 100% Grid (6 dew svp × 5 air svp × 2 = 60 MCQs) + RMS Temp Ratio (60 MCQs)
  const dewSVP = [8, 10, 12, 14, 15, 18];
  const airSVP = [20, 24, 25, 30, 36];
  dewSVP.forEach((f) => {
    airSVP.forEach((F) => {
      if (f >= F) return;
      const rh = Number(((f / F) * 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো দিনের বায়ুর তাপমাত্রায় সম্পৃক্ত জলীয়বাষ্প চাপ ${toBnDigits(F)} mmHg এবং শিশিরাঙ্কে সম্পৃক্ত জলীয়বাষ্প চাপ ${toBnDigits(f)} mmHg হলে ঐ স্থানের আপেক্ষিক আর্দ্রতা (RH) কত %?`,
          correct: `${fmtNum(rh, 1)}%`,
          distractors: distinctNums(rh, [100 - rh, Number((rh * 1.2).toFixed(1)), Number((rh * 0.6).toFixed(1)), rh + 14], (n) => `${fmtNum(n, 1)}%`, 8),
          explanation: `আপেক্ষিক আর্দ্রতা R = (f / F) × ১০০% = (${toBnDigits(f)} / ${toBnDigits(F)}) × ১০০% = ${fmtNum(rh, 1)}%।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · আপেক্ষিক আর্দ্রতা ও শিশিরাঙ্ক',
        })
      );
    });
  });

  // Gas RMS temperature multiplication T2 = k^2 * T1 (6 base T1 × 5 k factors × 2 = 60 MCQs)
  const t1CList = [0, 7, 27, 77, 127, 227];
  const kVrms = [2, 3, 4, 5];
  t1CList.forEach((tc1) => {
    const T1 = tc1 + 273;
    kVrms.forEach((k) => {
      const T2K = T1 * k * k;
      const T2C = T2K - 273;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc1)}°C তাপমাত্রার কোনো গ্যাস অণুর মূল গড় বর্গবেগ (v_rms) ${toBnDigits(k)} গুণ করতে হলে তাপমাত্রা কত কেলভিন (K) করতে হবে?`,
          correct: `${toBnDigits(T2K)} K`,
          distractors: distinctNums(T2K, [T1 * k, T2C, T2K + 300, Math.round(T2K / 2)], (n) => `${toBnDigits(Math.round(n))} K`, 200),
          explanation: `v_rms ∝ √T; বেগ ${toBnDigits(k)} গুণ করতে পরম তাপমাত্রা ${toBnDigits(k * k)} গুণ অর্থাৎ T₂ = ${toBnDigits(T1)} × ${toBnDigits(k * k)} = ${toBnDigits(T2K)} K করতে হবে।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যাসের বেগ ও তাপমাত্রা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(tc1)}°C তাপমাত্রার গ্যাসের v_rms ${toBnDigits(k)} গুণ করতে তাপমাত্রা সেলসিয়াস স্কেলে কত °C-এ উন্নীত করতে হবে?`,
          correct: `${toBnDigits(T2C)}°C`,
          distractors: distinctNums(T2C, [T2K, tc1 * k * k, tc1 * k, T2C + 273], (n) => `${toBnDigits(Math.round(n))}°C`, 150),
          explanation: `T₁ = ${toBnDigits(T1)} K; T₂ = ${toBnDigits(k * k)} T₁ = ${toBnDigits(T2K)} K = (${toBnDigits(T2K)} - ২৭৩)°C = ${toBnDigits(T2C)}°C।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · সেলসিয়াস ও কেলভিন তাপমাত্রা রূপান্তর',
        })
      );
    });
  });

  // Extra Ideal Gas PV=nRT density/molar volume/sound speed in gas (6 v1 × 5 t2 = 30 + 30 = 60 MCQs)
  const vSound0 = 330; // m/s at 0 C
  const soundTemps = [20, 27, 30, 40, 55, 65, 80, 100, 109, 136];
  soundTemps.forEach((tc) => {
    const vT = Number((vSound0 * Math.sqrt((tc + 273) / 273)).toFixed(1));
    const vApprox = Number((vSound0 + 0.6 * tc).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch9_waves',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `০°C তাপমাত্রায় বায়ুতে শব্দের বেগ ৩৩০ m/s হলে ${toBnDigits(tc)}°C তাপমাত্রায় বায়ুতে শব্দের বেগ প্রায় কত m/s হবে?`,
        correct: `${fmtNum(vT, 1)} m/s`,
        distractors: distinctNums(vT, [vSound0 - 0.6 * tc, vT + 18, Math.max(250, vT - 22), vApprox + 35], (n) => `${fmtNum(n, 1)} m/s`, 12),
        explanation: `v_T = v₀√((২৭৩ + ${toBnDigits(tc)}) / ২৭৩) = ৩৩০ × √(${toBnDigits(tc + 273)}/২৭৩) ≈ ${fmtNum(vT, 1)} m/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · তাপমাত্রার সাথে শব্দের বেগ',
      })
    );
  });

  return list;
}
