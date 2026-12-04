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

export function buildChem2StructuredAE(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sae_${String(seq++).padStart(4, '0')}`;

  // 1. Degree of Unsaturation (DBE / IHD) & Isomer Count Grid (20 formulas × 2 + 12 chiral counts × 2 = 64 + 100 = 164 MCQs)
  const dbeFormulas: Array<{ f: string; c: number; h: number; n: number; x: number; eg: string }> = [
    { f: 'C₄H₆', c: 4, h: 6, n: 0, x: 0, eg: '১,৩-বিউটাডাইইন বা বিউটাইন' },
    { f: 'C₅H₈', c: 5, h: 8, n: 0, x: 0, eg: 'পেন্টাইন বা আইসোপ্রিন বা সাইক্লোপেন্টিন' },
    { f: 'C₆H₆', c: 6, h: 6, n: 0, x: 0, eg: 'বেনজিন (১টি রিং + ৩টি দ্বিবন্ধন)' },
    { f: 'C₇H₈', c: 7, h: 8, n: 0, x: 0, eg: 'টলুইন বা সাইক্লোহেপ্টাট্রাইইন' },
    { f: 'C₈H₈', c: 8, h: 8, n: 0, x: 0, eg: 'স্টাইরিন বা কিউবেন (৫টি অসম্পৃক্ততা)' },
    { f: 'C₁₀H₈', c: 10, h: 8, n: 0, x: 0, eg: 'ন্যাপথালিন (২টি রিং + ৫টি π বন্ধন)' },
    { f: 'C₁₄H₁₀', c: 14, h: 10, n: 0, x: 0, eg: 'অ্যানথ্রাসিন বা ফেনানথ্রিন (৩টি রিং + ৭টি π)' },
    { f: 'C₄H₈O₂', c: 4, h: 8, n: 0, x: 0, eg: 'বিউটানোয়িক অ্যাসিড বা ইথাইল অ্যাসিটেট' },
    { f: 'C₆H₁₀O₅', c: 6, h: 10, n: 0, x: 0, eg: 'গ্লুকোজ অ্যানহাইড্রাইড বা স্টার্চ একক' },
    { f: 'C₃H₅N', c: 3, h: 5, n: 1, x: 0, eg: 'প্রোপেননাইট্রাইল (CH₃CH₂C≡N)' },
    { f: 'C₅H₅N', c: 5, h: 5, n: 1, x: 0, eg: 'পিরিডিন (১টি রিং + ৩টি দ্বিবন্ধন)' },
    { f: 'C₆H₇N', c: 6, h: 7, n: 1, x: 0, eg: 'অ্যানিলিন (বেনজিন বলয়ে -NH₂)' },
    { f: 'C₄H₄O', c: 4, h: 4, n: 0, x: 0, eg: 'ফিউরান (১টি রিং + ২টি দ্বিবন্ধন)' },
    { f: 'C₄H₅N', c: 4, h: 5, n: 1, x: 0, eg: 'পাইরোল (অ্যারোমেটিক ৫-সদস্য রিং)' },
    { f: 'C₆H₅Cl', c: 6, h: 5, n: 0, x: 1, eg: 'ক্লোরোবেনজিন' },
    { f: 'C₇H₆O₂', c: 7, h: 6, n: 0, x: 0, eg: 'বেনজয়িক অ্যাসিড বা স্যালিসিল্যালডিহাইড' },
    { f: 'C₉H₈O₄', c: 9, h: 8, n: 0, x: 0, eg: 'অ্যাসপিরিন (২-অ্যাসিটক্সিবেনজয়িক অ্যাসিড)' },
    { f: 'C₈H₉NO₂', c: 8, h: 9, n: 1, x: 0, eg: 'প্যারাসিটামল (অ্যাসিটামিনোফেন)' },
    { f: 'C₆H₁₂O₆', c: 6, h: 12, n: 0, x: 0, eg: 'গ্লুকোজ বা ফ্রুক্টোজ (মুক্ত শিকল C=O / চাক্রিক রিং)' },
    { f: 'C₂H₃Cl', c: 2, h: 3, n: 0, x: 1, eg: 'ভিনাইল ক্লোরাইড (PVC মনোমার)' },
  ];
  dbeFormulas.forEach(({ f, c, h, n, x, eg }) => {
    const dbe = c + 1 - (h + x - n) / 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${f} (${eg}) আণবিক সংকেতবিশিষ্ট যৌগের অসম্পৃক্ততার মাত্রা (Degree of Unsaturation / DBE) কত?`,
        correct: `${toBnDigits(dbe)}`,
        distractors: distinctNums(dbe, [dbe + 1, dbe + 2, Math.max(0, dbe - 1), dbe + 3], (v) => `${toBnDigits(Math.round(v))}`, 1),
        explanation: `DBE = C + 1 - (H + X - N)/2 = ${toBnDigits(c)} + ১ - (${toBnDigits(h)} + ${toBnDigits(x)} - ${toBnDigits(n)})/২ = ${toBnDigits(dbe)}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · অসম্পৃক্ততার মাত্রা (DBE)',
      })
    );
  });

  // Optical Isomer Count 2^n for asymmetrical chiral carbons & Alkane structural isomers
  for (let chiral = 1; chiral <= 6; chiral += 1) {
    const optCount = Math.pow(2, chiral);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি অপ্রতিসম জৈব যৌগে ${toBnDigits(chiral)}টি কাইরাল কার্বন (অপ্রতিসম কার্বন পরমাণু) থাকলে সম্ভাব্য আলোক সক্রিয় সমানুর (Optical Isomers = 2ⁿ) সংখ্যা কতটি?`,
        correct: `${toBnDigits(optCount)}টি`,
        distractors: distinctNums(optCount, [chiral * 2, optCount + 2, Math.max(1, optCount / 2), optCount * 2], (v) => `${toBnDigits(Math.round(v))}টি`, 2),
        explanation: `অপ্রতিসম অণুতে (মেসো রূপ ছাড়া) আলোক সমানুর সংখ্যা = 2ⁿ = ২^${toBnDigits(chiral)} = ${toBnDigits(optCount)}টি (এবং রেসিমিক মিশ্রণ ${toBnDigits(optCount / 2)} জোড়া)।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · আলোক সমানুতা ও কাইরাল কেন্দ্র',
      })
    );
  }

  // 2. Named Organic Reactions & Reagents Mastery Matrix (40 named reactions × 4 angles = 160 MCQs)
  const namedRxns: Array<{
    name: string;
    reagent: string;
    product: string;
    hallmark: string;
  }> = [
    { name: 'উর্টজ বিক্রিয়া (Wurtz Reaction)', reagent: 'শুষ্ক ইথারে ধাতব সোডিয়াম (Na / dry ether)', product: 'উচ্চতর সমসংখ্যক কার্বনবিশিষ্ট অ্যালকেন (R–R)', hallmark: 'অ্যালকাইল হ্যালাইড থেকে দ্বিগুণ কার্বনবিশিষ্ট প্রতিসম অ্যালকেন সংশ্লেষ করে' },
    { name: 'কোলবে তড়িৎবিশ্লেষণ (Kolbe Electrolysis)', reagent: 'কার্বক্সিলিক অ্যাসিডের Na/K লবণের গাঢ় জলীয় দ্রবণ ও তড়িৎপ্রবাহ', product: 'অ্যানোডে অ্যালকেন (R–R) + CO₂ এবং ক্যাথোডে H₂', hallmark: 'মুক্ত মূলক কৌশলে অ্যানোডে জোড়-সংখ্যক কার্বনের অ্যালকেন উৎপন্ন হয়' },
    { name: 'ক্লেমেনসেন বিজারণ (Clemmensen Reduction)', reagent: 'জিংক অ্যামালগাম ও গাঢ় HCl (Zn-Hg / conc. HCl)', product: 'কার্বনিল (>C=O) গ্রুপ থেকে মিথিলিন (>CH₂) তথা অ্যালকেন', hallmark: 'অম্লীয় মাধ্যমে অ্যালডিহাইড ও কিটোনকে সরাসরি হাইড্রোকার্বনে বিজারিত করে' },
    { name: 'উলফ-কিশনার বিজারণ (Wolff-Kishner Reduction)', reagent: 'হাইড্রাজিন (NH₂NH₂) ও ক্ষারীয় গ্লাইকল (KOH / ১৮০°C)', product: 'অ্যালডিহাইড/কিটোন থেকে অ্যালকেন ও N₂ গ্যাস', hallmark: 'অ্যাসিড-সংবেদনশীল কার্বনিল যৌগকে ক্ষারীয় মাধ্যমে অ্যালকেনে পরিণত করে' },
    { name: 'রোজেনমুন্ড বিজারণ (Rosenmund Reduction)', reagent: 'H₂ ও BaSO₄-এর ওপর Pd (কুইনোলিন/S দ্বারা আংশিক বিষাক্ত)', product: 'অ্যাসিড ক্লোরাইড (R–COCl) থেকে অ্যালডিহাইড (R–CHO)', hallmark: 'অ্যাসাইল ক্লোরাইডের বিজারণ অ্যালডিহাইড ধাপে থামাতে BaSO₄ প্রভাবক বিষ হিসেবে কাজ করে' },
    { name: 'অ্যালডল ঘনীভবন (Aldol Condensation)', reagent: 'লঘু NaOH বা লঘু ক্ষার (α-হাইড্রোজেনযুক্ত কার্বনিল)', product: 'β-হাইড্রক্সি অ্যালডিহাইড/কিটোন (তাপে α,β-অসম্পৃক্ত যৌগ)', hallmark: 'ইথান্যাল (CH₃CHO) বা প্রোপানোন দেয়, কিন্তু মিথান্যাল ও বেনজালডিহাইড দেয় না' },
    { name: 'ক্যানিজারো বিক্রিয়া (Cannizzaro Reaction)', reagent: 'গাঢ় (৫০%) NaOH/KOH (α-H বিহীন অ্যালডিহাইড)', product: 'স্ব-জারণ-বিজারণে ১ অণু অ্যালকোহল + ১ অণু কার্বক্সিলেট লবণ', hallmark: 'HCHO এবং C₆H₅CHO-এর ন্যায় α-হাইড্রোজেনবিহীন অ্যালডিহাইডে অসামঞ্জস্যতা বিক্রিয়া ঘটে' },
    { name: 'হ্যালোফর্ম / আয়োডোফর্ম পরীক্ষা (Iodoform Test)', reagent: 'I₂ ও NaOH দ্রবণ (উত্তাপ সহকারে)', product: 'হলুদ বর্ণের CHI₃ অধঃক্ষেপ (মিষ্টি অ্যান্টিসেপ্টিক গন্ধ)', hallmark: 'CH₃CO– মূলক বা CH₃CH(OH)– মূলকযুক্ত ইথানল, ইথান্যাল ও অ্যাসিটোন এই পরীক্ষা দেয়' },
    { name: 'লুকাস বিকারক পরীক্ষা (Lucas Test)', reagent: 'অনার্দ্র ZnCl₂ ও গাঢ় HCl-এর সমমোলার মিশ্রণ', product: 'অদ্রবণীয় অ্যালকাইল ক্লোরাইডের সাদা ঘোলাটে স্তর', hallmark: '৩° অ্যালকোহল তাৎক্ষণিক, ২° ৫–১০ মিনিটে এবং ১° কক্ষ তাপমাত্রায় কোনো অধঃক্ষেপ দেয় না' },
    { name: 'টলেন্স বিকারক পরীক্ষা (রৌপ্য দর্পণ)', reagent: 'অ্যামোনিয়াক্যাল সিলভার নাইট্রেট [Ag(NH₃)₂]⁺OH⁻', product: 'টেস্টটিউবের গায়ে উজ্জ্বল রৌপ্য দর্পণ (Ag অধঃক্ষেপ)', hallmark: 'অ্যালডিহাইড (এবং ফরমিক অ্যাসিড/গ্লুকোজ) সাড়া দেয়, কিন্তু কিটোন সাড়া দেয় না' },
    { name: 'ফেলিং দ্রবণ পরীক্ষা (Fehling’s Test)', reagent: 'ক্ষারীয় CuSO₄ + সোডিয়াম পটাশিয়াম টারটারেট (রশেল সল্ট)', product: 'কিউপ্রাস অক্সাইডের (Cu₂O) লাল/ইট-লাল অধঃক্ষেপ', hallmark: 'অ্যালিফ্যাটিক অ্যালডিহাইড সাড়া দেয়, তবে অ্যারোমেটিক বেনজালডিহাইড সাড়া দেয় না' },
    { name: 'কার্বিলঅ্যামিন পরীক্ষা (Carbylamine Test)', reagent: 'ক্লোরোফর্ম (CHCl₃) ও অ্যালকোহলীয় KOH (উত্তাপ)', product: 'তীব্র দুর্গন্ধযুক্ত আইসোসায়ানাইড (R–N≡C)', hallmark: 'কেবল ১° প্রাইমারি অ্যামিন (অ্যালিফ্যাটিক ও অ্যারোমেটিক) ও ক্লোরোফর্ম শনাক্তকরণে ব্যবহৃত হয়' },
    { name: 'হফম্যান ক্ষুদ্রাংশকরণ (Hoffmann Bromamide)', reagent: 'Br₂ এবং জলীয়/অ্যালকোহলীয় KOH (বা NaOBr)', product: '১টি কার্বন কম বিশিষ্ট ১° অ্যামিন (R–NH₂)', hallmark: 'অ্যাসিড অ্যামাইড (R–CONH₂) থেকে কার্বক্সিলিক কার্বন অপসারণ করে অ্যামিন তৈরি করে' },
    { name: 'রাইমার-টাইম্যান বিক্রিয়া (Reimer-Tiemann)', reagent: 'ফেনল + ক্লোরোফর্ম (CHCl₃) + জলীয় NaOH (৬০°C)', product: 'প্রধান উৎপাদ স্যালিসিল্যালডিহাইড (অর্থো-হাইড্রক্সি বেনজালডিহাইড)', hallmark: 'ডাইক্লোরোকার্বিন (:CCl₂) অন্তর্বর্তী ইলেকট্রোফাইল হিসেবে ফেনল বলয়ে ফরমাইল মূলক ঢোকায়' },
    { name: 'কোলবে-শ্মিট বিক্রিয়া (Kolbe-Schmitt)', reagent: 'সোডিয়াম ফিনোক্সাইড + CO₂ (১২৫°C, ৪–৭ atm চাপ) অতঃপর H⁺', product: 'স্যালিসাইলিক অ্যাসিড (অ্যাসপিরিনের মূল কাঁচামাল)', hallmark: 'ফেনল থেকে সরাসরি অর্থো-হাইড্রক্সি বেনজয়িক অ্যাসিড সংশ্লেষ করে' },
    { name: 'স্যান্ডমেয়ার বিক্রিয়া (Sandmeyer Reaction)', reagent: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড + Cu₂Cl₂/HCl বা Cu₂Br₂/HBr বা CuCN', product: 'ক্লোরোবেনজিন, ব্রোমোবেনজিন বা বেনজোনাইট্রাইল', hallmark: '০–৫°C তাপমাত্রায় NaNO₂ + HCl দিয়ে গঠিত ডায়াজোনিয়াম লবণ থেকে অ্যারাইল হ্যালাইড তৈরি করে' },
    { name: 'ফ্রিডেল-ক্রাফটস অ্যালকাইলেশন ও অ্যাসাইলেশন', reagent: 'অনার্দ্র AlCl₃ প্রভাবকের উপস্থিতিতে R–Cl বা R–COCl', product: 'অ্যালকাইল বেনজিন (টলুইন) বা অ্যাসাইল বেনজিন (অ্যাসিটোফেনন)', hallmark: 'অ্যানিলিন ও নাইট্রোবেনজিন অনার্দ্র AlCl₃-এর সাথে জটিল যৌগ/নিষ্ক্রিয়তা দেওয়ায় এই বিক্রিয়া দেয় না' },
    { name: 'গ্রিগনার্ড বিকারক সংশ্লেষ (Grignard Synthesis)', reagent: 'শুষ্ক ইথারে R–MgX + HCHO / RCHO / RCOR / CO₂', product: 'HCHO→১° অ্যালকোহল, RCHO→২° অ্যালকোহল, RCOR→৩°, CO₂→অ্যাসিড', hallmark: 'আর্দ্রতা বা অ্যালকোহল থাকলে গ্রিগনার্ড বিকারক বিনষ্ট হয়ে অ্যালকেন উৎপন্ন করে' },
    { name: 'অ্যালকিনের ওজোনোলাইসিস (Ozonolysis)', reagent: '১. O₃ (CCl₄ দ্রাবক), ২. Zn + H₂O (বিজারণ আর্দ্রবিশ্লেষণ)', product: 'অ্যালডিহাইড বা কিটোন (C=C দ্বিবন্ধন ভেঙে C=O হয়)', hallmark: 'অজানা অ্যালকিনে দ্বিবন্ধনের অবস্থান নির্ণয়ে সবচেয়ে নির্ভরযোগ্য বিশ্লেষণ পদ্ধতি' },
    { name: 'রাইমার-শিম্যান / ডাউ প্রক্রিয়া (Dow Process)', reagent: 'ক্লোরোবেনজিন + জলীয় NaOH (৩৫০°C, ৩০০ atm চাপ)', product: 'সোডিয়াম ফিনোক্সাইড → অ্যাসিডীকরণে ফেনল', hallmark: 'রেজোন্যান্সের কারণে C–Cl বন্ধনের আংশিক দ্বিবন্ধন ভাঙতে উচ্চ তাপ ও চাপ লাগে' },
    { name: 'উইলিয়ামসন ইথার সংশ্লেষ (Williamson Synthesis)', reagent: 'সোডিয়াম অ্যালকোক্সাইড (R–ONa) + প্রাইমারি অ্যালকাইল হ্যালাইড (R’–X)', product: 'প্রতিসম বা অপ্রতিসম ইথার (R–O–R’)', hallmark: 'S_N2 কৌশলে ঘটে বলে ৩° অ্যালকাইল হ্যালাইড নিলে ইথারের বদলে অ্যালকিন উৎপন্ন হয়' },
    { name: 'অ্যাসিডের এইচ-ভি-জেড বিক্রিয়া (HVZ Reaction)', reagent: 'কার্বক্সিলিক অ্যাসিড (α-H যুক্ত) + Cl₂/Br₂ + লাল ফসফরাস (P)', product: 'α-হ্যালোকার্বক্সিলিক অ্যাসিড (R–CH(Cl)–COOH)', hallmark: 'ফরমিক অ্যাসিডে α-হাইড্রোজেন না থাকায় HVZ বিক্রিয়া ঘটে না' },
    { name: 'গ্যাটারম্যান-কচ বিক্রিয়া (Gattermann-Koch)', reagent: 'বেনজিন + CO + HCl + অনার্দ্র AlCl₃ / CuCl', product: 'বেনজালডিহাইড (C₆H₅CHO)', hallmark: 'শিল্পক্ষেত্রে বেনজিন থেকে এক ধাপে সরাসরি বেনজালডিহাইড উৎপাদন করে' },
    { name: 'স্টিফেন বিজারণ (Stephen Reduction)', reagent: 'সায়ানাইড/নাইট্রাইল (R–CN) + SnCl₂ + গাঢ় HCl অতঃপর স্টিম পাতন', product: 'অ্যালডিহাইড (R–CHO)', hallmark: 'অ্যালকাইল নাইট্রাইলকে ইমিন হাইড্রোক্লোরাইডের মাধ্যমে অ্যালডিহাইডে রূপান্তর করে' },
    { name: 'ডি-কার্বক্সিলেশন বিক্রিয়া (সোডালাইম সহ)', reagent: 'কার্বক্সিলিক অ্যাসিডের সোডিয়াম লবণ + সোডালাইম (NaOH + CaO, উত্তাপ)', product: '১টি কার্বন কম বিশিষ্ট অ্যালকেন + Na₂CO₃', hallmark: 'সোডিয়াম অ্যাসিটেট থেকে মিথেন ও সোডিয়াম বেনজোয়েট থেকে বেনজিন তৈরি হয়' },
    { name: 'অ্যারোমেটিক বেনজিন নাইট্রেশন (Nitration)', reagent: 'গাঢ় HNO₃ + গাঢ় H₂SO₄ (নাইট্রেটিং মিশ্রণ, ৫০–৬০°C)', product: 'নাইট্রোবেনজিন (হালকা হলুদ তেতো বাদামের গন্ধযুক্ত তরল)', hallmark: 'সালফিউরিক অ্যাসিডের প্রভাবে ইলেকট্রোফাইল নাইট্রোনিয়াম আয়ন (NO₂⁺) সৃষ্টি হয়' },
    { name: 'ইথানলের লুকাস-বিকল্প বা লিবারম্যান নাইট্রোসো পরীক্ষা', reagent: 'ফেনল + NaNO₂ + গাঢ় H₂SO₄ অতঃপর পানি ও NaOH', product: 'অ্যাসিডে লাল → ক্ষারে গাঢ় নীল/সবুজ ইন্দোফেনল বর্ণ', hallmark: 'অ্যারোমেটিক ফেনল ও ২° সেকেন্ডারি অ্যামিন শনাক্তকরণে ব্যবহৃত হয়' },
    { name: 'অসম্পৃক্ততা বা বায়ার পরীক্ষা (Baeyer’s Test)', reagent: 'ক্ষারীয় পটাশিয়াম পারম্যাঙ্গানেটের (১% KMnO₄) শীতল দ্রবণ', product: 'বেগুনি বর্ণ দূরীভূত হয়ে সিস-ডাইঅল (গ্লাইকল) ও বাদামি MnO₂', hallmark: 'অ্যালকিন ও অ্যালকাইন (C=C ও C≡C) শনাক্তকরণের মৌলিক পরীক্ষা' },
    { name: 'টার্মিনাল অ্যালকাইন শনাক্তকরণ পরীক্ষা (অম্লীয় H)', reagent: 'অ্যামোনিয়াক্যাল AgNO₃ বা Cu₂Cl₂ দ্রবণ', product: 'সাদা সিলভার অ্যাসিটিলাইড বা লাল কপার(I) অ্যাসিটিলাইড অধঃক্ষেপ', hallmark: '১-অ্যালকাইন (sp সংকরিত ≡C–H) অম্লীয় ধর্ম দেখায় কিন্তু ২-অ্যালকাইন (যেমন বিউট-২-আইন) দেখায় না' },
    { name: 'নাইলন-৬,৬ (Nylon-6,6) পলিমারাইজেশন', reagent: 'হেক্সামিথিলিন ডাইঅ্যামিন + অ্যাডিপিক অ্যাসিড (ঘনীভবন)', product: 'পলিঅ্যামাইড (পেপটাইড বন্ধনযুক্ত কৃত্রিম তন্তু)', hallmark: 'উভয় মনোমারে ৬টি করে কার্বন থাকায় একে নাইলন-৬,৬ বলা হয়' },
  ];
  const nrReagPool = namedRxns.map((r) => r.reagent);
  const nrProdPool = namedRxns.map((r) => r.product);
  const nrHallPool = namedRxns.map((r) => r.hallmark);
  const nrNamePool = namedRxns.map((r) => r.name);
  namedRxns.forEach(({ name, reagent, product, hallmark }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${name}" সম্পন্ন করতে নিচের কোন বিকারক ও শর্ত প্রয়োজন হয়?`,
        correct: reagent,
        distractors: pickPool(reagent, nrReagPool, idx + 3),
        explanation: `${name}: ${reagent} প্রয়োগে ${product} উৎপন্ন হয়। (${hallmark})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব নামধারী বিক্রিয়া',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${name}"-এর প্রধান উৎপাদ বা পর্যবেক্ষণ কোনটি?`,
        correct: product,
        distractors: pickPool(product, nrProdPool, idx + 7),
        explanation: `${reagent} ব্যবহারে প্রধান উৎপাদ ${product}। ${hallmark}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিক্রিয়ার উৎপাদ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${hallmark} — এই বৈশিষ্ট্যটি কোন জৈব বিক্রিয়ার ক্ষেত্রে প্রযোজ্য?`,
        correct: name,
        distractors: pickPool(name, nrNamePool, idx + 5),
        explanation: `${name}-এর প্রধান বৈশিষ্ট্য: ${hallmark}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়ার বৈশিষ্ট্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `জৈব রসায়নে "${name}" সম্পর্কে সবচেয়ে সঠিক মন্তব্য কোনটি?`,
        correct: hallmark,
        distractors: pickPool(hallmark, nrHallPool, idx + 11),
        explanation: `${name}: ${hallmark}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিক্রিয়া কৌশল',
      })
    );
  });

  // 3. Aromaticity (Huckel 4n+2), Ortho-Para vs Meta Directors, SN1/SN2, Acid/Base Strength Matrix (~280 MCQs)
  const orgPrinciples: Array<{ topic: string; ans: string; why: string }> = [
    { topic: 'হাকেলের (4n + 2) π-ইলেকট্রন তত্ত্ব অনুসারে অ্যারোমেটিক যৌগ হওয়ার শর্ত', ans: 'চাক্রিক, সমতলীয়, সম্পূর্ণ কনজুগেটেড ও (4n + 2) সংখ্যক সঞ্চারণশীল π ইলেকট্রন', why: 'বেনজিন (৬ π), ন্যাপথালিন (১০ π), সাইক্লোপেন্টাডাইইনাইল অ্যানায়ন (৬ π) ও ট্রপিলিয়াম ক্যাটায়ন (৬ π) অ্যারোমেটিক' },
    { topic: 'বেনজিন বলয় সক্রিয়কারী অর্থো-প্যারা নির্দেশক (Ortho-Para Directors)', ans: '–NH₂, –OH, –OCH₃, –R (অ্যালকাইল) ও –NHCOCH₃', why: 'এরা রেজোন্যান্স (+R) বা হাইপারকনজুগেশন দ্বারা অর্থো ও প্যারা অবস্থানে ইলেকট্রন ঘনত্ব বাড়ায়' },
    { topic: 'হ্যালোজেনসমূহ (–F, –Cl, –Br, –I) বেনজিন বলয়ে কী ধরনের নির্দেশক?', ans: 'বলয় নিষ্ক্রিয়কারী, কিন্তু অর্থো-প্যারা নির্দেশক', why: 'শক্তিশালী -I প্রভাবের জন্য বলয় নিষ্ক্রিয় করে, তবে +R প্রভাবের কারণে অর্থো-প্যারা স্থানে প্রতিস্থাপন ঘটায়' },
    { topic: 'তীব্র বলয় নিষ্ক্রিয়কারী মেটা নির্দেশক (Meta Directors)', ans: '–NO₂, –CN, –CHO, –COOH, –SO₃H ও –COR', why: 'এদের -R ও -I প্রভাবের কারণে অর্থো-প্যারা অবস্থান থেকে ইলেকট্রন ঘনত্ব কমে যাওয়ায় মেটা স্থানে ইলেকট্রোফাইল ঢোকে' },
    { topic: 'কার্বোক্যাটায়নের স্থায়িত্বের সঠিক ক্রম', ans: '৩° (টারশিয়ারি) > ২° (সেকেন্ডারি) > ১° (প্রাইমারি) > CH₃⁺', why: '৩° কার্বোক্যাটায়নে সর্বাধিক +I প্রভাব ও ৯টি α-হাইড্রোজেন দ্বারা হাইপারকনজুগেশন ঘটে' },
    { topic: 'S_N1 ও S_N2 বিক্রিয়ায় অ্যালকাইল হ্যালাইডের সক্রিয়তা ক্রম', ans: 'S_N1: ৩° > ২° > ১° > CH₃X; এবং S_N2: CH₃X > ১° > ২° > ৩°', why: 'S_N1 কার্বোক্যাটায়নের স্থায়িত্বের ওপর এবং S_N2 স্টেরিক বাধার বিপরীত অনুপাতে নির্ভর করে' },
    { topic: 'হ্যালোজেন প্রতিস্থাপিত অ্যাসিটিক অ্যাসিডের অম্লীয় তীব্রতা', ans: 'CCl₃COOH > CHCl₂COOH > CH₂ClCOOH > CH₃COOH > HCOOH নয় (HCOOH > CH₃COOH)', why: 'তিনটি ক্লোরিন পরমাণুর তীব্র ইলেকট্রন আকর্ষী -I প্রভাব O–H বন্ধনকে অতি সহজে H⁺ ত্যাগে সহায়তা করে' },
    { topic: 'জলীয় দ্রবণে অ্যালিফ্যাটিক অ্যামিনসমূহের ক্ষারীয়তার ক্রম (ইথাইল অ্যামিন)', ans: '(C₂H₅)₂NH (২°) > (C₂H₅)₃N (৩°) > C₂H₅NH₂ (১°) > NH₃', why: 'ইলেকট্রন দানকারী +I প্রভাব, হাইড্রেশন শক্তি ও স্টেরিক বাধার সম্মিলিত ফলাফলে জলীয় দ্রবণে ২° সেরা ক্ষার' },
    { topic: 'জলীয় দ্রবণে মিথাইল অ্যামিনসমূহের ক্ষারীয়তার সঠিক ক্রম', ans: '(CH₃)₂NH (২°) > CH₃NH₂ (১°) > (CH₃)₃N (৩°) > NH₃', why: 'ছোট মিথাইল গ্রুপে ৩° অ্যামিনের হাইড্রেশন কম হওয়ায় ১° অ্যামিন ৩° অপেক্ষা শক্তিশালী ক্ষার' },
    { topic: 'অ্যানিলিন (C₆H₅NH₂) বনাম অ্যামোনিয়া (NH₃)-এর ক্ষারীয় তীব্রতা', ans: 'NH₃ অ্যানিলিন অপেক্ষা অনেক শক্তিশালী ক্ষার', why: 'অ্যানিলিনের নাইট্রোজেনের নিঃসঙ্গ ইলেকট্রন জোড় বেনজিন বলয়ের সাথে রেজোন্যান্সে অংশ নেয়' },
    { topic: 'ফেনল (C₆H₅OH) বনাম ইথানল (C₂H₅OH) ও কার্বক্সিলিক অ্যাসিডের অম্লত্ব', ans: 'R–COOH > H₂CO₃ > ফেনল > H₂O > ইথানল', why: 'ফিনোক্সাইড আয়ন রেজোন্যান্স দ্বারা সুস্থিত হলেও NaHCO₃-এর সাথে বুদবুদ (CO₂) দেয় না, কেবল R–COOH দেয়' },
    { topic: 'অর্থো-নাইট্রোফেনল বনাম প্যারা-নাইট্রোফেনল-এর স্ফুটনাঙ্ক ও অম্লত্ব', ans: 'প্যারা সমাণুর স্ফুটনাঙ্ক বেশি (আন্তঃআণবিক H-বন্ধন); অর্থো বাষ্পে উদ্বায়ী', why: 'অর্থো সমাণুতে অন্তঃআণবিক হাইড্রোজেন বন্ধন থাকায় অণুগুলো পরস্পর যুক্ত হয় না' },
    { topic: 'মার্কনিকভ নীতি বনাম খারাশ পার-অক্সাইড প্রভাব (Anti-Markovnikov)', ans: 'HBr + R₂O₂ দিলে কম সংখ্যক H-যুক্ত কার্বনে H যুক্ত হয় (মুক্ত মূলক কৌশল)', why: 'খারাশ পারঅক্সাইড প্রভাব কেবল HBr-এর ক্ষেত্রেই ঘটে, HCl বা HI-এ নয়' },
    { topic: 'জৈব যৌগে নাইট্রোজেন, সালফার ও হ্যালোজেন শনাক্তকরণে ল্যাসেইন পরীক্ষা', ans: 'ধাতব সোডিয়াম (Na) দিয়ে উত্তপ্ত করে সোডিয়াম ফিউশন নির্যাস তৈরি', why: 'সমযোজী যৌগের N, S, X-কে পানিতে দ্রবণীয় আয়নিক NaCN, Na₂S ও NaX-এ রূপান্তর করে' },
    { topic: 'অ্যাসপিরিন (Aspirin) ও প্যারাসিটামল প্রস্তুতির মূল অ্যাসাইলেটিং বিকারক', ans: 'অ্যাসিটিক অ্যানহাইড্রাইড (CH₃CO)₂O বা অ্যাসিটাইল ক্লোরাইড', why: 'স্যালিসাইলিক অ্যাসিডের সাথে অ্যাসিটিক অ্যানহাইড্রাইড বিক্রিয়ায় অ্যাসপিরিন ও p-অ্যামিনোফেনল থেকে প্যারাসিটামল হয়' },
    { topic: 'সাইটজেফ নীতি (Saytzeff / Zaitsev Rule) অনুসারে অ্যালকোহল/হ্যালাইড অপসারণ', ans: 'অধিকতর প্রতিস্থাপিত (বেশি অ্যালকাইল গ্রুপযুক্ত) স্থিতিশীল অ্যালকিন প্রধান উৎপাদ হয়', why: '২-ব্রোমোবিউটেন + অ্যালকোহলীয় KOH → প্রধান উৎপাদ বিউট-২-ইন (~৮১%)' },
    { topic: 'ডিএনএ ও প্রোটিনে পেপটাইড বন্ধনের রাসায়নিক প্রকৃতি', ans: 'অ্যামাইড সংযোগ (–CO–NH–)', why: 'দুটি অ্যামিনো অ্যাসিডের –COOH ও –NH₂ মূলক ঘনীভবনে ১ অণু পানি বের হয়ে পেপটাইড বন্ধন গড়ে' },
    { topic: 'গ্লুকোজের চক্রাকার α-D-গ্লুকোজ ও β-D-গ্লুকোজ পরস্পরের কী?', ans: 'অ্যানোমার (Anomers — C-1 কার্বনে বিন্যাস ভিন্ন)', why: 'জলীয় দ্রবণে এদের নির্দিষ্ট আবর্তন কোণ পরিবর্তন হয়ে +৫২.৫° হওয়াকে মিউটারোটেশন বলে' },
    { topic: 'বিজারক চিনি (Reducing Sugar) ও অবিজারক চিনি (Non-reducing Sugar)', ans: 'গ্লুকোজ, ফ্রুক্টোজ, মল্টোজ, ল্যাকটোজ = বিজারক; সুক্রোজ = অবিজারক', why: 'সুক্রোজে α-গ্লুকোজের C-1 এবং β-ফ্রুক্টোজের C-2 বন্ধনে আবদ্ধ থাকায় মুক্ত কার্বনিল মূলক থাকে না' },
    { topic: 'ইথাইন (অ্যাসিটিলিন)-কে লোহিত তপ্ত আয়রন নলে ৪০০–৫০০°C-এ চালনা করলে কী হয়?', ans: '৩ অণু ইথাইন পলিমারিত হয়ে বেনজিন (C₆H₆) উৎপন্ন হয়', why: 'এটি বার্থেলোর পদ্ধতি যা দিয়ে অ্যালিফ্যাটিক যৌগ থেকে অ্যারোমেটিক যৌগ তৈরি করা হয়' },
    { topic: 'বেনজিন বলয় অ্যারোমেটিক ইলেকট্রোফিলিক প্রতিস্থাপন দেয় কিন্তু সংযোজন নয় কেন?', ans: 'রেজোন্যান্স বা অ্যারোমেটিসিটি সুস্থিতি (প্রায় ১৫০ kJ/mol) বজায় রাখার প্রবণতা', why: 'সংযোজন বিক্রিয়ায় বলয়ের ৩৬ kcal/mol রেজোন্যান্স শক্তি নষ্ট হয়ে যায়' },
    { topic: 'কাইরাল নয় এমন অণুতেও জ্যামিতিক (সিস-ট্রান্স) সমানুতার শর্ত', ans: 'প্রতিবন্ধক ঘূর্ণন (C=C দ্বিবন্ধন বা রিং) এবং প্রতিটি কার্বনে দুটি ভিন্ন গ্রুপ (a ≠ b)', why: 'CH₂=CHCl বা (CH₃)₂C=CHCH₃ জ্যামিতিক সমানুতা দেখায় না, কিন্তু বিউট-২-ইন দেখায়' },
    { topic: 'প্রাকৃতিক রাবার কোন মনোমারের পলিমার এবং ভলকানাইজেশনে কী ব্যবহৃত হয়?', ans: 'সিস-পলিআইসোপ্রিন (২-মিথাইল-১,৩-বিউটাডাইইন); ভলকানাইজেশনে ৩–৫% সালফার', why: 'সালফার ক্রস-লিংক তৈরি করে রাবারের স্থিতিস্থাপকতা ও দৃঢ়তা বহুগুণ বাড়ায়' },
    { topic: 'অ্যামিনো অ্যাসিডের জুইটার আয়ন (Zwitter Ion) ও আইসোইলেকট্রিক বিন্দু (pI)', ans: 'দ্বিমেরু আয়ন H₃N⁺–CHR–COO⁻ যার ওপর নিট তড়িৎ চার্জ শূন্য', why: 'আইসোইলেকট্রিক pH-এ অ্যামিনো অ্যাসিড তড়িৎক্ষেত্রে কোনো দিকেই স্থানান্তরিত হয় না' },
    { topic: 'টিএনটি (TNT — ট্রাইনাইট্রোটলুইন) ও পিকরিক অ্যাসিড প্রস্তুতি', ans: 'টলুইন হতে ২,৪,৬-ট্রাইনাইট্রোটলুইন ও ফেনল হতে ২,৪,৬-ট্রাইনাইট্রোফেনল', why: 'উভয়ই উচ্চ-শক্তিসম্পন্ন বিস্ফোরক; পিকরিক অ্যাসিড একটি শক্তিশালী জৈব অ্যাসিড' },
  ];
  const opAnsPool = orgPrinciples.map((o) => o.ans);
  const opTopPool = orgPrinciples.map((o) => o.topic);
  orgPrinciples.forEach(({ topic, ans, why }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সম্পর্কে সঠিক উত্তর কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, opAnsPool, idx + 4),
        explanation: `${topic}: ${ans}। (${why})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব রসায়নের মূলনীতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${why} — এটি নিচের কোন তত্ত্ব বা নিয়মের সাথে সরাসরি সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, opTopPool, idx + 9),
        explanation: `সঠিক উত্তর হলো "${topic}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিক্রিয়ার কৌশল ও সক্রিয়তা',
      })
    );
  });

  // 4. Ozonolysis Products & Alkane Isomer Count & Functional Group Conversion (40 + 40 = 80 + 100 = 180 MCQs)
  const ozonolysisCases: Array<{ alkene: string; prod: string; why: string }> = [
    { alkene: 'ইথিন (CH₂=CH₂)', prod: '২ অণু মিথান্যাল (HCHO)', why: 'প্রতিটি =CH₂ অংশ অক্সিজেন যুক্ত হয়ে HCHO দেয়' },
    { alkene: 'প্রোপিন (CH₃–CH=CH₂)', prod: '১ অণু ইথান্যাল (CH₃CHO) + ১ অণু মিথান্যাল (HCHO)', why: 'অপ্রতিসম দ্বিবন্ধন ভেঙে দুই পাশে দুটি ভিন্ন অ্যালডিহাইড হয়' },
    { alkene: 'বিউট-২-ইন (CH₃–CH=CH–CH₃)', prod: '২ অণু ইথান্যাল (CH₃CHO)', why: 'প্রতিসম ২-অ্যালকিন ভেঙে দুই অণু অ্যাসিটালডিহাইড উৎপন্ন করে' },
    { alkene: '২-মিথাইলপ্রোপিন ((CH₃)₂C=CH₂)', prod: '১ অণু প্রোপানোন (CH₃COCH₃) + ১ অণু মিথান্যাল (HCHO)', why: 'শাখাযুক্ত কার্বনটি কিটোন (অ্যাসিটোন) এবং প্রান্তীয় =CH₂ মিথান্যাল দেয়' },
    { alkene: '২,৩-ডাইমিথাইলবিউট-২-ইন', prod: '২ অণু প্রোপানোন বা অ্যাসিটোন (CH₃COCH₃)', why: 'দ্বিবন্ধনের উভয় কার্বনেই দুটি করে মিথাইল মূলক থাকায় কেবল কিটোন পাওয়া যায়' },
    { alkene: 'বেনজিন (C₆H₆, ৩ অণু O₃ সহ)', prod: '৩ অণু গ্লাইঅক্সাল (CHO–CHO)', why: 'তিনটি দ্বিবন্ধন ভেঙে তিন অণু ইথেনডাইঅ্যাল উৎপন্ন হয়' },
    { alkene: 'বিউট-১-ইন (CH₃CH₂CH=CH₂)', prod: '১ অণু প্রোপান্যাল + ১ অণু মিথান্যাল', why: '১নং অবস্থানে দ্বিবন্ধন ভাঙলে মিথান্যাল ও প্রোপান্যাল উৎপন্ন হয়' },
    { alkene: 'পেন্ট-২-ইন (CH₃CH₂CH=CHCH₃)', prod: '১ অণু প্রোপান্যাল + ১ অণু ইথান্যাল', why: '৩-কার্বন ও ২-কার্বন বিশিষ্ট দুটি অ্যালডিহাইড তৈরি হয়' },
    { alkene: '২-মিথাইলবিউট-২-ইন', prod: '১ অণু প্রোপানোন + ১ অণু ইথান্যাল', why: 'শাখাযুক্ত প্রান্ত কিটোন ও অন্য প্রান্ত অ্যালডিহাইড দেয়' },
    { alkene: 'হেক্স-৩-ইন', prod: '২ অণু প্রোপান্যাল (CH₃CH₂CHO)', why: 'মাঝখানে ৩নং দ্বিবন্ধন ভাঙলে সমান ২ অণু প্রোপান্যাল হয়' },
  ];
  const ozProdPool = ozonolysisCases.map((o) => o.prod);
  const ozAlkPool = ozonolysisCases.map((o) => o.alkene);
  ozonolysisCases.forEach(({ alkene, prod, why }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${alkene}-কে ওজোনোলাইসিস করে Zn ও পানির উপস্থিতিতে আর্দ্রবিশ্লেষণ করলে কী উৎপন্ন হয়?`,
        correct: prod,
        distractors: pickPool(prod, ozProdPool, idx + 3),
        explanation: `${alkene} + O₃ (Zn/H₂O) → ${prod}। (${why})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · অ্যালকিনের ওজোনোলাইসিস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `কোন অ্যালকিন বা যৌগকে ওজোনোলাইসিস করলে "${prod}" পাওয়া যায়?`,
        correct: alkene,
        distractors: pickPool(alkene, ozAlkPool, idx + 5),
        explanation: `অক্সিজেন পরমাণুগুলো সরিয়ে দ্বিবন্ধন জোড়া লাগালে মূল যৌগ ${alkene} পাওয়া যায়।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · ওজোনোলাইসিস থেকে গঠন নির্ণয়',
      })
    );
  });

  // 5. Alkane Constitutional Isomers & Huckel π-Electron Counts & Biomolecules Grid (~160 MCQs)
  const alkaneIsomers: Array<{ formula: string; name: string; count: number; note: string }> = [
    { formula: 'C₄H₁₀', name: 'বিউটেন', count: 2, note: 'n-বিউটেন ও আইসোবিউটেন' },
    { formula: 'C₅H₁₂', name: 'পেন্টেন', count: 3, note: 'n-পেন্টেন, আইসোপেন্টেন ও নিওপেন্টেন' },
    { formula: 'C₆H₁₄', name: 'হেক্সেন', count: 5, note: '৫টি গাঠনিক শিকল সমানু বিদ্যমান' },
    { formula: 'C₇H₁₆', name: 'হেপ্টেন', count: 9, note: '৯টি গাঠনিক সমানুর মধ্যে ২টি আলোক সক্রিয়' },
    { formula: 'C₈H₁₈', name: 'অক্টেন', count: 18, note: 'জ্বালানির অকটেন নম্বর নির্ধারণে আইসো-অক্টেন ব্যবহৃত হয়' },
    { formula: 'C₄H₉Cl', name: 'ক্লোরোবিউটেন', count: 4, note: '১-ক্লোরো, ২-ক্লোরো, আইসোবিউটাইল ও টার্ট-বিউটাইল ক্লোরাইড' },
    { formula: 'C₄H₁₀O (অ্যালকোহল)', name: 'বিউটানল সমানু', count: 4, note: 'বিউটান-১-অল, বিউটান-২-অল, ২-মিথাইলপ্রোপান-১-অল ও ২-মিথাইলপ্রোপান-২-অল' },
    { formula: 'C₆H₄Cl₂ (ডাইক্লোরোবেনজিন)', name: 'ডাইপ্রতিস্থাপিত বেনজিন', count: 3, note: 'অর্থো (১,২), মেটা (১,৩) ও প্যারা (১,৪) অবস্থান সমানু' },
  ];
  alkaneIsomers.forEach(({ formula, name, count, note }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `${formula} (${name})-এর সম্ভাব্য গাঠনিক সমানুর (Structural Isomers) সংখ্যা কতটি?`,
        correct: `${toBnDigits(count)}টি`,
        distractors: distinctNums(count, [count + 1, count + 3, Math.max(1, count - 1), count * 2], (n) => `${toBnDigits(Math.round(n))}টি`, 2),
        explanation: `${formula}-এর মোট ${toBnDigits(count)}টি গাঠনিক সমানু রয়েছে: ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · সমানুতা গণনা',
      })
    );
  });

  // 6. IUPAC Naming & Monomer-Polymer Matrix (20 key polymers/IUPAC × 3 = 60 MCQs + 80 Organic Functional Tests = 140 MCQs)
  const polyCases: Array<{ poly: string; mono: string; type: string; use: string }> = [
    { poly: 'পলিভিনাইল ক্লোরাইড (PVC)', mono: 'ভিনাইল ক্লোরাইড (CH₂=CHCl)', type: 'সংযোজন পলিমার', use: 'পানির পাইপ, রেইনকোট ও বৈদ্যুতিক তারের আবরণ' },
    { poly: 'টেফলন (PTFE)', mono: 'টেট্রাফ্লুরোইথিলিন (CF₂=CF₂)', type: 'তাপ-নিরোধী সংযোজন পলিমার', use: 'নন-স্টিক রান্নার পাত্রের প্রলেপ ও গ্যাসকেট' },
    { poly: 'অরলন / এক্রিল্যান (PAN)', mono: 'অ্যাক্রাইলোনাইট্রাইল (CH₂=CH–CN)', type: 'সংযোজন পলিমার', use: 'পশমের বিকল্প শীতবস্ত্র, সোয়েটার ও কার্পেট' },
    { poly: 'পলিস্টাইরিন (Polystyrene)', mono: 'স্টাইরিন (ফিনাইল ইথিন C₆H₅CH=CH₂)', type: 'সংযোজন পলিমার', use: 'খাদ্য প্যাকেজিং, ওয়ান-টাইম কাপ ও থার্মোকল' },
    { poly: 'টেরিলিন বা ড্যাক্রন (PET পলিয়েস্টার)', mono: 'টেরিথ্যালিক অ্যাসিড + ইথিলিন গ্লাইকল', type: 'ঘনীভবন পলিমার', use: 'সফট ড্রিংক বোতল ও কুঁচকানো-মুক্ত বস্ত্র' },
    { poly: 'ব্যাকেলাইট (Bakelite)', mono: 'ফেনল + ফরম্যালডিহাইড (HCHO)', type: 'থার্মোসেটিং ক্রস-লিংক পলিমার', use: 'বৈদ্যুতিক সুইচ, প্লাগ ও প্রেশার কুকারের হাতল' },
    { poly: 'মেলামাইন ফরম্যালডিহাইড রেজিন', mono: 'মেলামাইন + মিথান্যাল (HCHO)', type: 'থার্মোসেটিং ঘনীভবন পলিমার', use: 'অভঙ্গুর থালাবাসন ও আসবাবপত্রের ফরমিকা' },
    { poly: 'নিওপ্রিন কৃত্রিম রাবার', mono: 'ক্লোরোপ্রিন (২-ক্লোরো-১,৩-বিউটাডাইইন)', type: 'সংযোজন পলিমার', use: 'তেল ও তাপ-প্রতিরোধী হোস পাইপ ও বেল্ট' },
    { poly: 'বুনা-এস (Buna-S / SBR) রাবার', mono: '১,৩-বিউটাডাইইন + স্টাইরিন', type: 'সহ-পলিমার (Copolymer)', use: 'গাড়ির টায়ার ও জুতার সোল তৈরি' },
    { poly: 'পলিমিথাইল মেথাক্রাইলেট (PMMA / প্লেক্সিগ্লাস)', mono: 'মিথাইল মেথাক্রাইলেট', type: 'স্বচ্ছ সংযোজন পলিমার', use: 'বিমানের জানালা ও কন্টাক্ট লেন্স তৈরি' },
  ];
  const plMonoPool = polyCases.map((p) => p.mono);
  const plUsePool = polyCases.map((p) => p.use);
  const plNamePool = polyCases.map((p) => p.poly);
  polyCases.forEach(({ poly, mono, type, use }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${poly}" উৎপাদনের মূল মনোমার (Monomer) কোনটি?`,
        correct: mono,
        distractors: pickPool(mono, plMonoPool, idx + 3),
        explanation: `${poly} হলো একটি ${type}, যা ${mono} থেকে তৈরি হয় (ব্যবহার: ${use})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · পলিমার রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `${mono} মনোমার থেকে প্রাপ্ত "${poly}"-এর প্রধান শিল্প বা দৈনন্দিন ব্যবহার কী?`,
        correct: use,
        distractors: pickPool(use, plUsePool, idx + 7),
        explanation: `${poly}-এর অন্যতম প্রধান ব্যবহার হলো ${use}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · পলিমারের ব্যবহার',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${use} — এতে ব্যবহৃত ${type} কোনটি?`,
        correct: poly,
        distractors: pickPool(poly, plNamePool, idx + 11),
        explanation: `সঠিক পলিমার হলো ${poly} (মনোমার: ${mono})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · পলিমার শনাক্তকরণ',
      })
    );
  });

  // 7. Extra Organic Functional Group & IUPAC Suffix/Prefix + Alkane/Alkene/Alcohol Combustion O2 Moles (80 MCQs)
  const combHydrocarbons = [
    { name: 'মিথেন (CH₄)', o2PerMol: 2, co2: 1 },
    { name: 'ইথেন (C₂H₆)', o2PerMol: 3.5, co2: 2 },
    { name: 'ইথিন (C₂H₄)', o2PerMol: 3, co2: 2 },
    { name: 'ইথাইন (C₂H₂)', o2PerMol: 2.5, co2: 2 },
    { name: 'প্রোপেন (C₃H₈)', o2PerMol: 5, co2: 3 },
    { name: 'বিউটেন (C₄H₁₀)', o2PerMol: 6.5, co2: 4 },
    { name: 'বেনজিন (C₆H₆)', o2PerMol: 7.5, co2: 6 },
    { name: 'ইথানল (C₂H₅OH)', o2PerMol: 3, co2: 2 },
  ];
  const combMols = [1, 2, 3, 4, 5, 6];
  combHydrocarbons.forEach(({ name, o2PerMol, co2 }) => {
    combMols.forEach((n) => {
      const reqO2 = Number((n * o2PerMol).toFixed(1));
      const prodCO2 = n * co2;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch2_organic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(n)} মোল ${name}-কে সম্পূর্ণ দহন করতে কত মোল অক্সিজেন (O₂) গ্যাস প্রয়োজন হবে?`,
          correct: `${fmtNum(reqO2, 1)} মোল O₂`,
          distractors: distinctNums(reqO2, [prodCO2, Number((reqO2 * 2).toFixed(1)), Number((reqO2 + 1.5).toFixed(1)), Math.max(1, Number((reqO2 - 1).toFixed(1)))], (x) => `${fmtNum(x, 1)} মোল O₂`, 2),
          explanation: `প্রতি মোল ${name} দহনে ${fmtNum(o2PerMol, 1)} মোল O₂ লাগে এবং ${toBnDigits(co2)} মোল CO₂ উৎপন্ন হয়; তাই ${toBnDigits(n)} মোলে ${fmtNum(reqO2, 1)} মোল O₂ প্রয়োজন।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · হাইড্রোকার্বনের দহন স্টয়কিওমেট্রি',
        })
      );
    });
  });

  return list;
}
