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

export function buildPhys2StructuredAG(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sag_${String(seq++).padStart(4, '0')}`;

  // 1. Electric Bulb Filament Resistance R = V^2 / P & Actual Power at Different Voltage (5 rated V × 5 P × 4 actual V = 100 MCQs)
  const ratedVolts = [110, 200, 220, 240];
  const ratedWatts = [40, 60, 100, 200, 500];
  ratedVolts.forEach((Vr) => {
    ratedWatts.forEach((Pr) => {
      const res = Number(((Vr * Vr) / Pr).toFixed(1));
      const pHalfV = Number((Pr / 4).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি বৈদ্যুতিক বাতির গায়ে ${toBnDigits(Vr)} V – ${toBnDigits(Pr)} W লেখা থাকলে বাতিটির ফিলামেন্টের রোধ (R) কত ওহম (Ω)?`,
          correct: `${fmtNum(res, 1)} Ω`,
          distractors: distinctNums(
            res,
            [Number((Vr / Pr).toFixed(1)), Number((res * 2).toFixed(1)), Number((res * 0.5).toFixed(1)), Number((res + 120).toFixed(1))],
            (v) => `${fmtNum(v, 1)} Ω`,
            80
          ),
          explanation: `R = V²/P = (${toBnDigits(Vr)})² / ${toBnDigits(Pr)} = ${fmtNum(res, 1)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · বৈদ্যুতিক ক্ষমতা ও রোধ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(Vr)} V – ${toBnDigits(Pr)} W রেটিংয়ের একটি বাল্বকে ${toBnDigits(Vr / 2)} V সরবরাহ লাইনে যুক্ত করলে বাল্বটি প্রকৃতপক্ষে কত ওয়াট (W) ক্ষমতা ব্যয় করবে?`,
          correct: `${fmtNum(pHalfV, 2)} W`,
          distractors: distinctNums(
            pHalfV,
            [Number((Pr / 2).toFixed(2)), Pr, Number((pHalfV * 1.5).toFixed(2)), Number((pHalfV + 8).toFixed(2))],
            (v) => `${fmtNum(v, 2)} W`,
            6
          ),
          explanation: `রোধ স্থির থাকলে P ∝ V²। বিভব অর্ধেক (V/2) হলে ব্যয়িত ক্ষমতা = P_rated / ৪ = ${toBnDigits(Pr)} / ৪ = ${fmtNum(pHalfV, 2)} W।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · বাল্বের প্রকৃত ক্ষমতা',
        })
      );
    });
  });

  // 2. Electric Field Between Parallel Plates E = V / d & Work Done W = q ΔV (5 V × 4 d mm × 4 q uC = 80 MCQs)
  const plateVolts = [100, 200, 500, 1000, 2000]; // V
  const plateSepsMm = [2, 4, 5, 10]; // mm
  plateVolts.forEach((V) => {
    plateSepsMm.forEach((dmm) => {
      const eKVm = Number(((V / (dmm * 1e-3)) / 1000).toFixed(1)); // kV/m
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(dmm)} mm ব্যবধানের দুটি সমান্তরাল ধাতব পাতের মধ্যে ${toBnDigits(V)} V বিভব পার্থক্য বজায় রাখলে পাতদ্বয়ের মধ্যবর্তী সুষম তড়িৎ ক্ষেত্রের প্রাবল্য কত kV/m?`,
          correct: `${fmtNum(eKVm, 1)} kV/m`,
          distractors: distinctNums(
            eKVm,
            [Number((eKVm * 2).toFixed(1)), Number((eKVm * 0.5).toFixed(1)), Number((V / dmm / 10).toFixed(1)), Number((eKVm + 25).toFixed(1))],
            (v) => `${fmtNum(v, 1)} kV/m`,
            15
          ),
          explanation: `তড়িৎ প্রাবল্য E = V/d = ${toBnDigits(V)} / (${toBnDigits(dmm)}×১০⁻³) V/m = ${fmtNum(eKVm, 1)} kV/m।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · বিভব নতিমাত্রা ও তড়িৎ প্রাবল্য',
        })
      );
    });
  });

  // Work Done Moving Charge q (uC) across ΔV: W = q * ΔV (5 q × 5 ΔV = 25 MCQs)
  const moveQs = [2, 5, 10, 25, 50]; // uC
  const moveVs = [12, 20, 40, 100, 250]; // V
  moveQs.forEach((q) => {
    moveVs.forEach((dv) => {
      const workMJ = Number((q * 1e-6 * dv * 1000).toFixed(3)); // mJ
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `তড়িৎ ক্ষেত্রে ${toBnDigits(q)} μC চার্জকে ${toBnDigits(dv)} V বিভব পার্থক্যের দুই বিন্দুর মধ্যে স্থানান্তর করতে কত মিলিজুল (mJ) কাজ সম্পাদিত হয়?`,
          correct: `${fmtNum(workMJ, 3)} mJ`,
          distractors: distinctNums(
            workMJ,
            [Number((workMJ * 2).toFixed(3)), Number((workMJ * 0.5).toFixed(3)), Number((dv / q).toFixed(3)), Number((workMJ + 1.2).toFixed(3))],
            (v) => `${fmtNum(v, 3)} mJ`,
            0.6
          ),
          explanation: `কৃতকাজ W = q·ΔV = (${toBnDigits(q)}×১০⁻⁶) × ${toBnDigits(dv)} J = ${fmtNum(workMJ, 3)} mJ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ বিভব ও কাজ',
        })
      );
    });
  });

  // 3. Long Straight Wire Magnetic Field B = (μ0 I)/(2π r) & Parallel Wires Force per Unit Length (120 MCQs)
  const wireIs = [5, 10, 15, 20, 25]; // A
  const wireRcm = [2, 4, 5, 10, 20]; // cm
  wireIs.forEach((I) => {
    wireRcm.forEach((rcm) => {
      const rM = rcm / 100;
      const bUt = Number(((2e-7 * I / rM) * 1e6).toFixed(1)); // microTesla
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি দীর্ঘ সোজা তারের মধ্য দিয়ে ${toBnDigits(I)} A বিদ্যুৎ প্রবাহিত হলে তারটি থেকে ${toBnDigits(rcm)} cm লম্ব দূরত্বে সৃষ্ট চৌম্বক ক্ষেত্রের মান কত মাইক্রো-টেসলা (μT)?`,
          correct: `${fmtNum(bUt, 1)} μT`,
          distractors: distinctNums(
            bUt,
            [Number((bUt * 2).toFixed(1)), Number((bUt * 0.5).toFixed(1)), Number((bUt * Math.PI).toFixed(1)), Number((bUt + 18).toFixed(1))],
            (v) => `${fmtNum(v, 1)} μT`,
            12
          ),
          explanation: `বায়ো-স্যাভার্ট সূত্র থেকে দীর্ঘ তারের জন্য B = μ₀I/(2πr) = (২×১০⁻⁷ × ${toBnDigits(I)}) / ${fmtNum(rM, 2)} T = ${fmtNum(bUt, 1)} μT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · দীর্ঘ সোজা পরিবাহীর চৌম্বক ক্ষেত্র',
        })
      );
    });
  });

  // Force per meter between two parallel current-carrying conductors: F/L = (μ0 * I1 * I2) / (2π d) (5 I1 × 4 I2 × 4 d = 80 MCQs)
  const parI1 = [2, 4, 5, 10, 20];
  const parI2 = [5, 10, 15, 20];
  const parDcm = [2, 4, 5, 10]; // cm
  parI1.forEach((i1) => {
    parI2.forEach((i2) => {
      parDcm.forEach((dcm) => {
        const dM = dcm / 100;
        const fPerMmN = Number((((2e-7 * i1 * i2) / dM) * 1000).toFixed(2)); // mN/m
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `শূন্যস্থানে ${toBnDigits(dcm)} cm ব্যবধানে রাখা দুটি সমান্তরাল দীর্ঘ তারের মধ্য দিয়ে যথাক্রমে ${toBnDigits(i1)} A ও ${toBnDigits(i2)} A তড়িৎ প্রবাহিত হলে প্রতি মিটার দৈর্ঘ্যে ক্রিয়াশীল বল কত mN/m?`,
            correct: `${fmtNum(fPerMmN, 2)} mN/m`,
            distractors: distinctNums(
              fPerMmN,
              [Number((fPerMmN * 2).toFixed(2)), Number((fPerMmN * 0.5).toFixed(2)), Number((fPerMmN * 10).toFixed(2)), Number((fPerMmN + 0.45).toFixed(2))],
              (v) => `${fmtNum(v, 2)} mN/m`,
              0.3
            ),
            explanation: `F/L = μ₀I₁I₂/(2πd) = (২×১০⁻⁷ × ${toBnDigits(i1)} × ${toBnDigits(i2)}) / ${fmtNum(dM, 2)} N/m = ${fmtNum(fPerMmN, 2)} mN/m।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · সমান্তরাল পরিবাহীর পারস্পরিক বল',
          })
        );
      });
    });
  });

  // 4. Inductor Magnetic Energy U = ½ L I^2 & Mutual Inductance EMF e = M * ΔI / Δt (100 MCQs)
  const indLsMh = [10, 20, 40, 50, 100]; // mH -> 10^-3 H
  const indIs = [2, 4, 5, 8, 10]; // A
  indLsMh.forEach((Lmh) => {
    indIs.forEach((I) => {
      const energyMJ = Number((0.5 * Lmh * I * I).toFixed(1)); // 0.5 * mH * A^2 = mJ
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(Lmh)} mH স্বকীয় আবেশ গুণাঙ্কের একটি কুণ্ডলীতে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে কুণ্ডলীতে সঞ্চিত চৌম্বক শক্তির পরিমাণ কত মিলিজুল (mJ)?`,
          correct: `${fmtNum(energyMJ, 1)} mJ`,
          distractors: distinctNums(
            energyMJ,
            [Lmh * I * I, Number((energyMJ * 0.5).toFixed(1)), Number((0.5 * Lmh * I).toFixed(1)), Number((energyMJ + 40).toFixed(1))],
            (v) => `${fmtNum(v, 1)} mJ`,
            25
          ),
          explanation: `কুণ্ডলীতে সঞ্চিত চৌম্বক শক্তি U = ½LI² = ০.৫ × ${toBnDigits(Lmh)}×১০⁻³ × ${toBnDigits(I)}² J = ${fmtNum(energyMJ, 1)} mJ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · আবেশকের সঞ্চিত শক্তি',
        })
      );
    });
  });

  const mutMs = [0.2, 0.5, 1.0, 1.5, 2.0]; // H
  const dIs = [4, 8, 10, 12]; // A
  const dts = [0.1, 0.2, 0.4]; // s
  mutMs.forEach((M) => {
    dIs.forEach((di) => {
      dts.forEach((dt) => {
        const emf = Number(((M * di) / dt).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `দুটি কুণ্ডলীর পারস্পরিক আবেশ গুণাঙ্ক ${fmtNum(M, 1)} H। ১ম কুণ্ডলীতে ${fmtNum(dt, 1)} সেকেন্ডে তড়িৎ প্রবাহ ${toBnDigits(di)} A পরিবর্তিত হলে ২য় কুণ্ডলীতে আবিষ্ট তড়িচ্চালক বল কত ভোল্ট?`,
            correct: `${fmtNum(emf, 1)} V`,
            distractors: distinctNums(
              emf,
              [Number((M * di * dt).toFixed(1)), Number((emf * 2).toFixed(1)), Number((emf * 0.5).toFixed(1)), Number((emf + 15).toFixed(1))],
              (v) => `${fmtNum(v, 1)} V`,
              12
            ),
            explanation: `আবিষ্ট তড়িচ্চালক বল e = M (ΔI/Δt) = ${fmtNum(M, 1)} × (${toBnDigits(di)}/${fmtNum(dt, 1)}) = ${fmtNum(emf, 1)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · পারস্পরিক আবেশ',
          })
        );
      });
    });
  });

  // 5. Lens Combination Separated by Distance d: P = P1 + P2 - d*P1*P2 (5 P1 × 5 P2 × 3 d = 75 MCQs)
  const lensP1s = [2, 4, 5, 8, 10]; // D
  const lensP2s = [2, 4, 5, 6, 8]; // D
  const sepCm = [5, 10, 20]; // cm -> 0.05, 0.1, 0.2 m
  lensP1s.forEach((p1) => {
    lensP2s.forEach((p2) => {
      sepCm.forEach((dcm) => {
        const dM = dcm / 100;
        const pNet = Number((p1 + p2 - dM * p1 * p2).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `+${toBnDigits(p1)} D ও +${toBnDigits(p2)} D ক্ষমতার দুটি উত্তল লেন্সকে বায়ুতে পরস্পর থেকে ${toBnDigits(dcm)} cm দূরত্বে সমাক্ষীয়ভাবে রাখলে তুল্য ক্ষমতা কত ডায়প্টার (D)?`,
            correct: `+${fmtNum(pNet, 2)} D`,
            distractors: distinctNums(
              pNet,
              [p1 + p2, Number((p1 + p2 + dM * p1 * p2).toFixed(2)), Number((pNet * 0.5).toFixed(2)), Number((pNet + 3.5).toFixed(2))],
              (v) => `+${fmtNum(v, 2)} D`,
              2
            ),
            explanation: `d দূরত্বে দুটি লেন্সের তুল্য ক্ষমতা P = P₁ + P₂ − dP₁P₂ = ${toBnDigits(p1)} + ${toBnDigits(p2)} − ${fmtNum(dM, 2)}×${toBnDigits(p1 * p2)} = +${fmtNum(pNet, 2)} D।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্সের সমবায় ক্ষমতা',
          })
        );
      });
    });
  });

  // 6. Wheatstone Bridge Unknown 4th Arm Resistance R4 = (R2 * R3) / R1 (4 R1 × 4 R2 × 4 R3 = 64 MCQs)
  const wbR1s = [2, 4, 5, 10];
  const wbR2s = [6, 8, 12, 20];
  const wbR3s = [10, 15, 25, 40];
  wbR1s.forEach((r1) => {
    wbR2s.forEach((r2) => {
      wbR3s.forEach((r3) => {
        const r4 = Number(((r2 * r3) / r1).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি হুইটস্টোন ব্রিজের চারটি বাহুর রোধ যথাক্রমে P = ${toBnDigits(r1)} Ω, Q = ${toBnDigits(r2)} Ω, R = ${toBnDigits(r3)} Ω এবং S = অজানা। ব্রিজটি নিস্পন্দ বা সাম্যাবস্থায় থাকলে চতুর্থ বাহুর রোধ (S) কত Ω?`,
            correct: `${fmtNum(r4, 1)} Ω`,
            distractors: distinctNums(
              r4,
              [Number(((r1 * r3) / r2).toFixed(1)), Number(((r1 * r2) / r3).toFixed(1)), Number((r4 * 2).toFixed(1)), Number((r4 + 12).toFixed(1))],
              (v) => `${fmtNum(v, 1)} Ω`,
              8
            ),
            explanation: `হুইটস্টোন ব্রিজের সাম্যাবস্থায় P/Q = R/S ⇒ S = (Q×R)/P = (${toBnDigits(r2)}×${toBnDigits(r3)})/${toBnDigits(r1)} = ${fmtNum(r4, 1)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · হুইটস্টোন ব্রিজ',
          })
        );
      });
    });
  });

  return list;
}
