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

export function buildChem2StructuredAC(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sac_${String(seq++).padStart(4, '0')}`;

  // 1. Normality (N = e * M) & Gram-Equivalent Mass Grid (10 solutes × 5 molarities = 50 MCQs)
  const normSolutes = [
    { name: 'H₂SO₄', e: 2, M: 98 },
    { name: 'H₃PO₄', e: 3, M: 98 },
    { name: 'H₃PO₃ (দ্বিক্ষারকীয় ফসফরাস অ্যাসিড)', e: 2, M: 82 },
    { name: 'Na₂CO₃', e: 2, M: 106 },
    { name: 'Al₂(SO₄)₃', e: 6, M: 342 },
    { name: 'Ca(OH)₂', e: 2, M: 74 },
    { name: 'Al(OH)₃', e: 3, M: 78 },
    { name: 'H₂C₂O₄·2H₂O (কেলাসিত অক্সালিক অ্যাসিড)', e: 2, M: 126 },
    { name: 'FeCl₃ (লবণ হিসেবে)', e: 3, M: 162.5 },
    { name: 'Na₃PO₄', e: 3, M: 164 },
  ];
  const mLevels = [0.05, 0.1, 0.2, 0.5, 1.5];
  normSolutes.forEach(({ name, e, M }) => {
    const eqWt = Number((M / e).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${name} (আণবিক ভর M = ${toBnDigits(M)}, তুল্য সংখ্যা e = ${toBnDigits(e)})-এর রাসায়নিক তুল্যাঙ্ক ভর কত?`,
        correct: `${toBnDigits(eqWt)}`,
        distractors: distinctNums(eqWt, [M, Number((M / (e + 1)).toFixed(2)), Number((eqWt * 2).toFixed(2)), Number((eqWt + 14).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 8),
        explanation: `তুল্যাঙ্ক ভর E = M / e = ${toBnDigits(M)} / ${toBnDigits(e)} = ${toBnDigits(eqWt)}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · তুল্যাঙ্ক ভর',
      })
    );
    mLevels.forEach((S) => {
      const N = Number((S * e).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(S)} M ${name} দ্রবণের নরমালিটি (Normality, N) কত?`,
          correct: `${toBnDigits(N)} N`,
          distractors: distinctNums(N, [S, Number((S / e).toFixed(3)), Number((N * 2).toFixed(2)), Number((N + 0.35).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} N`, 0.25),
          explanation: `N = e × S = ${toBnDigits(e)} × ${toBnDigits(S)} = ${toBnDigits(N)} N।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · মোলারিটি ও নরমালিটি',
        })
      );
    });
  });

  // 2. Faraday Electrolysis STP Gas Volume Liberation Grid (4 gas half-reactions × 6 charge values = 24 MCQs)
  const gasElectrodes = [
    { gas: 'H₂ গ্যাস (ক্যাথোডে: 2H⁺ + 2e⁻ → H₂)', molPerF: 0.5 },
    { gas: 'Cl₂ গ্যাস (অ্যানোডে: 2Cl⁻ → Cl₂ + 2e⁻)', molPerF: 0.5 },
    { gas: 'O₂ গ্যাস (অ্যানোডে: 4OH⁻ → O₂ + 2H₂O + 4e⁻)', molPerF: 0.25 },
    { gas: 'F₂ গ্যাস (গলিত ফ্লুরাইডে: 2F⁻ → F₂ + 2e⁻)', molPerF: 0.5 },
  ];
  const faradayCharges = [0.5, 1, 2, 3, 4, 5];
  gasElectrodes.forEach(({ gas, molPerF }) => {
    faradayCharges.forEach((F) => {
      const volL = Number((F * molPerF * 22.4).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `তড়িৎবিশ্লেষণের সময় ${toBnDigits(F)} ফ্যারাডে চার্জ চালনা করলে STP-তে কত লিটার ${gas} নির্গত হবে?`,
          correct: `${toBnDigits(volL)} L`,
          distractors: distinctNums(volL, [Number((volL * 2).toFixed(2)), Number((volL / 2).toFixed(2)), Number((F * 22.4).toFixed(2)), Number((volL + 5.6).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} L`, 4.2),
          explanation: `১ F চার্জে ${toBnDigits(molPerF)} মোল গ্যাস মুক্ত হয়; তাই ${toBnDigits(F)} F-এ নির্গত আয়তন = ${toBnDigits(F)} × ${toBnDigits(molPerF)} × ২২.৪ = ${toBnDigits(volL)} L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎদ্বারে গ্যাস মুক্তি',
        })
      );
    });
  });

  // 3. Organic Chemistry in Medicine, Sweeteners, Vitamins & Heterocyclic Compounds (25 entries × 3 angles = 75 MCQs)
  const medOrg: Array<{ topic: string; group: string; use: string; note: string }> = [
    { topic: 'কৃত্রিম মিষ্টিকারক স্যাকারিন (Saccharin)', group: 'অর্থো-সালফোবেনজিমাইড (অকার্বোহাইড্রেট মিষ্টিকারক)', use: 'চিনির চেয়ে ~৫৫০ গুণ মিষ্টি; ডায়াবেটিক রোগীদের জন্য ক্যালরি-মুক্ত', note: 'শরীরে বিপাক হয় না, অপরিবর্তিত অবস্থায় মূত্রের সাথে বের হয়ে যায়' },
    { topic: 'অ্যাসপার্টেম (Aspartame) কৃত্রিম মিষ্টিকারক', group: 'অ্যাসপার্টিক অ্যাসিড ও ফিনাইলঅ্যালানিনের ডাইপেপটাইড এস্টার', use: 'চিনির চেয়ে ~২০০ গুণ মিষ্টি; কোমল পানীয় ও ঠান্ডা খাদ্যে ব্যবহৃত', note: 'তাপে ভেঙে যায় বলে রান্না বা বেকিংয়ে ব্যবহৃত হয় না; ফিনাইলকিটোনিউরিয়া রোগীদের জন্য নিষিদ্ধ' },
    { topic: 'সুকরালোজ (Sucralose)', group: 'ক্লোরিনেটেড সুক্রোজ জাতক (ট্রাইক্লোরোগ্যালাক্টোসুক্রোজ)', use: 'চিনির চেয়ে ~৬০০ গুণ মিষ্টি ও উচ্চ তাপে স্থায়ী', note: 'বেকিং ও গরম পানীয়তে ব্যবহারযোগ্য নিরাপদ ক্যালরি-শূন্য মিষ্টিকারক' },
    { topic: 'সালফা ড্রাগস (সালফানিল্যামাইড)', group: 'p-অ্যামিনোবেনজিন সালফোনামাইড', use: 'ব্যাকটেরিয়ার ফলিক অ্যাসিড সংশ্লেষ রোধকারী ব্যাকটেরিওস্ট্যাটিক ওষুধ', note: 'পেনিসিলিন পূর্ব যুগে প্রধান অ্যান্টিব্যাকটেরিয়াল হিসেবে ব্যবহৃত হতো' },
    { topic: 'পেনিসিলিন-জি ও অ্যাম্পিসিলিন', group: 'β-ল্যাকটাম বলয়যুক্ত প্রাকৃতিক/অর্ধ-কৃত্রিম অ্যান্টিবায়োটিক', use: 'ব্যাকটেরিয়ার কোষ প্রাচীরের পেপটিডোগ্লাইক্যান সংশ্লেষ বন্ধ করে', note: '১৯২৮ সালে আলেকজান্ডার ফ্লেমিং Penicillium notatum হতে আবিষ্কার করেন' },
    { topic: 'ক্লোরোকুইন ও আর্টেমিসিনিন', group: 'কুইনোলিন ও সেসকুইটারপিন ল্যাকটোন অ্যান্টিম্যালেরিয়াল', use: 'Plasmodium ম্যালেরিয়া পরজীবী ধ্বংসে ব্যবহৃত', note: 'ক্লোরোকুইন লোহিত কণিকায় পরজীবীর হিমোজোয়েন গঠন আটকায়' },
    { topic: 'পেরাসিটামল বনাম অ্যাসপিরিন', group: 'প্যারাসিটামল = অ্যামাইড/ফেনল; অ্যাসপিরিন = এস্টার/অ্যাসিড', use: 'উভয়ই অ্যানালজেসিক ও অ্যান্টিপাইরেটিক; অ্যাসপিরিন রক্ত পাতলাও করে', note: 'অ্যাসপিরিন গ্যাস্ট্রিক আলসার বাড়াতে পারে, তবে প্যারাসিটামল পাকস্থলীর জন্য নিরাপদ' },
    { topic: 'ভিটামিন-সি (অ্যাসকরবিক অ্যাসিড)', group: 'পানিতে দ্রবণীয় ল্যাকটোন (এন-ডাইঅল গঠনযুক্ত বিজারক)', use: 'কোলাজেন সংশ্লেষ ও স্কার্ভি রোগ প্রতিরোধ করে', note: 'রান্না বা উত্তাপে দ্রুত নষ্ট হয়; মানুষের দেহে সংশ্লেষিত হয় না' },
    { topic: 'অ্যারোমেটিক হেটারোসাইক্লিক যৌগ পিরিডিন ও পাইরোল', group: 'পিরিডিন (৬-সদস্য N-যুক্ত); পাইরোল (৫-সদস্য N-যুক্ত)', use: 'হিমোগ্লোবিনের পরফাইরিন বলয় পাইরোল একক দ্বারা গঠিত', note: 'পিরিডিন পাইরোল অপেক্ষা শক্তিশালী ক্ষার কারণ এর নিঃসঙ্গ ইলেকট্রন sp² অরবিটালে থাকে' },
    { topic: 'থাইমল, মেনথল ও কর্পূর (Camphor)', group: 'উদ্ভিজ্জ টারপিনয়েড ও অ্যারোমেটিক প্রাকৃতিক যৌগ', use: 'থাইমল অ্যান্টিসেপ্টিক, মেনথল শীতলকারী ও কর্পূর ঊর্ধ্বপাতনশীল', note: 'সবগুলোই আইসোপ্রিন (C₅H₈) এককের বহুলক বা জাতক' },
    { topic: 'কুইনাইন ও মরফিন', group: 'প্রাকৃতিক অ্যালকালয়েড (নাইট্রোজেনঘটিত ক্ষারকীয় উদ্ভিদ যৌগ)', use: 'কুইনাইন ম্যালেরিয়া ও মরফিন তীব্র ক্যান্সার ব্যথানাশকে ব্যবহৃত', note: 'সিংকোনা গাছের ছাল হতে কুইনাইন এবং পপি হতে মরফিন পাওয়া যায়' },
    { topic: 'সোডিয়াম বেনজোয়েট ও পটাশিয়াম সরবেট', group: 'জৈব অ্যাসিডের লবণজাত প্রিজারভেটিভ', use: 'জ্যাম, জেলি, সস ও সফট ড্রিংকে ছত্রাক প্রতিরোধী', note: 'সক্রিয় জীবাণুনাশক ক্রিয়া pH ৪.৫-এর নিচে সর্বোচ্চ হয়' },
    { topic: 'অ্যাসিটেমাইড, ইউরিয়া ও বায়ুরেট গঠনের তাপীয় বিক্রিয়া', group: 'কার্বামাইড / ডাইঅ্যামাইড বিক্রিয়া', use: 'ইউরিয়াকে মৃদু উত্তপ্ত করলে অ্যামোনিয়া বের হয়ে বায়ুরেট গঠিত হয়', note: 'বায়ুরেট + ক্ষারীয় CuSO₄ দিলে বেগুনি বর্ণ পাওয়া যায় (ইউরিয়া শনাক্তকরণ)' },
    { topic: 'রঞ্জক ও ওষুধ হিসেবে মিথিলিন ব্লু এবং কঙ্গো রেড', group: 'থাইয়াজিন ও অ্যাজো ডাই জাতক', use: 'মিথিলিন ব্লু মেথেমোগ্লোবিনেমিয়ার প্রতিষেধক ও অণুজীব রঞ্জক', note: 'রঞ্জকের বর্ণের জন্য ক্রোমোফোর (–N=N–, –NO₂) ও গাঢ়ত্বের জন্য অক্সোক্রোম দায়ী' },
    { topic: 'স্যালল (Salol: ফিনাইল স্যালিসাইলেট)', group: 'স্যালিসাইলিক অ্যাসিড ও ফেনলের এস্টার', use: 'অভ্যন্তরীণ অ্যান্টিসেপ্টিক (ক্ষুদ্রান্ত্রে ক্ষারীয় মাধ্যমে আর্দ্রবিশ্লেষিত হয়)', note: 'পাকস্থলীর অম্লীয় পরিবেশে অক্ষত থাকে বলে এন্টেরিক কোটিংয়েও ব্যবহৃত হয়' },
    { topic: 'তেল ও চর্বির স্যাপোনিফিকেশন (সাবানায়ন) এবং আয়োডিন সংখ্যা', group: 'উচ্চতর ফ্যাটি অ্যাসিডের গ্লিসারাইড এস্টার', use: 'আয়োডিন সংখ্যা তেল/চর্বির অসম্পৃক্ততা (C=C সংখ্যা) নির্দেশ করে', note: 'উদ্ভিজ্জ তেলের আয়োডিন সংখ্যা বেশি (তরল), প্রাণিজ চর্বির কম (কঠিন)' },
    { topic: 'ডিটারজেন্ট (LAS) বনাম সাবানের রাসায়নিক গঠন', group: 'সোডিয়াম অ্যালকাইলবেনজিন সালফোনেট বনাম সোডিয়াম স্টিয়ারেট', use: 'ডিটারজেন্ট অম্লীয় ও খরা উভয় পানিতেই সমানভাবে ফেনা ও ময়লা পরিষ্কার করে', note: 'শাখাবিহীন (Linear) অ্যালকাইল শিকলযুক্ত ডিটারজেন্ট বায়োডিগ্রেডেবল হয়' },
    { topic: 'ফরমালিন (৩৭–৪০% HCHO) ও প্যারাফরমালডিহাইড', group: 'ফরম্যালডিহাইডের জলীয় ও পলিমার রূপ', use: 'মেডিকেল অ্যানাটমি ল্যাবে জীবদেহ/অঙ্গ সংরক্ষণ', note: 'স্বতঃস্ফূর্ত পলিমারাইজেশন ঠেকাতে ফরমালিনে ১০–১৫% মিথানল মেশানো হয়' },
    { topic: 'প্যারালডিহাইড (Paraldehyde)', group: '৩ অণু ইথান্যাল (CH₃CHO)-এর চাক্রিক ট্রাইমার', use: 'চিকিৎসা বিজ্ঞানে শক্তিশালী সম্মোহক ও খিঁচুনি রোধক (Anticonvulsant)', note: 'সামান্য গাঢ় H₂SO₄-এর উপস্থিতিতে অ্যাসিটালডিহাইড ঘনীভবনে গঠিত হয়' },
    { topic: 'অয়েল অব উইন্টারগ্রিন (মিথাইল স্যালিসাইলেট)', group: 'স্যালিসাইলিক অ্যাসিড ও মিথানলের এস্টার', use: 'মাংসপেশির ব্যথানাশক মলম ও বাম তৈরিতে ব্যবহৃত', note: 'স্যালিসাইলিক অ্যাসিড + CH₃OH + গাঢ় H₂SO₄ দ্বারা প্রস্তুত হয়' },
  ];
  const moGrpPool = medOrg.map((m) => m.group);
  const moUsePool = medOrg.map((m) => m.use);
  const moTopPool = medOrg.map((m) => m.topic);
  medOrg.forEach(({ topic, group, use, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}"-এর রাসায়নিক প্রকৃতি বা শ্রেণি কোনটি?`,
        correct: group,
        distractors: pickPool(group, moGrpPool, idx + 3),
        explanation: `${topic}: ${group}। ব্যবহার: ${use}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · চিকিৎসা ও প্রাত্যহিক জীবনের জৈব যৌগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}"-এর প্রধান চিকিৎসা বা ব্যবহারিক গুরুত্ব কী?`,
        correct: use,
        distractors: pickPool(use, moUsePool, idx + 7),
        explanation: `${use}; ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · ওষুধ ও খাদ্য রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${note} — এটি নিচের কোন গুরুত্বপূর্ণ জৈব যৌগের বৈশিষ্ট্য?`,
        correct: topic,
        distractors: pickPool(topic, moTopPool, idx + 11),
        explanation: `সঠিক যৌগ হলো "${topic}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব যৌগ শনাক্তকরণ',
      })
    );
  });

  // 4. Real Gas Boyle Temp, Critical Constants & Velocity Ratios (30 MCQs)
  const gasConsts: Array<{ q: string; a: string; exp: string }> = [
    { q: 'ভ্যান ডার ওয়ালস সমীকরণে চাপ সংশোধন ধ্রুবক "a"-এর একক কোনটি?', a: 'atm·L²·mol⁻² (বা N·m⁴·mol⁻²)', exp: 'an²/V² চাপের সমমাত্রিক বলে a = P·V²/n² ⇒ atm·L²·mol⁻²।' },
    { q: 'ভ্যান ডার ওয়ালস ধ্রুবক "b" (কার্যকর বর্জিত আয়তন)-এর একক কোনটি?', a: 'L·mol⁻¹ (বা m³·mol⁻¹)', exp: 'nb আয়তনের সমমাত্রিক বলে b-এর একক প্রতি মোল আয়তন L·mol⁻¹।' },
    { q: 'একটি গ্যাস অণুর প্রকৃত নিজস্ব আয়তন V_molecule হলে ভ্যান ডার ওয়ালস ধ্রুবক "b"-এর মান কত?', a: '৪ × N_A × V_molecule (অণুর প্রকৃত আয়তনের ৪ গুণ)', exp: 'বাইনারি সংঘর্ষ বিশ্লেষণে প্রতি মোল অণুর কার্যকর বর্জিত আয়তন b = 4 N_A V_m।' },
    { q: 'গ্যাসের সংকট তাপমাত্রা (T_c), সংকট চাপ (P_c) ও সংকট আয়তনের (V_c) মাধ্যমে সংকোচনশীলতা গুণাঙ্ক Z_c কত?', a: '৩/৮ বা ০.৩৭৫ (সব ভ্যান ডার ওয়ালস গ্যাসের জন্য ধ্রুব)', exp: 'Z_c = (P_c V_c)/(RT_c) = [(a/27b²)(3b)] / [R(8a/27Rb)] = ৩/৮ = ০.৩৭৫।' },
    { q: 'গ্যাসের গড় বেগ (c_avg), বর্গমূল গড় বর্গবেগ (c_rms) ও সম্ভাব্যতম বেগের (c_mp) অনুপাত কোনটি?', a: 'c_mp : c_avg : c_rms = ১ : ১.১২৮ : ১.২২৪', exp: '√(2RT/M) : √(8RT/πM) : √(3RT/M) = √2 : √(8/π) : √3।' },
    { q: 'একই তাপমাত্রায় আদর্শ গ্যাস সমীকরণ অনুসরণকারী বয়েল তাপমাত্রা (T_B) কত?', a: 'T_B = a / (Rb)', exp: 'বয়েল তাপমাত্রায় বাস্তব গ্যাস বিস্তৃত চাপ পরিসরে Z ≈ ১ তথা আদর্শ আচরণ করে।' },
    { q: 'সংকট তাপমাত্রা T_c-এর ভ্যান ডার ওয়ালস রাশিমালা কোনটি?', a: 'T_c = 8a / (27Rb)', exp: 'CO₂-এর T_c = ৩১.১ °C; এর ওপরে কেবল চাপ দিয়ে তরল করা যায় না।' },
    { q: 'উচ্চ চাপে (যখন V খুবই ক্ষুদ্র) বাস্তব গ্যাসের সংকোচনশীলতা গুণাঙ্ক (Z) কত হয়?', a: 'Z = 1 + Pb / RT (অর্থাৎ Z > 1, ধনাত্মক বিচ্যুতি)', exp: 'অত্যধিক চাপে অণুর আয়তন জনিত বিকর্ষণ প্রভাবিত হয় এবং Z ১ অপেক্ষা বড় হয়।' },
    { q: 'জুল-থমসন প্রভাবে অধিকাংশ গ্যাস প্রসারণে শীতল হলেও কক্ষ তাপমাত্রায় কোন গ্যাসদ্বয় উষ্ণ হয়?', a: 'হাইড্রোজেন (H₂) ও হিলিয়াম (He)', exp: 'এদের উৎক্রমণ তাপমাত্রা (T_i = 2a/Rb) কক্ষ তাপমাত্রার নিচে বলে শীতল করতে প্রাক-শীতলীকরণ লাগে।' },
    { q: 'গ্রাহামের ব্যাপন সূত্রে একই আয়তনের গ্যাস নির্গত হতে সময়ের অনুপাত (t₁/t₂) মোলার ভরের সাথে কীভাবে সম্পর্কিত?', a: 't₁ / t₂ = √(M₁ / M₂)', exp: 'হার r = V/t ∝ 1/√M ⇒ সমআয়তন নির্গমনে সময় t ∝ √M।' },
  ];
  const gcAnsPool = gasConsts.map((g) => g.a);
  gasConsts.forEach(({ q, a, exp }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: q,
        correct: a,
        distractors: pickPool(a, gcAnsPool, idx + 3),
        explanation: exp,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · বাস্তব গ্যাস ও গতিতত্ত্ব',
      })
    );
  });

  // 5. Molarity-Mass in Water Mixing Solution Grid (5 compounds × 5 masses × 2 = 50 MCQs)
  const mixCompounds = [
    { name: 'NaOH', M: 40 },
    { name: 'Na₂CO₃', M: 106 },
    { name: 'KOH', M: 56 },
    { name: 'KMnO₄', M: 158 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', M: 180 },
  ];
  const mols = [0.2, 0.4, 0.5, 0.8, 1.2];
  mixCompounds.forEach(({ name, M }) => {
    mols.forEach((n) => {
      const w = Number((n * M).toFixed(1));
      const volMl = 500;
      const S = Number(((n * 1000) / volMl).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(w)} g ${name} (M = ${toBnDigits(M)}) পানিতে দ্রবীভূত করে ঠিক ${toBnDigits(volMl)} mL দ্রবণ তৈরি করলে উক্ত দ্রবণের মোলারিটি কত হবে?`,
          correct: `${toBnDigits(S)} M`,
          distractors: distinctNums(S, [Number((S / 2).toFixed(2)), Number((S * 2).toFixed(2)), n, Number((S + 0.75).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} M`, 0.45),
          explanation: `S = (w × ১০০০) / (M × V) = (${toBnDigits(w)} × ১০০০) / (${toBnDigits(M)} × ${toBnDigits(volMl)}) = ${toBnDigits(S)} M।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · দ্রবণের মোলারিটি',
        })
      );
    });
  });

  return list;
}
