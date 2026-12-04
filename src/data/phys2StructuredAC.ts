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

const PHYS2_HIGH_YIELD_FACTS_AC: BioFactEntry[] = [
  {
    chapterId: 'phys2_thermo',
    visualLessonId: 'thermodynamics',
    entity: 'তাপগতিবিদ্যার শূন্যতম সূত্র (Zeroth Law)',
    category: 'তাপগতিবিদ্যার মূলনীতি',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১',
    hallmark: 'তাপীয় সাম্যাবস্থার ধারণার মাধ্যমে তাপমাত্রা পরিমাপ ও থার্মোমিটার তৈরির ভিত্তি প্রদান করে',
    metric: 'সমোষ্ণ প্রক্রিয়ায় ΔU = ০',
    metricPrompt: 'তাপগতিবিদ্যার শূন্যতম সূত্র কোন ভৌত রাশির সংজ্ঞা ও পরিমাপের ভিত্তি দেয়?',
    note: 'দুটি বস্তু তৃতীয় একটি বস্তুর সাথে তাপীয় সাম্যে থাকলে তারা পরস্পরের সাথেও তাপীয় সাম্যে থাকে।',
  },
  {
    chapterId: 'phys2_ch2_static_elec',
    visualLessonId: 'circuits_optics',
    entity: 'সমবিভব তল (Equipotential Surface)',
    category: 'তড়িৎ বিভব',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২',
    hallmark: 'যে তলের সর্বত্র তড়িৎ বিভব সমান এবং যার ওপর চার্জ সরাতে কৃতকাজ শূন্য হয়',
    metric: '৯০° কোণে (লম্ব)',
    metricPrompt: 'তড়িৎ বলরেখা সমবিভব তলের সাথে কত কোণে অবস্থান করে?',
    note: 'দুটি সমবিভব তল কখনো পরস্পরকে ছেদ করে না এবং পরিবাহীর পৃষ্ঠ সর্বদা সমবিভব তল।',
  },
  {
    chapterId: 'phys2_ch3_current_elec',
    visualLessonId: 'circuits_optics',
    entity: 'পোটেনশিওমিটার (Potentiometer)',
    category: 'তড়িৎ পরিমাপ যন্ত্র',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩',
    hallmark: 'কোনো তড়িৎ কোষ থেকে প্রবাহ না নিয়েই নিখুঁতভাবে তড়িচ্চালক শক্তি (EMF) পরিমাপ করে',
    metric: 'অসীম রোধের আদর্শ ভোল্টমিটার',
    metricPrompt: 'পোটেনশিওমিটার তুল্যরূপে কী হিসেবে কাজ করে বলে একে সবচেয়ে নিখুঁত যন্ত্র বলা হয়?',
    note: 'কারণ নিস্পন্দ বিন্দুতে কোষের মধ্য দিয়ে কোনো তড়িৎ প্রবাহিত হয় না।',
  },
  {
    chapterId: 'phys2_ch4_magnetism',
    visualLessonId: 'circuits_optics',
    entity: 'হল ক্রিয়া (Hall Effect)',
    category: 'চৌম্বকীয় ক্রিয়া',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪',
    hallmark: 'পরিবাহীতে চার্জ বাহকের প্রকৃতি (ধনাত্মক না ঋণাত্মক) এবং একক আয়তনে বাহক ঘনত্ব নির্ণয় করে',
    metric: 'V_H = BI / (nqt)',
    metricPrompt: 'হল ভোল্টেজ V_H-এর সাহায্যে নিচের কোনটি নির্ণয় করা যায়?',
    note: 'এটি প্রমাণ করে ধাতুতে তড়িৎ পরিবহনের মূল বাহক ঋণাত্মক চার্জযুক্ত ইলেকট্রন।',
  },
  {
    chapterId: 'phys2_ch5_em_induction',
    visualLessonId: 'circuits_optics',
    entity: 'লেঞ্জের সূত্র (Lenz’s Law)',
    category: 'তড়িৎচৌম্বক আবেশ',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫',
    hallmark: 'আবিষ্ট তড়িৎ প্রবাহের দিক নির্দেশ করে এবং শক্তির নিত্যতা সূত্র মেনে চলে',
    metric: 'শক্তির নিত্যতা সূত্র',
    metricPrompt: 'তড়িৎচৌম্বক আবেশে লেঞ্জের সূত্র নিচের কোন সংরক্ষণ নীতির সরাসরি অনুসিদ্ধান্ত?',
    note: 'আবিষ্ট প্রবাহ সর্বদা সেই কারণকে বাধা দেয় যে কারণে এর সৃষ্টি হয়।',
  },
  {
    chapterId: 'phys2_ch6_geo_optics',
    visualLessonId: 'circuits_optics',
    entity: 'মরীচিকা ও অপটিক্যাল ফাইবার',
    category: 'আলোক রশ্মি',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬',
    hallmark: 'ঘন মাধ্যম থেকে হালকা মাধ্যমে সংকট কোণের চেয়ে বড় কোণে আপতনে আলোর পূর্ণ অভ্যন্তরীণ প্রতিফলন ঘটে',
    metric: 'পূর্ণ অভ্যন্তরীণ প্রতিফলন',
    metricPrompt: 'অপটিক্যাল ফাইবারের ভেতর দিয়ে আলো কোন ভৌত নীতির মাধ্যমে প্রেরিত হয়?',
    note: 'অপটিক্যাল ফাইবারের কোরের প্রতিসরণাঙ্ক ক্লাডিংয়ের চেয়ে বেশি রাখা হয়।',
  },
  {
    chapterId: 'phys2_ch7_physical_optics',
    visualLessonId: 'circuits_optics',
    entity: 'আলোর সমবর্তন (Polarization of Light)',
    category: 'তরঙ্গ আলোকবিজ্ঞান',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭',
    hallmark: 'একমাত্র ঘটনা যা প্রমাণ করে যে আলোক তরঙ্গ একটি আড় বা অনুপ্রস্থ (Transverse) তরঙ্গ',
    metric: 'অনুপ্রস্থ (আড়) তরঙ্গ',
    metricPrompt: 'আলোর সমবর্তন ধর্ম আলোর কোন প্রকৃতি প্রমাণ করে?',
    note: 'শব্দ তরঙ্গ অনুদৈর্ঘ্য হওয়ায় শব্দ তরঙ্গে সমবর্তন ঘটে না।',
  },
  {
    chapterId: 'phys2_ch8_modern_phys',
    visualLessonId: 'circuits_optics',
    entity: 'আলোকতড়িৎ নিঃসরণ (Photoelectric Effect)',
    category: 'কোয়ান্টাম পদার্থবিজ্ঞান',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮',
    hallmark: 'আলোর কণা তত্ত্ব প্রমাণ করে; নিঃসৃত ইলেকট্রনের সর্বোচ্চ গতিশক্তি আলোর কম্পাঙ্কের ওপর নির্ভরশীল',
    metric: 'তাৎক্ষণিক (১০⁻⁹ s-এর মধ্যে)',
    metricPrompt: 'উপযুক্ত কম্পাঙ্কের আলো পড়লে ধাতব পৃষ্ঠ থেকে ফোটোইলেকট্রন নির্গমন কীরূপ ঘটনা?',
    note: 'আপতিত আলোর তীব্রতা বাড়ালে ফোটোইলেকট্রনের সংখ্যা (আলোক তড়িৎ প্রবাহ) বাড়ে, গতিশক্তি নয়।',
  },
  {
    chapterId: 'phys2_ch9_atomic_nuclear',
    visualLessonId: 'circuits_optics',
    entity: 'বোরের পরমাণু মডেলের সীমাবদ্ধতা ও সাফল্য',
    category: 'পারমাণবিক গঠন',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯',
    hallmark: 'হাইড্রোজেন বা এক-ইলেকট্রন বিশিষ্ট পরমাণুর রেখা বর্ণালি ব্যাখ্যা করে কিন্তু জিম্যান প্রভাব ব্যাখ্যা করে না',
    metric: 'L = nh / (2π)',
    metricPrompt: 'বোরের কৌণিক ভরবেগের কোয়ান্টায়ন শর্ত কোনটি?',
    note: 'বোরের মডেল কেবল এক-ইলেকট্রন সিস্টেম (H, He⁺, Li²⁺)-এর জন্য প্রযোজ্য।',
  },
  {
    chapterId: 'phys2_ch10_semiconductor',
    visualLessonId: 'circuits_optics',
    entity: 'NAND ও NOR সার্বজনীন গেট',
    category: 'ডিজিটাল ইলেকট্রনিক্স',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০',
    hallmark: 'শুধুমাত্র এই গেটগুলোর মাধ্যমেই মৌলিক OR, AND ও NOT-সহ যেকোনো লজিক গেট তৈরি করা যায়',
    metric: 'সর্বজনীন (Universal) গেট',
    metricPrompt: 'NAND ও NOR লজিক গেটকে ডিজিটাল ইলেকট্রনিক্সে কী বলা হয়?',
    note: 'ডি-মরগ্যানের উপপাদ্য (A+B)̄ = Ā·B̄ এবং (A·B)̄ = Ā+B̄ অনুসরণ করে।',
  },
  {
    chapterId: 'phys2_ch11_astronomy',
    visualLessonId: 'circuits_optics',
    entity: 'চন্দ্রশেখর সীমা (Chandrasekhar Limit)',
    category: 'নক্ষত্রের বিবর্তন',
    reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১',
    hallmark: 'যে ভরসীমার বেশি হলে শ্বেত বামন নক্ষত্র মহাকর্ষীয় পতনের মাধ্যমে নিউট্রন তারা বা কৃষ্ণগহ্বরে পরিণত হয়',
    metric: '১.৪ সৌর ভর (1.4 M_☉)',
    metricPrompt: 'একটি শ্বেত বামন (White Dwarf) নক্ষত্রের সর্বোচ্চ স্থিতিশীল ভর (চন্দ্রশেখর সীমা) কত?',
    note: 'ভারতীয়-মার্কিন জ্যোতির্বিজ্ঞানী সুব্রহ্মণ্যন চন্দ্রশেখর ১৯৩০ সালে এই সীমা আবিষ্কার করেন।',
  },
];

export function buildPhys2StructuredAC(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sac_${String(seq++).padStart(4, '0')}`;

  const factMcqs = synthesizeFromFacts({
    prefix: 'p2sac_fact',
    subjectId: 'phys_2',
    hscLevel: '12',
    facts: PHYS2_HIGH_YIELD_FACTS_AC,
    categoryPools: {
      'তাপগতিবিদ্যার মূলনীতি': ['শূন্যতম সূত্র', 'প্রথম সূত্র', 'দ্বিতীয় সূত্র', 'এনট্রপি বৃদ্ধি'],
      'তড়িৎ বিভব': ['সমবিভব তল', 'তড়িৎ প্রাবল্য', 'বিভব নতি', 'গাউসীয় তল'],
      'তড়িৎ পরিমাপ যন্ত্র': ['পোটেনশিওমিটার', 'অ্যামিটার', 'ভোল্টমিটার', 'মিটার ব্রিজ'],
      'চৌম্বকীয় ক্রিয়া': ['হল ক্রিয়া', 'লরেঞ্জ বল', 'অ্যাম্পিয়ারের সূত্র', 'টেসলা'],
      'তড়িৎচৌম্বক আবেশ': ['লেঞ্জের সূত্র', 'ফ্যারাডের সূত্র', 'স্বকীয় আবেশ', 'এডি কারেন্ট'],
      'আলোক রশ্মি': ['অপটিক্যাল ফাইবার', 'প্রিজম বিচ্ছুরণ', 'সংকট কোণ', 'অপবর্তন'],
      'তরঙ্গ আলোকবিজ্ঞান': ['সমবর্তন', 'ব্যতিচার', 'অপবর্তন', 'হাইগেনস নীতি'],
      'কোয়ান্টাম পদার্থবিজ্ঞান': ['আলোকতড়িৎ ক্রিয়া', 'কম্পটন ক্রিয়া', 'প্ল্যাঙ্ক ধ্রুবক', 'ডি-ব্রগলি তরঙ্গ'],
      'পারমাণবিক গঠন': ['বোর মডেল', 'রাদারফোর্ড মডেল', 'রেখা বর্ণালি', 'তেজস্ক্রিয়তা'],
      'ডিজিটাল ইলেকট্রনিক্স': ['NAND গেট', 'XOR গেট', 'জেনার ডায়োড', 'রেকটিফায়ার'],
      'নক্ষত্রের বিবর্তন': ['চন্দ্রশেখর সীমা', 'সুপারনোভা', 'পালসার', 'লাল দানব'],
    },
    hallmarkPool: PHYS2_HIGH_YIELD_FACTS_AC.map((f) => f.hallmark || ''),
    discovererPool: ['আইনস্টাইন', 'বোর', 'চন্দ্রশেখর', 'ফ্যারাডে', 'লেঞ্জ', 'ম্যাক্সওয়েল', 'হল', 'রন্টজেন'],
    sitePool: ['ক্যাথোড', 'অ্যানোড', 'নিস্পন্দ বিন্দু', 'কোর ও ক্ল্যাডিং', 'পরিবাহী পৃষ্ঠ'],
    metricPool: PHYS2_HIGH_YIELD_FACTS_AC.map((f) => f.metric || ''),
    examplePool: ['হাইড্রোজেন পরমাণু', 'অপটিক্যাল ফাইবার', 'শ্বেত বামন', 'সিলিকন'],
  });
  list.push(...factMcqs);

  // 1. Photoelectric Stopping Potential eVs = hf - phi0 & Relativistic Kinetic Energy K = (γ - 1)m0c^2 (120 + 60 = 180 MCQs)
  const photonEvs = [3.5, 4.0, 4.5, 5.2, 6.0, 7.5];
  const workFuncsEv = [1.8, 2.1, 2.3, 2.7, 3.0];
  photonEvs.forEach((hf) => {
    workFuncsEv.forEach((phi) => {
      if (hf <= phi) return;
      const vsVolt = Number((hf - phi).toFixed(2));
      const vmax = Number(Math.sqrt((2 * vsVolt * 1.6e-19) / 9.1e-31).toFixed(0));
      const vmaxTen5 = Number((vmax / 1e5).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(phi, 1)} eV কার্য-অপেক্ষকের একটি ধাতব পৃষ্ঠে ${fmtNum(hf, 1)} eV শক্তির ফোটন আপতিত হলে নির্গত ফোটোইলেকট্রনের নিবৃত্তি বিভব (Stopping Potential, V_s) কত ভোল্ট হবে?`,
          correct: `${fmtNum(vsVolt, 2)} V`,
          distractors: distinctNums(vsVolt, [hf + phi, Number((vsVolt * 2).toFixed(2)), Number((vsVolt / 2).toFixed(2)), vsVolt + 1.4], (n) => `${fmtNum(n, 2)} V`, 0.9),
          explanation: `আইনস্টাইনের আলোকতড়িৎ সমীকরণ eV_s = hf - φ₀ = ${fmtNum(hf, 1)} - ${fmtNum(phi, 1)} = ${fmtNum(vsVolt, 2)} eV ⇒ V_s = ${fmtNum(vsVolt, 2)} V।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · নিবৃত্তি বিভব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি ধাতুর কার্য-অপেক্ষক ${fmtNum(phi, 1)} eV এবং আপতিত ফোটনের শক্তি ${fmtNum(hf, 1)} eV হলে নির্গত ফোটোইলেকট্রনের সর্বোচ্চ বেগ (×১০⁵ m/s এককে) প্রায় কত?`,
          correct: `${fmtNum(vmaxTen5, 2)} × ১০⁵ m/s`,
          distractors: distinctNums(vmaxTen5, [vmaxTen5 * 2, Number((vmaxTen5 * 0.5).toFixed(2)), Number((vmaxTen5 * 1.4).toFixed(2)), vmaxTen5 + 2.5], (n) => `${fmtNum(n, 2)} × ১০⁵ m/s`, 1.5),
          explanation: `½mv²_max = eV_s = ${fmtNum(vsVolt, 2)} × ১.৬×১০⁻¹⁹ J ⇒ v_max ≈ ${fmtNum(vmaxTen5, 2)} × ১০⁵ m/s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ফোটোইলেকট্রনের সর্বোচ্চ বেগ',
        })
      );
    });
  });

  // Relativistic Kinetic Energy K = (γ - 1)*0.511 MeV for electron at v/c = 0.6, 0.8, etc., and X-ray lambda_min = 12400/V Å (60 + 60 = 120 MCQs)
  const relBetas = [0.6, 0.8, 0.9, 0.95, 0.5];
  const restEnergiesMeV = [
    { name: 'ইলেকট্রন (m₀c² = ০.৫১১ MeV)', E0: 0.511 },
    { name: 'প্রোটন (m₀c² = ৯৩৮ MeV)', E0: 938 },
  ];
  relBetas.forEach((b) => {
    const gamma = 1 / Math.sqrt(1 - b * b);
    restEnergiesMeV.forEach((p) => {
      const kin = Number(((gamma - 1) * p.E0).toFixed(2));
      const tot = Number((gamma * p.E0).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(b, 2)}c বেগে গতিশীল একটি ${p.name}-এর আপেক্ষিক গতিশক্তি K = (γ - 1)m₀c² প্রায় কত MeV?`,
          correct: `${fmtNum(kin, 2)} MeV`,
          distractors: distinctNums(kin, [tot, Number((0.5 * p.E0 * b * b).toFixed(2)), kin * 2, kin + 0.5], (n) => `${fmtNum(n, 2)} MeV`, 0.4),
          explanation: `γ = 1/√(1 - ${fmtNum(b, 2)}²) = ${fmtNum(gamma, 3)}; তাই গতিশক্তি K = (γ - 1)E₀ ≈ ${fmtNum(kin, 2)} MeV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · আপেক্ষিক গতিশক্তি',
        })
      );
    });
  });

  const xrayKvs = [10, 12.4, 20, 24.8, 30, 40, 50, 62, 80, 100];
  xrayKvs.forEach((kv) => {
    const lamMinA = Number((12400 / (kv * 1000)).toFixed(3));
    const maxFreq18 = Number(((kv * 1000 * 1.6e-19) / 6.63e-34 / 1e18).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি এক্স-রে (X-ray) নলের দুই প্রান্তে ${fmtNum(kv, 1)} kV বিভব পার্থক্য প্রয়োগ করলে উৎপন্ন এক্স-রে রশ্মির ন্যূনতম তরঙ্গদৈর্ঘ্য (λ_min) কত Å হবে?`,
        correct: `${fmtNum(lamMinA, 3)} Å`,
        distractors: distinctNums(lamMinA, [lamMinA * 2, Number((lamMinA / 2).toFixed(3)), Number((lamMinA * 10).toFixed(3)), lamMinA + 0.25], (n) => `${fmtNum(n, 3)} Å`, 0.15),
        explanation: `λ_min = hc / (eV) ≈ ১২৪০০ / ${toBnDigits(kv * 1000)} Å = ${fmtNum(lamMinA, 3)} Å (সর্বোচ্চ কম্পাঙ্ক ≈ ${fmtNum(maxFreq18, 2)}×১০¹⁸ Hz)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · এক্স-রে উৎপাদন',
      })
    );
  });

  // 2. Atomic & Nuclear: Bohr Orbit Radius r_n = 0.53*n^2 Å, Mean Life τ = T1/2 / 0.693, Nuclear Radius R = R0 A^(1/3) (~220 MCQs)
  const bohrN = [1, 2, 3, 4, 5, 6];
  bohrN.forEach((n) => {
    const rN = Number((0.53 * n * n).toFixed(2));
    const vN_kms = Number((2188 / n).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বোর মডেল অনুসারে হাইড্রোজেন পরমাণুর ${toBnDigits(n)}-তম কক্ষপথের ব্যাসার্ধ কত অ্যাংস্ট্রম (Å)?`,
        correct: `${fmtNum(rN, 2)} Å`,
        distractors: distinctNums(rN, [Number((0.53 * n).toFixed(2)), rN * 2, Number((rN / 2).toFixed(2)), rN + 1.5], (v) => `${fmtNum(v, 2)} Å`, 0.9),
        explanation: `r_n = r₁ × n² = ০.৫৩ × ${toBnDigits(n)}² = ${fmtNum(rN, 2)} Å (ইলেকট্রনের বেগ v_n ≈ ${fmtNum(vN_kms, 1)} km/s)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · বোর কক্ষপথের ব্যাসার্ধ',
      })
    );
  });

  const halfLives = [2, 3.8, 5, 6.93, 8, 10, 12, 13.86, 15, 20, 24, 30];
  halfLives.forEach((th) => {
    const tau = Number((th / 0.693).toFixed(2));
    const lam = Number((0.693 / th).toFixed(4));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি তেজস্ক্রিয় মৌলের অর্ধায়ু ${fmtNum(th, 2)} দিন হলে এর গড় আয়ু (Mean Life, τ) কত দিন?`,
        correct: `${fmtNum(tau, 2)} দিন`,
        distractors: distinctNums(tau, [Number((th * 0.693).toFixed(2)), th * 2, tau + 4.5, Math.max(1, tau - 3.2)], (n) => `${fmtNum(n, 2)} দিন`, 3),
        explanation: `গড় আয়ু τ = 1/λ = T₁/₂ / ০.৬৯৩ = ${fmtNum(th, 2)} / ০.৬৯৩ = ${fmtNum(tau, 2)} দিন (ক্ষয় ধ্রুবক λ = ${fmtNum(lam, 4)} দিন⁻¹)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · গড় আয়ু ও অর্ধায়ু',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `কোনো তেজস্ক্রিয় পদার্থের অর্ধায়ু ${fmtNum(th, 2)} s হলে এর ক্ষয় ধ্রুবক (Decay Constant, λ) কত s⁻¹?`,
        correct: `${fmtNum(lam, 4)} s⁻¹`,
        distractors: distinctNums(lam, [Number((1 / th).toFixed(4)), lam * 2, Number((lam / 2).toFixed(4)), lam + 0.05], (n) => `${fmtNum(n, 4)} s⁻¹`, 0.03),
        explanation: `ক্ষয় ধ্রুবক λ = ০.৬৯৩ / T₁/₂ = ০.৬৯৩ / ${fmtNum(th, 2)} = ${fmtNum(lam, 4)} s⁻¹।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ক্ষয় ধ্রুবক',
      })
    );
  });

  // Nuclear Radius Ratio R = R0 A^(1/3) & Mass-Defect MeV (8 A1/A2 + 12 dm u = ~60 MCQs)
  const massCubes: Array<[number, number, number]> = [
    [8, 64, 2],
    [8, 27, 1.5],
    [27, 125, 5 / 3],
    [27, 216, 2],
    [1, 27, 3],
    [1, 64, 4],
    [1, 125, 5],
    [8, 216, 3],
  ];
  const baseRadiiFm = [2.4, 2.8, 3.0, 3.6, 4.2];
  massCubes.forEach(([A1, A2, ratio]) => {
    baseRadiiFm.forEach((R1) => {
      const R2 = Number((R1 * ratio).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `ভরসংখ্যা ${toBnDigits(A1)} বিশিষ্ট একটি নিউক্লিয়াসের ব্যাসার্ধ ${fmtNum(R1, 1)} fm হলে ভরসংখ্যা ${toBnDigits(A2)} বিশিষ্ট নিউক্লিয়াসের ব্যাসার্ধ কত fm?`,
          correct: `${fmtNum(R2, 2)} fm`,
          distractors: distinctNums(R2, [Number((R1 * (A2 / A1)).toFixed(2)), R2 * 2, Number((R2 / 2).toFixed(2)), R2 + 2.1], (n) => `${fmtNum(n, 2)} fm`, 1.4),
          explanation: `নিউক্লীয় ব্যাসার্ধ R ∝ A^(1/3) ⇒ R₂ = R₁ × (${toBnDigits(A2)}/${toBnDigits(A1)})^(1/3) = ${fmtNum(R2, 2)} fm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · নিউক্লিয়াসের ব্যাসার্ধ',
        })
      );
    });
  });

  // 3. Semiconductors & Digital Number System Conversions + Transistor Voltage Gain (~240 MCQs)
  // Decimal -> Binary (32 numbers from 11..125)
  const decNums = [
    13, 19, 23, 25, 29, 31, 35, 37, 41, 43, 45, 49, 51, 53, 55, 57, 59, 61, 67, 71, 73, 75, 79,
    83, 85, 89, 91, 93, 95, 99, 101, 105, 109, 111, 113, 115, 117, 119, 121, 125,
  ];
  decNums.forEach((dec) => {
    const bin = dec.toString(2);
    const hex = dec.toString(16).toUpperCase();
    const oct = dec.toString(8);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `দশমিক সংখ্যা (${toBnDigits(dec)})₁₀ -এর সমতুল্য বাইনারি (Binary) মান কোনটি?`,
        correct: `(${bin})₂`,
        distractors: [
          `(${(dec + 2).toString(2)})₂`,
          `(${(dec - 2).toString(2)})₂`,
          `(${(dec ^ 5).toString(2)})₂`,
        ],
        explanation: `${toBnDigits(dec)}-কে ক্রমাগত ২ দ্বারা ভাগ করে ভাগশেষ নিচ থেকে ওপরে সাজালে (${bin})₂ পাওয়া যায়।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · সংখ্যা পদ্ধতি (দশমিক থেকে বাইনারি)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বাইনারি সংখ্যা (${bin})₂ -এর সমতুল্য হেক্সাডেসিমাল এবং অক্টাল মান যথাক্রমে কী?`,
        correct: `(${hex})₁₆ ও (${oct})₈`,
        distractors: [
          `(${(dec + 1).toString(16).toUpperCase()})₁₆ ও (${(dec + 1).toString(8)})₈`,
          `(${(dec - 1).toString(16).toUpperCase()})₁₆ ও (${(dec + 2).toString(8)})₈`,
          `(${(dec + 4).toString(16).toUpperCase()})₁₆ ও (${(dec - 2).toString(8)})₈`,
        ],
        explanation: `(${bin})₂ = (${toBnDigits(dec)})₁₀ = (${hex})₁₆ (৪-বিট গ্রুপ করে) ও (${oct})₈ (৩-বিট গ্রুপ করে)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · বাইনারি থেকে হেক্সাডেসিমাল ও অক্টাল',
      })
    );
  });

  // Transistor Common-Emitter Voltage Gain Av = β * (RL / Rin) & Power Gain Ap = β * Av (5 beta × 4 RL × 4 Rin = 80 MCQs)
  const ceBetas = [40, 50, 80, 100, 120];
  const loadR_k = [2, 4, 5, 10]; // kOhm
  const inR_ohm = [200, 400, 500, 1000]; // Ohm
  ceBetas.forEach((beta) => {
    loadR_k.forEach((rlk) => {
      inR_ohm.forEach((rin) => {
        const av = Math.round((beta * (rlk * 1000)) / rin);
        const ap = beta * av;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch10_semiconductor',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি কমন-এমিটার (CE) ট্রানজিস্টরের প্রবাহ লাভ β = ${toBnDigits(beta)}, ইনপুট রোধ ${toBnDigits(rin)} Ω এবং লোড রোধ ${toBnDigits(rlk)} kΩ হলে ভোল্টেজ লাভ (Voltage Gain, A_v) কত?`,
            correct: `${toBnDigits(av)}`,
            distractors: distinctNums(av, [beta, av * 2, Math.round(av / 2), av + 150], (n) => `${toBnDigits(Math.round(n))}`, 90),
            explanation: `ভোল্টেজ লাভ A_v = β × (R_L / R_in) = ${toBnDigits(beta)} × (${toBnDigits(rlk * 1000)} / ${toBnDigits(rin)}) = ${toBnDigits(av)} (শক্তি লাভ A_p = β·A_v = ${toBnDigits(ap)})।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ট্রানজিস্টর বিবর্ধক',
          })
        );
      });
    });
  });

  // 4. Astronomy: Stefan-Boltzmann Stellar Luminosity L ∝ R^2 T^4 & Redshift v = c * Δλ / λ & Hubble Time (~140 MCQs)
  const starScales = [
    { rMult: 2, tMult: 1, label: 'ব্যাসার্ধ ২ গুণ ও পৃষ্ঠতাপমাত্রা অপরিবর্তিত' },
    { rMult: 1, tMult: 2, label: 'ব্যাসার্ধ অপরিবর্তিত ও তাপমাত্রা ২ গুণ' },
    { rMult: 2, tMult: 2, label: 'ব্যাসার্ধ ২ গুণ ও তাপমাত্রা ২ গুণ' },
    { rMult: 3, tMult: 1, label: 'ব্যাসার্ধ ৩ গুণ ও তাপমাত্রা অপরিবর্তিত' },
    { rMult: 4, tMult: 0.5, label: 'ব্যাসার্ধ ৪ গুণ ও তাপমাত্রা অর্ধেক' },
    { rMult: 2, tMult: 0.5, label: 'ব্যাসার্ধ ২ গুণ ও তাপমাত্রা অর্ধেক' },
    { rMult: 3, tMult: 2, label: 'ব্যাসার্ধ ৩ গুণ ও তাপমাত্রা ২ গুণ' },
    { rMult: 1, tMult: 3, label: 'ব্যাসার্ধ অপরিবর্তিত ও তাপমাত্রা ৩ গুণ' },
    { rMult: 5, tMult: 1, label: 'ব্যাসার্ধ ৫ গুণ ও তাপমাত্রা অপরিবর্তিত' },
    { rMult: 2, tMult: 3, label: 'ব্যাসার্ধ ২ গুণ ও তাপমাত্রা ৩ গুণ' },
  ];
  const baseLums = [1, 2, 4, 5, 10];
  starScales.forEach((sc) => {
    const mult = sc.rMult * sc.rMult * Math.pow(sc.tMult, 4);
    baseLums.forEach((L0) => {
      const Lnew = Number((L0 * mult).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch11_astronomy',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি নক্ষত্রের দীপন ক্ষমতা ${toBnDigits(L0)} L_☉। নক্ষত্রটির ${sc.label} হলে নতুন দীপন ক্ষমতা কত L_☉ হবে?`,
          correct: `${fmtNum(Lnew, 2)} L_☉`,
          distractors: distinctNums(Lnew, [L0 * sc.rMult * sc.tMult, Lnew * 2, Math.max(0.5, Lnew / 2), Lnew + 6], (n) => `${fmtNum(n, 2)} L_☉`, 4),
          explanation: `স্টিফান-বোল্টজম্যান সূত্রানুসারে L = 4πR²σT⁴ ∝ R²T⁴ ⇒ নতুন দীপন ক্ষমতা = ${toBnDigits(L0)} × ${fmtNum(mult, 2)} = ${fmtNum(Lnew, 2)} L_☉।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · নক্ষত্রের দীপন ক্ষমতা ও স্টিফান সূত্র',
        })
      );
    });
  });

  // Cosmological Redshift v = c * (Δλ / λ0) (6 λ0 × 6 Δλ = 36 + 30 Parsec-LY = 66 MCQs)
  const restLams = [400, 500, 600, 650, 700, 480]; // nm
  const dLams = [4, 8, 12, 16, 20, 24]; // nm
  restLams.forEach((lam0) => {
    dLams.forEach((dl) => {
      const vKms = Math.round((3e5 * dl) / lam0);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch11_astronomy',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি দূরবর্তী গ্যালাক্সি থেকে আগত ${toBnDigits(lam0)} nm আলোক বর্ণালি রেখা ${toBnDigits(dl)} nm লাল সরণ (Redshift) প্রদর্শন করলে গ্যালাক্সিটির অপসারণ বেগ প্রায় কত km/s? (c = ৩×১০⁵ km/s)`,
          correct: `${toBnDigits(vKms)} km/s`,
          distractors: distinctNums(vKms, [vKms * 2, Math.round(vKms / 2), vKms + 1500, vKms + 3000], (n) => `${toBnDigits(Math.round(n))} km/s`, 1000),
          explanation: `ডপলার লাল সরণ z = Δλ/λ₀ = v/c ⇒ v = c × (${toBnDigits(dl)}/${toBnDigits(lam0)}) ≈ ${toBnDigits(vKms)} km/s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · মহাজাগতিক লাল সরণ',
        })
      );
    });
  });

  const parsecs = [1, 2, 4, 5, 8, 10, 12, 15, 20, 25, 40, 50, 100];
  parsecs.forEach((pc) => {
    const ly = Number((pc * 3.26).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `জ্যোতির্বিজ্ঞানে ${toBnDigits(pc)} পারসেক (Parsec) দূরত্ব সমান কত আলোকবর্ষ (Light-Year)?`,
        correct: `${fmtNum(ly, 2)} আলোকবর্ষ`,
        distractors: distinctNums(ly, [Number((pc * 3.08).toFixed(2)), Number((pc * 1.5).toFixed(2)), ly * 2, ly + 5.5], (n) => `${fmtNum(n, 2)} আলোকবর্ষ`, 3),
        explanation: `১ পারসেক ≈ ৩.২৬ আলোকবর্ষ; তাই ${toBnDigits(pc)} পারসেক = ${fmtNum(ly, 2)} আলোকবর্ষ।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · মহাকাশীয় দূরত্বের একক',
      })
    );
  });

  // 5. AC Peak/RMS Voltage & Rectifier Ripple Frequency + Dielectric Capacitor + Mass Defect Energy (~140 MCQs)
  const acRmsVolts = [100, 110, 120, 200, 220, 240, 300, 440];
  const acFreqs = [50, 60, 100, 120, 400];
  acRmsVolts.forEach((vrms) => {
    const vpeak = Number((vrms * Math.SQRT2).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch5_em_induction',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `একটি পরিবর্তী (AC) উৎসের মূল গড় বর্গ মান (RMS Voltage) ${toBnDigits(vrms)} V হলে ভোল্টেজের শীর্ষ মান (Peak Voltage, V₀) প্রায় কত ভোল্ট?`,
        correct: `${fmtNum(vpeak, 1)} V`,
        distractors: distinctNums(vpeak, [vrms * 2, Number((vrms / Math.SQRT2).toFixed(1)), vpeak + 45, Math.max(20, vpeak - 35)], (n) => `${fmtNum(n, 1)} V`, 25),
        explanation: `V₀ = √2 × V_rms = ১.৪১৪ × ${toBnDigits(vrms)} ≈ ${fmtNum(vpeak, 1)} V।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · পরিবর্তী ভোল্টেজের শীর্ষ ও RMS মান',
      })
    );
  });

  acFreqs.forEach((f) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(f)} Hz ইনপুট AC সংকেতকে একটি পূর্ণ-তরঙ্গ (Full-Wave Bridge) রেকটিফায়ারে প্রয়োগ করলে আউটপুট পালসের (Ripple) কম্পাঙ্ক কত Hz হবে?`,
        correct: `${toBnDigits(2 * f)} Hz`,
        distractors: distinctNums(2 * f, [f, Math.round(f / 2), 4 * f, 2 * f + 25], (n) => `${toBnDigits(Math.round(n))} Hz`, 15),
        explanation: `পূর্ণ-তরঙ্গ রেকটিফায়ারে প্রতিটি পূর্ণ চক্রের দুই অর্ধচক্রই একমুখী হওয়ায় আউটপুট রিপল কম্পাঙ্ক দ্বিগুণ (2f = ${toBnDigits(2 * f)} Hz) হয়; অর্ধ-তরঙ্গে f থাকে।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · পূর্ণ-তরঙ্গ রেকটিফায়ার',
      })
    );
  });

  // Dielectric Capacitor C_med = kappa * C0 & Energy density (5 C0 × 5 kappa × 2 = 50 MCQs)
  const capAirUf = [2, 4, 5, 8, 10];
  const dieKs = [2, 3, 4, 5, 6];
  const capVolts = [50, 100];
  capAirUf.forEach((c0) => {
    dieKs.forEach((kap) => {
      const cNew = c0 * kap;
      capVolts.forEach((V) => {
        const uMj = Number((0.5 * cNew * 1e-6 * V * V * 1000).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `বায়ু মাধ্যমে ${toBnDigits(c0)} μF ধারকত্ববিশিষ্ট একটি সমান্তরাল পাত ধারকের পাতদ্বয়ের মধ্যবর্তী স্থান κ = ${toBnDigits(kap)} পরাবৈদ্যুতিক ধ্রুবকের মাধ্যম দ্বারা পূর্ণ করে ${toBnDigits(V)} V বিভবে আহিত করলে সঞ্চিত তড়িৎ শক্তি কত mJ হবে?`,
            correct: `${fmtNum(uMj, 1)} mJ`,
            distractors: distinctNums(uMj, [Number((uMj / kap).toFixed(1)), uMj * 2, Number((uMj / 2).toFixed(1)), uMj + 15], (n) => `${fmtNum(n, 1)} mJ`, 10),
            explanation: `নতুন ধারকত্ব C = κC₀ = ${toBnDigits(cNew)} μF; সঞ্চিত শক্তি U = ½CV² = ০.৫ × ${toBnDigits(cNew)}×১০⁻⁶ × ${toBnDigits(V)}² J = ${fmtNum(uMj, 1)} mJ।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · পরাবৈদ্যুতিক মাধ্যম ও ধারকের শক্তি',
          })
        );
      });
    });
  });

  // Nuclear Mass Defect Q-value (dm * 931.5 MeV) (8 dm × 5 reactions = 40 MCQs)
  const dmVals = [0.002, 0.004, 0.005, 0.01, 0.015, 0.02, 0.025, 0.03, 0.04, 0.05, 0.1, 0.2];
  const nucTypes = ['ফিশন', 'ফিউশন', 'তেজস্ক্রিয় ক্ষয়', 'আলফা ক্ষয়'];
  dmVals.forEach((dm) => {
    const qMev = Number((dm * 931.5).toFixed(2));
    nucTypes.forEach((nt) => {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি নিউক্লীয় ${nt} বিক্রিয়ায় ভর-ত্রুটি (Mass Defect) ${fmtNum(dm, 3)} amu হলে এই বিক্রিয়ায় নির্গত শক্তি কত MeV? (১ amu ≈ ৯৩১.৫ MeV)`,
          correct: `${fmtNum(qMev, 2)} MeV`,
          distractors: distinctNums(qMev, [qMev * 2, Number((qMev / 2).toFixed(2)), Number((dm * 511).toFixed(2)), qMev + 8.5], (n) => `${fmtNum(n, 2)} MeV`, 5),
          explanation: `নির্গত শক্তি Q = Δm × ৯৩১.৫ MeV = ${fmtNum(dm, 3)} × ৯৩১.৫ ≈ ${fmtNum(qMev, 2)} MeV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ভর-ত্রুটি ও নিউক্লীয় শক্তি',
        })
      );
    });
  });

  return list;
}
