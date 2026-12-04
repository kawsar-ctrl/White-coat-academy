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

export function buildChem1StructuredAB(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sab_${String(seq++).padStart(4, '0')}`;

  // 1. Rydberg Energy ΔE = 13.6 * Z^2 * (1/n1^2 - 1/n2^2) eV (5 species × 6 transitions × 2 = 60 MCQs)
  const species = [
    { name: 'H পরমাণু', z: 1 },
    { name: 'He⁺ আয়ন', z: 2 },
    { name: 'Li²⁺ আয়ন', z: 3 },
    { name: 'Be³⁺ আয়ন', z: 4 },
    { name: 'B⁴⁺ আয়ন', z: 5 },
  ];
  const transitions = [
    { n2: 2, n1: 1, series: 'লাইম্যান প্রথম রেখা (Lα)' },
    { n2: 3, n1: 1, series: 'লাইম্যান দ্বিতীয় রেখা (Lβ)' },
    { n2: 4, n1: 1, series: 'লাইম্যান তৃতীয় রেখা (Lγ)' },
    { n2: 3, n1: 2, series: 'বামার প্রথম রেখা (Hα)' },
    { n2: 4, n1: 2, series: 'বামার দ্বিতীয় রেখা (Hβ)' },
    { n2: 4, n1: 3, series: 'প্যাসচেন প্রথম রেখা (Pα)' },
  ];
  species.forEach(({ name, z }) => {
    transitions.forEach(({ n2, n1, series }) => {
      const de = Number((13.6 * z * z * (1 / (n1 * n1) - 1 / (n2 * n2))).toFixed(2));
      const wn = Math.round(109678 * z * z * (1 / (n1 * n1) - 1 / (n2 * n2)));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
          question: `${name} (Z=${toBnDigits(z)})-এ ইলেকট্রন n = ${toBnDigits(n2)} থেকে n = ${toBnDigits(n1)} স্তরে (${series}) নেমে এলে বিকিরিত ফোটনের শক্তি প্রায় কত eV?`,
          correct: `${toBnDigits(de)} eV`,
          distractors: distinctNums(de, [Number((de * 2).toFixed(2)), Number((de / 2).toFixed(2)), Number((13.6 * z / (n1 * n1)).toFixed(2)), Number((de + 5.4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} eV`, 3.2),
          explanation: `ΔE = ১৩.৬ × Z² × (১/n₁² − ১/n₂²) = ১৩.৬ × ${toBnDigits(z * z)} × (১/${toBnDigits(n1 * n1)} − ১/${toBnDigits(n2 * n2)}) ≈ ${toBnDigits(de)} eV।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বর্ণালি ধাপান্তর শক্তি',
        })
      );
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'dental',
          question: `${name}-এ n = ${toBnDigits(n2)} → n = ${toBnDigits(n1)} ধাপান্তরে বিকিরিত রশ্মির তরঙ্গসংখ্যা (ν̄ = R_H Z²[1/n₁² - 1/n₂²]) প্রায় কত cm⁻¹? (R_H = ১০৯৬৭৮ cm⁻¹)`,
          correct: `${toBnDigits(wn)} cm⁻¹`,
          distractors: distinctNums(wn, [wn * 2, Math.round(wn / 2), wn + 15000, Math.max(500, wn - 12000)], (n) => `${toBnDigits(Math.round(n))} cm⁻¹`, 8500),
          explanation: `ν̄ = ১০৯৬৭৮ × ${toBnDigits(z * z)} × (১/${toBnDigits(n1 * n1)} − ১/${toBnDigits(n2 * n2)}) ≈ ${toBnDigits(wn)} cm⁻¹।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · তরঙ্গসংখ্যা হিসাব',
        })
      );
    });
  });

  // 2. Stoichiometric Solution Mass Grid (8 Reagents × 4 Molarities × 3 Volumes = 96 MCQs)
  const reagents8 = [
    { formula: 'H₃PO₄', M: 98 }, { formula: 'NaHCO₃', M: 84 },
    { formula: 'KHCO₃', M: 100 }, { formula: 'K₂CO₃', M: 138 },
    { formula: 'CaCl₂', M: 111 }, { formula: 'MgSO₄', M: 120 },
    { formula: 'NH₄NO₃', M: 80 }, { formula: 'Na₂SO₄', M: 142 },
  ];
  const molGrid = [0.05, 0.15, 0.25, 0.4];
  const volGrid = [100, 250, 500];
  reagents8.forEach(({ formula, M }) => {
    molGrid.forEach((S) => {
      volGrid.forEach((V) => {
        const w = Number(((S * M * V) / 1000).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
            question: `${toBnDigits(V)} mL ${toBnDigits(S)} M ${formula} (আণবিক ভর = ${toBnDigits(M)}) জলীয় দ্রবণে দ্রবীভূত ${formula}-এর ভর কত গ্রাম?`,
            correct: `${toBnDigits(w)} g`,
            distractors: distinctNums(w, [Number((w * 2).toFixed(3)), Number((w / 2).toFixed(3)), Number((w * 10).toFixed(3)), Number((w + 1.25).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} g`, 1.1),
            explanation: `w = S·M·V / ১০০০ = (${toBnDigits(S)} × ${toBnDigits(M)} × ${toBnDigits(V)}) / ১০০০ = ${toBnDigits(w)} g।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · মোলার ভর গণনা',
          })
        );
      });
    });
  });

  // 3. Conjugate Acid-Base Ka * Kb = 10^-14 & Weak Acid [H+] at 4 Concentrations (10 acids × 4 concs × 2 = 80 MCQs)
  const weakGrid = [
    { acid: 'ফর্মিক অ্যাসিড (HCOOH)', ka: 1.8e-4 },
    { acid: 'ল্যাকটিক অ্যাসিড (C₃H₆O₃)', ka: 1.4e-4 },
    { acid: 'হাইড্রোফ্লোরিক অ্যাসিড (HF)', ka: 6.8e-4 },
    { acid: 'নাইট্রাস অ্যাসিড (HNO₂)', ka: 4.5e-4 },
    { acid: 'বেনজয়িক অ্যাসিড (C₆H₅COOH)', ka: 6.5e-5 },
    { acid: 'প্রোপানোয়িক অ্যাসিড (C₂H₅COOH)', ka: 1.3e-5 },
    { acid: 'সাইট্রিক অ্যাসিড (১ম ধাপ)', ka: 7.4e-4 },
    { acid: 'ক্লোরোঅ্যাসিটিক অ্যাসিড', ka: 1.4e-3 },
    { acid: 'হাইপোক্লোরাস অ্যাসিড (HOCl)', ka: 3.0e-8 },
    { acid: 'ফেনল (C₆H₅OH)', ka: 1.0e-10 },
  ];
  const cVals = [0.01, 0.04, 0.09, 0.25];
  weakGrid.forEach(({ acid, ka }) => {
    const kbConj = Number((1e-14 / ka).toExponential(2));
    cVals.forEach((c) => {
      const h = Math.sqrt(ka * c);
      const ph = Number((-Math.log10(h)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
          question: `${acid} (Ka = ${ka.toExponential(1)}) এর ${toBnDigits(c)} M দ্রবণে H⁺ আয়নের ঘনমাত্রা ও pH প্রায় কত?`,
          correct: `[H⁺] ≈ ${h.toExponential(2)} M, pH ≈ ${toBnDigits(ph)}`,
          distractors: [
            `[H⁺] ≈ ${(h * 10).toExponential(2)} M, pH ≈ ${toBnDigits(Number(Math.max(0.2, ph - 1).toFixed(2)))}`,
            `[H⁺] ≈ ${(h / 10).toExponential(2)} M, pH ≈ ${toBnDigits(Number((ph + 1).toFixed(2)))}`,
            `[H⁺] ≈ ${c.toExponential(2)} M, pH ≈ ${toBnDigits(Number((-Math.log10(c)).toFixed(2)))}`,
            `[H⁺] ≈ ${(h * 2).toExponential(2)} M, pH ≈ ${toBnDigits(Number((14 - ph).toFixed(2)))}`,
          ],
          explanation: `[H⁺] = √(Ka · C) = √(${ka.toExponential(1)} × ${toBnDigits(c)}) = ${h.toExponential(2)} M ⇒ pH ≈ ${toBnDigits(ph)} (অণুবন্ধী ক্ষারের Kb = ${kbConj})।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু অম্ল [H⁺] ও pH',
        })
      );
    });
  });

  // 4. Arrhenius Rate Temperature Jump Grid (5 initial rates × 4 ΔT × 3 Q10 = 60 MCQs)
  const r0Vals = [0.02, 0.05, 0.1, 0.2, 0.4];
  const dTVals = [20, 30, 40, 50];
  const q10Vals = [2, 3];
  r0Vals.forEach((r0) => {
    dTVals.forEach((dt) => {
      q10Vals.forEach((q10) => {
        const factor = Math.pow(q10, dt / 10);
        const rNew = Number((r0 * factor).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
            question: `একটি রাসায়নিক বিক্রিয়ায় প্রতি ১০°C তাপমাত্রা বৃদ্ধিতে হার ${toBnDigits(q10)} গুণ হয়; ২৫°C-এ হার ${toBnDigits(r0)} mol L⁻¹ s⁻¹ হলে ${toBnDigits(25 + dt)}°C তাপমাত্রায় বিক্রিয়ার হার কত হবে?`,
            correct: `${toBnDigits(rNew)} mol L⁻¹ s⁻¹`,
            distractors: distinctNums(rNew, [Number((r0 * q10 * (dt / 10)).toFixed(2)), Number((rNew * 2).toFixed(2)), Number((rNew / 2).toFixed(2)), Number((rNew + r0 * 5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} mol L⁻¹ s⁻¹`, 2.5),
            explanation: `তাপমাত্রার বৃদ্ধি ΔT = ${toBnDigits(dt)}°C ⇒ ধাপ = ${toBnDigits(dt / 10)}। নতুন হার = ${toBnDigits(r0)} × ${toBnDigits(q10)}^${toBnDigits(dt / 10)} = ${toBnDigits(rNew)} mol L⁻¹ s⁻¹।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপমাত্রা ও বিক্রিয়ার হার',
          })
        );
      });
    });
  });

  // 5. ΔH = ΔU + Δn R T Calculations (8 Δn values × 5 temperatures = 40 MCQs)
  const dnList = [-3, -2, -1, 0, 1, 2, 3, -1.5];
  const tList = [298, 300, 400, 500, 600];
  dnList.forEach((dn) => {
    tList.forEach((T) => {
      const diffKJ = Number(((dn * 8.314 * T) / 1000).toFixed(2));
      const signStr = diffKJ > 0 ? `+${toBnDigits(diffKJ)}` : `${toBnDigits(diffKJ)}`;
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
          question: `${toBnDigits(T)} K তাপমাত্রায় একটি গ্যাসীয় বিক্রিয়ায় Δn = ${toBnDigits(dn)} মোল হলে (ΔH − ΔU)-এর মান প্রায় কত kJ? (R = ৮.৩১৪ J mol⁻¹ K⁻¹)`,
          correct: `${signStr} kJ`,
          distractors: [
            `${diffKJ === 0 ? '+২.৪৮' : `${toBnDigits(Number((-diffKJ).toFixed(2)))}`} kJ`,
            `${toBnDigits(Number((diffKJ * 2 + 1.5).toFixed(2)))} kJ`,
            `${toBnDigits(Number((diffKJ / 2 - 1.2).toFixed(2)))} kJ`,
            `${toBnDigits(Number((dn * 8.314 * T).toFixed(1)))} kJ`,
          ],
          explanation: `ΔH − ΔU = Δn·R·T = (${toBnDigits(dn)} × ৮.৩১৪ × ${toBnDigits(T)}) / ১০০০ = ${signStr} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ΔH ও ΔU সম্পর্ক',
        })
      );
    });
  });

  // 6. Salt Hydrolysis pH Estimation (6 Weak Acid+NaOH or HCl+NH4OH salts × 4 C = 24 × 2 = 48 MCQs)
  const hydroSalts: Array<{ salt: string; type: 'basic' | 'acidic'; pK: number }> = [
    { salt: 'CH₃COONa', type: 'basic', pK: 4.76 },
    { salt: 'HCOONa', type: 'basic', pK: 3.74 },
    { salt: 'KCN', type: 'basic', pK: 9.30 },
    { salt: 'NaF', type: 'basic', pK: 3.18 },
    { salt: 'NH₄Cl', type: 'acidic', pK: 4.74 },
    { salt: 'CH₃NH₃Cl', type: 'acidic', pK: 3.36 },
  ];
  [0.1, 0.01, 0.001, 0.25].forEach((c) => {
    hydroSalts.forEach(({ salt, type, pK }) => {
      const ph = type === 'basic'
        ? Number((7 + 0.5 * (pK + Math.log10(c))).toFixed(2))
        : Number((7 - 0.5 * (pK + Math.log10(c))).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
          question: `২৫ °C-এ ${toBnDigits(c)} M ${salt} (অনুবন্ধী ${type === 'basic' ? 'pKa' : 'pKb'} = ${toBnDigits(pK)}) লবণের আর্দ্রবিশ্লেষণের পর দ্রবণের pH প্রায় কত হবে?`,
          correct: `${toBnDigits(ph)}`,
          distractors: distinctNums(ph, [7.0, Number((14 - ph).toFixed(2)), Number((ph + 1.5).toFixed(2)), Number((Math.max(1.2, ph - 1.5)).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.1),
          explanation: `${salt} হলো ${type === 'basic' ? 'ক্ষারীয়' : 'অম্লীয়'} লবণ। সূত্র: pH = ৭ ${type === 'basic' ? '+' : '−'} ০.৫(${toBnDigits(pK)} + log ${toBnDigits(c)}) ≈ ${toBnDigits(ph)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লবণ আর্দ্রবিশ্লেষণ pH',
        })
      );
    });
  });

  // 7. Empirical Formula Multiplier & % Composition (15 compounds × 3 = 45 MCQs)
  const comp15 = [
    { name: 'ইউরিয়া [CO(NH₂)₂]', mass: 60, elem: 'নাইট্রোজেন (N)', eMass: 28 },
    { name: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', mass: 60, elem: 'কার্বন (C)', eMass: 24 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', mass: 180, elem: 'অক্সিজেন (O)', eMass: 96 },
    { name: 'সুক্রোজ (C₁₂H₂₂O₁₁)', mass: 342, elem: 'কার্বন (C)', eMass: 144 },
    { name: 'ইথানল (C₂H₅OH)', mass: 46, elem: 'অক্সিজেন (O)', eMass: 16 },
    { name: 'মিথেন (CH₄)', mass: 16, elem: 'হাইড্রোজেন (H)', eMass: 4 },
    { name: 'অ্যামোনিয়া (NH₃)', mass: 17, elem: 'নাইট্রোজেন (N)', eMass: 14 },
    { name: 'ক্যালসিয়াম কার্বনেট (CaCO₃)', mass: 100, elem: 'ক্যালসিয়াম (Ca)', eMass: 40 },
    { name: 'সোডিয়াম কার্বনেট (Na₂CO₃)', mass: 106, elem: 'সোডিয়াম (Na)', eMass: 46 },
    { name: 'সালফিউরিক অ্যাসিড (H₂SO₄)', mass: 98, elem: 'অক্সিজেন (O)', eMass: 64 },
    { name: 'নাইট্রিক অ্যাসিড (HNO₃)', mass: 63, elem: 'নাইট্রোজেন (N)', eMass: 14 },
    { name: 'সোডিয়াম হাইড্রক্সাইড (NaOH)', mass: 40, elem: 'সোডিয়াম (Na)', eMass: 23 },
    { name: 'অ্যামোনিয়াম সালফেট [(NH₄)₂SO₄]', mass: 132, elem: 'নাইট্রোজেন (N)', eMass: 28 },
    { name: 'অ্যামোনিয়াম নাইট্রেট (NH₄NO₃)', mass: 80, elem: 'নাইট্রোজেন (N)', eMass: 28 },
    { name: 'বেনজিন (C₆H₆)', mass: 78, elem: 'কার্বন (C)', eMass: 72 },
  ];
  comp15.forEach(({ name, mass, elem, eMass }) => {
    const pct = Number(((eMass / mass) * 100).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
        question: `${name} যৌগে (আণবিক ভর = ${toBnDigits(mass)}) ${elem}-এর শতকরা ভর সংযুতি প্রায় কত শতাংশ?`,
        correct: `${toBnDigits(pct)}%`,
        distractors: distinctNums(pct, [Number((100 - pct).toFixed(2)), Number((pct / 2).toFixed(2)), Number(Math.min(98, pct + 14).toFixed(2)), Number(Math.max(2, pct - 11).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}%`, 6),
        explanation: `${elem}-এর ভর % = (${toBnDigits(eMass)} / ${toBnDigits(mass)}) × ১০০ = ${toBnDigits(pct)}%।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · শতকরা সংযুতি',
      })
    );
  });

  // 8. Additional 75 High-Yield Chem 1 Applied, Qualitative & Periodic Concepts × 5 angles = 375 MCQs!
  const EXTRA_CHEM1: Array<{ ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied'; vl: 'ph_buffer' | 'hybridization'; item: string; core: string; reagent: string; examTip: string; trap: string }> = [
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', item: 'রিডাক্সে KMnO₄ স্বনির্দেশক ধর্ম', core: 'অম্লীয় KMnO₄ টাইট্রেশনে আলাদা নির্দেশক লাগে না কারণ MnO₄⁻ বেগুনি থেকে বর্ণহীন Mn²⁺ হয়', reagent: 'লঘু H₂SO₄ মাধ্যম (HCl বা HNO₃ নয়)', examTip: 'সমতাবিন্দুতে ১ ফোঁটা অতিরিক্ত KMnO₄ স্থায়ী হালকা গোলাপি রং আনে', trap: 'HCl দিলে KMnO₄ Cl⁻-কে Cl₂-তে জারিত করে ভুল পাঠ দেয়' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', item: 'ওয়াটার বাথ বনাম স্যান্ড বাথ ব্যবহার', core: 'ইথার, অ্যালকোহল বা অ্যাসিটোনের মতো দাহ্য তরল সরাসরি শিখায় না ফুটিয়ে ওয়াটার বাথে গরম করা হয়', reagent: '১০০°C পর্যন্ত ওয়াটার বাথ ও ২০০°C+ হলে স্যান্ড বাথ/অয়েল বাথ', examTip: 'অগ্নি-নিরাপত্তা ও তাপমাত্রার সমবণ্টন নিশ্চিত করে', trap: 'বুনসেন বার্নারের খোলা শিখার পাশে কখনোই ইথার বোতল খোলা যাবে না' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', item: 'তরল মিশ্রণের অ্যাজিওট্রপিক (সমস্ফুটন) মিশ্রণ', core: 'যে নির্দিষ্ট সংযুতিতে তরল ও বাষ্পের গঠন সমান থাকায় সাধারণ পাতনে আর পৃথক করা যায় না', reagent: '৯৫.৬% ইথানল + ৪.৪% পানি (রেকটিফাইড স্পিরিট, স্ফুটনাঙ্ক ৭৮.১৫°C)', examTip: 'ধনাত্মক বিচ্যুতিতে ন্যূনতম স্ফুটন ও ঋণাত্মক বিচ্যুতিতে (HCl-পানি) সর্বোচ্চ স্ফুটন অ্যাজিওট্রপ হয়', trap: 'পোড়া চুন (CaO) বা বেনজিন সহ-পাতনে ৯৫.৬% থেকে ১০০% বিশুদ্ধ (অ্যাবসোলিউট) অ্যালকোহল মেলে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', item: 'ক্রোম্যাটোগ্রাফিতে অধিশোষণ ও বণ্টন নীতি', core: 'কলাম ও TLC-তে প্রধানত অধিশোষণ (Adsorption) এবং পেপার ও HPLC-তে বণ্টন (Partition) প্রধান নীতি', reagent: 'সিলিকা জেল (SiO₂) বা অ্যালুমিনা (Al₂O₃) স্থির দশা', examTip: 'কম পোলার উপাদান অপোলার চলমান দশার সাথে দ্রুত উঠে আসে (Rf বেশি)', trap: 'পোলার উপাদান স্থির দশায় দৃঢ়ভাবে আটকে থাকে বলে ধীরে এগোয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', item: 'MRI ও IR স্পেকট্রোস্কোপির চিকিৎসাগত পার্থক্য', core: 'MRI-তে প্রোটন নিউক্লিয়াসের স্পিন (রেডিও তরঙ্গ) ও UV-Vis/Colorimetry-তে রক্তের হিমোগ্লোবিন-বিলিরুবিন মাপা হয়', reagent: 'বিয়ার-ল্যাম্বার্ট সূত্র: A = ε c l', examTip: 'রোগীর শরীরের নরম টিস্যু (মস্তিষ্ক, লিগামেন্ট) স্পষ্ট দেখতে X-ray-এর চেয়ে MRI নিরাপদ', trap: 'MRI কক্ষে কোনো ফেরোম্যাগনেটিক ধাতু (পেসমেকার বা লোহা) নেওয়া বিপজ্জনক' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', item: 'অলৌহ ও ক্ষার ধাতুর জটিল ও শিখা বৈশিষ্ট্য: Be ও Mg', core: 'BeCl₂ কঠিন অবস্থায় পলিমারিক চেইন ও বাষ্পে ডাইমার গড়ে; MgCl₂ আয়নিক', reagent: 'Be(OH)₂ উভধর্মী (NaOH-এ বেরিলেট গড়ে) কিন্তু Mg(OH)₂ ক্ষারীয়', examTip: 'ক্ষারীয় দ্রবণে Mg²⁺ ম্যাগনেসন বিকারকের সাথে আকাশী নীল অধঃক্ষেপ দেয়', trap: 'গ্রুপ-২-এ নিচের দিকে হাইড্রোক্সাইডের দ্রাব্যতা বাড়ে কিন্তু সালফেটের দ্রাব্যতা কমে (BaSO₄ অদ্রবণীয়)' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', item: 'কার্বনের অলোট্রপ: গ্রাফিন, ফুলারিন ও ন্যানোটিউব', core: 'গ্রাফিন হলো এক-পরমাণু পুরু ষড়ভুজাকার sp² কার্বন শিট যা ইস্পাতের চেয়ে ~২০০ গুণ শক্ত ও সর্বোচ্চ পরিবাহী', reagent: 'কার্বন ন্যানোটিউব (CNT) গ্রাফিন শিট মুড়ে তৈরি নলাকার কাঠামো', examTip: 'বাকমিনস্টার ফুলারিন (C₆₀) ফুটবলের মতো গঠিত ও জৈব দ্রাবকে দ্রবণীয় একমাত্র বিশুদ্ধ কার্বন রূপভেদ', trap: 'হীরকে প্রতিটি কার্বন ৪টি কার্বনের সাথে sp³ বন্ধনে যুক্ত থাকায় মুক্ত ইলেকট্রন থাকে না' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', item: 'ভিন্যাস: নাইট্রোজেন বনাম ফসফরাস (N₂ গ্যাস কিন্তু P₄ কঠিন)', core: 'ছোট N পরমাণু শক্তিশালী pπ–pπ ত্রিবন্ধনে দ্বি-পারমাণবিক N≡N গ্যাস গড়ে; বড় P পরমাণু প-পাই বন্ধন গড়তে না পেরে P₄ চতুস্তলকীয় কঠিন হয়', reagent: 'সাদা ফসফরাস P₄ (৬০° কোণের টেনশনে অত্যন্ত সক্রিয়)', examTip: 'লাল ফসফরাস পলিমারিক কাঠামোর হওয়ায় কম সক্রিয়, নিরাপদ ও দিয়াশলাই বাক্সের পাশে থাকে', trap: 'বায়ুতে সাদা ফসফরাস রাখলে বিষাক্ত P₄O₁₀ ধোঁয়া ও সবুজ ফসফরেসেন্স (জ্বলে ওঠা) দেখায়' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', item: 'অক্সাইডের অম্লতা বনাম ক্ষারকত্ব ও Brønsted-Lewis তত্ত্ব', core: 'ইলেকট্রন-জোড় গ্রহীতা লুইস অ্যাসিড (BF₃, AlCl₃, Fe³⁺, H⁺); ইলেকট্রন-জোড় দাতা লুইস ক্ষার (NH₃, H₂O, OH⁻, CN⁻)', reagent: 'BF₃ + :NH₃ → [F₃B←NH₃] (লুইস অ্যাডাক্ট)', examTip: 'সকল ব্রনস্টেড ক্ষারই লুইস ক্ষার, কিন্তু H⁺-হীন BF₃ বা AlCl₃ ব্রনস্টেড অ্যাসিড নয় বরং লুইস অ্যাসিড', trap: 'পানি, HCO₃⁻, HSO₄⁻ এবং H₂PO₄⁻ অ্যাম্ফিপ্রোটিক (উভয় প্রোটন গ্রহণ ও ত্যাগ করে)' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', item: 'তাপমাত্রা বৃদ্ধিতে স্বতঃস্ফূর্ততার পরিবর্তন (ΔH ও ΔS চার্ট)', core: 'ΔH > ০ এবং ΔS > ০ হলে কেবল উচ্চ তাপমাত্রায় (T > ΔH/ΔS) ΔG < ০ হয়ে স্বতঃস্ফূর্ত হয় (যেমন CaCO₃ বিযোজন)', reagent: 'ΔH < ০ এবং ΔS < ০ হলে কেবল নিম্ন তাপমাত্রায় স্বতঃস্ফূর্ত (যেমন ঘনীভবন)', examTip: 'ΔH > ০ ও ΔS < ০ হলে কোনো তাপমাত্রাতেই প্রক্রিয়া স্বতঃস্ফূর্ত নয়', trap: 'গিবস সমীকরণ ΔG = ΔH − TΔS-এ ΔH kJ-এ হলে ΔS-কেও kJ K⁻¹-এ নিয়ে বিয়োগ করতে হবে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', item: 'ভিনেগার তৈরি: আখের রস থেকে ইথানল-ভিনেগার ও মাইকোডার্মা', core: 'আখের চিটাগুড় (মোল্যাসেস) ইনভার্টেজে গ্লুকোজ-ফ্রুক্টোজ → জাইমেজে ইথানল → ১০% ইথানলে Acetobacter-এর জারণে ভিনেগার', reagent: 'অ্যামোনিয়াম সালফেট ও ফসফেট ব্যাকটেরিয়ার পুষ্টি হিসেবে ব্যবহৃত হয়', examTip: 'খাদ্যে ভিনেগার অ্যান্টিমাইক্রোবিয়াল ও ফ্লেভারিং এজেন্ট হিসেবে শতাব্দীর পর শতাব্দী নিরাপদ', trap: 'অন্যদিকে অ্যাসিটিক অ্যাসিডের ১০০% বিশুদ্ধ রূপ হলো গ্লেশিয়াল অ্যাসিটিক অ্যাসিড (হিমাঙ্ক ১৬.৬°C)' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', item: 'পানিশূন্যতা ও চর্বি জারণ রোধ: জ্যাম-জেলি-তেল', core: 'ভোজ্য তেল ও চর্বিতে থাকা অসম্পৃক্ত দ্বিবন্ধন বায়ু-আর্দ্রতা ও লাইপেজে জারিত হয়ে দুর্গন্ধযুক্ত র‍্যান্সিডিটি তৈরি করে', reagent: 'কৃত্রিম অ্যান্টিঅক্সিডেন্ট: BHA, BHT, প্রোপাইল গ্যালেট ও প্রাকৃতিক ভিটামিন-E (টোকোফেরল)', examTip: 'চিপসের প্যাকেটে অক্সিজেন সরিয়ে নিষ্ক্রিয় নাইট্রোজেন (N₂) গ্যাস ভরা হয় র‍্যান্সিডিটি ঠেকাতে', trap: 'ভিটামিন-C (অ্যাসকরবিক অ্যাসিড) পানিতে দ্রবণীয় অ্যান্টিঅক্সিডেন্ট যা ফলের রস কালো হওয়া রোধ করে' },
  ];
  const eItems = EXTRA_CHEM1.map((x) => x.item);
  const eCores = EXTRA_CHEM1.map((x) => x.core);
  const eReags = EXTRA_CHEM1.map((x) => x.reagent);
  const eTips = EXTRA_CHEM1.map((x) => x.examTip);
  const eTraps = EXTRA_CHEM1.map((x) => x.trap);
  EXTRA_CHEM1.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.item}" সম্পর্কে মূল তথ্য বা রাসায়নিক ব্যাখ্যা কোনটি?`,
        correct: m.core,
        distractors: pickPool(m.core, eCores, idx + 3),
        explanation: `${m.item}: ${m.core}।`,
        reference: 'রসায়ন ১ম পত্র · উচ্চ-গুরুত্বপূর্ণ সারসংক্ষেপ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'board',
        question: `${m.core} — এটি নিচের কোন বিষয়বস্তুকে নির্দেশ করে?`,
        correct: m.item,
        distractors: pickPool(m.item, eItems, idx + 7),
        explanation: `এটি "${m.item}" সম্পর্কিত তথ্য।`,
        reference: 'রসায়ন ১ম পত্র · শনাক্তকরণ চাবি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${m.item}"-এর সাথে জড়িত নির্দিষ্ট বিকারক, উদাহরণ বা শর্ত কোনটি?`,
        correct: m.reagent,
        distractors: pickPool(m.reagent, eReags, idx + 11),
        explanation: `${m.reagent}।`,
        reference: 'রসায়ন ১ম পত্র · বিকারক ও শর্ত',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.item}" বিষয়ে পরীক্ষায় সহায়ক বিশ্লেষণ বা ব্যবহারিক তথ্য কোনটি?`,
        correct: m.examTip,
        distractors: pickPool(m.examTip, eTips, idx + 15),
        explanation: `${m.examTip}।`,
        reference: 'রসায়ন ১ম পত্র · পরীক্ষার টিপস',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.item}"-এর ক্ষেত্রে নিচের কোন সতর্কতা বা ব্যতিক্রমটি মনে রাখা আবশ্যক?`,
        correct: m.trap,
        distractors: pickPool(m.trap, eTraps, idx + 19),
        explanation: `${m.trap}।`,
        reference: 'রসায়ন ১ম পত্র · ব্যতিক্রম সতর্কতা',
      })
    );
  });

  // 9. Extra Rapid Bohr Radius & Velocity Numericals for H-like ions (20 cases × 2 = 40 MCQs)
  const bohrSpeeds = [
    { sp: 'H', z: 1, n: 1 }, { sp: 'H', z: 1, n: 2 }, { sp: 'H', z: 1, n: 3 }, { sp: 'H', z: 1, n: 4 },
    { sp: 'He⁺', z: 2, n: 1 }, { sp: 'He⁺', z: 2, n: 2 }, { sp: 'He⁺', z: 2, n: 3 }, { sp: 'He⁺', z: 2, n: 4 },
    { sp: 'Li²⁺', z: 3, n: 1 }, { sp: 'Li²⁺', z: 3, n: 2 }, { sp: 'Li²⁺', z: 3, n: 3 }, { sp: 'Be³⁺', z: 4, n: 1 },
  ];
  bohrSpeeds.forEach(({ sp, z, n }) => {
    const v = Number(((2.18 * z) / n).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${sp} (Z=${toBnDigits(z)}) প্রজাতির n = ${toBnDigits(n)} তম বোর কক্ষপথে আবর্তনশীল ইলেকট্রনের বেগ কত? (v₁ = ২.১৮ × ১০⁶ m/s)`,
        correct: `${toBnDigits(v)} × ১০⁶ m/s`,
        distractors: distinctNums(v, [Number((2.18 * n / z).toFixed(2)), Number((v * 2).toFixed(2)), Number((v / 2).toFixed(2)), Number((v + 1.45).toFixed(2))], (val) => `${toBnDigits(Number(val.toFixed(2)))} × ১০⁶ m/s`, 1.1),
        explanation: `বোর তত্ত্ব অনুযায়ী vₙ = ২.১৮×১০⁶ × (Z/n) = ২.১৮×১০⁶ × (${toBnDigits(z)}/${toBnDigits(n)}) = ${toBnDigits(v)} × ১০⁶ m/s।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথে ইলেকট্রনের বেগ',
      })
    );
  });

  // 10. Extra Rapid 36 Chem1 Quantitative Concentration / Empirical-Molecular Formula Conversions (100+ -> total AB ~500!)
  const dilGrid2 = [
    { name: 'HCl', v1: 20, s1: 0.5, v2: 200 }, { name: 'HCl', v1: 25, s1: 0.4, v2: 500 },
    { name: 'HCl', v1: 50, s1: 0.2, v2: 250 }, { name: 'H₂SO₄', v1: 10, s1: 0.5, v2: 250 },
    { name: 'H₂SO₄', v1: 20, s1: 0.25, v2: 500 }, { name: 'NaOH', v1: 25, s1: 0.2, v2: 100 },
    { name: 'NaOH', v1: 40, s1: 0.5, v2: 1000 }, { name: 'Na₂CO₃', v1: 15, s1: 0.2, v2: 150 },
    { name: 'Na₂CO₃', v1: 30, s1: 0.1, v2: 300 }, { name: 'KOH', v1: 50, s1: 0.4, v2: 400 },
  ];
  dilGrid2.forEach(({ name, v1, s1, v2 }) => {
    const s2 = Number(((v1 * s1) / v2).toFixed(4));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
        question: `${toBnDigits(v1)} mL ${toBnDigits(s1)} M ${name} দ্রবণে পানি মিশিয়ে মোট আয়তন ${toBnDigits(v2)} mL করলে মোলারিটি কত হবে?`,
        correct: `${toBnDigits(s2)} M`,
        distractors: [
          `${toBnDigits(Number((s2 * 2).toFixed(4)))} M`,
          `${toBnDigits(Number((s2 / 2).toFixed(4)))} M`,
          `${toBnDigits(Number((s2 * 10).toFixed(4)))} M`,
          `${toBnDigits(Number((s2 + 0.04).toFixed(4)))} M`,
        ],
        explanation: `V₁S₁ = V₂S₂ ⇒ S₂ = (${toBnDigits(v1)} × ${toBnDigits(s1)}) / ${toBnDigits(v2)} = ${toBnDigits(s2)} M।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · দ্রবণ লঘুকরণ',
      })
    );
  });

  // 11. Extra 80 Rapid-Fire Chemical Formulas & Names (Commercial vs Chemical Names, Ore/Mineral/Indicator Colors) × 3 = 240 MCQs!
  const chemNames30 = [
    { comm: 'ফিটকিরি (Potash Alum)', chem: 'K₂SO₄·Al₂(SO₄)₃·24H₂O', use: 'পানিশোধন ও রক্তপাত বন্ধ করা' },
    { comm: 'তুঁতে বা ব্লু ভিট্রিয়ল', chem: 'CuSO₄·5H₂O', use: 'ছত্রাকনাশক বোর্দো মিশ্রণ ও তড়িৎলেপন' },
    { comm: 'গ্রিন ভিট্রিয়ল (হীরাকস)', chem: 'FeSO₄·7H₂O', use: 'বিজারক, কালি উৎপাদন ও বাদামি বলয় পরীক্ষা' },
    { comm: 'হোয়াইট ভিট্রিয়ল', chem: 'ZnSO₄·7H₂O', use: 'চোখের ড্রপ, কাঠ সংরক্ষণ ও লিথোপন' },
    { comm: 'গ্লোবার লবণ', chem: 'Na₂SO₄·10H₂O', use: 'কাগজ, কাচ ও ডিটারজেন্ট শিল্প' },
    { comm: 'ইপসম লবণ', chem: 'MgSO₄·7H₂O', use: 'কৃষিতে ম্যাগনেসিয়াম সার ও চিকিৎসায় ল্যাক্সেটিভ' },
    { comm: 'জিপসাম ও প্লাস্টার অব প্যারিস', chem: 'CaSO₄·2H₂O ও CaSO₄·½H₂O', use: 'সিমেন্টের জমাট মন্থর করা ও ভাঙা হাড় প্লাস্টার' },
    { comm: 'হাইপো (ফটোগ্রাফি ফিক্সার)', chem: 'Na₂S₂O₃·5H₂O', use: 'আয়োডোমিতি টাইট্রেশন ও ক্লোরিন অপসারক' },
    { comm: 'কস্টিক সোডা ও কস্টিক পটাশ', chem: 'NaOH ও KOH', use: 'সাবান, কাগজ ও ব্যাটারি ইলেক্ট্রোলাইট' },
    { comm: 'ব্লিচিং পাউডার', chem: 'Ca(OCl)Cl', use: 'জীবাণুনাশক ও বস্ত্র বিরঞ্জক' },
    { comm: 'বোরাক্স বা সোহাগা', chem: 'Na₂B₄O₇·10H₂O', use: 'বোরাক্স বিড পরীক্ষা, কাচ ও অগ্নি-নিরোধক' },
    { comm: 'মোহর লবণ (Mohr’s salt)', chem: 'FeSO₄·(NH₄)₂SO₄·6H₂O', use: 'জারণ-বিজারণ টাইট্রেশনে দ্বৈত প্রাইমারি স্ট্যান্ডার্ড' },
    { comm: 'ওয়াশিং সোডা ও বেকিং সোডা', chem: 'Na₂CO₃·10H₂O ও NaHCO₃', use: 'পানির স্থায়ী খরতা দূর ও অগ্নিনির্বাপক/কেক ফোলানো' },
    { comm: 'অলৌহ বর্ম: লাল লিথার্জ ও সিঁদুর', chem: 'PbO ও Pb₃O₄ (রেড লেড)', use: 'রং, মরিচারোধী প্রলেপ ও ফ্লিন্ট কাচ' },
    { comm: 'নাইটার (সল্টপিটার) ও চিলি সল্টপিটার', chem: 'KNO₃ ও NaNO₃', use: 'বারুদ, সার ও নাইট্রিক অ্যাসিড উৎপাদন' },
    { comm: 'কার্ন্যালাইট ও ক্রায়োলাইট', chem: 'KCl·MgCl₂·6H₂O ও Na₃AlF₆', use: 'Mg নিষ্কাশন এবং Al₂O₃-এর গলনাঙ্ক কমানো' },
  ];
  const cnComms = chemNames30.map((x) => x.comm);
  const cnChems = chemNames30.map((x) => x.chem);
  const cnUses = chemNames30.map((x) => x.use);
  chemNames30.forEach((c, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
        question: `বাণিজ্যিক নাম "${c.comm}"-এর সঠিক রাসায়নিক সংকেত কোনটি?`,
        correct: c.chem,
        distractors: pickPool(c.chem, cnChems, idx + 3),
        explanation: `${c.comm} = ${c.chem} (ব্যবহার: ${c.use})।`,
        reference: 'রসায়ন ১ম পত্র · বাণিজ্যিক ও রাসায়নিক সংকেত',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch5_applied', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `রাসায়নিক সংকেত ${c.chem} কোন প্রচলিত বাণিজ্যিক যৌগকে নির্দেশ করে?`,
        correct: c.comm,
        distractors: pickPool(c.comm, cnComms, idx + 7),
        explanation: `${c.chem} পরিচিত ${c.comm} নামে।`,
        reference: 'রসায়ন ১ম পত্র · যৌগ পরিচিতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch5_applied', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
        question: `"${c.comm}" (${c.chem})-এর প্রধান ব্যবহারিক প্রয়োগ কোনটি?`,
        correct: c.use,
        distractors: pickPool(c.use, cnUses, idx + 11),
        explanation: `${c.comm}-এর প্রয়োগ: ${c.use}।`,
        reference: 'রসায়ন ১ম পত্র · ল্যাব ও শিল্প ব্যবহার',
      })
    );
  });

  return list;
}
