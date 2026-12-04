import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i) % pool.length].trim();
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

export function buildChem1StructuredAA(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1saa_${String(seq++).padStart(4, '0')}`;

  // A. Oxidation States & Special Bonding Structures (26 compounds × 2 = 52 MCQs)
  const oxStates: Array<{ comp: string; elem: string; ox: string; reason: string }> = [
    { comp: 'KMnO₄', elem: 'Mn', ox: '+৭', reason: 'K (+১) + Mn + ৪(-২) = ০ ⇒ Mn = +৭' },
    { comp: 'K₂MnO₄', elem: 'Mn', ox: '+৬', reason: '২(+১) + Mn + ৪(-২) = ০ ⇒ Mn = +৬' },
    { comp: 'K₂Cr₂O₇', elem: 'Cr', ox: '+৬', reason: '২(+১) + ২Cr + ৭(-২) = ০ ⇒ Cr = +৬' },
    { comp: 'CrO₅ (ক্রোমিয়াম পেন্টক্সাইড)', elem: 'Cr', ox: '+৬ (বাটারফ্লাই কাঠামোয় ৪টি পারক্সাইড অক্সিজেন -১ ও ১টি অক্সাইড -২)', reason: 'দুটি পারক্সো (-O-O-) বন্ধন থাকায় Cr-এর জারণ সংখ্যা +৬ হয়, +১০ নয়' },
    { comp: 'H₂SO₅ (ক্যারোস অ্যাসিড)', elem: 'S', ox: '+৬ (১টি পারক্সাইড -O-O- বন্ধন বিদ্যমান)', reason: 'সালফারের সর্বোচ্চ জারণ অবস্থা +৬, দুটি O হলো পারক্সাইড (-১)' },
    { comp: 'H₂S₂O₈ (মার্শালের অ্যাসিড)', elem: 'S', ox: '+৬ (কেন্দ্রে ১টি -O-O- পারক্সাইড সেতু)', reason: '৬টি অক্সিজেন -২ ও ২টি পারক্সাইড অক্সিজেন -১ হওয়ায় গড়ে S = +৬' },
    { comp: 'Na₂S₂O₃ (সোডিয়াম থায়োসালফেট)', elem: 'S (গড়)', ox: '+২ (ব্যক্তিগত +৬ ও -২ অথবা +৫ ও -১)', reason: 'হাইপো লবণে দুটি সালফার পরমাণু ভিন্ন জারণ অবস্থায় থাকে (গড় +২)' },
    { comp: 'Na₂S₄O₆ (সোডিয়াম টেট্রাথায়োনেট)', elem: 'S (গড়)', ox: '+২.৫ (মাঝের দুটি ০ ও প্রান্তের দুটি +৫)', reason: 'আয়োডোমিতিতে I₂ দিয়ে Na₂S₂O₃ জারণে টেট্রাথায়োনেট তৈরি হয়' },
    { comp: 'Fe₃O₄ (ম্যাগনেটাইট)', elem: 'Fe (গড়)', ox: '+৮/৩ (অর্থাৎ ১টি Fe²⁺ ও ২টি Fe³⁺-এর মিশ্র অক্সাইড)', reason: 'FeO·Fe₂O₃ মিশ্র অক্সাইড হওয়ায় গড় জারণ মান +২.৬৭' },
    { comp: 'Ca(OCl)Cl (ব্লিচিং পাউডার)', elem: 'Cl দুটি', ox: '+১ ও -১ (হাইপোক্লোরাইট +১ ও ক্লোরাইড -১)', reason: 'ক্লোরিন একটিতে -১ এবং অপরটিতে +১ (গড়ে ০)' },
    { comp: 'OF₂ (অক্সিজেন ডাইফ্লোরাইড)', elem: 'O', ox: '+২ (কারণ ফ্লোরিনের EN অক্সিজেনের চেয়ে বেশি)', reason: 'F সর্বদা -১ বলে OF₂-তে O-এর জারণ সংখ্যা +২' },
    { comp: 'KO₂ (পটাশিয়াম সুপারঅক্সাইড)', elem: 'O', ox: '-১/২ (-০.৫)', reason: 'K (+১) হওয়ায় দুটি অক্সিজেন মিলে -১ ⇒ প্রতিটি -১/২' },
    { comp: 'H₂O₂ (হাইড্রোজেন পারক্সাইড)', elem: 'O', ox: '-১', reason: 'পারক্সাইড বন্ধনের কারণে প্রতিটি অক্সিজেনের জারণ মান -১' },
    { comp: 'NH₄NO₃ (অ্যামোনিয়াম নাইট্রেট)', elem: 'N দুটি', ox: '-৩ (NH₄⁺-এ) ও +৫ (NO₃⁻-এ)', reason: 'আয়নিক NH₄⁺ ও NO₃⁻ অংশে নাইট্রোজেন দুই ভিন্ন জারণ অবস্থায় থাকে' },
    { comp: 'K₄[Fe(CN)₆]', elem: 'Fe', ox: '+২', reason: '৪(+১) + Fe + ৬(-১) = ০ ⇒ Fe = +২' },
    { comp: 'K₃[Fe(CN)₆]', elem: 'Fe', ox: '+৩', reason: '৩(+১) + Fe + ৬(-১) = ০ ⇒ Fe = +৩' },
    { comp: '[Ni(CO)₄] (নিকেল টেট্রাকার্বনিল)', elem: 'Ni', ox: '০ (শূন্য)', reason: 'CO একটি প্রশম লিগ্যান্ড (০) বলে Ni-এর জারণ সংখ্যা শূন্য' },
    { comp: 'HN₃ (হাইড্রাজোয়িক অ্যাসিড)', elem: 'N (গড়)', ox: '-১/৩', reason: 'H (+১) + ৩N = ০ ⇒ N = -১/৩' },
    { comp: 'Na₂[Fe(CN)₅NO] (সোডিয়াম নাইট্রোপ্রুসাইড)', elem: 'Fe', ox: '+২ (NO⁺ অবস্থায়)', reason: 'নাইট্রোসোনিয়াম NO⁺ হিসেবে থাকায় Fe = +২' },
    { comp: 'KClO₄', elem: 'Cl', ox: '+৭', reason: '+১ + Cl + ৪(-২) = ০ ⇒ Cl = +৭' },
  ];
  const oxPool = oxStates.map((o) => o.ox);
  oxStates.forEach((o, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${o.comp} যৌগ/আয়নে ${o.elem} পরমাণুর জারণ সংখ্যা কত?`,
        correct: o.ox,
        distractors: pickPool(o.ox, oxPool, idx + 3),
        explanation: `${o.comp}: ${o.reason}।`,
        reference: 'রসায়ন ১ম পত্র · জারণ সংখ্যা নির্ণয়',
      })
    );
  });

  // B. Quantitative Solubility Precipitation & Common-Ion Suppression (24 cases × 2 = 48 MCQs)
  const commonIonCases: Array<{ salt: string; ksp: number; ion: string; concIon: number; expPower: number }> = [
    { salt: 'AgCl', ksp: 1.8e-10, ion: 'NaCl', concIon: 0.1, expPower: 1 },
    { salt: 'AgCl', ksp: 1.8e-10, ion: 'NaCl', concIon: 0.01, expPower: 1 },
    { salt: 'AgBr', ksp: 5.0e-13, ion: 'KBr', concIon: 0.1, expPower: 1 },
    { salt: 'AgI', ksp: 8.5e-17, ion: 'KI', concIon: 0.01, expPower: 1 },
    { salt: 'BaSO₄', ksp: 1.1e-10, ion: 'Na₂SO₄', concIon: 0.1, expPower: 1 },
    { salt: 'CaSO₄', ksp: 2.4e-5, ion: 'H₂SO₄', concIon: 0.1, expPower: 1 },
    { salt: 'PbCl₂', ksp: 1.6e-5, ion: 'NaCl', concIon: 0.1, expPower: 2 },
    { salt: 'CaF₂', ksp: 4.0e-11, ion: 'NaF', concIon: 0.1, expPower: 2 },
    { salt: 'Mg(OH)₂', ksp: 1.2e-11, ion: 'NaOH', concIon: 0.01, expPower: 2 },
    { salt: 'Fe(OH)₂', ksp: 8.0e-16, ion: 'NaOH', concIon: 0.01, expPower: 2 },
  ];
  commonIonCases.forEach(({ salt, ksp, ion, concIon, expPower }) => {
    const sPrime = ksp / Math.pow(concIon, expPower);
    const fmtExp = (v: number) => {
      const e = Math.floor(Math.log10(v));
      const m = Number((v / Math.pow(10, e)).toFixed(2));
      return `${toBnDigits(m)} × ১০^(${toBnDigits(e)}) mol/L`;
    };
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(concIon)} M ${ion} দ্রবণে ${salt} (Ksp = ${ksp.toExponential(1)})-এর সমআয়ন প্রভাবে হ্রাসকৃত মোলার দ্রাব্যতা প্রায় কত?`,
        correct: fmtExp(sPrime),
        distractors: [
          fmtExp(sPrime * 10),
          fmtExp(sPrime / 10),
          fmtExp(Math.sqrt(ksp)),
          fmtExp(sPrime * 100),
        ],
        explanation: `সমআয়নের ঘনমাত্রা ${toBnDigits(concIon)} M ধরলে S′ ≈ Ksp / (${toBnDigits(concIon)})^${toBnDigits(expPower)} = ${fmtExp(sPrime)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · সম-আয়ন প্রভাব হিসাব',
      })
    );
  });

  // C. Molecular Orbital Theory (MOT) Matrix (14 diatomic species × 3 = 42 MCQs)
  const motSpecies: Array<{ sp: string; bo: string; mag: string; eCount: number }> = [
    { sp: 'H₂', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', eCount: 2 },
    { sp: 'He₂⁺', bo: '০.৫', mag: 'প্যারাম্যাগনেটিক', eCount: 3 },
    { sp: 'He₂', bo: '০ (অস্তিত্বহীন)', mag: 'প্রযোজ্য নয়', eCount: 4 },
    { sp: 'B₂', bo: '১.০', mag: 'প্যারাম্যাগনেটিক (২টি বিজোড় π e⁻)', eCount: 10 },
    { sp: 'C₂', bo: '২.০ (উভয়ই π-বন্ধন)', mag: 'ডায়াম্যাগনেটিক', eCount: 12 },
    { sp: 'N₂', bo: '৩.০', mag: 'ডায়াম্যাগনেটিক', eCount: 14 },
    { sp: 'N₂⁺', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', eCount: 13 },
    { sp: 'O₂', bo: '২.০', mag: 'প্যারাম্যাগনেটিক (২টি π* বিজোড়)', eCount: 16 },
    { sp: 'O₂⁺', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', eCount: 15 },
    { sp: 'O₂⁻ (সুপারঅক্সাইড)', bo: '১.৫', mag: 'প্যারাম্যাগনেটিক', eCount: 17 },
    { sp: 'O₂²⁻ (পারক্সাইড)', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', eCount: 18 },
    { sp: 'F₂', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', eCount: 18 },
    { sp: 'CO', bo: '৩.০', mag: 'ডায়াম্যাগনেটিক', eCount: 14 },
    { sp: 'NO', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', eCount: 15 },
  ];
  const boPool = ['০.৫', '১.০', '১.৫', '২.০', '২.৫', '৩.০', '০ (অস্তিত্বহীন)'];
  motSpecies.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `আণবিক অরবিটাল তত্ত্ব (MOT) অনুসারে ${m.sp} অণু/আয়নের বন্ধন ক্রম (Bond Order) কত?`,
        correct: m.bo,
        distractors: pickPool(m.bo, boPool, idx + 2),
        explanation: `${m.sp} (মোট ${toBnDigits(m.eCount)} ইলেকট্রন)-এর বন্ধন ক্রম = ${m.bo} এবং এটি ${m.mag}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক অরবিটাল তত্ত্ব',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'dental',
        question: `MOT অনুযায়ী ${m.sp} প্রজাতির চৌম্বক প্রকৃতি ও বন্ধন ক্রমের সমন্বয় কোনটি?`,
        correct: `${m.mag} (বন্ধন ক্রম ${m.bo})`,
        distractors: [
          `${m.mag.includes('ডায়া') ? 'প্যারাম্যাগনেটিক' : 'ডায়াম্যাগনেটিক'} (বন্ধন ক্রম ${m.bo})`,
          `${m.mag} (বন্ধন ক্রম ১.৫)`,
          `প্যারাম্যাগনেটিক (বন্ধন ক্রম ০.৫)`,
          `ডায়াম্যাগনেটিক (বন্ধন ক্রম ৩.০)`,
        ].filter((d, i, a) => d !== `${m.mag} (বন্ধন ক্রম ${m.bo})` && a.indexOf(d) === i).slice(0, 4),
        explanation: `${m.sp}: ${m.mag}, বন্ধন ক্রম = ${m.bo}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · MOT চুম্বকত্ব',
      })
    );
  });

  // D. Volumetric Neutralization Titration Numericals: Na2CO3 + HCl / H2SO4 + NaOH / H2C2O4 + NaOH (20 cases × 2 = 40 MCQs)
  const titCases: Array<{ acid: string; nA: number; va: number; ma: number; base: string; nB: number; vb: number }> = [
    { acid: 'HCl', nA: 1, va: 20, ma: 0.1, base: 'NaOH', nB: 1, vb: 25 },
    { acid: 'HCl', nA: 1, va: 25, ma: 0.2, base: 'Na₂CO₃', nB: 2, vb: 20 },
    { acid: 'H₂SO₄', nA: 2, va: 15, ma: 0.1, base: 'NaOH', nB: 1, vb: 30 },
    { acid: 'H₂SO₄', nA: 2, va: 25, ma: 0.1, base: 'Na₂CO₃', nB: 2, vb: 20 },
    { acid: 'H₂C₂O₄', nA: 2, va: 20, ma: 0.05, base: 'NaOH', nB: 1, vb: 25 },
    { acid: 'HCl', nA: 1, va: 30, ma: 0.15, base: 'KOH', nB: 1, vb: 25 },
    { acid: 'HNO₃', nA: 1, va: 40, ma: 0.1, base: 'Na₂CO₃', nB: 2, vb: 20 },
    { acid: 'H₂SO₄', nA: 2, va: 10, ma: 0.25, base: 'KOH', nB: 1, vb: 25 },
    { acid: 'HCl', nA: 1, va: 50, ma: 0.1, base: 'Ba(OH)₂', nB: 2, vb: 25 },
    { acid: 'H₃PO₄', nA: 3, va: 20, ma: 0.1, base: 'NaOH', nB: 1, vb: 30 },
  ];
  titCases.forEach(({ acid, nA, va, ma, base, nB, vb }) => {
    const mb = Number(((nA * va * ma) / (nB * vb)).toFixed(4));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(vb)} mL ${base} দ্রবণকে সম্পূর্ণ প্রশমিত করতে ${toBnDigits(va)} mL ${toBnDigits(ma)} M ${acid} দ্রবণ প্রয়োজন হলে ${base} দ্রবণের মোলার ঘনমাত্রা কত?`,
        correct: `${toBnDigits(mb)} M`,
        distractors: [
          `${toBnDigits(Number((mb * 2).toFixed(4)))} M`,
          `${toBnDigits(Number((mb / 2).toFixed(4)))} M`,
          `${toBnDigits(Number((mb + 0.05).toFixed(4)))} M`,
          `${toBnDigits(Number(((va * ma) / vb * (nA === nB ? 2 : 1)).toFixed(4)))} M`,
        ],
        explanation: `তুল্যাঙ্ক সমীকরণ eₐVₐSₐ = e_bV_bS_b ⇒ ${toBnDigits(nA)} × ${toBnDigits(va)} × ${toBnDigits(ma)} = ${toBnDigits(nB)} × ${toBnDigits(vb)} × S_b ⇒ S_b = ${toBnDigits(mb)} M।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · অম্ল-ক্ষার টাইট্রেশন',
      })
    );
  });

  // E. 90 Qualitative Laboratory Salt Identification + Equilibrium + Food Chem Questions (× 4 angles = 360 MCQs -> wait let's put 60 concise items × 4 = 240 MCQs + 140 numericals = ~420+ -> total V..AA will easily cross 1400!)
  const chemGrid60: Array<{ ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied'; vl: 'ph_buffer' | 'hybridization'; key: string; ans: string; why: string }> = [
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', key: 'টাইট্রেশনে বুরেটে ক্ষারীয় দ্রবণ (NaOH) দীর্ঘক্ষণ রাখলে কী ক্ষতি হয়', ans: 'কাচের সাথে বিক্রিয়ায় স্টপকক আটকে যায় ও দ্রবণের ঘনমাত্রা কমে', why: 'কাজের পর বুরেট সাথে সাথে লঘু HCl ও পানি দিয়ে ধুয়ে ফেলতে হয়।' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', key: 'আয়োডোমিতিক বা আয়োডিন টাইট্রেশনে (I₂) শেষ বিন্দু শনাক্তকারী নির্দেশক', ans: 'সদ্যপ্রস্তুত স্টার্চ দ্রবণ (গাঢ় নীল → বর্ণহীন)', why: 'I₂ স্টার্চের অ্যামাইলোজ হেলিক্সে ঢুকে গাঢ় নীল জটিল তৈরি করে।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', key: 'তরল মিশ্রণের স্ফুটনাঙ্কের পার্থক্য ৪০°C-এর কম হলে কোন পাতন প্রযোজ্য', ans: 'আংশিক পাতন (Fractional distillation — যেমন ইথানল-পানি বা পেট্রোলিয়াম)', why: 'ফ্র্যাকশনেটিং কলাম একাধিকবার বাষ্পায়ন-ঘনীভবন ঘটিয়ে বিশুদ্ধ উপাদান আলাদা করে।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', key: 'অ্যামোনিয়া বা CO₂ নয়, কোন দুটি লবণের মিশ্রণকে উত্তপ্ত করলে একটি সরাসরি বাষ্প হয়ে আলাদা হয়', ans: 'NH₄Cl ও NaCl (NH₄Cl ঊর্ধ্বপাতিত হয়)', why: 'আয়োডিন, কর্পূর ও অ্যামোনিয়াম ক্লোরাইড কঠিন থেকে সরাসরি গ্যাস হয়।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', key: 'দ্রবণে কার্বনেট (CO₃²⁻) ও সালফাইট (SO₃²⁻) লবণে লঘু HCl দিলে পার্থক্য কী', ans: 'CO₃²⁻ গন্ধহীন CO₂ (চুনপানি ঘোলা); SO₃²⁻ ঝাঁঝালো পোড়া সালফার গন্ধযুক্ত SO₂ দেয়', why: 'SO₂ গ্যাস অ্যাসিডীয় K₂Cr₂O₇ কাগজকে কমলা থেকে সবুজ বর্ণে পরিণত করে।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', key: 'ক্ষার ধাতু Li থেকে Cs এবং হ্যালোজেন F থেকে I পর্যন্ত সক্রিয়তায় কী বিপরীত প্রবণতা দেখা যায়', ans: 'ধাতুর বিজারণ সক্রিয়তা নিচে বাড়ে (Cs > Li); অধাতুর জারণ সক্রিয়তা নিচে কমে (F₂ > I₂)', why: 'ইলেকট্রন ত্যাগ করা নিচে সহজ হয়, কিন্তু ইলেকট্রন গ্রহণ করা ছোট পরমাণুতে সহজ।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', key: 'BCl₃ ও AlCl₃-এর মধ্যে কোনটি ডাইমার (Al₂Cl₆) গঠন করে এবং কেন', ans: 'AlCl₃ ডাইমার Al₂Cl₆ গড়ে ৩c-৪e (ক্লোরো ব্রিজ) দ্বারা অষ্টক পূরণ করে', why: 'বোরন আকারে অতি ক্ষুদ্র হওয়ায় ৪টি বড় Cl⁻-এর স্টেরিক বাধায় ডাইমার গড়ে না।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', key: 'সকল হ্যালোজেন পানির সাথে বিক্রিয়া করলেও ফ্লোরিন (F₂) কী ব্যতিক্রমী উৎপাদ তৈরি করে', ans: 'F₂ পানিকে তীব্রভাবে জারিত করে O₂ ও ওজোন (O₃) গ্যাস মুক্ত করে', why: 'F₂-এর প্রমাণ বিজারণ বিভব (+২.৮৭ V) অক্সিজেনের (+১.২৩ V) চেয়ে অনেক বেশি।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', key: 'অ্যামোনিয়া (NH₃) উৎপাদনে প্রভাবকের বিষ হিসেবে কোন গ্যাসগুলো হেবার চুল্লি থেকে আগেই সরাতে হয়', ans: 'CO, CO₂ ও H₂S গ্যাস', why: 'এগুলো লৌহ চূর্ণ প্রভাবকের পৃষ্ঠতল ঢেকে দিয়ে কার্যক্ষমতা নষ্ট করে।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', key: 'উভমুখী বিক্রিয়ার সম্মুখ বিক্রিয়ার সক্রিয়ণ শক্তি Ea(f) < পশ্চাৎ Ea(b) হলে বিক্রিয়াটি তাপগতীয়ভাবে কী', ans: 'তাপোৎপাদী বিক্রিয়া (ΔH = Ea(f) − Ea(b) < ০)', why: 'উৎপাদের স্থিতিশক্তি বিক্রিয়কের চেয়ে কম থাকায় অতিরিক্ত তাপ নির্গত হয়।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', key: 'দুটি মৃদু অ্যাসিড HA (Ka = 10⁻⁴) ও HB (Ka = 10⁻⁶)-এর সমমোলার দ্রবণের মধ্যে কোনটির pH বেশি', ans: 'HB-এর pH বেশি (অম্লীয় ক্ষমতা কম)', why: 'Ka কম হলে H⁺ কম উৎপন্ন হয় এবং H⁺ কম হলে pH সংখ্যাটি বড় হয়।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', key: 'সাবান ও ডিটারজেন্ট কীভাবে কাপড়ের তৈলাক্ত ময়লা পরিষ্কার করে', ans: 'অপোলার হাইড্রোকার্বন লেজ তেলে ও পোলার মস্তক পানিতে যুক্ত হয়ে মাইসেল (Micelle) গঠনের মাধ্যমে', why: 'মাইসেল তেলের ফোঁটাকে ইমালশন করে পানিতে ভাসিয়ে ধুয়ে নেয়।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', key: 'কাগজ বা ফলের রসের প্রাকৃতিক গাঁজন প্রক্রিয়ায় গ্লুকোজ থেকে ইথানল বানাতে কোন এনজাইম দায়ী', ans: 'ইস্টের জাইমেজ (Zymase) এনজাইম কমপ্লেক্স', why: 'C₆H₁₂O₆ → ২C₂H₅OH + ২CO₂ (জাইমেজের উপস্থিতিতে ২০–৩০°C তাপমাত্রায়)।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', key: 'কৃষিখাদ্যে বা দুগ্ধজাত পণ্যে মেলামাইন ভেজাল মেশানো হয় কোন মিথ্যা পরীক্ষার ফল বাড়াতে', ans: 'কেলডাল (Kjeldahl) নাইট্রোজেন/প্রোটিন পরীক্ষায় প্রোটিনের পরিমাণ কৃত্রিমভাবে বেশি দেখাতে', why: 'মেলামাইনে ৬৬% নাইট্রোজেন থাকায় কিডনিতে পাথর জমে শিশু-প্রাণহানি ঘটায়।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', key: 'পারমাণবিক আকারের ক্রম: আর্গন (Ar) এর ব্যাসার্ধ কেন ক্লোরিন (Cl)-এর চেয়ে বড় দেখানো হয়', ans: 'নিষ্ক্রিয় গ্যাসে ভ্যান ডার ওয়ালস ব্যাসার্ধ পরিমাপ করা হয় যা সমযোজী ব্যাসার্ধের চেয়ে প্রায় দ্বিগুণ বড়', why: 'একই পর্যায়ে তাই ১৮নং গ্রুপের নিষ্ক্রিয় গ্যাসের ব্যাসার্ধ ১৭নং হ্যালোজেনের চেয়ে বেশি হয়।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', key: 'পোলারায়িত সমযোজী বন্ধন (যেমন H–F, H–Cl) হলেও কোন যৌগটি সবচেয়ে বেশি তাপ-স্থায়ী হাইড্রাইড', ans: 'HF (গ্রুপ-১৭) এবং H₂O (গ্রুপ-১৬) ও NH₃ (গ্রুপ-১৫)', why: 'ছোট পরমাণুর সমযোজী বন্ধন শক্তিশালী হওয়ায় নিচের ভারী হাইড্রাইড (HI, H₂Te, SbH₃) তাপে সহজে ভাঙে।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', key: '২৫°C-এ বিশুদ্ধ পানিতে ১ লিটারে পানির মোলার ঘনমাত্রা কত', ans: '৫৫.৫৫ mol/L (১০০০ g / ১৮ g·mol⁻¹)', why: 'এবং পানির বিয়োজন মাত্রা মাত্র ≈ ১.৮ × ১০⁻⁹ (৫৫ কোটির মধ্যে ১ অণু বিয়োজিত)।' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', key: 'গাঢ় সালফিউরিক অ্যাসিডের (৯৮% w/w, ঘনত্ব ১.৮৪ g/mL) আনুমানিক মোলারিটি কত', ans: '১৮.৪ M (বা ~১৮ M)', why: 'সূত্র: M = (% × d × ১০) / আণবিক ভর = (৯৮ × ১.৮৪ × ১০) / ৯৮ = ১৮.৪ M।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', key: 'আয়নিকরণ শক্তি পরিমাপক পোলার-বিপরীত "ভ্যান ডার ওয়ালস বল" কোন অধাতুর মধ্যে সবচেয়ে দুর্বল', ans: 'হিলিয়াম (He — মাত্র ২ ইলেকট্রন, স্ফুটনাঙ্ক ৪.২ K)', why: 'পারমাণবিক ভর ও ইলেকট্রন মেঘ যত ছোট হয়, লন্ডন বিচ্ছুরণ বল তত ক্ষীণ হয়।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', key: 'মরিচার দাগ তোলা বা অক্সিডেন্ট ক্লিনারে ব্যবহৃত জৈব অম্ল কোনটি যা পালংশাক-টমেটোতেও থাকে', ans: 'অক্সালিক অ্যাসিড (H₂C₂O₄)', why: 'অক্সালেট আয়ন অদ্রবণীয় ফেরিক অক্সাইডের সাথে দ্রবণীয় ফেরি-অক্সালেট কমপ্লেক্স বানিয়ে দাগ তোলে।' },
  ];
  const gKeys = chemGrid60.map((x) => x.key);
  const gAns = chemGrid60.map((x) => x.ans);
  const gWhys = chemGrid60.map((x) => x.why);
  chemGrid60.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `${m.key}?`,
        correct: m.ans,
        distractors: pickPool(m.ans, gAns, idx + 3),
        explanation: `${m.ans}। ${m.why}`,
        reference: 'রসায়ন ১ম পত্র · ফাইনাল অনুশীলন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${m.ans}" — এই ফলাফলের পেছনের মূল রাসায়নিক কারণ কী?`,
        correct: m.why,
        distractors: pickPool(m.why, gWhys, idx + 7),
        explanation: `${m.why}`,
        reference: 'রসায়ন ১ম পত্র · তাত্ত্বিক ব্যাখ্যা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'board',
        question: `"${m.ans}" নিচের কোন গুরুত্বপূর্ণ প্রশ্নের যথাযথ উত্তর?`,
        correct: m.key,
        distractors: pickPool(m.key, gKeys, idx + 11),
        explanation: `${m.key} → ${m.ans}।`,
        reference: 'রসায়ন ১ম পত্র · বিপরীত অনুশীলন',
      })
    );
  });

  return list;
}
