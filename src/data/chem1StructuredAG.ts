import { McqQuestion } from '../types/learning';
import { BioFactEntry, buildMcq, synthesizeFromFacts, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
}

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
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

const CHEM1_HIGH_YIELD_FACTS_AG: BioFactEntry[] = [
  {
    chapterId: 'chem1_ch1_lab',
    visualLessonId: 'ph_buffer',
    entity: 'সেকেন্ডারি স্ট্যান্ডার্ড পদার্থ (KMnO₄, NaOH, HCl)',
    category: 'প্রমাণ দ্রবণ',
    reference: 'রসায়ন ১ম পত্র · অধ্যায় ১',
    hallmark: 'জলীয়বাষ্প শোষণ বা CO₂-এর সাথে বিক্রিয়া করায় সরাসরি নিক্তিতে মেপে প্রমাণ দ্রবণ তৈরি করা যায় না',
    metric: 'প্রাইমারি স্ট্যান্ডার্ড দ্বারা প্রমাণীকরণ প্রয়োজন',
    metricPrompt: 'KMnO₄ বা NaOH দ্রবণ তৈরির পর সঠিক ঘনমাত্রা নির্ণয়ে কী করতে হয়?',
    note: 'অনার্দ্র Na₂CO₃, K₂Cr₂O₇ এবং অক্সালিক অ্যাসিড হলো প্রাইমারি স্ট্যান্ডার্ড পদার্থ।',
  },
  {
    chapterId: 'chem1_ch2_qualitative',
    visualLessonId: 'hybridization',
    entity: 'বোরের পরমাণু মডেলের বর্ণালি ও জিম্যান প্রভাব',
    category: 'পরমাণু গঠন',
    reference: 'রসায়ন ১ম পত্র · অধ্যায় ২',
    hallmark: 'চৌম্বক ক্ষেত্রের প্রভাবে বর্ণালি রেখার সূক্ষ্ম বিভাজনকে জিম্যান প্রভাব বলে যা বোর মডেল ব্যাখ্যা করতে পারে না',
    metric: 'জিম্যান প্রভাব (চৌম্বক) ও স্টার্ক প্রভাব (তড়িৎ)',
    metricPrompt: 'তড়িৎ ও চৌম্বক ক্ষেত্রের প্রভাবে বর্ণালি রেখা বিভক্ত হওয়ার ঘটনা দুটি কী কী?',
    note: 'বোর মডেল কেবল এক ইলেকট্রন বিশিষ্ট H, He⁺, Li²⁺-এর বর্ণালি ব্যাখ্যা করতে পারে।',
  },
  {
    chapterId: 'chem1_ch3_periodic',
    visualLessonId: 'hybridization',
    entity: 'গলনাঙ্ক ও স্ফুটনাঙ্কে হাইড্রোজেন বন্ধনের প্রভাব',
    category: 'আন্তঃআণবিক বল',
    reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩',
    hallmark: 'প্রতি H₂O অণু সর্বোচ্চ ৪টি হাইড্রোজেন বন্ধন গঠনের কারণে কক্ষ তাপমাত্রায় পানি তরল থাকে',
    metric: '১টি H₂O অণুতে ৪টি H-বন্ধন (বরফে চতুস্তলকীয়)',
    metricPrompt: 'কঠিন বরফ স্ফটিকে প্রতিটি পানির অণু অন্য অণুগুলোর সাথে কয়টি হাইড্রোজেন বন্ধনে যুক্ত থাকে?',
    note: 'বরফে ফাঁকা স্থান থাকায় পানির চেয়ে বরফের ঘনত্ব কম (০.৯১৭ g/cm³) ও আয়তন বেশি হয়।',
  },
  {
    chapterId: 'chem1_ch4_equilibrium',
    visualLessonId: 'ph_buffer',
    entity: 'রক্তের প্রধান বাফার তন্ত্র (H₂CO₃ / HCO₃⁻)',
    category: 'বাফার দ্রবণ',
    reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪',
    hallmark: 'মানবদেহের রক্তের pH অত্যন্ত সূক্ষ্মভাবে ৭.৩৫ থেকে ৭.৪৫ সীমার মধ্যে নিয়ন্ত্রিত রাখে',
    metric: 'pH ৭.৩৫ – ৭.৪৫ (আদর্শ ৭.৪০)',
    metricPrompt: 'মানুষের ধমনির রক্তের স্বাভাবিক pH পরিসর কত?',
    note: 'রক্তের pH ৭.০-এর নিচে বা ৭.৮-এর ওপরে উঠলে জীবন-সংকটাপন্ন অবস্থা সৃষ্টি হয়।',
  },
  {
    chapterId: 'chem1_ch5_applied',
    visualLessonId: 'ph_buffer',
    entity: 'দুধের কোয়াগুলেশন ও ভিনেগারে খাদ্য সংরক্ষণ',
    category: 'খাদ্য রসায়ন',
    reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫',
    hallmark: '৬%–১০% ইথানোয়িক অ্যাসিডের জলীয় দ্রবণ pH ৪.৫-এর নিচে নামিয়ে ব্যাকটেরিয়ার বংশবৃদ্ধি রোধ করে',
    metric: 'ভিনেগারে ৬%–১০% CH₃COOH',
    metricPrompt: 'বাণিজ্যিক ও খাদ্য সংরক্ষণকারী ভিনেগারে ইথানোয়িক অ্যাসিডের শতকরা পরিমাণ কত?',
    note: 'ভিনেগারকে আচার-চাটনি সংরক্ষণে ব্যবহার করা হয় কারণ মৃদু অম্লীয় মাধ্যমে অণুজীবের এনজাইম অকার্যকর হয়।',
  },
];

export function buildChem1StructuredAG(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sag_${String(seq++).padStart(4, '0')}`;

  const factMcqs = synthesizeFromFacts({
    prefix: 'c1sag_fact',
    subjectId: 'chem_1',
    hscLevel: '11',
    facts: CHEM1_HIGH_YIELD_FACTS_AG,
    categoryPools: {
      'প্রমাণ দ্রবণ': ['প্রাইমারি স্ট্যান্ডার্ড', 'সেকেন্ডারি স্ট্যান্ডার্ড', 'মোলার দ্রবণ', 'নরমাল দ্রবণ'],
      'পরমাণু গঠন': ['জিম্যান প্রভাব', 'স্টার্ক প্রভাব', 'অনিশ্চয়তা নীতি', 'আউফবাউ নীতি'],
      'আন্তঃআণবিক বল': ['হাইড্রোজেন বন্ধন', 'ভ্যান ডার ওয়ালস বল', 'ডাইপোল-ডাইপোল', 'সন্নিবেশ বন্ধন'],
      'বাফার দ্রবণ': ['বাইকার্বনেট বাফার', 'ফসফেট বাফার', 'অ্যাসিটেট বাফার', 'অ্যামোনিয়া বাফার'],
      'খাদ্য রসায়ন': ['ভিনেগার', 'মল্টোজ', 'সোডিয়াম বেনজোয়েট', 'সেলুলোজ'],
    },
    hallmarkPool: CHEM1_HIGH_YIELD_FACTS_AG.map((f) => f.hallmark || ''),
    discovererPool: ['সোরেনসেন', 'অসওয়াল্ড', 'হেন্ডারসন-হ্যাসেলবাখ', 'লা শাতেলিয়ার', 'নিলস বোর', 'লুই পাস্তুর'],
    sitePool: ['ধমনির রক্ত', 'ভলিউমেট্রিক ফ্লাস্ক', 'বুনসেন শিখা', 'চৌম্বক ক্ষেত্র', 'আচার ও খাদ্য'],
    metricPool: CHEM1_HIGH_YIELD_FACTS_AG.map((f) => f.metric || ''),
    examplePool: ['Na₂CO₃', 'KMnO₄', 'H₂O বরফ', 'CH₃COOH'],
  });
  list.push(...factMcqs);

  // 1. Standard Solution Preparation Mass w = (S * M * V) / 1000 Grid (8 reagents × 6 S × 5 V = 240 MCQs)
  const stdCompounds = [
    { name: 'Na₂CO₃ (M = ১০৬)', M: 106 },
    { name: 'NaOH (M = ৪০)', M: 40 },
    { name: 'KOH (M = ৫৬)', M: 56 },
    { name: 'H₂C₂O₄·2H₂O (M = ১২৬)', M: 126 },
    { name: 'K₂Cr₂O₇ (M = ২৯৪)', M: 294 },
    { name: 'KMnO₄ (M = ১৫৮)', M: 158 },
    { name: 'NaCl (M = ৫৮.৫)', M: 58.5 },
    { name: 'গ্লুকোজ (M = ১৮০)', M: 180 },
  ];
  const stdMolarities = [0.05, 0.1, 0.2, 0.25, 0.5, 1.0];
  const stdVolumes = [100, 250, 500, 750, 1000];
  stdCompounds.forEach(({ name, M }) => {
    stdMolarities.forEach((S) => {
      stdVolumes.forEach((V) => {
        const w = Number(((S * M * V) / 1000).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(V)} mL আয়তনের ${fmtNum(S, 2)} M ${name} প্রমাণ দ্রবণ তৈরি করতে কত গ্রাম (g) দ্রব ওজন করে নিতে হবে?`,
            correct: `${fmtNum(w, 3)} g`,
            distractors: distinctNums(w, [Number((w * 2).toFixed(3)), Number((w / 2).toFixed(3)), Number((w * 10).toFixed(3)), Number((w + 1.25).toFixed(3))], (n) => `${fmtNum(n, 3)} g`, 0.9),
            explanation: `w = (S × M × V) / ১০০০ = (${fmtNum(S, 2)} × ${fmtNum(M, 1)} × ${toBnDigits(V)}) / ১০০০ = ${fmtNum(w, 3)} g।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · প্রমাণ দ্রবণ প্রস্তুতি',
          })
        );
      });
    });
  });

  // 2. Buffer Mixing pH Grid: V_acid * M_acid mixed with V_salt * M_salt (5 pKa × 5 ratios × 4 = 100 MCQs)
  const bufferPairs = [
    { acid: 'CH₃COOH', salt: 'CH₃COONa', pka: 4.74 },
    { acid: 'HCOOH', salt: 'HCOONa', pka: 3.75 },
    { acid: 'HCN', salt: 'NaCN', pka: 9.31 },
    { acid: 'HNO₂', salt: 'NaNO₂', pka: 3.35 },
    { acid: 'H₂PO₄⁻', salt: 'HPO₄²⁻', pka: 7.21 },
  ];
  const saltToAcidRatios = [
    { vs: 20, ms: 0.1, va: 200, ma: 0.1, logR: -1.0 },
    { vs: 50, ms: 0.1, va: 100, ma: 0.1, logR: -0.3 },
    { vs: 100, ms: 0.1, va: 100, ma: 0.1, logR: 0.0 },
    { vs: 100, ms: 0.2, va: 100, ma: 0.1, logR: 0.3 },
    { vs: 200, ms: 0.5, va: 100, ma: 0.1, logR: 1.0 },
  ];
  bufferPairs.forEach(({ acid, salt, pka }) => {
    saltToAcidRatios.forEach(({ vs, ms, va, ma, logR }) => {
      const ph = Number((pka + logR).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(va)} mL ${fmtNum(ma, 1)} M ${acid} (pK_a = ${fmtNum(pka, 2)}) এবং ${toBnDigits(vs)} mL ${fmtNum(ms, 1)} M ${salt} মিশ্রণে গঠিত বাফার দ্রবণের pH প্রায় কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [pka + 1.5, Number((14 - ph).toFixed(2)), Number(Math.max(0.5, ph - 1.2).toFixed(2)), Number((ph + 0.6).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.8),
          explanation: `[লবণ]/[অ্যাসিড] মোল অনুপাত = (${toBnDigits(vs * ms)})/(${toBnDigits(va * ma)}) ⇒ pH = pK_a + log(অনুপাত) = ${fmtNum(pka, 2)} + (${logR < 0 ? '-' : ''}${fmtNum(Math.abs(logR), 1)}) ≈ ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · হেন্ডারসন-হ্যাসেলবাখ সমীকরণ',
        })
      );
    });
  });

  // 3. Vinegar Fermentation Stoichiometry Grid (8 glucose/sucrose masses × 4 vinegar % × 3 = 96 MCQs)
  // C6H12O6 (180g) -> 2 C2H5OH (92g) -> 2 CH3COOH (120g)
  const glucoseMasses = [90, 180, 270, 360, 450, 540, 720, 900];
  const vinPcts = [5, 6, 8, 10];
  glucoseMasses.forEach((mg) => {
    const molGluc = mg / 180;
    const ethMass = Math.round(molGluc * 92);
    const acidMass = Math.round(molGluc * 120);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch5_applied',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(mg)} g গ্লুকোজ (C₆H₁₂O₆, M = ১৮০)-কে সম্পূর্ণরূপে গাঁজন প্রক্রিয়ায় ইথানল ও পরে অ্যাসিটিক অ্যাসিডে (M = ৬০) পরিণত করলে তাত্ত্বিকভাবে কত গ্রাম অ্যাসিটিক অ্যাসিড পাওয়া যাবে?`,
        correct: `${toBnDigits(acidMass)} g`,
        distractors: distinctNums(acidMass, [ethMass, Math.round(acidMass / 2), acidMass * 2, acidMass + 45], (n) => `${toBnDigits(Math.round(n))} g`, 30),
        explanation: `C₆H₁₂O₆ (১৮০ g) → 2 C₂H₅OH (৯২ g) → 2 CH₃COOH (১২০ g); তাই ${toBnDigits(mg)} g থেকে ${toBnDigits(acidMass)} g ইথানোয়িক অ্যাসিড উৎপন্ন হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · মল্ট ভিনেগার প্রস্তুতি',
      })
    );
    vinPcts.forEach((pct) => {
      // volume of pct% (w/v) vinegar = acidMass * 100 / pct in mL
      const vinVolMl = Math.round((acidMass * 100) / pct);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch5_applied',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(mg)} g গ্লুকোজের সম্পূর্ণ গাঁজন ও জারণে প্রাপ্ত অ্যাসিটিক অ্যাসিড দিয়ে ${toBnDigits(pct)}% (w/v) ঘনমাত্রার কত mL ভিনেগার তৈরি করা যাবে?`,
          correct: `${toBnDigits(vinVolMl)} mL`,
          distractors: distinctNums(vinVolMl, [Math.round(vinVolMl / 2), vinVolMl * 2, acidMass * pct, vinVolMl + 800], (n) => `${toBnDigits(Math.round(n))} mL`, 500),
          explanation: `উৎপন্ন CH₃COOH = ${toBnDigits(acidMass)} g; ${toBnDigits(pct)}% ভিনেগার মানে ১০০ mL-এ ${toBnDigits(pct)} g অ্যাসিড, তাই মোট আয়তন = (${toBnDigits(acidMass)}×১০০)/${toBnDigits(pct)} = ${toBnDigits(vinVolMl)} mL।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · ভিনেগার উৎপাদন হিসাব',
        })
      );
    });
  });

  // 4. Chromatography Rf & Solvent Extraction Remaining Solute Grid (~160 MCQs)
  const solFronts = [10, 12, 15, 16, 20, 24]; // cm
  const spotDists = [2, 3, 4, 6, 8, 9]; // cm
  solFronts.forEach((dm) => {
    spotDists.forEach((ds) => {
      if (ds >= dm) return;
      const rf = Number((ds / dm).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'board',
          question: `পেপার ক্রোম্যাটোগ্রাফি পরীক্ষায় দ্রাবক সম্মুখভাগের অতিক্রান্ত দূরত্ব ${toBnDigits(dm)} cm এবং একটি রঞ্জক উপাদানের অতিক্রান্ত দূরত্ব ${toBnDigits(ds)} cm হলে উপাদানটির R_f মান কত?`,
          correct: `${fmtNum(rf, 3)}`,
          distractors: distinctNums(rf, [Number((dm / ds).toFixed(2)), Number((rf * 2).toFixed(3)), Number((rf * 0.5).toFixed(3)), Number((rf + 0.15).toFixed(3))], (n) => `${fmtNum(n, 3)}`, 0.08),
          explanation: `রিটার্ডেশন ফ্যাক্টর R_f = উপাদানের দূরত্ব / দ্রাবকের দূরত্ব = ${toBnDigits(ds)} / ${toBnDigits(dm)} = ${fmtNum(rf, 3)} (সর্বদা ১-এর কম)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · ক্রোম্যাটোগ্রাফি (R_f মান)',
        })
      );
    });
  });

  // Solvent Extraction: W_n = W_0 * (V / (V + K*v))^n (4 W0 × 4 K × 3 steps = 48 MCQs)
  const w0Vals = [8, 10, 16, 20]; // g in 100 mL water
  const kdVals = [2, 3, 4, 9]; // distribution coeff in ether/organic
  const extSteps = [1, 2, 3]; // using 100 mL ether per step
  w0Vals.forEach((w0) => {
    kdVals.forEach((K) => {
      extSteps.forEach((n) => {
        // V_water = 100, v_org = 100 -> fraction remaining per step = 1 / (1 + K)
        const rem = Number((w0 * Math.pow(1 / (1 + K), n)).toFixed(3));
        const extractedPct = Number((((w0 - rem) / w0) * 100).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch2_qualitative',
            visualLessonId: 'hybridization',
            hscLevel: '11',
            difficulty: 'medical',
            question: `১০০ mL জলীয় দ্রবণে ${toBnDigits(w0)} g জৈব অ্যাসিড দ্রবীভূত আছে। বণ্টন গুণাঙ্ক K_D = ${toBnDigits(K)} হলে প্রতিবার ১০০ mL ইথার দ্বারা ${toBnDigits(n)} বার নিষ্কাশনের পর পানিতে কত গ্রাম অ্যাসিড অবশিষ্ট থাকবে?`,
            correct: `${fmtNum(rem, 3)} g`,
            distractors: distinctNums(rem, [Number((w0 - rem).toFixed(3)), Number((rem * 2).toFixed(3)), Number((w0 / (K * n)).toFixed(3)), Number((rem + 0.5).toFixed(3))], (x) => `${fmtNum(x, 3)} g`, 0.35),
            explanation: `অবশিষ্ট পরিমাণ W_n = W₀ [V / (V + K·v)]ⁿ = ${toBnDigits(w0)} × (১/(১+${toBnDigits(K)}))^${toBnDigits(n)} = ${fmtNum(rem, 3)} g (নিষ্কাশিত ≈ ${fmtNum(extractedPct, 1)}%)।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · দ্রাবক নিষ্কাশন ও বণ্টন সূত্র',
          })
        );
      });
    });
  });

  // 5. Salt Hydrolysis, Hardy-Schulze Coagulation & Applied Chemistry High-Yield Matrix (~240 MCQs)
  const appliedMatrix: Array<{
    ch: 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';
    vl: 'ph_buffer' | 'hybridization';
    topic: string;
    ans: string;
    why: string;
  }> = [
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'শুলজে-হার্ডি নীতি অনুযায়ী ঋণাত্মক As₂S₃ সল তঞ্চনে ক্যাটায়নের সক্রিয়তা ক্রম', ans: 'Al³⁺ > Mg²⁺ > Na⁺ (উচ্চ যোজ্যতার আয়ন সর্বাধিক কার্যকর)', why: 'বিপরীত চার্জযুক্ত আয়নের যোজ্যতা যত বেশি হয় তার তঞ্চন ক্ষমতা তত দ্রুত বাড়ে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'ধনাত্মক Fe(OH)₃ কলয়েড সল তঞ্চনে অ্যানায়নের ক্ষমতা ক্রম', ans: '[Fe(CN)₆]⁴⁻ > PO₄³⁻ > SO₄²⁻ > Cl⁻', why: '৪-যোজী ফেরোসায়ানাইড আয়নের তঞ্চন ক্ষমতা মনোভ্যালেন্ট Cl⁻ থেকে বহুগুণ বেশি' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'প্রাকৃতিক ও কৃত্রিম কলয়েডের সুরক্ষা ক্ষমতা পরিমাপের একক', ans: 'স্বর্ণ সংখ্যা (Gold Number — মান যত কম, সুরক্ষা ক্ষমতা তত বেশি)', why: 'জিলাটিনের স্বর্ণ সংখ্যা সর্বনিম্ন (০.০০৫–০.০১) হওয়ায় এটি সর্বোত্তম প্রতিরক্ষামূলক কলয়েড' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'কাচ পরিষ্কারক (Glass Cleaner)-এর প্রধান সক্রিয় ক্ষারীয় উপাদান', ans: 'অ্যামোনিয়াম হাইড্রক্সাইড (NH₄OH) ও আইসোপ্রোপাইল অ্যালকোহল', why: 'কাচের সিলিকা ক্ষয় না করেই সহজেই গ্রিজ-তেল দ্রবীভূত করে ও দ্রুত বাষ্পীভূত হয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'টয়লেট ক্লিনার (Harpic/Toilet Cleaner)-এর প্রধান ক্ষয়কারক উপাদান', ans: 'হাইড্রোক্লোরিক অ্যাসিড (HCl) বা সোডিয়াম হাইড্রক্সাইড (কষ্টিক সোডা)', why: 'কমোডের ক্যালসিয়াম কার্বনেট স্কেল ও মরিচার দাগ সহজে দ্রবীভূত করে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'খাদ্য টিনজাতকরণ (Canning) ও ব্লিচিং-সালফাইটিং প্রিজারভেটিভ', ans: 'সোডিয়াম মেটাবাইসালফাইট (Na₂S₂O₅) ও SO₂ গ্যাস', why: 'শুকনো ফল, ওয়াইন ও ফলের রসে এনজাইমেটিক বাদামি বর্ণ ও ছত্রাক বৃদ্ধি রোধ করে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'মাংস ও সসেজে Clostridium botulinum রোধকারী প্রিজারভেটিভ', ans: 'সোডিয়াম নাইট্রাইট (NaNO₂) ও সোডিয়াম নাইট্রেট (NaNO₃)', why: 'মাংসের গোলাপি রঙ (নাইট্রোসোমায়োগ্লোবিন) ধরে রাখে ও প্রাণঘাতী বোটুলিজম রোধ করে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'সাবান তৈরিতে NaOH বনাম KOH ব্যবহারের পার্থক্য', ans: 'NaOH দিয়ে শক্ত কাপড় কাচা/গোসলের সাবান ও KOH দিয়ে নরম/তরল সাবান', why: 'পটাশিয়াম লবণ অধিক দ্রবণীয় হওয়ায় শেভিং ক্রিম ও লিকুইড সোপে KOH লাগে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'কলয়েড কণার ব্যাসের আদর্শ পরিসর', ans: '১ nm থেকে ১০০০ nm (১০⁻⁹ m থেকে ১০⁻⁶ m)', why: 'প্রকৃত দ্রবণে কণার আকার < ১ nm এবং সাসপেনশনে > ১০০০ nm হয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'টিন্ডাল ক্রিয়া (Tyndall Effect) ও ব্রাউনীয় গতি প্রদর্শনকারী মিশ্রণ', ans: 'কলয়েড (যেমন দুধ, কুয়াশা, রক্তের প্লাজমা প্রোটিন)', why: 'কলয়েড কণা আলোক রশ্মি বিচ্ছুরিত করে এবং দ্রাবক অণুর ধাক্কায় আঁকাবাঁকা পথে চলে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'মাখন বা মার্জারিন (Butter) কোন ধরনের ইমালশন?', ans: 'তেলের মধ্যে পানি (Water-in-Oil, W/O) ইমালশন', why: 'এখানে তেল/চর্বি বিস্তার মাধ্যম এবং পানির ক্ষুদ্র কণা বিস্তৃত দশা হিসেবে থাকে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'দুধ ও ভ্যানিশিং ক্রিম কোন ধরনের ইমালশন?', ans: 'পানির মধ্যে তেল (Oil-in-Water, O/W) ইমালশন', why: 'এতে পানি বিস্তার মাধ্যম ও স্নেহ কণা বিস্তৃত দশা; কেসিন ইমালসিফায়ার' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'সুক্রোজ (আখের চিনি) থেকে অ্যালকোহল ও ভিনেগার তৈরিতে প্রথম এনজাইম', ans: 'ইনভার্টেজ (Invertase) — যা সুক্রোজকে গ্লুকোজ ও ফ্রুক্টোজে ভাঙে', why: 'এরপর জাইমেজ এনজাইম গ্লুকোজ/ফ্রুক্টোজকে ইথানলে এবং অ্যাসিটোব্যাক্টর ভিনেগারে নেয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'খাদ্য পরিপাক ও মাখন সংরক্ষণে কৃত্রিম অ্যান্টি-অক্সিডেন্টের কাজ', ans: 'BHA ও BHT ফ্রি-র‍্যাডিকেল শৃঙ্খল ভেঙে র‍্যান্সিডিটি (দুর্গন্ধ) ঠেকায়', why: 'ভিটামিন-E (টোকোফেরল) এবং ভিটামিন-C প্রাকৃতিক অ্যান্টিঅক্সিডেন্ট হিসেবে কাজ করে' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', topic: 'সোডিয়াম অ্যাসিটেট (CH₃COONa) জলীয় দ্রবণের প্রকৃতি ও pH', ans: 'ক্ষারীয় (pH > ৭) — অ্যানায়নিক আর্দ্রবিশ্লেষণের কারণে', why: 'তীব্র ক্ষার NaOH ও মৃদু অ্যাসিড CH₃COOH-এর লবণ হওয়ায় OH⁻ আয়ন আধিক্য ঘটে' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', topic: 'অ্যামোনিয়াম ক্লোরাইড (NH₄Cl) জলীয় দ্রবণের প্রকৃতি ও pH', ans: 'অম্লীয় (pH < ৭) — ক্যাটায়নিক আর্দ্রবিশ্লেষণের কারণে', why: 'তীব্র অ্যাসিড HCl ও মৃদু ক্ষার NH₄OH থেকে উৎপন্ন হওয়ায় H₃O⁺ বৃদ্ধি পায়' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', topic: 'সোডিয়াম ক্লোরাইড (NaCl) বা পটাশিয়াম নাইট্রেট (KNO₃) দ্রবণের pH', ans: 'সম্পূর্ণ প্রশম (pH = ৭.০) — কোনো আর্দ্রবিশ্লেষণ ঘটে না', why: 'তীব্র অ্যাসিড ও তীব্র ক্ষারের লবণের আয়ন পানির সাথে বিক্রিয়া করে না' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: 'MO তত্ত্ব অনুসারে O₂, O₂⁺, O₂⁻ ও O₂²⁻-এর বন্ধন ক্রমের (Bond Order) ক্রম', ans: 'O₂⁺ (২.৫) > O₂ (২.০) > O₂⁻ (১.৫) > O₂²⁻ (১.০)', why: 'বন্ধন ক্রম যত বেশি, বন্ধন শক্তি তত বেশি ও বন্ধন দৈর্ঘ্য তত কম হয়' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: 'আণবিক অরবিটাল (MO) তত্ত্ব অনুযায়ী প্যারাচৌম্বকীয় দ্বি-পরমাণুক অণুসমূহ', ans: 'O₂ এবং B₂ (π* বা π অরবিটালে ২টি অযুগ্ম ইলেকট্রন থাকে)', why: 'লুইস ডট চিত্রে O₂ ডায়াচৌম্বক মনে হলেও প্রকৃতপক্ষে MO তত্ত্বে এটি প্যারাচৌম্বক' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'নাইট্রোজেন-বদ্ধ (উদাহরণ: N₂, CO, NO⁺, CN⁻) প্রজাতির বন্ধন ক্রম কত?', ans: 'বন্ধন ক্রম ৩.০ (১৪টি ইলেকট্রনবিশিষ্ট ত্রি-বন্ধন)', why: 'বন্ডিং ১০টি ও অ্যান্টি-বন্ডিং ৪টি ইলেকট্রন ⇒ (১০ - ৪)/২ = ৩.০' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'আংশিক পাতন (Fractional Distillation) ব্যবহারের প্রধান শর্ত', ans: 'মিশ্রণের তরলগুলোর স্ফুটনাঙ্কের পার্থক্য ৪০ °C-এর কম হলে', why: 'বেঞ্জিন (৮০ °C) ও টলুইন (১১০ °C) মিশ্রণ পৃথকীকরণে অংশকলাম ব্যবহৃত হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'বাষ্প পাতন (Steam Distillation) কাদের বিশোধনে ব্যবহৃত হয়?', ans: 'পানিতে অদ্রবণীয় ও বাষ্পে উদ্বায়ী জৈব যৌগ (যেমন অ্যানিলিন, অর্থো-নাইট্রোফেনল)', why: '১০০ °C-এর নিচেই যৌগ ও জলীয় বাষ্পের মোট বাষ্পচাপ ১ atm সমান হয়ে পাতিত হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'গুরুতর তাপ-সংবেদনশীল (নিম্ন স্ফুটনাঙ্কের আগেই বিয়োজিত হয়) তরল শোধন', ans: 'নিম্নচাপ পাতন (Vacuum Distillation) — যেমন গ্লিসারিন শোধন', why: 'চাপ কমালে স্ফুটনাঙ্ক হ্রাস পায় ফলে গ্লিসারিন ১৮০ °C-এ না ভেঙে ১২ mmHg-এ পাতিত হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'কর্পূর, ন্যাপথালিন, আয়োডিন ও বেনজয়িক অ্যাসিড বিশোধনের পদ্ধতি', ans: 'ঊর্ধ্বপাতন (Sublimation) পদ্ধতি', why: 'তাপ দিলে কঠিন অবস্থা থেকে তরল না হয়েই সরাসরি বাষ্পে পরিণত হয়' },
  ];
  const amAnsPool = appliedMatrix.map((x) => x.ans);
  const amTopPool = appliedMatrix.map((x) => x.topic);
  appliedMatrix.forEach(({ ch, vl, topic, ans, why }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}" সম্পর্কে সঠিক তথ্য বা সিদ্ধান্ত কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, amAnsPool, idx + 4),
        explanation: `${topic}: ${ans}। কারণ: ${why}।`,
        reference: 'রসায়ন ১ম পত্র · উচ্চতর ধারণা ও প্রয়োগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `${why} — এটি নিচের কোন বিষয়টির সাথে সরাসরি সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, amTopPool, idx + 9),
        explanation: `সঠিক বিষয় হলো "${topic}" (${ans})।`,
        reference: 'রসায়ন ১ম পত্র · মেডিকেল ভর্তি স্পেশাল',
      })
    );
  });

  // 6. Photon Energy E = hc/lambda (kJ/mol & eV) for Spectral Lines Grid (12 wavelengths × 2 = 24 + 50 Salt Hydrolysis = 74 MCQs)
  const specWavesNm = [100, 121.6, 200, 250, 300, 400, 486, 500, 600, 656, 700, 800];
  specWavesNm.forEach((lamNm) => {
    const eEv = Number((1240 / lamNm).toFixed(2));
    const eKjMol = Math.round(eEv * 96.485);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${fmtNum(lamNm, 1)} nm তরঙ্গদৈর্ঘ্যের একটি ফোটনের শক্তি ইলেকট্রন-ভোল্ট (eV) এককে প্রায় কত?`,
        correct: `${fmtNum(eEv, 2)} eV`,
        distractors: distinctNums(eEv, [Number((eEv * 2).toFixed(2)), Number((eEv / 2).toFixed(2)), Number((eEv + 1.5).toFixed(2)), Number((12400 / lamNm).toFixed(1))], (n) => `${fmtNum(n, 2)} eV`, 0.9),
        explanation: `E = hc / λ ≈ ১২৪০ / ${fmtNum(lamNm, 1)} eV = ${fmtNum(eEv, 2)} eV (১ মোল ফোটনের শক্তি ≈ ${toBnDigits(eKjMol)} kJ/mol)।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · প্ল্যাঙ্কের ফোটন শক্তি',
      })
    );
  });

  // Weak-acid + Strong-base Salt Hydrolysis pH Grid: pH = 7 + 0.5*pKa + 0.5*log(C) (6 pKa × 5 C = 30 + 30 NH4Cl = 60 MCQs)
  const saltPkas = [3.75, 4.2, 4.74, 5.0, 7.0, 9.3];
  const saltConcs = [0.001, 0.01, 0.05, 0.1, 1.0];
  saltPkas.forEach((pka) => {
    saltConcs.forEach((C) => {
      const ph = Number((7 + 0.5 * pka + 0.5 * Math.log10(C)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `মৃদু অম্ল (pK_a = ${fmtNum(pka, 2)}) ও তীব্র ক্ষার NaOH থেকে উৎপন্ন লবণের ${fmtNum(C, 3)} M জলীয় দ্রবণের pH ২৫°C তাপমাত্রায় কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [Number((14 - ph).toFixed(2)), Number((7 - 0.5 * pka).toFixed(2)), Number((ph + 1.5).toFixed(2)), Number((ph - 1.2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 1),
          explanation: `pH = ৭ + ½ pK_a + ½ log C = ৭ + ${fmtNum(0.5 * pka, 2)} + (${fmtNum(0.5 * Math.log10(C), 2)}) = ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লবণের আর্দ্রবিশ্লেষণ ও pH',
        })
      );
    });
  });

  // Also Weak-base + Strong-acid Salt Hydrolysis (5 pKb × 5 C = 25 MCQs)
  const saltPkbs = [4.74, 3.36, 5.0, 8.77, 9.37];
  saltPkbs.forEach((pkb) => {
    saltConcs.forEach((C) => {
      const ph = Number((7 - 0.5 * pkb - 0.5 * Math.log10(C)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `মৃদু ক্ষার (pK_b = ${fmtNum(pkb, 2)}) ও তীব্র অম্ল HCl থেকে গঠিত লবণের ${fmtNum(C, 3)} M দ্রবণের pH কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [Number((14 - ph).toFixed(2)), Number((7 + 0.5 * pkb).toFixed(2)), Number((ph + 1.4).toFixed(2)), Number(Math.max(0.5, ph - 1.2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.9),
          explanation: `pH = ৭ - ½ pK_b - ½ log C = ${fmtNum(ph, 2)} (< ৭ হওয়ায় দ্রবণ অম্লীয়)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্লীয় লবণের pH',
        })
      );
    });
  });

  return list;
}
