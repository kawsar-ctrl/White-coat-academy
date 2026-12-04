import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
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

function distinctSignedNums(
  correctVal: number,
  candidates: number[],
  fmt: (n: number) => string,
  step = 1
): string[] {
  const seen = new Set<string>([fmt(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c)) continue;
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

export function buildChem2StructuredAF(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2saf_${String(seq++).padStart(4, '0')}`;

  // 1. Redox Titration Grids (4 pairs × 5 V_red × 6 M_red × 2 angles = 240 MCQs)
  const redoxPairs = [
    { ox: 'অম্লীয় KMnO₄', eOx: 5, red: 'FeSO₄ (Fe²⁺)', eRed: 1, mOxStd: 0.02 },
    { ox: 'অম্লীয় KMnO₄', eOx: 5, red: 'অক্সালিক অ্যাসিড (H₂C₂O₄)', eRed: 2, mOxStd: 0.02 },
    { ox: 'অম্লীয় KMnO₄', eOx: 5, red: 'হাইড্রোজেন পারঅক্সাইড (H₂O₂)', eRed: 2, mOxStd: 0.04 },
    { ox: 'অম্লীয় K₂Cr₂O₇', eOx: 6, red: 'FeSO₄ (Fe²⁺)', eRed: 1, mOxStd: 0.02 },
  ];
  const redVols = [20, 25, 30, 40, 50];
  const redMols = [0.05, 0.1, 0.15, 0.2, 0.25, 0.5];

  redoxPairs.forEach(({ ox, eOx, red, eRed, mOxStd }) => {
    redVols.forEach((vRed) => {
      redMols.forEach((mRed) => {
        // Angle A: Calculate required V_ox
        const vOx = Number(((eRed * vRed * mRed) / (eOx * mOxStd)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(vRed)} mL ${fmtNum(mRed, 2)} M ${red} দ্রবণকে সম্পূর্ণ জারিত করতে ${fmtNum(mOxStd, 2)} M ${ox} দ্রবণের কত mL প্রয়োজন হবে?`,
            correct: `${fmtNum(vOx, 2)} mL`,
            distractors: distinctNums(
              vOx,
              [
                Number(((vRed * mRed) / mOxStd).toFixed(2)),
                Number((vOx * 2).toFixed(2)),
                Number((vOx * 0.5).toFixed(2)),
                Number((vOx + 5).toFixed(2)),
              ],
              (n) => `${fmtNum(n, 2)} mL`,
              2
            ),
            explanation: `জারণ-বিজারণ সমতুল্য সূত্র e_ox × V_ox × M_ox = e_red × V_red × M_red ⇒ ${toBnDigits(eOx)} × V_ox × ${fmtNum(mOxStd, 2)} = ${toBnDigits(eRed)} × ${toBnDigits(vRed)} × ${fmtNum(mRed, 2)} ⇒ V_ox = ${fmtNum(vOx, 2)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · জারণ-বিজারণ টাইট্রেশন',
          })
        );
      });
    });

    // Angle B: Given V_ox and M_ox2, find M_red
    const oxVolsB = [10, 15, 20, 25, 30];
    const oxMolsB = [0.01, 0.02, 0.03, 0.04, 0.05, 0.1];
    oxVolsB.forEach((vOx, vIdx) => {
      const vRedB = vIdx % 2 === 0 ? 25 : 20;
      oxMolsB.forEach((mOx) => {
        const mRedCalc = Number(((eOx * vOx * mOx) / (eRed * vRedB)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(vRedB)} mL অজানা ঘনমাত্রার ${red} দ্রবণকে টাইট্রেট করতে ${toBnDigits(vOx)} mL ${fmtNum(mOx, 2)} M ${ox} দ্রবণ লাগলে বিজারক দ্রবণটির মোলারিটি কত M?`,
            correct: `${fmtNum(mRedCalc, 3)} M`,
            distractors: distinctNums(
              mRedCalc,
              [
                Number(((vOx * mOx) / vRedB).toFixed(3)),
                Number((mRedCalc * 2).toFixed(3)),
                Number((mRedCalc * 0.5).toFixed(3)),
                Number((mRedCalc + 0.04).toFixed(3)),
              ],
              (n) => `${fmtNum(n, 3)} M`,
              0.05
            ),
            explanation: `M_red = (e_ox × V_ox × M_ox) / (e_red × V_red) = (${toBnDigits(eOx)} × ${toBnDigits(vOx)} × ${fmtNum(mOx, 2)}) / (${toBnDigits(eRed)} × ${toBnDigits(vRedB)}) = ${fmtNum(mRedCalc, 3)} M।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · রেডক্স অনুমাপন',
          })
        );
      });
    });
  });

  // 2. Iodometry Titration Grids (6 V_thio × 5 M_thio × 4 targets = 120 MCQs)
  const thioVols = [10, 15, 20, 25, 30, 40];
  const thioMols = [0.05, 0.1, 0.15, 0.2, 0.25];
  thioVols.forEach((vT) => {
    thioMols.forEach((mT) => {
      const mmolThio = vT * mT;
      const mmolI2 = Number((mmolThio / 2).toFixed(3));
      const mgI2 = Number((mmolI2 * 254).toFixed(1));
      const mgCu = Number((mmolThio * 63.5).toFixed(1));
      const mgCuSO4Hyd = Number((mmolThio * 249.5).toFixed(1));

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `আয়োডোমিতি টাইট্রেশনে একটি I₂ দ্রবণকে সম্পূর্ণ বর্ণহীন করতে ${toBnDigits(vT)} mL ${fmtNum(mT, 2)} M Na₂S₂O₃ দ্রবণ প্রয়োজন হয়। দ্রবণে I₂-এর পরিমাণ কত mg? (I = ১২৭)`,
          correct: `${fmtNum(mgI2, 1)} mg`,
          distractors: distinctNums(
            mgI2,
            [Number((mgI2 * 2).toFixed(1)), Number((mgI2 * 0.5).toFixed(1)), mgCu, Number((mgI2 + 63.5).toFixed(1))],
            (n) => `${fmtNum(n, 1)} mg`,
            25
          ),
          explanation: `I₂ + 2Na₂S₂O₃ → 2NaI + Na₂S₄O₆ অনুসারে n(I₂) = ½ × ${toBnDigits(vT)} × ${fmtNum(mT, 2)} = ${fmtNum(mmolI2, 3)} mmol ⇒ ভর = ${fmtNum(mmolI2, 3)} × ২৫৪ = ${fmtNum(mgI2, 1)} mg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আয়োডোমিতি ও আয়োডিমিতি',
        })
      );

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `অতিরিক্ত KI যোগ করে একটি CuSO₄ দ্রবণ থেকে বিমুক্ত I₂-কে টাইট্রেট করতে ${toBnDigits(vT)} mL ${fmtNum(mT, 2)} M Na₂S₂O₃ লাগলে দ্রবণে Cu²⁺ আয়নের ভর কত mg? (Cu = ৬৩.৫)`,
          correct: `${fmtNum(mgCu, 1)} mg`,
          distractors: distinctNums(
            mgCu,
            [Number((mgCu * 0.5).toFixed(1)), Number((mgCu * 2).toFixed(1)), mgI2, Number((mgCu + 31.75).toFixed(1))],
            (n) => `${fmtNum(n, 1)} mg`,
            20
          ),
          explanation: `2Cu²⁺ + 4I⁻ → Cu₂I₂ + I₂ এবং I₂ ≡ 2Na₂S₂O₃; অর্থাৎ 1 mol Cu²⁺ ≡ 1 mol Na₂S₂O₃। n(Cu²⁺) = ${toBnDigits(vT)} × ${fmtNum(mT, 2)} = ${fmtNum(mmolThio, 2)} mmol ⇒ ভর = ${fmtNum(mmolThio, 2)} × ৬৩.৫ = ${fmtNum(mgCu, 1)} mg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আয়োডোমিতি পদ্ধতিতে কপার নির্ণয়',
        })
      );

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(vT)} mL ${fmtNum(mT, 2)} M সোডিয়াম থায়োসালফেট দ্রবণ দিয়ে কত mmol I₂ বিজারিত করা যায়?`,
          correct: `${fmtNum(mmolI2, 3)} mmol`,
          distractors: distinctNums(
            mmolI2,
            [Number(mmolThio.toFixed(3)), Number((mmolI2 * 3).toFixed(3)), Number((mmolI2 * 0.5).toFixed(3)), Number((mmolI2 + 1).toFixed(3))],
            (n) => `${fmtNum(n, 3)} mmol`,
            0.5
          ),
          explanation: `I₂ + 2S₂O₃²⁻ → 2I⁻ + S₄O₆²⁻ অনুসারে n(I₂) = ½ × V × M = ০.৫ × ${toBnDigits(vT)} × ${fmtNum(mT, 2)} = ${fmtNum(mmolI2, 3)} mmol।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · পরিমাণগত রসায়ন',
        })
      );

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি তুঁতে (CuSO₄·5H₂O, M = ২৪৯.৫) নমুনা থেকে উৎপন্ন I₂ প্রশমনে ${toBnDigits(vT)} mL ${fmtNum(mT, 2)} M Na₂S₂O₃ ব্যবহৃত হলে নমুনায় বিশুদ্ধ তুঁতের ভর কত mg?`,
          correct: `${fmtNum(mgCuSO4Hyd, 1)} mg`,
          distractors: distinctNums(
            mgCuSO4Hyd,
            [mgCu, Number((mgCuSO4Hyd * 0.5).toFixed(1)), Number((mgCuSO4Hyd * 2).toFixed(1)), Number((mmolThio * 159.5).toFixed(1))],
            (n) => `${fmtNum(n, 1)} mg`,
            50
          ),
          explanation: `1 mol CuSO₄·5H₂O ≡ 1 mol Na₂S₂O₃। n = ${fmtNum(mmolThio, 2)} mmol ⇒ বিশুদ্ধ তুঁতের ভর = ${fmtNum(mmolThio, 2)} × ২৪৯.৫ = ${fmtNum(mgCuSO4Hyd, 1)} mg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · আয়োডোমিতি হিসাব',
        })
      );
    });
  });

  // 3. Beer-Lambert Law Grids (5 eps × 5 c × 4 l = 100 + 60 eps calc = 160 MCQs)
  const epsList = [100, 250, 500, 1000, 2000];
  const concList = [0.0002, 0.0004, 0.0005, 0.0008, 0.001];
  const pathList = [1, 2, 2.5, 5];

  epsList.forEach((eps) => {
    concList.forEach((c) => {
      pathList.forEach((l) => {
        const abs = Number((eps * c * l).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `বিয়ার-ল্যাম্বার্ট সূত্রানুসারে ${toBnDigits(l)} cm পুরুত্বের কোষে ${fmtNum(c, 4)} mol/L ঘনমাত্রার একটি দ্রবণের মোলার শোষণ গুণাঙ্ক (ε) ${toBnDigits(eps)} L·mol⁻¹·cm⁻¹ হলে শোষণমাত্রা (Absorbance, A) কত?`,
            correct: `${fmtNum(abs, 3)}`,
            distractors: distinctNums(
              abs,
              [Number((abs * 2).toFixed(3)), Number((abs * 0.5).toFixed(3)), Number((abs * 10).toFixed(3)), Number((abs + 0.25).toFixed(3))],
              (n) => `${fmtNum(n, 3)}`,
              0.2
            ),
            explanation: `বিয়ার-ল্যাম্বার্ট সূত্র A = εcl = ${toBnDigits(eps)} × ${fmtNum(c, 4)} × ${toBnDigits(l)} = ${fmtNum(abs, 3)}।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · বিয়ার-ল্যাম্বার্ট সূত্র',
          })
        );
      });
    });
  });

  const absVals = [0.2, 0.4, 0.5, 0.6, 0.8];
  const cValsB = [0.0005, 0.001, 0.002, 0.004];
  const lValsB = [1, 2, 4];
  absVals.forEach((aVal) => {
    cValsB.forEach((cVal) => {
      lValsB.forEach((lVal) => {
        const epsCalc = Number((aVal / (cVal * lVal)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(lVal)} cm পথ দৈর্ঘ্যের সেলে ${fmtNum(cVal, 4)} M দ্রবণের Absorbance ${fmtNum(aVal, 1)} পাওয়া গেলে ঐ দ্রবণের মোলার শোষণ সহগ ε কত L·mol⁻¹·cm⁻¹?`,
            correct: `${fmtNum(epsCalc, 1)} L·mol⁻¹·cm⁻¹`,
            distractors: distinctNums(
              epsCalc,
              [Number((epsCalc * 2).toFixed(1)), Number((epsCalc * 0.5).toFixed(1)), Number((epsCalc + 100).toFixed(1)), Number((epsCalc * 10).toFixed(1))],
              (n) => `${fmtNum(n, 1)} L·mol⁻¹·cm⁻¹`,
              50
            ),
            explanation: `ε = A / (cl) = ${fmtNum(aVal, 1)} / (${fmtNum(cVal, 4)} × ${toBnDigits(lVal)}) = ${fmtNum(epsCalc, 1)} L·mol⁻¹·cm⁻¹।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · বর্ণমিতিক বিশ্লেষণ',
          })
        );
      });
    });
  });

  // 4. Faraday's 1st & 2nd Laws of Electrolysis (6 ions × 5 I × 6 t = 180 + 40 series + 30 charge = 250 MCQs)
  const electroIons = [
    { ion: 'Cu²⁺', sym: 'Cu', M: 63.5, n: 2, salt: 'CuSO₄' },
    { ion: 'Ag⁺', sym: 'Ag', M: 108, n: 1, salt: 'AgNO₃' },
    { ion: 'Al³⁺', sym: 'Al', M: 27, n: 3, salt: 'গলিত Al₂O₃' },
    { ion: 'Zn²⁺', sym: 'Zn', M: 65.4, n: 2, salt: 'ZnSO₄' },
    { ion: 'Ni²⁺', sym: 'Ni', M: 58.7, n: 2, salt: 'NiSO₄' },
    { ion: 'Cr³⁺', sym: 'Cr', M: 52, n: 3, salt: 'CrCl₃' },
  ];
  const currents = [1.93, 2.5, 5, 9.65, 10];
  const durationsMin = [10, 15, 20, 30, 50, 60];

  electroIons.forEach(({ sym, M, n, salt }) => {
    currents.forEach((amp) => {
      durationsMin.forEach((mins) => {
        const secs = mins * 60;
        const w = Number(((M * amp * secs) / (n * 96500)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${salt} দ্রবণের মধ্য দিয়ে ${fmtNum(amp, 2)} অ্যাম্পিয়ার তড়িৎপ্রবাহ ${toBnDigits(mins)} মিনিট ধরে চালনা করলে ক্যাথোডে কত গ্রাম ${sym} সঞ্চিত হবে? (${sym} = ${fmtNum(M, 1)})`,
            correct: `${fmtNum(w, 3)} g`,
            distractors: distinctNums(
              w,
              [Number((w * n).toFixed(3)), Number((w / 2).toFixed(3)), Number((w * 2).toFixed(3)), Number((w + 0.5).toFixed(3))],
              (v) => `${fmtNum(v, 3)} g`,
              0.25
            ),
            explanation: `ফ্যারাডের ১ম সূত্র W = (M × I × t) / (n × ৯৬৫০০) = (${fmtNum(M, 1)} × ${fmtNum(amp, 2)} × ${toBnDigits(secs)}) / (${toBnDigits(n)} × ৯৬৫০০) = ${fmtNum(w, 3)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের তড়িৎ বিশ্লেষণ সূত্র',
          })
        );
      });
    });
  });

  // Faraday's 2nd Law in series cells (4 ion pairs × 5 masses × 2 = 40 MCQs)
  const seriesPairs = [
    { a: 'Ag', eqA: 108, b: 'Cu', eqB: 31.75, saltA: 'AgNO₃', saltB: 'CuSO₄' },
    { a: 'Cu', eqA: 31.75, b: 'Al', eqB: 9, saltA: 'CuSO₄', saltB: 'AlCl₃' },
    { a: 'Ag', eqA: 108, b: 'Zn', eqB: 32.7, saltA: 'AgNO₃', saltB: 'ZnSO₄' },
    { a: 'Ni', eqA: 29.35, b: 'Cr', eqB: 17.33, saltA: 'NiSO₄', saltB: 'CrCl₃' },
  ];
  const baseMasses = [1.08, 2.16, 3.24, 5.4, 10.8];
  seriesPairs.forEach(({ a, eqA, b, eqB, saltA, saltB }) => {
    baseMasses.forEach((mA) => {
      const mB = Number(((mA * eqB) / eqA).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `শ্রেণি সমবায়ে যুক্ত ${saltA} ও ${saltB} তড়িৎবিশ্লেষ্য কোষে একই পরিমাণ বিদ্যুৎ চালনা করলে প্রথম কোষে ${fmtNum(mA, 2)} g ${a} জমা হয়। দ্বিতীয় কোষে কত গ্রাম ${b} জমা হবে?`,
          correct: `${fmtNum(mB, 3)} g`,
          distractors: distinctNums(
            mB,
            [Number(((mA * eqA) / eqB).toFixed(3)), Number((mB * 2).toFixed(3)), Number((mB * 0.5).toFixed(3)), mA],
            (v) => `${fmtNum(v, 3)} g`,
            0.3
          ),
          explanation: `ফ্যারাডের ২য় সূত্র W_${a}/W_${b} = E_${a}/E_${b} ⇒ W_${b} = (${fmtNum(mA, 2)} × ${fmtNum(eqB, 2)}) / ${fmtNum(eqA, 2)} = ${fmtNum(mB, 3)} g।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের দ্বিতীয় সূত্র',
        })
      );

      // Reverse direction
      const mAfromB = Number(((mA * eqA) / eqB).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `শ্রেণিতে যুক্ত ${saltA} ও ${saltB} কোষে সমপরিমাণ তড়িৎ প্রবাহিত করলে যদি ${fmtNum(mA, 2)} g ${b} সঞ্চিত হয়, তবে অপর কোষে কত গ্রাম ${a} সঞ্চিত হবে?`,
          correct: `${fmtNum(mAfromB, 3)} g`,
          distractors: distinctNums(
            mAfromB,
            [mB, Number((mAfromB * 0.5).toFixed(3)), Number((mAfromB * 2).toFixed(3)), mA],
            (v) => `${fmtNum(v, 3)} g`,
            1
          ),
          explanation: `W_${a} = W_${b} × (E_${a}/E_${b}) = ${fmtNum(mA, 2)} × (${fmtNum(eqA, 2)}/${fmtNum(eqB, 2)}) = ${fmtNum(mAfromB, 3)} g।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · শ্রেণিবদ্ধ তড়িৎ কোষ',
        })
      );
    });
  });

  // Charge in Coulombs required to deposit given mass (6 ions × 5 masses = 30 MCQs)
  const depMasses = [0.5, 1, 2, 3, 5];
  electroIons.forEach(({ sym, M, n }) => {
    depMasses.forEach((massG) => {
      const chargeC = Math.round((massG / M) * n * 96500);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `তড়িৎবিশ্লেষণের মাধ্যমে ক্যাথোডে ${fmtNum(massG, 1)} g ${sym} ধাতু (M = ${fmtNum(M, 1)}, যোজ্যতা ${toBnDigits(n)}) জমা করতে মোট কত কুলম্ব (C) চার্জ প্রয়োজন?`,
          correct: `${toBnDigits(chargeC)} C`,
          distractors: distinctNums(
            chargeC,
            [Math.round(chargeC / n), Math.round(chargeC * 2), Math.round(chargeC * 0.5), chargeC + 9650],
            (v) => `${toBnDigits(Math.round(v))} C`,
            1500
          ),
          explanation: `Q = (W/M) × n × F = (${fmtNum(massG, 1)}/${fmtNum(M, 1)}) × ${toBnDigits(n)} × ৯৬৫০০ ≈ ${toBnDigits(chargeC)} C।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎ চার্জ গণনা',
        })
      );
    });
  });

  // 5. Galvanic Cell E°_cell, ΔG° & Nernst Equation (8 cells × 3 = 24 + 5×5×5 = 125 => 149 MCQs)
  const stdCells = [
    { label: 'Zn(s)|Zn²⁺(aq)||Cu²⁺(aq)|Cu(s)', eA: -0.76, eC: 0.34, n: 2 },
    { label: 'Mg(s)|Mg²⁺(aq)||Ag⁺(aq)|Ag(s)', eA: -2.37, eC: 0.80, n: 2 },
    { label: 'Fe(s)|Fe²⁺(aq)||Cu²⁺(aq)|Cu(s)', eA: -0.44, eC: 0.34, n: 2 },
    { label: 'Al(s)|Al³⁺(aq)||Ni²⁺(aq)|Ni(s)', eA: -1.66, eC: -0.25, n: 6 },
    { label: 'Cd(s)|Cd²⁺(aq)||Ag⁺(aq)|Ag(s)', eA: -0.40, eC: 0.80, n: 2 },
    { label: 'Zn(s)|Zn²⁺(aq)||Ag⁺(aq)|Ag(s)', eA: -0.76, eC: 0.80, n: 2 },
    { label: 'Cr(s)|Cr³⁺(aq)||Cu²⁺(aq)|Cu(s)', eA: -0.74, eC: 0.34, n: 6 },
    { label: 'Ni(s)|Ni²⁺(aq)||Cu²⁺(aq)|Cu(s)', eA: -0.25, eC: 0.34, n: 2 },
  ];
  stdCells.forEach(({ label, eA, eC, n }) => {
    const eCell = Number((eC - eA).toFixed(2));
    const deltaGkJ = Number(((-n * 96.5 * eCell)).toFixed(1));
    const logKc = Number(((n * eCell) / 0.0591).toFixed(1));

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${label} কোষে E°_anode = ${fmtNum(eA, 2)} V ও E°_cathode = ${fmtNum(eC, 2)} V হলে কোষটির প্রমাণ বিভব E°_cell কত V?`,
        correct: `+${fmtNum(eCell, 2)} V`,
        distractors: distinctSignedNums(
          eCell,
          [Number((eC + eA).toFixed(2)), Number((eA - eC).toFixed(2)), Number((eCell + 0.5).toFixed(2)), Number((eCell * 0.5).toFixed(2))],
          (v) => `${v >= 0 ? '+' : ''}${fmtNum(v, 2)} V`,
          0.25
        ),
        explanation: `E°_cell = E°_cathode - E°_anode = (${fmtNum(eC, 2)}) - (${fmtNum(eA, 2)}) = +${fmtNum(eCell, 2)} V।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · প্রমাণ কোষ বিভব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${label} কোষের E°_cell = +${fmtNum(eCell, 2)} V এবং ইলেকট্রন স্থানান্তর সংখ্যা n = ${toBnDigits(n)} হলে প্রমাণ মুক্ত শক্তির পরিবর্তন ΔG° কত kJ?`,
        correct: `${fmtNum(deltaGkJ, 1)} kJ`,
        distractors: distinctSignedNums(
          deltaGkJ,
          [Math.abs(deltaGkJ), Number((deltaGkJ / 2).toFixed(1)), Number((deltaGkJ * 1.5).toFixed(1)), Number((deltaGkJ - 50).toFixed(1))],
          (v) => `${fmtNum(v, 1)} kJ`,
          30
        ),
        explanation: `ΔG° = -nFE°_cell = -${toBnDigits(n)} × ৯৬.৫ × ${fmtNum(eCell, 2)} = ${fmtNum(deltaGkJ, 1)} kJ (স্বতঃস্ফূর্ত বিক্রিয়া)।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · মুক্ত শক্তি ও তড়িৎ কোষ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `২৫°C তাপমাত্রায় ${label} কোষের জন্য E°_cell = +${fmtNum(eCell, 2)} V ও n = ${toBnDigits(n)} হলে সাম্যধ্রুবকের মান log K_c কত?`,
        correct: `${fmtNum(logKc, 1)}`,
        distractors: distinctNums(
          logKc,
          [Number((logKc / n).toFixed(1)), Number((logKc * 2).toFixed(1)), Number((logKc + 5).toFixed(1)), Number((logKc * 0.5).toFixed(1))],
          (v) => `${fmtNum(v, 1)}`,
          4
        ),
        explanation: `log K_c = (n × E°_cell) / ০.০৫৯১ = (${toBnDigits(n)} × ${fmtNum(eCell, 2)}) / ০.০৫৯১ ≈ ${fmtNum(logKc, 1)}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · নার্নস্ট সমীকরণ ও সাম্যধ্রুবক',
      })
    );
  });

  // Nernst Equation 2D/3D Grid (5 divalent cells × 5 [Anode] × 5 [Cathode] = 125 MCQs)
  const nernstCells = [
    { name: 'Zn|Zn²⁺||Cu²⁺|Cu', aIon: 'Zn²⁺', cIon: 'Cu²⁺', e0: 1.10 },
    { name: 'Fe|Fe²⁺||Cu²⁺|Cu', aIon: 'Fe²⁺', cIon: 'Cu²⁺', e0: 0.78 },
    { name: 'Cd|Cd²⁺||Cu²⁺|Cu', aIon: 'Cd²⁺', cIon: 'Cu²⁺', e0: 0.74 },
    { name: 'Ni|Ni²⁺||Cu²⁺|Cu', aIon: 'Ni²⁺', cIon: 'Cu²⁺', e0: 0.59 },
    { name: 'Mg|Mg²⁺||Zn²⁺|Zn', aIon: 'Mg²⁺', cIon: 'Zn²⁺', e0: 1.61 },
  ];
  const nernstConcs = [0.001, 0.01, 0.1, 0.5, 1.0];
  nernstCells.forEach(({ name, aIon, cIon, e0 }) => {
    nernstConcs.forEach((cA) => {
      nernstConcs.forEach((cC) => {
        const qVal = cA / cC;
        const eCell = Number((e0 - (0.0591 / 2) * Math.log10(qVal)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `২৫°C তাপমাত্রায় ${name} কোষে [${aIon}] = ${fmtNum(cA, 3)} M এবং [${cIon}] = ${fmtNum(cC, 3)} M (E°_cell = ${fmtNum(e0, 2)} V) হলে প্রকৃত কোষ বিভব E_cell কত V?`,
            correct: `${fmtNum(eCell, 3)} V`,
            distractors: distinctNums(
              eCell,
              [
                Number((e0 + (0.0591 / 2) * Math.log10(qVal || 1) + (qVal === 1 ? 0.03 : 0)).toFixed(3)),
                Number((e0 - 0.0591 * Math.log10(qVal) + (qVal === 1 ? 0.06 : 0)).toFixed(3)),
                Number((eCell + 0.059).toFixed(3)),
                Number((Math.max(0.05, eCell - 0.059)).toFixed(3)),
              ],
              (v) => `${fmtNum(v, 3)} V`,
              0.03
            ),
            explanation: `নার্নস্ট সমীকরণ E_cell = E°_cell - (০.০৫৯১/২) log([${aIon}]/[${cIon}]) = ${fmtNum(e0, 2)} - ০.০২৯৫৫ × log(${fmtNum(qVal, 3)}) = ${fmtNum(eCell, 3)} V।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · নার্নস্ট সমীকরণ',
          })
        );
      });
    });
  });

  // 6. Molar Conductivity Λ_m = 1000κ / C & Kohlrausch's Law (25 + 20 = 45 MCQs)
  const kappaList = [0.001, 0.002, 0.005, 0.01, 0.025];
  const mList = [0.01, 0.02, 0.05, 0.1, 0.2];
  kappaList.forEach((kap) => {
    mList.forEach((mVal) => {
      const lamM = Number(((1000 * kap) / mVal).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${fmtNum(mVal, 2)} M একটি তড়িৎবিশ্লেষ্য দ্রবণের আপেক্ষিক পরিবাহিতা (κ) ${fmtNum(kap, 3)} S·cm⁻¹ হলে মোলার পরিবাহিতা (Λ_m) কত S·cm²·mol⁻¹?`,
          correct: `${fmtNum(lamM, 1)} S·cm²·mol⁻¹`,
          distractors: distinctNums(
            lamM,
            [Number((lamM * 10).toFixed(1)), Number((lamM * 0.1).toFixed(1)), Number((lamM * 2).toFixed(1)), Number((lamM + 25).toFixed(1))],
            (v) => `${fmtNum(v, 1)} S·cm²·mol⁻¹`,
            15
          ),
          explanation: `Λ_m = (১০০০ × κ) / C = (১০০০ × ${fmtNum(kap, 3)}) / ${fmtNum(mVal, 2)} = ${fmtNum(lamM, 1)} S·cm²·mol⁻¹।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎবিশ্লেষ্য পরিবাহিতা',
        })
      );
    });
  });

  const kohlrauschSets = [
    { weak: 'CH₃COOH', strongA: 'HCl', strongB: 'CH₃COONa', strongS: 'NaCl', shifts: [0, 10, 20, -10, 15], base: [426, 91, 126] },
    { weak: 'NH₄OH', strongA: 'NH₄Cl', strongB: 'NaOH', strongS: 'NaCl', shifts: [0, 8, -12, 16, 24], base: [150, 248, 126] },
    { weak: 'HCOOH', strongA: 'HCl', strongB: 'HCOONa', strongS: 'NaCl', shifts: [0, 5, 10, -5, 20], base: [426, 105, 126] },
    { weak: 'HF', strongA: 'HCl', strongB: 'NaF', strongS: 'NaCl', shifts: [0, 12, -8, 18, 25], base: [426, 105, 126] },
  ];
  kohlrauschSets.forEach(({ weak, strongA, strongB, strongS, shifts, base }) => {
    shifts.forEach((sh) => {
      const a = base[0] + sh;
      const b = base[1] + sh;
      const s = base[2] + sh;
      const ans = a + b - s;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `অসীম লঘুতায় ${strongA}, ${strongB} এবং ${strongS}-এর মোলার পরিবাহিতা যথাক্রমে ${toBnDigits(a)}, ${toBnDigits(b)} এবং ${toBnDigits(s)} S·cm²·mol⁻¹ হলে কোলরাশের সূত্রানুসারে ${weak}-এর Λ°_m কত?`,
          correct: `${toBnDigits(ans)} S·cm²·mol⁻¹`,
          distractors: distinctNums(
            ans,
            [a + b + s, Math.abs(a - b + s), ans + 40, Math.max(10, ans - 40)],
            (v) => `${toBnDigits(Math.round(v))} S·cm²·mol⁻¹`,
            20
          ),
          explanation: `কোলরাশের সূত্র Λ°(${weak}) = Λ°(${strongA}) + Λ°(${strongB}) - Λ°(${strongS}) = ${toBnDigits(a)} + ${toBnDigits(b)} - ${toBnDigits(s)} = ${toBnDigits(ans)} S·cm²·mol⁻¹।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · কোলরাশের সূত্র',
        })
      );
    });
  });

  return list;
}
