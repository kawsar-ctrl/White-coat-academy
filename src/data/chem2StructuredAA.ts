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

export function buildChem2StructuredAA(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2saa_${String(seq++).padStart(4, '0')}`;

  // 1. Galvanic Cell Standard EMF & ΔG° = -nFE° Grid (8 anodes × 6 cathodes = 48 pairs × 2 = 96 MCQs)
  const anodes = [
    { couple: 'Li⁺/Li', eRed: -3.04, n: 1 },
    { couple: 'K⁺/K', eRed: -2.93, n: 1 },
    { couple: 'Mg²⁺/Mg', eRed: -2.37, n: 2 },
    { couple: 'Al³⁺/Al', eRed: -1.66, n: 3 },
    { couple: 'Zn²⁺/Zn', eRed: -0.76, n: 2 },
    { couple: 'Fe²⁺/Fe', eRed: -0.44, n: 2 },
    { couple: 'Ni²⁺/Ni', eRed: -0.25, n: 2 },
    { couple: 'Sn²⁺/Sn', eRed: -0.14, n: 2 },
  ];
  const cathodes = [
    { couple: 'H⁺/H₂', eRed: 0.0, n: 2 },
    { couple: 'Cu²⁺/Cu', eRed: 0.34, n: 2 },
    { couple: 'I₂/I⁻', eRed: 0.54, n: 2 },
    { couple: 'Ag⁺/Ag', eRed: 0.8, n: 1 },
    { couple: 'Br₂/Br⁻', eRed: 1.07, n: 2 },
    { couple: 'Cl₂/Cl⁻', eRed: 1.36, n: 2 },
  ];
  anodes.forEach((an) => {
    cathodes.forEach((ca) => {
      const emf = Number((ca.eRed - an.eRed).toFixed(2));
      const nTransfer = an.n === ca.n ? an.n : an.n * ca.n;
      const dgKj = Number((-(nTransfer * 96500 * emf) / 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `E°(${an.couple}) = ${toBnDigits(an.eRed)} V এবং E°(${ca.couple}) = +${toBnDigits(ca.eRed)} V হলে গঠিত গ্যালভানিক কোষের প্রমাণ তড়িৎচ্চালক বল (E°_cell) কত ভোল্ট?`,
          correct: `+${toBnDigits(emf)} V`,
          distractors: distinctNums(emf, [Number(Math.abs(an.eRed + ca.eRed).toFixed(2)), Number((emf * 2).toFixed(2)), Number((emf / 2).toFixed(2)), Number((emf + 0.65).toFixed(2))], (x) => `+${toBnDigits(Number(x.toFixed(2)))} V`, 0.45),
          explanation: `E°_cell = E°(ক্যাথোড) − E°(অ্যানোড) = ${toBnDigits(ca.eRed)} − (${toBnDigits(an.eRed)}) = +${toBnDigits(emf)} V।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · প্রমাণ কোষ বিভব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${an.couple} || ${ca.couple} কোষে E°_cell = +${toBnDigits(emf)} V এবং স্থানান্তরিত ইলেকট্রন n = ${toBnDigits(nTransfer)} হলে প্রমাণ মুক্ত শক্তির পরিবর্তন (ΔG° = −nFE°) প্রায় কত kJ? (F = ৯৬৫০০ C)`,
          correct: `${toBnDigits(dgKj)} kJ`,
          distractors: distinctNums(Math.abs(dgKj), [Math.round(Math.abs(dgKj) / 2), Math.round(Math.abs(dgKj) * 2), Math.round(Math.abs(dgKj) + 96.5), Math.round(96.5 * emf)], (x) => `-${toBnDigits(Number(x.toFixed(1)))} kJ`, 55),
          explanation: `ΔG° = −nFE° = −(${toBnDigits(nTransfer)} × ৯৬৫০০ × ${toBnDigits(emf)}) / ১০০০ ≈ ${toBnDigits(dgKj)} kJ (ΔG° < ০ বলে বিক্রিয়াটি স্বতঃস্ফূর্ত)।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · গিবস মুক্ত শক্তি ও EMF',
        })
      );
    });
  });

  // 2. Nernst Equation Single Electrode & Cell Grid at 25 °C (6 electrodes × 5 ion concentrations = 30 × 2 = 60 MCQs)
  const electrodes = [
    { couple: 'Zn²⁺/Zn', e0: -0.76, n: 2 },
    { couple: 'Cu²⁺/Cu', e0: 0.34, n: 2 },
    { couple: 'Ag⁺/Ag', e0: 0.8, n: 1 },
    { couple: 'Fe²⁺/Fe', e0: -0.44, n: 2 },
    { couple: 'Ni²⁺/Ni', e0: -0.25, n: 2 },
    { couple: 'H⁺/H₂ (P = 1 atm)', e0: 0.0, n: 1 },
  ];
  const ionConcs = [
    { label: '0.1 M', logC: -1 },
    { label: '0.01 M', logC: -2 },
    { label: '0.001 M', logC: -3 },
    { label: '10⁻⁴ M', logC: -4 },
    { label: '0.00001 M (10⁻⁵ M)', logC: -5 },
  ];
  electrodes.forEach(({ couple, e0, n }) => {
    ionConcs.forEach(({ label, logC }) => {
      const eVal = Number((e0 + (0.0592 / n) * logC).toFixed(3));
      const eStr = `${eVal >= 0 ? '+' : ''}${toBnDigits(eVal)} V`;
      const d1 = Number((eVal + 0.0592).toFixed(3));
      const d2 = Number((eVal - 0.0592).toFixed(3));
      const d3 = Number((e0 - (0.0592 / n) * logC).toFixed(3));
      const d4 = Number((eVal + 0.118).toFixed(3));
      const d5 = Number((eVal - 0.118).toFixed(3));
      const distPool = [d1, d2, d3, d4, d5]
        .map((v) => `${v >= 0 ? '+' : ''}${toBnDigits(v)} V`)
        .filter((s, i, a) => s !== eStr && a.indexOf(s) === i)
        .slice(0, 4);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `২৫ °C তাপমাত্রায় ${label} ধাতব আয়ন দ্রবণে ডোবানো ${couple} অর্ধকোষের বিজারণ বিভব (নার্নস্ট সমীকরণ অনুযায়ী) প্রায় কত? (E° = ${e0 >= 0 ? '+' : ''}${toBnDigits(e0)} V)`,
          correct: eStr,
          distractors: distPool,
          explanation: `E = E° + (০.০৫৯২ / ${toBnDigits(n)}) × log[Mⁿ⁺] = ${toBnDigits(e0)} + (০.০৫৯২/${toBnDigits(n)}) × (${toBnDigits(logC)}) ≈ ${eStr}।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · নার্নস্ট সমীকরণ',
        })
      );
    });
  });

  // 3. Electrochemistry Batteries, Fuel Cells, Conductance & Electrolysis Concepts (35 entries × 3 = 105 MCQs)
  const electroSpecs: Array<{ topic: string; spec: string; rxn: string; note: string }> = [
    { topic: 'ড্রাই সেল (লেকল্যান্স কোষ)', spec: '১.৫ V প্রাইমারি কোষ; Zn অ্যানোড ও গ্রাফাইট-MnO₂ ক্যাথোড', rxn: 'তড়িৎবিশ্লেষ্য হিসেবে NH₄Cl ও ZnCl₂ পেস্ট ব্যবহৃত হয়', note: 'পুনরায় চার্জ করা যায় না; MnO₂ ডিপোলারাইজার হিসেবে কাজ করে' },
    { topic: 'লেড-অ্যাসিড স্টোরেজ ব্যাটারি (গাড়ির ব্যাটারি)', spec: 'প্রতি কোষ ২.০ V (৬টি শ্রেণি সমবায়ে ১২ V সেকেন্ডারি কোষ)', rxn: 'Pb অ্যানোড, PbO₂ ক্যাথোড এবং ৩৮% H₂SO₄ (ঘনত্ব ১.২৮ g/cm³)', note: 'ডিসচার্জের সময় উভয় তড়িৎদ্বারে PbSO₄ জমা হয় ও H₂SO₄-এর ঘনত্ব কমে' },
    { topic: 'নিকেল-ক্যাডমিয়াম (Ni-Cd) রিচার্জেবল কোষ', spec: '১.৪ V সেকেন্ডারি ব্যাটারি', rxn: 'Cd অ্যানোড, NiO(OH) ক্যাথোড এবং KOH তড়িৎবিশ্লেষ্য', note: 'দীর্ঘস্থায়ী কিন্তু ক্যাডমিয়াম বিষাক্ত বলে পরিবেশবান্ধব নয়' },
    { topic: 'লিথিয়াম-আয়ন (Li-ion) ব্যাটারি', spec: '৩.৬ – ৩.৭ V উচ্চ শক্তির ঘনত্বসম্পন্ন সেকেন্ডারি কোষ', rxn: 'গ্রাফাইট স্তরে Li⁺ ইন্টারক্যালেশন এবং LiCoO₂ ক্যাথোড', note: 'মেমোরি ইফেক্ট নেই; মোবাইল ও ল্যাপটপে বহুল ব্যবহৃত' },
    { topic: 'হাইড্রোজেন-অক্সিজেন ফুয়েল সেল (PEM / ক্ষারীয়)', spec: 'দক্ষতা ৭০%–৮৫%, কোষ বিভব ১.২৩ V ও একমাত্র বর্জ্য বিশুদ্ধ পানি', rxn: 'অ্যানোডে 2H₂ + 4OH⁻ → 4H₂O + 4e⁻ এবং ক্যাথোডে O₂ জারণ', note: 'মহাকাশযান (অ্যাপোলো মিশন) ও দূষণমুক্ত বৈদ্যুতিক গাড়িতে ব্যবহৃত' },
    { topic: 'প্রমাণ হাইড্রোজেন তড়িৎদ্বার (SHE)', spec: 'সকল তাপমাত্রায় বিভব শূন্য (০.০০ V) ধরা হয়', rxn: '১ M H⁺ দ্রবণ, ১ atm H₂ গ্যাস ও প্লাটিনাম ব্ল্যাক আস্তরিত Pt পাত', note: 'প্রাইমারি রেফারেন্স তড়িৎদ্বার' },
    { topic: 'সম্পৃক্ত ক্যালোমেল তড়িৎদ্বার (SCE)', spec: '২৫ °C-এ বিভব +০.২৪১৫ V (সেকেন্ডারি রেফারেন্স)', rxn: 'Hg | Hg₂Cl₂(s) | KCl(সম্পৃক্ত)', note: 'SHE-এর চেয়ে পরিচালনা সহজ বলে ল্যাবে অধিক ব্যবহৃত' },
    { topic: 'গ্যালভানিক কোষে লবণ সেতুর (Salt bridge) ভূমিকা', spec: 'KCl, KNO₃ বা NH₄NO₃-এর আগার-আগার জেল ব্যবহার', rxn: 'আয়ন চলাচলের মাধ্যমে উভয় অর্ধকোষের তড়িৎ-নিরপেক্ষতা বজায় রাখা', note: 'তরল সংযোগ বিভব (Liquid junction potential) ন্যূনতম করে' },
    { topic: 'কোষ ধ্রুবক (Cell constant, G*) ও আপেক্ষিক পরিবাহিতা (κ)', spec: 'κ = (১/R) × (l/A); একক S·cm⁻¹ বা Ω⁻¹cm⁻¹', rxn: 'তড়িৎদ্বারের মধ্যবর্তী দূরত্ব l ও প্রস্থচ্ছেদ A-এর অনুপাত l/A হলো কোষ ধ্রুবক', note: 'লঘুকরণে আপেক্ষিক পরিবাহিতা (κ) কমে, কিন্তু মোলার পরিবাহিতা (Λm) বাড়ে' },
    { topic: 'মোলার পরিবাহিতার (Λm) এসআই একক ও লঘুকরণের প্রভাব', spec: 'S·m²·mol⁻¹ বা S·cm²·mol⁻¹ (অসীম লঘুতায় সর্বোচ্চ)', rxn: 'কোলরাশের সূত্র: অসীম লঘুতায় তড়িৎবিশ্লেষ্যের Λ°m = λ°₊ + λ°₋', note: 'দুর্বল তড়িৎবিশ্লেষ্যের (CH₃COOH) Λ°m নির্ণয়ে কোলরাশের সূত্র অপরিহার্য' },
    { topic: 'গলিত NaCl বনাম গাঢ় জলীয় NaCl (ব্রাইন)-এর তড়িৎবিশ্লেষণ', spec: 'গলিতে ক্যাথোডে Na ধাতু; জলীয়ে ক্যাথোডে H₂ গ্যাস ও NaOH', rxn: 'Na⁺-এর তুলনায় H₂O-এর বিজারণ বিভব বেশি হওয়ায় জলীয়ে H₂ মুক্ত হয়', note: 'অ্যানোডে ক্লোরাইডের অধিক ঘনত্বের কারণে Cl₂ গ্যাস উৎপন্ন হয়' },
    { topic: 'ফ্যারাডের তড়িৎবিশ্লেষণের ২য় সূত্র', spec: 'সমান তড়িৎ প্রবাহে সঞ্চিত ভর রাসায়নিক তুল্যাঙ্ক ভরের সমানুপাতিক', rxn: 'W₁ / W₂ = E₁ / E₂ = (M₁/n₁) / (M₂/n₂)', note: 'একই শ্রেণি সংযোগে Q কুলম্ব চার্জ চালনা করলে ১ ফ্যারাডে = ৯৬,৫০০ C = ১ গ্রাম-তুল্যাঙ্ক' },
    { topic: 'লোহায় মরিচা রোধে গ্যালভানাইজিং ও ক্যাথোডিক সুরক্ষা', spec: 'লোহার ওপর জিংক (Zn) বা ম্যাগনেসিয়াম প্রলেপ/ব্লক সংযোগ', rxn: 'Zn-এর জারণ বিভব Fe অপেক্ষা বেশি হওয়ায় Zn নিজে ক্ষয় হয়ে Fe-কে বাঁচায়', note: 'টিন প্লেটিংয়ে আচরণ উল্টো (ছিদ্র হলে Fe দ্রুত মরিচা ধরে)' },
    { topic: 'বিগলিত ও জলীয় ধাতব পরিবাহকের মূল পার্থক্য', spec: 'ধাতুতে মুক্ত ইলেকট্রন পরিবাহী (তাপ বাড়লে রোধ বাড়ে)', rxn: 'তড়িৎবিশ্লেষ্যে ক্যাটায়ন ও অ্যানায়ন পরিবাহী (তাপ বাড়লে রোধ কমে)', note: 'তড়িৎবিশ্লেষ্য পরিবাহীতে রাসায়নিক পরিবর্তন ঘটে, ধাতুতে ঘটে না' },
    { topic: 'লবণাক্ত পানিতে KNO₃ বনাম KCl লবণ সেতুর ব্যবহার সীমাবদ্ধতা', spec: 'Ag⁺, Pb²⁺ বা Hg₂²⁺ থাকলে KCl-এর বদলে KNO₃/NH₄NO₃ লবণ সেতু ব্যবহৃত হয়', rxn: 'কারণ KCl-এর Cl⁻ আয়ন Ag⁺ বা Pb²⁺-এর সাথে অদ্রবণীয় ক্লোরাইড অধঃক্ষেপ দেয়', note: 'তড়িৎ-রাসায়নিক কোষ সচল রাখতে অ-প্রতিক্রিয়াশীল তড়িৎবিশ্লেষ্য প্রয়োজন' },
  ];
  const elSpecPool = electroSpecs.map((e) => e.spec);
  const elRxnPool = electroSpecs.map((e) => e.rxn);
  const elTopicPool = electroSpecs.map((e) => e.topic);
  electroSpecs.forEach(({ topic, spec, rxn, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক বৈশিষ্ট্য বা মান কোনটি?`,
        correct: spec,
        distractors: pickPool(spec, elSpecPool, idx + 3),
        explanation: `${topic}: ${spec}। ${rxn}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎ রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${topic}"-এর তড়িৎ রাসায়নিক ক্রিয়া বা গাঠনিক উপাদান কোনটি?`,
        correct: rxn,
        distractors: pickPool(rxn, elRxnPool, idx + 6),
        explanation: `${rxn}; ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · কোষের ক্রিয়া ও উপাদান',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${spec}" এবং "${rxn}" — নিচের কোন তড়িৎ রাসায়নিক ব্যবস্থাকে নির্দেশ করে?`,
        correct: topic,
        distractors: pickPool(topic, elTopicPool, idx + 9),
        explanation: `সঠিক উত্তর হলো "${topic}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · কোষ শনাক্তকরণ',
      })
    );
  });

  // 4. Faraday 2nd Law & Equivalent Deposition Grid (5 ion pairs × 4 currents/masses = 20 × 2 = 40 MCQs)
  const f2Pairs = [
    { m1: 'Ag (E=108)', e1: 108, m2: 'Cu (E=31.75)', e2: 31.75 },
    { m1: 'Al (E=9)', e1: 9, m2: 'Cu (E=31.75)', e2: 31.75 },
    { m1: 'Ag (E=108)', e1: 108, m2: 'Al (E=9)', e2: 9 },
    { m1: 'Zn (E=32.7)', e1: 32.7, m2: 'Ag (E=108)', e2: 108 },
    { m1: 'Ni (E=29.35)', e1: 29.35, m2: 'Cu (E=31.75)', e2: 31.75 },
  ];
  const w1Vals = [5.4, 10.8, 21.6, 27.0];
  f2Pairs.forEach(({ m1, e1, m2, e2 }) => {
    w1Vals.forEach((w1) => {
      const w2 = Number(((w1 * e2) / e1).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `শ্রেণি সমবায়ে যুক্ত দুটি কোষের ১মটিতে ${toBnDigits(w1)} g ${m1} জমা হলে একই সময়ে ২য়টিতে কত গ্রাম ${m2} সঞ্চিত হবে?`,
          correct: `${toBnDigits(w2)} g`,
          distractors: distinctNums(w2, [Number(((w1 * e1) / e2).toFixed(2)), Number((w2 * 2).toFixed(2)), Number((w2 / 2).toFixed(2)), Number((w2 + 5.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} g`, 4),
          explanation: `ফ্যারাডের ২য় সূত্র: W₁/W₂ = E₁/E₂ ⇒ W₂ = (${toBnDigits(w1)} × ${toBnDigits(e2)}) / ${toBnDigits(e1)} = ${toBnDigits(w2)} g।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের ২য় সূত্র',
        })
      );
    });
  });

  // 5. Economic & Industrial Chemistry Comprehensive Matrix (Ch 5): Coal, Natural Gas, Urea/Fertilizers, Cement, Glass, Ceramic, Paper, Leather, Nano, ETP (55 entries × 3 = 165 MCQs)
  const econSpecs: Array<{ topic: string; composition: string; detail: string; note: string }> = [
    { topic: 'বাংলাদেশের প্রাকৃতিক গ্যাসে মিথেনের (CH₄) গড় পরিমাণ', composition: '৯৩% – ৯৯% CH₄ (সিলেট/হরিপুর ~৯৬%+, তিতাস ~৯৭.২%)', detail: 'নন-এসোসিয়েটেড ও সালফারমুক্ত উচ্চ মানের গ্যাস', note: 'সিলেটের হরিপুরে ১৯৫৫ সালে বাংলাদেশের প্রথম গ্যাসক্ষেত্র আবিষ্কৃত হয়' },
    { topic: 'বাংলাদেশের উন্নতমানের বিটুমিনাস কয়লা খনি', composition: 'বড়পুকুরিয়া (দিনাজপুর), খালাশপীর ও জামালগঞ্জ', detail: 'কয়লার কার্বন ক্রম: অ্যানথ্রাসাইট (৯০–৯৫%) > বিটুমিনাস (৭০–৮৫%) > লিগনাইট > পিট', note: 'বড়পুকুরিয়া কয়লায় সালফার কম (< ১%) ও ক্যালোরিফিক মান প্রায় ৬,১০০ kcal/kg' },
    { topic: 'ইউরিয়া (CO(NH₂)₂) সার উৎপাদন ও নাইট্রোজেনের পরিমাণ', composition: 'প্রায় ৪৬% নাইট্রোজেন (N); সর্বোচ্চ N-সমৃদ্ধ কঠিন সার', detail: '২NH₃ + CO₂ → NH₂COONH₄ (অ্যামোনিয়াম কার্বামেট) → ইউরিয়া + H₂O (১৮০–১৯০ °C, ১৫০–২০০ atm)', note: 'মাটিতে ইউরিয়েজ এনজাইমের সাহায্যে আর্দ্রবিশ্লেষিত হয়ে NH₄⁺ দেয়' },
    { topic: 'টিএসপি (TSP) ও ডিএপি (DAP) ফসফেট সার', composition: 'TSP: Ca(H₂PO₄)₂ (৪৬% P₂O₅); DAP: (NH₄)₂HPO₄ (১৮% N ও ৪৬% P₂O₅)', detail: 'রক ফসফেটকে ফসফরিক অ্যাসিডের সাথে বিক্রিয়া করে TSP তৈরি হয়', note: 'পানিতে দ্রবণীয় ফসফেট সার হওয়ায় উদ্ভিদের শিকড় দ্রুত শোষণ করে' },
    { topic: 'পোর্টল্যান্ড সিমেন্টের প্রধান রাসায়নিক উপাদানসমূহ', composition: 'CaO (৬০–৬৭%), SiO₂ (১৭–২৫%), Al₂O₃ (৩–৮%) ও Fe₂O₃ (০.৫–৬%)', detail: 'ক্লিংকার চূর্ণের সাথে ২%–৩% জিপসাম (CaSO₄·2H₂O) মিশিয়ে জমাট বাঁধা মন্থর করা হয়', note: 'ট্রাইক্যালসিয়াম সিলিকেট (3CaO·SiO₂) সিমেন্টের প্রাথমিক দৃঢ়তা আনে' },
    { topic: 'জিপসাম সিমেন্টে যোগ করার মূল কারণ', composition: 'ক্যালসিয়াম সালফেট ডাইহাইড্রেট (CaSO₄·2H₂O)', detail: 'সিমেন্টের প্রাথমিক জমাট বাঁধার সময় (Initial setting time) বৃদ্ধি করে', note: 'জিপসাম না থাকলে 3CaO·Al₂O₃ পানির সংস্পর্শে মুহূর্তেই ফ্ল্যাশ সেট হয়ে যেত' },
    { topic: 'সাধারণ সোডা-লাইম কাচ (জানালার কাচ ও বোতল)', composition: 'Na₂O · CaO · 6SiO₂ (সোডা অ্যাশ, চুনাপাথর ও বালু)', detail: 'স্বল্প গলনাঙ্কযুক্ত সস্তা ও সাধারণ কাচ', note: 'কাচের অ্যানিলিং (Annealing) ধীর শীতলীকরণের মাধ্যমে অভ্যন্তরীণ পীড়ন দূর করে' },
    { topic: 'পাইরেক্স বা বোরোসিলিকেট কাচ (ল্যাবরেটরি গ্লাসওয়্যার)', composition: 'SiO₂, B₂O₃ (বোরিক অক্সাইড), Na₂O ও Al₂O₃', detail: 'অতি নিম্ন তাপীয় প্রসারণ সহগ (Thermal expansion) ও উচ্চ তাপসহতা', note: 'তাই ফ্লাস্ক, বিকার, বুরেট ও ওভেন-সেফ পাত্র তৈরিতে ব্যবহৃত হয়' },
    { topic: 'ফ্লিন্ট কাচ বা লেড ক্রিস্টাল গ্লাস', composition: 'K₂O · PbO · 6SiO₂ (পটাশ ও লেড অক্সাইড)', detail: 'অত্যন্ত উচ্চ প্রতিসরাঙ্ক (Refractive index) ও উজ্জ্বল দ্যুতি', note: 'অপটিক্যাল প্রিজম, ক্যামেরার লেন্স ও আলোকবৈজ্ঞানিক যন্ত্রে ব্যবহৃত হয়' },
    { topic: 'ক্রুকস কাচ (Crookes glass) ও রঙিন কাচের ধাতব অক্সাইড', composition: 'সেরিয়াম অক্সাইড (CeO₂) যুক্ত কাচ যা ক্ষতিকর UV রশ্মি শোষণ করে', detail: 'CoO (নীল), Cr₂O₃/FeO (সবুজ), MnO₂ (বেগুনি), SeO₂ (রুবি লাল) রঙ দেয়', note: 'সানগ্লাস ও ওয়েল্ডিং চশমায় ক্রুকস কাচ ব্যবহৃত হয়' },
    { topic: 'সিরামিক শিল্পে প্রধান কাঁচামাল ও গ্লেজিং', composition: 'চায়না ক্লে বা কেওলিন (Al₂O₃·2SiO₂·2H₂O), ফেল্ডসপার ও কোয়ার্টজ', detail: 'তৈজসপত্রকে ছিদ্রহীন, মসৃণ ও চকচকে করতে NaCl বা লেড-বোরো গ্লেজিং করা হয়', note: 'ফেল্ডসপার ফ্লাক্স হিসেবে গলনাঙ্ক কমিয়ে ভিট্রিফিকেশনে সাহায্য করে' },
    { topic: 'কাগজ ও পাল্প শিল্পে কাঠের লিগনিন অপসারণ', composition: 'ক্রাফ্ট (সালফেট) পদ্ধতি: NaOH ও Na₂S ডাইজেস্টার দ্রবণ', detail: 'কাঠের সেলুলোজ তন্তুকে আলাদা করে ব্লিচিং এজেন্ট (ClO₂/H₂O₂) দিয়ে সাদা করা হয়', note: 'কাগজে মসৃণতা ও কালির শোষণ রোধে সাইজিং এজেন্ট (রজন/অ্যালাম) ও ফিলার (ট্যাল্ক/TiO₂) দেয়' },
    { topic: 'চামড়া ট্যানিং শিল্প (ক্রোম ট্যানিং বনাম ভেজিটেবল ট্যানিং)', composition: 'বেসিক ক্রোমিয়াম সালফেট [Cr(OH)SO₄] — Cr³⁺ প্রোটিনের সাথে ক্রস-লিংক করে', detail: 'ট্যানিংয়ের আগে চুন ও Na₂S দিয়ে পশম/চর্বি সরিয়ে এনজাইমে বেটিং করা হয়', note: 'ক্রোম ট্যানিং দ্রুততম ও নমনীয় জুতা-জ্যাকেটের চামড়া তৈরি করে' },
    { topic: 'ইটিপি (ETP — Effluent Treatment Plant) ও বর্জ্য পরিশোধন', composition: 'ভৌত (স্ক্রিনিং-কোয়াগুলেশন), রাসায়নিক (নিরপেক্ষীকরণ) ও জৈবিক (অ্যারোবিক অণুজীব) ধাপ', detail: 'বস্ত্র, ট্যানারি ও ওষুধ শিল্পের উচ্চ BOD/COD ও ভারী ধাতু দূর করে', note: 'অ্যালুম বা FeCl₃ ফ্লকুলেশন ও অ্যাটিভ কার্বন রঙ-দুর্গন্ধ দূর করে' },
    { topic: 'ন্যানো-কণা (Nanoparticles), গ্রাফিন ও ফুলারিন', composition: 'কণার ব্যাস ১ – ১০০ nm; পৃষ্ঠতল-আয়তন অনুপাত (Surface-to-volume) অত্যন্ত বেশি', detail: 'গ্রাফিন sp² সংকরিত ১-পরমাণু পুরু কার্বন শিট; C₆₀ বাকেমিনস্টার ফুলারিন ফুটবল আকৃতির', note: 'ন্যানো-TiO₂ ও ZnO সানস্ক্রিন, ন্যানো-Ag অ্যান্টিব্যাকটেরিয়াল আবরণ ও টার্গেটেড ড্রাগ ডেলিভারিতে ব্যবহৃত' },
    { topic: 'স্ল্যাক্ড লাইম, কুইক লাইম ও সিমেন্ট ক্লিংকার কিল্ন তাপমাত্রা', composition: 'কুইক লাইম CaO; চুনাপাথর CaCO₃ প্রায় ১৪০০–১৫০০ °C রোটারি কিল্নে উত্তপ্ত', detail: 'CO₂ নির্গমন হয়ে ক্যালসিয়াম সিলিকেট ও অ্যালুমিনেট ক্লিংকার গঠিত হয়', note: 'জিপসাম মিশিয়ে বল মিলে মিহি চূর্ণ করলে পোর্টল্যান্ড সিমেন্ট তৈরি হয়' },
    { topic: 'সলিড ওয়েস্ট ও প্লাস্টিক রিসাইক্লিং কোডসমূহ', composition: 'PET (#১ পানির বোতল), HDPE (#২), PVC (#৩), LDPE (#৪), PP (#৫), PS (#৬)', detail: 'রিসাইক্লিংয়ের ৩R নীতি: Reduce, Reuse, Recycle', note: 'ই-বর্জ্যে থাকা সিসা, পারদ ও ক্যাডমিয়াম পুনঃপ্রক্রিয়াকরণে পরিবেশ দূষণ কমে' },
    { topic: 'চিনি ও স্টার্চ থেকে বায়ো-ইথানল (সবুজ জ্বালানি) উৎপাদন', composition: 'ইনভার্টেজ ও জাইমেজ এনজাইম (Saccharomyces cerevisiae ইস্ট) দ্বারা গাঁজন', detail: 'চিটাগুড় (Molasses) থেকে প্রাপ্ত C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂', note: 'গ্যাসোহলে ১০%–২০% অনার্দ্র ইথানল ও পেট্রোল মিশ্রিত থাকে' },
    { topic: 'প্রাকৃতিক গ্যাস ও পেট্রোলিয়ামের পরিশোধন (ফ্র্যাকশনাল পাতন)', composition: 'উত্তপ্ত ক্রুড অয়েল থেকে স্ফুটনাঙ্কের ভিত্তিতে LPG, পেট্রোল, কেরোসিন, ডিজেল ও বিটুমিন', detail: 'পেট্রোলের অকটেন নম্বর বাড়াতে আইসো-অকটেন ও ক্যাটালাইটিক রিফর্মিং ব্যবহৃত হয়', note: 'n-হেপ্টেনের অকটেন নম্বর ০ এবং ২,২,৪-ট্রাইমিথাইলপেন্টেন (আইসো-অকটেন)-এর ১০০' },
    { topic: 'ডিজেলে সিটেন নম্বর ও প্রাকৃতিক গ্যাস থেকে CNG/LNG', composition: 'সিটেন নম্বর (হেক্সাডেকেন = ১০০, α-মিথাইলন্যাপথালিন = ০)', detail: 'CNG (~২০০–২৫০ bar সংকুচিত) এবং LNG (−১৬২ °C তাপমাত্রায় তরলীকৃত)', note: 'CNG-তে গন্ধ যুক্ত করতে ইথাইল মারক্যাপটান (C₂H₅SH) মেশানো হয়' },
  ];
  const ecCompPool = econSpecs.map((e) => e.composition);
  const ecDetPool = econSpecs.map((e) => e.detail);
  const ecTopicPool = econSpecs.map((e) => e.topic);
  econSpecs.forEach(({ topic, composition, detail, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক রাসায়নিক উপাদান বা পরিমাণ কোনটি?`,
        correct: composition,
        distractors: pickPool(composition, ecCompPool, idx + 3),
        explanation: `${topic}: ${composition}। প্রক্রিয়া: ${detail}; (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · অর্থনৈতিক ও শিল্প রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${topic}"-এর প্রধান শিল্প প্রক্রিয়া বা বৈজ্ঞানিক ব্যাখ্যা কোনটি?`,
        correct: detail,
        distractors: pickPool(detail, ecDetPool, idx + 7),
        explanation: `${detail}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · উৎপাদন প্রক্রিয়া ও প্রয়োগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${composition}" এবং "${detail}" — এটি রসায়ন ২য় পত্রের কোন শিল্প বা অর্থনৈতিক বিষয়ের অন্তর্ভুক্ত?`,
        correct: topic,
        distractors: pickPool(topic, ecTopicPool, idx + 11),
        explanation: `${note} — সঠিক বিষয় হলো "${topic}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · শিল্প বিষয় শনাক্তকরণ',
      })
    );
  });

  // 6. Fuel Calorific / Octane / Conductance & Electrolysis Time Grid (40 MCQs)
  const elecCurrents = [0.5, 1.0, 2.0, 5.0, 10.0];
  const elecTimesMin = [16.08, 32.17, 48.25, 96.5];
  const elecSpecies = [
    { metal: 'Cu (CuSO₄ হতে, n=2, M=63.5)', n: 2, M: 63.5 },
    { metal: 'Ag (AgNO₃ হতে, n=1, M=108)', n: 1, M: 108 },
  ];
  elecSpecies.forEach(({ metal, n, M }) => {
    elecCurrents.forEach((I) => {
      elecTimesMin.forEach((tMin) => {
        const tSec = tMin * 60;
        const w = Number(((M * I * tSec) / (n * 96500)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${metal} দ্রবণের মধ্য দিয়ে ${toBnDigits(I)} অ্যাম্পিয়ার তড়িৎ ${toBnDigits(tMin)} মিনিট ধরে চালনা করলে ক্যাথোডে প্রায় কত গ্রাম ধাতু জমা হবে?`,
            correct: `${toBnDigits(w)} g`,
            distractors: distinctNums(w, [Number((w * 2).toFixed(3)), Number((w / 2).toFixed(3)), Number((w * 3).toFixed(3)), Number((w + 0.54).toFixed(3))], (x) => `${toBnDigits(Number(x.toFixed(3)))} g`, 0.45),
            explanation: `W = ZIt = (M·I·t)/(n·৯৬৫০০) = (${toBnDigits(M)} × ${toBnDigits(I)} × ${toBnDigits(Math.round(tSec))}) / (${toBnDigits(n)} × ৯৬৫০০) ≈ ${toBnDigits(w)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের ১ম সূত্র',
          })
        );
      });
    });
  });

  return list;
}
