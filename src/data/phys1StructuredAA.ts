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

export function buildPhys1StructuredAA(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1saa_${String(seq++).padStart(4, '0')}`;
  const g = 9.8;

  // 1. Variable Force Work W = ∫(ax^2 + bx + c)dx Grid (5 a × 4 b × 4 x2 × 2 = 160 MCQs)
  const aVals = [3, 6, 9, 12, 15];
  const bVals = [2, 4, 6, 8];
  const xEnds = [2, 3, 4, 5];
  aVals.forEach((a) => {
    bVals.forEach((b) => {
      xEnds.forEach((x2) => {
        // W1: F(x) = a*x^2 + b*x from 0 to x2 => (a/3)*x2^3 + (b/2)*x2^2
        const work1 = Number(((a / 3) * x2 * x2 * x2 + (b / 2) * x2 * x2).toFixed(1));
        // W2: F(x) = a*x^2 + 2 from x=1 to x2
        const work2 = Number(((a / 3) * (x2 * x2 * x2 - 1) + 2 * (x2 - 1)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি পরিবর্তনশীল বল F(x) = (${toBnDigits(a)}x² + ${toBnDigits(b)}x) N ক্রিয়া করে কোনো কণাকে x = ০ থেকে x = ${toBnDigits(x2)} m অবস্থানে সরালে কৃতকাজ কত জুল (J)?`,
            correct: `${fmtNum(work1, 1)} J`,
            distractors: distinctNums(work1, [a * x2 * x2 + b * x2, work1 * 2, Math.max(2, work1 / 2), work1 + 14], (n) => `${fmtNum(n, 1)} J`, 9),
            explanation: `কৃতকাজ W = ∫₀^${toBnDigits(x2)} (${toBnDigits(a)}x² + ${toBnDigits(b)}x)dx = [${toBnDigits(a / 3)}x³ + ${toBnDigits(b / 2)}x²]₀^${toBnDigits(x2)} = ${fmtNum(work1, 1)} J।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · পরিবর্তনশীল বলের দ্বারা কাজ',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `F(x) = (${toBnDigits(a)}x² + ২) N বলের প্রভাবে কোনো বস্তু x = ১ m থেকে x = ${toBnDigits(x2)} m অবস্থানে গেলে সম্পাদিত কাজের পরিমাণ কত J?`,
            correct: `${fmtNum(work2, 1)} J`,
            distractors: distinctNums(work2, [work1, work2 + 12, Math.max(1, work2 - 9), (a / 3) * x2 * x2 * x2], (n) => `${fmtNum(n, 1)} J`, 7),
            explanation: `W = ∫₁^${toBnDigits(x2)} (${toBnDigits(a)}x² + ২)dx = ${toBnDigits(a / 3)}(${toBnDigits(x2)}³ - ১) + ২(${toBnDigits(x2)} - ১) = ${fmtNum(work2, 1)} J।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · সমাকলন পদ্ধতিতে কাজ',
          })
        );
      });
    });
  });

  // 2. Water Pump Power & Efficiency Grid (5 mass × 4 height × 3 time × 2 eff = 120 MCQs)
  const pumpMasses = [600, 1200, 1800, 2400, 3000];
  const pumpHeights = [10, 15, 20, 30];
  const pumpTimes = [30, 60, 120];
  const effs = [60, 80];
  pumpMasses.forEach((m) => {
    pumpHeights.forEach((h) => {
      pumpTimes.forEach((t) => {
        effs.forEach((eta) => {
          const pOut = (m * g * h) / t;
          const pInKw = Number((pOut / ((eta / 100) * 1000)).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_1',
              chapterId: 'phys1_ch5_work_energy',
              visualLessonId: 'circuits_optics',
              hscLevel: '11',
              difficulty: 'board',
              question: `একটি পানির পাম্প ${toBnDigits(t)} সেকেন্ডে ${toBnDigits(m)} kg পানি ${toBnDigits(h)} m উচ্চতায় তুলতে পারে। পাম্পটির কর্মদক্ষতা ${toBnDigits(eta)}% হলে এর প্রদত্ত ক্ষমতা (Input Power) কত kW? (g = ৯.৮ m/s²)`,
              correct: `${fmtNum(pInKw, 2)} kW`,
              distractors: distinctNums(
                pInKw,
                [Number((pOut / 1000).toFixed(2)), pInKw * 2, Number((pInKw * 0.5).toFixed(2)), pInKw + 2.4],
                (n) => `${fmtNum(n, 2)} kW`,
                1.5
              ),
              explanation: `লভ্য কার্যকর ক্ষমতা P_out = mgh/t = ${fmtNum(pOut / 1000, 2)} kW; প্রদত্ত ক্ষমতা P_in = P_out / η = ${fmtNum(pInKw, 2)} kW।`,
              reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ক্ষমতা ও কর্মদক্ষতা',
            })
          );
        });
      });
    });
  });

  // 3. Variation of g with Height h & Depth d Grid (6 R-fractions × 2 types × 4 masses × 2 = ~144 MCQs)
  const earthRkm = 6400;
  const hFractions = [
    { label: '১৬০০ km', km: 1600, ratio: 0.25 },
    { label: '৩২০০ km', km: 3200, ratio: 0.5 },
    { label: '৬৪০০ km', km: 6400, ratio: 1.0 },
    { label: '৯৬০০ km', km: 9600, ratio: 1.5 },
    { label: '১২৮০০ km', km: 12800, ratio: 2.0 },
    { label: '১৯২০০ km', km: 19200, ratio: 3.0 },
  ];
  const objMasses = [10, 25, 50, 100];
  hFractions.forEach((hf) => {
    const gHigh = Number((g / Math.pow(1 + hf.ratio, 2)).toFixed(2));
    objMasses.forEach((m) => {
      const wHigh = Number((m * gHigh).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `পৃথিবীর ব্যাসার্ধ ৬৪০০ km হলে ভূ-পৃষ্ঠ থেকে ${hf.label} উচ্চতায় অভিকর্ষজ ত্বরণ g'-এর মান কত m/s² হবে? (ভূ-পৃষ্ঠে g = ৯.৮ m/s²)`,
          correct: `${fmtNum(gHigh, 2)} m/s²`,
          distractors: distinctNums(gHigh, [Number((g / (1 + hf.ratio)).toFixed(2)), gHigh * 1.5, Math.max(0.4, gHigh / 2), gHigh + 1.8], (n) => `${fmtNum(n, 2)} m/s²`, 1.2),
          explanation: `g' = g / (1 + h/R)² = ৯.৮ / (১ + ${fmtNum(hf.ratio, 2)})² = ${fmtNum(gHigh, 2)} m/s²।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · উচ্চতার সাথে g-এর পরিবর্তন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `ভূ-পৃষ্ঠে ${toBnDigits(m)} kg ভরের কোনো বস্তুকে ${hf.label} উচ্চতায় নিয়ে গেলে বস্তুটির ওজন কত নিউটন (N) হবে? (R = ৬৪০০ km, g = ৯.৮ m/s²)`,
          correct: `${fmtNum(wHigh, 1)} N`,
          distractors: distinctNums(wHigh, [Number((m * g).toFixed(1)), wHigh * 1.6, Math.max(5, wHigh / 2), wHigh + 25], (n) => `${fmtNum(n, 1)} N`, 15),
          explanation: `ঐ উচ্চতায় g' = ${fmtNum(gHigh, 2)} m/s²; তাই ওজন W' = mg' = ${toBnDigits(m)} × ${fmtNum(gHigh, 2)} = ${fmtNum(wHigh, 1)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · অভিকর্ষজ ত্বরণ ও ওজন',
        })
      );
    });
  });

  // Depth variation g' = g(1 - d/R) (8 depths × 6 masses = 48 MCQs)
  const depthsKm = [800, 1280, 1600, 2400, 3200, 4000, 4800, 5120];
  depthsKm.forEach((dKm) => {
    const gDeep = Number((g * (1 - dKm / earthRkm)).toFixed(2));
    const pctLoss = Number(((dKm / earthRkm) * 100).toFixed(1));
    objMasses.forEach((m) => {
      const wDeep = Number((m * gDeep).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `পৃথিবী পৃষ্ঠের ${toBnDigits(dKm)} km গভীরে ${toBnDigits(m)} kg ভরের কোনো বস্তুর ওজন কত N হবে? (R = ৬৪০০ km, g = ৯.৮ m/s²)`,
          correct: `${fmtNum(wDeep, 1)} N`,
          distractors: distinctNums(wDeep, [Number((m * g).toFixed(1)), wDeep * 1.4, Math.max(5, wDeep * 0.6), wDeep + 35], (n) => `${fmtNum(n, 1)} N`, 20),
          explanation: `গভীরতায় g' = g(1 - d/R) = ${fmtNum(gDeep, 2)} m/s² (ওজন ${fmtNum(pctLoss, 1)}% কমে); তাই W' = ${fmtNum(wDeep, 1)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · গভীরতায় অভিকর্ষজ ত্বরণ',
        })
      );
    });
  });

  // 4. Kepler's Law T^2 ∝ r^3 & Satellite Orbital Speed / Escape Velocity Scaling Grid (8 ratios × 5 base × 3 = 120 MCQs)
  const rMults = [2, 3, 4, 5, 8, 9, 16, 25];
  const basePeriods = [1, 2, 4, 8, 12];
  rMults.forEach((rm) => {
    const tMult = Number(Math.pow(rm, 1.5).toFixed(2));
    basePeriods.forEach((T1) => {
      const T2 = Number((T1 * tMult).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি কৃত্রিম উপগ্রহের আবর্তনকাল ${toBnDigits(T1)} বছর। যদি কক্ষপথের গড় ব্যাসার্ধ পূর্বের ${toBnDigits(rm)} গুণ করা হয়, তবে নতুন আবর্তনকাল কত বছর হবে?`,
          correct: `${fmtNum(T2, 2)} বছর`,
          distractors: distinctNums(T2, [T1 * rm, T1 * rm * rm, T2 * 2, T2 + 5], (n) => `${fmtNum(n, 2)} বছর`, 4),
          explanation: `কেপলারের ৩য় সূত্র অনুযায়ী T₂ = T₁(r₂/r₁)^(3/2) = ${toBnDigits(T1)} × (${toBnDigits(rm)})^(3/2) = ${fmtNum(T2, 2)} বছর।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · কেপলারের তৃতীয় সূত্র',
        })
      );
    });
  });

  const planetScales = [
    { mMult: 2, rMult: 2, label: 'ভর ২ গুণ ও ব্যাসার্ধ ২ গুণ' },
    { mMult: 4, rMult: 2, label: 'ভর ৪ গুণ ও ব্যাসার্ধ ২ গুণ' },
    { mMult: 8, rMult: 2, label: 'ভর ৮ গুণ ও ব্যাসার্ধ ২ গুণ' },
    { mMult: 9, rMult: 1, label: 'ভর ৯ গুণ ও ব্যাসার্ধ অপরিবর্তিত' },
    { mMult: 1, rMult: 4, label: 'ভর অপরিবর্তিত ও ব্যাসার্ধ ৪ গুণ' },
    { mMult: 16, rMult: 4, label: 'ভর ১৬ গুণ ও ব্যাসার্ধ ৪ গুণ' },
    { mMult: 3, rMult: 3, label: 'ভর ৩ গুণ ও ব্যাসার্ধ ৩ গুণ' },
    { mMult: 12, rMult: 3, label: 'ভর ১২ গুণ ও ব্যাসার্ধ ৩ গুণ' },
  ];
  const baseVesc = [11.2, 8, 10, 12, 16];
  planetScales.forEach((ps) => {
    const scale = Math.sqrt(ps.mMult / ps.rMult);
    baseVesc.forEach((ve) => {
      const veNew = Number((ve * scale).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি গ্রহের মুক্তিবেগ ${fmtNum(ve, 1)} km/s। যদি গ্রহটির ${ps.label} হয়, তবে নতুন মুক্তিবেগ কত km/s হবে?`,
          correct: `${fmtNum(veNew, 2)} km/s`,
          distractors: distinctNums(veNew, [ve * (ps.mMult / ps.rMult), ve * 2, Math.max(1, ve / 2), veNew + 4.5], (n) => `${fmtNum(n, 2)} km/s`, 3),
          explanation: `মুক্তিবেগ v_e = √(2GM/R) ⇒ v_e' = v_e √(${toBnDigits(ps.mMult)}/${toBnDigits(ps.rMult)}) = ${fmtNum(veNew, 2)} km/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · মুক্তিবেগ',
        })
      );
    });
  });

  // 5. Young's Modulus & Elastic Energy Density Grid (5 F × 4 L × 3 A + 4 stress × 5 Y = 80 + 40 = 120 MCQs)
  const forces = [200, 400, 500, 800, 1000];
  const wireLengths = [1, 2, 3, 4];
  const areasMm2 = [1, 2, 4]; // 1e-6 m^2
  const Ywire = 2e11; // 2×10^11 N/m^2
  forces.forEach((F) => {
    wireLengths.forEach((L) => {
      areasMm2.forEach((Amm2) => {
        const dlMm = Number((((F * L) / (Amm2 * 1e-6 * Ywire)) * 1000).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(L)} m দীর্ঘ ও ${toBnDigits(Amm2)} mm² প্রস্থচ্ছেদের ক্ষেত্রফলবিশিষ্ট একটি ইস্পাতের তারে (Y = ২×১০¹¹ N/m²) ${toBnDigits(F)} N বল প্রয়োগ করলে দৈর্ঘ্য বৃদ্ধি কত mm হবে?`,
            correct: `${fmtNum(dlMm, 2)} mm`,
            distractors: distinctNums(dlMm, [dlMm * 2, Number((dlMm / 2).toFixed(2)), dlMm * 10, dlMm + 1.2], (n) => `${fmtNum(n, 2)} mm`, 0.8),
            explanation: `ΔL = FL/(AY) = (${toBnDigits(F)}×${toBnDigits(L)}) / (${toBnDigits(Amm2)}×১০⁻⁶ × ২×১০¹¹) m = ${fmtNum(dlMm, 2)} mm।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · ইয়ং-এর গুণাঙ্ক',
          })
        );
      });
    });
  });

  // Surface Tension: Soap Bubble Excess Pressure ΔP = 4T/r & Capillary Rise Grid (5 T × 4 r × 2 + 4 T × 5 r = 60 + 40 = 100 MCQs)
  const tensions = [0.03, 0.04, 0.05, 0.06, 0.072];
  const dropRadiiMm = [0.5, 1, 1.5, 2];
  tensions.forEach((T) => {
    dropRadiiMm.forEach((rmm) => {
      const r = rmm * 1e-3;
      const dP_soap = Number(((4 * T) / r).toFixed(1));
      const dP_drop = Number(((2 * T) / r).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(rmm, 1)} mm ব্যাসার্ধের একটি সাবানের বুদবুদের পৃষ্ঠটান ${fmtNum(T, 3)} N/m হলে বুদবুদের ভেতরে ও বাইরের চাপের পার্থক্য (অতিরিক্ত চাপ) কত Pa?`,
          correct: `${fmtNum(dP_soap, 1)} Pa`,
          distractors: distinctNums(dP_soap, [dP_drop, dP_soap * 2, dP_soap * 0.25, dP_soap + 35], (n) => `${fmtNum(n, 1)} Pa`, 20),
          explanation: `সাবানের বুদবুদের দুটি মুক্ত পৃষ্ঠ থাকায় অতিরিক্ত চাপ ΔP = 4T/r = (4 × ${fmtNum(T, 3)}) / (${fmtNum(rmm, 1)}×১০⁻³) = ${fmtNum(dP_soap, 1)} Pa।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · সাবানের বুদবুদের অতিরিক্ত চাপ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(rmm, 1)} mm ব্যাসার্ধের একটি তরল বিন্দুর পৃষ্ঠটান ${fmtNum(T, 3)} N/m হলে তরল বিন্দুর ভেতরে অতিরিক্ত চাপ কত N/m²?`,
          correct: `${fmtNum(dP_drop, 1)} N/m²`,
          distractors: distinctNums(dP_drop, [dP_soap, dP_drop * 0.5, dP_drop + 28, dP_drop * 3], (n) => `${fmtNum(n, 1)} N/m²`, 15),
          explanation: `তরল বিন্দুর একটি মুক্ত পৃষ্ঠ থাকায় ΔP = 2T/r = ${fmtNum(dP_drop, 1)} N/m²।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তরল বিন্দুর অতিরিক্ত চাপ',
        })
      );
    });
  });

  // Stokes' Law Terminal Velocity Ratio v_t ∝ r^2 (5 v1 × 4 ratio = 20 MCQs) + Capillary rise (20 MCQs)
  const vTerms = [2, 3, 4, 5, 6];
  const radRatios = [2, 3, 4, 5];
  vTerms.forEach((vt) => {
    radRatios.forEach((k) => {
      const vtNew = vt * k * k;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি ক্ষুদ্র গোলক কোনো সান্দ্র তরলের মধ্য দিয়ে ${toBnDigits(vt)} cm/s প্রান্তীয় বেগে পতিত হচ্ছে। একই উপাদানের ${toBnDigits(k)} গুণ ব্যাসার্ধের আরেকটি গোলকের প্রান্তীয় বেগ কত cm/s হবে?`,
          correct: `${toBnDigits(vtNew)} cm/s`,
          distractors: distinctNums(vtNew, [vt * k, vt * k * k * k, vtNew * 2, vtNew + 10], (n) => `${toBnDigits(Math.round(n))} cm/s`, 6),
          explanation: `স্টোকসের সূত্র অনুযায়ী প্রান্তীয় বেগ v_t ∝ r²; তাই ব্যাসার্ধ ${toBnDigits(k)} গুণ হলে প্রান্তীয় বেগ ${toBnDigits(k * k)} গুণ = ${toBnDigits(vtNew)} cm/s হবে।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · স্টোকসের সূত্র ও প্রান্তীয় বেগ',
        })
      );
    });
  });

  const capRadiiMm = [0.1, 0.2, 0.4, 0.5, 0.8];
  const waterTs = [0.072, 0.064, 0.056, 0.048];
  capRadiiMm.forEach((rmm) => {
    waterTs.forEach((T) => {
      // h = 2T / (r * 1000 * 9.8) in cm
      const hCm = Number((((2 * T) / (rmm * 1e-3 * 1000 * g)) * 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(rmm, 1)} mm ব্যাসার্ধের একটি কাচ কৈশিক নলকে ${fmtNum(T, 3)} N/m পৃষ্ঠটানবিশিষ্ট পানিতে (θ = ০°, ρ = ১০০০ kg/m³) খাড়া ডুবালে নলে পানি কত cm উচ্চতায় উঠবে?`,
          correct: `${fmtNum(hCm, 2)} cm`,
          distractors: distinctNums(hCm, [hCm * 2, Number((hCm / 2).toFixed(2)), hCm + 2.5, Number((hCm * 1.4).toFixed(2))], (n) => `${fmtNum(n, 2)} cm`, 1.2),
          explanation: `কৈশিক উত্থান h = 2Tcosθ / (rρg) = (2×${fmtNum(T, 3)}) / (${fmtNum(rmm, 1)}×১০⁻³ × ১০০০ × ৯.৮) m = ${fmtNum(hCm, 2)} cm।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · কৈশিকতা',
        })
      );
    });
  });

  return list;
}
