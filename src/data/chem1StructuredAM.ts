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

export function buildChem1StructuredAM(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sam_${String(seq++).padStart(4, '0')}`;

  // 1. Arrhenius Temperature Ratio & Reaction Rate Doubling/Tripling per 10°C Grid (6 base rates × 5 dT × 3 Q10 = 90 MCQs)
  const baseRates = [0.002, 0.005, 0.01, 0.02, 0.05, 0.1]; // mol/(L·s)
  const tempJumps = [10, 20, 30, 40, 50]; // ΔT in °C
  const tempCoeffs = [2, 2.5, 3]; // rate multiplier per 10°C
  baseRates.forEach((r0) => {
    tempJumps.forEach((dt) => {
      tempCoeffs.forEach((tc) => {
        const steps = dt / 10;
        const rNew = Number((r0 * Math.pow(tc, steps)).toFixed(4));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি রাসায়নিক বিক্রিয়ার তাপমাত্রা গুণাঙ্ক (প্রতি ১০°C বৃদ্ধিতে বেগ বৃদ্ধির হার) ${fmtNum(tc, 1)} এবং ২০°C তাপমাত্রায় বিক্রিয়ার বেগ ${fmtNum(r0, 4)} mol·L⁻¹·s⁻¹ হলে ${toBnDigits(20 + dt)}°C তাপমাত্রায় বেগ কত হবে?`,
            correct: `${fmtNum(rNew, 4)} mol·L⁻¹·s⁻¹`,
            distractors: distinctNums(rNew, [r0 * tc, rNew * tc, rNew / tc, r0 * steps], (v) => `${fmtNum(v, 4)} mol·L⁻¹·s⁻¹`, 0.05),
            explanation: `নতুন বেগ r₂ = r₁ × (${fmtNum(tc, 1)})^(ΔT/১০) = ${fmtNum(r0, 4)} × (${fmtNum(tc, 1)})^${toBnDigits(steps)} = ${fmtNum(rNew, 4)} mol·L⁻¹·s⁻¹।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়ার বেগের ওপর তাপমাত্রার প্রভাব',
          })
        );
      });
    });
  });

  // 2. Weak Acid Ka + Henderson Buffer Acid Mixing Grid (5 acids × 6 acid mols × 5 salt mols = 150 MCQs)
  const weakAcidsList = [
    { name: 'CH₃COOH', salt: 'CH₃COONa', pka: 4.74 },
    { name: 'HCOOH', salt: 'HCOONa', pka: 3.74 },
    { name: 'C₆H₅COOH', salt: 'C₆H₅COONa', pka: 4.20 },
    { name: 'HF', salt: 'NaF', pka: 3.17 },
    { name: 'HCN', salt: 'NaCN', pka: 9.22 },
  ];
  const acidVolMix = [20, 40, 50, 80, 100]; // mL of 0.2 M acid
  const saltVolMix = [20, 40, 50, 80, 100]; // mL of 0.2 M salt
  weakAcidsList.forEach((wa) => {
    acidVolMix.forEach((va) => {
      saltVolMix.forEach((vs) => {
        const ph = Number((wa.pka + Math.log10(vs / va)).toFixed(2));
        const poh = Number((14 - ph).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(va)} mL ০.২ M ${wa.name} (pK_a = ${fmtNum(wa.pka, 2)}) এবং ${toBnDigits(vs)} mL ০.২ M ${wa.salt} দ্রবণ একত্রে মিশ্রিত করলে প্রাপ্ত অম্লীয় বাফারটির pH ও pOH যথাক্রমে কত হবে?`,
            correct: `pH = ${fmtNum(ph, 2)} ও pOH = ${fmtNum(poh, 2)}`,
            distractors: [
              `pH = ${fmtNum(poh, 2)} ও pOH = ${fmtNum(ph, 2)}`,
              `pH = ${fmtNum(wa.pka, 2)} ও pOH = ${fmtNum(14 - wa.pka, 2)}`,
              `pH = ${fmtNum(ph + 1.1, 2)} ও pOH = ${fmtNum(Math.max(0.1, poh - 1.1), 2)}`,
            ],
            explanation: `সমমোলার দ্রবণে [লবণ]/[অ্যাসিড] = ${toBnDigits(vs)}/${toBnDigits(va)}; তাই pH = ${fmtNum(wa.pka, 2)} + log(${toBnDigits(vs)}/${toBnDigits(va)}) = ${fmtNum(ph, 2)} এবং pOH = ${fmtNum(poh, 2)}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্লীয় বাফার মিশ্রণ',
          })
        );
      });
    });
  });

  // 3. Mass Defect / Atomic Mass & Empirical Formula C-H-O Percentage Grid (4 × 5 × 4 = 80 + 100 = 180 MCQs)
  // Dilution Water Added: how much water (mL) must be added to V1 mL of M1 solution to make it M2?
  const startVols = [25, 50, 100, 200, 250];
  const startMols = [0.5, 1.0, 2.0, 4.0];
  const targetMols = [0.1, 0.2, 0.25];
  const dilSolutes = ['H₂SO₄', 'NaOH', 'HCl', 'Na₂CO₃'];
  dilSolutes.forEach((sol) => {
    startVols.forEach((v1) => {
      startMols.forEach((m1) => {
        targetMols.forEach((m2) => {
          if (m2 >= m1) return;
          const v2 = (m1 * v1) / m2;
          const vWater = Number((v2 - v1).toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch1_lab',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'dental',
              question: `${toBnDigits(v1)} mL ${fmtNum(m1, 2)} M ${sol} প্রমাণ দ্রবণকে লঘু করে ঠিক ${fmtNum(m2, 2)} M ঘনমাত্রায় নামিয়ে আনতে অতিরিক্ত কত mL বিশুদ্ধ পানি যোগ করতে হবে?`,
              correct: `${fmtNum(vWater, 1)} mL পানি`,
              distractors: distinctNums(vWater, [v2, v2 + v1, vWater / 2, vWater + 100], (v) => `${fmtNum(v, 1)} mL পানি`, 25),
              explanation: `V₂ = (M₁V₁)/M₂ = ${fmtNum(v2, 1)} mL; অতএব যোগকৃত পানি = V₂ − V₁ = ${fmtNum(v2, 1)} − ${toBnDigits(v1)} = ${fmtNum(vWater, 1)} mL।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · দ্রবণ লঘুকরণ সূত্র',
            })
          );
        });
      });
    });
  });

  return list;
}
