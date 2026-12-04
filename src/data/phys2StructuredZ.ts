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

export function buildPhys2StructuredZ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sz_${String(seq++).padStart(4, '0')}`;

  // 1. Faulty Thermometer Linear Scale Interpolation (5 ice × 4 steam × 5 reading = 100 MCQs)
  const icePts = [1, 2, 4, 5, -2];
  const steamPts = [96, 98, 102, 104, 108];
  const readings = [25, 35, 50, 65, 80];
  icePts.forEach((ice) => {
    steamPts.forEach((steam) => {
      readings.forEach((R) => {
        const trueC = Number((((R - ice) / (steam - ice)) * 100).toFixed(1));
        const iceTxt = ice < 0 ? `-${toBnDigits(Math.abs(ice))}°` : `${toBnDigits(ice)}°`;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি ত্রুটিপূর্ণ সেলসিয়াস থার্মোমিটারের নিম্ন স্থিরাঙ্ক ${iceTxt} এবং ঊর্ধ্ব স্থিরাঙ্ক ${toBnDigits(steam)}°। থার্মোমিটারটি কোনো বস্তুর তাপমাত্রা ${toBnDigits(R)}° পাঠ দিলে প্রকৃত তাপমাত্রা কত °C?`,
            correct: `${fmtNum(trueC, 1)}°C`,
            distractors: distinctNums(trueC, [R, Number((trueC + 4.5).toFixed(1)), Math.max(5, Number((trueC - 5.2).toFixed(1))), Number((((R + ice) / steam) * 100).toFixed(1))], (n) => `${fmtNum(n, 1)}°C`, 3.5),
            explanation: `C/১০০ = (পাঠ - নিম্ন স্থিরাঙ্ক) / (ঊর্ধ্ব - নিম্ন) ⇒ C = ১০০ × (${toBnDigits(R)} - (${iceTxt})) / (${toBnDigits(steam)} - (${iceTxt})) = ${fmtNum(trueC, 1)}°C।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · থার্মোমিটারের ত্রুটি সংশোধন',
          })
        );
      });
    });
  });

  // 2. Ice-Water Calorimetry Equilibrium Temp (5 mIce × 4 mWater × 4 tWater = 80 MCQs)
  const mIces = [10, 20, 25, 40, 50]; // grams at 0 C
  const mWaters = [100, 150, 200, 250]; // grams
  const tWaters = [50, 60, 80, 90]; // deg C (high enough to melt all ice)
  mIces.forEach((mi) => {
    mWaters.forEach((mw) => {
      tWaters.forEach((tw) => {
        // mi*80 + mi*1*T = mw*1*(tw - T) => T = (mw*tw - 80*mi) / (mi + mw)
        const num = mw * tw - 80 * mi;
        if (num <= 0) return;
        const Teq = Number((num / (mi + mw)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `০°C তাপমাত্রার ${toBnDigits(mi)} g বরফকে ${toBnDigits(tw)}°C তাপমাত্রার ${toBnDigits(mw)} g পানির সাথে মেশালে মিশ্রণের চূড়ান্ত সাম্য তাপমাত্রা কত °C হবে? (L_f = ৮০ cal/g)`,
            correct: `${fmtNum(Teq, 1)}°C`,
            distractors: distinctNums(Teq, [Number(((mw * tw) / (mi + mw)).toFixed(1)), Teq + 8.5, Math.max(1, Number((Teq - 6.4).toFixed(1))), tw / 2], (n) => `${fmtNum(n, 1)}°C`, 5),
            explanation: `গৃহীত তাপ = বর্জিত তাপ ⇒ ${toBnDigits(mi)}×৮০ + ${toBnDigits(mi)}×১×T = ${toBnDigits(mw)}×১×(${toBnDigits(tw)} - T) ⇒ T = ${fmtNum(Teq, 1)}°C।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · ক্যালোরিমিতি ও গলনের সুপ্ততাপ',
          })
        );
      });
    });
  });

  // 3. Refrigerator COP & Heat Extraction Grid (5 T2_C × 4 T1_C × 5 W_J + 4 = ~100 MCQs)
  const coldC = [-23, -13, -3, 7, 17]; // 250, 260, 270, 280, 290 K
  const hotC = [27, 37, 47, 57]; // 300, 310, 320, 330 K
  const workInputs = [200, 400, 500, 800, 1000];
  coldC.forEach((tc2) => {
    const T2 = tc2 + 273;
    hotC.forEach((tc1) => {
      const T1 = tc1 + 273;
      const cop = Number((T2 / (T1 - T2)).toFixed(2));
      workInputs.forEach((W) => {
        const Q2 = Math.round(cop * W);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `একটি রেফ্রিজারেটর ${toBnDigits(tc2)}°C-এ তাপমাত্রা বজায় রেখে ${toBnDigits(tc1)}°C তাপমাত্রার পরিবেশে তাপ বর্জন করে। এতে ${toBnDigits(W)} J কাজ ব্যয় হলে হিমায়ক প্রকোষ্ঠ থেকে অপসারিত তাপ (Q₂) কত J?`,
            correct: `${toBnDigits(Q2)} J`,
            distractors: distinctNums(Q2, [Q2 + W, Math.round(Q2 * 0.5), Q2 * 2, Q2 + 450], (n) => `${toBnDigits(Math.round(n))} J`, 300),
            explanation: `কার্যসহগ K = T₂ / (T₁ - T₂) = ${toBnDigits(T2)} / ${toBnDigits(T1 - T2)} = ${fmtNum(cop, 2)}; তাই অপসারিত তাপ Q₂ = K × W ≈ ${toBnDigits(Q2)} J।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · রেফ্রিজারেটরের কার্যসহগ (COP)',
          })
        );
      });
    });
  });

  // 4. Adiabatic Expansion/Compression Temperature T2 = T1*(V1/V2)^(gamma-1) (5 T1 × 4 Vratios × 2 gases × 2 = 80 + 20 = 100 MCQs)
  const adT1C = [27, 77, 127, 227, 327];
  const vCompRatios = [2, 4, 8, 16]; // V1/V2 = r (compression)
  const gasGammas = [
    { name: 'দ্বি-পারমাণবিক গ্যাস (γ = ১.৪)', gamma: 1.4 },
    { name: 'এক-পারমাণবিক গ্যাস (γ = ১.৬৭)', gamma: 1.67 },
  ];
  adT1C.forEach((tc1) => {
    const T1 = tc1 + 273;
    vCompRatios.forEach((r) => {
      gasGammas.forEach((gg) => {
        const T2K = Number((T1 * Math.pow(r, gg.gamma - 1)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(tc1)}°C তাপমাত্রার একটি ${gg.name}-কে রুদ্ধতাপীয় প্রক্রিয়ায় সংকুচিত করে আয়তন ১/${toBnDigits(r)} অংশ করা হলে চূড়ান্ত তাপমাত্রা কত কেলভিন (K) হবে?`,
            correct: `${fmtNum(T2K, 1)} K`,
            distractors: distinctNums(T2K, [T1 * r, Number((T1 / r).toFixed(1)), Number((T2K * 1.4).toFixed(1)), T2K + 120], (n) => `${fmtNum(n, 1)} K`, 75),
            explanation: `রুদ্ধতাপীয় প্রক্রিয়ায় T₂ = T₁ (V₁/V₂)^(γ-1) = ${toBnDigits(T1)} × (${toBnDigits(r)})^(${fmtNum(gg.gamma - 1, 2)}) ≈ ${fmtNum(T2K, 1)} K।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · রুদ্ধতাপীয় প্রক্রিয়া',
          })
        );
      });
    });
  });

  // 5. Coulomb Inverse-Square Force in Dielectric Medium (5 q1 × 4 q2 × 3 r × 2 kappa = 120 MCQs)
  const q1Uc = [2, 4, 6, 8, 10];
  const q2Uc = [3, 5, 6, 9];
  const distCm = [10, 20, 30];
  const kappas = [1, 4];
  q1Uc.forEach((q1) => {
    q2Uc.forEach((q2) => {
      distCm.forEach((rcm) => {
        const r = rcm / 100;
        kappas.forEach((kap) => {
          const forceN = Number(((9e9 * (q1 * 1e-6) * (q2 * 1e-6)) / (kap * r * r)).toFixed(2));
          const medTxt = kap === 1 ? 'শূন্যস্থানে (κ = ১)' : `পরাবৈদ্যুতিক মাধ্যমে (κ = ${toBnDigits(kap)})`;
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch2_static_elec',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: kap === 1 ? 'board' : 'medical',
              question: `${medTxt} ${toBnDigits(rcm)} cm ব্যবধানে অবস্থিত +${toBnDigits(q1)} μC ও +${toBnDigits(q2)} μC দুটি বিন্দু চার্জের মধ্যবর্তী বিকর্ষণ বল কত নিউটন (N)?`,
              correct: `${fmtNum(forceN, 2)} N`,
              distractors: distinctNums(forceN, [forceN * 2, Number((forceN / 2).toFixed(2)), forceN * 4, forceN + 1.8], (n) => `${fmtNum(n, 2)} N`, 1.2),
              explanation: `কুলম্বের সূত্র F = q₁q₂ / (4πε₀κr²) = (৯×১০⁹ × ${toBnDigits(q1)}×${toBnDigits(q2)}×১০⁻¹²) / (${toBnDigits(kap)} × (${fmtNum(r, 2)})²) = ${fmtNum(forceN, 2)} N।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · কুলম্বের সূত্র',
            })
          );
        });
      });
    });
  });

  // 6. Electric Dipole Torque τ = pE sinθ & Gauss Flux Φ = q/ε0 (5 p × 4 E × 3 theta + 40 Gauss = 100 MCQs)
  const dipoleP = [2, 4, 5, 8, 10]; // × 10^-6 C·m
  const eFields = [100, 200, 400, 500]; // N/C
  const dipAngles = [30, 60, 90];
  dipoleP.forEach((p) => {
    eFields.forEach((E) => {
      dipAngles.forEach((deg) => {
        const tauMj = Number(((p * 1e-6 * E * Math.sin((deg * Math.PI) / 180)) * 1000).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(p)} × ১০⁻⁶ C·m ভ্রামকের একটি তড়িৎ দ্বিমেরুকে ${toBnDigits(E)} N/C সুষম তড়িৎক্ষেত্রে ${toBnDigits(deg)}° কোণে স্থাপন করলে প্রযুক্ত টর্ক কত মিলি-নিউটন·মিটার (mN·m)?`,
            correct: `${fmtNum(tauMj, 3)} mN·m`,
            distractors: distinctNums(tauMj, [tauMj * 2, Number((tauMj / 2).toFixed(3)), tauMj + 1.25, Number((tauMj * 1.73).toFixed(3))], (n) => `${fmtNum(n, 3)} mN·m`, 0.75),
            explanation: `টর্ক τ = pE sinθ = (${toBnDigits(p)}×১০⁻⁶) × ${toBnDigits(E)} × sin${toBnDigits(deg)}° N·m = ${fmtNum(tauMj, 3)} mN·m।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ দ্বিমেরুর ওপর টর্ক',
          })
        );
      });
    });
  });

  // Gauss Flux Φ = q / ε0 (8 q values × 5 enclosures = 40 MCQs)
  const gaussChargesNc = [8.85, 17.7, 26.55, 35.4, 44.25, 53.1, 70.8, 88.5]; // nC => clean multiple of 8.854e-12
  const shapes = ['গোলকের', 'ঘনকের', 'সিলিন্ডারের', 'অসম আকৃতির বদ্ধ তলের', 'পৃষ্ঠতলের'];
  gaussChargesNc.forEach((qnc) => {
    const flux = Math.round((qnc * 1e-9) / 8.85e-12);
    shapes.forEach((sh) => {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি বদ্ধ ${sh} অভ্যন্তরে +${fmtNum(qnc, 2)} nC চার্জ আবদ্ধ থাকলে ঐ তল দিয়ে অতিক্রান্ত মোট তড়িৎ ফ্লাক্স (Φ) কত N·m²/C? (ε₀ = ৮.৮৫×১০⁻¹² C²/N·m²)`,
          correct: `${toBnDigits(flux)} N·m²/C`,
          distractors: distinctNums(flux, [flux * 2, Math.round(flux / 2), flux * 4, flux + 500], (n) => `${toBnDigits(Math.round(n))} N·m²/C`, 300),
          explanation: `গাউসের সূত্র Φ = q / ε₀ = (${fmtNum(qnc, 2)}×১০⁻⁹) / (৮.৮৫×১০⁻¹²) = ${toBnDigits(flux)} N·m²/C (আকৃতির ওপর নির্ভর করে না)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · গাউসের সূত্র',
        })
      );
    });
  });

  // 7. Capacitor Dielectric & Energy Loss on Sharing Charge (6 C1 × 4 V1 × 5 C2 = 120 MCQs)
  const capC1 = [2, 4, 6, 8, 10, 12]; // uF
  const capV1 = [10, 20, 30, 50]; // V
  const capC2 = [2, 4, 6, 8, 12]; // uF uncharged
  capC1.forEach((c1) => {
    capV1.forEach((v1) => {
      capC2.forEach((c2) => {
        const vCommon = Number(((c1 * v1) / (c1 + c2)).toFixed(2));
        const dU_mJ = Number((((0.5 * (c1 * c2) * v1 * v1) / (c1 + c2)) * 1e-3).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(v1)} V বিভবে আহিত ${toBnDigits(c1)} μF ধারককে চার্জহীন ${toBnDigits(c2)} μF ধারকের সাথে সমান্তরালে যুক্ত করলে সাধারণ বিভব (Common Potential) কত ভোল্ট হবে?`,
            correct: `${fmtNum(vCommon, 2)} V`,
            distractors: distinctNums(vCommon, [v1 / 2, Number(((c2 * v1) / (c1 + c2)).toFixed(2)), v1, vCommon + 4.5], (n) => `${fmtNum(n, 2)} V`, 3),
            explanation: `সাধারণ বিভব V = C₁V₁ / (C₁ + C₂) = (${toBnDigits(c1)}×${toBnDigits(v1)}) / (${toBnDigits(c1 + c2)}) = ${fmtNum(vCommon, 2)} V (তাপরূপে শক্তি ক্ষয় ${fmtNum(dU_mJ, 3)} mJ)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের চার্জ বণ্টন ও শক্তি ক্ষয়',
          })
        );
      });
    });
  });

  return list;
}
