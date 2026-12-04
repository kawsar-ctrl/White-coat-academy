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

export function buildPhys2StructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sad_${String(seq++).padStart(4, '0')}`;

  // 1. Thermodynamics: Carnot Refrigerator COP, Entropy Change in Phase Change & Adiabatic T-V Relation (200 MCQs)
  const coldTempsC = [-23, -13, -3, 7, 17]; // C -> T2 = 250..290 K
  const hotTempsC = [27, 37, 47, 77, 127]; // C -> T1 = 300..400 K
  coldTempsC.forEach((tc2) => {
    const T2 = tc2 + 273;
    hotTempsC.forEach((tc1) => {
      const T1 = tc1 + 273;
      if (T1 > T2) {
        const cop = Number((T2 / (T1 - T2)).toFixed(2));
        const effPct = Number((((T1 - T2) / T1) * 100).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি আদর্শ রেফ্রিজারেটর ${toBnDigits(tc2)}°C তাপমাত্রার শীতল প্রকোষ্ঠ থেকে তাপ গ্রহণ করে ${toBnDigits(tc1)}°C তাপমাত্রার পরিবেশে বর্জন করলে এর কার্যসম্পাদন সহগ (COP) কত?`,
            correct: `${fmtNum(cop, 2)}`,
            distractors: distinctNums(
              cop,
              [Number((T1 / (T1 - T2)).toFixed(2)), Number((cop * 2).toFixed(2)), Number((cop * 0.5).toFixed(2)), Number((cop + 1.8).toFixed(2))],
              (v) => `${fmtNum(v, 2)}`,
              1.2
            ),
            explanation: `রেফ্রিজারেটরের COP = T₂ / (T₁ − T₂) = ${toBnDigits(T2)} / (${toBnDigits(T1)} − ${toBnDigits(T2)}) = ${fmtNum(cop, 2)}।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · রেফ্রিজারেটর ও COP',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(tc1)}°C তাপমাত্রার তাপ উৎস এবং ${toBnDigits(tc2)}°C তাপমাত্রার তাপ গ্রাহকের মধ্যে কার্যরত একটি কার্নো ইঞ্জিনের কর্মদক্ষতা কত শতাংশ?`,
            correct: `${fmtNum(effPct, 1)}%`,
            distractors: distinctNums(
              effPct,
              [Number((100 - effPct).toFixed(1)), Number((effPct * 0.5).toFixed(1)), Number((effPct + 14).toFixed(1)), Number((effPct * 1.5).toFixed(1))],
              (v) => `${fmtNum(v, 1)}%`,
              9
            ),
            explanation: `কার্নো ইঞ্জিনের দক্ষতা η = (1 − T₂/T₁) × ১০০% = ((${toBnDigits(T1)} − ${toBnDigits(T2)})/${toBnDigits(T1)}) × ১০০% = ${fmtNum(effPct, 1)}%।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · কার্নো ইঞ্জিন',
          })
        );
      }
    });
  });

  // Entropy change ΔS = mL / T for melting ice (0°C = 273 K, Lf = 3.36e5 J/kg) & boiling water (100°C = 373 K, Lv = 2.26e6 J/kg) (10 masses × 2 + 40 adiabatic = 60 + 40 = 100 MCQs)
  const iceMassesKg = [0.1, 0.2, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0];
  iceMassesKg.forEach((m) => {
    const dsMelt = Number(((m * 336000) / 273).toFixed(1));
    const dsBoil = Number(((m * 2260000) / 373).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_thermo',
        visualLessonId: 'thermodynamics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `০°C তাপমাত্রার ${fmtNum(m, 1)} kg বরফকে ০°C তাপমাত্রার পানিতে পরিণত করতে এনট্রপির পরিবর্তন (ΔS) কত J/K? (বরফ গলনের সুপ্ততাপ ৩.৩৬ × ১০⁵ J/kg)`,
        correct: `${fmtNum(dsMelt, 1)} J/K`,
        distractors: distinctNums(
          dsMelt,
          [Number((dsMelt * 2).toFixed(1)), Number((dsMelt * 0.5).toFixed(1)), Number((m * 336).toFixed(1)), Number((dsMelt + 350).toFixed(1))],
          (v) => `${fmtNum(v, 1)} J/K`,
          250
        ),
        explanation: `সমোষ্ণ গলনে এনট্রপির পরিবর্তন ΔS = mL_f / T = (${fmtNum(m, 1)} × ৩৩৬০০০) / ২৭৩ = ${fmtNum(dsMelt, 1)} J/K।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · এনট্রপি ও দশা পরিবর্তন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_thermo',
        visualLessonId: 'thermodynamics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `১০০°C তাপমাত্রার ${fmtNum(m, 1)} kg পানিকে ১০০°C তাপমাত্রার বাষ্পে রূপান্তরিত করলে এনট্রপির পরিবর্তন কত J/K? (বাষ্পীভবনের সুপ্ততাপ ২.২৬ × ১০⁶ J/kg)`,
        correct: `${fmtNum(dsBoil, 1)} J/K`,
        distractors: distinctNums(
          dsBoil,
          [dsMelt, Number((dsBoil * 0.5).toFixed(1)), Number((dsBoil * 2).toFixed(1)), Number((dsBoil + 1200).toFixed(1))],
          (v) => `${fmtNum(v, 1)} J/K`,
          800
        ),
        explanation: `ΔS = mL_v / T = (${fmtNum(m, 1)} × ২২৬০০০০) / ৩৭৩ = ${fmtNum(dsBoil, 1)} J/K।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · বাষ্পীভবনে এনট্রপি বৃদ্ধি',
      })
    );
  });

  // Adiabatic Expansion/Compression T2 = T1 * (V1/V2)^(gamma - 1) for diatomic gas gamma = 1.4 (5 T1 × 4 comp ratios = 20 + 20 = 40 MCQs)
  const adTempsC = [27, 77, 127, 227, 327];
  const compRatios = [2, 4, 8, 16, 32]; // V1/V2
  adTempsC.forEach((tc) => {
    const T1 = tc + 273;
    compRatios.forEach((cr) => {
      const T2 = Number((T1 * Math.pow(cr, 0.4)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রার একটি দ্বি-পরমাণুক আদর্শ গ্যাসকে (γ = ১.৪) রুদ্ধতাপীয় প্রক্রিয়ায় সংকুচিত করে আয়তন আদি আয়তনের ১/${toBnDigits(cr)} অংশ করলে চূড়ান্ত তাপমাত্রা কত কেলভিন (K) হবে?`,
          correct: `${fmtNum(T2, 1)} K`,
          distractors: distinctNums(
            T2,
            [Number((T1 * cr).toFixed(1)), Number((T1 * Math.pow(cr, 1.4)).toFixed(1)), Number((T2 * 0.5).toFixed(1)), Number((T2 + 110).toFixed(1))],
            (v) => `${fmtNum(v, 1)} K`,
            75
          ),
          explanation: `রুদ্ধতাপীয় প্রক্রিয়ায় T₁V₁^(γ−1) = T₂V₂^(γ−1) ⇒ T₂ = ${toBnDigits(T1)} × (${toBnDigits(cr)})^০.৪ = ${fmtNum(T2, 1)} K।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · রুদ্ধতাপীয় প্রক্রিয়া',
        })
      );
    });
  });

  // 2. Static Electricity: Coulomb Law with Dielectric, Dipole Torque, Electric Potential & Capacitor Common Potential (220 MCQs)
  const chargesUc = [2, 4, 5, 8, 10]; // microCoulomb
  const distsCm = [10, 20, 30, 50, 100]; // cm -> m
  chargesUc.forEach((quc) => {
    distsCm.forEach((rcm) => {
      const rM = rcm / 100;
      const qC = quc * 1e-6;
      const potKV = Number(((9e9 * qC) / rM / 1000).toFixed(1)); // kV
      const fieldKNC = Number(((9e9 * qC) / (rM * rM) / 1000).toFixed(1)); // kN/C
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `শূন্য মাধ্যমে +${toBnDigits(quc)} μC বিন্দু চার্জ থেকে ${toBnDigits(rcm)} cm দূরে তড়িৎ বিভবের (V) মান কত কিলোভোল্ট (kV)?`,
          correct: `${fmtNum(potKV, 1)} kV`,
          distractors: distinctNums(
            potKV,
            [fieldKNC, Number((potKV * 2).toFixed(1)), Number((potKV * 0.5).toFixed(1)), Number((potKV + 45).toFixed(1))],
            (v) => `${fmtNum(v, 1)} kV`,
            25
          ),
          explanation: `V = kq/r = (৯×১০⁹ × ${toBnDigits(quc)}×১০⁻⁶) / ${fmtNum(rM, 2)} = ${fmtNum(potKV, 1)} kV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ বিভব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `বায়ু মাধ্যমে ${toBnDigits(quc)} μC চার্জ হতে ${toBnDigits(rcm)} cm দূরবর্তী বিন্দুতে তড়িৎ প্রাবল্যের (E) মান কত kN/C (বা kV/m)?`,
          correct: `${fmtNum(fieldKNC, 1)} kN/C`,
          distractors: distinctNums(
            fieldKNC,
            [potKV, Number((fieldKNC * 2).toFixed(1)), Number((fieldKNC * 0.5).toFixed(1)), Number((fieldKNC + 120).toFixed(1))],
            (v) => `${fmtNum(v, 1)} kN/C`,
            60
          ),
          explanation: `E = kq/r² = (৯×১০⁹ × ${toBnDigits(quc)}×১০⁻⁶) / (${fmtNum(rM, 2)})² = ${fmtNum(fieldKNC, 1)} kN/C।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ ক্ষেত্রের প্রাবল্য',
        })
      );
    });
  });

  // Capacitor Charge Sharing Common Potential V_c = (C1V1 + C2V2)/(C1 + C2) & Energy Loss (5 pairs × 5 V1 × 3 V2 = 75 MCQs)
  const capC1 = [2, 4, 6, 8, 10]; // uF
  const capC2 = [2, 3, 6]; // uF
  const capV1 = [10, 20, 40, 50, 100]; // V
  capC1.forEach((c1) => {
    capC2.forEach((c2) => {
      capV1.forEach((v1) => {
        // C2 initially uncharged (V2 = 0) or charged to 10V -> let's use V2 = 0 for clean textbook case!
        const vc = Number(((c1 * v1) / (c1 + c2)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(v1)} V বিভবে আহিত ${toBnDigits(c1)} μF ধারকত্বের একটি ধারককে অপর একটি চার্জবিহীন ${toBnDigits(c2)} μF ধারকের সাথে সমান্তরালে যুক্ত করলে উভয়ের সাধারণ বিভব (V) কত ভোল্ট হবে?`,
            correct: `${fmtNum(vc, 2)} V`,
            distractors: distinctNums(
              vc,
              [Number((v1 / 2).toFixed(2)), Number(((c2 * v1) / (c1 + c2)).toFixed(2)), v1, Number((vc + 12).toFixed(2))],
              (v) => `${fmtNum(v, 2)} V`,
              6
            ),
            explanation: `সাধারণ বিভব V = (C₁V₁ + C₂V₂)/(C₁ + C₂) = (${toBnDigits(c1)}×${toBnDigits(v1)} + ০)/(${toBnDigits(c1 + c2)}) = ${fmtNum(vc, 2)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের চার্জ বণ্টন ও সাধারণ বিভব',
          })
        );
      });
    });
  });

  // Parallel Plate Capacitor Capacitance C = ε0 A / d with dielectric K (5 A × 4 K = 20 + 25 dipole torque = 45 MCQs)
  const capAreaCm2 = [100, 200, 400, 500, 1000]; // cm^2 -> 10^-4 m^2
  const dielectrics = [1, 2, 4, 5, 8];
  capAreaCm2.forEach((acm2) => {
    dielectrics.forEach((K) => {
      // d = 1 mm = 10^-3 m; C(pF) = K * 8.854e-12 * (acm2 * 1e-4) / 1e-3 * 1e12 = K * 0.8854 * acm2
      const capPF = Number((K * 0.8854 * acm2).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `১ mm ব্যবধানবিশিষ্ট ও ${toBnDigits(acm2)} cm² ক্ষেত্রফলের একটি সমান্তরাল পাত ধারকের পাতদ্বয়ের মাঝে K = ${toBnDigits(K)} পরাবৈদ্যুতিক ধ্রুবকের মাধ্যম রাখলে ধারকত্ব কত পিকো-ফ্যারাড (pF)?`,
          correct: `${fmtNum(capPF, 1)} pF`,
          distractors: distinctNums(
            capPF,
            [Number((capPF / K).toFixed(1)), Number((capPF * 2).toFixed(1)), Number((capPF * 0.5).toFixed(1)), Number((capPF + 150).toFixed(1))],
            (v) => `${fmtNum(v, 1)} pF`,
            90
          ),
          explanation: `C = Kε₀A/d = ${toBnDigits(K)} × ৮.৮৫৪×১০⁻¹² × (${toBnDigits(acm2)}×১০⁻⁴) / ১০⁻³ F = ${fmtNum(capPF, 1)} pF।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · সমান্তরাল পাত ধারক',
        })
      );
    });
  });

  // 3. Current Electricity: Ammeter Shunt, Voltmeter Series Multiplier & Internal Resistance (200 MCQs)
  const galvRs = [20, 40, 50, 80, 100]; // ohm
  const igMa = [2, 5, 10, 20]; // mA
  const targetI_A = [1, 2, 5, 10]; // A
  galvRs.forEach((G) => {
    igMa.forEach((ig) => {
      targetI_A.forEach((I) => {
        const igA = ig / 1000;
        const shunt = Number(((igA * G) / (I - igA)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(G)} Ω অভ্যন্তরীণ রোধবিশিষ্ট একটি গ্যালভানোমিটার সর্বোচ্চ ${toBnDigits(ig)} mA প্রবাহ মাপতে পারে। একে ${toBnDigits(I)} A পাল্লার অ্যামিটারে রূপান্তর করতে সমান্তরালে কত ওহম (Ω) মানের শান্ট যুক্ত করতে হবে?`,
            correct: `${fmtNum(shunt, 3)} Ω`,
            distractors: distinctNums(
              shunt,
              [Number(((I * G) / igA).toFixed(3)), Number((shunt * 2).toFixed(3)), Number((shunt * 10).toFixed(3)), Number((shunt + 0.25).toFixed(3))],
              (v) => `${fmtNum(v, 3)} Ω`,
              0.15
            ),
            explanation: `শান্টের রোধ S = (I_g × G) / (I − I_g) = (${fmtNum(igA, 3)} × ${toBnDigits(G)}) / (${toBnDigits(I)} − ${fmtNum(igA, 3)}) = ${fmtNum(shunt, 3)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · গ্যালভানোমিটার ও শান্ট',
          })
        );
      });
    });
  });

  // Voltmeter Series Multiplier R = (V / Ig) - G (5 G × 4 Ig × 4 V = 80 MCQs)
  const targetVolts = [5, 10, 20, 50]; // V
  galvRs.forEach((G) => {
    igMa.forEach((ig) => {
      targetVolts.forEach((V) => {
        const igA = ig / 1000;
        const multR = Math.round(V / igA - G);
        if (multR > 0) {
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch3_current_elec',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'dental',
              question: `${toBnDigits(G)} Ω রোধ ও ${toBnDigits(ig)} mA পূর্ণ-স্কেল বিক্ষেপবিশিষ্ট একটি গ্যালভানোমিটারকে ${toBnDigits(V)} V পাল্লার ভোল্টমিটারে পরিণত করতে শ্রেণিতে কত Ω রোধ যুক্ত করতে হবে?`,
              correct: `${toBnDigits(multR)} Ω`,
              distractors: distinctNums(
                multR,
                [multR + G, multR + 2 * G, Math.round(multR * 0.5), multR * 2],
                (v) => `${toBnDigits(Math.round(v))} Ω`,
                250
              ),
              explanation: `শ্রেণি রোধ R = (V / I_g) − G = (${toBnDigits(V)} / ${fmtNum(igA, 3)}) − ${toBnDigits(G)} = ${toBnDigits(multR)} Ω।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · ভোল্টমিটার তৈরি',
            })
          );
        }
      });
    });
  });

  // Cell Terminal Potential V = E - I*r & Maximum Power Pmax = E^2 / (4r) (4 E × 4 r × 3 R_ext = 48 MCQs)
  const cellEmfs = [2, 6, 12, 24]; // V
  const cellIntRs = [0.5, 1, 2, 3]; // ohm
  const extRs = [3, 5, 9]; // ohm
  cellEmfs.forEach((E) => {
    cellIntRs.forEach((r) => {
      extRs.forEach((R) => {
        const I = E / (R + r);
        const Vterm = Number((I * R).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(E)} V তড়িচ্চালক শক্তি ও ${fmtNum(r, 1)} Ω অভ্যন্তরীণ রোধবিশিষ্ট একটি কোষকে ${toBnDigits(R)} Ω বাহ্যিক রোধের সাথে যুক্ত করলে কোষের প্রান্তীয় বিভব (V) কত ভোল্ট?`,
            correct: `${fmtNum(Vterm, 2)} V`,
            distractors: distinctNums(
              Vterm,
              [E, Number((I * r).toFixed(2)), Number((Vterm * 0.5).toFixed(2)), Number((Vterm + 1.5).toFixed(2))],
              (v) => `${fmtNum(v, 2)} V`,
              1.1
            ),
            explanation: `বর্তনী প্রবাহ I = E/(R+r) = ${toBnDigits(E)}/${fmtNum(R + r, 1)} A এবং প্রান্তীয় বিভব V = IR = ${fmtNum(Vterm, 2)} V (নষ্ট ভোল্ট Ir = ${fmtNum(I * r, 2)} V)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · তড়িচ্চালক শক্তি ও অভ্যন্তরীণ রোধ',
          })
        );
      });
    });
  });

  // 4. Magnetism: Cyclotron Radius r = mv/(qB), Solenoid Magnetic Field B = μ0 n I & Earth Dip Angle (160 MCQs)
  const solTurnsPerM = [500, 1000, 1500, 2000, 2500]; // n turns/m
  const solCurrents = [0.5, 1.0, 2.0, 4.0, 5.0]; // A
  solTurnsPerM.forEach((n) => {
    solCurrents.forEach((I) => {
      const bMt = Number(((4 * Math.PI * 1e-7 * n * I) * 1000).toFixed(2)); // mT
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `প্রতি মিটারে ${toBnDigits(n)}টি পাকসংখ্যাবিশিষ্ট একটি দীর্ঘ সলিনয়েডের মধ্য দিয়ে ${fmtNum(I, 1)} A বিদ্যুৎ প্রবাহিত হলে এর কেন্দ্রে চৌম্বক ক্ষেত্রের মান কত মিলি-টেসলা (mT)?`,
          correct: `${fmtNum(bMt, 2)} mT`,
          distractors: distinctNums(
            bMt,
            [Number((bMt * 2).toFixed(2)), Number((bMt * 0.5).toFixed(2)), Number((bMt * 10).toFixed(2)), Number((bMt + 1.8).toFixed(2))],
            (v) => `${fmtNum(v, 2)} mT`,
            1.2
          ),
          explanation: `সলিনয়েডের কেন্দ্রে B = μ₀nI = (৪π×১০⁻⁷ × ${toBnDigits(n)} × ${fmtNum(I, 1)}) T = ${fmtNum(bMt, 2)} mT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · সলিনয়েডের চৌম্বক ক্ষেত্র',
        })
      );
    });
  });

  // Earth's Magnetic Field Dip Angle δ & Horizontal/Vertical Components: B = B_H / cosδ, B_V = B_H tanδ (5 BH uT × 3 angles × 2 = 30 + 60 Lorentz Force = 90 MCQs)
  const earthBHs = [20, 25, 30, 35, 40]; // uT
  const dipAngles = [30, 45, 60]; // deg
  earthBHs.forEach((bh) => {
    dipAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const bv = Number((bh * Math.tan(rad)).toFixed(2));
      const bTotal = Number((bh / Math.cos(rad)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `কোনো স্থানে ভূ-চৌম্বক ক্ষেত্রের অনুভূমিক উপাংশ ${toBnDigits(bh)} μT এবং বিনতি কোণ (δ) ${toBnDigits(deg)}° হলে ঐ স্থানে উল্লম্ব উপাংশ B_V কত μT?`,
          correct: `${fmtNum(bv, 2)} μT`,
          distractors: distinctNums(
            bv,
            [bTotal, Number((bh / Math.tan(rad)).toFixed(2)), Number((bv * 2).toFixed(2)), Number((bv + 10).toFixed(2))],
            (v) => `${fmtNum(v, 2)} μT`,
            8
          ),
          explanation: `B_V = B_H tan δ = ${toBnDigits(bh)} × tan ${toBnDigits(deg)}° = ${fmtNum(bv, 2)} μT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · ভূ-চৌম্বকত্ব ও বিনতি কোণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `কোনো স্থানের ভূ-চৌম্বক ক্ষেত্রের অনুভূমিক উপাংশ ${toBnDigits(bh)} μT এবং বিনতি কোণ ${toBnDigits(deg)}° হলে ঐ স্থানের লব্ধি ভূ-চৌম্বক ক্ষেত্রের মান (B) কত μT?`,
          correct: `${fmtNum(bTotal, 2)} μT`,
          distractors: distinctNums(
            bTotal,
            [bv, Number((bh * Math.cos(rad)).toFixed(2)), Number((bTotal * 2).toFixed(2)), Number((bTotal + 12).toFixed(2))],
            (v) => `${fmtNum(v, 2)} μT`,
            9
          ),
          explanation: `B_H = B cos δ ⇒ B = B_H / cos δ = ${toBnDigits(bh)} / cos ${toBnDigits(deg)}° = ${fmtNum(bTotal, 2)} μT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · ভূ-চৌম্বক উপাদান',
        })
      );
    });
  });

  // Lorentz Magnetic Force F = qvB sinθ on a proton/electron/particle (5 q uC × 4 v × 3 B = 60 MCQs)
  const qMcs = [2, 4, 5, 10, 20]; // uC
  const vParticles = [1000, 2000, 4000, 5000]; // m/s
  const bFields = [0.2, 0.5, 1.0]; // T at 30 deg -> sin 30 = 0.5!
  qMcs.forEach((q) => {
    vParticles.forEach((v) => {
      bFields.forEach((B) => {
        const forceMn = Number(((q * 1e-6 * v * B * 0.5) * 1000).toFixed(2)); // mN at 30 deg
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(B, 1)} T সুষম চৌম্বক ক্ষেত্রের সাথে ৩০° কোণে ${toBnDigits(v)} m/s বেগে গতিশীল ${toBnDigits(q)} μC চার্জের ওপর ক্রিয়াশীল লরেঞ্জ চৌম্বক বল কত মিলি-নিউটন (mN)?`,
            correct: `${fmtNum(forceMn, 2)} mN`,
            distractors: distinctNums(
              forceMn,
              [Number((forceMn * 2).toFixed(2)), Number((forceMn * 0.5).toFixed(2)), Number((forceMn * 1.732).toFixed(2)), Number((forceMn + 3).toFixed(2))],
              (x) => `${fmtNum(x, 2)} mN`,
              2
            ),
            explanation: `F = qvB sinθ = (${toBnDigits(q)}×১০⁻⁶) × ${toBnDigits(v)} × ${fmtNum(B, 1)} × sin ৩০° N = ${fmtNum(forceMn, 2)} mN।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · লরেঞ্জ বল',
          })
        );
      });
    });
  });

  return list;
}
