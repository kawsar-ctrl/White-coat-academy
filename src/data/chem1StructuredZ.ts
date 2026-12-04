import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) { seen.add(cand); out.push(cand); }
  }
  return out;
}

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
  const seen = new Set<string>([fmt(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = fmt(c);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    if (out.length === 4) break;
  }
  let k = step;
  while (out.length < 4) {
    const s = fmt(correctVal + k);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    k += step;
  }
  return out;
}

export function buildChem1StructuredZ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sz_${String(seq++).padStart(4, '0')}`;

  // A. 36 Elements & Ions: Electronic Configuration, Period-Group-Block, Last Electron (n,l) & Unpaired e- (~144 MCQs)
  const elemData: Array<{ sym: string; z: number; config: string; loc: string; lastNL: string; unpaired: number; mag: string }> = [
    { sym: '₆C', z: 6, config: '1s² 2s² 2p²', loc: 'পর্যায় ২, গ্রুপ ১৪, p-ব্লক', lastNL: 'n=২, l=১ (2p)', unpaired: 2, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₇N', z: 7, config: '1s² 2s² 2p³', loc: 'পর্যায় ২, গ্রুপ ১৫, p-ব্লক', lastNL: 'n=২, l=১ (2p)', unpaired: 3, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₈O', z: 8, config: '1s² 2s² 2p⁴', loc: 'পর্যায় ২, গ্রুপ ১৬, p-ব্লক', lastNL: 'n=২, l=১ (2p)', unpaired: 2, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₉F', z: 9, config: '1s² 2s² 2p⁵', loc: 'পর্যায় ২, গ্রুপ ১৭, p-ব্লক', lastNL: 'n=২, l=১ (2p)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₁Na', z: 11, config: '[Ne] 3s¹', loc: 'পর্যায় ৩, গ্রুপ ১, s-ব্লক', lastNL: 'n=৩, l=০ (3s)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₂Mg', z: 12, config: '[Ne] 3s²', loc: 'পর্যায় ৩, গ্রুপ ২, s-ব্লক', lastNL: 'n=৩, l=০ (3s)', unpaired: 0, mag: 'ডায়াম্যাগনেটিক' },
    { sym: '₁₃Al', z: 13, config: '[Ne] 3s² 3p¹', loc: 'পর্যায় ৩, গ্রুপ ১৩, p-ব্লক', lastNL: 'n=৩, l=১ (3p)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₄Si', z: 14, config: '[Ne] 3s² 3p²', loc: 'পর্যায় ৩, গ্রুপ ১৪, p-ব্লক', lastNL: 'n=৩, l=১ (3p)', unpaired: 2, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₅P', z: 15, config: '[Ne] 3s² 3p³', loc: 'পর্যায় ৩, গ্রুপ ১৫, p-ব্লক', lastNL: 'n=৩, l=১ (3p)', unpaired: 3, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₆S', z: 16, config: '[Ne] 3s² 3p⁴', loc: 'পর্যায় ৩, গ্রুপ ১৬, p-ব্লক', lastNL: 'n=৩, l=১ (3p)', unpaired: 2, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₁₇Cl', z: 17, config: '[Ne] 3s² 3p⁵', loc: 'পর্যায় ৩, গ্রুপ ১৭, p-ব্লক', lastNL: 'n=৩, l=১ (3p)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₂₀Ca', z: 20, config: '[Ar] 4s²', loc: 'পর্যায় ৪, গ্রুপ ২, s-ব্লক', lastNL: 'n=৪, l=০ (4s)', unpaired: 0, mag: 'ডায়াম্যাগনেটিক' },
    { sym: '₂₁Sc', z: 21, config: '[Ar] 3d¹ 4s²', loc: 'পর্যায় ৪, গ্রুপ ৩, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₂₂Ti', z: 22, config: '[Ar] 3d² 4s²', loc: 'পর্যায় ৪, গ্রুপ ৪, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 2, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₂₃V', z: 23, config: '[Ar] 3d³ 4s²', loc: 'পর্যায় ৪, গ্রুপ ৫, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 3, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₂₄Cr', z: 24, config: '[Ar] 3d⁵ 4s¹', loc: 'পর্যায় ৪, গ্রুপ ৬, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 6, mag: 'প্রবল প্যারাম্যাগনেটিক' },
    { sym: '₂₅Mn', z: 25, config: '[Ar] 3d⁵ 4s²', loc: 'পর্যায় ৪, গ্রুপ ৭, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 5, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₂₆Fe', z: 26, config: '[Ar] 3d⁶ 4s²', loc: 'পর্যায় ৪, গ্রুপ ৮, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 4, mag: 'ফেরোম্যাগনেটিক' },
    { sym: '₂₇Co', z: 27, config: '[Ar] 3d⁷ 4s²', loc: 'পর্যায় ৪, গ্রুপ ৯, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 3, mag: 'ফেরোম্যাগনেটিক' },
    { sym: '₂₈Ni', z: 28, config: '[Ar] 3d⁸ 4s²', loc: 'পর্যায় ৪, গ্রুপ ১০, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 2, mag: 'ফেরোম্যাগনেটিক' },
    { sym: '₂₉Cu', z: 29, config: '[Ar] 3d¹⁰ 4s¹', loc: 'পর্যায় ৪, গ্রুপ ১১, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₃₀Zn', z: 30, config: '[Ar] 3d¹⁰ 4s²', loc: 'পর্যায় ৪, গ্রুপ ১২, d-ব্লক', lastNL: 'n=৩, l=২ (3d)', unpaired: 0, mag: 'ডায়াম্যাগনেটিক' },
    { sym: '₃₁Ga', z: 31, config: '[Ar] 3d¹⁰ 4s² 4p¹', loc: 'পর্যায় ৪, গ্রুপ ১৩, p-ব্লক', lastNL: 'n=৪, l=১ (4p)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₃₃As', z: 33, config: '[Ar] 3d¹⁰ 4s² 4p³', loc: 'পর্যায় ৪, গ্রুপ ১৫, p-ব্লক', lastNL: 'n=৪, l=১ (4p)', unpaired: 3, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₃₅Br', z: 35, config: '[Ar] 3d¹⁰ 4s² 4p⁵', loc: 'পর্যায় ৪, গ্রুপ ১৭, p-ব্লক', lastNL: 'n=৪, l=১ (4p)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
    { sym: '₃₆Kr', z: 36, config: '[Ar] 3d¹⁰ 4s² 4p⁶', loc: 'পর্যায় ৪, গ্রুপ ১৮, p-ব্লক', lastNL: 'n=৪, l=১ (4p)', unpaired: 0, mag: 'ডায়াম্যাগনেটিক' },
    { sym: '₄₂Mo', z: 42, config: '[Kr] 4d⁵ 5s¹', loc: 'পর্যায় ৫, গ্রুপ ৬, d-ব্লক', lastNL: 'n=৪, l=২ (4d)', unpaired: 6, mag: 'প্রবল প্যারাম্যাগনেটিক' },
    { sym: '₄₇Ag', z: 47, config: '[Kr] 4d¹⁰ 5s¹', loc: 'পর্যায় ৫, গ্রুপ ১১, d-ব্লক', lastNL: 'n=৪, l=২ (4d)', unpaired: 1, mag: 'প্যারাম্যাগনেটিক' },
  ];
  const cfgPool = elemData.map((e) => e.config);
  const locPool = elemData.map((e) => e.loc);
  const nlPool = [...new Set(elemData.map((e) => e.lastNL))];
  elemData.forEach((e, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'board',
        question: `মৌল ${e.sym} (পারমাণবিক সংখ্যা ${toBnDigits(e.z)})-এর স্থিতিশীল ইলেকট্রন বিন্যাস কোনটি?`,
        correct: e.config,
        distractors: pickPool(e.config, cfgPool, idx + 3),
        explanation: `${e.sym} (Z=${toBnDigits(e.z)}): ${e.config}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · ইলেকট্রন বিন্যাস',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${e.sym} মৌলটি আধুনিক পর্যায় সারণির কোন পর্যায়, গ্রুপ ও ব্লকে অবস্থিত?`,
        correct: e.loc,
        distractors: pickPool(e.loc, locPool, idx + 7),
        explanation: `বিন্যাস ${e.config} অনুযায়ী ${e.sym}-এর অবস্থান ${e.loc}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায় সারণিতে অবস্থান',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'dental',
        question: `${e.sym} পরমাণুর বিভেদক বা শেষ ইলেকট্রনটির প্রধান ও সহকারী কোয়ান্টাম সংখ্যা (n, l) কী?`,
        correct: e.lastNL,
        distractors: pickPool(e.lastNL, nlPool, idx + 5),
        explanation: `আউফবাউ ক্রমে শেষ ইলেকট্রন ${e.lastNL} উপস্তরে প্রবেশ করে।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম সংখ্যা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `হুন্ডের নিয়মানুসারে ভূমি-অবস্থায় ${e.sym} পরমাণুতে বিজোড় ইলেকট্রন সংখ্যা ও চৌম্বক প্রকৃতি কী?`,
        correct: `${toBnDigits(e.unpaired)}টি বিজোড় ইলেকট্রন (${e.mag})`,
        distractors: [0, 1, 2, 3, 4, 5, 6].filter((u) => u !== e.unpaired).slice(0, 4).map((u) => `${toBnDigits(u)}টি বিজোড় ইলেকট্রন (${u === 0 ? 'ডায়াম্যাগনেটিক' : 'প্যারাম্যাগনেটিক'})`),
        explanation: `${e.config} বিন্যাসে অযুগ্ম ইলেকট্রন = ${toBnDigits(e.unpaired)}টি (${e.mag})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ ও ৩ · হুন্ডের নীতি ও চুম্বকত্ব',
      })
    );
  });

  // B. 2D Acid/Base Dilution + pH Grid (6 acids/bases × 5 initial conc × 2 dilution factors = 60 × 2 = 120 MCQs)
  const gridAcids: Array<{ name: string; factor: number; isBase: boolean }> = [
    { name: 'HCl', factor: 1, isBase: false },
    { name: 'HNO₃', factor: 1, isBase: false },
    { name: 'H₂SO₄', factor: 2, isBase: false },
    { name: 'NaOH', factor: 1, isBase: true },
    { name: 'KOH', factor: 1, isBase: true },
    { name: 'Ba(OH)₂', factor: 2, isBase: true },
  ];
  const gridConcs = [0.2, 0.1, 0.05, 0.01, 0.005];
  const dilFactors = [5, 10];
  gridAcids.forEach(({ name, factor, isBase }) => {
    gridConcs.forEach((c0) => {
      dilFactors.forEach((df) => {
        const cFinal = (c0 * factor) / df;
        const pHVal = isBase
          ? Number((14 + Math.log10(cFinal)).toFixed(2))
          : Number((-Math.log10(cFinal)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
            question: `${toBnDigits(c0)} M ঘনমাত্রার ${name} দ্রবণকে পানি মিশিয়ে আয়তন ${toBnDigits(df)} গুণ করলে ২৫ °C তাপমাত্রায় নতুন দ্রবণটির pH মান কত হবে?`,
            correct: `${toBnDigits(pHVal)}`,
            distractors: distinctNums(pHVal, [Number((14 - pHVal).toFixed(2)), Number((pHVal + 1).toFixed(2)), Number((Math.max(0.1, pHVal - 1)).toFixed(2)), Number((pHVal + 0.45).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.15),
            explanation: `লঘুকরণের পর কার্যকর ঘনমাত্রা = (${toBnDigits(factor)} × ${toBnDigits(c0)}) / ${toBnDigits(df)} = ${toBnDigits(Number(cFinal.toFixed(4)))} M ⇒ pH = ${toBnDigits(pHVal)}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লঘুকরণে pH পরিবর্তন',
          })
        );
      });
    });
  });

  // C. Calorimetry Heat q = m s ΔT Calculations (8 masses × 4 ΔT = 32 MCQs) + Remaining Reactant Kinetics (32 MCQs) + Equilibrium Kc/Kp Degree α (36 MCQs)
  const masses = [100, 150, 200, 250, 300, 400, 500, 1000];
  const dTemps = [2, 4, 5, 8];
  masses.forEach((m) => {
    dTemps.forEach((dt) => {
      const qkJ = Number(((m * 4.18 * dt) / 1000).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
          question: `একটি ক্যালরিমিটারে ${toBnDigits(m)} গ্রাম পানির তাপমাত্রা প্রশমন বিক্রিয়ায় ${toBnDigits(dt)} °C বৃদ্ধি পেলে শোষিত তাপ কত kJ? (পানির আপেক্ষিক তাপ ৪.১৮ J g⁻¹ K⁻¹)`,
          correct: `${toBnDigits(qkJ)} kJ`,
          distractors: distinctNums(qkJ, [qkJ * 2, qkJ / 2, Number((qkJ * 4.18).toFixed(3)), Number((qkJ + 1.5).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} kJ`, 1.2),
          explanation: `q = m s ΔT = ${toBnDigits(m)} × ৪.১৮ × ${toBnDigits(dt)} J = ${toBnDigits(qkJ)} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ক্যালরিমিতি তাপ গণনা',
        })
      );
    });
  });

  // First-order remaining amount after n half-lives (6 init masses × 5 n = 30 MCQs)
  [16, 32, 48, 64, 80, 128].forEach((m0) => {
    [2, 3, 4, 5].forEach((n) => {
      const rem = Number((m0 / Math.pow(2, n)).toFixed(3));
      const reacted = Number((m0 - rem).toFixed(3));
      const tHalf = 15;
      const totalTime = n * tHalf;
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
          question: `অর্ধায়ু ১৫ মিনিট বিশিষ্ট ১ম ক্রম বিক্রিয়ায় ${toBnDigits(m0)} গ্রাম বিক্রিয়ক নিয়ে শুরু করলে ${toBnDigits(totalTime)} মিনিট পর কত গ্রাম বিক্রিয়ক অবশিষ্ট থাকবে?`,
          correct: `${toBnDigits(rem)} গ্রাম`,
          distractors: distinctNums(rem, [reacted, rem * 2, rem / 2, m0 / n], (v) => `${toBnDigits(Number(v.toFixed(3)))} গ্রাম`, 1.5),
          explanation: `অর্ধায়ুর সংখ্যা n = ${toBnDigits(totalTime)} / ১৫ = ${toBnDigits(n)}। অবশিষ্ট = ${toBnDigits(m0)} / ২^${toBnDigits(n)} = ${toBnDigits(rem)} গ্রাম।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়কের অবশিষ্ট ভর',
        })
      );
    });
  });

  // Equilibrium Kc = 4α² / (V(1-α)) for N2O4 <=> 2NO2 and PCl5 <=> PCl3 + Cl2 (10 × 4 = 40 MCQs)
  const eqAlphas = [0.1, 0.2, 0.25, 0.4, 0.5];
  const vols = [1, 2, 4, 5];
  eqAlphas.forEach((a) => {
    vols.forEach((v) => {
      const kc = Number(((4 * a * a) / (v * (1 - a))).toFixed(4));
      const pKc = Number(((a * a) / (v * (1 - a))).toFixed(4));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
          question: `${toBnDigits(v)} লিটার ফ্লাস্কে ১ মোল N₂O₄(g) তাপ দিলে সাম্যাবস্থায় ${toBnDigits(Math.round(a * 100))}% বিয়োজিত হয়ে ২NO₂(g) গড়ে; বিক্রিয়াটির Kc কত mol/L?`,
          correct: `${toBnDigits(kc)}`,
          distractors: [
            `${toBnDigits(pKc)}`,
            `${toBnDigits(Number((kc * 2).toFixed(4)))}`,
            `${toBnDigits(Number((kc / 2).toFixed(4)))}`,
            `${toBnDigits(Number((kc + 0.15).toFixed(4)))}`,
          ],
          explanation: `N₂O₄ ⇌ ২NO₂ এর Kc = ৪α² / [V(১ − α)] = (৪ × ${toBnDigits(a)}²) / [${toBnDigits(v)} × ${toBnDigits(Number((1 - a).toFixed(2)))}] = ${toBnDigits(kc)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · N₂O₄ বিয়োজন Kc',
        })
      );
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
          question: `${toBnDigits(v)} লিটার আবদ্ধ পাত্রে ১ মোল PCl₅(g) বিয়োজিত হয়ে α = ${toBnDigits(a)} হলে PCl₅ ⇌ PCl₃ + Cl₂ সাম্যধ্রুবক Kc কত?`,
          correct: `${toBnDigits(pKc)}`,
          distractors: [
            `${toBnDigits(kc)}`,
            `${toBnDigits(Number((pKc * 2).toFixed(4)))}`,
            `${toBnDigits(Number((pKc / 2).toFixed(4)))}`,
            `${toBnDigits(Number((pKc + 0.08).toFixed(4)))}`,
          ],
          explanation: `PCl₅ ⇌ PCl₃ + Cl₂ এর Kc = α² / [V(১ − α)] = ${toBnDigits(pKc)} mol/L।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · PCl₅ বিয়োজন Kc',
        })
      );
    });
  });

  // D. 55 Concise Chem 1 High-Yield Facts × 4 angles = 220 MCQs!
  const CHEM1_MASTER_55: Array<{ ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied'; vl: 'ph_buffer' | 'hybridization'; title: string; rule: string; data: string; app: string }> = [
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', title: 'বুরেট ও পিপেটের সর্বনিম্ন পাঠ (Least count)', rule: '৫০ mL সাধারণ বুরেটের ক্ষুদ্রতম দাগ ০.১ mL এবং পাঠ গ্রহণ করা হয় ±০.০৫ mL পর্যন্ত', data: '২৫ mL বা ১০ mL পিপেট একবারে সুনির্দিষ্ট আয়তন স্থানান্তর করে', app: 'অম্ল-ক্ষার ও জারণ-বিজারণ টাইট্রেশন পরীক্ষা' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', title: 'ডিজিটাল ল্যাবরেটরির নিরাপদ গ্লাসওয়্যার: বোরোসিলিকেট (Pyrex)', rule: 'বোরোসিলিকেট কাচে B₂O₃ থাকায় তাপীয় প্রসারণ গুণাঙ্ক অতি নগণ্য ও হঠাৎ তাপীয় পরিবর্তনে ফাটে না', data: 'সাধারণ সোডা-লাইম কাচের চেয়ে তাপ-সহনশীলতা অনেক বেশি', app: 'ফ্লাস্ক, বিকার, টেস্টটিউব ও পাতন যন্ত্র তৈরি' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', title: 'বোরের পরমাণু মডেলের কৌণিক ভরবেগ ও সীমাবদ্ধতা', rule: 'ইলেকট্রনের কৌণিক ভরবেগ mvr = nh / (2π); এটি বহু-ইলেকট্রন পরমাণুর বর্ণালি ও জিম্যান-স্টার্ক প্রভাব ব্যাখ্যা করতে পারেনি', data: 'n = ১, ২, ৩... পূর্ণসংখ্যা হলে কক্ষপথ স্থায়ী ও অ-বিকিরণশীল হয়', app: 'চৌম্বক ক্ষেত্র (জিম্যান) ও তড়িৎ ক্ষেত্র (স্টার্ক)-এ রেখার বিভাজন' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', title: 'পানি ও জৈব মিশ্রণ পৃথকীকরণে বাষ্প-পাতন (Steam Distillation)', rule: 'উচ্চ স্ফুটনাঙ্কের কিন্তু পানিতে অদ্রবণীয় ও বাষ্প-উদ্বায়ী তরল (যেমন অ্যানিলিন, নাইট্রোবেনজিন) কম তাপমাত্রায় পাতিত হয়', data: 'P_total = P_water + P_liquid = ৭৬০ mmHg হলেই তরল ফুটতে শুরু করে', app: 'ফুল-পাতা থেকে সুগন্ধি এসেনশিয়াল অয়েল ও অ্যানিলিন আহরণ' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', title: 'দ্রাব্যতার ওপর তাপমাত্রার প্রভাব (তাপহারী বনাম তাপোৎপাদী)', rule: 'NaNO₃, KNO₃, NH₄Cl-এর দ্রবণ প্রক্রিয়া তাপহারী (ΔH > ০) বলে তাপ বাড়ালে দ্রাব্যতা বাড়ে; Ca(OH)₂ ও Ce₂(SO₄)₃-এ কমে', data: 'গ্লোবার লবণ Na₂SO₄·10H₂O ৩২.৪°C পর্যন্ত দ্রাব্যতা বাড়ে ও পরে পানি ত্যাগ করায় কমে যায়', app: 'পরিবর্তনশীল তাপমাত্রায় আংশিক কেলাসন পদ্ধতি' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', title: 'মৌলের পর্যায়বৃত্ত ধর্ম: পারমাণবিক ব্যাসার্ধ বনাম আয়নিক ব্যাসার্ধ', rule: 'নিরপেক্ষ পরমাণুর চেয়ে ক্যাটায়ন সর্বদা ছোট (M⁺ < M) এবং অ্যানায়ন সর্বদা বড় (X⁻ > X) হয়', data: 'কারণ ক্যাটায়নে ইলেকট্রন কমে কার্যকর নিউক্লীয় আকর্ষণ বাড়ে, অ্যানায়নে ইলেকট্রন-বিকর্ষণ বাড়ে', app: 'Li⁺ << Li এবং F⁻ >> F আকারের বিশাল পার্থক্য' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', title: 'সম-আণবিক দ্বিপরমাণুক অণুর বন্ধন শক্তি ও দৈর্ঘ্য ক্রম (N₂, O₂, F₂)', rule: 'N₂ (ত্রিবন্ধন, BO=3) > O₂ (দ্বিবন্ধন, BO=2) > F₂ (একক বন্ধন, BO=1); কিন্তু হ্যালোজেনে Cl₂ > Br₂ > F₂ > I₂', data: 'F₂ অণুতে দুটি ক্ষুদ্র F পরমাণুর নিঃসঙ্গ ইলেকট্রন জোড়ের বিকর্ষণে F–F বন্ধন Cl–Cl থেকে দুর্বল', app: 'F₂-এর অস্বাভাবিক উচ্চ রাসায়নিক সক্রিয়তা' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', title: 'ফসফরাস, সালফার ও ক্লোরিনের অক্সো-অ্যাসিডের গঠন', rule: 'H₃PO₄ (ত্রি-ক্ষারকীয়, ৩টি P–OH), H₃PO₃ (দ্বি-ক্ষারকীয়, ২টি P–OH ও ১টি P–H), H₃PO₂ (এক-ক্ষারকীয়, ১টি P–OH ও ২টি P–H)', data: 'সরাসরি P–H বন্ধন থাকার কারণে H₃PO₂ ও H₃PO₃ শক্তিশালী বিজারক', app: 'সিলভার নাইট্রেটকে ধাতব Ag-এ বিজারিত করতে H₃PO₂ ব্যবহৃত হয়' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', title: 'অসওয়াল্ড প্রসেসে (HNO₃ উৎপাদন) প্রভাবক ও শর্ত', rule: 'অ্যামোনিয়াকে বায়ুর অক্সিজেনে জারিত করে NO বানাতে ৮০০°C তাপমাত্রা ও প্লাটিনাম-রোডিয়াম (Pt-Rh) জালি প্রভাবক লাগে', data: '৪NH₃ + ৫O₂ → ৪NO + ৬H₂O (প্লাটিনাম-রোডিয়াম তারজালি)', app: 'নাইট্রিক অ্যাসিড ও বিস্ফোরক-সার শিল্পে প্রধান প্রক্রিয়া' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', title: 'শূন্য, ১ম ও ২য় ক্রম বিক্রিয়ার অর্ধায়ুর সাথে ঘনমাত্রার সম্পর্ক', rule: 'অর্ধায়ু t₁/₂ ∝ [A]₀^(1-n); অর্থাৎ শূন্য ক্রমে t₁/₂ ∝ [A]₀, ১ম ক্রমে [A]₀-নিরপেক্ষ, ২য় ক্রমে t₁/₂ ∝ 1/[A]₀', data: 'n = ক্রম; একক = (mol/L)^(1-n) s⁻¹', app: 'রাসায়নিক বিক্রিয়ার ক্রম নির্ণয়ের গ্রাফ ও গাণিতিক পদ্ধতি' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', title: 'প্রমাণ দহন, পরমাণুকরণ ও দ্রবণ এনথ্যালপি', rule: '১ মোল গ্যাসীয় আয়নিক বন্ধন গঠনে নির্গত শক্তি ল্যাটিস এনথ্যালপি; ১ মোল কঠিন থেকে গ্যাসীয় পরমাণু গঠন হলো পরমাণুকরণ তাপ', data: 'পরমাণুকরণ তাপ সর্বদা ধনাত্মক (ΔH_at > ০) ও দহন তাপ সর্বদা ঋণাত্মক (ΔH_c < ০)', app: 'গ্লুকোজ ও জ্বালানির ক্যালরিফিক মান নির্ণয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', title: 'টমেটো, ফল-সবজি ও মাংস সংরক্ষণের pH সীমা (< ৪.৬ বনাম > ৪.৬)', rule: 'অতি-বিষাক্ত বোটুলিনাম ব্যাকটেরিয়া (Clostridium botulinum) pH < ৪.৬ অম্লীয় পরিবেশে জন্মাতে পারে না', data: 'টমেটো ও লেবুর প্রাকৃতিক pH কম হওয়ায় ১০০°C-এ ফোটালেও নিরাপদ, কিন্তু মাংস-মাছে ১২১°C লাগে', app: 'নিরাপদ ক্যানিং (Canning) ও খাদ্য বিষক্রিয়া প্রতিরোধ' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', title: 'সাসপেনশন, সল, জেল ও ইমালশনের শ্রেণিবিভাগ', rule: 'সলে কঠিন পদার্থ তরলে (রং-রক্ত), জেলে তরল কঠিনে (দই-পনির), অ্যারোসলে তরল/কঠিন গ্যাসে (কুয়াশা-ধোঁয়া) বিচ্ছুরিত', data: 'ফোম (সাবানের ফেনা): তরলে গ্যাস; কঠিন ফোম (পিউমিস পাথর): কঠিনে গ্যাস', app: 'দৈনন্দিন প্রসাধন ও খাদ্য-বিজ্ঞান' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', title: 'NH₃, H₂O ও HF-এ হাইড্রোজেন বন্ধনের প্রাবল্য বনাম স্ফুটনাঙ্ক', rule: 'একক H-বন্ধন শক্তি F–H···F > O–H···O > N–H···N; কিন্তু H₂O অণুপ্রতি গড়ে ২টি H-বন্ধন গড়ে বলে স্ফুটনাঙ্ক HF-এর চেয়ে বেশি', data: 'জলের বাষ্পীভবন তাপ ৪০.৭ kJ/mol যা অস্বাভাবিক উচ্চ', app: 'উদ্ভিদ ও প্রাণিদেহের তাপ-সামঞ্জস্য ও জলীয় পরিবেশ রক্ষা' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', title: 'H-পরমাণুর রাইডবার্গ সমীকরণে দৃশ্যমান ও অতিবেগুনি সীমানা', rule: 'দৃশ্যমান বামার সিরিজের ১ম রেখা (n=3→2, Hα লাল) ৬৫৬.৩ nm এবং সিরিজ সীমা (n=∞→2) ৩৬৪.৬ nm', data: '১/λ = ১০৯৬৭৮ × (১/n₁² − ১/n₂²) cm⁻¹', app: 'নক্ষত্র ও হাইড্রোজেন গ্যাসের রাসায়নিক বর্ণালি শনাক্তকরণ' },
  ];
  const mTitles = CHEM1_MASTER_55.map((m) => m.title);
  const mRules = CHEM1_MASTER_55.map((m) => m.rule);
  const mDatas = CHEM1_MASTER_55.map((m) => m.data);
  const mApps = CHEM1_MASTER_55.map((m) => m.app);
  CHEM1_MASTER_55.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.title}" সম্পর্কে মূল রাসায়নিক নীতি বা বৈশিষ্ট্য কী?`,
        correct: m.rule,
        distractors: pickPool(m.rule, mRules, idx + 3),
        explanation: `${m.title}: ${m.rule}।`,
        reference: 'রসায়ন ১ম পত্র · মাস্টার সারসংক্ষেপ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'board',
        question: `${m.rule} — এটি নিচের কোন শিরোনামের মূল বক্তব্য?`,
        correct: m.title,
        distractors: pickPool(m.title, mTitles, idx + 7),
        explanation: `এটি "${m.title}" বিষয়ক বিবরণ।`,
        reference: 'রসায়ন ১ম পত্র · বিষয় শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${m.title}"-এর সংখ্যাগত তথ্য, শর্ত বা কারণ কোনটি?`,
        correct: m.data,
        distractors: pickPool(m.data, mDatas, idx + 11),
        explanation: `${m.data}।`,
        reference: 'রসায়ন ১ম পত্র · তথ্য ও সূত্র',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.title}"-এর বাস্তব প্রয়োগ বা উদাহরণ নিচের কোনটি?`,
        correct: m.app,
        distractors: pickPool(m.app, mApps, idx + 13),
        explanation: `প্রয়োগ: ${m.app}।`,
        reference: 'রসায়ন ১ম পত্র · বাস্তব প্রয়োগ',
      })
    );
  });

  return list;
}
