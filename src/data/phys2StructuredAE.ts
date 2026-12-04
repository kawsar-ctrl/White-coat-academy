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

export function buildPhys2StructuredAE(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sae_${String(seq++).padStart(4, '0')}`;

  // 1. EM Induction & AC Circuits: Transformer Turns/Current, Motional EMF Blv, Reactance & Impedance (220 MCQs)
  const vpVals = [110, 220, 440, 1100]; // V
  const npVals = [100, 200, 400, 500];
  const nsVals = [50, 250, 1000, 2000];
  vpVals.forEach((vp) => {
    npVals.forEach((np) => {
      nsVals.forEach((ns) => {
        if (np !== ns) {
          const vs = Number(((vp * ns) / np).toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch5_em_induction',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'board',
              question: `একটি আদর্শ ট্রান্সফরমারের মুখ্য ও গৌণ কুণ্ডলীর পাকসংখ্যা যথাক্রমে ${toBnDigits(np)} ও ${toBnDigits(ns)}। মুখ্য কুণ্ডলীতে ${toBnDigits(vp)} V AC প্রয়োগ করলে গৌণ কুণ্ডলীর বিভব কত ভোল্ট হবে?`,
              correct: `${fmtNum(vs, 1)} V`,
              distractors: distinctNums(
                vs,
                [Number(((vp * np) / ns).toFixed(1)), Number((vs * 2).toFixed(1)), Number((vs * 0.5).toFixed(1)), Number((vs + 110).toFixed(1))],
                (v) => `${fmtNum(v, 1)} V`,
                55
              ),
              explanation: `V_s / V_p = N_s / N_p ⇒ V_s = ${toBnDigits(vp)} × (${toBnDigits(ns)}/${toBnDigits(np)}) = ${fmtNum(vs, 1)} V।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ট্রান্সফরমার',
            })
          );
        }
      });
    });
  });

  // Motional EMF e = B * L * v & Faraday Flux Change e = N * dPhi / dt (5 B × 4 L × 4 v = 80 MCQs)
  const motB = [0.2, 0.4, 0.5, 0.8, 1.2]; // T
  const motL = [0.5, 1.0, 1.5, 2.0]; // m
  const motV = [2, 5, 10, 20]; // m/s
  motB.forEach((B) => {
    motL.forEach((L) => {
      motV.forEach((v) => {
        const emf = Number((B * L * v).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(L, 1)} m দীর্ঘ একটি পরিবাহী দণ্ড ${fmtNum(B, 1)} T চৌম্বক ক্ষেত্রের সাথে লম্বভাবে ${toBnDigits(v)} m/s বেগে গতিশীল হলে দণ্ডটির দুই প্রান্তে আবিষ্ট তড়িচ্চালক বল (e) কত ভোল্ট?`,
            correct: `${fmtNum(emf, 2)} V`,
            distractors: distinctNums(
              emf,
              [Number((emf * 2).toFixed(2)), Number((emf * 0.5).toFixed(2)), Number(((B * v) / L).toFixed(2)), Number((emf + 1.5).toFixed(2))],
              (x) => `${fmtNum(x, 2)} V`,
              1.1
            ),
            explanation: `গতিজনিত আবিষ্ট তড়িচ্চালক বল e = B·L·v = ${fmtNum(B, 1)} × ${fmtNum(L, 1)} × ${toBnDigits(v)} = ${fmtNum(emf, 2)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · তাড়িতচৌম্বক আবেশ',
          })
        );
      });
    });
  });

  // Series RLC Impedance Z = sqrt(R^2 + (XL - XC)^2) & Power Factor cosφ = R / Z (5 R × 4 XL × 3 XC = 60 MCQs)
  const acRs = [6, 8, 12, 15, 20]; // ohm
  const acXLs = [10, 18, 25, 30]; // ohm
  const acXCs = [2, 10, 14]; // ohm
  acRs.forEach((R) => {
    acXLs.forEach((XL) => {
      acXCs.forEach((XC) => {
        const Z = Number(Math.sqrt(R * R + (XL - XC) * (XL - XC)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `একটি শ্রেণি LCR বর্তনীতে রোধ R = ${toBnDigits(R)} Ω, আবেশীয় প্রতিঘাত X_L = ${toBnDigits(XL)} Ω এবং ধারকীয় প্রতিঘাত X_C = ${toBnDigits(XC)} Ω হলে বর্তনীর মোট ইম্পিডেন্স (Z) কত ওহম (Ω)?`,
            correct: `${fmtNum(Z, 2)} Ω`,
            distractors: distinctNums(
              Z,
              [R + XL + XC, Number(Math.sqrt(R * R + (XL + XC) ** 2).toFixed(2)), Number((Z * 0.5).toFixed(2)), Number((Z + 5).toFixed(2))],
              (v) => `${fmtNum(v, 2)} Ω`,
              4
            ),
            explanation: `Z = √(R² + (X_L − X_C)²) = √(${toBnDigits(R)}² + (${toBnDigits(XL)} − ${toBnDigits(XC)})²) = ${fmtNum(Z, 2)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · LCR পরিবর্তী প্রবাহ বর্তনী',
          })
        );
      });
    });
  });

  // 2. Geometrical Optics: Thin Lens Formula (1/v - 1/u = 1/f), Magnification & Compound Microscope (180 MCQs)
  const lensFocals = [10, 15, 20, 25, 30]; // cm convex lens (f > 0)
  const objDists = [15, 20, 30, 40, 60, 80]; // cm (u > f -> real inverted image)
  lensFocals.forEach((f) => {
    objDists.forEach((u) => {
      if (u > f) {
        const v = Number(((u * f) / (u - f)).toFixed(2));
        const mag = Number((v / u).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(f)} cm ফোকাস দূরত্বের একটি উত্তল লেন্সের সামনে ${toBnDigits(u)} cm দূরে একটি বস্তু রাখলে লেন্স থেকে কত সেন্টিমিটার (cm) দূরে বাস্তব প্রতিবিম্ব গঠিত হবে?`,
            correct: `${fmtNum(v, 2)} cm`,
            distractors: distinctNums(
              v,
              [Number(((u * f) / (u + f)).toFixed(2)), Number((v * 2).toFixed(2)), Number((v * 0.5).toFixed(2)), Number((v + 15).toFixed(2))],
              (x) => `${fmtNum(x, 2)} cm`,
              10
            ),
            explanation: `১/v + ১/u = ১/f ⇒ v = uf/(u − f) = (${toBnDigits(u)}×${toBnDigits(f)})/(${toBnDigits(u - f)}) = ${fmtNum(v, 2)} cm (রৈখিক বিবর্ধন m = ${fmtNum(mag, 2)})।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · উত্তল লেন্সের প্রতিবিম্ব',
          })
        );
      }
    });
  });

  // Lensmaker's Formula in Air: 1/f = (μ - 1)(1/R1 + 1/R2) for equiconvex R1 = R2 = R -> f = R / (2*(μ - 1)) (5 R × 5 μ = 25 + 60 concave mirror = 85 MCQs)
  const radiiCurv = [15, 20, 25, 30, 40]; // cm
  const lensMus = [1.4, 1.5, 1.6, 1.65, 1.75];
  radiiCurv.forEach((R) => {
    lensMus.forEach((mu) => {
      const fLens = Number((R / (2 * (mu - 1))).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${fmtNum(mu, 2)} প্রতিসরণাঙ্কের কাচ দিয়ে তৈরি একটি সম-উত্তল (Equiconvex) লেন্সের উভয় পৃষ্ঠের বক্রতার ব্যাসার্ধ ${toBnDigits(R)} cm হলে বায়ুতে লেন্সটির ফোকাস দূরত্ব কত cm?`,
          correct: `${fmtNum(fLens, 2)} cm`,
          distractors: distinctNums(
            fLens,
            [Number((R / (mu - 1)).toFixed(2)), Number((fLens * 0.5).toFixed(2)), R, Number((fLens + 12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} cm`,
            8
          ),
          explanation: `লেন্স প্রস্তুতকারকের সূত্র: ১/f = (μ−১)(২/R) ⇒ f = R/(২(μ−১)) = ${toBnDigits(R)}/(২×${fmtNum(mu - 1, 2)}) = ${fmtNum(fLens, 2)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্স নির্মাতার সমীকরণ',
        })
      );
    });
  });

  // Concave Mirror Real Image & Magnification (5 f × 6 u = 30 -> let's use distinct R = 2f prompt)
  const mirRadii = [20, 30, 40, 50, 60]; // cm -> f = 10..30 cm
  const mirObjs = [20, 25, 35, 45, 60, 90]; // cm
  mirRadii.forEach((R) => {
    const f = R / 2;
    mirObjs.forEach((u) => {
      if (u > f) {
        const v = Number(((u * f) / (u - f)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(R)} cm বক্রতার ব্যাসার্ধের একটি অবতল দর্পণের প্রধান অক্ষের ওপর মেরু থেকে ${toBnDigits(u)} cm দূরে একটি লক্ষ্যবস্তু রাখলে বাস্তব প্রতিবিম্ব কত cm দূরে গঠিত হবে?`,
            correct: `${fmtNum(v, 2)} cm`,
            distractors: distinctNums(
              v,
              [Number(((u * R) / (u - R)).toFixed(2)), Number((v * 2).toFixed(2)), Number((v * 0.5).toFixed(2)), Number((v + 12).toFixed(2))],
              (x) => `${fmtNum(x, 2)} cm`,
              9
            ),
            explanation: `অবতল দর্পণের ফোকাস দূরত্ব f = R/2 = ${toBnDigits(f)} cm। ১/v + ১/u = ১/f ⇒ v = uf/(u − f) = ${fmtNum(v, 2)} cm।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · গোলীয় দর্পণ',
          })
        );
      }
    });
  });

  // 3. Physical Optics: Diffraction Grating d sinθ = nλ, Brewster's Angle tanθp = μ & YDSE Fringe Width β = λD/d (180 MCQs)
  const gratingLpm = [2000, 4000, 5000, 6000, 8000]; // lines per cm -> d = 1/N cm = 1e-2 / N m
  const gratingLamsNm = [400, 500, 550, 600, 650]; // nm
  gratingLpm.forEach((Ncm) => {
    const dM = 1e-2 / Ncm;
    gratingLamsNm.forEach((lamNm) => {
      const lamM = lamNm * 1e-9;
      const sinTheta1 = lamM / dM;
      if (sinTheta1 < 0.95) {
        const theta1 = Number(((Math.asin(sinTheta1) * 180) / Math.PI).toFixed(2));
        const maxOrder = Math.floor(dM / lamM);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch7_physical_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `প্রতি সেন্টিমিটারে ${toBnDigits(Ncm)}টি রেখাবিশিষ্ট একটি অপবর্তন গ্রেটিংয়ে ${toBnDigits(lamNm)} nm তরঙ্গদৈর্ঘ্যের আলো লম্বভাবে আপতিত হলে ১ম চরমের (n = ১) জন্য অপবর্তন কোণ কত ডিগ্রি?`,
            correct: `${fmtNum(theta1, 2)}°`,
            distractors: distinctNums(
              theta1,
              [Number((theta1 * 2).toFixed(2)), Number((theta1 * 0.5).toFixed(2)), Number((theta1 + 8).toFixed(2)), Number((theta1 + 15).toFixed(2))],
              (v) => `${fmtNum(v, 2)}°`,
              5
            ),
            explanation: `গ্রেটিং ধ্রুবক d = ০.০১/${toBnDigits(Ncm)} m। অপবর্তন সূত্র d sinθ = nλ ⇒ sinθ = λ/d ⇒ θ = ${fmtNum(theta1, 2)}° (সর্বোচ্চ ক্রম ${toBnDigits(maxOrder)})।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · অপবর্তন গ্রেটিং',
          })
        );
      }
    });
  });

  // YDSE Fringe Width β = λD / d (5 lam × 5 d × 4 D = 100 MCQs)
  const ydseLamsNm = [400, 500, 589, 600, 650]; // nm
  const slitDmm = [0.2, 0.4, 0.5, 1.0, 2.0]; // mm
  const screenDm = [1.0, 1.5, 2.0, 2.5]; // m
  ydseLamsNm.forEach((lam) => {
    slitDmm.forEach((dmm) => {
      screenDm.forEach((Dm) => {
        const betaMm = Number((((lam * 1e-9 * Dm) / (dmm * 1e-3)) * 1000).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch7_physical_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `ইয়ং-এর দ্বি-চির পরীক্ষায় চির দুটির মধ্যবর্তী দূরত্ব ${fmtNum(dmm, 1)} mm এবং পর্দার দূরত্ব ${fmtNum(Dm, 1)} m। ${toBnDigits(lam)} nm তরঙ্গদৈর্ঘ্যের আলো ব্যবহার করলে পরপর দুটি উজ্জ্বল ডোরার ব্যবধান (প্রস্থ β) কত mm হবে?`,
            correct: `${fmtNum(betaMm, 3)} mm`,
            distractors: distinctNums(
              betaMm,
              [Number((betaMm * 0.5).toFixed(3)), Number((betaMm * 2).toFixed(3)), Number((betaMm * 10).toFixed(3)), Number((betaMm + 0.4).toFixed(3))],
              (v) => `${fmtNum(v, 3)} mm`,
              0.25
            ),
            explanation: `ডোরার প্রস্থ β = λD/d = (${toBnDigits(lam)}×১০⁻⁹ × ${fmtNum(Dm, 1)}) / (${fmtNum(dmm, 1)}×১০⁻³) m = ${fmtNum(betaMm, 3)} mm।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ইয়ং-এর দ্বি-চির ব্যতিচার',
          })
        );
      });
    });
  });

  // Brewster's Polarizing Angle tan(θ_p) = μ (8 refractive indices × 2 = 16 + 20 = 36 MCQs)
  const brewMus = [1.33, 1.45, 1.50, 1.54, 1.60, 1.65, 1.732, 2.42];
  brewMus.forEach((mu) => {
    const thetaP = Number(((Math.atan(mu) * 180) / Math.PI).toFixed(1));
    const refrAngle = Number((90 - thetaP).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch7_physical_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${fmtNum(mu, 2)} প্রতিসরণাঙ্কের একটি স্বচ্ছ মাধ্যমের সমবর্তন কোণ বা ব্রুস্টারের কোণ (θ_p) কত ডিগ্রি?`,
        correct: `${fmtNum(thetaP, 1)}°`,
        distractors: distinctNums(
          thetaP,
          [refrAngle, Number((thetaP * 0.5).toFixed(1)), Number((thetaP + 9).toFixed(1)), Number(((Math.asin(1 / mu) * 180) / Math.PI).toFixed(1))],
          (v) => `${fmtNum(v, 1)}°`,
          6
        ),
        explanation: `ব্রুস্টারের সূত্র tan θ_p = μ = ${fmtNum(mu, 2)} ⇒ θ_p = ${fmtNum(thetaP, 1)}° (এ অবস্থায় প্রতিফলিত ও প্রতিসরিত রশ্মি ৯০° কোণে থাকে)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · আলোর সমবর্তন ও ব্রুস্টারের সূত্র',
      })
    );
  });

  // 4. Modern Physics: Time Dilation, Length Contraction, Relativistic Mass, de Broglie λ & X-ray Cutoff (180 MCQs)
  const betaSpeeds = [0.6, 0.8, 0.866, 0.9, 0.96]; // v / c
  const restLengthsM = [10, 20, 50, 100]; // m
  const properTimesS = [10, 20, 30, 60]; // s or us
  betaSpeeds.forEach((beta) => {
    const gamma = 1 / Math.sqrt(1 - beta * beta);
    restLengthsM.forEach((L0) => {
      const L = Number((L0 / gamma).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(beta, 3)}c বেগে ধাবমান একটি মহাকাশযানের স্থির দৈর্ঘ্য ${toBnDigits(L0)} m হলে পৃথিবীর একজন স্থির পর্যবেক্ষকের সাপেক্ষে মহাকাশযানটির আপেক্ষিক দৈর্ঘ্য কত মিটার মনে হবে?`,
          correct: `${fmtNum(L, 2)} m`,
          distractors: distinctNums(
            L,
            [Number((L0 * gamma).toFixed(2)), Number((L0 * beta).toFixed(2)), L0, Number((L + 8).toFixed(2))],
            (v) => `${fmtNum(v, 2)} m`,
            6
          ),
          explanation: `দৈর্ঘ্য সংকোচন সূত্র L = L₀√(1 − v²/c²) = ${toBnDigits(L0)} × √(1 − ${fmtNum(beta, 3)}²) = ${fmtNum(L, 2)} m।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · দৈর্ঘ্য সংকোচন',
        })
      );
    });
    properTimesS.forEach((t0) => {
      const tDil = Number((t0 * gamma).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${fmtNum(beta, 3)}c বেগে গতিশীল নভোযানে কোনো ঘটনার প্রকৃত সময়কাল (t₀) ${toBnDigits(t0)} সেকেন্ড হলে পৃথিবীর পর্যবেক্ষকের ঘড়িতে ঐ ঘটনার সময়কাল (t) কত সেকেন্ড মাপা হবে?`,
          correct: `${fmtNum(tDil, 2)} s`,
          distractors: distinctNums(
            tDil,
            [Number((t0 / gamma).toFixed(2)), t0, Number((tDil * 1.5).toFixed(2)), Number((tDil + 12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} s`,
            7
          ),
          explanation: `কাল দীর্ঘায়ন t = t₀ / √(1 − v²/c²) = ${toBnDigits(t0)} / √(1 − ${fmtNum(beta, 3)}²) = ${fmtNum(tDil, 2)} s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · কাল দীর্ঘায়ন',
        })
      );
    });
  });

  // de Broglie wavelength of electron accelerated through V volts: λ(Å) ≈ 12.27 / sqrt(V) & X-ray cutoff λ_min(Å) ≈ 12400 / V (25 V × 2 = 50 MCQs)
  const accVolts = [100, 144, 225, 400, 625, 900, 1600, 2500, 3600, 4900, 6400, 10000, 14400, 20000, 25000, 36000, 40000, 50000, 62000, 80000];
  accVolts.forEach((V) => {
    const deBroglieA = Number((12.27 / Math.sqrt(V)).toFixed(3));
    const xrayMinA = Number((12400 / V).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(V)} V বিভব পার্থক্যে ত্বরান্বিত একটি ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য (λ) কত অ্যাংস্ট্রম (Å)?`,
        correct: `${fmtNum(deBroglieA, 3)} Å`,
        distractors: distinctNums(
          deBroglieA,
          [Number((deBroglieA * 2).toFixed(3)), Number((deBroglieA * 0.5).toFixed(3)), Number((12.27 / V).toFixed(3)), Number((deBroglieA + 0.18).toFixed(3))],
          (v) => `${fmtNum(v, 3)} Å`,
          0.12
        ),
        explanation: `ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য λ = h/√(2meV) ≈ ১২.২৭ / √V = ১২.২৭ / √${toBnDigits(V)} = ${fmtNum(deBroglieA, 3)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ডি-ব্রগলি বস্তুতরঙ্গ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `একটি এক্স-রে টিউবে ${toBnDigits(V)} V অ্যানোড বিভব প্রয়োগ করা হলে উৎপন্ন এক্স-রে রশ্মির ন্যূনতম তরঙ্গদৈর্ঘ্য (λ_min) কত Å হবে?`,
        correct: `${fmtNum(xrayMinA, 3)} Å`,
        distractors: distinctNums(
          xrayMinA,
          [deBroglieA, Number((xrayMinA * 2).toFixed(3)), Number((xrayMinA * 0.5).toFixed(3)), Number((xrayMinA + 0.8).toFixed(3))],
          (v) => `${fmtNum(v, 3)} Å`,
          0.35
        ),
        explanation: `λ_min = hc/(eV) ≈ ১২৪০০ / ${toBnDigits(V)} = ${fmtNum(xrayMinA, 3)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · এক্স-রে উৎপাদন ও ন্যূনতম তরঙ্গদৈর্ঘ্য',
      })
    );
  });

  // Compton Wavelength Shift Δλ = 0.0242 * (1 - cosθ) Å (6 angles × 4 base λ = 24 MCQs)
  const comptonAngles = [30, 45, 60, 90, 120, 180];
  const initLamA = [0.5, 1.0, 1.5, 2.0]; // Å
  comptonAngles.forEach((deg) => {
    const rad = (deg * Math.PI) / 180;
    const dLam = Number((0.0242 * (1 - Math.cos(rad))).toFixed(4));
    initLamA.forEach((l0) => {
      const lPrime = Number((l0 + dLam).toFixed(4));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(l0, 1)} Å তরঙ্গদৈর্ঘ্যের একটি এক্স-রে ফোটন স্থির ইলেকট্রন দ্বারা ${toBnDigits(deg)}° কোণে বিক্ষিপ্ত হলে কম্পটন ক্রিয়ায় বিক্ষিপ্ত ফোটনের তরঙ্গদৈর্ঘ্য কত Å হবে? (λ_c = ০.০২৪২ Å)`,
          correct: `${fmtNum(lPrime, 4)} Å`,
          distractors: distinctNums(
            lPrime,
            [dLam, Number((l0 - dLam).toFixed(4)), Number((l0 + 0.0242).toFixed(4)), Number((lPrime + 0.03).toFixed(4))],
            (v) => `${fmtNum(v, 4)} Å`,
            0.015
          ),
          explanation: `Δλ = λ_c(1 − cosθ) = ০.০২৪২(1 − cos ${toBnDigits(deg)}°) = ${fmtNum(dLam, 4)} Å; সুতরাং λ' = λ + Δλ = ${fmtNum(lPrime, 4)} Å।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · কম্পটন ক্রিয়া',
        })
      );
    });
  });

  return list;
}
