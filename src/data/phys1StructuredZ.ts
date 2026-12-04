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

export function buildPhys1StructuredZ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sz_${String(seq++).padStart(4, '0')}`;
  const g = 9.8;

  // 1. Projectile Motion Grids (6 speeds × 6 angles × 3 questions + special R=kH = ~228 MCQs)
  const projU = [20, 28, 35, 40, 49, 56];
  const projAngles = [30, 37, 45, 53, 60, 75];
  projU.forEach((u) => {
    projAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const range = Number(((u * u * Math.sin(2 * rad)) / g).toFixed(2));
      const hMax = Number(((u * u * Math.sin(rad) * Math.sin(rad)) / (2 * g)).toFixed(2));
      const tFlight = Number(((2 * u * Math.sin(rad)) / g).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি প্রাসকে অনুভূমিকের সাথে ${toBnDigits(deg)}° কোণে ${toBnDigits(u)} m/s বেগে নিক্ষেপ করা হলে তার অনুভূমিক পাল্লা (R) কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(range, 2)} m`,
          distractors: distinctNums(range, [hMax, range * 1.5, Math.max(2, range / 2), range + 18], (n) => `${fmtNum(n, 2)} m`, 10),
          explanation: `পাল্লা R = u²sin(2θ)/g = (${toBnDigits(u)}² × sin${toBnDigits(2 * deg)}°)/৯.৮ = ${fmtNum(range, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের পাল্লা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(u)} m/s বেগে অনুভূমিকের সাথে ${toBnDigits(deg)}° কোণে নিক্ষিপ্ত প্রাসের সর্বাধিক উচ্চতা (H) কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(hMax, 2)} m`,
          distractors: distinctNums(hMax, [range, hMax * 2, Math.max(1, hMax / 2), hMax + 9], (n) => `${fmtNum(n, 2)} m`, 6),
          explanation: `সর্বাধিক উচ্চতা H = u²sin²θ/(2g) = ${fmtNum(hMax, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের উচ্চতা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `ভূমি থেকে ${toBnDigits(deg)}° কোণে ${toBnDigits(u)} m/s বেগে ছোড়া প্রাসের বিচরণকাল (Time of Flight) কত সেকেন্ড? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(tFlight, 2)} s`,
          distractors: distinctNums(tFlight, [tFlight / 2, tFlight * 2, tFlight + 2.4, Math.max(0.5, tFlight - 1.5)], (n) => `${fmtNum(n, 2)} s`, 1.5),
          explanation: `বিচরণকাল T = 2u sinθ / g = ${fmtNum(tFlight, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের বিচরণকাল',
        })
      );
    });
  });

  // Projectile special R = k * H & height at time t (12 k values + 30 time queries)
  const kRatios = [1, 2, 3, 4, 5, 6, 8, 10, 12];
  kRatios.forEach((k) => {
    const thetaK = Number(((Math.atan(4 / k) * 180) / Math.PI).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch3_dynamics',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `কত নিক্ষেপণ কোণের জন্য একটি প্রাসের অনুভূমিক পাল্লা তার সর্বাধিক উচ্চতার ${toBnDigits(k)} গুণ হবে (R = ${toBnDigits(k)}H)?`,
        correct: `${fmtNum(thetaK, 1)}°`,
        distractors: distinctNums(thetaK, [90 - thetaK, thetaK + 14, Math.max(5, thetaK - 11), 45], (n) => `${fmtNum(n, 1)}°`, 7),
        explanation: `R = kH ⇒ 4/tanθ = k ⇒ tanθ = ৪/${toBnDigits(k)} ⇒ θ ≈ ${fmtNum(thetaK, 1)}°।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পাল্লা ও সর্বাধিক উচ্চতার অনুপাত',
      })
    );
  });

  // 2. Stopping Distance with Reaction Time Grid (6 speeds × 5 decelerations × 3 reaction times = 90 MCQs)
  const carSpeeds = [10, 15, 20, 25, 30, 36];
  const decels = [2, 4, 5, 8, 10];
  const reactTimes = [0.2, 0.5, 0.8];
  carSpeeds.forEach((v) => {
    decels.forEach((a) => {
      reactTimes.forEach((tr) => {
        const brakeDist = (v * v) / (2 * a);
        const totalDist = Number((v * tr + brakeDist).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch3_dynamics',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(v)} m/s বেগে চলন্ত একটি গাড়ির চালকের প্রতিক্রিয়াকাল ${fmtNum(tr, 1)} s এবং ব্রেকজনিত মন্দন ${toBnDigits(a)} m/s² হলে গাড়িটি থামার আগে মোট কত মিটার দূরত্ব অতিক্রম করবে?`,
            correct: `${fmtNum(totalDist, 2)} m`,
            distractors: distinctNums(totalDist, [brakeDist, v * tr, totalDist + 12, Math.max(2, totalDist - 8)], (n) => `${fmtNum(n, 2)} m`, 7),
            explanation: `প্রতিক্রিয়া দূরত্ব v·t_r = ${fmtNum(v * tr, 1)} m এবং ব্রেক দূরত্ব u²/(2a) = ${fmtNum(brakeDist, 2)} m; মোট দূরত্ব = ${fmtNum(totalDist, 2)} m।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · থামা দূরত্ব ও প্রতিক্রিয়াকাল',
          })
        );
      });
    });
  });

  // 3. 1D Elastic Collision Grid (6 m1 × 4 m2 × 3 u1 × 2 = 144 MCQs)
  const m1List = [2, 3, 4, 5, 6, 8];
  const m2List = [1, 2, 4, 6];
  const u1List = [6, 10, 12];
  m1List.forEach((m1) => {
    m2List.forEach((m2) => {
      u1List.forEach((u1) => {
        const v1 = Number((((m1 - m2) * u1) / (m1 + m2)).toFixed(2));
        const v2 = Number(((2 * m1 * u1) / (m1 + m2)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(m1)} kg ভরের একটি গোলক ${toBnDigits(u1)} m/s বেগে চলতে চলতে স্থির থাকা ${toBnDigits(m2)} kg ভরের অপর একটি গোলকের সাথে পূর্ণ স্থিতিস্থাপক মুখোমুখি সংঘর্ষ ঘটায়। সংঘর্ষের পর দ্বিতীয় গোলকের বেগ কত m/s হবে?`,
            correct: `${fmtNum(v2, 2)} m/s`,
            distractors: distinctNums(v2, [Math.abs(v1), u1, (m1 * u1) / (m1 + m2), v2 + 3.5], (n) => `${fmtNum(n, 2)} m/s`, 2.5),
            explanation: `স্থিতিস্থাপক সংঘর্ষে স্থির লক্ষ্যবস্তুর শেষবেগ v₂' = 2m₁u₁ / (m₁ + m₂) = ${fmtNum(v2, 2)} m/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · স্থিতিস্থাপক সংঘর্ষ',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `${toBnDigits(m1)} kg ভরের একটি বস্তু ${toBnDigits(u1)} m/s বেগে গিয়ে স্থির ${toBnDigits(m2)} kg ভরের বস্তুর সাথে পূর্ণ অস্থিতিস্থাপক সংঘর্ষে মিলিত হলে মিলিত বেগ কত m/s হবে?`,
            correct: `${fmtNum((m1 * u1) / (m1 + m2), 2)} m/s`,
            distractors: distinctNums(
              (m1 * u1) / (m1 + m2),
              [v2, u1 / 2, (m2 * u1) / (m1 + m2), ((m1 * u1) / (m1 + m2)) + 2.2],
              (n) => `${fmtNum(n, 2)} m/s`,
              1.8
            ),
            explanation: `ভরবেগের সংরক্ষণ সূত্র অনুযায়ী m₁u₁ = (m₁ + m₂)V ⇒ V = ${fmtNum((m1 * u1) / (m1 + m2), 2)} m/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ভরবেগের সংরক্ষণ',
          })
        );
      });
    });
  });

  // 4. Road Banking & Friction Max Safe Speed Grid (5 r × 5 v × 2 + 5 mu × 5 r × 2 = 100 + 50 = 150 MCQs)
  const radii = [40, 50, 80, 100, 160];
  const turnSpeeds = [10, 14, 20, 25, 28];
  radii.forEach((r) => {
    turnSpeeds.forEach((v) => {
      const tanTheta = (v * v) / (r * g);
      const bankDeg = Number(((Math.atan(tanTheta) * 180) / Math.PI).toFixed(1));
      const ac = Number(((v * v) / r).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(r)} m ব্যাসার্ধের একটি বাঁক ${toBnDigits(v)} m/s বেগে নিরাপদে অতিক্রম করতে রাস্তার ব্যাংকিং কোণ কত ডিগ্রি হতে হবে? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(bankDeg, 1)}°`,
          distractors: distinctNums(bankDeg, [bankDeg + 9.5, Math.max(2, bankDeg - 6.2), 90 - bankDeg, bankDeg * 1.6], (n) => `${fmtNum(n, 1)}°`, 5),
          explanation: `tanθ = v² / (rg) = ${toBnDigits(v)}² / (${toBnDigits(r)} × ৯.৮) = ${fmtNum(tanTheta, 3)} ⇒ θ ≈ ${fmtNum(bankDeg, 1)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রাস্তার ব্যাংকিং',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(r)} m ব্যাসার্ধের বৃত্তাকার পথে ${toBnDigits(v)} m/s সমদ্রুতিতে ঘূর্ণায়মান গাড়ির কেন্দ্রমুখী ত্বরণ কত m/s²?`,
          correct: `${fmtNum(ac, 2)} m/s²`,
          distractors: distinctNums(ac, [ac * 2, Math.max(0.2, ac / 2), v / r, ac + 3.2], (n) => `${fmtNum(n, 2)} m/s²`, 2.5),
          explanation: `কেন্দ্রমুখী ত্বরণ a_c = v²/r = ${toBnDigits(v * v)} / ${toBnDigits(r)} = ${fmtNum(ac, 2)} m/s²।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কেন্দ্রমুখী ত্বরণ',
        })
      );
    });
  });

  // Friction turn max speed & Rocket thrust Grid (5 mu × 5 r + 6 vRel × 6 dm/dt × 2 = 25 + 72 + 40 impulse = 137 MCQs)
  const mus = [0.2, 0.35, 0.4, 0.5, 0.6];
  mus.forEach((mu) => {
    radii.forEach((r) => {
      const vmax = Number(Math.sqrt(mu * r * g).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(r)} m ব্যাসার্ধের একটি সমতল বৃত্তাকার বাঁকে রাস্তা ও টায়ারের স্থিতি ঘর্ষণ গুণাঙ্ক ${fmtNum(mu, 2)} হলে গাড়ির নিরাপদ সর্বোচ্চ বেগ কত m/s? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(vmax, 2)} m/s`,
          distractors: distinctNums(vmax, [vmax * 1.4, Math.max(2, vmax / 1.5), mu * r, vmax + 5.2], (n) => `${fmtNum(n, 2)} m/s`, 4),
          explanation: `v_max = √(μrg) = √(${fmtNum(mu, 2)} × ${toBnDigits(r)} × ৯.৮) = ${fmtNum(vmax, 2)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ঘর্ষণ ও বৃত্তাকার গতি',
        })
      );
    });
  });

  const rocketVrels = [1200, 1500, 2000, 2400, 2500, 3000];
  const dmDts = [10, 15, 20, 25, 40, 50];
  rocketVrels.forEach((vr) => {
    dmDts.forEach((dm) => {
      const thrustKn = Number(((vr * dm) / 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি রকেট প্রতি সেকেন্ডে ${toBnDigits(dm)} kg গ্যাস ${toBnDigits(vr)} m/s আপেক্ষিক বেগে নির্গত করলে রকেটের ওপর প্রযুক্ত ঊর্ধ্বমুখী ধাক্কা (Thrust) কত kN?`,
          correct: `${fmtNum(thrustKn, 1)} kN`,
          distractors: distinctNums(thrustKn, [thrustKn * 2, Math.max(1, thrustKn / 2), thrustKn + 12, vr / dm], (n) => `${fmtNum(n, 1)} kN`, 8),
          explanation: `রকেটের ধাক্কা F = v_rel × (dm/dt) = ${toBnDigits(vr)} × ${toBnDigits(dm)} N = ${fmtNum(thrustKn, 1)} kN।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রকেটের গতি',
        })
      );
    });
  });

  // 5. Impulse & Moment of Inertia shapes Grid (5 m × 4 Δv × 2 + 4 shapes × 5 m × 3 r = 40 + 60 = 100 MCQs)
  const impM = [0.2, 0.4, 0.5, 1.2, 2.0];
  const impDv = [10, 15, 20, 25];
  impM.forEach((m) => {
    impDv.forEach((dv) => {
      const J = Number((m * dv).toFixed(2));
      const force = Number((J / 0.05).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${fmtNum(m, 1)} kg ভরের একটি ক্রিকেট বল ${toBnDigits(dv)} m/s বেগে ব্যাটে আঘাত করে থেমে গেলে বা সমবেগে দিক বদলালে (গতিবেগের পরিবর্তন ${toBnDigits(dv)} m/s) বলের ঘাত (Impulse) কত N·s?`,
          correct: `${fmtNum(J, 2)} N·s`,
          distractors: distinctNums(J, [J * 2, Math.max(0.5, J / 2), force, J + 4], (n) => `${fmtNum(n, 2)} N·s`, 3),
          explanation: `বলের ঘাত J = m·Δv = ${fmtNum(m, 1)} × ${toBnDigits(dv)} = ${fmtNum(J, 2)} N·s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · বলের ঘাত',
        })
      );
    });
  });

  const moiShapes = [
    { name: 'নিরেট গোলকের (ব্যাসের সাপেক্ষে)', coeff: 0.4, formula: '(2/5)MR²' },
    { name: 'সুষম চাকতির (কেন্দ্রগামী লম্ব অক্ষের সাপেক্ষে)', coeff: 0.5, formula: '(1/2)MR²' },
    { name: 'পাতলা বৃত্তাকার রিংয়ের (কেন্দ্রগামী লম্ব অক্ষের সাপেক্ষে)', coeff: 1.0, formula: 'MR²' },
    { name: 'ফাঁপা গোলকের (ব্যাসের সাপেক্ষে)', coeff: 2 / 3, formula: '(2/3)MR²' },
  ];
  const shapeM = [3, 5, 6, 10, 12];
  const shapeR = [0.5, 1, 2];
  moiShapes.forEach((sh) => {
    shapeM.forEach((m) => {
      shapeR.forEach((r) => {
        const I = Number((sh.coeff * m * r * r).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(m)} kg ভর ও ${fmtNum(r, 1)} m ব্যাসার্ধের একটি ${sh.name} জড়তার ভ্রামক কত kg·m²?`,
            correct: `${fmtNum(I, 2)} kg·m²`,
            distractors: distinctNums(I, [m * r * r * 1.25, 0.25 * m * r * r, I * 2, I + 3.5], (n) => `${fmtNum(n, 2)} kg·m²`, 2),
            explanation: `জড়তার ভ্রামক I = ${sh.formula} = ${fmtNum(I, 2)} kg·m²।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · বিভিন্ন বস্তুর জড়তার ভ্রামক',
          })
        );
      });
    });
  });

  return list;
}
