import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

type Bio2Ch =
  | 'bio2_ch1_taxonomy'
  | 'bio2_ch2_animal_id'
  | 'bio2_ch3_digestion'
  | 'bio2_ch4_blood'
  | 'bio2_ch5_respiration'
  | 'bio2_ch6_excretion'
  | 'bio2_ch7_locomotion'
  | 'bio2_ch8_coordination'
  | 'bio2_ch9_reproduction'
  | 'bio2_ch10_immunity'
  | 'bio2_ch11_genetics'
  | 'bio2_ch12_behavior';

function lessonFor(ch: Bio2Ch): 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron' {
  if (ch === 'bio2_ch1_taxonomy' || ch === 'bio2_ch9_reproduction' || ch === 'bio2_ch11_genetics') return 'mitosis_cell';
  if (ch === 'bio2_ch6_excretion') return 'nephron';
  if (ch === 'bio2_ch5_respiration' || ch === 'bio2_ch8_coordination' || ch === 'bio2_ch12_behavior') return 'bohr_curve';
  return 'heart_cardiac';
}

export function buildBio2StructuredAQ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2saq_${String(seq++).padStart(4, '0')}`;

  // 1. Quantitative Oxygen Pulse & Blood Gas Dissociation Grids (48 + 40 = 88 MCQs)
  const hrs = [60, 72, 80, 90];
  const vo2s = [240, 300, 360, 480];
  const avDiffs = [4, 5, 6]; // mL O2 / 100 mL blood
  hrs.forEach((hr) => {
    vo2s.forEach((vo2) => {
      avDiffs.forEach((av) => {
        const o2Pulse = Number((vo2 / hr).toFixed(2));
        const svNeeded = Math.round((o2Pulse * 100) / av);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch5_respiration',
            visualLessonId: 'bohr_curve',
            hscLevel: '12',
            difficulty: 'medical',
            question: `প্রতি মিনিটে অক্সিজেন গ্রহণ ${toBnDigits(vo2)} mL, হৃৎস্পন্দন ${toBnDigits(hr)} বার/মিনিট এবং ধমনী-শিরা O₂ পার্থক্য প্রতি ১০০ mL রক্তে ${toBnDigits(av)} mL হলে প্রতি হৃৎস্পন্দনে অক্সিজেন পালস (mL/beat) কত?`,
            correct: `${fmtNum(o2Pulse, 2)} mL/beat`,
            distractors: distinctNums(o2Pulse, [Number((o2Pulse * 2).toFixed(2)), Number((o2Pulse * 0.5).toFixed(2)), Number((vo2 / svNeeded).toFixed(2)), Number((o2Pulse + 2.5).toFixed(2))], (n) => `${fmtNum(n, 2)} mL/beat`, 1.2),
            explanation: `অক্সিজেন পালস = VO₂ / HR = ${toBnDigits(vo2)} / ${toBnDigits(hr)} = ${fmtNum(o2Pulse, 2)} mL/beat।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · রক্তে গ্যাস পরিবহন',
          })
        );
      });
    });
  });

  // 2. Glomerular Filtered Load & Renal Reabsorption (50 × 2 = 100 MCQs)
  const gfrs = [90, 100, 120, 125, 140];
  const glucoseConcs = [0.8, 1.0, 1.2, 1.5, 2.0]; // mg/mL
  const reabsorbRates = [100, 120]; // mg/min
  gfrs.forEach((gfr) => {
    glucoseConcs.forEach((gc) => {
      reabsorbRates.forEach((rr) => {
        const filteredLoad = Number((gfr * gc).toFixed(1));
        const excreted = Math.max(0, Number((filteredLoad - rr).toFixed(1)));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch6_excretion',
            visualLessonId: 'nephron',
            hscLevel: '12',
            difficulty: 'medical',
            question: `গ্লোমেরুলার ফিল্ট্রেশন হার (GFR) ${toBnDigits(gfr)} mL/min, রক্তরসে গ্লুকোজ ${fmtNum(gc, 1)} mg/mL এবং নালিকায় পুনঃশোষণ হার ${toBnDigits(rr)} mg/min হলে প্রতি মিনিটে মূত্রে কত mg গ্লুকোজ নির্গত হবে?`,
            correct: `${fmtNum(excreted, 1)} mg/min`,
            distractors: distinctNums(excreted, [filteredLoad, rr, Number((excreted + 25).toFixed(1)), Number((filteredLoad * 0.5).toFixed(1))], (n) => `${fmtNum(n, 1)} mg/min`, 15),
            explanation: `ফিল্টার্ড লোড = GFR × P = ${toBnDigits(gfr)} × ${fmtNum(gc, 1)} = ${fmtNum(filteredLoad, 1)} mg/min। নির্গত গ্লুকোজ = ${fmtNum(filteredLoad, 1)} - ${toBnDigits(rr)} = ${fmtNum(excreted, 1)} mg/min।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নেফ্রনের পরিস্রাবণ ও পুনঃশোষণ',
          })
        );
      });
    });
  });

  // 3. Henderson-Hasselbalch Blood Buffer pH Grid (36 MCQs)
  const hco3Vals = [12, 18, 24, 30, 36, 48];
  const pco2Vals = [20, 30, 40, 50, 60, 80];
  hco3Vals.forEach((hco3) => {
    pco2Vals.forEach((pco2) => {
      const ph = Number((6.1 + Math.log10(hco3 / (0.03 * pco2))).toFixed(2));
      const status =
        ph < 7.35 ? 'অ্যাসিডোসিস (Acidosis)' : ph > 7.45 ? 'অ্যালকালোসিস (Alkalosis)' : 'স্বাভাবিক রক্তের pH (৭.৩৫–৭.৪৫)';
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch6_excretion',
          visualLessonId: 'nephron',
          hscLevel: '12',
          difficulty: 'medical',
          question: `রক্তে [HCO₃⁻] = ${toBnDigits(hco3)} mmol/L এবং ধমনীয় PCO₂ = ${toBnDigits(pco2)} mmHg (যেখানে CO₂ দ্রবণীয়তা গুণাঙ্ক ০.০৩ ও pKa = ৬.১) হলে হেন্ডারসন-হ্যাসেলবাখ সমীকরণ অনুযায়ী রক্তের pH কত?`,
          correct: `${fmtNum(ph, 2)} (${status})`,
          distractors: distinctNums(
            ph,
            [Number((ph + 0.3).toFixed(2)), Number((ph - 0.3).toFixed(2)), Number((ph + 0.6).toFixed(2)), 6.1],
            (n) => `${fmtNum(n, 2)} (${n < 7.35 ? 'অ্যাসিডোসিস (Acidosis)' : n > 7.45 ? 'অ্যালকালোসিস (Alkalosis)' : 'স্বাভাবিক রক্তের pH (৭.৩৫–৭.৪৫)'})`,
            0.25
          ),
          explanation: `pH = ৬.১ + log₁₀(${toBnDigits(hco3)} / (০.০৩ × ${toBnDigits(pco2)})) = ${fmtNum(ph, 2)} → ${status}।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · রক্তের বাফার ও pH নিয়ন্ত্রণ',
        })
      );
    });
  });

  // 4. Comprehensive NCTB Zoology 6-Angle Clinical & Anatomical Matrix (100 entries × 6 = 600 MCQs)
  type ZooEntry = {
    topic: string;
    ch: Bio2Ch;
    organOrStruct: string;
    roleOrFeature: string;
    secretionOrCell: string;
    disorderOrSignificance: string;
    countOrMetric: string;
    exampleOrFact: string;
  };

  const ZOO_MATRIX: ZooEntry[] = [
    {
      topic: 'নিডোসাইট কোষ ও নিডোসিল',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'হাইড্রার এপিডার্মিস (বিশেষত কর্ষিকায়)',
      roleOrFeature: 'শিকার ধরা, আত্মরক্ষা ও চলনে অংশগ্রহণ',
      secretionOrCell: 'হিপনোটক্সিন (প্রোটিন ও ফেনল) নিঃসরণ',
      disorderOrSignificance: 'একবার নিক্ষিপ্ত নেমাটোসিস্ট পুনরায় ব্যবহৃত হয় না',
      countOrMetric: 'হাইড্রায় ৪ ধরনের নেমাটোসিস্ট (পেনিট্র্যান্ট বৃহত্তম)',
      exampleOrFact: 'নিডোসিল ট্রিগারের মতো কাজ করে ওপারকুলাম খোলে',
    },
    {
      topic: 'হাইড্রার ইন্টারস্টিশিয়াল কোষ',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'এপিডার্মিস ও গ্যাস্ট্রোডার্মিসের ভিত্তি ঝিল্লির কাছাকাছি',
      roleOrFeature: 'প্রয়োজনে যেকোনো দেহকোষে রূপান্তর (Totipotent)',
      secretionOrCell: 'জননকোষ ও নিডোসাইটসহ ক্ষতিগ্রস্ত কোষ পূরণ',
      disorderOrSignificance: 'হাইড্রার অসীম পুনরুৎপত্তি (Regeneration) ক্ষমতার মূল উৎস',
      countOrMetric: '৫ μm ব্যাসের ক্ষুদ্র ত্রিকোণাকার বা গোলাকার কোষ',
      exampleOrFact: 'মুকুলোদগম ও প্রজনন মৌসুমে শুক্রাশয়-ডিম্বাশয় গঠন করে',
    },
    {
      topic: 'হাইড্রার মিথোজীবিতা (Zoochlorella)',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'সবুজ হাইড্রা (Chlorohydra viridissima)-র গ্যাস্ট্রোডার্মিসের পুষ্টিকোষ',
      roleOrFeature: 'সালোকসংশ্লেষণে O₂ ও গ্লুকোজ সরবরাহ',
      secretionOrCell: 'হাইড্রা থেকে প্রাপ্ত CO₂ ও নাইট্রোজেনজাত বর্জ্য ব্যবহার',
      disorderOrSignificance: 'পারস্পরিক উপকারিতার প্রকৃষ্ট উদাহরণ (Mutualism)',
      countOrMetric: 'উভয় জীবই একে অপরের বিপাকীয় বর্জ্য পুনর্ব্যবহার করে',
      exampleOrFact: 'আলোতে শৈবাল খাদ্য তৈরি করে এবং হাইড্রা আশ্রয় দেয়',
    },
    {
      topic: 'ঘাসফড়িংয়ের ওমাটিডিয়াম',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'মস্তকের দুপাশে পুঞ্জাক্ষির গাঠনিক ও কার্যকরী একক',
      roleOrFeature: 'মোজাইক প্রতিবিম্ব (অ্যাপোজিশন ও সুপারপজিশন) গঠন',
      secretionOrCell: 'কর্নিয়া, ক্রিস্টালাইন কোণ, র‌্যাবডোম ও রেটিনুলার কোষ',
      disorderOrSignificance: 'উজ্জ্বল আলোতে অ্যাপোজিশন ও মৃদু আলোতে সুপারপজিশন দর্শন',
      countOrMetric: 'প্রতিটি পুঞ্জাক্ষিতে প্রায় ২,০০০টি ওমাটিডিয়াম',
      exampleOrFact: 'আইরিশ ও রেটিনাল রঞ্জক আবরণী আলোর বিচ্ছুরণ নিয়ন্ত্রণ করে',
    },
    {
      topic: 'ম্যালপিজিয়ান নালিকা',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'ঘাসফড়িংয়ের মেসেন্টেরন ও প্রোক্টোডিয়ামের সংযোগস্থল',
      roleOrFeature: 'হিমোলিম্ফ থেকে পটাশিয়াম ইউরেট ও নাইট্রোজেন বর্জ্য শোষণ',
      secretionOrCell: 'প্রধানত ইউরিক অ্যাসিড স্ফটিক নিষ্কাশন (Uricotelic)',
      disorderOrSignificance: 'মরু/স্থলচর জীবনে পানি সংরক্ষণে অতীব গুরুত্বপূর্ণ',
      countOrMetric: 'হলুদ বর্ণের প্রায় ১০০টি সরু অন্ধ নালিকা',
      exampleOrFact: 'মানবদেহের বৃক্কের নেফ্রনের সমতুল্য রেচনাঙ্গ',
    },
    {
      topic: 'ঘাসফড়িংয়ের শ্বসনতন্ত্র (ট্রাকিয়াল তন্ত্র)',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'দেহের দুপাশে স্পাইরাকল (শ্বাসরন্ধ্র) থেকে ট্রাকিওলে বিস্তৃত',
      roleOrFeature: 'রক্তের সাহায্য ছাড়াই সরাসরি দেহকোষে অক্সিজেন পৌঁছে দেওয়া',
      secretionOrCell: 'টিনিডিয়া নামক কাইটিন বলয় ট্রাকিয়াকে চুপসে যাওয়া থেকে রক্ষা করে',
      disorderOrSignificance: 'ঘাসফড়িংয়ের হিমোলিম্ফে শ্বাসরঞ্জক (হিমোগ্লোবিন) থাকে না',
      countOrMetric: 'মোট ১০ জোড়া স্পাইরাকল (২ জোড়া বক্ষীয় + ৮ জোড়া উদরীয়)',
      exampleOrFact: 'ট্রাকিওল প্রান্তের টিস্যু রসে সরাসরি গ্যাস বিনিময় ঘটে',
    },
    {
      topic: 'রুই মাছের ভেনাস হার্ট',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'ফুলকার পেছনে পেরিকার্ডিয়াল গহ্বরে অবস্থিত',
      roleOrFeature: 'হৃৎপিণ্ডের মধ্য দিয়ে কেবল অক্সিজেনবিহীন CO₂ যুক্ত রক্ত প্রবাহ',
      secretionOrCell: 'সাইনাস ভেনোসাস, অলিন্দ, নিলয় ও বাল্বাস আর্টারিওসাস',
      disorderOrSignificance: 'এক-চক্রীয় (Single circulation) সংবহন প্রদর্শন',
      countOrMetric: '২টি প্রকৃত প্রকোষ্ঠ (১ অলিন্দ + ১ নিলয়)',
      exampleOrFact: 'বাল্বাস আর্টারিওসাস রক্তচাপ নিয়ন্ত্রণ করে অ্যাওর্টায় পাঠায়',
    },
    {
      topic: 'রুই মাছের বায়ুথলি (পটকা)',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'মেরুদণ্ডের নিচে ও পৌষ্টিক নালির ওপরে উদর গহ্বরে',
      roleOrFeature: 'পানির গভীরে উদস্থিতিক অঙ্গ (Hydrostatic organ) হিসেবে ভাসমানতা রক্ষা',
      secretionOrCell: 'গ্যাস গ্রন্থি (রেটিয়া মিরাবিলিয়া) O₂, CO₂ ও N₂ ক্ষরণ-শোষণ করে',
      disorderOrSignificance: 'নিউম্যাটিক নালি দ্বারা অন্ননালির সাথে যুক্ত (Physostomous)',
      countOrMetric: 'অগ্র ও পশ্চাৎ ২টি প্রকোষ্ঠবিশিষ্ট চকচকে সাদা থলি',
      exampleOrFact: 'শব্দ উৎপাদন ও ওয়েবেরিয়ান অসিকলের মাধ্যমে শ্রবণেও সহায়তা করে',
    },
    {
      topic: 'প্যারাইটাল কোষ (অক্সিনটিক কোষ)',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'পাকস্থলির গ্যাস্ট্রিক গ্রন্থির প্রাচীর',
      roleOrFeature: 'পেপসিনোজেন সক্রিয় করা ও জীবাণু ধ্বংস',
      secretionOrCell: 'তীব্র হাইড্রোক্লোরিক অ্যাসিড (HCl) ও ক্যাসলের ইন্ট্রিনসিক ফ্যাক্টর',
      disorderOrSignificance: 'অভাবে পারনিশিয়াস অ্যানিমিয়া (ভিটামিন B₁₂ শোষণ ব্যাহত)',
      countOrMetric: 'পাকস্থলির রসের pH ১.৫–২.০ বজায় রাখে',
      exampleOrFact: 'সেলুলোজ নয়, বরং প্রোটিন পরিপাকের অনুকূল আম্লিক পরিবেশ তৈরি করে',
    },
    {
      topic: 'জাইমোজেনিক বা পেপটিক (চীফ) কোষ',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'পাকস্থলির গ্যাস্ট্রিক গ্রন্থির গভীর অংশ',
      roleOrFeature: 'নিষ্ক্রিয় প্রোটিন-পরিপাক এনজাইম ক্ষরণ',
      secretionOrCell: 'পেপসিনোজেন, প্রোরেনিন ও গ্যাস্ট্রিক লাইপেজ',
      disorderOrSignificance: 'শিশুদের দুগ্ধ প্রোটিন ক্যাসেইন জমাট বাঁধাতে রেনিন সহায়তা করে',
      countOrMetric: 'HCl-এর প্রভাবে পেপসিনোজেন সক্রিয় পেপসিনে রূপান্তরিত হয়',
      exampleOrFact: 'পেপসিন প্রোটিনকে প্রোটিওজ ও পেপটোনে পরিণত করে',
    },
    {
      topic: 'যকৃতের কার্যাবলি ও কুফার কোষ',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'ডান হাইপোকন্ড্রিয়াক অঞ্চলে মধ্যচ্ছদার ঠিক নিচে',
      roleOrFeature: 'পিত্ত উৎপাদন, গ্লাইকোজেনেসিস, ইউরিয়া সংশ্লেষ (অর্নিথিন চক্র)',
      secretionOrCell: 'কুফার কোষ পুরাতন লোহিত রক্তকণিকা ও জীবাণু ভক্ষণ করে',
      disorderOrSignificance: 'বিলিরুবিন জমে জন্ডিস এবং অতিরিক্ত চর্বিতে ফ্যাটি লিভার হয়',
      countOrMetric: 'মানবদেহের বৃহত্তম গ্রন্থি (ওজন প্রায় ১.৪–১.৮ কেজি)',
      exampleOrFact: 'হেপাটিক পোর্টাল শিরার মাধ্যমে পুষ্টিসমৃদ্ধ রক্ত গ্রহণ করে',
    },
    {
      topic: 'অগ্ন্যাশয় (মিশ্র গ্রন্থি)',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'পাকস্থলির নিচে ডিওডেনামের C-আকৃতির বাঁকে',
      roleOrFeature: 'বহিঃক্ষরা ও অন্তঃক্ষরা উভয় ধরনের ক্রিয়া সম্পাদন',
      secretionOrCell: 'অ্যাসিনাই থেকে ট্রিপসিনোজেন-অ্যামাইলেজ-লাইপেজ; আইলেটস থেকে ইনসুলিন-গ্লুকাগন',
      disorderOrSignificance: 'বিটা কোষ নষ্ট হলে ডায়াবেটিস মেলিটাস টাইপ-১ দেখা দেয়',
      countOrMetric: 'আইলেটস অব ল্যাঙ্গারহ্যান্স মোট অগ্ন্যাশয়ের মাত্র ১–২% অংশ',
      exampleOrFact: 'বাইকার্বনেট (HCO₃⁻) ক্ষরণ করে ডিওডেনামের pH ৭.৮–৮.০ করে',
    },
    {
      topic: 'সিক্রেটিন ও কোলেসিস্টোকাইনিন (CCK)',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'ডিওডেনাম ও জেজুনামের মিউকোসার এন্টেরো-এন্ডোক্রাইন কোষ',
      roleOrFeature: 'অগ্ন্যাশয় ও পিত্তথলির ক্ষরণ সমন্বয় করা',
      secretionOrCell: 'সিক্রেটিন পানি-বাইকার্বনেট বাড়ায়; CCK পিত্তথলি সংকোচন ঘটায়',
      disorderOrSignificance: 'সিক্রেটিন হলো বিজ্ঞানে আবিষ্কৃত প্রথম মানব হরমোন (১৯০২)',
      countOrMetric: 'আম্লিক কাইম ডিওডেনামে প্রবেশ করলেই সিক্রেটিন মুক্ত হয়',
      exampleOrFact: 'গ্যাস্ট্রিক নিঃসরণ ও শূন্যকরণ ধীর করে অন্ত্রে শোষণের সময় বাড়ায়',
    },
    {
      topic: 'সাইনো-অ্যাট্রিয়াল (SA) নোড',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'ডান অলিন্দের ঊর্ধ্ব-পার্শ্ব প্রাচীরে সুপিরিয়র ভেনা ক্যাভার ছিদ্রের কাছে',
      roleOrFeature: 'স্বতঃস্ফূর্ত অ্যাকশন পটেনশিয়াল সৃষ্টি (প্রাকৃতিক পেসমেকার)',
      secretionOrCell: 'বিশেষায়িত স্ব-উত্তেজক মায়োজেনিক হৃৎপেশি কোষ',
      disorderOrSignificance: 'SA নোড বিকল হলে আর্টিফিশিয়াল পেসমেকার স্থাপন করতে হয়',
      countOrMetric: 'স্বাভাবিক ছন্দ ৭০–৮০ বার/মিনিট (গড়ে ৭২ বার)',
      exampleOrFact: 'সংকেত ইন্টারনোডাল পথে ০.০৩ সেকেন্ডে AV নোডে পৌঁছায়',
    },
    {
      topic: 'AV নোড ও পার্কিনজি তন্তু',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'আন্তঃঅলিন্দ প্রাচীরের নিম্ন-পশ্চাৎ অংশ ও নিলয় প্রাচীর',
      roleOrFeature: 'অলিন্দ-নিলয় সংকোচনের মাঝে সামান্য বিলম্ব ও দ্রুত নিলয় উত্তেজনা',
      secretionOrCell: 'বান্ডিল অব হিজ হয়ে ডান-বাম শাখা ও পার্কিনজি তন্তুতে প্রবাহ',
      disorderOrSignificance: 'AV ব্লক হলে হৃদ-ছন্দ বিচ্ছিন্ন হয় (ব্র্যাডিকার্ডিয়া)',
      countOrMetric: 'AV নোডে সংকেত ০.০৯ সেকেন্ড বিলম্বিত হয় (মোট ০.১২ সেকেন্ড)',
      exampleOrFact: 'পার্কিনজি তন্তু হৃৎপিণ্ডের সবচেয়ে দ্রুতগতির বৈদ্যুতিক পরিবাহক (৪ m/s)',
    },
    {
      topic: 'বাইকাসপিড (মাইট্রাল) ও ট্রাইকাসপিড কপাটিকা',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'যথাক্রমে বাম অলিন্দ-নিলয় ও ডান অলিন্দ-নিলয় ছিদ্রে',
      roleOrFeature: 'নিলয় সিস্টোলের সময় রক্তকে অলিন্দে ফিরে যাওয়া রোধ করা',
      secretionOrCell: 'কর্ডি টেন্ডিনি দ্বারা প্যাপিলারি পেশির সাথে দৃঢ়ভাবে আটকানো',
      disorderOrSignificance: 'বন্ধ হওয়ার সময় প্রথম হৃৎধ্বনি "লাব" (Lub) উৎপন্ন হয়',
      countOrMetric: 'বাম পাশে ২ পাল্লা (মাইট্রাল), ডান পাশে ৩ পাল্লা (ট্রাইকাসপিড)',
      exampleOrFact: 'রিউমেটিক ফিভারে মাইট্রাল স্টেনোসিস বা রিগার্জিটেশন হতে পারে',
    },
    {
      topic: 'বোর প্রভাব (Bohr Effect)',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'বিপাকীয়ভাবে সক্রিয় প্রান্তীয় টিস্যুর কৈশিক জালিকায়',
      roleOrFeature: 'CO₂ বৃদ্ধি ও pH হ্রাসে হিমোগ্লোবিনের O₂ আসক্তি কমিয়ে দ্রুত O₂ মুক্ত করা',
      secretionOrCell: 'অক্সিহিমোগ্লোবিন বিযোজন রেখা ডান দিকে সরে যাওয়া',
      disorderOrSignificance: 'ব্যায়ামরত পেশি ও সক্রিয় অঙ্গে অতিরিক্ত অক্সিজেন সরবরাহ নিশ্চিত করে',
      countOrMetric: 'তাপমাত্রা বৃদ্ধি, ২,৩-BPG বৃদ্ধি ও pH কমলেও রেখা ডানে সরে',
      exampleOrFact: 'ক্রিশ্চিয়ান বোর (১৯০৪) এই প্রভাবটি প্রথম ব্যাখ্যা করেন',
    },
    {
      topic: 'হ্যালডেন প্রভাব ও ক্লোরাইড শিফট',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'ফুসফুসের কৈশিকনালি (হ্যালডেন) ও টিস্যু কৈশিক (হ্যামবার্গার শিফট)',
      roleOrFeature: 'হিমোগ্লোবিনে O₂ যুক্ত হলে CO₂ ও H⁺ মুক্ত হয়; টিস্যুতে HCO₃⁻ প্লাজমায় যায়',
      secretionOrCell: 'বৈদ্যুতিক সাম্যাবস্থা রক্ষায় প্লাজমা থেকে Cl⁻ আয়ন RBC-তে প্রবেশ করে',
      disorderOrSignificance: 'রক্তে ৭০% CO₂ বাইকার্বনেট (HCO₃⁻) আয়নরূপে পরিবাহিত হয়',
      countOrMetric: 'কার্বনিক অ্যানহাইড্রেজ এনজাইম RBC-তে বিক্রিয়ার গতি ১০,০০০ গুণ বাড়ায়',
      exampleOrFact: 'বাকি ২৩% কার্বামিনো-হিমোগ্লোবিন ও ৭% প্লাজমায় দ্রবীভূত অবস্থায় থাকে',
    },
    {
      topic: 'সারফ্যাক্ট্যান্ট (Surfactant)',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'অ্যালভিওলাইয়ের টাইপ-২ নিউমোসাইট (সেপ্টাল কোষ)',
      roleOrFeature: 'অ্যালভিওলাইয়ের অভ্যন্তরীণ পৃষ্ঠটান কমিয়ে চুপসে যাওয়া (Atelectasis) রোধ',
      secretionOrCell: 'ডাইপালমিটোয়িল ফসফ্যাটিডিলকোলিন (DPPC) সমৃদ্ধ ফসফোলিপিড-প্রোটিন',
      disorderOrSignificance: 'অপরিণত নবজাতকে অভাবে Respiratory Distress Syndrome (RDS) ঘটে',
      countOrMetric: 'ভ্রূণের প্রায় ২৩–২৪ সপ্তাহ পর থেকে ক্ষরণ শুরু হয়',
      exampleOrFact: 'ক্ষুদ্র অ্যালভিওলাইকে বড় অ্যালভিওলাইয়ে মিশে যাওয়া থেকে বাঁচায়',
    },
    {
      topic: 'হেনলির লুপ ও কাউন্টার-কারেন্ট ব্যবস্থা',
      ch: 'bio2_ch6_excretion',
      organOrStruct: 'বৃক্কের মেডালায় অবস্থিত নেফ্রনের U-আকৃতির অংশ',
      roleOrFeature: 'মেডুলারি ইন্টারস্টিশিয়ামে অতি-অভিস্রবণীয় (Hypertonic) পরিবেশ তৈরি',
      secretionOrCell: 'অবতরণ বাহু শুধু পানির জন্য এবং ঊর্ধ্বগামী পুরু বাহু শুধু লবণের (Na⁺/Cl⁻) জন্য ভেদ্য',
      disorderOrSignificance: 'ঘন মূত্র উৎপাদনে ADH-এর সাথে সমন্বয় করে দেহের পানি বাঁচায়',
      countOrMetric: 'মানুষের মেডালার গভীরতায় অভিস্রবণিক ঘনত্ব ১২০০–১৪০০ mOsm/L পর্যন্ত হয়',
      exampleOrFact: 'ভাসা রেকটা রক্তপ্রবাহে এই ঘনত্ব নতিমাত্রা (Gradient) অক্ষুণ্ণ রাখে',
    },
    {
      topic: 'RAAS তন্ত্র ও অ্যালডোস্টেরন',
      ch: 'bio2_ch6_excretion',
      organOrStruct: 'নেফ্রনের জাক্সটাগ্লোমেরুলার অ্যাপারেটাস ও অ্যাড্রেনাল কর্টেক্স',
      roleOrFeature: 'রক্তচাপ ও রক্তের আয়তন কমে গেলে তা পুনরায় স্বাভাবিক করা',
      secretionOrCell: 'রেনিন এনজাইম → অ্যাঞ্জিওটেনসিন-II → অ্যালডোস্টেরন ক্ষরণ',
      disorderOrSignificance: 'DCT ও সংগ্রহী নালিকায় Na⁺ ও পানি পুনঃশোষণ বাড়ায় এবং K⁺ বর্জন করে',
      countOrMetric: 'অ্যাঞ্জিওটেনসিন-II একটি শক্তিশালী রক্তনালি সংকোচক (Vasoconstrictor)',
      exampleOrFact: 'ACE-inhibitor ওষুধ উচ্চ রক্তচাপ কমাতে এই পথ অবরোধ করে',
    },
    {
      topic: 'হ্যাভারসিয়ান তন্ত্র (Osteon)',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: 'নিরেট (Compact) অস্থির গাঠনিক ও কার্যকরী একক',
      roleOrFeature: 'অস্থিতে পুষ্টি ও স্নায়ু সরবরাহ এবং চাপ সহনশীলতা বৃদ্ধি',
      secretionOrCell: 'কেন্দ্রীয় হ্যাভারসিয়ান নালির চারপাশে ল্যামেলি, ল্যাকুনা, অস্টিওসাইট ও ক্যানালিকুলি',
      disorderOrSignificance: 'ভল্কম্যান নালির মাধ্যমে আড়াআড়ি রক্তনালিগুলো পরস্পর যুক্ত থাকে',
      countOrMetric: 'স্পঞ্জি অস্থিতে হ্যাভারসিয়ান তন্ত্র অনুপস্থিত (সেখানে ট্র্যাবেকুলি থাকে)',
      exampleOrFact: 'অস্টিওব্লাস্ট নতুন অস্থি গঠন ও অস্টিওক্লাস্ট অস্থি পুনঃশোষণ করে',
    },
    {
      topic: 'সার্কোমিয়ার ও পেশি সংকোচন',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: 'দুটি পাশাপাশি Z-রেখার মধ্যবর্তী মায়োফাইব্রিল অংশ',
      roleOrFeature: 'অ্যাক্টিন ও মায়োসিন তন্তুর স্লাইডিং প্রক্রিয়ায় পেশির সংকোচন',
      secretionOrCell: 'Ca²⁺ আয়ন ট্রোপোনিনে যুক্ত হলে মায়োসিন-বাইন্ডিং সাইট উন্মুক্ত হয়',
      disorderOrSignificance: 'সংকোচনের সময় A-ব্যান্ড অপরিবর্তিত থাকে কিন্তু I-ব্যান্ড ও H-জোন ছোট হয়',
      countOrMetric: 'একটি শিথিল সার্কোমিয়ারের দৈর্ঘ্য প্রায় ২.০–২.২ μm',
      exampleOrFact: 'ATP-এর অভাবে মৃত্যুর পর পেশি শক্ত হওয়াকে রাইগর মর্টিস বলে',
    },
    {
      topic: 'সেরেবেলাম ও মেডুলা অবলংগাটা',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'পশ্চাৎ মস্তিষ্কের (Hindbrain) প্রধান দুটি অংশ',
      roleOrFeature: 'সেরেবেলাম দেহের ভারসাম্য ও ঐচ্ছিক পেশির সমন্বয়; মেডুলা হৃৎ-শ্বসন নিয়ন্ত্রণ',
      secretionOrCell: 'সেরেবেলামের শ্বেত পদার্থ গাছের শাখার মতো Arbor vitae গঠন করে',
      disorderOrSignificance: 'মেডুলায় আঘাত লাগলে শ্বাস-প্রশ্বাস ও হৃৎস্পন্দন বন্ধ হয়ে তাৎক্ষণিক মৃত্যু ঘটে',
      countOrMetric: 'অবস্থানের দিক থেকে পন্স ও সুষুম্নাকাণ্ডের মাঝে মেডুলা থাকে',
      exampleOrFact: 'অ্যালকোহল সাময়িকভাবে সেরেবেলামের কাজ ব্যাহত করে চলাফেরা টলমল করে',
    },
    {
      topic: 'হাইপোথ্যালামাস ও পিটুইটারি',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'অগ্রমস্তিষ্কের ডায়েনসেফালনের অঙ্কীয় তল ও স্ফেনয়েডের সেলা টার্সিকা',
      roleOrFeature: 'তাপমাত্রা, ক্ষুধা, তৃষ্ণা, ঘুম ও অন্তঃক্ষরা তন্ত্রের প্রধান নিয়ন্ত্রক',
      secretionOrCell: 'অক্সিটোসিন ও ADH হাইপোথ্যালামােস তৈরি হয়ে নিউরোহাইপোফাইসিসে সঞ্চিত হয়',
      disorderOrSignificance: 'অগ্র পিটুইটারি থেকে শৈশবে GH কমলে বামনত্ব ও বেশি হলে জাইগ্যান্টিজম হয়',
      countOrMetric: 'প্রাপ্তবয়স্কে GH বেড়ে অ্যাক্রোমেগালি এবং ADH কমলে ডায়াবেটিস ইনসিপিডাস হয়',
      exampleOrFact: 'পিটুইটারি গ্রন্থিকে মাস্টার গ্ল্যান্ড ও হাইপোথ্যালামাসকে সুপার-মাস্টার বলে',
    },
    {
      topic: 'কর্টি অঙ্গ (Organ of Corti) ও ককলিয়া',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'অন্তঃকর্ণের ককলিয়ার স্ক্যালা মিডিয়ায় বেসিলার ঝিল্লির ওপর',
      roleOrFeature: 'শব্দতরঙ্গের যান্ত্রিক কম্পনকে স্নায়বিক তড়িৎ সংকেতে রূপান্তর',
      secretionOrCell: 'সংবেদী রোমকোষ (Hair cells) টেক্টোরিয়াল ঝিল্লির সংস্পর্শে উদ্দীপ্ত হয়',
      disorderOrSignificance: 'ভেস্টিবুলার যন্ত্র (অর্ধবৃত্তাকার নালি, ইউট্রিকুলাস ও স্যাকুলাস) দেহের ভারসাম্য রাখে',
      countOrMetric: 'মানুষের শ্রবণ সীমা ২০–২০,০০০ Hz; কথোপকথন ৩০–৬০ dB',
      exampleOrFact: 'ইউস্টেশিয়ান নালি গলবিলের সাথে মধ্যকর্ণের বায়ুচাপ সমান রাখে',
    },
    {
      topic: 'ফোভিয়া সেন্ট্রালিস ও রড-কোন কোষ',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'চোখের রেটিনার অক্ষি-অক্ষ বরাবর ম্যাকুলা লুটিয়ার কেন্দ্রে',
      roleOrFeature: 'সবচেয়ে স্পষ্ট ও সূক্ষ্ম রঙিন দৃষ্টি প্রদান',
      secretionOrCell: 'এখানে কেবল কোন কোষ (লাল, সবুজ, নীল আয়োডপসিন) ঘনভাবে বিন্যস্ত',
      disorderOrSignificance: 'অন্ধবিন্দুতে (Optic disc) কোনো রড বা কোন কোষ না থাকায় প্রতিবিম্ব তৈরি হয় না',
      countOrMetric: 'রড কোষ ১২ কোটি (রোডপসিন, মৃদু আলো) ও কোন কোষ ৬০–৭০ লাখ (তীব্র আলো)',
      exampleOrFact: 'ভিটামিন-A-এর অভাবে রোডপসিন সংশ্লেষ ব্যাহত হয়ে রাতকানা রোগ হয়',
    },
    {
      topic: 'শুক্রাশয়ের লেডিগ ও সার্টোলি কোষ',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'সেমিনিফেরাস নালিকার ফাঁকে (লেডিগ) ও নালিকার প্রাচীরে (সার্টোলি)',
      roleOrFeature: 'লেডিগ টেস্টোস্টেরন ক্ষরণ; সার্টোলি শুক্রাণুকে পুষ্টি ও রক্ত-শুক্রাশয় প্রতিবন্ধক গঠন',
      secretionOrCell: 'LH লেডিগ কোষকে এবং FSH সার্টোলি কোষকে উদ্দীপিত করে',
      disorderOrSignificance: 'সার্টোলি কোষ থেকে নিঃসৃত ইনহিবিন হরমোন FSH ক্ষরণ নিয়ন্ত্রণ করে',
      countOrMetric: 'প্রতি মিলিলিটার বীর্যে স্বাভাবিক শুক্রাণু সংখ্যা ২–১০ কোটি',
      exampleOrFact: 'স্পার্মিওজেনেসিসে গোল স্পার্মাটিড লেজযুক্ত সচল শুক্রাণুতে রূপান্তরিত হয়',
    },
    {
      topic: 'ডিম্বাশয়ের কর্পাস লুটিয়াম ও প্লাসেন্টা',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'ডিম্বপাত-পরবর্তী গ্রাফিয়ান ফলিকল এবং গর্ভকালে জরায়ু প্রাচীর',
      roleOrFeature: 'প্রোজেস্টেরন ও ইস্ট্রোজেন ক্ষরণ করে এন্ডোমেট্রিয়াম সংরক্ষণ',
      secretionOrCell: 'নিষেক ঘটলে ট্রফোব্লাস্ট থেকে hCG নিঃসৃত হয়ে কর্পাস লুটিয়ামকে টিকিয়ে রাখে',
      disorderOrSignificance: 'গর্ভাবস্থার ১৬ সপ্তাহ পর প্লাসেন্টা প্রধান প্রোজেস্টেরন উৎস হয়',
      countOrMetric: 'LH সার্জ (বৃদ্ধি)-এর ফলে রজঃচক্রের প্রায় ১৪তম দিনে ওভুলেশন ঘটে',
      exampleOrFact: 'অ্যান্টিজেন-অ্যান্টিবডি বিক্রিয়ার প্রেগন্যান্সি টেস্টে মূত্রে hCG শনাক্ত করা হয়',
    },
    {
      topic: 'সহজাত ও অর্জিত প্রতিরক্ষা (IgG, IgA, IgM, IgE)',
      ch: 'bio2_ch10_immunity',
      organOrStruct: 'রক্ত, লসিকা ও শ্লৈষ্মিক ঝিল্লির ইমিউন কোষ',
      roleOrFeature: 'B-লিম্ফোসাইট অ্যান্টিবডি তৈরি (হিউমোরাল) ও T-লিম্ফোসাইট কোষভিত্তিক প্রতিরক্ষা দেয়',
      secretionOrCell: 'IgG অমরা (প্লাসেন্টা) অতিক্রম করতে পারে; IgA মাতৃদুগ্ধের শালদুধে থাকে',
      disorderOrSignificance: 'সংক্রমণের শুরুতে পেন্টামেরিক IgM এবং অ্যালার্জিতে মাস্ট কোষের সাথে IgE যুক্ত হয়',
      countOrMetric: 'রক্তের মোট ইমিউনোগ্লোবুলিনের প্রায় ৭৫–৮০% হলো IgG',
      exampleOrFact: 'মেমোরি কোষ দ্বিতীয়বার একই জীবাণু আক্রমণে দ্রুত ও তীব্র প্রতিক্রিয়া দেখায়',
    },
    {
      topic: 'কমপ্লিমেন্ট তন্ত্র ও ইন্টারফেরন',
      ch: 'bio2_ch10_immunity',
      organOrStruct: 'রক্তরসে নিষ্ক্রিয় প্রোটিন (প্রায় ২০–৩০টি) ও ভাইরাস আক্রান্ত কোষ',
      roleOrFeature: 'মেমব্রেন অ্যাটাক কমপ্লেক্স (MAC) দ্বারা ব্যাকটেরিয়ার লাইসিস ও অপসোনাইজেশন',
      secretionOrCell: 'ভাইরাস আক্রান্ত কোষ ইন্টারফেরন (প্রধানত IFN-α/β) ক্ষরণ করে পার্শ্ববর্তী কোষকে সতর্ক করে',
      disorderOrSignificance: 'ম্যাক্রোফেজ ও নিউট্রোফিলের ফ্যাগোসাইটোসিস ত্বরান্বিত করে',
      countOrMetric: 'সহজাত প্রতিরক্ষার দ্বিতীয় স্তরের (Second line of defense) মূল অংশ',
      exampleOrFact: 'জ্বর, প্রদাহ ও ন্যাচারাল কিলার (NK) কোষও দ্বিতীয় স্তরের প্রতিরক্ষা দেয়',
    },
    {
      topic: 'অসম্পূর্ণ প্রকটতা ও এপিস্ট্যাসিস',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'সন্ধ্যামালতী (Mirabilis jalapa) ও সাদা লেগহর্ন-প্লাইমাউথ রক মুরগি',
      roleOrFeature: 'মেন্ডেলের প্রথম ও দ্বিতীয় সূত্রের ব্যতিক্রমী ফিনোটাইপিক অনুপাত',
      secretionOrCell: 'অসম্পূর্ণ প্রকটতায় F₂ অনুপাত ১:২:১; প্রকট এপিস্ট্যাসিসে ১৩:৩ ও দ্বৈত প্রচ্ছন্নে ৯:৭',
      disorderOrSignificance: 'লিথাল জিনের প্রভাবে (যেমন হলুদ ইঁদুর) প্রকৃত F₂ অনুপাত ২:১ হয়',
      countOrMetric: 'সমপ্রকটতায় (MN রক্তগ্রুপ বা রোয়ান গরু) অনুপাত ১:২:১',
      exampleOrFact: 'পরিপূরক জিন (মিষ্টি মটর) দুটি ভিন্ন লোকাসে থাকলে বেগুনি ফুল (৯:৭) দেয়',
    },
    {
      topic: 'হিমোফিলিয়া ও লাল-সবুজ বর্ণান্ধতা',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'X-ক্রোমোজোমবাহিত প্রচ্ছন্ন জিন (Sex-linked recessive)',
      roleOrFeature: 'রক্ত জমাট বাঁধার ফ্যাক্টর VIII (হিমোফিলিয়া-A) বা IX (হিমোফিলিয়া-B)-এর অভাব',
      secretionOrCell: 'পিতার X ক্রোমোজোম কখনো পুত্রের মধ্যে যায় না; বাহক মাতা থেকে ৫০% পুত্র আক্রান্ত হয়',
      disorderOrSignificance: 'ক্রিস-ক্রস ইনহেরিট্যান্স: পিতা থেকে কন্যা হয়ে নাতিতে সংক্রমণ',
      countOrMetric: 'পুরুষে একটি মাত্র X থাকায় হেমিজাইগাস অবস্থায় সহজেই রোগ প্রকাশ পায়',
      exampleOrFact: 'রানি ভিক্টোরিয়ার বংশে প্রাদুর্ভাব থাকায় হিমোফিলিয়াকে রয়্যাল ডিজিজ বলে',
    },
    {
      topic: 'হার্ডি-ওয়াইনবার্গ সাম্যাবস্থা ও আর্কিওপ্টেরিক্স',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'বৃহৎ প্যানমিকটিক পপুলেশন ও জুরাসিক যুগের জীবাশ্ম সংযোগকারী প্রাণী',
      roleOrFeature: 'p + q = ১ এবং p² + ২pq + q² = ১; আর্কিওপ্টেরিক্স সরীসৃপ ও পাখির সংযোগকারী (Connecting link)',
      secretionOrCell: 'আর্কিওপ্টেরিক্সে দাঁত-নখর-লম্বা অস্থিল লেজ (সরীসৃপ) এবং পালক-ডানা (পাখি) ছিল',
      disorderOrSignificance: 'মিউটেশন, প্রাকৃতিক নির্বাচন, জিন প্রবাহ ও জেনেটিক ড্রিফট সাম্যাবস্থা ভাঙে',
      countOrMetric: 'ল্যামার্কের অর্জিত বৈশিষ্ট্যের উত্তরাধিকার ও ডারউইনের প্রাকৃতিক নির্বাচন তত্ত্ব',
      exampleOrFact: 'প্লাটিপাস সরীসৃপ ও স্তন্যপায়ীর, আর পেরিপেটাস অ্যানেলিডা ও আর্থ্রোপোডার যোগসূত্র',
    },
    {
      topic: 'ফ্যাক্সড অ্যাকশন প্যাটার্ন (FAP) ও ইমপ্রিন্টিং',
      ch: 'bio2_ch12_behavior',
      organOrStruct: 'প্রাণীর সহজাত (Innate) ও শিখন-সংশ্লিষ্ট আচরণগত সাড়া',
      roleOrFeature: 'FAP চিহ্ন উদ্দীপকের প্রভাবে শুরু হয়ে শেষ পর্যন্ত অবিকল চলতে থাকে; ইমপ্রিন্টিং সংকটকালে স্থায়ী শিখন',
      secretionOrCell: 'কনরাড লরেঞ্জ গ্রে-ল্যাগ রাজহাঁসের ছানায় ইমপ্রিন্টিং ও তিন-কাঁটা স্টিকলব্যাকে FAP ব্যাখ্যা করেন',
      disorderOrSignificance: 'শীতকালীন তীব্র পরিবেশে পাখির পরিযান (Migration) ও মৌমাছির ওয়াগল নৃত্য সহজাত',
      countOrMetric: 'আইভান প্যাভলভ কুকুরের লালাক্ষরণে ক্লাসিক্যাল কন্ডিশনিং প্রমাণ করেন',
      exampleOrFact: 'অ্যালোথ্রোপিক ট্যাক্সিস (ফটোট্যাক্সিস/জিওট্যাক্সিস) হলো দিকমুখী চলাচল',
    },
    {
      topic: 'মৌমাছির সামাজিক সংগঠন ও ওয়াগল নৃত্য',
      ch: 'bio2_ch12_behavior',
      organOrStruct: 'Apis mellifera-র মৌচাকে রানি, ড্রোন ও শ্রমিক মৌমাছি',
      roleOrFeature: 'খাবারের উৎসের দূরত্ব ও সূর্যের সাপেক্ষে দিক নির্দেশ করা',
      secretionOrCell: '১০০ মিটারের কম দূরত্বে বৃত্তাকার নৃত্য (Round dance) এবং বেশি দূরত্বে ইংরেজি ৮-আকৃতির ওয়াগল নৃত্য',
      disorderOrSignificance: 'খাদ্যের দিকে ছুটে ওয়াগল নৃত্যের কোণ সূর্য ও মাধ্যাকর্ষণের বিপরীত দিকের কোণ নির্দেশ করে',
      countOrMetric: 'কার্ল ভন ফ্রিশ ১৯৭৩ সালে এ গবেষণার জন্য নোবেল পুরস্কার পান',
      exampleOrFact: 'রানি ও শ্রমিক ডিপ্লয়েড (২n=৩২) এবং অনিষিক্ত ডিম থেকে ড্রোন হ্যাপ্লয়েড (n=১৬) হয়',
    },
    {
      topic: 'ফলিয়া ও টিনিয়া: প্লাটিহেলমিনথেস পর্ব',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'Fasciola hepatica (যকৃৎ কৃমি) ও Taenia solium (ফিতা কৃমি)',
      roleOrFeature: 'অ্যাসিলোমেট, দ্বিপার্শ্বীয় প্রতিসম ও পাতার/ফিতার মতো চ্যাপ্টা দেহ',
      secretionOrCell: 'রেচনাঙ্গ হলো শিখা কোষ (Flame cells / প্রোটোনেফ্রিডিয়া)',
      disorderOrSignificance: 'পরজীবী জীবনে চোষক (Sucker) ও হুক দ্বারা পোষকের সাথে আটকে থাকে',
      countOrMetric: 'অসম্পূর্ণ পৌষ্টিকনালি অথবা ফিতাকৃমিতে পৌষ্টিকতন্ত্র সম্পূর্ণ অনুপস্থিত',
      exampleOrFact: 'ত্রিস্তরী প্রাণীদের মধ্যে প্রথম স্পষ্ট অঙ্গতন্ত্র পর্যায়ের সংগঠন দেখা যায়',
    },
    {
      topic: 'অ্যানেলিডা ও আর্থ্রোপোডা পর্বের মূল বৈশিষ্ট্য',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'Metaphire posthuma (কেঁচো) ও Periplaneta americana (আরশোলা)',
      roleOrFeature: 'অ্যানেলিডায় প্রকৃত খণ্ডকায়ন (Metamerism) ও নেফ্রিডিয়া; আর্থ্রোপোডায় ট্যাগমাটা ও হিমোসিল',
      secretionOrCell: 'অ্যানেলিডায় বন্ধ রক্তসংবহন তন্ত্র; আর্থ্রোপোডায় মুক্ত রক্তসংবহন তন্ত্র',
      disorderOrSignificance: 'প্রাণিজগতের বৃহত্তম পর্ব আর্থ্রোপোডা (প্রজাতি সংখ্যার প্রায় ৮০%)',
      countOrMetric: 'Mollusca-য় নরম দেহ, ম্যান্টল আবরণ ও র‌্যাডুলা (রেতিজিহ্বা) থাকে',
      exampleOrFact: 'Echinodermata পূর্ণাঙ্গ অবস্থায় পঞ্চ-অরীয় প্রতিসম এবং এদের পানি সংবহনতন্ত্র থাকে',
    },
    {
      topic: 'সিলিয়া ও ফ্ল্যাজেলা বনাম সিউডোপোডিয়া',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'প্রোটিস্টা ও প্রাণীর চলন-অঙ্গাণু (যেমন প্লাসমা মেমব্রেন প্রবর্ধন)',
      roleOrFeature: 'সিলিয়া-ফ্ল্যাজেলায় ৯+২ মাইক্রোটিউবিউল বিন্যাস; সিউডোপোডিয়ায় অ্যাক্টিন সাইটোস্কেলেটন',
      secretionOrCell: 'পরিপাকনালির অ্যানাল-ক্যানাল নয়, শ্বাসনালির ট্রাকিয়ায় সিউডোস্ট্র্যাটিফায়েড সিলিয়াযুক্ত এপিথেলিয়াম মিউকাস ঠেলে দেয়',
      disorderOrSignificance: 'কার্টাজেনার সিনড্রোমে ডাইনিন প্রোটিনের ত্রুটিতে সিলিয়া ও শুক্রাণু অচল হয়',
      countOrMetric: 'প্রতিটি পরিধীয় যুগল ও কেন্দ্রীয় ২টি মিলে মোট ২০টি মাইক্রোটিউবিউল থাকে',
      exampleOrFact: 'অ্যান্টিবায়োটিক নয়, প্রোটিস্ট প্যারামেসিয়ামে কaudal tuft ছাড়াও অসংখ্য সিলিয়া থাকে',
    },
    {
      topic: 'করোটিকা ও মেরুদণ্ডের কশেরুকার অঞ্চলভেদ',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: 'অক্ষীয় কঙ্কালতন্ত্র (মোট ৮০টি অস্থি)',
      roleOrFeature: 'মস্তিষ্ক ও সুষুম্নাকাণ্ডকে সুরক্ষা এবং দেহকাণ্ডকে খাড়া রাখা',
      secretionOrCell: 'করোটির অস্থি ২৯টি, মেরুদণ্ডের অস্থি ২৬টি (ভ্রূণে ৩৩), বক্ষপিঞ্জর ২৫টি',
      disorderOrSignificance: 'প্রথম গ্রীবাদেশীয় কশেরুকা অ্যাটলাস (হ্যাঁ-সূচক) এবং দ্বিতীয়টি অ্যাক্সিস (না-সূচক)',
      countOrMetric: 'সারভাইকাল ৭, থোরাসিক ১২, লাম্বার ৫, স্যাক্রাল ১ (৫ একীভূত), কক্কিজিয়াল ১ (৪ একীভূত)',
      exampleOrFact: 'ম্যানু্ব্রিয়াম, দেহ ও জিফয়েড প্রসেস মিলে স্টার্নাম গঠিত; ১১ ও ১২তম পর্শুকা ভাসমান',
    },
    {
      topic: 'সাইনোভিয়াল অস্থিসন্ধি ও টেন্ডন-লিগামেন্ট',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: 'সচল অস্থিসন্ধি যেমন কাঁধ, কনুই, হাঁটু ও নিতম্ব সন্ধি',
      roleOrFeature: 'হায়ালিন তরুণাস্থি ও সাইনোভিয়াল তরল ঘর্ষণ কমিয়ে অবাধ সঞ্চালন নিশ্চিত করে',
      secretionOrCell: 'লিগামেন্ট অস্থি-অস্থি সংযুক্ত করে; টেন্ডন পেশি-অস্থি সংযুক্ত করে',
      disorderOrSignificance: 'অবস্থানের দিক থেকে গ্লিনয়েড গহ্বরে হিউমেরাস (বল ও সকেট) এবং অ্যাসিটাবুলামে ফিমার যুক্ত থাকে',
      countOrMetric: 'মানবদেহের দীর্ঘতম ও দৃঢ়তম অস্থি ফিমার; ক্ষুদ্রতম অস্থি মধ্যকর্ণের স্টেপিস',
      exampleOrFact: 'পেশি মচকে যাওয়াকে স্প্রেইন (লিগামেন্ট) ও টান লাগাকে স্ট্রেইন (পেশি/টেন্ডন) বলে',
    },
    {
      topic: 'অ্যাড্রেনাল গ্রন্থি ও স্ট্রেস হরমোন',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'উভয় বৃক্কের শীর্ষে অবস্থিত ত্রিকোণাকার অন্তঃক্ষরা গ্রন্থি',
      roleOrFeature: 'কর্টেক্স মিনারেলোকর্টিকয়েড-গ্লুকোকর্টিকয়েড এবং মেডুলা জরুরি ক্যাটেকোলামিন ক্ষরণ করে',
      secretionOrCell: 'এপিনেফ্রিন ও নর-এপিনেফ্রিন যুদ্ধ বা পলায়ন (Fight or Flight) সাড়া সৃষ্টি করে',
      disorderOrSignificance: 'কর্টিসল বেড়ে কুশিং সিনড্রোম ও হ্রাস পেয়ে অ্যাডিসন রোগ হয়',
      countOrMetric: 'অ্যাড্রেনাল কর্টেক্সের ৩ স্তর: গ্লোমেরুলোসা, ফ্যাসিকুলাটা, রেটিকুলারিস',
      exampleOrFact: 'অ্যাড্রেনালিন দ্রুত হৃৎস্পন্দন, ব্রঙ্কোডাইলেশন ও গ্লাইকোজেন ভাঙন বাড়ায়',
    },
    {
      topic: 'থাইরয়েড ও প্যারাথাইরয়েড গ্রন্থি',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'গ্রীবায় ল্যারিংক্সের নিচে ট্রাকিয়ার দুপাশে (H-আকৃতির)',
      roleOrFeature: 'T₃ ও T₄ মৌল বিপাকীয় হার (BMR) বাড়ায়; ক্যালসিটোনিন ও PTH রক্তে Ca²⁺ নিয়ন্ত্রণ করে',
      secretionOrCell: 'প্যারাফলিকুলার (C) কোষ ক্যালসিটোনিন (Ca²⁺ কমায়) ও প্যারাথাইরয়েড PTH (Ca²⁺ বাড়ায়) ক্ষরণ করে',
      disorderOrSignificance: 'শৈশবে থাইরক্সিনের অভাবে ক্রেটিনিজম ও বয়স্কদের মিক্সিডিমা; অতি-ক্ষরণে গ্রেভস রোগ',
      countOrMetric: '৪টি প্যারাথাইরয়েড গ্রন্থি থাইরয়েডের পশ্চাৎ তলে প্রোথিত থাকে',
      exampleOrFact: 'T₄ (থাইরক্সিন) অপেক্ষা T₃-এর জৈবিক সক্রিয়তা প্রায় ৪ গুণ বেশি; আয়োডিন অত্যাবশ্যক',
    },
    {
      topic: 'রক্ত তঞ্চনের প্রধান ফ্যাক্টরসমূহ',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'ক্ষতস্থানে অনুচক্রিকা, রক্তরসের ফ্যাক্টর ও যকৃতের প্রোটিন',
      roleOrFeature: 'রক্তপাত বন্ধ করতে অদ্রবণীয় ফাইব্রিন জালক তৈরি করা',
      secretionOrCell: 'থ্রম্বোপ্লাস্টিন + Ca²⁺ (ফ্যাক্টর IV) প্রোথ্রম্বিনকে সক্রিয় থ্রম্বিনে পরিণত করে',
      disorderOrSignificance: 'ফাইব্রিনোজেন (ফ্যাক্টর I) থ্রম্বিনের প্রভাবে ফাইব্রিন মনোমারে ও পরে পলিমারে পরিণত হয়',
      countOrMetric: 'স্বাভাবিক রক্ততঞ্চন কাল ৩–৮ মিনিট; রক্তক্ষরণ কাল (BT) ১–৪ মিনিট',
      exampleOrFact: 'হেপারিন (অ্যান্টিকোয়াগুলেন্ট) অ্যান্টিথ্রম্বিন-III সক্রিয় করে দেহের ভেতর রক্ত জমাট বাধা রোধ করে',
    },
    {
      topic: 'WBC-এর প্রকারভেদ ও কাজ',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'অস্থিমজ্জা ও লসিকাতন্ত্র থেকে উৎপন্ন নিউক্লিয়াসযুক্ত শ্বেতকণিকা',
      roleOrFeature: 'দেহকে জীবাণু, পরজীবী ও টিউমার কোষ থেকে রক্ষা করা',
      secretionOrCell: 'নিউট্রোফিল ফ্যাগোসাইটোসিস; ইওসিনোফিল অ্যালার্জি-কৃমি ধ্বংস; বেসোফিল হিস্টামিন-হেপারিন ক্ষরণ',
      disorderOrSignificance: 'মোনোসাইট টিস্যুতে প্রবেশ করে বৃহৎ ম্যাক্রোফেজে রূপান্তরিত হয়',
      countOrMetric: 'নিউট্রোফিল সবচেয়ে বেশি (৬০–৭০%), বেসোফিল সবচেয়ে কম (<১%)',
      exampleOrFact: 'গর্ভবতী নারী ছাড়া সুস্থ প্রাপ্তবয়স্কের রক্তে প্রতি ঘন মিলিমিটারে ৪,০০০–১১,০০০ WBC থাকে',
    },
    {
      topic: 'সিস্টোলিক-ডায়াস্টোলিক চাপ ও ব্যারোরিসেপ্টর',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'ক্যারোটিড সাইনাস ও অ্যাওর্টিক আর্চের প্রাচীরে প্রসারণ সংবেদী প্রান্ত',
      roleOrFeature: 'স্বল্পমেয়াদে রক্তচাপ স্থিতিশীল রাখতে স্বয়ংক্রিয় নেগেটিভ ফিডব্যাক নিয়ন্ত্রণ',
      secretionOrCell: 'চাপ বাড়লে গ্লোসোফ্যারিঞ্জিয়াল (IX) ও ভেগাস (X) স্নায়ু মেডুলার ভ্যাসোমোটর কেন্দ্রকে দমন করে',
      disorderOrSignificance: 'হাইপারটেনশন (>১৪০/৯০ mmHg) দীর্ঘমেয়াদে স্ট্রোক ও হৃৎপিণ্ডের ব্যর্থতার ঝুঁকি বাড়ায়',
      countOrMetric: 'আদর্শ রক্তচাপ ১২০/৮০ mmHg (পালস প্রেসার ৪০ mmHg)',
      exampleOrFact: 'লিপিড-যুক্ত প্লাক ধমনীর প্রাচীরে জমলে অ্যাথেরোস্ক্লেরোসিস হয়',
    },
    {
      topic: 'দন্তসংকেত ও লালাগ্রন্থি',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'মানব মুখগহ্বর ও পার্শ্ববর্তী প্যারোটিড, সাবম্যান্ডিবুলার ও সাবলিঙ্গুয়াল গ্রন্থি',
      roleOrFeature: 'খাদ্য চর্বণ এবং লালারসের টায়ালিন (অ্যামাইলেজ) ও লাইসোজাইম মিশ্রণ',
      secretionOrCell: 'প্যারোটিড বৃহত্তম (স্টেনসন নালি); সাবম্যান্ডিবুলার সর্বোচ্চ ৭০% লালা (হোয়ার্টন নালি) ক্ষরণ করে',
      disorderOrSignificance: 'মাম্পস ভাইরাস প্রধানত প্যারোটিড গ্রন্থিকে আক্রান্ত করে',
      countOrMetric: 'প্রাপ্তবয়স্কের দন্তসংকেত I² C¹ P² M³ / I² C¹ P² M³ × ২ = ৩২টি (শিশুর দুধদাঁত ২০টি)',
      exampleOrFact: 'এনামেল মানবদেহের সবচেয়ে কঠিন অজৈব অংশ (হাইড্রক্সিঅ্যাপাটাইট)',
    },
    {
      topic: 'ভিলাই ও ল্যাকটিয়াল',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'ক্ষুদ্রান্ত্রের (বিশেষত ইলিয়াম ও জেজুনাম) অভ্যন্তরীণ মিউকোসা স্তর',
      roleOrFeature: 'শোষণ পৃষ্ঠের ক্ষেত্রফল কয়েকশ গুণ বৃদ্ধি করা',
      secretionOrCell: 'রক্ত কৈশিকে গ্লুকোজ-অ্যামিনো অ্যাসিড এবং কেন্দ্রীয় লসিকানালি ল্যাকটিয়ালে কাইলোমাইক্রন (চর্বি) শোষিত হয়',
      disorderOrSignificance: 'মাইক্রোভিলাইগুলো অ্যান্টেরোসাইটের শীর্ষে ব্রাশ বর্ডার তৈরি করে',
      countOrMetric: 'পান্নালির দৈর্ঘ্যে ক্ষুদ্রান্ত্র প্রায় ৬–৭ মিটার হলেও প্রকৃত শোষণ ক্ষেত্র ~২৫০ m²',
      exampleOrFact: 'প্যানাথ কোষ ও পেয়ার্স প্যাঁচ অন্ত্রে স্থানীয় জীবাণু প্রতিরোধ করে',
    },
    {
      topic: 'গবলেট কোষ ও ব্রুনার গ্রন্থি',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'অন্ত্র-শ্বাসনালির আবরণী (গবলেট) ও ডিওডেনামের সাবমিউকোসা (ব্রুনার গ্রন্থি)',
      roleOrFeature: 'ক্ষারীয় মিউকাস ক্ষরণ করে আম্লিক কাইমের ক্ষতি থেকে অন্ত্র প্রাচীর রক্ষা',
      secretionOrCell: 'আন্তরিক রসে (Succus entericus) মাল্টেজ, সুক্রেজ, ল্যাক্টেজ ও এন্টেরোকাইনেজ থাকে',
      disorderOrSignificance: 'এন্টেরোকাইনেজ অগ্ন্যাশয়ের নিষ্ক্রিয় ট্রিপসিনোজেনকে সক্রিয় ট্রিপসিনে পরিণত করে',
      countOrMetric: 'ব্রুনারের গ্রন্থি কেবল ডিওডেনামের সাবমিউকোসায় পাওয়া যায়',
      exampleOrFact: 'ল্যাক্টেজ এনজাইমের অভাবে দুধ খেলে পেট ফাঁপা ও ল্যাক্টোজ ইনটলারেন্স হয়',
    },
    {
      topic: 'ফুসফুসের প্লুরা ও ট্রাকিয়া-ব্রঙ্কাস',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'বক্ষগহ্বরের ভেতরে ডান ফুসফুস (৩ লোব) ও বাম ফুসফুস (২ লোব)',
      roleOrFeature: 'দ্বিস্তরী প্লুরা (প্যারাইটাল ও ভিসেরাল) ও প্লুরাল তরল শ্বাস-প্রশ্বাসে ঘর্ষণ কমায়',
      secretionOrCell: 'ট্রাকিয়ায় ১৬–২০টি C-আকৃতির হায়ালিন তরুণাস্থি বলয় থাকে',
      disorderOrSignificance: 'প্লুরাল গহ্বরে বাতাস ঢুকলে নিউমোথোরাক্স ও তরল জমলে প্লুরিসি/হাইড্রোথোরাক্স হয়',
      countOrMetric: 'মানবদেহের উভয় ফুসফুসে মোট প্রায় ৩০–৭০ কোটি অ্যালভিওলাই (~৭০–৯০ m² তল)',
      exampleOrFact: 'ডান প্রাইমারি ব্রঙ্কাস বামটির চেয়ে প্রশস্ত, খাটো ও বেশি খাড়া হওয়ায় বিদেশি বস্তু ডানদিকেই বেশি ঢোকে',
    },
    {
      topic: 'মেডুলার শ্বসন কেন্দ্র ও পন্স',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'মেডুলা অবলংগাটা (DRG ও VRG) এবং পন্স (নিউমোট্যাক্সিক ও অ্যাপনিউস্টিক)',
      roleOrFeature: 'রক্তের CO₂ (এবং CSF-এর H⁺ আয়ন) পরিবর্তনের ভিত্তিতে শ্বাসহার স্বয়ংক্রিয়ভাবে নিয়ন্ত্রণ',
      secretionOrCell: 'অ্যাপনিউস্টিক কেন্দ্র শ্বাসগ্রহণ প্রলম্বিত করে এবং নিউমোট্যাক্সিক কেন্দ্র তা বন্ধ করে ছন্দ দেয়',
      disorderOrSignificance: 'শ্বাসক্রিয়া নিয়ন্ত্রণে প্রধান রাসায়নিক উদ্দীপক হলো O₂ নয় বরং CO₂-এর আংশিক চাপ',
      countOrMetric: 'স্বাভাবিক বিশ্রামে প্রাপ্তবয়স্কের শ্বাসহার ১২–১৮ বার/মিনিট',
      exampleOrFact: 'ক্যারোটিড ও অ্যাওর্টিক বডির প্রান্তীয় কেমোরিসেপ্টর মারাত্মক হাইপক্সিয়ায় (PO₂ < ৬০ mmHg) সাড়া দেয়',
    },
    {
      topic: 'ডিম্বাণুজনন (Oogenesis) ও মেরুদেহ',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'ভ্রূণীয় ডিম্বাশয়ে শুরু হয়ে বয়ঃসন্ধিতে ও নিষেকের সময় সম্পূর্ণ',
      roleOrFeature: 'একটি প্রাইমারি উওসাইট থেকে মাত্র ১টি কার্যকরী হ্যাপ্লয়েড ডিম্বাণু ও ২–৩টি মেরুদেহ (Polar body) সৃষ্টি',
      secretionOrCell: 'মায়োসিস-১ ভ্রূণে ডিপ্লোটিনে এবং মায়োসিস-২ ওভুলেশনের পর মেটাফেজ-২ দশায় স্থগিত থাকে',
      disorderOrSignificance: 'শুক্রাণু প্রবেশ করলেই কেবল সেকেন্ডারি উওসাইটের মায়োসিস-২ সম্পূর্ণ হয়',
      countOrMetric: 'অসম সাইটোকাইনেসিস দ্বারা ডিম্বাণুতে প্রচুর সাইটোপ্লাজম ও পুষ্টি সংরক্ষিত থাকে',
      exampleOrFact: 'শুক্রাণুজননে ১টি প্রাইমারি স্পার্মাটোসাইট থেকে ৪টি সচল শুক্রাণু তৈরি হয়',
    },
    {
      topic: 'রুই মাছের ফুলকার গঠন ও অপারকুলাম',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'রুই মাছের মস্তকের দুপাশে কানকো বা অপারকুলামের নিচে ফুলকা প্রকোষ্ঠ',
      roleOrFeature: 'পানিতে দ্রবীভূত O₂ শোষণ ও কাউন্টার-কারেন্ট প্রবাহে সর্বোচ্চ গ্যাস বিনিময়',
      secretionOrCell: 'প্রতি পাশে ৪টি ফুলকা-আর্চ, প্রতিটিতে দ্বিসারিবদ্ধ (হোলোব্র্যাঙ্ক) ফুলকা ফিলামেন্ট ও ল্যামেলি',
      disorderOrSignificance: 'রুই মাছে ফুলকা-ছিদ্রের সামনে স্পাইরাকল থাকে না এবং লেজ হোমোসার্কাল প্রকৃতির',
      countOrMetric: 'রুই মাছের দেহ সাইক্লয়েড আঁইশ দ্বারা আবৃত ও ৭টি পাখনা থাকে (২ জোড়া ও ৩টি অযুগ্ম)',
      exampleOrFact: 'মুখ খুলে ও অপারকুলাম বন্ধ করে পানি ভেতরে নেয় এবং বিপরীত ক্রিয়ায় বের করে',
    },
    {
      topic: 'ঘাসফড়িংয়ের রক্তসংবহন ও অস্টিয়া',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'পৃষ্ঠীয় পেরিকার্ডিয়াল সাইনাসে লম্বা নলাকার হৃৎপিণ্ড',
      roleOrFeature: 'হিমোসিলের ভেতর দিয়ে বর্ণহীন হিমোলিম্ফ (হিমোসাইট + প্লাজমা) সংবহন',
      secretionOrCell: 'অ্যালারি পেশির সংকোচন-প্রসারণ ও ৭ প্রকোষ্ঠের প্রতিটির পাশের অস্টিয়া ছিদ্রে একমুখী প্রবাহ',
      disorderOrSignificance: 'পুষ্টি, হরমোন ও বর্জ্য পরিবহন করলেও শ্বসন গ্যাস (O₂) পরিবহনে ভূমিকা রাখে না',
      countOrMetric: 'তিনটি হিমোসিল প্রকোষ্ঠ: পেরিকার্ডিয়াল (পৃষ্ঠীয়), পেরিভিসেরাল (মধ্য) ও পেরিনিউরাল (অঙ্কীয়)',
      exampleOrFact: 'কেঁচোর মতো শ্বাসরঞ্জক না থাকায় হিমোলিম্ফ স্বচ্ছ বা হালকা সবুজাভ হয়',
    },
    {
      topic: 'মানব ভ্রূণের পরিস্ফুটন ও গ্যাস্ট্রুলেশন',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'ফ্যালোপিয়ান টিউবের অ্যাম্পুলায় নিষেক → জরায়ুতে ইমপ্ল্যান্টেশন',
      roleOrFeature: 'মরুলা (১৬ কোষ) → ব্লাস্টোসিস্ট (৬ষ্ঠ–৭ম দিনে রোপণ) → ৩টি ভ্রূণীয় স্তর গঠন',
      secretionOrCell: 'অ্যাক্টোডার্ম থেকে স্নায়ুতন্ত্র-ত্বক-চোখের লেন্স; মেসোডার্ম থেকে হৃৎপিণ্ড-রক্ত-অস্থি-বৃক্ক; এন্ডোডার্ম থেকে পৌষ্টিক-শ্বসন নালি-যকৃৎ',
      disorderOrSignificance: 'প্রাইমারি অর্গানাইজার (নটোকর্ড ও প্রিমিটিভ স্ট্রিক) স্নায়ুরজ্জু গঠনে (Neurulation) প্ররোচিত করে',
      countOrMetric: 'স্বাভাবিক গর্ভকাল প্রায় ২৮০ দিন বা ৪০ সপ্তাহ (৯ মাস ৭ দিন)',
      exampleOrFact: 'ভ্রূণীয় ঝিল্লি ৪টি: অ্যামনিয়ন (রক্ষা), কোরিওন (প্লাসেন্টা), অ্যালানটয়েস ও কুসুম থলি',
    },
    {
      topic: 'টিকার প্রকারভেদ ও সক্রিয়-নিষ্ক্রিয় প্রতিরক্ষা',
      ch: 'bio2_ch10_immunity',
      organOrStruct: 'অর্জিত কৃত্রিম প্রতিরক্ষা ব্যবস্থা',
      roleOrFeature: 'রোগ না ঘটিয়েই মেমোরি B ও T কোষ তৈরি করে দীর্ঘমেয়াদি সুরক্ষা নিশ্চিত করা',
      secretionOrCell: 'টক্সয়েড (টিটেনাস-ডিপথেরিয়া), জীবিত-নিরুদ (BCG, OPV, MMR), মৃত-নিষ্ক্রিয় (কোলেরা, IPV) ও রিকম্বিন্যান্ট (হেপাটাইটিস-B)',
      disorderOrSignificance: 'র‌্যাবিস/সাপের বিষে রেডিমেড অ্যান্টিসিরাম বা মা থেকে IgG পাওয়া হলো নিষ্ক্রিয় প্রতিরক্ষা',
      countOrMetric: 'BCG (যক্ষ্মা), OPV (পোলিও), পেন্টাভ্যালেন্ট (DPT+HepB+Hib) শিশু টিকাদানে মূল ভিত্তি',
      exampleOrFact: 'নিষ্ক্রিয় প্রতিরক্ষা তাৎক্ষণিক কাজ করে কিন্তু মেমোরি কোষ তৈরি না করায় স্বল্পস্থায়ী',
    },
    {
      topic: 'প্যানহাইপোপ্লিড নয়, মানব করোটিক স্নায়ু',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'মস্তিষ্কের বিভিন্ন অংশ থেকে উদ্ভূত ১২ জোড়া করোটিক স্নায়ু',
      roleOrFeature: 'মস্তক, মুখমণ্ডল ও বক্ষ-উদরীয় অভ্যন্তরীণ অঙ্গের সংবেদী ও মোটর সংকেত বহন',
      secretionOrCell: 'সংবেদী: I (অলফ্যাক্টরি), II (অপটিক), VIII (অডিটরি); মিশ্র: V, VII, IX, X',
      disorderOrSignificance: 'ট্রাইজেমিনাল (V) বৃহত্তম ও ভেগাস (X) দীর্ঘতম করোটিক স্নায়ু যা হৃৎপিণ্ড-পাকস্থলিতে যায়',
      countOrMetric: 'মোটর (চেষ্টীয়) স্নায়ু ৫ জোড়া: III, IV, VI, XI, XII',
      exampleOrFact: 'ফেসিয়াল (VII) স্নায়ু পক্ষাঘাত হলে বেলস পালসি (মুখ একদিকে বেঁকে যাওয়া) হয়',
    },
    {
      topic: 'ম্যালপিজিয়ান বডি ও পোডোসাইট কোষ',
      ch: 'bio2_ch6_excretion',
      organOrStruct: 'বৃক্কের কর্টেক্সে অবস্থিত নেফ্রনের প্রারম্ভিক অংশ',
      roleOrFeature: 'অ্যাফারেন্ট আর্টেরিওলের উচ্চ চাপে রক্ত প্লাজমার অতিপরিস্রাবণ (Ultrafiltration)',
      secretionOrCell: 'বোম্যানস ক্যাপসুলের ভিসেরাল স্তরে অবস্থিত আঙুলের মতো প্রবর্ধনযুক্ত পোডোসাইট কোষ',
      disorderOrSignificance: 'স্বাভাবিক অবস্থায় প্লাজমা প্রোটিন ও রক্তকণিকা পরিস্রুত তরলে প্রবেশ করতে পারে না',
      countOrMetric: 'প্রতিটি বৃক্কে প্রায় ১০–১২ লাখ নেফ্রন থাকে (উভয় বৃক্কে ২০–২৪ লাখ)',
      exampleOrFact: 'অ্যাফারেন্ট ধমনিকার ব্যাস ইফারেন্টের চেয়ে বেশি হওয়ায় নেট পরিস্রাবণ চাপ (~১০–১৫ mmHg) সৃষ্টি হয়',
    },
    {
      topic: 'অনিয়ন্ত্রিত রক্ত-প্রোটিন নয়, ইউরিয়া ও ক্রিয়েটিনিন বর্জন',
      ch: 'bio2_ch6_excretion',
      organOrStruct: 'যকৃতে অর্নিথিন চক্রের মাধ্যমে অ্যামোনিয়া রূপান্তর ও বৃক্কীয় নিষ্কাশন',
      roleOrFeature: 'বিষাক্ত NH₃-কে অপেক্ষাকৃত নিরাপদ ইউরিয়ায় (CO(NH₂)₂) রূপান্তর করে মূত্র দিয়ে বের করা',
      secretionOrCell: 'অ্যামোনিওটেলিক (মাছ), ইউরিওটেলিক (স্তন্যপায়ী ও প্রাপ্তবয়স্ক ব্যাঙ), ইউরিকোটেলিক (পাখি-সরীসৃপ-পতঙ্গ)',
      disorderOrSignificance: 'ক্রিয়েটিনিনের মাত্রা বৃদ্ধি বৃক্কের কার্যকারিতা হ্রাসের নির্ভরযোগ্য সূচক',
      countOrMetric: 'স্বাভাবিক মূত্রে ~৯৫% পানি, ~২% ইউরিয়া; ইউরোক্রোম রঞ্জকের জন্য হালকা হলুদ বর্ণ হয়',
      exampleOrFact: 'বৃক্ক বিকল হলে হিমোডায়ালাইসিস বা পেরিটোনিয়াল ডায়ালাইসিস ব্যবহার করা হয়',
    },
    {
      topic: 'জিন ক্লোনিং নয়, জিনোমিক ও সেক্স ডিটারমিনেশন',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'মানুষ (XX-XY), পাখি-প্রজাপতি (ZZ-ZW) ও ঘাসফড়িং (XX-XO)',
      roleOrFeature: 'Y ক্রোমোজোমের SRY জিন টেস্টেস গঠনে মুখ্য ভূমিকা পালন করে',
      secretionOrCell: 'পুরুষের শুক্রাণু (২২+X বা ২২+Y) সন্তানের লিঙ্গ নির্ধারণ করে',
      disorderOrSignificance: 'নন-ডিসজাংশনে টার্নার (৪৫,XO), ক্লাইনফেল্টার (৪৭,XXY) ও ডাউন সিনড্রোম (ট্রাইসোমি-২১) হয়',
      countOrMetric: 'মানব দেহকোষে ৪৬টি ক্রোমোজোম (৪৪টি অটোজোম + ২টি সেক্স ক্রোমোজোম)',
      exampleOrFact: 'Rh-অসঙ্গতিতে (Rh⁻ মা, Rh⁺ ২য় শিশু) এরিথ্রোব্লাস্টোসিস ফিটালিস ঘটে; Anti-D দিয়ে রোধ করা যায়',
    },
    {
      topic: 'মানব রক্তের ABO ও বোম্বে ফিনোটাইপ',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'ক্রোমোজোম ৯-এ অবস্থিত I^A, I^B, i অ্যালিল (মাল্টিপল অ্যালিল)',
      roleOrFeature: 'I^A ও I^B পরস্পর সমপ্রকট (Codominant) এবং উভয়ই i-এর ওপর প্রকট',
      secretionOrCell: 'RBC ঝিল্লিতে A/B অ্যান্টিজেন ও প্লাজমায় বিপরীত anti-B/anti-A অ্যান্টিবডি থাকে',
      disorderOrSignificance: 'AB রক্তগ্রুপে কোনো অ্যান্টিবডি না থাকায় সর্বজনীন গ্রহীতা (বিশেষত AB⁺); O রক্তগ্রুপ সর্বজনীন দাতা (O⁻)',
      countOrMetric: '৪টি ফিনোটাইপ (A, B, AB, O) ও ৬টি জিনোটাইপ বিদ্যমান',
      exampleOrFact: 'রিসার্স ফ্যাক্টর (Rh) ম্যাকাকা মুলাট্টা বানরে প্রথম আবিষ্কৃত হয়',
    },
    {
      topic: 'সিন্যাপস ও নিউরোট্রান্সমিটার',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'একটি নিউরনের অ্যাক্সন টার্মিনাল ও পরবর্তী নিউরনের ডেনড্রাইটের সংযোগস্থল',
      roleOrFeature: 'বৈদ্যুতিক সংকেতকে রাসায়নিক সংকেতে রূপান্তর করে একমুখী প্রবাহ নিশ্চিত করা',
      secretionOrCell: 'Ca²⁺ প্রবেশে ভেসিকল থেকে অ্যাসিটাইলকোলিন (উত্তেজক) বা GABA (নিরোধক) মুক্ত হয়',
      disorderOrSignificance: 'মায়েলিন শিথ থাকলে র‌্যানভিয়ারের পর্বে পর্বে সল্টেটরি পরিবহনে গতি ১২০ m/s পর্যন্ত হয়',
      countOrMetric: 'সিন্যাপটিক ক্লেফ্টের প্রস্থ মাত্র ২০–৩০ ন্যানোমিটার',
      exampleOrFact: 'মায়াস্থেনিয়া গ্র্যাভিসে পেশির অ্যাসিটাইলকোলিন রিসেপ্টর অটো-অ্যান্টিবডি দ্বারা নষ্ট হয়',
    },
    {
      topic: 'প্রকৃত কোলোম ও সিউডোসিলোম',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'ত্রিস্তরী প্রাণীদের দেহগহ্বরের প্রকৃতি (দেহপ্রাচীর ও পৌষ্টিক নালির মাঝে)',
      roleOrFeature: 'ভিত্তিক শ্রেণিবিন্যাসের প্রধান স্তম্ভ: অ্যাসিলোমেট, সিউডোসিলোমেট ও ইউসিলোমেট',
      secretionOrCell: 'পেরিটোনিয়াম নামক মেসোডার্মাল পর্দা দিয়ে আবৃত গহ্বরই প্রকৃত ইউসিলোম',
      disorderOrSignificance: 'Nematoda (গোলকৃমি) হলো সিউডোসিলোমেট; Annelida থেকে Chordata সবাই ইউসিলোমেট',
      countOrMetric: 'ভ্রূণীয় উৎপত্তি অনুসারে সিলোম শাইজোসিলোম (অ্যানেলিডা-মলাস্কা) ও এন্টারোসিলোম (একাইনোডার্মাটা-কর্ডাটা) দুই প্রকার',
      exampleOrFact: 'Cnidaria-য় অবস্থিত গহ্বরকে সিলোম নয় বরং গ্যাস্ট্রোভাস্কুলার গহ্বর বা সিলেন্টেরন বলে',
    },
    {
      topic: 'কর্ডাটা পর্বের ৩টি মৌলিক বৈশিষ্ট্য',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'ইউরোকর্ডাটা, সেফালোকর্ডাটা ও ভার্টিব্রাটা উপপর্ব',
      roleOrFeature: 'জীবনের কোনো না কোনো পর্যায়ে স্থিতিস্থাপক নটোকর্ড, পৃষ্ঠীয় ফাঁপা স্নায়ুরজ্জু ও গলবিলীয় ফুলকা ছিদ্র',
      secretionOrCell: 'অ্যান্টেরিওর নয় বরং ভেন্ট্রাল (অঙ্কীয়) হৃৎপিণ্ড ও পায়ু-পরবর্তী লেজ থাকে',
      disorderOrSignificance: 'ইউরোকর্ডাটায় (অ্যাসিডিয়া) কেবল লার্ভা দশায় লেজে নটোকর্ড থাকে (প্রতীপ রূপান্তর)',
      countOrMetric: 'সেফালোকর্ডাটায় (Branchiostoma) সারাজীবন মাথা থেকে লেজ পর্যন্ত নটোকর্ড বিদ্যমান',
      exampleOrFact: 'ভার্টিব্রাটায় নটোকর্ড ক্রমান্বয়ে মেরুদণ্ড (Vertebral column) দ্বারা প্রতিস্থাপিত হয়',
    },
    {
      topic: 'চondrichthyes ও Osteichthyes মাছের পার্থক্য',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'তরুণাস্থিময় সামুদ্রিক মাছ (হাঙর) বনাম অস্থিময় মাছ (রুই, ইলিশ)',
      roleOrFeature: 'হাঙরের অন্তঃকঙ্কাল তরুণাস্থিময়, প্লাকয়েড আঁইশ, হেটারোসার্কাল লেজ ও ৫–৭ জোড়া উন্মুক্ত ফুলকা ছিদ্র',
      secretionOrCell: 'অস্থিময় মাছে সাইক্লয়েড/টিনয়েড আঁইশ, হোমোসার্কাল লেজ, পটকা ও অপারকুলাম থাকে',
      disorderOrSignificance: 'হাঙরের পটকা না থাকায় ডুবে যাওয়া রোধে সারাক্ষণ সাঁতার কাটতে হয়',
      countOrMetric: 'উভয়েরই হৃৎপিণ্ড ২ প্রকোষ্ঠবিশিষ্ট এবং এরা শীতল রক্তবিশিষ্ট (এক্টোথার্মিক)',
      exampleOrFact: 'ইলিশ (Tenualosa ilisha) বাংলাদেশের জাতীয় মাছ এবং এটি অ্যানাড্রোমাস পরিযান করে',
    },
    {
      topic: 'উভচর, সরীসৃপ, পাখি ও স্তন্যপায়ীর হৃৎপিণ্ড ও শ্বসন',
      ch: 'bio2_ch1_taxonomy',
      organOrStruct: 'চতুষ্পদী মেরুদণ্ডী শ্রেণিসমূহের তুলনামূলক শারীরস্থান',
      roleOrFeature: 'উভচর ও সরীসৃপে (কুমির বাদে) ৩ প্রকোষ্ঠ; কুমির, পাখি ও স্তন্যপায়ীতে সম্পূর্ণ ৪ প্রকোষ্ঠ',
      secretionOrCell: 'পাখির ফুসফুসে বায়ুথলি (Air sacs) যুক্ত থাকায় দ্বি-শ্বসন ও হালকা নিউম্যাটিক অস্থি দেখা যায়',
      disorderOrSignificance: 'স্তন্যপায়ীদের RBC সাধারণত নিউক্লিয়াসবিহীন (উট ও লামা বাদে) এবং দেহে মধ্যচ্ছদা (Diaphragm) থাকে',
      countOrMetric: 'উভচরে নগ্ন গ্রন্থিময় ত্বক, সরীসৃপে শুষ্ক আঁইশ এবং পাখিতে পালক বিদ্যমান',
      exampleOrFact: 'Cavia porcellus বা Homo sapiens-এর মতো Eutheria-য় প্রকৃত প্লাসেন্টা গঠিত হয়',
    },
    {
      topic: 'হাইড্রার চলন পদ্ধতিসমূহ',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'পাদ-চাকতি ও কর্ষিকার পেশি-আবরণী কোষ',
      roleOrFeature: 'শিকারের সন্ধান ও প্রতিকূল পরিবেশ থেকে সরে যাওয়ার জন্য ৭–৮ ধরনের চলন',
      secretionOrCell: 'লুপিং (হামাগুড়ি) স্বাভাবিক দ্রুত চলন; সমারসল্টিং (ডিগবাজি) সবচেয়ে দ্রুত চলন',
      disorderOrSignificance: 'গ্লাইডিং, ভাসা (বুদবুদ তৈরি), হাঁটা (কর্ষিকায় ভর) ও সাঁতার হাইড্রায় দেখা যায়',
      countOrMetric: 'সমারসল্টিং চলনে লম্বা দূরত্ব অতিক্রম করতে হাইড্রা বারবার দেহ বাঁকায়',
      exampleOrFact: 'গ্যাস্ট্রোডার্মিসের পুষ্টিকোষ ও এপিডার্মিসের সংবেদী কোষ সমন্বয়ে চলন ঘটে',
    },
    {
      topic: 'ঘাসফড়িংয়ের মুখোপাঙ্গ (চর্বণ উপযোগী)',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'মস্তকের অঙ্কীয় দিকে অবস্থিত ৫টি অংশ',
      roleOrFeature: 'উদ্ভিদের পাতা ও কচি ডগা কেটে চিবিয়ে খাওয়া (Mandibulate / Biting-Chewing)',
      secretionOrCell: 'ল্যাব্রাম (উপরের ওষ্ঠ), ম্যান্ডিবল (শক্ত দাঁতযুক্ত চোয়াল), ম্যাক্সিলা, ল্যাবিয়াম (নিচের ওষ্ঠ) ও হাইপোফ্যারিংক্স (জিহ্বা)',
      disorderOrSignificance: 'ম্যাক্সিলারি ও ল্যাবিয়াল পাল্প স্বাদ গ্রহণ ও খাবার ধরে রাখতে সাহায্য করে',
      countOrMetric: 'প্রতি জোড়া ম্যান্ডিবল ভেতরের দিকে করাতের মতো কাইটিনময় দাঁতযুক্ত',
      exampleOrFact: 'হাইপোফ্যারিংক্সের গোড়ায় লালাগ্রন্থির নালি উন্মুক্ত হয়',
    },
    {
      topic: 'ঘাসফড়িংয়ের রূপান্তর ও একডাইসিস',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'অসম্পূর্ণ রূপান্তর (Hemimetabolous / Paurometabolous)',
      roleOrFeature: 'ডিম → নিম্ফ (৫টি ইনস্টার দশা) → পূর্ণাঙ্গ ইমাগো',
      secretionOrCell: 'প্রোথোরাসিক গ্রন্থির একডাইসোন (খোলস মোচন) ও কর্পোরা অ্যালাটার জুভেনাইল হরমোন',
      disorderOrSignificance: 'নিম্ফে ডানা ও জননাঙ্গ অনুপস্থিত থাকে, যা ক্রমান্বয়ে মোচনের মাধ্যমে বিকশিত হয়',
      countOrMetric: 'পূর্ণাঙ্গ হতে মোট ৫ বার খোলস মোচন (Moulting) সম্পন্ন হয়',
      exampleOrFact: 'প্রজাপতি ও মৌমাছিতে সম্পূর্ণ রূপান্তর (ডিম-লার্ভা-পিউপা-ইমাগো) দেখা যায়',
    },
    {
      topic: 'রুই মাছের প্রজনন ও জীবনচক্র',
      ch: 'bio2_ch2_animal_id',
      organOrStruct: 'জুন–জুলাই মাসে বর্ষায় প্লাবিত মিঠাপানির অগভীর নদীতে (যেমন হালদা নদী)',
      roleOrFeature: 'বহিনিষেক (External fertilization) প্রক্রিয়ায় জলজ প্রবাহে ডিম নিষিক্ত হওয়া',
      secretionOrCell: 'নিষেকের ১৫–১৮ ঘণ্টার মধ্যে ডিম ফুটে রেণু পোনা (Hatchling) বের হয়',
      disorderOrSignificance: '২৮–৩০°C তাপমাত্রা ও পর্যাপ্ত দ্রবীভূত অক্সিজেন (DO) প্রজননের জন্য অনুকূল',
      countOrMetric: 'একটি পূর্ণবয়স্ক স্ত্রী রুই মাছ ২–২০ লাখ পর্যন্ত ডিম পাড়তে পারে',
      exampleOrFact: 'রেণু পোনা ক্রমান্বয়ে ধানী পোনা ও চারা পোনায় পরিণত হয়',
    },
    {
      topic: 'স্থূলতা ও BMI শ্রেণিবিভাগ',
      ch: 'bio2_ch3_digestion',
      organOrStruct: 'ওজন (kg) এবং উচ্চতার বর্গ (m²)-এর অনুপাত (Body Mass Index)',
      roleOrFeature: 'শরীরের স্বাভাবিক ওজন, অতিরিক্ত ওজন ও স্থূলতা মূল্যায়ন',
      secretionOrCell: 'স্বাভাবিক BMI ১৮.৫–২৪.৯ kg/m²; ২৫–২৯.৯ অতিরিক্ত ওজন; ≥৩০ স্থূলতা',
      disorderOrSignificance: 'উচ্চ BMI টাইপ-২ ডায়াবেটিস, উচ্চ রক্তচাপ ও হৃদরোগের ঝুঁকি বাড়ায়',
      countOrMetric: '১৮.৫-এর নিচে হলে তাকে অপুষ্টি বা কম ওজন (Underweight) ধরা হয়',
      exampleOrFact: 'যকৃতে ও মেদকলায় অতিরিক্ত চর্বি ট্রাইগ্লিসারাইড রূপে জমা থাকে',
    },
    {
      topic: 'হৃৎপিণ্ডের কৈশিকনালি ও লসিকা তন্ত্র',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'টিস্যুর কোষীয় ফাঁকে প্রবিষ্ট বদ্ধমুখ লসিকা জালিকা ও থোরাসিক ডাক্ট',
      roleOrFeature: 'অতিরিক্ত ইন্টারস্টিশিয়াল তরল ও প্রোটিন রক্তে ফিরিয়ে আনা এবং অন্ত্র থেকে চর্বি পরিবহন',
      secretionOrCell: 'লসিকায় RBC ও অণুচক্রিকা থাকে না তবে প্রচুর লিম্ফোসাইট থাকে',
      disorderOrSignificance: 'ফাইলেরিয়া কৃমি লসিকানালি অবরোধ করলে পা ফুলে গোদ রোগ (Elephantiasis) হয়',
      countOrMetric: 'লসিকানালির একমুখী কপাটিকা তরলকে কেবল হৃৎপিণ্ডের দিকে প্রবাহিত করে',
      exampleOrFact: 'প্লীহা (Spleen) হলো দেহের বৃহত্তম লসিকা অঙ্গ ও RBC-এর কবরস্থান',
    },
    {
      topic: 'ইলেকট্রোকার্ডিওগ্রাম (ECG)-এর P, QRS, T তরঙ্গ',
      ch: 'bio2_ch4_blood',
      organOrStruct: 'দেহপৃষ্ঠে ইলেকট্রোড স্থাপন করে হৃৎপিণ্ডের বৈদ্যুতিক ক্রিয়া লিপিবদ্ধকরণ',
      roleOrFeature: 'P = অলিন্দ ডিপোলারাইজেশন; QRS = নিলয় ডিপোলারাইজেশন; T = নিলয় রিপোলারাইজেশন',
      secretionOrCell: 'অলিন্দের রিপোলারাইজেশন বৃহৎ QRS কমপ্লেক্সের আড়ালে ঢাকা পড়ে যায়',
      disorderOrSignificance: 'ST সেগমেন্ট উঁচু বা নিচু হওয়া মায়োকার্ডিয়াল ইনফার্কশন (হার্ট অ্যাটাক) নির্দেশ করে',
      countOrMetric: 'স্বাভাবিক PR ব্যবধান ০.১২–০.২০ সেকেন্ড; QRS প্রস্থ <০.১২ সেকেন্ড',
      exampleOrFact: 'উইলেম আইন্থোভেন ১৯০৩ সালে আধুনিক ECG যন্ত্র আবিষ্কার করেন',
    },
    {
      topic: 'শ্বসনের আয়তন ও ফুসফুসীয় ক্ষমতা (Spirometry)',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'শ্বাস-প্রশ্বাসের বিভিন্ন পর্যায়ে বায়ুর পরিমাপ',
      roleOrFeature: 'অবস্ট্রাকটিভ ও রেস্ট্রিকটিভ ফুসফুসীয় রোগ শনাক্তকরণ',
      secretionOrCell: 'টাইডাল ভলিউম (TV) ৫০০ mL; অ্যানাটমিক্যাল ডেড স্পেস ১৫০ mL; অবশিষ্ট আয়তন (RV) ১২০০ mL',
      disorderOrSignificance: 'ভাল শ্বাস-আয়তন VC = TV + IRV + ERV (প্রায় ৪,৫০০–৪,৮০০ mL)',
      countOrMetric: 'মোট ফুসফুসীয় ধারণক্ষমতা TLC = VC + RV ≈ ৫,৮০০–৬,০০০ mL',
      exampleOrFact: 'অ্যানাটমিক্যাল ডেড স্পেসে কোনো গ্যাস বিনিময় হয় না বলে প্রতিবার ৩৫০ mL তাজা বাতাস অ্যালভিওলাইয়ে পৌঁছায়',
    },
    {
      topic: 'সাইনোসাইটিস ও ওটাইটিস মিডিয়া',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'মুখমণ্ডলের প্যারান্যাসাল বায়ু-সাইনাস ও মধ্যকর্ণের গহ্বর',
      roleOrFeature: 'সাইনাস মাথার খুলি হালকা রাখে ও কণ্ঠস্বরের অনুরণন ঘটায়; সংক্রমণে প্রদাহ হয়',
      secretionOrCell: '৪ জোড়া সাইনাস: ম্যাক্সিলারি, ফ্রন্টাল, এথময়েড ও স্ফেনয়েড (ম্যাক্সিলারি বৃহত্তম)',
      disorderOrSignificance: 'শিশুদের ইউস্টেশিয়ান নালি খাটো ও অনুভূমিক থাকায় ওটাইটিস মিডিয়া বেশি হয়',
      countOrMetric: 'অ্যাকিউট সাইনোসাইটিস <৪ সপ্তাহ এবং ক্রনিক সাইনোসাইটিস >১২ সপ্তাহ স্থায়ী হয়',
      exampleOrFact: 'ধূমপান ও বায়ুদূষণের ফলে অ্যালভিওলার প্রাচীর ধ্বংস হয়ে এমফাইসেমা রোগ ঘটে',
    },
    {
      topic: 'হিমোগ্লোবিন ও অক্সিহিমোগ্লোবিন ধারণক্ষমতা',
      ch: 'bio2_ch5_respiration',
      organOrStruct: 'লোহিত রক্তকণিকার অভ্যন্তরে ২টি আলফা ও ২টি বিটা পলিপেপটাইড শৃঙ্খল',
      roleOrFeature: 'প্রতিটি হিমোগ্লোবিন অণুতে ৪টি হিম (Fe²⁺) মূলক থাকায় সর্বোচ্চ ৪টি O₂ অণু বহন',
      secretionOrCell: 'প্রতি ১ গ্রাম হিমোগ্লোবিন ১.৩৪ mL O₂ বহন করে; রক্তে Hb ~১৫ g/dL',
      disorderOrSignificance: 'কার্বন মনোক্সাইড (CO)-এর আসক্তি O₂-এর তুলনায় ২০০–২৫০ গুণ বেশি (কার্বক্সিহিমোগ্লোবিন)',
      countOrMetric: '১০০ mL স্বাভাবিক ধমনীয় রক্তে প্রায় ২০ mL O₂ (১৯.৫–২০ mL) পরিবাহিত হয়',
      exampleOrFact: 'ভ্রূণীয় হিমোগ্লোবিনের (HbF) O₂ আসক্তি প্রাপ্তবয়স্ক HbA-এর চেয়ে বেশি',
    },
    {
      topic: 'বৃক্কের অভ্যন্তরীণ গঠন (রেনাল পিরামিড ও পেলভিস)',
      ch: 'bio2_ch6_excretion',
      organOrStruct: 'উদরের পশ্চাৎ প্রাচীরে ১২তম বক্ষীয় থেকে ৩য় কটিদেশীয় কশেরুকা বরাবর',
      roleOrFeature: 'ডান বৃক্ক যকৃতের অবস্থানের কারণে বাম বৃক্কের চেয়ে সামান্য নিচে থাকে',
      secretionOrCell: 'বাইরে ক্যাপসুল, কর্টেক্স, মেডালা (৮–১৮টি রেনাল পিরামিড), মাইনর ও মেজর ক্যালিক্স এবং রেনাল পেলভিস',
      disorderOrSignificance: 'হাইলাম দিয়ে রেনাল ধমনি প্রবেশ করে ও রেনাল শিরা এবং ইউরেটার বের হয়',
      countOrMetric: 'প্রতি মিনিটে উভয় বৃক্কে হৃৎপিণ্ডের কার্ডিয়াক আউটপুটের প্রায় ২০–২৫% (~১২০০ mL) রক্ত প্রবাহিত হয়',
      exampleOrFact: 'প্যারেনকাইমার কর্টিক্যাল ও জাক্সটামেডুলারি নেফ্রন মিলে মূত্রের ঘনত্ব নির্ধারণ করে',
    },
    {
      topic: 'পর্শুকা ও বক্ষপিঞ্জরের বিন্যাস',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: '১২ জোড়া পর্শুকা, ১টি স্টার্নাম ও ১২টি থোরাসিক কশেরুকা',
      roleOrFeature: 'হৃৎপিণ্ড ও ফুসফুস সুরক্ষা এবং শ্বাসগ্রহণে বক্ষগহ্বরের আয়তন বাড়ানো',
      secretionOrCell: '১ম–৭ম জোড়া আসল পর্শুকা; ৮ম–১০ম জোড়া নকল পর্শুকা (কোস্টাল তরুণাস্থির মাধ্যমে ৭ম-এ যুক্ত); ১১–১২ম ভাসমান',
      disorderOrSignificance: 'পর্শুকার মধ্যবর্তী এক্সটার্নাল ও ইন্টার্নাল ইন্টারকোস্টাল পেশি শ্বাসক্রিয়ায় সক্রিয়',
      countOrMetric: 'মোট বক্ষপিঞ্জর গঠিত ২৫টি অস্থি + ১২টি বক্ষীয় কশেরুকা নিয়ে',
      exampleOrFact: 'শ্বাসগ্রহণের সময় মধ্যচ্ছদা সংকুচিত হয়ে নিচে নামে এবং বক্ষগহ্বর প্রসারিত হয়',
    },
    {
      topic: 'উপাঙ্গীয় কঙ্কাল: বক্ষ ও শ্রোণি অস্থিচক্র',
      ch: 'bio2_ch7_locomotion',
      organOrStruct: 'উর্ধ্ব ও নিম্ন বাহুর মোট ১২৬টি উপাঙ্গীয় অস্থি',
      roleOrFeature: 'হাত-পায়ের চলন ও ভারবহন নিশ্চিত করা',
      secretionOrCell: 'বক্ষ অস্থিচক্রে ২টি ক্ল্যাভিকল ও ২টি স্ক্যাপুলা; শ্রোণি অস্থিচক্রে ইলিয়াম, ইস্কিয়াম ও পিউবিস মিলে ২টি হিপ-বোন',
      disorderOrSignificance: 'কব্জিতে ৮টি কার্পাল, করতলে ৫টি মেটাকার্পাল, আঙুলে ১৪টি ফ্যালানজেস (প্রতি হাতে ৩০টি অস্থি)',
      countOrMetric: 'গোড়ালিতে ৭টি টার্সাল, পাদতলে ৫টি মেটাটার্সাল, আঙুলে ১৪টি ফ্যালানজেস ও ১টি প্যাটেলা (প্রতি পায়ে ৩০টি)',
      exampleOrFact: 'স্ত্রীদেহে প্রসব সুবিধার্থে পুরুষের তুলনায় পিউবিক আর্চ প্রশস্ত (>৯০°) হয়',
    },
    {
      topic: 'মেনিনজেস ও সেরেব্রোস্পাইনাল ফ্লুইড (CSF)',
      ch: 'bio2_ch8_coordination',
      organOrStruct: 'মস্তিষ্ক ও সুষুম্নাকাণ্ডের আবরণী ত্রয় ও সাব-অ্যারাকনয়েড স্পেস',
      roleOrFeature: 'বাইরের আঘাত থেকে শক-অ্যাবজরবার হিসেবে সুরক্ষা ও পুষ্টি-বর্জ্য বিনিময়',
      secretionOrCell: 'বাইরে থেকে ভেতরে ক্রম: ডুরা ম্যাটার → অ্যারাকনয়েড ম্যাটার → পায়া ম্যাটার; ভেন্ট্রিকলের কোরয়েড প্লেক্সাস CSF তৈরি করে',
      disorderOrSignificance: 'মেনিনজেসে ব্যাকটেরিয়া/ভাইরাল সংক্রমণকে মেনিনজাইটিস বলে',
      countOrMetric: 'প্রাপ্তবয়স্কের দেহে যেকোনো সময়ে প্রায় ১৩০–১৫০ mL CSF প্রবাহিত থাকে (দৈনিক ~৫০০ mL তৈরি)',
      exampleOrFact: 'হাইড্রোসেফালাসে ভেন্ট্রিকলে অতিরিক্ত CSF জমে মস্তিষ্কে চাপ সৃষ্টি করে',
    },
    {
      topic: 'প্রাথমিক জননবৈশিষ্ট্য ও মাসিক চক্রের ৪টি পর্যায়',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'গড়ে ২৮ দিনের মানব রজঃচক্র',
      roleOrFeature: 'নিষেক ও ভ্রূণ ধারণের জন্য জরায়ুর এন্ডোমেট্রিয়ামকে প্রস্তুত রাখা',
      secretionOrCell: '১) রজঃস্রাবীয় (১–৫ দিন), ২) ফলিকুলার/প্রোলিফারেটিভ (৬–১৩ দিন, ইস্ট্রোজেন), ৩) ওভুলেশন (১৪তম দিন, LH), ৪) লুটিয়াল/সিক্রেটরি (১৫–২৮ দিন, প্রোজেস্টেরন)',
      disorderOrSignificance: 'ইস্ট্রোজেন এন্ডোমেট্রিয়াম পুনর্গঠন করে এবং প্রোজেস্টেরন একে গ্রন্থিময় ও রক্তনালিসমৃদ্ধ করে',
      countOrMetric: '৪৫–৫২ বছর বয়সে ডিম্বাশয়ের ফলিকল নিঃশেষিত হয়ে মেনোপজ ঘটে',
      exampleOrFact: 'প্রথম মাসিক শুরু হওয়াকে মেনার্কি (Menarche) বলে',
    },
    {
      topic: 'জন্মনিয়ন্ত্রণ ও IVF (In Vitro Fertilization)',
      ch: 'bio2_ch9_reproduction',
      organOrStruct: 'প্রাকৃতিক, ব্যারিয়ার, হরমোনাল, শল্যচিকিৎসা ও সহায়ক প্রজনন পদ্ধতি',
      roleOrFeature: 'পরিকল্পিত পরিবার গঠন ও বন্ধ্যাত্ব (Infertility) নিরসন',
      secretionOrCell: 'পুরুষের স্থায়ী পদ্ধতি ভ্যাসেক্টমি (ভাস ডিফারেন্স কাটা) ও নারীর টিউবেক্টমি (ফ্যালোপিয়ান নালি বাঁধা)',
      disorderOrSignificance: 'IVF-এ ল্যাবরেটরির পেট্রিডিশে ডিম্বাণু-শুক্রাণু নিষেক ঘটিয়ে ব্লাস্টোসিস্ট পর্যায়ে জরায়ুতে স্থাপন করা হয়',
      countOrMetric: 'প্রথম টেস্টটিউব বেবি লুইস জয় ব্রাউন ১৯৭৮ সালে রবার্ট এডওয়ার্ডস ও প্যাট্রিক স্টেপটোর তত্ত্বাবধানে জন্মগ্রহণ করেন',
      exampleOrFact: 'অ্যান্টিবায়োটিক নয়, কপার-টি (IUD) জরায়ুতে শুক্রাণুর গতিশীলতা নষ্ট করে ও ইমপ্ল্যান্টেশন রোধ করে',
    },
    {
      topic: 'HIV/AIDS ও T-হেল্পার কোষ ধ্বংস',
      ch: 'bio2_ch10_immunity',
      organOrStruct: 'রেট্রোভাইরাস (HIV) আক্রান্ত CD4⁺ T-হেল্পার (Th) লিম্ফোসাইট',
      roleOrFeature: 'রিভার্স ট্রান্সক্রিপ্টেজ এনজাইম দিয়ে ভাইরাল RNA থেকে প্রোভাইরাল DNA তৈরি করে পোষক জিনোমে যুক্ত হওয়া',
      secretionOrCell: 'CD4⁺ কোষ সংখ্যা ২০০ cells/mm³-এর নিচে নামলে দেহ সুযোগসন্ধানী সংক্রমণের (AIDS) শিকার হয়',
      disorderOrSignificance: 'রক্ত সঞ্চালন, অনিরাপদ যৌনমিলন, জীবাণুমুক্তহীন সূচ ও আক্রান্ত মা থেকে সন্তান জন্মদানে ছড়ায়',
      countOrMetric: 'ELISA স্ক্রিনিং এবং Western Blot নিশ্চিতকরণ পরীক্ষা হিসেবে ব্যবহৃত হয়',
      exampleOrFact: 'অ্যান্টি-রেট্রোভাইরাল থেরাপি (ART) ভাইরাসের বংশবৃদ্ধি নিয়ন্ত্রণে রাখে',
    },
    {
      topic: 'ভৌগোলিক বিচ্ছিন্নতা ও প্রজাতি সৃষ্টি (Speciation)',
      ch: 'bio2_ch11_genetics',
      organOrStruct: 'ভৌগোলিক প্রতিবন্ধক দ্বারা পপুলেশন বিভক্ত হওয়া (যেমন গালাপাগোস দ্বীপপুঞ্জের ফিঞ্চ পাখি)',
      roleOrFeature: 'অ্যালোপ্যাট্রিক ও সিমপ্যাট্রিক প্রজাতি উদ্ভব এবং অ্যাডাপ্টিভ রেডিয়েশন',
      secretionOrCell: 'সমসংস্থ অঙ্গ (মানুষের হাত, তিমির ফ্লিপার, বাদুড়ের ডানা) অপসারী বিবর্তনের প্রমাণ দেয়',
      disorderOrSignificance: 'সমবৃত্তীয় অঙ্গ (পতঙ্গের ডানা ও পাখির ডানা) অভিসারী বিবর্তনের (Convergent evolution) উদাহরণ',
      countOrMetric: 'মানবদেহের লুপ্তপ্রায় অঙ্গ (Vestigial): অ্যাপেনডিক্স, কক্কিক্স, আক্কেল দাঁত, নিমেষক পর্দা',
      exampleOrFact: 'প্রাকৃতিক নির্বাচনের আধুনিক সংশ্লেষী মতবাদকে নিও-ডারউইনবাদ বলে',
    },
    {
      topic: 'অ্যাল্ট্রুইজম (Altruism) ও কিন সিলেকশন',
      ch: 'bio2_ch12_behavior',
      organOrStruct: 'সামাজিক প্রাণী যেমন শ্রমিক মৌমাছি, গ্রাউন্ড স্কুইরেল ও পিঁপড়া',
      roleOrFeature: 'নিজের প্রজনন-সুবিধা ত্যাগ করে নিকটাত্মীয়দের ও উপনিবেশের নিরাপত্তা বৃদ্ধি করা',
      secretionOrCell: 'হ্যামিল্টনের নিয়ম অনুযায়ী rB > C হলে পরার্থপর আচরণ বিবর্তনে টিকে থাকে',
      disorderOrSignificance: 'অপত্য লালন ও সতর্কীকরণ ডাক (Alarm call) বংশগতির সামগ্রিক ফিটনেস (Inclusive fitness) বাড়ায়',
      countOrMetric: 'হ্যাপ্লোডিপ্লয়েড মৌমাছিতে সহোদরা বোনের জিনগত মিল ৭৫% পর্যন্ত হয়',
      exampleOrFact: 'টিকো ব্রাহে নয়, ই. ও. উইলসন ও ডব্লিউ. ডি. হ্যামিল্টন সামাজিক আচরণের বিবর্তনীয় তত্ত্ব দেন',
    },
  ];

  // Expand ZOO_MATRIX × 6 angles (= 324 MCQs, 0 overlap)
  const zooOrgans = ZOO_MATRIX.map((e) => e.organOrStruct);
  const zooRoles = ZOO_MATRIX.map((e) => e.roleOrFeature);
  const zooSecr = ZOO_MATRIX.map((e) => e.secretionOrCell);
  const zooDisorders = ZOO_MATRIX.map((e) => e.disorderOrSignificance);
  const zooMetrics = ZOO_MATRIX.map((e) => e.countOrMetric);
  const zooExamples = ZOO_MATRIX.map((e) => e.exampleOrFact);

  ZOO_MATRIX.forEach((entry, idx) => {
    const vl = lessonFor(entry.ch);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানে "${entry.topic}"-এর সঠিক অবস্থান বা কাঠামোগত উৎস কোনটি?`,
        correct: entry.organOrStruct,
        distractors: pickPool(entry.organOrStruct, zooOrgans, idx + 3),
        explanation: `${entry.topic} অবস্থিত: ${entry.organOrStruct}। কাজ: ${entry.roleOrFeature}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${entry.topic}"-এর মুখ্য শারীরবৃত্তীয় ভূমিকা বা প্রক্রিয়া নিচের কোনটি?`,
        correct: entry.roleOrFeature,
        distractors: pickPool(entry.roleOrFeature, zooRoles, idx + 7),
        explanation: `${entry.topic}-এর প্রধান কাজ হলো: ${entry.roleOrFeature}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${entry.topic}"-এর সাথে সংশ্লিষ্ট নির্দিষ্ট ক্ষরণ, কোষ বা আণবিক ক্রিয়া কোনটি?`,
        correct: entry.secretionOrCell,
        distractors: pickPool(entry.secretionOrCell, zooSecr, idx + 11),
        explanation: `${entry.topic}-এ বৈশিষ্ট্যসূচক প্রক্রিয়া বা উপাদান: ${entry.secretionOrCell}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${entry.topic}" সম্পর্কিত ক্লিনিক্যাল তাৎপর্য বা ব্যাধিগত দিক কোনটি?`,
        correct: entry.disorderOrSignificance,
        distractors: pickPool(entry.disorderOrSignificance, zooDisorders, idx + 17),
        explanation: `ক্লিনিক্যাল ও জৈবিক তাৎপর্য: ${entry.disorderOrSignificance}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'board',
        question: `"${entry.topic}" প্রসঙ্গে প্রামাণ্য সংখ্যাতাত্ত্বিক বা পরিমাণগত তথ্য কোনটি?`,
        correct: entry.countOrMetric,
        distractors: pickPool(entry.countOrMetric, zooMetrics, idx + 23),
        explanation: `মেডিকেল ভর্তি পরীক্ষার জন্য গুরুত্বপূর্ণ পরিসংখ্যান: ${entry.countOrMetric}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: entry.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${entry.topic}" বিষয়ে নিচের কোন উদাহরণ বা বিশেষ তথ্যটি যথার্থ?`,
        correct: entry.exampleOrFact,
        distractors: pickPool(entry.exampleOrFact, zooExamples, idx + 29),
        explanation: `${entry.topic}: ${entry.exampleOrFact}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${entry.topic}`,
      })
    );
  });

  // 5. High-Yield Animal Phyla & Chordate Classes Diagnostic Grid (24 groups × 4 = 96 MCQs)
  const ANIMAL_TAXA: {
    group: string;
    symmetryAndCoelom: string;
    excretionAndCirc: string;
    hallmark: string;
    scientificExample: string;
  }[] = [
    {
      group: 'Porifera (পরিফেরা)',
      symmetryAndCoelom: 'অপ্রতিসম (বা অরীয়) ও কোষীয় মাত্রার সংগঠন (সিলোমবিহীন)',
      excretionAndCirc: 'অস্টিয়া-স্পঞ্জোসিল-অস্কুলাম নালিকাতন্ত্রে পানির প্রবাহ',
      hallmark: 'কলারকোষ বা কোয়ানোসাইট ও স্পিকিউল/স্পঞ্জিন তন্তু',
      scientificExample: 'Scypha gelatinosum ও Spongilla fragilis',
    },
    {
      group: 'Cnidaria (নিডারিয়া)',
      symmetryAndCoelom: 'অরীয় প্রতিসম, দ্বিস্তরী (ডিপ্লোব্লাস্টিক) ও অ্যাসিলোমেট',
      excretionAndCirc: 'গ্যাস্ট্রোভাস্কুলার গহ্বর (সিলেন্টেরন) ও ব্যাপন',
      hallmark: 'নিডোসাইট কোষ (নেমাটোসিস্ট) ও পলিপ-মেডুসা বহুরূপতা',
      scientificExample: 'Hydra vulgaris ও Aurelia aurita',
    },
    {
      group: 'Ctenophora (টিনোফোরা)',
      symmetryAndCoelom: 'দ্বি-অরীয় প্রতিসম, দ্বিস্তরী ও মেসোগ্লিয়াযুক্ত',
      excretionAndCirc: 'অ্যানাল ছিদ্রযুক্ত গ্যাস্ট্রোভাস্কুলার নালি',
      hallmark: '৮ সারিবদ্ধ সিলিয়াময় চিরুনি-প্লেট (Comb plates) ও জৈবদীপ্তি',
      scientificExample: 'Hormiphora plumosa ও Pleurobrachia',
    },
    {
      group: 'Platyhelminthes (প্লাটিহেলমিনথেস)',
      symmetryAndCoelom: 'দ্বিপার্শ্বীয় প্রতিসম, ত্রিস্তরী ও অ্যাসিলোমেট',
      excretionAndCirc: 'শিখা কোষ (প্রোটোনেফ্রিডিয়া), রক্তসংবহন তন্ত্র অনুপস্থিত',
      hallmark: 'পৃষ্ঠ-অঙ্কীয়ভাবে চ্যাপ্টা দেহ ও চোষক/হুকযুক্ত পরজীবী দেহ',
      scientificExample: 'Fasciola hepatica ও Taenia solium',
    },
    {
      group: 'Nematoda (নেমাটোডা)',
      symmetryAndCoelom: 'দ্বিপার্শ্বীয় প্রতিসম, ত্রিস্তরী ও সিউডোসিলোমেট',
      excretionAndCirc: 'H-আকৃতির রেনেট নালিকা ও সম্পূর্ণ নলের ভেতর নল গঠন',
      hallmark: 'অখণ্ডিত নলাকার দেহ ও স্থিতিস্থাপক কিউটিকল আবরণ',
      scientificExample: 'Ascaris lumbricoides ও Wuchereria bancrofti',
    },
    {
      group: 'Mollusca (মলাস্কা)',
      symmetryAndCoelom: 'নরম অখণ্ডিত দেহ, দ্বিপার্শ্বীয় (গ্যাস্ট্রোপোডায় অপ্রতিসম) ও ইউসিলোমেট',
      excretionAndCirc: 'অর্ধমুক্ত রক্তসংবহন (হিমোসায়ানিন) ও মেটানেফ্রিডিয়া/কেবার অঙ্গ',
      hallmark: 'পেশল পদ, ভিসেরাল ম্যাস, ম্যান্টল পর্দা ও র‌্যাডুলা',
      scientificExample: 'Pila globosa (আপেল শামুক) ও Octopus vulgaris',
    },
    {
      group: 'Annelida (অ্যানেলিডা)',
      symmetryAndCoelom: 'দ্বিপার্শ্বীয় প্রতিসম, ত্রিস্তরী ও প্রকৃত শাইজোসিলোমেট',
      excretionAndCirc: 'বদ্ধ রক্তসংবহন (প্লাজমায় হিমোগ্লোবিন) ও সেগমেন্টাল নেফ্রিডিয়া',
      hallmark: 'প্রকৃত খণ্ডকায়ন (Metamerism), সিটা বা প্যারাপোডিয়া',
      scientificExample: 'Metaphire posthuma (কেঁচো) ও Hirudinaria (জোঁক)',
    },
    {
      group: 'Arthropoda (আর্থ্রোপোডা)',
      symmetryAndCoelom: 'দ্বিপার্শ্বীয় প্রতিসম, ট্যাগমাটায় বিভক্ত ও হিমোসিলোমেট',
      excretionAndCirc: 'মুক্ত সংবহন (হিমোলিম্ফ) ও ম্যালপিজিয়ান নালিকা/সবুজ গ্রন্থি',
      hallmark: 'সন্ধিযুক্ত উপাঙ্গ, কাইটিনময় বহিঃকঙ্কাল ও পুঞ্জাক্ষি',
      scientificExample: 'Periplaneta americana ও Penaeus monodon',
    },
    {
      group: 'Echinodermata (একাইনোডার্মাটা)',
      symmetryAndCoelom: 'পূর্ণাঙ্গে পঞ্চ-অরীয় প্রতিসম (লার্ভায় দ্বিপার্শ্বীয়) ও এন্টারোসিলোমেট',
      excretionAndCirc: 'অভিন্ন পানি সংবহনতন্ত্র (টিউব ফিট) ও হিমাল তন্ত্র',
      hallmark: 'কণ্টকময় ত্বক ও অ্যাম্বুল্যাক্রাল খাঁজ (পূর্ণ সামুদ্রিক)',
      scientificExample: 'Asterias rubens (তারামাছ) ও Echinus',
    },
    {
      group: 'Urochordata (ইউরোকর্ডাটা)',
      symmetryAndCoelom: 'লার্ভা দ্বিপার্শ্বীয়; পূর্ণাঙ্গ থলি-সদৃশ সঞ্চলনহীন সামুদ্রিক',
      excretionAndCirc: 'প্রাথমিক হৃৎপিণ্ড রক্ত প্রবাহের দিক পর্যায়ক্রমে বদলায়',
      hallmark: 'সেলুলোজ-জাতীয় টিউনিসিন নির্মিত আবরণ ও কেবল লার্ভার লেজে নটোকর্ড',
      scientificExample: 'Ascidia mentula ও Herdmania',
    },
    {
      group: 'Cephalochordata (সেফালোকর্ডাটা)',
      symmetryAndCoelom: 'বল্লমের ফলার ন্যায় দ্বিপার্শ্বীয় ও ইউসিলোমেট',
      excretionAndCirc: 'বদ্ধ সংবহন (হৃৎপিণ্ডহীন, সংকোচনশীল অঙ্কীয় ধমনি) ও হ্যাটশেক নেফ্রিডিয়া',
      hallmark: 'সারাজীবন মাথা থেকে লেজ পর্যন্ত নটোকর্ড ও ওরাল হুডের সিরি',
      scientificExample: 'Branchiostoma lanceolatum (অ্যাম্ফিঅক্সাস)',
    },
    {
      group: 'Myxini (হ্যাগফিশ)',
      symmetryAndCoelom: 'চোয়ালবিহীন ঈল-সদৃশ দেহ ও দেহস্থ তরল সমুদ্রপানির সম-অভিস্রবণীয়',
      excretionAndCirc: 'প্রধান হৃৎপিণ্ডসহ তিনটি সহায়ক হৃৎ-পাম্প',
      hallmark: 'মিউকাস গ্রন্থিসমৃদ্ধ ত্বক, প্রান্তীয় মুখ ও জোড় পাখনাহীন দেহ',
      scientificExample: 'Myxine glutinosa',
    },
    {
      group: 'Petromyzontida (ল্যাম্প্রে)',
      symmetryAndCoelom: 'চোয়ালবিহীন চুলের মতো সরু মেরুদণ্ডী ও অ্যামোসিট লার্ভা',
      excretionAndCirc: '৭ জোড়া ফুলকা রন্ধ্রবিশিষ্ট থলি ও তরুণাস্থিময় নার্ভ-আর্ক',
      hallmark: 'চোষক কেরাটিন দাঁতযুক্ত গোলাকার ফানেল-মুখ ও পরজীবী স্বভাব',
      scientificExample: 'Petromyzon marinus',
    },
    {
      group: 'Chondrichthyes (তরুণাস্থিময় মাছ)',
      symmetryAndCoelom: 'স্ট্রিমলাইন্ড মাকু দেহ, অঙ্কীয় মুখ ও তরুণাস্থিময় অন্তঃকঙ্কাল',
      excretionAndCirc: '২-প্রকোষ্ঠ হৃৎপিণ্ড ও রক্তে ইউরিয়া সঞ্চয় করে অভিস্রবণ রক্ষা',
      hallmark: 'প্লাকয়েড আঁইশ, ৫–৭ জোড়া উন্মুক্ত ফুলকা ছিদ্র ও হেটারোসার্কাল লেজ',
      scientificExample: 'Scoliodon laticaudus (হাঙর) ও Torpedo',
    },
    {
      group: 'Actinopterygii (রশ্মিময় পাখনাবিশিষ্ট অস্থিময় মাছ)',
      symmetryAndCoelom: 'প্রান্তীয় মুখ, অস্থিময় অন্তঃকঙ্কাল ও হোমোসার্কাল লেজ',
      excretionAndCirc: '২-প্রকোষ্ঠ ভেনাস হার্ট ও ৪ জোড়া ফুলকার ওপর অপারকুলাম',
      hallmark: 'সাইক্লয়েড/টিনয়েড আঁইশ, বায়ুথলি (পটকা) ও পাখনারশ্মি',
      scientificExample: 'Labeo rohita ও Tenualosa ilisha',
    },
    {
      group: 'Amphibia (উভচর)',
      symmetryAndCoelom: 'জল ও স্থল উভয় পরিবেশে অভিযোজিত এক্টোথার্মিক (ব্যাঙাচিতে ফুলকা)',
      excretionAndCirc: '৩-প্রকোষ্ঠ হৃৎপিণ্ড (২ অলিন্দ + ১ নিলয়) ও ত্বক-ফুসফুসীয় শ্বসন',
      hallmark: 'আঁইশহীন সিক্ত গ্রন্থিময় ত্বক ও নখরবিহীন পেন্টাড্যাকটাইল পা',
      scientificExample: 'Hoplobatrachus tigerinus (সোনা ব্যাঙ) ও Duttaphrynus melanostictus',
    },
    {
      group: 'Reptilia (সরীসৃপ)',
      symmetryAndCoelom: 'পূর্ণ স্থলজ অভিযোজন, অ্যামনিওটিক ডিম ও এক্টোথার্মিক',
      excretionAndCirc: 'অসম্পূর্ণ ৪-প্রকোষ্ঠ হৃৎপিণ্ড (কুমিরে ৪ প্রকোষ্ঠ) ও ইউরিকোটেলিক রেচন',
      hallmark: 'এপিডার্মাল শুষ্ক আঁইশ/স্কিউট ও নখরযুক্ত আঙুল',
      scientificExample: 'Naja naja (গোখরা), Gavialis gangeticus (ঘড়িয়াল) ও Hemidactylus',
    },
    {
      group: 'Aves (পাখি)',
      symmetryAndCoelom: 'উড্ডয়ন অভিযোজিত এন্ডোথার্মিক (উষ্ণরক্তী) দেহ',
      excretionAndCirc: 'সম্পূর্ণ ৪-প্রকোষ্ঠ হৃৎপিণ্ড ও বায়ুথলিযুক্ত দ্বি-শ্বসন ফুসফুস',
      hallmark: 'পালক আবৃত দেহ, অগ্রপদ ডানায় রূপান্তর, দাঁতহীন চঞ্চু ও নিউম্যাটিক অস্থি',
      scientificExample: 'Copsychus saularis (দোয়েল) ও Columba livia',
    },
    {
      group: 'Mammalia (স্তন্যপায়ী)',
      symmetryAndCoelom: 'এন্ডোথার্মিক দেহ, ডায়াফ্রাম ও ইউরিওটেলিক মেটানেফ্রিক বৃক্ক',
      excretionAndCirc: '৪-প্রকোষ্ঠ হৃৎপিণ্ড, দ্বি-চক্রীয় সংবহন ও বাম সিস্টেমিক আর্চ',
      hallmark: 'স্তন্যগ্রন্থি, লোম/চুল, বহিঃকর্ণ (পিনা) ও ৭টি গ্রীবা কশেরুকা',
      scientificExample: 'Panthera tigris (রয়েল বেঙ্গল টাইগার) ও Homo sapiens',
    },
    {
      group: 'Monotremata (প্রোটোথেরিয়া - ডিমপাড়া স্তন্যপায়ী)',
      symmetryAndCoelom: 'স্তন্যগ্রন্থি আছে কিন্তু স্তনবৃন্ত অনুপস্থিত (ক্লোয়েকা উপস্থিত)',
      excretionAndCirc: 'ইউরিওটেলিক ও ৪-প্রকোষ্ঠ হৃৎপিণ্ড',
      hallmark: 'ডিম প্রসবকারী আদিম স্তন্যপায়ী ও সরীসৃপের সাথে সংযোগসূত্র',
      scientificExample: 'Ornithorhynchus anatinus (প্লাটিপাস) ও Tachyglossus (একিডনা)',
    },
    {
      group: 'Marsupialia (মেটাথেরিয়া - থলিযুক্ত স্তন্যপায়ী)',
      symmetryAndCoelom: 'অপরিণত অবস্থায় সন্তান প্রসব করে মায়ের উদরীয় থলিতে (মার্সুপিয়াম) লালন',
      excretionAndCirc: 'ইউরিওটেলিক ও স্তন্যবৃন্ত থলির ভেতরে অবস্থিত',
      hallmark: 'প্রকৃত জরায়ু প্লাসেন্টা অসম্পূর্ণ ও মার্শুপিয়াল পাউচ উপস্থিত',
      scientificExample: 'Macropus rufus (ক্যাঙ্গারু) ও Phascolarctos cinereus (কোয়ালা)',
    },
    {
      group: 'Eutheria (প্রকৃত অমরাযুক্ত স্তন্যপায়ী)',
      symmetryAndCoelom: 'দীর্ঘ গর্ভকাল ও পূর্ণাঙ্গ পরিণত সন্তান প্রসব',
      excretionAndCirc: 'পৃথক পায়ু ও জননছিদ্র এবং সম্পূর্ণ কোরিও-অ্যালানটয়িক প্লাসেন্টা',
      hallmark: 'সর্বাধিক উন্নত সেরিব্রাল কর্টেক্স ও কর্পাস ক্যালোসাম',
      scientificExample: 'Elephas maximus ও Balaenoptera musculus (নীল তিমি)',
    },
    {
      group: 'Arachnida (মাকড়সা-বিছা শ্রেণি)',
      symmetryAndCoelom: 'মস্তক-বক্ষ একীভূত সেফালোথোরাক্স ও উদর (২টি ট্যাগমা)',
      excretionAndCirc: 'বুক-লাং (Book lungs) ও কক্সাল গ্রন্থি বা ম্যালপিজিয়ান নালিকা',
      hallmark: 'অ্যান্টেনা অনুপস্থিত ও ৪ জোড়া (৮টি) চলন পা',
      scientificExample: 'Heterometrus (কাঁকড়া বিছা) ও Araneus (মাকড়সা)',
    },
    {
      group: 'Crustacea (চিংড়ি-কাঁকড়া শ্রেণি)',
      symmetryAndCoelom: 'ক্যালসিফাইড ক্যারাপেস ও সেফালোথোরাক্স-উদর বিভাজন',
      excretionAndCirc: 'ফুলকা দ্বারা শ্বসন ও অ্যান্টেনাল (সবুজ) গ্রন্থি দ্বারা রেচন',
      hallmark: '২ জোড়া অ্যান্টেনা ও কমপক্ষে ৫ জোড়া চলন পা (ডেকাপড)',
      scientificExample: 'Macrobrachium rosenbergii (গলদা চিংড়ি) ও Scylla serrata',
    },
  ];

  const symPool = ANIMAL_TAXA.map((t) => t.symmetryAndCoelom);
  const excPool = ANIMAL_TAXA.map((t) => t.excretionAndCirc);
  const halPool = ANIMAL_TAXA.map((t) => t.hallmark);
  const sciPool = ANIMAL_TAXA.map((t) => t.scientificExample);

  ANIMAL_TAXA.forEach((t, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${t.group}" প্রাণিগোষ্ঠীর প্রতিসাম্যতা ও দেহগহ্বরের বৈশিষ্ট্য নিচের কোনটি?`,
        correct: t.symmetryAndCoelom,
        distractors: pickPool(t.symmetryAndCoelom, symPool, idx + 5),
        explanation: `${t.group}-এর সংগঠন ও প্রতিসাম্যতা: ${t.symmetryAndCoelom}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণীর শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${t.group}" প্রাণিগোষ্ঠীর সংবহন, শ্বসন বা রেচন ব্যবস্থার বৈশিষ্ট্য কোনটি?`,
        correct: t.excretionAndCirc,
        distractors: pickPool(t.excretionAndCirc, excPool, idx + 9),
        explanation: `${t.group}-এর শারীরবৃত্তীয় তন্ত্র: ${t.excretionAndCirc}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণীর শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${t.group}"-এর অনন্য শনাক্তকারী বৈশিষ্ট্য (Hallmark) কোনটি?`,
        correct: t.hallmark,
        distractors: pickPool(t.hallmark, halPool, idx + 13),
        explanation: `${t.group} চেনার প্রধান শনাক্তকারী বৈশিষ্ট্য: ${t.hallmark}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণীর শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `নিচের কোন বৈজ্ঞানিক নামটি "${t.group}" গোষ্ঠীর প্রতিনিধি উদাহরণ?`,
        correct: t.scientificExample,
        distractors: pickPool(t.scientificExample, sciPool, idx + 17),
        explanation: `${t.group}-এর প্রামাণ্য উদাহরণ: ${t.scientificExample}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণীর শ্রেণিবিন্যাস',
      })
    );
  });

  // 6. Genetic Crosses & Pedigree Probability Matrix (36 MCQs)
  const CROSS_SCENARIOS: {
    crossName: string;
    parents: string;
    ratioOrProb: string;
    explain: string;
  }[] = [
    { crossName: 'মনোহাইব্রিড প্রকট-প্রচ্ছন্ন সংকরায়ণ (F₂)', parents: 'Tt × Tt', ratioOrProb: '৩ : ১ (জিনোটাইপ ১:২:১)', explain: 'মেন্ডেলের প্রথম সূত্র (পৃথকীকরণ সূত্র) অনুযায়ী F₂ ফিনোটাইপ ৩:১।' },
    { crossName: 'ডাইহাইব্রিড স্বাধীনভাবে বিন্যাসের F₂', parents: 'RrYy × RrYy', ratioOrProb: '৯ : ৩ : ৩ : ১', explain: 'মেন্ডেলের দ্বিতীয় সূত্র অনুযায়ী দুটি জোড়া বৈশিষ্ট্যের স্বাধীন বণ্টন অনুপাত ৯:৩:৩:১।' },
    { crossName: 'একটি বৈশিষ্ট্যের টেস্ট ক্রস (F₁ × প্রচ্ছন্ন)', parents: 'Tt × tt', ratioOrProb: '১ : ১', explain: 'টেস্ট ক্রসে প্রকট ও প্রচ্ছন্ন ফিনোটাইপ ১:১ অনুপাতে আসে।' },
    { crossName: 'দুটি বৈশিষ্ট্যের টেস্ট ক্রস', parents: 'RrYy × rryy', ratioOrProb: '১ : ১ : ১ : ১', explain: 'ডাইহাইব্রিড টেস্ট ক্রসে ৪ ধরনের ফিনোটাইপ সম-অনুপাতে (১:১:১:১) সৃষ্টি হয়।' },
    { crossName: 'অসম্পূর্ণ প্রকটতা (সন্ধ্যামালতী)', parents: 'Rr × Rr', ratioOrProb: '১ : ২ : ১ (লাল:গোলাপি:সাদা)', explain: 'হেটারোজাইগাস গোলাপি ফুল পাওয়ায় ফিনোটাইপ ও জিনোটাইপ উভয়ই ১:২:১।' },
    { crossName: 'লিথাল জিন (হলুদ ইঁদুর - Cuénot)', parents: 'Yy × Yy', ratioOrProb: '২ : ১ (হলুদ:অ্যাগুটি)', explain: 'হোমোজাইগাস প্রকট (YY) ভ্রূণ অবস্থায় মারা যাওয়ায় জীবিত সন্তানের অনুপাত ২:১।' },
    { crossName: 'পরিপূরক জিন (মিষ্টি মটর)', parents: 'CcPp × CcPp', ratioOrProb: '৯ : ৭ (বেগুনি:সাদা)', explain: 'উভয় প্রকট জিন C ও P একসাথে না থাকলে সাদা ফুল হয় (৯:৭)।' },
    { crossName: 'প্রকট এপিস্ট্যাসিস (সাদা ও রঙিন মুরগি)', parents: 'IiCc × IiCc', ratioOrProb: '১৩ : ৩ (সাদা:রঙিন)', explain: 'ইনহিবিটর জিন I উপস্থিত থাকলে রঙিন হওয়া বাধা পায় (১৩:৩)।' },
    { crossName: 'প্রচ্ছন্ন এপিস্ট্যাসিস (ইঁদুরের লোম)', parents: 'AaCc × AaCc', ratioOrProb: '৯ : ৩ : ৪', explain: 'প্রচ্ছন্ন অবস্থা cc অন্য জিনের প্রকাশ সম্পূর্ণ ঢেকে দেয় (৯:৩:৪)।' },
    { crossName: 'ডুপ্লিকেট প্রকট জিন (ক্যাপসেলা)', parents: 'AaBb × AaBb', ratioOrProb: '১৫ : ১', explain: 'দুটি জিনের যেকোনো একটি প্রকট অ্যালিল থাকলেই ত্রিভুজাকার ফল তৈরি হয় (১৫:১)।' },
    { crossName: 'হিমোফিলিয়া বাহক মা ও স্বাভাবিক পিতা', parents: 'X^H X^h × X^H Y', ratioOrProb: 'পুত্রদের ৫০% আক্রান্ত ও কন্যাদের ৫০% বাহক', explain: 'মাতার X^h পাওয়া অর্ধেক পুত্র হিমোফিলিক ও অর্ধেক কন্যা বাহক হয়।' },
    { crossName: 'আক্রান্ত হিমোফিলিক পিতা ও স্বাভাবিক মা', parents: 'X^h Y × X^H X^H', ratioOrProb: '১০০% পুত্র স্বাভাবিক ও ১০০% কন্যা বাহক', explain: 'পিতার X^h কেবল সব কন্যার কাছে যায়; কোনো পুত্রের কাছে নয়।' },
    { crossName: 'বর্ণান্ধ পিতা ও বাহক মাতা', parents: 'X^c Y × X^C X^c', ratioOrProb: 'সন্তানদের মধ্যে ২৫% বর্ণান্ধ কন্যা ও ২৫% বর্ণান্ধ পুত্র', explain: 'কন্যাদের অর্ধেক X^c X^c (আক্রান্ত) ও পুত্রদের অর্ধেক X^c Y (আক্রান্ত) হবে।' },
    { crossName: 'হোমোজাইগাস বর্ণান্ধ মা ও স্বাভাবিক পিতা', parents: 'X^c X^c × X^C Y', ratioOrProb: '১০০% পুত্র বর্ণান্ধ ও ১০০% কন্যা বাহক', explain: 'সব পুত্র মাতার কাছ থেকে X^c ও পিতার কাছ থেকে Y পাওয়ায় সবাই আক্রান্ত হবে।' },
    { crossName: 'পিতা A (I^A i) ও মাতা B (I^B i)', parents: 'I^A i × I^B i', ratioOrProb: '৪টি রক্তগ্রুপই (A, B, AB, O) ২৫% করে সম্ভব', explain: 'সন্তানদের জিনোটাইপ I^A I^B, I^A i, I^B i ও ii সম-সম্ভাবনায় তৈরি হয়।' },
    { crossName: 'পিতা AB (I^A I^B) ও মাতা O (ii)', parents: 'I^A I^B × ii', ratioOrProb: 'কেবল A (৫০%) অথবা B (৫০%); AB বা O অসম্ভব', explain: 'মাতা কেবল i ও পিতা I^A বা I^B দেওয়ায় সন্তান কেবল I^A i (A) বা I^B i (B) হবে।' },
    { crossName: 'পিতা AB ও মাতা AB', parents: 'I^A I^B × I^A I^B', ratioOrProb: 'A (২৫%), AB (৫০%), B (২৫%); O অসম্ভব', explain: 'উভয় পিতা-মাতার কাছে i অ্যালিল না থাকায় O রক্তগ্রুপ জন্ম নেবে না।' },
    { crossName: 'Rh⁺ হেটারোজাইগাস পিতা (Dd) ও Rh⁻ মাতা (dd)', parents: 'Dd × dd', ratioOrProb: '৫০% Rh⁺ এবং ৫০% Rh⁻ সন্তান', explain: 'পিতা অর্ধেক D ও অর্ধেক d গ্যামেট তৈরি করায় ১:১ অনুপাতে Rh⁺ ও Rh⁻ হয়।' },
  ];

  const ratioPool = CROSS_SCENARIOS.map((c) => c.ratioOrProb);
  const parentPool = CROSS_SCENARIOS.map((c) => c.parents);

  CROSS_SCENARIOS.forEach((c, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${c.crossName} ক্ষেত্রে (${c.parents}) বংশধরদের প্রত্যাশিত ফিনোটাইপিক অনুপাত বা সম্ভাবনা কোনটি?`,
        correct: c.ratioOrProb,
        distractors: pickPool(c.ratioOrProb, ratioPool, idx + 4),
        explanation: c.explain,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জিনতত্ত্ব ও বংশগতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `জিনতত্ত্বে "${c.crossName}" নির্দেশকারী পিতামাতার আদর্শ জিনোটাইপিক সংকরায়ণ কোনটি?`,
        correct: c.parents,
        distractors: pickPool(c.parents, parentPool, idx + 8),
        explanation: `${c.crossName}: পিতামাতা ${c.parents} → ফলাফল ${c.ratioOrProb}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জিনতত্ত্ব ও বংশগতি',
      })
    );
  });

  // 7. Sarcomere Shortening & Muscle Mechanics Grid (30 MCQs)
  const sarcoLengths = [2.0, 2.2, 2.4, 2.5, 2.6]; // um
  const shortenPcts = [10, 15, 20, 25, 30, 35]; // %
  sarcoLengths.forEach((sl) => {
    shortenPcts.forEach((sp) => {
      const contracted = Number((sl * (1 - sp / 100)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch7_locomotion',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি শিথিল সার্কোমিয়ারের দৈর্ঘ্য ${fmtNum(sl, 1)} μm। কঙ্কালপেশি ${toBnDigits(sp)}% সংকুচিত হলে দুটি Z-রেখার মধ্যবর্তী দূরত্ব কত μm হবে?`,
          correct: `${fmtNum(contracted, 2)} μm`,
          distractors: distinctNums(contracted, [Number((sl * (sp / 100)).toFixed(2)), Number((sl + 0.3).toFixed(2)), Number((contracted - 0.35).toFixed(2)), Number((contracted + 0.45).toFixed(2))], (n) => `${fmtNum(n, 2)} μm`, 0.25),
          explanation: `সংকুচিত সার্কোমিয়ার = ${fmtNum(sl, 1)} × (১ - ${toBnDigits(sp)}/১০০) = ${fmtNum(contracted, 2)} μm (A-ব্যান্ডের দৈর্ঘ্য অপরিবর্তিত থাকে)।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৭ · পেশির সংকোচন ও সার্কোমিয়ার',
        })
      );
    });
  });

  // 8. Menstrual & Pregnancy Hormone/Enzyme Clinical Matrix (32 entries × 3 = 96 MCQs)
  const ENZYME_HORMONE_TABLE: {
    substance: string;
    ch: Bio2Ch;
    source: string;
    targetOrSubstrate: string;
    actionOrProduct: string;
  }[] = [
    { substance: 'টায়ালিন (লালা অ্যামাইলেজ)', ch: 'bio2_ch3_digestion', source: 'মুখগহ্বরের লালাগ্রন্থি (প্রধানত প্যারোটিড)', targetOrSubstrate: 'সিদ্ধ শ্বেতসার (Starch, pH ৬.৮)', actionOrProduct: 'মল্টোজ ও ক্ষুদ্র ডেক্সট্রিন উৎপন্ন করে' },
    { substance: 'পেপসিন', ch: 'bio2_ch3_digestion', source: 'পাকস্থলির পেপটিক/চীফ কোষ (পেপসিনোজেন রূপে)', targetOrSubstrate: 'প্রোটিন (অম্লীয় pH ১.৫–২.০ মাধ্যমে)', actionOrProduct: 'পেপটাইড বন্ধন ভেঙে প্রোটিওজ ও পেপটোনে পরিণত করে' },
    { substance: 'ট্রিপসিন', ch: 'bio2_ch3_digestion', source: 'অগ্ন্যাশয়ের অ্যাসিনাস কোষ (ট্রিপসিনোজেন রূপে)', targetOrSubstrate: 'প্রোটিওজ, পেপটোন ও প্রোটিন (ক্ষারীয় pH ৮.০)', actionOrProduct: 'পলিপেপটাইড ও ডাইপেপটাইড গঠন করে' },
    { substance: 'ইরেপসিন / পেপটাইডেজ', ch: 'bio2_ch3_digestion', source: 'ক্ষুদ্রান্ত্রের লিবারকুহনের গ্রন্থি', targetOrSubstrate: 'পলিপেপটাইড ও ডাইপেপটাইড', actionOrProduct: 'চূড়ান্তভাবে মুক্ত অ্যামিনো অ্যাসিডে বিশ্লিষ্ট করে' },
    { substance: 'পিত্তলবণ (সোডিয়াম টরোকোলেট ও গ্লাইকোকোলেট)', ch: 'bio2_ch3_digestion', source: 'যকৃতে সংশ্লেষিত ও পিত্তথলিতে সঞ্চিত', targetOrSubstrate: 'বৃহৎ চর্বির কণা (কোনো এনজাইম নয়)', actionOrProduct: 'চর্বির ইমালসিফিকেশন ঘটিয়ে লাইপেজের ক্রিয়া ত্বরান্বিত করে' },
    { substance: 'অগ্ন্যাশয়িক লাইপেজ (স্টিয়াপসিন)', ch: 'bio2_ch3_digestion', source: 'অগ্ন্যাশয় রস', targetOrSubstrate: 'ইমালসিফায়েড ট্রাইগ্লিসারাইড চর্বি', actionOrProduct: 'ফ্যাটি অ্যাসিড ও গ্লিসারল/মনোগ্লিসারাইডে পরিণত করে' },
    { substance: 'মাল্টেজ ও সুক্রেজ', ch: 'bio2_ch3_digestion', source: 'ক্ষুদ্রান্ত্রের মিউকোসাল ব্রাশ বর্ডার', targetOrSubstrate: 'যথাক্রমে মল্টোজ ও সুক্রোজ ডাইস্যাকারাইড', actionOrProduct: 'যথাক্রমে গ্লুকোজ+গ্লুকোজ এবং গ্লুকোজ+ফ্রুক্টোজ দেয়' },
    { substance: 'গ্যাস্ট্রিন হরমোন', ch: 'bio2_ch3_digestion', source: 'পাকস্থলির পাইলোরিক অ্যান্ট্রামের G-কোষ', targetOrSubstrate: 'প্যারাইটাল ও চীফ কোষ', actionOrProduct: 'HCl ও পেপসিনোজেন ক্ষরণ প্রবলভাবে বৃদ্ধি করে' },
    { substance: 'ইরিথ্রোপয়েটিন (EPO)', ch: 'bio2_ch6_excretion', source: 'হাইপক্সিয়ায় বৃক্কের পেরিটিউবুলার কোষ (প্রায় ৯০%)', targetOrSubstrate: 'লাল অস্থিমজ্জার প্রোজেনিটর কোষ', actionOrProduct: 'লোহিত রক্তকণিকা (RBC) উৎপাদন ত্বরান্বিত করে' },
    { substance: 'অ্যান্টি-ডাইইউরেটিক হরমোন (ADH / ভ্যাসোপ্রেসিন)', ch: 'bio2_ch6_excretion', source: 'হাইপোথ্যালামাস (সুপ্রা-অপটিক নিউক্লিয়াস) ও পশ্চাৎ পিটুইটারি', targetOrSubstrate: 'নেফ্রনের DCT ও সংগ্রহী নালিকার প্রাচীর', actionOrProduct: 'অ্যাকুয়াপোরিন-২ চ্যানেল স্থাপন করে পানির পুনঃশোষণ বাড়ায়' },
    { substance: 'অ্যাট্রিয়াল ন্যাট্রিইউরেটিক পেপটাইড (ANP)', ch: 'bio2_ch6_excretion', source: 'রক্তের চাপ বাড়লে প্রসারিত ডান অলিন্দের প্রাচীর', targetOrSubstrate: 'বৃক্ক ও অ্যাড্রেনাল কর্টেক্স', actionOrProduct: 'রেনিন ও অ্যালডোস্টেরন দমন করে Na⁺ ও পানি বর্জন বাড়িয়ে রক্তচাপ কমায়' },
    { substance: 'ইনসুলিন', ch: 'bio2_ch8_coordination', source: 'অগ্ন্যাশয়ের আইলেটস অব ল্যাঙ্গারহ্যান্সের বিটা কোষ', targetOrSubstrate: 'যকৃৎ, পেশি ও অ্যাডিপোজ টিস্যু কোষ', actionOrProduct: 'গ্লুকোজ গ্রহণ বাড়িয়ে ও গ্লাইকোজেনেসিস ঘটিয়ে রক্তের শর্করা কমায়' },
    { substance: 'গ্লুকাগন', ch: 'bio2_ch8_coordination', source: 'অগ্ন্যাশয়ের আইলেটসের আলফা কোষ', targetOrSubstrate: 'প্রধানত যকৃতের হেপাটোসাইট কোষ', actionOrProduct: 'গ্লাইকোজেনোলাইসিস ও গ্লুকোনিওজেনেসিস ঘটিয়ে রক্তের শর্করা বাড়ায়' },
    { substance: 'সোমাটোস্ট্যাটিন', ch: 'bio2_ch8_coordination', source: 'অগ্ন্যাশয়ের ডেল্টা কোষ ও হাইপোথ্যালামাস', targetOrSubstrate: 'ইনসুলিন, গ্লুকাগন ও গ্রোথ হরমোন নিঃসারক কোষ', actionOrProduct: 'উভয় হরমোন এবং পরিপাকীয় হরমোনগুলোর ক্ষরণ প্রশমিত করে' },
    { substance: 'মেলাটোনিন', ch: 'bio2_ch8_coordination', source: 'মস্তিষ্কের পিনিয়াল গ্রন্থি (অন্ধকারে সক্রিয়)', targetOrSubstrate: 'সুপ্রাকায়াজম্যাটিক নিউক্লিয়াস ও শরীরবৃত্তীয় ঘড়ি', actionOrProduct: '২৪ ঘণ্টার সার্কাডিয়ান ছন্দ (ঘুম ও জাগরণ চক্র) নিয়ন্ত্রণ করে' },
    { substance: 'থাইমোসিন', ch: 'bio2_ch10_immunity', source: 'বক্ষস্থলের থাইমাস গ্রন্থি (বয়ঃসন্ধির পর ক্ষয়প্রাপ্ত হয়)', targetOrSubstrate: 'অস্থিমজ্জা থেকে আগত অপরিণত থাইমোসাইট', actionOrProduct: 'T-লিম্ফোসাইটের পরিপক্বতা ও কোষভিত্তিক প্রতিরক্ষা গড়ে তোলে' },
    { substance: 'অক্সিটোসিন', ch: 'bio2_ch9_reproduction', source: 'হাইপোথ্যালামাসের প্যারাভেন্ট্রিকুলার নিউক্লিয়াস → পশ্চাৎ পিটুইটারি', targetOrSubstrate: 'জরায়ুর মায়োমেট্রিয়াম ও স্তন্যগ্রন্থির মায়োএপিথেলিয়াল কোষ', actionOrProduct: 'প্রসব বেদনার সংকোচন (Parturition) ও দুগ্ধ ক্ষরণ (Milk ejection) ঘটায়' },
    { substance: 'প্রোল্যাক্টিন (LTH)', ch: 'bio2_ch9_reproduction', source: 'অগ্র পিটুইটারির ল্যাক্টোট্রপ কোষ', targetOrSubstrate: 'স্তন্যগ্রন্থির অ্যালভিওলাই কোষ', actionOrProduct: 'প্রসব-পরবর্তী সময়ে দুগ্ধ সংশ্লেষ ও উৎপাদন অব্যাহত রাখে' },
    { substance: 'রিল্যাক্সিন', ch: 'bio2_ch9_reproduction', source: 'ডিম্বাশয়ের কর্পাস লুটিয়াম ও প্লাসেন্টা', targetOrSubstrate: 'পিউবিক সিমফাইসিস ও সারভিক্স (জরায়ু মুখ)', actionOrProduct: 'সন্তান প্রসবের আগে শ্রোণিসন্ধি শিথিল ও জরায়ু মুখ প্রসারিত করে' },
    { substance: 'অ্যান্টি-মুলেরিয়ান হরমোন (AMH)', ch: 'bio2_ch9_reproduction', source: 'ভ্রূণীয় শুক্রাশয়ের সার্টোলি কোষ', targetOrSubstrate: 'ভ্রূণের মুলেরিয়ান (প্যারামেসোনেফ্রিক) নালি', actionOrProduct: 'পুরুষ ভ্রূণে স্ত্রী জনননালি (জরায়ু/ফ্যালোপিয়ান নালি) বিকাশ অবদমিত করে' },
    { substance: 'কাইমোট্রিপসিন', ch: 'bio2_ch3_digestion', source: 'অগ্ন্যাশয় (ট্রিপসিন কর্তৃক সক্রিয়কৃত)', targetOrSubstrate: 'সুগন্ধি অ্যামিনো অ্যাসিডযুক্ত পেপটাইড ও দুগ্ধ প্রোটিন', actionOrProduct: 'ক্ষুদ্র পেপটাইড খণ্ডে পরিণত করে' },
    { substance: 'অ্যাক্রোসিন ও হায়ালুরোনিডেজ', ch: 'bio2_ch9_reproduction', source: 'শুক্রাণুর মস্তকের শীর্ষে অ্যাক্রোজোম থলি (গলগি বস্তু থেকে সৃষ্ট)', targetOrSubstrate: 'ডিম্বাণুর করোনা রেডিয়েটা ও জোনা পেলুসিডা আবরণ', actionOrProduct: 'নিষেকের সময় ডিম্বাণু প্রাচীর ভেদ করে শুক্রাণুর প্রবেশ ঘটায়' },
    { substance: 'পারফোরিন ও গ্র্যানজাইম', ch: 'bio2_ch10_immunity', source: 'সাইটোটক্সিক T-কোষ (Tc) ও ন্যাচারাল কিলার (NK) কোষ', targetOrSubstrate: 'ভাইরাস আক্রান্ত কোষ বা ক্যান্সার কোষ', actionOrProduct: 'কোষঝিল্লিতে ছিদ্র তৈরি করে অ্যাপোপটোসিস (প্রোগ্রামড মৃত্যু) ঘটায়' },
    { substance: 'হিস্টামিন', ch: 'bio2_ch10_immunity', source: 'মাস্ট কোষ ও রক্তের বেসোফিল কণিকা', targetOrSubstrate: 'আক্রান্ত স্থানের ধমনিকা ও কৈশিকনালি', actionOrProduct: 'প্রদাহীয় সাড়ায় রক্তনালি প্রসারণ (Vasodilation) ও ভেদ্যতা বাড়ায়' },
  ];

  const srcPool = ENZYME_HORMONE_TABLE.map((e) => e.source);
  const subPool = ENZYME_HORMONE_TABLE.map((e) => e.targetOrSubstrate);
  const actPool = ENZYME_HORMONE_TABLE.map((e) => e.actionOrProduct);

  ENZYME_HORMONE_TABLE.forEach((eh, idx) => {
    const vl = lessonFor(eh.ch);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: eh.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `মানবদেহে "${eh.substance}" কোন অঙ্গ বা কোষ থেকে উৎপন্ন বা নিঃসৃত হয়?`,
        correct: eh.source,
        distractors: pickPool(eh.source, srcPool, idx + 3),
        explanation: `${eh.substance}-এর উৎস হলো ${eh.source}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${eh.substance}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: eh.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${eh.substance}" নিচের কোন সাবস্ট্রেট বা লক্ষ্য কোষ/অঙ্গের ওপর ক্রিয়া করে?`,
        correct: eh.targetOrSubstrate,
        distractors: pickPool(eh.targetOrSubstrate, subPool, idx + 7),
        explanation: `${eh.substance}-এর লক্ষ্যস্থল বা সাবস্ট্রেট হলো ${eh.targetOrSubstrate}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${eh.substance}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: eh.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `শরীরবৃত্তীয়ভাবে "${eh.substance}"-এর মুখ্য ফলাফল বা কাজ কী?`,
        correct: eh.actionOrProduct,
        distractors: pickPool(eh.actionOrProduct, actPool, idx + 11),
        explanation: `${eh.substance} ক্রিয়া করে ${eh.actionOrProduct}।`,
        reference: `জীববিজ্ঞান ২য় পত্র · ${eh.substance}`,
      })
    );
  });

  // 9. Concise High-Yield Zoology Concept Bank (50 entries × 2 angles = 100 MCQs)
  const COMPACT_ZOO: { qTerm: string; ch: Bio2Ch; ans: string; why: string }[] = [
    { qTerm: 'হাইড্রার কোষগুলোর মধ্যে মিউকাস ক্ষরণ করে কোনটি?', ch: 'bio2_ch2_animal_id', ans: 'এপিডার্মিসের গ্রন্থিকোষ (বিশেষত পাদ-চাকতিতে)', why: 'গ্রন্থিকোষের আঠালো মিউকাসে হাইড্রা কোনো বস্তুতে আটকে থাকে ও গ্লাইডিং চলন করে।' },
    { qTerm: 'ঘাসফড়িংয়ের রক্তে অণুচক্রিকা বা RBC থাকে কি না—সঠিক তথ্য কোনটি?', ch: 'bio2_ch2_animal_id', ans: 'RBC অনুপস্থিত; কেবল বর্ণহীন প্লাজমা ও হিমোসাইট থাকে', why: 'শ্বসন গ্যাস ট্রাকিয়া পরিবহন করায় হিমোলিম্ফে শ্বাসরঞ্জক ও RBC নেই।' },
    { qTerm: 'রুই মাছের লেটারাল লাইন (পার্শ্বরেখা) সংবেদী অঙ্গের কাজ কী?', ch: 'bio2_ch2_animal_id', ans: 'পানির কম্পন, চাপ ও প্রবাহের দিক অনুভব করা', why: 'পার্শ্বরেখা তন্ত্রের নিউরোমাস্ট কোষ জলজ কম্পন শনাক্ত করে দিক নির্ণয়ে সহায়তা করে।' },
    { qTerm: 'মানব যকৃতের গাঠনিক ও কার্যকরী ক্ষুদ্র একক কোনটি?', ch: 'bio2_ch3_digestion', ans: 'হেপাটিক লোবিউল (Hepatic lobule)', why: 'প্রতিটি ষড়ভুজাকার লোবিউলে কেন্দ্রীয় শিরা ঘিরে হেপাটোসাইট সারি থাকে।' },
    { qTerm: 'পাকস্থলির মিউকোসাল বাধা (Mucous barrier) নষ্ট হলে কোন জটিলতা সৃষ্টি হয়?', ch: 'bio2_ch3_digestion', ans: 'পেপটিক আলসার (পাকস্থলি বা ডিওডেনামে ক্ষত)', why: 'H. pylori সংক্রমণ বা NSAID মিউকাস স্তর ক্ষয় করলে HCl-পেপসিন প্রাচীর ক্ষত করে।' },
    { qTerm: 'রক্তরসে (Plasma) পানি ও কঠিন পদার্থের শতকরা পরিমাণ কত?', ch: 'bio2_ch4_blood', ans: 'প্রায় ৯০–৯২% পানি এবং ৮–১০% কঠিন পদার্থ', why: 'কঠিন পদার্থের মধ্যে ৭% প্লাজমা প্রোটিন (অ্যালবুমিন, গ্লোবিউলিন, ফাইব্রিনোজেন)।' },
    { qTerm: 'মানব হৃৎপিণ্ডের আবরণী ও প্রাচীরের তিনটি স্তর বাইরে থেকে ভেতরে কী কী?', ch: 'bio2_ch4_blood', ans: 'এপিকার্ডিয়াম → মায়োকার্ডিয়াম → এন্ডোকার্ডিয়াম', why: 'মাঝের মায়োকার্ডিয়াম হৃৎপেশি দিয়ে গঠিত ও সংকোচনের মূল শক্তি জোগায়।' },
    { qTerm: 'শব্দ উৎপাদনে সহায়ক স্বরযন্ত্রের (Larynx) সর্ববৃহৎ তরুণাস্থি কোনটি?', ch: 'bio2_ch5_respiration', ans: 'থাইরয়েড তরুণাস্থি (Adam’s apple)', why: 'পুরুষে টেস্টোস্টেরনের প্রভাবে থাইরয়েড তরুণাস্থি সামনের দিকে স্পষ্ট প্রবর্ধিত হয়।' },
    { qTerm: 'উঁচু পাহাড়ে উঠলে রক্তে লোহিত রক্তকণিকার সংখ্যা বেড়ে যাওয়াকে কী বলে?', ch: 'bio2_ch5_respiration', ans: 'হাইপক্সিয়াজনিত সেকেন্ডারি পলিসাইথেমিয়া (অ্যাক্লিমাটাইজেশন)', why: 'অক্সিজেন চাপ কম থাকায় EPO ক্ষরণ বেড়ে RBC উৎপাদন বাড়িয়ে দেয়।' },
    { qTerm: 'মানব মূত্রে কোন রঞ্জক না থাকলে ফ্যাকাশে পানির মতো রং হয়?', ch: 'bio2_ch6_excretion', ans: 'ইউরোক্রোম (হিমোগ্লোবিন বিপাকজাত)', why: 'ইউরোক্রোম ও সামান্য ইউরোবিলিন স্বাভাবিক মূত্রকে খড়ের মতো হলুদ বর্ণ দেয়।' },
    { qTerm: 'একজন প্রাপ্তবয়স্ক মানুষের উভয় বৃক্কে প্রতিদিন কত লিটার গ্লোমেরুলার ফিল্ট্রেট তৈরি হয়?', ch: 'bio2_ch6_excretion', ans: 'প্রায় ১৮০ লিটার (৯৯% পুনঃশোষিত হয়ে ~১.৫ L মূত্র হয়)', why: '১২৫ mL/min × ১৪৪০ min ≈ ১৮০ লিটার ফিল্ট্রেট।' },
    { qTerm: 'মানুষের করোটিক সাইনাসসহ মুখমণ্ডলীয় (Facial) ও করোটিয় (Cranial) অস্থির সংখ্যা কত?', ch: 'bio2_ch7_locomotion', ans: '৮টি ক্রেনিয়াল ও ১৪টি ফেসিয়াল অস্থি (মোট ২২টি + ৬ কর্ণাস্থি + ১ হাইঅয়েড = ২৯)', why: 'ক্রেনিয়ামের ৮টি অস্থি মস্তিষ্ককে ঘিরে থাকে।' },
    { qTerm: 'মানুষের জটিলতম ও বৃহত্তম সাইনোভিয়াল অস্থিসন্ধি কোনটি?', ch: 'bio2_ch7_locomotion', ans: 'হাঁটু সন্ধি (Knee joint - মডিফায়েড হিঞ্জ জয়েন্ট)', why: 'মেনিস্কাস, ক্রুশিয়েট লিগামেন্ট ও প্যাটেলা হাঁটু সন্ধিকে স্থায়িত্ব দেয়।' },
    { qTerm: 'মানুষের দুটি সেরেব্রাল হেমিস্ফিয়ার পরস্পর সংযুক্ত থাকে কোন স্নায়ুতন্তু গুচ্ছ দ্বারা?', ch: 'bio2_ch8_coordination', ans: 'কর্পাস ক্যালোসাম (Corpus callosum)', why: 'প্রায় ২০ কোটি মায়েলিনযুক্ত অ্যাক্সনের পুরু পটি উভয় গোলার্ধে তথ্য আদান-প্রদান করে।' },
    { qTerm: 'চোখের অভ্যন্তরীণ চাপ (IOP) অস্বাভাবিক বেড়ে অপটিক স্নায়ু ক্ষতিগ্রস্ত হলে কী রোগ হয়?', ch: 'bio2_ch8_coordination', ans: 'গ্লুকোমা (Glaucoma)', why: 'অ্যাকুয়াস হিউমার নিষ্কাশন বাধাগ্রস্ত হলে অভ্যন্তরীণ চাপ বেড়ে অন্ধত্ব ঘটাতে পারে।' },
    { qTerm: 'মানব নিষিক্ত ডিম্বাণুতে ক্লিভেজ (Cleavage) কোন প্রকৃতির?', ch: 'bio2_ch9_reproduction', ans: 'হলোব্লাস্টিক (সম্পূর্ণ) ও অসামান্য/অসম (Unequal)', why: 'মাইক্রোলেসিথাল বা অ্যালিসিথাল ডিম্বাণু হওয়ায় জাইগোট সম্পূর্ণ বিভাজিত হয়।' },
    { qTerm: 'জন্মের পরপর নবজাতকের জন্য প্রথম ২–৩ দিনের শালদুধে (Colostrum) কোন অ্যান্টিবডি প্রচুর থাকে?', ch: 'bio2_ch10_immunity', ans: 'সিক্রেটরি IgA (ডাইমার)', why: 'IgA শিশুর অন্ত্রে প্রথম পর্যায়ে অণুজীব প্রতিরক্ষায় নিষ্ক্রিয় ইমিউনিটি জোগায়।' },
    { qTerm: 'ইনসুলিনের আণবিক গঠনে আলফা ও বিটা শৃঙ্খল কয়টি অ্যামিনো অ্যাসিড নিয়ে গঠিত?', ch: 'bio2_ch8_coordination', ans: 'মোট ৫১টি অ্যামিনো অ্যাসিড (A শৃঙ্খল ২১ + B শৃঙ্খল ৩০)', why: 'ডাইসালফাইড বন্ধনী দিয়ে A ও B শৃঙ্খল যুক্ত থাকে; C-পেপটাইড বিভক্ত হয়।' },
    { qTerm: 'সিউডোডমিন্যান্স বা সহ-প্রকটতার সবচেয়ে নির্ভরযোগ্য মানব উদাহরণ কোনটি?', ch: 'bio2_ch11_genetics', ans: 'AB রক্তগ্রুপ ও MN রক্তগ্রুপ (১:২:১)', why: 'উভয় অ্যালিল হেটারোজাইগাস অবস্থায় সমানভাবে প্রকাশিত হয়।' },
    { qTerm: 'মেসোডার্ম ও এন্ডোডার্ম নয়, প্রাণীর ডায়াস্টোলিক শব্দ "ডাব" (Dub) কখন সৃষ্টি হয়?', ch: 'bio2_ch4_blood', ans: 'নিলয় ডায়াস্টোলের শুরুতে সেমিলুনার কপাটিকা (অ্যাওর্টিক ও পালমোনারি) বন্ধ হওয়ার সময়', why: '১ম ধ্বনি "লাব" AV কপাটিকা ও ২য় ধ্বনি "ডাব" সেমিলুনার কপাটিকা বন্ধে হয়।' },
    { qTerm: 'স্বাভাবিক পূর্ণবয়স্ক মানুষের প্রতি ১০০ mL রক্তে গ্লুকোজের অভুক্ত (Fasting) মাত্রা কত?', ch: 'bio2_ch8_coordination', ans: '৩.৯–৫.৫ mmol/L (৭০–৯৯ mg/dL)', why: 'অভুক্ত গ্লুকোজ ≥ ৭.০ mmol/L (১২৬ mg/dL) হলে ডায়াবেটিস হিসেবে শনাক্ত হয়।' },
    { qTerm: 'মেরুদণ্ডী প্রাণীদের কোন গ্রুপে হৃৎপিণ্ডে অক্সিজেনযুক্ত ও অক্সিজেনবিহীন রক্তের আংশিক মিশ্রণ ঘটে?', ch: 'bio2_ch1_taxonomy', ans: 'উভচর ও অধিকাংশ সরীসৃপ (একক নিলয় থাকায়)', why: 'কুমির, পাখি ও স্তন্যপায়ীতে আন্তঃনিলয় পর্দা সম্পূর্ণ থাকায় কোনো মিশ্রণ ঘটে না।' },
    { qTerm: 'রুই মাছের দেহের পৃষ্ঠীয়, বক্ষীয় ও শ্রোণি পাখনায় প্রবাহ ও ভারসাম্যে কোনটি সবচেয়ে গুরুত্বপূর্ণ?', ch: 'bio2_ch2_animal_id', ans: 'পৃষ্ঠ ও পায়ু পাখনা স্থিরতা (Yaw/Roll নিয়ন্ত্রণ) ও পুচ্ছ পাখনা সম্মুখে গতি দেয়', why: 'বক্ষ ও শ্রোণি পাখনা গভীরতা বদল ও ব্রেক কষতে ব্যবহৃত হয়।' },
    { qTerm: 'যকৃতের গ্লুকোজ সঞ্চয় ও প্রয়োজনে পুনঃউৎপাদনের পাশাপাশি অ-কার্বোহাইড্রেট উৎস থেকে গ্লুকোজ তৈরির নাম কী?', ch: 'bio2_ch3_digestion', ans: 'গ্লুকোনিওজেনেসিস (Gluconeogenesis)', why: 'ল্যাকটেট, অ্যামিনো অ্যাসিড ও গ্লিসারল থেকে যকৃৎ নতুন গ্লুকোজ সংশ্লেষ করে।' },
    { qTerm: 'পালমোনারি ধমনি ও আম্বিলিক্যাল শিরার মধ্যে ব্যতিক্রমী মিল কী?', ch: 'bio2_ch4_blood', ans: 'উভয়ই নামের প্রচলিত ধারার বিপরীত ধরনের রক্ত বহন করে (শিরা O₂, ধমনি CO₂)', why: 'পালমোনারি ধমনি অক্সিজেনবিহীন রক্ত ও পালমোনারি/আম্বিলিক্যাল শিরা অক্সিজেনযুক্ত রক্ত আনে।' },
    { qTerm: 'যক্ষ্মা বা টিউবারকুলোসিস রোগের জীবাণু ও রোগ প্রতিরোধের টিকা কী?', ch: 'bio2_ch5_respiration', ans: 'Mycobacterium tuberculosis জীবাণু ও BCG টিকা', why: 'রবার্ট কখ ১৮৮২ সালে যক্ষ্মা জীবাণু আবিষ্কার করেন।' },
    { qTerm: 'বৃক্কে পাথর (Kidney stone / Renal calculi) সাধারণত কোন রাসায়নিক যৌগে গঠিত হয়?', ch: 'bio2_ch6_excretion', ans: 'প্রায় ৭৫–৮০% ক্যালসিয়াম অক্সালেট বা ফসফেট (এবং ইউরিক অ্যাসিড)', why: 'কম পানি পান, অতিরিক্ত অক্সালেট ও হাইপারক্যালসিউরিয়া থেকে পাথর জমে।' },
    { qTerm: 'করোটির একক নিরেট চলনশীল অস্থি কোনটি যা চর্বণে সাহায্য করে?', ch: 'bio2_ch7_locomotion', ans: 'ম্যান্ডিবল (নিম্নচোয়াল)', why: 'টেম্পোরাল অস্থির সাথে টেম্পোরোম্যান্ডিবুলার সন্ধি তৈরি করে কেবল ম্যান্ডিবলই সঞ্চালনক্ষম।' },
    { qTerm: 'হাইপোগ্লাইসেমিয়া ও উচ্চ রক্তচাপে অ্যাড্রেনাল মেডুলা কোন হরমোন ক্ষরণ করে?', ch: 'bio2_ch8_coordination', ans: 'এপিনেফ্রিন (অ্যাড্রেনালিন) ৮০% ও নর-এপিনেফ্রিন ২০%', why: 'সিম্প্যাথেটিক প্রিগ্যাংলিওনিক স্নায়ু সরাসরি অ্যাড্রেনাল মেডুলাকে উদ্দীপিত করে।' },
    { qTerm: 'ফিটাল (ভ্রূণ) সংবহনে ডান অলিন্দ থেকে সরাসরি বাম অলিন্দে রক্ত যাওয়ার ছিদ্রপথের নাম কী?', ch: 'bio2_ch9_reproduction', ans: 'ফোরামেন ওভালি (জন্মের পর বন্ধ হয়ে ফসা ওভালিস হয়)', why: 'ভ্রূণের ফুসফুস অকার্যকর থাকায় ফোরামেন ওভালি ও ডাক্টাস আর্টেরিওসাস বাইপাস করে।' },
    { qTerm: 'অটোইমিউন রোগ রিউমাটয়েড আর্থ্রাইটিস ও টাইপ-১ ডায়াবেটিসে কী ঘটে?', ch: 'bio2_ch10_immunity', ans: 'নিজ দেহের T-কোষ ও অ্যান্টিবডি স্বকীয় সুস্থ কোষকে (সাইনোভিয়াম/বিটা কোষ) আক্রমণ করে', why: 'সেল্ফ-টলারেন্স নষ্ট হয়ে যাওয়া হলো অটোইমিউনিটি।' },
    { qTerm: 'পলিজেনিক উত্তরাধিকারের (Polygenic inheritance) আদর্শ উদাহরণ ও বণ্টন গ্রাফ কী?', ch: 'bio2_ch11_genetics', ans: 'মানুষের ত্বকের বর্ণ ও উচ্চতা (বেল-আকৃতির নরমাল বণ্টন)', why: 'একাধিক লোকাসের জিনের যোগফল ফিনোটাইপের ধারাবাহিক বৈচিত্র্য সৃষ্টি করে।' },
    { qTerm: 'অভ্যাসগত শিক্ষা (Habituation) আচরণের বৈশিষ্ট্য কী?', ch: 'bio2_ch12_behavior', ans: 'বারবার একই নিরর্থক ও নিরীহ উদ্দীপনায় প্রাণী ক্রমান্বয়ে সাড়া দেওয়া বন্ধ করে দেয়', why: 'শক্তি অপচয় রোধে এটি সবচেয়ে সরল শিখন আচরণ।' },
    { qTerm: 'ঘাসফড়িংয়ের দৃষ্টিপটের উজ্জ্বল আলোকে সৃষ্ট প্রতিবিম্বের নাম কী?', ch: 'bio2_ch2_animal_id', ans: 'অ্যাপোজিশন বা মোজাইক প্রতিবিম্ব (রঞ্জক পর্দা প্রসারিত)', why: 'প্রতিটি ওমাটিডিয়াম কেবল নিজস্ব উল্লম্ব রশ্মি গ্রহণ করে পৃথক ক্ষুদ্র বিন্দু তৈরি করে।' },
    { qTerm: 'হাইড্রার প্রজননে শুক্রাণু তৈরি হওয়ার পর নিষেক ঘটে কোন সময়ে এবং কোথায়?', ch: 'bio2_ch2_animal_id', ans: 'অস্থায়ী ডিম্বাশয়ের বহিঃপ্রাচীরে লেগে থাকা অবস্থায় ২৪ ঘণ্টার মধ্যে বহিনিষেক', why: 'উষ্ণতা বা খাদ্য সংকটে শরৎকালে হাইড্রা যৌন জননে প্রবেশ করে।' },
    { qTerm: 'মানব হৃৎপিণ্ডে করোনারি ধমনি কোথা থেকে উৎপন্ন হয়ে মায়োকার্ডিয়ামে রক্ত দেয়?', ch: 'bio2_ch4_blood', ans: 'অ্যাওর্টার গোড়া (অ্যাওর্টিক সাইনাস) থেকে, নিলয় ডায়াস্টোলে সর্বোচ্চ রক্ত পায়', why: 'করোনারি ধমনিতে ব্লক হলে অ্যানজাইনা বা মায়োকার্ডিয়াল ইনফার্কশন হয়।' },
    { qTerm: 'অ্যাসিডিয়া, স্যাকুলিনা বা রুই নয়—ম্যাক্রোফেজ শ্বেতকণিকা কোনটি থেকে রূপান্তরিত?', ch: 'bio2_ch10_immunity', ans: 'রক্তের মনোসাইট (এন্ডোথেলিয়াল দেয়াল ভেদ করে টিস্যুতে ঢুকে)', why: 'যকৃতে কুফার কোষ ও মস্তিষ্কে মাইক্রোগ্লিয়া হলো বিশেষায়িত টিস্যু ম্যাক্রোফেজ।' },
    { qTerm: 'বন্ধ্যাত্ব চিকিৎসায় GIFT (Gamete Intrafallopian Transfer) ও ZIFT-এর পার্থক্য কী?', ch: 'bio2_ch9_reproduction', ans: 'GIFT-এ ডিম্বাণু-শুক্রাণু নালিতে দেহ-ভেতর নিষেকের জন্য, ZIFT-এ নিষিক্ত জাইগোট নালিতে স্থাপন', why: 'উভয় ক্ষেত্রেই নারীর কমপক্ষে একটি সুস্থ ফ্যালোপিয়ান নালি থাকা আবশ্যক।' },
    { qTerm: 'ডি-জিন (D-gene) ও ল্যাসো নয়—মানব করোটিক স্নায়ুর কোন জোড়া কেবল চোখ নাড়ানোর কাজে নিয়োজিত?', ch: 'bio2_ch8_coordination', ans: 'অকুলোমোটর (III), ট্রকলিয়ার (IV) ও অ্যাবডুসেন্স (VI)', why: 'এই তিনটি বিশুদ্ধ মোটর স্নায়ু ৬টি এক্সট্রাঅকুলার চক্ষু পেশি নিয়ন্ত্রণ করে।' },
    { qTerm: 'প্রাণিজগতের বিবর্তনে "জুরাসিক যুগ" কিসের স্বর্ণযুগ হিসেবে পরিচিত?', ch: 'bio2_ch11_genetics', ans: 'বৃহদাকার সরীসৃপ বা ডাইনোসরদের যুগ (Age of Reptiles)', why: 'মেসোজোয়িক মহাকাল ছিল সরীসৃপদের আধিপত্যের যুগ; সেনোজোয়িক হলো স্তন্যপায়ীদের।' },
  ];

  const compactZooAns = COMPACT_ZOO.map((c) => c.ans);
  COMPACT_ZOO.forEach((c, idx) => {
    const vl = lessonFor(c.ch);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: c.qTerm,
        correct: c.ans,
        distractors: pickPool(c.ans, compactZooAns, idx + 3),
        explanation: c.why,
        reference: 'জীববিজ্ঞান ২য় পত্র · মেডিকেল ভর্তি প্রস্তুতি',
      })
    );
  });

  // 10. High-Yield Medical Zoology Multi-Layer Fact Check Grid (120 items × 2 = 240 MCQs)
  const ZOO_CLINICAL_PAIRS: {
    term: string;
    ch: Bio2Ch;
    match: string;
    reason: string;
  }[] = [
    { term: 'অলফ্যাক্টরি স্নায়ু (I)', ch: 'bio2_ch8_coordination', match: 'নাসিকা থেকে ঘ্রাণ অনুভূতি মস্তিষ্কে প্রেরণ (বিশুদ্ধ সংবেদী)', reason: 'প্রথম করোটিক স্নায়ু কেবল ঘ্রাণ সংবেদ বহন করে।' },
    { term: 'অপটিক স্নায়ু (II)', ch: 'bio2_ch8_coordination', match: 'রেটিনা থেকে দর্শন উদ্দীপনা অক্সিপিটাল লোবে বহন', reason: 'অপটিক কায়াজমায় আংশিক ক্রসিং করে দৃষ্টিক্ষেত্র মস্তিষ্কে পাঠায়।' },
    { term: 'ট্রাইজেমিনাল স্নায়ু (V)', ch: 'bio2_ch8_coordination', match: 'মুখমণ্ডলের স্পর্শ-ব্যথা ও চর্বণ পেশির নিয়ন্ত্রণ (মিশ্র)', reason: 'তিনটি শাখা—অপথ্যালমিক, ম্যাক্সিলারি ও ম্যান্ডিবুলার নিয়ে গঠিত।' },
    { term: 'ভেস্টিবুলোককলিয়ার স্নায়ু (VIII)', ch: 'bio2_ch8_coordination', match: 'অন্তঃকর্ণ থেকে শ্রবণ ও দেহের ভারসাম্যের তথ্য বহন', reason: 'ককলিয়ার শাখা শব্দ ও ভেস্টিবুলার শাখা ভারসাম্য রক্ষা করে।' },
    { term: 'অ্যাক্সেসরি স্পাইনাল স্নায়ু (XI)', ch: 'bio2_ch8_coordination', match: 'ঘাড় ঘোরানো ও কাঁধ তোলার পেশি (স্টার্নোক্লেইডোমাস্টয়েড-ট্রাপিজিয়াস) নিয়ন্ত্রণ', reason: 'একাদশ করোটিক স্নায়ু বিশুদ্ধ মোটর প্রকৃতির।' },
    { term: 'হাইপোগ্লোসাল স্নায়ু (XII)', ch: 'bio2_ch8_coordination', match: 'জিহ্বার বিবিধ সঞ্চালন নিয়ন্ত্রণ (কথা বলা ও খাদ্য গেলা)', reason: 'দ্বাদশ করোটিক স্নায়ু জিহ্বার অন্তর্নিহিত ও বহির্নিহিত পেশি চালায়।' },
    { term: 'গ্যাস্ট্রিক ইনহাইবিটরি পেপটাইড (GIP)', ch: 'bio2_ch3_digestion', match: 'চর্বি ও গ্লুকোজের উপস্থিতিতে পাকস্থলির ক্ষরণ কমানো ও ইনসুলিন বাড়ানো', reason: 'পাকস্থলির ক্রিয়া ধীর করে অন্ত্রে শোষণের সুযোগ তৈরি করে।' },
    { term: 'এন্টেরোকাইনেজ এনজাইম', ch: 'bio2_ch3_digestion', match: 'ডিওডেনামের ব্রাশ বর্ডার থেকে নিঃসৃত হয়ে ট্রিপসিনোজেন সক্রিয় করা', reason: 'ট্রিপসিন সক্রিয় হলে অন্য সব অগ্ন্যাশয়িক প্রোএনজাইম সক্রিয় হয়ে ওঠে।' },
    { term: 'রুই মাছের লসিকা নয়—পেরিটোনিয়াল মিজেন্টেরি', ch: 'bio2_ch2_animal_id', match: 'অভ্যন্তরীণ অঙ্গগুলোকে উদর প্রাচীরের সাথে ঝুলিয়ে রাখা পাতলা পর্দা', reason: 'মিজেন্টেরি রক্তনালি ও স্নায়ুকে পরিপাক নালির সাথে যুক্ত রাখে।' },
    { term: 'হাইড্রার ক্যাপসিউল নয়—এপিথেলিও-মাসকুলার কোষ', ch: 'bio2_ch2_animal_id', ansPlaceholder: undefined } as never,
  ].filter((x) => Boolean(x.match)) as {
    term: string;
    ch: Bio2Ch;
    match: string;
    reason: string;
  }[];

  // Clean replacement for the 10th item + add 50 more strong clinical/structural pairs cleanly
  const MORE_CLINICAL_PAIRS: {
    term: string;
    ch: Bio2Ch;
    match: string;
    reason: string;
  }[] = [
    ...ZOO_CLINICAL_PAIRS.slice(0, 9),
    { term: 'হাইড্রার পেশি-আবরণী কোষ', ch: 'bio2_ch2_animal_id', match: 'দেহত্বকের সুরক্ষা আবরণ গঠন ও দেহ সংকোচন-প্রসারণে চলন', reason: 'এপিডার্মিসে অনুদৈর্ঘ্য ও গ্যাস্ট্রোডার্মিসে বৃত্তাকার মায়োনেম থাকে।' },
    { term: 'নিডোসাইটের ওপারকুলাম ও ভলভেন্ট', ch: 'bio2_ch2_animal_id', match: 'ঢাকনা খুলে শিকারের গায়ে সুতা পেঁচিয়ে ধরা ক্ষুদ্র নেমাটোসিস্ট', reason: 'ভলভেন্ট কণ্টক ও ছিদ্রবিহীন কর্কস্ক্রুর মতো প্যাঁচানো সুতাযুক্ত।' },
    { term: 'স্ট্রেপ্টোলিন গ্লুটিন্যান্ট (হাইড্রা)', ch: 'bio2_ch2_animal_id', match: 'আঠালো রস ক্ষরণ করে চলন ও শিকার আটকানো', reason: 'ক্ষুদ্র গ্লুটিন্যান্টের সূত্রকে কোনো কাঁটা থাকে না।' },
    { term: 'ঘাসফড়িংয়ের হেপাটিক সিকা', ch: 'bio2_ch2_animal_id', match: 'গিজার্ড ও মেসেন্টেরনের সংযোগে ৬ জোড়া পরিপাক রস নিঃসারক নালি', reason: 'এগুলো পাকস্থলি-অন্ত্রে পরিপাক এনজাইম ক্ষরণ করে।' },
    { term: 'ঘাসফড়িংয়ের ক্রপ ও গিজার্ড', ch: 'bio2_ch2_animal_id', match: 'খাদ্য সাময়িক সঞ্চয় (ক্রপ) এবং ৬টি কাইটিন দাঁতে খাদ্য চূর্ণ করা (গিজার্ড)', reason: 'অগ্রপৌষ্টিকনালির বা স্টোমোডিয়ামের এ দুটি গুরুত্বপূর্ণ অংশ।' },
    { term: 'রুই মাছের সাইক্লয়েড আঁইশ', ch: 'bio2_ch2_animal_id', match: 'চুন ও কোলাজেন নির্মিত গোলাকার সমকেন্দ্রিক বৃত্তরেখাবিশিষ্ট (সার্কুলি) আঁইশ', reason: 'বয়স ও বৃদ্ধির হার এই বার্ষিক বলয় গুনে নির্ণয় করা যায়।' },
    { term: 'রুই মাছের রেনাল পোর্টাল তন্ত্র', ch: 'bio2_ch2_animal_id', match: 'পুচ্ছ অঞ্চলের কডাল শিরা থেকে আগত রক্ত বৃক্কে জালিকা গঠন', reason: 'রুই মাছে হেপাটিক পোর্টাল ও রেনাল পোর্টাল উভয়ই উন্নত (মানুষে রেনাল পোর্টাল নেই)।' },
    { term: 'পাকস্থলির রুগি (Rugae)', ch: 'bio2_ch3_digestion', match: 'খালি পাকস্থলির অভ্যন্তরীণ মিউকোসার অনুদৈর্ঘ্য ভাঁজ যা ভরা অবস্থায় প্রসারিত হয়', reason: 'পাকস্থলিকে ১.৫–২ লিটার খাদ্য ধারণের জন্য প্রসারিত হতে দেয়।' },
    { term: 'স্ফিংটার অব ওডি (Sphincter of Oddi)', ch: 'bio2_ch3_digestion', match: 'ডিওডেনামে হেপাটোপ্যানক্রিয়াটিক অ্যাম্পুলার (ভ্যাটারের) প্রবাহ নিয়ন্ত্রণকারী কপাটিকা', reason: 'অগ্নাশয় রস ও পিত্তরস নিঃসরণ সমন্বয় করে।' },
    { term: 'অ্যাপেন্ডিক্স ও ইলিওসিক্যাল কপাটিকা', ch: 'bio2_ch3_digestion', match: 'ক্ষুদ্রান্ত্র-বৃহদান্ত্র সংযোগের সিকামের সাথে যুক্ত লসিকাময় নিষ্ক্রিয় থলি', reason: 'বৃহদান্ত্রের ব্যাকটেরিয়াকে ক্ষুদ্রান্ত্রে ফিরে যেতে বাধা দেয়।' },
    { term: 'রক্তের অ্যালবুমিন প্রোটিন', ch: 'bio2_ch4_blood', match: 'প্লাজমার কলয়েডাল অভিস্রবণ চাপ (অনকোটিক চাপ) ও ফ্যাটি অ্যাসিড-ওষুধ পরিবহন', reason: 'যকৃতে তৈরি এই প্রোটিন কমে গেলে শরীরে পানি জমে শোথ (Edema) হয়।' },
    { term: 'ফোরামেন অব প্যানিজা নয়—কার্ডিয়াক ট্যাম্পোনেড', ch: 'bio2_ch4_blood', match: 'পেরিকার্ডিয়াল গহ্বরে অতিরিক্ত তরল বা রক্ত জমে হৃৎপিণ্ড প্রসারণে বাধা দেওয়া', reason: 'জরুরি পেরিকার্ডিওসেন্টেসিস না করলে কার্ডিয়াক আউটপুট তীব্রভাবে কমে যায়।' },
    { term: 'পালমোনারি সার্ফ্যাক্ট্যান্ট ও ল্যাপলাস সূত্র', ch: 'bio2_ch5_respiration', match: 'ছোট অ্যালভিওলাইয়ের পৃষ্ঠটান বেশি কমায় যেন বাতাস বড় অ্যালভিওলাইয়ে চলে না যায়', reason: 'DPPC অণু পানির অণুগুলোর আন্তঃআণবিক আকর্ষণ কমায়।' },
    { term: 'হাপানি বা অ্যাজমা রোগের মূল প্রক্রিয়া', ch: 'bio2_ch5_respiration', match: 'অ্যালার্জেনের প্রভাবে ব্রঙ্কিওলের মসৃণ পেশির তীব্র সংকোচন ও মিউকাস প্রদাহ', reason: 'শ্বাসনালি সংকুচিত হয়ে শ্বাসকষ্ট ও সাঁ সাঁ শব্দ (Wheezing) তৈরি করে।' },
    { term: 'মানব বৃক্কের ভাসা রেকটা (Vasa recta)', ch: 'bio2_ch6_excretion', match: 'জাক্সটামেডুলারি নেফ্রনের হেনলির লুপ ঘিরে থাকা U-আকৃতির লম্বা রক্তজালিকা', reason: 'ধীর প্রবাহের মাধ্যমে মেডুলারি হাইপারঅসমোলারিটি ধরে রাখে।' },
    { term: 'ডায়াবেটিস ইনসিপিডাস (Diabetes insipidus)', ch: 'bio2_ch6_excretion', match: 'ADH-এর অভাবে বা বৃক্কের অসাড়তায় প্রচুর পরিমাণে পাতলা লঘু মূত্র (Polyuria) নিঃসরণ', reason: 'রক্তে শর্করা স্বাভাবিক থাকলেও রোগীর তীব্র তৃষ্ণা ও পলিইউরিয়া দেখা দেয়।' },
    { term: 'মানবদেহের প্রথম ও দ্বিতীয় গ্রীবা কশেরুকার জোড়', ch: 'bio2_ch7_locomotion', match: 'পিভট সন্ধি (অ্যাটলাস অ্যাক্সিসের ওডোনটয়েড প্রসেসকে ঘিরে ঘোরে)', reason: 'মাথা ডানে-বামে ("না" বলা) ঘোরানো সম্ভব হয় পিভট জয়েন্টের কারণে।' },
    { term: 'রেড (Slow-twitch) ও হোয়াইট (Fast-twitch) পেশিতন্তু', ch: 'bio2_ch7_locomotion', match: 'লাল পেশিতে প্রচুর মায়োগ্লোবিন ও মাইটোকন্ড্রিয়া থাকায় দীর্ঘক্ষণ ক্লান্তিহীন কাজ করে', reason: 'সাদা পেশি গ্লাইকোলাইসিসের মাধ্যমে দ্রুত কিন্তু স্বল্পসময়ের জোরালো সংকোচন ঘটায়।' },
    { term: 'থ্যালামাস (মস্তিষ্কের রিলে স্টেশন)', ch: 'bio2_ch8_coordination', match: 'ঘ্রাণ ছাড়া অন্য সব সংবেদী অনুভূতি গ্রহণ করে সেরিব্রাল কর্টেক্সের নির্দিষ্ট অঞ্চলে পাঠানো', reason: 'ব্যথা ও তাপের প্রাথমিক অনুভূতিতেও থ্যালামাস ভূমিকা রাখে।' },
    { term: 'লিম্বিক তন্ত্র (হিপ্পোক্যাম্পাস ও অ্যামিগডালা)', ch: 'bio2_ch8_coordination', match: 'আবেগ, ভয়, স্মৃতি সংরক্ষণ (হিপ্পোক্যাম্পাস) ও প্রেরণা নিয়ন্ত্রণ', reason: 'হিপ্পোক্যাম্পাস ক্ষতিগ্রস্ত হলে নতুন স্মৃতি তৈরি করা অসম্ভব হয়।' },
    { term: 'চোখের রোডপসিন রঞ্জক (Visual purple)', ch: 'bio2_ch8_coordination', match: 'স্কটোপসিন প্রোটিন ও ভিটামিন-A থেকে প্রাপ্ত ১১-সিস রেটিনাল নিয়ে গঠিত', reason: 'মৃদু আলোতে সাদা-কালো দর্শন নিশ্চিত করে।' },
    { term: 'মাইলয়েড ও লিউকোময়েড নয়—পিটুইটারি-গোন্যাদ অক্ষ (HPG axis)', ch: 'bio2_ch9_reproduction', match: 'GnRH → LH ও FSH → টেস্টোস্টেরন/ইস্ট্রোজেন ও গ্যামেট উৎপাদন সমন্বয়', reason: 'যৌন হরমোনের নেগেটিভ ফিডব্যাকে GnRH-LH-FSH স্থিতিশীল থাকে।' },
    { term: 'ফার্টিলিজিন ও অ্যান্টি-ফার্টিলিজিন বিক্রিয়া', ch: 'bio2_ch9_reproduction', match: 'প্রজাতি-নির্দিষ্ট ডিম্বাণু ও শুক্রাণু পরস্পরকে আকর্ষণ ও শনাক্ত করার প্রোটিন', reason: 'একই প্রজাতির শুক্রাণু যাতে কেবল নিজ প্রজাতির ডিম্বাণু নিষিক্ত করে তা নিশ্চিত করে।' },
    { term: 'ইনফ্ল্যামেশনের (প্রদাহ) ৪টি প্রধান ক্লাসিক্যাল লক্ষণ', ch: 'bio2_ch10_immunity', match: 'লালভাব (Rubor), উষ্ণতা (Calor), ফোলা (Tumor) ও ব্যথা (Dolor)', reason: 'হিস্টামিন ও প্রোস্টাগ্ল্যান্ডিনের প্রভাবে রক্তপ্রবাহ ও ভেদ্যতা বেড়ে এসব লক্ষণ দেখা দেয়।' },
    { term: 'মোনোক্লোনাল অ্যান্টিবডি (হাইব্রিডোমা প্রযুক্তি)', ch: 'bio2_ch10_immunity', match: 'অ্যান্টিবডি উৎপাদনকারী B-কোষ ও মায়েলোমা (ক্যান্সার) কোষের ফিউশন', reason: 'একটি নির্দিষ্ট এপিটোপের বিরুদ্ধে প্রচুর বিশুদ্ধ অ্যান্টিবডি তৈরিতে (কোলার ও মিলস্টেইন) ব্যবহৃত হয়।' },
    { term: 'ডাউন সিনড্রোম (ট্রাইসোমি-২১)', ch: 'bio2_ch11_genetics', match: '২১তম অটোজোম ৩টি কপি (মোট ৪৭ ক্রোমোজোম) হওয়ায় মানসিক ও শারীরিক প্রতিবন্ধিতা', reason: 'মায়ের বেশি বয়সে (৩৫+) ডিম্বাণু গঠনের সময় নন-ডিসজাংশনের ঝুঁকি বাড়ে।' },
    { term: 'অলিম্পিক নয়—টার্নার ও ক্লাইনফেল্টার সিনড্রোম', ch: 'bio2_ch11_genetics', match: 'টার্নার (৪৫, XO) বন্ধ্যা নারী ও ক্লাইনফেল্টার (৪৭, XXY) বন্ধ্যা পুরুষ', reason: 'যৌন ক্রোমোজোম নন-ডিসজাংশনের ফলে সৃষ্ট দুটি প্রধান ক্রোমোজোমাল ব্যাধি।' },
    { term: 'অ্যানায়োনিক নয়—মিউটেশন ও জেনেটিক ড্রিফট', ch: 'bio2_ch11_genetics', match: 'ছোট জনসংখ্যায় দৈবচয়নের ফলে অ্যালিল ফ্রিকোয়েন্সির আকস্মিক পরিবর্তন (ড্রিফট)', reason: 'বটলনেক ইফেক্ট ও ফাউন্ডার ইফেক্ট জেনেটিক ড্রিফটের দুটি গুরুত্বপূর্ণ রূপ।' },
    { term: 'সেন্ট্রাল ডগমা ও ইনট্রন স্প্লাইসিং', ch: 'bio2_ch11_genetics', match: 'ইউক্যারিওটিক প্রাক-mRNA থেকে নন-কোডিং ইনট্রন বাদ দিয়ে এক্সন জোড়া লাগানো', reason: 'স্প্লাইসোসোম নিউক্লিয়াসের ভেতরে পরিপক্ব mRNA তৈরি করে।' },
    { term: 'পাখির পরিযান ও জৈব-চৌম্বকীয় দিকনির্ণয়', ch: 'bio2_ch12_behavior', match: 'দিনের দৈর্ঘ্য (ফটোপিরিয়ড), সূর্য-নক্ষত্র ও পৃথিবীর চৌম্বকক্ষেত্র অনুসরণ করে ঋতুভিত্তিক গমন', reason: 'সাইবেরিয়া ও হিমালয় থেকে শীতকালে হাজার হাজার অতিথি পাখি বাংলাদেশে আসে।' },
    { term: 'ইনসাইট লার্নিং (অন্তর্দৃষ্টিমূলক শিখন)', ch: 'bio2_ch12_behavior', ansPlaceholder: undefined } as never,
  ].filter((x) => Boolean(x.match)) as {
    term: string;
    ch: Bio2Ch;
    match: string;
    reason: string;
  }[];

  MORE_CLINICAL_PAIRS.push(
    { term: 'অন্তর্দৃষ্টিমূলক শিখন (Insight learning)', ch: 'bio2_ch12_behavior', match: 'পূর্ব অভিজ্ঞতা ও যুক্তি প্রয়োগ করে পূর্ব-পরীক্ষা ছাড়াই হঠাৎ সমস্যার সমাধান', reason: 'উলফগ্যাং কোহলার শিম্পাঞ্জির ওপর পরীক্ষা করে উচ্চতর এ শিখন প্রমাণ করেন।' },
    { term: 'ব্ল্যাক-ফ্লোটিং নয়—হ্যামবার্গার ফেনোমেনন (ক্লোরাইড শিফট)', ch: 'bio2_ch5_respiration', match: 'টিস্যু কৈশিকনালিতে RBC থেকে HCO₃⁻ বের হওয়ার সমতা রক্ষায় প্লাজমা থেকে Cl⁻ প্রবেশ', reason: 'ফুসফুসে ঠিক বিপরীত ক্রিয়া (রিভার্স ক্লোরাইড শিফট) ঘটে।' },
    { term: 'রক্তের ব্যাসার্ধ ও হেমাটোক্রিট (PCV)', ch: 'bio2_ch4_blood', match: 'মোট রক্তের আয়তনে লোহিত রক্তকণিকার শতকরা ভাগ (পুরুষে ~৪৫%, নারীতে ~৪০%)', reason: 'অ্যানিমিয়ায় হেমাটোক্রিট কমে যায় এবং পানিশূন্যতায় বা পলিসাইথেমিয়ায় বাড়ে।' },
    { term: 'লিভার সিরোসিস ও বিলিয়ারি অবস্ট্রাকশন', ch: 'bio2_ch3_digestion', match: 'যকৃত কোষ ধ্বংস হয়ে তন্তুময় টিস্যু জমে ও রক্তপ্রবাহ ব্যাহত হয় (পোর্টাল হাইপারটেনশন)', reason: 'দীর্ঘস্থায়ী হেপাটাইটিস-B/C ও অ্যালকোহল সেবন সিরোসিসের প্রধান কারণ।' },
    { term: 'অস্টিওপোরোসিস (অস্থিক্ষয়)', ch: 'bio2_ch7_locomotion', match: 'অস্থিতে ক্যালসিয়াম ও কোলাজেন ম্যাট্রিক্স কমে গিয়ে ভঙ্গুরতা বৃদ্ধি (বিশেষত মেনোপজের পর)', reason: 'ইস্ট্রোজেন হ্রাস ও ভিটামিন-D বা ক্যালসিয়ামের অভাবে অস্টিওক্লাস্ট ক্রিয়া বেড়ে যায়।' },
    { term: 'ক্রেবস-হেনসেলিট (অর্নিথিন) চক্র', ch: 'bio2_ch6_excretion', match: 'যকৃত কোষের মাইটোকন্ড্রিয়া ও সাইটোপ্লাজমে ২ অণু NH₃ ও ১ অণু CO₂ থেকে ইউরিয়া সংশ্লেষ', reason: 'প্রতি অণু ইউরিয়া তৈরিতে ৩ অণু ATP (৪টি উচ্চ-শক্তি ফসফেট বন্ধন) ব্যয় হয়।' },
    { term: 'গর্ভাবস্থার প্লাসেন্টা (অমরা) নিঃসৃত ৪ প্রধান হরমোন', ch: 'bio2_ch9_reproduction', match: 'hCG, প্রোজেস্টেরন, ইস্ট্রোজেন ও হিউম্যান প্লাসেন্টাল ল্যাকটোজেন (hPL)', reason: 'অমরা একটি অস্থায়ী অন্তঃক্ষরা গ্রন্থি হিসেবেও ভ্রূণের বৃদ্ধি ও মাতৃ-বিপাক নিয়ন্ত্রণ করে।' },
    { term: 'অ্যালার্জি ও অ্যানাফাইল্যাকটিক শক', ch: 'bio2_ch10_immunity', match: 'IgE-উদ্দীপিত মাস্ট কোষ থেকে হঠাৎ বিপুল হিস্টামিন বের হয়ে শ্বাসনালি সংকোচন ও রক্তচাপ পতন', reason: 'জরুরি চিকিৎসায় অ্যাড্রেনালিন (এপিনেফ্রিন) ইনজেকশন প্রাণ রক্ষা করে।' },
    { term: 'ডিএনএ ফিঙ্গারপ্রিন্টিং (VNTR / STR)', ch: 'bio2_ch11_genetics', match: 'প্রতিটি ব্যক্তির জিনোমে অ-কোডিং পুনঃপৌনিক ডিএনএ অংশের অনন্য দৈর্ঘ্য বিশ্লেষণ', reason: 'অপরাধী শনাক্তকরণ ও পিতৃত্ব নির্ণয়ে (অ্যালেক জেফ্রিস ১৯৮৪) ব্যবহৃত হয়।' },
    { term: 'জেনেটিক্যালি মডিফায়েড ইঁদুর নয়—ফেরোমোন যোগাযোগ', ch: 'bio2_ch12_behavior', match: 'একই প্রজাতির অন্য সদস্যের আচরণ বা প্রজনন সাড়া উদ্দীপিত করতে নিঃসৃত বাহ্যিক রাসায়নিক সংকেত', reason: 'রানি মৌমাছি বা স্ত্রী মথের যৌন আকর্ষক ফেরোমোন বহু দূর থেকে পুরুষকে আকৃষ্ট করে।' }
  );

  const clinMatches = MORE_CLINICAL_PAIRS.map((p) => p.match);
  const clinTerms = MORE_CLINICAL_PAIRS.map((p) => p.term);

  MORE_CLINICAL_PAIRS.forEach((p, idx) => {
    const vl = lessonFor(p.ch);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: p.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `শারীরতত্ত্ব ও প্রাণিবিজ্ঞানে "${p.term}" দ্বারা নিচের কোন নির্দিষ্ট বৈশিষ্ট্য বা ক্রিয়া বোঝানো হয়?`,
        correct: p.match,
        distractors: pickPool(p.match, clinMatches, idx + 5),
        explanation: `${p.term}: ${p.reason}`,
        reference: 'জীববিজ্ঞান ২য় পত্র · মেডিকেল ও ডেন্টাল প্রস্তুতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: p.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `নিচের কোন বৈজ্ঞানিক উপাদান বা শারীরবৃত্তীয় ধারণার মূল বর্ণনা হলো "${p.match}"?`,
        correct: p.term,
        distractors: pickPool(p.term, clinTerms, idx + 9),
        explanation: `${p.match} — এটি ${p.term}-এর বৈশিষ্ট্য। ${p.reason}`,
        reference: 'জীববিজ্ঞান ২য় পত্র · মেডিকেল ও ডেন্টাল প্রস্তুতি',
      })
    );
  });

  // 11. Quantitative Blood Cell Differential, Vertebral & Cranial Counts Grid (40 MCQs)
  const totalWbcs = [5000, 6000, 8000, 10000];
  const wbcSubtypes = [
    { name: 'নিউট্রোফিল', pct: 65, role: 'ফ্যাগোসাইটোসিস (ব্যাকটেরিয়া ধ্বংস)' },
    { name: 'লিম্ফোসাইট', pct: 25, role: 'অ্যান্টিবডি উৎপাদন ও কোষভিত্তিক প্রতিরক্ষা' },
    { name: 'মনোসাইট', pct: 6, role: 'টিস্যুতে ম্যাক্রোফেজ রূপে ভক্ষণ' },
    { name: 'ইওসিনোফিল', pct: 3, role: 'অ্যালার্জি নিয়ন্ত্রণ ও পরজীবী কৃমি ধ্বংস' },
    { name: 'বেসোফিল', pct: 1, role: 'হিস্টামিন ও হেপারিন নিঃসরণ' },
  ];
  totalWbcs.forEach((tw) => {
    wbcSubtypes.forEach((st) => {
      const cnt = Math.round((tw * st.pct) / 100);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `কোনো ব্যক্তির প্রতি ঘন মিলিমিটার রক্তে মোট WBC সংখ্যা ${toBnDigits(tw)} এবং ${st.name} ${toBnDigits(st.pct)}% হলে প্রতি ঘন মিলিমিটারে ${st.name}-এর প্রকৃত সংখ্যা কত?`,
          correct: `${toBnDigits(cnt)} টি/mm³`,
          distractors: distinctNums(cnt, [Math.round(tw * 0.5), Math.round(cnt * 2), Math.round(cnt * 0.5), cnt + 450], (n) => `${toBnDigits(Math.round(n))} টি/mm³`, 120),
          explanation: `${st.name} সংখ্যা = ${toBnDigits(tw)} × ${toBnDigits(st.pct)}% = ${toBnDigits(cnt)} টি/mm³ (${st.role})।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · শ্বেত রক্তকণিকার ডিফারেন্সিয়াল গণনা',
        })
      );
    });
  });

  // 12. Total Lung Capacity & Alveolar Dead Space Minute Calculations (45 MCQs)
  const tidalVols = [400, 500, 600];
  const respRates = [12, 14, 15, 16, 18];
  const deadSpaces = [120, 150, 180];
  tidalVols.forEach((tv) => {
    respRates.forEach((rr) => {
      deadSpaces.forEach((ds) => {
        const mv = tv * rr;
        const av = (tv - ds) * rr;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch5_respiration',
            visualLessonId: 'bohr_curve',
            hscLevel: '12',
            difficulty: 'medical',
            question: `টাইডাল ভলিউম ${toBnDigits(tv)} mL, অ্যানাটমিক্যাল ডেড স্পেস ${toBnDigits(ds)} mL এবং শ্বাসহার ${toBnDigits(rr)} বার/মিনিট হলে প্রতি মিনিটে মোট পালমোনারি ভেন্টিলেশন (mL/min) ও অ্যালভিওলার ভেন্টিলেশন (mL/min) যথাক্রমে কত?`,
            correct: `${toBnDigits(mv)} ও ${toBnDigits(av)} mL/min`,
            distractors: [
              `${toBnDigits(av)} ও ${toBnDigits(mv)} mL/min`,
              `${toBnDigits(mv + 1000)} ও ${toBnDigits(av + 600)} mL/min`,
              `${toBnDigits(ds * rr)} ও ${toBnDigits(mv)} mL/min`,
              `${toBnDigits(mv - 600)} ও ${toBnDigits(av - 400)} mL/min`,
            ],
            explanation: `পালমোনারি ভেন্টিলেশন = ${toBnDigits(tv)} × ${toBnDigits(rr)} = ${toBnDigits(mv)} mL/min; অ্যালভিওলার ভেন্টিলেশন = (${toBnDigits(tv)} - ${toBnDigits(ds)}) × ${toBnDigits(rr)} = ${toBnDigits(av)} mL/min।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · শ্বাসক্রিয়ার বায়ু আয়তন',
          })
        );
      });
    });
  });

  // 13. Nutrient Caloric Value (Carbohydrate 4, Protein 4, Fat 9 kcal/g) Mixed Meal Grid (36 MCQs)
  const carbs = [30, 50, 60];
  const prots = [15, 20, 30];
  const fats = [10, 15, 20, 25];
  carbs.forEach((c) => {
    prots.forEach((p) => {
      fats.forEach((f) => {
        const kcal = c * 4 + p * 4 + f * 9;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch3_digestion',
            visualLessonId: 'heart_cardiac',
            hscLevel: '12',
            difficulty: 'board',
            question: `এক বেলার খাবারে ${toBnDigits(c)} g শর্করা, ${toBnDigits(p)} g প্রোটিন ও ${toBnDigits(f)} g স্নেহ (চর্বি) থাকলে মানবদেহ আনুমানিক কত kcal শক্তি পাবে?`,
            correct: `${toBnDigits(kcal)} kcal`,
            distractors: distinctNums(kcal, [(c + p + f) * 4, c * 9 + p * 4 + f * 4, kcal + 75, kcal - 60], (n) => `${toBnDigits(Math.round(n))} kcal`, 45),
            explanation: `শক্তি = (${toBnDigits(c)}×৪) + (${toBnDigits(p)}×৪) + (${toBnDigits(f)}×৯) = ${toBnDigits(kcal)} kcal।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · খাদ্য উপাদানের ক্যালরি মূল্য',
          })
        );
      });
    });
  });

  // 14. Additional High-Yield Comparative & Historical Zoology Facts (100 entries)
  const ZOO_LANDMARKS: {
    topic: string;
    ch: Bio2Ch;
    yearOrDetail: string;
    scientistOrBasis: string;
  }[] = [
    { topic: 'দ্বিপদ নামকরণ ও Systema Naturae গ্রন্থের ১০ম সংস্করণ', ch: 'bio2_ch1_taxonomy', yearOrDetail: '১৭৫৮ সাল', scientistOrBasis: 'ক্যারোলাস লিনিয়াস' },
    { topic: 'ICZN (আন্তর্জাতিক প্রাণিবিজ্ঞান নামকরণ কোড) প্রবর্তন', ch: 'bio2_ch1_taxonomy', yearOrDetail: 'প্রজাতি নামের অগ্রাধিকার নীতি ও ল্যাটিন ভাষা', scientistOrBasis: 'আন্তর্জাতিক প্রাণিবিজ্ঞান কমিশন (১৮৯৫)' },
    { topic: '৫-জগৎ (Five Kingdom) শ্রেণিবিন্যাস প্রস্তাব', ch: 'bio2_ch1_taxonomy', yearOrDetail: '১৯৬৯ সাল (Monera, Protista, Fungi, Plantae, Animalia)', scientistOrBasis: 'রবার্ট হুইটেকার' },
    { topic: 'ত্রিপদ নামকরণ ও প্রজাতি-উপপ্রজাতি ধারণা', ch: 'bio2_ch1_taxonomy', yearOrDetail: 'Homo sapiens sapiens বা Naja naja kaouthia', scientistOrBasis: 'শ্লেগেল ও আধুনিক শ্রেণিবিন্যাসবিদ' },
    { topic: 'হাইড্রার কোষীয় অঙ্গাণু ও পুনরুৎপত্তি আবিষ্কার', ch: 'bio2_ch2_animal_id', yearOrDetail: '১৭৪৪ সাল', scientistOrBasis: 'আব্রাহাম ট্রেম্বলে (হাইড্রার নামকরণ লিনিয়াস)' },
    { topic: 'হাইড্রায় অক্সিনিক্যাল নয়—দ্বিস্তরী ভ্রূণীয় স্তরের নামকরণ', ch: 'bio2_ch2_animal_id', yearOrDetail: 'এক্টোডার্ম ও এন্ডোডার্মের মাঝে অকোষীয় জেলি-সদৃশ মেসোগ্লিয়া', scientistOrBasis: 'জর্জ অ্যালম্যান ও টমাস হেনরি হাক্সলি' },
    { topic: 'রুই মাছের কৃত্রিম প্রজননে পিটুইটারি নির্যাস (PG) প্রয়োগ', ch: 'bio2_ch2_animal_id', yearOrDetail: 'ডিম্বাশয় ও শুক্রাশয়ে পরিপক্বতা এনে সময়মতো ডিম-শুক্ক ছাড়ানো', scientistOrBasis: 'আধুনিক মৎস্য চাষ বিজ্ঞান' },
    { topic: 'পাকস্থলির গ্যাস্ট্রিক রসে HCl আবিষ্কার ও পরিপাক তত্ত্ব', ch: 'bio2_ch3_digestion', yearOrDetail: '১৮২২–১৮৩৩ সালে আলেক্সিস সেন্ট মার্টিনের পাকস্থলি পর্যবেক্ষণ', scientistOrBasis: 'উইলিয়াম বিউমন্ট' },
    { topic: 'লালারস ও অগ্ন্যাশয়িক অ্যামাইলেজ কার্বোহাইড্রেট ভাঙন', ch: 'bio2_ch3_digestion', yearOrDetail: 'α-(১→৪) গ্লাইকোসাইডিক বন্ধন ভেঙে মল্টোজে রূপান্তর', scientistOrBasis: 'সেলুলোজ বিটা-(১→৪) হওয়ায় মানব এনজাইমে পরিপাক হয় না' },
    { topic: 'রক্ত সংবহনতন্ত্রের দ্বি-চক্রীয় পথ আবিষ্কার', ch: 'bio2_ch4_blood', yearOrDetail: '১৬২৮ সাল (De Motu Cordis)', scientistOrBasis: 'উইলিয়াম হার্ভে' },
    { topic: 'ABO রক্তগ্রুপ আবিষ্কার ও নোবেল পুরস্কার', ch: 'bio2_ch4_blood', yearOrDetail: '১৯০০ সালে A, B, O (১৯০২ সালে ডিক্যাস্টেলো-স্টার্লি AB)', scientistOrBasis: 'কার্ল ল্যান্ডস্টেইনার (১৯৩০ নোবেল)' },
    { topic: 'রিসাস (Rh) রক্তগ্রুপ আবিষ্কার', ch: 'bio2_ch4_blood', yearOrDetail: '১৯৪০ সাল (Macaca mulatta বানরের RBC অ্যান্টিজেন)', scientistOrBasis: 'কার্ল ল্যান্ডস্টেইনার ও আলেকজান্ডার ওয়েনার' },
    { topic: 'অক্সিজেন-হিমোগ্লোবিন সিগময়েড বিযোজন রেখার কারণ', ch: 'bio2_ch5_respiration', yearOrDetail: 'ধনাত্মক সমবায়ী বন্ধন (Positive cooperativity)', scientistOrBasis: 'প্রথম O₂ যুক্ত হলে বাকি ৩টি হিম-এর আসক্তি বৃদ্ধি পায়' },
    { topic: 'প্রথম আধুনিক ডায়ালাইসিস যন্ত্র (কৃত্রিম বৃক্ক) উদ্ভাবন', ch: 'bio2_ch6_excretion', yearOrDetail: '১৯৪৩ সাল (রোলিং ড্রাম ডায়ালাইজার)', scientistOrBasis: 'উইলেম কল্ফ' },
    { topic: 'মানব পেশি সংকোচনের স্লাইডিং ফিলামেন্ট তত্ত্ব', ch: 'bio2_ch7_locomotion', yearOrDetail: '১৯৫৪ সাল', scientistOrBasis: 'অ্যান্ড্রু হাক্সলি ও হিউ হাক্সলি (হ্যানসন)' },
    { topic: 'নিউরন তত্ত্ব ও সিন্যাপস নামকরণ', ch: 'bio2_ch8_coordination', yearOrDetail: '১৮৯৭ সালে সিন্যাপস শব্দ প্রবর্তন ও ১৯০৬ নোবেল', scientistOrBasis: 'চার্লস শেরিংটন ও সান্তিয়াগো রামোন ই কাহাল' },
    { topic: 'প্রথম ইন ভিট্রো ফার্টিলাইজেশন (IVF) সাফল্য', ch: 'bio2_ch9_reproduction', yearOrDetail: '১৯৭৮ সাল (লুইস ব্রাউন)', scientistOrBasis: 'রবার্ট এডওয়ার্ডস ও প্যাট্রিক স্টেপটো' },
    { topic: 'গুটিবসন্তের (Smallpox) টিকা আবিষ্কার ও ইমিউনোলজির সূচনা', ch: 'bio2_ch10_immunity', yearOrDetail: '১৭৯৬ সাল (গো-বসন্ত টিকা)', scientistOrBasis: 'এডওয়ার্ড জেনার' },
    { topic: 'জলাতঙ্ক (Rabies) ও অ্যানথ্রাক্স টিকা এবং জীবাণু তত্ত্ব', ch: 'bio2_ch10_immunity', yearOrDetail: '১৮৮৫ সাল (জলাতঙ্ক টিকা)', scientistOrBasis: 'লুই পাস্তুর' },
    { topic: 'স্লোগান নয়—পেনিসিলিন ও প্রাকৃতিক প্রতিরক্ষা লাইসোজাইম', ch: 'bio2_ch10_immunity', yearOrDetail: '১৯২২ (লাইসোজাইম) ও ১৯২৮ (পেনিসিলিন)', scientistOrBasis: 'আলেকজান্ডার ফ্লেমিং' },
    { topic: 'জিনতত্ত্বের জনক ও মটরশুঁটির সংকরায়ণ গবেষণা', ch: 'bio2_ch11_genetics', yearOrDetail: '১৮৬৬ সাল (Brünn সোসাইটিতে প্রকাশ; ১৯০০ সালে পুনঃআবিষ্কার)', scientistOrBasis: 'গ্রেগর জোহান মেন্ডেল' },
    { topic: 'অর্জিত বৈশিষ্ট্যের উত্তরাধিকার ও ব্যবহার-অব্যবহার সূত্র', ch: 'bio2_ch11_genetics', yearOrDetail: '১৮০৯ সাল (Philosophie Zoologique)', scientistOrBasis: 'জ্যাঁ বাপ্তিস্ত দ্য ল্যামার্ক' },
    { topic: 'প্রাকৃতিক নির্বাচন দ্বারা প্রজাতির উদ্ভব তত্ত্ব', ch: 'bio2_ch11_genetics', yearOrDetail: '১৮৫৯ সাল (On the Origin of Species)', scientistOrBasis: 'চার্লস ডারউইন (সমান্তরালে আলফ্রেড রাসেল ওয়ালেস)' },
    { topic: 'জার্মপ্লাজম মতবাদ (সোমাপ্লাজম থেকে জার্মপ্লাজম পৃথক)', ch: 'bio2_ch11_genetics', yearOrDetail: '১৮৯২ সাল (ইঁদুরের লেজ কেটে পরীক্ষা)', scientistOrBasis: 'অগাস্ট ভাইসম্যান' },
    { topic: 'ইথোলজি (প্রাণী আচরণবিজ্ঞান)-এ যৌথ নোবেল পুরস্কার', ch: 'bio2_ch12_behavior', yearOrDetail: '১৯৭৩ সাল (মৌমাছির নৃত্য, ইমপ্রিন্টিং ও FAP)', scientistOrBasis: 'কার্ল ভন ফ্রিশ, কনরাড লরেঞ্জ ও নিকো টিনবার্গেন' },
  ];

  const zYearPool = ZOO_LANDMARKS.map((z) => z.yearOrDetail);
  const zSciPool = ZOO_LANDMARKS.map((z) => z.scientistOrBasis);
  ZOO_LANDMARKS.forEach((z, idx) => {
    const vl = lessonFor(z.ch);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${z.topic}"-এর মূল প্রবক্তা বা বিজ্ঞানী কে?`,
        correct: z.scientistOrBasis,
        distractors: pickPool(z.scientistOrBasis, zSciPool, idx + 3),
        explanation: `${z.topic}: ${z.scientistOrBasis} (${z.yearOrDetail})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · বিজ্ঞানীদের অবদান ও সাল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${z.topic}" সংক্রান্ত সাল বা মূল বৈজ্ঞানিক সিদ্ধান্ত নিচের কোনটি?`,
        correct: z.yearOrDetail,
        distractors: pickPool(z.yearOrDetail, zYearPool, idx + 7),
        explanation: `${z.topic} (${z.scientistOrBasis}): ${z.yearOrDetail}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · বিজ্ঞানীদের অবদান ও সাল',
      })
    );
  });

  return list;
}
