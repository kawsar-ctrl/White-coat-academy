import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function distinctNumericOpts(
  correctVal: number,
  candidates: number[],
  format: (n: number) => string,
  stepFallback = 4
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

export function buildBio2StructuredAF(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio2_af_${String(seq++).padStart(4, '0')}`;

  // 1. Animal Diploid / Haploid / G2 / Bivalent Chromosome Counts (14 species × 4 = 56 MCQs)
  const species2n = [
    { name: 'মানুষ (Homo sapiens)', n2: 46 },
    { name: 'শিম্পাঞ্জি ও গরিলা', n2: 48 },
    { name: 'রুই মাছ (Labeo rohita)', n2: 50 },
    { name: 'হাইড্রা (Hydra vulgaris)', n2: 30 },
    { name: 'স্ত্রী ঘাসফড়িং (Poekilocerus)', n2: 24 },
    { name: 'সোনাব্যাঙ (Hoplobatrachus)', n2: 26 },
    { name: 'রানি মৌমাছি (Apis mellifera)', n2: 32 },
    { name: 'ড্রোসোফিলা মাছি (Drosophila)', n2: 8 },
    { name: 'গৃহমাছি (Musca domestica)', n2: 12 },
    { name: 'ইঁদুর (Mus musculus)', n2: 40 },
    { name: 'বিড়াল (Felis catus)', n2: 38 },
    { name: 'কুকুর (Canis lupus)', n2: 78 },
    { name: 'ঘোড়া (Equus caballus)', n2: 64 },
    { name: 'কবুতর (Columba livia)', n2: 80 },
  ];

  species2n.forEach((sp, idx) => {
    const n = sp.n2 / 2;
    const g2Chromatids = sp.n2 * 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: idx < 6 ? 'medical' : 'board',
        question: `"${sp.name}"-এর স্বাভাবিক ডিপ্লয়েড (2n) দেহকোষে মোট কতটি ক্রোমোজোম বিদ্যমান?`,
        correct: `${toBnDigits(sp.n2)}টি`,
        distractors: distinctNumericOpts(sp.n2, [n, sp.n2 + 4, Math.max(4, sp.n2 - 4), sp.n2 * 2], (x) => `${toBnDigits(x)}টি`, 6),
        explanation: `${sp.name}-এর দেহকোষে ২n = ${toBnDigits(sp.n2)}টি (এবং গ্যামিটে n = ${toBnDigits(n)}টি) ক্রোমোজোম থাকে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · প্রাণীর ক্রোমোজোম সংখ্যা',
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
        question: `${sp.name} (2n = ${toBnDigits(sp.n2)})-এর হ্যাপ্লয়েড ডিম্বাণু বা শুক্রাণুতে ক্রোমোজোম সংখ্যা কতটি?`,
        correct: `${toBnDigits(n)}টি`,
        distractors: distinctNumericOpts(n, [sp.n2, n + 2, Math.max(2, n - 2), n + 6], (x) => `${toBnDigits(x)}টি`, 4),
        explanation: `মায়োসিসের ফলে গ্যামিটে ক্রোমোজোম সংখ্যা অর্ধেক হয়ে n = ${toBnDigits(n)}টি হয়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · গ্যামিট ক্রোমোজোম',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${sp.name} (2n = ${toBnDigits(sp.n2)})-এর প্রাথমিক জননকোষের প্রোফেজ-১ বা G2 দশায় মোট কতটি সিস্টার ক্রোমাটিড থাকে?`,
        correct: `${toBnDigits(g2Chromatids)}টি`,
        distractors: distinctNumericOpts(g2Chromatids, [sp.n2, n, g2Chromatids + 8, Math.max(8, g2Chromatids - 8)], (x) => `${toBnDigits(x)}টি`, 10),
        explanation: `S-দশায় DNA দ্বিগুণ হওয়ায় প্রতিটি ক্রোমোজোম ২টি করে ক্রোমাটিড ধারণ করে; তাই ২ × ${toBnDigits(sp.n2)} = ${toBnDigits(g2Chromatids)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ক্রোমাটিড গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${sp.name} (2n = ${toBnDigits(sp.n2)})-এর মায়োসিস-১ এর মেটাফেজ-১ ধাপে কোষের বিষুবীয় তলে কতটি বাইভ্যালেন্ট (টেট্রাড) সজ্জিত থাকে?`,
        correct: `${toBnDigits(n)}টি বাইভ্যালেন্ট`,
        distractors: distinctNumericOpts(n, [sp.n2, g2Chromatids, n + 3, Math.max(2, n - 2)], (x) => `${toBnDigits(x)}টি বাইভ্যালেন্ট`, 4),
        explanation: `দুটি হোমোলোগাস ক্রোমোজোম মিলে ১টি বাইভ্যালেন্ট গঠন করে; তাই ২n = ${toBnDigits(sp.n2)} থেকে ${toBnDigits(n)}টি বাইভ্যালেন্ট তৈরি হয়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · বাইভ্যালেন্ট সংখ্যা',
      })
    );
  });

  // 2. Arterial Blood Gas (ABG) Acid-Base Interpretation Drills (20 × 2 = 40 MCQs)
  const abgCases = [
    { ph: 7.22, pco2: 60, hco3: 24, diag: 'অসংযোজিত রেসপিরেটরি অ্যাসিডোসিস (হাইপোভেন্টিলেশন/COPD)', exp: 'pH <৭.৩৫ এবং উচ্চ pCO₂ (>৪৫ mmHg) শ্বাসতন্ত্রজনিত অম্লত্ব নির্দেশ করে।' },
    { ph: 7.25, pco2: 55, hco3: 25, diag: 'তীব্র রেসপিরেটরি অ্যাসিডোসিস (CO₂ ধারণ)', exp: 'অত্যধিক CO₂ রক্তে H₂CO₃ বাড়িয়ে pH ৭.২৫-এ নামিয়েছে।' },
    { ph: 7.52, pco2: 26, hco3: 23, diag: 'অসংযোজিত রেসপিরেটরি অ্যালকালোসিস (হাইপারভেন্টিলেশন)', exp: 'দ্রুত শ্বাসে প্রচুর CO₂ বেরিয়ে pCO₂ (<৩৫) কমায় ও pH (>৭.৪৫) বাড়ে।' },
    { ph: 7.56, pco2: 22, hco3: 24, diag: 'হাইপারভেন্টিলেশনজনিত রেসপিরেটরি অ্যালকালোসিস', exp: 'pCO₂ ২২ mmHg-এ নেমে যাওয়ায় রক্ত ক্ষারীয় হয়েছে।' },
    { ph: 7.20, pco2: 38, hco3: 14, diag: 'মেটাবলিক অ্যাসিডোসিস (যেমন DKA বা বৃক্ক বিকল)', exp: 'বাইকার্বনেট (HCO₃⁻ <২২ mEq/L) কমে যাওয়ায় রক্ত অম্লীয় হয়েছে।' },
    { ph: 7.18, pco2: 28, hco3: 11, diag: 'শ্বসন-ক্ষতিপূরণসহ মেটাবলিক অ্যাসিডোসিস (কুসমল শ্বাস)', exp: 'কম HCO₃⁻-এর বিপরীতে ফুসফুস দ্রুত CO₂ বের করে (pCO₂ ২৮) pH রক্ষার চেষ্টা করছে।' },
    { ph: 7.54, pco2: 43, hco3: 34, diag: 'মেটাবলিক অ্যালকালোসিস (অতিরিক্ত বমি ও HCl হারানো)', exp: 'বারবার বমিতে পাকস্থলির H⁺ হারানোয় HCO₃⁻ (>২৬) ও pH (>৭.৪৫) বেড়েছে।' },
    { ph: 7.49, pco2: 48, hco3: 35, diag: 'আংশিক ক্ষতিপূরণসহ মেটাবলিক অ্যালকালোসিস', exp: 'উচ্চ HCO₃⁻ (৩৫) ও উচ্চ pH (৭.৪৯); ফুসফুস CO₂ ধরে (৪৮) কিছুটা ভারসাম্য রাখছে।' },
    { ph: 7.40, pco2: 40, hco3: 24, diag: 'সম্পূর্ণ স্বাভাবিক অ্যাসিড-বেস ভারসাম্য', exp: 'pH ৭.৩৫–৭.৪৫, pCO₂ ৩৫–৪৫ mmHg ও HCO₃⁻ ২২–২৬ mEq/L সম্পূর্ণ স্বাভাবিক সীমায়।' },
    { ph: 7.36, pco2: 56, hco3: 32, diag: 'সম্পূর্ণ ক্ষতিপূরিত ক্রনিক রেসপিরেটরি অ্যাসিডোসিস', exp: 'দীর্ঘদিন উচ্চ pCO₂ (৫৬)-এর বিরুদ্ধে বৃক্ক অতিরিক্ত HCO₃⁻ (৩২) ধরে রেখে pH-কে ৭.৩৬-এ স্বাভাবিক করেছে।' },
    { ph: 7.44, pco2: 28, hco3: 18, diag: 'সম্পূর্ণ ক্ষতিপূরিত রেসপিরেটরি অ্যালকালোসিস (উচ্চ পর্বতবাস)', exp: 'কম pCO₂ (২৮)-এর বিপরীতে বৃক্ক HCO₃⁻ বের করে (১৮) pH-কে ৭.৪৪ সীমায় এনেছে।' },
    { ph: 7.28, pco2: 39, hco3: 17, diag: 'ল্যাকটিক অ্যাসিড বা ইউরেমিয়াজনিত মেটাবলিক অ্যাসিডোসিস', exp: 'pH ৭.২৮ (<৭.৩৫) ও কম HCO₃⁻ (১৭ <২২) সরাসরি মেটাবলিক অ্যাসিডোসিস।' },
  ];

  const allAbgDiags = abgCases.map((a) => a.diag);
  abgCases.forEach((abg, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একজন রোগীর ধমনীয় রক্ত পরীক্ষার (ABG) রিপোর্টে pH = ${toBnDigits(abg.ph)}, pCO₂ = ${toBnDigits(abg.pco2)} mmHg এবং HCO₃⁻ = ${toBnDigits(abg.hco3)} mEq/L পাওয়া গেলে এটি নিচের কোন অবস্থাকে নির্দেশ করে?`,
        correct: abg.diag,
        distractors: distinctStringOpts(abg.diag, allAbgDiags, idx),
        explanation: abg.exp,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ ও ৬ · ABG অ্যাসিড-বেস মূল্যায়ন',
      })
    );
  });

  // 3. Embryonic Germ Layer Origin of 40 Major Human Organs (40 × 2 = 80 MCQs)
  const germOrgans: { organ: string; layer: 'এক্টোডার্ম (Ectoderm)' | 'মেসোডার্ম (Mesoderm)' | 'এন্ডোডার্ম (Endoderm)'; note: string }[] = [
    { organ: 'মস্তিষ্ক ও সুষুম্নাকাণ্ড (সমগ্র স্নায়ুতন্ত্র)', layer: 'এক্টোডার্ম (Ectoderm)', note: 'নিউরাল টিউব ও নিউরাল ক্রেস্ট থেকে কেন্দ্রীয় ও প্রান্তীয় স্নায়ুতন্ত্র তৈরি হয়' },
    { organ: 'ত্বকের এপিডার্মিস, চুল, নখ ও ঘর্মগ্রন্থি', layer: 'এক্টোডার্ম (Ectoderm)', note: 'বাইরের এক্টোডার্ম থেকে ত্বকের এপিডার্মিস ও উপাঙ্গগুলো গঠিত হয় (ডার্মিস মেসোডার্ম থেকে)' },
    { organ: 'চোখের রেটিনা, কর্নিয়া এপিথেলিয়াম ও স্ফটিক লেন্স', layer: 'এক্টোডার্ম (Ectoderm)', note: 'অপটিক ভেসিকল ও লেন্স প্ল্যাকোড এক্টোডার্মাল উৎপত্তির' },
    { organ: 'দাঁতের বাইরের শক্ত এনামেল স্তর', layer: 'এক্টোডার্ম (Ectoderm)', note: 'দাঁতের কেবল এনামেল এক্টোডার্মাল (ভেতরের ডেন্টিন ও পাল্প মেসোডার্মাল)' },
    { organ: 'অগ্র ও পশ্চাৎ পিটুইটারি এবং পিনিয়াল গ্রন্থি', layer: 'এক্টোডার্ম (Ectoderm)', note: 'রাথকের থলি (মৌখিক এক্টোডার্ম) থেকে অগ্র পিটুইটারি ও ডায়েনসেফালন থেকে পশ্চাৎ পিটুইটারি হয়' },
    { organ: 'অ্যাড্রেনাল মেডুলা (ক্রোমাফিন কোষ)', layer: 'এক্টোডার্ম (Ectoderm)', note: 'নিউরাল ক্রেস্ট থেকে উদ্ভূত বলে অ্যাড্রেনাল মেডুলা এক্টোডার্মাল (কর্টেক্স মেসোডার্মাল)' },
    { organ: 'কানের অন্তঃকর্ণ (ককলিয়া ও অর্ধবৃত্তাকার নালি)', layer: 'এক্টোডার্ম (Ectoderm)', note: 'ওটিক প্ল্যাকোড থেকে অন্তঃকর্ণের সংবেদী আবরণী তৈরি হয়' },
    { organ: 'স্তন্যগ্রন্থি ও মুখগহ্বর-পায়ুনালির প্রান্তীয় আবরণী', layer: 'এক্টোডার্ম (Ectoderm)', note: 'স্টোমোডিয়াম ও প্রক্টোডিয়াম অঞ্চলের আবরণী এক্টোডার্ম উদ্ভূত' },
    { organ: 'হৃৎপিণ্ড, রক্তনালি ও সমস্ত রক্তকণিকা', layer: 'মেসোডার্ম (Mesoderm)', note: 'ল্যাটারাল প্লেট ও স্প্ল্যাঙ্কনিক মেসোডার্ম থেকে সমগ্র কার্ডিওভাসকুলার ও লিম্ফ্যাটিক তন্ত্র গঠিত' },
    { organ: 'সমগ্র মানব কঙ্কাল, অস্থি, তরুণাস্থি ও নটোকর্ড', layer: 'মেসোডার্ম (Mesoderm)', note: 'সোমাইটের স্ক্লেরোটোম অংশ মেরুদণ্ড ও কঙ্কাল তৈরি করে' },
    { organ: 'কঙ্কাল পেশি, মসৃণ পেশি ও হৃৎপেশি', layer: 'মেসোডার্ম (Mesoderm)', note: 'সোমাইটের মায়োটোম ও স্প্ল্যাঙ্কনিক মেসোডার্ম দেহের প্রায় সব পেশি গঠন করে (আইরিশ পেশি ব্যতীত)' },
    { organ: 'বৃক্ক (নেফ্রন), ইউরেটার ও মূত্রথলির ট্রাইগোন', layer: 'মেসোডার্ম (Mesoderm)', note: 'ইন্টারমিডিয়েট মেসোডার্ম থেকে প্রো-মেসো-মেটানেফ্রোস বৃক্ক তৈরি হয়' },
    { organ: 'শুক্রাশয়, ডিম্বাশয় ও প্রজনন নালিসমূহ', layer: 'মেসোডার্ম (Mesoderm)', note: 'ইউরোজেনিটাল রিজ থেকে জননগ্রন্থি ও জরায়ু-ডিম্বনালি তৈরি হয়' },
    { organ: 'ত্বকের গভীর ডার্মিস ও মেদকলা', layer: 'মেসোডার্ম (Mesoderm)', note: 'সোমাইটের ডার্মোটোম থেকে ত্বকের রক্তনালিসমৃদ্ধ ডার্মিস গঠিত হয়' },
    { organ: 'প্লীহা (Spleen) ও অ্যাড্রেনাল কর্টেক্স', layer: 'মেসোডার্ম (Mesoderm)', note: 'সিলোমিক এপিথেলিয়াম থেকে অ্যাড্রেনাল কর্টেক্স ও প্লীহা উৎপন্ন হয়' },
    { organ: 'দাঁতের ডেন্টিন, সিমেন্টাম ও পাল্প গহ্বর', layer: 'মেসোডার্ম (Mesoderm)', note: 'এক্টোডার্মাল এনামেল ছাড়া দাঁতের মূল অংশ মেসোডার্ম/নিউরাল ক্রেস্ট থেকে গঠিত' },
    { organ: 'চোখের স্ক্লেরা ও কোরয়েড আবরণ', layer: 'মেসোডার্ম (Mesoderm)', note: 'অক্ষিগোলকের বহিঃস্থ তন্তুময় ও রক্তবহ আবরণ মেসোডার্মাল' },
    { organ: 'পেরিটোনিয়াম, প্লুরা ও পেরিকার্ডিয়াম মেসোথেলিয়াম', layer: 'মেসোডার্ম (Mesoderm)', note: 'সিলোমীয় গহ্বরের আবরণী স্তরসমূহ মেসোডার্ম থেকে আসে' },
    { organ: 'পাকস্থলি, ক্ষুদ্রান্ত্র ও বৃহদন্ত্রের অন্তঃআবরণী মিউকোসা', layer: 'এন্ডোডার্ম (Endoderm)', note: 'আদি অন্ত্র (Archenteron) থেকে পৌষ্টিকনালির সমগ্র আবরণী ও গ্রন্থি তৈরি হয়' },
    { organ: 'যকৃত (Liver) ও পিত্তথলি', layer: 'এন্ডোডার্ম (Endoderm)', note: 'ফোরগাটের হেপাটিক ডাইভার্টিকুলাম থেকে যকৃতের হেপাটোসাইট ও পিত্তনালি গঠিত হয়' },
    { organ: 'অগ্ন্যাশয় (বহিঃক্ষরা ও আইলেটস উভয়ই)', layer: 'এন্ডোডার্ম (Endoderm)', note: 'ভেন্ট্রাল ও ডোরসাল প্যানক্রিয়াটিক বাড থেকে ডিওডেনাম সংলগ্ন অগ্ন্যাশয় গড়ে ওঠে' },
    { organ: 'শ্বাসনালি (ট্রাকিয়া), ব্রঙ্কাই ও ফুসফুসের অ্যালভিওলাস আবরণী', layer: 'এন্ডোডার্ম (Endoderm)', note: 'ফোরগাটের ভেন্ট্রাল ল্যারিংগোট্রাকিয়াল গ্রুভ থেকে সমগ্র শ্বসননালির এপিথেলিয়াম আসে' },
    { organ: 'থাইরয়েড, প্যারাথাইরয়েড ও থাইমাস গ্রন্থি', layer: 'এন্ডোডার্ম (Endoderm)', note: 'ফ্যারিঞ্জিয়াল পাউচ ও ফোরামেন সিকাম (এন্ডোডার্ম) থেকে এই অন্তঃক্ষরা গ্রন্থিগুলো উৎপন্ন হয়' },
    { organ: 'মধ্যকর্ণের গহ্বর ও ইউস্টেশিয়ান নালি', layer: 'এন্ডোডার্ম (Endoderm)', note: '১ম ফ্যারিঞ্জিয়াল পাউচের এন্ডোডার্ম থেকে মধ্যকর্ণের আবরণী আসে' },
    { organ: 'মূত্রথলির প্রধান আবরণী ও ইউরেথ্রার মিউকোসা', layer: 'এন্ডোডার্ম (Endoderm)', note: 'হাইন্ডগাটের ইউরোজেনিটাল সাইনাস থেকে মূত্রথলির ইউরোথেলিয়াম গঠিত হয়' },
    { organ: 'প্যালাটাইন টনসিলের ক্রিপ্ট আবরণী', layer: 'এন্ডোডার্ম (Endoderm)', note: '২য় ফ্যারিঞ্জিয়াল পাউচের এন্ডোডার্ম থেকে টনসিল এপিথেলিয়াম সৃষ্টি হয়' },
  ];

  const allLayerOpts = [
    'এক্টোডার্ম (Ectoderm)',
    'মেসোডার্ম (Mesoderm)',
    'এন্ডোডার্ম (Endoderm)',
    'অকোষীয় মেসোগ্লিয়া',
  ];

  germOrgans.forEach((g, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `ভ্রূণীয় পরিস্ফুটনের সময় মানবদেহের "${g.organ}" কোন প্রাথমিক জার্ম লেয়ার (ভ্রূণীয় স্তর) থেকে উৎপন্ন হয়?`,
        correct: g.layer,
        distractors: allLayerOpts.filter((x) => x !== g.layer),
        explanation: `${g.organ} উৎপন্ন হয় ${g.layer} থেকে। (${g.note})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ভ্রূণীয় স্তরের পরিণতি',
      })
    );

    const sameLayerFalse = germOrgans.filter((x) => x.layer !== g.layer).map((x) => x.organ);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `নিচের কোন অঙ্গ বা কলাটি "${g.layer}" থেকে উদ্ভূত?`,
        correct: g.organ,
        distractors: distinctStringOpts(g.organ, sameLayerFalse, idx + 2),
        explanation: `${g.organ} হলো ${g.layer}-উদ্ভূত অঙ্গ (${g.note})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · জার্ম লেয়ার শনাক্তকরণ',
      })
    );
  });

  // 4. Clinically Important Human Parasites, Vectors & Diseases (20 × 3 = 60 MCQs)
  const parasites = [
    { agent: 'Plasmodium falciparum / vivax', vector: 'স্ত্রী অ্যানোফিলিস (Anopheles) মশা', disease: 'ম্যালেরিয়া (RBC ও যকৃতে সাইজোগনি)', loc: 'মানব যকৃত ও লোহিত রক্তকণিকা' },
    { agent: 'Wuchereria bancrofti (ফাইলেরিয়া কৃমি)', vector: 'স্ত্রী কিউলেক্স (Culex) মশা', disease: 'ফাইলেরিয়াসিস বা গোদ রোগ (এলিফ্যান্টিয়াসিস)', loc: 'মানুষের লসিকানালি ও লসিকা গ্রন্থি' },
    { agent: 'ডেঙ্গু, চিকুনগুনিয়া ও জিকা ভাইরাস', vector: 'স্ত্রী এডিস (Aedes aegypti / albopictus) মশা', disease: 'ডেঙ্গু হেমোরেজিক জ্বর ও জয়েন্ট-ব্যাথা চিকুনগুনিয়া', loc: 'রক্তের শ্বেতকণিকা, এন্ডোথেলিয়াম ও অণুচক্রিকা' },
    { agent: 'Leishmania donovani (প্রোটোজোয়া)', vector: 'স্ত্রী বেলেমাছি / স্যান্ডফ্লাই (Phlebotomus)', disease: 'কালাজ্বর (Visceral Leishmaniasis)', loc: 'প্লীহা, যকৃত ও অস্থিমজ্জার ম্যাক্রোফেজ' },
    { agent: 'Trypanosoma gambiense', vector: 'সেটসি মাছি (Tsetse fly — Glossina)', disease: 'আফ্রিকান ঘুম রোগ (Sleeping Sickness)', loc: 'রক্ত ও সেরিব্রোস্পাইনাল ফ্লুইড (CSF)' },
    { agent: 'Entamoeba histolytica (অ্যামিবা)', vector: 'দূষিত পানি-খাবার ও ঘরের মাছি (রোগজীবাণু সিস্ট)', disease: 'অ্যামিবিক আমাশয় ও যকৃত ফোড়া', loc: 'বৃহদন্ত্রের মিউকোসা-সাবমিউকোসা' },
    { agent: 'Ascaris lumbricoides (গোলকৃমি)', vector: 'মাটি-দূষিত খাবার-হাতে ভ্রূণায়িত ডিম্বাণু', disease: 'অ্যাস্কারিয়াসিস (শিশুর পেটে ব্যথা ও অন্ত্র বন্ধ)', loc: 'মানুষের ক্ষুদ্রান্ত্রের লুমেন' },
    { agent: 'Taenia solium (শূকর ফিতাকৃমি)', vector: 'কম সেদ্ধ শূকরের মাংসে থাকা সিস্টিসার্কাস লার্ভা', disease: 'টিনিয়াসিস ও নিউরোসিস্টিসারকোসিস', loc: 'ক্ষুদ্রান্ত্র (অথবা ডিম্বাণু খেলে মস্তিষ্ক)' },
    { agent: 'Ancylostoma duodenale (বক্রকৃমি)', vector: 'খালি পায়ে ভেজা মাটি থেকে ফাইলারিফর্ম লার্ভার ত্বক ভেদ', disease: 'হুকওয়ার্ম অ্যানিমিয়া (রক্তচোষা কৃমিতে আয়রন ঘাটতি)', loc: 'ডিওডেনাম ও জেজুনামের শ্লেষ্মাঝিল্লি' },
    { agent: 'Enterobius vermicularis (গুঁড়াকৃমি/পিনওয়ার্ম)', vector: 'নখের ময়লা-বিছানা দিয়ে মুখপথে ডিম্বাণু (Autoinfection)', disease: 'শিশুর পায়ুদ্বারে রাতের প্রবল চুলকানি', loc: 'সিকাম ও বৃহদন্ত্রের প্রান্তভাগ' },
    { agent: 'Vibrio cholerae (কমা-আকৃতির ব্যাকটেরিয়া)', vector: 'দূষিত পানি ও কাঁচা সামুদ্রিক খাবার (ভাত-মাড়ের মতো পাতলা মল)', disease: 'কলেরা (তীব্র পানিশূন্যতা ও হাইপোভোলেমিক শক)', loc: 'ক্ষুদ্রান্ত্রের এপিথেলিয়ামের cAMP সক্রিয়ণ' },
    { agent: 'Salmonella enterica serovar Typhi', vector: 'দূষিত পানি-খাদ্য ও বাহকের (যেমন টাইফয়েড মেরি) মল', disease: 'টাইফয়েড জ্বর (ধাপে ধাপে ওঠা জ্বর ও অন্ত্র ছিদ্র)', loc: 'ক্ষুদ্রান্ত্রের পেয়ারস প্যাচ ও গলব্লাডার' },
    { agent: 'Yersinia pestis (প্লেগ ব্যাকটেরিয়া)', vector: 'ইঁদুরের গায়ের মাছি / র‍্যাট ফ্লি (Xenopsylla cheopis)', disease: 'বুবোনিক ও নিউমোনিক প্লেগ ("ব্ল্যাক ডেথ")', loc: 'লসিকা গ্রন্থি (বুবো) ও ফুসফুস' },
    { agent: 'Rickettsia prowazekii', vector: 'শরীরের উকুন (Pediculus humanus corporis)', disease: 'এপিডেমিক টাইফাস (রক্তনালির প্রদাহ ও র‍্যাশ)', loc: 'ক্ষুদ্র রক্তনালির এন্ডোথেলিয়াল কোষ' },
    { agent: 'Mycobacterium leprae (হ্যানসেন ব্যাসিলাস)', vector: 'দীর্ঘমেয়াদি শ্বাস-ফোঁটা ও ঘনিষ্ঠ সংস্পর্শ', disease: 'কুষ্ঠ রোগ বা লেপ্রোসি (ত্বক ও প্রান্তীয় স্নায়ু অবশতা)', loc: 'শীতল প্রান্তীয় সোয়ান কোষ ও ত্বক' },
    { agent: 'Clostridium botulinum', vector: 'নষ্ট টিনজাত বা বায়ুশূন্য সংরক্ষিত খাবার', disease: 'বোটুলিজম (সিন্যাপসে ACh রোধ হয়ে শ্বাসপেশি অবশ)', loc: 'নিউরোমাসকুলার জাংশন' },
    { agent: 'Sarcoptes scabiei (ক্ষুদ্র মাইট)', vector: 'আক্রান্ত ব্যক্তির ত্বক বা কাপড়ের সরাসরি সংস্পর্শ', disease: 'খোসপাঁচড়া (Scabies — আঙুলের ফাঁকে রাতের চুলকানি)', loc: 'ত্বকের স্ট্র্যাটাম কর্নিয়াম সুড়ঙ্গ' },
    { agent: 'Schistosoma haematobium (রক্ত ফ্লুক)', vector: 'স্বাদুপানির শামুক (মধ্যবর্তী পোষক) থেকে সার্কেরিয়া লার্ভা', disease: 'সিস্টোসোমিয়াসিস (মূত্রে রক্ত ও মূত্রথলি ক্যান্সার)', loc: 'মূত্রথলির শিরাজালিকা' },
  ];

  const allAgents = parasites.map((p) => p.agent);
  const allVectors = parasites.map((p) => p.vector);
  const allDiseases = parasites.map((p) => p.disease);

  parasites.forEach((pr, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `রোগ "${pr.disease}" সৃষ্টির জন্য সরাসরি দায়ী জীবাণু বা পরজীবী কোনটি?`,
        correct: pr.agent,
        distractors: distinctStringOpts(pr.agent, allAgents, idx),
        explanation: `${pr.agent} হলো ${pr.disease}-এর জীবাণু; বাহক/সংক্রমণ পথ: ${pr.vector}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · পরজীবী ও জনস্বাস্থ্য',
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
        question: `"${pr.agent}" মানবদেহে নিচের কোন বাহক বা সংক্রমণ মাধ্যমের সহায়তায় প্রবেশ করে?`,
        correct: pr.vector,
        distractors: distinctStringOpts(pr.vector, allVectors, idx + 3),
        explanation: `সংক্রমণ মাধ্যম: ${pr.vector} (লক্ষ্য স্থান: ${pr.loc})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ভেক্টর ও সংক্রমণ',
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
        question: `বাহক "${pr.vector}"-এর মাধ্যমে ছড়ানো "${pr.agent}" মানুষের কোন রোগ সৃষ্টি করে?`,
        correct: pr.disease,
        distractors: distinctStringOpts(pr.disease, allDiseases, idx + 5),
        explanation: `${pr.agent} প্রধানত ${pr.loc} আক্রমণ করে ${pr.disease} সৃষ্টি করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · সংক্রামক ব্যাধি তালিকা',
      })
    );
  });

  // 5. Human Brain Functional Regions & Normal Diagnostic Cutoff Drills (24 × 3 + 28 × 2 = 128 MCQs)
  const brainRegions = [
    { area: 'ব্রোকার এলাকা (Broca’s Area — বাম ফ্রন্টাল লোব)', fn: 'মুখ ও জিহ্বার পেশি চালিয়ে সাবলীলভাবে কথা বলার মোটর স্পিচ নিয়ন্ত্রণ' },
    { area: 'ওয়ের্নিকের এলাকা (Wernicke’s Area — বাম টেম্পোরাল)', fn: 'শোনা ও পড়া ভাষার অর্থ বোঝা ও বোধগম্য বাক্য গঠন করা' },
    { area: 'প্রি-সেন্ট্রাল জাইরাস (প্রাথমিক মোটর কর্টেক্স)', fn: 'দেহের বিপরীত পাশের ঐচ্ছিক কঙ্কাল পেশির সচেতন সঞ্চালন শুরু করা' },
    { area: 'পোস্ট-সেন্ট্রাল জাইরাস (প্রাথমিক সোমাটোসেন্সরি)', fn: 'ত্বক ও পেশি থেকে স্পর্শ, চাপ, তাপ ও ব্যথার অনুভূতি গ্রহণ করা' },
    { area: 'ক্যালকারাইন সালকাস (অক্সিপিটাল ভিজ্যুয়াল কর্টেক্স)', fn: 'চোখের রেটিনা থেকে অপটিক স্নায়ু হয়ে আসা দৃশ্যমান প্রতিবিম্ব বিশ্লেষণ করা' },
    { area: 'প্রিফ্রন্টাল কর্টেক্স', fn: 'ব্যক্তিত্ব, ভবিষ্যৎ পরিকল্পনা, নৈতিক বিচারবুদ্ধি ও আবেগ নিয়ন্ত্রণ করা' },
    { area: 'হিপোক্যাম্পাস (টেম্পোরাল লিম্বিক অংশ)', fn: 'স্বল্পমেয়াদি অভিজ্ঞতাকে স্থায়ী দীর্ঘমেয়াদি স্মৃতিতে রূপান্তর ও স্থানিক দিকনির্ণয়' },
    { area: 'অ্যামিগডালা (Amygdala)', fn: 'ভয়, আতঙ্ক, রাগ ও বিপদের আবেগমূলক স্মৃতি প্রক্রিয়াজাত করা' },
    { area: 'সাবস্ট্যান্সিয়া নাইগ্রা (মধ্যমস্তিষ্ক)', fn: 'বেসাল গ্যাংলিয়ায় ডোপামিন সরবরাহ করে সূক্ষ্ম ও মসৃণ অঙ্গচালনা নিশ্চিত করা' },
    { area: 'সুপিরিয়র ও ইনফিরিয়র কলিকুলাস', fn: 'যথাক্রমে আকস্মিক আলো ও শব্দের প্রতি দৃষ্টি-মাথা ঘোরানোর অক্ষি-কর্ণ রিফ্লেক্স' },
    { area: 'সুপ্রাকায়াজম্যাটিক নিউক্লিয়াস (হাইপোথ্যালামাস)', fn: 'দৈনিক ২৪ ঘণ্টার সার্কাডিয়ান জৈবিক ঘড়ি ও ঘুম-জাগরণ ছন্দ নিয়ন্ত্রণ' },
    { area: 'সুপ্রাঅপটিক ও প্যারাভেন্ট্রিকুলার নিউক্লিয়াস', fn: 'যথাক্রমে ADH (ভ্যাসোপ্রেসিন) ও অক্সিটোসিন হরমোন সংশ্লেষ করা' },
    { area: 'প্রি-অপটিক হাইপোথ্যালামিক কেন্দ্র', fn: 'দেহের থার্মোস্ট্যাট হিসেবে ঘাম, কাঁপুনি ও রক্তনালি প্রসারণে তাপমাত্রা ৩৭°C রাখা' },
    { area: 'নিউমোট্যাক্সিক ও অ্যাপনিউস্টিক কেন্দ্র (পন্স)', fn: 'মেডুলার শ্বাসকেন্দ্রকে প্রশ্বাসের গভীরতা ও হারের সূক্ষ্ম ছন্দময় সমন্বয় করা' },
    { area: 'কার্ডিওভাসকুলার ও ভাসোমোটর কেন্দ্র (মেডুলা)', fn: 'ব্যারোরিসেপ্টর সংকেত অনুযায়ী হৃৎস্পন্দন ও রক্তনালির ব্যাস তথা রক্তচাপ নিয়ন্ত্রণ' },
    { area: 'সেরেবেলার কর্টেক্স ও আর্বার ভিটা', fn: 'চলমান পেশির সূক্ষ্ম সমন্বয়, ভঙ্গি ও দেহের ভারসাম্য বজায় রাখা' },
    { area: 'থ্যালামাসের রিলে নিউক্লিয়াসসমূহ', fn: 'ঘ্রাণ ব্যতীত সব সংবেদী অনুভূতিকে সেরেব্রাল কর্টেক্সে পাঠানোর প্রধান গেটওয়ে' },
    { area: 'অ্যারিয়া পোস্ট্রিমা (মেডুলার কেমোরিসেপ্টর ট্রিগার জোন)', fn: 'রক্তে বিষাক্ত দ্রব্য বা ওষুধ শনাক্ত হলে BBB-র বাইরে থেকে বমির রিফ্লেক্স চালু করা' },
    { area: 'কর্পাস ক্যালোসাম', fn: '২৫ কোটি স্নায়ুতন্তুর মাধ্যমে বাম ও ডান সেরেব্রাল গোলার্ধের মধ্যে তথ্য বিনিময় ঘটানো' },
    { area: 'কোরয়েড প্লেক্সাস (মস্তিষ্কের ভেন্ট্রিকল)', fn: 'রক্তের প্লাজমা ছেঁকে পরিষ্কার সেরিব্রোস্পাইনাল ফ্লুইড (CSF) উৎপাদন করা' },
  ];

  const allBrainAreas = brainRegions.map((b) => b.area);
  const allBrainFns = brainRegions.map((b) => b.fn);

  brainRegions.forEach((br, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `মস্তিষ্কের "${br.area}"-র প্রধান ও সুনির্দিষ্ট কাজ কোনটি?`,
        correct: br.fn,
        distractors: distinctStringOpts(br.fn, allBrainFns, idx),
        explanation: `${br.area}-এর কাজ হলো: ${br.fn}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · মস্তিষ্কের কার্যকরী এলাকা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${br.fn}" — মস্তিষ্কের কোন সুনির্দিষ্ট কেন্দ্র বা অংশ এই কাজটি নিয়ন্ত্রণ করে?`,
        correct: br.area,
        distractors: distinctStringOpts(br.area, allBrainAreas, idx + 4),
        explanation: `এই কাজটি ${br.area} দ্বারা নিয়ন্ত্রিত হয়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · স্নায়ু কেন্দ্র শনাক্তকরণ',
      })
    );
  });

  // 6. Normal Human Diagnostic Lab Values Matrix (25 × 2 = 50 MCQs)
  const labVals = [
    { param: 'মানব রক্তের স্বাভাবিক ধমনীয় pH', val: '৭.৩৫ – ৭.৪৫ (গড়ে ৭.৪০)' },
    { param: 'প্রাপ্তবয়স্ক পুরুষের স্বাভাবিক লোহিত কণিকা (RBC)', val: '৪.৫ – ৫.৫ বা ৫.০–৫.৪ মিলিয়ন/mm³' },
    { param: 'স্বাভাবিক শ্বেত রক্তকণিকা (WBC) সংখ্যা', val: '৪,০০০ – ১১,০০০ কোষ/mm³' },
    { param: 'স্বাভাবিক অণুচক্রিকা (Platelet) সংখ্যা', val: '১,৫০,০০০ – ৪,০০,০০০/mm³' },
    { param: 'খালি পেটে (Fasting) স্বাভাবিক রক্তে গ্লুকোজ', val: '৭০ – ৯৯ mg/dL (৩.৯ – ৫.৫ mmol/L)' },
    { param: 'খাওয়ার ২ ঘণ্টা পর (PPBS) স্বাভাবিক গ্লুকোজ', val: '<১৪০ mg/dL (<৭.৮ mmol/L)' },
    { param: 'স্বাভাবিক সিরাম কোলেস্টেরল (Total)', val: '<২০০ mg/dL (LDL <১০০ কাম্য)' },
    { param: 'স্বাভাবিক সিরাম ক্রিয়েটিনিন (বৃক্ক সূচক)', val: '০.৬ – ১.৩ mg/dL' },
    { param: 'স্বাভাবিক গ্লোমেরুলার ফিল্ট্রেশন রেট (GFR)', val: '১২০ – ১২৫ mL/মিনিট (১৮০ লিটার/দিন)' },
    { param: 'স্বাভাবিক দৈনিক মূত্রের পরিমাণ ও pH', val: '১.০ – ১.৮ লিটার (গড়ে ১.৫ L), pH ৪.৫–৮.০ (গড়ে ৬.০)' },
    { param: 'স্বাভাবিক মানব দেহের তাপমাত্রা (মৌখিক)', val: '৩৭°C (৩৬.৫ – ৩৭.৫°C) বা ৯৮.৬°F' },
    { param: 'স্বাভাবিক হৃৎস্পন্দন (Resting HR) ও কার্ডিয়াক চক্র', val: '৬০ – ১০০ বার/মিনিট (গড়ে ৭২ bpm), ০.৮ সেকেন্ড' },
    { param: 'স্বাভাবিক বিশ্রামকালীন শ্বাসহার (Adult)', val: '১২ – ১৮ বার/মিনিট' },
    { param: 'একক সেরেব্রোস্পাইনাল ফ্লুইড (CSF) মোট স্থির পরিমাণ', val: '১৩০ – ১৫০ mL (দৈনিক উৎপাদন ~৫০০ mL)' },
    { param: 'স্বাভাবিক প্লাজমা প্রোটিনের মোট ঘনমাত্রা', val: '৬.০ – ৮.০ g/dL (অ্যালবুমিন ৩.৫–৫.০ g/dL)' },
    { param: 'স্বাভাবিক চোখের আন্তঃঅক্ষি চাপ (IOP)', val: '১০ – ২০ mmHg (>২১ mmHg গ্লুকোমা ঝুঁকি)' },
    { param: 'স্বাভাবিক বীর্যের পরিমাণ ও ফ্রুক্টোজযুক্ত pH', val: '২.৫ – ৫.০ mL, pH ৭.২ – ৭.৮ (ঈষৎ ক্ষারীয়)' },
    { param: 'রক্তে স্বাভাবিক হিমোগ্লোবিন (পুরুষ বনাম নারী)', val: 'পুরুষে ১৪–১৭.৫ g/dL ও নারীতে ১২–১৫.৫ g/dL' },
    { param: 'RBC-র গড় ব্যাস ও গড় আয়ুষ্কাল', val: '৭.২ – ৭.৫ মাইক্রোমিটার ও আয়ু ১২০ দিন' },
    { param: 'দৈনিক ক্ষরিত লালা ও গ্যাস্ট্রিক রসের স্বাভাবিক পরিমাণ', val: 'লালা ১.০–১.৫ লিটার ও গ্যাস্ট্রিক রস ২.০–২.৫ লিটার' },
    { param: 'ফুসফুসের টাইডাল ভলিউম (TV) ও ডেড স্পেস', val: 'TV প্রায় ৫০০ mL ও ডেড স্পেস প্রায় ১৫০ mL' },
    { param: 'সুস্থ প্লাজমার স্বাভাবিক অসমোলারিটি', val: '২৮০ – ২৯৫ mOsm/kg' },
    { param: 'রক্তে স্বাভাবিক Ca²⁺ ঘনমাত্রা (মোট সিরাম ক্যালসিয়াম)', val: '৮.৫ – ১০.৫ mg/dL' },
    { param: 'স্বাভাবিক ধমনীয় রক্তচাপ ও পালস প্রেসার', val: '১২০/৮০ mmHg (পালস প্রেসার ৪০ mmHg)' },
  ];

  const allLabVals = labVals.map((l) => l.val);
  const allLabParams = labVals.map((l) => l.param);

  labVals.forEach((lv, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: idx < 10 ? 'bio2_ch4_blood' : idx < 16 ? 'bio2_ch6_excretion' : 'bio2_ch3_digestion',
        visualLessonId: idx < 10 ? 'heart_cardiac' : idx < 16 ? 'nephron' : 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `সুস্থ প্রাপ্তবয়স্ক মানুষের ক্ষেত্রে "${lv.param}"-এর স্বাভাবিক আদর্শ মান কত?`,
        correct: lv.val,
        distractors: distinctStringOpts(lv.val, allLabVals, idx),
        explanation: `মেডিকেল মানদণ্ডে ${lv.param}-এর স্বাভাবিক পরিসীমা হলো ${lv.val}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ক্লিনিক্যাল রেফারেন্স মান',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: idx < 10 ? 'bio2_ch4_blood' : idx < 16 ? 'bio2_ch6_excretion' : 'bio2_ch3_digestion',
        visualLessonId: idx < 10 ? 'heart_cardiac' : idx < 16 ? 'nephron' : 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `স্বাভাবিক শারীরবৃত্তীয় মান "${lv.val}" — এটি নিচের কোন পরিমাপকটির সাথে সামঞ্জস্যপূর্ণ?`,
        correct: lv.param,
        distractors: distinctStringOpts(lv.param, allLabParams, idx + 5),
        explanation: `${lv.val} হলো ${lv.param}-এর স্বাভাবিক পরিমাপ।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ডায়াগনস্টিক মানদণ্ড',
      })
    );
  });

  return list;
}
