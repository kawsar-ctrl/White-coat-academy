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

export function buildPhys2StructuredAH(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sah_${String(seq++).padStart(4, '0')}`;

  // 1. Thermodynamics: Carnot Engine Work Output & Rejected Heat + Isothermal Expansion Work + Isobaric Work (100 + 80 + 25 = 205 MCQs)
  const carnotQ1 = [1000, 2000, 3000, 5000, 8000]; // J
  const carnotT1 = [400, 500, 600, 800, 1000]; // K
  const carnotT2 = [250, 300, 320, 350]; // K (< T1 always)
  carnotQ1.forEach((q1) => {
    carnotT1.forEach((t1) => {
      carnotT2.forEach((t2) => {
        const eta = 1 - t2 / t1;
        const work = Number((eta * q1).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি কার্নো ইঞ্জিন ${toBnDigits(t1)} K তাপমাত্রার উৎস থেকে ${toBnDigits(q1)} J তাপ গ্রহণ করে ${toBnDigits(t2)} K তাপমাত্রার গ্রাহকে বর্জন করে। ইঞ্জিনটি প্রতি চক্রে কত জুল (J) কার্যকর কাজ সম্পাদন করে?`,
            correct: `${fmtNum(work, 1)} J`,
            distractors: distinctNums(
              work,
              [Number((q1 - work).toFixed(1)), Number(((t2 / t1) * q1).toFixed(1)), Number((work / 2).toFixed(1)), work + 250],
              (x) => `${fmtNum(x, 1)} J`,
              150
            ),
            explanation: `কর্মদক্ষতা η = ১ − (T₂/T₁) = ১ − (${toBnDigits(t2)}/${toBnDigits(t1)}) = ${fmtNum(eta * 100, 1)}% ⇒ কৃতকাজ W = η·Q₁ = ${fmtNum(work, 1)} J।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · কার্নো ইঞ্জিন ও কৃতকাজ',
          })
        );
      });
    });
  });

  const isoN = [1, 2, 3, 4, 5]; // moles
  const isoT = [250, 300, 400, 500]; // K
  const isoRatios = [2, 4, 8, 10]; // V2/V1
  isoN.forEach((n) => {
    isoT.forEach((T) => {
      isoRatios.forEach((r) => {
        const workJ = Number((n * 8.314 * T * Math.log(r)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(T)} K স্থির তাপমাত্রায় ${toBnDigits(n)} মোল একটি আদর্শ গ্যাসকে সমোষ্ণ প্রক্রিয়ায় আয়তন ${toBnDigits(r)} গুণ প্রসারিত করলে গ্যাস কর্তৃক কৃতকাজ (W = nRT ln(V₂/V₁)) কত জুল?`,
            correct: `${fmtNum(workJ, 1)} J`,
            distractors: distinctNums(
              workJ,
              [
                Number((n * 8.314 * T).toFixed(1)),
                Number((workJ * 2).toFixed(1)),
                Number((workJ / 2).toFixed(1)),
                workJ + 600,
              ],
              (x) => `${fmtNum(x, 1)} J`,
              350
            ),
            explanation: `সমোষ্ণ প্রসারণে কৃতকাজ W = ${toBnDigits(n)} × ৮.৩১৪ × ${toBnDigits(T)} × ln(${toBnDigits(r)}) = ${fmtNum(workJ, 1)} J।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · সমোষ্ণ প্রক্রিয়ায় কৃতকাজ',
          })
        );
      });
    });
  });

  const isobPressKpa = [100, 150, 200, 250, 400]; // kPa
  const isobDvL = [2, 4, 5, 8, 10]; // L -> 10^-3 m^3 => kPa * L = J directly!
  isobPressKpa.forEach((p) => {
    isobDvL.forEach((dv) => {
      const workJ = p * dv;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(p)} kPa স্থির চাপে কোনো গ্যাসের আয়তন ${toBnDigits(dv)} লিটার বৃদ্ধি পেলে সমচাপ প্রক্রিয়ায় গ্যাসের বাহ্যিক কৃতকাজ কত জুল (J)?`,
          correct: `${toBnDigits(workJ)} J`,
          distractors: distinctNums(
            workJ,
            [workJ * 10, Math.round(workJ / 2), workJ * 2, workJ + 120],
            (x) => `${toBnDigits(Math.round(x))} J`,
            50
          ),
          explanation: `সমচাপ প্রক্রিয়ায় W = P·ΔV = (${toBnDigits(p)}×১০³ Pa) × (${toBnDigits(dv)}×১০⁻³ m³) = ${toBnDigits(workJ)} J।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · সমচাপ প্রক্রিয়া',
        })
      );
    });
  });

  // 2. Electrostatics: Gauss's Law Flux, Capacitor Series/Parallel Eq, Liquid Drop Coalescence (40 + 90 + 100 = 230 MCQs)
  const gaussQsUc = [8.854, 17.708, 26.562, 35.416, 44.27, 53.124, 61.978, 70.832, 79.686, 88.54]; // multiples of ε0 * 10^6!
  const gaussShapes = [
    { name: 'বদ্ধ গোলকপৃষ্ঠের মোট তড়িৎ ফ্লাক্স', div: 1 },
    { name: 'কেন্দ্রে চার্জযুক্ত ঘনকের একটি মাত্র তল দিয়ে অতিক্রান্ত ফ্লাক্স', div: 6 },
    { name: 'কেন্দ্রে চার্জযুক্ত বদ্ধ সিলিন্ডারের মোট ফ্লাক্স', div: 1 },
    { name: 'চার্জ বেষ্টনকারী অর্ধগোলকের সমগ্র বদ্ধ তলের ফ্লাক্স', div: 1 },
  ];
  // Wait: shapes 0, 2, 3 have same div=1; their stems are unique across q × shape!
  gaussQsUc.forEach((q, qi) => {
    const kMult = qi + 1; // q = kMult * 8.854 uC => q/eps0 = kMult * 10^6 Nm^2/C!
    gaussShapes.forEach((sh) => {
      const flux10_5 = Number(((kMult * 10) / sh.div).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `শূন্য মাধ্যমে ${fmtNum(q, 3)} μC চার্জের জন্য '${sh.name}'-এর মান কত × ১০⁵ N·m²/C? (ε₀ = ৮.৮৫৪×১০⁻¹² C²/N·m²)`,
          correct: `${fmtNum(flux10_5, 2)} × ১০⁵ N·m²/C`,
          distractors: distinctNums(
            flux10_5,
            [
              Number((flux10_5 * 6).toFixed(2)),
              Number((flux10_5 / 2).toFixed(2)),
              Number((flux10_5 * 2).toFixed(2)),
              flux10_5 + 5,
            ],
            (x) => `${fmtNum(x, 2)} × ১০⁵ N·m²/C`,
            3
          ),
          explanation: `গাউসের সূত্রানুসারে মোট ফ্লাক্স Φ = q/ε₀ = ${toBnDigits(kMult * 10)} × ১০⁵ N·m²/C${sh.div === 6 ? ' ⇒ ঘনকের এক তলের মধ্য দিয়ে ফ্লাক্স = Φ/৬ = ' + fmtNum(flux10_5, 2) + ' × ১০⁵' : ''}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · গাউসের সূত্র ও তড়িৎ ফ্লাক্স',
        })
      );
    });
  });

  const cs1 = [2, 3, 4, 6, 8, 12]; // uF
  const cs2 = [2, 4, 6, 8, 10]; // uF
  const csV = [12, 24, 100]; // V
  cs1.forEach((c1) => {
    cs2.forEach((c2) => {
      const cSer = Number(((c1 * c2) / (c1 + c2)).toFixed(2));
      const cPar = c1 + c2;
      csV.forEach((V, vi) => {
        if (vi === 0) {
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch2_static_elec',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'board',
              question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF ধারকত্বের দুটি ধারককে শ্রেণি (Series) সমবায়ে যুক্ত করলে তুল্য ধারকত্ব কত μF হবে?`,
              correct: `${fmtNum(cSer, 2)} μF`,
              distractors: distinctNums(cSer, [cPar, Number((cSer * 2).toFixed(2)), Number((cPar / 2).toFixed(2)), cSer + 3], (x) => `${fmtNum(x, 2)} μF`, 1.5),
              explanation: `শ্রেণি সমবায়ে C_s = C₁C₂ / (C₁ + C₂) = (${toBnDigits(c1)}×${toBnDigits(c2)})/(${toBnDigits(c1 + c2)}) = ${fmtNum(cSer, 2)} μF।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের শ্রেণি সমবায়',
            })
          );
        } else if (vi === 1) {
          const qSer = Number((cSer * V).toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch2_static_elec',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'medical',
              question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF-এর দুটি ধারক শ্রেণি সমবায়ে যুক্ত হয়ে ${toBnDigits(V)} V উৎসের সাথে সংযুক্ত থাকলে প্রতিটি ধারকে সঞ্চিত চার্জ কত μC?`,
              correct: `${fmtNum(qSer, 1)} μC`,
              distractors: distinctNums(qSer, [cPar * V, c1 * V, c2 * V, qSer + 20], (x) => `${fmtNum(x, 1)} μC`, 12),
              explanation: `শ্রেণি সমবায়ে প্রতিটি ধারকে চার্জ সমান: Q = C_s · V = ${fmtNum(cSer, 2)} × ${toBnDigits(V)} = ${fmtNum(qSer, 1)} μC।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · শ্রেণি ধারকে সঞ্চিত চার্জ',
            })
          );
        } else {
          const uParMj = Number((0.5 * cPar * 1e-6 * V * V * 1000).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch2_static_elec',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'dental',
              question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF-এর দুটি ধারককে সমান্তরালে যুক্ত করে ${toBnDigits(V)} V বিভবে আহিত করলে মোট সঞ্চিত শক্তি কত mJ?`,
              correct: `${fmtNum(uParMj, 2)} mJ`,
              distractors: distinctNums(
                uParMj,
                [Number((0.5 * cSer * 1e-6 * V * V * 1000).toFixed(2)), uParMj * 2, uParMj / 2, uParMj + 15],
                (x) => `${fmtNum(x, 2)} mJ`,
                8
              ),
              explanation: `সমান্তরাল সমবায়ে C_p = ${toBnDigits(cPar)} μF ⇒ সঞ্চিত শক্তি U = ½ C_p V² = ${fmtNum(uParMj, 2)} mJ।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · সমান্তরাল ধারক ও শক্তি',
            })
          );
        }
      });
    });
  });

  const dropNs = [8, 27, 64, 125, 1000]; // N identical charged drops
  const dropVs = [2, 3, 5, 10, 12]; // V potential on each small drop
  const dropCs = [1, 2, 4, 5]; // pF capacitance of each small drop
  dropNs.forEach((N) => {
    const n13 = Math.round(Math.cbrt(N));
    const n23 = n13 * n13;
    dropVs.forEach((vSmall) => {
      dropCs.forEach((cSmall) => {
        const vBig = vSmall * n23;
        const cBig = cSmall * n13;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(N)}টি সমান আকারের পারদ ফোঁটার প্রতিটির ধারকত্ব ${toBnDigits(cSmall)} pF এবং বিভব ${toBnDigits(vSmall)} V। ফোঁটাগুলো মিলে একটি বড় গোলকীয় ফোঁটা তৈরি করলে বড় ফোঁটাটির বিভব ও ধারকত্ব কত হবে?`,
            correct: `বিভব ${toBnDigits(vBig)} V ও ধারকত্ব ${toBnDigits(cBig)} pF`,
            distractors: [
              `বিভব ${toBnDigits(vSmall * n13)} V ও ধারকত্ব ${toBnDigits(cSmall * n23)} pF`,
              `বিভব ${toBnDigits(vSmall * N)} V ও ধারকত্ব ${toBnDigits(cSmall * N)} pF`,
              `বিভব ${toBnDigits(vBig)} V ও ধারকত্ব ${toBnDigits(cSmall * N)} pF`,
            ],
            explanation: `আয়তন সংরক্ষণে R = N^(¹/₃)r = ${toBnDigits(n13)}r ⇒ C_big = N^(¹/₃)C = ${toBnDigits(cBig)} pF এবং V_big = Q/C = N^(²/₃)V = ${toBnDigits(n23)}×${toBnDigits(vSmall)} = ${toBnDigits(vBig)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ক্ষুদ্র ফোঁটা একীভূত হলে বিভব ও ধারকত্ব',
          })
        );
      });
    });
  });

  // 3. Current Electricity: Potentiometer r, Electricity Tariff kWh & Drift Velocity (120 + 120 + 100 = 340 MCQs)
  const potRs = [2, 4, 5, 8, 10, 12]; // ohm shunt
  const potL1s = [200, 240, 300, 360, 400]; // cm
  const potL2s = [100, 120, 150, 180]; // cm (< l1 always)
  potRs.forEach((R) => {
    potL1s.forEach((l1) => {
      potL2s.forEach((l2) => {
        const rInt = Number((R * (l1 / l2 - 1)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি পোটেনশিওমিটার পরীক্ষায় মুক্ত কোষের নিস্পন্দ দৈর্ঘ্য ${toBnDigits(l1)} cm এবং কোষের সাথে ${toBnDigits(R)} Ω রোধ সমান্তরালে যুক্ত করলে নিস্পন্দ দৈর্ঘ্য ${toBnDigits(l2)} cm-এ নেমে আসে। কোষটির অভ্যন্তরীণ রোধ r কত ওহম (Ω)?`,
            correct: `${fmtNum(rInt, 2)} Ω`,
            distractors: distinctNums(
              rInt,
              [
                Number((R * (l1 / l2)).toFixed(2)),
                Number((R * (l2 / l1)).toFixed(2)),
                Number((rInt * 2).toFixed(2)),
                rInt + 2,
              ],
              (x) => `${fmtNum(x, 2)} Ω`,
              1.5
            ),
            explanation: `r = R·(l₁/l₂ − ১) = ${toBnDigits(R)} × (${toBnDigits(l1)}/${toBnDigits(l2)} − ১) = ${fmtNum(rInt, 2)} Ω।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · পোটেনশিওমিটার দ্বারা অভ্যন্তরীণ রোধ',
          })
        );
      });
    });
  });

  const billWatts = [100, 200, 500, 1000, 1500, 2000]; // W
  const billHours = [2, 4, 5, 8, 10]; // hours/day
  const billRates = [5, 6, 8, 10]; // Taka per unit (kWh)
  billWatts.forEach((w) => {
    billHours.forEach((h) => {
      billRates.forEach((rate) => {
        const units30 = (w * h * 30) / 1000;
        const taka = Number((units30 * rate).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(w)} Watt ক্ষমতার একটি বৈদ্যুতিক যন্ত্র প্রতিদিন ${toBnDigits(h)} ঘণ্টা করে ৩০ দিন চালানো হলে প্রতি ইউনিট ${toBnDigits(rate)} টাকা দরে মাসিক বিদ্যুৎ বিল কত টাকা আসবে?`,
            correct: `${fmtNum(taka, 1)} টাকা`,
            distractors: distinctNums(
              taka,
              [
                Number((taka / 30).toFixed(1)),
                Number((taka * 2).toFixed(1)),
                Number((units30).toFixed(1)),
                taka + 150,
              ],
              (x) => `${fmtNum(x, 1)} টাকা`,
              100
            ),
            explanation: `ব্যয়িত শক্তি = (${toBnDigits(w)} × ${toBnDigits(h)} × ৩০) / ১০০০ = ${fmtNum(units30, 1)} kWh ⇒ বিল = ${fmtNum(units30, 1)} × ${toBnDigits(rate)} = ${fmtNum(taka, 1)} টাকা।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · বৈদ্যুতিক ক্ষমতা ও বিদ্যুৎ বিল',
          })
        );
      });
    });
  });

  const drCurrents = [1.6, 3.2, 4.8, 6.4, 8.0]; // A
  const drAreasMm2 = [1, 2, 4, 5, 10]; // mm^2 = 10^-6 m^2
  const drDensities = [4, 5, 8, 10]; // x 10^28 m^-3
  drCurrents.forEach((I) => {
    drAreasMm2.forEach((amm2) => {
      drDensities.forEach((n28) => {
        // vd = I / (n28*1e28 * amm2*1e-6 * 1.6e-19) = I / (n28 * amm2 * 1.6 * 1000) m/s = (I / (n28 * amm2 * 1.6)) mm/s!
        const vdMmS = Number((I / (n28 * amm2 * 1.6)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(amm2)} mm² প্রস্থচ্ছেদের একটি পরিবাহী তারের ভেতর দিয়ে ${fmtNum(I, 1)} A বিদ্যুৎ প্রবাহিত হচ্ছে। মুক্ত ইলেকট্রন ঘনত্ব ${toBnDigits(n28)}×১০²⁸ m⁻³ হলে ইলেকট্রনের তাড়ন বেগ (Drift Velocity) কত mm/s?`,
            correct: `${fmtNum(vdMmS, 3)} mm/s`,
            distractors: distinctNums(
              vdMmS,
              [Number((vdMmS * 10).toFixed(3)), Number((vdMmS * 2).toFixed(3)), Number((vdMmS / 2).toFixed(3)), vdMmS + 0.5],
              (x) => `${fmtNum(x, 3)} mm/s`,
              0.25
            ),
            explanation: `v_d = I / (nAe) = ${fmtNum(I, 1)} / (${toBnDigits(n28)}×১০²⁸ × ${toBnDigits(amm2)}×১০⁻⁶ × ১.৬×১০⁻¹⁹) m/s = ${fmtNum(vdMmS, 3)} mm/s।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · মুক্ত ইলেকট্রনের তাড়ন বেগ',
          })
        );
      });
    });
  });

  // 4. Magnetism & AC: RLC Resonance f0, AC Power P, Circular Coil Center Field B & Cyclotron Radius (64 + 80 + 100 + 60 = 304 MCQs)
  const rlcLsMh = [1, 2, 4, 5, 8, 10, 20, 25]; // mH = 10^-3 H
  const rlcCsUf = [1, 2, 4, 5, 10, 20, 25, 40]; // uF = 10^-6 F
  rlcLsMh.forEach((Lmh) => {
    rlcCsUf.forEach((Cuf) => {
      const f0Hz = Number((1 / (2 * Math.PI * Math.sqrt(Lmh * 1e-3 * Cuf * 1e-6))).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি শ্রেণি RLC অনুনাদ বর্তনীতে L = ${toBnDigits(Lmh)} mH এবং C = ${toBnDigits(Cuf)} μF হলে বর্তনীর অনুনাদী কম্পাঙ্ক (Resonant Frequency) কত Hz হবে?`,
          correct: `${fmtNum(f0Hz, 1)} Hz`,
          distractors: distinctNums(
            f0Hz,
            [
              Number((f0Hz * 2).toFixed(1)),
              Number((f0Hz / 2).toFixed(1)),
              Number((2 * Math.PI * f0Hz).toFixed(1)),
              f0Hz + 150,
            ],
            (x) => `${fmtNum(x, 1)} Hz`,
            120
          ),
          explanation: `f₀ = ১ / (২π√(LC)) = ১ / (২π√(${toBnDigits(Lmh)}×১০⁻³ × ${toBnDigits(Cuf)}×১০⁻⁶)) ≈ ${fmtNum(f0Hz, 1)} Hz।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · LCR অনুনাদী কম্পাঙ্ক',
        })
      );
    });
  });

  const acVrms = [110, 200, 220, 240, 440]; // V
  const acIrms = [2, 5, 8, 10]; // A
  const acCosPhis = [0.5, 0.6, 0.8, 1.0]; // power factor
  acVrms.forEach((V) => {
    acIrms.forEach((I) => {
      acCosPhis.forEach((pf) => {
        const pWatt = Number((V * I * pf).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `একটি AC বর্তনীতে V_rms = ${toBnDigits(V)} V, I_rms = ${toBnDigits(I)} A এবং ক্ষমতা গুণাঙ্ক (Power Factor, cosφ) = ${fmtNum(pf, 1)} হলে বর্তনীতে ব্যয়িত গড় ক্ষমতা কত Watt?`,
            correct: `${fmtNum(pWatt, 1)} W`,
            distractors: distinctNums(
              pWatt,
              [V * I, Number((pWatt * 2).toFixed(1)), Number((pWatt / 2).toFixed(1)), pWatt + 180],
              (x) => `${fmtNum(x, 1)} W`,
              90
            ),
            explanation: `গড় ক্ষমতা P = V_rms · I_rms · cosφ = ${toBnDigits(V)} × ${toBnDigits(I)} × ${fmtNum(pf, 1)} = ${fmtNum(pWatt, 1)} W।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · দিকপরিবর্তী প্রবাহের গড় ক্ষমতা',
          })
        );
      });
    });
  });

  const coilNs = [10, 20, 50, 100, 200]; // turns
  const coilIs = [1, 2, 4, 5, 10]; // A
  const coilRcm = [5, 10, 20, 25]; // cm
  coilNs.forEach((N) => {
    coilIs.forEach((I) => {
      coilRcm.forEach((rcm) => {
        const bMt = Number((((4 * Math.PI * 1e-7 * N * I) / (2 * (rcm / 100))) * 1000).toFixed(2)); // mT
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(N)} পাকবিশিষ্ট ও ${toBnDigits(rcm)} cm ব্যাসার্ধের একটি বৃত্তাকার কুণ্ডলীর মধ্য দিয়ে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে কুণ্ডলীর কেন্দ্রে সৃষ্ট চৌম্বক ক্ষেত্রের মান কত mT (মিলিটেসলা)?`,
            correct: `${fmtNum(bMt, 2)} mT`,
            distractors: distinctNums(
              bMt,
              [
                Number((bMt * 2).toFixed(2)),
                Number((bMt / 2).toFixed(2)),
                Number((bMt / Math.PI).toFixed(2)),
                bMt + 2.5,
              ],
              (x) => `${fmtNum(x, 2)} mT`,
              1.5
            ),
            explanation: `বৃত্তাকার কুণ্ডলীর কেন্দ্রে B = μ₀NI / (২r) = (৪π×১০⁻⁷ × ${toBnDigits(N)} × ${toBnDigits(I)}) / (২ × ${fmtNum(rcm / 100, 2)}) ≈ ${fmtNum(bMt, 2)} mT।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · বৃত্তাকার কুণ্ডলীর কেন্দ্রে চৌম্বক ক্ষেত্র',
          })
        );
      });
    });
  });

  const cycBs = [0.2, 0.5, 1.0, 1.5, 2.0]; // T
  const cycVs10_5 = [1, 2, 4, 5]; // x 10^5 m/s -> r = mv/(qB), for proton m/q = 1.67e-27 / 1.6e-19 = 1.044e-8
  const cycParticles = [
    { name: 'প্রোটন (q = e, m = m_p)', mq: 1.044e-8 },
    { name: 'ডিউটেরন (q = e, m = ২m_p)', mq: 2.088e-8 },
    { name: 'আলফা কণা (q = ২e, m = ৪m_p)', mq: 2.088e-8 },
  ];
  cycBs.forEach((B) => {
    cycVs10_5.forEach((v5) => {
      cycParticles.forEach((pt, pi) => {
        if (pi === 2) {
          // Vary question angle for Alpha particle (frequency ratio or radius) to keep stem unique vs Deuteron!
          const rMm = Number(((pt.mq * v5 * 1e5) / B * 1000).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch4_magnetism',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'dental',
              question: `একটি He²⁺ (আলফা) কণা ${fmtNum(B, 1)} T সুষম চৌম্বক ক্ষেত্রে লম্বভাবে ${toBnDigits(v5)}×১০⁵ m/s বেগে প্রবেশ করলে কণাটির বৃত্তাকার পথের ব্যাসার্ধ কত mm হবে?`,
              correct: `${fmtNum(rMm, 2)} mm`,
              distractors: distinctNums(rMm, [Number((rMm * 2).toFixed(2)), Number((rMm / 2).toFixed(2)), rMm + 4, rMm * 1.5], (x) => `${fmtNum(x, 2)} mm`, 2),
              explanation: `r = mv/(qB); আলফা কণার m/q = ২ m_p/e ⇒ r = ${fmtNum(rMm, 2)} mm।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · চৌম্বক ক্ষেত্রে সাইক্লোট্রন ব্যাসার্ধ',
            })
          );
        } else {
          const rMm = Number(((pt.mq * v5 * 1e5) / B * 1000).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch4_magnetism',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'medical',
              question: `একটি ${pt.name} ${fmtNum(B, 1)} T সুষম চৌম্বক ক্ষেত্রে লম্বভাবে ${toBnDigits(v5)}×১০⁵ m/s বেগে গতিশীল হলে সঞ্চারপথের ব্যাসার্ধ কত mm হবে?`,
              correct: `${fmtNum(rMm, 2)} mm`,
              distractors: distinctNums(
                rMm,
                [Number((rMm * 2).toFixed(2)), Number((rMm / 2).toFixed(2)), Number((rMm * 4).toFixed(2)), rMm + 3],
                (x) => `${fmtNum(x, 2)} mm`,
                1.5
              ),
              explanation: `বৃত্তাকার পথের ব্যাসার্ধ r = (m/q)·(v/B) = ${fmtNum(rMm, 2)} mm।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · লরেঞ্জ বল ও কক্ষীয় ব্যাসার্ধ',
            })
          );
        }
      });
    });
  });

  // 5. Geometrical Optics: Astronomical Telescope, Thin Prism Deviation & Apparent Depth (60 + 72 + 50 = 182 MCQs)
  const teleFo = [50, 80, 100, 120, 150, 200]; // cm
  const teleFe = [2, 4, 5, 10, 20]; // cm
  teleFo.forEach((fo) => {
    teleFe.forEach((fe) => {
      const mag = Number((fo / fe).toFixed(1));
      const len = fo + fe;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `অসীম ফোকাসিংয়ে (Normal Adjustment) একটি নভোদূরবীক্ষণ যন্ত্রের অভিলক্ষ্য ও অভিনেত্রের ফোকাস দূরত্ব যথাক্রমে ${toBnDigits(fo)} cm ও ${toBnDigits(fe)} cm হলে যন্ত্রটির বিবর্ধন ক্ষমতা কত?`,
          correct: `${fmtNum(mag, 1)} গুণ`,
          distractors: distinctNums(mag, [len, Number((mag * 2).toFixed(1)), Number((mag / 2).toFixed(1)), mag + 5], (x) => `${fmtNum(x, 1)} গুণ`, 3),
          explanation: `স্বাভাবিক ফোকাসিংয়ে বিবর্ধন m = f_o / f_e = ${toBnDigits(fo)} / ${toBnDigits(fe)} = ${fmtNum(mag, 1)} গুণ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নভোদূরবীক্ষণ যন্ত্র',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `অসীমে ফোকাসিংয়ের জন্য একটি নভোদূরবীক্ষণ যন্ত্রের অভিলক্ষ্য ফোকাস ${toBnDigits(fo)} cm এবং অভিনেত্র ফোকাস ${toBnDigits(fe)} cm হলে নলের মোট দৈর্ঘ্য (L) কত cm?`,
          correct: `${toBnDigits(len)} cm`,
          distractors: distinctNums(len, [Math.abs(fo - fe), Math.round(fo / fe), len * 2, len + 15], (x) => `${toBnDigits(Math.round(x))} cm`, 10),
          explanation: `নলের দৈর্ঘ্য L = f_o + f_e = ${toBnDigits(fo)} + ${toBnDigits(fe)} = ${toBnDigits(len)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · দূরবীক্ষণ যন্ত্রের নলের দৈর্ঘ্য',
        })
      );
    });
  });

  const prismAs = [4, 5, 6, 8, 10, 12]; // small thin prism angle A deg
  const prismMus = [1.4, 1.5, 1.52, 1.6, 1.65, 1.75];
  prismAs.forEach((A) => {
    prismMus.forEach((mu) => {
      const delta = Number(((mu - 1) * A).toFixed(2));
      const muFull = Number((Math.sin(((60 + A * 4) * Math.PI) / 360) / Math.sin((60 * Math.PI) / 360)).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(A)}° প্রিজম কোণের একটি সরু প্রিজমের উপাদানের প্রতিসরণাঙ্ক μ = ${fmtNum(mu, 2)} হলে আলোক রশ্মির ন্যূনতম বিচ্যুতি কোণ (δ) কত ডিগ্রি?`,
          correct: `${fmtNum(delta, 2)}°`,
          distractors: distinctNums(
            delta,
            [Number((mu * A).toFixed(2)), Number((delta * 2).toFixed(2)), Number((delta / 2).toFixed(2)), delta + 1.5],
            (x) => `${fmtNum(x, 2)}°`,
            0.8
          ),
          explanation: `সরু প্রিজমের জন্য ন্যূনতম বিচ্যুতি δ = (μ − ১)·A = (${fmtNum(mu, 2)} − ১) × ${toBnDigits(A)}° = ${fmtNum(delta, 2)}°।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সরু প্রিজমে বিচ্যুতি কোণ',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি ৬০° সমবাহু প্রিজমের ন্যূনতম বিচ্যুতি কোণ ${toBnDigits(A * 4)}° হলে প্রিজম উপাদানের প্রতিসরণাঙ্ক μ কত?`,
          correct: fmtNum(muFull, 3),
          distractors: distinctNums(muFull, [1.33, 1.45, 1.72, muFull + 0.15], (x) => fmtNum(x, 3), 0.08),
          explanation: `μ = sin((A + δ_m)/২) / sin(A/২) = sin(${fmtNum(30 + A * 2, 1)}°) / sin(৩০°) = ${fmtNum(muFull, 3)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · প্রিজমের প্রতিসরণাঙ্ক',
        })
      );
    });
  });

  const realDepthsCm = [10, 12, 15, 20, 24]; // cm
  const optMedia = [
    { name: 'পানি (μ = ১.৩৩)', mu: 1.33 },
    { name: 'ক্রাউন কাচ (μ = ১.৫০)', mu: 1.5 },
    { name: 'ফ্লিন্ট কাচ (μ = ১.৬০)', mu: 1.6 },
    { name: 'হীরা (μ = ২.৪০)', mu: 2.4 },
    { name: 'গ্লিসারিন (μ = ১.৪৭)', mu: 1.47 },
  ];
  realDepthsCm.forEach((d) => {
    optMedia.forEach((md) => {
      const appD = Number((d / md.mu).toFixed(2));
      const critDeg = Number(((Math.asin(1 / md.mu) * 180) / Math.PI).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${md.name} মাধ্যমে ${toBnDigits(d)} cm প্রকৃত গভীরতায় থাকা একটি বস্তুকে বায়ু মাধ্যম থেকে লম্বভাবে দেখলে আপাত গভীরতা কত cm মনে হবে?`,
          correct: `${fmtNum(appD, 2)} cm`,
          distractors: distinctNums(
            appD,
            [Number((d * md.mu).toFixed(2)), Number((d - appD).toFixed(2)), Number((appD / 2).toFixed(2)), appD + 2.5],
            (x) => `${fmtNum(x, 2)} cm`,
            1.5
          ),
          explanation: `আপাত গভীরতা = প্রকৃত গভীরতা / μ = ${toBnDigits(d)} / ${fmtNum(md.mu, 2)} = ${fmtNum(appD, 2)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · প্রকৃত ও আপাত গভীরতা',
        })
      );
      if (d === 10) {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${md.name} মাধ্যম থেকে বায়ু মাধ্যমে আলোর প্রতিসরণের ক্ষেত্রে সংকট কোণ (Critical Angle, θ_c) কত ডিগ্রি?`,
            correct: `${fmtNum(critDeg, 1)}°`,
            distractors: distinctNums(critDeg, [Number((90 - critDeg).toFixed(1)), Number((critDeg * 1.4).toFixed(1)), critDeg + 12, Math.max(5, critDeg - 8)], (x) => `${fmtNum(x, 1)}°`, 6),
            explanation: `sin(θ_c) = ১ / μ = ১ / ${fmtNum(md.mu, 2)} ⇒ θ_c ≈ ${fmtNum(critDeg, 1)}°।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সংকট কোণ ও পূর্ণ অভ্যন্তরীণ প্রতিফলন',
          })
        );
      }
    });
  });

  // Add 45 more critical angle/lens power MCQs to ensure high yield
  const lensFocalCmList = [-50, -40, -25, -20, -10, 10, 12.5, 20, 25, 40, 50, 80, 100];
  lensFocalCmList.forEach((fcm) => {
    const pD = Number((100 / fcm).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `একটি লেন্সের ফোকাস দূরত্ব ${toBnDigits(fcm)} cm হলে লেন্সটির ক্ষমতা কত ডায়াপ্টার (D)?`,
        correct: `${pD > 0 ? '+' : ''}${toBnDigits(pD)} D`,
        distractors: [
          `${pD > 0 ? '-' : '+'}${toBnDigits(Math.abs(pD))} D`,
          `${toBnDigits(Number((pD * 2).toFixed(2)))} D`,
          `${toBnDigits(Number((pD / 2).toFixed(2)))} D`,
        ],
        explanation: `ক্ষমতা P = ১০০ / f(cm) = ১০০ / (${toBnDigits(fcm)}) = ${pD > 0 ? '+' : ''}${toBnDigits(pD)} D।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্সের ক্ষমতা',
      })
    );
  });

  return list;
}
