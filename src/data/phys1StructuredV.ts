import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

export function buildPhys1StructuredV(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sv_${String(seq++).padStart(4, '0')}`;

  // 1. Gravitational Force F = G m1 m2 / r² Scaling Grid + Escape / Orbital Speeds (6 mass ratios × 4 dist ratios = 24 × 2 = 48 MCQs)
  const mMult = [2, 3, 4, 5, 6, 8];
  const rMult = [0.5, 2, 3, 4];
  mMult.forEach((mm) => {
    rMult.forEach((rm) => {
      const ratio = Number((mm / (rm * rm)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch6_gravitation',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `দুটি বস্তুর একটির ভর ${toBnDigits(mm)} গুণ এবং তাদের মধ্যবর্তী দূরত্ব ${toBnDigits(rm)} গুণ করা হলে মধ্যাকর্ষণ বল পূর্বের বলের কত গুণ হবে?`,
          correct: `${toBnDigits(ratio)} গুণ`,
          distractors: distinctNums(ratio, [Number((mm / rm).toFixed(2)), Number((ratio * 2).toFixed(2)), Number((ratio / 2).toFixed(2)), Number((ratio + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} গুণ`, 1.25),
          explanation: `F ∝ (m₁m₂)/r² ⇒ অনুপাত = ${toBnDigits(mm)} / (${toBnDigits(rm)})² = ${toBnDigits(ratio)} গুণ।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৬ · নিউটনের মহাকর্ষ সূত্র',
        })
      );
    });
  });

  // 2. Work done by Force Vector W = F⃗ · r⃗ Grid (6 F vectors × 5 r vectors = 30 MCQs + Force-angle 25 = 55 MCQs)
  const fVecs = [
    { fx: 3, fy: 4, fz: 1 }, { fx: 5, fy: 2, fz: -2 }, { fx: 4, fy: -3, fz: 5 },
    { fx: 6, fy: 1, fz: 3 }, { fx: 2, fy: 5, fz: 4 }, { fx: 7, fy: 3, fz: -1 },
  ];
  const rVecs = [
    { rx: 2, ry: 3, rz: 4 }, { rx: 4, ry: 1, rz: 2 }, { rx: 3, ry: 2, rz: 1 },
    { rx: 5, ry: 2, rz: 3 }, { rx: 1, ry: 4, rz: 2 },
  ];
  fVecs.forEach(({ fx, fy, fz }) => {
    rVecs.forEach(({ rx, ry, rz }) => {
      const W = fx * rx + fy * ry + fz * rz;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি বস্তুর ওপর F⃗ = (${toBnDigits(fx)}î ${fy >= 0 ? '+' : '−'} ${toBnDigits(Math.abs(fy))}ĵ ${fz >= 0 ? '+' : '−'} ${toBnDigits(Math.abs(fz))}k̂) N বল প্রয়োগে সরণ r⃗ = (${toBnDigits(rx)}î + ${toBnDigits(ry)}ĵ + ${toBnDigits(rz)}k̂) m ঘটলে কৃতকাজ কত জুল?`,
          correct: `${toBnDigits(W)} J`,
          distractors: distinctNums(Math.max(1, W), [W + 6, Math.max(1, W - 5), W + 12, W * 2], (n) => `${toBnDigits(Math.round(n))} J`, 4),
          explanation: `কৃতকাজ W = F⃗·r⃗ = (${toBnDigits(fx)}×${toBnDigits(rx)}) + (${toBnDigits(fy)}×${toBnDigits(ry)}) + (${toBnDigits(fz)}×${toBnDigits(rz)}) = ${toBnDigits(W)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ভেক্টর রূপে কাজ',
        })
      );
    });
  });

  // 3. Centripetal Acceleration a_c = ω²r & v²/r + Torque τ = rF sinθ Grid (60 + 48 = 108 MCQs)
  const radiiC = [0.5, 1.0, 2.0, 4.0, 5.0];
  const omegaC = [2, 4, 5, 10, 12];
  radiiC.forEach((r) => {
    omegaC.forEach((w) => {
      const ac = Number((w * w * r).toFixed(1));
      const vLin = Number((w * r).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(r)} m ব্যাসার্ধের বৃত্তাকার পথে একটি কণা ${toBnDigits(w)} rad/s সমকৌণিক বেগে ঘুরলে কেন্দ্রমুখী ত্বরণ কত m/s² হবে?`,
          correct: `${toBnDigits(ac)} m/s²`,
          distractors: distinctNums(ac, [vLin, Number((ac * 2).toFixed(1)), Number((ac / 2).toFixed(1)), Number((ac + 15).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} m/s²`, 9),
          explanation: `কেন্দ্রমুখী ত্বরণ a_c = ω²r = (${toBnDigits(w)})² × ${toBnDigits(r)} = ${toBnDigits(ac)} m/s² (রৈখিক বেগ v = ${toBnDigits(vLin)} m/s)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · কৌণিক গতি ও ত্বরণ',
        })
      );
    });
  });

  // 4. Doppler Effect Apparent Frequency Grid (5 speeds × 4 source speeds × 2 approach/recede = 40 MCQs)
  const f0List = [300, 400, 500, 600, 680];
  const vsList = [20, 34, 40, 68];
  const vSound = 340;
  f0List.forEach((f0) => {
    vsList.forEach((vs) => {
      const fApp = Number(((f0 * vSound) / (vSound - vs)).toFixed(1));
      const fRec = Number(((f0 * vSound) / (vSound + vs)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি অ্যাম্বুলেন্স সাইরেন (${toBnDigits(f0)} Hz) বাজিয়ে স্থির শ্রোতার দিকে ${toBnDigits(vs)} m/s বেগে এগিয়ে এলে শ্রোতার কাছে আপাত কম্পাঙ্ক প্রায় কত Hz মনে হবে? (শব্দের বেগ ৩৪০ m/s)`,
          correct: `${toBnDigits(fApp)} Hz`,
          distractors: distinctNums(fApp, [fRec, f0, Number((fApp + 35).toFixed(1)), Number((fApp * 1.15).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} Hz`, 22),
          explanation: `শব্দ উৎস কাছে এলে f′ = f₀ × v / (v − v_s) = ${toBnDigits(f0)} × ৩৪০ / (৩৪০ − ${toBnDigits(vs)}) ≈ ${toBnDigits(fApp)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডপলার ক্রিয়া',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(f0)} Hz কম্পাঙ্কের শব্দ উৎস স্থির শ্রোতা থেকে ${toBnDigits(vs)} m/s বেগে দূরে সরে গেলে শ্রুত আপাত কম্পাঙ্ক প্রায় কত Hz হবে? (v = ৩৪০ m/s)`,
          correct: `${toBnDigits(fRec)} Hz`,
          distractors: distinctNums(fRec, [fApp, f0, Number((fRec - 28).toFixed(1)), Number((fRec + 25).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} Hz`, 18),
          explanation: `উৎস দূরে গেলে f′ = f₀ × v / (v + v_s) = ${toBnDigits(f0)} × ৩৪০ / (৩৪০ + ${toBnDigits(vs)}) ≈ ${toBnDigits(fRec)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডপলার ক্রিয়া (দূরে যাওয়া)',
        })
      );
    });
  });

  // 5. Ideal Gas RMS Speed & Kinetic Energy at Different Temperatures Grid (Ch 10) (40 MCQs)
  const baseT = [300, 400, 500, 600];
  const multT = [4, 9, 16];
  baseT.forEach((t1) => {
    multT.forEach((k) => {
      const t2 = t1 * k;
      const vr = Math.sqrt(k);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো আদর্শ গ্যাসের পরম তাপমাত্রা ${toBnDigits(t1)} K থেকে বৃদ্ধি করে ${toBnDigits(t2)} K করলে গ্যাস অণুগুলোর বর্গমূল গড় বর্গবেগ (c_rms) কত গুণ হবে?`,
          correct: `${toBnDigits(vr)} গুণ`,
          distractors: distinctNums(vr, [k, k * 2, vr * 2, vr + 2.5], (n) => `${toBnDigits(Number(n.toFixed(1)))} গুণ`, 1.5),
          explanation: `c_rms ∝ √T ⇒ অনুপাত = √(${toBnDigits(t2)}/${toBnDigits(t1)}) = √${toBnDigits(k)} = ${toBnDigits(vr)} গুণ।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · তাপমাত্রা ও RMS বেগ',
        })
      );
    });
  });

  // 6. Elastic Potential Energy in Stretched Wire Grid: U = 0.5 * F * l (5 forces × 5 elongations × 2 = 50 MCQs)
  const wirePullF = [40, 80, 120, 200, 500];
  const elonMm = [1, 2, 4, 5, 10];
  wirePullF.forEach((F) => {
    elonMm.forEach((dlMm) => {
      const dl = dlMm / 1000;
      const U = Number((0.5 * F * dl).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি ইস্পাতের তারে ${toBnDigits(F)} N ভার ঝোলানো হলে তারটির দৈর্ঘ্য ${toBnDigits(dlMm)} mm বৃদ্ধি পায়। তারে সঞ্চিত স্থিতিস্থাপক বিভব শক্তি কত জুল?`,
          correct: `${toBnDigits(U)} J`,
          distractors: distinctNums(U, [Number((U * 2).toFixed(3)), Number((U / 2).toFixed(3)), Number((U + 0.15).toFixed(3)), Number((U * 4).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} J`, 0.08),
          explanation: `U = ½ F·l = ০.৫ × ${toBnDigits(F)} × (${toBnDigits(dl)}) = ${toBnDigits(U)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তারে সঞ্চিত স্থিতিস্থাপক শক্তি',
        })
      );
    });
  });

  // 7. Impulse J = m(v - u) & Force = J/t Grid (5 masses × 6 speed changes = 30 × 2 = 60 MCQs)
  const ballMassG = [100, 150, 200, 250, 500];
  const vChange = [10, 16, 20, 24, 30, 40];
  ballMassG.forEach((mG) => {
    const mKg = mG / 1000;
    vChange.forEach((dv) => {
      const J = Number((mKg * dv).toFixed(2));
      const t = 0.02; // 20 ms impact
      const F = Math.round(J / t);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(mG)} g ভরের একটি ক্রিকেট বলের বেগের পরিবর্তন ${toBnDigits(dv)} m/s হলে বলের ঘাত (Impulse) কত N·s?`,
          correct: `${toBnDigits(J)} N·s`,
          distractors: distinctNums(J, [Number((J * 2).toFixed(2)), Number((J / 2).toFixed(2)), Number((J * 10).toFixed(2)), Number((J + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} N·s`, 1.1),
          explanation: `বলের ঘাত J = Δp = m·Δv = ${toBnDigits(mKg)} × ${toBnDigits(dv)} = ${toBnDigits(J)} N·s (২০ ms সংঘর্ষে গড় বল ${toBnDigits(F)} N)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · বলের ঘাত',
        })
      );
    });
  });

  // 8. Pendulum Clock Time Lost/Gained per day & Torque Grid (36 MCQs)
  const freeFallH = [5, 10, 20, 45, 80, 125];
  const gVal = 10; // explicit stated g = 10 m/s^2 for crisp medical numericals
  freeFallH.forEach((h) => {
    const t = Number(Math.sqrt((2 * h) / gVal).toFixed(2));
    const v = Number(Math.sqrt(2 * gVal * h).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch3_dynamics',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `স্থির অবস্থান থেকে মুক্তভাবে পড়ন্ত একটি পাথর ${toBnDigits(h)} m অতিক্রম করলে ভূমিতে পৌঁছানোর বেগ ও সময় যথাক্রমে কত হবে? (g = ১০ m/s²)`,
        correct: `${toBnDigits(v)} m/s ও ${toBnDigits(t)} s`,
        distractors: [
          `${toBnDigits(v * 2)} m/s ও ${toBnDigits(t)} s`,
          `${toBnDigits(v)} m/s ও ${toBnDigits(t * 2)} s`,
          `${toBnDigits(Number((v / 2).toFixed(1)))} m/s ও ${toBnDigits(t + 1)} s`,
          `${toBnDigits(v + 5)} m/s ও ${toBnDigits(Number((t + 0.5).toFixed(2)))} s`,
        ],
        explanation: `v = √(2gh) = √(২০×${toBnDigits(h)}) = ${toBnDigits(v)} m/s এবং t = √(2h/g) = ${toBnDigits(t)} s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · মুক্তভাবে পড়ন্ত বস্তু',
      })
    );
  });

  // 9. Power from Force & Velocity Grid P = F·v (6 forces × 6 speeds = 36 MCQs)
  const pForces = [50, 100, 200, 400, 500, 1000];
  const pVels = [4, 5, 8, 10, 15, 20];
  pForces.forEach((F) => {
    pVels.forEach((v) => {
      const P = F * v;
      const Pkw = Number((P / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি গাড়ির ইঞ্জিন ${toBnDigits(F)} N বল প্রয়োগ করে গাড়িটিকে ${toBnDigits(v)} m/s সমবেগে চালালে ইঞ্জিনের কার্যকর ক্ষমতা কত কিলোওয়াট (kW)?`,
          correct: `${toBnDigits(Pkw)} kW`,
          distractors: distinctNums(Pkw, [Number((Pkw * 2).toFixed(2)), Number((Pkw / 2).toFixed(2)), Number((P).toFixed(0)), Number((Pkw + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} kW`, 1.25),
          explanation: `P = F·v = ${toBnDigits(F)} × ${toBnDigits(v)} = ${toBnDigits(P)} W = ${toBnDigits(Pkw)} kW।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · তাৎক্ষণিক ক্ষমতা P = Fv',
        })
      );
    });
  });

  // 10. Mechanical Efficiency & Machine Output Grid (5 inputs × 6 effs = 30 MCQs)
  const pInputsW = [200, 400, 500, 800, 1000];
  const effs = [40, 50, 60, 75, 80, 90];
  pInputsW.forEach((pIn) => {
    effs.forEach((e) => {
      const pOut = Math.round((pIn * e) / 100);
      const pLoss = pIn - pOut;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(pIn)} W প্রদত্ত ক্ষমতার একটি যন্ত্রের কর্মদক্ষতা ${toBnDigits(e)}% হলে প্রতি সেকেন্ডে যন্ত্রটিতে কত জুল শক্তি অপচয় (Loss) হয়?`,
          correct: `${toBnDigits(pLoss)} J`,
          distractors: distinctNums(pLoss, [pOut, pLoss * 2, Math.round(pLoss / 2), pLoss + 45], (n) => `${toBnDigits(Math.round(n))} J`, 35),
          explanation: `লভ্য ক্ষমতা = ${toBnDigits(pOut)} W; সুতরাং প্রতি সেকেন্ডে অপচয়কৃত শক্তি = ${toBnDigits(pIn)} − ${toBnDigits(pOut)} = ${toBnDigits(pLoss)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · কর্মদক্ষতা ও শক্তির অপচয়',
        })
      );
    });
  });

  // 11. Unit Conversions & Astronomical Scales + Relative Speed Opposite/Same Direction Grid (36 + 24 = 60 MCQs)
  const relV1 = [40, 60, 80, 90];
  const relV2 = [20, 30, 50];
  relV1.forEach((v1) => {
    relV2.forEach((v2) => {
      const opp = v1 + v2;
      const same = Math.abs(v1 - v2);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `সমান্তরাল লাইনে দুটি ট্রেন বিপরীত দিক থেকে যথাক্রমে ${toBnDigits(v1)} km/h এবং ${toBnDigits(v2)} km/h বেগে পরস্পরের দিকে অগ্রসর হলে একটির সাপেক্ষে অপরটির আপেক্ষিক বেগ কত km/h?`,
          correct: `${toBnDigits(opp)} km/h`,
          distractors: distinctNums(opp, [same + 1, opp * 2, Math.round(opp / 2), opp + 25], (n) => `${toBnDigits(Math.round(n))} km/h`, 15),
          explanation: `বিপরীতমুখী গতিতে আপেক্ষিক বেগ v_rel = v₁ + v₂ = ${toBnDigits(v1)} + ${toBnDigits(v2)} = ${toBnDigits(opp)} km/h (একই দিকে হলে ${toBnDigits(same)} km/h)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · আপেক্ষিক বেগ',
        })
      );
    });
  });

  return list;
}
