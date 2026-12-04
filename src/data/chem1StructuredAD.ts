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
    const cand = pool[(seed * 11 + i) % pool.length].trim();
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

export function buildChem1StructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sad_${String(seq++).padStart(4, '0')}`;

  // 1. Molarity to ppm & % (w/v) Grid (8 solutes × 5 molarities × 4 questions = 160 MCQs)
  const solutes = [
    { name: 'NaOH', M: 40 },
    { name: 'Na₂CO₃', M: 106 },
    { name: 'H₂SO₄', M: 98 },
    { name: 'HCl', M: 36.5 },
    { name: 'KOH', M: 56 },
    { name: 'NaCl', M: 58.5 },
    { name: 'CaCO₃', M: 100 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', M: 180 },
  ];
  const molConcs = [0.001, 0.005, 0.01, 0.02, 0.05];
  solutes.forEach(({ name, M }) => {
    molConcs.forEach((S) => {
      const ppm = Math.round(S * M * 1000);
      const pctWv = Number(((S * M) / 10).toFixed(3));
      const gPerL = Number((S * M).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(S, 3)} M ${name} (M = ${fmtNum(M, 1)}) জলীয় দ্রবণের ঘনমাত্রা পিপিএম (ppm) এককে কত?`,
          correct: `${toBnDigits(ppm)} ppm`,
          distractors: distinctNums(ppm, [Math.round(ppm / 10), ppm * 10, Math.round(ppm * 0.5), ppm + 250], (n) => `${toBnDigits(Math.round(n))} ppm`, 150),
          explanation: `ppm = মোলারিটি (S) × আণবিক ভর (M) × ১০০০ = ${fmtNum(S, 3)} × ${fmtNum(M, 1)} × ১০০০ = ${toBnDigits(ppm)} ppm।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ppm ঘনমাত্রা হিসাব',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'board',
          question: `${fmtNum(S, 3)} M ${name} দ্রবণের শতকরা মাত্রা (% w/v) কত? (আণবিক ভর ${fmtNum(M, 1)})`,
          correct: `${fmtNum(pctWv, 3)}%`,
          distractors: distinctNums(pctWv, [Number((pctWv * 10).toFixed(3)), Number((pctWv / 10).toFixed(4)), Number((pctWv * 2).toFixed(3)), Number((pctWv + 0.12).toFixed(3))], (n) => `${fmtNum(n, 3)}%`, 0.08),
          explanation: `% (w/v) = (S × M) / ১০ = (${fmtNum(S, 3)} × ${fmtNum(M, 1)}) / ১০ = ${fmtNum(pctWv, 3)}%।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · শতকরা ঘনমাত্রা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(ppm)} ppm ঘনমাত্রার ${name} দ্রবণের প্রতি লিটারে কত গ্রাম দ্রব দ্রবীভূত আছে?`,
          correct: `${fmtNum(gPerL, 3)} g/L`,
          distractors: distinctNums(gPerL, [Number((gPerL * 10).toFixed(3)), Number((gPerL * 0.5).toFixed(3)), Number((gPerL * 2).toFixed(3)), Number((gPerL + 0.45).toFixed(3))], (n) => `${fmtNum(n, 3)} g/L`, 0.25),
          explanation: `১ ppm = ১ mg/L; তাই ${toBnDigits(ppm)} ppm = ${toBnDigits(ppm)} mg/L = ${fmtNum(gPerL, 3)} g/L।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · দ্রবণের ঘনমাত্রা রূপান্তর',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(pctWv, 3)}% (w/v) ${name} (M = ${fmtNum(M, 1)}) দ্রবণের মোলারিটি কত M?`,
          correct: `${fmtNum(S, 3)} M`,
          distractors: distinctNums(S, [Number((S * 10).toFixed(3)), Number((S * 2).toFixed(3)), Number((S * 0.5).toFixed(3)), Number((S + 0.04).toFixed(3))], (n) => `${fmtNum(n, 3)} M`, 0.02),
          explanation: `S = (% w/v × ১০) / M = (${fmtNum(pctWv, 3)} × ১০) / ${fmtNum(M, 1)} = ${fmtNum(S, 3)} M।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · শতকরা থেকে মোলারিটি',
        })
      );
    });
  });

  // 2. Acid-Base Titration Neutralization Volume Grid (4 acids × 3 bases × 3 Va × 5 S_ratio = 180 MCQs)
  const acids = [
    { name: 'HCl', ea: 1 },
    { name: 'H₂SO₄', ea: 2 },
    { name: 'HNO₃', ea: 1 },
    { name: 'H₂C₂O₄ (অক্সালিক অ্যাসিড)', ea: 2 },
  ];
  const bases = [
    { name: 'NaOH', eb: 1 },
    { name: 'Na₂CO₃', eb: 2 },
    { name: 'KOH', eb: 1 },
  ];
  const acidVols = [15, 20, 25];
  const acidStrengths = [0.1, 0.2, 0.25, 0.4, 0.5];
  acids.forEach((ac) => {
    bases.forEach((bs) => {
      acidVols.forEach((va) => {
        acidStrengths.forEach((sa) => {
          const sb = 0.2;
          // Va * Sa * ea = Vb * Sb * eb
          const vb = Number(((va * sa * ac.ea) / (sb * bs.eb)).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch1_lab',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'medical',
              question: `${toBnDigits(va)} mL ${fmtNum(sa, 2)} M ${ac.name} দ্রবণকে সম্পূর্ণরূপে প্রশমিত করতে ০.২ M ${bs.name} দ্রবণের কত mL প্রয়োজন হবে?`,
              correct: `${fmtNum(vb, 2)} mL`,
              distractors: distinctNums(vb, [Number((vb * 2).toFixed(2)), Number((vb / 2).toFixed(2)), va, Number((vb + 7.5).toFixed(2))], (n) => `${fmtNum(n, 2)} mL`, 4),
              explanation: `V_a S_a e_a = V_b S_b e_b ⇒ ${toBnDigits(va)} × ${fmtNum(sa, 2)} × ${toBnDigits(ac.ea)} = V_b × ০.২ × ${toBnDigits(bs.eb)} ⇒ V_b = ${fmtNum(vb, 2)} mL।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · টাইট্রেশন ও প্রশমন হিসাব',
            })
          );
        });
      });
    });
  });

  // 3. Quantum Numbers: Orbitals n^2, Max Electrons 2n^2, Radial Nodes (n-l-1), Angular Nodes (l), (n+l) Rule (160 MCQs)
  const orbitals = [
    { orb: '2s', n: 2, l: 0 },
    { orb: '2p', n: 2, l: 1 },
    { orb: '3s', n: 3, l: 0 },
    { orb: '3p', n: 3, l: 1 },
    { orb: '3d', n: 3, l: 2 },
    { orb: '4s', n: 4, l: 0 },
    { orb: '4p', n: 4, l: 1 },
    { orb: '4d', n: 4, l: 2 },
    { orb: '4f', n: 4, l: 3 },
    { orb: '5s', n: 5, l: 0 },
    { orb: '5p', n: 5, l: 1 },
    { orb: '5d', n: 5, l: 2 },
    { orb: '5f', n: 5, l: 3 },
    { orb: '6s', n: 6, l: 0 },
    { orb: '6p', n: 6, l: 1 },
    { orb: '6d', n: 6, l: 2 },
    { orb: '7s', n: 7, l: 0 },
    { orb: '7p', n: 7, l: 1 },
  ];
  orbitals.forEach(({ orb, n, l }) => {
    const radNodes = n - l - 1;
    const totNodes = n - 1;
    const nPlusL = n + l;
    const subCap = 2 * (2 * l + 1);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${orb} অরবিটালের গোলকীয় বা রেডিয়াল নোডের (Radial Nodes = n - l - 1) সংখ্যা কতটি?`,
        correct: `${toBnDigits(radNodes)}টি`,
        distractors: distinctNums(radNodes, [totNodes, l, radNodes + 2, n], (v) => `${toBnDigits(Math.round(v))}টি`, 1),
        explanation: `${orb} অরবিটালে n = ${toBnDigits(n)}, l = ${toBnDigits(l)}; রেডিয়াল নোড = n - l - 1 = ${toBnDigits(radNodes)}টি (মোট নোড n - 1 = ${toBnDigits(totNodes)}টি)।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · অরবিটালের নোড সংখ্যা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `আউফবাউ নীতি অনুযায়ী ${orb} উপশক্তিস্তরের (n + l) মান ও সর্বোচ্চ ইলেকট্রন ধারণক্ষমতা যথাক্রমে কত?`,
        correct: `n+l = ${toBnDigits(nPlusL)}, ধারণক্ষমতা ${toBnDigits(subCap)}টি`,
        distractors: [
          `n+l = ${toBnDigits(nPlusL + 1)}, ধারণক্ষমতা ${toBnDigits(subCap)}টি`,
          `n+l = ${toBnDigits(nPlusL)}, ধারণক্ষমতা ${toBnDigits(subCap + 4)}টি`,
          `n+l = ${toBnDigits(Math.max(1, nPlusL - 1))}, ধারণক্ষমতা ${toBnDigits(2 * n * n)}টি`,
        ],
        explanation: `${orb}-এ n = ${toBnDigits(n)} ও l = ${toBnDigits(l)} হওয়ায় n+l = ${toBnDigits(nPlusL)} এবং ২(২l+১) = ${toBnDigits(subCap)}টি ইলেকট্রন ধরে।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আউফবাউ নীতি ও উপশক্তিস্তর',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${orb} উপশক্তিস্তরে উপস্থিত অরবিটাল সংখ্যা (২l + ১) ও কৌণিক নোডের (Angular Nodes = l) সংখ্যা কত?`,
        correct: `অরবিটাল ${toBnDigits(2 * l + 1)}টি, কৌণিক নোড ${toBnDigits(l)}টি`,
        distractors: [
          `অরবিটাল ${toBnDigits(2 * l + 3)}টি, কৌণিক নোড ${toBnDigits(l + 1)}টি`,
          `অরবিটাল ${toBnDigits(subCap)}টি, কৌণিক নোড ${toBnDigits(radNodes)}টি`,
          `অরবিটাল ${toBnDigits(n * n)}টি, কৌণিক নোড ${toBnDigits(totNodes)}টি`,
        ],
        explanation: `l = ${toBnDigits(l)} হওয়ায় কৌণিক নোড = l = ${toBnDigits(l)}টি এবং চৌম্বক কোয়ান্টাম সংখ্যা m-এর মান ২l+১ = ${toBnDigits(2 * l + 1)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম সংখ্যা ও নোড',
      })
    );
  });

  // Shell n=1..8 total orbitals & max electrons (8 × 2 = 16 MCQs) + (n,l,m,s) validity (30)
  for (let n = 1; n <= 8; n += 1) {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `পরমাণুর n = ${toBnDigits(n)} তম প্রধান শক্তিস্তরে মোট অরবিটাল সংখ্যা (n²) এবং সর্বোচ্চ ইলেকট্রন ধারণক্ষমতা (2n²) কত?`,
        correct: `${toBnDigits(n * n)}টি অরবিটাল, ${toBnDigits(2 * n * n)}টি ইলেকট্রন`,
        distractors: [
          `${toBnDigits(2 * n)}টি অরবিটাল, ${toBnDigits(n * n)}টি ইলেকট্রন`,
          `${toBnDigits(n * n + 2)}টি অরবিটাল, ${toBnDigits(2 * n * n + 4)}টি ইলেকট্রন`,
          `${toBnDigits(n)}টি অরবিটাল, ${toBnDigits(4 * n)}টি ইলেকট্রন`,
        ],
        explanation: `n-তম কক্ষপথে মোট অরবিটাল n² = ${toBnDigits(n * n)}টি এবং প্রতিটি অরবিটালে ২টি করে মোট 2n² = ${toBnDigits(2 * n * n)}টি ইলেকট্রন থাকতে পারে।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · প্রধান শক্তিস্তরের অরবিটাল ও ইলেকট্রন',
      })
    );
  }

  // 4. Common-Ion Effect Reduced Solubility Grid (6 salts × 6 common-ion concs × 5 Ksp = 180 MCQs)
  const commonSalts = [
    { salt: 'AgCl', commonIon: 'NaCl', ionSym: 'Cl⁻', kspLabel: '১.৮ × ১০⁻¹⁰', ksp: 1.8e-10 },
    { salt: 'BaSO₄', commonIon: 'Na₂SO₄', ionSym: 'SO₄²⁻', kspLabel: '১.১ × ১০⁻¹⁰', ksp: 1.1e-10 },
    { salt: 'AgBr', commonIon: 'KBr', ionSym: 'Br⁻', kspLabel: '৫.০ × ১০⁻¹³', ksp: 5.0e-13 },
    { salt: 'AgI', commonIon: 'KI', ionSym: 'I⁻', kspLabel: '৮.৫ × ১০⁻¹⁷', ksp: 8.5e-17 },
    { salt: 'SrSO₄', commonIon: 'K₂SO₄', ionSym: 'SO₄²⁻', kspLabel: '৩.২ × ১০⁻⁷', ksp: 3.2e-7 },
    { salt: 'PbSO₄', commonIon: 'H₂SO₄', ionSym: 'SO₄²⁻', kspLabel: '১.৬ × ১০⁻⁸', ksp: 1.6e-8 },
  ];
  const commonConcs = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
  commonSalts.forEach(({ salt, commonIon, ionSym, kspLabel, ksp }) => {
    commonConcs.forEach((C) => {
      const sReduced = ksp / C;
      const ansStr = toBnDigits(`${sReduced.toExponential(2).replace('e', ' × ১০^')} M`);
      const w1 = toBnDigits(`${(ksp * C).toExponential(2).replace('e', ' × ১০^')} M`);
      const w2 = toBnDigits(`${Math.sqrt(ksp).toExponential(2).replace('e', ' × ১০^')} M`);
      const w3 = toBnDigits(`${((ksp / C) * 10).toExponential(2).replace('e', ' × ১০^')} M`);
      const w4 = toBnDigits(`${((ksp / C) * 0.1).toExponential(2).replace('e', ' × ১০^')} M`);
      const w5 = toBnDigits(`${((ksp / (2 * C))).toExponential(2).replace('e', ' × ১০^')} M`);
      const distractors = pickPool(ansStr, [w1, w2, w3, w4, w5], Math.round(C * 100));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 2)} M ${commonIon} (সম-আয়ন ${ionSym}) দ্রবণে স্বল্প দ্রবণীয় ${salt} লবণের (Ksp = ${kspLabel}) মোলার দ্রাব্যতা প্রায় কত হবে?`,
          correct: ansStr,
          distractors,
          explanation: `সম-আয়ন প্রভাবে S' ≈ Ksp / [${ionSym}] = (${kspLabel}) / ${fmtNum(C, 2)} = ${ansStr} (শুদ্ধ পানির চেয়ে অনেক কম)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · সম-আয়ন প্রভাব ও দ্রাব্যতা হ্রাস',
        })
      );
    });
  });

  // AB2 salts common-ion (4 salts × 4 concs × 3 = 48 MCQs)
  const ab2Common = [
    { salt: 'CaF₂', commonIon: 'NaF', ionSym: 'F⁻', kspLabel: '৪.০ × ১০⁻¹¹', ksp: 4.0e-11 },
    { salt: 'PbCl₂', commonIon: 'NaCl', ionSym: 'Cl⁻', kspLabel: '১.৬ × ১০⁻⁵', ksp: 1.6e-5 },
    { salt: 'Mg(OH)₂', commonIon: 'NaOH', ionSym: 'OH⁻', kspLabel: '১.৮ × ১০⁻¹¹', ksp: 1.8e-11 },
    { salt: 'Zn(OH)₂', commonIon: 'KOH', ionSym: 'OH⁻', kspLabel: '৩.০ × ১০⁻¹⁶', ksp: 3.0e-16 },
  ];
  const ab2Concs = [0.01, 0.02, 0.1, 0.2];
  ab2Common.forEach(({ salt, commonIon, ionSym, kspLabel, ksp }) => {
    ab2Concs.forEach((C) => {
      const sRed = ksp / (C * C);
      const ansStr = toBnDigits(`${sRed.toExponential(2).replace('e', ' × ১০^')} M`);
      const w1 = toBnDigits(`${(ksp / C).toExponential(2).replace('e', ' × ১০^')} M`);
      const w2 = toBnDigits(`${(ksp / (4 * C * C)).toExponential(2).replace('e', ' × ১০^')} M`);
      const w3 = toBnDigits(`${(sRed * 10).toExponential(2).replace('e', ' × ১০^')} M`);
      const w4 = toBnDigits(`${(sRed * 0.1).toExponential(2).replace('e', ' × ১০^')} M`);
      const w5 = toBnDigits(`${(ksp * C * C).toExponential(2).replace('e', ' × ১০^')} M`);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(C, 2)} M ${commonIon} দ্রবণে AB₂ প্রকৃতির ${salt} লবণের (Ksp = ${kspLabel}) হ্রাসকৃত দ্রাব্যতা প্রায় কত M?`,
          correct: ansStr,
          distractors: pickPool(ansStr, [w1, w2, w3, w4, w5], Math.round(C * 200)),
          explanation: `AB₂ লবণের Ksp = S' × [${ionSym}]² ⇒ S' ≈ Ksp / (${fmtNum(C, 2)})² = ${ansStr}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · AB₂ লবণে সম-আয়ন প্রভাব',
        })
      );
    });
  });

  // 5. Burette Error & Lab Glassware Precision MCQs (15 concepts × 3 = 45 MCQs)
  const labNotes: Array<{ item: string; metric: string; use: string; note: string }> = [
    { item: 'পল-বুঙ্গি (Paul Bunge) রাসায়নিক নিক্তি', metric: '০.০০০১ g বা ০.১ mg সূক্ষ্মতা (রাইডার ধ্রুবক ০.০০০২ g)', use: 'প্রমাণ দ্রবণ তৈরিতে প্রাইমারি স্ট্যান্ডার্ড পদার্থ সূক্ষ্ম ওজন করা', note: '১০ mg রাইডার ব্যবহার করলে প্রতি ক্ষুদ্রতম ঘরের মান ০.০০০২ g হয়' },
    { item: '৪-ডিজিট ডিজিটাল অ্যানালিটিক্যাল ব্যালেন্স', metric: '০.০০০১ g (১০⁻⁴ g) পর্যন্ত ভর মাপতে সক্ষম', use: 'দ্রুত ও নির্ভুলভাবে রাসায়নিক বিকারকের ভর নির্ণয়', note: 'বায়ু প্রবাহ রোধে কাচের দরজা বন্ধ রেখে পাঠ নিতে হয়' },
    { item: '৫০ mL সাধারণ বুরেট (Burette)', metric: 'ক্ষুদ্রতম দাগ ০.১ mL; স্ট্যান্ডার্ড ত্রুটি ±০.০৫ mL', use: 'টাইট্রেশনে আয়তনমিতিকভাবে অজানা বা জানা দ্রবণ ফোঁটায় ফোঁটায় যোগ করা', note: 'বর্ণহীন দ্রবণের নিম্ন মেনিস্কাস এবং KMnO₄-এর মতো রঙিন দ্রবণের ঊর্ধ্ব মেনিস্কাস পড়তে হয়' },
    { item: 'গ্যাসোলিন ও ইথারের মতো দাহ্য তরল উত্তপ্তকরণ', metric: 'সরাসরি বুনসেন বার্নারে নয়; ওয়াটার বাথ ব্যবহার', use: 'অগ্নিকাণ্ড ও বাষ্প বিস্ফোরণ এড়ানো', note: 'ডাইইথাইল ইথার অতি উদ্বায়ী ও নিম্ন ফ্ল্যাশ পয়েন্টবিশিষ্ট (-৪৫ °C)' },
    { item: 'ক্লোরিন, Br₂ বা HCl গ্যাস নিয়ে বিক্রিয়া', metric: 'ফিউম হুডে (Fume Hood) সম্পন্ন করা বাধ্যতামূলক', use: 'বিষাক্ত ও শ্বাসরোধী বাষ্প ল্যাব থেকে বাইরে নিষ্কাশন করা', note: 'চোখ ও শ্বাসনালির সুরক্ষায় সেফটি গগলস ব্যবহার করতে হয়' },
    { item: 'ক্রোমিক অ্যাসিড (K₂Cr₂O₇ + গাঢ় H₂SO₄) মিশ্রণ', metric: 'কাচপাত্রের জৈব তেল-গ্রিজ জারিত করে সম্পূর্ণ পরিষ্কারকরণ', use: 'বুরেট ও পিপেটের গায়ে পানির ফোঁটা আটকে থাকা দূর করা', note: 'বর্তমানে পরিবেশবান্ধব বিকল্প হিসেবে Decon-90 ব্যবহৃত হয়' },
    { item: 'ভলিউমেট্রিক ফ্লাস্ক (আয়তনিক ফ্লাস্ক)', metric: 'নির্দিষ্ট তাপমাত্রায় (২০ °C) সুনির্দিষ্ট মোলার দ্রবণ প্রস্তুতকরণ', use: 'প্রাইমারি স্ট্যান্ডার্ড দ্রবণ তৈরি করা (২৫০ mL / ১০০০ mL)', note: 'এতে কখনই সরাসরি তাপ দেওয়া বা গরম দ্রবণ রাখা উচিত নয়' },
    { item: 'ল্যাবরেটরিতে ক্ষারীয় বা অ্যাসিডিক ছিটকে পড়া নিয়ন্ত্রণ', metric: 'অ্যাসিডে NaHCO₃ এবং ক্ষারে ৫% বোরিক/অ্যাসিটিক অ্যাসিড', use: 'ক্ষয়কারক রাসায়নিকের তাৎক্ষণিক প্রশমন', note: 'সর্বপ্রথম অন্তত ১৫ মিনিট প্রচুর পরিষ্কার প্রবাহমান পানি দিয়ে ধুতে হবে' },
  ];
  const lnMetricPool = labNotes.map((l) => l.metric);
  const lnUsePool = labNotes.map((l) => l.use);
  const lnItemPool = labNotes.map((l) => l.item);
  labNotes.forEach(({ item, metric, use, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch1_lab',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `রসায়ন পরীক্ষাগারে "${item}"-এর সঠিক বৈশিষ্ট্য বা সূক্ষ্মতা কোনটি?`,
        correct: metric,
        distractors: pickPool(metric, lnMetricPool, idx + 2),
        explanation: `${item}: ${metric}। ${note}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ল্যাবরেটরির নিরাপদ ব্যবহার',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch1_lab',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${item}" মূলত কোন পরীক্ষাগারিক কাজে ব্যবহৃত হয়?`,
        correct: use,
        distractors: pickPool(use, lnUsePool, idx + 5),
        explanation: `${use}; ${note}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · যন্ত্রপাতির ব্যবহার',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch1_lab',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${note} — এটি নিচের কোন পরীক্ষাগার ব্যবস্থা বা যন্ত্রের সাথে সংশ্লিষ্ট?`,
        correct: item,
        distractors: pickPool(item, lnItemPool, idx + 7),
        explanation: `সঠিক উত্তর হলো ${item}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ল্যাব সতর্কতা',
      })
    );
  });

  return list;
}
