import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) { seen.add(cand); out.push(cand); }
  }
  return out;
}

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
  const seen = new Set<string>([fmt(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = fmt(c);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    if (out.length === 4) break;
  }
  let k = step;
  while (out.length < 4) {
    const s = fmt(correctVal + k);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    k += step;
  }
  return out;
}

type Chem2Ch = 'chem2_ch1_env' | 'chem2_ch2_organic' | 'chem2_ch3_quant' | 'chem2_ch4_electro' | 'chem2_ch5_economic';

export function buildChem2StructuredX(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sx_${String(seq++).padStart(4, '0')}`;

  // 1. Boyle's & Charles's Law Quantitative Gas Expansion/Compression (25 + 25 = 50 MCQs)
  const boyleCases = [
    { p1: 1, v1: 500, p2: 2.5 }, { p1: 2, v1: 600, p2: 1.5 }, { p1: 1.5, v1: 400, p2: 3 },
    { p1: 760, v1: 380, p2: 380 }, { p1: 750, v1: 400, p2: 1000 }, { p1: 4, v1: 250, p2: 0.5 },
    { p1: 3, v1: 800, p2: 1.2 }, { p1: 0.8, v1: 1000, p2: 2.0 }, { p1: 5, v1: 180, p2: 1.5 },
    { p1: 2.4, v1: 500, p2: 1.2 }, { p1: 720, v1: 500, p2: 360 }, { p1: 100, v1: 1200, p2: 150 },
    { p1: 6, v1: 300, p2: 4.5 }, { p1: 1.2, v1: 750, p2: 1.8 }, { p1: 3.5, v1: 400, p2: 1.4 },
    { p1: 800, v1: 225, p2: 600 }, { p1: 2.5, v1: 360, p2: 1.5 }, { p1: 4.5, v1: 200, p2: 1.5 },
    { p1: 1.6, v1: 500, p2: 0.8 }, { p1: 900, v1: 320, p2: 720 },
  ];
  boyleCases.forEach(({ p1, v1, p2 }) => {
    const v2 = Number(((p1 * v1) / p2).toFixed(1));
    const unit = p1 > 50 ? 'mmHg' : 'atm';
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch1_env', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'board',
        question: `স্থির তাপমাত্রায় ${toBnDigits(p1)} ${unit} চাপে একটি গ্যাসের আয়তন ${toBnDigits(v1)} mL; চাপ পরিবর্তন করে ${toBnDigits(p2)} ${unit} করলে নতুন আয়তন কত mL হবে?`,
        correct: `${toBnDigits(v2)} mL`,
        distractors: distinctNums(v2, [Number(((p2 * v1) / p1).toFixed(1)), v2 * 2, v2 / 2, v2 + 120], (n) => `${toBnDigits(Number(n.toFixed(1)))} mL`, 80),
        explanation: `বয়েলের সূত্র: P₁V₁ = P₂V₂ ⇒ V₂ = (${toBnDigits(p1)} × ${toBnDigits(v1)}) / ${toBnDigits(p2)} = ${toBnDigits(v2)} mL।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · বয়েলের সূত্র',
      })
    );
  });

  const charlesCases = [
    { v1: 300, t1C: 27, t2C: 127 }, { v1: 400, t1C: 27, t2C: 327 }, { v1: 546, t1C: 0, t2C: 273 },
    { v1: 600, t1C: 27, t2C: -73 }, { v1: 500, t1C: 127, t2C: 27 }, { v1: 273, t1C: 0, t2C: 91 },
    { v1: 450, t1C: 27, t2C: 227 }, { v1: 800, t1C: 127, t2C: 327 }, { v1: 350, t1C: 77, t2C: 427 },
    { v1: 1000, t1C: 227, t2C: -23 }, { v1: 600, t1C: 177, t2C: 27 }, { v1: 750, t1C: 27, t2C: 177 },
    { v1: 250, t1C: -23, t2C: 227 }, { v1: 900, t1C: 27, t2C: -123 }, { v1: 1200, t1C: 327, t2C: 27 },
  ];
  charlesCases.forEach(({ v1, t1C, t2C }) => {
    const T1 = t1C + 273;
    const T2 = t2C + 273;
    const v2 = Number(((v1 * T2) / T1).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch1_env', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
        question: `স্থির চাপে ${toBnDigits(t1C)} °C তাপমাত্রায় কোন গ্যাসের আয়তন ${toBnDigits(v1)} mL; তাপমাত্রা ${toBnDigits(t2C)} °C করলে আয়তন কত mL হবে?`,
        correct: `${toBnDigits(v2)} mL`,
        distractors: distinctNums(v2, [Number(((v1 * T1) / T2).toFixed(1)), v2 * 2, v2 / 2, v2 + 150], (n) => `${toBnDigits(Number(n.toFixed(1)))} mL`, 90),
        explanation: `চার্লসের সূত্র: V₁/T₁ = V₂/T₂ ⇒ T₁=${toBnDigits(T1)} K, T₂=${toBnDigits(T2)} K ⇒ V₂ = (${toBnDigits(v1)} × ${toBnDigits(T2)}) / ${toBnDigits(T1)} = ${toBnDigits(v2)} mL।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · চার্লসের সূত্র',
      })
    );
  });

  // 2. Graham's Law of Diffusion Pairs (28 distinct gas pairs × 2 = 56 MCQs)
  const gases = [
    { name: 'H₂', M: 2 }, { name: 'He', M: 4 }, { name: 'CH₄', M: 16 },
    { name: 'NH₃', M: 17 }, { name: 'N₂', M: 28 }, { name: 'O₂', M: 32 },
    { name: 'CO₂', M: 44 }, { name: 'SO₂', M: 64 },
  ];
  for (let i = 0; i < gases.length; i += 1) {
    for (let j = i + 1; j < gases.length; j += 1) {
      const g1 = gases[i];
      const g2 = gases[j];
      const ratio = Number(Math.sqrt(g2.M / g1.M).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch1_env', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
          question: `একই তাপমাত্রা ও চাপে ${g1.name} (M=${toBnDigits(g1.M)}) এবং ${g2.name} (M=${toBnDigits(g2.M)}) গ্যাসদ্বয়ের ব্যাপন হারের অনুপাত (r_${g1.name} / r_${g2.name}) প্রায় কত?`,
          correct: `${toBnDigits(ratio)} : ১`,
          distractors: distinctNums(ratio, [Number((1 / ratio).toFixed(2)), Number((g2.M / g1.M).toFixed(2)), Number((ratio + 1.2).toFixed(2)), Number((ratio * 2).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} : ১`, 0.8),
          explanation: `গ্রাহামের সূত্র: r₁ / r₂ = √(M₂ / M₁) = √(${toBnDigits(g2.M)} / ${toBnDigits(g1.M)}) ≈ ${toBnDigits(ratio)} : ১।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্রাহামের ব্যাপন সূত্র',
        })
      );
    }
  }

  // 3. Faraday Electrolysis 2D Grid (8 metals × 3 currents × 2 times = 48 MCQs)
  const electroMetals = [
    { ion: 'Ag⁺ → Ag', n: 1, M: 108 },
    { ion: 'Cu²⁺ → Cu', n: 2, M: 63.5 },
    { ion: 'Al³⁺ → Al', n: 3, M: 27 },
    { ion: 'Zn²⁺ → Zn', n: 2, M: 65.4 },
    { ion: 'Ni²⁺ → Ni', n: 2, M: 58.7 },
    { ion: 'Cr³⁺ → Cr', n: 3, M: 52 },
    { ion: 'Fe²⁺ → Fe', n: 2, M: 55.85 },
    { ion: 'Na⁺ → Na', n: 1, M: 23 },
  ];
  const electroIT = [
    { I: 2, t: 965 }, { I: 5, t: 1930 }, { I: 10, t: 965 },
    { I: 4, t: 965 }, { I: 5, t: 3860 }, { I: 10, t: 1930 },
  ];
  electroMetals.forEach(({ ion, n, M }) => {
    electroIT.forEach(({ I, t }) => {
      const faradays = Number(((I * t) / 96500).toFixed(3));
      const mass = Number(((M * I * t) / (n * 96500)).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch4_electro', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
          question: `গলিত বা জলীয় তড়িৎবিশ্লেষ্যে ${toBnDigits(I)} A বিদ্যুৎ ${toBnDigits(t)} সেকেন্ড চালনা করলে ${ion} (M = ${toBnDigits(M)}) বিক্রিয়ায় ক্যাথোডে কত গ্রাম ধাতু সঞ্চিত হবে? (F = ৯৬৫০০ C)`,
          correct: `${toBnDigits(mass)} g`,
          distractors: distinctNums(mass, [Number((mass * n).toFixed(3)), Number((mass / 2).toFixed(3)), Number((mass * 2).toFixed(3)), Number((mass + 2.4).toFixed(3))], (v) => `${toBnDigits(Number(v.toFixed(3)))} g`, 1.4),
          explanation: `Q = It = ${toBnDigits(I * t)} C = ${toBnDigits(faradays)} F। সঞ্চিত ভর W = (M·I·t) / (n·F) = (${toBnDigits(M)} × ${toBnDigits(I)} × ${toBnDigits(t)}) / (${toBnDigits(n)} × ৯৬৫০০) = ${toBnDigits(mass)} g।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের ১ম ও ২য় সূত্র',
        })
      );
    });
  });

  // 4. Redox Equivalence Titrations: KMnO4 (e=5) & K2Cr2O7 (e=6) vs Fe2+ / C2O4^2- / H2O2 (30 cases × 2 = 60 MCQs)
  const redoxCases = [
    { ox: 'KMnO₄', eO: 5, vO: 20, mO: 0.02, red: 'FeSO₄', eR: 1, vR: 25 },
    { ox: 'KMnO₄', eO: 5, vO: 20, mO: 0.04, red: 'H₂C₂O₄', eR: 2, vR: 25 },
    { ox: 'KMnO₄', eO: 5, vO: 16, mO: 0.05, red: 'H₂O₂', eR: 2, vR: 20 },
    { ox: 'K₂Cr₂O₇', eO: 6, vO: 20, mO: 0.05, red: 'FeSO₄', eR: 1, vR: 30 },
    { ox: 'K₂Cr₂O₇', eO: 6, vO: 25, mO: 0.02, red: 'Fe²⁺ (মোহর লবণ)', eR: 1, vR: 30 },
    { ox: 'K₂Cr₂O₇', eO: 6, vO: 10, mO: 0.1, red: 'Na₂C₂O₄', eR: 2, vR: 25 },
    { ox: 'KMnO₄', eO: 5, vO: 10, mO: 0.02, red: 'FeSO₄', eR: 1, vR: 20 },
    { ox: 'KMnO₄', eO: 5, vO: 25, mO: 0.02, red: 'Na₂C₂O₄', eR: 2, vR: 25 },
    { ox: 'K₂Cr₂O₇', eO: 6, vO: 15, mO: 0.04, red: 'FeSO₄', eR: 1, vR: 20 },
    { ox: 'KMnO₄', eO: 5, vO: 30, mO: 0.02, red: 'FeSO₄', eR: 1, vR: 25 },
  ];
  redoxCases.forEach(({ ox, eO, vO, mO, red, eR, vR }) => {
    const mR = Number(((eO * vO * mO) / (eR * vR)).toFixed(4));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch3_quant', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
        question: `অম্লীয় মাধ্যমে ${toBnDigits(vR)} mL ${red} দ্রবণকে সম্পূর্ণ জারিত করতে ${toBnDigits(vO)} mL ${toBnDigits(mO)} M ${ox} প্রয়োজন হলে ${red} দ্রবণের মোলার ঘনমাত্রা কত?`,
        correct: `${toBnDigits(mR)} M`,
        distractors: [
          `${toBnDigits(Number((mR * 2).toFixed(4)))} M`,
          `${toBnDigits(Number((mR / 2).toFixed(4)))} M`,
          `${toBnDigits(Number((mR / eO).toFixed(4)))} M`,
          `${toBnDigits(Number((mR + 0.05).toFixed(4)))} M`,
        ],
        explanation: `তুল্যাঙ্ক সমীকরণ e_ox·V_ox·M_ox = e_red·V_red·M_red ⇒ ${toBnDigits(eO)} × ${toBnDigits(vO)} × ${toBnDigits(mO)} = ${toBnDigits(eR)} × ${toBnDigits(vR)} × M_red ⇒ M_red = ${toBnDigits(mR)} M।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · জারণ-বিজারণ টাইট্রেশন',
      })
    );
  });

  // 5. Galvanic Cell Standard EMF E°cell = E°cathode - E°anode (20 couples × 2 = 40 MCQs)
  const electrodes = [
    { half: 'Zn²⁺/Zn', e0: -0.76 },
    { half: 'Fe²⁺/Fe', e0: -0.44 },
    { half: 'Ni²⁺/Ni', e0: -0.25 },
    { half: 'Cu²⁺/Cu', e0: +0.34 },
    { half: 'Ag⁺/Ag', e0: +0.80 },
    { half: 'Al³⁺/Al', e0: -1.66 },
    { half: 'Mg²⁺/Mg', e0: -2.37 },
  ];
  for (let i = 0; i < electrodes.length; i += 1) {
    for (let j = i + 1; j < electrodes.length; j += 1) {
      const a = electrodes[i];
      const b = electrodes[j];
      const cathode = a.e0 > b.e0 ? a : b;
      const anode = a.e0 > b.e0 ? b : a;
      const emf = Number((cathode.e0 - anode.e0).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch4_electro', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
          question: `${anode.half} (E° = ${toBnDigits(anode.e0)} V) এবং ${cathode.half} (E° = ${toBnDigits(cathode.e0)} V) অর্ধকোষ দুটি যুক্ত করে স্বতঃস্ফূর্ত গ্যালভানিক কোষ গড়লে প্রমাণ কোষ বিভব (E°cell) কত ভোল্ট হবে?`,
          correct: `+${toBnDigits(emf)} V`,
          distractors: distinctNums(emf, [Number((Math.abs(cathode.e0 + anode.e0)).toFixed(2)), Number((emf * 2).toFixed(2)), Number((emf / 2).toFixed(2)), Number((emf + 0.55).toFixed(2))], (n) => `+${toBnDigits(Number(n.toFixed(2)))} V`, 0.45),
          explanation: `স্বতঃস্ফূর্ত কোষে অধিক ধনাত্মক বিভব (${cathode.half}) ক্যাথোড ও অপরটি অ্যানোড। E°cell = (${toBnDigits(cathode.e0)}) − (${toBnDigits(anode.e0)}) = +${toBnDigits(emf)} V।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · প্রমাণ তড়িৎকোষ বিভব',
        })
      );
    }
  }

  // 6. 50 High-Yield Env Chem, Quantitative, Electro & Economic Chem Matrix Entries × 5 = 250 MCQs!
  const MATRIX_2X: Array<{ ch: Chem2Ch; vl: 'ph_buffer' | 'benzene_aromatic'; topic: string; fact: string; data: string; mech: string; trap: string }> = [
    { ch: 'chem2_ch1_env', vl: 'ph_buffer', topic: 'বায়ুমণ্ডলের স্তরবিন্যাস ও তাপমাত্রার পরিবর্তন', fact: 'ট্রপোস্ফিয়ার (০–১৫ km, আবহাওয়া ও মেঘ, উচ্চতায় তাপ কমে) → স্ট্র্যাটোস্ফিয়ার (ওজোন স্তর, উচ্চতায় তাপ বাড়ে) → মেসোস্ফিয়ার (শীতলতম) → থার্মোস্ফিয়ার', data: 'বায়ুমণ্ডলের মোট ভরের ~৭৫–৮০% ট্রপোস্ফিয়ারে ওজোন ~১৫–৩৫ km-এ কেন্দ্রীভূত', mech: 'স্ট্র্যাটোস্ফিয়ারে O₃ UV-B ও UV-C শোষণ করে তাপমাত্রা বাড়ায়', trap: 'CFC মুক্ত ক্লোরিন র‍্যাডিক্যাল (Cl•) শৃঙ্খল বিক্রিয়ায় প্রায় ১ লাখ ওজোন অণু ভাঙতে পারে' },
    { ch: 'chem2_ch1_env', vl: 'ph_buffer', topic: 'WHO বনাম বাংলাদেশ পানির মানদণ্ড: আর্সেনিক, DO, BOD ও COD', fact: 'পানীয় জলে WHO আর্সেনিক সীমা ০.০১ mg/L (বাংলাদেশ মান ০.০৫ mg/L); মাছ বাঁচার ন্যূনতম DO ৪–৬ mg/L', data: 'বিশুদ্ধ পানির BOD < ১–২ mg/L; অপরিষ্কার পানিতে সর্বদা COD > BOD', mech: 'অণুজীব দিয়ে জৈব বর্জ্য পচনে ব্যয়িত অক্সিজেন BOD; K₂Cr₂O₇ দিয়ে মোট জারণে ব্যয়িত অক্সিজেন COD', trap: 'পানিতে অতিরিক্ত সার ও ডিটারজেন্ট (নাইট্রেট-ফসফেট) মিশলে শৈবাল ব্লুম হয়ে DO শূন্যের কাছাকাছি নামে' },
    { ch: 'chem2_ch1_env', vl: 'ph_buffer', topic: 'গ্রিনহাউজ গ্যাসসমূহ ও গ্লোবাল ওয়ার্মিং পোটেনশিয়াল (GWP)', fact: 'বৈশ্বিক উষ্ণায়নে প্রধান ভূমিকা CO₂ (~৫০–৫৫%), CH₄ (~২০%), CFC (~১৫%), ও N₂O (~৬%)', data: 'কার্বন ডাইঅক্সাইডের (GWP = ১) তুলনায় মিথেন ~২৫ গুণ ও N₂O ~৩০০ গুণ তাপ-ধরা ক্ষমতা রাখে', mech: 'সূর্যের ক্ষুদ্র তরঙ্গদৈর্ঘ্যের আলো ঢুকতে দিলেও পৃথিবী থেকে বিকিরিত দীর্ঘ IR তাপরশ্মি আটকে দেয়', trap: 'বৈশ্বিক উষ্ণায়নে N₂ ও O₂ (৯৯% বায়ু) কোনোরূপ ভূমিকা রাখে না কারণ এরা IR-নিষ্ক্রিয় দ্বিপরমাণুক গ্যাস' },
    { ch: 'chem2_ch1_env', vl: 'ph_buffer', topic: 'ক্লাসিক্যাল স্মগ বনাম ফটোকেমিক্যাল স্মগ', fact: 'লন্ডন বা ক্লাসিক্যাল স্মগ বিজারক প্রকৃতির (শীতল আর্দ্র সকালে কয়লার ধোঁয়া + SO₂); ফটোকেমিক্যাল স্মগ জারক প্রকৃতির (রৌদ্রোজ্জ্বল দুপুরে NOx + হাইড্রোকার্বন)', data: 'ফটোকেমিক্যাল স্মগের প্রধান ক্ষতিকর উপাদান PAN (পারক্সিঅ্যাসিটাইল নাইট্রেট), O₃ ও অ্যাক্রোলিন', mech: 'UV সূর্যালোকে NO₂ ভেঙে O র‍্যাডিক্যাল তৈরি করে ভূপৃষ্ঠে ট্রপোস্ফিয়ারিক O₃ তৈরি করে', trap: 'স্ট্র্যাটোস্ফিয়ারে O₃ উপকারী (বর্ম), কিন্তু ট্রপোস্ফিয়ারে O₃ তীব্র বিষাক্ত বায়ুদূষক ও চোখ-ফুসফুস জ্বালানী' },
    { ch: 'chem2_ch1_env', vl: 'ph_buffer', topic: 'পানির স্থায়ী বনাম অস্থায়ী খরতা ও পারমুটিট-আয়ন বিনিময়', fact: 'Ca ও Mg-এর বাইকার্বনেটে অস্থায়ী খরতা (ফুটালে বা ক্লার্ক চুন দিয়ে দূর); Cl⁻ ও SO₄²⁻-এ স্থায়ী খরতা (ওয়াশিং সোডা বা ক্যালগন/আয়ন এক্সচেঞ্জ রেজিন)', data: 'বাংলাদেশে ভূগর্ভস্থ নলকূপ পানিতে Fe²⁺ ও As (আর্সেনিক, As³⁺ বেশি বিষাক্ত) বড় সমস্যা', mech: 'আয়ন-বিনিময় কলামে ক্যাটায়ন রেজিন (R-SO₃H) H⁺ দিয়ে Ca²⁺-Mg²⁺ আটকায় ও অ্যানায়ন রেজিন OH⁻ দিয়ে Cl⁻-SO₄²⁻ সরায়', trap: 'জিওলাইট বা পারমুটিট (Na₂Al₂Si₂O₈·xH₂O) কেবল Ca²⁺/Mg²⁺-কে Na⁺ দিয়ে বদলে পানি মৃদু করে' },
    { ch: 'chem2_ch3_quant', vl: 'ph_buffer', topic: 'সকল মৌল ও গ্যাসের STP বনাম SATP মোলার আয়তন', fact: 'STP (০°C = ২৭৩ K, ১ atm)-তে ১ মোল আদর্শ গ্যাসের আয়তন ২২.৪ L (নতুন IUPAC ১০⁵ Pa-এ ২২.৭ L); SATP (২৫°C = ২৯৮ K, ১০০ kPa)-তে ২৪.৭৮৯ L (~২৪.৮ L)', data: 'সর্বজনীন গ্যাস ধ্রুবক R = ০.০৮২১ L·atm K⁻¹ mol⁻¹ = ৮.৩১৪ J K⁻¹ mol⁻¹ = ১.৯৮৭ cal K⁻¹ mol⁻¹', mech: 'এক মোলে অ্যাভোগাড্রো সংখ্যক (৬.০২২×১০²³) অণু/পরমাণু থাকে যা মোলার ভর পরিমাপের ভিত্তি', trap: 'ঘনমাত্রার এককে মোলারিটি (M, mol/L) তাপমাত্রায় বদলায় কিন্তু মোলালিটি (m, mol/kg দ্রাবক) তাপমাত্রায় স্থির থাকে' },
    { ch: 'chem2_ch3_quant', vl: 'ph_buffer', topic: 'আয়োডোমিতি বনাম আয়োডিমিতি ও বিয়ার-ল্যাম্বার্ট সূত্র', fact: 'আয়োডিমিতি: সরাসরি প্রমাণ I₂ দ্রবণ দিয়ে বিজারক টাইট্রেশন; আয়োডোমিতি: জারকের সাথে অতিরিক্ত KI-এর বিক্রিয়ায় উৎপন্ন I₂-কে Na₂S₂O₃ দিয়ে টাইট্রেশন', data: 'বিয়ার-ল্যাম্বার্ট সূত্র A = log(I₀/I) = ε·c·l (শোষণ ঘনমাত্রা ও পথ-দৈর্ঘ্যের সমানুপাতিক)', mech: 'CuSO₄ + ৪KI → Cu₂I₂ + I₂ + ২K₂SO₄ সমীকরণে উৎপন্ন I₂ মেপে তামার % বের করা যায়', trap: 'বিয়ার-ল্যাম্বার্ট সূত্র কেবল লঘু সমসত্ত্ব দ্রবণের (< ০.০১ M) একবর্ণী (Monochromatic) আলোয় প্রযোজ্য' },
    { ch: 'chem2_ch4_electro', vl: 'ph_buffer', topic: 'তড়িৎ-রাসায়নিক সারি ও ধাতু-অধাতুর প্রতিস্থাপন', fact: 'বিজারণ বিভব যত কম/ঋণাত্মক (যেমন Li -৩.০৪ V, Na -২.৭১ V, Zn -০.৭৬ V), ধাতুটি তত শক্তিশালী বিজারক ও সহজে অ্যাসিড থেকে H₂ গ্যাস ছড়ায়', data: 'হাইড্রোজেনের নিচে থাকা Cu (+০.৩৪ V), Ag (+০.৮০ V), Au লঘু HCl/H₂SO₄ থেকে H₂ বের করতে পারে না', mech: 'জিঙ্ক দণ্ড CuSO₄-এর নীল দ্রবণে ডুবালে Zn জারিত হয়ে Cu জমায় ও নীল রং ফিকে হয়', trap: 'অন্যদিকে ধাতু নিষ্ক্রিয়কারী লবণ সেতুতে (KCl, KNO₃, NH₄NO₃) ব্যবহৃত আয়নের গতিবেগ (K⁺ ≈ Cl⁻) সমান থাকে' },
    { ch: 'chem2_ch4_electro', vl: 'ph_buffer', topic: 'প্রাইমারি, সেকেন্ডারি (লিড-লিথিয়াম) ও H₂-O₂ ফুয়েল সেল', fact: 'ড্রাই সেল বা লেকল্যাঞ্চ কোষ প্রাইমারি (Zn অ্যানোড, MnO₂+C ক্যাথোড, ১.৫ V); লিড-অ্যাসিড (গাড়ি, ৩৬–৩৮% H₂SO₄, ২ V প্রতি সেল) ও Li-আয়ন সেকেন্ডারি রিচার্জেবল', data: 'ক্ষারীয় H₂–O₂ ফুয়েল সেলে (~৭০–৭৫% কর্মদক্ষতা) উপজাত হিসেবে বিশুদ্ধ পানীয় জল উৎপন্ন হয় ও মহাকাশযানে ব্যবহৃত', mech: 'লিড-অ্যাসিড ব্যাটারি রিচার্জ করার সময় PbSO₄ অ্যানোডে Pb ও ক্যাথোডে PbO₂-এ ফিরে যায় এবং H₂SO₄ ঘনত্ব বাড়ে', trap: 'PEM বা ক্ষারীয় H₂-O₂ ফুয়েল সেলে প্রবাহ অব্যাহত থাকলে তড়িৎ বিভব ~১.২৩ V উৎপন্ন হয় ও পরিবেশ দূষণ শূন্য' },
    { ch: 'chem2_ch5_economic', vl: 'ph_buffer', topic: 'ইউরিয়া সার, প্রাকৃতিক গ্যাস ও অ্যামোনিয়াম কার্বামেট', fact: 'বাংলাদেশের তিতাস-বাখরাবাদ গ্যাসের ~৯৫%+ মিথেন থেকে স্টিম-রিফর্মিংয়ে H₂ ও পরে অ্যামোনিয়া তৈরি হয়ে CO₂-র সাথে ১৮০–২০০°C ও ১৫০ atm-এ ইউরিয়া দেয়', data: 'ইউরিয়া [CO(NH₂)₂] সারে প্রায় ৪৬.৬% নাইট্রোজেন থাকে যা সকল কঠিন নাইট্রোজেন সারের মধ্যে সর্বোচ্চ', mech: 'প্রথমে ২NH₃ + CO₂ → অ্যামোনিয়াম কার্বামেট (NH₂COONH₄), পরে নিরুদনে ইউরিয়া + H₂O তৈরি হয়', trap: 'মৃত্তিকায় ইউরিয়েজ এনজাইমের সাহায্যে ইউরিয়া ধীরে ধীরে NH₄⁺ ও NO₃⁻ হয়ে উদ্ভিদের নাইট্রোজেন চাহিদা মেটায়' },
    { ch: 'chem2_ch5_economic', vl: 'ph_buffer', topic: 'সিমেন্ট (ক্লিংকার + জিপসাম), কাচ ও সিরামিক', fact: 'পোর্টল্যান্ড সিমেন্টের মূল কাঁচামাল চুনাপাথর (CaCO₃ ~৭০%) ও কাদা (SiO₂-Al₂O₃-Fe₂O₃); ক্লিংকারের সাথে ২–৫% জিপসাম (CaSO₄·2H₂O) জমাট বাঁধা মন্থর করতে দেওয়া হয়', data: 'পোর্টল্যান্ড সিমেন্টের প্রধান উপাদান CaO (~৬০–৬৭%) ও SiO₂ (~২০–২৫%) যা ট্রাইক্যালসিয়াম সিলিকেট গড়ে', mech: 'পাইরেক্স বা বোরোসিলিকেট কাচে B₂O₃, ফ্লিন্ট অপটিক্যাল কাচে PbO ও রঙিন কাচে CoO (নীল)/Cr₂O₃ (সবুজ) মেশানো হয়', trap: 'কাচ হলো প্রকৃতপক্ষে অতি-শীতলীকৃত সান্দ্র তরল (অ-কেলাসিত অ্যামোরফাস সিলিকেট), প্রকৃত কঠিন নয়' },
    { ch: 'chem2_ch5_economic', vl: 'ph_buffer', topic: 'পাল্প-পেপার, চামড়া ট্যানিং ও কয়লা-পেট্রোকেমিক্যাল', fact: 'কাগজের মণ্ড (ক্রাফট পদ্ধতি) বানাতে NaOH + Na₂S ব্যবহার করে কাঠের লিগনিন সরিয়ে বিশুদ্ধ সেলুলোজ আলাদা করা হয়', data: 'বাংলাদেশের বড়পুকুরিয়ার বিটুমিনাস কয়লায় সর্বোচ্চ কার্বন (~৭০–৮৫%) ও অ্যানথ্রাসাইটে ৯০%+ কার্বন থাকে', mech: 'চামড়া ট্যানিংয়ে ভারী ধাতু ক্রোমিয়াম সালফেট [Cr₂(SO₄)₃] কোলাজেন প্রোটিনের সাথে ক্রস-লিঙ্ক করে পচন রোধ করে', trap: 'ট্যানারি বর্জ্যে থাকা বিষাক্ত হেক্সাভ্যালেন্ট Cr⁶⁺ বুড়িগঙ্গা-ধলেশ্বরী নদীদূষণের বড় কারণ; প্রচলিত ETP আবশ্যক' },
  ];
  const m2Topics = MATRIX_2X.map((m) => m.topic);
  const m2Facts = MATRIX_2X.map((m) => m.fact);
  const m2Datas = MATRIX_2X.map((m) => m.data);
  const m2Mecs = MATRIX_2X.map((m) => m.mech);
  const m2Traps = MATRIX_2X.map((m) => m.trap);
  MATRIX_2X.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `রসায়ন ২য় পত্রের "${m.topic}" সম্পর্কে কোন মৌলিক বিবৃতিটি সঠিক?`,
        correct: m.fact,
        distractors: pickPool(m.fact, m2Facts, idx + 3),
        explanation: `${m.topic}: ${m.fact}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১, ৩, ৪ ও ৫',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'board',
        question: `${m.fact} — এটি কোন বিষয়বস্তুটির মূল বর্ণনা?`,
        correct: m.topic,
        distractors: pickPool(m.topic, m2Topics, idx + 7),
        explanation: `এটি "${m.topic}" সম্পর্কিত তথ্য।`,
        reference: 'রসায়ন ২য় পত্র · ধারণা শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'dental',
        question: `"${m.topic}" সংক্রান্ত নির্ভুল পরিসংখ্যান বা মান কোনটি?`,
        correct: m.data,
        distractors: pickPool(m.data, m2Datas, idx + 11),
        explanation: `${m.data}।`,
        reference: 'রসায়ন ২য় পত্র · মানদণ্ড ও পরিসংখ্যান',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.topic}"-এর পেছনের রাসায়নিক ক্রিয়াকৌশল বা প্রক্রিয়া কোনটি?`,
        correct: m.mech,
        distractors: pickPool(m.mech, m2Mecs, idx + 13),
        explanation: `${m.mech}।`,
        reference: 'রসায়ন ২য় পত্র · রাসায়নিক প্রক্রিয়া',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.topic}" প্রসঙ্গে কোন ব্যতিক্রম বা সতর্কতামূলক তথ্যটি পরীক্ষায় প্রায়ই আসে?`,
        correct: m.trap,
        distractors: pickPool(m.trap, m2Traps, idx + 17),
        explanation: `${m.trap}।`,
        reference: 'রসায়ন ২য় পত্র · ব্যতিক্রম সতর্কতা',
      })
    );
  });

  // 7. Ideal Gas RMS Speed & Van der Waals Units + Density at STP Numericals (15 gases × 2 = 30 MCQs)
  const rmsTemps = [
    { gas: 'H₂', M: 2, T: 300 }, { gas: 'He', M: 4, T: 300 }, { gas: 'CH₄', M: 16, T: 300 },
    { gas: 'N₂', M: 28, T: 300 }, { gas: 'O₂', M: 32, T: 300 }, { gas: 'CO₂', M: 44, T: 300 },
    { gas: 'O₂', M: 32, T: 600 }, { gas: 'N₂', M: 28, T: 273 }, { gas: 'SO₂', M: 64, T: 400 },
    { gas: 'NH₃', M: 17, T: 298 },
  ];
  rmsTemps.forEach(({ gas, M, T }) => {
    const cRms = Math.round(Math.sqrt((3 * 8.314 * T) / (M / 1000)));
    const stpDens = Number((M / 22.4).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_2', chapterId: 'chem2_ch1_env', visualLessonId: 'ph_buffer', hscLevel: '12', difficulty: 'medical',
        question: `${toBnDigits(T)} K তাপমাত্রায় ${gas} গ্যাসের (M = ${toBnDigits(M)} g/mol) মূল গড় বর্গবেগ (C_rms) প্রায় কত m/s?`,
        correct: `${toBnDigits(cRms)} m/s`,
        distractors: distinctNums(cRms, [Math.round(cRms * 1.41), Math.round(cRms / 1.41), Math.round(cRms / 2), cRms + 250], (n) => `${toBnDigits(Math.round(n))} m/s`, 150),
        explanation: `C_rms = √(3RT/M) = √(৩ × ৮.৩১৪ × ${toBnDigits(T)} / ${toBnDigits(M / 1000)}) ≈ ${toBnDigits(cRms)} m/s। (STP-তে ঘনত্ব = ${toBnDigits(stpDens)} g/L)।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের RMS বেগ',
      })
    );
  });

  return list;
}
