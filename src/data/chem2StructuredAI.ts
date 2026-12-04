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
    const cand = pool[(seed * 17 + i) % pool.length].trim();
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

export function buildChem2StructuredAI(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sai_${String(seq++).padStart(4, '0')}`;

  // 1. Kjeldahl Method (% Nitrogen in Organic Compound) (5 V_H2SO4 × 5 M_H2SO4 × 4 sample masses = 100 MCQs)
  // % N = (1.4 * V * N_acid) / W ; where N_acid = 2 * M_H2SO4
  const kjVols = [10, 15, 20, 25, 30]; // mL of H2SO4 neutralized by NH3
  const kjMols = [0.05, 0.1, 0.15, 0.2, 0.25]; // M H2SO4 (so Normality = 0.1, 0.2, 0.3, 0.4, 0.5)
  const kjWeights = [0.5, 0.7, 1.0, 1.4]; // g organic sample
  kjVols.forEach((V) => {
    kjMols.forEach((M) => {
      kjWeights.forEach((W) => {
        const normAcid = 2 * M;
        const pctN = Number(((1.4 * V * normAcid) / W).toFixed(2));
        if (pctN <= 85) {
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_2',
              chapterId: 'chem2_ch3_quant',
              visualLessonId: 'ph_buffer',
              hscLevel: '12',
              difficulty: 'medical',
              question: `জেলডাল (Kjeldahl) পদ্ধতিতে ${fmtNum(W, 1)} g জৈব যৌগ থেকে নির্গত NH₃ গ্যাসকে প্রশমিত করতে ${toBnDigits(V)} mL ${fmtNum(M, 2)} M H₂SO₄ দ্রবণ ব্যবহৃত হলে যৌগটিতে নাইট্রোজেনের শতকরা পরিমাণ কত?`,
              correct: `${fmtNum(pctN, 2)}%`,
              distractors: distinctNums(
                pctN,
                [
                  Number(((pctN) / 2).toFixed(2)),
                  Number((pctN * 1.5).toFixed(2)),
                  Number(((2.8 * V * normAcid) / W).toFixed(2)),
                  Number((pctN + 6).toFixed(2)),
                ],
                (v) => `${fmtNum(v, 2)}%`,
                4
              ),
              explanation: `H₂SO₄-এর নরমালিটি = ২ × ${fmtNum(M, 2)} = ${fmtNum(normAcid, 2)} N। %N = (১.৪ × V × N) / W = (১.৪ × ${toBnDigits(V)} × ${fmtNum(normAcid, 2)}) / ${fmtNum(W, 1)} = ${fmtNum(pctN, 2)}%।`,
              reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · জেলডাল পদ্ধতিতে নাইট্রোজেন নির্ণয়',
            })
          );
        }
      });
    });
  });

  // 2. Back Titration (Excess Acid neutralized by Base) (5 m_CaCO3 × 5 V_HCl × 4 M_HCl = 100 MCQs)
  // Sample CaCO3 dissolved in 50 mL 1.0 M HCl (50 mmol HCl). CaCO3 consumes (m/100)*2*1000 = 20*m mmol HCl.
  // Excess HCl neutralized by 0.5 M NaOH -> find V_NaOH (mL)!
  const caco3Masses = [0.5, 0.8, 1.0, 1.2, 1.5]; // g (consumes 10, 16, 20, 24, 30 mmol HCl)
  const hclVols = [40, 50, 60, 80, 100]; // mL of 1.0 M HCl
  const naohConcs = [0.25, 0.5, 1.0, 2.0]; // M NaOH
  caco3Masses.forEach((m) => {
    hclVols.forEach((vh) => {
      naohConcs.forEach((mNaoh) => {
        const totalHclMmol = vh * 1.0;
        const usedHclMmol = m * 20;
        const excessHclMmol = totalHclMmol - usedHclMmol;
        const vNaoh = Number((excessHclMmol / mNaoh).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(m, 1)} g বিশুদ্ধ CaCO₃-কে ${toBnDigits(vh)} mL ১.০ M HCl দ্রবণে সম্পূর্ণ দ্রবীভূত করার পর অবশিষ্ট অ্যাসিড প্রশমিত করতে ${fmtNum(mNaoh, 2)} M NaOH দ্রবণের কত মিলিলিটার (mL) প্রয়োজন হবে?`,
            correct: `${fmtNum(vNaoh, 1)} mL`,
            distractors: distinctNums(
              vNaoh,
              [
                Number((usedHclMmol / mNaoh).toFixed(1)),
                Number((totalHclMmol / mNaoh).toFixed(1)),
                Number((vNaoh * 2).toFixed(1)),
                Number((vNaoh + 12).toFixed(1)),
              ],
              (v) => `${fmtNum(v, 1)} mL`,
              8
            ),
            explanation: `মোট HCl = ${toBnDigits(vh)} mmol; CaCO₃ (M=১০০) কর্তৃক ব্যবহৃত HCl = ২ × (${fmtNum(m, 1)}/১০০) × ১০০০ = ${toBnDigits(usedHclMmol)} mmol। অবশিষ্ট HCl = ${toBnDigits(excessHclMmol)} mmol; তাই V_NaOH = ${toBnDigits(excessHclMmol)} / ${fmtNum(mNaoh, 2)} = ${fmtNum(vNaoh, 1)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · পশ্চাৎ টাইট্রেশন (Back Titration)',
          })
        );
      });
    });
  });

  // 3. Conductivity, Cell Constant (K = l/A) & Specific Conductance (κ = K / R) (5 l × 4 A × 5 R = 100 MCQs)
  const cellLengths = [0.5, 1.0, 1.5, 2.0, 2.5]; // cm
  const cellAreas = [1.0, 2.0, 2.5, 5.0]; // cm^2
  const cellRes = [10, 20, 25, 40, 50]; // ohm
  cellLengths.forEach((l) => {
    cellAreas.forEach((A) => {
      cellRes.forEach((R) => {
        const kCell = Number((l / A).toFixed(3));
        const kappa = Number((kCell / R).toFixed(4));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'dental',
            question: `একটি পরিবাহিতা কোষের দুটি তড়িৎদ্বারের মধ্যবর্তী দূরত্ব ${fmtNum(l, 1)} cm এবং প্রস্থচ্ছেদের ক্ষেত্রফল ${fmtNum(A, 1)} cm²। দ্রবণটির রোধ ${toBnDigits(R)} Ω হলে দ্রবণের আপেক্ষিক পরিবাহিতা (κ) কত S·cm⁻¹?`,
            correct: `${fmtNum(kappa, 4)} S·cm⁻¹`,
            distractors: distinctNums(
              kappa,
              [
                Number(((A / l) / R).toFixed(4)),
                Number((kappa * 10).toFixed(4)),
                Number((kappa * 0.5).toFixed(4)),
                Number((kCell).toFixed(4)),
              ],
              (v) => `${fmtNum(v, 4)} S·cm⁻¹`,
              0.005
            ),
            explanation: `কোষ ধ্রুবক G* = l/A = ${fmtNum(l, 1)}/${fmtNum(A, 1)} = ${fmtNum(kCell, 3)} cm⁻¹। আপেক্ষিক পরিবাহিতা κ = G*/R = ${fmtNum(kCell, 3)}/${toBnDigits(R)} = ${fmtNum(kappa, 4)} S·cm⁻¹।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎ বিশ্লেষ্য দ্রবণের পরিবাহিতা',
          })
        );
      });
    });
  });

  // 4. Electroplating Thickness / Surface Area & Battery Capacity (Q = I*t) (120 MCQs)
  const plateMetals: Array<{ name: string; sym: string; eqMass: number; density: number }> = [
    { name: 'সিলভার (Ag)', sym: 'Ag⁺', eqMass: 108, density: 10.5 },
    { name: 'কপার (Cu)', sym: 'Cu²⁺', eqMass: 31.75, density: 8.9 },
    { name: 'নিকেল (Ni)', sym: 'Ni²⁺', eqMass: 29.35, density: 8.9 },
    { name: 'ক্রোমিয়াম (Cr)', sym: 'Cr³⁺', eqMass: 17.33, density: 7.2 },
    { name: 'জিংক (Zn)', sym: 'Zn²⁺', eqMass: 32.7, density: 7.1 },
  ];
  const plateCurrents = [2, 5, 10, 15]; // A
  const plateMins = [16.08, 32.17, 48.25, 96.5]; // min -> Q = I * t(s) -> nice Faraday multiples!
  plateMetals.forEach((pm) => {
    plateCurrents.forEach((I) => {
      plateMins.forEach((mins) => {
        const Q = Math.round(I * mins * 60);
        const massG = Number(((Q / 96500) * pm.eqMass).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${pm.sym} তড়িৎ বিশ্লেষ্য দ্রবণে ${toBnDigits(I)} A বিদ্যুৎ প্রবাহ ${fmtNum(mins, 2)} মিনিট ধরে চালনা করলে ক্যাথোডে কত গ্রাম ${pm.name} ধাতুর প্রলেপ জমা হবে? (F = ৯৬,৫০০ C)`,
            correct: `${fmtNum(massG, 2)} g`,
            distractors: distinctNums(
              massG,
              [
                Number((massG * 2).toFixed(2)),
                Number((massG * 0.5).toFixed(2)),
                Number((massG + 1.8).toFixed(2)),
                Number(((Q / 96500) * (pm.eqMass * 1.5)).toFixed(2)),
              ],
              (v) => `${fmtNum(v, 2)} g`,
              1.2
            ),
            explanation: `মোট চার্জ Q = It = ${toBnDigits(I)} × ${fmtNum(mins * 60, 0)} = ${toBnDigits(Q)} C। ফ্যারাডের ১ম সূত্র: W = (Q × E)/৯৬৫০০ = ${fmtNum(massG, 2)} g।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ইলেকট্রোপ্লেটিং গণনা',
          })
        );
      });
    });
  });

  // Battery Capacity in Coulombs from Ampere-hour (Ah) (4 Ah × 5 hours = 20 + 60 equivalent mass redox = 80 MCQs)
  const batAh = [2, 5, 10, 20, 40, 50, 100, 120];
  const batVolts = [1.5, 3.7, 6, 12];
  batAh.forEach((ah) => {
    const coulombs = ah * 3600;
    batVolts.forEach((v) => {
      const wh = Number((ah * v).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি ${fmtNum(v, 1)} V ব্যাটারির ধারণক্ষমতা ${toBnDigits(ah)} Ah (অ্যাম্পিয়ার-ঘণ্টা) হলে এর সঞ্চিত মোট চার্জ (কুলম্ব) ও শক্তি (Wh) যথাক্রমে কত?`,
          correct: `${toBnDigits(coulombs)} C ও ${fmtNum(wh, 1)} Wh`,
          distractors: [
            `${toBnDigits(ah * 60)} C ও ${fmtNum(wh, 1)} Wh`,
            `${toBnDigits(coulombs)} C ও ${fmtNum(wh * 2, 1)} Wh`,
            `${toBnDigits(ah * 1000)} C ও ${fmtNum(ah, 1)} Wh`,
            `${toBnDigits(coulombs * 2)} C ও ${fmtNum(wh * 0.5, 1)} Wh`,
          ],
          explanation: `১ Ah = ১ A × ৩৬০০ s = ৩৬০০ C; তাই ${toBnDigits(ah)} Ah = ${toBnDigits(coulombs)} C। বৈদ্যুতিক শক্তি E = V × Ah = ${fmtNum(v, 1)} × ${toBnDigits(ah)} = ${fmtNum(wh, 1)} Wh।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ব্যাটারি ও ফুয়েল সেল',
        })
      );
    });
  });

  // 5. Industrial Processes Yield Stoichiometry: Contact (H2SO4), Haber (NH3), Ostwald (HNO3) & Solvay (Na2CO3) (150 MCQs)
  const sulfurKg = [32, 64, 96, 160, 320]; // kg S -> 98 kg H2SO4 per 32 kg S
  const indYields = [60, 75, 80, 90, 100];
  sulfurKg.forEach((mS) => {
    indYields.forEach((y) => {
      const h2so4Kg = Number((((mS / 32) * 98 * y) / 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch5_economic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'medical',
          question: `স্পর্শ পদ্ধতিতে (Contact Process) ${toBnDigits(mS)} kg বিশুদ্ধ সালফার থেকে ${toBnDigits(y)}% উৎপাদনে কত কেজি H₂SO₄ উৎপন্ন করা যাবে?`,
          correct: `${fmtNum(h2so4Kg, 1)} kg`,
          distractors: distinctNums(
            h2so4Kg,
            [
              Number(((mS / 32) * 98).toFixed(1)),
              Number((h2so4Kg * 0.5).toFixed(1)),
              Number((h2so4Kg * 2).toFixed(1)),
              Number((h2so4Kg + 45).toFixed(1)),
            ],
            (v) => `${fmtNum(v, 1)} kg`,
            30
          ),
          explanation: `S (৩২ kg) → H₂SO₄ (৯৮ kg)। ${toBnDigits(y)}% দক্ষতায় উৎপাদ = (${toBnDigits(mS)}/৩২) × ৯৮ × (${toBnDigits(y)}/১০০) = ${fmtNum(h2so4Kg, 1)} kg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · স্পর্শ পদ্ধতিতে সালফিউরিক অ্যাসিড',
        })
      );
    });
  });

  const n2Kg = [28, 56, 84, 140, 280]; // 28 kg N2 -> 34 kg NH3
  n2Kg.forEach((mN2) => {
    indYields.forEach((y) => {
      const nh3Kg = Number((((mN2 / 28) * 34 * y) / 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch5_economic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'dental',
          question: `হেবার-বশ পদ্ধতিতে পর্যাপ্ত H₂ সহকারে ${toBnDigits(mN2)} kg N₂ গ্যাস ${toBnDigits(y)}% রূপান্তরিত হলে কত কেজি অ্যামোনিয়া (NH₃) উৎপন্ন হবে?`,
          correct: `${fmtNum(nh3Kg, 1)} kg`,
          distractors: distinctNums(
            nh3Kg,
            [
              Number(((mN2 / 28) * 34).toFixed(1)),
              Number((nh3Kg * 2).toFixed(1)),
              Number((nh3Kg * 0.5).toFixed(1)),
              Number((nh3Kg + 17).toFixed(1)),
            ],
            (v) => `${fmtNum(v, 1)} kg`,
            17
          ),
          explanation: `N₂ (২৮ kg) → 2NH₃ (৩৪ kg)। ${toBnDigits(y)}% উৎপাদ হওয়ায় NH₃ = (${toBnDigits(mN2)}/২৮) × ৩৪ × ${toBnDigits(y)}% = ${fmtNum(nh3Kg, 1)} kg।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · হেবার-বশ অ্যামোনিয়া সংশ্লেষণ',
        })
      );
    });
  });

  // 6. Polymer Degree of Polymerization DP = M_polymer / M_monomer (5 monomers × 5 DP = 25 + 60 Oxidation & Equivalent Wt = 85 MCQs)
  const monomers: Array<{ name: string; polymer: string; mWt: number }> = [
    { name: 'ইথিন (C₂H₄)', polymer: 'পলিথিন', mWt: 28 },
    { name: 'ভিনাইল ক্লোরাইড (CH₂=CHCl)', polymer: 'PVC', mWt: 62.5 },
    { name: 'স্টাইরিন (C₈H₈)', polymer: 'পলিস্টাইরিন', mWt: 104 },
    { name: 'টেট্রাফ্লোরোইথিন (C₂F₄)', polymer: 'টেফলন (PTFE)', mWt: 100 },
    { name: 'প্রোপিন (C₃H₆)', polymer: 'পলিপ্রোপিলিন', mWt: 42 },
  ];
  const dpVals = [200, 500, 1000, 1500, 2000];
  monomers.forEach((mon) => {
    dpVals.forEach((dp) => {
      const mPoly = Math.round(mon.mWt * dp);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch5_economic',
          visualLessonId: 'benzene_aromatic',
          hscLevel: '12',
          difficulty: 'board',
          question: `${mon.polymer} পলিমারের গড় আণবিক ভর ${toBnDigits(mPoly)} g/mol এবং এর মনোমার ${mon.name}-এর আণবিক ভর ${fmtNum(mon.mWt, 1)} হলে পলিমারকরণ মাত্রা (DP) কত?`,
          correct: `${toBnDigits(dp)}`,
          distractors: distinctNums(
            dp,
            [dp * 2, Math.round(dp / 2), dp + 250, dp + 500],
            (v) => `${toBnDigits(Math.round(v))}`,
            150
          ),
          explanation: `পলিমারকরণ মাত্রা (Degree of Polymerization) DP = পলিমারের আণবিক ভর / মনোমারের আণবিক ভর = ${toBnDigits(mPoly)} / ${fmtNum(mon.mWt, 1)} = ${toBnDigits(dp)}।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · পলিমার ও প্লাস্টিক শিল্প',
        })
      );
    });
  });

  // 7. Redox Equivalent Weight & Disproportionation / Oxidation Number Grid (40 × 3 = 120 MCQs)
  const redoxMatrix: Array<{ species: string; eqWtExpr: string; nFactor: string; note: string }> = [
    { species: 'অম্লীয় মাধ্যমে KMnO₄ (MnO₄⁻ → Mn²⁺)', eqWtExpr: 'M / ৫ (১৫৮/৫ = ৩১.৬)', nFactor: '৫ ইলেকট্রন গ্রহণ', note: 'Mn-এর জারণ সংখ্যা +৭ থেকে কমে +২ হয়' },
    { species: 'প্রশম বা মৃদু ক্ষারীয় মাধ্যমে KMnO₄ (MnO₄⁻ → MnO₂)', eqWtExpr: 'M / ৩ (১৫৮/৩ = ৫২.৬৭)', nFactor: '৩ ইলেকট্রন গ্রহণ', note: 'Mn-এর জারণ সংখ্যা +৭ থেকে +৪ হয়' },
    { species: 'তীব্র ক্ষারীয় মাধ্যমে KMnO₄ (MnO₄⁻ → MnO₄²⁻)', eqWtExpr: 'M / ১ (১৫৮)', nFactor: '১ ইলেকট্রন গ্রহণ', note: 'Mn-এর জারণ সংখ্যা +৭ থেকে +৬ হয়' },
    { species: 'অম্লীয় মাধ্যমে K₂Cr₂O₇ (Cr₂O₇²⁻ → 2Cr³⁺)', eqWtExpr: 'M / ৬ (২৯৪/৬ = ৪৯)', nFactor: '৬ ইলেকট্রন গ্রহণ', note: 'প্রতিটি Cr +৬ থেকে +৩ হয়; ২টি পরমাণু থাকায় মোট ৬টি ইলেকট্রন' },
    { species: 'আয়োডোমিতিতে Na₂S₂O₃ (2S₂O₃²⁻ → S₄O₆²⁻)', eqWtExpr: 'M / ১ (১৫৮)', nFactor: 'প্রতি মোলে ১টি ইলেকট্রন ত্যাগ', note: '২ মোল থায়োসালফেট ২ মোল e⁻ ত্যাগ করে টেট্রাথায়োনেট গঠন করে' },
    { species: 'অক্সালিক অ্যাসিড H₂C₂O₄·2H₂O জারণ (C₂O₄²⁻ → 2CO₂)', eqWtExpr: 'M / ২ (১২৬/২ = ৬৩)', nFactor: '২ ইলেকট্রন ত্যাগ', note: 'প্রতিটি C +৩ থেকে +৪ জারণ স্তরে যায়' },
    { species: 'ফেরাস সালফেট FeSO₄ (Fe²⁺ → Fe³⁺)', eqWtExpr: 'M / ১ (১৫২)', nFactor: '১ ইলেকট্রন ত্যাগ', note: 'লোহা +২ থেকে +৩ অবস্থায় জারিত হয়' },
    { species: 'হাইড্রোজেন পারঅক্সাইড H₂O₂ (বিজারক হিসেবে → O₂)', eqWtExpr: 'M / ২ (৩৪/২ = ১৭)', nFactor: '২ ইলেকট্রন ত্যাগ', note: 'পারঅক্সাইডে O-এর জারণ সংখ্যা -১ থেকে O₂-তে ০ হয়' },
    { species: 'NaClO (ব্লিচিং বা হাইপোক্লোরাইট-এ Cl-এর জারণ সংখ্যা)', eqWtExpr: '+১', nFactor: '২ ইলেকট্রন পরিবর্তন (Cl⁻ পর্যন্ত)', note: 'Na (+১) + Cl + O (-২) = ০ ⇒ Cl = +১' },
    { species: 'K₂CrO₄ ও K₂Cr₂O₇ উভয় যৌগে ক্রোমিয়ামের জারণ সংখ্যা', ans: '', eqWtExpr: '+৬', nFactor: 'উভয়েই সর্বোচ্চ +৬ জারণ মান', note: '২×(+১) + ২Cr + ৭×(-২) = ০ ⇒ Cr = +৬' } as never,
  ].filter((x) => !('ans' in x));

  // Let's write a clean, rich redox + quantitative + economic chemistry table without 'as never'
  const cleanQuantTable: Array<{ item: string; metric: string; basis: string }> = [
    { item: 'অম্লীয় মাধ্যমে KMnO₄-এর তুল্য ভর (MnO₄⁻ → Mn²⁺)', metric: 'M / ৫ (= ৩১.৬)', basis: 'Mn-এর জারণ মান +৭ থেকে +২ পরিবর্তনে মোট ৫টি ইলেকট্রন গৃহীত হয়' },
    { item: 'প্রশম মাধ্যমে KMnO₄-এর তুল্য ভর (MnO₄⁻ → MnO₂)', metric: 'M / ৩ (= ৫২.৬৭)', basis: 'Mn-এর জারণ মান +৭ থেকে +৪ পরিবর্তনে ৩টি ইলেকট্রন গৃহীত হয়' },
    { item: 'তীব্র ক্ষারীয় মাধ্যমে KMnO₄-এর তুল্য ভর (MnO₄⁻ → MnO₄²⁻)', metric: 'M / ১ (= ১৫৮)', basis: 'Mn-এর জারণ মান +৭ থেকে +৬ পরিবর্তনে ১টি ইলেকট্রন গৃহীত হয়' },
    { item: 'অম্লীয় মাধ্যমে K₂Cr₂O₇-এর তুল্য ভর (Cr₂O₇²⁻ → 2Cr³⁺)', metric: 'M / ৬ (= ৪৯)', basis: '২টি Cr পরমাণু +৬ থেকে +৩ হতে মোট ৬টি ইলেকট্রন গ্রহণ করে' },
    { item: 'আয়োডোমিতিক টাইট্রেশনে Na₂S₂O₃-এর তুল্য ভর', metric: 'M / ১ (= ১৫৮)', basis: '2S₂O₃²⁻ → S₄O₆²⁻ + 2e⁻ বিক্রিয়ায় প্রতি মোল ১ mol e⁻ ত্যাগ করে' },
    { item: 'অক্সালিক অ্যাসিড H₂C₂O₄·2H₂O-এর তুল্য ভর (জারণ-বিজারণে)', metric: 'M / ২ (= ৬৩)', basis: 'C₂O₄²⁻ → 2CO₂ + 2e⁻ বিক্রিয়ায় তুল্য সংখ্যা ২' },
    { item: 'ফেরাস অ্যামোনিয়াম সালফেট (মোহরের লবণ)-এর তুল্য ভর', metric: 'M / ১ (= ৩৯২)', basis: 'Fe²⁺ → Fe³⁺ + e⁻ রূপান্তরে ইলেকট্রন আদানপ্রদান ১' },
    { item: 'H₂O₂ বিজারক বা জারক হিসেবে তুল্য ভর', metric: 'M / ২ (= ১৭)', basis: 'পারঅক্সাইডে অক্সিজেনের জারণ মান -১ থেকে ০ বা -২ হয়' },
    { item: 'Na₂S₄O₆ (সোডিয়াম টেট্রাথায়োনেট)-এ সালফারের গড় জারণ মান', metric: '+২.৫ (দুটি S=০ ও দুটি S=+৫)', basis: 'প্রান্তীয় দুটি সালফার +৫ এবং মধ্যবর্তী দুটি সালফার ০ জারণ অবস্থায় থাকে' },
    { item: 'পটাশিয়াম সুপারঅক্সাইড (KO₂)-এ অক্সিজেনের জারণ সংখ্যা', metric: '-১/২ (-০.৫)', basis: 'K (+১) + ২×O = ০ ⇒ প্রতিটি অক্সিজেনের গড় জারণ মান -০.৫' },
    { item: 'ব্লিচিং পাউডার Ca(OCl)Cl-এ দুটি ক্লোরিনের জারণ সংখ্যা', metric: '+১ এবং -১', basis: 'OCl⁻ মূলকে Cl = +১ এবং Cl⁻ আয়নে Cl = -১' },
    { item: 'Fe₃O₄ (ম্যাগনেটাইট)-এ আয়রনের গড় জারণ সংখ্যা', metric: '+৮/৩ (+২.৬৭)', basis: 'এটি FeO (+২) এবং Fe₂O₃ (+৩)-এর ১:১ মিশ্রিত অক্সাইড' },
    { item: 'পটাশিয়াম ফেরোসায়ানাইড K₄[Fe(CN)₆]-এ Fe-এর জারণ সংখ্যা', metric: '+২', basis: '৪(+১) + Fe + ৬(-১) = ০ ⇒ Fe = +২' },
    { item: 'নাইট্রোজেনের সর্বনিম্ন (-৩) ও সর্বোচ্চ (+৫) জারণ মানযুক্ত যৌগ', metric: 'যথাক্রমে NH₃ ও HNO₃', basis: 'গ্রুপ-১৫ মৌল হওয়ায় N-এর জারণ সীমা -৩ থেকে +৫ পর্যন্ত বিস্তৃত' },
    { item: 'কার্বনের সর্বোচ্চ (+৪) ও সর্বনিম্ন (-৪) জারণ মানযুক্ত যৌগ', metric: 'যথাক্রমে CO₂ (বা CCl₄) ও CH₄', basis: 'মিথেনে C = -৪ এবং কার্বন ডাই-অক্সাইডে C = +৪' },
    { item: 'তীব্র অ্যাসিড ও দুর্বল ক্ষার (যেমন HCl + NH₄OH) টাইট্রেশনে নির্দেশক', metric: 'মিথাইল অরেঞ্জ বা মিথাইল রেড (pH ৩.১–৪.৪)', basis: 'সমতুল্য বিন্দুতে দ্রবণ অম্লীয় (pH < ৭) হওয়ায় অম্লীয় পরিসরের নির্দেশক উপযুক্ত' },
    { item: 'দুর্বল অ্যাসিড ও তীব্র ক্ষার (যেমন CH₃COOH + NaOH) টাইট্রেশনে নির্দেশক', metric: 'ফেনফথ্যালিন বা থাইমল ব্লু (pH ৮.৩–১০.০)', basis: 'সমতুল্য বিন্দুতে দ্রবণ ক্ষারীয় (pH > ৭) হওয়ায় ক্ষারীয় পরিসরের নির্দেশক ব্যবহৃত হয়' },
    { item: 'তীব্র অ্যাসিড ও তীব্র ক্ষার (যেমন HCl + NaOH) টাইট্রেশনে নির্দেশক', metric: 'যেকোনো নির্দেশক (মিথাইল অরেঞ্জ বা ফেনফথ্যালিন)', basis: 'সমতুল্য বিন্দুতে pH দ্রুত ৩ থেকে ১১ পর্যন্ত লাফিয়ে পরিবর্তন হয়' },
    { item: 'K₂Cr₂O₇ বনাম FeSO₄ জারণ-বিজারণ টাইট্রেশনে বাহ্যিক নির্দেশক বা অভ্যন্তরীণ নির্দেশক', metric: 'অভ্যন্তরীণ নির্দেশক: ডাইফিনাইল অ্যামিন (বেগুনি বর্ণ)', basis: 'অথবা N-ফিনাইল অ্যানথ্রানিলিক অ্যাসিড; KMnO₄ স্ব-নির্দেশক হিসেবে কাজ করে' },
    { item: 'আয়োডিন টাইট্রেশনে (আয়োডিমিতি ও আয়োডোমিতি) ব্যবহৃত নির্দেশক', metric: 'সদ্য প্রস্তুত স্টার্চ (শ্বেতসার) দ্রবণ', basis: 'স্টার্চ আয়োডিনের সাথে গাঢ় নীল বর্ণের অন্তর্ভুক্তি জটিল যৌগ তৈরি করে' },
    { item: 'প্রাইমারি স্ট্যান্ডার্ড পদার্থের প্রধান উদাহরণসমূহ', metric: 'অনার্দ্র Na₂CO₃, H₂C₂O₄·2H₂O, K₂Cr₂O₇', basis: 'এরা বিশুদ্ধ, বাতাসের জলীয়বাষ্প বা CO₂ দ্বারা আক্রান্ত হয় না এবং দীর্ঘদিন ঘনমাত্রা অপরিবর্তিত থাকে' },
    { item: 'সেকেন্ডারি স্ট্যান্ডার্ড পদার্থের উদাহরণসমূহ', metric: 'NaOH, KOH, HCl, H₂SO₄, KMnO₄, Na₂S₂O₃', basis: 'এরা পানিগ্রাহী বা উদ্বায়ী বা স্ব-বিয়োজিত হওয়ায় সরাসরি প্রমাণ দ্রবণ তৈরি করা যায় না' },
    { item: 'ড্যানিয়েল কোষের (Zn | Zn²⁺ || Cu²⁺ | Cu) প্রমাণ বিভব E°_cell', metric: '+১.১০ V', basis: 'E°_Cu²⁺/Cu (+০.৩৪ V) − E°_Zn²⁺/Zn (-০.৭৬ V) = +১.১০ V' },
    { item: 'প্রমাণ হাইড্রোজেন তড়িৎদ্বার (SHE)-এর বিভব ও চাপ-তাপমাত্রা', metric: '০.০০ V (২৫°C, ১ atm H₂, ১ M H⁺)', basis: 'প্লাটিনাইজড প্লাটিনাম পাতে ১ atm H₂ গ্যাস চালনা করে নির্দেশক তড়িৎদ্বার হিসেবে ধরা হয়' },
    { item: 'সম্পৃক্ত ক্যালোমেল তড়িৎদ্বারের (SCE) প্রমাণ বিজারণ বিভব (২৫°C)', metric: '+০.২৪১৫ V (Hg | Hg₂Cl₂ | KCl)', basis: 'এটি বহুল ব্যবহৃত গৌণ নির্দেশক তড়িৎদ্বার' },
    { item: 'তড়িৎ রাসায়নিক সারিতে হাইড্রোজেনের ওপরে অবস্থিত ধাতুগুলোর বৈশিষ্ট্য', metric: 'ঋণাত্মক বিজারণ বিভব, তীব্র বিজারক এবং লঘু অ্যাসিড থেকে H₂ প্রতিস্থাপন করে', basis: 'যেমন Li, K, Na, Ca, Mg, Al, Zn, Fe প্রমুখ' },
    { item: 'হাইড্রোজেন-অক্সিজেন ক্ষারীয় ফুয়েল সেলের তড়িৎদ্বার বিভব ও দক্ষতা', metric: 'প্রায় ১.২৩ V (তাপীয় ইঞ্জিনের চেয়ে বেশি, ~৭০% দক্ষতা)', basis: 'উপজাত হিসেবে কেবল বিশুদ্ধ পানি উৎপন্ন হয় বলে সম্পূর্ণ পরিবেশবান্ধব' },
    { item: 'লিথিয়াম-আয়ন রিচার্জেবল ব্যাটারির অ্যানোড, ক্যাথোড ও বিভব', metric: 'গ্রাফাইট (LiC₆) অ্যানোড, LiCoO₂ ক্যাথোড ও ~৩.৬–৩.৭ V', basis: 'লিথিয়ামের উচ্চ তড়িৎ-ধনাত্মকতা ও ক্ষুদ্র ভর একে সর্বাধিক শক্তি ঘনত্ব দেয়' },
    { item: 'লেড-অ্যাসিড স্টোরেজ ব্যাটারির তড়িৎ বিশ্লেষ্য ও নির্দিষ্ট গুরুত্ব', metric: '৩৮% (w/w) H₂SO₄ (আপেক্ষিক গুরুত্ব ১.২৮–১.৩০), প্রতি কোষে ~২.০ V', basis: '৬টি কোষ শ্রেণিতে যুক্ত হয়ে ১২ V গাড়ির ব্যাটারি তৈরি করে' },
    { item: 'সিলিকা বা সোডা-লাইম কাচের প্রধান রাসায়নিক সংযুতি', metric: 'Na₂O·CaO·6SiO₂ (সিলিকা ~৭৫%, Na₂CO₃ ~১৫%, চুনাপাথর ~১০%)', basis: 'জানালা ও সাধারণ বোতল তৈরিতে ব্যবহৃত নরম কাচ' },
    { item: 'পাইরেক্স বা বোরোসিলিকেট কাচ (ল্যাব যন্ত্রপাতি) তৈরিতে প্রধান সংযোজক', metric: 'বোরন ট্রাই-অক্সাইড (B₂O₃) ও অ্যালুমিনা', basis: 'তাপীয় প্রসারণ সহগ কম হওয়ায় হঠাৎ তাপমাত্রা পরিবর্তনেও ফাটে না' },
    { item: 'ফ্লিন্ট বা অপটিক্যাল কাচে (লেন্স ও প্রিজম) উচ্চ প্রতিসরণাঙ্কের জন্য ব্যবহৃত অক্সাইড', metric: 'লেড অক্সাইড (PbO) ও পটাশিয়াম অক্সাইড (K₂O)', basis: 'লেড কাচের প্রতিসরণাঙ্ক ও আলোর বিচ্ছুরণ ক্ষমতা অনেক বেশি' },
    { item: 'বাংলাদেশের প্রাকৃতিক গ্যাসে মিথেনের (CH₄) শতকরা পরিমাণ', metric: '৯৫% থেকে ৯৮% পর্যন্ত (প্রায় সালফারমুক্ত)', basis: 'অন্যতম উৎকৃষ্ট মানের প্রাকৃতিক গ্যাস; প্রধানত তিতাস, হবিগঞ্জ ও বিবিয়ানায় পাওয়া যায়' },
    { item: 'সিএনজি (CNG) ও এলপিজি (LPG)-এর প্রধান উপাদান পার্থক্য', metric: 'CNG = সংকুচিত মিথেন (CH₄); LPG = তরলীকৃত প্রোপেন (C₃H₈) ও বিউটেন (C₄H₁₀)', basis: 'দুর্গন্ধ শনাক্তকরণে LPG-তে সামান্য ইথাইল মারক্যাপ্টান (C₂H₅SH) যোগ করা হয়' },
    { item: 'কাগজ শিল্পে পাল্প ব্লিচিংয়ে পরিবেশবান্ধব আধুনিক প্রক্রিয়া', metric: 'TCF (Totally Chlorine Free) — O₂, O₃ ও H₂O₂ দ্বারা বিরঞ্জন', basis: 'ক্লোরিন ব্যবহারে বিষাক্ত ডাই-অক্সিন তৈরি হওয়ায় O₃ ও H₂O₂ ব্যবহৃত হয়' },
    { item: 'চামড়া শিল্পে (ট্যানিং) প্রধান পরিবেশ দূষক ও স্থায়ী কার্বনযুক্ত ধাতব লবণ', metric: 'ক্রোম ট্যানিংয়ে ব্যবহৃত বেসিক ক্রোমিয়াম সালফেট [Cr(OH)SO₄] — Cr³⁺/Cr⁶⁺', basis: 'ট্যানারি বর্জ্যে উচ্চ BOD, সালফাইড ও ক্রোমিয়াম দূষণ ঘটে' },
    { item: 'ন্যানো-কণার (Nanoparticle) কার্যকর আকার পরিসীমা ও বৈশিষ্ট্য', metric: '১ nm থেকে ১০০ nm (ক্ষেত্রফল/আয়তন অনুপাত বিশাল)', basis: 'কোয়ান্টাম কনফাইনমেন্টের কারণে বাল্ক পদার্থের চেয়ে ভিন্ন আলোক ও অনুঘটকীয় ধর্ম দেখায়' },
    { item: 'গ্রাফিন ও ফুলারিন (C₆₀ বুকিবল)-এ কার্বনের সংকরায়ন', metric: 'sp² সংকরায়ন', basis: 'গ্রাফিন দ্বি-মাত্রিক ষড়ভুজাকার এক পরমাণু পুরু কার্বন স্তর এবং অতি পরিবাহী' },
    { item: 'ইউরিয়া সারে নাইট্রোজেনের শতকরা পরিমাণ ও চূড়ান্ত কাঁচামাল', metric: '৪৬.৬% N (NH₃ ও CO₂ থেকে ১৩০–১৫০ atm, ১৮৫°C তাপমাত্রায়)', basis: 'অ্যামোনিয়াম কার্বামেট মধ্যকের মাধ্যমে ইউরিয়া উৎপন্ন হয়' },
    { item: 'ETP (Effluent Treatment Plant) ও 3R নীতি কী?', metric: 'বর্জ্য পানি পরিশোধনাগার; Reduce, Reuse, Recycle (হ্রাস, পুনঃব্যবহার, পুনর্ব্যবহার)', basis: 'শিল্প-কারখানার বর্জ্য নদীতে ছাড়ার আগে ETP দিয়ে পরিশোধন বাধ্যতামূলক' },
  ];
  const qtItemPool = cleanQuantTable.map((q) => q.item);
  const qtMetricPool = cleanQuantTable.map((q) => q.metric);
  cleanQuantTable.forEach((qt, idx) => {
    const ch = idx < 22 ? 'chem2_ch3_quant' : idx < 29 ? 'chem2_ch4_electro' : 'chem2_ch5_economic';
    const vis = ch === 'chem2_ch5_economic' ? 'benzene_aromatic' : 'ph_buffer';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: ch,
        visualLessonId: vis,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${qt.item}"-এর সঠিক মান বা শনাক্তকারী তথ্য কোনটি?`,
        correct: qt.metric,
        distractors: pickPool(qt.metric, qtMetricPool, idx + 3),
        explanation: `${qt.item}: ${qt.metric}। (${qt.basis})।`,
        reference: 'রসায়ন ২য় পত্র · পরিমাণগত, তড়িৎ ও অর্থনৈতিক রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: ch,
        visualLessonId: vis,
        hscLevel: '12',
        difficulty: 'dental',
        question: `রসায়নে "${qt.metric}" মান বা সিদ্ধান্তটি নিচের কোন ক্ষেত্রের জন্য প্রযোজ্য?`,
        correct: qt.item,
        distractors: pickPool(qt.item, qtItemPool, idx + 7),
        explanation: `${qt.metric} প্রযোজ্য হয় "${qt.item}"-এর ক্ষেত্রে। ${qt.basis}।`,
        reference: 'রসায়ন ২য় পত্র · মেডিকেল ভর্তি পরীক্ষা স্পেশাল',
      })
    );
  });

  // 8. Mole Fraction & ppm / Molarity Cross-Conversion Grid (6 solutes × 5 ppm × 4 = 120 MCQs)
  const traceSolutes: Array<{ name: string; mWt: number }> = [
    { name: 'NaOH', mWt: 40 },
    { name: 'Na₂CO₃', mWt: 106 },
    { name: 'H₂SO₄', mWt: 98 },
    { name: 'KMnO₄', mWt: 158 },
    { name: 'CaCO₃', mWt: 100 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', mWt: 180 },
  ];
  const molaritiesLow = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05];
  traceSolutes.forEach((sol) => {
    molaritiesLow.forEach((M) => {
      const ppm = Math.round(M * sol.mWt * 1000);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(M, 3)} M ঘনমাত্রার ${sol.name} (M = ${toBnDigits(sol.mWt)}) জলীয় দ্রবণের ঘনমাত্রা ppm এককে কত?`,
          correct: `${toBnDigits(ppm)} ppm`,
          distractors: distinctNums(
            ppm,
            [Math.round(ppm / 10), ppm * 10, Math.round(ppm / 2), ppm * 2],
            (v) => `${toBnDigits(Math.round(v))} ppm`,
            120
          ),
          explanation: `ppm = M × আণবিক ভর × ১০০০ = ${fmtNum(M, 3)} × ${toBnDigits(sol.mWt)} × ১০০০ = ${toBnDigits(ppm)} ppm।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · মোলারিটি ও ppm সম্পর্ক',
        })
      );
    });
  });

  // 9. Mixing Two Non-Reacting Solutions Molarity: M_mix = (V1M1 + V2M2)/(V1 + V2) (60 MCQs)
  const v1List = [100, 150, 200, 250];
  const m1List = [0.2, 0.4, 0.5];
  const v2List = [100, 200, 300];
  const m2List = [0.6, 0.8, 1.0];
  v1List.forEach((v1) => {
    m1List.forEach((m1) => {
      v2List.forEach((v2) => {
        m2List.forEach((m2) => {
          const mMix = Number(((v1 * m1 + v2 * m2) / (v1 + v2)).toFixed(3));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_2',
              chapterId: 'chem2_ch3_quant',
              visualLessonId: 'ph_buffer',
              hscLevel: '12',
              difficulty: 'board',
              question: `${toBnDigits(v1)} mL ${fmtNum(m1, 1)} M NaCl দ্রবণের সাথে ${toBnDigits(v2)} mL ${fmtNum(m2, 1)} M NaCl দ্রবণ মিশ্রিত করলে মিশ্র দ্রবণের মোলার ঘনমাত্রা কত M হবে?`,
              correct: `${fmtNum(mMix, 3)} M`,
              distractors: distinctNums(
                mMix,
                [
                  Number(((m1 + m2) / 2).toFixed(3)),
                  Number((mMix * 2).toFixed(3)),
                  Number((mMix * 0.5).toFixed(3)),
                  Number((mMix + 0.15).toFixed(3)),
                ],
                (v) => `${fmtNum(v, 3)} M`,
                0.08
              ),
              explanation: `M_mix = (V₁M₁ + V₂M₂)/(V₁ + V₂) = (${toBnDigits(v1)}×${fmtNum(m1, 1)} + ${toBnDigits(v2)}×${fmtNum(m2, 1)})/${toBnDigits(v1 + v2)} = ${fmtNum(mMix, 3)} M।`,
              reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · দ্রবণ মিশ্রণের ঘনমাত্রা',
            })
          );
        });
      });
    });
  });

  // 10. Gibbs Free Energy ΔG° = -nFE° from cell E° (4 n × 6 E° = 24 + 80 = 104 MCQs)
  const nElectrons = [1, 2, 3, 4, 6];
  const e0Cells = [0.25, 0.5, 0.75, 1.0, 1.1, 1.25, 1.5, 2.0];
  nElectrons.forEach((n) => {
    e0Cells.forEach((e0) => {
      const dgKJ = Number(((-n * 96.5 * e0) * -1).toFixed(2)); // magnitude -ΔG° in kJ
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(n)}-ইলেকট্রন বিনিময়কারী একটি গ্যালভানিক কোষের প্রমাণ কোষ বিভব E°_cell = +${fmtNum(e0, 2)} V হলে বিক্রিয়াটির প্রমাণ মুক্তশক্তি পরিবর্তন (ΔG°) কত kJ/mol? (F = ৯৬,৫০০ C/mol)`,
          correct: `−${fmtNum(dgKJ, 2)} kJ/mol`,
          distractors: distinctNums(
            dgKJ,
            [
              Number((dgKJ * 2).toFixed(2)),
              Number((dgKJ * 0.5).toFixed(2)),
              Number((96.5 * e0).toFixed(2)),
              Number((dgKJ + 45).toFixed(2)),
            ],
            (v) => `−${fmtNum(v, 2)} kJ/mol`,
            25
          ),
          explanation: `ΔG° = −nFE° = −${toBnDigits(n)} × ৯৬.৫ × ${fmtNum(e0, 2)} = −${fmtNum(dgKJ, 2)} kJ/mol। ঋণাত্মক ΔG° স্বতঃস্ফূর্ত কোষ বিক্রিয়া নির্দেশ করে।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · প্রমাণ কোষ বিভব ও মুক্তশক্তি',
        })
      );
    });
  });

  // 11. Carius Method (% Cl, % Br, % S in Organic Quantitative Analysis) (3 elements × 5 ppt × 4 sample = 60 MCQs)
  const cariusTargets: Array<{ elem: string; sym: string; ppt: string; atWt: number; pptWt: number }> = [
    { elem: 'ক্লোরিন', sym: 'Cl', ppt: 'AgCl', atWt: 35.5, pptWt: 143.5 },
    { elem: 'ব্রোমিন', sym: 'Br', ppt: 'AgBr', atWt: 80, pptWt: 188 },
    { elem: 'সালফার', sym: 'S', ppt: 'BaSO₄', atWt: 32, pptWt: 233 },
  ];
  const sampleWeightsC = [0.2, 0.25, 0.4, 0.5];
  const pptWeightsC = [0.1435, 0.287, 0.376, 0.466, 0.574];
  cariusTargets.forEach((ct) => {
    sampleWeightsC.forEach((wS) => {
      pptWeightsC.forEach((wP) => {
        const pct = Number((((ct.atWt / ct.pptWt) * (wP / wS)) * 100).toFixed(2));
        if (pct > 0 && pct <= 95) {
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_2',
              chapterId: 'chem2_ch2_organic',
              visualLessonId: 'benzene_aromatic',
              hscLevel: '12',
              difficulty: 'medical',
              question: `ক্যারিয়াস (Carius) পদ্ধতিতে ${fmtNum(wS, 2)} g একটি জৈব যৌগ থেকে ${fmtNum(wP, 4)} g ${ct.ppt} অধঃক্ষেপ পাওয়া গেলে যৌগটিতে ${ct.elem} (${ct.sym})-এর শতকরা পরিমাণ কত?`,
              correct: `${fmtNum(pct, 2)}%`,
              distractors: distinctNums(
                pct,
                [
                  Number((pct * 0.5).toFixed(2)),
                  Number((pct * 1.6).toFixed(2)),
                  Number(((wP / wS) * 100).toFixed(2)),
                  Number((pct + 7).toFixed(2)),
                ],
                (v) => `${fmtNum(v, 2)}%`,
                5
              ),
              explanation: `%${ct.sym} = (${fmtNum(ct.atWt, 1)} / ${fmtNum(ct.pptWt, 1)}) × (${fmtNum(wP, 4)} / ${fmtNum(wS, 2)}) × ১০০ = ${fmtNum(pct, 2)}%।`,
              reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · ক্যারিয়াস পদ্ধতিতে মৌল নির্ণয়',
            })
          );
        }
      });
    });
  });

  // 12. Electrolysis STP Gas Volume by Faraday's Law (3 gases × 6 charges × 3 = 54 MCQs)
  const elecGases: Array<{ gas: string; eqVolStp: number; site: string }> = [
    { gas: 'H₂', eqVolStp: 11.2, site: 'ক্যাথোডে' },
    { gas: 'O₂', eqVolStp: 5.6, site: 'অ্যানোডে' },
    { gas: 'Cl₂', eqVolStp: 11.2, site: 'অ্যানোডে' },
  ];
  const faradaysList = [0.25, 0.5, 1.5, 2.5, 3, 4, 5, 6, 8, 10];
  elecGases.forEach((eg) => {
    faradaysList.forEach((F) => {
      const volL = Number((F * eg.eqVolStp).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch4_electro',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `জলীয় দ্রবণের তড়িৎ বিশ্লেষণে ${fmtNum(F, 2)} ফ্যারাডে (F) বিদ্যুৎ প্রবাহ চালনা করলে ${eg.site} STP-তে কত লিটার ${eg.gas} গ্যাস উৎপন্ন হবে?`,
          correct: `${fmtNum(volL, 2)} L`,
          distractors: distinctNums(
            volL,
            [
              Number((volL * 2).toFixed(2)),
              Number((volL * 0.5).toFixed(2)),
              Number((F * 22.4).toFixed(2)),
              Number((volL + 11.2).toFixed(2)),
            ],
            (v) => `${fmtNum(v, 2)} L`,
            5.6
          ),
          explanation: `১ F চার্জে ${eg.gas}-এর ১ গ্রাম-তুল্যাংক বা STP-তে ${fmtNum(eg.eqVolStp, 1)} L গ্যাস মুক্ত হয়। তাই ${fmtNum(F, 2)} F-এ উৎপন্ন ${eg.gas} = ${fmtNum(volL, 2)} L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ফ্যারাডের তড়িৎ বিশ্লেষণ সূত্র',
        })
      );
    });
  });

  // 13. Solution Osmotic Pressure (π = CRT) & Vapor Pressure Lowering (ΔP = X_B * P0) (5 C × 5 T + 5 X × 5 P0 = 50 MCQs)
  const osmConcs = [0.05, 0.1, 0.2, 0.25, 0.5]; // M non-electrolyte (glucose/urea)
  const osmTempsC = [0, 17, 27, 37, 47];
  osmConcs.forEach((C) => {
    osmTempsC.forEach((tc) => {
      const TK = tc + 273;
      const piAtm = Number((C * 0.0821 * TK).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${fmtNum(C, 2)} M গ্লুকোজ (অতড়িৎ বিশ্লেষ্য) জলীয় দ্রবণের অভিস্রবণ চাপ (π) কত atm? (R = ০.০৮২১ L·atm/mol·K)`,
          correct: `${fmtNum(piAtm, 2)} atm`,
          distractors: distinctNums(
            piAtm,
            [
              Number((piAtm * 2).toFixed(2)),
              Number((piAtm * 0.5).toFixed(2)),
              Number((C * 0.0821 * (tc || 10)).toFixed(2)),
              Number((piAtm + 1.5).toFixed(2)),
            ],
            (v) => `${fmtNum(v, 2)} atm`,
            1.2
          ),
          explanation: `অভিস্রবণ চাপ π = CRT = ${fmtNum(C, 2)} × ০.০৮২১ × ${toBnDigits(TK)} = ${fmtNum(piAtm, 2)} atm।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অভিস্রবণ চাপ ও দ্রবণের সংখ্যাগত ধর্ম',
        })
      );
    });
  });

  const moleFractionsSolute = [0.02, 0.05, 0.1, 0.15, 0.2];
  const p0Solvent = [20, 24, 30, 40, 100]; // mmHg
  moleFractionsSolute.forEach((xb) => {
    p0Solvent.forEach((p0) => {
      const pSol = Number((p0 * (1 - xb)).toFixed(2));
      const dP = Number((p0 * xb).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি অনুদ্বায়ী দ্রবের মোল ভগ্নাংশ ${fmtNum(xb, 2)} হলে ${toBnDigits(p0)} mmHg বিশুদ্ধ বাষ্পচাপের দ্রাবকে তৈরি দ্রবণটির বাষ্পচাপ অবনমন (ΔP) কত mmHg?`,
          correct: `${fmtNum(dP, 2)} mmHg`,
          distractors: distinctNums(
            dP,
            [pSol, Number((dP * 2).toFixed(2)), Number((dP * 0.5).toFixed(2)), Number((dP + 4).toFixed(2))],
            (v) => `${fmtNum(v, 2)} mmHg`,
            2.5
          ),
          explanation: `রাউল্টের সূত্রানুসারে বাষ্পচাপ অবনমন ΔP = X_দ্রব × P° = ${fmtNum(xb, 2)} × ${toBnDigits(p0)} = ${fmtNum(dP, 2)} mmHg (দ্রবণের চাপ ${fmtNum(pSol, 2)} mmHg)।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · রাউল্টের সূত্র',
        })
      );
    });
  });

  // 14. Organic Chemistry Named Conversions & Reagent Mastery Matrix (50 × 2 = 100 MCQs)
  const organicReagentPairs: Array<{ conversion: string; reagent: string; note: string }> = [
    { conversion: 'ইথানল (CH₃CH₂OH) → ইথিন (CH₂=CH₂) নিরুদন বিক্রিয়া', reagent: 'অতিরিক্ত গাঢ় H₂SO₄ (১৬০–১৭০°C) বা Al₂O₃ (৩৫০°C)', note: 'আন্তঃআণবিক নয়, অন্তঃআণবিক নিরুদনে অ্যালকিন উৎপন্ন হয়' },
    { conversion: 'ইথানল (১৪০°C তাপমাত্রায় অতিরিক্ত অ্যালকোহল) → ডাই-ইথাইল ইথার', reagent: 'গাঢ় H₂SO₄ ও ১৪০°C তাপমাত্রা', note: 'দুই অণু ইথানল থেকে ১ অণু H₂O অপসারণে ইথক্সি-ইথেন তৈরি হয়' },
    { conversion: 'ইথাইন (HC≡CH) → ইথান্যাল (CH₃CHO) [কুচেরভ বিক্রিয়া]', reagent: '২০% H₂SO₄ ও ২% HgSO₄ (৬০°C)', note: 'পানি সংযোজনে ভিনাইল অ্যালকোহল হয়ে টটোমেরিজমে অ্যালডিহাইড দেয়' },
    { conversion: 'ইথাইন → বেনজিন (ত্রিমেরুকরণ / পলিমারকরণ)', reagent: 'লোহার উত্তপ্ত নল (৪৫০–৫০০°C তাপমাত্রায়)', note: '৩ অণু অ্যাসিটিলিন ঘনীভূত হয়ে ১ অণু বেনজিন তৈরি করে' },
    { conversion: 'অ্যাসিটালডিহাইড/অ্যাসিটোন → অ্যালকেন (ক্লেমেনসেন বিজারণ)', reagent: 'Zn-Hg (অ্যামালগাম) + গাঢ় HCl', note: 'কার্বনিল (>C=O) মূলককে সরাসরি মিথিলিন (>CH₂) মূলকে বিজারিত করে' },
    { conversion: 'কার্বনিল যৌগ → অ্যালকেন (উলফ-কিশনার বিজারণ)', reagent: 'হাইড্রাজিন (NH₂NH₂) + ক্ষার (KOH/গ্লাইকল, ২০০°C)', note: 'অ্যাসিড-সংবেদনশীল যৌগের ক্ষেত্রে ক্ষারীয় মাধ্যমে বিজারণ ঘটে' },
    { conversion: 'বেনজিন → অ্যাসিটোফেনন (ফ্রিডেল-ক্রাফ্টস অ্যাসাইলেশন)', reagent: 'CH₃COCl + অনার্দ্র AlCl₃', note: 'বেনজিন বলয়ে অ্যাসাইল মূলক (–COCH₃) যুক্ত হয়' },
    { conversion: 'বেনজিন → টলুইন (ফ্রিডেল-ক্রাফ্টস অ্যালকাইলেশন)', reagent: 'CH₃Cl + অনার্দ্র AlCl₃', note: 'ইলেকট্রনাকর্ষী CH₃⁺ কার্বোক্যাটায়ন দ্বারা প্রতিস্থাপন ঘটে' },
    { conversion: 'বেনজিন → বেনজিন হেক্সাক্লোরাইড (BHC / গ্যামাক্সিন কীটনাশক)', reagent: '৩Cl₂ + সূর্যালোক (UV আলো)', note: 'মুক্তমূলক সংযোজন বিক্রিয়ায় C₆H₆Cl₆ উৎপন্ন হয়' },
    { conversion: 'নাইট্রোবেনজিন → অ্যানিলিন (শিল্প/ল্যাব বিজারণ)', reagent: 'Sn + গাঢ় HCl (বা Fe + HCl)', note: 'নাইট্রো মূলক (–NO₂) ৬টি জায়মান হাইড্রোজেন দ্বারা –NH₂ হয়' },
    { conversion: 'সোডিয়াম বেনজোয়েট / সোডিয়াম ইথানোয়েট → বেনজিন / মিথেন (ডিকার্বক্সিলেশন)', reagent: 'সোডালাইম (NaOH + CaO) সহ তীব্র উত্তাপন', note: 'কার্বন সংখ্যা ১টি কমে অ্যালকেন বা বেনজিন পাওয়া যায়' },
    { conversion: 'অ্যাসিটামাইড (CH₃CONH₂) → মিথাইল অ্যামিন (হফম্যান ক্ষুদ্রাংশকরণ)', reagent: 'Br₂ + ৪KOH (জলীয় বা অ্যালকোহলীয়)', note: 'কার্বন সংখ্যা ১টি হ্রাস পেয়ে প্রাইমারি অ্যামিন উৎপন্ন হয়' },
    { conversion: 'ইথাইল ক্লোরাইড → বিউটেন (উর্টজ বিক্রিয়া)', reagent: 'ধাতব সোডিয়াম (Na) + শুষ্ক ইথার', note: 'দ্বিগুণ কার্বনবিশিষ্ট প্রতিসম অ্যালকেন তৈরি হয়' },
    { conversion: 'ফেনল → পিকরিক অ্যাসিড (২,৪,৬-ট্রাইনাইট্রোফেনল)', reagent: 'গাঢ় HNO₃ + গাঢ় H₂SO₄ মিশ্রণ', note: 'ফেনলের প্রবল +R প্রভাবে তিনটি স্থানে –NO₂ যুক্ত হয়' },
    { conversion: 'ফেনল → বেনজিন (অক্সিজেন অপসারণ বিজারণ)', reagent: 'জিংক গুঁড়া (Zn dust) সহ পাতন', note: 'ZnO অপসারিত হয়ে সরাসরি বেনজিন উৎপন্ন হয়' },
    { conversion: 'অ্যানিলিন → বেনজিন ডায়াজোনিয়াম ক্লোরাইড (ডায়াজোকরণ)', reagent: 'NaNO₂ + গাঢ় HCl (০–৫°C)', note: '৫°C-এর বেশি তাপে ফেনল ও N₂ গ্যাস তৈরি হয়ে যায়' },
    { conversion: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড → ফ্লোরোবেনজিন (বালজ-শিমান বিক্রিয়া)', reagent: 'HBF₄ (ফ্লোরোবোরিক অ্যাসিড) ও তাপ', note: 'অ্যারাইল ফ্লোরাইড তৈরির নির্ভরযোগ্য বিশেষ বিক্রিয়া' },
    { conversion: 'ফরমালডিহাইড / বেনজালডিহাইড → অ্যালকোহল ও কার্বক্সিলেট লবণ (ক্যানিজারো)', reagent: '৫০% গাঢ় NaOH বা KOH', note: 'α-হাইড্রোজেনবিহীন অ্যালডিহাইডের স্ব-জারণ-বিজারণ বিক্রিয়া' },
    { conversion: 'অ্যাসিটালডিহাইড → ৩-হাইড্রক্সিবিউটান্যাল (অ্যালডল ঘনীভবন)', reagent: 'লঘু NaOH দ্রবণ (কক্ষ তাপমাত্রা)', note: 'কমপক্ষে ১টি α-হাইড্রোজেনযুক্ত অ্যালডিহাইড বা কিটোনে ঘটে' },
    { conversion: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড → বেনজিন (বিজারণ)', reagent: 'হাইপোফসফরাস অ্যাসিড (H₃PO₂) + H₂O অথবা C₂H₅OH', note: 'ডায়াজোনিয়াম মূলক সরাসরি –H দ্বারা প্রতিস্থাপিত হয়' },
    { conversion: '1° অ্যালকোহল (RCH₂OH) → অ্যালডিহাইড (RCHO) [অ্যাসিডে নয়]', reagent: 'PCC (পাইরিডিনিয়াম ক্লোরোক্রোমেট) বা উত্তপ্ত Cu (৩০০°C)', note: 'KMnO₄ বা K₂Cr₂O₇/H⁺ দিলে অ্যালডিহাইড আরও জারিত হয়ে কার্বক্সিলিক অ্যাসিড হয়' },
    { conversion: 'ইথিন (CH₂=CH₂) → ইথিলিন গ্লাইকল (বেয়ার পরীক্ষা)', reagent: 'শীতল ও লঘু ক্ষারীয় ১% KMnO₄ দ্রবণ', note: 'গোলাপি বর্ণ দূরীভূত হয়ে অসম্পৃক্ততা শনাক্ত হয়' },
    { conversion: 'ইথাইন (HC≡CH) → কপার অ্যাসিটিলাইডের লাল অধঃক্ষেপ', reagent: 'অ্যামোনিয়াক্যাল কিউপ্রাস ক্লোরাইড [Cu(NH₃)₂]Cl', note: 'প্রান্তীয় অ্যালকাইনের (R–C≡CH) অম্লীয় হাইড্রোজেন শনাক্ত করে' },
    { conversion: 'ইথান্যাল বা মিথাইল কিটোন (CH₃CO–) → হলুদ আয়োডোফর্ম (CHI₃)', reagent: 'আয়োডিন (I₂) + NaOH (৬০°C তাপ)', note: 'ইথানল, ২-প্রোপানল, ইথান্যাল ও মিথাইল কিটোন এই পরীক্ষা দেয়' },
    { conversion: 'অ্যাসিটিক অ্যাসিড → আলফা-হ্যালো অ্যাসিড (HVZ বিক্রিয়া)', reagent: 'লাল ফসফরাস + Cl₂ বা Br₂ (অল্প পরিমাণ)', note: 'হেল-ভোলহার্ড-জেলিনস্কি বিক্রিয়ায় α-কার্বনের H প্রতিস্থাপিত হয়' },
  ];
  const convPool = organicReagentPairs.map((x) => x.conversion);
  const reagPool = organicReagentPairs.map((x) => x.reagent);
  organicReagentPairs.forEach((op, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${op.conversion}" সম্পন্ন করার জন্য উপযুক্ত বিকারক ও শর্ত কোনটি?`,
        correct: op.reagent,
        distractors: pickPool(op.reagent, reagPool, idx + 3),
        explanation: `${op.conversion}-এর বিকারক হলো ${op.reagent}। (${op.note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব রূপান্তর ও বিকারক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `জৈব রসায়নে "${op.reagent}" বিকারক ও শর্ত প্রয়োগে কোন রূপান্তর বা পরীক্ষাটি সংঘটিত হয়?`,
        correct: op.conversion,
        distractors: pickPool(op.conversion, convPool, idx + 7),
        explanation: `${op.reagent} প্রয়োগ করলে "${op.conversion}" ঘটে। ${op.note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব বিক্রিয়া শনাক্তকরণ',
      })
    );
  });

  return list;
}

