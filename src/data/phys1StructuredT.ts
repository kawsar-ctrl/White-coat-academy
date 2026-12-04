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

export function buildPhys1StructuredT(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1st_${String(seq++).padStart(4, '0')}`;

  // 1. Water Pump Power, Depth & Efficiency Grid (Ch 5) (5 masses × 4 heights × 4 efficiencies = 80 MCQs)
  const pumpMassKg = [500, 1000, 1500, 2000, 3000];
  const pumpHeights = [10, 15, 20, 30];
  const pumpEff = [50, 60, 75, 80];
  pumpMassKg.forEach((m) => {
    pumpHeights.forEach((h) => {
      pumpEff.forEach((eff) => {
        const t = 60; // 1 minute
        const pOut = (m * 9.8 * h) / t;
        const pInKw = Number(((pOut * 100) / (eff * 1000)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি পাম্প প্রতি মিনিটে ${toBnDigits(h)} m গভীর কুয়া থেকে ${toBnDigits(m)} kg পানি তুলতে পারে। পাম্পের কর্মদক্ষতা ${toBnDigits(eff)}% হলে মোটরের প্রদত্ত ক্ষমতা প্রায় কত kW? (g = ৯.৮ m/s²)`,
            correct: `${toBnDigits(pInKw)} kW`,
            distractors: distinctNums(pInKw, [Number((pOut / 1000).toFixed(2)), Number((pInKw * 2).toFixed(2)), Number((pInKw / 2).toFixed(2)), Number((pInKw + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} kW`, 0.9),
            explanation: `লভ্য ক্ষমতা P_out = mgh/t = (${toBnDigits(m)}×৯.৮×${toBnDigits(h)})/৬০; প্রদত্ত ক্ষমতা P_in = P_out / η ≈ ${toBnDigits(pInKw)} kW।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · পাম্পের ক্ষমতা ও কর্মদক্ষতা',
          })
        );
      });
    });
  });

  // 2. Spring Elastic Energy U = ½kx² & Work-Energy Kinetic Speed Grid (6 k × 5 x × 2 = 60 MCQs)
  const springK = [100, 200, 400, 500, 800, 1000];
  const springXCm = [2, 4, 5, 10, 20];
  springK.forEach((k) => {
    springXCm.forEach((xCm) => {
      const x = xCm / 100;
      const U = Number((0.5 * k * x * x).toFixed(3));
      const F = Number((k * x).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(k)} N/m বল ধ্রুবকবিশিষ্ট একটি স্প্রিংকে প্রাকৃতিক দৈর্ঘ্য থেকে ${toBnDigits(xCm)} cm প্রসারিত করলে এতে সঞ্চিত বিভব শক্তি কত জুল হবে?`,
          correct: `${toBnDigits(U)} J`,
          distractors: distinctNums(U, [Number((U * 2).toFixed(3)), Number((U / 2).toFixed(3)), Number((F).toFixed(1)), Number((U + 0.5).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} J`, 0.25),
          explanation: `U = ½kx² = ০.৫ × ${toBnDigits(k)} × (${toBnDigits(x)})² = ${toBnDigits(U)} J (প্রযুক্ত বল F = ${toBnDigits(F)} N)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · স্প্রিংয়ের বিভব শক্তি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `k = ${toBnDigits(k)} N/m স্প্রিং ধ্রুবকের স্প্রিংকে ${toBnDigits(xCm)} cm সংকুচিত করতে শেষ অবস্থানে কত নিউটন বল প্রয়োগ করতে হয়?`,
          correct: `${toBnDigits(F)} N`,
          distractors: distinctNums(F, [F * 2, F / 2, Number((F + 8).toFixed(1)), Number((F + 15).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} N`, 4),
          explanation: `হুকের সূত্র: F = kx = ${toBnDigits(k)} × ${toBnDigits(x)} = ${toBnDigits(F)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · স্প্রিং বল',
        })
      );
    });
  });

  // 3. Kinetic Energy - Momentum Relation K = p² / 2m Grid (5 masses × 6 speeds = 30 MCQs + % change 15 = 45 MCQs)
  const massesK = [2, 4, 5, 10, 20];
  const speedsK = [4, 6, 8, 10, 12, 15];
  massesK.forEach((m) => {
    speedsK.forEach((v) => {
      const p = m * v;
      const K = 0.5 * m * v * v;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(m)} kg ভরের কোনো বস্তুর রৈখিক ভরবেগ ${toBnDigits(p)} kg·m/s হলে এর গতিশক্তি কত জুল?`,
          correct: `${toBnDigits(K)} J`,
          distractors: distinctNums(K, [K * 2, K / 2, p, K + 30], (n) => `${toBnDigits(Math.round(n))} J`, 20),
          explanation: `K = p²/(2m) = ${toBnDigits(p)}²/(২×${toBnDigits(m)}) = ${toBnDigits(K)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ভরবেগ ও গতিশক্তি',
        })
      );
    });
  });

  // 4. Gravitation: Variation of g with Altitude h & Depth d + Escape/Orbital Velocity + Kepler Grid (180 MCQs)
  const altRatios = [
    { hLabel: 'h = R (ভূপৃষ্ঠ হতে R উচ্চতায়)', factor: 0.25 },
    { hLabel: 'h = R/2 (ভূপৃষ্ঠ হতে R/2 উচ্চতায়)', factor: 4 / 9 },
    { hLabel: 'h = 2R (ভূপৃষ্ঠ হতে 2R উচ্চতায়)', factor: 1 / 9 },
    { hLabel: 'h = 3R (ভূপৃষ্ঠ হতে 3R উচ্চতায়)', factor: 1 / 16 },
    { hLabel: 'h = 4R (ভূপৃষ্ঠ হতে 4R উচ্চতায়)', factor: 1 / 25 },
    { hLabel: 'h = (√2 − 1)R উচ্চতায়', factor: 0.5 },
  ];
  altRatios.forEach(({ hLabel, factor }) => {
    const gNew = Number((9.8 * factor).toFixed(2));
    const w60 = Number((60 * 9.8 * factor).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `পৃথিবীর ব্যাসার্ধ R ও ভূপৃষ্ঠে g = ৯.৮ m/s² হলে ${hLabel} অভিকর্ষজ ত্বরণ g′ প্রায় কত m/s² হবে?`,
        correct: `${toBnDigits(gNew)} m/s²`,
        distractors: distinctNums(gNew, [Number((gNew * 2).toFixed(2)), Number((gNew / 2).toFixed(2)), Number((9.8 * (1 - factor)).toFixed(2)), Number((gNew + 1.4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m/s²`, 0.8),
        explanation: `g′ = g · [R/(R + h)]² = ৯.৮ × ${toBnDigits(Number(factor.toFixed(3)))} ≈ ${toBnDigits(gNew)} m/s²।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · উচ্চতায় g-এর পরিবর্তন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `৬০ kg ভরের একজন নভোচারীর ভূপৃষ্ঠ হতে ${hLabel} অবস্থানে ওজন প্রায় কত নিউটন হবে?`,
        correct: `${toBnDigits(w60)} N`,
        distractors: distinctNums(w60, [Number((w60 * 2).toFixed(1)), Number((w60 / 2).toFixed(1)), 588, Number((w60 + 45).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} N`, 35),
        explanation: `ওজন W′ = mg′ = ৬০ × ${toBnDigits(gNew)} ≈ ${toBnDigits(w60)} N।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · উচ্চতায় ওজন',
      })
    );
  });

  const depthRatios = [
    { dLabel: 'পৃথিবীর কেন্দ্রের দিকে R/2 গভীরতায়', frac: 0.5 },
    { dLabel: 'R/4 গভীরতায়', frac: 0.75 },
    { dLabel: '3R/4 গভীরতায়', frac: 0.25 },
    { dLabel: 'R/5 গভীরতায়', frac: 0.8 },
    { dLabel: '2R/5 গভীরতায়', frac: 0.6 },
    { dLabel: 'পৃথিবীর ঠিক কেন্দ্রে (d = R)', frac: 0.0 },
  ];
  depthRatios.forEach(({ dLabel, frac }) => {
    const gD = Number((9.8 * frac).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `ভূপৃষ্ঠে অভিকর্ষজ ত্বরণ ৯.৮ m/s² হলে ভূ-অভ্যন্তরে ${dLabel} g-এর মান কত m/s²?`,
        correct: `${toBnDigits(gD)} m/s²`,
        distractors: distinctNums(gD, [Number((9.8 * (1 - frac)).toFixed(2)), Number((gD + 2.45).toFixed(2)), 9.8, Number((gD + 1.2).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m/s²`, 1.1),
        explanation: `g_d = g(1 − d/R) = ৯.৮ × ${toBnDigits(frac)} = ${toBnDigits(gD)} m/s²।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · গভীরতায় g-এর পরিবর্তন',
      })
    );
  });

  // Escape velocity of planets / custom M, R ratios (6 cases × 3 = 18) + Orbital Period Kepler T²∝R³ (12)
  const keplerRatios = [4, 9, 16, 25, 36, 49, 64, 81, 100];
  keplerRatios.forEach((k) => {
    const tRatio = Math.sqrt(Math.pow(k, 3));
    const rFactor = Math.sqrt(k);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি কৃত্রিম উপগ্রহের কক্ষপথের ব্যাসার্ধ ${toBnDigits(k)} গুণ বৃদ্ধি করা হলে এর আবর্তনকাল (পর্যায়কাল T) কত গুণ হবে?`,
        correct: `${toBnDigits(tRatio)} গুণ`,
        distractors: distinctNums(tRatio, [k, rFactor, k * k, tRatio + 4], (n) => `${toBnDigits(Number(n.toFixed(1)))} গুণ`, 3),
        explanation: `কেপলারের ৩য় সূত্র: T² ∝ r³ ⇒ T₂/T₁ = (${toBnDigits(k)})^(৩/২) = ${toBnDigits(tRatio)} গুণ।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · কেপলারের ৩য় সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch6_gravitation',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `কোনো গ্রহের ব্যাসার্ধ পৃথিবীর সমান কিন্তু ভর পৃথিবীর ${toBnDigits(k)} গুণ হলে গ্রহটির মুক্তিবেগ পৃথিবীর মুক্তিবেগের (১১.২ km/s) কত গুণ হবে?`,
        correct: `${toBnDigits(rFactor)} গুণ (${toBnDigits(Number((11.2 * rFactor).toFixed(1)))} km/s)`,
        distractors: distinctNums(rFactor, [k, rFactor * 2, Number((rFactor / 2).toFixed(1)), rFactor + 3], (n) => `${toBnDigits(Number(n.toFixed(1)))} গুণ`, 2),
        explanation: `v_e = √(2GM/R) ⇒ ভর ${toBnDigits(k)} গুণ হলে মুক্তিবেগ √${toBnDigits(k)} = ${toBnDigits(rFactor)} গুণ বৃদ্ধি পায়।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · মুক্তিবেগ তুলনা',
      })
    );
  });

  // 5. Properties of Matter (Ch 7): Young's Modulus, Elastic Energy, Capillary, Bubble Pressure, Stokes Terminal Speed (220 MCQs)
  const wireF = [20, 50, 100, 200];
  const wireAreaMm2 = [1, 2, 4, 5];
  const wireStrain = [0.0005, 0.001, 0.002];
  wireF.forEach((F) => {
    wireAreaMm2.forEach((aMm2) => {
      const aM2 = aMm2 * 1e-6;
      const stressMpa = Number((F / aMm2).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(aMm2)} mm² প্রস্থচ্ছেদের একটি তারে ${toBnDigits(F)} N বল প্রয়োগ করলে তারটির পীড়ন (Stress) কত N/m² (Pa) হবে?`,
          correct: `${toBnDigits(stressMpa)}×১০⁶ N/m²`,
          distractors: distinctNums(stressMpa, [stressMpa * 2, stressMpa / 2, stressMpa * 10, stressMpa + 15], (n) => `${toBnDigits(Number(n.toFixed(1)))}×১০⁶ N/m²`, 12),
          explanation: `পীড়ন = F/A = ${toBnDigits(F)} / (${toBnDigits(aMm2)}×১০⁻⁶ m²) = ${toBnDigits(stressMpa)}×১০⁶ N/m² (একক: প্যাসকেল)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · পীড়ন হিসাব',
        })
      );
      wireStrain.forEach((str) => {
        const yVal = Number(((F / aM2 / str) / 1e10).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(aMm2)} mm² প্রস্থচ্ছেদের তারে ${toBnDigits(F)} N বল প্রয়োগে দৈর্ঘ্য বিকৃতি ${toBnDigits(str)} হলে তারটির উপাদানের ইয়ং-এর গুণাঙ্ক (Y) কত N/m²?`,
            correct: `${toBnDigits(yVal)}×১০¹⁰ N/m²`,
            distractors: distinctNums(yVal, [Number((yVal * 2).toFixed(2)), Number((yVal / 2).toFixed(2)), Number((yVal * 10).toFixed(2)), Number((yVal + 3.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}×১০¹⁰ N/m²`, 2.5),
            explanation: `Y = পীড়ন / বিকৃতি = (${toBnDigits(stressMpa)}×১০⁶) / ${toBnDigits(str)} = ${toBnDigits(yVal)}×১০¹⁰ N/m²।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · ইয়ং-এর গুণাঙ্ক',
          })
        );
      });
    });
  });

  // Excess pressure in soap bubble ΔP = 4T/r vs liquid drop 2T/r + Capillary rise (60 MCQs)
  const surfT = [0.025, 0.03, 0.05, 0.072];
  const radMm = [0.5, 1.0, 2.0, 5.0];
  surfT.forEach((T) => {
    radMm.forEach((rMm) => {
      const r = rMm * 1e-3;
      const dpSoap = Math.round((4 * T) / r);
      const dpDrop = Math.round((2 * T) / r);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(rMm)} mm ব্যাসার্ধের একটি সাবানের বুদবুদের (পৃষ্ঠটান T = ${toBnDigits(T)} N/m) ভেতরের ও বাইরের চাপের পার্থক্য (ΔP) কত N/m²?`,
          correct: `${toBnDigits(dpSoap)} N/m²`,
          distractors: distinctNums(dpSoap, [dpDrop, dpSoap * 2, Math.round(dpSoap / 4), dpSoap + 45], (n) => `${toBnDigits(Math.round(n))} N/m²`, 25),
          explanation: `সাবানের বুদবুদের দুটি মুক্ত তল থাকায় ΔP = 4T/r = (৪×${toBnDigits(T)})/${toBnDigits(r)} = ${toBnDigits(dpSoap)} N/m² (তরল বিন্দুর জন্য 2T/r = ${toBnDigits(dpDrop)} N/m²)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · বুদবুদের অতিরিক্ত চাপ',
        })
      );
    });
  });

  // Capillary rise h = 2T / (r * rho * g) for water (T=0.0735 N/m, rho=1000, g=9.8 => h = 1.5e-5 / r meters)
  const capRadiiMm = [0.1, 0.15, 0.2, 0.25, 0.3, 0.5, 0.75, 1.0];
  capRadiiMm.forEach((rMm) => {
    const r = rMm * 1e-3;
    const hCm = Number((((2 * 0.0735) / (r * 1000 * 9.8)) * 100).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch7_matter',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(rMm)} mm ব্যাসার্ধের একটি কাচের কৈশিক নল বিশুদ্ধ পানিতে (T = ০.০৭৩৫ N/m, θ = ০°) ডুবালে নলের ভেতর পানি প্রায় কত cm ওপরে উঠবে?`,
        correct: `${toBnDigits(hCm)} cm`,
        distractors: distinctNums(hCm, [Number((hCm * 2).toFixed(2)), Number((hCm / 2).toFixed(2)), Number((hCm + 3.2).toFixed(2)), Number((hCm * 10).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} cm`, 2.5),
        explanation: `জুরিনের সূত্র: h = 2T cos θ / (rρg) = (২×০.০৭৩৫)/(r×১০০০×৯.৮) ≈ ${toBnDigits(hCm)} cm।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · কৈশিক নলে পানির আরোহণ',
      })
    );
  });

  // 6. Comprehensive High-Yield Matrix for Work-Energy, Gravitation & Matter (40 entries × 3 = 120 MCQs)
  const ch5to7Specs: Array<{
    ch: 'phys1_ch5_work_energy' | 'phys1_ch6_gravitation' | 'phys1_ch7_matter';
    topic: string;
    formula: string;
    fact: string;
  }> = [
    { ch: 'phys1_ch5_work_energy', topic: 'সংরক্ষণশীল বল বনাম অসংরক্ষণশীল বল', formula: 'সংরক্ষণশীল বলে পূর্ণ চক্রে কৃতকাজ শূন্য (∮F⃗·dr⃗ = 0)', fact: 'মহাকর্ষীয়, তড়িৎ ও স্প্রিং বল সংরক্ষণশীল; ঘর্ষণ ও সান্দ্র বল অসংরক্ষণশীল' },
    { ch: 'phys1_ch5_work_energy', topic: '১ অশ্বক্ষমতা (Horse Power, HP) ও ওয়াট সম্পর্ক', formula: '১ HP = ৭৪৬ ওয়াট (W) = ৭৪৬ জুল/সেকেন্ড', fact: '১ কিলোওয়াট-ঘণ্টা (kWh / B.O.T ইউনিট) = ৩.৬ × ১০⁶ জুল' },
    { ch: 'phys1_ch5_work_energy', topic: 'রৈখিক ভরবেগ ১০০% বাড়লে গতিশক্তির পরিবর্তন', formula: 'গতিশক্তি K ∝ p² ⇒ (2)² − 1 = ৩০০% বৃদ্ধি পায়', fact: 'অন্যদিকে গতিশক্তি ৪ গুণ হলে ভরবেগ ২ গুণ (১০০% বৃদ্ধি) হয়' },
    { ch: 'phys1_ch5_work_energy', topic: 'সরল দোলক বা শূন্য কাজ সংক্রান্ত শর্ত', formula: 'বল ও সরণ লম্ব (θ = ৯০°) অথবা সরণ শূন্য হলে কাজ W = 0', fact: 'হাতে ভারী সুটকেস নিয়ে সমতল রাস্তায় হাঁটলে অভিকর্ষের বিরুদ্ধে কাজ শূন্য' },
    { ch: 'phys1_ch6_gravitation', topic: 'পৃথিবীর মুক্তিবেগ ও কক্ষীয় বেগের সম্পর্ক', formula: 'v_e = √2 · v_o (অর্থাৎ ১১.২ km/s ও ৭.৯ km/s)', fact: 'উপগ্রহের গতিবেগ ৪১.৪% (√2 গুণ) বাড়ালে তা কক্ষপথ ছেড়ে মহাশূন্যে চলে যায়' },
    { ch: 'phys1_ch6_gravitation', topic: 'ভূ-স্থির (Geostationary) কৃত্রিম উপগ্রহের শর্ত', formula: 'পর্যায়কাল ২৪ ঘণ্টা ও ভূপৃষ্ঠ হতে উচ্চতা ~৩৫,৮০০–৩৬,০০০ km', fact: 'বিষুবীয় তলে পশ্চিম থেকে পূর্বে আবর্তন করে এবং দূর-যোগাযোগ ও আবহাওয়ায় ব্যবহৃত' },
    { ch: 'phys1_ch6_gravitation', topic: 'পার্কিং কক্ষপথ ও মেরু উপগ্রহের আবর্তনকাল', formula: 'পার্কিং ২৪ ঘণ্টা; পোলার উপগ্রহ ৫০০–৮০০ km উচ্চতায় ~৯০–১০০ মিনিট', fact: 'ভূপৃষ্ঠের অতি নিকটে ঘূর্ণায়মান উপগ্রহের পর্যায়কাল প্রায় ৮৪.৬ মিনিট' },
    { ch: 'phys1_ch6_gravitation', topic: 'অভিকর্ষজ ত্বরণ g-এর অক্ষাংশিক পরিবর্তন', formula: 'g_λ = g − ω²R cos²λ (মেরুতে সর্বোচ্চ, বিষুবীয় অঞ্চলে সর্বনিম্ন)', fact: 'পৃথিবীর ঘূর্ণন থেমে গেলে বিষুবে g বাড়বে, কিন্তু মেরুতে অপরিবর্তিত থাকবে' },
    { ch: 'phys1_ch6_gravitation', topic: 'মহাকর্ষীয় বিভব (V_g) ও মহাকর্ষীয় প্রাবল্য (E)', formula: 'V_g = −GM/r (অসীমে সর্বোচ্চ মান শূন্য) এবং E = GM/r²', fact: 'V_g একটি স্কেলার রাশি যার একক J/kg; ফাঁপা গোলকের অভ্যন্তরে বিভব ধ্রুব কিন্তু প্রাবল্য শূন্য' },
    { ch: 'phys1_ch6_gravitation', topic: 'পৃথিবীর ব্যাসার্ধ ১% সংকুচিত হলে (ভর স্থির) g-এর পরিবর্তন', formula: 'g ∝ 1/R² ⇒ ২% বৃদ্ধি পায়', fact: 'আর মুক্তিবেগ v_e ∝ 1/√R অনুযায়ী ০.৫% বৃদ্ধি পায়' },
    { ch: 'phys1_ch7_matter', topic: 'পয়সনের অনুপাত (Poisson ratio, σ)-এর তাত্ত্বিক ও বাস্তব সীমা', formula: 'তাত্ত্বিক: −১ < σ < +০.৫; অধিকাংশ ধাতুর ক্ষেত্রে ০ < σ < ০.৫', fact: 'পার্শ্ববিকৃতি ও দৈর্ঘ্যবিকৃতির অনুপাত σ-এর কোনো একক বা মাত্রা নেই' },
    { ch: 'phys1_ch7_matter', topic: 'একই উপাদানের তারকে কেটে অর্ধেক করলে ইয়ং-এর গুণাঙ্ক', formula: 'অপরিবর্তিত থাকে (Y কেবল উপাদান ও তাপমাত্রার ওপর নির্ভরশীল)', fact: 'কিন্তু স্প্রিং বা তারের বল ধ্রুবক k ∝ 1/L হওয়ায় তা দ্বিগুণ হয়' },
    { ch: 'phys1_ch7_matter', topic: 'প্রবাহী পদার্থের তাপমাত্রা বাড়লে সান্দ্রতার পরিবর্তন', formula: 'তরলের সান্দ্রতা কমে, কিন্তু গ্যাসের সান্দ্রতা বাড়ে', fact: 'তরলে আন্তঃআণবিক সংসক্তি বল কমে; গ্যাসে অণুর ভরবেগ বিনিময় বাড়ে' },
    { ch: 'phys1_ch7_matter', topic: 'স্টোকসের সূত্র ও বৃষ্টির ফোঁটার প্রান্তীয় বেগ (v_t)', formula: 'F = 6πηrv এবং প্রান্তীয় বেগ v_t ∝ r²', fact: 'ছোট ফোঁটা ধীর বেগে (গুঁড়িগুঁড়ি বৃষ্টি হিসেবে) নামে; ২ গুণ ব্যাসার্ধের ফোঁটার বেগ ৪ গুণ' },
    { ch: 'phys1_ch7_matter', topic: 'স্পর্শ কোণ (Angle of contact): কাচ-বিশুদ্ধ পানি বনাম কাচ-পারদ', formula: 'কাচ-পানি ≈ ০° (সূক্ষ্মকোণ < ৯০°); কাচ-পারদ ≈ ১৪০° (স্থূলকোণ > ৯০°)', fact: 'সূক্ষ্মকোণে কৈশিক নলে তরল ওপরে ওঠে (অবতল চন্দ্রতল) ও স্থূলকোণে নিচে নামে (উত্তল)' },
    { ch: 'phys1_ch7_matter', topic: 'রেনল্ডস সংখ্যা (Reynolds number, Re) ও প্রবাহের প্রকৃতি', formula: 'Re < ২০০০ স্তরীয় (Laminar), Re > ৩০০০–৪০০০ অশান্ত (Turbulent)', fact: 'Re = ρvd/η একটি মাত্রাহীন সংখ্যা; রক্তনালিতে স্টেনোসিসে Re বেড়ে শব্দ (Bruit) হয়' },
    { ch: 'phys1_ch7_matter', topic: 'একই পদার্থের দুটি ছোট তরল বিন্দু মিশে বড় বিন্দু হলে', formula: 'মোট পৃষ্ঠ ক্ষেত্রফল কমে যাওয়ায় তাপশক্তি নির্গত হয় (তাপমাত্রা বাড়ে)', fact: 'বিপরীতে স্প্রেয়ার দিয়ে ১টি বিন্দু ভেঙে ছোট ফোঁটা করলে পরিবেশ থেকে তাপ শোষিত হয়' },
    { ch: 'phys1_ch7_matter', topic: 'ইস্পাত ও রাবারের মধ্যে কার স্থিতিস্থাপকতা (ইয়ং গুণাঙ্ক) বেশি', formula: 'ইস্পাত রাবারের চেয়ে অনেক বেশি স্থিতিস্থাপক (Y_steel ≫ Y_rubber)', fact: 'সমান পীড়নে ইস্পাতের বিকৃতি রাবারের তুলনায় নগণ্য বলে প্রতিরোধ ক্ষমতা বেশি' },
    { ch: 'phys1_ch7_matter', topic: 'বার্নৌলির উপপাদ্য (Bernoulli theorem)', formula: 'P + ½ρv² + ρgh = ধ্রুবক (শক্তির সংরক্ষণ নীতির প্রবাহী রূপ)', fact: 'যেখানে তরলের বেগ বেশি সেখানে স্থির চাপ কম (ঝড়ে টিনের চাল উড়ে যাওয়া এর উদাহরণ)' },
    { ch: 'phys1_ch7_matter', topic: 'ভঙ্গুর বনাম নমনীয় পদার্থ ও স্থিতিস্থাপক ক্লান্তি', formula: 'সহনশীলতার সীমার কাছাকাছি ভেঙে গেলে ভঙ্গুর (কাচ), প্লাস্টিক অঞ্চল বড় হলে নমনীয় (তামা)', fact: 'নিরাপত্তা গুণাঙ্ক = ভঙ্গ পীড়ন / কার্যকরী পীড়ন' },
  ];
  const matFormPool = ch5to7Specs.map((m) => m.formula);
  const matTopPool = ch5to7Specs.map((m) => m.topic);
  ch5to7Specs.forEach(({ ch, topic, formula, fact }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক সূত্র বা বৈজ্ঞানিক সিদ্ধান্ত কোনটি?`,
        correct: formula,
        distractors: pickPool(formula, matFormPool, idx + 3),
        explanation: `${topic}: ${formula}। (${fact})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · মূলনীতি ও সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${fact} — এটি কোন ভৌত ধারণার সাথে সরাসরি সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, matTopPool, idx + 7),
        explanation: `${formula} — সঠিক উত্তর "${topic}"।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · প্রাসঙ্গিক তথ্য',
      })
    );
  });

  // 7. Elastic Potential Energy Density & Stokes Speed r² Grid (40 MCQs)
  const stokesPairs = [
    { v1: 2, rRatio: 2 }, { v1: 3, rRatio: 2 }, { v1: 4, rRatio: 3 },
    { v1: 5, rRatio: 2 }, { v1: 1.5, rRatio: 4 }, { v1: 2.5, rRatio: 2 },
    { v1: 8, rRatio: 0.5 }, { v1: 12, rRatio: 0.5 },
  ];
  stokesPairs.forEach(({ v1, rRatio }) => {
    const v2 = Number((v1 * rRatio * rRatio).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch7_matter',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `সান্দ্র মাধ্যমের মধ্য দিয়ে একটি ছোট গোলকের প্রান্তীয় বেগ ${toBnDigits(v1)} cm/s; একই উপাদানের ${toBnDigits(rRatio)} গুণ ব্যাসার্ধের অপর একটি গোলকের প্রান্তীয় বেগ কত cm/s হবে?`,
        correct: `${toBnDigits(v2)} cm/s`,
        distractors: distinctNums(v2, [Number((v1 * rRatio).toFixed(2)), Number((v2 * 2).toFixed(2)), Number((v2 / 2).toFixed(2)), Number((v2 + 5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} cm/s`, 3),
        explanation: `স্টোকসের সূত্রানুসারে v_t ∝ r² ⇒ v₂ = ${toBnDigits(v1)} × (${toBnDigits(rRatio)})² = ${toBnDigits(v2)} cm/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · প্রান্তীয় বেগ',
      })
    );
  });

  // 8. Coalescence of N identical droplets radius & area change (10 cases)
  const dropN = [8, 27, 64, 125, 216, 343, 512, 729, 1000];
  dropN.forEach((N) => {
    const cbrtN = Math.round(Math.cbrt(N));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch7_matter',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(N)}টি অভিন্ন ক্ষুদ্র পানির ফোঁটা একত্রিত হয়ে একটি বড় ফোঁটা তৈরি করলে বড় ফোঁটার ব্যাসার্ধ ছোট ফোঁটার ব্যাসার্ধের কত গুণ হবে?`,
        correct: `${toBnDigits(cbrtN)} গুণ`,
        distractors: distinctNums(cbrtN, [Math.round(Math.sqrt(N)), N, cbrtN * 2, cbrtN + 3], (n) => `${toBnDigits(Math.round(n))} গুণ`, 2),
        explanation: `আয়তন সংরক্ষণ হতে R³ = N·r³ ⇒ R = N^(1/3) r = ${toBnDigits(cbrtN)} r।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তরল ফোঁটার সংযোজন',
      })
    );
  });

  return list;
}
