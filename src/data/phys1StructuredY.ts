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

export function buildPhys1StructuredY(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sy_${String(seq++).padStart(4, '0')}`;

  // 1. Vernier Callipers Reading with Zero Error Grid (6 M × 5 V × 3 VC × 2 error = 180 MCQs)
  const mainScalesCm = [2.2, 3.4, 4.1, 5.6, 6.3, 7.5];
  const vernierDivs = [2, 4, 5, 7, 8];
  const vernierConsts = [0.01, 0.02, 0.005];
  const zeroErrors = [0.02, -0.03]; // +0.02 cm, -0.03 cm
  mainScalesCm.forEach((M) => {
    vernierDivs.forEach((V) => {
      vernierConsts.forEach((VC) => {
        zeroErrors.forEach((ze) => {
          const observed = Number((M + V * VC).toFixed(4));
          const trueVal = Number((observed - ze).toFixed(4));
          const zeLabel =
            ze > 0
              ? `+${fmtNum(ze, 3)} cm (ধনাত্মক)`
              : `-${fmtNum(Math.abs(ze), 3)} cm (ঋণাত্মক)`;
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_1',
              chapterId: 'phys1_ch1_measurement',
              visualLessonId: 'circuits_optics',
              hscLevel: '11',
              difficulty: ze < 0 ? 'medical' : 'board',
              question: `একটি ভার্নিয়ার ক্যালিপার্সের প্রধান স্কেল পাঠ ${fmtNum(M, 2)} cm, ভার্নিয়ার সমপাতন ${toBnDigits(V)}, ভার্নিয়ার ধ্রুবক ${fmtNum(VC, 3)} cm এবং যান্ত্রিক ত্রুটি ${zeLabel} হলে বস্তুটির প্রকৃত দৈর্ঘ্য কত cm?`,
              correct: `${fmtNum(trueVal, 3)} cm`,
              distractors: distinctNums(
                trueVal,
                [
                  observed,
                  Number((observed + ze).toFixed(4)),
                  Number((M + V * VC * 2).toFixed(4)),
                  Number((trueVal + 0.05).toFixed(4)),
                ],
                (n) => `${fmtNum(n, 3)} cm`,
                0.02
              ),
              explanation: `প্রকৃত পাঠ L = M + V × VC - (±e) = ${fmtNum(M, 2)} + ${toBnDigits(V)}×${fmtNum(VC, 3)} - (${ze > 0 ? '+' : '-'}${fmtNum(Math.abs(ze), 3)}) = ${fmtNum(trueVal, 3)} cm।`,
              reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · ভার্নিয়ার ক্যালিপার্স',
            })
          );
        });
      });
    });
  });

  // 2. Screw Gauge Least Count & Reading Grid (4 pitches × 5 linear × 7 circular = 140 MCQs)
  const sgConfigs = [
    { pitch: 0.5, divs: 50 },
    { pitch: 1.0, divs: 100 },
    { pitch: 0.5, divs: 100 },
    { pitch: 1.0, divs: 50 },
  ];
  const linReadings = [1, 2, 3, 4, 5];
  const circReadings = [12, 18, 24, 30, 36, 42, 48];
  sgConfigs.forEach(({ pitch, divs }) => {
    const lc = pitch / divs;
    linReadings.forEach((L) => {
      circReadings.forEach((C) => {
        const dMm = Number((L + C * lc).toFixed(4));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch1_measurement',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `একটি স্ক্রু গজের পিচ ${fmtNum(pitch, 2)} mm এবং বৃত্তাকার স্কেলের ভাগসংখ্যা ${toBnDigits(divs)}। রৈখিক স্কেল পাঠ ${toBnDigits(L)} mm এবং বৃত্তাকার স্কেল পাঠ ${toBnDigits(C)} হলে তারের ব্যাস কত mm?`,
            correct: `${fmtNum(dMm, 3)} mm`,
            distractors: distinctNums(
              dMm,
              [
                Number((L + C * lc * 2).toFixed(4)),
                Number((L + (C / 100) * pitch * 2).toFixed(4)),
                Number((L + C * 0.1).toFixed(4)),
                Number((dMm + 0.15).toFixed(4)),
              ],
              (n) => `${fmtNum(n, 3)} mm`,
              0.05
            ),
            explanation: `লঘিষ্ঠ গণন LC = পিচ / ভাগসংখ্যা = ${fmtNum(lc, 4)} mm। মোট ব্যাস = L + C × LC = ${toBnDigits(L)} + ${toBnDigits(C)} × ${fmtNum(lc, 4)} = ${fmtNum(dMm, 3)} mm।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · স্ক্রু গজ',
          })
        );
      });
    });
  });

  // 3. Vector Dot Product & Perpendicularity Grid (7 pairs × 5 multipliers × 4 = 140 MCQs)
  const vecPairs: Array<[number, number, number, number, number, number]> = [
    [2, 3, -1, 4, -2, 2],
    [3, -2, 4, 2, 5, 1],
    [1, 4, 2, 3, -1, 5],
    [4, 2, -3, 1, 5, 2],
    [5, -3, 2, 2, 4, 1],
    [2, -1, 6, 3, 2, -1],
    [6, 1, -2, 1, 4, 5],
  ];
  const scales = [1, 2, 3, 4, 5];
  vecPairs.forEach(([ax, ay, az, bx, by, bz], pIdx) => {
    scales.forEach((k) => {
      const A_x = ax * k;
      const A_y = ay;
      const A_z = az;
      const dot = A_x * bx + A_y * by + A_z * bz;
      const magA = Math.sqrt(A_x * A_x + A_y * A_y + A_z * A_z);
      const magB = Math.sqrt(bx * bx + by * by + bz * bz);
      const cosTheta = Math.max(-1, Math.min(1, dot / (magA * magB)));
      const deg = Number(((Math.acos(cosTheta) * 180) / Math.PI).toFixed(1));

      // Perpendicular unknown m: A_x*bx + m*by + A_z*bz = 0 => m = -(A_x*bx + A_z*bz)/by (use clean integer case)
      const pTarget = 2 * k + pIdx;
      const b_perp_z = 1;
      const a_perp_x = 2;
      const a_perp_y = 3;
      const b_perp_x = pTarget;
      const b_perp_y = 2;
      const a_perp_z = -(a_perp_x * b_perp_x + a_perp_y * b_perp_y) / b_perp_z;

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `দুটি ভেক্টর A = ${toBnDigits(A_x)}î ${A_y >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_y))}ĵ ${A_z >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_z))}k̂ এবং B = ${toBnDigits(bx)}î ${by >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(by))}ĵ ${bz >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(bz))}k̂-এর ডট গুণন (A·B) কত?`,
          correct: `${dot < 0 ? '-' : ''}${toBnDigits(Math.abs(dot))}`,
          distractors: (() => {
            const cands = [dot + 4, dot - 6, dot + 9, Math.abs(dot) + 12, dot * 2 + 1];
            const out: string[] = [];
            const fmtSigned = (v: number) => `${v < 0 ? '-' : ''}${toBnDigits(Math.abs(v))}`;
            const sSet = new Set([fmtSigned(dot)]);
            for (const c of cands) {
              const s = fmtSigned(c);
              if (!sSet.has(s)) {
                sSet.add(s);
                out.push(s);
              }
              if (out.length === 3) break;
            }
            return out;
          })(),
          explanation: `A·B = (${toBnDigits(A_x)})(${toBnDigits(bx)}) + (${toBnDigits(A_y)})(${toBnDigits(by)}) + (${toBnDigits(A_z)})(${toBnDigits(bz)}) = ${dot < 0 ? '-' : ''}${toBnDigits(Math.abs(dot))}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · স্কেলার গুণন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `A = ${toBnDigits(A_x)}î ${A_y >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_y))}ĵ ${A_z >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_z))}k̂ এবং B = ${toBnDigits(bx)}î ${by >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(by))}ĵ ${bz >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(bz))}k̂ ভেক্টরদ্বয়ের মধ্যবর্তী কোণ প্রায় কত ডিগ্রি?`,
          correct: `${fmtNum(deg, 1)}°`,
          distractors: distinctNums(
            deg,
            [90 - deg, deg + 14.5, Math.max(5, deg - 12.5), deg + 24.0],
            (n) => `${fmtNum(n, 1)}°`,
            8
          ),
          explanation: `cosθ = (A·B)/(|A||B|) = ${fmtNum(cosTheta, 3)}, তাই θ ≈ ${fmtNum(deg, 1)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টরের মধ্যবর্তী কোণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `P = ${toBnDigits(a_perp_x)}î + ${toBnDigits(a_perp_y)}ĵ + mk̂ এবং Q = ${toBnDigits(b_perp_x)}î + ${toBnDigits(b_perp_y)}ĵ + k̂ ভেক্টর দুটি পরস্পর লম্ব হলে m-এর মান কত?`,
          correct: `${a_perp_z < 0 ? '-' : ''}${toBnDigits(Math.abs(a_perp_z))}`,
          distractors: (() => {
            const fmtSigned = (v: number) => `${v < 0 ? '-' : ''}${toBnDigits(Math.abs(v))}`;
            const sSet = new Set([fmtSigned(a_perp_z)]);
            const out: string[] = [];
            for (const c of [Math.abs(a_perp_z), a_perp_z + 4, a_perp_z - 3, a_perp_z + 8]) {
              const s = fmtSigned(c);
              if (!sSet.has(s)) {
                sSet.add(s);
                out.push(s);
              }
              if (out.length === 3) break;
            }
            return out;
          })(),
          explanation: `ভেক্টর দুটি লম্ব হলে P·Q = ০ ⇒ (${toBnDigits(a_perp_x)})(${toBnDigits(b_perp_x)}) + (${toBnDigits(a_perp_y)})(${toBnDigits(b_perp_y)}) + m(১) = ০ ⇒ m = ${a_perp_z < 0 ? '-' : ''}${toBnDigits(Math.abs(a_perp_z))}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · লম্ব ভেক্টরের শর্ত',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `A = ${toBnDigits(A_x)}î ${A_y >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_y))}ĵ ${A_z >= 0 ? '+' : '-'} ${toBnDigits(Math.abs(A_z))}k̂ ভেক্টরটির মান (|A|) কত একক?`,
          correct: `${fmtNum(magA, 2)} একক`,
          distractors: distinctNums(
            magA,
            [magA + 2.5, Math.max(1, magA - 1.8), magB, magA + 4.1],
            (n) => `${fmtNum(n, 2)} একক`,
            2
          ),
          explanation: `|A| = √(${toBnDigits(A_x)}² + (${toBnDigits(A_y)})² + (${toBnDigits(A_z)})²) = ${fmtNum(magA, 2)} একক।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টরের মান',
        })
      );
    });
  });

  // 4. River-Boat & Rain-Umbrella Relative Velocity Grid (5 boat speeds × 4 currents × 3 widths × 2 + rain = 140 MCQs)
  const boatVs = [6, 8, 10, 12, 15];
  const riverUs = [2, 3, 4, 5];
  const widths = [120, 240, 360];
  boatVs.forEach((v) => {
    riverUs.forEach((u) => {
      if (u >= v) return;
      const vNetPerp = Math.sqrt(v * v - u * u);
      const angleDeg = Number((90 + (Math.asin(u / v) * 180) / Math.PI).toFixed(1));
      widths.forEach((d) => {
        const minTime = Number((d / v).toFixed(1));
        const shortestPathTime = Number((d / vNetPerp).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `স্রোতের বেগ ${toBnDigits(u)} m/s এবং স্থির পানিতে নৌকার বেগ ${toBnDigits(v)} m/s। ${toBnDigits(d)} m প্রস্থের নদী সর্বনিম্ন সময়ে পার হতে নৌকার কত সেকেন্ড সময় লাগবে?`,
            correct: `${fmtNum(minTime, 1)} s`,
            distractors: distinctNums(
              minTime,
              [shortestPathTime, Number((d / (v + u)).toFixed(1)), Number((d / (v - u)).toFixed(1)), minTime + 8],
              (n) => `${fmtNum(n, 1)} s`,
              5
            ),
            explanation: `সর্বনিম্ন সময়ে পারাপারে নৌকা স্রোতের সাথে ৯০° কোণে চালাতে হয়; t_min = d / v = ${toBnDigits(d)} / ${toBnDigits(v)} = ${fmtNum(minTime, 1)} s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · নদী ও নৌকার বেগ',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `স্রোতের বেগ ${toBnDigits(u)} m/s এবং নৌকার বেগ ${toBnDigits(v)} m/s হলে সোজাসুজি (${toBnDigits(d)} m প্রস্থের) নদী পার হতে স্রোতের সাথে কত কোণে নৌকা চালাতে হবে?`,
            correct: `${fmtNum(angleDeg, 1)}°`,
            distractors: distinctNums(
              angleDeg,
              [180 - angleDeg, 90, Number(((Math.acos(u / v) * 180) / Math.PI).toFixed(1)), angleDeg + 12],
              (n) => `${fmtNum(n, 1)}°`,
              7
            ),
            explanation: `সোজাসুজি পার হতে v cosα + u = ০ ⇒ cosα = -u/v = -${toBnDigits(u)}/${toBnDigits(v)} ⇒ α ≈ ${fmtNum(angleDeg, 1)}°।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · সর্বনিম্ন দূরত্বে নদী পার',
          })
        );
      });
    });
  });

  // Rain-Umbrella extra (5 × 4 = 20 MCQs)
  const rainSpeeds = [8, 10, 12, 15, 20];
  const manSpeeds = [4, 6, 8, 10];
  rainSpeeds.forEach((vr) => {
    manSpeeds.forEach((vm) => {
      const umbDeg = Number(((Math.atan(vm / vr) * 180) / Math.PI).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `বৃষ্টি খাড়া নিচের দিকে ${toBnDigits(vr)} m/s বেগে পড়ছে এবং একজন পথিক অনুভূমিক রাস্তায় ${toBnDigits(vm)} m/s বেগে দৌড়াচ্ছেন। বৃষ্টি থেকে বাঁচতে উল্লম্বের সাথে কত কোণে ছাতা ধরতে হবে?`,
          correct: `${fmtNum(umbDeg, 1)}°`,
          distractors: distinctNums(
            umbDeg,
            [90 - umbDeg, umbDeg + 15, Math.max(5, umbDeg - 10), 45],
            (n) => `${fmtNum(n, 1)}°`,
            8
          ),
          explanation: `tanθ = v_man / v_rain = ${toBnDigits(vm)} / ${toBnDigits(vr)} ⇒ θ = tan⁻¹(${fmtNum(vm / vr, 2)}) ≈ ${fmtNum(umbDeg, 1)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · আপেক্ষিক বেগ (বৃষ্টি ও ছাতা)',
        })
      );
    });
  });

  // 5. Gradient & Divergence of Scalar/Vector Fields Grid (7 × 5 × 4 = 140 MCQs)
  const coeffA = [1, 2, 3, 4, 5, 6, 7];
  const ptCoords: Array<[number, number, number]> = [
    [1, 1, 1],
    [1, 2, 1],
    [2, 1, 2],
    [2, 2, 1],
    [1, 2, 3],
  ];
  coeffA.forEach((a) => {
    ptCoords.forEach(([x, y, z]) => {
      // Scalar φ(x,y,z) = a*x^2*y + y*z^2 => ∇φ = (2axy)i + (ax^2 + z^2)j + (2yz)k
      const gx = 2 * a * x * y;
      const gy = a * x * x + z * z;
      const gz = 2 * y * z;
      const gradMag = Number(Math.sqrt(gx * gx + gy * gy + gz * gz).toFixed(2));

      // Vector F = (a*x^2)i + (2*y*z)j + (3*x*z)k => ∇·F = 2ax + 2z + 3x
      const divVal = 2 * a * x + 2 * z + 3 * x;

      // Vector F2 = (a*x*y)i + (y^2)j + (a*z^2)k => ∇·F2 = ay + 2y + 2az
      const div2Val = a * y + 2 * y + 2 * a * z;

      // Scalar φ2 = a*x*y*z => |∇φ2| = a*sqrt(y^2 z^2 + x^2 z^2 + x^2 y^2)
      const g2x = a * y * z;
      const g2y = a * x * z;
      const g2z = a * x * y;
      const grad2Mag = Number(Math.sqrt(g2x * g2x + g2y * g2y + g2z * g2z).toFixed(2));

      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `স্কেলার ক্ষেত্র φ(x, y, z) = ${toBnDigits(a)}x²y + yz² হলে (${toBnDigits(x)}, ${toBnDigits(y)}, ${toBnDigits(z)}) বিন্দুতে গ্রেডিয়েন্ট |∇φ|-এর মান কত?`,
          correct: `${fmtNum(gradMag, 2)}`,
          distractors: distinctNums(
            gradMag,
            [gx + gy + gz, gradMag + 3.5, Math.max(1, gradMag - 2.4), gradMag * 1.5],
            (n) => `${fmtNum(n, 2)}`,
            3
          ),
          explanation: `∇φ = (${toBnDigits(2 * a)}xy)î + (${toBnDigits(a)}x² + z²)ĵ + (২yz)k̂; (${toBnDigits(x)}, ${toBnDigits(y)}, ${toBnDigits(z)}) বিন্দুতে এটি ${toBnDigits(gx)}î + ${toBnDigits(gy)}ĵ + ${toBnDigits(gz)}k̂, যার মান ${fmtNum(gradMag, 2)}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · গ্রেডিয়েন্ট',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `ভেক্টর ক্ষেত্র F = ${toBnDigits(a)}x²î + ২yzĵ + ৩xzk̂ হলে (${toBnDigits(x)}, ${toBnDigits(y)}, ${toBnDigits(z)}) বিন্দুতে ডাইভারজেন্স (∇·F) কত?`,
          correct: `${toBnDigits(divVal)}`,
          distractors: distinctNums(divVal, [divVal + 4, Math.max(1, divVal - 3), div2Val, divVal + 7], (n) => `${toBnDigits(Math.round(n))}`, 3),
          explanation: `∇·F = ∂(${toBnDigits(a)}x²)/∂x + ∂(২yz)/∂y + ∂(৩xz)/∂z = ${toBnDigits(2 * a)}x + ২z + ৩x = ${toBnDigits(divVal)}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ডাইভারজেন্স',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `ভেক্টর ক্ষেত্র G = ${toBnDigits(a)}xyî + y²ĵ + ${toBnDigits(a)}z²k̂ হলে (${toBnDigits(x)}, ${toBnDigits(y)}, ${toBnDigits(z)}) বিন্দুতে ∇·G-এর মান কত?`,
          correct: `${toBnDigits(div2Val)}`,
          distractors: distinctNums(div2Val, [div2Val + 3, Math.max(1, div2Val - 4), divVal, div2Val + 8], (n) => `${toBnDigits(Math.round(n))}`, 2),
          explanation: `∇·G = ∂(${toBnDigits(a)}xy)/∂x + ∂(y²)/∂y + ∂(${toBnDigits(a)}z²)/∂z = ${toBnDigits(a)}y + ২y + ${toBnDigits(2 * a)}z = ${toBnDigits(div2Val)}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টর ক্যালকুলাস',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `স্কেলার ফাংশন ψ = ${toBnDigits(a)}xyz হলে (${toBnDigits(x)}, ${toBnDigits(y)}, ${toBnDigits(z)}) বিন্দুতে |∇ψ|-এর মান কত?`,
          correct: `${fmtNum(grad2Mag, 2)}`,
          distractors: distinctNums(grad2Mag, [g2x + g2y + g2z, grad2Mag + 2.5, Math.max(1, grad2Mag - 1.5), grad2Mag + 6], (n) => `${fmtNum(n, 2)}`, 2),
          explanation: `∇ψ = ${toBnDigits(a)}(yzî + xzĵ + xyk̂); প্রদত্ত বিন্দুতে মান = ${fmtNum(grad2Mag, 2)}।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · স্কেলার ক্ষেত্রের গ্রেডিয়েন্ট',
        })
      );
    });
  });

  return list;
}
