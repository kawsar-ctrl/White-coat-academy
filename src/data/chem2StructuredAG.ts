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

export function buildChem2StructuredAG(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sag_${String(seq++).padStart(4, '0')}`;

  // 1. Industrial Urea Synthesis Stoichiometry (6 NH3 × 5 yields + 6 CO2 × 5 yields = 60 MCQs)
  const nh3Masses = [34, 68, 102, 170, 340, 680]; // kg
  const yields = [50, 60, 75, 80, 90]; // %
  nh3Masses.forEach((mNH3) => {
    yields.forEach((yPct) => {
      // CO2 + 2NH3 -> NH2CONH2(60) + H2O => 34 g NH3 gives 60 g Urea theoretically
      const theoUrea = Number(((mNH3 / 34) * 60).toFixed(1));
      const actualUrea = Number(((theoUrea * yPct) / 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch5_economic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'medical',
          question: `ইউরিয়া কারখানায় অতিরিক্ত CO₂-এর সাথে ${toBnDigits(mNH3)} kg NH₃ বিক্রিয়া করে ${toBnDigits(yPct)}% উৎপাদ (Yield) পাওয়া গেলে উৎপন্ন ইউরিয়ার ভর কত kg?`,
          correct: `${fmtNum(actualUrea, 1)} kg`,
          distractors: distinctNums(
            actualUrea,
            [theoUrea, Number((actualUrea * 0.5).toFixed(1)), Number((actualUrea * 2).toFixed(1)), Number((actualUrea + 30).toFixed(1))],
            (n) => `${fmtNum(n, 1)} kg`,
            20
          ),
          explanation: `2NH₃ (৩৪ kg) → 1 NH₂CONH₂ (৬০ kg)। তাত্ত্বিক উৎপাদ = (${toBnDigits(mNH3)}/৩৪) × ৬০ = ${fmtNum(theoUrea, 1)} kg; ${toBnDigits(yPct)}% হারে প্রকৃত ইউরিয়া = ${fmtNum(actualUrea, 1)} kg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · ইউরিয়া সার উৎপাদন',
        })
      );
    });
  });

  const co2Masses = [44, 88, 132, 220, 440, 880]; // kg
  co2Masses.forEach((mCO2) => {
    yields.forEach((yPct) => {
      // 44 kg CO2 gives 60 kg Urea theoretically
      const theoUrea = Number(((mCO2 / 44) * 60).toFixed(1));
      const actualUrea = Number(((theoUrea * yPct) / 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch5_economic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'dental',
          question: `পর্যাপ্ত NH₃-এর উপস্থিতিতে ${toBnDigits(mCO2)} kg CO₂ গ্যাস থেকে ${toBnDigits(yPct)}% রূপান্তর দক্ষতায় কত কেজি ইউরিয়া সার উৎপাদিত হবে?`,
          correct: `${fmtNum(actualUrea, 1)} kg`,
          distractors: distinctNums(
            actualUrea,
            [theoUrea, Number((actualUrea * 0.5).toFixed(1)), Number((actualUrea * 2).toFixed(1)), Number((actualUrea + 40).toFixed(1))],
            (n) => `${fmtNum(n, 1)} kg`,
            25
          ),
          explanation: `CO₂ (৪৪ kg) → ইউরিয়া (৬০ kg)। তাত্ত্বিক উৎপাদ = ${fmtNum(theoUrea, 1)} kg এবং ${toBnDigits(yPct)}% দক্ষতায় প্রকৃত উৎপাদ = ${fmtNum(actualUrea, 1)} kg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · ইউরিয়া শিল্পের রাসায়নিক গণনা',
        })
      );
    });
  });

  // 2. Industrial Chemistry Mastery Matrix (28 concepts × 2 angles = 56 MCQs)
  const indMatrix: Array<{ item: string; fact: string; role: string }> = [
    { item: 'পোর্টল্যান্ড সিমেন্টে জিপসাম (CaSO₄·2H₂O, ২–৩%) যোগ করা', fact: 'সিমেন্টের প্রাথমিক জমাট বাঁধার সময়কাল (Setting time) বিলম্বিত করা', role: 'ট্রাইক্যালসিয়াম অ্যালুমিনেট (C₃A)-এর দ্রুত হাইড্রেশন রোধ করে কাজের উপযোগী সময় বাড়ায়' },
    { item: 'সিমেন্ট ক্লিংকারের প্রধান উপাদান CaO ও SiO₂-এর শতকরা হার', fact: 'ক্যালসিয়াম অক্সাইড (CaO) ৬০–৬৭% এবং সিলিকা (SiO₂) ১৭–২৫%', role: 'চুনাপাথর ও কাদামাটি ১৪৫০°C তাপমাত্রায় পুড়িয়ে ক্যালসিয়াম সিলিকেট ও অ্যালুমিনেট গঠিত হয়' },
    { item: 'পোর্টল্যান্ড সিমেন্টের দ্রুত শক্তি প্রদানকারী যৌগ (Early strength)', fact: 'ট্রাইক্যালসিয়াম সিলিকেট বা অ্যালাইট (3CaO·SiO₂ বা C₃S)', whyPlaceholder: '' } as never,
  ].filter((x) => x.role);

  // Cleanly define full 28 items without placeholder
  const industrialFacts: Array<{ item: string; fact: string; role: string }> = [
    { item: 'পোর্টল্যান্ড সিমেন্টে জিপসাম (CaSO₄·2H₂O, ২–৩%) যোগ করা', fact: 'সিমেন্টের প্রাথমিক জমাট বাঁধার (Setting) গতি ধীর করা', role: 'ট্রাইক্যালসিয়াম অ্যালুমিনেট C₃A-এর তাৎক্ষণিক জমাট বাঁধা নিয়ন্ত্রণ করে' },
    { item: 'পোর্টল্যান্ড সিমেন্ট ক্লিংকারে CaO ও SiO₂-এর আদর্শ শতকরা পরিমাণ', fact: 'চুন (CaO) ৬০–৬৭% এবং সিলিকা (SiO₂) ১৭–২৫%', role: 'চুনাপাথর ও অ্যালুমিনো-সিলিকেট কাদামাটি ১৪৫০°C-এ দহনে ক্লিংকার গঠিত হয়' },
    { item: 'সিমেন্টের প্রাথমিক দৃঢ়তা ও তাৎক্ষণিক শক্তি প্রদানকারী উপাদান', fact: 'ট্রাইক্যালসিয়াম সিলিকেট (3CaO·SiO₂ বা C₃S)', role: 'পানি যোজনের প্রথম ১–৭ দিনের মধ্যেই সিমেন্টকে শক্ত করে তোলে' },
    { item: 'কাচ শিল্পে গাঢ় নীল বর্ণ উৎপন্নকারী ধাতব অক্সাইড রঞ্জক', fact: 'কোবাল্ট অক্সাইড (CoO)', role: 'গলিত কাচের সাথে CoO মেশালে গভীর নীল কোবাল্ট কাচ পাওয়া যায়' },
    { item: 'কাচ শিল্পে উজ্জ্বল সবুজ বর্ণ প্রদানকারী ধাতব অক্সাইড', fact: 'ক্রোমিয়াম(III) অক্সাইড (Cr₂O₃)', role: 'ওষুধের সবুজ বোতল ও আলংকারিক সবুজ কাচ তৈরিতে Cr₂O₃ ব্যবহৃত হয়' },
    { item: 'কাচ শিল্পে বেগুনি (Violet/Purple) বর্ণ সৃষ্টিকারী অক্সাইড', fact: 'ম্যাঙ্গানিজ ডাইঅক্সাইড (MnO₂)', role: 'অল্প মাত্রায় লৌহের সবুজ ভাব দূর করতে ও বেশি মাত্রায় বেগুনি কাচ তৈরিতে লাগে' },
    { item: 'বোরোসিলিকেট বা পাইরেক্স (Pyrex) কাচের প্রধান বিশেষ উপাদান', fact: 'বোরিক অক্সাইড (B₂O₃, প্রায় ১২–১৫%) ও কম ক্ষার', role: 'তাপীয় প্রসারণ সহগ অতি নগণ্য হওয়ায় পরীক্ষাগারের বিকার ও ফ্লাস্ক তৈরিতে ব্যবহৃত হয়' },
    { item: 'ফ্লিন্ট (Flint) বা অপটিক্যাল কাচ তৈরিতে ব্যবহৃত ধাতব অক্সাইড', fact: 'লেড(II) অক্সাইড (PbO)', role: 'উচ্চ প্রতিসরণাঙ্ক থাকায় ক্যামেরার লেন্স, প্রিজম ও ক্রিস্টাল গ্লাসে ব্যবহৃত হয়' },
    { item: 'কাচকে ধীরে ধীরে শীতল করার বিশেষ তাপীয় প্রক্রিয়া', fact: 'অ্যানিলিং (Annealing)', role: 'হঠাৎ ঠান্ডা হলে কাচের ভেতরে যে পীড়ন তৈরি হয় তা দূর করে কাচের ভঙ্গুরতা কমায়' },
    { item: 'কাচের গায়ে নকশা বা খোদাই (Etching of Glass) করতে ব্যবহৃত অ্যাসিড', fact: 'হাইড্রোফ্লোরিক অ্যাসিড (HF)', role: 'HF কাচের সিলিকেটের সাথে বিক্রিয়া করে উদ্বায়ী SiF₄ ও ফ্লোরোসিলিসিক অ্যাসিড তৈরি করে' },
    { item: 'ক্রাফট বা সালফেট পাল্প (Kraft Pulp) তৈরির রান্নার তরল (White Liquor)', fact: 'NaOH এবং Na₂S-এর জলীয় মিশ্রণ', role: 'কাঠ বা বাঁশের লিগনিন দ্রবীভূত করে দীর্ঘ ও শক্তিশালী সেলুলোজ তন্তু পৃথক করে' },
    { item: 'কাগজের মণ্ড বিরঞ্জনের (Bleaching) আধুনিক পরিবেশবান্ধব বিকারক', fact: 'ক্লোরিন ডাইঅক্সাইড (ClO₂) ও হাইড্রোজেন পারঅক্সাইড (H₂O₂)', role: 'মৌলিক ক্লোরিন (Cl₂) ব্যবহার করলে বিষাক্ত ডাইঅক্সিন উৎপন্ন হয় বলে ক্লোরিনমুক্ত বিরঞ্জন উত্তম' },
    { item: 'ক্রোম ট্যানিং (Chrome Tanning) পদ্ধতিতে চামড়া প্রক্রিয়াজাতকরণ রাসায়নিক', fact: 'বেসিক ক্রোমিয়াম সালফেট [Cr(OH)SO₄ বা Cr₂(SO₄)₃]', role: 'চামড়ার কোলাজেন প্রোটিনের সাথে ক্রস-লিংক তৈরি করে চামড়াকে পচনরোধী ও নমনীয় করে' },
    { item: 'ট্যানিংয়ের পূর্বে কাঁচা চামড়া থেকে লোম ও এপিডার্মিস সরানোর (Liming) রাসায়নিক', fact: 'ক্যালসিয়াম হাইড্রক্সাইড [Ca(OH)₂] ও সোডিয়াম সালফাইড (Na₂S)', role: 'ক্ষারীয় মাধ্যমে ডাইসালফাইড বন্ধন ভেঙে লোম ও চর্বিমুক্ত পেল্ট তৈরি করে' },
    { item: 'বাংলাদেশের প্রাকৃতিক গ্যাসে (যেমন তিতাস ক্ষেত্র) মিথেনের (CH₄) শতকরা হার', fact: 'প্রায় ৯৫% – ৯৯%', role: 'সালফারের পরিমাণ প্রায় শূন্য থাকায় বাংলাদেশের গ্যাস বিশ্বের অন্যতম বিশুদ্ধ মিষ্টি গ্যাস' },
    { item: 'কয়লার সর্বোচ্চ কার্বনসমৃদ্ধ ও সর্বোৎকৃষ্ট মানের শ্রেণি (Rank)', fact: 'অ্যানথ্রাসাইট (Anthracite — ৯০–৯৫% কার্বন)', role: 'ক্যালোরিফিক মান সর্বোচ্চ এবং দহনে প্রায় ধোঁয়াহীন তাপ উৎপন্ন করে' },
    { item: 'তরল কয়লা বা পেট্রোলিয়ামের পরিশোধনে তাপমাত্রার ভিত্তিতে পৃথকীকরণ প্রক্রিয়া', fact: 'আংশিক পাতন (Fractional Distillation)', role: 'স্ফুটনাঙ্কের পার্থক্যের ওপর ভিত্তি করে পেট্রোল, কেরোসিন, ডিজেল ও বিটুমিন পৃথক করা হয়' },
    { item: 'ইউরিয়া তৈরির মধ্যবর্তী ক্ষণস্থায়ী যৌগ (Intermediate compound)', fact: 'অ্যামোনিয়াম কার্বামেট (NH₂COONH₄)', role: '১৮০–২০০°C তাপ ও ১৩০–১৫০ atm চাপে CO₂ ও NH₃ মিলে প্রথমে কার্বামেট গঠন করে যা বিয়োজিত হয়ে ইউরিয়া দেয়' },
    { item: 'ট্রিপল সুপার ফসফেট (TSP) সার প্রস্তুতির মূল অ্যাসিড বিকারক', fact: 'ফসফরিক অ্যাসিড (H₃PO₄)', role: 'ফ্লোরঅ্যাপাটাইটের সাথে H₃PO₄-এর বিক্রিয়ায় Ca(H₂PO₄)₂ বা পানিতে দ্রবণীয় TSP গঠিত হয়' },
    { item: 'সেরামিক দ্রব্য তৈরির প্রধান প্রাকৃতিক কাঁচামালসমূহ', fact: 'চীনা মাটি (কেওলিন), সিলিকা (কোয়ার্টজ) ও ফেল্ডস্পার', role: 'উচ্চ তাপে গ্লেজিং করলে সিরামিকের পৃষ্ঠ মসৃণ ও পানিরোধী হয়' },
    { item: 'ন্যানোটেকনোলজিতে ন্যানো-কণার (Nanoparticles) আকারগত পরিসর', fact: '১ থেকে ১০০ ন্যানোমিটার (10⁻⁹ থেকে 10⁻⁷ মিটার)', role: 'অত্যধিক পৃষ্ঠতলের ক্ষেত্রফল ও কোয়ান্টাম প্রভাবের কারণে অসাধারণ অনুঘটকীয় ও বৈদ্যুতিক ধর্ম দেখা যায়' },
    { item: 'কাঁচা চামড়া সংরক্ষণে ব্যাকটেরিয়া রোধক (Curing) সাধারণ রাসায়নিক', fact: 'খাবার লবণ (NaCl) দিয়ে পানিশূন্যকরণ', role: 'অভিস্রবণ চাপ সৃষ্টি করে চামড়ার আর্দ্রতা কমিয়ে জীবাণু পচন রোধ করে' },
    { item: 'প্লাস্টিক রিসাইক্লিং কোড ১ (PET / PETE) কোন পণ্যে ব্যবহৃত হয়?', fact: 'পলিইথিলিন টেরেফথ্যালেট (পানির ও কোমল পানীয়ের স্বচ্ছ বোতল)', role: 'এটি সবচেয়ে সহজলভ্য ও বহুল পুনর্ব্যবহারযোগ্য থার্মোপ্লাস্টিক পলিয়েস্টার' },
    { item: 'প্লাস্টিক রিসাইক্লিং কোড ৩ (PVC) পরিবেশে পোড়ালে কোন বিষাক্ত গ্যাস নির্গত হয়?', fact: 'HCl গ্যাস ও কার্সিনোজেনিক ডাইঅক্সিন', role: 'ক্লোরিন পরমাণু থাকায় পলিভিনাইল ক্লোরাইড পুনর্ব্যবহারে বিশেষ সতর্কতা লাগে' },
    { item: 'জৈব বর্জ্য থেকে প্রাপ্ত বায়োগ্যাসের প্রধান দাহ্য উপাদান কী?', fact: 'মিথেন (CH₄, প্রায় ৫৫–৬৫%) ও CO₂ (৩০–৪০%)', role: 'অবায়বীয় মিথানোজেনিক ব্যাকটেরিয়া জৈব পদার্থ পচিয়ে বায়োগ্যাস উৎপাদন করে' },
    { item: 'রঙিন কাচ শিল্পে রুবি লাল (Ruby Red) বর্ণ সৃষ্টিকারী উপাদান', fact: 'স্বর্ণ ক্লোরাইড (AuCl₃) বা কিউপ্রাস অক্সাইড (Cu₂O)', role: 'কলয়েডাল গোল্ড কণা আলোর বিক্ষেপণ ঘটিয়ে উজ্জ্বল রক্তবর্ণ সৃষ্টি করে' },
    { item: 'সালফিউরিক অ্যাসিড উৎপাদনের স্পর্শ পদ্ধতিতে (Contact Process) প্রভাবক', fact: 'ভ্যানাডিয়াম পেন্টাঅক্সাইড (V₂O₅)', role: '৪৫০°C তাপমাত্রায় SO₂ থেকে SO₃ জারণ বিক্রিয়াকে দ্রুততর করে' },
    { item: 'অ্যামোনিয়া উৎপাদনের হেবার-বশ পদ্ধতিতে (Haber-Bosch) প্রভাবক ও সহায়ক', fact: 'আয়রন গুঁড়া (Fe) প্রভাবক ও মলিবডেনাম/K₂O-Al₂O₃ প্রভাবক সহায়ক', role: '৪৫০–৫০০°C ও ২০০ atm চাপে N₂ ও H₂ হতে NH₃ সংশ্লেষ করে' },
  ];
  void indMatrix;
  const indFactPool = industrialFacts.map((f) => f.fact);
  const indItemPool = industrialFacts.map((f) => f.item);

  industrialFacts.forEach(({ item, fact, role }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `শিল্প রসায়নে "${item}"-এর ক্ষেত্রে সঠিক তথ্য বা উপাদান কোনটি?`,
        correct: fact,
        distractors: pickPool(fact, indFactPool, idx + 3),
        explanation: `${item}: ${fact}। (${role})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · অর্থনৈতিক রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${fact}" — নিচের কোন শিল্প প্রক্রিয়া বা রাসায়নিক প্রযুক্তির সাথে সরাসরি সংশ্লিষ্ট? (${role})`,
        correct: item,
        distractors: pickPool(item, indItemPool, idx + 7),
        explanation: `সঠিক উত্তর: ${item} (${fact})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · শিল্প উৎপাদন ও প্রক্রিয়া',
      })
    );
  });

  // 3. Impure Iron Ore & Limestone % Purity via Titration (100 + 100 = 200 MCQs)
  const oreMasses = [1.0, 1.5, 2.0, 2.5, 3.0];
  const permVols = [10, 15, 20, 25];
  const permMols = [0.02, 0.04, 0.05, 0.08, 0.1];
  oreMasses.forEach((wOre) => {
    permVols.forEach((vKm) => {
      permMols.forEach((mKm) => {
        const massFe = 5 * (vKm / 1000) * mKm * 55.85;
        const pctFe = Number(((massFe / wOre) * 100).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(wOre, 1)} g অবিশুদ্ধ লোহার আকরিককে লঘু H₂SO₄-এ দ্রবীভূত করে সম্পূর্ণ জারিত করতে ${toBnDigits(vKm)} mL ${fmtNum(mKm, 2)} M KMnO₄ দ্রবণ লাগে। নমুনায় বিশুদ্ধ লোহার শতকরা পরিমাণ কত %? (Fe = ৫৫.৮৫)`,
            correct: `${fmtNum(pctFe, 2)}%`,
            distractors: distinctNums(
              pctFe,
              [Number((pctFe / 5).toFixed(2)), Number((Math.min(99, pctFe * 1.5)).toFixed(2)), Number((pctFe * 0.5).toFixed(2)), Number((pctFe + 12.5).toFixed(2))],
              (n) => `${fmtNum(n, 2)}%`,
              8
            ),
            explanation: `n(Fe²⁺) = ৫ × n(MnO₄⁻) = ৫ × (${toBnDigits(vKm)}/১০০০) × ${fmtNum(mKm, 2)} mol। বিশুদ্ধ Fe ভর = ${fmtNum(massFe, 3)} g ⇒ বিশুদ্ধতা = (${fmtNum(massFe, 3)}/${fmtNum(wOre, 1)}) × ১০০ = ${fmtNum(pctFe, 2)}%।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আকরিকের বিশুদ্ধতা নির্ণয়',
          })
        );
      });
    });
  });

  const limeMasses = [1.0, 1.5, 2.0, 2.5, 4.0];
  const hclVols = [20, 25, 30, 40];
  const hclMols = [0.1, 0.2, 0.25, 0.4, 0.5];
  limeMasses.forEach((wLime) => {
    hclVols.forEach((vHcl) => {
      hclMols.forEach((mHcl) => {
        const massCaCO3 = 0.5 * (vHcl / 1000) * mHcl * 100;
        const pctCaCO3 = Number(((massCaCO3 / wLime) * 100).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${fmtNum(wLime, 1)} g অবিশুদ্ধ চুনাপাথরকে সম্পূর্ণ প্রশমিত করতে ${toBnDigits(vHcl)} mL ${fmtNum(mHcl, 2)} M HCl দ্রবণ প্রয়োজন হলে চুনাপাথরে বিশুদ্ধ CaCO₃-এর শতকরা হার কত %?`,
            correct: `${fmtNum(pctCaCO3, 2)}%`,
            distractors: distinctNums(
              pctCaCO3,
              [Number((Math.min(99.5, pctCaCO3 * 2)).toFixed(2)), Number((pctCaCO3 * 0.5).toFixed(2)), Number((pctCaCO3 + 15).toFixed(2)), Number((pctCaCO3 * 0.75).toFixed(2))],
              (n) => `${fmtNum(n, 2)}%`,
              10
            ),
            explanation: `CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂; n(CaCO₃) = ০.৫ × (${toBnDigits(vHcl)}/১০০০) × ${fmtNum(mHcl, 2)}। CaCO₃ ভর = ${fmtNum(massCaCO3, 3)} g ⇒ বিশুদ্ধতা = ${fmtNum(pctCaCO3, 2)}%।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অম্ল-ক্ষার প্রশমন বিশুদ্ধতা',
          })
        );
      });
    });
  });

  // 4. Organic Carboxylic Acid Neutralization Volume (5 acids × 5 masses × 4 [NaOH] = 100 MCQs)
  const orgAcids = [
    { name: 'ফরমিক অ্যাসিড (HCOOH)', M: 46, n: 1 },
    { name: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', M: 60, n: 1 },
    { name: 'প্রোপানোয়িক অ্যাসিড (C₂H₅COOH)', M: 74, n: 1 },
    { name: 'বেনজয়িক অ্যাসিড (C₆H₅COOH)', M: 122, n: 1 },
    { name: 'অক্সালিক অ্যাসিড (HOOC–COOH)', M: 90, n: 2 },
  ];
  const acidMassesG = [0.9, 1.5, 2.3, 3.0, 4.5];
  const naohMols = [0.2, 0.4, 0.5, 1.0];
  orgAcids.forEach(({ name, M, n }) => {
    acidMassesG.forEach((wA) => {
      naohMols.forEach((mB) => {
        const vNaohMl = Number((((wA / M) * n * 1000) / mB).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch2_organic',
            visualLessonId: 'benzene_aromatic',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(wA, 1)} g ${name} (আণবিক ভর = ${toBnDigits(M)}) দ্রবণকে সম্পূর্ণ প্রশমিত করতে ${fmtNum(mB, 1)} M NaOH দ্রবণের কত mL প্রয়োজন হবে?`,
            correct: `${fmtNum(vNaohMl, 1)} mL`,
            distractors: distinctNums(
              vNaohMl,
              [Number((vNaohMl * 2).toFixed(1)), Number((vNaohMl * 0.5).toFixed(1)), Number((vNaohMl + 25).toFixed(1)), Number(((wA * 1000) / (M * mB) + 12).toFixed(1))],
              (v) => `${fmtNum(v, 1)} mL`,
              15
            ),
            explanation: `n(NaOH) = ${toBnDigits(n)} × (${fmtNum(wA, 1)}/${toBnDigits(M)}) mol ⇒ V(NaOH) = (n × ১০০০) / ${fmtNum(mB, 1)} = ${fmtNum(vNaohMl, 1)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব অ্যাসিডের ক্ষার প্রশমন',
          })
        );
      });
    });
  });

  // 5. Esterification Yield Stoichiometry (5 esters × 5 acid masses × 4 yields = 100 MCQs)
  const esterPairs = [
    { acid: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', mA: 60, alcohol: 'ইথানল', ester: 'ইথাইল অ্যাসিটেট', mE: 88 },
    { acid: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', mA: 60, alcohol: 'মিথানল', ester: 'মিথাইল অ্যাসিটেট', mE: 74 },
    { acid: 'ফরমিক অ্যাসিড (HCOOH)', mA: 46, alcohol: 'ইথানল', ester: 'ইথাইল ফরমেট', mE: 74 },
    { acid: 'প্রোপানোয়িক অ্যাসিড (C₂H₅COOH)', mA: 74, alcohol: 'মিথানল', ester: 'মিথাইল প্রোপানোয়েট', mE: 88 },
    { acid: 'বেনজয়িক অ্যাসিড (C₆H₅COOH)', mA: 122, alcohol: 'মিথানল', ester: 'মিথাইল বেনজোয়েট', mE: 136 },
  ];
  const acidInputMasses = [15, 20, 30, 45, 60];
  const esterYields = [60, 75, 80, 90];
  esterPairs.forEach(({ acid, mA, alcohol, ester, mE }) => {
    acidInputMasses.forEach((wIn) => {
      esterYields.forEach((yP) => {
        const theoE = (wIn / mA) * mE;
        const actE = Number(((theoE * yP) / 100).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch2_organic',
            visualLessonId: 'benzene_aromatic',
            hscLevel: '12',
            difficulty: 'dental',
            question: `গাঢ় H₂SO₄ প্রভাবকের উপস্থিতিতে ${toBnDigits(wIn)} g ${acid} অতিরিক্ত ${alcohol}-এর সাথে বিক্রিয়া করে ${toBnDigits(yP)}% উৎপাদ দিলে কত গ্রাম ${ester} (M = ${toBnDigits(mE)}) পাওয়া যাবে?`,
            correct: `${fmtNum(actE, 2)} g`,
            distractors: distinctNums(
              actE,
              [Number(theoE.toFixed(2)), Number((actE * 0.5).toFixed(2)), Number((actE * 1.5).toFixed(2)), wIn],
              (v) => `${fmtNum(v, 2)} g`,
              5
            ),
            explanation: `১ মোল অ্যাসিড → ১ মোল এস্টার। তাত্ত্বিক ভর = (${toBnDigits(wIn)}/${toBnDigits(mA)}) × ${toBnDigits(mE)} = ${fmtNum(theoE, 2)} g; ${toBnDigits(yP)}% উৎপাদে প্রাপ্ত ${ester} = ${fmtNum(actE, 2)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · এস্টারীকরণ ও উৎপাদ গণনা',
          })
        );
      });
    });
  });

  // 6. Organic Functional Group Diagnostic Tests & Conversions (25 pairs × 2 = 50 MCQs)
  const orgTests: Array<{ pair: string; reagent: string; obs: string }> = [
    { pair: 'প্রোপান্যাল (CH₃CH₂CHO) ও প্রোপানোন (CH₃COCH₃)', reagent: 'টলেন্স বা ফেলিং বিকারক', obs: 'প্রোপান্যাল রৌপ্য দর্পণ/লাল Cu₂O দেয়, কিন্তু প্রোপানোন সাড়া দেয় না' },
    { pair: 'পেন্টান-২-অন ও পেন্টান-৩-অন', reagent: 'আয়োডিন ও NaOH (আয়োডোফর্ম পরীক্ষা)', obs: 'পেন্টান-২-অনে CH₃CO– থাকায় হলুদ CHI₃ দেয়, পেন্টান-৩-অন দেয় না' },
    { pair: 'ইথানল (১°) ও ২-মিথাইলপ্রোপান-২-অল (৩°)', reagent: 'লুকাস বিকারক (অনার্দ্র ZnCl₂ + গাঢ় HCl)', obs: '৩° অ্যালকোহল সাথে সাথে সাদা ঘোলা স্তর দেয়, ১° সাধারণ তাপে দেয় না' },
    { pair: 'ফেনল ও বেনজয়িক অ্যাসিড', reagent: 'NaHCO₃ (সোডিয়াম বাইকার্বোনেট) দ্রবণ', obs: 'বেনজয়িক অ্যাসিডে CO₂ বুদবুদ ওঠে, কিন্তু মৃদু অম্ল ফেনলে ওঠে না' },
    { pair: 'ফেনল ও অ্যালিফ্যাটিক ইথানল', reagent: 'নিরপেক্ষ FeCl₃ দ্রবণ', obs: 'ফেনল গাঢ় বেগুনি বর্ণের জটিল যৌগ তৈরি করে, ইথানল করে না' },
    { pair: 'বিউট-১-আইন ও বিউট-২-আইন', reagent: 'অ্যামোনিয়াক্যাল Cu₂Cl₂ বা AgNO₃', obs: '১-আইনে অম্লীয় টার্মিনাল ≡C–H থাকায় লাল/সাদা অধঃক্ষেপ পড়ে' },
    { pair: 'ইথেন ও ইথিন (সম্পৃক্ত বনাম অসম্পৃক্ত হাইড্রোকার্বন)', reagent: 'ব্রোমিন পানি (CCl₄-এ Br₂) বা ক্ষারীয় KMnO₄', obs: 'ইথিন ব্রোমিন পানির লাল ও KMnO₄-এর বেগুনি বর্ণ মুহূর্তেই দূরীভূত করে' },
    { pair: '১° ইথান্যামিন ও ২° ডাইইথাইলঅ্যামিন', reagent: 'হিন্সবার্গ বিকারক (বেনজিনসালফোনিল ক্লোরাইড) ও KOH', obs: '১° অ্যামিন ক্ষারে দ্রবণীয় সালফোনামাইড দেয়; ২° অদ্রবণীয়; ৩° বিক্রিয়া করে না' },
    { pair: 'অ্যানিলিন (অ্যারোমেটিক ১° অ্যামিন) ও নাইট্রোবেনজিন', reagent: 'ব্রোমিন পানি (Br₂/H₂O)', obs: 'অ্যানিলিন ২,৪,৬-ট্রাইব্রোমোঅ্যানিলিনের সাদা অধঃক্ষেপ দেয়' },
    { pair: 'ফরমিক অ্যাসিড (HCOOH) ও অ্যাসিটিক অ্যাসিড (CH₃COOH)', reagent: 'টলেন্স বিকারক বা HgCl₂ দ্রবণ', obs: 'ফরমিক অ্যাসিডে –CHO অংশ থাকায় টলেন্স বিকারক বিজারিত করে রৌপ্য দর্পণ দেয়' },
    { pair: 'ইথানল ও মিথানল', reagent: 'আয়োডোফর্ম বিকারক (I₂ + NaOH)', obs: 'ইথানলে CH₃CH(OH)– মূলক থাকায় হলুদ CHI₃ অধঃক্ষেপ দেয়, মিথানল দেয় না' },
    { pair: 'ক্লোরোইথেন ও ক্লোরোবেনজিন', reagent: 'জলীয় KOH উত্তাপ অতঃপর HNO₃ + AgNO₃', obs: 'ক্লোরোইথেন AgCl-এর সাদা অধঃক্ষেপ দেয়, ক্লোরোবেনজিন রেজোন্যান্সের জন্য দেয় না' },
    { pair: 'সুক্রোজ ও গ্লুকোজ (অবিজারক বনাম বিজারক শর্করা)', reagent: 'বেনেডিক্ট বা ফেলিং দ্রবণ', obs: 'গ্লুকোজ লাল Cu₂O অধঃক্ষেপ দেয়, কিন্তু সুক্রোজ সাড়া দেয় না' },
    { pair: 'বেনজালডিহাইড ও অ্যাসিটালডিহাইড', reagent: 'ফেলিং দ্রবণ (Cu²⁺/টারটারেট)', obs: 'অ্যাসিটালডিহাইড লাল Cu₂O দেয়, অ্যারোমেটিক বেনজালডিহাইড ফেলিং-এ সাড়া দেয় না' },
    { pair: 'টলুইন ও বেনজিন', reagent: 'উত্তপ্ত ক্ষারীয় KMnO₄ অতঃপর H⁺', obs: 'টলুইন জারিত হয়ে সাদা বেনজয়িক অ্যাসিডের কেলাস দেয়, বেনজিন অপরিবর্তিত থাকে' },
    { pair: 'ডাইইথাইল ইথার ও বিউটান-১-অল', reagent: 'ধাতব সোডিয়াম (Na)', obs: 'বিউটান-১-অল ধাতব Na-এর সাথে H₂ গ্যাস বুদবুদ উৎপন্ন করে, ইথার করে না' },
    { pair: 'অ্যাসিটামাইড ও ইথাইলঅ্যামিন', reagent: 'NaOH সহযোগে উত্তাপন', obs: 'অ্যাসিটামাইড আর্দ্রবিশ্লেষিত হয়ে তীব্র ঝাঁঝালো NH₃ গ্যাস নির্গত করে' },
    { pair: 'হ্যালোঅ্যালকেনে আয়োডাইড, ব্রোমাইড ও ক্লোরাইডের মধ্যে সক্রিয়তা', reagent: 'AgNO₃ দ্রবণসহ নিউক্লিওফিলিক প্রতিস্থাপন', obs: 'C–I বন্ধন দুর্বলতম হওয়ায় R–I সবচেয়ে দ্রুত AgI-এর হলুদ অধঃক্ষেপ দেয়' },
    { pair: '১-প্রোপানল ও ২-প্রোপানল (অ্যালকোহল থেকে অ্যালকিন)', reagent: 'গাঢ় H₂SO₄ বা Al₂O₃ (১৬০–১৭০°C)', obs: 'উভয়েই নিরুদিত হয়ে প্রোপিন (CH₃CH=CH₂) উৎপন্ন করে' },
    { pair: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড ও ফেনল (ক্ষারীয় ০–৫°C)', reagent: 'অ্যাজো-কাপলিং বিক্রিয়া (Coupling)', obs: 'কমলা-লাল বর্ণের p-হাইড্রক্সিঅ্যাজোবেনজিন রঞ্জক (Azo Dye) উৎপন্ন হয়' },
    { pair: 'ইথানল ও অ্যাসিটোন (দ্রবণীয় ও বিশুদ্ধ পৃথকীকরণ)', reagent: 'NaHSO₃ (সোডিয়াম বাইসালফাইট)', obs: 'অ্যাসিটোন সাদা কেলাসিত বাইসালফাইট সংযোজন যৌগ গঠন করে, ইথানল করে না' },
    { pair: 'মিথানোয়িক অ্যাসিড ও অক্সালিক অ্যাসিড', reagent: 'উষ্ণ অম্লীয় KMnO₄ দ্রবণ', obs: 'উভয়েই জারিত হয়ে CO₂ মুক্ত করে KMnO₄-কে বর্ণহীন করে (সাধারণ মনো-অ্যাসিড নয়)' },
    { pair: 'অ্যালানিন ও সাধারণ কার্বক্সিলিক অ্যাসিড', reagent: 'নিনহাইড্রিন (Ninhydrin) পরীক্ষা', obs: 'অ্যামিনো অ্যাসিড নিনহাইড্রিনের সাথে বেগুনি-নীল বর্ণ (Ruhemann’s purple) সৃষ্টি করে' },
    { pair: 'প্রোটিন ও পেপটাইড বন্ধন শনাক্তকরণ', reagent: 'বাইইউরেট (Biuret) পরীক্ষা — NaOH + লঘু CuSO₄', obs: 'কমপক্ষে দুটি পেপটাইড বন্ধন থাকলে সুন্দর বেগুনি বর্ণ উৎপন্ন হয়' },
    { pair: 'গ্লিসারিন (প্রোপান-১,২,৩-ট্রাইঅল) শনাক্তকরণ', reagent: 'KHSO₄ সহযোগে তীব্র উত্তাপন (অ্যাক্রোলিন পরীক্ষা)', obs: 'তীব্র ঝাঁঝালো গন্ধযুক্ত অ্যাক্রোলিন (CH₂=CH–CHO) বাষ্প নির্গত হয়' },
  ];
  const otReagPool = orgTests.map((t) => t.reagent);
  const otObsPool = orgTests.map((t) => t.obs);
  orgTests.forEach(({ pair, reagent, obs }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${pair}" — যৌগ দুটিকে পরীক্ষাগারে পার্থক্য করতে কোন বিকারক বা পরীক্ষা ব্যবহৃত হয়?`,
        correct: reagent,
        distractors: pickPool(reagent, otReagPool, idx + 3),
        explanation: `${pair} পৃথক করতে "${reagent}" ব্যবহৃত হয়: ${obs}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · কার্যকরী মূলক শনাক্তকরণ ও পার্থক্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${pair}-কে "${reagent}" দ্বারা পরীক্ষা করলে কী পর্যবেক্ষণ পাওয়া যায়?`,
        correct: obs,
        distractors: pickPool(obs, otObsPool, idx + 7),
        explanation: `পর্যবেক্ষণ: ${obs}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিশ্লেষণ',
      })
    );
  });

  // 7. Real Gas Compressibility Factor Z = PV/(nRT) Grid (6 P × 4 V × 5 T = 120 MCQs)
  const zPress = [10, 20, 40, 50, 80, 100]; // atm
  const zVols = [0.2, 0.25, 0.4, 0.5]; // L for 1 mol
  const zTemps = [250, 273, 300, 350, 400]; // K
  const R = 0.0821;
  zPress.forEach((P) => {
    zVols.forEach((V) => {
      zTemps.forEach((T) => {
        const z = Number(((P * V) / (R * T)).toFixed(2));
        const behavior = z < 1 ? 'Z < ১ (আকর্ষণ বল প্রাধান্য পায়)' : z > 1 ? 'Z > ১ (বিকর্ষণ বল প্রাধান্য পায়)' : 'Z = ১ (আদর্শ আচরণ)';
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(T)} K তাপমাত্রা ও ${toBnDigits(P)} atm চাপে ১ মোল একটি বাস্তব গ্যাসের আয়তন ${fmtNum(V, 2)} L হলে সংকোচনশীলতা গুণাঙ্ক (Z) কত?`,
            correct: `${fmtNum(z, 2)}`,
            distractors: distinctNums(
              z,
              [Number((z * 2).toFixed(2)), Number((z * 0.5).toFixed(2)), Number((1 / (z || 1)).toFixed(2)), Number((z + 0.35).toFixed(2))],
              (n) => `${fmtNum(n, 2)}`,
              0.25
            ),
            explanation: `Z = PV/(nRT) = (${toBnDigits(P)} × ${fmtNum(V, 2)}) / (১ × ০.০৮২১ × ${toBnDigits(T)}) = ${fmtNum(z, 2)}; অর্থাৎ ${behavior}।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · বাস্তব গ্যাসের সংকোচনশীলতা গুণাঙ্ক',
          })
        );
      });
    });
  });

  // 8. Trace Pollutant ppb / ppm Grid (6 pollutants × 5 masses × 4 water volumes = 120 MCQs)
  const pollutants = [
    { name: 'আর্সেনিক (As)', limit: '৫০ ppb (বাংলাদেশ মান)' },
    { name: 'সীসা (Pb²⁺)', limit: '১০ ppb (WHO)' },
    { name: 'পারদ (Hg²⁺)', limit: '১ ppb' },
    { name: 'ক্যাডমিয়াম (Cd²⁺)', limit: '৩ ppb' },
    { name: 'ক্রোমিয়াম (Cr⁶⁺)', limit: '৫০ ppb' },
    { name: 'ফ্লোরাইড (F⁻)', limit: '১৫০০ ppb (১.৫ ppm)' },
  ];
  const ugMasses = [25, 50, 100, 250, 500]; // µg
  const kgWaters = [0.5, 1, 2, 5]; // kg
  pollutants.forEach(({ name, limit }) => {
    ugMasses.forEach((ug) => {
      kgWaters.forEach((kg) => {
        const ppb = Number((ug / kg).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(kg, 1)} kg নমুনা পানিতে ${toBnDigits(ug)} মাইক্রোগ্রাম (μg) ${name} দূষক শনাক্ত হলে ঐ পানিতে দূষকটির ঘনমাত্রা কত ppb?`,
            correct: `${fmtNum(ppb, 1)} ppb`,
            distractors: distinctNums(
              ppb,
              [Number((ppb / 1000).toFixed(3)), Number((ppb * 10).toFixed(1)), Number((ppb * 2).toFixed(1)), Number((ppb + 25).toFixed(1))],
              (v) => `${fmtNum(v, 1)} ppb`,
              15
            ),
            explanation: `১ ppb = ১ μg/kg। ঘনমাত্রা = ${toBnDigits(ug)} / ${fmtNum(kg, 1)} = ${fmtNum(ppb, 1)} ppb (সুরক্ষিত মান: ${limit})।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ ও ৩ · ppb ও পরিবেশ দূষণ মানদণ্ড',
          })
        );
      });
    });
  });

  // 9. Amagat's Law Partial Volume Grid (5 gas pairs × 5 mol combos × 4 V_total = 100 MCQs)
  const amagatPairs = [
    { a: 'O₂', b: 'N₂' },
    { a: 'H₂', b: 'He' },
    { a: 'CO₂', b: 'CH₄' },
    { a: 'Ar', b: 'Ne' },
    { a: 'NH₃', b: 'N₂' },
  ];
  const ratioCombos: Array<[number, number]> = [
    [1, 3],
    [1, 4],
    [2, 3],
    [3, 7],
    [2, 8],
  ];
  const totVolsL = [10, 20, 40, 50];
  amagatPairs.forEach(({ a, b }) => {
    ratioCombos.forEach(([mA, mB]) => {
      totVolsL.forEach((vTot) => {
        const vA = Number(((mA / (mA + mB)) * vTot).toFixed(2));
        const vB = Number((vTot - vA).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'board',
            question: `স্থির তাপমাত্রা ও চাপে ${toBnDigits(vTot)} L আয়তনের গ্যাস মিশ্রণে ${toBnDigits(mA)} মোল ${a} এবং ${toBnDigits(mB)} মোল ${b} থাকলে অ্যামাগাটের সূত্রানুসারে ${a} গ্যাসের আংশিক আয়তন কত L?`,
            correct: `${fmtNum(vA, 2)} L`,
            distractors: distinctNums(
              vA,
              [vB, vTot, Number((vA * 2).toFixed(2)), Number((vA + 3.5).toFixed(2))],
              (v) => `${fmtNum(v, 2)} L`,
              2
            ),
            explanation: `অ্যামাগাটের আংশিক আয়তন সূত্র V_${a} = X_${a} × V_total = (${toBnDigits(mA)}/${toBnDigits(mA + mB)}) × ${toBnDigits(vTot)} = ${fmtNum(vA, 2)} L।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · অ্যামাগাটের আংশিক আয়তন সূত্র',
          })
        );
      });
    });
  });

  // 10. Quantitative Solution Dilution ΔV = V2 - V1 (5 V1 × 5 M1 × 4 M2 = 100 MCQs)
  const dilSolutes = ['H₂SO₄', 'HCl', 'NaOH', 'Na₂CO₃', 'HNO₃'];
  const dilV1s = [20, 25, 50, 100, 200];
  const dilM1s = [1.0, 1.5, 2.0, 2.5, 3.0];
  const dilM2s = [0.1, 0.2, 0.25, 0.5];
  dilV1s.forEach((v1, sIdx) => {
    const solute = dilSolutes[sIdx];
    dilM1s.forEach((m1) => {
      dilM2s.forEach((m2) => {
        const v2 = (v1 * m1) / m2;
        const addedWater = Number((v2 - v1).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(v1)} mL ${fmtNum(m1, 1)} M ${solute} দ্রবণকে লঘুকরণ করে ${fmtNum(m2, 2)} M দ্রবণে পরিণত করতে বাইরে থেকে কত mL বিশুদ্ধ পানি যোগ করতে হবে?`,
            correct: `${fmtNum(addedWater, 1)} mL`,
            distractors: distinctNums(
              addedWater,
              [Number(v2.toFixed(1)), Number((addedWater * 0.5).toFixed(1)), Number((addedWater + v1).toFixed(1)), Number((addedWater + 50).toFixed(1))],
              (v) => `${fmtNum(v, 1)} mL`,
              25
            ),
            explanation: `V₁M₁ = V₂M₂ ⇒ V₂ = (${toBnDigits(v1)} × ${fmtNum(m1, 1)}) / ${fmtNum(m2, 2)} = ${fmtNum(v2, 1)} mL। অতিরিক্ত যোগকৃত পানি ΔV = V₂ - V₁ = ${fmtNum(addedWater, 1)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · দ্রবণ লঘুকরণ নীতি',
          })
        );
      });
    });
  });

  // 11. Strong Acid + Base Mixing Excess Concentration (5 V_a × 5 V_b × 4 M pairs = 100 MCQs)
  const mixVa = [20, 30, 40, 50, 60];
  const mixVb = [10, 15, 20, 25, 35];
  const mixM = [
    { ma: 0.2, mb: 0.1 },
    { ma: 0.4, mb: 0.2 },
    { ma: 0.5, mb: 0.2 },
    { ma: 0.3, mb: 0.15 },
  ];
  mixVa.forEach((va) => {
    mixVb.forEach((vb) => {
      mixM.forEach(({ ma, mb }) => {
        // Acid mmol = va * ma; Base mmol = vb * mb
        // Check net excess species cleanly
        const na = va * ma;
        const nb = vb * mb;
        const vTot = va + vb;
        const excessM = Number((Math.abs(na - nb) / vTot).toFixed(4));
        const ion = na >= nb ? 'H⁺' : 'OH⁻';
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(va)} mL ${fmtNum(ma, 2)} M HCl দ্রবণের সাথে ${toBnDigits(vb)} mL ${fmtNum(mb, 2)} M NaOH দ্রবণ মেশালে মিশ্রণে অতিরিক্ত অবশিষ্ট [${ion}] আয়নের ঘনমাত্রা কত M?`,
            correct: `${fmtNum(excessM, 4)} M`,
            distractors: distinctNums(
              excessM,
              [Number((excessM * 2).toFixed(4)), Number((excessM * 0.5).toFixed(4)), Number(((na + nb) / vTot).toFixed(4)), Number((excessM + 0.025).toFixed(4))],
              (v) => `${fmtNum(v, 4)} M`,
              0.015
            ),
            explanation: `n(HCl) = ${fmtNum(na, 2)} mmol, n(NaOH) = ${fmtNum(nb, 2)} mmol; মোট আয়তন = ${toBnDigits(vTot)} mL। অবশিষ্ট [${ion}] = |${fmtNum(na, 2)} - ${fmtNum(nb, 2)}| / ${toBnDigits(vTot)} = ${fmtNum(excessM, 4)} M।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অম্ল-ক্ষার মিশ্রণের প্রকৃতি ও মোলারিটি',
          })
        );
      });
    });
  });

  return list;
}
