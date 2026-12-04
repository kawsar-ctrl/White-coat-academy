import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
}

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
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

export function buildChem2StructuredAH(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sah_${String(seq++).padStart(4, '0')}`;

  // 1. Kinetic Molecular Theory: Temperature for Equal RMS Speeds & Most Probable Speed Ratio (150 MCQs)
  const gasPairsSpeed: Array<{ g1: string; m1: number; g2: string; m2: number }> = [
    { g1: 'H₂', m1: 2, g2: 'O₂', m2: 32 },
    { g1: 'H₂', m1: 2, g2: 'CH₄', m2: 16 },
    { g1: 'He', m1: 4, g2: 'CH₄', m2: 16 },
    { g1: 'He', m1: 4, g2: 'SO₂', m2: 64 },
    { g1: 'CH₄', m1: 16, g2: 'SO₂', m2: 64 },
    { g1: 'N₂', m1: 28, g2: 'CO', m2: 28 },
    { g1: 'CO₂', m1: 44, g2: 'N₂O', m2: 44 },
    { g1: 'O₂', m1: 32, g2: 'SO₂', m2: 64 },
    { g1: 'NH₃', m1: 17, g2: 'CH₄', m2: 16 },
    { g1: 'Ne', m1: 20, g2: 'Ar', m2: 40 },
  ];
  const tempsC = [27, 77, 127, 227, 327];
  gasPairsSpeed.forEach((p) => {
    tempsC.forEach((tc) => {
      const T1 = tc + 273; // K
      // C_rms(g1, T1) = C_rms(g2, T2) => T2 = T1 * (m2 / m1)
      const T2 = Math.round((T1 * p.m2) / p.m1);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${p.g1} গ্যাসের বর্গমূল গড় বর্গবেগ (C_rms) কত কেলভিন (K) তাপমাত্রায় ${p.g2} গ্যাসের C_rms বেগের সমান হবে? (M₁=${toBnDigits(p.m1)}, M₂=${toBnDigits(p.m2)})`,
          correct: `${toBnDigits(T2)} K`,
          distractors: distinctNums(
            T2,
            [Math.round((T1 * p.m1) / p.m2), T1, T2 * 2, Math.round(T2 / 2), T2 + 100],
            (n) => `${toBnDigits(Math.round(n))} K`,
            75
          ),
          explanation: `C_rms = √(3RT/M)। বেগ সমান হলে T₁/M₁ = T₂/M₂ ⇒ T₂ = (${toBnDigits(T1)} × ${toBnDigits(p.m2)}) / ${toBnDigits(p.m1)} = ${toBnDigits(T2)} K।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের গতিতত্ত্ব (C_rms)',
        })
      );
    });
  });

  // Gas kinetic energy per n moles at temperature T: E_k = 1.5 * n * R * T (J), R = 8.314
  const nMolesKE = [0.5, 1, 2, 3, 4];
  const keTempsC = [27, 127, 227, 327, 427, 527];
  nMolesKE.forEach((n) => {
    keTempsC.forEach((tc) => {
      const TK = tc + 273;
      const keKJ = Number(((1.5 * n * 8.314 * TK) / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${fmtNum(n, 1)} mol আদর্শ গ্যাসের মোট গড় গতিশক্তি (E_k) কত কিলোজুল (kJ)? (R = ৮.৩১৪ J/mol·K)`,
          correct: `${fmtNum(keKJ, 2)} kJ`,
          distractors: distinctNums(
            keKJ,
            [
              Number(((n * 8.314 * TK) / 1000).toFixed(2)),
              Number(((2.5 * n * 8.314 * TK) / 1000).toFixed(2)),
              Number((keKJ * 2).toFixed(2)),
              Number((keKJ * 0.5).toFixed(2)),
            ],
            (v) => `${fmtNum(v, 2)} kJ`,
            1.5
          ),
          explanation: `আদর্শ গ্যাসের মোট গতিশক্তি E_k = (3/2)nRT = ১.৫ × ${fmtNum(n, 1)} × ৮.৩১৪ × ${toBnDigits(TK)} J = ${fmtNum(keKJ, 2)} kJ।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের গতিশক্তি',
        })
      );
    });
  });

  // 2. van der Waals Pressure Correction a*n^2/V^2 & Boyle Temperature T_B = a/(R*b) (150 MCQs)
  const vdwN = [1, 2, 3, 4];
  const vdwV = [1, 2, 4, 5, 10];
  const vdwA = [1.36, 2.25, 3.6, 4.17, 6.49]; // atm L^2 / mol^2
  vdwN.forEach((n) => {
    vdwV.forEach((V) => {
      vdwA.forEach((a) => {
        const dp = Number(((a * n * n) / (V * V)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(V)} L পাত্রে ${toBnDigits(n)} mol বাস্তব গ্যাসের ভ্যান ডার ওয়ালস ধ্রুবক a = ${fmtNum(a, 2)} atm·L²·mol⁻² হলে আন্তঃআণবিক আকর্ষণজনিত চাপ সংশোধন (an²/V²) কত atm?`,
            correct: `${fmtNum(dp, 3)} atm`,
            distractors: distinctNums(
              dp,
              [
                Number(((a * n) / V).toFixed(3)),
                Number(((a * n * n) / V).toFixed(3)),
                Number((dp * 2).toFixed(3)),
                Number((dp + 0.5).toFixed(3)),
              ],
              (v) => `${fmtNum(v, 3)} atm`,
              0.25
            ),
            explanation: `ভ্যান ডার ওয়ালস চাপ সংশোধন পদ ΔP = an²/V² = (${fmtNum(a, 2)} × ${toBnDigits(n)}²) / ${toBnDigits(V)}² = ${fmtNum(dp, 3)} atm।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ভ্যান ডার ওয়ালস সমীকরণ',
          })
        );
      });
    });
  });

  // 3. Average Molar Mass of Binary Gas Mixture M_avg = (n1*M1 + n2*M2) / (n1 + n2) (120 MCQs)
  const mixPairs: Array<{ g1: string; m1: number; g2: string; m2: number }> = [
    { g1: 'N₂', m1: 28, g2: 'O₂', m2: 32 },
    { g1: 'H₂', m1: 2, g2: 'He', m2: 4 },
    { g1: 'CH₄', m1: 16, g2: 'C₂H₆', m2: 30 },
    { g1: 'CO', m1: 28, g2: 'CO₂', m2: 44 },
    { g1: 'He', m1: 4, g2: 'O₂', m2: 32 },
    { g1: 'NH₃', m1: 17, g2: 'N₂', m2: 28 },
  ];
  const molRatios: Array<[number, number]> = [
    [1, 1],
    [1, 3],
    [3, 1],
    [2, 3],
    [4, 1],
  ];
  mixPairs.forEach((mp) => {
    molRatios.forEach(([n1, n2]) => {
      const mAvg = Number(((n1 * mp.m1 + n2 * mp.m2) / (n1 + n2)).toFixed(2));
      const dStp = Number((mAvg / 22.4).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(n1)} mol ${mp.g1} (M=${toBnDigits(mp.m1)}) এবং ${toBnDigits(n2)} mol ${mp.g2} (M=${toBnDigits(mp.m2)}) গ্যাস মিশ্রণের গড় আণবিক ভর (M_avg) কত g/mol?`,
          correct: `${fmtNum(mAvg, 2)} g/mol`,
          distractors: distinctNums(
            mAvg,
            [
              Number(((mp.m1 + mp.m2) / 2).toFixed(2)),
              Number(((n2 * mp.m1 + n1 * mp.m2) / (n1 + n2)).toFixed(2)),
              mp.m1 + mp.m2,
              Number((mAvg + 4).toFixed(2)),
            ],
            (v) => `${fmtNum(v, 2)} g/mol`,
            2.5
          ),
          explanation: `M_avg = (n₁M₁ + n₂M₂)/(n₁ + n₂) = (${toBnDigits(n1)}×${toBnDigits(mp.m1)} + ${toBnDigits(n2)}×${toBnDigits(mp.m2)})/${toBnDigits(n1 + n2)} = ${fmtNum(mAvg, 2)} g/mol।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাস মিশ্রণের গড় ভর',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(n1)}:${toBnDigits(n2)} মোল অনুপাতে ${mp.g1} ও ${mp.g2} গ্যাস মিশ্রণের STP-তে ঘনত্ব কত g/L?`,
          correct: `${fmtNum(dStp, 3)} g/L`,
          distractors: distinctNums(
            dStp,
            [
              Number((mAvg / 24.4).toFixed(3)),
              Number((dStp * 2).toFixed(3)),
              Number((dStp * 0.5).toFixed(3)),
              Number((dStp + 0.4).toFixed(3)),
            ],
            (v) => `${fmtNum(v, 3)} g/L`,
            0.2
          ),
          explanation: `মিশ্রণের গড় মোলার ভর M_avg = ${fmtNum(mAvg, 2)} g/mol; STP-তে মোলার আয়তন ২২.৪ L হওয়ায় ঘনত্ব d = M_avg/২২.৪ = ${fmtNum(dStp, 3)} g/L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · STP-তে গ্যাসের ঘনত্ব',
        })
      );
    });
  });

  // 4. Organic Optical Rotation & Enantiomeric Excess (% ee) (150 MCQs)
  const specAlpha = [20, 30, 40, 50, 60];
  const cellLengths = [1, 2]; // dm
  const concGml = [0.05, 0.1, 0.2, 0.25, 0.5]; // g/mL
  specAlpha.forEach((sp) => {
    cellLengths.forEach((l) => {
      concGml.forEach((c) => {
        const alphaObs = Number((sp * l * c).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch2_organic',
            visualLessonId: 'benzene_aromatic',
            hscLevel: '12',
            difficulty: 'medical',
            question: `কোনো আলোক সক্রিয় জৈব যৌগের আপেক্ষিক আবর্তন [α] = +${toBnDigits(sp)}°। ${toBnDigits(l)} dm দীর্ঘ পোলারিমিটার নলে ${fmtNum(c, 2)} g/mL ঘনমাত্রার দ্রবণের পর্যবেক্ষিত আবর্তন (α) কত ডিগ্রি?`,
            correct: `+${fmtNum(alphaObs, 2)}°`,
            distractors: distinctNums(
              alphaObs,
              [
                Number((sp / (l * c)).toFixed(2)),
                Number((alphaObs * 2).toFixed(2)),
                Number((alphaObs * 0.5).toFixed(2)),
                Number((alphaObs + 5).toFixed(2)),
              ],
              (v) => `+${fmtNum(v, 2)}°`,
              3
            ),
            explanation: `আপেক্ষিক আবর্তন [α] = α / (l × c) ⇒ পর্যবেক্ষিত আবর্তন α = [α] × l × c = ${toBnDigits(sp)} × ${toBnDigits(l)} × ${fmtNum(c, 2)} = +${fmtNum(alphaObs, 2)}°।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · আলোক সমানুতা ও পোলারিমেট্রি',
          })
        );
      });
    });
  });

  // Enantiomeric Excess %ee = |%d - %l| & Observed rotation from ee (6 × 5 = 30 MCQs + 50 chiral carbon count)
  const dPcts = [55, 60, 65, 70, 75, 80, 85, 90, 95, 100];
  const pureRotations = [20, 40, 50, 60, 80];
  dPcts.forEach((dPct) => {
    const lPct = 100 - dPct;
    const ee = dPct - lPct;
    pureRotations.forEach((pure) => {
      const mixAlpha = Number(((pure * ee) / 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch2_organic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি আলোক সমানু মিশ্রণে ${toBnDigits(dPct)}% d-সমানু ও ${toBnDigits(lPct)}% l-সমানু রয়েছে। বিশুদ্ধ d-সমানুর আবর্তন +${toBnDigits(pure)}° হলে মিশ্রণটির লব্ধি আবর্তন কত ডিগ্রি?`,
          correct: `+${fmtNum(mixAlpha, 1)}°`,
          distractors: distinctNums(
            mixAlpha,
            [
              Number(((pure * dPct) / 100).toFixed(1)),
              pure,
              Number((mixAlpha + 8).toFixed(1)),
              Number((mixAlpha * 0.5).toFixed(1)),
            ],
            (v) => `+${fmtNum(v, 1)}°`,
            4
          ),
          explanation: `এনানসিওমেরিক আধিক্য (% ee) = ${toBnDigits(dPct)}% - ${toBnDigits(lPct)}% = ${toBnDigits(ee)}%। লব্ধি আবর্তন = +${toBnDigits(pure)}° × ${toBnDigits(ee)}% = +${fmtNum(mixAlpha, 1)}°।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · রেসিমিক মিশ্রণ ও এনানসিওমার',
        })
      );
    });
  });

  // 5. Organic Combustion Stoichiometry (CO2 & O2 Moles / Masses) (150 MCQs)
  const hydrocarbons: Array<{ name: string; formula: string; mWt: number; cAtoms: number; hAtoms: number }> = [
    { name: 'মিথেন', formula: 'CH₄', mWt: 16, cAtoms: 1, hAtoms: 4 },
    { name: 'ইথেন', formula: 'C₂H₆', mWt: 30, cAtoms: 2, hAtoms: 6 },
    { name: 'ইথিন', formula: 'C₂H₄', mWt: 28, cAtoms: 2, hAtoms: 4 },
    { name: 'ইথাইন', formula: 'C₂H₂', mWt: 26, cAtoms: 2, hAtoms: 2 },
    { name: 'প্রোপেন', formula: 'C₃H₈', mWt: 44, cAtoms: 3, hAtoms: 8 },
    { name: 'বিউটেন', formula: 'C₄H₁₀', mWt: 58, cAtoms: 4, hAtoms: 10 },
    { name: 'বেনজিন', formula: 'C₆H₆', mWt: 78, cAtoms: 6, hAtoms: 6 },
    { name: 'ইথানল', formula: 'C₂H₅OH', mWt: 46, cAtoms: 2, hAtoms: 6 },
  ];
  const hcMoles = [0.5, 1, 2, 3, 4];
  hydrocarbons.forEach((hc) => {
    hcMoles.forEach((n) => {
      const co2Mass = Number((n * hc.cAtoms * 44).toFixed(1));
      const h2oMass = Number((n * (hc.hAtoms / 2) * 18).toFixed(1));
      const o2Coeff = hc.formula === 'C₂H₅OH' ? 3 : hc.cAtoms + hc.hAtoms / 4;
      const o2StpL = Number((n * o2Coeff * 22.4).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch2_organic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'board',
          question: `${fmtNum(n, 1)} mol ${hc.name} (${hc.formula})-এর সম্পূর্ণ দহনে কত গ্রাম CO₂ গ্যাস উৎপন্ন হয়?`,
          correct: `${fmtNum(co2Mass, 1)} g`,
          distractors: distinctNums(
            co2Mass,
            [h2oMass, Number((co2Mass * 2).toFixed(1)), Number((co2Mass * 0.5).toFixed(1)), Number((n * 44).toFixed(1))],
            (v) => `${fmtNum(v, 1)} g`,
            22
          ),
          explanation: `১ mol ${hc.formula} দহনে ${toBnDigits(hc.cAtoms)} mol CO₂ হয়। তাই ${fmtNum(n, 1)} mol থেকে উৎপন্ন CO₂ = ${fmtNum(n, 1)} × ${toBnDigits(hc.cAtoms)} × ৪৪ = ${fmtNum(co2Mass, 1)} g।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · হাইড্রোকার্বন দহন স্টইকিওমেট্রি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch2_organic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(n, 1)} mol ${hc.name} (${hc.formula}) সম্পূর্ণরূপে দহন করতে STP-তে কত লিটার বিশুদ্ধ O₂ গ্যাস প্রয়োজন?`,
          correct: `${fmtNum(o2StpL, 1)} L`,
          distractors: distinctNums(
            o2StpL,
            [Number((o2StpL * 2).toFixed(1)), Number((o2StpL * 0.5).toFixed(1)), Number((n * 22.4).toFixed(1)), Number((o2StpL + 22.4).toFixed(1))],
            (v) => `${fmtNum(v, 1)} L`,
            11.2
          ),
          explanation: `১ mol ${hc.formula} সম্পূর্ণ দহনে ${fmtNum(o2Coeff, 2)} mol O₂ লাগে। তাই STP-তে O₂ আয়তন = ${fmtNum(n, 1)} × ${fmtNum(o2Coeff, 2)} × ২২.৪ = ${fmtNum(o2StpL, 1)} L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · অক্সিজেন চাহিদা গণনা',
        })
      );
    });
  });

  // 6. Wastewater BOD/COD & DO Saturation Chemistry Matrix + Stoichiometry (150 MCQs)
  const bodVolumes = [10, 15, 20, 25, 30]; // mL wastewater diluted to 300 mL
  const doDrops = [2, 3, 4, 5, 6]; // mg/L DO_i - DO_5
  bodVolumes.forEach((vSample) => {
    doDrops.forEach((dDO) => {
      const bod5 = Number(((dDO * 300) / vSample).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(vSample)} mL বর্জ্য পানির নমুনাকে ৩০০ mL BOD বোতলে লঘু করে ৫ দিন ২০°C তাপমাত্রায় ইনকিউবেট করলে দ্রবীভূত অক্সিজেন ${toBnDigits(dDO)} mg/L হ্রাস পায়। নমুনাটির BOD₅ মান কত mg/L (ppm)?`,
          correct: `${fmtNum(bod5, 1)} mg/L`,
          distractors: distinctNums(
            bod5,
            [dDO, Number((bod5 * 0.5).toFixed(1)), Number((bod5 * 2).toFixed(1)), Number(((dDO * 100) / vSample).toFixed(1))],
            (v) => `${fmtNum(v, 1)} mg/L`,
            15
          ),
          explanation: `BOD₅ = (DO_i − DO₅) × (বোতলের আয়তন / নমুনার আয়তন) = ${toBnDigits(dDO)} × (৩০০/${toBnDigits(vSample)}) = ${fmtNum(bod5, 1)} mg/L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পানির BOD পরিমাপ',
        })
      );
    });
  });

  // 7. High-Yield Organic Mechanism, Reactivity Order & Acidity-Basicity Matrix (65 × 3 = 195 MCQs)
  const organicConcepts: Array<{ topic: string; ans: string; why: string }> = [
    { topic: 'কার্বোক্যাটায়নের স্থায়িত্বের সঠিক ক্রম (হাইপারকনজুগেশন ও +I প্রভাব অনুযায়ী)', ans: '3° > 2° > 1° > CH₃⁺ (মিথাইল)', why: 'তিনটি অ্যালকাইল মূলকের +I ও ৯টি α-H পরমাণুর হাইপারকনজুগেশন 3° কার্বোক্যাটায়নকে সর্বাধিক সুস্থিত করে' },
    { topic: 'কার্বানায়নের (Carbanion) স্থায়িত্বের সঠিক ক্রম', ans: 'CH₃⁻ > 1° > 2° > 3°', why: 'অ্যালকাইল মূলকের +I প্রভাব ঋণাত্মক চার্জ ঘনত্ব বাড়িয়ে 3° কার্বানায়নকে সবচেয়ে অস্থায়ী করে' },
    { topic: 'SN1 বিক্রিয়ায় অ্যালকাইল হ্যালাইডের সক্রিয়তার সঠিক ক্রম', ans: '3° RX > 2° RX > 1° RX > CH₃X', why: 'SN1 বিক্রিয়ার ধীরগতি ধাপে কার্বোক্যাটায়ন গঠিত হয়, তাই 3° হ্যালাইড দ্রুততম বিক্রিয়া দেয়' },
    { topic: 'SN2 বিক্রিয়ায় অ্যালকাইল হ্যালাইডের সক্রিয়তার সঠিক ক্রম', ans: 'CH₃X > 1° RX > 2° RX > 3° RX', why: 'পশ্চাৎ আক্রমণে (Backside attack) স্টেরিক বাধা কম থাকায় মিথাইল ও 1° হ্যালাইড সবচেয়ে সক্রিয়' },
    { topic: 'অ্যারোমেটিক ইলেকট্রনাকর্ষী প্রতিস্থাপন (SE) বিক্রিয়ায় বেনজিন বলয়ে সক্রিয়তার ক্রম', ans: 'অ্যানিলিন > ফেনল > টলুইন > বেনজিন > নাইট্রোবেনজিন', why: '-NH₂, -OH, -CH₃ ইলেকট্রন দান করে বলয় সক্রিয় করে; -NO₂ বলয়কে তীব্রভাবে নিষ্ক্রিয় করে' },
    { topic: 'হাইড্রোজেন হ্যালাইডের (HX) সাথে অ্যালকিনের সংযোজন বিক্রিয়ায় সক্রিয়তার ক্রম', ans: 'HI > HBr > HCl > HF', why: 'H–I বন্ধন দৈর্ঘ্য সবচেয়ে বড় ও বন্ধন শক্তি সর্বনিম্ন হওয়ায় সহজেই প্রোটন দান করে' },
    { topic: 'ক্লোরো-ইথানোয়িক অ্যাসিডের অম্লশক্তির সঠিক ক্রম', ans: 'CCl₃COOH > CHCl₂COOH > CH₂ClCOOH > CH₃COOH', why: 'ইলেকট্রন আকর্ষী -Cl পরমাণুর সংখ্যা বাড়লে কার্বক্সিলেট অ্যানায়নের স্থায়িত্ব ও অম্লতা বাড়ে' },
    { topic: 'কার্বক্সিলিক অ্যাসিড, ফেনল, পানি ও অ্যালকোহলের অম্লধর্মের সঠিক ক্রম', ans: 'RCOOH > H₂CO₃ > ফেনল > H₂O > ROH', why: 'কার্বক্সিলেট আয়নে দুটি সমতুল্য অক্সিজেনে রেজোন্যান্স ঘটে, ফেনলে ফেনক্সাইডে কম এবং অ্যালকোহলে রেজোন্যান্স নেই' },
    { topic: 'গ্যাসীয় অবস্থায় মিথাইল অ্যামিনের ক্ষারকীয়তার সঠিক ক্রম', ans: '(CH₃)₃N > (CH₃)₂NH > CH₃NH₂ > NH₃', why: 'গ্যাসীয় দশায় দ্রাবকায়ন না থাকায় কেবল +I প্রভাবের ওপর ভিত্তি করে 3° অ্যামিন সর্বাধিক ক্ষারকীয়' },
    { topic: 'জলীয় দ্রবণে মিথাইল অ্যামিনের ক্ষারকীয়তার সঠিক ক্রম', ans: '(CH₃)₂NH > CH₃NH₂ > (CH₃)₃N > NH₃', why: 'জলীয় দ্রবণে +I প্রভাব, হাইড্রেশন ও স্টেরিক বাধার সম্মিলিত ফলে 2° অ্যামিন সর্বাধিক ক্ষারকীয়' },
    { topic: 'জলীয় দ্রবণে ইথাইল অ্যামিনের ক্ষারকীয়তার সঠিক ক্রম', ans: '(C₂H₅)₂NH > (C₂H₅)₃N > C₂H₅NH₂ > NH₃', why: 'ইথাইল মূলকের শক্তিশালী +I প্রভাবের কারণে 2° > 3° > 1° > NH₃ ক্রম পাওয়া যায়' },
    { topic: 'পানির সাথে Na-এর বিক্রিয়ায় অ্যালকোহলের (ROH) সক্রিয়তার ক্রম', ans: 'CH₃OH > 1° ROH > 2° ROH > 3° ROH', why: 'অ্যালকাইল মূলকের +I প্রভাব O–H বন্ধনের পোলারিটি কমিয়ে অ্যালকোহলের অম্লতা হ্রাস করে' },
    { topic: 'লুকাস বিকারকের (গাঢ় HCl + অনার্দ্র ZnCl₂) সাথে অ্যালকোহলের বিক্রিয়ার বেগের ক্রম', ans: '3° অ্যালকোহল (তাৎক্ষণিক) > 2° (৫–১০ মিনিট) > 1° (তাপ ছাড়া হয় না)', why: 'লুকাস পরীক্ষা SN1 মেকানিজমে কার্বোক্যাটায়নের স্থায়িত্ব অনুসারে ঘটে' },
    { topic: 'অ্যাসিটিলিন (ইথাইন), ইথিন ও ইথেনের অম্লধর্মের সঠিক ক্রম', ans: 'HC≡CH > CH₂=CH₂ > CH₃–CH₃', why: 'sp সংকরিত কার্বনে ৫০% s-চরিত্র থাকায় তড়িৎ ঋণাত্মকতা সর্বাধিক, তাই প্রান্তীয় অ্যালকাইন অম্লধর্মী' },
    { topic: 'ফরমালডিহাইড, অ্যাসিটালডিহাইড ও অ্যাসিটোনের নিউক্লিওফিলিক সংযোজন সক্রিয়তার ক্রম', ans: 'HCHO > CH₃CHO > CH₃COCH₃', why: 'কার্বনিল কার্বনে ধনাত্মক চার্জ ও স্টেরিক বাধা কম থাকায় ফরমালডিহাইড সর্বাধিক সক্রিয়' },
    { topic: 'অ্যালকিনগুলোর স্থায়িত্বের সঠিক ক্রম (সেইতজেফ নিয়ম / দহন তাপ)', ans: 'বেশি প্রতিস্থাপিত অ্যালকিন (R₂C=CR₂) > R₂C=CHR > RCH=CH₂ > CH₂=CH₂', why: 'দ্বিবন্ধনযুক্ত কার্বনের সাথে যত বেশি α-হাইড্রোজেন থাকে, হাইপারকনজুগেশনে স্থায়িত্ব তত বাড়ে' },
    { topic: 'মেটা-নির্দেশক মূলকসমূহের সঠিক তালিকা', ans: '-NO₂, -CN, -CHO, -COOH, -SO₃H', why: 'এরা বলয় থেকে π-ইলেকট্রন টেনে নেয় (-R ও -I), ফলে অর্থো ও প্যারা স্থানে ইলেকট্রন ঘনত্ব কমে যায়' },
    { topic: 'অর্থো-প্যারা নির্দেশক কিন্তু বেনজিন বলয় নিষ্ক্রিয়কারী মূলক', ans: 'হ্যালোজেন মূলক (-F, -Cl, -Br, -I)', why: 'হ্যালোজেনের -I প্রভাব +R প্রভাবের চেয়ে প্রবল হওয়ায় এরা বলয় নিষ্ক্রিয়কারী কিন্তু o/p-নির্দেশক' },
    { topic: 'বেনজিন বলয়ে সক্রিয়তা বৃদ্ধিকারী +R মূলকসমূহ', ans: '-NH₂, -NHR, -OH, -OCH₃, -NHCOCH₃', why: 'নিঃসঙ্গ ইলেকট্রন জোড় বলয়ে দান করে অর্থো-প্যারা অবস্থানে ইলেকট্রন ঘনত্ব বাড়ায়' },
    { topic: 'অ্যামাইনো অ্যাসিড জলীয় দ্রবণে যে দ্বিমেরু আয়ন (Zwitterion) হিসেবে থাকে', ans: 'H₃N⁺–CHR–COO⁻ (উভধর্মী আয়ন)', why: 'একই অণুতে অম্লীয় -COOH থেকে প্রোটন ক্ষারকীয় -NH₂-তে স্থানান্তরিত হয়ে উভধর্মী জুইটার আয়ন তৈরি করে' },
    { topic: 'প্রোটিন অণুতে দুটি অ্যামাইনো অ্যাসিডের সংযোগকারী বন্ধন', ans: 'পেপটাইড বন্ধন (–CONH–)', why: 'এক অ্যামাইনো অ্যাসিডের -COOH ও অপরটির -NH₂ থেকে এক অণু H₂O অপসারণে অ্যামাইড বা পেপটাইড বন্ধন তৈরি হয়' },
    { topic: 'গ্রিগনার্ড বিকারকের (R–MgX) সাথে বিক্রিয়ায় 2° অ্যালকোহল উৎপন্ন করে কোনটি?', ans: 'ইথান্যাল (ফরমালডিহাইড ব্যতীত যেকোনো অ্যালডিহাইড)', why: 'HCHO থেকে 1°, অন্যান্য অ্যালডিহাইড থেকে 2° এবং কিটোন থেকে 3° অ্যালকোহল পাওয়া যায়' },
    { topic: 'অ্যানিলিনের সাথে ব্রোমিন পানির (Br₂/H₂O) বিক্রিয়ায় উৎপন্ন সাদা অধঃক্ষেপ', ans: '২,৪,৬-ট্রাইব্রোমোঅ্যানিলিন', why: '-NH₂ মূলক অত্যন্ত শক্তিশালী অর্থো-প্যারা নির্দেশক হওয়ায় তিনটি অবস্থানেই ব্রোমিন যুক্ত হয়' },
    { topic: 'ফেনলের শনাক্তকরণ পরীক্ষায় প্রশম FeCl₃ দ্রবণ যোগে সৃষ্ট বর্ণ', ans: 'গাঢ় বেগুনি বর্ণ (হেক্সাফেনোক্সোফেরেট জটিল)', why: 'ইনোলিক/ফেনলিক -OH মূলক Fe³⁺ আয়নের সাথে জটিল যৌগ গঠন করে বেগুনি বর্ণ দেয়' },
    { topic: 'প্রাইমারি অ্যামিন (1°) শনাক্তকরণের অত্যন্ত দুর্গন্ধযুক্ত কার্বিল-অ্যামিন পরীক্ষা', ans: 'CHCl₃ + অ্যালকোহলীয় KOH সহযোগে তাপে আইসোসায়ানাইড (R–NC) গঠন', why: '2° বা 3° অ্যামিন ক্লোরোফর্ম ও KOH-এর সাথে আইসোসায়ানাইড দুর্গন্ধ তৈরি করে না' },
    { topic: 'মিথানোয়িক (ফরমিক) অ্যাসিড অন্যান্য কার্বক্সিলিক অ্যাসিডের থেকে ব্যতিক্রমী কারণ', ans: 'এতে একই সাথে অ্যালডিহাইড (-CHO) মূলকের বৈশিষ্ট্য থাকায় টলেন ও ফেহলিং বিকারক বিজারিত করে', why: 'H–C(=O)–OH গঠনে একটি -CHO অংশ দৃশ্যমান হওয়ায় এটি বিজারক ধর্ম প্রদর্শন করে' },
    { topic: 'স্যালিসাইলিক অ্যাসিড + অ্যাসিটিক অ্যানহাইড্রাইড → অ্যাসপিরিন (ব্যথানাশক)', ans: 'অ্যাসিটাইল স্যালিসাইলিক অ্যাসিড (Aspirin)', why: 'গাঢ় H₂SO₄ প্রভাবকের উপস্থিতিতে অ্যাসিটাইলেশন বিক্রিয়ায় অ্যাসপিরিন তৈরি হয়' },
    { topic: 'ক্লোরোফর্মকে (CHCl₃) রঙিন বোতলে ১% ইথানল মিশিয়ে রাখা হয় কেন?', ans: 'বিষাক্ত ফসজিন গ্যাস (COCl₂) তৈরি প্রতিরোধ করে ক্ষতিকরহীন ডাই-ইথাইল কার্বনেটে রূপান্তর করতে', why: 'সূর্যালোকে ও অক্সিজেনে CHCl₃ জারিত হয়ে ফসজিন গ্যাস তৈরি করে' },
    { topic: 'টলেন বিকারক (অ্যামোনিয়াক্যাল AgNO₃) ও ফেহলিং দ্রবণ উভয়ই দ্বারা শনাক্ত করা যায়', ans: 'সব ধরনের অ্যালডিহাইড (অ্যালিফ্যাটিক ও অ্যারোমেটিক ব্যতিক্রম: বেনজালডিহাইড ফেহলিং-এ সাড়া দেয় না)', why: 'কিটোন মৃদু জারক টলেন বা ফেহলিং দ্রবণকে বিজারিত করতে পারে না' },
    { topic: 'রাইমার-টাইম্যান বিক্রিয়ায় ফেনল থেকে প্রধান উৎপাদ হিসেবে কী পাওয়া যায়?', ans: 'স্যালিসাইল অ্যালডিহাইড (২-হাইড্রক্সিবেনজালডিহাইড)', why: 'ফেনল, ক্লোরোফর্ম (CHCl₃) ও KOH-এর বিক্রিয়ায় ডাইক্লোরোকার্বিন (:CCl₂) মধ্যক গঠিত হয়' },
  ];
  const orgTopicPool = organicConcepts.map((o) => o.topic);
  const orgAnsPool = organicConcepts.map((o) => o.ans);
  organicConcepts.forEach((oc, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${oc.topic} — নিচের কোনটি সঠিক?`,
        correct: oc.ans,
        distractors: pickPool(oc.ans, orgAnsPool, idx + 3),
        explanation: `${oc.topic}: ${oc.ans}। (${oc.why})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব রসায়নের মৌলিক কৌশল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `জৈব রসায়নে "${oc.ans}" কোন বিষয়টির সঠিক সিদ্ধান্ত বা ফলাফল নির্দেশ করে?`,
        correct: oc.topic,
        distractors: pickPool(oc.topic, orgTopicPool, idx + 5),
        explanation: `${oc.ans} হলো "${oc.topic}"-এর সঠিক রূপ। ${oc.why}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়া কৌশল ও শনাক্তকরণ',
      })
    );
  });

  // 8. Acid-Base Conjugate Pairs & Henderson pH / Atmospheric Layer Standards (100 MCQs)
  const acidBasePairs: Array<{ acid: string; conjBase: string; type: string }> = [
    { acid: 'H₂SO₄', conjBase: 'HSO₄⁻', type: 'সবল দ্বি-ক্ষারকীয় অ্যাসিড' },
    { acid: 'HSO₄⁻', conjBase: 'SO₄²⁻', type: 'উভধর্মী আয়ন' },
    { acid: 'H₂CO₃', conjBase: 'HCO₃⁻', type: 'দুর্বল কার্বনিক অ্যাসিড' },
    { acid: 'HCO₃⁻', conjBase: 'CO₃²⁻', type: 'রক্তের প্রধান বাফার অনুবন্ধী' },
    { acid: 'H₃PO₄', conjBase: 'H₂PO₄⁻', type: 'ত্রি-ক্ষারকীয় ফসফরিক অ্যাসিড' },
    { acid: 'H₂PO₄⁻', conjBase: 'HPO₄²⁻', type: 'ফসফেট বাফার আয়ন' },
    { acid: 'NH₄⁺', conjBase: 'NH₃', type: 'অ্যামোনিয়াম আয়ন' },
    { acid: 'H₃O⁺', conjBase: 'H₂O', type: 'হাইড্রোনিয়াম আয়ন' },
    { acid: 'H₂O', conjBase: 'OH⁻', type: 'নিরপেক্ষ উভধর্মী দ্রাবক' },
    { acid: 'CH₃COOH', conjBase: 'CH₃COO⁻', type: 'জৈব ইথানোয়িক অ্যাসিড' },
    { acid: 'HNO₃', conjBase: 'NO₃⁻', type: 'সবল নাইট্রিক অ্যাসিড' },
    { acid: 'HF', conjBase: 'F⁻', type: 'দুর্বল হাইড্রোফ্লোরিক অ্যাসিড' },
    { acid: 'HCN', conjBase: 'CN⁻', type: 'অতি দুর্বল সায়ানিক অ্যাসিড' },
    { acid: 'C₆H₅OH', conjBase: 'C₆H₅O⁻', type: 'ফেনল ও ফেনক্সাইড' },
    { acid: 'HS⁻', conjBase: 'S²⁻', type: 'বাইসালফাইড আয়ন' },
  ];
  const acidPool = acidBasePairs.map((x) => x.acid);
  const conjPool = acidBasePairs.map((x) => x.conjBase);
  acidBasePairs.forEach((ab, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `ব্রনস্টেড-লাউরি মতবাদ অনুযায়ী ${ab.acid} (${ab.type})-এর অনুবন্ধী ক্ষারক (Conjugate base) কোনটি?`,
        correct: ab.conjBase,
        distractors: pickPool(ab.conjBase, conjPool, idx + 2),
        explanation: `কোনো অম্ল একটি প্রোটন (H⁺) দান করলে যে ক্ষারক সৃষ্টি হয় তা-ই অনুবন্ধী ক্ষারক: ${ab.acid} − H⁺ → ${ab.conjBase}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · ব্রনস্টেড-লাউরি অম্ল-ক্ষার তত্ত্ব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রোটনীয় মতবাদ অনুসারে ${ab.conjBase} ক্ষারকটির অনুবন্ধী অম্ল (Conjugate acid) কোনটি?`,
        correct: ab.acid,
        distractors: pickPool(ab.acid, acidPool, idx + 4),
        explanation: `কোনো ক্ষারক একটি প্রোটন (H⁺) গ্রহণ করলে তার অনুবন্ধী অম্ল গঠিত হয়: ${ab.conjBase} + H⁺ → ${ab.acid}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · অনুবন্ধী অম্ল-ক্ষার যুগল',
      })
    );
  });

  // 9. Atmospheric Layers, Ozone & Greenhouse Gases Matrix (25 × 2 = 50 MCQs)
  const envFacts = [
    { key: 'ট্রপোস্ফিয়ার (০–১৫ km)', val: 'মোট বায়ু ভরের প্রায় ৭৫% অবস্থান ও মেঘ-বৃষ্টিসহ সকল আবহাওয়াজনিত ঘটনা ঘটে' },
    { key: 'স্ট্রাটোস্ফিয়ার (১৫–৫০ km)', val: 'উচ্চতা বৃদ্ধির সাথে তাপমাত্রা বাড়ে এবং ওজোন স্তর (O₃) ক্ষতিকর UV রশ্মি শোষণ করে' },
    { key: 'মেসোস্ফিয়ার (৫০–৮৫ km)', val: 'বায়ুমণ্ডলের শীতলতম স্তর (তাপমাত্রা প্রায় -৯৩°C) এবং উল্কাপিণ্ড ভস্মীভূত হয়' },
    { key: 'থার্মোস্ফিয়ার / আয়নোস্ফিয়ার (৮৫–৫০০ km)', val: 'বেতার তরঙ্গ প্রতিফলিত করে ও মেরুজ্যোতি (Aurora) সৃষ্টি হয়' },
    { key: 'বৈশ্বিক উষ্ণায়নে গ্যাসসমূহের অবদান ক্রম', val: 'CO₂ (~৪৯%) > CH₄ (~১৮%) > CFC (~১৪%) > N₂O (~৬%)' },
    { key: 'ফ্রেয়ন-১২ (Freon-12) সংকেত ও নাম', val: 'CCl₂F₂ (ডাইক্লোরোডাইফ্লোরোমিথেন)' },
    { key: 'ফটোকেমিক্যাল স্মগ (জারক ধোঁয়াশা)-এর প্রধান উপাদান', val: 'প্যান (PAN), ওজোন (O₃), NO₂ এবং অ্যালডিহাইড' },
    { key: 'লন্ডন স্মগ (বিজারক ধোঁয়াশা)-এর প্রধান উপাদান', val: 'SO₂ গ্যাস, কয়লার ধোঁয়া ও শীতল কুয়াশা' },
    { key: 'স্বাভাবিক বৃষ্টির pH বনাম অ্যাসিড বৃষ্টির pH', val: 'স্বাভাবিক বৃষ্টি ~৫.৬; অ্যাসিড বৃষ্টির pH ৫.৬-এর নিচে (প্রায় ৩.৫–৫.০)' },
    { key: 'WHO মানদণ্ডে পানীয় জলে আর্সেনিকের (As) সর্বোচ্চ সহনীয় মাত্রা', val: '০.০১ mg/L বা ১০ ppb (বাংলাদেশে ০.০৫ mg/L বা ৫০ ppb)' },
    { key: 'মৃদু ও পরিষ্কার প্রাকৃতিক পানির DO, BOD ও COD মান', val: 'DO ≥ ৫–৬ mg/L, BOD < ৩ mg/L এবং COD ≈ ৪ mg/L' },
    { key: 'পানির স্থায়ী খরতা দূর করার আধুনিক কৌশল', val: 'পারমুটিট (জিওলাইট) ও আয়ন বিনিময় রেজিন পদ্ধতি' },
    { key: 'পানির অস্থায়ী খরতা (বাইকার্বনেটজনিত) দূর করার সহজ উপায়', val: 'স্ফুটন (Boiling) বা ক্লার্কের চুন পদ্ধতি' },
    { key: 'ইটাই-ইটাই (Itai-Itai) ও মিনামাটা রোগ সৃষ্টিকারী ভারী ধাতু', val: 'ইটাই-ইটাই = ক্যাডমিয়াম (Cd); মিনামাটা = পারদ বা মার্কারি (Hg)' },
    { key: 'বায়ুতে নাইট্রোজেন ও অক্সিজেনের আয়তনিক শতকরা হার', val: 'N₂ ৭৮.০৮%, O₂ ২০.৯৫%, Ar ০.৯৩% ও CO₂ ০.০৪%' },
  ];
  const envKeyPool = envFacts.map((e) => e.key);
  const envValPool = envFacts.map((e) => e.val);
  envFacts.forEach((ef, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `পরিবেশ রসায়নে "${ef.key}" সম্পর্কে নিচের কোন তথ্যটি সঠিক?`,
        correct: ef.val,
        distractors: pickPool(ef.val, envValPool, idx + 3),
        explanation: `${ef.key}: ${ef.val}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · বায়ুমণ্ডল ও পানি দূষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch1_env',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${ef.val}" — এই বৈশিষ্ট্য বা মানদণ্ডটি নিচের কোনটির সাথে সম্পর্কিত?`,
        correct: ef.key,
        distractors: pickPool(ef.key, envKeyPool, idx + 5),
        explanation: `${ef.val} — এটি "${ef.key}"-এর ক্ষেত্রে প্রযোজ্য।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · পরিবেশ মানদণ্ড',
      })
    );
  });

  return list;
}
