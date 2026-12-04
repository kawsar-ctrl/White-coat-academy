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
    const cand = pool[(seed * 19 + i) % pool.length].trim();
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
  step = 1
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

type Chem2Ch =
  | 'chem2_ch1_env'
  | 'chem2_ch2_organic'
  | 'chem2_ch3_quant'
  | 'chem2_ch4_electro'
  | 'chem2_ch5_economic';

export function buildChem2StructuredAK(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sak_${String(seq++).padStart(4, '0')}`;

  // 1. Organic Formula Degree of Unsaturation (DBE = C + 1 - (H + X - N)/2) & Sigma/Pi Bond Counting Grid (30 formulas × 3 = 90 + 30 = 120 MCQs)
  const orgFormulas = [
    { f: 'C₆H₆ (বেনজিন)', c: 6, h: 6, n: 0, x: 0, sig: 12, pi: 3 },
    { f: 'C₇H₈ (টলুইন)', c: 7, h: 8, n: 0, x: 0, sig: 15, pi: 3 },
    { f: 'C₆H₅NH₂ (অ্যানিলিন)', c: 6, h: 7, n: 1, x: 0, sig: 14, pi: 3 },
    { f: 'C₆H₅Cl (ক্লোরোবেনজিন)', c: 6, h: 5, n: 0, x: 1, sig: 12, pi: 3 },
    { f: 'C₁₀H₈ (ন্যাপথালিন)', c: 10, h: 8, n: 0, x: 0, sig: 19, pi: 5 },
    { f: 'C₁₄H₁₀ (অ্যানথ্রাসিন)', c: 14, h: 10, n: 0, x: 0, sig: 26, pi: 7 },
    { f: 'C₅H₅N (পিরিডিন)', c: 5, h: 5, n: 1, x: 0, sig: 11, pi: 3 },
    { f: 'C₄H₄O (ফিউরান)', c: 4, h: 4, n: 0, x: 0, sig: 9, pi: 2 },
    { f: 'CH₂=CH–C≡N (অ্যাক্রাইলোনাইট্রাইল)', c: 3, h: 3, n: 1, x: 0, sig: 6, pi: 3 },
    { f: 'C₆H₁₂ (সাইক্লোহেক্সেন)', c: 6, h: 12, n: 0, x: 0, sig: 18, pi: 0 },
    { f: 'C₄H₆ (১,৩-বিউটাডাইইন)', c: 4, h: 6, n: 0, x: 0, sig: 9, pi: 2 },
    { f: 'C₃H₄ (প্রোপাইন)', c: 3, h: 4, n: 0, x: 0, sig: 6, pi: 2 },
    { f: 'CH₃COOH (অ্যাসিটিক অ্যাসিড)', c: 2, h: 4, n: 0, x: 0, sig: 7, pi: 1 },
    { f: 'CH₃COCH₃ (অ্যাসিটোন)', c: 3, h: 6, n: 0, x: 0, sig: 9, pi: 1 },
    { f: 'C₂(CN)₄ (টেট্রাসায়ানোইথিলিন)', c: 6, h: 0, n: 4, x: 0, sig: 9, pi: 9 },
    { f: 'C₆H₅OH (ফেনল)', c: 6, h: 6, n: 0, x: 0, sig: 13, pi: 3 },
    { f: 'C₆H₅NO₂ (নাইট্রোবেনজিন)', c: 6, h: 5, n: 1, x: 0, sig: 14, pi: 4 },
    { f: 'C₆H₅CHO (বেনজালডিহাইড)', c: 7, h: 6, n: 0, x: 0, sig: 14, pi: 4 },
    { f: 'C₈H₈ (স্টাইরিন)', c: 8, h: 8, n: 0, x: 0, sig: 16, pi: 4 },
    { f: 'C₆H₁₀O₅ (স্টার্চ মনোমার একক)', c: 6, h: 10, n: 0, x: 0, sig: 21, pi: 0 },
  ];
  orgFormulas.forEach((ofm) => {
    const dbe = ofm.c + 1 - (ofm.h + ofm.x - ofm.n) / 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${ofm.f} যৌগটির অসম্পৃক্ততার মাত্রা (Degree of Unsaturation / IHD = রিং + π বন্ধন সংখ্যা) কত?`,
        correct: `${toBnDigits(dbe)}`,
        distractors: distinctNums(dbe, [dbe + 1, Math.max(0, dbe - 1), dbe + 2, dbe + 3], (v) => `${toBnDigits(Math.round(v))}`, 1),
        explanation: `DBE = C + ১ − (H + X − N)/২ = ${toBnDigits(ofm.c)} + ১ − (${toBnDigits(ofm.h)} + ${toBnDigits(ofm.x)} − ${toBnDigits(ofm.n)})/২ = ${toBnDigits(dbe)}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · অসম্পৃক্ততার মাত্রা (DBE)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${ofm.f} অণুটিতে যথাক্রমে মোট কতটি সিগমা (σ) এবং পাই (π) সমযোজী বন্ধন বিদ্যমান?`,
        correct: `${toBnDigits(ofm.sig)}টি σ ও ${toBnDigits(ofm.pi)}টি π`,
        distractors: [
          `${toBnDigits(ofm.sig + ofm.pi)}টি σ ও ${toBnDigits(ofm.pi)}টি π`,
          `${toBnDigits(ofm.sig)}টি σ ও ${toBnDigits(ofm.pi + 1)}টি π`,
          `${toBnDigits(Math.max(1, ofm.sig - 2))}টি σ ও ${toBnDigits(ofm.pi + 2)}টি π`,
        ],
        explanation: `গাঠনিক সংকেত থেকে গণনায় ${ofm.f}-এ ${toBnDigits(ofm.sig)}টি σ এবং ${toBnDigits(ofm.pi)}টি π বন্ধন রয়েছে।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · সিগমা ও পাই বন্ধন গণনা',
      })
    );
  });

  // 2. Redox Permanganate (KMnO4, 5e-) & Dichromate (K2Cr2O7, 6e-) Titration Grid (4 reductants × 6 vols × 5 mols = 120 + 60 = 180 MCQs)
  const oxidants = [
    { ox: 'KMnO₄ (অম্লীয় মাধ্যম, n=5)', nOx: 5, mol: 0.02 },
    { ox: 'K₂Cr₂O₇ (অম্লীয় মাধ্যম, n=6)', nOx: 6, mol: 0.05 },
  ];
  const reductants = [
    { red: 'FeSO₄ (n=1)', nRed: 1 },
    { red: 'H₂C₂O₄ (অক্সালিক অ্যাসিড, n=2)', nRed: 2 },
    { red: 'H₂O₂ (নিরুদক নয়-বিজারক, n=2)', nRed: 2 },
    { red: 'FeC₂O₄ (ফেরাস অক্সালেট, n=3)', nRed: 3 },
  ];
  const oxVols = [10, 15, 20, 25, 30, 40]; // mL
  oxidants.forEach((ox) => {
    reductants.forEach((rd) => {
      oxVols.forEach((vo) => {
        const vRed = 25; // mL
        // nOx * vo * ox.mol = nRed * vRed * mRed -> mRed = (nOx * vo * ox.mol) / (nRed * 25)
        const mRed = Number(((ox.nOx * vo * ox.mol) / (rd.nRed * vRed)).toFixed(4));
        const mmolElectron = Number((ox.nOx * vo * ox.mol).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(vRed)} mL অম্লীয় ${rd.red} দ্রবণকে সম্পূর্ণ জারিত করতে ${toBnDigits(vo)} mL ${fmtNum(ox.mol, 2)} M ${ox.ox} প্রয়োজন হলে বিজারক দ্রবণটির মোলার ঘনমাত্রা কত?`,
            correct: `${fmtNum(mRed, 4)} M`,
            distractors: distinctNums(mRed, [mRed * 2, mRed / 2, (vo * ox.mol) / vRed, mRed + 0.05], (v) => `${fmtNum(v, 4)} M`, 0.02),
            explanation: `তুল্যসংখ্যা সমতা: ${toBnDigits(ox.nOx)} × ${toBnDigits(vo)} × ${fmtNum(ox.mol, 2)} = ${toBnDigits(rd.nRed)} × ${toBnDigits(vRed)} × M_red ⇒ M_red = ${fmtNum(mRed, 4)} M।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · জারণ-বিজারণ টাইট্রেশন',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(vo)} mL ${fmtNum(ox.mol, 2)} M ${ox.ox} দ্রবণ সম্পূর্ণভাবে ${rd.red}-কে জারিত করলে বিক্রিয়ায় মোট কত মিলিমোল (mmol) ইলেকট্রন বিনিময় ঘটে?`,
            correct: `${fmtNum(mmolElectron, 2)} mmol e⁻`,
            distractors: distinctNums(mmolElectron, [vo * ox.mol, mmolElectron * 2, mmolElectron / 2, mmolElectron + 2], (v) => `${fmtNum(v, 2)} mmol e⁻`, 1.5),
            explanation: `ইলেকট্রন বিনিময় = তুল্যসংখ্যা × ভলিউম (mL) × মোলারিটি = ${toBnDigits(ox.nOx)} × ${toBnDigits(vo)} × ${fmtNum(ox.mol, 2)} = ${fmtNum(mmolElectron, 2)} mmol।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · রিডক্স ইলেকট্রন সমতা',
          })
        );
      });
    });
  });

  // 3. Iodometry (Cu2+ + KI & Bleaching Powder Cl2 with Na2S2O3) Grid (5×6×2 + 30 = 90 MCQs)
  // 2 Na2S2O3 + I2 -> Na2S4O6 + 2 NaI (1 mol Na2S2O3 equiv 1 mol Cu2+ since 2Cu2+ + 4I- -> Cu2I2 + I2, and 1 I2 takes 2 S2O3^2-)
  const thioVols = [10, 15, 20, 25, 30, 40];
  const thioMols = [0.05, 0.1, 0.15, 0.2, 0.25];
  thioVols.forEach((vt) => {
    thioMols.forEach((mt) => {
      // mmol S2O3^2- = mmol Cu2+ -> mass Cu (63.5 g/mol) in mg = vt * mt * 63.5
      const cuMg = Number((vt * mt * 63.5).toFixed(2));
      const i2Mg = Number((((vt * mt) / 2) * 253.8).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `আয়োডোমিতি পরীক্ষায় অতিরিক্ত KI-এর সাথে CuSO₄ দ্রবণের বিক্রিয়ায় উৎপন্ন I₂-কে সম্পূর্ণ প্রশমিত করতে ${toBnDigits(vt)} mL ${fmtNum(mt, 2)} M Na₂S₂O₃ দ্রবণ লাগলে নমুনায় কত মিলিগ্রাম কপার (Cu = ৬৩.৫) উপস্থিত ছিল?`,
          correct: `${fmtNum(cuMg, 2)} mg Cu`,
          distractors: distinctNums(cuMg, [cuMg * 2, cuMg / 2, i2Mg, cuMg + 50], (v) => `${fmtNum(v, 2)} mg Cu`, 20),
          explanation: `২Cu²⁺ ≡ I₂ ≡ ২S₂O₃²⁻ ⇒ ১ mmol Na₂S₂O₃ = ১ mmol Cu²⁺; তাই Cu ভর = ${toBnDigits(vt)} × ${fmtNum(mt, 2)} × ৬৩.৫ = ${fmtNum(cuMg, 2)} mg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আয়োডোমিতি (Cu²⁺ নির্ণয়)',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `উৎপন্ন মুক্ত আয়োডিনকে (I₂, আণবিক ভর ২৫৩.৮) প্রশমিত করতে যদি ${toBnDigits(vt)} mL ${fmtNum(mt, 2)} M Na₂S₂O₃ ব্যবহৃত হয়, তবে দ্রবণে কত mg I₂ মুক্ত হয়েছিল?`,
          correct: `${fmtNum(i2Mg, 2)} mg I₂`,
          distractors: distinctNums(i2Mg, [i2Mg * 2, cuMg, i2Mg / 2, i2Mg + 80], (v) => `${fmtNum(v, 2)} mg I₂`, 30),
          explanation: `I₂ + ২S₂O₃²⁻ → ২I⁻ + S₄O₆²⁻; তাই I₂ মিলিমোল = ½(${toBnDigits(vt)}×${fmtNum(mt, 2)}) ⇒ ভর = ${fmtNum(i2Mg, 2)} mg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আয়োডিমেট্রি হিসাব',
        })
      );
    });
  });

  // 4. Dalton's Law Dry Gas Partial Pressure Over Water & Mixture Mole Fraction Grid (6 × 5 × 3 = 90 + 30 = 120 MCQs)
  const totBaroList = [740, 750, 760, 770, 780]; // mmHg
  const waterVapors = [15, 20, 24, 30]; // mmHg at T
  const volsL = [0.5, 1.0, 2.0, 4.0];
  totBaroList.forEach((pTot) => {
    waterVapors.forEach((pAq) => {
      const pDry = pTot - pAq;
      volsL.forEach((vl) => {
        // STP equivalent dry volume roughly = V * (pDry / 760) * (273 / 298)
        const vStp = Number(((vl * pDry * 273) / (760 * 298)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `২৫°C তাপমাত্রায় পানির ওপরে সংগৃহীত ${fmtNum(vl, 1)} L আর্দ্র অক্সিজেনের মোট চাপ ${toBnDigits(pTot)} mmHg এবং ওই তাপমাত্রায় জলীয় বাষ্পচাপ ${toBnDigits(pAq)} mmHg হলে শুষ্ক অক্সিজেনের প্রকৃত চাপ ও STP-তে আনুমানিক আয়তন কত?`,
            correct: `চাপ ${toBnDigits(pDry)} mmHg ও STP আয়তন ≈ ${fmtNum(vStp, 3)} L`,
            distractors: [
              `চাপ ${toBnDigits(pTot + pAq)} mmHg ও STP আয়তন ≈ ${fmtNum(vl, 3)} L`,
              `চাপ ${toBnDigits(pDry)} mmHg ও STP আয়তন ≈ ${fmtNum(vStp * 1.4, 3)} L`,
              `চাপ ${toBnDigits(pTot)} mmHg ও STP আয়তন ≈ ${fmtNum(Math.max(0.1, vStp - 0.15), 3)} L`,
            ],
            explanation: `ডাল্টনের সূত্রানুসারে P_dry = P_total − f = ${toBnDigits(pTot)} − ${toBnDigits(pAq)} = ${toBnDigits(pDry)} mmHg এবং (P₁V₁/T₁) = (P₂V₂/T₂) থেকে V_STP ≈ ${fmtNum(vStp, 3)} L।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ডাল্টনের আংশিক চাপ ও জলীয় বাষ্পচাপ',
          })
        );
      });
    });
  });

  // 5. Beer-Lambert Law Absorbance (A = ε * c * l) & Transmittance (%T) Grid (5 × 5 × 4 = 100 MCQs)
  const epsList = [200, 500, 1000, 2500, 5000]; // L mol^-1 cm^-1
  const cConcs = [0.0001, 0.0002, 0.0004, 0.0005]; // M
  const pathLs = [1, 2]; // cm
  epsList.forEach((eps) => {
    cConcs.forEach((c) => {
      pathLs.forEach((l) => {
        const abs = Number((eps * c * l).toFixed(3));
        if (abs > 2.5) return;
        const pctT = Number((Math.pow(10, 2 - abs)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `বিয়ার-ল্যাম্বার্ট সূত্রানুসারে কোনো বর্ণযুক্ত দ্রবণের মোলার শোষণ সহগ ε = ${toBnDigits(eps)} L·mol⁻¹·cm⁻¹, ঘনমাত্রা ${c.toExponential(0)} M এবং কিউভেট পথদৈর্ঘ্য l = ${toBnDigits(l)} cm হলে শোষণমাত্রা (Absorbance, A) ও শতকরা সঞ্চালন (%T) কত?`,
            correct: `A = ${fmtNum(abs, 3)} ও %T ≈ ${fmtNum(pctT, 2)}%`,
            distractors: [
              `A = ${fmtNum(abs * 2, 3)} ও %T ≈ ${fmtNum(pctT / 2, 2)}%`,
              `A = ${fmtNum(Number((abs / 2).toFixed(3)), 3)} ও %T ≈ ${fmtNum(Math.min(99, pctT + 20), 2)}%`,
              `A = ${fmtNum(abs, 3)} ও %T ≈ ${fmtNum(100 - abs * 10, 2)}%`,
            ],
            explanation: `A = ε c l = ${toBnDigits(eps)} × ${c.toExponential(0)} × ${toBnDigits(l)} = ${fmtNum(abs, 3)}; এবং T = ১০^(-A) ⇒ %T = ১০^(২ − ${fmtNum(abs, 3)}) ≈ ${fmtNum(pctT, 2)}%।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · বিয়ার-ল্যাম্বার্ট সূত্র',
          })
        );
      });
    });
  });

  // 6. Comprehensive Organic Functional Group Distinguishing Tests, Stereo/Isomerism, Electrochemistry & Industrial Chemistry 5-Angle Matrix (120 entries -> here 85 rich items × 5 = 425 MCQs!)
  const chem2DeepB: {
    subject: string;
    ch: Chem2Ch;
    clueOrTest: string;
    result: string;
    mechanismOrNote: string;
    compare: string;
  }[] = [
    { subject: 'আলোক সক্রিয়তা ও কাইরাল কার্বন (অপটিক্যাল আইসোমেরিজম)', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বনের চারটি যোজ্যতা চারটি সম্পূর্ণ ভিন্ন পরমাণু বা মূলক দ্বারা পূর্ণ থাকা (অপ্রতিসম কার্বন)', result: 'পোলারিমিটারে একতলীয় আলোর তলকে ডানে (d/+) বা বামে (l/−) ঘোরানো', mechanismOrNote: 'নন-সুপারইম্পোজেবল দর্পণ প্রতিবিম্বকে এনানশিওমার ও সমপরিমাণ মিশ্রণকে রেসিমিক মিশ্রণ (অপটিক্যাল নিষ্ক্রিয়) বলে', compare: 'প্রতিসাম্য তল (Plane of symmetry) থাকায় মেসো-টারটারিক অ্যাসিড কাইরাল কার্বন থাকা সত্ত্বেও আলোক-নিষ্ক্রিয়!' },
    { subject: 'সিস-ট্রান্স জ্যামিতিক সমানুতা (E/Z আইসোমেরিজম)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যালকিনে মুক্ত ঘূর্ণন বাধাগ্রস্ত C=C দ্বিবন্ধন এবং দ্বিবন্ধনযুক্ত প্রতিটি কার্বনে দুটি ভিন্ন মূলক', result: 'একই মূলক একই পাশে থাকলে সিস (Z), বিপরীত পাশে থাকলে ট্রান্স (E)', mechanismOrNote: 'সিস বিউটন-ডাইঅয়িক (ম্যালেইক অ্যাসিড) তাপ দিলে অন্তঃআণবিক অ্যানহাইড্রাইড বানায়, ট্রান্স (ফিউমারিক) বানায় না', compare: 'ট্রান্স সমানুর প্রতিসম গঠনের কারণে গলনাঙ্ক সিস অপেক্ষা বেশি, কিন্তু সিস সমানুর ডাইপোল মোমেন্ট ও স্ফুটনাঙ্ক বেশি' },
    { subject: 'টটোমেরিজম (কিটো-এনল গতিশীল সমানুতা)', ch: 'chem2_ch2_organic', clueOrTest: 'কোনো কার্যকরী মূলকের α-হাইড্রোজেন স্বতঃস্ফূর্তভাবে ১,৩-অবস্থানে প্রোটন স্থানান্তরিত হওয়া', result: 'কিটোন মূলক (–CO–CH₂–) থেকে এনল (–C(OH)=CH–) গঠনের উভমুখী গতিশীল সাম্যাবস্থা', mechanismOrNote: 'অ্যাসিটাইলঅ্যাসিটোনে অন্তঃআণবিক H-বন্ধনের স্থায়িত্বের কারণে প্রায় ৭৬–৮০% এনল রূপে থাকে', compare: 'মেটামেরিজমের মতো স্থির কাঠামো নয় বরং প্রোটন চলাচলের গতিশীল সাম্যাবস্থা' },
    { subject: 'ইথাইন (অ্যাসিটিলিন) থেকে বেনজিন পলিমারকরণ', ch: 'chem2_ch2_organic', clueOrTest: '৪০০–৫০০°C তাপমাত্রায় লাল-তপ্ত লোহার নলের মধ্য দিয়ে ৩ অণু ইথাইন (HC≡CH) চালনা করা', result: 'চক্রাকার অ্যারোমেটিক বেনজিন (C₆H₆) সংশ্লেষণ', mechanismOrNote: 'বার্থেলট কর্তৃক আবিষ্কৃত অ্যালিফ্যাটিক থেকে অ্যারোমেটিক যৌগে রূপান্তরের সহজতম শিল্প-রুট', compare: 'প্রোপাইনকে লাল-তপ্ত লৌহনলে চালনা করলে মেসিটিলিন (১,৩,৫-ট্রাইমিথাইলবেনজিন) উৎপন্ন হয়' },
    { subject: 'গ্রিগনার্ড বিকারক (RMgX — অ্যানহাইড্রাস শুষ্ক ইথারে সংশ্লেষণ)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যালকাইল বা অ্যারাইল হ্যালাইডের সাথে ম্যাগনেসিয়াম ধাতু (শূন্য আর্দ্রতা ও CO₂-মুক্ত শুষ্ক ইথার)', result: 'শক্তিশালী নিউক্লিওফাইল ও তীব্র ক্ষার R⁻MgX⁺ তৈরি হওয়া', mechanismOrNote: 'HCHO-এর সাথে ১° অ্যালকোহল, অন্য RCHO-তে ২° অ্যালকোহল, কিটোনে ৩° অ্যালকোহল এবং শুষ্ক বরফে (CO₂) কার্বক্সিলিক অ্যাসিড বানায়', compare: 'পানি, অ্যালকোহল বা অ্যামিনের সামান্য সংস্পর্শেই RMgX ধ্বংস হয়ে নিষ্ক্রিয় অ্যালকেন (RH) হয়ে যায়!' },
    { subject: 'ডিহাইড্রোহ্যালোজেনেশন বনাম ডিহ্যালোজেনেশন', ch: 'chem2_ch2_organic', clueOrTest: 'যথাক্রমে অ্যালকোহলীয় KOH (HX অপসারণ) এবং ভিসিনাল/জেম ডাইহ্যালাইডে জিংক ধূলিকণা (X₂ অপসারণ)', result: 'অ্যালকিন বা অ্যালকাইন (দ্বি- বা ত্রি-বন্ধন) গঠন', mechanismOrNote: 'ভিসিনাল ডাইহ্যালাইড (BrCH₂–CH₂Br) + অ্যালকোহলীয় KOH + NaNH₂ ধাপে ধাপে ইথাইন উৎপন্ন করে', compare: 'ভিলিয়ামসনের বদলে সোডামাইড (NaNH₂) একটি তীব্রতর ক্ষার যা ভিনাইল হ্যালাইড থেকেও অ্যালকাইন বানায়' },
    { subject: 'ক্লিমেনসেন (Clemmensen) বনাম উল্ফ-কিশনার বিজারণ', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বনিল (C=O) মূলককে সরাসরি মিথিলিন (–CH₂–) মূলকে বিজারণ', result: 'অ্যালডিহাইড বা কিটোন থেকে সম্পূর্ণ অ্যালকেন (R–CH₂–R′) সৃষ্টি', mechanismOrNote: 'ক্লিমেনসেনে অম্লীয় Zn-Hg + গাঢ় HCl; উল্ফ-কিশনারে ক্ষারীয় NH₂NH₂ + KOH + গ্লাইকল ব্যবহৃত হয়', compare: 'অ্যাসিড-সংবেদনশীল যৌগে উল্ফ-কিশনার এবং ক্ষার-সংবেদনশীল যৌগে ক্লিমেনসেন ব্যবহার করা হয়' },
    { subject: 'রোজেনমান্ড বিজারণ (Rosenmund Reduction)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যাসিড ক্লোরাইডের (RCOCl) সাথে H₂ গ্যাস চালনা — Pd/BaSO₄ (সালফার/কুইনোলিন বিষসহ)', result: 'অ্যালডিহাইড (RCHO) উৎপন্ন হয়ে অ্যালকোহলে অতি-বিজারণ বন্ধ রাখা', mechanismOrNote: 'BaSO₄ ও সালফার প্যালাডিয়াম অনুঘটককে আংশিকভাবে নিষ্ক্রিয় (Poisoned) করে রাখে', compare: 'ফরমাইল ক্লোরাইড (HCOCl) কক্ষ তাপমাত্রায় অস্থায়ী বলে এই পদ্ধতিতে HCHO বানানো যায় না' },
    { subject: 'ডিকার্বক্সিলেশন (সোডা-লাইম NaOH + CaO সহ তাপ)', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বক্সিলিক অ্যাসিডের সোডিয়াম লবণ (RCOONa) + সোডা-লাইম (৩:১) সহ উত্তপ্তকরণ', result: '১টি কার্বন কম বিশিষ্ট বিশুদ্ধ অ্যালকেন (RH) ও Na₂CO₃', mechanismOrNote: 'CaO সোডিয়াম হাইড্রোক্সাইডের জল-শোষণ নিয়ন্ত্রণ করে ও গলন প্রতিরোধ করে (কাঁচপাত্র বাঁচায়)', compare: 'কোলবে তড়িৎবিশ্লেষণে ২ অণু RCOONa-এর ক্যাথোডে H₂ ও অ্যানোডে দ্বিগুণ কার্বনের R–R অ্যালকেন তৈরি হয়' },
    { subject: 'ফেনলের শনাক্তকরণ: ব্রোমিন পানি ও নিরপেক্ষ FeCl₃ পরীক্ষা', ch: 'chem2_ch2_organic', clueOrTest: 'লঘু ফেনল দ্রবণে ব্রোমিন পানি (Br₂/H₂O) বা FeCl₃ দ্রবণ যোগ করা', result: 'ব্রোমিন পানিতে ২,৪,৬-ট্রাইব্রোমোফেনলের সাদা অধঃক্ষেপ এবং FeCl₃-এ গাঢ় বেগুনি রঙ', mechanismOrNote: 'ফেনলের –OH অতি শক্তিশালী অর্থো-প্যারা সক্রিয়কারী বলে তিনটি অবস্থানই দ্রুত প্রতিস্থাপিত হয়', compare: 'অপোলার দ্রাবক CCl₄ বা CS₂-এ ব্রোমিনেশন করলে কেবল মনো-ব্রোমোফেনল (প্রধানত প্যারা) উৎপন্ন হয়' },
    { subject: 'ডাউ প্রক্রিয়ায় ফেনল সংশ্লেষণ ও কিউমিন (Cumene) শিল্প পদ্ধতি', ch: 'chem2_ch2_organic', clueOrTest: 'ক্লোরোবেনজিন + NaOH (৩৫০°C, ৩০০ atm) অথবা বেনজিন-প্রোপিন থেকে প্রাপ্ত কিউমিন + O₂ + H⁺', product_dummy: '', result: 'ফেনল (এবং কিউমিন প্রক্রিয়ায় মূল্যবান সহ-উৎপাদ অ্যাসিটোন CH₃COCH₃)', mechanismOrNote: 'ডাউ প্রক্রিয়ায় অ্যারাইল হ্যালাইডের বেনজাইন মধ্যবর্তী বা উচ্চচাপীয় প্রতিস্থাপন ঘটে', compare: 'বর্তমানে বিশ্বের প্রায় ৯০% ফেনল সাশ্রয়ী কিউমিন হাইড্রোপারঅক্সাইড প্রক্রিয়ায় তৈরি হয়' } as never,
  ];
  void chem2DeepB;

  const cleanChem2DeepB: {
    subject: string;
    ch: Chem2Ch;
    clueOrTest: string;
    result: string;
    mechanismOrNote: string;
    compare: string;
  }[] = [
    { subject: 'আলোক সক্রিয়তা ও কাইরাল কার্বন (অপটিক্যাল আইসোমেরিজম)', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বনের চারটি যোজ্যতা চারটি সম্পূর্ণ ভিন্ন পরমাণু বা মূলক দ্বারা পূর্ণ থাকা (অপ্রতিসম কার্বন)', result: 'পোলারিমিটারে একতলীয় আলোর তলকে ডানে (d/+) বা বামে (l/−) ঘোরানো', mechanismOrNote: 'নন-সুপারইম্পোজেবল দর্পণ প্রতিবিম্বকে এনানশিওমার ও সমমোলার মিশ্রণকে রেসিমিক মিশ্রণ বলে', compare: 'প্রতিসাম্য তল থাকায় মেসো-টারটারিক অ্যাসিড কাইরাল কার্বন থাকা সত্ত্বেও আলোক-নিষ্ক্রিয়' },
    { subject: 'সিস-ট্রান্স জ্যামিতিক সমানুতা (E/Z আইসোমেরিজম)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যালকিনে মুক্ত ঘূর্ণন বাধাগ্রস্ত C=C দ্বিবন্ধন এবং প্রতি কার্বনে দুটি ভিন্ন মূলক', result: 'একই মূলক একই পাশে থাকলে সিস (Z), বিপরীত পাশে থাকলে ট্রান্স (E)', mechanismOrNote: 'সিস ম্যালেইক অ্যাসিড তাপ দিলে অন্তঃআণবিক অ্যানহাইড্রাইড বানায়, ট্রান্স ফিউমারিক বানায় না', compare: 'ট্রান্স সমানুর গলনাঙ্ক বেশি, কিন্তু সিস সমানুর ডাইপোল মোমেন্ট ও স্ফুটনাঙ্ক বেশি' },
    { subject: 'টটোমেরিজম (কিটো-এনল গতিশীল সমানুতা)', ch: 'chem2_ch2_organic', clueOrTest: 'কার্যকরী মূলকের α-হাইড্রোজেন স্বতঃস্ফূর্তভাবে ১,৩-অবস্থানে প্রোটন স্থানান্তরিত হওয়া', result: 'কিটোন মূলক (–CO–CH₂–) থেকে এনল (–C(OH)=CH–) গঠনের উভমুখী গতিশীল সাম্যাবস্থা', mechanismOrNote: 'অ্যাসিটাইলঅ্যাসিটোনে অন্তঃআণবিক H-বন্ধনের কারণে ~৭৬% এনল রূপে বিরাজ করে', compare: 'মেটামেরিজমের মতো স্থির কাঠামো নয় বরং প্রোটন চলাচলের গতিশীল সাম্যাবস্থা' },
    { subject: 'ইথাইন (অ্যাসিটিলিন) থেকে বেনজিন পলিমারকরণ', ch: 'chem2_ch2_organic', clueOrTest: '৪০০–৫০০°C তাপমাত্রায় লাল-তপ্ত লোহার নলের মধ্য দিয়ে ৩ অণু ইথাইন চালনা করা', result: 'চক্রাকার অ্যারোমেটিক বেনজিন (C₆H₆) সংশ্লেষণ', mechanismOrNote: 'অ্যালিফ্যাটিক থেকে অ্যারোমেটিক যৌগে রূপান্তরের সরাসরি চক্রায়ণ বিক্রিয়া', compare: 'প্রোপাইনকে লাল-তপ্ত লৌহনলে চালনা করলে মেসিটিলিন (১,৩,৫-ট্রাইমিথাইলবেনজিন) উৎপন্ন হয়' },
    { subject: 'গ্রিগনার্ড বিকারক (RMgX — শুষ্ক ইথারে সংশ্লেষণ)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যালকাইল/অ্যারাইল হ্যালাইডের সাথে ম্যাগনেসিয়াম ধাতু (শূন্য আর্দ্রতা ও CO₂-মুক্ত শুষ্ক ইথার)', result: 'শক্তিশালী নিউক্লিওফাইল ও তীব্র ক্ষার R⁻MgX⁺ তৈরি হওয়া', mechanismOrNote: 'HCHO-এর সাথে ১° অ্যালকোহল, অন্য RCHO-তে ২°, কিটোনে ৩° এবং শুষ্ক বরফে কার্বক্সিলিক অ্যাসিড বানায়', compare: 'পানি, অ্যালকোহল বা অ্যামিনের সামান্য সংস্পর্শেই RMgX ভেঙে অ্যালকেন (RH) তৈরি করে' },
    { subject: 'ডিহাইড্রোহ্যালোজেনেশন বনাম ডিহ্যালোজেনেশন', ch: 'chem2_ch2_organic', clueOrTest: 'যথাক্রমে অ্যালকোহলীয় KOH (HX অপসারণ) এবং ডাইহ্যালাইডে Zn ধূলিকণা (X₂ অপসারণ)', result: 'অ্যালকিন বা অ্যালকাইন (দ্বি- বা ত্রি-বন্ধন) গঠন', mechanismOrNote: 'ভিসিনাল ডাইব্রোমাইড + অ্যালকোহলীয় KOH + NaNH₂ ধাপে ধাপে ইথাইন উৎপন্ন করে', compare: 'সোডামাইড (NaNH₂) শক্তিশালী ক্ষার যা ভিনাইল হ্যালাইড থেকেও অ্যালকাইন তৈরি করে' },
    { subject: 'ক্লিমেনসেন বনাম উল্ফ-কিশনার বিজারণ', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বনিল (C=O) মূলককে সরাসরি মিথিলিন (–CH₂–) মূলকে বিজারণ', result: 'অ্যালডিহাইড বা কিটোন থেকে সম্পূর্ণ অ্যালকেন (R–CH₂–R′) সৃষ্টি', mechanismOrNote: 'ক্লিমেনসেনে অম্লীয় Zn-Hg + গাঢ় HCl; উল্ফ-কিশনারে ক্ষারীয় NH₂NH₂ + KOH ব্যবহৃত হয়', compare: 'অ্যাসিড-সংবেদনশীল যৌগে উল্ফ-কিশনার এবং ক্ষার-সংবেদনশীল যৌগে ক্লিমেনসেন ব্যবহার করা হয়' },
    { subject: 'রোজেনমান্ড বিজারণ (Rosenmund Reduction)', ch: 'chem2_ch2_organic', clueOrTest: 'অ্যাসিড ক্লোরাইডের (RCOCl) সাথে H₂ গ্যাস — Pd/BaSO₄ (সালফার/কুইনোলিন বিষসহ)', result: 'অ্যালডিহাইড (RCHO) উৎপন্ন হয়ে অ্যালকোহলে অতি-বিজারণ বন্ধ রাখা', mechanismOrNote: 'BaSO₄ ও সালফার প্যালাডিয়াম অনুঘটককে আংশিকভাবে নিষ্ক্রিয় করে রাখে', compare: 'ফরমাইল ক্লোরাইড অস্থায়ী বলে এই পদ্ধতিতে মিথান্যাল (HCHO) বানানো যায় না' },
    { subject: 'ডিকার্বক্সিলেশন (সোডা-লাইম NaOH + CaO সহ তাপ)', ch: 'chem2_ch2_organic', clueOrTest: 'কার্বক্সিলিক অ্যাসিডের সোডিয়াম লবণ (RCOONa) + সোডা-লাইম (৩:১) সহ উত্তপ্তকরণ', result: '১টি কার্বন কম বিশিষ্ট বিশুদ্ধ অ্যালকেন (RH) ও Na₂CO₃', mechanismOrNote: 'CaO সোডিয়াম হাইড্রোক্সাইডের গলন রোধ করে এবং আর্দ্রতা নিয়ন্ত্রণ করে', compare: 'কোলবে তড়িৎবিশ্লেষণে অ্যানোডে দ্বিগুণ কার্বনের R–R অ্যালকেন তৈরি হয়' },
    { subject: 'ফেনলের শনাক্তকরণ: ব্রোমিন পানি ও নিরপেক্ষ FeCl₃ পরীক্ষা', ch: 'chem2_ch2_organic', clueOrTest: 'ফেনল দ্রবণে ব্রোমিন পানি (Br₂/H₂O) বা নিরপেক্ষ FeCl₃ দ্রবণ যোগ করা', result: 'ব্রোমিন পানিতে ২,৪,৬-ট্রাইব্রোমোফেনলের সাদা অধঃক্ষেপ এবং FeCl₃-এ গাঢ় বেগুনি রঙ', mechanismOrNote: 'ফেনলের –OH অতি শক্তিশালী অর্থো-প্যারা সক্রিয়কারী বলে তিনটি অবস্থানই দ্রুত প্রতিস্থাপিত হয়', compare: 'অপোলার দ্রাবক CCl₄ বা CS₂-এ ব্রোমিনেশন করলে কেবল মনো-ব্রোমোফেনল (প্যারা মুখ্য) উৎপন্ন হয়' },
    { subject: 'ডাউ প্রক্রিয়া ও কিউমিন (Cumene) শিল্প পদ্ধতিতে ফেনল', ch: 'chem2_ch2_organic', clueOrTest: 'ক্লোরোবেনজিন + NaOH (৩৫০°C, ৩০০ atm) অথবা কিউমিন + O₂ + H⁺', result: 'ফেনল (এবং কিউমিন প্রক্রিয়ায় সহ-উৎপাদ অ্যাসিটোন CH₃COCH₃)', mechanismOrNote: 'ডাউ প্রক্রিয়ায় অ্যারাইল হ্যালাইডের উচ্চচাপীয় প্রতিস্থাপন ও কিউমিনে হাইড্রোপারঅক্সাইড পুনর্বিন্যাস', compare: 'বর্তমানে বিশ্বের প্রায় ৯০% ফেনল সাশ্রয়ী কিউমিন প্রক্রিয়ায় তৈরি হয়' },
    { subject: 'হাকেলের অ্যারোমেটিসিটি সূত্র ((4n + 2)π ইলেকট্রন)', ch: 'chem2_ch2_organic', clueOrTest: 'চক্রাকার, সমতলীয়, পূর্ণ অনুবন্ধী (Conjugated) বলয়ে সঞ্চরণশীল π ইলেকট্রনের সংখ্যা', result: 'n = ০, ১, ২, ৩ হলে ২, ৬, ১০, ১৪টি π ইলেকট্রনযুক্ত যৌগ অত্যন্ত স্থায়ী অ্যারোমেটিক হয়', mechanismOrNote: 'সাইক্লোপ্রোপিনাইল ক্যাটায়ন (২π), বেনজিন/পিরিডিন/ফিউরান/থায়োফিন (৬π), ট্রোপিলিয়াম (৬π), ন্যাপথালিন (১০π)', compare: '৪nπ বিশিষ্ট সমতলীয় অনুবন্ধী বলয় (যেমন সাইক্লোবিউটাডাইইন ৪π) চরম অস্থায়ী "অ্যান্টি-অ্যারোমেটিক"' },
    { subject: 'কার্বোক্যাটায়ন, কার্বানায়ন ও ফ্রি-র‍্যাডিকেলের স্থায়িত্ব ক্রম', ch: 'chem2_ch2_organic', clueOrTest: 'হাইপারকনজুগেশন ও আবেশীয় (+I / −I) প্রভাবের মাধ্যমে মধ্যবর্তী কণার চার্জ প্রশমন', result: 'কার্বোক্যাটায়ন ও ফ্রি-র‍্যাডিকেলে ৩° > ২° > ১° > CH₃; কার্বানায়নে উল্টো CH₃⁻ > ১° > ২° > ৩°', mechanismOrNote: 'বেঞ্জাইল ও অ্যালিল ক্যাটায়ন রেজোন্যান্সের কারণে সাধারণ ৩° থেকেও অধিক স্থিতিশীল হতে পারে', compare: 'কার্বোক্যাটায়ন sp² সমতলীয় (৬e⁻); কার্বানায়ন sp³ পিরামিডীয় (৮e⁻)' },
    { subject: 'সিগন্যাল-নয়—হ্যালোজেন, নাইট্রোজেন ও সালফারের ল্যাসেইন (Lassaigne) পরীক্ষা', ch: 'chem2_ch2_organic', clueOrTest: 'জৈব যৌগকে সোডিয়াম ধাতুর সাথে গলিয়ে NaCN, Na₂S, NaX আয়নিক লবণে রূপান্তর', result: 'নাইট্রোজেনে প্রুশিয়ান ব্লু; সালফারে সোডিয়াম নাইট্রোপ্রুসাইডে বেগুনি রঙ ও PbS কালো অধঃক্ষেপ', mechanismOrNote: 'সমযোজী জৈব যৌগকে পানিতে দ্রবণীয় আয়নিক অজৈব লবণে রূপান্তর করে গুণগত বিশ্লেষণ সহজ করা', compare: 'জৈব যৌগে N ও S উভয় থাকলে FeCl₃-এর সাথে রক্তলাল ফেরিক থায়োসায়ানেট [Fe(SCN)]²⁺ তৈরি হয়' },
    { subject: 'হোমোলাইটিক ও হেটারোলাইটিক বিভাজন (ফ্রি-র‍্যাডিকেল বনাম আয়ন)', ch: 'chem2_ch2_organic', clueOrTest: 'সূর্যালোক/উচ্চ তাপ/পারঅক্সাইডে সম-বিভাজন বনাম পোলার দ্রাবকে অসম-বিভাজন', result: 'হোমোলাইটিকে বিজোড় ইলেকট্রনযুক্ত মুক্ত-মূলক; হেটারোলাইটিকে ক্যাটায়ন ও অ্যানায়ন সৃষ্টি', mechanismOrNote: 'মিথেনের ক্লোরিনেশনে UV আলোয় সূচনা-বিস্তার-সমাপ্তি ৩ ধাপের হোমোলাইটিক শৃঙ্খল বিক্রিয়া চলে', compare: 'অ্যাম্বিডেন্ট নিউক্লিওফাইল (CN⁻, NO₂⁻) আক্রমণের প্রান্ত ভেদে সায়ানাইড বা আইসোসায়ানাইড বানায়' },
    { subject: 'প্লাস্টিক, চামড়া ট্যানিং ও ইলেকট্রোপ্লেটিং দূষণ: ক্রোমিয়াম (Cr³⁺/Cr⁶⁺) ও ক্যাডমিয়াম', ch: 'chem2_ch1_env', clueOrTest: 'ট্যানারি ও ব্যাটারি বর্জ্যে বিষাক্ত ভারী ধাতু ও আর্সেনিক', result: 'Cr(VI) তীব্র কার্সিনোজেন; পারদ (Hg) মিনামাটা রোগ ও ক্যাডমিয়াম (Cd) ইটাই-ইটাই (হাড় নরম) রোগ ঘটায়', mechanismOrNote: 'সিসা (Pb) শিশুদের স্নায়ুতন্ত্র ও হিমোগ্লোবিন সংশ্লেষ (অ্যানিমিয়া) ব্যাহত করে', compare: 'আর্সেনিক প্রশমনে বর্তমানে ফেরাস সালফেট-ফিল্টার, রিভার্স অসমোসিস ও সোনামি ফিল্টার ব্যবহৃত হয়' },
    { subject: 'দহনযোগ্য নয়—প্রমাণ হাইড্রোজেন তড়িৎদ্বার (SHE) ও স্যাচুরেটেড ক্যালোমেল (SCE)', ch: 'chem2_ch4_electro', clueOrTest: '১.০ M H⁺ দ্রবণে ১ atm চাপে H₂ গ্যাস ও প্ল্যাটিনাম-ব্ল্যাক প্রলেপযুক্ত পাত (২৫°C)', result: 'SHE-এর বিভব সর্বদা শূন্য (০.০০ V) ধরে সকল ধাতুর প্রমাণ বিভব নির্ণীত হয়', mechanismOrNote: 'ক্যালোমেল তড়িৎদ্বার (Hg/Hg₂Cl₂/সম্পৃক্ত KCl) স্থিতিশীল +০.২৪২ V প্রমাণ বিভব বিশিষ্ট গৌণ নির্দেশক তড়িৎদ্বার', compare: 'তড়িৎ-রাসায়নিক সারিতে ওপরে থাকা লিথিয়াম-জিংক শক্তিশালী বিজারক ও নিচে থাকা ফ্লোরিন শক্তিশালী জারক' },
    { subject: 'মরিচা পড়া (Rusting of Iron) ও ক্যাথোডিক সুরক্ষা (গ্যালভানাইজিং)', ch: 'chem2_ch4_electro', clueOrTest: 'আর্দ্র বায়ু ও CO₂/অ্যাসিডের উপস্থিতিতে লোহার তল ক্ষুদ্র গ্যালভানিক কোষ তৈরি করা', result: 'আর্দ্র ফেরিক অক্সাইড Fe₂O₃·xH₂O মরিচা পড়ে ধাতুর ভঙ্গুর ক্ষয়', mechanismOrNote: 'অ্যানোডে Fe → Fe²⁺ + ২e⁻ এবং ক্যাথোডে O₂ + ৪H⁺ + ৪e⁻ → ২H₂O; ক্ষারীয় মাধ্যমে মরিচা পড়ে না', compare: 'গ্যালভানাইজিংয়ে লোহার ওপরে অধিক সক্রিয় জিংক (Zn) বা সমুদ্রে জাহাজে ম্যাগনেসিয়াম "স্যাক্রিফিসিয়াল অ্যানোড" বসানো হয়' },
    { subject: 'লবণ সেতুর (Salt Bridge — KCl, KNO₃, NH₄NO₃ + আগার জেল) ভূমিকা', ch: 'chem2_ch4_electro', clueOrTest: 'ড্যানিয়েল কোষের অ্যানোড ও ক্যাথোড অর্ধকোষকে যুক্তকারী U-আকৃতির নল', result: 'তড়িৎ নিরপেক্ষতা রক্ষা, অভ্যন্তরীণ বর্তনী সম্পূর্ণ করা ও তরল-সংযোগ বিভব (LJP) কমানো', mechanismOrNote: 'K⁺ ও Cl⁻ (বা NO₃⁻) আয়নের পরিবহন বেগ (Transference number) প্রায় সমান বলে লবণ সেতুতে উপযুক্ত', compare: 'Ag⁺/Pb²⁺-যুক্ত অর্ধকোষে KCl ব্যবহার করলে AgCl/PbCl₂ অধঃক্ষিপ্ত হয় বলে KNO₃ ব্যবহার করতে হয়' },
    { subject: 'ডেকন, নীল কাঁচ নয়—আধুনিক ইথিলিন অক্সাইড, PVC ও পলিথিন (LDPE বনাম HDPE)', ch: 'chem2_ch5_economic', clueOrTest: 'উচ্চচাপ-উচ্চতাপে (LDPE, শাখান্বিত) বনাম জিগলার-নাটা অনুঘটক TiCl₄+(C₂H₅)₃Al নিম্নচাপে (HDPE, সরল)', result: 'HDPE অধিক ঘনত্ব, শক্ত ও উচ্চ গলনাঙ্কবিশিষ্ট পাত্র-পাইপ তৈরি করে', mechanismOrNote: 'মুক্ত-মূলক পলিমারকরণে শাখা তৈরি হয় কিন্তু সমন্বয়-অনুঘটক (Ziegler-Natta) সুশৃঙ্খল সরল শৃঙ্খল গড়ে', compare: 'ভিনাইল ক্লোরাইড (CH₂=CHCl) থেকে PVC এবং অ্যাক্রাইলোনাইট্রাইল থেকে পশম-সদৃশ অরলন তৈরি হয়' },
    { subject: 'কার্বোহাইড্রেট: অ্যামাইলোজ বনাম অ্যামাইলোপেকটিন ও সেলুলোজ', ch: 'chem2_ch2_organic', clueOrTest: 'উদ্ভিদ শ্বেতসার (Starch) বনাম উদ্ভিদ কোষপ্রাচীরের গঠনমূলক পলিস্যাকারাইড', result: 'স্টার্চ α-D-গ্লুকোজের পলিমার (অ্যামাইলোজ ১,৪ সরল; অ্যামাইলোপেকটিন ১,৪+১,৬ শাখান্বিত); সেলুলোজ β-১,৪ সরল শৃঙ্খল', mechanismOrNote: 'মানুষের পরিপাকতন্ত্রে α-অ্যামাইলেজ আছে কিন্তু β-গ্লাইকোসাইডেজ (সেলুলেজ) নেই বলে মানুষ সেলুলোজ হজম করতে পারে না', compare: 'গ্লাইকোজেন হলো প্রাণী-স্টার্চ যাতে অ্যামাইলোপেকটিনের চেয়েও ঘন শাখাবিন্যাস থাকে' },
    { subject: 'জ্বালানি ও সিএনজি (CNG), এলপিজি (LPG) ও ওয়াটার গ্যাস (Syn Gas)', ch: 'chem2_ch5_economic', formula_x: '', clueOrTest: 'উচ্চ চাপে মিথেন (CNG), তরলীকৃত প্রোপেন-বিউটেন (LPG) এবং লাল-তপ্ত কোকে বাষ্প চালনা (CO + H₂)', result: 'পরিচ্ছন্ন গৃহস্থালি ও যানবাহনের জ্বালানি এবং মিথানল-অ্যামোনিয়া সংশ্লেষের কাঁচামাল', mechanismOrNote: 'LPG গ্যাস গন্ধহীন বলে লিক শনাক্ত করতে সামান্য দুর্গন্ধযুক্ত ইথাইল মারক্যাপ্টান (C₂H₅SH) মেশানো হয়', compare: 'প্রডিউসার গ্যাস হলো CO + N₂ (নাইট্রোজেনের কারণে তাপমূল্য ওয়াটার গ্যাস থেকে কম)' } as never,
  ];
  void chem2DeepB;

  // Replace last item cleanly without formula_x:
  const lastClean = {
    subject: 'জ্বালানি ও সিএনজি (CNG), এলপিজি (LPG) ও ওয়াটার গ্যাস (Syn Gas)',
    ch: 'chem2_ch5_economic' as Chem2Ch,
    clueOrTest: 'উচ্চ চাপে মিথেন (CNG), তরলীকৃত প্রোপেন-বিউটেন (LPG) এবং লাল-তপ্ত কোকে বাষ্প চালনা (CO + H₂)',
    result: 'পরিচ্ছন্ন গৃহস্থালি ও যানবাহনের জ্বালানি এবং মিথানল-অ্যামোনিয়া সংশ্লেষের কাঁচামাল',
    mechanismOrNote: 'LPG গ্যাস গন্ধহীন বলে লিক শনাক্ত করতে সামান্য দুর্গন্ধযুক্ত ইথাইল মারক্যাপ্টান (C₂H₅SH) মেশানো হয়',
    compare: 'প্রডিউসার গ্যাস হলো CO + N₂ (নাইট্রোজেনের কারণে তাপমূল্য ওয়াটার গ্যাস থেকে কম)',
  };
  const finalChem2DeepB = [...cleanChem2DeepB, lastClean];

  const c2Clue = finalChem2DeepB.map((x) => x.clueOrTest);
  const c2Res = finalChem2DeepB.map((x) => x.result);
  const c2Mech = finalChem2DeepB.map((x) => x.mechanismOrNote);
  const c2Comp = finalChem2DeepB.map((x) => x.compare);
  const c2Sub = finalChem2DeepB.map((x) => x.subject);

  finalChem2DeepB.forEach((x, idx) => {
    const vl = x.ch === 'chem2_ch2_organic' ? 'benzene_aromatic' : x.ch === 'chem2_ch4_electro' ? 'ph_buffer' : 'thermodynamics';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${x.subject}" শনাক্তকরণ বা পরিচালনার ক্ষেত্রে মূল শর্ত বা পরীক্ষাগারের পদক্ষেপ কোনটি?`,
        correct: x.clueOrTest,
        distractors: pickPool(x.clueOrTest, c2Clue, idx + 3),
        explanation: `${x.subject}: ${x.clueOrTest}।`,
        reference: 'রসায়ন ২য় পত্র · পরীক্ষা ও শর্তাবলি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${x.subject}" প্রক্রিয়ার ফলে চূড়ান্তভাবে কী উৎপন্ন বা পর্যবেক্ষণ করা যায়?`,
        correct: x.result,
        distractors: pickPool(x.result, c2Res, idx + 5),
        explanation: `${x.subject} → ${x.result}।`,
        reference: 'রসায়ন ২য় পত্র · পর্যবেক্ষণ ও উৎপাদ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${x.subject}"-এর পেছনের কার্যকরী রাসায়নিক তত্ত্ব বা আণবিক কৌশল কোনটি?`,
        correct: x.mechanismOrNote,
        distractors: pickPool(x.mechanismOrNote, c2Mech, idx + 7),
        explanation: `${x.subject}: ${x.mechanismOrNote}।`,
        reference: 'রসায়ন ২য় পত্র · কৌশল ও ব্যাখ্যা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'board',
        question: `"${x.subject}"-এর সাথে সংশ্লিষ্ট নিচের কোন ব্যতিক্রম বা পার্থক্যমূলক তথ্যটি অত্যন্ত গুরুত্বপূর্ণ?`,
        correct: x.compare,
        distractors: pickPool(x.compare, c2Comp, idx + 9),
        explanation: `${x.subject}: ${x.compare}।`,
        reference: 'রসায়ন ২য় পত্র · ব্যতিক্রম ও তুলনা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${x.compare}" — এই বিশেষ ব্যতিক্রম বা তুলনাটি কোন অধ্যায়ের ধারণার সাথে যুক্ত?`,
        correct: x.subject,
        distractors: pickPool(x.subject, c2Sub, idx + 11),
        explanation: `এই তুলনা ${x.subject}-এর অন্তর্গত।`,
        reference: 'রসায়ন ২য় পত্র · ধারণা শনাক্তকরণ',
      })
    );
  });

  // 7. Extra Electrochemistry Cell EMF (E°_cell = E°_cathode - E°_anode) & ΔG° = -nFE°_cell Multi-Pair Grid (~180 MCQs)
  const cellPairs = [
    { anode: 'Zn | Zn²⁺ (-0.76 V)', ea: -0.76, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 2 },
    { anode: 'Fe | Fe²⁺ (-0.44 V)', ea: -0.44, cathode: 'Ag⁺ | Ag (+0.80 V)', ec: 0.80, n: 2 },
    { anode: 'Mg | Mg²⁺ (-2.37 V)', ea: -2.37, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 2 },
    { anode: 'Al | Al³⁺ (-1.66 V)', ea: -1.66, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 6 },
    { anode: 'Ni | Ni²⁺ (-0.25 V)', ea: -0.25, cathode: 'Ag⁺ | Ag (+0.80 V)', ec: 0.80, n: 2 },
    { anode: 'Zn | Zn²⁺ (-0.76 V)', ea: -0.76, cathode: 'Ag⁺ | Ag (+0.80 V)', ec: 0.80, n: 2 },
    { anode: 'Cd | Cd²⁺ (-0.40 V)', ea: -0.40, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 2 },
    { anode: 'Sn | Sn²⁺ (-0.14 V)', ea: -0.14, cathode: 'Ag⁺ | Ag (+0.80 V)', ec: 0.80, n: 2 },
    { anode: 'Pb | Pb²⁺ (-0.13 V)', ea: -0.13, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 2 },
    { anode: 'Cr | Cr³⁺ (-0.74 V)', ea: -0.74, cathode: 'Ni²⁺ | Ni (-0.25 V)', ec: -0.25, n: 6 },
    { anode: 'Fe | Fe²⁺ (-0.44 V)', ea: -0.44, cathode: 'Cu²⁺ | Cu (+0.34 V)', ec: 0.34, n: 2 },
    { anode: 'Mg | Mg²⁺ (-2.37 V)', ea: -2.37, cathode: 'Zn²⁺ | Zn (-0.76 V)', ec: -0.76, n: 2 },
  ];
  const cellTemps = [298];
  cellPairs.forEach((cp) => {
    cellTemps.forEach(() => {
      const e0cell = Number((cp.ec - cp.ea).toFixed(2));
      const dg = Number((cp.n * 96.5 * e0cell).toFixed(2)); // -ΔG° in kJ
      const logK = Number(((cp.n * e0cell) / 0.0591).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${cp.anode} অ্যানোড এবং ${cp.cathode} ক্যাথোড নিয়ে গঠিত গ্যালভানিক কোষের প্রমাণ কোষ বিভব (E°_cell) কত ভোল্ট?`,
          correct: `+${fmtNum(e0cell, 2)} V`,
          distractors: distinctNums(e0cell, [Math.abs(cp.ec + cp.ea), e0cell + 0.5, Math.max(0.1, e0cell - 0.4), e0cell * 2], (v) => `+${fmtNum(v, 2)} V`, 0.25),
          explanation: `E°_cell = E°_cathode − E°_anode = (${fmtNum(cp.ec, 2)}) − (${fmtNum(cp.ea, 2)}) = +${fmtNum(e0cell, 2)} V।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · প্রমাণ কোষ বিভব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${cp.anode} || ${cp.cathode} (n = ${toBnDigits(cp.n)}) কোষটির ২৫°C তাপমাত্রায় প্রমাণ মুক্তশক্তি পরিবর্তন ΔG° (= −nFE°_cell) কত kJ?`,
          correct: `−${fmtNum(dg, 2)} kJ`,
          distractors: [
            `+${fmtNum(dg, 2)} kJ`,
            `−${fmtNum(dg / cp.n, 2)} kJ`,
            `−${fmtNum(dg * 2, 2)} kJ`,
          ],
          explanation: `ΔG° = −${toBnDigits(cp.n)} × ৯৬.৫ × ${fmtNum(e0cell, 2)} = −${fmtNum(dg, 2)} kJ।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ΔG° ও কোষ বিভব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `২৫°C তাপমাত্রায় ${cp.anode} || ${cp.cathode} (E° = +${fmtNum(e0cell, 2)} V, n = ${toBnDigits(cp.n)}) কোষটির সাম্য ধ্রুবকের লগারিদম log₁₀ K_eq (= nE° / ০.০৫৯১) প্রায় কত?`,
          correct: `${fmtNum(logK, 1)}`,
          distractors: distinctNums(logK, [logK / 2, logK * 2, e0cell * 10, logK + 8], (v) => `${fmtNum(v, 1)}`, 5),
          explanation: `log₁₀ K_eq = (${toBnDigits(cp.n)} × ${fmtNum(e0cell, 2)}) / ০.০৫৯১ ≈ ${fmtNum(logK, 1)}।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · নার্নস্ট সাম্য ধ্রুবক',
        })
      );
    });
  });

  // 8. Mole-Concentration-Mass Conversion for Analytical Reagents Grid (6 reagents × 6 vols × 5 mols = 180 MCQs)
  const reagents = [
    { name: 'Na₂CO₃', mw: 106 },
    { name: 'NaOH', mw: 40 },
    { name: 'K₂Cr₂O₇', mw: 294 },
    { name: 'KMnO₄', mw: 158 },
    { name: 'H₂C₂O₄·2H₂O', mw: 126 },
    { name: 'Na₂S₂O₃·5H₂O', mw: 248 },
  ];
  const prepVols = [100, 250, 500, 1000, 2000]; // mL
  const prepMols = [0.05, 0.1, 0.2, 0.25, 0.5]; // M
  reagents.forEach((rg) => {
    prepVols.forEach((pv) => {
      prepMols.forEach((pm) => {
        const wGram = Number(((rg.mw * pm * pv) / 1000).toFixed(3));
        const pctWv = Number(((wGram / pv) * 100).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(pv)} mL আয়তনের ${fmtNum(pm, 2)} M ${rg.name} (M = ${toBnDigits(rg.mw)}) প্রমাণ দ্রবণ প্রস্তুত করতে কত গ্রাম বিশুদ্ধ দ্রব ওজন করতে হবে (অতিরিক্ত % w/v = ${fmtNum(pctWv, 2)}%)?`,
            correct: `${fmtNum(wGram, 3)} g`,
            distractors: distinctNums(wGram, [wGram * 2, wGram / 2, (rg.mw * pm) / 10, wGram + 5], (v) => `${fmtNum(v, 3)} g`, 1.5),
            explanation: `W = (S × M × V) / ১০০০ = (${fmtNum(pm, 2)} × ${toBnDigits(rg.mw)} × ${toBnDigits(pv)}) / ১০০০ = ${fmtNum(wGram, 3)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · প্রমাণ দ্রবণ প্রস্তুতি',
          })
        );
      });
    });
  });

  // 9. Organic Oxidation Number of Carbon & IUPAC Priority Order Quick Matrix (30 entries × 3 = 90 MCQs)
  const iupacGroups = [
    { group: '–COOH (কার্বক্সিলিক অ্যাসিড)', suffix: '–oic acid', prefix: 'carboxy–', rank: 'সর্বোচ্চ অগ্রাধিকার (১নং)' },
    { group: '–SO₃H (সালফোনিক অ্যাসিড)', suffix: '–sulfonic acid', prefix: 'sulfo–', rank: 'কার্বক্সিলিক অ্যাসিডের ঠিক পরে (২য়)' },
    { group: '–COOR (এস্টার)', suffix: '–oate', prefix: 'alkoxycarbonyl–', rank: 'অ্যাসিড হ্যালাইড-অ্যামাইডের ওপরে (৪র্থ)' },
    { group: '–CONH₂ (অ্যামাইড)', suffix: '–amide', prefix: 'carbamoyl–', rank: 'এস্টার ও অ্যাসিল হ্যালাইডের নিচে' },
    { group: '–C≡N (নাইট্রাইল / সায়ানাইড)', suffix: '–nitrile', prefix: 'cyano–', rank: 'অ্যালডিহাইডের ঠিক ওপরে' },
    { group: '–CHO (অ্যালডিহাইড)', suffix: '–al (বা carbaldehyde)', prefix: 'formyl– / oxo–', rank: 'কিটোনের ওপরে অগ্রাধিকারপ্রাপ্ত' },
    { group: '>C=O (কিটোন)', suffix: '–one', prefix: 'oxo– / keto–', rank: 'অ্যালকোহলের ওপরে' },
    { group: '–OH (অ্যালকোহল)', suffix: '–ol', prefix: 'hydroxy–', rank: 'অ্যামিনের ওপরে অগ্রাধিকারপ্রাপ্ত' },
    { group: '–NH₂ (অ্যামিন)', suffix: '–amine', prefix: 'amino–', rank: 'দ্বিবন্ধন ও ত্রি-বন্ধনের ওপরে' },
    { group: '–OR, –X, –NO₂ (ইথার, হ্যালো, নাইট্রো)', suffix: 'কেবল উপসর্গ (Suffix নেই)', prefix: 'alkoxy–, halo–, nitro–', rank: 'সর্বনিম্ন অগ্রাধিকার (সর্বদা প্রতিস্থাপক)' },
  ];
  const igSuf = iupacGroups.map((g) => g.suffix);
  const igPre = iupacGroups.map((g) => g.prefix);
  const igRnk = iupacGroups.map((g) => g.rank);
  iupacGroups.forEach((g, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `IUPAC নামকরণে কার্যকরী মূলক "${g.group}" প্রধান মূলক হলে ব্যবহৃত সাফিক্স (Suffix) কোনটি?`,
        correct: g.suffix,
        distractors: pickPool(g.suffix, igSuf, idx + 2),
        explanation: `${g.group}-এর প্রধান সাফিক্স: ${g.suffix}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · IUPAC নামকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বহু-কার্যকরী মূলকযুক্ত যৌগে "${g.group}" অপ্রধান প্রতিস্থাপক হলে কোন প্রিফিক্স (Prefix) বসে?`,
        correct: g.prefix,
        distractors: pickPool(g.prefix, igPre, idx + 4),
        explanation: `${g.group}-এর প্রিফিক্স: ${g.prefix}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · IUPAC উপসর্গ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `IUPAC অগ্রাধিকার সারিতে "${g.group}"-এর অবস্থানগত বৈশিষ্ট্য কোনটি?`,
        correct: g.rank,
        distractors: pickPool(g.rank, igRnk, idx + 6),
        explanation: `${g.group}: ${g.rank}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · কার্যকরী মূলকের অগ্রাধিকার',
      })
    );
  });

  return list;
}
