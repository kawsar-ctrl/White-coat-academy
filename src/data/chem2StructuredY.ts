import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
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

export function buildChem2StructuredY(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sy_${String(seq++).padStart(4, '0')}`;

  // 1. Ideal Gas Equation PV = nRT => M = wRT / PV OR Mass w = PVM / RT (8 gases × 5 pressures × 3 temps = 120 MCQs)
  const gasList = [
    { gas: 'CO₂', M: 44 },
    { gas: 'NH₃', M: 17 },
    { gas: 'CH₄', M: 16 },
    { gas: 'O₂', M: 32 },
    { gas: 'N₂', M: 28 },
    { gas: 'SO₂', M: 64 },
    { gas: 'Cl₂', M: 71 },
    { gas: 'He', M: 4 },
  ];
  const pGrid = [1.0, 1.5, 2.0, 2.5, 3.0];
  const tGrid = [
    { tc: 27, tk: 300 },
    { tc: 77, tk: 350 },
    { tc: 127, tk: 400 },
  ];
  gasList.forEach(({ gas, M }) => {
    pGrid.forEach((P) => {
      tGrid.forEach(({ tc, tk }) => {
        const V = 4.1;
        const w = Number(((P * V * M) / (0.082 * tk)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(tc)} °C তাপমাত্রায় ও ${toBnDigits(P)} atm চাপে ${toBnDigits(V)} L আয়তনের ${gas} গ্যাসের (M = ${toBnDigits(M)}) ভর প্রায় কত গ্রাম? (R = ০.০৮২ L·atm/mol·K)`,
            correct: `${toBnDigits(w)} g`,
            distractors: distinctNums(w, [Number((w * 2).toFixed(2)), Number((w / 2).toFixed(2)), Number((w + 3.5).toFixed(2)), Number((w * 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} g`, 2.4),
            explanation: `PV = (w/M)RT ⇒ w = PVM / RT = (${toBnDigits(P)} × ${toBnDigits(V)} × ${toBnDigits(M)}) / (০.০৮২ × ${toBnDigits(tk)}) ≈ ${toBnDigits(w)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · আদর্শ গ্যাস সমীকরণ',
          })
        );
      });
    });
  });

  // 2. Dalton's Partial Pressure Grid (6 gas mixtures × 4 total pressures = 24 MCQs)
  const mixtures = [
    { g1: 'N₂', m1: 28, w1: 28, g2: 'O₂', m2: 32, w2: 32 },
    { g1: 'H₂', m1: 2, w1: 4, g2: 'He', m2: 4, w2: 4 },
    { g1: 'CH₄', m1: 16, w1: 32, g2: 'O₂', m2: 32, w2: 32 },
    { g1: 'CO₂', m1: 44, w1: 44, g2: 'N₂', m2: 28, w2: 56 },
    { g1: 'NH₃', m1: 17, w1: 34, g2: 'N₂', m2: 28, w2: 28 },
    { g1: 'SO₂', m1: 64, w1: 64, g2: 'O₂', m2: 32, w2: 64 },
  ];
  const pTot = [1.5, 3.0, 4.5, 6.0];
  mixtures.forEach(({ g1, m1, w1, g2, m2, w2 }) => {
    const n1 = w1 / m1;
    const n2 = w2 / m2;
    const x1 = n1 / (n1 + n2);
    pTot.forEach((pt) => {
      const pp = Number((x1 * pt).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(w1)} g ${g1} এবং ${toBnDigits(w2)} g ${g2}-এর মিশ্রণের মোট চাপ ${toBnDigits(pt)} atm হলে ${g1}-এর আংশিক চাপ কত atm?`,
          correct: `${toBnDigits(pp)} atm`,
          distractors: distinctNums(pp, [Number(((1 - x1) * pt).toFixed(2)), Number((pt / 2).toFixed(2)), Number((pp + 0.8).toFixed(2)), Number((pp * 1.6).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} atm`, 0.5),
          explanation: `n(${g1})=${toBnDigits(n1)}, n(${g2})=${toBnDigits(n2)}; মোল ভগ্নাংশ X=${toBnDigits(Number(x1.toFixed(2)))}; তাই আংশিক চাপ P = X·P_total = ${toBnDigits(pp)} atm।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ডাল্টনের আংশিক চাপ সূত্র',
        })
      );
    });
  });

  // 3. Organic Chemistry Named Reactions & Diagnostic Tests Matrix (60 entries × 4 angles = 240 MCQs)
  const orgReactions: Array<{
    name: string;
    reactant: string;
    reagent: string;
    product: string;
    note: string;
  }> = [
    { name: 'ভোলার সংশ্লেষণ (১৮২৮)', reactant: 'অ্যামোনিয়াম সায়ানেট (NH₄CNO)', reagent: 'তাপ প্রয়োগ (পুনর্বিন্যাস)', product: 'ইউরিয়া (NH₂CONH₂)', note: 'প্রথম অজৈব যৌগ থেকে কৃত্রিমভাবে প্রস্তুত জৈব যৌগ' },
    { name: 'উর্টজ বিক্রিয়া (Wurtz)', reactant: 'অ্যালকাইল হ্যালাইড (2RX)', reagent: 'শুষ্ক ইথার মাধ্যমে Na ধাতু', product: 'জোড় সংখ্যক কার্বনের উচ্চতর অ্যালকেন (R–R)', note: 'মিথেন উর্টজ বিক্রিয়ায় তৈরি করা যায় না' },
    { name: 'উর্টজ-ফিটিগ বিক্রিয়া', reactant: 'ক্লোরোবেনজিন + মিথাইল ক্লোরাইড', reagent: 'শুষ্ক ইথারে Na ধাতু', product: 'টলুইন (মিথাইল বেনজিন)', note: 'অ্যালকাইল-অ্যারাইল সংযোগ বিক্রিয়া' },
    { name: 'ডিকার্বোক্সিলেশন (সোডালাইম)', reactant: 'সোডিয়াম অ্যাসিটেট (CH₃COONa)', reagent: 'সোডালাইম (NaOH + CaO) ও তাপ', product: 'মিথেন (CH₄) + Na₂CO₃', note: 'একটি কার্বন কম বিশিষ্ট অ্যালকেন তৈরি হয়' },
    { name: 'কোলবে তড়িৎবিশ্লেষণ', reactant: 'গাঢ় জলীয় পটাশিয়াম অ্যাসিটেট', reagent: 'তড়িৎবিশ্লেষণ (প্ল্যাটিনাম তড়িৎদ্বার)', product: 'অ্যানোডে ইথেন (C₂H₆) ও CO₂', note: 'মুক্ত মূলক কৌশলে জোড় কার্বনের অ্যালকেন/অ্যালকিন/অ্যালকাইন তৈরি' },
    { name: 'মার্কনিকভ সংযোজন', reactant: 'প্রোপিন (CH₃–CH=CH₂)', reagent: 'HBr (পারঅক্সাইডের অনুপস্থিতিতে)', product: '২-ব্রোমোপ্রোপেন (প্রধান উৎপাদ)', note: 'কার্বোক্যাটায়নের স্থায়িত্ব ৩° > ২° > ১° হওয়ায় এই নিয়ম প্রযোজ্য' },
    { name: 'অ্যান্টি-মার্কনিকভ (খারাশ) প্রভাব', reactant: 'প্রোপিন (CH₃–CH=CH₂)', reagent: 'HBr + জৈব পারঅক্সাইড (ROOR)', product: '১-ব্রোমোপ্রোপেন', note: 'শুধু HBr-এর ক্ষেত্রেই পারঅক্সাইড মুক্ত মূলক কৌশল ঘটে (HCl/HI-তে নয়)' },
    { name: 'ওজোনোলাইসিস (অ্যালকিন শনাক্তকরণ)', reactant: 'ইথিন বা ২-বিউটিন', reagent: 'O₃ এরপর Zn + H₂O (আর্দ্রবিশ্লেষণ)', product: 'অ্যালডিহাইড বা কিটোন', note: 'দ্বিবন্ধনের অবস্থান নির্ণয়ে ব্যবহৃত সবচেয়ে নির্ভরযোগ্য বিক্রিয়া' },
    { name: 'বেয়ার পরীক্ষা (অসম্পৃক্ততা)', reactant: 'অ্যালকিন বা অ্যালকাইন', reagent: 'শীতল ও ক্ষারীয় লঘু KMnO₄ দ্রবণ', product: 'সিস-ডাইঅল (গ্লাইকল) ও MnO₂ বাদামি বর্ণ', note: 'বেগুনি KMnO₄ বর্ণহীন হয়ে যাওয়া অসম্পৃক্ততার প্রমাণ' },
    { name: 'অ্যালকাইন-১ অম্লীয়তা পরীক্ষা', reactant: 'ইথাইন বা প্রোপাইন-১', reagent: 'অ্যামোনিয়াযুক্ত AgNO₃ বা Cu₂Cl₂', product: 'সাদা সিলভার অ্যাসিটাইলাইড বা লাল Cu₂C₂ অধঃক্ষেপ', note: 'বিউটাইন-২ প্রান্তীয় H না থাকায় এ সাড়া দেয় না' },
    { name: 'ইথাইনের প্যাল্যাডিয়াম-সংযোজন (লিন্ডলার)', reactant: '২-বিউটাইন (অ্যালকাইন)', reagent: 'H₂, Pd / BaSO₄ + কুইনোলিন', product: 'সিস-২-বিউটিন (Cis-alkene)', note: 'তরল NH₃-এ Na দ্বারা বিজারণে ট্রান্স-অ্যালকিন হয়' },
    { name: 'ক্যালসিয়াম কার্বাইড হতে অ্যাসিটিলিন', reactant: 'ক্যালসিয়াম কার্বাইড (CaC₂)', reagent: 'কক্ষ তাপমাত্রায় ফোঁটা ফোঁটা H₂O', product: 'ইথাইন (C₂H₂) গ্যাস ও Ca(OH)₂', note: 'ফল পাকানো ও অক্সি-অ্যাসিটিলিন শিখায় ব্যবহৃত হয়' },
    { name: 'ইথাইনের ত্রিমেরুকরণ (Trimerisation)', reactant: '৩ অণু ইথাইন (3 C₂H₂)', reagent: 'লোহিত তপ্ত লৌহ নল (৪৫০–৫০০ °C)', product: 'বেনজিন (C₆H₆)', note: 'প্রোপাইন নিলে ১,৩,৫-ট্রাইমিথাইল বেনজিন (মেসিটিলিন) গঠিত হয়' },
    { name: 'ক্লোরোফর্ম থেকে ফসজিন গ্যাস গঠন', reactant: 'ক্লোরোফর্ম (CHCl₃)', reagent: 'সূর্যালোক ও বায়ুর অক্সিজেন (O₂)', product: 'বিষাক্ত ফসজিন গ্যাস (COCl₂) + HCl', note: 'তাই ক্লোরোফর্ম গাঢ় রঙিন বোতলে ১% ইথানলসহ সংরক্ষণ করা হয়' },
    { name: 'লুকাস বিকারক পরীক্ষা (১°, ২°, ৩° অ্যালকোহল)', reactant: 'অ্যালকোহল (১°, ২° ও ৩°)', reagent: 'অনার্দ্র ZnCl₂ ও গাঢ় HCl মিশ্রণ', product: 'সাদা অদ্রবণীয় অ্যালকাইল ক্লোরাইডের ঘোলাটে ভাব', note: '৩° তাৎক্ষণিক, ২° ৫–১০ মিনিটে এবং ১° সাধারণ তাপমাত্রায় সাড়া দেয় না' },
    { name: 'আয়োডোফর্ম বিক্রিয়া (হ্যালোফর্ম)', reactant: 'CH₃CO– বা CH₃CH(OH)– মূলকযুক্ত যৌগ', reagent: 'I₂ ও NaOH / Na₂CO₃ (তাপ)', product: 'হলুদ স্ফটিকাকার আয়োডোফর্ম (CHI₃)', note: 'ইথানল, ইথান্যাল, প্রোপানোন দেয়; মিথানল ও প্রোপান্যাল দেয় না' },
    { name: 'গ্রিগনার্ড বিকারক + মিথান্যাল', reactant: 'RMgX + ফরম্যালডিহাইড (HCHO)', reagent: 'শুষ্ক ইথার অতঃপর H₃O⁺', product: '১° (প্রাইমারি) অ্যালকোহল (R–CH₂OH)', note: 'অন্য অ্যালডিহাইডে ২° এবং কিটোনে ৩° অ্যালকোহল তৈরি হয়' },
    { name: 'গ্রিগনার্ড বিকারক + শুষ্ক বরফ', reactant: 'RMgX + কঠিন CO₂', reagent: 'শুষ্ক ইথার অতঃপর H₃O⁺', product: 'কার্বক্সিলিক অ্যাসিড (R–COOH)', note: 'কার্বন শিকল ১টি কার্বন বৃদ্ধি পায়' },
    { name: 'ফেনল থেকে পিকরিক অ্যাসিড', reactant: 'ফেনল (C₆H₅OH)', reagent: 'গাঢ় HNO₃ ও গাঢ় H₂SO₄ মিশ্রণ', product: '২,৪,৬-ট্রাইনাইট্রোফেনল (পিকরিক অ্যাসিড)', note: '–OH অত্যন্ত সক্রিয়কারী অর্থো-প্যারা নির্দেশক হওয়ায় তীব্র নাইট্রেশন ঘটে' },
    { name: 'রাইমার-টাইমান বিক্রিয়া', reactant: 'ফেনল (C₆H₅OH)', reagent: 'ক্লোরোফর্ম (CHCl₃) ও গাঢ় NaOH (৬০ °C)', product: 'স্যালিসাইল অ্যালডিহাইড (অর্থো-প্রধান)', note: 'CHCl₃-এর বদলে CCl₄ নিলে স্যালিসাইলিক অ্যাসিড পাওয়া যায়' },
    { name: 'কোলবে-স্মিট বিক্রিয়া', reactant: 'সোডিয়াম ফিনেট (C₆H₅ONa)', reagent: 'CO₂ (১২৫ °C, ৪–৭ atm) অতঃপর HCl', product: 'স্যালিসাইলিক অ্যাসিড (অ্যাসপিরিন পূর্বসূরি)', note: 'স্যালিসাইলিক অ্যাসিডের সাথে অ্যাসিটিক অ্যানহাইড্রাইড বিক্রিয়ায় অ্যাসপিরিন হয়' },
    { name: 'উইলিয়ামসন ইথার সংশ্লেষণ', reactant: 'সোডিয়াম অ্যালকোক্সাইড (RONa) + ১° R′X', reagent: 'উত্তপ্ত ইথারীয় মাধ্যম (SN2)', product: 'প্রতিসম বা অপ্রতিসম ইথার (R–O–R′)', note: '৩° হ্যালাইড নিলে ইথারের বদলে অপসারণে অ্যালকিন তৈরি হয়' },
    { name: 'জিয়াইসেল পদ্ধতি (ইথার বন্ধন বিভাজন)', reactant: 'ডাই-ইথাইল ইথার বা অ্যানিসোল', reagent: 'অতিরিক্ত গাঢ় ও উত্তপ্ত HI', product: 'অ্যালকাইল আয়োডাইড + ফেনল/অ্যালকোহল', note: 'মিথোক্সি মূলক পরিমাণ নির্ণয়ে ব্যবহৃত হয়' },
    { name: 'অ্যালডল ঘনীভবন বিক্রিয়া', reactant: 'α-হাইড্রোজেনযুক্ত অ্যালডিহাইড/কিটোন (ইথান্যাল)', reagent: 'লঘু NaOH দ্রবণ (১০%)', product: 'β-হাইড্রোক্সি বিউটার্যালডিহাইড (অ্যালডল)', note: 'উত্তপ্ত করলে পানি অপসারণে α,β-অসম্পৃক্ত অ্যালডিহাইড তৈরি হয়' },
    { name: 'ক্যানিজারো বিক্রিয়া', reactant: 'α-হাইড্রোজেনবিহীন অ্যালডিহাইড (HCHO, C₆H₅CHO)', reagent: 'গাঢ় NaOH / KOH (৫০%)', product: 'একই অণুর জারণ-বিজারণে অ্যাসিড লবণ + অ্যালকোহল', note: 'অস্বাভাবিক অসামঞ্জস্যতা (Disproportionation) বিক্রিয়া' },
    { name: 'টলেন বিকারক (রৌপ্য দর্পণ পরীক্ষা)', reactant: 'সকল অ্যালডিহাইড (RCHO ও ফর্মিক অ্যাসিড)', reagent: 'অ্যামোনিয়াযুক্ত সিলভার নাইট্রেট [Ag(NH₃)₂]⁺', product: 'টেস্টটিউবের গায়ে উজ্জ্বল রৌপ্য দর্পণ (Ag)', note: 'কিটোন টলেন বিকারকের সাথে বিক্রিয়া করে না' },
    { name: 'ফেহলিং দ্রবণ পরীক্ষা', reactant: 'অ্যালিফ্যাটিক অ্যালডিহাইড (ইথান্যাল, গ্লুকোজ)', reagent: 'CuSO₄ + ক্ষারীয় সোডিয়াম পটাশিয়াম টারটারেট', product: 'লালচে কিউপ্রাস অক্সাইড (Cu₂O) অধঃক্ষেপ', note: 'বেনজ্যালডিহাইড ও কিটোন ফেহলিং দ্রবণে সাড়া দেয় না' },
    { name: '২,৪-DNP (ব্র্যাডি বিকারক) পরীক্ষা', reactant: 'সকল অ্যালডিহাইড ও কিটোন (>C=O মূলক)', reagent: '২,৪-ডাইনাইট্রোফিনাইল হাইড্রাজিন', product: 'হলুদ-কমলা-লাল বর্ণের হাইড্রাজোন অধঃক্ষেপ', note: 'কার্বনাইল মূলক (>C=O) শনাক্তকরণের সাধারণ পরীক্ষা' },
    { name: 'ক্লিমেনসেন বিজারণ', reactant: 'অ্যালডিহাইড বা কিটোন (>C=O)', reagent: 'জিংক অ্যামালগাম (Zn–Hg) ও গাঢ় HCl', product: 'মিথিলিন মূলকবিশিষ্ট অ্যালকেন (>CH₂)', note: 'অ্যাসিড সংবেদনশীল যৌগে উলফ-কিশনার (NH₂NH₂ + KOH) শ্রেয়' },
    { name: 'উলফ-কিশনার বিজারণ', reactant: 'কার্বনাইল যৌগ (>C=O)', reagent: 'হাইড্রাজিন (NH₂NH₂) ও KOH/ইথিলিন গ্লাইকল', product: 'সমসংখ্যক কার্বনের অ্যালকেন (>CH₂)', note: 'ক্ষারীয় মাধ্যমে কার্বনাইল মূলককে অ্যালকেনে পরিণত করে' },
    { name: 'রোজেনমুন্ড বিজারণ', reactant: 'অ্যাসিড ক্লোরাইড (R–COCl)', reagent: 'H₂, Pd/BaSO₄ + S (বিষ প্রভাবক)', product: 'অ্যালডিহাইড (R–CHO)', note: 'BaSO₄ প্যাল্যাডিয়ামের সক্রিয়তা কমিয়ে অ্যালকোহল হওয়া আটকায়' },
    { name: 'স্টিফেন বিক্রিয়া', reactant: 'অ্যালকাইল সায়ানাইড / নাইট্রাইল (R–CN)', reagent: 'SnCl₂ + HCl অতঃপর স্টিম আর্দ্রবিশ্লেষণ', product: 'অ্যালডিহাইড (R–CHO)', note: 'ইমিন অন্তর্বর্তী যৌগের মাধ্যমে অ্যালডিহাইড প্রস্তুত হয়' },
    { name: 'হেল-ভোলহার্ড-জেলিনস্কি (HVZ) বিক্রিয়া', reactant: 'α-H যুক্ত কার্বক্সিলিক অ্যাসিড (CH₃COOH)', reagent: 'Cl₂ বা Br₂ + লোহিত ফসফরাস (লাল P)', product: 'α-হ্যালোকার্বক্সিলিক অ্যাসিড', note: 'ফর্মিক অ্যাসিডে α-H না থাকায় HVZ বিক্রিয়া দেয় না' },
    { name: 'হফম্যান ক্ষুদ্রাংশকরণ (ডিগ্রেডেশন)', reactant: '১° অ্যামাইড (R–CONH₂)', reagent: 'Br₂ ও জলীয় বা অ্যালকোহলীয় KOH (৪ মোল)', product: '১টি কার্বন কম বিশিষ্ট প্রাইমারি অ্যামিন (R–NH₂)', note: 'অ্যাসিটামাইড থেকে মিথাইলঅ্যামিন প্রস্তুতির প্রধান উপায়' },
    { name: 'কার্বিল অ্যামিন (আইসোসায়ানাইড) পরীক্ষা', reactant: '১° অ্যামিন (অ্যালিফ্যাটিক বা অ্যারোমেটিক)', reagent: 'ক্লোরোফর্ম (CHCl₃) ও অ্যালকোহলীয় KOH', product: 'অসহ্য দুর্গন্ধযুক্ত আইসোসায়ানাইড (R–NC)', note: '২° ও ৩° অ্যামিন কার্বিল অ্যামিন পরীক্ষা দেয় না' },
    { name: 'হিনসবার্গ বিকারক পরীক্ষা', reactant: '১°, ২° ও ৩° অ্যামিনের পৃথকীকরণ', reagent: 'বেনজিন সালফোনিল ক্লোরাইড (C₆H₅SO₂Cl) ও KOH', product: '১° দ্রবণীয়, ২° অদ্রবণীয় এবং ৩° বিক্রিয়াহীন', note: 'তিন শ্রেণির অ্যামিন আলাদা করার পরীক্ষামূলক পদ্ধতি' },
    { name: 'ডায়াজোটাইজেশন বিক্রিয়া', reactant: 'অ্যানিলিন (C₆H₅NH₂)', reagent: 'NaNO₂ + গাঢ় HCl (০–৫ °C তাপমাত্রা)', product: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড (C₆H₅N₂⁺Cl⁻)', note: 'তাপমাত্রা ৫ °C ছাড়ালে ফেনলে ভেঙে যায়' },
    { name: 'স্যান্ডমেয়ার বিক্রিয়া', reactant: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড', reagent: 'Cu₂Cl₂/HCl বা Cu₂Br₂/HBr বা CuCN', product: 'হ্যালোবেনজিন বা বেনজোনাইট্রাইল', note: 'Cu চূর্ণ + HCl নিলে তাকে গ্যাটারম্যান বিক্রিয়া বলে' },
    { name: 'এজো যুগলায়ন (Coupling) বিক্রিয়া', reactant: 'বেনজিন ডায়াজোনিয়াম লবণ + ফেনল/অ্যানিলিন', reagent: 'ক্ষারীয় বা মৃদু অম্লীয় মাধ্যম (০–৫ °C)', product: 'কমলা-লাল বর্ণের অ্যাজো রঞ্জক (–N=N–)', note: 'প্যারা-হাইড্রোক্সি অ্যাজোবেনজিন উজ্জ্বল কমলা রঞ্জক' },
    { name: 'ফ্রিডেল-ক্রাফটস অ্যালকাইলেশন', reactant: 'বেনজিন (C₆H₆) + CH₃Cl', reagent: 'অনার্দ্র AlCl₃ (লুইস অ্যাসিড প্রভাবক)', product: 'টলুইন (C₆H₅CH₃) + HCl', note: 'নাইট্রোবেনজিন অতি নিষ্ক্রিয়কারী বলে ফ্রিডেল-ক্রাফটস বিক্রিয়া দেয় না' },
    { name: 'ফ্রিডেল-ক্রাফটস অ্যাসাইলেশন', reactant: 'বেনজিন + অ্যাসিটাইল ক্লোরাইড (CH₃COCl)', reagent: 'অনার্দ্র AlCl₃ প্রভাবক', product: 'অ্যাসিটোফেনোন (C₆H₅COCH₃)', note: 'কার্বোক্যাটায়ন পুনর্বিন্যাস না ঘটায় বিশুদ্ধ কিটোন পাওয়া যায়' },
    { name: 'ডাউ পদ্ধতি (ক্লোরোবেনজিন থেকে ফেনল)', reactant: 'ক্লোরোবেনজিন (C₆H₅Cl)', reagent: 'NaOH (৩০০–৩৫০ °C, ১৫০ atm) অতঃপর H⁺', product: 'ফেনল (C₆H₅OH)', note: 'অ্যারাইল হ্যালাইডে C–Cl বন্ধনের আংশিক দ্বিবন্ধন চরিত্রের জন্য চরম শর্ত লাগে' },
    { name: 'কিউমিন (আইসোপ্রোপাইল বেনজিন) পদ্ধতি', reactant: 'বেনজিন + প্রোপিন → কিউমিন', reagent: 'বায়ু (O₂) জারণ অতঃপর লঘু H₂SO₄', product: 'ফেনল ও অ্যাসিটোন (উপজাত)', note: 'বাণিজ্যিকভাবে ফেনল ও অ্যাসিটোন উভয়ই একসাথে উৎপাদনের শ্রেষ্ঠ উপায়' },
    { name: 'লিবারম্যান নাইট্রোসো পরীক্ষা (ফেনল)', reactant: 'ফেনল (C₆H₅OH)', reagent: 'NaNO₂ + গাঢ় H₂SO₄, পানি ও NaOH', product: 'গাঢ় সবুজ/নীল → লাল → নীল বর্ণ পরিবর্তন', note: 'ফেনলিক –OH মূলক শনাক্তকরণের বিশেষ পরীক্ষা' },
    { name: 'ব্রোমিন পানি পরীক্ষা (ফেনল ও অ্যানিলিন)', reactant: 'ফেনল বা অ্যানিলিন জলীয় দ্রবণ', reagent: 'ব্রোমিন পানি (Br₂/H₂O)', product: 'সাদা ২,৪,৬-ট্রাইব্রোমোফেনল/অ্যানিলিন অধঃক্ষেপ', note: 'প্রভাবক ছাড়াই প্রতিস্থাপন ঘটে কারণ রিং অতি সক্রিয়' },
    { name: 'লুকাস + ফেরিক ক্লোরাইড পরীক্ষা (ফেনল)', reactant: 'ফেনল বা এনল যৌগ', reagent: 'নিরপেক্ষ FeCl₃ দ্রবণ', product: 'উজ্জ্বল বেগুনি বর্ণের জটিল যৌগ', note: 'অ্যালকোহল নিরপেক্ষ FeCl₃-এর সাথে কোনো বর্ণ দেয় না' },
    { name: 'কার্বক্সিলিক অ্যাসিড শনাক্তকরণ', reactant: 'অ্যাসিটিক/বেনজয়িক অ্যাসিড', reagent: '৫% সোডিয়াম বাইকার্বনেট (NaHCO₃) দ্রবণ', product: 'CO₂ গ্যাসের তীব্র বুদবুদ নির্গমন', note: 'ফেনল অপেক্ষাকৃত দুর্বল অম্ল হওয়ায় NaHCO₃-এ বুদবুদ দেয় না' },
    { name: 'ফিশার এস্টারিফিকেশন', reactant: 'কার্বক্সিলিক অ্যাসিড + অ্যালকোহল', reagent: 'সামান্য গাঢ় H₂SO₄ ও তাপ', product: 'মিষ্টি ফলের গন্ধযুক্ত এস্টার (RCOOR′)', note: 'পানি অপসারিত হয়: অ্যাসিড থেকে –OH এবং অ্যালকোহল থেকে –H' },
    { name: 'ইটার্ড বিক্রিয়া (টলুইন জারণ)', reactant: 'টলুইন (C₆H₅CH₃)', reagent: 'ক্রোমিল ক্লোরাইড (CrO₂Cl₂) / CS₂ অতঃপর H₃O⁺', product: 'বেনজ্যালডিহাইড (C₆H₅CHO)', note: 'পার্শ্ব শিকলকে কার্বক্সিলিক অ্যাসিডে না নিয়ে অ্যালডিহাইডে থামায়' },
    { name: 'গ্যাটারম্যান-কচ বিক্রিয়া', reactant: 'বেনজিন (C₆H₆)', reagent: 'CO + HCl, অনার্দ্র AlCl₃ / CuCl', product: 'বেনজ্যালডিহাইড (C₆H₅CHO)', note: 'বেনজিনে সরাসরি –CHO মূলক প্রবেশের শিল্প পদ্ধতি' },
    { name: 'পের্কিন বিক্রিয়া', reactant: 'বেনজ্যালডিহাইড + অ্যাসিটিক অ্যানহাইড্রাইড', reagent: 'সোডিয়াম অ্যাসিটেট (তাপ)', product: 'সিনামিক অ্যাসিড (α,β-অসম্পৃক্ত অ্যাসিড)', note: 'অ্যারোমেটিক অ্যালডিহাইডের বিশেষ ঘনীভবন বিক্রিয়া' },
    { name: 'বেনজিন হেক্সাক্লোরাইড (গ্যামাক্সিন) তৈরি', reactant: 'বেনজিন + 3Cl₂', reagent: 'সূর্যালোক (UV রশ্মি)', product: 'BHC বা লিন্ডেন (C₆H₆Cl₆)', note: 'শক্তিশালী কীটনাশক হিসেবে ব্যবহৃত মুক্ত-মূলক সংযোজন উৎপাদ' },
    { name: 'গ্লাইকোজেন/গ্লুকোজের বিজারণ ক্ষমতা (বেনেডিক্ট)', reactant: 'বিজারক চিনি (গ্লুকোজ, ফ্রুক্টোজ, মল্টোজ, ল্যাকটোজ)', reagent: 'বেনেডিক্ট দ্রবণ (Cu²⁺ ও সাইট্রেট) ও তাপ', product: 'ইটের লাল Cu₂O অধঃক্ষেপ', note: 'সুক্রোজ অবিজারক চিনি হওয়ায় বেনেডিক্ট/ফেহলিংয়ে সাড়া দেয় না' },
    { name: 'নাইট্রোবেনজিনের বিজারণ (অম্লীয় বনাম প্রশম)', reactant: 'নাইট্রোবেনজিন (C₆H₅NO₂)', reagent: 'Sn + গাঢ় HCl (অম্লীয়) বনাম Zn + NH₄Cl (প্রশম)', product: 'অম্লীয়ে অ্যানিলিন এবং প্রশমে ফিনাইল হাইড্রোক্সিলঅ্যামিন', note: 'ক্ষারীয় মাধ্যমে বিজারণে অ্যাজোক্সি ও অ্যাজোবেনজিন তৈরি হয়' },
    { name: 'হেক্সামিথিলিন টেট্রামিন (ইউরোট্রোপিন)', reactant: '৬ অণু ফরম্যালডিহাইড + ৪ অণু NH₃', reagent: 'জলীয় দ্রবণ ও বাষ্পীভবন', product: 'ইউরোট্রোপিন (CH₂)₆N₄', note: 'মূত্রনালির সংক্রমণের প্রতিষেধক ও RDX বিস্ফোরকের পূর্বসূরি' },
    { name: 'ডেটল-এর মূল জৈব উপাদান', reactant: 'ফেনলের হ্যালোজেনজাত অ্যান্টিসেপ্টিক', reagent: 'ক্লোরোজাইলিনল ও টারপিনিওল মিশ্রণ', product: '৪-ক্লোরো-৩,৫-ডাইমিথাইলফেনল (ক্লোরোজাইলিনল)', note: 'স্যাভলনে ক্লোরহেক্সিডিন গ্লুকোনেট ও সেট্রিমাইড থাকে' },
    { name: 'প্যারাসিটামল সংশ্লেষণ', reactant: 'p-অ্যামিনোফেনল', reagent: 'অ্যাসিটিক অ্যানহাইড্রাইড (CH₃CO)₂O', product: 'N-অ্যাসিটাইল-p-অ্যামিনোফেনল (প্যারাসিটামল)', note: 'বেদনানাশক ও জ্বরনাশক ওষুধ (অ্যাসিটামিনোফেন)' },
    { name: 'ল্যাবে ডেটল/অ্যানিলিন পৃথকীকরণ (স্টিম পাতন)', reactant: 'অর্থো-নাইট্রোফেনল ও প্যারা-নাইট্রোফেনল মিশ্রণ', reagent: 'বাষ্প পাতন (Steam distillation)', product: 'উদ্বায়ী অর্থো-নাইট্রোফেনল পাতিত অংশে পৃথক', note: 'অর্থো সমাণুতে অন্তঃআণবিক হাইড্রোজেন বন্ধন থাকার কারণে স্ফুটনাঙ্ক কম' },
    { name: 'লাসাইন পরীক্ষা (নাইট্রোজেন/হ্যালোজেন)', reactant: 'জৈব যৌগ + গলিত Na ধাতু', reagent: 'উত্তপ্ত ফিউশন অতঃপর FeSO₄ ও FeCl₃ (N-এর জন্য)', product: 'প্রুশিয়ান ব্লু বর্ণ (নাইট্রোজেন নিশ্চিতকরণ)', note: 'হ্যালোজেনের জন্য NaX দ্রবণে HNO₃ ও AgNO₃ যোগ করা হয়' },
    { name: 'ডাওন/গ্রাবেল অ্যাক্সন বিক্রিয়া নয় — গ্লাইকোসাইড বন্ধন (প্রোটিন পেপটাইড)', reactant: 'দুটি α-অ্যামিনো অ্যাসিড অণু', reagent: '–NH₂ ও –COOH-এর ঘনীভবন (পানি অপসারণ)', product: 'পেপটাইড বন্ধন (–CO–NH–)', note: 'নিনহাইড্রিন পরীক্ষায় α-অ্যামিনো অ্যাসিড গাঢ় বেগুনি বর্ণ দেয়' },
  ];
  const reagentPool = orgReactions.map((r) => r.reagent);
  const productPool = orgReactions.map((r) => r.product);
  const namePool = orgReactions.map((r) => r.name);
  const reactantPool = orgReactions.map((r) => r.reactant);

  orgReactions.forEach(({ name, reactant, reagent, product, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${name}"-এ ${reactant}-এর সাথে নিচের কোন বিকারক/শর্ত প্রয়োগ করা হয়?`,
        correct: reagent,
        distractors: pickPool(reagent, reagentPool, idx + 3),
        explanation: `${name}: ${reactant} + ${reagent} → ${product}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · নামীয় বিক্রিয়া ও বিকারক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${reactant}-কে ${reagent} সহ বিক্রিয়া করালে প্রধান উৎপাদ বা পর্যবেক্ষণ কী পাওয়া যায়? (${name})`,
        correct: product,
        distractors: pickPool(product, productPool, idx + 7),
        explanation: `${name} অনুসারে উৎপাদ হলো ${product}। ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিক্রিয়ার উৎপাদ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${reactant} থেকে "${product}" উৎপন্ন হওয়ার প্রক্রিয়াটি কোন বিখ্যাত জৈব বিক্রিয়া বা পরীক্ষার উদাহরণ?`,
        correct: name,
        distractors: pickPool(name, namePool, idx + 11),
        explanation: `এটি "${name}" — ${reagent} ব্যবহৃত হয় এবং ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়া শনাক্তকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${name}" বিক্রিয়াটি সম্পন্ন করতে কোন প্রারম্ভিক বিক্রিয়ক (Substrate) প্রয়োজন?`,
        correct: reactant,
        distractors: pickPool(reactant, reactantPool, idx + 15),
        explanation: `${reactant} নিয়ে ${reagent} প্রয়োগে ${product} তৈরি হয়; ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়ক শনাক্তকরণ',
      })
    );
  });

  // 4. Environmental Chemistry Standards, Gas Pollutants & Ozone/Smog Matrix (40 entries × 3 angles = 120 MCQs)
  const envSpecs: Array<{
    topic: string;
    value: string;
    cause: string;
    impact: string;
  }> = [
    { topic: 'WHO অনুমোদিত পানীয় জলে আর্সেনিকের সর্বোচ্চ সীমা', value: '০.০১ mg/L (১০ ppb)', cause: 'গভীর নলকূপের পাইরাইট জারণ', impact: 'আর্সেনিকোসিস, হাইপারকেরাটোসিস ও চর্ম ক্যানসার' },
    { topic: 'বাংলাদেশে পানীয় জলে আর্সেনিকের অনুমোদিত মানদণ্ড', value: '০.০৫ mg/L (৫০ ppb)', cause: 'ভূগর্ভস্থ পানিতে As³⁺/As⁵⁺ দ্রবণ', impact: 'শরীরে এনজাইমের –SH মূলক অকার্যকর করে' },
    { topic: 'সুস্থ জলজ পরিবেশে মাছের জন্য ন্যূনতম DO (দ্রবীভূত অক্সিজেন)', value: '৫.০ – ৬.০ mg/L (বা ppm)', cause: 'সালোকসংশ্লেষণ ও বায়ুমণ্ডলীয় O₂ শোষণ', impact: 'DO ৪ ppm-এর নিচে নামলে জলজ প্রাণী মারা যায়' },
    { topic: 'পানীয় জলে WHO/BD আদর্শ BOD ও COD অনুপাত', value: 'BOD ≤ ১–৩ ppm এবং COD > BOD সর্বদা', cause: 'অণুজীব দ্বারা জৈব বর্জ্যের জারণ', impact: 'উচ্চ BOD অর্থ পানিতে জৈব দূষণ অত্যধিক' },
    { topic: 'ইউট্রোফিকেশন (পানির শৈবাল পুষ্পায়ন) সৃষ্টিকারী আয়ন', value: 'নাইট্রেট (NO₃⁻) ও ফসফেট (PO₄³⁻) সার', cause: 'কৃষিজমির অতিরিক্ত সার ও ডিটারজেন্ট বর্জ্য', impact: 'দ্রবীভূত অক্সিজেন দ্রুত কমে পানিতে মৃত অঞ্চল সৃষ্টি' },
    { topic: 'অ্যাসিড বৃষ্টির সর্বাধিক pH সীমা ও প্রধান গ্যাস', value: 'pH < ৫.৬ (SO₂ ও NOₓ প্রধান দায়ী)', cause: 'জীবাশ্ম জ্বালানির দহন ও আগ্নেয়গিরি', impact: 'মার্বেল পাথর (CaCO₃) ক্ষয় ও মাটির pH হ্রাস' },
    { topic: 'ফটোকেমিক্যাল স্মগ (লস অ্যাঞ্জেলেস ধোঁয়াশা)', value: 'PAN, ওজোন (O₃) ও NO₂ (জারক স্মগ)', cause: 'তীব্র সূর্যালোকে যানবাহনের হাইড্রোকার্বন ও NOₓ', impact: 'চোখে জ্বালাপোড়া ও ফুসফুসের প্রদাহ সৃষ্টি' },
    { topic: 'ক্লাসিক্যাল স্মগ (লন্ডন ধোঁয়াশা)', value: 'SO₂, কার্বন কণা ও কুয়াশা (বিজারক স্মগ)', cause: 'শীতল আর্দ্র আবহাওয়ায় কয়লা পোড়ানো', impact: 'তীব্র শ্বাসকষ্ট ও ব্রঙ্কাইটিস বৃদ্ধি' },
    { topic: 'বিশ্ব উষ্ণায়নে গ্রিনহাউজ গ্যাসসমূহের অবদান ক্রম', value: 'CO₂ (৫৫%) > CH₄ (১৫%) > CFC (১৪%) > N₂O', cause: 'শিল্পায়ন, বন উজাড় ও রেফ্রিজারেন্ট নির্গমন', impact: 'পৃথিবীর গড় তাপমাত্রা বৃদ্ধি ও সমুদ্রপৃষ্ঠের উচ্চতা বৃদ্ধি' },
    { topic: 'সিএফসি-১১ (CFCl₃) ও ওজোন স্তর ক্ষয় কৌশল', value: '১টি Cl· মুক্ত মূলক প্রায় ১,০০,০০০ O₃ ধ্বংস করে', cause: 'UV রশ্মিতে C–Cl বন্ধন বিভাজন ও ClO· চক্র', impact: 'স্ট্র্যাটোস্ফিয়ারে ওজোন ছিদ্র ও UV-B বিকিরণ বৃদ্ধি' },
    { topic: 'মিনামাটা রোগের (Minamata disease) দায়ী ধাতু', value: 'মিথাইল মার্কারি (CH₃Hg⁺)', cause: 'রাসায়নিক কারখানার পারদ বর্জ্য সামুদ্রিক মাছে সঞ্চয়', impact: 'কেন্দ্রীয় স্নায়ুতন্ত্র ও শ্রবণ-দৃষ্টিশক্তি বিকল' },
    { topic: 'ইটাই-ইটাই (Itai-Itai) রোগ সৃষ্টিকারী ভারী ধাতু', value: 'ক্যাডমিয়াম (Cd²⁺) দূষণ', cause: 'খনিজ ও ব্যাটারি বর্জ্য সেচের মাধ্যমে ধানে প্রবেশ', impact: 'অস্থির ক্যালসিয়াম হ্রাস, অস্টিওম্যালাসিয়া ও বৃক্ক বিকল' },
    { topic: 'শিশুদের ব্লু-বেবি সিন্ড্রোম (মেথেমোগ্লোবিনেমিয়া)', value: 'পানিতে উচ্চ নাইট্রেট (NO₃⁻ > ৪৫–৫০ ppm)', cause: 'নাইট্রেট শরীরে নাইট্রাইটে (NO₂⁻) পরিণত হওয়া', impact: 'হিমোগ্লোবিনের Fe²⁺ জারিত হয়ে অক্সিজেন পরিবহন ব্যাহত' },
    { topic: 'সিসা (Pb²⁺) দূষণের প্রধান জৈব রাসায়নিক ক্ষতি', value: 'হিম সংশ্লেষণ এনজাইম ও মস্তিষ্কের সিন্যাপ্স রোধ', cause: 'সিসা-যুক্ত পেট্রোল, রঙ ও পুরনো ব্যাটারি গলানো', impact: 'শিশুদের বুদ্ধিমত্তা (IQ) হ্রাস ও রক্তস্বল্পতা' },
    { topic: 'ট্যানারি বর্জ্যে ক্রোমিয়াম দূষণের ক্ষতিকর রূপ', value: 'হেক্সাভ্যালেন্ট ক্রোমিয়াম Cr(VI) / CrO₄²⁻', cause: 'চামড়া ট্যানিং শিল্পের অপরিশোধিত বর্জ্য নদীতে ফেলা', impact: 'ডিএনএ ক্ষতি, মিউটেশন ও ফুসফুসের ক্যানসার' },
    { topic: 'পানির স্থায়ী খরতা সৃষ্টিকারী দ্রবীভূত লবণ', value: 'Ca²⁺ ও Mg²⁺-এর ক্লোরাইড (Cl⁻) ও সালফেট (SO₄²⁻)', cause: 'ভূপৃষ্ঠের শিলাস্তর থেকে খনিজ লবণ দ্রবীভূত হওয়া', impact: 'ফুটালে দূর হয় না; সোডা বা পারমুটিট রেজিন প্রয়োজন' },
    { topic: 'পানির অস্থায়ী খরতা ও ক্লার্ক পদ্ধতিতে দূরীকরণ', value: 'Ca(HCO₃)₂ ও Mg(HCO₃)₂ — ফুটালে বা Ca(OH)₂-তে দূর', cause: 'বৃষ্টির পানিতে দ্রবীভূত CO₂ ও চুনাপাথরের বিক্রিয়া', impact: 'বয়লার স্কেল তৈরি করে তাপ পরিবাহিতা কমায়' },
    { topic: 'পানীয় জলে WHO কর্তৃক TDS ও pH-এর গ্রহণযোগ্য সীমা', value: 'TDS < ৫০০ ppm এবং pH ৬.৫ – ৮.৫', cause: 'দ্রবীভূত অজৈব লবণ ও জৈব পদার্থের মাত্রা', impact: '১০০০ ppm ছাড়ালে পানির স্বাদ নষ্ট ও কিডনির চাপ বাড়ে' },
    { topic: 'ভ্যান ডার ওয়ালস ধ্রুবক "a" এবং "b"-এর ভৌত তাৎপর্য', value: '"a" আন্তঃআণবিক আকর্ষণ এবং "b" অণুর নিজস্ব আয়তন নির্দেশ করে', cause: 'বাস্তব গ্যাসে আদর্শ আচরণ থেকে বিচ্যুতি', impact: 'উচ্চ তাপমাত্রা ও নিম্ন চাপে বাস্তব গ্যাস আদর্শের কাছাকাছি আচরণ করে' },
    { topic: 'আদর্শ গ্যাস হতে বাস্তব গ্যাসের বিচ্যুতির ক্রম', value: 'NH₃ > CO₂ > CH₄ > N₂ > H₂ > He', cause: 'উচ্চ মেরুতা ও ভ্যান ডার ওয়ালস আকর্ষণ বল', impact: 'NH₃ সহজে তরলীকৃত হয় (সবচেয়ে বড় "a"), H₂/He আদর্শের নিকটতম' },
  ];
  const envValPool = envSpecs.map((e) => e.value);
  const envTopicPool = envSpecs.map((e) => e.topic);
  const envImpactPool = envSpecs.map((e) => e.impact);

  envSpecs.forEach(({ topic, value, cause, impact }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক মানদণ্ড বা বৈজ্ঞানিক তথ্য কোনটি?`,
        correct: value,
        distractors: pickPool(value, envValPool, idx + 3),
        explanation: `${topic}: ${value}। উৎস/কারণ: ${cause}; প্রভাব: ${impact}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পরিবেশ রসায়ন ও মানদণ্ড',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" (${value})-এর প্রধান ক্ষতিকর প্রভাব বা ভৌত ফলাফল কোনটি?`,
        correct: impact,
        distractors: pickPool(impact, envImpactPool, idx + 7),
        explanation: `${cause}-এর কারণে ${impact} ঘটে।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পরিবেশগত প্রভাব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${value}" এবং "${impact}" — এই তথ্যগুলো নিচের কোন পরিবেশ রসায়নের বিষয়ের সাথে যুক্ত?`,
        correct: topic,
        distractors: pickPool(topic, envTopicPool, idx + 11),
        explanation: `সঠিক বিষয় হলো "${topic}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · প্রাসঙ্গিক মানদণ্ড',
      })
    );
  });

  // 5. Water Hardness CaCO3 Equivalent Calculation Grid (6 concentrations × 4 compounds = 24 MCQs)
  const hardSalts = [
    { name: 'CaCl₂', M: 111 },
    { name: 'MgCl₂', M: 95 },
    { name: 'MgSO₄', M: 120 },
    { name: 'CaSO₄', M: 136 },
  ];
  const mgPerLiter = [19, 38, 55.5, 60, 68, 95];
  hardSalts.forEach(({ name, M }) => {
    mgPerLiter.forEach((mg) => {
      const ppm = Number(((mg * 100) / M).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `১ লিটার পানিতে ${toBnDigits(mg)} mg ${name} (আণবিক ভর = ${toBnDigits(M)}) দ্রবীভূত থাকলে CaCO₃ সমতুল্যে পানির খরতা কত ppm?`,
          correct: `${toBnDigits(ppm)} ppm`,
          distractors: distinctNums(ppm, [Number((ppm * 2).toFixed(2)), Number((ppm / 2).toFixed(2)), Number((mg).toFixed(2)), Number((ppm + 15).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} ppm`, 12),
          explanation: `CaCO₃ সমতুল্য খরতা = (w × ১০০) / M = (${toBnDigits(mg)} × ১০০) / ${toBnDigits(M)} = ${toBnDigits(ppm)} ppm।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পানির খরতা হিসাব',
        })
      );
    });
  });

  // 6. IUPAC Nomenclature & Functional Group Priority Matrix (40 key molecules × 2 = 80 MCQs)
  const iupacList: Array<{ common: string; iupac: string; group: string }> = [
    { common: 'অ্যাসিটোন (CH₃COCH₃)', iupac: 'প্রোপান-২-ওন (Propanone)', group: 'কিটোন (>C=O)' },
    { common: 'ফরম্যালডিহাইড (HCHO)', iupac: 'মিথান্যাল (Methanal)', group: 'অ্যালডিহাইড (–CHO)' },
    { common: 'অ্যাসিটালডিহাইড (CH₃CHO)', iupac: 'ইথান্যাল (Ethanal)', group: 'অ্যালডিহাইড (–CHO)' },
    { common: 'ফর্মিক অ্যাসিড (HCOOH)', iupac: 'মিথানোয়িক অ্যাসিড (Methanoic acid)', group: 'কার্বক্সিলিক অ্যাসিড (–COOH)' },
    { common: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', iupac: 'ইথানোয়িক অ্যাসিড (Ethanoic acid)', group: 'কার্বক্সিলিক অ্যাসিড (–COOH)' },
    { common: 'গ্লিসারিন / গ্লিসারল', iupac: 'প্রোপেন-১,২,৩-ট্রাইঅল', group: 'ট্রাইহাইড্রিক অ্যালকোহল' },
    { common: 'ইথিলিন গ্লাইকল', iupac: 'ইথেন-১,২-ডাইঅল', group: 'ডাইহাইড্রিক অ্যালকোহল' },
    { common: 'অক্সালিক অ্যাসিড (HOOC–COOH)', iupac: 'ইথেনডাইওইক অ্যাসিড', group: 'ডাইকার্বক্সিলিক অ্যাসিড' },
    { common: 'টারটারিক অ্যাসিড', iupac: '২,৩-ডাইহাইড্রোক্সি বিউটেনডাইওইক অ্যাসিড', group: 'হাইড্রোক্সি ডাইঅ্যাসিড' },
    { common: 'ল্যাকটিক অ্যাসিড', iupac: '২-হাইড্রোক্সি প্রোপানোয়িক অ্যাসিড', group: 'আলোক সক্রিয় হাইড্রোক্সি অ্যাসিড' },
    { common: 'স্যালিসাইলিক অ্যাসিড', iupac: '২-হাইড্রোক্সি বেনজোয়িক অ্যাসিড', group: 'ফেনলিক অ্যাসিড' },
    { common: 'পিকরিক অ্যাসিড', iupac: '২,৪,৬-ট্রাইনাইট্রোফেনল', group: 'নাইট্রোফেনল' },
    { common: 'অ্যাসিটিলিন (C₂H₂)', iupac: 'ইথাইন (Ethyne)', group: 'অ্যালকাইন (–C≡C–)' },
    { common: 'ইথিলিন (C₂H₄)', iupac: 'ইথিন (Ethene)', group: 'অ্যালকিন (>C=C<)' },
    { common: 'ক্লোরোফর্ম (CHCl₃)', iupac: 'ট্রাইক্লোরোমিথেন', group: 'ট্রাইহ্যালোঅ্যালকেন' },
    { common: 'অ্যানিসোল (C₆H₅OCH₃)', iupac: 'মিথোক্সিবেনজিন', group: 'অ্যারোমেটিক ইথার' },
    { common: 'মিথাইল সায়ানাইড (CH₃CN)', iupac: 'ইথেননাইট্রাইল', group: 'নাইট্রাইল (–CN)' },
    { common: 'অ্যাসিটামাইড (CH₃CONH₂)', iupac: 'ইথান্যামাইড', group: 'অ্যাসিড অ্যামাইড (–CONH₂)' },
    { common: 'ইথাইল অ্যাসিটেট (CH₃COOC₂H₅)', iupac: 'ইথাইল ইথানোয়েট', group: 'এস্টার (–COOR)' },
    { common: 'ম্যালিক অ্যাসিড (HOOC–CH=CH–COOH)', iupac: 'বিউট-২-ইন-১,৪-ডাইওইক অ্যাসিড', group: 'জ্যামিতিক সমাণু প্রদর্শনকারী ডাইঅ্যাসিড' },
    { common: 'ডাই-ইথাইল ইথার', iupac: 'ইথোক্সিইথেন', group: 'প্রতিসম ইথার' },
    { common: 'নব্য-পেন্টেন (Neo-pentane)', iupac: '২,২-ডাইমিথাইলপ্রোপেন', group: 'শাখাযুক্ত অ্যালকেন' },
    { common: 'আইসোবিউটেন', iupac: '২-মিথাইলপ্রোপেন', group: 'অ্যালকেন সমাণু' },
    { common: 'অ্যাক্রোলিন (CH₂=CH–CHO)', iupac: 'প্রোপ-২-ইন-১-অ্যাল', group: 'অসম্পৃক্ত অ্যালডিহাইড' },
    { common: 'মেসিটিলিন', iupac: '১,৩,৫-ট্রাইমিথাইলবেনজিন', group: 'অ্যারোমেটিক হাইড্রোকার্বন' },
  ];
  const iupacPool = iupacList.map((i) => i.iupac);
  const commonPool = iupacList.map((i) => i.common);
  iupacList.forEach(({ common, iupac, group }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${common}" যৌগটির সঠিক IUPAC নাম কোনটি?`,
        correct: iupac,
        distractors: pickPool(iupac, iupacPool, idx + 3),
        explanation: `${common} (${group}) যৌগের IUPAC নাম ${iupac}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · IUPAC নামকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `IUPAC পদ্ধতিতে "${iupac}" নামটি কোন প্রচলিত যৌগকে নির্দেশ করে?`,
        correct: common,
        distractors: pickPool(common, commonPool, idx + 8),
        explanation: `${iupac} যৌগটি প্রচলিতভাবে ${common} নামে পরিচিত।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · প্রচলিত ও IUPAC নাম',
      })
    );
  });

  return list;
}
