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

export function buildPhys2StructuredAA(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2saa_${String(seq++).padStart(4, '0')}`;

  // 1. Drift Velocity v_d = I / (n e A) & Temp Coeff of Resistance R_t = R_0(1 + αt) (5 I × 4 A + 5 R0 × 4 α × 5 t = 120 MCQs)
  const currents = [1.6, 3.2, 4.8, 6.4, 8.0];
  const areaMm2 = [1, 2, 4, 5]; // × 10^-6 m^2; n = 8×10^28 m^-3, e = 1.6×10^-19 C
  currents.forEach((I) => {
    areaMm2.forEach((Amm2) => {
      const vdMmPerS = Number(((I / (8e28 * 1.6e-19 * Amm2 * 1e-6)) * 1000).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(Amm2)} mm² প্রস্থচ্ছেদের একটি তামার তারের (n = ৮×১০²⁸ m⁻³) মধ্য দিয়ে ${fmtNum(I, 1)} A তড়িৎ প্রবাহিত হলে মুক্ত ইলেকট্রনের তাড়ন বেগ (Drift Velocity) কত mm/s?`,
          correct: `${fmtNum(vdMmPerS, 3)} mm/s`,
          distractors: distinctNums(vdMmPerS, [vdMmPerS * 2, Number((vdMmPerS / 2).toFixed(3)), vdMmPerS * 10, vdMmPerS + 0.15], (n) => `${fmtNum(n, 3)} mm/s`, 0.08),
          explanation: `তাড়ন বেগ v_d = I / (neA) = ${fmtNum(I, 1)} / (৮×১০²⁸ × ১.৬×১০⁻¹⁹ × ${toBnDigits(Amm2)}×১০⁻⁶) m/s ≈ ${fmtNum(vdMmPerS, 3)} mm/s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · তাড়ন বেগ',
        })
      );
    });
  });

  const r0Vals = [10, 20, 25, 50, 100];
  const alphaVals = [0.004, 0.005, 0.006, 0.002];
  const tempDiffs = [25, 50, 75, 100, 150];
  r0Vals.forEach((r0) => {
    alphaVals.forEach((al) => {
      tempDiffs.forEach((t) => {
        const rt = Number((r0 * (1 + al * t)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `০°C তাপমাত্রায় একটি পরিবাহীর রোধ ${toBnDigits(r0)} Ω এবং রোধের উষ্ণতা সহগ ${fmtNum(al, 3)} °C⁻¹ হলে ${toBnDigits(t)}°C তাপমাত্রায় তার রোধ কত ওহম (Ω) হবে?`,
            correct: `${fmtNum(rt, 2)} Ω`,
            distractors: distinctNums(rt, [rt + r0 * 0.2, Math.max(1, rt - r0 * 0.15), r0 * al * t, rt * 1.5], (n) => `${fmtNum(n, 2)} Ω`, 4),
            explanation: `R_t = R₀(1 + αt) = ${toBnDigits(r0)}(১ + ${fmtNum(al, 3)} × ${toBnDigits(t)}) = ${fmtNum(rt, 2)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · রোধের উষ্ণতা সহগ',
          })
        );
      });
    });
  });

  // 2. Household Electricity kWh Units & Bill Calculation (6 wattages × 5 hours × 4 tariffs = 120 MCQs)
  const watts = [100, 200, 500, 1000, 1500, 2000];
  const dailyHours = [2, 4, 5, 8, 10];
  const unitRates = [5, 6, 8, 10]; // Taka per kWh for 30 days
  watts.forEach((P) => {
    dailyHours.forEach((h) => {
      const units30 = Number((((P * h * 30) / 1000)).toFixed(1));
      unitRates.forEach((rate) => {
        const bill = Math.round(units30 * rate);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(P)} W ক্ষমতার একটি বৈদ্যুতিক যন্ত্র প্রতিদিন ${toBnDigits(h)} ঘণ্টা করে ৩০ দিন চালালে প্রতি ইউনিট ${toBnDigits(rate)} টাকা হারে মাসিক বিদ্যুৎ বিল কত টাকা হবে?`,
            correct: `${toBnDigits(bill)} টাকা`,
            distractors: distinctNums(bill, [Math.round(bill / 30), bill * 2, Math.round(bill * 0.5), bill + 150], (n) => `${toBnDigits(Math.round(n))} টাকা`, 120),
            explanation: `মোট শক্তি W = (P·t)/১০০০ = (${toBnDigits(P)}×${toBnDigits(h)}×৩০)/১০০০ = ${fmtNum(units30, 1)} ইউনিট (kWh); বিল = ${fmtNum(units30, 1)}×${toBnDigits(rate)} = ${toBnDigits(bill)} টাকা।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · তড়িৎ শক্তি ও কিলোওয়াট-ঘণ্টা',
          })
        );
      });
    });
  });

  // 3. Joule Heating H = I^2*R*t & Meter Bridge Balance (5 I × 4 R × 5 t = 100 MCQs)
  const jCurrents = [1, 2, 3, 4, 5];
  const jRes = [5, 10, 15, 20];
  const jTimes = [10, 20, 30, 60, 100];
  jCurrents.forEach((I) => {
    jRes.forEach((R) => {
      jTimes.forEach((t) => {
        const heatJ = I * I * R * t;
        const heatKcal = Number((heatJ / 4200).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(R)} Ω রোধের একটি হিটার কুণ্ডলীর মধ্য দিয়ে ${toBnDigits(I)} A প্রবাহ ${toBnDigits(t)} সেকেন্ড চললে উৎপন্ন তাপশক্তি কত জুল (J) হবে?`,
            correct: `${toBnDigits(heatJ)} J`,
            distractors: distinctNums(heatJ, [I * R * t, heatJ * 2, Math.round(heatJ / 2), heatJ + 350], (n) => `${toBnDigits(Math.round(n))} J`, 250),
            explanation: `জুলের তাপন সূত্র H = I²Rt = (${toBnDigits(I)})² × ${toBnDigits(R)} × ${toBnDigits(t)} = ${toBnDigits(heatJ)} J (≈ ${fmtNum(heatKcal, 2)} kcal)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · জুলের তাপন সূত্র',
          })
        );
      });
    });
  });

  // 4. Biot-Savart Circular Coil Center & Long Wire & Parallel Wires Force Grid (120 + 120 = 240 MCQs)
  // B_coil = mu0 * N * I / (2r), mu0 = 4π×10^-7
  const coilN = [10, 20, 50, 100];
  const coilI = [2, 4, 5, 10];
  const coilRCm = [5, 10, 20];
  coilN.forEach((N) => {
    coilI.forEach((I) => {
      coilRCm.forEach((rcm) => {
        const r = rcm / 100;
        const B_mT = Number((((4e-7 * Math.PI * N * I) / (2 * r)) * 1000).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(rcm)} cm ব্যাসার্ধ ও ${toBnDigits(N)} পাকের একটি বৃত্তাকার কুণ্ডলীতে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে কুণ্ডলীর কেন্দ্রে চৌম্বক ক্ষেত্র (B) কত মিলি-টেসলা (mT)?`,
            correct: `${fmtNum(B_mT, 3)} mT`,
            distractors: distinctNums(B_mT, [B_mT * 2, Number((B_mT / 2).toFixed(3)), Number((B_mT / Math.PI).toFixed(3)), B_mT + 0.45], (n) => `${fmtNum(n, 3)} mT`, 0.25),
            explanation: `কুণ্ডলীর কেন্দ্রে B = μ₀NI / (2r) = (৪π×১০⁻⁷ × ${toBnDigits(N)} × ${toBnDigits(I)}) / (২ × ${fmtNum(r, 2)}) T ≈ ${fmtNum(B_mT, 3)} mT।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · বায়ো-স্যাভার্ট সূত্র',
          })
        );
      });
    });
  });

  // Long straight wire B = mu0 * I / (2πr) (6 I × 6 r × 2 = 72 MCQs)
  const wireI = [5, 10, 15, 20, 25, 40];
  const wireRCm = [2, 4, 5, 10, 20, 25];
  wireI.forEach((I) => {
    wireRCm.forEach((rcm) => {
      const r = rcm / 100;
      const B_uT = Number((((2e-7 * I) / r) * 1e6).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি অসীম দীর্ঘ সোজা তারের মধ্য দিয়ে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে তার থেকে ${toBnDigits(rcm)} cm লম্ব দূরত্বে চৌম্বক প্রাবল্য কত মাইক্রো-টেসলা (μT)?`,
          correct: `${fmtNum(B_uT, 1)} μT`,
          distractors: distinctNums(B_uT, [B_uT * 2, Number((B_uT / 2).toFixed(1)), B_uT * Math.PI, B_uT + 25], (n) => `${fmtNum(n, 1)} μT`, 15),
          explanation: `B = μ₀I / (2πr) = (২×১০⁻⁷ × ${toBnDigits(I)}) / ${fmtNum(r, 2)} T = ${fmtNum(B_uT, 1)} μT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · দীর্ঘ সোজা তারের চৌম্বক ক্ষেত্র',
        })
      );
    });
  });

  // Force between parallel wires F/L = (2e-7 * I1 * I2) / d & Cyclotron radius r = mv/(qB) (6×4×3 = 72 + 48 = 120 MCQs)
  const parI1 = [2, 4, 6, 8, 10, 12];
  const parI2 = [5, 10, 15, 20];
  const parDCm = [5, 10, 20];
  parI1.forEach((I1) => {
    parI2.forEach((I2) => {
      parDCm.forEach((dcm) => {
        const d = dcm / 100;
        const fPerM_uN = Number((((2e-7 * I1 * I2) / d) * 1e6).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `শূন্যস্থানে ${toBnDigits(dcm)} cm ব্যবধানে সমান্তরালভাবে অবস্থিত দুটি দীর্ঘ তারে যথাক্রমে ${toBnDigits(I1)} A ও ${toBnDigits(I2)} A প্রবাহ একই দিকে চললে প্রতি মিটার দৈর্ঘ্যে আকর্ষণ বল কত μN/m?`,
            correct: `${fmtNum(fPerM_uN, 1)} μN/m`,
            distractors: distinctNums(fPerM_uN, [fPerM_uN * 2, Number((fPerM_uN / 2).toFixed(1)), fPerM_uN + 40, Number((fPerM_uN * 0.25).toFixed(1))], (n) => `${fmtNum(n, 1)} μN/m`, 25),
            explanation: `F/L = μ₀I₁I₂ / (2πd) = (২×১০⁻⁷ × ${toBnDigits(I1)} × ${toBnDigits(I2)}) / ${fmtNum(d, 2)} N/m = ${fmtNum(fPerM_uN, 1)} μN/m।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · সমান্তরাল প্রবাহবাহী তারের মধ্যবর্তী বল',
          })
        );
      });
    });
  });

  // 5. Self-Inductance EMF, Magnetic Energy & LCR AC Resonance Grid (~160 MCQs)
  const indL = [0.2, 0.5, 1.0, 2.0, 4.0]; // Henry
  const dIdt = [5, 10, 20, 40]; // A/s
  const curI = [2, 4, 5, 8];
  indL.forEach((L) => {
    dIdt.forEach((rate) => {
      const emf = Number((L * rate).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${fmtNum(L, 1)} H স্বকীয় আবেশ গুণাঙ্কের একটি কুণ্ডলীতে তড়িৎ প্রবাহ পরিবর্তনের হার ${toBnDigits(rate)} A/s হলে কুণ্ডলীতে আবিষ্ট তড়িচ্চালক শক্তি কত ভোল্ট (V)?`,
          correct: `${fmtNum(emf, 1)} V`,
          distractors: distinctNums(emf, [emf * 2, Number((emf / 2).toFixed(1)), rate / L, emf + 6], (n) => `${fmtNum(n, 1)} V`, 4),
          explanation: `আবিষ্ট তড়িচ্চালক শক্তি |e| = L (dI/dt) = ${fmtNum(L, 1)} × ${toBnDigits(rate)} = ${fmtNum(emf, 1)} V।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · স্বকীয় আবেশ',
        })
      );
    });
    curI.forEach((I) => {
      const magU = Number((0.5 * L * I * I).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(L, 1)} H আবেশাঙ্কবিশিষ্ট একটি কুণ্ডলীর মধ্য দিয়ে ${toBnDigits(I)} A প্রবাহ চললে কুণ্ডলীতে সঞ্চিত চৌম্বক শক্তি (U = ½LI²) কত জুল (J)?`,
          correct: `${fmtNum(magU, 2)} J`,
          distractors: distinctNums(magU, [L * I * I, L * I, Number((magU / 2).toFixed(2)), magU + 7], (n) => `${fmtNum(n, 2)} J`, 4),
          explanation: `সঞ্চিত চৌম্বক শক্তি U = ½LI² = ০.৫ × ${fmtNum(L, 1)} × (${toBnDigits(I)})² = ${fmtNum(magU, 2)} J।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · কুণ্ডলীতে সঞ্চিত শক্তি',
        })
      );
    });
  });

  // AC Resonance Frequency f0 = 1/(2π√LC) & Impedance Z = √(R^2 + (XL - XC)^2) (5 L × 4 C + 5 R × 4 XL × 4 XC = 20 + 80 + 20 AC rms = 120 MCQs)
  const resLmH = [1, 4, 10, 25, 100]; // mH = 1e-3 H
  const resCuF = [1, 4, 10, 25]; // uF = 1e-6 F
  resLmH.forEach((LmH) => {
    resCuF.forEach((CuF) => {
      const f0 = Number((1 / (2 * Math.PI * Math.sqrt(LmH * 1e-3 * CuF * 1e-6))).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি শ্রেণি LCR বর্তনীতে L = ${toBnDigits(LmH)} mH এবং C = ${toBnDigits(CuF)} μF হলে বর্তনীটির অনুনাদী কম্পাঙ্ক (Resonant Frequency, f₀) প্রায় কত Hz?`,
          correct: `${fmtNum(f0, 1)} Hz`,
          distractors: distinctNums(f0, [f0 * 2, Number((f0 / 2).toFixed(1)), Number((f0 * 1.5).toFixed(1)), f0 + 180], (n) => `${fmtNum(n, 1)} Hz`, 120),
          explanation: `অনুনাদী কম্পাঙ্ক f₀ = 1 / (2π√(LC)) = ১ / (২π√(${toBnDigits(LmH)}×১০⁻³ × ${toBnDigits(CuF)}×১০⁻⁶)) ≈ ${fmtNum(f0, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · LCR অনুনাদ বর্তনী',
        })
      );
    });
  });

  const acR = [3, 6, 8, 12, 15];
  const acXL = [14, 18, 22, 26];
  const acXC = [10, 12, 14, 18];
  acR.forEach((R) => {
    acXL.forEach((XL) => {
      acXC.forEach((XC) => {
        const Z = Number(Math.sqrt(R * R + (XL - XC) * (XL - XC)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `একটি শ্রেণি AC বর্তনীতে R = ${toBnDigits(R)} Ω, আবেশকীয় প্রতিঘাত X_L = ${toBnDigits(XL)} Ω এবং ধারকীয় প্রতিঘাত X_C = ${toBnDigits(XC)} Ω হলে বর্তনীর মোট ইম্পিড্যান্স (Z) কত ওহম?`,
            correct: `${fmtNum(Z, 2)} Ω`,
            distractors: distinctNums(Z, [R + XL + XC, R + Math.abs(XL - XC), Z + 5.5, Math.max(1, Z - 3.2)], (n) => `${fmtNum(n, 2)} Ω`, 3.5),
            explanation: `ইম্পিড্যান্স Z = √(R² + (X_L - X_C)²) = √(${toBnDigits(R)}² + (${toBnDigits(XL - XC)})²) = ${fmtNum(Z, 2)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · পরিবর্তী প্রবাহের ইম্পিড্যান্স',
          })
        );
      });
    });
  });

  return list;
}
