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

export function buildPhys2StructuredAB(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sab_${String(seq++).padStart(4, '0')}`;

  // 1. Critical Angle & Snell's Law Refraction Grid (8 mu × 2 + 5 mu × 5 i = ~100 MCQs -> let's do 6 mu × 6 i × 2 + critical 12 × 3 = 108 MCQs)
  const mediaMu = [
    { name: 'পানি', mu: 1.33 },
    { name: 'অ্যালকোহল', mu: 1.36 },
    { name: 'কাচ (ক্রাউন)', mu: 1.5 },
    { name: 'ফ্লিন্ট কাচ', mu: 1.62 },
    { name: 'কার্বন ডাই-সালফাইড', mu: 1.65 },
    { name: 'হীরা', mu: 2.42 },
  ];
  const incAngles = [20, 30, 37, 45, 53, 60];
  mediaMu.forEach((m) => {
    const critDeg = Number(((Math.asin(1 / m.mu) * 180) / Math.PI).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${m.name}-এর প্রতিসরণাঙ্ক ${fmtNum(m.mu, 2)} হলে বায়ুর সাপেক্ষে ঐ মাধ্যমের সংকট কোণ (Critical Angle) প্রায় কত ডিগ্রি?`,
        correct: `${fmtNum(critDeg, 1)}°`,
        distractors: distinctNums(critDeg, [90 - critDeg, critDeg + 12, Math.max(5, critDeg - 10), critDeg * 1.4], (n) => `${fmtNum(n, 1)}°`, 6),
        explanation: `সংকট কোণ θ_c = sin⁻¹(1/μ) = sin⁻¹(১ / ${fmtNum(m.mu, 2)}) ≈ ${fmtNum(critDeg, 1)}°।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সংকট কোণ ও পূর্ণ অভ্যন্তরীণ প্রতিফলন',
      })
    );
    incAngles.forEach((inc) => {
      const sinR = Math.sin((inc * Math.PI) / 180) / m.mu;
      const refDeg = Number(((Math.asin(sinR) * 180) / Math.PI).toFixed(1));
      const speedRatio = Number((3e8 / m.mu / 1e8).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `বায়ু থেকে ${toBnDigits(inc)}° আপতন কোণে একটি আলোক রশ্মি ${m.name} (μ = ${fmtNum(m.mu, 2)}) মাধ্যমে প্রবেশ করলে প্রতিসরণ কোণ প্রায় কত ডিগ্রি হবে?`,
          correct: `${fmtNum(refDeg, 1)}°`,
          distractors: distinctNums(refDeg, [inc, refDeg + 11.5, Math.max(3, refDeg - 7.5), 90 - refDeg], (n) => `${fmtNum(n, 1)}°`, 5),
          explanation: `স্নেলের সূত্র sin i / sin r = μ ⇒ sin r = sin${toBnDigits(inc)}° / ${fmtNum(m.mu, 2)} ⇒ r ≈ ${fmtNum(refDeg, 1)}° (আলোর বেগ ${fmtNum(speedRatio, 2)}×১০⁸ m/s)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · স্নেলের সূত্র',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `বায়ুতে যে আলোক রশ্মি ${toBnDigits(inc)}° কোণে আপতিত হয়ে ${m.name}-এ (μ = ${fmtNum(m.mu, 2)}) প্রবেশ করে, তার মোট বিচ্যুতি কোণ (i - r) প্রায় কত ডিগ্রি?`,
          correct: `${fmtNum(inc - refDeg, 1)}°`,
          distractors: distinctNums(inc - refDeg, [refDeg, inc, (inc - refDeg) + 9, Math.max(2, (inc - refDeg) * 0.5)], (n) => `${fmtNum(n, 1)}°`, 4),
          explanation: `প্রতিসরণ কোণ r ≈ ${fmtNum(refDeg, 1)}°; তাই বিচ্যুতি δ = i - r = ${toBnDigits(inc)}° - ${fmtNum(refDeg, 1)}° = ${fmtNum(inc - refDeg, 1)}°।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · আলোর প্রতিসরণ ও বিচ্যুতি',
        })
      );
    });
  });

  // 2. Prism Minimum Deviation & Thin Prism Deviation Grid (6 A × 5 mu × 2 = 60 + 50 = 110 MCQs)
  const prismAngles = [4, 6, 8, 10, 30, 60];
  const prismMus = [1.4, 1.5, 1.55, 1.6, 1.65];
  prismAngles.forEach((A) => {
    prismMus.forEach((mu) => {
      if (A <= 10) {
        const devThin = Number(((mu - 1) * A).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(A)}° প্রিজম কোণবিশিষ্ট একটি সরু প্রিজমের উপাদানের প্রতিসরণাঙ্ক ${fmtNum(mu, 2)} হলে আলোক রশ্মির ন্যূনতম বিচ্যুতি কোণ কত ডিগ্রি?`,
            correct: `${fmtNum(devThin, 2)}°`,
            distractors: distinctNums(devThin, [A * mu, Number(((mu + 1) * A).toFixed(2)), devThin * 2, devThin + 2.5], (n) => `${fmtNum(n, 2)}°`, 1.5),
            explanation: `সরু প্রিজমের ক্ষেত্রে বিচ্যুতি δ = (μ - 1)A = (${fmtNum(mu, 2)} - ১) × ${toBnDigits(A)}° = ${fmtNum(devThin, 2)}°।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সরু প্রিজমের বিচ্যুতি',
          })
        );
      } else {
        // Exact formula: sin((A + dm)/2) = mu * sin(A/2)
        const val = mu * Math.sin(((A / 2) * Math.PI) / 180);
        if (val < 1) {
          const halfSum = (Math.asin(val) * 180) / Math.PI;
          const dm = Number((2 * halfSum - A).toFixed(1));
          const iInc = Number(halfSum.toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch6_geo_optics',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'medical',
              question: `${toBnDigits(A)}° প্রতিসারক কোণবিশিষ্ট প্রিজমের প্রতিসরণাঙ্ক ${fmtNum(mu, 2)} হলে ন্যূনতম বিচ্যুতি কোণ (δ_m) প্রায় কত ডিগ্রি?`,
              correct: `${fmtNum(dm, 1)}°`,
              distractors: distinctNums(dm, [iInc, dm + 10, Math.max(3, dm - 8), (mu - 1) * A], (n) => `${fmtNum(n, 1)}°`, 6),
              explanation: `μ = sin((A + δ_m)/2) / sin(A/2) ⇒ (A + δ_m)/2 ≈ ${fmtNum(halfSum, 1)}° ⇒ δ_m ≈ ${fmtNum(dm, 1)}°।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · প্রিজমের ন্যূনতম বিচ্যুতি',
            }),
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch6_geo_optics',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'dental',
              question: `${toBnDigits(A)}° প্রিজম কোণ ও ${fmtNum(mu, 2)} প্রতিসরণাঙ্কবিশিষ্ট প্রিজমে ন্যূনতম বিচ্যুতি অবস্থায় আপতন কোণ (i₁) কত ডিগ্রি হয়?`,
              correct: `${fmtNum(iInc, 1)}°`,
              distractors: distinctNums(iInc, [dm, A / 2, iInc + 12, Math.max(5, iInc - 9)], (n) => `${fmtNum(n, 1)}°`, 7),
              explanation: `ন্যূনতম বিচ্যুতির অবস্থানে i₁ = (A + δ_m)/2 ≈ ${fmtNum(iInc, 1)}°।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · প্রিজম সূত্র',
            })
          );
        }
      }
    });
  });

  // 3. Lens Combination Power & Eye Myopia/Hypermetropia Spectacle Power (6 P1 × 5 P2 × 2 + 10 farPts × 4 + 10 nearPts × 4 = 140 MCQs)
  const p1Vals = [2, 3, 4, 5, 6, 8];
  const p2Vals = [-1, -2, -3, 1.5, 2.5];
  p1Vals.forEach((p1) => {
    p2Vals.forEach((p2) => {
      const pEq = Number((p1 + p2).toFixed(2));
      if (pEq === 0) return;
      const fEqCm = Number((100 / pEq).toFixed(1));
      const p2Sign = p2 >= 0 ? `+${fmtNum(p2, 1)}` : `-${fmtNum(Math.abs(p2), 1)}`;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `+${toBnDigits(p1)} D এবং ${p2Sign} D ক্ষমতার দুটি পাতলা লেন্সকে পরস্পরের সংস্পর্শে স্থাপন করলে তুল্য লেন্সের ফোকাস দূরত্ব কত cm হবে?`,
          correct: `${fmtNum(fEqCm, 1)} cm`,
          distractors: distinctNums(fEqCm, [Number((100 / p1).toFixed(1)), fEqCm * 2, Number((fEqCm / 2).toFixed(1)), fEqCm + 12], (n) => `${fmtNum(n, 1)} cm`, 8),
          explanation: `তুল্য ক্ষমতা P = P₁ + P₂ = ${fmtNum(pEq, 2)} D; ফোকাস দূরত্ব f = ১০০ / P = ${fmtNum(fEqCm, 1)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্সের সমবায়',
        })
      );
    });
  });

  const myopiaFarM = [0.5, 0.8, 1.0, 1.25, 1.5, 2.0, 2.5, 4.0, 5.0, 10.0];
  myopiaFarM.forEach((dFar) => {
    const pMyopia = Number((1 / dFar).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হ্রস্বদৃষ্টি (Myopia) ত্রুটিসম্পন্ন একজন ব্যক্তি ${fmtNum(dFar, 2)} m-এর বেশি দূরের বস্তু স্পষ্ট দেখতে পান না। অসীম দূরের বস্তু দেখার জন্য কত ক্ষমতার অবতল লেন্স প্রয়োজন?`,
        correct: `-${fmtNum(pMyopia, 2)} D`,
        distractors: [
          `+${fmtNum(pMyopia, 2)} D`,
          `-${fmtNum(pMyopia * 2, 2)} D`,
          `-${fmtNum(Math.max(0.1, pMyopia * 0.5), 2)} D`,
        ],
        explanation: `অবতল লেন্সের ফোকাস দূরত্ব f = -d_far = -${fmtNum(dFar, 2)} m; তাই ক্ষমতা P = 1/f = -${fmtNum(pMyopia, 2)} D।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · চোখের হ্রস্বদৃষ্টি ত্রুটি',
      })
    );
  });

  const hyperNearCm = [40, 50, 60, 75, 80, 100, 120, 150];
  const stdNearCm = 25;
  hyperNearCm.forEach((dNear) => {
    // 1/f = 1/0.25 - 1/(dNear/100) => P = 4 - 100/dNear
    const pHyp = Number((100 / stdNearCm - 100 / dNear).toFixed(2));
    const fHypCm = Number((100 / pHyp).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `দীর্ঘদৃষ্টি (Hypermetropia) ত্রুটিগ্রস্ত একটি চোখের নিকটবিন্দু ${toBnDigits(dNear)} cm। ২৫ cm দূরত্বে বই পড়তে হলে কত ক্ষমতার উত্তল লেন্স ব্যবহার করতে হবে?`,
        correct: `+${fmtNum(pHyp, 2)} D`,
        distractors: [
          `-${fmtNum(pHyp, 2)} D`,
          `+${fmtNum(100 / dNear, 2)} D`,
          `+${fmtNum(pHyp + 1.5, 2)} D`,
        ],
        explanation: `P = (১/০.২৫) - (১/${fmtNum(dNear / 100, 2)}) = +${fmtNum(pHyp, 2)} D (f = ${fmtNum(fHypCm, 1)} cm)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · চোখের দীর্ঘদৃষ্টি ত্রুটি',
      })
    );
  });

  // 4. Astronomical Telescope Magnification & Tube Length (6 fo × 5 fe × 2 = 60 + 20 = 80 MCQs)
  const telFo = [50, 60, 80, 100, 120, 150]; // cm
  const telFe = [2, 2.5, 4, 5, 10]; // cm
  telFo.forEach((fo) => {
    telFe.forEach((fe) => {
      const mag = Number((fo / fe).toFixed(1));
      const len = fo + fe;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি নভোদূরবীক্ষণ যন্ত্রের অভিলক্ষ্য ও অভিনেত্রের ফোকাস দূরত্ব যথাক্রমে ${toBnDigits(fo)} cm এবং ${fmtNum(fe, 1)} cm হলে অসীম ফোকাসিংয়ে বিবর্ধন ক্ষমতা (M) ও নলের দৈর্ঘ্য (L) কত?`,
          correct: `M = ${fmtNum(mag, 1)}, L = ${fmtNum(len, 1)} cm`,
          distractors: [
            `M = ${fmtNum(mag * 2, 1)}, L = ${fmtNum(fo - fe, 1)} cm`,
            `M = ${fmtNum(len / 10, 1)}, L = ${fmtNum(fo * 2, 1)} cm`,
            `M = ${fmtNum(Math.max(2, mag - 5), 1)}, L = ${fmtNum(len + 10, 1)} cm`,
          ],
          explanation: `অসীম ফোকাসিংয়ে বিবর্ধন M = f_o / f_e = ${fmtNum(mag, 1)} এবং যন্ত্রের দৈর্ঘ্য L = f_o + f_e = ${fmtNum(len, 1)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নভোদূরবীক্ষণ যন্ত্র',
        })
      );
    });
  });

  // 5. Physical Optics: Path-Phase Difference, Coherent Resultant Intensity, Malus Law, YDSE Fringe Position (~420 MCQs)
  // 5a. Path diff -> Phase diff (6 lambdas × 6 fractions × 2 = 72 MCQs)
  const waveLambdas = [400, 500, 540, 600, 640, 720]; // nm
  const pathFracs = [0.25, 0.5, 0.75, 1.0, 1.5, 2.0]; // multiples of lambda
  waveLambdas.forEach((lam) => {
    pathFracs.forEach((k) => {
      const dxNm = Math.round(k * lam);
      const phiPi = Number((2 * k).toFixed(2));
      const phiDeg = Math.round(360 * k);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(lam)} nm তরঙ্গদৈর্ঘ্যের দুটি সুসংগত তরঙ্গের মধ্যে পথ পার্থক্য ${toBnDigits(dxNm)} nm হলে এদের দশা পার্থক্য (Phase Difference) কত রেডিয়ান?`,
          correct: `${fmtNum(phiPi, 2)}π rad`,
          distractors: [
            `${fmtNum(phiPi * 2, 2)}π rad`,
            `${fmtNum(phiPi * 0.5, 2)}π rad`,
            `${fmtNum(phiPi + 1, 2)}π rad`,
          ],
          explanation: `দশা পার্থক্য Δφ = (2π / λ) × Δx = (2π × ${toBnDigits(dxNm)}) / ${toBnDigits(lam)} = ${fmtNum(phiPi, 2)}π rad (বা ${toBnDigits(phiDeg)}°)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · দশা ও পথ পার্থক্য',
        })
      );
    });
  });

  // 5b. Coherent Resultant Intensity I = I1 + I2 + 2*sqrt(I1*I2)*cos(phi) (5 I1 × 4 I2 × 4 angles = 80 MCQs)
  const intI1 = [1, 4, 9, 16, 25];
  const intI2 = [1, 4, 9, 16];
  const phaseDegs = [0, 60, 90, 180];
  intI1.forEach((i1) => {
    intI2.forEach((i2) => {
      phaseDegs.forEach((deg) => {
        const resI = Number((i1 + i2 + 2 * Math.sqrt(i1 * i2) * Math.cos((deg * Math.PI) / 180)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch7_physical_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(i1)} ও ${toBnDigits(i2)} একক তীব্রতার দুটি সুসংগত আলোক তরঙ্গ ${toBnDigits(deg)}° দশা পার্থক্যে উপরিপাতিত হলে লব্ধি তীব্রতা কত একক হবে?`,
            correct: `${fmtNum(resI, 1)} একক`,
            distractors: distinctNums(resI, [i1 + i2, resI + 6, Math.max(0.5, resI - 4), (Math.sqrt(i1) + Math.sqrt(i2)) ** 2], (n) => `${fmtNum(n, 1)} একক`, 3),
            explanation: `লব্ধি তীব্রতা I = I₁ + I₂ + 2√(I₁I₂)cos(${toBnDigits(deg)}°) = ${fmtNum(resI, 1)} একক।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · আলোর ব্যতিচার ও লব্ধি তীব্রতা',
          })
        );
      });
    });
  });

  // 5c. Malus' Law I = I0 cos^2(θ) (6 I0 × 5 angles × 2 = 60 MCQs)
  const malusI0 = [40, 80, 100, 120, 160, 200];
  const malusAngles = [30, 45, 60, 37, 53];
  malusI0.forEach((I0) => {
    malusAngles.forEach((deg) => {
      const cosV = Math.cos((deg * Math.PI) / 180);
      const Iout = Number((I0 * cosV * cosV).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(I0)} W/m² তীব্রতার একটি সমবর্তিত আলো বিশ্লেষকের (Analyzer) সাথে ${toBnDigits(deg)}° কোণে আপতিত হলে নির্গত আলোর তীব্রতা প্রায় কত W/m² হবে?`,
          correct: `${fmtNum(Iout, 1)} W/m²`,
          distractors: distinctNums(Iout, [Number((I0 * cosV).toFixed(1)), I0 / 2, Iout + 18, Math.max(2, Iout - 12)], (n) => `${fmtNum(n, 1)} W/m²`, 9),
          explanation: `ম্যালাসের সূত্র I = I₀ cos²θ = ${toBnDigits(I0)} × cos²(${toBnDigits(deg)}°) ≈ ${fmtNum(Iout, 1)} W/m²।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ম্যালাসের সূত্র',
        })
      );
    });
  });

  // 5d. YDSE nth Bright/Dark Fringe Position x_n = n*λ*D/d & (2n-1)*λ*D/(2d) (4 λ × 3 D × 3 d × 4 orders × 2 = 288 MCQs)
  const ydseLam = [500, 600, 650]; // nm
  const ydseD = [1.0, 1.5, 2.0]; // m
  const ydseSep = [0.5, 1.0, 2.0]; // mm
  const fringeOrders = [2, 3, 4, 5];
  ydseLam.forEach((lamNm) => {
    ydseD.forEach((D) => {
      ydseSep.forEach((dmm) => {
        const betaMm = ((lamNm * 1e-9 * D) / (dmm * 1e-3)) * 1000; // fringe width in mm
        fringeOrders.forEach((n) => {
          const xBright = Number((n * betaMm).toFixed(2));
          const xDark = Number(((n - 0.5) * betaMm).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch7_physical_optics',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'medical',
              question: `ইয়ং-এর দ্বি-চির পরীক্ষায় চির দুটির ব্যবধান ${fmtNum(dmm, 1)} mm, পর্দার দূরত্ব ${fmtNum(D, 1)} m এবং আলোর তরঙ্গদৈর্ঘ্য ${toBnDigits(lamNm)} nm হলে কেন্দ্রীয় উজ্জ্বল ডোরা থেকে ${toBnDigits(n)}-তম উজ্জ্বল ডোরার দূরত্ব কত mm?`,
              correct: `${fmtNum(xBright, 2)} mm`,
              distractors: distinctNums(xBright, [xDark, Number((betaMm).toFixed(2)), xBright * 2, xBright + 1.5], (v) => `${fmtNum(v, 2)} mm`, 0.9),
              explanation: `n-তম উজ্জ্বল ডোরার দূরত্ব x_n = nλD/d = ${toBnDigits(n)} × ${fmtNum(betaMm, 2)} = ${fmtNum(xBright, 2)} mm।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ইয়ং-এর দ্বি-চির ডোরার অবস্থান',
            }),
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch7_physical_optics',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'dental',
              question: `চির ব্যবধান ${fmtNum(dmm, 1)} mm ও পর্দার দূরত্ব ${fmtNum(D, 1)} m হলে ${toBnDigits(lamNm)} nm আলোতে কেন্দ্রীয় উজ্জ্বল ডোরা থেকে ${toBnDigits(n)}-তম অন্ধকার (অবম) ডোরার দূরত্ব কত mm?`,
              correct: `${fmtNum(xDark, 2)} mm`,
              distractors: distinctNums(xDark, [xBright, Number(((n + 0.5) * betaMm).toFixed(2)), xDark * 2, xDark + 1.2], (v) => `${fmtNum(v, 2)} mm`, 0.7),
              explanation: `n-তম অবম ডোরার দূরত্ব x_n' = (n - ½)(λD/d) = ${fmtNum(n - 0.5, 1)} × ${fmtNum(betaMm, 2)} = ${fmtNum(xDark, 2)} mm।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · অন্ধকার ডোরার অবস্থান',
            })
          );
        });
      });
    });
  });

  return list;
}
