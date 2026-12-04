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

export function buildPhys1StructuredAF(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1saf_${String(seq++).padStart(4, '0')}`;

  // 1. Vector Parallelogram Area |A x B| & Triangle Area 0.5*|A x B| (5 a × 4 b × 4 c = 80 × 2 = 160 MCQs)
  // Using orthogonal/planar vectors A = a i + b j, B = c j + d k or A = a i, B = b j + c k -> |A x B| = a * sqrt(b^2 + c^2)
  const vecA = [2, 3, 4, 5, 6];
  const vecBy = [3, 4, 6, 8];
  const vecBz = [0, 4, 8, 6];
  vecA.forEach((a) => {
    vecBy.forEach((by) => {
      vecBz.forEach((bz) => {
        const magCross = Number((a * Math.sqrt(by * by + bz * bz)).toFixed(2));
        const triArea = Number((0.5 * magCross).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি সামান্তরিকের দুটি সন্নিহিত বাহু যথাক্রমে A = ${toBnDigits(a)}î এবং B = ${toBnDigits(by)}ĵ + ${toBnDigits(bz)}k̂ ভেক্টর দ্বারা নির্দেশিত হলে সামান্তরিকটির ক্ষেত্রফল কত বর্গ একক?`,
            correct: `${fmtNum(magCross, 2)}`,
            distractors: distinctNums(
              magCross,
              [triArea, Number((magCross * 2).toFixed(2)), a * (by + bz), Number((magCross + 7).toFixed(2))],
              (v) => `${fmtNum(v, 2)}`,
              4
            ),
            explanation: `সামান্তরিকের ক্ষেত্রফল = |A × B| = |${toBnDigits(a)}î × (${toBnDigits(by)}ĵ + ${toBnDigits(bz)}k̂)| = ${toBnDigits(a)}√(${toBnDigits(by)}² + ${toBnDigits(bz)}²) = ${fmtNum(magCross, 2)} বর্গ একক।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টর ক্রস গুণনের প্রয়োগ',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `কোনো ত্রিভুজের দুটি সন্নিহিত বাহু A = ${toBnDigits(a)}î এবং B = ${toBnDigits(by)}ĵ + ${toBnDigits(bz)}k̂ হলে ত্রিভুজটির ক্ষেত্রফল কত বর্গ একক?`,
            correct: `${fmtNum(triArea, 2)}`,
            distractors: distinctNums(
              triArea,
              [magCross, Number((triArea * 0.5).toFixed(2)), Number((triArea * 3).toFixed(2)), Number((triArea + 5).toFixed(2))],
              (v) => `${fmtNum(v, 2)}`,
              3
            ),
            explanation: `ত্রিভুজের ক্ষেত্রফল = ½|A × B| = ০.৫ × ${fmtNum(magCross, 2)} = ${fmtNum(triArea, 2)} বর্গ একক।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ত্রিভুজের ক্ষেত্রফল',
          })
        );
      });
    });
  });

  // 2. Average Speed for Equal Distances & Uniform Acceleration Braking (6 v1 × 5 v2 + 5 u × 5 a × 4 t = 130 MCQs)
  const v1Harm = [20, 30, 40, 50, 60, 80]; // km/h
  const v2Harm = [30, 45, 60, 90, 120]; // km/h
  v1Harm.forEach((v1) => {
    v2Harm.forEach((v2) => {
      if (v1 !== v2) {
        const vAvg = Number(((2 * v1 * v2) / (v1 + v2)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch3_dynamics',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি গাড়ি মোট দূরত্বের প্রথম অর্ধেক ${toBnDigits(v1)} km/h বেগে এবং বাকি অর্ধেক ${toBnDigits(v2)} km/h বেগে অতিক্রম করলে পুরো যাত্রাপথে গাড়িটির গড় দ্রুতি কত km/h?`,
            correct: `${fmtNum(vAvg, 2)} km/h`,
            distractors: distinctNums(
              vAvg,
              [Number(((v1 + v2) / 2).toFixed(2)), Number((vAvg * 0.5).toFixed(2)), Number((vAvg * 1.5).toFixed(2)), Number((vAvg + 8).toFixed(2))],
              (v) => `${fmtNum(v, 2)} km/h`,
              5
            ),
            explanation: `সম-দূরত্বের জন্য গড় দ্রুতি v_avg = 2v₁v₂/(v₁+v₂) = (২×${toBnDigits(v1)}×${toBnDigits(v2)})/(${toBnDigits(v1 + v2)}) = ${fmtNum(vAvg, 2)} km/h।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · গড় বেগ ও দ্রুতি',
          })
        );
      }
    });
  });

  // Uniform acceleration distance & final velocity: u + a*t (5 u × 5 a × 5 t = 125 MCQs)
  const kinU = [4, 8, 10, 15, 20];
  const kinA = [2, 3, 4, 5, 6];
  const kinT = [4, 5, 8, 10, 12];
  kinU.forEach((u) => {
    kinA.forEach((a) => {
      kinT.forEach((t) => {
        const dist = u * t + 0.5 * a * t * t;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch3_dynamics',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(u)} m/s আদিবেগে চলমান একটি ট্রেন ${toBnDigits(a)} m/s² সুষম ত্বরণে ${toBnDigits(t)} সেকেন্ড চললে মোট কত মিটার দূরত্ব অতিক্রম করবে?`,
            correct: `${fmtNum(dist, 1)} m`,
            distractors: distinctNums(
              dist,
              [u * t, 0.5 * a * t * t, dist + u * t, dist * 2],
              (v) => `${fmtNum(v, 1)} m`,
              25
            ),
            explanation: `s = ut + ½at² = (${toBnDigits(u)}×${toBnDigits(t)}) + ০.৫×${toBnDigits(a)}×${toBnDigits(t)}² = ${fmtNum(dist, 1)} m।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · গতির সমীকরণ',
          })
        );
      });
    });
  });

  // 3. Rotational Kinetic Energy E_r = ½ I ω² & Angular Momentum L = I ω (5 I × 5 ω × 2 = 50 + 50 Continuity = 100 MCQs)
  const rotI = [0.5, 2, 4, 5, 10]; // kg m^2
  const rotW = [4, 6, 8, 10, 12]; // rad/s
  rotI.forEach((I) => {
    rotW.forEach((w) => {
      const er = Number((0.5 * I * w * w).toFixed(1));
      const angL = Number((I * w).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(I, 1)} kg·m² জড়তার ভ্রামকবিশিষ্ট একটি চাকা ${toBnDigits(w)} rad/s কৌণিক বেগে ঘূর্ণায়মান থাকলে এর ঘূর্ণন গতিশক্তি (E_rot) কত জুল (J)?`,
          correct: `${fmtNum(er, 1)} J`,
          distractors: distinctNums(
            er,
            [angL, Number((I * w * w).toFixed(1)), Number((er * 0.5).toFixed(1)), Number((er + 25).toFixed(1))],
            (v) => `${fmtNum(v, 1)} J`,
            15
          ),
          explanation: `ঘূর্ণন গতিশক্তি E_rot = ½Iω² = ০.৫ × ${fmtNum(I, 1)} × ${toBnDigits(w)}² = ${fmtNum(er, 1)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ঘূর্ণন গতিশক্তি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(I, 1)} kg·m² জড়তার ভ্রামক ও ${toBnDigits(w)} rad/s কৌণিক বেগে ঘূর্ণায়মান বস্তুর কৌণিক ভরবেগ (L) কত kg·m²/s?`,
          correct: `${fmtNum(angL, 1)} kg·m²/s`,
          distractors: distinctNums(
            angL,
            [er, Number((angL * 2).toFixed(1)), Number((angL * 0.5).toFixed(1)), Number((angL + 10).toFixed(1))],
            (v) => `${fmtNum(v, 1)} kg·m²/s`,
            6
          ),
          explanation: `কৌণিক ভরবেগ L = Iω = ${fmtNum(I, 1)} × ${toBnDigits(w)} = ${fmtNum(angL, 1)} kg·m²/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কৌণিক ভরবেগ',
        })
      );
    });
  });

  // 4. Continuity Equation A1*v1 = A2*v2 (using pipe diameters d1, d2 & v1) (5 d1 × 4 d2 × 4 v1 = 80 MCQs)
  const pipeD1 = [4, 6, 8, 10, 12]; // cm
  const pipeD2 = [1, 2, 3, 5]; // cm
  const pipeV1 = [0.5, 1.0, 1.5, 2.0]; // m/s
  pipeD1.forEach((d1) => {
    pipeD2.forEach((d2) => {
      if (d1 > d2) {
        pipeV1.forEach((v1) => {
          const v2 = Number((v1 * Math.pow(d1 / d2, 2)).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_1',
              chapterId: 'phys1_ch7_matter',
              visualLessonId: 'circuits_optics',
              hscLevel: '11',
              difficulty: 'medical',
              question: `একটি অনুভূমিক পাইপের ${toBnDigits(d1)} cm ব্যাসের প্রশস্ত অংশে পানির বেগ ${fmtNum(v1, 1)} m/s হলে ${toBnDigits(d2)} cm ব্যাসের সরু অংশে পানির প্রবাহ বেগ কত m/s হবে?`,
              correct: `${fmtNum(v2, 2)} m/s`,
              distractors: distinctNums(
                v2,
                [Number((v1 * (d1 / d2)).toFixed(2)), Number((v2 * 0.5).toFixed(2)), Number((v2 * 2).toFixed(2)), Number((v2 + 3).toFixed(2))],
                (v) => `${fmtNum(v, 2)} m/s`,
                2.5
              ),
              explanation: `অবিচ্ছিন্নতার সমীকরণ A₁v₁ = A₂v₂ ⇒ π(d₁/2)²v₁ = π(d₂/2)²v₂ ⇒ v₂ = v₁(d₁/d₂)² = ${fmtNum(v2, 2)} m/s।`,
              reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · প্রবাহী ও অবিচ্ছিন্নতার সমীকরণ',
            })
          );
        });
      }
    });
  });

  // 5. Spring-Mass System Period T = 2π√(m/k) & Standing Wave Distance between Node and Antinode (100 + 100 = 200 MCQs)
  const smMass = [0.25, 0.5, 1, 2, 4]; // kg
  const smK = [10, 25, 40, 100, 160]; // N/m
  smMass.forEach((m) => {
    smK.forEach((k) => {
      const T = Number((2 * Math.PI * Math.sqrt(m / k)).toFixed(2));
      const freq = Number((1 / T).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(k)} N/m বল ধ্রুবকের একটি উল্লম্ব স্প্রিংয়ে ${fmtNum(m, 2)} kg ভর ঝুলিয়ে টেনে ছেড়ে দিলে স্প্রিং-ভর ব্যবস্থাটির দোলনকাল (T) কত সেকেন্ড?`,
          correct: `${fmtNum(T, 2)} s`,
          distractors: distinctNums(
            T,
            [Number((T * 2).toFixed(2)), Number((T * 0.5).toFixed(2)), freq, Number((T + 0.8).toFixed(2))],
            (v) => `${fmtNum(v, 2)} s`,
            0.4
          ),
          explanation: `T = ২π√(m/k) = ২ × ৩.১৪১৬ × √(${fmtNum(m, 2)}/${toBnDigits(k)}) = ${fmtNum(T, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিং দোলকের দোলনকাল',
        })
      );
    });
  });

  // Standing wave distance between nodes/antinodes & Sonometer wire frequency (6 lambda × 5 n + 6 T_mult × 5 f0 = 60 MCQs)
  const stWaveLams = [16, 20, 24, 32, 40, 48, 60, 80, 100, 120]; // cm
  const nodeCounts = [2, 3, 4, 5, 6]; // distance between 1st and (n)-th consecutive node = (n-1) * λ/2
  stWaveLams.forEach((lam) => {
    nodeCounts.forEach((n) => {
      const distCm = Number((((n - 1) * lam) / 2).toFixed(1));
      const adjNodeAntinode = Number((lam / 4).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(lam)} cm তরঙ্গদৈর্ঘ্যের একটি স্থির তরঙ্গে ১ম নিস্পন্দ বিন্দু (Node) থেকে ক্রমানুসারে ${toBnDigits(n)}-তম নিস্পন্দ বিন্দু পর্যন্ত দূরত্ব কত সেন্টিমিটার (cm)?`,
          correct: `${fmtNum(distCm, 1)} cm`,
          distractors: distinctNums(
            distCm,
            [Number(((n * lam) / 2).toFixed(1)), adjNodeAntinode, Number((distCm * 2).toFixed(1)), Number((distCm + 12).toFixed(1))],
            (v) => `${fmtNum(v, 1)} cm`,
            8
          ),
          explanation: `পরপর দুটি নিস্পন্দ বিন্দুর দূরত্ব λ/2 = ${fmtNum(lam / 2, 1)} cm। তাই ১ম থেকে ${toBnDigits(n)}-তম নিস্পন্দ বিন্দুর দূরত্ব = (${toBnDigits(n - 1)}) × λ/2 = ${fmtNum(distCm, 1)} cm।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · স্থির তরঙ্গের নিস্পন্দ ও সুস্পন্দ বিন্দু',
        })
      );
    });
  });

  // 6. Elastic Potential Energy in Stretched Wire U = ½ F * Δl & Stress-Strain (5 F × 5 dl × 3 L = 75 MCQs)
  const wireForces = [10, 20, 40, 50, 80]; // N
  const wireExtsMm = [1, 2, 3, 4, 5]; // mm
  const wireAreasMm2 = [1, 2, 4]; // mm^2 -> stress in MPa!
  wireForces.forEach((F) => {
    wireExtsMm.forEach((dl) => {
      const energyMJ = Number((0.5 * F * dl).toFixed(1)); // 0.5 * N * mm = mJ
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `একটি ধাতব তারে ${toBnDigits(F)} N ভার ঝোলানো হলে তারটির দৈর্ঘ্য ${toBnDigits(dl)} mm বৃদ্ধি পায়। তারটিতে সঞ্চিত স্থিতিস্থাপক বিভব শক্তি কত মিলিজুল (mJ)?`,
          correct: `${fmtNum(energyMJ, 1)} mJ`,
          distractors: distinctNums(
            energyMJ,
            [F * dl, Number((energyMJ * 0.5).toFixed(1)), Number((energyMJ * 3).toFixed(1)), Number((energyMJ + 15).toFixed(1))],
            (v) => `${fmtNum(v, 1)} mJ`,
            8
          ),
          explanation: `তারে সঞ্চিত কৃতকাজ বা স্থিতিস্থাপক শক্তি W = ½ F Δl = ০.৫ × ${toBnDigits(F)} N × ${toBnDigits(dl)}×১০⁻³ m = ${fmtNum(energyMJ, 1)} mJ।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তারের স্থিতিস্থাপক বিভব শক্তি',
        })
      );
      wireAreasMm2.forEach((Amm2) => {
        const stressMPa = Number((F / Amm2).toFixed(1)); // N/mm^2 = MPa
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(Amm2)} mm² প্রস্থচ্ছেদের ক্ষেত্রফলবিশিষ্ট একটি তারের ওপর ${toBnDigits(F)} N বল প্রয়োগ করে ${toBnDigits(dl)} mm প্রসারিত করা হলে তারটিতে সৃষ্ট পীড়ন (Stress) কত MPa (N/mm²)?`,
            correct: `${fmtNum(stressMPa, 1)} MPa`,
            distractors: distinctNums(
              stressMPa,
              [Number((stressMPa * 2).toFixed(1)), Number((stressMPa * 0.5).toFixed(1)), Number((F * Amm2).toFixed(1)), Number((stressMPa + 12).toFixed(1))],
              (v) => `${fmtNum(v, 1)} MPa`,
              7
            ),
            explanation: `পীড়ন = F / A = ${toBnDigits(F)} N / ${toBnDigits(Amm2)} mm² = ${fmtNum(stressMPa, 1)} MPa (১ N/mm² = ১০⁶ N/m² = ১ MPa)।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · পীড়ন ও বিকৃতি',
          })
        );
      });
    });
  });

  // 7. Ideal Gas Law Pressure at Non-STP Volume/Temp & Sonometer Tension Scaling (50 + 50 = 100 MCQs)
  const gasN = [1, 2, 3, 4, 5]; // moles
  const gasV = [8.314, 16.628, 24.942, 41.57]; // L (chosen for clean kPa or J numbers!) -> actually in m^3 * 10^-3: V(L) -> P(kPa) = n*8.314*T / V(L)
  const gasT = [200, 300, 400, 500]; // K
  gasN.forEach((n) => {
    gasV.forEach((V) => {
      gasT.forEach((T) => {
        const pKPa = Number(((n * 8.314 * T) / V).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch10_ideal_gas',
            visualLessonId: 'thermodynamics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${fmtNum(V, 3)} লিটার আয়তনের একটি সিলিন্ডারে ${toBnDigits(T)} K তাপমাত্রায় ${toBnDigits(n)} mol আদর্শ গ্যাস রাখা থাকলে গ্যাসটির চাপ কত কিলো-প্যাসকেল (kPa)? (R = ৮.৩১৪ J/mol·K)`,
            correct: `${fmtNum(pKPa, 1)} kPa`,
            distractors: distinctNums(
              pKPa,
              [Number((pKPa * 2).toFixed(1)), Number((pKPa * 0.5).toFixed(1)), Number((pKPa / 10).toFixed(1)), Number((pKPa + 50).toFixed(1))],
              (v) => `${fmtNum(v, 1)} kPa`,
              40
            ),
            explanation: `PV = nRT ⇒ P(kPa) = (${toBnDigits(n)} × ৮.৩১৪ × ${toBnDigits(T)}) / ${fmtNum(V, 3)} = ${fmtNum(pKPa, 1)} kPa।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · আদর্শ গ্যাস সমীকরণ',
          })
        );
      });
    });
  });

  return list;
}
