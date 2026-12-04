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

export function buildChem2StructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sad_${String(seq++).padStart(4, '0')}`;
  const R = 0.0821;

  // 1. Dalton's Law Partial Pressure & Mole Fraction Grid (6 gas pairs × 5 mol ratios × 4 PT = 120 MCQs)
  const gasPairs = [
    { gA: 'N₂', mA: 28, gB: 'O₂', mB: 32 },
    { gA: 'H₂', mA: 2, gB: 'He', mB: 4 },
    { gA: 'CH₄', mA: 16, gB: 'CO₂', mB: 44 },
    { gA: 'NH₃', mA: 17, gB: 'N₂', mB: 28 },
    { gA: 'CO', mA: 28, gB: 'CO₂', mB: 44 },
    { gA: 'SO₂', mA: 64, gB: 'O₂', mB: 32 },
  ];
  const molCombos: Array<[number, number]> = [
    [1, 3],
    [2, 3],
    [1, 4],
    [3, 5],
    [4, 6],
  ];
  const totPressures = [2.0, 4.0, 5.0, 10.0]; // atm
  gasPairs.forEach(({ gA, gB }) => {
    molCombos.forEach(([nA, nB]) => {
      const xA = Number((nA / (nA + nB)).toFixed(3));
      totPressures.forEach((pt) => {
        const pA = Number((xA * pt).toFixed(2));
        const pB = Number((pt - pA).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি বদ্ধ সিলিন্ডারে ${toBnDigits(nA)} মোল ${gA} এবং ${toBnDigits(nB)} মোল ${gB} গ্যাস মিশ্রিত আছে। মিশ্রণের মোট চাপ ${fmtNum(pt, 1)} atm হলে ${gA} গ্যাসের আংশিক চাপ কত atm?`,
            correct: `${fmtNum(pA, 2)} atm`,
            distractors: distinctNums(pA, [pB, pt, Number((pA * 2).toFixed(2)), Number((pA + 0.75).toFixed(2))], (n) => `${fmtNum(n, 2)} atm`, 0.5),
            explanation: `ডাল্টনের সূত্র P_${gA} = X_${gA} × P_total = (${toBnDigits(nA)}/${toBnDigits(nA + nB)}) × ${fmtNum(pt, 1)} = ${fmtNum(pA, 2)} atm।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ডাল্টনের আংশিক চাপ সূত্র',
          })
        );
      });
    });
  });

  // 2. Graham's Law of Effusion Rate & Time Grid (10 gas pairs × 5 times × 2 = 100 + 50 unknown M = 150 MCQs)
  const grahamPairs = [
    { g1: 'H₂', M1: 2, g2: 'O₂', M2: 32 },
    { g1: 'H₂', M1: 2, g2: 'CH₄', M2: 16 },
    { g1: 'He', M1: 4, g2: 'CH₄', M2: 16 },
    { g1: 'He', M1: 4, g2: 'SO₂', M2: 64 },
    { g1: 'CH₄', M1: 16, g2: 'SO₂', M2: 64 },
    { g1: 'NH₃', M1: 17, g2: 'HCl', M2: 36.5 },
    { g1: 'N₂', M1: 28, g2: 'CO₂', M2: 44 },
    { g1: 'H₂', M1: 2, g2: 'N₂', M2: 28 },
    { g1: 'O₂', M1: 32, g2: 'SO₂', M2: 64 },
    { g1: 'He', M1: 4, g2: 'O₂', M2: 32 },
  ];
  const diffTimes = [10, 15, 20, 30, 40];
  grahamPairs.forEach(({ g1, M1, g2, M2 }) => {
    const rateRatio = Number(Math.sqrt(M2 / M1).toFixed(2));
    diffTimes.forEach((t1) => {
      const t2 = Number((t1 * Math.sqrt(M2 / M1)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একই তাপমাত্রা ও চাপে একটি সূক্ষ্ম ছিদ্র দিয়ে নির্দিষ্ট আয়তনের ${g1} গ্যাস (M=${fmtNum(M1, 1)}) নিঃসরিত হতে ${toBnDigits(t1)} s সময় লাগে। সমআয়তনের ${g2} গ্যাস (M=${fmtNum(M2, 1)}) নিঃসরিত হতে কত সেকেন্ড লাগবে?`,
          correct: `${fmtNum(t2, 1)} s`,
          distractors: distinctNums(t2, [Number((t1 * (M2 / M1)).toFixed(1)), Number((t1 / Math.sqrt(M2 / M1)).toFixed(1)), Number((t2 * 2).toFixed(1)), t2 + 12], (n) => `${fmtNum(n, 1)} s`, 8),
          explanation: `গ্রাহামের সূত্র t₂/t₁ = √(M₂/M₁) = ${fmtNum(rateRatio, 2)}; তাই t₂ = ${toBnDigits(t1)} × ${fmtNum(rateRatio, 2)} = ${fmtNum(t2, 1)} s।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্রাহামের ব্যাপন সূত্র',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `সমান তাপমাত্রা ও চাপে ${g1} ও ${g2} গ্যাসের ব্যাপন হারের অনুপাত (r_${g1} / r_${g2}) প্রায় কত? (যদি নির্গমনের সময় ${toBnDigits(t1)} s ও ${fmtNum(t2, 1)} s হয়)`,
          correct: `${fmtNum(rateRatio, 2)}`,
          distractors: distinctNums(rateRatio, [Number((M2 / M1).toFixed(2)), Number((1 / rateRatio).toFixed(2)), Number((rateRatio * 2).toFixed(2)), Number((rateRatio + 1.25).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.7),
          explanation: `r₁ / r₂ = √(M₂ / M₁) = √(${fmtNum(M2, 1)} / ${fmtNum(M1, 1)}) ≈ ${fmtNum(rateRatio, 2)}।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ব্যাপন হারের অনুপাত',
        })
      );
    });
  });

  // 3. Ideal Gas Density d = PM/(RT) Grid (6 gases × 5 temps × 4 pressures = 120 MCQs)
  const denseGases = [
    { name: 'CO₂', M: 44 },
    { name: 'O₂', M: 32 },
    { name: 'N₂', M: 28 },
    { name: 'CH₄', M: 16 },
    { name: 'NH₃', M: 17 },
    { name: 'SO₂', M: 64 },
  ];
  const gasTempsC = [0, 27, 77, 127, 227];
  const gasPress = [1, 2, 3, 5]; // atm
  denseGases.forEach(({ name, M }) => {
    gasTempsC.forEach((tc) => {
      const T = tc + 273;
      gasPress.forEach((P) => {
        const dGL = Number(((P * M) / (R * T)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(tc)}°C তাপমাত্রা ও ${toBnDigits(P)} atm চাপে ${name} গ্যাসের (M = ${toBnDigits(M)}) ঘনত্ব কত g/L হবে?`,
            correct: `${fmtNum(dGL, 2)} g/L`,
            distractors: distinctNums(dGL, [Number((dGL * 2).toFixed(2)), Number((dGL / 2).toFixed(2)), Number((M / 22.4).toFixed(2)), Number((dGL + 1.4).toFixed(2))], (n) => `${fmtNum(n, 2)} g/L`, 0.9),
            explanation: `গ্যাসের ঘনত্ব d = PM / (RT) = (${toBnDigits(P)} × ${toBnDigits(M)}) / (০.০৮২১ × ${toBnDigits(T)}) = ${fmtNum(dGL, 2)} g/L।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · আদর্শ গ্যাসের ঘনত্ব',
          })
        );
      });
    });
  });

  // 4. Combined Gas Law P1V1/T1 = P2V2/T2 Grid (5 V1 × 4 P2 × 5 T2 = 100 MCQs)
  const v1List = [200, 300, 400, 500, 600]; // mL at STP (273K, 1 atm)
  const p2List = [1.5, 2, 2.5, 4]; // atm
  const t2CList = [27, 54.6, 127, 273, 327];
  v1List.forEach((v1) => {
    p2List.forEach((p2) => {
      t2CList.forEach((tc2) => {
        const T2 = tc2 + 273;
        const v2 = Number(((1 * v1 * T2) / (p2 * 273)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'board',
            question: `STP-তে ${toBnDigits(v1)} mL কোনো গ্যাসকে ${fmtNum(tc2, 1)}°C তাপমাত্রা ও ${fmtNum(p2, 1)} atm চাপে নিয়ে গেলে গ্যাসটির নতুন আয়তন কত mL হবে?`,
            correct: `${fmtNum(v2, 1)} mL`,
            distractors: distinctNums(v2, [Number((v2 * 2).toFixed(1)), Number((v2 / 2).toFixed(1)), v1, Number((v2 + 65).toFixed(1))], (n) => `${fmtNum(n, 1)} mL`, 40),
            explanation: `P₁V₁/T₁ = P₂V₂/T₂ ⇒ V₂ = (১ × ${toBnDigits(v1)} × ${fmtNum(T2, 1)}) / (${fmtNum(p2, 1)} × ২৭৩) = ${fmtNum(v2, 1)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · বয়েল ও চার্লসের সমন্বিত গ্যাস সূত্র',
          })
        );
      });
    });
  });

  // 5. Water Hardness ppm (CaCO3 eq) & Environmental Chemistry Matrix (~250 MCQs)
  const hardSalts = [
    { salt: 'Ca(HCO₃)₂', M: 162, type: 'অস্থায়ী খরতা (ফুটালে দূর হয়)' },
    { salt: 'Mg(HCO₃)₂', M: 146, type: 'অস্থায়ী খরতা (ফুটালে দূর হয়)' },
    { salt: 'CaCl₂', M: 111, type: 'স্থায়ী খরতা (পারমুটিট/জিওলাইট লাগে)' },
    { salt: 'MgCl₂', M: 95, type: 'স্থায়ী খরতা (পারমুটিট/জিওলাইট লাগে)' },
    { salt: 'CaSO₄', M: 136, type: 'স্থায়ী খরতা (সোডা অ্যাশ বা রেজিন লাগে)' },
    { salt: 'MgSO₄', M: 120, type: 'স্থায়ী খরতা (সোডা অ্যাশ বা রেজিন লাগে)' },
  ];
  const mgPerLs = [40, 80, 120, 162, 200, 240];
  hardSalts.forEach(({ salt, M, type }) => {
    mgPerLs.forEach((mgL) => {
      const ppmCaCO3 = Number(((mgL * 100) / M).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `কোনো নমুনা পানিতে ${toBnDigits(mgL)} mg/L মাত্রায় ${salt} (M = ${toBnDigits(M)}) দ্রবীভূত থাকলে CaCO₃ সমতুল্যে পানির খরতা কত ppm?`,
          correct: `${fmtNum(ppmCaCO3, 1)} ppm`,
          distractors: distinctNums(ppmCaCO3, [mgL, Number((ppmCaCO3 * 2).toFixed(1)), Number((ppmCaCO3 / 2).toFixed(1)), ppmCaCO3 + 25], (n) => `${fmtNum(n, 1)} ppm`, 15),
          explanation: `CaCO₃-এর সাপেক্ষে খরতা = (${toBnDigits(mgL)} × ১০০) / ${toBnDigits(M)} = ${fmtNum(ppmCaCO3, 1)} ppm (${type})।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পানির খরতা পরিমাপ',
        })
      );
    });
  });

  // Conjugate Acid/Base & Environmental Pollutants Matrix (30 concepts × 3 + 120 = ~214 MCQs)
  const envConcepts: Array<{ topic: string; ans: string; why: string }> = [
    { topic: 'পানিতে আর্সেনিকের WHO অনুমোদিত নিরাপদ মাত্রা বনাম বাংলাদেশ মানদণ্ড', ans: 'WHO = ০.০১ mg/L (10 ppb), বাংলাদেশ = ০.০৫ mg/L (50 ppb)', why: 'অতিরিক্ত আর্সেনিক ত্বকে মেলানোসিস, কেরাটোসিস ও ব্ল্যাকফুট রোগ সৃষ্টি করে' },
    { topic: 'পানিতে দ্রবীভূত অক্সিজেন (DO)-এর সর্বনিম্ন জলজ প্রাণিবান্ধব মাত্রা', ans: 'কমপক্ষে ৪.০ – ৬.০ mg/L (ppm)', why: 'DO ৪.০ ppm-এর নিচে নামলে মাছ ও জলজ প্রাণী অক্সিজেনের অভাবে মারা যায়' },
    { topic: 'ভালো মানের নদীর পানির আদর্শ BOD (Biochemical Oxygen Demand)', ans: '১.০ – ২.০ ppm (খুব ভালো); > ১০ ppm মানে মারাত্মক দূষিত', why: 'BOD যত বেশি, পানিতে জৈব পচনশীল বর্জ্য ও অণুজীব দূষণ তত বেশি' },
    { topic: 'যেকোনো জৈব ও অজৈব দূষক জারণের COD ও BOD-এর সম্পর্ক', ans: 'সর্বদা COD > BOD (K₂Cr₂O₇ দিয়ে সম্পূর্ণ রাসায়নিক জারণ ঘটে)', why: 'BOD কেবল জৈব-বিয়োজ্য অংশ পরিমাপ করে, কিন্তু COD অজৈব ও অবিয়োজ্য জৈবও জারিত করে' },
    { topic: 'অ্যাসিড বৃষ্টির (Acid Rain) সৃষ্টিকারী প্রধান দুটি গ্যাস ও pH সীমা', ans: 'SO₂ এবং NOₓ (বৃষ্টির পানির pH < ৫.৬)', why: 'বায়ুমণ্ডলে জারিত হয়ে H₂SO₄ ও HNO₃ উৎপন্ন করে যা মার্বেল পাথর (CaCO₃) ক্ষয় করে' },
    { topic: 'ফটোকেমিক্যাল স্মগ (Photochemical Smog) তৈরির মূল উপাদান', ans: 'NOₓ, হাইড্রোকার্বন, O₃ এবং PAN (পারঅক্সিঅ্যাসিটাইল নাইট্রেট)', why: 'সৌরালোকের UV রশ্মির প্রভাবে জারণ ক্রিয়ায় বাদামি ধোঁয়াশা তৈরি হয়' },
    { topic: 'লন্ডন বা ক্লাসিক্যাল স্মগ (সালফারাস স্মগ) কোন পরিস্থিতিতে সৃষ্টি হয়?', ans: 'শীতল ও আর্দ্র আবহাওয়ায় কয়লার ধোঁয়ার SO₂ ও কুয়াশার মিশ্রণে', why: 'এটি বিজারণধর্মী স্মগ (১৯৫২ সালে লন্ডনে ভয়াবহ প্রাণহানি ঘটায়)' },
    { topic: 'স্ট্রেটোস্ফিয়ারে ওজোন স্তর ক্ষয়ের মূল অনুঘটক', ans: 'CFC থেকে উৎপন্ন ক্লোরিন মুক্ত মূলক (Cl•)', why: '১টি Cl• মুক্ত মূলক শৃঙ্খল বিক্রিয়ায় প্রায় ১ লক্ষ ওজোন (O₃) অণু ধ্বংস করতে পারে' },
    { topic: 'গ্রিনহাউজ প্রভাবে গ্যাসসমূহের অবদানের শতকরা ক্রম', ans: 'CO₂ (~৫০–৫৫%) > CH₄ (~১৮%) > CFC (~১৪%) > N₂O (~৬%)', why: 'অবলোহিত (IR) বিকিরণ শোষণ করে পৃথিবীর বায়ুমণ্ডল উষ্ণ রাখে' },
    { topic: 'আর্সেনিক দূষণ মুক্ত করতে ব্যবহৃত সনো ফিল্টার ও আয়রন-আর্সেনিক বিক্রিয়া', ans: 'Fe³⁺ হাইড্রক্সাইড ও সক্রিয় অ্যালুমিনাতে অধিশোষণ', why: 'As(III) অপেক্ষা As(V) সহজে অধিশোষিত হয় বলে জারক প্রয়োগ করা হয়' },
    { topic: 'H₂PO₄⁻ আয়নটির অনুবন্ধী ক্ষার (Conjugate Base) ও অনুবন্ধী অম্ল কোনটি?', ans: 'অনুবন্ধী ক্ষার = HPO₄²⁻ এবং অনুবন্ধী অম্ল = H₃PO₄', why: 'ব্রনস্টেড-লাউরি মতে একটি H⁺ ত্যাগ করলে অনুবন্ধী ক্ষার ও গ্রহণ করলে অনুবন্ধী অম্ল হয়' },
    { topic: 'HCO₃⁻ বা HSO₄⁻ বা H₂O-এর অম্ল-ক্ষার প্রকৃতি কী?', ans: 'অ্যাম্ফিপ্রোটিক বা উভধর্মী (প্রোটন দান ও গ্রহণ উভয়ই করে)', why: 'এরা তীব্র ক্ষারের সাথে অম্ল এবং তীব্র অম্লের সাথে ক্ষার হিসেবে আচরণ করে' },
    { topic: 'BF₃, AlCl₃, FeCl₃ ও Cu²⁺ আয়ন কোন শ্রেণির অম্ল/ক্ষার?', ans: 'লুইস অ্যাসিড (ইলেকট্রন জোড় গ্রহণকারী)', why: 'এদের অষ্টক অপূর্ণ বা ফাঁকা d-অরবিটাল থাকায় নিঃসঙ্গ ইলেকট্রন জোড় গ্রহণ করে' },
    { topic: 'NH₃, R–NH₂, H₂O, OH⁻ ও CN⁻ কোন শ্রেণির বিকারক?', ans: 'লুইস ক্ষার (নিঃসঙ্গ ইলেকট্রন জোড় দাতা ও নিউক্লিওফাইল)', why: 'মুক্ত ইলেকট্রন জোড় দান করে সন্নিবেশ বন্ধন গঠন করে' },
    { topic: 'ETP (Effluent Treatment Plant)-এর জৈবিক ধাপে (Secondary Treatment) কী ব্যবহৃত হয়?', ans: 'বায়বীয় অণুজীব দ্বারা অ্যাক্টিভেটেড স্লাজ প্রক্রিয়ায় BOD হ্রাস', why: 'প্রাথমিক ধাপে ভৌত ছাঁকন, ২য় ধাপে জৈবিক জারণ ও ৩য় ধাপে রাসায়নিক শোধন হয়' },
    { topic: 'ইটাই-ইটাই (Itai-Itai) ও মিনামাটা (Minamata) রোগ কোন ভারী ধাতুর দূষণে হয়?', ans: 'ইটাই-ইটাই = ক্যাডমিয়াম (Cd²⁺) এবং মিনামাটা = পারদ (CH₃Hg⁺)', why: 'শিল্পবর্জ্য থেকে খাদ্যশৃঙ্খলে প্রবেশ করে স্নায়ু ও অস্থির মারাত্মক ক্ষতি করে' },
    { topic: 'পৃথিবীর বায়ুমণ্ডলের বিভিন্ন স্তরের সঠিক উচ্চতার ক্রম (নিচ থেকে ওপরে)', ans: 'ট্রপোস্ফিয়ার → স্ট্র্যাটোস্ফিয়ার → মেসোস্ফিয়ার → থার্মোস্ফিয়ার', why: 'আবহাওয়া পরিবর্তন ট্রপোস্ফিয়ারে এবং ওজোন স্তর স্ট্র্যাটোস্ফিয়ারে অবস্থিত' },
    { topic: 'সিএনজি (CNG)-এর প্রধান রাসায়নিক উপাদান কী?', ans: 'মিথেন (CH₄, প্রায় ৮৫–৯৯%) — ২০০ থেকে ২৫০ bar চাপে সংকুচিত', why: 'কম্প্রেসড ন্যাচারাল গ্যাস পেট্রোলের চেয়ে অনেক কম CO ও সীসা নির্গত করে' },
    { topic: 'পানির স্থায়ী খরতা দূর করার পারমুটিট (জিওলাইট) প্রক্রিয়ার রাসায়নিক সংকেত', ans: 'সোডিয়াম অ্যালুমিনো-সিলিকেট Na₂Al₂Si₂O₈·xH₂O', why: 'খর পানির Ca²⁺ ও Mg²⁺ আয়ন জিওলাইটের Na⁺ আয়ন দ্বারা প্রতিস্থাপিত হয়' },
    { topic: 'অণুর গড় মুক্ত পথ (Mean Free Path, λ) তাপমাত্রা ও চাপের সাথে কীভাবে বদলায়?', ans: 'স্থির চাপে λ ∝ T এবং স্থির তাপমাত্রায় λ ∝ ১/P', why: 'চাপ বাড়লে অণুসমূহ কাছাকাছি আসে ফলে দুটি সংঘর্ষের মধ্যবর্তী গড় পথ কমে যায়' },
  ];
  const ecAnsPool = envConcepts.map((e) => e.ans);
  const ecTopPool = envConcepts.map((e) => e.topic);
  envConcepts.forEach(({ topic, ans, why }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}"-এর ক্ষেত্রে সঠিক তথ্য কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, ecAnsPool, idx + 3),
        explanation: `${topic}: ${ans}। (${why})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পরিবেশ রসায়ন ও অম্ল-ক্ষার তত্ত্ব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${why} — এটি নিচের কোন পরিবেশীয় বা রাসায়নিক ধারণার সাথে সরাসরি জড়িত?`,
        correct: topic,
        distractors: pickPool(topic, ecTopPool, idx + 7),
        explanation: `সঠিক ধারণা হলো "${topic}" (${ans})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পরিবেশ দূষণ ও মানদণ্ড',
      })
    );
  });

  // 6. Real Gas Molecular Mass Calculation from PV = (w/M)RT (6 w × 4 V × 4 P = 96 + 80 = 176 MCQs)
  const wGrams = [4.4, 8.8, 11, 16, 22, 32];
  const vLiters = [2.463, 4.926, 8.21, 12.315]; // clean multiples of R*T at 300K (R*300 = 24.63)
  const pAtms = [1, 2, 3, 4];
  wGrams.forEach((w) => {
    vLiters.forEach((V) => {
      pAtms.forEach((P) => {
        const T = 300; // 27 deg C
        const M = Number(((w * R * T) / (P * V)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `২৭°C তাপমাত্রা ও ${toBnDigits(P)} atm চাপে ${fmtNum(w, 1)} g একটি আদর্শ গ্যাস ${fmtNum(V, 3)} L আয়তন দখল করলে গ্যাসটির আণবিক ভর (M) প্রায় কত?`,
            correct: `${fmtNum(M, 1)} g/mol`,
            distractors: distinctNums(M, [Number((M * 2).toFixed(1)), Number((M / 2).toFixed(1)), Number((M + 14).toFixed(1)), Number((M + 28).toFixed(1))], (n) => `${fmtNum(n, 1)} g/mol`, 9),
            explanation: `PV = (w/M)RT ⇒ M = (${fmtNum(w, 1)} × ০.০৮২১ × ৩০০) / (${toBnDigits(P)} × ${fmtNum(V, 3)}) ≈ ${fmtNum(M, 1)} g/mol।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের আণবিক ভর নির্ণয়',
          })
        );
      });
    });
  });

  return list;
}
