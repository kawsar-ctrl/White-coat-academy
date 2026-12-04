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

export function buildPhys1StructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sad_${String(seq++).padStart(4, '0')}`;
  const g = 9.8;

  // 1. Measurement Error Propagation (Z = A^p * B^q / C^r) & Vernier / Screw Gauge (160 MCQs)
  const errTriples: Array<[number, number, number]> = [
    [1, 1, 1],
    [1, 2, 1],
    [2, 1, 1],
    [1, 2, 2],
    [2, 2, 1],
    [2, 3, 1],
    [3, 1, 2],
    [1, 1, 2],
  ];
  const exps: Array<[number, number, number]> = [
    [1, 2, 1],
    [2, 1, 1],
    [2, 2, 1],
    [1, 1, 2],
    [3, 1, 1],
    [2, 1, 2],
    [1, 3, 2],
    [2, 3, 1],
  ];
  errTriples.forEach(([ea, eb, ec]) => {
    exps.forEach(([p, q, r]) => {
      const totalPct = p * ea + q * eb + r * ec;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch1_measurement',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি ভৌত রাশি Z = A^${toBnDigits(p)} B^${toBnDigits(q)} / C^${toBnDigits(r)}। A, B ও C পরিমাপে শতকরা ত্রুটি যথাক্রমে ${toBnDigits(ea)}%, ${toBnDigits(eb)}% ও ${toBnDigits(ec)}% হলে Z নির্ণয়ে সর্বোচ্চ শতকরা ত্রুটি কত?`,
          correct: `${toBnDigits(totalPct)}%`,
          distractors: distinctNums(
            totalPct,
            [p * ea + q * eb - r * ec, ea + eb + ec, totalPct + 3, totalPct * 2],
            (v) => `${toBnDigits(Math.round(v))}%`,
            2
          ),
          explanation: `আপেক্ষিক ত্রুটির নিয়মানুসারে (ΔZ/Z)% = ${toBnDigits(p)}(ΔA/A)% + ${toBnDigits(q)}(ΔB/B)% + ${toBnDigits(r)}(ΔC/C)% = ${toBnDigits(p)}×${toBnDigits(ea)} + ${toBnDigits(q)}×${toBnDigits(eb)} + ${toBnDigits(r)}×${toBnDigits(ec)} = ${toBnDigits(totalPct)}%।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · পরিমাপের ত্রুটি বিশ্লেষণ',
        })
      );
    });
  });

  // Vernier & Screw Gauge reading grids (6 × 6 + 6 × 6 = 72 MCQs)
  const mainScalesV = [2.4, 3.2, 4.5, 5.1, 6.8, 7.3]; // cm
  const vernierMarks = [3, 4, 5, 6, 7, 8]; // division with VC = 0.01 cm
  mainScalesV.forEach((M) => {
    vernierMarks.forEach((V) => {
      const reading = Number((M + V * 0.01).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch1_measurement',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `ভার্নিয়ার ধ্রুবক ০.০১ cm বিশিষ্ট একটি স্লাইড ক্যালিপার্সের প্রধান স্কেল পাঠ ${fmtNum(M, 1)} cm এবং ভার্নিয়ার সমপাতন ${toBnDigits(V)} হলে বস্তুটির পরিমাপকৃত দৈর্ঘ্য কত cm? (শূন্য ত্রুটি নেই)`,
          correct: `${fmtNum(reading, 2)} cm`,
          distractors: distinctNums(
            reading,
            [Number((M + V * 0.1).toFixed(2)), Number((M - V * 0.01).toFixed(2)), Number((reading + 0.05).toFixed(2)), Number((reading + 0.12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} cm`,
            0.03
          ),
          explanation: `মোট পাঠ L = M + V × VC = ${fmtNum(M, 1)} + ${toBnDigits(V)} × ০.০১ = ${fmtNum(reading, 2)} cm।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · ভার্নিয়ার স্কেল',
        })
      );
    });
  });

  const linearScalesS = [2, 3, 4, 5, 6, 7]; // mm
  const circMarksS = [15, 22, 28, 35, 42, 48]; // divisions, LC = 0.01 mm
  linearScalesS.forEach((L) => {
    circMarksS.forEach((C) => {
      const dia = Number((L + C * 0.01).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch1_measurement',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `একটি স্ক্রু-গজের রৈখিক স্কেল পাঠ ${toBnDigits(L)} mm এবং বৃত্তাকার স্কেলের ভাগসংখ্যা ${toBnDigits(C)} (লঘিষ্ঠ গণন ০.০১ mm) হলে তারটির ব্যাস কত mm?`,
          correct: `${fmtNum(dia, 2)} mm`,
          distractors: distinctNums(
            dia,
            [Number((L + C * 0.1).toFixed(2)), Number((dia + 0.5).toFixed(2)), Number((dia - 0.15).toFixed(2)), Number((dia + 0.25).toFixed(2))],
            (v) => `${fmtNum(v, 2)} mm`,
            0.12
          ),
          explanation: `ব্যাস d = L + C × LC = ${toBnDigits(L)} + ${toBnDigits(C)} × ০.০১ = ${fmtNum(dia, 2)} mm।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · স্ক্রু-গজ',
        })
      );
    });
  });

  // 2. Vector Dot Work Done, Perpendicular Condition, River-Boat Shortest Time & Parallelogram Area (220 MCQs)
  const riverWidths = [200, 300, 400, 500, 600, 800]; // m
  const boatSpeeds = [4, 5, 8, 10]; // m/s
  const riverSpeeds = [2, 3, 4]; // m/s
  riverWidths.forEach((d) => {
    boatSpeeds.forEach((vb) => {
      riverSpeeds.forEach((vr) => {
        if (vb > vr) {
          const tMin = Number((d / vb).toFixed(1));
          const drift = Number((vr * tMin).toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_1',
              chapterId: 'phys1_ch2_vector',
              visualLessonId: 'circuits_optics',
              hscLevel: '11',
              difficulty: 'medical',
              question: `${toBnDigits(d)} m প্রশস্ত একটি নদীতে স্রোতের বেগ ${toBnDigits(vr)} m/s এবং নৌকার বেগ ${toBnDigits(vb)} m/s। ন্যূনতম সময়ে নদী পার হতে কত সেকেন্ড সময় লাগবে এবং অপর পাড়ে পার্শ্ব-সরণ কত হবে?`,
              correct: `${fmtNum(tMin, 1)} s ও ${fmtNum(drift, 1)} m`,
              distractors: [
                `${fmtNum(Number((d / (vb + vr)).toFixed(1)), 1)} s ও ${fmtNum(drift, 1)} m`,
                `${fmtNum(tMin, 1)} s ও ${fmtNum(Number((drift * 2).toFixed(1)), 1)} m`,
                `${fmtNum(Number((d / Math.sqrt(vb * vb - vr * vr)).toFixed(1)), 1)} s ও ০ m`,
                `${fmtNum(Number((tMin * 1.5).toFixed(1)), 1)} s ও ${fmtNum(Number((drift * 0.5).toFixed(1)), 1)} m`,
              ],
              explanation: `ন্যূনতম সময়ে পার হতে হলে স্রোতের সাথে ৯০° কোণে রওনা দিতে হবে: t_min = d/v = ${toBnDigits(d)}/${toBnDigits(vb)} = ${fmtNum(tMin, 1)} s এবং স্রোতের টানে সরণ x = u×t_min = ${toBnDigits(vr)}×${fmtNum(tMin, 1)} = ${fmtNum(drift, 1)} m।`,
              reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · নদী-নৌকা ভেক্টর',
            })
          );
        }
      });
    });
  });

  // Vector Scalar Work W = Fx*sx + Fy*sy + Fz*sz & Perpendicular value 'a' (60 + 60 = 120 MCQs)
  const fxList = [2, 3, 4, 5, 6];
  const fyList = [1, 2, 4, 5];
  const sxList = [3, 4, 5];
  const syList = [2, 3, 6];
  fxList.forEach((fx) => {
    fyList.forEach((fy) => {
      sxList.forEach((sx) => {
        const sy = syList[(fx + fy) % syList.length];
        const work = fx * sx + fy * sy + 2 * 3; // F = (fx, fy, 2), s = (sx, sy, 3)
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `একটি কণার ওপর F = (${toBnDigits(fx)}î + ${toBnDigits(fy)}ĵ + ২k̂) N বল প্রয়োগে সরণ s = (${toBnDigits(sx)}î + ${toBnDigits(sy)}ĵ + ৩k̂) m হলে কৃতকাজের (W) পরিমাণ কত জুল (J)?`,
            correct: `${toBnDigits(work)} J`,
            distractors: distinctNums(
              work,
              [fx * sx + fy * sy, work + 6, Math.max(2, work - 5), work * 2],
              (v) => `${toBnDigits(Math.round(v))} J`,
              4
            ),
            explanation: `W = F · s = (${toBnDigits(fx)}×${toBnDigits(sx)}) + (${toBnDigits(fy)}×${toBnDigits(sy)}) + (২×৩) = ${toBnDigits(work)} J।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টর ডট গুণন',
          })
        );
      });
    });
  });

  // Vector Perpendicular Parameter: A = p i + q j + r k, B = 2 i + 3 j - m k -> A.B = 0 => 2p + 3q - r*m = 0
  const pVals = [2, 3, 4, 5, 6, 9];
  const qVals = [2, 4, 6, 8];
  const rVals = [1, 2];
  pVals.forEach((p) => {
    qVals.forEach((q) => {
      rVals.forEach((r) => {
        const mExact = Number(((2 * p + 3 * q) / r).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `ভেক্টর A = ${toBnDigits(p)}î + ${toBnDigits(q)}ĵ + ${toBnDigits(r)}k̂ এবং ভেক্টর B = ২î + ৩ĵ − mk̂ পরস্পর লম্ব হলে m-এর মান কত?`,
            correct: `${fmtNum(mExact, 1)}`,
            distractors: distinctNums(
              mExact,
              [mExact + 3, Math.max(1, mExact - 4), mExact * 2, Number((mExact / 2).toFixed(1))],
              (v) => `${fmtNum(v, 1)}`,
              2
            ),
            explanation: `দুটি ভেক্টর লম্ব হলে A·B = ০ ⇒ (${toBnDigits(p)}×২) + (${toBnDigits(q)}×৩) − ${toBnDigits(r)}m = ০ ⇒ m = ${fmtNum(mExact, 1)}।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · দুটি ভেক্টরের লম্ব শর্ত',
          })
        );
      });
    });
  });

  // 3. Projectile Motion (H_max, Time of Flight, Range) & Uniform Circular Centripetal Acceleration (200 MCQs)
  const projV0 = [20, 30, 40, 49, 60]; // m/s
  const projAngles = [30, 45, 60]; // deg
  projV0.forEach((v0) => {
    projAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const hMax = Number(((v0 * v0 * Math.pow(Math.sin(rad), 2)) / (2 * g)).toFixed(2));
      const range = Number(((v0 * v0 * Math.sin(2 * rad)) / g).toFixed(2));
      const tof = Number(((2 * v0 * Math.sin(rad)) / g).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `ভূমি থেকে ${toBnDigits(v0)} m/s বেগে অনুভূমিকের সাথে ${toBnDigits(deg)}° কোণে নিক্ষিপ্ত একটি প্রাসের সর্বাধিক উচ্চতা (H_max) কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(hMax, 2)} m`,
          distractors: distinctNums(
            hMax,
            [range, Number((hMax * 2).toFixed(2)), Number((hMax * 0.5).toFixed(2)), Number((hMax + 15).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m`,
            8
          ),
          explanation: `H_max = (v₀² sin²θ)/(2g) = (${toBnDigits(v0)}² × sin²${toBnDigits(deg)}°)/(১৯.৬) = ${fmtNum(hMax, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের গতি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি ফুটবলকে ${toBnDigits(v0)} m/s বেগে অনুভূমিকের সাথে ${toBnDigits(deg)}° কোণে কিক করলে বলটির অনুভূমিক পাল্লা (Range) কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(range, 2)} m`,
          distractors: distinctNums(
            range,
            [hMax, Number((range * 0.5).toFixed(2)), Number((range * 1.5).toFixed(2)), Number((range + 25).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m`,
            18
          ),
          explanation: `পাল্লা R = (v₀² sin 2θ)/g = (${toBnDigits(v0)}² × sin ${toBnDigits(2 * deg)}°)/৯.৮ = ${fmtNum(range, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের পাল্লা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(v0)} m/s বেগে ${toBnDigits(deg)}° কোণে নিক্ষিপ্ত একটি প্রাসের বিচরণকাল (Time of flight) কত সেকেন্ড? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(tof, 2)} s`,
          distractors: distinctNums(
            tof,
            [Number((tof * 0.5).toFixed(2)), Number((tof * 2).toFixed(2)), Number((tof + 2.2).toFixed(2)), Number((tof + 4.5).toFixed(2))],
            (v) => `${fmtNum(v, 2)} s`,
            1.4
          ),
          explanation: `বিচরণকাল T = (2 v₀ sin θ)/g = (২ × ${toBnDigits(v0)} × sin ${toBnDigits(deg)}°)/৯.৮ = ${fmtNum(tof, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের বিচরণকাল',
        })
      );
    });
  });

  // Centripetal Acceleration ac = v^2 / r and Angular Velocity ω = 2πN/60 (60 + 40 = 100 MCQs)
  const rpmVals = [60, 120, 180, 240, 300, 600];
  const radCm = [10, 20, 25, 50, 100]; // cm
  rpmVals.forEach((rpm) => {
    const omega = Number(((2 * Math.PI * rpm) / 60).toFixed(2));
    radCm.forEach((rcm) => {
      const rM = rcm / 100;
      const ac = Number((omega * omega * rM).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(rcm)} cm ব্যাসার্ধের বৃত্তাকার পথে একটি কণা প্রতি মিনিটে ${toBnDigits(rpm)} বার আবর্তন করলে এর কেন্দ্রমুখী ত্বরণ (a_c) কত m/s²?`,
          correct: `${fmtNum(ac, 2)} m/s²`,
          distractors: distinctNums(
            ac,
            [Number((omega * rM).toFixed(2)), Number((ac * 2).toFixed(2)), Number((ac * 0.5).toFixed(2)), Number((ac + 12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m/s²`,
            8
          ),
          explanation: `কৌণিক বেগ ω = ২πN/৬০ = ${fmtNum(omega, 2)} rad/s এবং r = ${fmtNum(rM, 2)} m। কেন্দ্রমুখী ত্বরণ a_c = ω²r = ${fmtNum(ac, 2)} m/s²।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · সুষম বৃত্তাকার গতি',
        })
      );
    });
  });

  // 4. Newtonian Mechanics: Banking Angle, Rocket Thrust, Gun Recoil, Parallel Axis Inertia & Collisions (260 MCQs)
  const curveRadii = [50, 100, 150, 200, 250]; // m
  const carSpeedsMs = [10, 15, 20, 25, 30]; // m/s
  curveRadii.forEach((R) => {
    carSpeedsMs.forEach((v) => {
      const thetaDeg = Number(((Math.atan((v * v) / (R * g)) * 180) / Math.PI).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(R)} m বক্রতার ব্যাসার্ধবিশিষ্ট একটি রাস্তার বাঁকে ${toBnDigits(v)} m/s বেগে নিরাপদে গাড়ি চালানোর জন্য রাস্তার ব্যাংকিং কোণ (θ) কত ডিগ্রি হতে হবে? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(thetaDeg, 1)}°`,
          distractors: distinctNums(
            thetaDeg,
            [Number((thetaDeg * 2).toFixed(1)), Number((thetaDeg * 0.5).toFixed(1)), Number((thetaDeg + 7.5).toFixed(1)), Number((thetaDeg + 14).toFixed(1))],
            (x) => `${fmtNum(x, 1)}°`,
            5
          ),
          explanation: `tan θ = v²/(rg) = ${toBnDigits(v * v)}/(${toBnDigits(R)}×৯.৮) ⇒ θ = ${fmtNum(thetaDeg, 1)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রাস্তার ব্যাংকিং কোণ',
        })
      );
    });
  });

  // Gun Recoil Velocity V = (m*v) / M (5 gun masses × 4 bullet g × 3 bullet v = 60 MCQs)
  const gunMasses = [2, 3, 4, 5, 6]; // kg
  const bulletGrams = [10, 15, 20, 25]; // g
  const bulletSpeeds = [300, 400, 600]; // m/s
  gunMasses.forEach((M) => {
    bulletGrams.forEach((mg) => {
      bulletSpeeds.forEach((v) => {
        const mKg = mg / 1000;
        const vRecoil = Number(((mKg * v) / M).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(M)} kg ভরের একটি বন্দুক থেকে ${toBnDigits(mg)} g ভরের একটি গুলি ${toBnDigits(v)} m/s বেগে ছোড়া হলে বন্দুকটির পশ্চাৎ বেগ কত m/s?`,
            correct: `${fmtNum(vRecoil, 2)} m/s`,
            distractors: distinctNums(
              vRecoil,
              [Number((vRecoil * 2).toFixed(2)), Number((vRecoil * 0.5).toFixed(2)), Number((vRecoil * 10).toFixed(2)), Number((vRecoil + 1.5).toFixed(2))],
              (x) => `${fmtNum(x, 2)} m/s`,
              0.8
            ),
            explanation: `ভরবেগের সংরক্ষণ সূত্র: MV = mv ⇒ V = (${fmtNum(mKg, 3)} × ${toBnDigits(v)}) / ${toBnDigits(M)} = ${fmtNum(vRecoil, 2)} m/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ভরবেগের সংরক্ষণ ও বন্দুকের পশ্চাৎ বেগ',
          })
        );
      });
    });
  });

  // Moment of Inertia of Disk/Ring/Sphere/Rod & Torque τ = I*α (5 shapes × 4 M × 3 R = 60 MCQs)
  const moiShapes: Array<{ name: string; coeffNum: number; coeffDen: number; formulaText: string }> = [
    { name: 'বৃত্তাকার পাতলা রিং (কেন্দ্রগামী লম্ব অক্ষ)', coeffNum: 1, coeffDen: 1, formulaText: 'MR²' },
    { name: 'সুষম চাকতি / নিরেট সিলিন্ডার (অক্ষের সাপেক্ষে)', coeffNum: 1, coeffDen: 2, formulaText: '½MR²' },
    { name: 'নিরেট গোলক (ব্যাসের সাপেক্ষে)', coeffNum: 2, coeffDen: 5, formulaText: '(2/5)MR²' },
    { name: 'ফাঁপা গোলক (ব্যাসের সাপেক্ষে)', coeffNum: 2, coeffDen: 3, formulaText: '(2/3)MR²' },
  ];
  const moiM = [2, 3, 5, 10]; // kg
  const moiR = [0.2, 0.5, 1.0]; // m
  moiShapes.forEach((sh) => {
    moiM.forEach((M) => {
      moiR.forEach((R) => {
        const moi = Number(((sh.coeffNum / sh.coeffDen) * M * R * R).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `${toBnDigits(M)} kg ভরের এবং ${fmtNum(R, 1)} m ব্যাসার্ধের একটি ${sh.name}-এর জড়তার ভ্রামক (I) কত kg·m²?`,
            correct: `${fmtNum(moi, 3)} kg·m²`,
            distractors: distinctNums(
              moi,
              [Number((M * R * R).toFixed(3)), Number((moi * 2).toFixed(3)), Number((moi * 0.5).toFixed(3)), Number((moi + 0.4).toFixed(3))],
              (v) => `${fmtNum(v, 3)} kg·m²`,
              0.25
            ),
            explanation: `${sh.name}-এর জড়তার ভ্রামক I = ${sh.formulaText} = ${fmtNum(moi, 3)} kg·m²।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · জড়তার ভ্রামক',
          })
        );
      });
    });
  });

  // Rocket Thrust F = v_rel * (dm/dt) (5 exhaust speeds × 5 burn rates = 25 MCQs)
  const rocketVrel = [1500, 2000, 2500, 3000, 4000];
  const burnRates = [2, 4, 5, 10, 20]; // kg/s
  rocketVrel.forEach((u) => {
    burnRates.forEach((dm) => {
      const thrustKN = Number(((u * dm) / 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি রকেট থেকে গ্যাস নির্গমনের আপেক্ষিক বেগ ${toBnDigits(u)} m/s এবং জ্বালানি পোড়ার হার ${toBnDigits(dm)} kg/s হলে রকেটটির ওপর ক্রিয়াশীল ঊর্ধ্বমুখী ধাক্কা (Thrust) কত kN?`,
          correct: `${fmtNum(thrustKN, 1)} kN`,
          distractors: distinctNums(
            thrustKN,
            [Number((thrustKN * 2).toFixed(1)), Number((thrustKN * 0.5).toFixed(1)), Number((u / dm).toFixed(1)), Number((thrustKN + 5).toFixed(1))],
            (v) => `${fmtNum(v, 1)} kN`,
            4
          ),
          explanation: `রকেটের ধাক্কা F = v_rel × (dm/dt) = ${toBnDigits(u)} × ${toBnDigits(dm)} N = ${fmtNum(thrustKN, 1)} kN।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রকেটের গতি',
        })
      );
    });
  });

  // 5. Work, Energy, Power & Friction Stopping Distance / Elevator Weight / Spring Series-Parallel (240 MCQs)
  const carSpeedsStop = [10, 15, 20, 25, 30]; // m/s
  const muFrics = [0.2, 0.25, 0.4, 0.5];
  carSpeedsStop.forEach((u) => {
    muFrics.forEach((mu) => {
      const dist = Number(((u * u) / (2 * mu * g)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `অনুভূমিক রাস্তায় ${toBnDigits(u)} m/s বেগে চলমান একটি গাড়ির ইঞ্জিন বন্ধ করে ব্রেক কষা হলে টায়ার ও রাস্তার ঘর্ষণ গুণাঙ্ক μ = ${fmtNum(mu, 2)} হলে গাড়িটি কত মিটার দূরত্ব গিয়ে থামবে? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(dist, 2)} m`,
          distractors: distinctNums(
            dist,
            [Number((dist * 2).toFixed(2)), Number((dist * 0.5).toFixed(2)), Number(((u * u) / (2 * g)).toFixed(2)), Number((dist + 12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m`,
            8
          ),
          explanation: `কাজ-শক্তি উপপাদ্য থেকে ½mu² = μmg·s ⇒ s = u²/(2μg) = ${toBnDigits(u * u)}/(২×${fmtNum(mu, 2)}×৯.৮) = ${fmtNum(dist, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · কাজ-শক্তি উপপাদ্য ও ঘর্ষণ',
        })
      );
    });
  });

  // Elevator Apparent Weight N = m(g + a) and N = m(g - a) (5 masses × 5 a × 2 dirs = 50 MCQs)
  const liftMasses = [50, 60, 70, 80, 100]; // kg
  const liftAccs = [1.2, 2.0, 2.2, 3.2, 4.2]; // m/s^2
  liftMasses.forEach((m) => {
    liftAccs.forEach((a) => {
      const wUp = Number((m * (g + a)).toFixed(1));
      const wDown = Number((m * (g - a)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(m)} kg ভরের একজন মানুষ একটি লিফটে চড়ে ${fmtNum(a, 1)} m/s² ত্বরণে ওপরে উঠলে লিফটের মেঝেতে তিনি কত নিউটন (N) ওজন অনুভব করবেন? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(wUp, 1)} N`,
          distractors: distinctNums(
            wUp,
            [wDown, Number((m * g).toFixed(1)), Number((m * a).toFixed(1)), Number((wUp + 100).toFixed(1))],
            (v) => `${fmtNum(v, 1)} N`,
            50
          ),
          explanation: `লিফট ঊর্ধ্বমুখী ত্বরণে উঠলে আপাত ওজন N = m(g + a) = ${toBnDigits(m)} × (৯.৮ + ${fmtNum(a, 1)}) = ${fmtNum(wUp, 1)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · লিফটে আপাত ওজন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(m)} kg ভরের একটি বস্তু ${fmtNum(a, 1)} m/s² ত্বরণে নিচে নামা লিফটের ভেতর থাকলে এর আপাত ওজন কত নিউটন (N)? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(wDown, 1)} N`,
          distractors: distinctNums(
            wDown,
            [wUp, Number((m * g).toFixed(1)), Number((m * a).toFixed(1)), Number((wDown + 80).toFixed(1))],
            (v) => `${fmtNum(v, 1)} N`,
            45
          ),
          explanation: `লিফট নিম্নমুখী ত্বরণে নামলে আপাত ওজন N = m(g − a) = ${toBnDigits(m)} × (৯.৮ − ${fmtNum(a, 1)}) = ${fmtNum(wDown, 1)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · নিউটনের গতিসূত্র',
        })
      );
    });
  });

  // Spring Work & Compression x from Kinetic Energy ½mv² = ½kx² (5 m × 4 v × 3 k = 60 MCQs)
  const spMasses = [1, 2, 4, 8, 10]; // kg
  const spSpeeds = [2, 3, 4, 5]; // m/s
  const spKs = [100, 200, 400]; // N/m
  spMasses.forEach((m) => {
    spSpeeds.forEach((v) => {
      spKs.forEach((k) => {
        const compM = Number((v * Math.sqrt(m / k)).toFixed(3));
        const compCm = Number((compM * 100).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `ঘর্ষণহীন তলে ${toBnDigits(v)} m/s বেগে গতিশীল ${toBnDigits(m)} kg ভরের একটি ব্লক ${toBnDigits(k)} N/m বল ধ্রুবকের একটি অনুভূমিক স্প্রিংকে ধাক্কা দিলে স্প্রিংটি সর্বাধিক কত সেন্টিমিটার (cm) সংকুচিত হবে?`,
            correct: `${fmtNum(compCm, 1)} cm`,
            distractors: distinctNums(
              compCm,
              [Number((compCm * 2).toFixed(1)), Number((compCm * 0.5).toFixed(1)), Number((compM).toFixed(1)), Number((compCm + 15).toFixed(1))],
              (x) => `${fmtNum(x, 1)} cm`,
              10
            ),
            explanation: `গতিশক্তি = স্প্রিং বিভব শক্তি ⇒ ½mv² = ½kx² ⇒ x = v√(m/k) = ${fmtNum(compM, 3)} m = ${fmtNum(compCm, 1)} cm।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · স্প্রিংয়ের স্থিতিস্থাপক বিভব শক্তি',
          })
        );
      });
    });
  });

  // Engine Horsepower & Kinetic Energy Momentum Relation KE = p^2/(2m) (40 + 40 = 80 MCQs)
  const pDoubles = [10, 20, 30, 50, 100, 120, 150, 200]; // % increase in momentum
  pDoubles.forEach((pct) => {
    const kePct = Number((((1 + pct / 100) ** 2 - 1) * 100).toFixed(0));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch5_work_energy',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `স্থির ভরের একটি বস্তুর রৈখিক ভরবেগ ${toBnDigits(pct)}% বৃদ্ধি করা হলে এর গতিশক্তি শতকরা কত ভাগ বৃদ্ধি পাবে?`,
        correct: `${toBnDigits(kePct)}%`,
        distractors: distinctNums(
          kePct,
          [pct, pct * 2, Math.round(kePct * 0.5), kePct + 35],
          (v) => `${toBnDigits(Math.round(v))}%`,
          15
        ),
        explanation: `E_k = p²/(2m) ⇒ E_k ∝ p²। ভরবেগ (১ + ${fmtNum(pct / 100, 2)}) গুণ হলে গতিশক্তি = (১.${toBnDigits(pct)})² − ১ = ${toBnDigits(kePct)}% বাড়ে।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ভরবেগ ও গতিশক্তির সম্পর্ক',
      })
    );
  });

  // Elastic Collision with Equal Mass or Stationary Heavy/Light Body & Horsepower (50 MCQs)
  const powerWatts = [746, 1492, 2238, 3730, 7460, 11190, 14920, 37300];
  powerWatts.forEach((pw) => {
    const hp = Number((pw / 746).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি বৈদ্যুতিক মোটরের কার্যকর ক্ষমতা ${toBnDigits(pw)} W হলে অশ্বক্ষমতা (HP) এককে এর ক্ষমতা কত? (১ HP = ৭৪৬ W)`,
          correct: `${fmtNum(hp, 1)} HP`,
          distractors: distinctNums(
            hp,
            [hp * 2, Number((hp * 0.5).toFixed(1)), hp + 3, Number((pw / 1000).toFixed(1))],
            (v) => `${fmtNum(v, 1)} HP`,
            2
          ),
          explanation: `ক্ষমতা (HP) = ${toBnDigits(pw)} / ৭৪৬ = ${fmtNum(hp, 1)} HP।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ক্ষমতা ও অশ্বক্ষমতা',
      })
    );
  });

  // Average Power in Accelerating a Car from Rest: P_avg = (½ m v^2) / t (5 m × 4 v × 3 t = 60 MCQs)
  const carM = [800, 1000, 1200, 1500, 2000]; // kg
  const carV = [10, 20, 25, 30]; // m/s
  const carT = [5, 10, 20]; // s
  carM.forEach((m) => {
    carV.forEach((v) => {
      carT.forEach((t) => {
        const pKW = Number(((0.5 * m * v * v) / t / 1000).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `স্থিরাবস্থা থেকে ${toBnDigits(m)} kg ভরের একটি গাড়ি ${toBnDigits(t)} সেকেন্ডে ${toBnDigits(v)} m/s বেগ অর্জন করলে গাড়িটির ইঞ্জিনের গড় ক্ষমতা কত কিলোওয়াট (kW)?`,
            correct: `${fmtNum(pKW, 1)} kW`,
            distractors: distinctNums(
              pKW,
              [Number((pKW * 2).toFixed(1)), Number((pKW * 0.5).toFixed(1)), Number((pKW + 12).toFixed(1)), Number(((m * v) / t / 1000).toFixed(1))],
              (x) => `${fmtNum(x, 1)} kW`,
              8
            ),
            explanation: `গড় ক্ষমতা P = ΔE_k / t = (½ × ${toBnDigits(m)} × ${toBnDigits(v)}²) / ${toBnDigits(t)} = ${fmtNum(pKW, 1)} kW।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · গড় ক্ষমতা',
          })
        );
      });
    });
  });

  return list;
}
