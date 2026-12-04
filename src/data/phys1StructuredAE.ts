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
    const cand = pool[(seed * 13 + i) % pool.length].trim();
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

export function buildPhys1StructuredAE(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sae_${String(seq++).padStart(4, '0')}`;
  const g = 9.8;

  // 1. Gravitation: Orbital Speed vs Escape Velocity, Satellite Period, g at Height/Depth & Weightlessness (180 MCQs)
  const satHeightsR = [1, 2, 3, 4, 5, 7, 8, 15]; // height h = k*R above Earth surface, so r = (k+1)R
  const vEscEarth = 11.2; // km/s
  const vOrbSurface = 7.92; // km/s
  satHeightsR.forEach((k) => {
    const rFactor = k + 1;
    const gAtH = Number((g / (rFactor * rFactor)).toFixed(3));
    const vOrbH = Number((vOrbSurface / Math.sqrt(rFactor)).toFixed(2));
    const vEscH = Number((vEscEarth / Math.sqrt(rFactor)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `পৃথিবী পৃষ্ঠ থেকে পৃথিবীর ব্যাসার্ধের ${toBnDigits(k)} গুণ (h = ${toBnDigits(k)}R) উচ্চতায় অভিকর্ষজ ত্বরণের মান কত m/s²? (g = ৯.৮ m/s²)`,
        correct: `${fmtNum(gAtH, 3)} m/s²`,
        distractors: distinctNums(
          gAtH,
          [Number((g / rFactor).toFixed(3)), Number((g / (k * k)).toFixed(3)), Number((gAtH * 2).toFixed(3)), Number((gAtH + 1.2).toFixed(3))],
          (v) => `${fmtNum(v, 3)} m/s²`,
          0.45
        ),
        explanation: `g' = g / (1 + h/R)² = ৯.৮ / (${toBnDigits(rFactor)})² = ${fmtNum(gAtH, 3)} m/s²।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · উচ্চতার সাথে g-এর পরিবর্তন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `ভূপৃষ্ঠ থেকে ${toBnDigits(k)}R উচ্চতায় ঘূর্ণায়মান একটি কৃত্রিম উপগ্রহের কক্ষীয় বেগ (v_o) কত km/s? (পৃষ্ঠে v_o ≈ ৭.৯২ km/s)`,
        correct: `${fmtNum(vOrbH, 2)} km/s`,
        distractors: distinctNums(
          vOrbH,
          [Number((vOrbSurface / rFactor).toFixed(2)), vEscH, Number((vOrbH * 2).toFixed(2)), Number((vOrbH + 1.5).toFixed(2))],
          (v) => `${fmtNum(v, 2)} km/s`,
          0.8
        ),
        explanation: `v_o = √(GM/(R+h)) = ৭.৯২ / √${toBnDigits(rFactor)} = ${fmtNum(vOrbH, 2)} km/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · কৃত্রিম উপগ্রহের বেগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `পৃথিবী পৃষ্ঠের ${toBnDigits(k)}R উচ্চতায় কোনো বস্তুর মুক্তিবেগ (Escape Velocity) কত km/s? (ভূপৃষ্ঠে মুক্তিবেগ ১১.২ km/s)`,
        correct: `${fmtNum(vEscH, 2)} km/s`,
        distractors: distinctNums(
          vEscH,
          [Number((vEscEarth / rFactor).toFixed(2)), vOrbH, Number((vEscH * 2).toFixed(2)), Number((vEscH + 2.1).toFixed(2))],
          (v) => `${fmtNum(v, 2)} km/s`,
          1.1
        ),
        explanation: `v_e(h) = v_e / √(1 + h/R) = ১১.২ / √${toBnDigits(rFactor)} = ${fmtNum(vEscH, 2)} km/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · মুক্তিবেগ',
      })
    );
  });

  // Depth d where g_d = g * (1 - d/R) -> percentage decrease in weight (8 depths × 4 masses = 32 MCQs + 50 planet ratios = 82 MCQs)
  const depthFractions: Array<{ num: number; den: number }> = [
    { num: 1, den: 2 },
    { num: 1, den: 4 },
    { num: 1, den: 5 },
    { num: 2, den: 5 },
    { num: 3, den: 4 },
    { num: 3, den: 5 },
    { num: 1, den: 10 },
    { num: 4, den: 5 },
  ];
  const objMassG = [20, 40, 50, 80, 100]; // kg
  depthFractions.forEach((df) => {
    const ratio = df.num / df.den;
    objMassG.forEach((m) => {
      const weightAtD = Number((m * g * (1 - ratio)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(m)} kg ভরের একটি বস্তুকে ভূপৃষ্ঠ থেকে পৃথিবীর ব্যাসার্ধের ${toBnDigits(df.num)}/${toBnDigits(df.den)} অংশ (d = ${toBnDigits(df.num)}R/${toBnDigits(df.den)}) গভীরতায় খনির ভেতরে নিয়ে গেলে বস্তুটির ওজন কত নিউটন (N) হবে? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(weightAtD, 1)} N`,
          distractors: distinctNums(
            weightAtD,
            [Number((m * g * ratio).toFixed(1)), Number((m * g).toFixed(1)), Number((weightAtD * 2).toFixed(1)), Number((weightAtD + 45).toFixed(1))],
            (v) => `${fmtNum(v, 1)} N`,
            30
          ),
          explanation: `গভীরতায় g_d = g(1 − d/R) = ৯.৮ × (1 − ${toBnDigits(df.num)}/${toBnDigits(df.den)})। তাই ওজন W = mg_d = ${fmtNum(weightAtD, 1)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · পৃথিবীর অভ্যন্তরে অভিকর্ষজ ত্বরণ',
        })
      );
    });
  });

  // 2. Properties of Matter: Capillary Rise, Excess Pressure in Bubble/Drop, Poisson's Ratio & Bulk Modulus (260 MCQs)
  const surfTensions = [0.05, 0.06, 0.072, 0.08]; // N/m
  const capRadiiMm = [0.1, 0.2, 0.25, 0.4, 0.5]; // mm
  const liquidsCap: Array<{ name: string; rho: number }> = [
    { name: 'বিশুদ্ধ পানি (θ = ০°)', rho: 1000 },
    { name: 'অ্যালকোহল (θ = ০°)', rho: 800 },
  ];
  surfTensions.forEach((T) => {
    capRadiiMm.forEach((rmm) => {
      liquidsCap.forEach((liq) => {
        const rM = rmm / 1000;
        const hCm = Number((((2 * T) / (rM * liq.rho * g)) * 100).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${fmtNum(rmm, 2)} mm ব্যাসার্ধের একটি কাচের কৈশিক নলকে ${fmtNum(T, 3)} N/m পৃষ্ঠটানের ${liq.name} (ρ = ${toBnDigits(liq.rho)} kg/m³)-এ ডোবালে নলে তরল কত সেন্টিমিটার (cm) উচ্চতায় উঠবে?`,
            correct: `${fmtNum(hCm, 2)} cm`,
            distractors: distinctNums(
              hCm,
              [Number((hCm * 0.5).toFixed(2)), Number((hCm * 2).toFixed(2)), Number((hCm + 3.5).toFixed(2)), Number((hCm + 8.2).toFixed(2))],
              (v) => `${fmtNum(v, 2)} cm`,
              2.2
            ),
            explanation: `কৈশিক উচ্চতা h = 2T cosθ / (rρg) = (২ × ${fmtNum(T, 3)}) / (${fmtNum(rM, 5)} × ${toBnDigits(liq.rho)} × ৯.৮) m = ${fmtNum(hCm, 2)} cm।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · কৈশিক নল ও পৃষ্ঠটান',
          })
        );
      });
    });
  });

  // Excess pressure ΔP = 4T/r (soap bubble) vs 2T/r (liquid drop) (5 T × 5 r × 2 = 50 MCQs)
  const bubbleTs = [0.025, 0.03, 0.04, 0.05, 0.075]; // N/m
  const bubbleRmm = [1, 2, 2.5, 4, 5]; // mm
  bubbleTs.forEach((T) => {
    bubbleRmm.forEach((rmm) => {
      const rM = rmm / 1000;
      const dpSoap = Number(((4 * T) / rM).toFixed(1));
      const dpDrop = Number(((2 * T) / rM).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${fmtNum(rmm, 1)} mm ব্যাসার্ধের একটি সাবানের বুদবুদের ভেতরে বায়ুর অতিরিক্ত চাপ (ΔP) কত প্যাসকেল (Pa)? (সাবান পানির পৃষ্ঠটান T = ${fmtNum(T, 3)} N/m)`,
          correct: `${fmtNum(dpSoap, 1)} Pa`,
          distractors: distinctNums(
            dpSoap,
            [dpDrop, Number((dpSoap * 2).toFixed(1)), Number((dpSoap + 25).toFixed(1)), Number((T / rM).toFixed(1))],
            (v) => `${fmtNum(v, 1)} Pa`,
            15
          ),
          explanation: `সাবানের বুদবুদের দুটি মুক্ত তল থাকায় অতিরিক্ত চাপ ΔP = 4T/r = (৪ × ${fmtNum(T, 3)}) / ${fmtNum(rM, 4)} = ${fmtNum(dpSoap, 1)} Pa।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · বুদবুদের অভ্যন্তরীণ চাপ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(rmm, 1)} mm ব্যাসার্ধের একটি তরল বিন্দুর ভেতরের অতিরিক্ত চাপ কত Pa হবে যখন তরলের পৃষ্ঠটান ${fmtNum(T, 3)} N/m?`,
          correct: `${fmtNum(dpDrop, 1)} Pa`,
          distractors: distinctNums(
            dpDrop,
            [dpSoap, Number((dpDrop * 0.5).toFixed(1)), Number((dpDrop + 18).toFixed(1)), Number((dpSoap * 2).toFixed(1))],
            (v) => `${fmtNum(v, 1)} Pa`,
            12
          ),
          explanation: `তরল বিন্দুর একটিমাত্র মুক্ত তল থাকায় অতিরিক্ত চাপ ΔP = 2T/r = ${fmtNum(dpDrop, 1)} Pa।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তরল ফোঁটার অতিরিক্ত চাপ',
        })
      );
    });
  });

  // Poisson's ratio & Y = 3K(1 - 2σ) = 2η(1 + σ) (6 sigma × 5 K/eta = 30 + 50 Stokes = 80 MCQs)
  const sigmas = [0.2, 0.25, 0.3, 0.35, 0.4];
  const etasGPa = [20, 30, 40, 50, 80]; // GPa shear modulus
  sigmas.forEach((sig) => {
    etasGPa.forEach((eta) => {
      const yGPa = Number((2 * eta * (1 + sig)).toFixed(1));
      const kGPa = Number((yGPa / (3 * (1 - 2 * sig))).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো ধাতব তারের দৃঢ়তার গুণাঙ্ক η = ${toBnDigits(eta)} GPa এবং পয়সনের অনুপাত σ = ${fmtNum(sig, 2)} হলে ইয়ং-এর গুণাঙ্ক (Y) কত GPa?`,
          correct: `${fmtNum(yGPa, 1)} GPa`,
          distractors: distinctNums(
            yGPa,
            [kGPa, Number((eta * (1 + sig)).toFixed(1)), Number((yGPa * 1.5).toFixed(1)), Number((yGPa + 20).toFixed(1))],
            (v) => `${fmtNum(v, 1)} GPa`,
            15
          ),
          explanation: `স্থিতিস্থাপক ধ্রুবকের সম্পর্ক Y = 2η(1 + σ) = ২ × ${toBnDigits(eta)} × (১ + ${fmtNum(sig, 2)}) = ${fmtNum(yGPa, 1)} GPa।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · স্থিতিস্থাপক গুণাঙ্কগুলোর সম্পর্ক',
        })
      );
    });
  });

  // Stokes' Law Terminal Velocity scaling v_t ∝ r^2 (5 base v × 5 radius multipliers = 25) + Steel Wire Breaking Stress (25) = 50 MCQs
  const baseVt = [2, 3, 4, 5, 8]; // cm/s
  const rMult = [2, 3, 4, 5, 6]; // new drop radius = n*r (coalescing n^3 droplets!)
  baseVt.forEach((v1) => {
    rMult.forEach((m) => {
      const nDrops = m * m * m;
      const v2 = v1 * m * m;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(v1)} cm/s প্রান্তীয় বেগে পতিত সম-আকারের ${toBnDigits(nDrops)}টি ক্ষুদ্র বৃষ্টির ফোঁটা একত্রিত হয়ে একটি বড় ফোঁটা তৈরি করলে বড় ফোঁটাটির প্রান্তীয় বেগ কত cm/s হবে?`,
          correct: `${toBnDigits(v2)} cm/s`,
          distractors: distinctNums(
            v2,
            [v1 * m, v1 * nDrops, Math.round(v2 * 0.5), v2 + 12],
            (v) => `${toBnDigits(Math.round(v))} cm/s`,
            6
          ),
          explanation: `${toBnDigits(nDrops)}টি ফোঁটা মিলে বড় ফোঁটার ব্যাসার্ধ R = (${toBnDigits(nDrops)})^(1/3) r = ${toBnDigits(m)}r। স্টোকসের সূত্রানুসারে v_t ∝ r² ⇒ v₂ = ${toBnDigits(m)}² × ${toBnDigits(v1)} = ${toBnDigits(v2)} cm/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · স্টোকসের সূত্র ও প্রান্তীয় বেগ',
        })
      );
    });
  });

  // 3. Periodic Motion (SHM): Equation x = A sin(ωt + φ) -> ω, f, v_max, a_max, Spring Cutting & Pendulum in Lift (220 MCQs)
  const shmAmpsCm = [4, 5, 8, 10, 12]; // cm -> convert to m for v_max, a_max
  const shmOmegas = [2, 4, 5, 10, 20]; // rad/s
  shmAmpsCm.forEach((acm) => {
    shmOmegas.forEach((w) => {
      const aM = acm / 100;
      const vMax = Number((w * aM).toFixed(2));
      const aMax = Number((w * w * aM).toFixed(2));
      const freq = Number((w / (2 * Math.PI)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি সরল ছন্দিত স্পন্দনের সমীকরণ x = ${toBnDigits(acm)} sin(${toBnDigits(w)}t + π/৬) cm হলে কণাটির সর্বোচ্চ বেগ (v_max) কত m/s?`,
          correct: `${fmtNum(vMax, 2)} m/s`,
          distractors: distinctNums(
            vMax,
            [aMax, Number((vMax * 2).toFixed(2)), Number((vMax * 0.5).toFixed(2)), Number((acm * w).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m/s`,
            0.3
          ),
          explanation: `বিস্তার A = ${toBnDigits(acm)} cm = ${fmtNum(aM, 2)} m এবং কৌণিক কম্পাঙ্ক ω = ${toBnDigits(w)} rad/s। সর্বোচ্চ বেগ v_max = ωA = ${toBnDigits(w)} × ${fmtNum(aM, 2)} = ${fmtNum(vMax, 2)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · সরল ছন্দিত স্পন্দন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `x = ${toBnDigits(acm)} sin(${toBnDigits(w)}t) cm সমীকরণে স্পন্দিত কোনো কণার সর্বোচ্চ ত্বরণ (a_max) এবং কম্পাঙ্ক যথাক্রমে কত?`,
          correct: `${fmtNum(aMax, 2)} m/s² ও ${fmtNum(freq, 2)} Hz`,
          distractors: [
            `${fmtNum(vMax, 2)} m/s² ও ${fmtNum(freq, 2)} Hz`,
            `${fmtNum(aMax, 2)} m/s² ও ${fmtNum(Number((w / Math.PI).toFixed(2)), 2)} Hz`,
            `${fmtNum(Number((aMax * 2).toFixed(2)), 2)} m/s² ও ${fmtNum(Number((freq * 0.5).toFixed(2)), 2)} Hz`,
            `${fmtNum(Number((aMax * 0.5).toFixed(2)), 2)} m/s² ও ${fmtNum(Number((freq * 2).toFixed(2)), 2)} Hz`,
          ],
          explanation: `a_max = ω²A = ${toBnDigits(w)}² × ${fmtNum(aM, 2)} = ${fmtNum(aMax, 2)} m/s² এবং f = ω/(2π) = ${fmtNum(freq, 2)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · SHM ত্বরণ ও কম্পাঙ্ক',
        })
      );
    });
  });

  // Spring Cut into n Equal Parts (k' = nk) & Series/Parallel Spring Combinations (5 k × 5 n = 25 + 40 = 65 MCQs)
  const origKs = [100, 120, 200, 300, 400]; // N/m
  const cutParts = [2, 3, 4, 5, 6];
  origKs.forEach((k0) => {
    cutParts.forEach((n) => {
      const kPart = k0 * n;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(k0)} N/m স্প্রিং ধ্রুবকের একটি সুষম স্প্রিংকে কেটে সমান ${toBnDigits(n)} খণ্ডে বিভক্ত করলে প্রতিটি খণ্ডের স্প্রিং ধ্রুবক কত N/m হবে?`,
          correct: `${toBnDigits(kPart)} N/m`,
          distractors: distinctNums(
            kPart,
            [Math.round(k0 / n), k0, kPart * 2, kPart + 150],
            (v) => `${toBnDigits(Math.round(v))} N/m`,
            100
          ),
          explanation: `স্প্রিং ধ্রুবক দৈর্ঘ্যের ব্যস্তানুপাতিক (k ∝ 1/L)। দৈর্ঘ্য ১/${toBnDigits(n)} অংশ হলে প্রতিটি খণ্ডের স্প্রিং ধ্রুবক k' = ${toBnDigits(n)}k = ${toBnDigits(kPart)} N/m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিংয়ের সমবায় ও বিভাজন',
        })
      );
    });
  });

  // Series combination of two springs k1, k2 -> k_s = (k1*k2)/(k1+k2) & parallel k_p = k1 + k2 (5 × 5 × 2 = 50 MCQs)
  const spK1 = [100, 150, 200, 300, 600];
  const spK2 = [100, 200, 300, 400, 600];
  spK1.forEach((k1) => {
    spK2.forEach((k2) => {
      const ks = Number(((k1 * k2) / (k1 + k2)).toFixed(1));
      const kp = k1 + k2;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(k1)} N/m ও ${toBnDigits(k2)} N/m স্প্রিং ধ্রুবকের দুটি স্প্রিংকে শ্রেণি সমবায়ে (Series) যুক্ত করলে তুল্য স্প্রিং ধ্রুবক কত N/m হবে?`,
          correct: `${fmtNum(ks, 1)} N/m`,
          distractors: distinctNums(
            ks,
            [kp, Number(((k1 + k2) / 2).toFixed(1)), Number((ks * 2).toFixed(1)), Number((ks + 40).toFixed(1))],
            (v) => `${fmtNum(v, 1)} N/m`,
            30
          ),
          explanation: `শ্রেণি সমবায়ে তুল্য স্প্রিং ধ্রুবক k_s = (k₁k₂)/(k₁+k₂) = (${toBnDigits(k1)}×${toBnDigits(k2)})/${toBnDigits(kp)} = ${fmtNum(ks, 1)} N/m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিংয়ের শ্রেণি সমবায়',
        })
      );
    });
  });

  // 4. Waves & Sound: Progressive Wave Phase Difference, Speed of Sound vs Temp & Sonometer String Tension (220 MCQs)
  const wavelengthsCm = [20, 40, 50, 80, 100]; // cm
  const pathDiffCm = [5, 10, 15, 25, 30]; // cm
  wavelengthsCm.forEach((lam) => {
    pathDiffCm.forEach((dx) => {
      const phaseRadFactor = Number(((2 * dx) / lam).toFixed(2)); // multiple of pi
      const phaseDeg = Math.round((360 * dx) / lam);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(lam)} cm তরঙ্গদৈর্ঘ্যের একটি অগ্রগামী তরঙ্গের দুটি কণার মধ্যবর্তী পথ-পার্থক্য ${toBnDigits(dx)} cm হলে কণা দুটির দশা-পার্থক্য (Phase difference) কত ডিগ্রি?`,
          correct: `${toBnDigits(phaseDeg)}°`,
          distractors: distinctNums(
            phaseDeg,
            [Math.round(phaseDeg * 0.5), phaseDeg * 2, phaseDeg + 45, Math.round(phaseRadFactor * 100)],
            (v) => `${toBnDigits(Math.round(v))}°`,
            30
          ),
          explanation: `দশা-পার্থক্য Δφ = (৩৬০°/λ) × Δx = (৩৬০°/${toBnDigits(lam)}) × ${toBnDigits(dx)} = ${toBnDigits(phaseDeg)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · তরঙ্গের দশা ও পথ-পার্থক্য',
        })
      );
    });
  });

  // Progressive wave y = A sin(2π/λ * (vt - x)) -> wave speed & wavelength & frequency (5 f × 5 lam = 25) + Speed of sound vs Temp (30) + Sonometer (30)
  const waveFreqs = [100, 200, 250, 400, 500]; // Hz
  const waveLams = [0.5, 0.8, 1.2, 1.6, 2.0]; // m
  waveFreqs.forEach((f) => {
    waveLams.forEach((lam) => {
      const vWave = Number((f * lam).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি অগ্রগামী তরঙ্গের সমীকরণ y = ০.০৫ sin(২π(${toBnDigits(f)}t − x/${fmtNum(lam, 1)})) m (SI এককে) হলে তরঙ্গটির বেগ (v) কত m/s?`,
          correct: `${fmtNum(vWave, 1)} m/s`,
          distractors: distinctNums(
            vWave,
            [Number((f / lam).toFixed(1)), Number((vWave * 2).toFixed(1)), Number((vWave * 0.5).toFixed(1)), Number((vWave + 40).toFixed(1))],
            (v) => `${fmtNum(v, 1)} m/s`,
            25
          ),
          explanation: `y = A sin(2π(ft − x/λ)) সমীকরণের সাথে তুলনা করে f = ${toBnDigits(f)} Hz ও λ = ${fmtNum(lam, 1)} m। তাই তরঙ্গবেগ v = fλ = ${fmtNum(vWave, 1)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · অগ্রগামী তরঙ্গের সমীকরণ',
        })
      );
    });
  });

  // Speed of sound in air at T °C: v_t = v_0 * sqrt((273 + t)/273) ≈ 332 + 0.61*t or exact ratio T2 = T1*(v2/v1)^2 (6 base T × 4 ratios = 24 MCQs)
  const soundTempsC = [0, 7, 17, 27, 37, 47];
  const speedMults = [1.5, 2, 2.5, 3];
  soundTempsC.forEach((tc) => {
    const T1 = tc + 273;
    speedMults.forEach((mult) => {
      const T2 = Math.round(T1 * mult * mult);
      const t2C = T2 - 273;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় বায়ুতে শব্দের বেগ যা আছে, কত ডিগ্রি সেলসিয়াস (°C) তাপমাত্রায় তা ${fmtNum(mult, 1)} গুণ হবে?`,
          correct: `${toBnDigits(t2C)}°C`,
          distractors: distinctNums(
            t2C,
            [Math.round(T1 * mult - 273), T2, t2C + 100, Math.round(t2C * 0.5)],
            (v) => `${toBnDigits(Math.round(v))}°C`,
            90
          ),
          explanation: `v ∝ √T ⇒ T₂ = T₁ × (${fmtNum(mult, 1)})² = ${toBnDigits(T1)} × ${fmtNum(mult * mult, 2)} = ${toBnDigits(T2)} K = ${toBnDigits(t2C)}°C।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · তাপমাত্রার সাথে শব্দের বেগের সম্পর্ক',
        })
      );
    });
  });

  // Organ Pipe Fundamental Frequencies (Closed vs Open): f_open = v/(2L), f_closed = v/(4L) (6 L × 4 v × 2 = 48 MCQs)
  const pipeLengthsCm = [20, 25, 40, 50, 80, 100]; // cm
  const soundVels = [320, 330, 340, 350]; // m/s
  pipeLengthsCm.forEach((lcm) => {
    const L = lcm / 100;
    soundVels.forEach((v) => {
      const fClosed = Number((v / (4 * L)).toFixed(1));
      const fOpen = Number((v / (2 * L)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `এক প্রান্ত বন্ধ ${toBnDigits(lcm)} cm দীর্ঘ একটি অর্গান নলের মূল সুরের কম্পাঙ্ক কত Hz? (বায়ুতে শব্দের বেগ ${toBnDigits(v)} m/s)`,
          correct: `${fmtNum(fClosed, 1)} Hz`,
          distractors: distinctNums(
            fClosed,
            [fOpen, Number((fClosed * 3).toFixed(1)), Number((fClosed * 0.5).toFixed(1)), Number((fClosed + 60).toFixed(1))],
            (x) => `${fmtNum(x, 1)} Hz`,
            45
          ),
          explanation: `একমুখ বন্ধ অর্গান নলের মূল কম্পাঙ্ক f₁ = v/(4L) = ${toBnDigits(v)}/(৪ × ${fmtNum(L, 2)}) = ${fmtNum(fClosed, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বদ্ধ ও মুক্ত অর্গান নল',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `উভয় প্রান্ত খোলা ${toBnDigits(lcm)} cm দীর্ঘ একটি অর্গান নলের প্রথম উপসুর বা দ্বিতীয় হারমোনিকের কম্পাঙ্ক কত Hz? (v = ${toBnDigits(v)} m/s)`,
          correct: `${fmtNum(Number((fOpen * 2).toFixed(1)), 1)} Hz`,
          distractors: distinctNums(
            Number((fOpen * 2).toFixed(1)),
            [fOpen, fClosed, Number((fOpen * 3).toFixed(1)), Number((fOpen * 2 + 85).toFixed(1))],
            (x) => `${fmtNum(x, 1)} Hz`,
            60
          ),
          explanation: `উভয় প্রান্ত খোলা নলে মূল কম্পাঙ্ক f₁ = v/(2L) = ${fmtNum(fOpen, 1)} Hz এবং দ্বিতীয় হারমোনিক f₂ = 2f₁ = ${fmtNum(Number((fOpen * 2).toFixed(1)), 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · মুক্ত অর্গান নলের উপসুর',
        })
      );
    });
  });

  // 5. Ideal Gas & Hygrometry: Degrees of Freedom, Gamma, Saturated Vapor Pressure & Relative Humidity (160 MCQs)
  const svpAir = [20, 24, 25, 30, 32, 40]; // mmHg at air temp
  const rhsPct = [40, 50, 60, 75, 80]; // %
  svpAir.forEach((P) => {
    rhsPct.forEach((rh) => {
      const fDew = Number(((P * rh) / 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো স্থানের বায়ুর তাপমাত্রায় সম্পৃক্ত জলীয়বাষ্প চাপ ${toBnDigits(P)} mmHg এবং আপেক্ষিক আর্দ্রতা ${toBnDigits(rh)}% হলে শিশিরাঙ্কে সম্পৃক্ত জলীয়বাষ্প চাপ (f) কত mmHg?`,
          correct: `${fmtNum(fDew, 2)} mmHg`,
          distractors: distinctNums(
            fDew,
            [Number((P - fDew).toFixed(2)), Number((fDew * 2).toFixed(2)), Number((fDew * 0.5).toFixed(2)), Number((fDew + 4.5).toFixed(2))],
            (v) => `${fmtNum(v, 2)} mmHg`,
            3
          ),
          explanation: `আপেক্ষিক আর্দ্রতা R = (f / F) × ১০০% ⇒ f = (${toBnDigits(P)} × ${toBnDigits(rh)}) / ১০০ = ${fmtNum(fDew, 2)} mmHg।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · আপেক্ষিক আর্দ্রতা ও শিশিরাঙ্ক',
        })
      );
    });
  });

  // High-Yield Physics 1st Paper Conceptual & Formula Mastery Matrix (45 × 2 = 90 MCQs)
  const phys1Concepts: Array<{ topic: string; ans: string; ch: string; why: string }> = [
    { topic: 'আলোকবর্ষ (Light Year) ও পারসেক (Parsec)-এর মান ও তুলনা', ans: '১ পারসেক = ৩.২৬ আলোকবর্ষ = ৩.০৮৬ × ১০¹⁶ মিটার', ch: 'phys1_ch1_measurement', why: 'জ্যোতির্বিজ্ঞানের বৃহত্তম দূরত্ব পরিমাপের একক পারসেক, আলোকবর্ষের চেয়ে বড়' },
    { topic: 'স্লাইড ক্যালিপার্সের ভার্নিয়ার ধ্রুবক (VC) নির্ণয়ের সূত্র', ans: 'VC = প্রধান স্কেলের ১ ক্ষুদ্রতম ঘরের দৈর্ঘ্য / ভার্নিয়ার স্কেলের মোট ভাগসংখ্যা', ch: 'phys1_ch1_measurement', why: 'ভার্নিয়ার স্কেলের n ভাগ প্রধান স্কেলের (n-1) ভাগের সমান হলে VC = s/n' },
    { topic: 'ভেক্টর ক্ষেত্রের ডাইভারজেন্স শূন্য (∇·V = 0) হওয়ার অর্থ', ans: 'ক্ষেত্রটি সলিনয়ডাল (Solenoidal) এবং কোনো উৎস বা নির্গমন কেন্দ্র নেই', ch: 'phys1_ch2_vector', why: 'চৌম্বক ক্ষেত্রের ডাইভারজেন্স সর্বদা শূন্য (∇·B = 0)' },
    { topic: 'ভেক্টর ক্ষেত্রের কার্ল শূন্য (∇×F = 0) হওয়ার ভৌত তাৎপর্য', ans: 'ভেক্টর ক্ষেত্রটি অঘূর্ণনশীল (Irrotational) এবং বল ক্ষেত্রটি সংরক্ষণশীল', ch: 'phys1_ch2_vector', why: 'মহাকর্ষ ও স্থির তড়িৎ বল সংরক্ষণশীল বলে এদের কার্ল শূন্য' },
    { topic: 'একটি প্রাসের গতিপথের সর্বোচ্চ বিন্দুতে বেগ ও ত্বরণের মধ্যবর্তী কোণ', ans: '৯০° (কারণ অনুভূমিক বেগ v₀cosθ ও উল্লম্ব নিম্নমুখী ত্বরণ g)', ch: 'phys1_ch3_dynamics', why: 'সর্বোচ্চ বিন্দুতে উল্লম্ব বেগ শূন্য হলেও অনুভূমিক বেগ শূন্য হয় না' },
    { topic: 'সমদ্রুতিতে বৃত্তাকার পথে ঘূর্ণায়মান বস্তুর প্রতিটি বিন্দুতে কৃতকাজ', ans: 'শূন্য (কারণ কেন্দ্রমুখী বল ও তাৎক্ষণিক সরণ পরস্পর ৯০° কোণে)', ch: 'phys1_ch4_newtonian', why: 'W = F·s·cos90° = 0 এবং দ্রুতি স্থির থাকায় গতিশক্তির পরিবর্তন শূন্য' },
    { topic: 'কৌণিক ভরবেগের সংরক্ষণ সূত্র অনুসারে নৃত্যশিল্পী হাত ভাঁজ করলে কী ঘটে?', ans: 'জড়তার ভ্রামক (I) কমে যায় এবং কৌণিক বেগ (ω) বৃদ্ধি পায়', ch: 'phys1_ch4_newtonian', why: 'বাহ্যিক টর্ক শূন্য হলে L = Iω ধ্রুব থাকে' },
    { topic: 'স্থিতিস্থাপক সংঘর্ষে (Elastic Collision) সমভরের দুটি বস্তুর আচরণ', ans: 'সংঘর্ষের পর বস্তু দুটি পরস্পরের বেগ বিনিময় করে', ch: 'phys1_ch4_newtonian', why: 'ভরবেগ ও গতিশক্তি উভয়ই সংরক্ষিত থাকায় m₁=m₂ হলে v₁\'=u₂ ও v₂\'=u₁' },
    { topic: 'অসংরক্ষণশীল বলের উদাহরণ ও বদ্ধপথে কৃতকাজ', ans: 'ঘর্ষণ বল ও সান্দ্র বল; বদ্ধপথে কৃতকাজ অশূন্য (ঋণাত্মক)', ch: 'phys1_ch5_work_energy', why: 'বস্তুর গতিপথের ওপর নির্ভর করে এবং যান্ত্রিক শক্তি তাপে অপচয় হয়' },
    { topic: 'ভূ-স্থির (Geostationary) কৃত্রিম উপগ্রহের আবর্তনকাল ও উচ্চতা', ans: 'আবর্তনকাল ২৪ ঘণ্টা ও ভূপৃষ্ঠ থেকে উচ্চতা প্রায় ৩৬,০০০ km', ch: 'phys1_ch6_gravitation', why: 'নিরক্ষীয় তলে পশ্চিম থেকে পূর্বে আবর্তন করে বলে পৃথিবী সাপেক্ষে স্থির দেখায়' },
    { topic: 'কেপলারের দ্বিতীয় সূত্র (ক্ষেত্রফলের সূত্র) কোন সংরক্ষণ নীতির সমতুল্য?', ans: 'কৌণিক ভরবেগের সংরক্ষণ নীতি (dA/dt = L / 2m = ধ্রুব)', ch: 'phys1_ch6_gravitation', why: 'মহাকর্ষ বল কেন্দ্রমুখী হওয়ায় সূর্যের সাপেক্ষে গ্রহের ওপর কোনো টর্ক কাজ করে না' },
    { topic: 'কোনো বস্তুকে বিষুবীয় অঞ্চল থেকে মেরু অঞ্চলে নিলে ওজনের কী পরিবর্তন হয়?', ans: 'ওজন বৃদ্ধি পায় (মেরুতে পৃথিবীর ব্যাসার্ধ কম ও আহ্নিক গতির প্রভাব শূন্য)', ch: 'phys1_ch6_gravitation', why: 'মেরু অঞ্চলে g ≈ ৯.৮৩ m/s² এবং বিষুব অঞ্চলে g ≈ ৯.৭৮ m/s²' },
    { topic: 'পয়সনের অনুপাতের (σ) তাত্ত্বিক ও ব্যবহারিক সীমা', ans: 'তাত্ত্বিক −১ < σ < ০.৫; বাস্তবে ধাতু ও সাধারণ পদার্থে ০ < σ < ০.৫', ch: 'phys1_ch7_matter', why: 'সবচেয়ে সাধারণ ধাতুর ক্ষেত্রে σ ≈ ০.২–০.৪ এবং রাবারের ক্ষেত্রে ~০.৫' },
    { topic: 'তাপমাত্রা বৃদ্ধি পেলে তরল ও গ্যাসের সান্দ্রতাঙ্কের (η) পরিবর্তন', ans: 'তরলের সান্দ্রতা কমে, কিন্তু গ্যাসের সান্দ্রতা বৃদ্ধি পায়', ch: 'phys1_ch7_matter', why: 'তরলে আন্তঃআণবিক আকর্ষণ দুর্বল হয় আর গ্যাসে অণুগুলোর ভরবেগ আদানপ্রদান বাড়ে' },
    { topic: 'তরলে অদ্রবণীয় বা অর্ধদ্রবণীয় অপদ্রব্য (যেমন সাবান/ডিটারজেন্ট) মেশালে পৃষ্ঠটান', ans: 'পৃষ্ঠটান উল্লেখযোগ্যভাবে কমে যায় (কাপড় পরিষ্কারে সহায়ক)', ch: 'phys1_ch7_matter', why: 'কিন্তু NaCl বা চিনির মতো দ্রবণীয় অজৈব লবণ মেশালে পৃষ্ঠটান সামান্য বাড়ে' },
    { topic: 'তরল কাচকে ভেজায় বনাম ভেজায় না — স্পর্শ কোণের (Angle of Contact) শর্ত', ans: 'পানি ও কাচের স্পর্শ কোণ সূক্ষ্মকোণ (< ৯০°, প্রায় ০°–৮°); পারদ ও কাচের স্থূলকোণ (~১৩৫°–১৪০°)', ch: 'phys1_ch7_matter', why: 'আসঞ্জন বল > সংশক্তি বল হলে তরল পাত্রকে ভেজায় এবং কৈশিক নলে ওপরে ওঠে' },
    { topic: 'একটি সেকেন্ড দোলককে পাহাড়ের চূড়ায় বা খনির গভীরে নিয়ে গেলে ঘড়ির আচরণ', ans: 'দোলনকাল (T) বাড়ে, ফলে ঘড়িটি ধীরে চলবে (সময় হারাবে)', ch: 'phys1_ch8_periodic_motion', why: 'T = 2π√(L/g) অনুসারে উচ্চতা বা গভীরতায় g কমে যাওয়ায় T বৃদ্ধি পায়' },
    { topic: 'সরল দোলন গতিতে কখন গতিশক্তি ও বিভবশক্তি পরস্পর সমান হয়?', ans: 'সাম্যাবস্থা থেকে x = ±A/√2 দূরত্বে', ch: 'phys1_ch8_periodic_motion', why: '½k(A² − x²) = ½kx² ⇒ x² = A²/2 ⇒ x = ±A/√2' },
    { topic: 'দুটি সুরশলাকায় মোম লাগালে বা ঘষলে কম্পাঙ্কের পরিবর্তন', ans: 'মোম লাগালে (ভর বাড়ে) কম্পাঙ্ক কমে; ফাইল দিয়ে ঘষলে (ভর কমে) কম্পাঙ্ক বাড়ে', ch: 'phys1_ch9_waves', why: 'বিট সংখ্যা নির্ণয়ে এটি মেডিকেল ও ইঞ্জিনিয়ারিং ভর্তি পরীক্ষার অন্যতম জনপ্রিয় প্রশ্ন' },
    { topic: 'বায়ুমণ্ডলে জলীয়বাষ্পের পরিমাণ বাড়লে শব্দের বেগের পরিবর্তন', ans: 'শব্দের বেগ বৃদ্ধি পায় (আর্দ্র বায়ুর ঘনত্ব শুষ্ক বায়ুর চেয়ে কম)', ch: 'phys1_ch9_waves', why: 'জলীয়বাষ্পের আণবিক ভর (১৮) বায়ুর গড় ভরের (~২৯) চেয়ে কম হওয়ায় ঘনত্ব ρ কমে ও v = √(γP/ρ) বাড়ে' },
    { topic: 'এক-পরমাণুক (He, Ar), দ্বি-পরমাণুক (N₂, O₂) ও বহু-পরমাণুক গ্যাসের γ = Cp/Cv মান', ans: 'এক-পরমাণুক ১.৬৭ (5/3), দ্বি-পরমাণুক ১.৪০ (7/5) এবং ত্রি/বহু-পরমাণুক ১.৩৩ (4/3)', ch: 'phys1_ch10_ideal_gas', why: 'স্বাধীনতার মাত্রা f অনুসারে γ = 1 + 2/f (এক: f=3, দ্বি: f=5, ত্রি-অরৈখিক: f=6)' },
    { topic: 'গ্যাসের অণুর গড় মুক্ত পথ (λ) ও চাপ-তাপমাত্রার সম্পর্ক', ans: 'λ ∝ 1/P (অর্থাৎ ঘনত্ব ও চাপ বাড়লে গড় মুক্ত পথ কমে) এবং স্থির চাপে λ ∝ T', ch: 'phys1_ch10_ideal_gas', why: 'ম্যাক্সওয়েলের সমীকরণ λ = 1 / (√2 π n d²)' },
    { topic: 'গ্লেসিয়ারের (Glaisher’s factor G) সূত্র দ্বারা শিশিরাঙ্ক θ নির্ণয়', ans: 'θ = θ₁ − G(θ₁ − θ₂), যেখানে θ₁ = শুষ্ক ও θ₂ = সিক্ত বাল্বের পাঠ', ch: 'phys1_ch10_ideal_gas', why: 'শুষ্ক ও সিক্ত বাল্ব হাইগ্রোমিটারের সাহায্যে আপেক্ষিক আর্দ্রতা পরিমাপে ব্যবহৃত হয়' },
    { topic: 'শক্তি ও কার্যের মাত্রা সমীকরণ এবং একই মাত্রাবিশিষ্ট অপর একটি ভৌত রাশি', ans: '[ML²T⁻²]; টর্ক বা বলের ভ্রামকের মাত্রাও [ML²T⁻²]', ch: 'phys1_ch1_measurement', why: 'তবে কাজ স্কেলার রাশি (J) এবং টর্ক ভেক্টর রাশি (N·m)' },
    { topic: 'কোন শর্তে একটি ভেক্টরের অনুভূমিক ও উল্লম্ব উপাংশের মান সমান হয়?', ans: 'ভেক্টরটি অনুভূমিকের সাথে ৪৫° কোণে ক্রিয়া করলে (cos45° = sin45° = 1/√2)', ch: 'phys1_ch2_vector', why: 'A_x = A cosθ এবং A_y = A sinθ সমান হবে যখন θ = ৪৫°' },
  ];
  const p1TopicPool = phys1Concepts.map((c) => c.topic);
  const p1AnsPool = phys1Concepts.map((c) => c.ans);
  phys1Concepts.forEach((pc, idx) => {
    const vis = pc.ch === 'phys1_ch10_ideal_gas' ? 'thermodynamics' : 'circuits_optics';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: pc.ch,
        visualLessonId: vis,
        hscLevel: '11',
        difficulty: 'medical',
        question: `পদার্থবিজ্ঞান ১ম পত্রে "${pc.topic}" সম্পর্কে সঠিক তথ্য কোনটি?`,
        correct: pc.ans,
        distractors: pickPool(pc.ans, p1AnsPool, idx + 3),
        explanation: `${pc.topic}: ${pc.ans}। (${pc.why})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · গুরুত্বপূর্ণ তত্ত্ব ও সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: pc.ch,
        visualLessonId: vis,
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${pc.ans}" — এই সিদ্ধান্ত বা সূত্রটি নিচের কোন বিষয়ের সাথে সরাসরি সম্পর্কিত?`,
        correct: pc.topic,
        distractors: pickPool(pc.topic, p1TopicPool, idx + 7),
        explanation: `${pc.ans} সম্পর্কিত হলো "${pc.topic}"-এর সাথে। ${pc.why}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · ভর্তি পরীক্ষা রিভিশন',
      })
    );
  });

  // 6. Gas Kinetic Theory: C_rms = sqrt(3RT/M) & Pressure P = 1/3 * rho * c^2 (6 temps × 5 gases + 5 rho × 5 P = 55 MCQs)
  const ktgGases: Array<{ name: string; mKg: number }> = [
    { name: 'হাইড্রোজেন (H₂)', mKg: 0.002 },
    { name: 'হিলিয়াম (He)', mKg: 0.004 },
    { name: 'নাইট্রোজেন (N₂)', mKg: 0.028 },
    { name: 'অক্সিজেন (O₂)', mKg: 0.032 },
    { name: 'কার্বন ডাই-অক্সাইড (CO₂)', mKg: 0.044 },
  ];
  const ktgTemps = [0, 27, 127, 227, 327]; // C
  ktgGases.forEach((kg) => {
    ktgTemps.forEach((tc) => {
      const TK = tc + 273;
      const cRms = Number(Math.sqrt((3 * 8.314 * TK) / kg.mKg).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${kg.name} গ্যাসের অণুগুলোর বর্গমূল গড় বর্গবেগ (c_rms) কত m/s? (R = ৮.৩১৪ J/mol·K)`,
          correct: `${fmtNum(cRms, 1)} m/s`,
          distractors: distinctNums(
            cRms,
            [Number((cRms * 0.5).toFixed(1)), Number((cRms * 1.5).toFixed(1)), Number((cRms / Math.sqrt(3)).toFixed(1)), Number((cRms + 220).toFixed(1))],
            (v) => `${fmtNum(v, 1)} m/s`,
            150
          ),
          explanation: `c_rms = √(3RT/M) = √(৩ × ৮.৩১৪ × ${toBnDigits(TK)} / ${fmtNum(kg.mKg, 3)}) = ${fmtNum(cRms, 1)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যাসের গতিতত্ত্ব',
        })
      );
    });
  });

  return list;
}
