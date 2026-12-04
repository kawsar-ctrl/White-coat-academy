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

export function buildPhys1StructuredAC(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sac_${String(seq++).padStart(4, '0')}`;
  const g = 9.8;

  // 1. Free fall nth-second distance s_n = 0.5 * g * (2n - 1) & impact velocity (6 u × 6 t + 10 nth = ~66 MCQs)
  const dropHeights = [19.6, 44.1, 78.4, 122.5, 176.4, 240.1];
  const nSecs = [2, 3, 4, 5, 6, 7];
  dropHeights.forEach((H) => {
    const tTotal = Number(Math.sqrt((2 * H) / g).toFixed(1));
    const vImpact = Number(Math.sqrt(2 * g * H).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch3_dynamics',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `স্থিরাবস্থা থেকে মুক্তভাবে পড়ন্ত একটি বস্তু ${fmtNum(H, 1)} m উচ্চতা থেকে ভূমিতে পতিত হলে ভূমিতে আঘাত করার মুহূর্তে এর বেগ কত m/s? (g = ৯.৮ m/s²)`,
        correct: `${fmtNum(vImpact, 1)} m/s`,
        distractors: distinctNums(vImpact, [vImpact * 2, Number((vImpact / 2).toFixed(1)), tTotal * 10, vImpact + 12], (n) => `${fmtNum(n, 1)} m/s`, 7),
        explanation: `v = √(2gH) = √(২ × ৯.৮ × ${fmtNum(H, 1)}) = ${fmtNum(vImpact, 1)} m/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পড়ন্ত বস্তুর সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch3_dynamics',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${fmtNum(H, 1)} m উঁচু ছাদ থেকে একটি পাথর ছেড়ে দিলে ভূমিতে পৌঁছাতে কত সেকেন্ড সময় লাগবে? (g = ৯.৮ m/s²)`,
        correct: `${fmtNum(tTotal, 1)} s`,
        distractors: distinctNums(tTotal, [tTotal * 2, Number((tTotal / 2).toFixed(1)), tTotal + 2.5, Number((H / g).toFixed(1))], (n) => `${fmtNum(n, 1)} s`, 1.5),
        explanation: `H = ½gt² ⇒ t = √(2H/g) = ${fmtNum(tTotal, 1)} s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · মুক্ত পতন',
      })
    );
  });

  const throwU = [0, 5, 10, 15, 20, 25];
  throwU.forEach((u) => {
    nSecs.forEach((n) => {
      const sn = Number((u + 0.5 * g * (2 * n - 1)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(u)} m/s আদিবেগে খাড়া নিচের দিকে নিক্ষিপ্ত কোনো বস্তু ${toBnDigits(n)}-তম সেকেন্ডে কত মিটার দূরত্ব অতিক্রম করবে? (g = ৯.৮ m/s²)`,
          correct: `${fmtNum(sn, 1)} m`,
          distractors: distinctNums(sn, [Number((u * n + 0.5 * g * n * n).toFixed(1)), sn + 9.8, Math.max(2, sn - 9.8), sn * 2], (v) => `${fmtNum(v, 1)} m`, 6),
          explanation: `n-তম সেকেন্ডে অতিক্রান্ত দূরত্ব s_n = u + ½g(2n - 1) = ${toBnDigits(u)} + ৪.৯×(${toBnDigits(2 * n - 1)}) = ${fmtNum(sn, 1)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · n-তম সেকেন্ডে অতিক্রান্ত দূরত্ব',
        })
      );
    });
  });

  // 2. Vertical Circle Lowest Point Tension T = mg + mv^2/r (5 m × 4 r × 3 v = 60 MCQs)
  const vcMasses = [0.5, 1, 2, 3, 4];
  const vcRadii = [0.5, 1, 2, 2.5];
  const vcSpeeds = [5, 7, 10];
  vcMasses.forEach((m) => {
    vcRadii.forEach((r) => {
      vcSpeeds.forEach((v) => {
        const Tbot = Number((m * g + (m * v * v) / r).toFixed(1));
        const Fc = Number(((m * v * v) / r).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${fmtNum(r, 1)} m দীর্ঘ সুতার প্রান্তে ${fmtNum(m, 1)} kg ভরের একটি পাথর বেঁধে উল্লম্ব তলে ঘোরানো হলে সর্বনিম্ন বিন্দুতে ${toBnDigits(v)} m/s বেগে সুতার টান (T) কত নিউটন (N)?`,
            correct: `${fmtNum(Tbot, 1)} N`,
            distractors: distinctNums(Tbot, [Fc, Number((m * g).toFixed(1)), Math.max(1, Number((Fc - m * g).toFixed(1))), Tbot + 15], (n) => `${fmtNum(n, 1)} N`, 10),
            explanation: `উল্লম্ব বৃত্তের সর্বনিম্ন বিন্দুতে টান T = mg + mv²/r = ${fmtNum(m * g, 1)} + ${fmtNum(Fc, 1)} = ${fmtNum(Tbot, 1)} N।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · উল্লম্ব বৃত্তাকার গতি',
          })
        );
      });
    });
  });

  // 3. Angular Revolutions N = (ω0*t + 0.5*α*t^2)/(2π) (5 alpha × 4 t × 3 w0 = 60 MCQs)
  const angAlphas = [2, 4, 6, 8, 10];
  const angTimes = [5, 10, 12, 15];
  const angW0s = [0, 4, 10];
  angAlphas.forEach((al) => {
    angTimes.forEach((t) => {
      angW0s.forEach((w0) => {
        const theta = w0 * t + 0.5 * al * t * t;
        const revs = Number((theta / (2 * Math.PI)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `একটি বৈদ্যুতিক পাখা ${toBnDigits(w0)} rad/s আদি কৌণিক বেগ ও ${toBnDigits(al)} rad/s² সমকৌণিক ত্বরণে চললে ${toBnDigits(t)} সেকেন্ডে পাখাটি প্রায় কতটি পূর্ণ ঘূর্ণন সম্পন্ন করবে?`,
            correct: `${fmtNum(revs, 1)} বার`,
            distractors: distinctNums(revs, [theta, Number((revs * 2).toFixed(1)), Number((revs * 0.5).toFixed(1)), revs + 15], (n) => `${fmtNum(n, 1)} বার`, 8),
            explanation: `কৌণিক সরণ θ = ω₀t + ½αt² = ${toBnDigits(theta)} rad; পূর্ণ ঘূর্ণন N = θ / (2π) ≈ ${fmtNum(revs, 1)} বার।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কৌণিক গতিবিজ্ঞান',
          })
        );
      });
    });
  });

  // 4. Doppler Effect Moving Source Approaching & Receding (5 f0 × 4 vs × 2 = 40 + 20 = 60 MCQs)
  const dopplerF0 = [300, 400, 500, 600, 800];
  const srcSpeeds = [15, 20, 30, 40];
  const vSound = 340;
  dopplerF0.forEach((f0) => {
    srcSpeeds.forEach((vs) => {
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
          question: `${toBnDigits(f0)} Hz কম্পাঙ্কের সাইরেন বাজিয়ে একটি অ্যাম্বুলেন্স স্থির শ্রোতার দিকে ${toBnDigits(vs)} m/s বেগে ছুটে আসলে শ্রোতার কাছে আপাত কম্পাঙ্ক প্রায় কত Hz মনে হবে? (শব্দের বেগ ৩৪০ m/s)`,
          correct: `${fmtNum(fApp, 1)} Hz`,
          distractors: distinctNums(fApp, [fRec, f0, fApp + 30, Math.max(100, fApp - 45)], (n) => `${fmtNum(n, 1)} Hz`, 20),
          explanation: `শব্দ-উৎস স্থির শ্রোতার দিকে এগিয়ে আসলে আপাত কম্পাঙ্ক f' = f × v / (v - v_s) = ${fmtNum(fApp, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডপলার ক্রিয়া',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(f0)} Hz কম্পাঙ্কের হুইসেল বাজিয়ে একটি ট্রেন স্থির দর্শকের কাছ থেকে ${toBnDigits(vs)} m/s বেগে দূরে সরে গেলে শ্রুত আপাত কম্পাঙ্ক কত Hz? (v = ৩৪০ m/s)`,
          correct: `${fmtNum(fRec, 1)} Hz`,
          distractors: distinctNums(fRec, [fApp, f0, fRec + 25, Math.max(100, fRec - 35)], (n) => `${fmtNum(n, 1)} Hz`, 18),
          explanation: `শব্দ-উৎস দূরে সরে গেলে f' = f × v / (v + v_s) = ${fmtNum(fRec, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডপলার ক্রিয়া (অপসারণ)',
        })
      );
    });
  });

  // 5. Lake Depth Air Bubble Volume Expansion (Boyle's Law) (8 expansion ratios × 4 Patm-m + 28 Bulk Modulus = 60 MCQs)
  const bubbleMults = [2, 3, 4, 5, 6, 8, 9, 10];
  const patmHeads = [10, 10.2, 10.3, 10.4];
  bubbleMults.forEach((k) => {
    patmHeads.forEach((H0) => {
      const depthM = Number(((k - 1) * H0).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি হ্রদের তলদেশ থেকে পানির উপরিতলে আসায় একটি বায়ু বুদবুদের আয়তন ${toBnDigits(k)} গুণ হয়। বায়ুমণ্ডলীয় চাপ ${fmtNum(H0, 1)} m পানি স্তম্ভের চাপের সমান হলে হ্রদের গভীরতা কত মিটার? (তাপমাত্রা স্থির)`,
          correct: `${fmtNum(depthM, 1)} m`,
          distractors: distinctNums(depthM, [Number((k * H0).toFixed(1)), Number(((k + 1) * H0).toFixed(1)), Number(((k - 1) * H0 * 0.5).toFixed(1)), depthM + 12], (n) => `${fmtNum(n, 1)} m`, 8),
          explanation: `বয়েলের সূত্র P₁V₁ = P₂V₂ ⇒ (H₀ + h)V = H₀(${toBnDigits(k)}V) ⇒ h = (${toBnDigits(k)} - ১)H₀ = ${fmtNum(depthM, 1)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · বয়েলের সূত্র ও হ্রদের গভীরতা',
        })
      );
    });
  });

  // Bulk Modulus & Compressibility (6 pressures × 5 volume fractions = 30 MCQs)
  const bulkPressuresMpa = [2, 4, 5, 8, 10, 12];
  const fracComps = [0.001, 0.002, 0.004, 0.005, 0.008];
  bulkPressuresMpa.forEach((Pmpa) => {
    fracComps.forEach((dvv) => {
      const B_Gpa = Number(((Pmpa * 1e6) / (dvv * 1e9)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch7_matter',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(Pmpa)} MPa আয়তন পীড়ন প্রয়োগ করায় কোনো তরলের আয়তন বিকৃতি ${fmtNum(dvv, 3)} হলে তরলটির আয়তন গুণাঙ্ক (Bulk Modulus) কত GPa?`,
          correct: `${fmtNum(B_Gpa, 2)} GPa`,
          distractors: distinctNums(B_Gpa, [B_Gpa * 2, Number((B_Gpa / 2).toFixed(2)), B_Gpa * 10, B_Gpa + 1.5], (n) => `${fmtNum(n, 2)} GPa`, 1),
          explanation: `আয়তন গুণাঙ্ক B = পীড়ন / বিকৃতি = (${toBnDigits(Pmpa)}×১০⁶) / ${fmtNum(dvv, 3)} Pa = ${fmtNum(B_Gpa, 2)} GPa।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · আয়তন গুণাঙ্ক',
        })
      );
    });
  });

  return list;
}
