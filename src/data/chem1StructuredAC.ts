import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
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

export function buildChem1StructuredAC(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sac_${String(seq++).padStart(4, '0')}`;

  // 1. Solubility Product Ksp 2D Grid: AB, AB2, A2B, AB3, A3B2 at different molar solubilities (8 salts × 5 solubilities × 2 = 80 MCQs)
  const kspSalts = [
    { salt: 'AgCl (AB ধরনের)', type: 'AB', coef: 1, exp: 2, expr: 'S²' },
    { salt: 'BaSO₄ (AB ধরনের)', type: 'AB', coef: 1, exp: 2, expr: 'S²' },
    { salt: 'PbCl₂ (AB₂ ধরনের)', type: 'AB2', coef: 4, exp: 3, expr: '4S³' },
    { salt: 'CaF₂ (AB₂ ধরনের)', type: 'AB2', coef: 4, exp: 3, expr: '4S³' },
    { salt: 'Ag₂CrO₄ (A₂B ধরনের)', type: 'A2B', coef: 4, exp: 3, expr: '4S³' },
    { salt: 'Fe(OH)₃ (AB₃ ধরনের)', type: 'AB3', coef: 27, exp: 4, expr: '27S⁴' },
    { salt: 'Al(OH)₃ (AB₃ ধরনের)', type: 'AB3', coef: 27, exp: 4, expr: '27S⁴' },
    { salt: 'Ca₃(PO₄)₂ (A₃B₂ ধরনের)', type: 'A3B2', coef: 108, exp: 5, expr: '108S⁵' },
  ];
  const exprPool = ['S²', '4S³', '27S⁴', '108S⁵', '2S²', '8S³', '16S⁴'];
  const sMolar = [
    { label: '১×১০⁻³ M', val: 1e-3, expNum: -3 },
    { label: '২×১০⁻³ M', val: 2e-3, expNum: -3 },
    { label: '১×১০⁻⁴ M', val: 1e-4, expNum: -4 },
    { label: '২×১০⁻⁴ M', val: 2e-4, expNum: -4 },
    { label: '১×১০⁻⁵ M', val: 1e-5, expNum: -5 },
  ];
  kspSalts.forEach(({ salt, coef, exp, expr }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${salt} স্বল্প দ্রবণীয় লবণের মোলার দ্রাব্যতা S হলে দ্রাব্যতা গুণফল (Ksp)-এর গাণিতিক রাশি কোনটি?`,
        correct: expr,
        distractors: pickPool(expr, exprPool, idx + 1),
        explanation: `${salt} আয়নিক সাম্যে Ksp = ${expr}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · দ্রাব্যতা গুণফল',
      })
    );
    sMolar.forEach(({ label, val }) => {
      const ksp = coef * Math.pow(val, exp);
      const sciStr = ksp.toExponential(2).replace('e', ' × ১০^');
      const bnAns = toBnDigits(sciStr);
      const w1 = toBnDigits((coef * Math.pow(val, exp - 1)).toExponential(2).replace('e', ' × ১০^'));
      const w2 = toBnDigits((Math.pow(val, exp)).toExponential(2).replace('e', ' × ১০^'));
      const w3 = toBnDigits((coef * 2 * Math.pow(val, exp)).toExponential(2).replace('e', ' × ১০^'));
      const w4 = toBnDigits((coef * Math.pow(val, exp + 1)).toExponential(2).replace('e', ' × ১০^'));
      const w5 = toBnDigits(((coef + 5) * Math.pow(val, exp)).toExponential(2).replace('e', ' × ১০^'));
      const pool = [w1, w2, w3, w4, w5].filter((x) => x !== bnAns);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${salt}-এর সম্পৃক্ত দ্রবণে মোলার দ্রাব্যতা S = ${label} হলে উক্ত তাপমাত্রায় এর Ksp কত?`,
          correct: bnAns,
          distractors: pool.slice(0, 4),
          explanation: `Ksp = ${expr} সূত্রানুসারে S = ${label} বসালে Ksp ≈ ${bnAns} পাওয়া যায়।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · Ksp গাণিতিক হিসাব',
        })
      );
    });
  });

  // 2. Quantum Number Nodes & Orbital Capacity Grid (n=1..6, l=0..3) (45 MCQs)
  const orbitals = [
    { orb: '1s', n: 1, l: 0 }, { orb: '2s', n: 2, l: 0 }, { orb: '2p', n: 2, l: 1 },
    { orb: '3s', n: 3, l: 0 }, { orb: '3p', n: 3, l: 1 }, { orb: '3d', n: 3, l: 2 },
    { orb: '4s', n: 4, l: 0 }, { orb: '4p', n: 4, l: 1 }, { orb: '4d', n: 4, l: 2 },
    { orb: '4f', n: 4, l: 3 }, { orb: '5s', n: 5, l: 0 }, { orb: '5p', n: 5, l: 1 },
    { orb: '5d', n: 5, l: 2 }, { orb: '5f', n: 5, l: 3 }, { orb: '6s', n: 6, l: 0 },
  ];
  orbitals.forEach(({ orb, n, l }) => {
    const radial = n - l - 1;
    const total = n - 1;
    const nPlusL = n + l;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${orb} অরবিটালের রেডিয়াল নোড (Radial nodes = n − l − 1) এবং মোট নোডের (n − 1) সংখ্যা যথাক্রমে কতটি?`,
        correct: `${toBnDigits(radial)}টি ও ${toBnDigits(total)}টি`,
        distractors: [
          `${toBnDigits(l)}টি ও ${toBnDigits(n)}টি`,
          `${toBnDigits(radial + 1)}টি ও ${toBnDigits(total + 1)}টি`,
          `${toBnDigits(total)}টি ও ${toBnDigits(radial + l)}টি`,
          `${toBnDigits(radial + 2)}টি ও ${toBnDigits(total + 2)}টি`,
          `${toBnDigits(n)}টি ও ${toBnDigits(radial + 1)}টি`,
          `${toBnDigits(Math.max(0, radial - 1))}টি ও ${toBnDigits(n)}টি`,
        ].filter((x, i, a) => x !== `${toBnDigits(radial)}টি ও ${toBnDigits(total)}টি` && a.indexOf(x) === i).slice(0, 4),
        explanation: `${orb} এর জন্য n=${toBnDigits(n)}, l=${toBnDigits(l)}; তাই রেডিয়াল নোড = n − l − ১ = ${toBnDigits(radial)} এবং মোট নোড = n − ১ = ${toBnDigits(total)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · অরবিটাল নোড',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `আউফবাউ নীতি অনুযায়ী ${orb} অরবিটালের (n + l) মান ও কৌণিক নোডের (l) সংখ্যা কত?`,
        correct: `(${toBnDigits(nPlusL)}, ${toBnDigits(l)})`,
        distractors: distinctNums(nPlusL, [nPlusL + 1, nPlusL - 1, nPlusL + 2, n], (k) => `(${toBnDigits(k)}, ${toBnDigits((l + 1) % 4)})`, 1),
        explanation: `${orb} অরবিটালে n = ${toBnDigits(n)} ও l = ${toBnDigits(l)} হওয়ায় (n + l) = ${toBnDigits(nPlusL)} এবং কৌণিক নোড l = ${toBnDigits(l)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আউফবাউ ও কোয়ান্টাম সংখ্যা',
      })
    );
  });

  // 3. Kp = Kc(RT)^Δn Multi-Temperature Grid (10 reactions × 4 temps = 40 + Δn conceptual 10 = 50 MCQs)
  const kpRxns = [
    { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dn: -2, rel: 'Kp < Kc' },
    { eq: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dn: -1, rel: 'Kp < Kc' },
    { eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dn: 1, rel: 'Kp > Kc' },
    { eq: 'N₂O₄(g) ⇌ 2NO₂(g)', dn: 1, rel: 'Kp > Kc' },
    { eq: 'H₂(g) + I₂(g) ⇌ 2HI(g)', dn: 0, rel: 'Kp = Kc' },
    { eq: 'N₂(g) + O₂(g) ⇌ 2NO(g)', dn: 0, rel: 'Kp = Kc' },
    { eq: 'CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)', dn: 2, rel: 'Kp > Kc' },
    { eq: '2NH₃(g) ⇌ N₂(g) + 3H₂(g)', dn: 2, rel: 'Kp > Kc' },
    { eq: '2NO(g) + O₂(g) ⇌ 2NO₂(g)', dn: -1, rel: 'Kp < Kc' },
    { eq: 'CO(g) + 2H₂(g) ⇌ CH₃OH(g)', dn: -2, rel: 'Kp < Kc' },
  ];
  const kpTemps = [
    { tc: 27, tk: 300, kc: 0.5 },
    { tc: 127, tk: 400, kc: 2.0 },
    { tc: 227, tk: 500, kc: 4.0 },
    { tc: 327, tk: 600, kc: 1.5 },
  ];
  kpRxns.forEach(({ eq, dn, rel }) => {
    const unit = dn === 0 ? 'এককবিহীন' : dn > 0 ? `(atm)^${toBnDigits(dn)}` : `(atm)^${toBnDigits(dn)}`;
    const relPool = ['Kp = Kc', 'Kp > Kc', 'Kp < Kc', 'Kp = 1 / Kc', 'Kp = Kc²'];
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${eq} গ্যাসীয় সাম্য বিক্রিয়ায় Δn ও Kp-Kc সম্পর্ক কী?`,
        correct: `Δn = ${toBnDigits(dn)} এবং ${rel} (${unit})`,
        distractors: relPool.filter((r) => r !== rel).slice(0, 4).map((r) => `Δn = ${toBnDigits(dn === 0 ? 1 : -dn)} এবং ${r}`),
        explanation: `Δn = উৎপাদ গ্যাস মোল − বিক্রিয়ক গ্যাস মোল = ${toBnDigits(dn)}; Kp = Kc(RT)^Δn অনুযায়ী ${rel}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · Kp ও Kc সম্পর্ক',
      })
    );
    kpTemps.forEach(({ tc, tk, kc }) => {
      const kp = Number((kc * Math.pow(0.0821 * tk, dn)).toFixed(3));
      const kpDisplay = kp >= 10 ? Number(kp.toFixed(1)) : kp >= 1 ? Number(kp.toFixed(2)) : Number(kp.toFixed(4));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(tc)} °C (${toBnDigits(tk)} K) তাপমাত্রায় ${eq} বিক্রিয়ার Kc = ${toBnDigits(kc)} হলে Kp-এর মান প্রায় কত? (R = ০.০৮২১ L·atm/mol·K)`,
          correct: `${toBnDigits(kpDisplay)}`,
          distractors: distinctNums(kpDisplay, [Number((kpDisplay * 2).toFixed(4)), Number((kpDisplay / 2).toFixed(4)), Number((kc * 0.0821 * tk).toFixed(2)), Number((kpDisplay + 1.5).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))}`, 1.4),
          explanation: `Kp = Kc(RT)^Δn = ${toBnDigits(kc)} × (০.০৮২১ × ${toBnDigits(tk)})^${toBnDigits(dn)} ≈ ${toBnDigits(kpDisplay)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · Kp গাণিতিক সমস্যা',
        })
      );
    });
  });

  // 4. Buffer Solution Henderson-Hasselbalch 2D Grid (8 buffers × 5 salt/acid ratios = 40 × 2 = 80 MCQs)
  const buffers = [
    { name: 'অ্যাসিটিক অ্যাসিড + সোডিয়াম অ্যাসিটেট (CH₃COOH/CH₃COONa)', pka: 4.76, kind: 'acid' },
    { name: 'ফর্মিক অ্যাসিড + সোডিয়াম ফর্মেট (HCOOH/HCOONa)', pka: 3.74, kind: 'acid' },
    { name: 'প্রোপানোয়িক অ্যাসিড + সোডিয়াম প্রোপানোয়েট', pka: 4.87, kind: 'acid' },
    { name: 'কার্বনিক অ্যাসিড + বাইকার্বনেট রক্ত বাফার (H₂CO₃/HCO₃⁻)', pka: 6.1, kind: 'acid' },
    { name: 'ডাইহাইড্রোজেন ফসফেট বাফার (H₂PO₄⁻/HPO₄²⁻)', pka: 7.21, kind: 'acid' },
    { name: 'অ্যামোনিয়াম হাইড্রোক্সাইড + অ্যামোনিয়াম ক্লোরাইড (NH₄OH/NH₄Cl)', pka: 4.74, kind: 'base' },
    { name: 'পাইরিডিন + পাইরিডিনিয়াম ক্লোরাইড (C₅H₅N/C₅H₅NHCl)', pka: 8.77, kind: 'base' },
    { name: 'হাইপোক্লোরাস অ্যাসিড + সোডিয়াম হাইপোক্লোরাইট (HOCl/NaOCl)', pka: 7.52, kind: 'acid' },
  ];
  const ratios = [
    { label: '১ : ১০ (লবণ ১০ ভাগ ও অ্যাসিড/ক্ষার ১ ভাগ)', logR: 1 },
    { label: '১ : ১ (সমমোলার লবণ ও অ্যাসিড/ক্ষার)', logR: 0 },
    { label: '১০ : ১ (অ্যাসিড/ক্ষার ১০ ভাগ ও লবণ ১ ভাগ)', logR: -1 },
    { label: '১ : ২ (লবণ ২ ভাগ ও অ্যাসিড/ক্ষার ১ ভাগ)', logR: 0.301 },
    { label: '২ : ১ (অ্যাসিড/ক্ষার ২ ভাগ ও লবণ ১ ভাগ)', logR: -0.301 },
  ];
  buffers.forEach(({ name, pka, kind }) => {
    ratios.forEach(({ label, logR }) => {
      const ph = kind === 'acid'
        ? Number((pka + logR).toFixed(2))
        : Number((14 - (pka + logR)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${name} বাফার দ্রবণে ${kind === 'acid' ? 'অ্যাসিড ও লবণের' : 'ক্ষার ও লবণের'} মোলার ঘনমাত্রার অনুপাত ${label} হলে বাফার দ্রবণটির pH কত? (pK${kind === 'acid' ? 'a' : 'b'} = ${toBnDigits(pka)})`,
          correct: `${toBnDigits(ph)}`,
          distractors: distinctNums(ph, [Number((ph + 1).toFixed(2)), Number((ph - 1).toFixed(2)), Number((14 - ph).toFixed(2)), Number((ph + 0.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 0.7),
          explanation: kind === 'acid'
            ? `pH = pKa + log([লবণ]/[অ্যাসিড]) = ${toBnDigits(pka)} + (${toBnDigits(logR)}) = ${toBnDigits(ph)}।`
            : `pOH = pKb + log([লবণ]/[ক্ষার]) = ${toBnDigits(Number((pka + logR).toFixed(2)))}; তাই pH = ১৪ − pOH = ${toBnDigits(ph)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বাফার দ্রবণের pH',
        })
      );
    });
  });

  // 5. High-Yield Hybridization, Bond Angle, Lone Pairs & Geometry Matrix (24 molecules × 3 angles = 72 MCQs)
  const hybridTable: Array<{ mol: string; hyb: string; angle: string; geom: string; lp: string }> = [
    { mol: 'CH₄', hyb: 'sp³', angle: '১০৯.৫°', geom: 'চতুস্তলকীয় (Tetrahedral)', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'NH₃', hyb: 'sp³', angle: '১০৭°', geom: 'ত্রিকোণাকার পিরামিডীয়', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'H₂O', hyb: 'sp³', angle: '১০৪.৫°', geom: 'V-আকৃতি / কৌণিক', lp: '২টি নিঃসঙ্গ জোড়' },
    { mol: 'H₂S', hyb: 'অসংকরিত বিশুদ্ধ p', angle: '৯২.১°', geom: 'কৌণিক (V-আকৃতি)', lp: '২টি নিঃসঙ্গ জোড়' },
    { mol: 'PH₃', hyb: 'অসংকরিত বিশুদ্ধ p', angle: '৯৩.৫°', geom: 'পিরামিডীয়', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'BF₃', hyb: 'sp²', angle: '১২০°', geom: 'সমতলীয় ত্রিভুজাকার', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'BCl₃', hyb: 'sp²', angle: '১২০°', geom: 'সমতলীয় ত্রিভুজাকার', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'BeCl₂ (গ্যাসীয়)', hyb: 'sp', angle: '১৮০°', geom: 'সরলরৈখিক (Linear)', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'CO₂', hyb: 'sp', angle: '১৮০°', geom: 'সরলরৈখিক (Linear)', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'C₂H₂ (ইথাইন)', hyb: 'sp', angle: '১৮০°', geom: 'সরলরৈখিক (Linear)', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'C₂H₄ (ইথিন)', hyb: 'sp²', angle: '১২০°', geom: 'সমতলীয় ত্রিভুজাকার', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'PCl₅ (গ্যাসীয়)', hyb: 'sp³d', angle: '৯০° ও ১২০°', geom: 'ত্রিকোণীয় দ্বি-পিরামিডীয়', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₄', hyb: 'sp³d', angle: '৮৯° ও ১০২°', geom: 'ঢেঁকি বা See-saw আকৃতি', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'ClF₃', hyb: 'sp³d', angle: '৮৭.৫°', geom: 'T-আকৃতি (T-shaped)', lp: '২টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₂', hyb: 'sp³d', angle: '১৮০°', geom: 'সরলরৈখিক (Linear)', lp: '৩টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₆', hyb: 'sp³d²', angle: '৯০°', geom: 'অষ্টতলকীয় (Octahedral)', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'BrF₅', hyb: 'sp³d²', angle: '৮৪.৮°', geom: 'বর্গাকার পিরামিডীয়', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₄', hyb: 'sp³d²', angle: '৯০°', geom: 'বর্গাকার সমতলীয় (Square planar)', lp: '২টি নিঃসঙ্গ জোড়' },
    { mol: 'IF₇', hyb: 'sp³d³', angle: '৭২° ও ৯০°', geom: 'পঞ্চভুজীয় দ্বি-পিরামিডীয়', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'SO₂', hyb: 'sp²', angle: '১১৯.৫°', geom: 'কৌণিক (Bent)', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'SO₃', hyb: 'sp²', angle: '১২০°', geom: 'সমতলীয় ত্রিভুজাকার', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'NH₄⁺ আয়ন', hyb: 'sp³', angle: '১০৯.৫°', geom: 'সুষম চতুস্তলকীয়', lp: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'H₃O⁺ আয়ন', hyb: 'sp³', angle: '১০৭°', geom: 'ত্রিকোণীয় পিরামিডীয়', lp: '১টি নিঃসঙ্গ জোড়' },
    { mol: '[Cu(NH₃)₄]²⁺', hyb: 'dsp²', angle: '৯০°', geom: 'বর্গাকার সমতলীয়', lp: '০টি নিঃসঙ্গ জোড়' },
  ];
  const hybPool = hybridTable.map((h) => h.hyb);
  const anglePool = hybridTable.map((h) => h.angle);
  const geomPool = hybridTable.map((h) => h.geom);
  hybridTable.forEach(({ mol, hyb, angle, geom, lp }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${mol} অণু/আয়নের কেন্দ্রীয় পরমাণুর সংকরায়ন কী ধরনের?`,
        correct: hyb,
        distractors: pickPool(hyb, hybPool, idx + 3),
        explanation: `${mol}-এ কেন্দ্রীয় পরমাণুর সংকরায়ন ${hyb} (${lp}) এবং জ্যামিতিক আকৃতি ${geom}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অরবিটাল সংকরায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${mol}-এর বন্ধন কোণের (Bond angle) মান কত?`,
        correct: angle,
        distractors: pickPool(angle, anglePool, idx + 7),
        explanation: `${mol}-এ ${hyb} সংকরায়ন ও ${lp}-এর বিকর্ষণের কারণে বন্ধন কোণ ${angle} হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · VSEPR ও বন্ধন কোণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${mol} অণু বা আয়নের ত্রি-মাত্রিক জ্যামিতিক আকৃতি কোনটি?`,
        correct: geom,
        distractors: pickPool(geom, geomPool, idx + 11),
        explanation: `${mol} (${hyb}, ${lp}) অণুর আকৃতি হলো ${geom}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক জ্যামিতি',
      })
    );
  });

  // 6. Qualitative Ion Identification, Flame Test & Applied Chemistry Matrix (30 concepts × 4 = 120 MCQs)
  const ionAndApplied: Array<{
    ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';
    vl: 'ph_buffer' | 'hybridization';
    topic: string;
    reagent: string;
    result: string;
    fact: string;
  }> = [
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'NH₄⁺ আয়ন শনাক্তকরণ (নেসলার পরীক্ষা)', reagent: 'নেসলার বিকারক (ক্ষারীয় K₂[HgI₄])', result: 'বাদামি অধঃক্ষেপ / লালচে-বাদামি বর্ণ', fact: 'অ্যামোনিয়াম আয়নের সাথে অ্যামিডোমারকিউরিক আয়োডাইডের বাদামি অধঃক্ষেপ তৈরি হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Na⁺ আয়ন শনাক্তকরণ (আর্দ্র পরীক্ষা)', reagent: 'পটাশিয়াম পাইরোঅ্যান্টিমোনেট (K₂H₂Sb₂O₇)', result: 'সাদা দানাদার অধঃক্ষেপ (Na₂H₂Sb₂O₇)', fact: 'শিখা পরীক্ষায় Na⁺ সোনালি হলুদ বর্ণ দেয় ও সিলভার-সাদা লবণ তৈরি করে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Cu²⁺ আয়ন শনাক্তকরণ (অতিরিক্ত NH₄OH সহ)', reagent: 'পটাশিয়াম ফেরোসায়ানাইড K₄[Fe(CN)₆]', result: 'লালচে-বাদামি অধঃক্ষেপ Cu₂[Fe(CN)₆]', fact: 'অতিরিক্ত NH₄OH দিলে গাঢ় নীল [Cu(NH₃)₄]²⁺ জটিল আয়ন গঠিত হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Fe³⁺ আয়ন শনাক্তকরণ', reagent: 'অ্যামোনিয়াম থায়োসায়ানেট (NH₄SCN)', result: 'রক্তলাল বর্ণ [Fe(SCN)(H₂O)₅]²⁺', fact: 'K₄[Fe(CN)₆] সহ দিলে প্রুশিয়ান ব্লু গাঢ় নীল অধঃক্ষেপ উৎপন্ন হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Fe²⁺ আয়ন শনাক্তকরণ', reagent: 'পটাশিয়াম ফেরিসায়ানাইড K₃[Fe(CN)₆]', result: 'টার্নবুলস ব্লু গাঢ় নীল অধঃক্ষেপ', fact: 'Fe²⁺ আয়ন নাইট্রেট মূলকের বলয় পরীক্ষায় অংশগ্রহণ করে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'NO₃⁻ মূলক শনাক্তকরণ (বলয় পরীক্ষা)', reagent: 'সদ্য প্রস্তুত FeSO₄ ও গাঢ় H₂SO₄', result: 'সংযোগস্থলে বাদামি বলয় [Fe(H₂O)₅(NO)]SO₄', fact: 'তাপ দিলে বা ঝাঁকালে বাদামি বলয়টি ভেঙে যায়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'SO₄²⁻ মূলক শনাক্তকরণ', reagent: 'বেরিয়াম ক্লোরাইড (BaCl₂) ও লঘু HCl', result: 'গাঢ় HCl বা HNO₃-এ অদ্রবণীয় সাদা BaSO₄ অধঃক্ষেপ', fact: 'কার্বনেট বা সালফাইটের অধঃক্ষেপ অ্যাসিডে দ্রবীভূত হয়, কিন্তু BaSO₄ হয় না' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Cl⁻ মূলক শনাক্তকরণ', reagent: 'সিলভার নাইট্রেট (AgNO₃) দ্রবণ', result: 'দধির ন্যায় সাদা AgCl অধঃক্ষেপ (NH₄OH-এ দ্রবণীয়)', fact: 'Br⁻ হালকা হলুদ ও I⁻ গাঢ় হলুদ অধঃক্ষেপ দেয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Li⁺ আয়নের শিখা পরীক্ষা', reagent: 'গাঢ় HCl ও প্লাটিনাম তার (অনুজ্জ্বল শিখা)', result: 'উজ্জ্বল লাল বা ক্রিমসন লাল বর্ণ', fact: 'Li⁺-এর আকার ক্ষুদ্র হওয়ায় ইলেকট্রন ধাপান্তর লাল আলোক অঞ্চলে ঘটে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'K⁺ আয়নের শিখা পরীক্ষা', reagent: 'ক্লোরাইড লবণ ও কোবাল্ট নীল কাচ', result: 'বেগুনি (লিলাক) ও কোবাল্ট কাচে গোলাপি বর্ণ', fact: 'Na⁺-এর সোনালি হলুদ রঙ আড়াল করতে কোবাল্ট নীল কাচ ব্যবহার করা হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Ca²⁺ আয়নের শিখা পরীক্ষা', reagent: 'গাঢ় HCl সিক্ত লবণ ও বুনসেন শিখা', result: 'ইটের ন্যায় লাল (Brick red) বর্ণ', fact: 'অ্যামোনিয়াম অক্সালেট দ্রবণে Ca²⁺ সাদা CaC₂O₄ অধঃক্ষেপ দেয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'Ba²⁺ আয়নের শিখা পরীক্ষা', reagent: 'গাঢ় HCl সিক্ত বেরিয়াম লবণ', result: 'হলুদাভ সবুজ বা আপেল সবুজ বর্ণ', fact: 'K₂CrO₄ বিকারকের সাথে Ba²⁺ হলুদ BaCrO₄ অধঃক্ষেপ দেয়' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'সালফিউরিক ও সোডিয়াম হাইড্রোক্সাইডের নিরাপদ লঘুকরণ', reagent: 'ড্রপ-বাই-ড্রপ পদ্ধতিতে পানিতে অ্যাসিড যোগ', result: 'তাপোৎপাদী স্প্ল্যাশ ও দুর্ঘটনা প্রতিরোধ', fact: 'কখনই গাঢ় অ্যাসিডে পানি যোগ করা উচিত নয় কারণ বিপুল বাষ্প চাপে অ্যাসিড ছিটকে পড়ে' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'ফেনল ও গাঢ় অ্যাসিড চোখে বা ত্বকে লাগলে করণীয়', reagent: 'প্রচুর প্রবাহমান পানি ও ৫% NaHCO₃ দ্রবণ', result: 'দ্রুত প্রশমন ও টিস্যু ক্ষয় রোধ', fact: 'চোখে ক্ষার পড়লে বরিক অ্যাসিড দ্রবণ ও অ্যাসিড পড়লে NaHCO₃ ব্যবহৃত হয়' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'প্রাইমারি স্ট্যান্ডার্ড পদার্থ নির্বাচন', reagent: 'অনার্দ্র Na₂CO₃, K₂Cr₂O₇ ও অক্সালিক অ্যাসিড', result: 'দীর্ঘদিন ঘনমাত্রা অপরিবর্তিত থাকে', fact: 'KMnO₄, HCl, H₂SO₄ ও NaOH হলো সেকেন্ডারি স্ট্যান্ডার্ড পদার্থ' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'মল্ট ভিনেগার ও কুইক ভিনেগার প্রস্তুতি', reagent: 'ইথানল জারণ ও Acetobacter xylinum ব্যাকটেরিয়া', result: '৬%–১০% অ্যাসিটিক অ্যাসিডের জলীয় দ্রবণ', fact: 'ডায়াস্টেজ স্টার্চকে মল্টোজে এবং মল্টেজ গ্লুকোজে রূপান্তরিত করে; মাইকোডার্মা অ্যাসিটি জারণ ঘটায়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'সর্বাধিক অনুমোদিত প্রিজারভেটিভ সোডিয়াম বেনজোয়েট', reagent: '০.১%–০.২% সোডিয়াম বেনজোয়েট (pH < ৪.৫)', result: 'অম্লীয় ফল, জুস ও জ্যামে ইস্ট-মোল্ড দমন', fact: 'নিরপেক্ষ মাধ্যমে সোডিয়াম বেনজোয়েট কার্যকর নয়, সক্রিয় রূপ হলো বেনজয়িক অ্যাসিড' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'কৃত্রিম অ্যান্টিঅক্সিডেন্ট BHA ও BHT', reagent: 'বিউটাইলেটেড হাইড্রোক্সি অ্যানিসল ও টলুইন', result: 'চর্বি ও ভোজ্য তেলের জারণ (Rancidity) রোধ', fact: 'মুক্ত মূলক (Free radical) শোষণ করে লিপিড পারঅক্সিডেশন শৃঙ্খল বিক্রিয়া থামায়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'মাখন ও দুধের কলয়েড প্রকৃতি', reagent: 'দুধ (তেল-পানিতে ইমালশন) বনাম মাখন (পানি-তেলে)', result: 'দুধে কেসিন প্রোটিন ইমালসিফায়ার হিসেবে কাজ করে', fact: 'গরুর দুধে প্রায় ৮৭.২% পানি, ৪.৮% ল্যাকটোজ, ৩.৮% চর্বি ও ৩.৪% প্রোটিন থাকে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'রুটি ও কেক তৈরিতে অ্যান্টি-ফাঙ্গাল প্রিজারভেটিভ', reagent: 'ক্যালসিয়াম ও সোডিয়াম প্রোপিওনেট', result: 'বেকারি পণ্যে ছত্রাক ও মোল্ড বৃদ্ধি রোধ', fact: 'নাইট্রেট/নাইট্রাইট প্রক্রিয়াজাত মাংসে Clostridium botulinum রোধে ব্যবহৃত হয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'টয়লেট্রিজ ও মেহেদির রঞ্জক যৌগ', reagent: 'লাউসোন (Lawsone: 2-hydroxy-1,4-naphthoquinone)', result: 'ত্বক ও চুলের কেরাটিন প্রোটিনে লালচে-কমলা রঙ', fact: 'গোল্ডক্রিমে ল্যানোলিন, মৌমাছির মোম, বোরাক্স ও তরল প্যারাফিন ব্যবহৃত হয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'বেবি পাউডার ও প্রসাধনীর মূল উপাদান', reagent: 'ট্যাল্ক Mg₃Si₄O₁₀(OH)₂ ও Zn-স্টিয়ারেট', result: 'ত্বকের আর্দ্রতা শোষণ ও ঘর্ষণ হ্রাস', fact: 'আফটার-শেভ লোশনে অ্যালকোহল, গ্লিসারিন, মেনথল ও বেনজয়িক অ্যাসিড থাকে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'লিপস্টিক ও নেইল পলিশের প্রধান দ্রাবক-মোম', reagent: 'ক্যাস্টর অয়েল-কার্নাউবা মোম এবং ইথাইল অ্যাসিটেট', result: 'উজ্জ্বল প্রলেপ ও দ্রুত শুষ্কতা', fact: 'নেইল পলিশ রিমুভারে প্রধানত অ্যাসিটোন বা ইথাইল অ্যাসিটেট থাকে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'ডিটারজেন্ট বনাম সাবানের খরা পানিতে আচরণ', reagent: 'সোডিয়াম লরাইল সালফেট (খরা পানিতেও কার্যকর)', result: 'Ca²⁺ ও Mg²⁺ আয়নের সাথে অদ্রবণীয় গাদ তৈরি করে না', fact: 'সাবানে ক্ষার থাকলে NaOH ও গ্লিসারিন থাকে; গ্লিসারিন স্বচ্ছ সাবানে ব্যবহৃত হয়' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', topic: 'হেবার-বশ পদ্ধতিতে অ্যামোনিয়া সংশ্লেষণ', reagent: 'Fe প্রভাবক ও K₂O/Al₂O₃ সহায়ক (৪৫০–৫৫০ °C, ২০০ atm)', result: 'N₂ + 3H₂ ⇌ 2NH₃ + ৯২.৪ kJ/mol', fact: 'তাপোৎপাদী ও আয়তন সংকোচনশীল হওয়ায় উচ্চ চাপ ও মাঝারি-নিম্ন তাপমাত্রা অনুকূল' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', topic: 'স্পর্শ পদ্ধতিতে (Contact process) H₂SO₄ উৎপাদন', reagent: 'V₂O₅ প্রভাবক (৪৫০ °C ও ১.৭ atm চাপ)', result: '2SO₂ + O₂ ⇌ 2SO₃ (ΔH = −১৯৭ kJ)', fact: 'SO₃-কে ৯৮% H₂SO₄-এ শোষণ করে ওলিয়াম (H₂S₂O₇) তৈরি করা হয়' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: 'হ্যালোজেনসমূহের ইলেকট্রন আসক্তির সঠিক ক্রম', reagent: 'আণবিক আকার ও 2p অরবিটালের ইলেকট্রন-ইলেকট্রন বিকর্ষণ', result: 'Cl > F > Br > I (সর্বোচ্চ ক্লোরিন)', fact: 'পর্যায় সারণির সর্বাধিক তড়িৎ ঋণাত্মক মৌল F (৪.০), কিন্তু ইলেকট্রন আসক্তি Cl-এর বেশি' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: '২য় পর্যায়ের মৌলগুলোর প্রথম আয়নিকরণ শক্তির ক্রম', reagent: 'অর্ধপূর্ণ ও পূর্ণ অরবিটালের অতিরিক্ত স্থায়িত্ব', result: 'Be > B এবং N > O (ব্যতিক্রমী স্থিতিশীলতা)', fact: 'নাইট্রোজেনের 2p³ অর্ধপূর্ণ হওয়ায় এর আয়নিকরণ শক্তি অক্সিজেনের (2p⁴) চেয়ে বেশি' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: 'ক্ষার ধাতু ও হ্যালোজেন লবণে ফাজানের নীতি', reagent: 'ক্যাটায়নের উচ্চ চার্জ ঘনত্ব ও অ্যানায়নের বৃহৎ আকার', result: 'উচ্চ পোলারায়ন তথা অধিক সমযোজী প্রকৃতি', fact: 'AgI-এর সমযোজী চরিত্র ও রঙিন হওয়ার প্রবণতা AgCl অপেক্ষা অনেক বেশি' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', topic: 'অন্তঃআণবিক বনাম আন্তঃআণবিক হাইড্রোজেন বন্ধন', reagent: 'অর্থো-নাইট্রোফেনল বনাম প্যারা-নাইট্রোফেনল', result: 'অর্থো সমাণুতে অন্তঃআণবিক H-বন্ধন থাকায় স্ফুটনাঙ্ক কম', fact: 'একই কারণে অর্থো-নাইট্রোফেনল স্টিম পাতনযোগ্য, কিন্তু প্যারা-নাইট্রোফেনল নয়' },
  ];
  const reagentPool = ionAndApplied.map((x) => x.reagent);
  const resultPool = ionAndApplied.map((x) => x.result);
  const topicPool = ionAndApplied.map((x) => x.topic);
  ionAndApplied.forEach(({ ch, vl, topic, reagent, result, fact }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}" পরীক্ষায় বা প্রক্রিয়ায় ব্যবহৃত মূল বিকারক বা শর্ত কোনটি?`,
        correct: reagent,
        distractors: pickPool(reagent, reagentPool, idx + 2),
        explanation: `${topic}: ${reagent} প্রয়োগে ${result} দেখা যায়। ${fact}।`,
        reference: 'রসায়ন ১ম পত্র · বিকারক ও প্রয়োগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}"-এর ক্ষেত্রে ${reagent} ব্যবহারে প্রধান পর্যবেক্ষণ বা ফলাফল কোনটি?`,
        correct: result,
        distractors: pickPool(result, resultPool, idx + 5),
        explanation: `${reagent} প্রয়োগ করলে ${result} পাওয়া যায়; ${fact}।`,
        reference: 'রসায়ন ১ম পত্র · পরীক্ষামূলক পর্যবেক্ষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `${fact} — এটি নিচের কোন বিষয় বা পরীক্ষার সাথে সরাসরি সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, topicPool, idx + 9),
        explanation: `${topic}-এ ${reagent} দ্বারা ${result} তৈরি হয়।`,
        reference: 'রসায়ন ১ম পত্র · উচ্চতর প্রাসঙ্গিক তথ্য',
      })
    );
  });

  // 7. Standard Enthalpy & Bond Energy / Hess Law Numericals (25 calculations)
  const thermoCases = [
    { label: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', ans: -890, unit: 'kJ/mol', note: 'মিথেনের প্রমাণ দহন এনথালপি' },
    { label: 'C₂H₆(g) + 3.5O₂(g) → 2CO₂(g) + 3H₂O(l)', ans: -1560, unit: 'kJ/mol', note: 'ইথেনের প্রমাণ দহন এনথালপি' },
    { label: 'C(s) + O₂(g) → CO₂(g)', ans: -393.5, unit: 'kJ/mol', note: 'কার্বনের প্রমাণ দহন / CO₂-এর গঠন এনথালপি' },
    { label: 'H₂(g) + ½O₂(g) → H₂O(l)', ans: -285.8, unit: 'kJ/mol', note: 'তরল পানির প্রমাণ গঠন এনথালপি' },
    { label: 'তীব্র অ্যাসিড + তীব্র ক্ষার (HCl + NaOH)', ans: -57.34, unit: 'kJ/mol', note: 'ধ্রুব প্রশমন এনথালপি (২৫ °C)' },
    { label: 'মৃদু অ্যাসিড + তীব্র ক্ষার (CH₃COOH + NaOH)', ans: -55.2, unit: 'kJ/mol', note: 'আয়নিকরণে তাপ ব্যয় হওয়ায় মান কিছুটা কম' },
    { label: 'HF + NaOH প্রশমন বিক্রিয়া', ans: -68.6, unit: 'kJ/mol', note: 'F⁻ আয়নের উচ্চ জলীয়করণ (Hydration) তাপের জন্য মান বেশি ঋণাত্মক' },
    { label: 'C₆H₁₂O₆(s) + 6O₂(g) → 6CO₂(g) + 6H₂O(l)', ans: -2808, unit: 'kJ/mol', note: 'গ্লুকোজের প্রমাণ দহন এনথালপি' },
    { label: 'CH₃OH(l) + 1.5O₂(g) → CO₂(g) + 2H₂O(l)', ans: -726, unit: 'kJ/mol', note: 'মিথানলের প্রমাণ দহন তাপ' },
    { label: 'C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', ans: -1367, unit: 'kJ/mol', note: 'ইথানলের প্রমাণ দহন এনথালপি' },
  ];
  const thermoVals = thermoCases.map((t) => `${toBnDigits(t.ans)} ${t.unit}`);
  thermoCases.forEach(({ label, ans, unit, note }, idx) => {
    const ansStr = `${toBnDigits(ans)} ${unit}`;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `২৫ °C তাপমাত্রা ও ১ atm চাপে "${label}" প্রক্রিয়ার প্রমাণ এনথালপি পরিবর্তন (ΔH°) প্রায় কত?`,
        correct: ansStr,
        distractors: pickPool(ansStr, thermoVals, idx + 4),
        explanation: `${note} ΔH° ≈ ${ansStr}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপরসায়ন',
      })
    );
  });

  // 8. pH of Strong Acid & Base Solutions at 8 Concentrations × 4 Volumes/Mixings (32 MCQs)
  const pHStrongCases = [
    { sol: '0.001 M HCl', ph: 3.0 },
    { sol: '0.005 M H₂SO₄ (সম্পূর্ণ বিয়োজিত ধরে)', ph: 2.0 },
    { sol: '0.05 M H₂SO₄ (সম্পূর্ণ বিয়োজিত ধরে)', ph: 1.0 },
    { sol: '0.01 M HNO₃', ph: 2.0 },
    { sol: '0.0001 M NaOH', ph: 10.0 },
    { sol: '0.001 M KOH', ph: 11.0 },
    { sol: '0.005 M Ba(OH)₂', ph: 12.0 },
    { sol: '0.05 M Ca(OH)₂ (সম্পূর্ণ বিয়োজিত ধরে)', ph: 13.0 },
    { sol: '10⁻⁸ M HCl (পানির H⁺ সহ)', ph: 6.96 },
    { sol: '10⁻⁸ M NaOH (পানির OH⁻ সহ)', ph: 7.02 },
    { sol: '10⁻⁶ M HClO₄', ph: 6.0 },
    { sol: '0.5 M H₂SO₄ (সম্পূর্ণ বিয়োজিত)', ph: 0.0 },
  ];
  pHStrongCases.forEach(({ sol, ph }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `২৫ °C তাপমাত্রায় ${sol} দ্রবণের pH-এর মান কত?`,
        correct: `${toBnDigits(ph)}`,
        distractors: distinctNums(ph, [Number((14 - ph).toFixed(2)), Number((ph + 1).toFixed(2)), Number((ph + 2).toFixed(2)), Number(Math.max(0.5, ph - 1).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.3),
        explanation: `${sol}-এ [H⁺] বা [OH⁻] এবং ২৫ °C-এ Kw = ১×১০⁻¹⁴ ব্যবহার করলে pH = ${toBnDigits(ph)} হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · pH হিসাব',
      })
    );
  });

  // 9. Mole Fraction & Dilution / Mixing Concentration Matrix (60 MCQs)
  const dilM = [0.5, 1.0, 2.0, 2.5];
  const dilV1 = [100, 200, 250];
  const dilVadd = [100, 300, 400];
  dilM.forEach((m1) => {
    dilV1.forEach((v1) => {
      dilVadd.forEach((vadd) => {
        const v2 = v1 + vadd;
        const m2 = Number(((m1 * v1) / v2).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(v1)} mL ${toBnDigits(m1)} M Na₂CO₃ দ্রবণে আরও ${toBnDigits(vadd)} mL পাতিত পানি যোগ করলে লঘুকৃত দ্রবণের মোলারিটি কত হবে?`,
            correct: `${toBnDigits(m2)} M`,
            distractors: distinctNums(m2, [Number(((m1 * v1) / vadd).toFixed(3)), Number((m2 * 2).toFixed(3)), Number((m2 / 2).toFixed(3)), Number((m2 + 0.25).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} M`, 0.15),
            explanation: `V₁S₁ = V₂S₂ ⇒ S₂ = (${toBnDigits(m1)} × ${toBnDigits(v1)}) / (${toBnDigits(v1)} + ${toBnDigits(vadd)}) = ${toBnDigits(m2)} M।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · দ্রবণের লঘুকরণ',
          })
        );
      });
    });
  });

  return list;
}
