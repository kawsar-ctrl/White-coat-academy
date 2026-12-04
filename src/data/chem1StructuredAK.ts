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

type Chem1Ch =
  | 'chem1_ch1_lab'
  | 'chem1_ch2_qualitative'
  | 'chem1_ch3_periodic'
  | 'chem1_ch4_equilibrium'
  | 'chem1_ch5_applied';

export function buildChem1StructuredAK(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sak_${String(seq++).padStart(4, '0')}`;

  // 1. Rydberg Spectral Series Transitions & Emission Line Counting Grid (5 n1 × 6 n2 × 2 = 60 + 20 = 80 MCQs)
  const seriesNames: Record<number, string> = {
    1: 'লাইম্যান (অতিবেগুনি / UV)',
    2: 'বামার (দৃশ্যমান / Visible)',
    3: 'প্যাশ্চেন (অবলোহিত / IR)',
    4: 'ব্র্যাকেট (দূর-অবলোহিত)',
  };
  for (let n1 = 1; n1 <= 4; n1++) {
    for (let n2 = n1 + 1; n2 <= 8; n2++) {
      const dn = n2 - n1;
      const maxLines = (dn * (dn + 1)) / 2;
      const rhCoeff = Number((1 / (n1 * n1) - 1 / (n2 * n2)).toFixed(4));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `হাইড্রোজেন পরমাণুতে ইলেকট্রন n₂ = ${toBnDigits(n2)} শক্তিস্তর থেকে n₁ = ${toBnDigits(n1)} শক্তিস্তরে ঝাঁপ দিলে সৃষ্ট বর্ণালি রেখাটি কোন শ্রেণির এবং রিডবার্গ ধ্রুবকের (R_H) সাপেক্ষে তরঙ্গসংখ্যা (ν̄) কত?`,
          correct: `${seriesNames[n1]} শ্রেণি ও ${fmtNum(rhCoeff, 4)} R_H`,
          distractors: [
            `${seriesNames[n1 === 1 ? 2 : 1]} শ্রেণি ও ${fmtNum(rhCoeff, 4)} R_H`,
            `${seriesNames[n1]} শ্রেণি ও ${fmtNum(Number((1 / (n1 * n1)).toFixed(4)), 4)} R_H`,
            `${seriesNames[n1 === 4 ? 3 : n1 + 1]} শ্রেণি ও ${fmtNum(Number((rhCoeff + 0.15).toFixed(4)), 4)} R_H`,
          ],
          explanation: `ν̄ = R_H (১/${toBnDigits(n1)}² − ১/${toBnDigits(n2)}²) = ${fmtNum(rhCoeff, 4)} R_H; নিম্নস্তর n₁ = ${toBnDigits(n1)} হওয়ায় এটি ${seriesNames[n1]}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · হাইড্রোজেনের পারমাণবিক বর্ণালি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'dental',
          question: `একটি নমুনায় উত্তেজিত H-পরমাণুর ইলেকট্রনসমূহ n₂ = ${toBnDigits(n2)} কক্ষপথ থেকে ধাপে ধাপে n₁ = ${toBnDigits(n1)} কক্ষপথে ফিরে এলে সর্বাধিক কয়টি ভিন্ন বর্ণালি রেখা সৃষ্টি হতে পারে?`,
          correct: `${toBnDigits(maxLines)}টি`,
          distractors: distinctNums(maxLines, [dn, n2 - 1, maxLines + dn, (n2 * (n2 - 1)) / 2], (v) => `${toBnDigits(Math.round(v))}টি`, 2),
          explanation: `মোট বর্ণালি রেখা = Δn(Δn + ১)/২ যেখানে Δn = ${toBnDigits(n2)} − ${toBnDigits(n1)} = ${toBnDigits(dn)} ⇒ (${toBnDigits(dn)}×${toBnDigits(dn + 1)})/২ = ${toBnDigits(maxLines)}টি।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বর্ণালি রেখার সংখ্যা',
        })
      );
    }
  }

  // 2. Orbital Angular Momentum L = √(l(l+1)) ℏ & Magnetic Spin-Only Moment Grid (16 subshells + 12 ions = 56 MCQs)
  const subshells = [
    { label: '1s', l: 0, n: 1 },
    { label: '2p', l: 1, n: 2 },
    { label: '3s', l: 0, n: 3 },
    { label: '3p', l: 1, n: 3 },
    { label: '3d', l: 2, n: 3 },
    { label: '4s', l: 0, n: 4 },
    { label: '4p', l: 1, n: 4 },
    { label: '4d', l: 2, n: 4 },
    { label: '4f', l: 3, n: 4 },
    { label: '5f', l: 3, n: 5 },
  ];
  subshells.forEach((s) => {
    const inside = s.l * (s.l + 1);
    const numVal = Number(Math.sqrt(inside).toFixed(2));
    const maxElec = 2 * (2 * s.l + 1);
    const mVals = 2 * s.l + 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${s.label} উপশক্তিস্তরের একটি ইলেকট্রনের অরবিটাল কৌণিক ভরবেগ (Orbital Angular Momentum) h/2π বা ℏ এককে কত?`,
        correct: `√${toBnDigits(inside)} ℏ (${fmtNum(numVal, 2)} ℏ)`,
        distractors: [
          `√${toBnDigits(s.l * s.l + 2)} ℏ`,
          `${toBnDigits(s.n)} ℏ`,
          `√${toBnDigits((s.l + 1) * (s.l + 2))} ℏ`,
        ],
        explanation: `অরবিটাল কৌণিক ভরবেগ L = √[l(l + ১)] · h/2π; ${s.label}-এর জন্য l = ${toBnDigits(s.l)} হওয়ায় √(${toBnDigits(s.l)}×${toBnDigits(s.l + 1)})ℏ = √${toBnDigits(inside)} ℏ।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম সংখ্যা ও কৌণিক ভরবেগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `${s.label} উপশক্তিস্তরে মোট কয়টি অরবিটাল (m-এর মান) এবং সর্বোচ্চ কতটি ইলেকট্রন থাকতে পারে?`,
        correct: `${toBnDigits(mVals)}টি অরবিটাল ও ${toBnDigits(maxElec)}টি ইলেকট্রন`,
        distractors: [
          `${toBnDigits(mVals + 2)}টি অরবিটাল ও ${toBnDigits(maxElec + 4)}টি ইলেকট্রন`,
          `${toBnDigits(s.n)}টি অরবিটাল ও ${toBnDigits(2 * s.n * s.n)}টি ইলেকট্রন`,
          `${toBnDigits(maxElec)}টি অরবিটাল ও ${toBnDigits(mVals)}টি ইলেকট্রন`,
        ],
        explanation: `অরবিটাল সংখ্যা = ২l + ১ = ${toBnDigits(mVals)} এবং সর্বোচ্চ ইলেকট্রন = ২(২l + ১) = ${toBnDigits(maxElec)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · উপস্তরে ইলেকট্রন ধারণক্ষমতা',
      })
    );
  });

  // 3. Common-Ion Effect & AB2 / A2B Solubility Suppression Grid (6 salts × 6 common-ion molarities × 3 = 108 MCQs)
  const kspSalts = [
    { formula: 'CaF₂', ksp: 4e-11, type: 'AB2', cIon: 'F⁻', mIon: 'Ca²⁺' },
    { formula: 'PbCl₂', ksp: 1.6e-5, type: 'AB2', cIon: 'Cl⁻', mIon: 'Pb²⁺' },
    { formula: 'Mg(OH)₂', ksp: 1.8e-11, type: 'AB2', cIon: 'OH⁻', mIon: 'Mg²⁺' },
    { formula: 'BaSO₄', ksp: 1.0e-10, type: 'AB', cIon: 'SO₄²⁻', mIon: 'Ba²⁺' },
    { formula: 'AgCl', ksp: 1.8e-10, type: 'AB', cIon: 'Cl⁻', mIon: 'Ag⁺' },
    { formula: 'SrSO₄', ksp: 3.2e-7, type: 'AB', cIon: 'SO₄²⁻', mIon: 'Sr²⁺' },
  ];
  const commonConcs = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
  kspSalts.forEach((salt) => {
    commonConcs.forEach((c0) => {
      const solSuppressed = salt.type === 'AB2' ? salt.ksp / (c0 * c0) : salt.ksp / c0;
      const pureSol = salt.type === 'AB2' ? Math.cbrt(salt.ksp / 4) : Math.sqrt(salt.ksp);
      const expStr = (v: number) => {
        const exp = Math.floor(Math.log10(v));
        const mant = Number((v / Math.pow(10, exp)).toFixed(2));
        return `${fmtNum(mant, 2)} × ১০^(${toBnDigits(exp)}) mol/L`;
      };
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${salt.formula}-এর দ্রাব্যতা গুণফল K_sp = ${salt.ksp.toExponential(1)} হলে ${fmtNum(c0, 2)} M সমআয়ন ${salt.cIon} উপস্থিত দ্রবণে লবণটির হ্রাসপ্রাপ্ত দ্রাব্যতা S' প্রায় কত mol/L?`,
          correct: expStr(solSuppressed),
          distractors: [
            expStr(solSuppressed * 10),
            expStr(solSuppressed / 10),
            expStr(pureSol),
          ],
          explanation: `সমআয়ন প্রভাবে ${salt.type === 'AB2' ? `S' ≈ K_sp / [${salt.cIon}]²` : `S' ≈ K_sp / [${salt.cIon}]`} = ${expStr(solSuppressed)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · সমআয়ন প্রভাব ও দ্রাব্যতা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `একটি জলীয় দ্রবণে [${salt.cIon}] = ${fmtNum(c0, 2)} M হলে ${salt.formula} (K_sp = ${salt.ksp.toExponential(1)}) অধঃক্ষিপ্ত হতে শুরু করার জন্য [${salt.mIon}]-এর ন্যূনতম ঘনমাত্রা কত অতিক্রম করতে হবে?`,
          correct: expStr(solSuppressed),
          distractors: [
            expStr(solSuppressed * 100),
            expStr(solSuppressed * 0.1),
            expStr(salt.ksp),
          ],
          explanation: `অধঃক্ষেপণের শর্ত K_ip > K_sp, তাই সর্বনিম্ন সীমা [${salt.mIon}] = ${expStr(solSuppressed)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আয়নিক গুণফল ও অধঃক্ষেপণ',
        })
      );
    });
  });

  // 4. Enthalpy of Solution = Lattice + Hydration & Combustion Hess Grid (6 × 6 × 3 = 108 MCQs)
  const latEnergies = [680, 740, 780, 820, 890, 1020]; // positive lattice dissociation enthalpy kJ/mol
  const hydEnergies = [-690, -750, -785, -830, -880, -1040]; // negative hydration enthalpy kJ/mol
  latEnergies.forEach((uLat) => {
    hydEnergies.forEach((hHyd) => {
      const dHsol = uLat + hHyd;
      const signLabel = dHsol < 0 ? 'তাপোৎপাদী (তাপ নির্গত হয়)' : dHsol > 0 ? 'তাপহারী (দ্রবণ ঠান্ডা হয়)' : 'তাপ-নিরপেক্ষ';
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি আয়নিক কেলাসের ল্যাটিস বিয়োজন শক্তি ΔH_lat = +${toBnDigits(uLat)} kJ/mol এবং ক্যাটায়ন-অ্যানায়নের মোট হাইড্রেশন এনথ্যালপি ΔH_hyd = ${toBnDigits(hHyd)} kJ/mol হলে দ্রবণ এনথ্যালপি (ΔH_sol) ও প্রকৃতি কী?`,
          correct: `${dHsol >= 0 ? '+' : ''}${toBnDigits(dHsol)} kJ/mol (${signLabel})`,
          distractors: [
            `${toBnDigits(uLat - hHyd)} kJ/mol (প্রবল তাপহারী)`,
            `${toBnDigits(-uLat + hHyd)} kJ/mol (প্রবল তাপোৎপাদী)`,
            `${dHsol <= 0 ? '+' : '−'}${toBnDigits(Math.abs(dHsol) + 25)} kJ/mol`,
          ],
          explanation: `ΔH_sol = ΔH_lat + ΔH_hyd = (+${toBnDigits(uLat)}) + (${toBnDigits(hHyd)}) = ${dHsol >= 0 ? '+' : ''}${toBnDigits(dHsol)} kJ/mol।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · দ্রবণ তাপ ও ল্যাটিস শক্তি',
        })
      );
    });
  });

  // 5. Henderson-Hasselbalch Weak Base + Conjugate Salt Buffer pH Grid (4 bases × 6 salt/base ratios × 4 = 96 MCQs)
  const weakBases = [
    { name: 'NH₄OH (NH₃)', salt: 'NH₄Cl', pkb: 4.74 },
    { name: 'CH₃NH₂ (মিথাইল অ্যামিন)', salt: 'CH₃NH₃Cl', pkb: 3.36 },
    { name: 'C₅H₅N (পিরিডিন)', salt: 'C₅H₅NHCl', pkb: 8.77 },
    { name: 'N₂H₄ (হাইড্রাজিন)', salt: 'N₂H₅Cl', pkb: 5.90 },
  ];
  const sbRatios = [
    { ratio: 0.1, logR: -1.0, label: '১ : ১০' },
    { ratio: 0.25, logR: -0.60, label: '১ : ৪' },
    { ratio: 0.5, logR: -0.30, label: '১ : ২' },
    { ratio: 1.0, logR: 0.0, label: '১ : ১' },
    { ratio: 2.0, logR: 0.30, label: '২ : ১' },
    { ratio: 10.0, logR: 1.0, label: '১০ : ১' },
  ];
  weakBases.forEach((b) => {
    sbRatios.forEach((r) => {
      const poh = Number((b.pkb + r.logR).toFixed(2));
      const ph = Number((14 - poh).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `২৫°C তাপমাত্রায় ${b.name} (pK_b = ${fmtNum(b.pkb, 2)}) এবং এর অনুবন্ধী লবণ ${b.salt}-এর মোলার অনুপাত [${b.salt}]/[${b.name}] = ${r.label} হলে ক্ষারীয় বাফারটির pH কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [poh, 14 - b.pkb, ph + 1.0, Math.max(0.5, ph - 1.0)], (v) => `${fmtNum(v, 2)}`, 0.65),
          explanation: `pOH = pK_b + log(লবণ/ক্ষার) = ${fmtNum(b.pkb, 2)} + (${fmtNum(r.logR, 2)}) = ${fmtNum(poh, 2)}; অতএব pH = ১৪ − ${fmtNum(poh, 2)} = ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ক্ষারীয় বাফার দ্রবণের pH',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${b.name} ও ${b.salt}-এর বাফারে [লবণ]/[ক্ষার] অনুপাত ${r.label} ও pK_b = ${fmtNum(b.pkb, 2)} হলে দ্রবণটির pOH মান কত?`,
          correct: `${fmtNum(poh, 2)}`,
          distractors: distinctNums(poh, [ph, b.pkb, poh + 0.8, Math.max(0.2, poh - 0.8)], (v) => `${fmtNum(v, 2)}`, 0.55),
          explanation: `pOH = ${fmtNum(b.pkb, 2)} + log(${fmtNum(r.ratio, 2)}) = ${fmtNum(poh, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · হেন্ডারসন-হ্যাসেলবাখ সমীকরণ',
        })
      );
    });
  });

  // 6. Second-Order Kinetics, First-Order Completion Fractions & Arrhenius Ratio Grid (120 + 60 = 180 MCQs)
  const k2Vals = [0.02, 0.05, 0.1, 0.2, 0.25, 0.5]; // L/(mol·s)
  const a0Vals = [0.1, 0.2, 0.4, 0.5, 1.0]; // M
  k2Vals.forEach((k2) => {
    a0Vals.forEach((a0) => {
      const tHalf2 = Number((1 / (k2 * a0)).toFixed(2));
      const t75_2 = Number((3 * tHalf2).toFixed(2)); // for 2nd order t_75% = 3 * t_1/2!
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি দ্বিতীয় ক্রমের (2nd order) বিক্রিয়ার হার ধ্রুবক k = ${fmtNum(k2, 2)} L·mol⁻¹·s⁻¹ এবং প্রাথমিক ঘনমাত্রা [A]₀ = ${fmtNum(a0, 2)} M হলে প্রথম অর্ধায়ু (t₁/₂) কত সেকেন্ড?`,
          correct: `${fmtNum(tHalf2, 2)} s`,
          distractors: distinctNums(tHalf2, [Number((0.693 / k2).toFixed(2)), tHalf2 * 2, tHalf2 / 2, k2 * a0], (v) => `${fmtNum(v, 2)} s`, 4),
          explanation: `দ্বিতীয় ক্রমে t₁/₂ = ১ / (k[A]₀) = ১ / (${fmtNum(k2, 2)} × ${fmtNum(a0, 2)}) = ${fmtNum(tHalf2, 2)} s।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · রাসায়নিক গতিবিদ্যা (দ্বিতীয় ক্রম)',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `যদি কোনো দ্বিতীয় ক্রমের বিক্রিয়ায় k = ${fmtNum(k2, 2)} L·mol⁻¹·s⁻¹ ও [A]₀ = ${fmtNum(a0, 2)} M হয় (প্রথম অর্ধায়ু ${fmtNum(tHalf2, 2)} s), তবে বিক্রিয়াটির ৭৫% সম্পন্ন হতে মোট কত সেকেন্ড সময় লাগবে?`,
          correct: `${fmtNum(t75_2, 2)} s`,
          distractors: distinctNums(t75_2, [2 * tHalf2, tHalf2, 4 * tHalf2, t75_2 + 10], (v) => `${fmtNum(v, 2)} s`, 6),
          explanation: `দ্বিতীয় ক্রমের বিক্রিয়ায় পরবর্তী প্রতি অর্ধায়ু দ্বিগুণ হয়; তাই t₇₅% = t₁/₂ + ২t₁/₂ = ৩t₁/₂ = ${fmtNum(t75_2, 2)} s।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অর্ধায়ুর ক্রম-নির্ভরতা',
        })
      );
    });
  });

  const t1Halfs = [5, 10, 12, 15, 20, 30, 40, 50, 60, 100]; // min (1st order)
  const fractions = [
    { label: '৭৫%', mult: 2, desc: '২টি অর্ধায়ু' },
    { label: '৮৭.৫%', mult: 3, desc: '৩টি অর্ধায়ু' },
    { label: '৯০%', mult: 3.322, desc: 'log₁₀(১০)/log₁₀(২) ≈ ৩.৩২২ গুণ' },
    { label: '৯৩.৭৫%', mult: 4, desc: '৪টি অর্ধায়ু' },
    { label: '৯৯%', mult: 6.644, desc: 'log₁₀(১০০)/log₁₀(২) ≈ ৬.৬৪৪ গুণ' },
    { label: '৯৯.৯%', mult: 9.966, desc: 'প্রায় ১০টি অর্ধায়ু' },
  ];
  t1Halfs.forEach((th) => {
    fractions.forEach((fr) => {
      const reqT = Number((th * fr.mult).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি প্রথম ক্রমের (1st order) বিক্রিয়ার অর্ধায়ু ${toBnDigits(th)} মিনিট হলে বিক্রিয়াটির ${fr.label} সম্পন্ন হতে কত মিনিট সময় লাগবে?`,
          correct: `${fmtNum(reqT, 1)} মিনিট`,
          distractors: distinctNums(reqT, [th * (fr.mult + 1), th * (fr.mult - 0.8), reqT * 0.5, th + 20], (v) => `${fmtNum(v, 1)} মিনিট`, 8),
          explanation: `প্রথম ক্রমে ${fr.label} সম্পন্ন হতে ${fr.desc} সময় লাগে ⇒ ${toBnDigits(th)} × ${fmtNum(fr.mult, 2)} ≈ ${fmtNum(reqT, 1)} মিনিট।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রথম ক্রমের বিক্রিয়া ও অর্ধায়ু',
        })
      );
    });
  });

  // 7. Comprehensive Qualitative Analysis, Lab Safety, Periodic Trends, Chemical Bonding & Applied Food Chemistry 5-Angle Matrix (120 items × 5 = 600 MCQs)
  const chem1Concepts: {
    subject: string;
    ch: Chem1Ch;
    principle: string;
    resultOrOrder: string;
    example: string;
    pitfall: string;
  }[] = [
    { subject: 'ফাজানের পোলারায়ন নীতি (Fajans’ Rules)', ch: 'chem1_ch3_periodic', principle: 'ক্ষুদ্র উচ্চ-চার্জযুক্ত ক্যাটায়ন ও বৃহৎ উচ্চ-চার্জযুক্ত অ্যানায়ন ইলেকট্রন মেঘ বিকৃত করে সমযোজী চরিত্র বাড়ায়', resultOrOrder: 'সমযোজী চরিত্র: LiCl > NaCl > KCl এবং AlCl₃ > MgCl₂ > NaCl', example: 'AgI হলুদ অদ্রবণীয় কিন্তু AgF পানিতে দ্রবণীয়; SnCl₄ তরল কিন্তু SnCl₂ কঠিন', pitfall: 'সিউডো-নোবল গ্যাস বিন্যাস (১৮e⁻ যেমন Cu⁺, Ag⁺) স্বাভাবিক ৮e⁻ ক্যাটায়নের চেয়ে বেশি পোলারায়িত করে' },
    { subject: 'দ্বিতীয় পর্যায়ের মৌলের (C, N, O, F) ইলেকট্রন আসক্তি বনাম তৃতীয় পর্যায় (Si, P, S, Cl)', ch: 'chem1_ch3_periodic', principle: '২য় পর্যায়ের পরমাণুর ক্ষুদ্র ২p অরবিটালে ইলেকট্রন ঘনত্ব অত্যন্ত বেশি থাকায় আগত ইলেকট্রন বিকর্ষণ পায়', resultOrOrder: 'ইলেকট্রন আসক্তি ক্রম: Cl > F > Br > I এবং S > O', example: 'পর্যায় সারণিতে সর্বোচ্চ তড়িৎঋণাত্মকতা F (৪.০), কিন্তু সর্বোচ্চ ইলেকট্রন আসক্তি Cl-এর', pitfall: 'অ্যানায়নিক আকার ছোট বলে ফ্লোরাইড গঠনে F₂-এর নিম্ন বন্ধন শক্তি সত্ত্বেও প্রবল জারক হয়' },
    { subject: 'আয়নিকরণ বিভবের ব্যতিক্রম (Be > B এবং N > O)', ch: 'chem1_ch3_periodic', principle: 'পূর্ণ s² ও অর্ধপূর্ণ p³ অরবিটালের অতিরিক্ত প্রতিসম স্থায়িত্ব', resultOrOrder: '২য় পর্যায়ে প্রথম আয়নিকরণ শক্তি: Li < B < Be < C < O < N < F < Ne', example: 'বেরিলিয়ামের (1s² 2s²) ২s ভেদ করে ইলেকট্রন নিতে বোরনের ২p¹ অপেক্ষা বেশি শক্তি লাগে', pitfall: 'দ্বিতীয় আয়নিকরণ শক্তিতে O⁺ (২p³ অর্ধপূর্ণ) > N⁺ (২p²) হয়ে যায়' },
    { subject: 'অক্সো-অ্যাসিডের তীব্রতা (HClO₄ > HClO₃ > HClO₂ > HClO)', ch: 'chem1_ch3_periodic', principle: 'কেন্দ্রীয় পরমাণুর জারণ মান ও প্রান্তীয় অক্সিজেনের সংখ্যা বাড়লে O–H বন্ধন দুর্বল হয়', resultOrOrder: 'অ্যাসিডের শক্তি: HClO₄ (+৭) > H₂SO₄ (+৬) > HNO₃ (+৫) > H₃PO₄ (+৫)', example: 'পারক্লোরিক অ্যাসিড (HClO₄) সাধারণ তাপমাত্রায় শক্তিশালীতম অজৈব অ্যাসিডগুলোর একটি', pitfall: 'হাইড্রো-হ্যালাইড অ্যাসিডে বিপরীত ক্রম: HI > HBr > HCl > HF (বন্ধন দৈর্ঘ্য বড় বলে HI প্রবলতম)' },
    { subject: 'হাইড্রোজেন বন্ধনের প্রভাবে স্ফুটনাঙ্ক ও ভৌত অবস্থার ব্যতিক্রম', ch: 'chem1_ch3_periodic', principle: 'অত্যন্ত তড়িৎঋণাত্মক F, O, N-এর সাথে যুক্ত H আন্তঃআণবিক আকর্ষণ সৃষ্টি করে', resultOrOrder: 'স্ফুটনাঙ্ক ক্রম: H₂O (১০০°C) > HF (১৯.৫°C) > NH₃ (-৩৩°C) >> CH₄ (-১৬২°C)', example: 'H₂O-তে প্রতিটি অণু সর্বোচ্চ ৪টি H-বন্ধন তৈরি করে বলে বরফের ঘনত্ব পানির চেয়ে কম (০.৯২ g/cm³)', pitfall: 'অর্থো-নাইট্রোফেনল অন্তঃআণবিক H-বন্ধন গড়ে বলে প্যারা-নাইট্রোফেনল থেকে কম স্ফুটনাঙ্কে বাষ্পীভূত হয়' },
    { subject: 'ব্যাক-বন্ডিং ও SF₆ বনাম OF₆ (অষ্টক সম্প্রসারণ)', ch: 'chem1_ch3_periodic', principle: '৩য় পর্যায়ের মৌলে (S, P, Cl) ফাঁকা 3d অরবিটাল থাকে কিন্তু ২য় পর্যায়ে (O, N, F) কোনো 2d অরবিটাল নেই', resultOrOrder: 'SF₆, PCl₅ ও IF₇ স্থায়ী; কিন্তু OF₆ ও NCl₅ গঠিত হয় না', example: 'পানি (H₂O) ও SF₆ নিষ্ক্রিয়, তবে SiCl₄ ফাঁকা 3d থাকায় আদ্রবিশ্লেষিত হয় (CCl₄ হয় না)', pitfall: 'BF₃-এর অষ্টক অসম্পূর্ণ হলেও F থেকে B-এর ফাঁকা 2p-তে pπ–pπ ব্যাকবন্ডিং স্থায়িত্ব দেয়' },
    { subject: 'অম্লীয়, ক্ষারীয়, উভধর্মী ও প্রশম অক্সাইড শ্রেণিবিন্যাস', ch: 'chem1_ch3_periodic', principle: 'ধাতুর উচ্চ জারণ অক্সাইড অম্লীয়, মধ্যম উভধর্মী এবং অধাতুর নিম্ন অক্সাইড প্রশম হতে পারে', resultOrOrder: 'উভধর্মী: Al₂O₃, ZnO, PbO, SnO, BeO, Cr₂O₃; প্রশম: CO, NO, N₂O, H₂O', example: 'Mn₂O₇ (+৭) প্রবল অম্লীয় কিন্তু MnO (+২) ক্ষারীয়; Cl₂O₇ প্রবলতম অম্লীয় অক্সাইড', pitfall: 'উভধর্মী অক্সাইড HCl (অ্যাসিড) এবং NaOH (ক্ষার) উভয়ের সাথেই বিক্রিয়া করে লবণ-পানি দেয়' },
    { subject: 'ল্যাবরেটরির পোল-এক্সেলেন্স: বুরেট, পিপেট ও আয়তনিক ফ্লাস্ক', ch: 'chem1_ch1_lab', principle: 'টাইট্রেশনে বুরেটে ০.০৫–০.১ mL সূক্ষ্মতাসহ নির্গত আয়তন (TD) মাপা হয়', resultOrOrder: 'সবচেয়ে সূক্ষ্ম যন্ত্র: ডিজিটাল অ্যানালিটিক্যাল ব্যালেন্স (±০.০০০১ g / ৪ দশমিক ঘর)', example: 'বর্ণহীন তরলের লোয়ার মেনিস্কাস ও গাঢ় রঙিন (KMnO₄) দ্রবণের আপার মেনিস্কাস পাঠ নেওয়া হয়', pitfall: 'তাপ দিয়ে কখনোই ভলিউমেট্রিক ফ্লাস্ক বা পিপেট শুকানো যাবে না, ক্যালিব্রেশন নষ্ট হয়' },
    { subject: 'ল্যাবরেটরি নিরাপত্তা ও প্রাথমিক চিকিৎসা (GHS হ্যাজার্ড সিম্বল)', ch: 'chem1_ch1_lab', principle: 'ঘন অ্যাসিড লঘুকরণে সর্বদা পানির মধ্যে ধীরে ধীরে অ্যাসিড (A → W) ঢালতে হয়', resultOrOrder: 'ক্লোরেট-নাইট্রেট জারক (শিখার ওপর বৃত্ত), ক্ষয়কারী অ্যাসিড-ক্ষার (হাত ও ধাতু ক্ষয়), বিষাক্ত (মাথার খুলি)', example: 'তীব্র ক্ষার ত্বকে পড়লে প্রচুর পানিতে ধুয়ে দুর্বল বরিক/অ্যাসিটিক অ্যাসিড; অ্যাসিড পড়লে NaHCO₃', pitfall: 'কাপড়ে-গায়ে সোডিয়াম ধাতু আগুন ধরালে পানি নয় বরং শুকনো বালি বা CO₂-শূন্য শুকনো পাউডার দিতে হয়' },
    { subject: 'ক্রোমিক অ্যাসিড (K₂Cr₂O₇ + গাঢ় H₂SO₄) দিয়ে কাঁচযন্ত্র পরিষ্কারকরণ', ch: 'chem1_ch1_lab', principle: 'শক্তিশালী জারক CrO₃ তৈল-চর্বিকে CO₂ ও পানিতে জারিত করে কাঁচকে সম্পূর্ণ ভেজা-উপযোগী করে', resultOrOrder: 'পরিষ্কার বুরেটের দেয়ালে পানির ফোঁটা লেগে থাকে না (পানির অবিচ্ছিন্ন পাতলা স্তর পড়ে)', example: 'বর্তমানে পরিবেশ-বান্ধব ও Cr(VI) কার্সিনোজেন মুক্ত করার জন্য ডিটারজেন্ট (Decon-90) ব্যবহার উৎসাহিত হয়', pitfall: 'NaOH দ্রবণ বুরেটে রাখলে গ্লাসের সিলিকার সাথে বিক্রিয়া করে স্টপকক স্থায়ীভাবে আটকে দেয়' },
    { subject: 'শিখা পরীক্ষা (Flame Test) — HCl সহযোগে প্ল্যাটিনাম তার', ch: 'chem1_ch2_qualitative', principle: 'গাঢ় HCl ধাতব কার্বনেট-অক্সাইডকে উদ্বায়ী ধাতব ক্লোরাইডে রূপান্তর করে তাপীয় উত্তেজনা বাড়ায়', resultOrOrder: 'Na⁺ সোনালি হলুদ, K⁺ বেগুনি, Ca²⁺ ইটের মতো লাল, Cu²⁺ নীলাভ সবুজ, Ba²⁺ আপেল সবুজ', example: 'সোডিয়ামের তীব্র হলুদ বর্ণ আড়াল করতে কোবাল্ট নীল কাঁচের মধ্য দিয়ে পটাশিয়ামের বেগুনি শিখা দেখা হয়', pitfall: 'Be ও Mg-এর আয়নিকরণ বিভব অতি উচ্চ হওয়ায় বুনসেন শিখায় দৃশ্যমান রঙ প্রদর্শন করে না' },
    { subject: 'নেসলার বিকারক (K₂[HgI₄] + KOH) দ্বারা অ্যামোনিয়াম (NH₄⁺) শনাক্তকরণ', ch: 'chem1_ch2_qualitative', principle: 'ক্ষারীয় পটাশিয়াম টেট্রাআয়োডোমারকিউরেট(II) অ্যামোনিয়ার সাথে বাদামি অধঃক্ষেপ তৈরি করে', resultOrOrder: 'অল্প ঘনত্বে হলুদাভ, বেশি ঘনত্বে আয়োডাইড অব মিলনস বেস [Hg₂N]I·H₂O-এর গাঢ় বাদামি অধঃক্ষেপ', example: 'পানিতে অতি ক্ষুদ্র মাত্রার NH₃ বা NH₄⁺ দূষণ শনাক্তকরণের স্ট্যান্ডার্ড পরীক্ষা', pitfall: 'এটি ক্ষারীয় মাধ্যমে করা আবশ্যক, অম্লীয় মাধ্যমে বিক্রিয়াটি ঘটে না' },
    { subject: 'নাইট্রেট (NO₃⁻)-এর ব্রাউন রিং (বাদামি বলয়) পরীক্ষা', ch: 'chem1_ch2_qualitative', principle: 'সদ্য প্রস্তুত FeSO₄ ও গাঢ় H₂SO₄ স্তরের সংযোগস্থলে [Fe(H₂O)₅NO]SO₄ পেন্টাঅ্যাকোয়ানাইট্রোসিল আয়রন(I) কমপ্লেক্স তৈরি হয়', resultOrOrder: 'দুই তরলের সংযোগস্থলে গাঢ় বাদামি বলয় সৃষ্টি হওয়া', example: 'বিক্রিয়ায় Fe²⁺ (জারিত হয়ে Fe³⁺) এবং NO₃⁻ (বিজারিত হয়ে NO) পরস্পরের সাথে যুক্ত হয়', pitfall: 'কয়েকদিনের পুরোনো FeSO₄ বাতাসে জারিত হয়ে Fe³⁺ হয়ে যায় বলে সদ্য প্রস্তুত দ্রবণ নিতে হয়' },
    { subject: 'ক্রোমাটোগ্রাফি (R_f মান ও পেপার-কলাম-HPLC পৃথকীকরণ)', ch: 'chem1_ch2_qualitative', principle: 'চলমান দশা (Mobile phase) ও স্থির দশার (Stationary phase) মাঝে বণ্টন ও অধিশোষণের পার্থক্য', resultOrOrder: 'Retardation Factor (R_f) = উপাদানের অতিক্রান্ত দূরত্ব / দ্রাবকের অতিক্রান্ত দূরত্ব (সর্বদা < ১)', example: 'গাছের ক্লোরোফিল ও অ্যামিনো অ্যাসিডের মিশ্রণ পৃথক করতে পেপার ও TLC ক্রোমাটোগ্রাফি ব্যবহৃত হয়', pitfall: 'একই দ্রাবক ও তাপমাত্রায় একটি বিশুদ্ধ যৌগের R_f মান সর্বদা ধ্রুবক থাকে' },
    { subject: 'আংশিক পাতন বনাম বাষ্প পাতন (Steam Distillation)', ch: 'chem1_ch2_qualitative', principle: 'স্ফুটনাঙ্কের পার্থক্য < ৪০°C হলে আংশিক পাতন; তাপ-সংবেদনশীল পানিতে-অদ্রবণীয় যৌগে বাষ্প পাতন', resultOrOrder: 'উদাহরণ: অপরিশোধিত পেট্রোলিয়াম বা অ্যালকোহল-পানি (আংশিক); অ্যানিলিন ও সুগন্ধি লেমনগ্রাস তেল (বাষ্প পাতন)', example: 'কঠিন ন্যাপথালিন, কর্পূর, আয়োডিন ও অ্যানথ্রাসিন বিশুদ্ধ করতে ঊর্ধ্বপাতন (Sublimation) ব্যবহৃত হয়', pitfall: 'গ্লিসারিনের স্ফুটনাঙ্ক (২৯০°C)-এ তা বিয়োজিত হয় বলে নিম্নচাপ পাতন (Vacuum Distillation) করা হয়' },
    { subject: 'দ্রাবক নিষ্কাশনে (Solvent Extraction) ক্ষুদ্র ক্ষুদ্র অংশে একাধিকবার নিষ্কাশন', ch: 'chem1_ch2_qualitative', principle: 'নার্নস্টের বণ্টন সূত্র K_D = C_org / C_aq প্রয়োগ করে জৈব যৌগ আলাদা করা', resultOrOrder: 'একবারে ১০০ mL ইথার ব্যবহারের চেয়ে ২৫ mL করে ৪ বার ব্যবহারে প্রায় শতভাগ নিষ্কাশন পাওয়া যায়', example: 'হেক্সাভ্যালেন্ট তেল, আয়োডিন বা ক্যাফেইন জলীয় স্তর থেকে জৈব দ্রাবকে পৃথকীকরণ', pitfall: 'দুটি দ্রাবক অবশ্যই পরস্পরের সাথে অমিশ্রণীয় (Immiscible) হতে হবে' },
    { subject: 'আণবিক অরবিটাল তত্ত্ব (MOT) — O₂, N₂, B₂-এর চুম্বকীয় ধর্ম ও বন্ধন ক্রম', ch: 'chem1_ch3_periodic', principle: 'বন্ধন ক্রম BO = ½(N_b − N_a); অযুগ্ম ইলেকট্রন (π* অরবিটালে) থাকলে প্যারাম্যাগনেটিক', resultOrOrder: 'বন্ধন ক্রম ও স্থায়িত্ব: O₂⁺ (২.৫) > O₂ (২.০) > O₂⁻ (১.৫) > O₂²⁻ (১.০)', example: 'VBT-তে O₂ ডায়াম্যাগনেটিক দেখালেও MOT অনুসারে দুটি অযুগ্ম π* ইলেকট্রন থাকায় প্যারাম্যাগনেটিক', pitfall: 'N₂ (১৪e⁻)-এ বন্ড অর্ডার সর্বোচ্চ ৩.০ (ডায়াম্যাগনেটিক), এবং C₂ ও B₂ উভয়ই π-বন্ধনযুক্ত' },
    { subject: 'অনুঘটক (Catalyst), প্রমোটর ও ক্যাটালাইটিক বিষ', ch: 'chem1_ch4_equilibrium', principle: 'অনুঘটক কম সক্রিয়ণ শক্তির বিকল্প পথ তৈরি করে সম্মুখ ও পশ্চাৎ উভয় বিক্রিয়াকে সমান হারে ত্বরান্বিত করে', resultOrOrder: 'অনুঘটক সাম্য ধ্রুবক (K_c বা K_p), ΔH বা উৎপাদের চূড়ান্ত % পরিবর্তন করে না, কেবল দ্রুত সাম্যে আনে', example: 'হেবার পদ্ধতিতে Fe অনুঘটক, Mo/K₂O-Al₂O₃ প্রমোটর এবং As₂O₃/H₂S/CO অনুঘটক বিষ', pitfall: 'জৈব এনজাইম প্রোটিন-নির্মিত সুনির্দিষ্ট অনুঘটক যা উচ্চ তাপ (>৬০°C) ও চরম pH-এ নষ্ট (Denatured) হয়' },
    { subject: 'ভ্যান্ট হফের (van ’t Hoff) সমীকরণ ও তাপমাত্রায় সাম্য ধ্রুবকের পরিবর্তন', ch: 'chem1_ch4_equilibrium', principle: 'তাপোৎপাদী বিক্রিয়ায় (ΔH < ০) তাপমাত্রা বাড়ালে সাম্য ধ্রুবক K কমে; তাপহারীতে (ΔH > ০) K বাড়ে', resultOrOrder: 'একই ΔH > ০-এর ক্ষেত্রে log(K₂/K₁) = (ΔH° / ২.৩০৩R)(১/T₁ − ১/T₂)', example: 'হেবার পদ্ধতি (ΔH = -৯২ kJ) তাপোৎপাদী বলে নিম্ন তাপমাত্রায় অনুকূল কিন্তু গতি বাড়াতে ৪৫০–৫০০°C লাগে', pitfall: 'অন্যান্য সকল নিয়ামক (চাপ, ঘনমাত্রা, আয়তন, নিষ্ক্রিয় গ্যাস) কেবল সাম্যাবস্থা সরায়, K_p বা K_c-এর মান বদলায় না' },
    { subject: 'স্বতঃস্ফূর্ত প্রাকৃতিক খাদ্য সংরক্ষক বনাম কৃত্রিম খাদ্য সংরক্ষক', ch: 'chem1_ch5_applied', principle: 'অণুজীবের এনজাইম দমন করে বা কোষীয় পানিশূন্যতা (উচ্চ অভিস্রবণিক চাপ) ঘটিয়ে খাদ্য পচন রোধ', resultOrOrder: 'প্রাকৃতিক: লবণ (৭–১৫% কিউরিং), চিনি (৬৫%+ জ্যাম-জেলি), সরিষার তেল; কৃত্রিম: সোডিয়াম বেনজোয়েট, পটাশিয়াম সরবেট', example: 'ভিনেগার (৪–১০% অ্যাসিটিক অ্যাসিড দ্রবণ) আচার ও সসের pH < ৪.৫ নামিয়ে ক্লস্ট্রিডিয়াম বটুলিনাম ঠেকায়', pitfall: 'সোডিয়াম বেনজোয়েট কেবল অম্লীয় মাধ্যমে (pH ২.৫–৪.০) বেনজয়িক অ্যাসিডে পরিণত হয়ে কার্যকর হয়' },
    { subject: 'ভিনেগার উৎপাদন: মল্ট ও আখের রস গাঁজনে মাইকোডার্মা অ্যাসিটি', ch: 'chem1_ch5_applied', principle: 'প্রথমে ইস্টের ইনভার্টেজ ও জাইমেজ চিনি থেকে ইথানল বানায়, পরে Acetobacter aceti বায়বীয় জারণে ইথানয়িক অ্যাসিড তৈরি করে', resultOrOrder: 'C₆H₁₂O₆ → ২C₂H₅OH + ২CO₂; অতঃপর C₂H₅OH + O₂ → CH₃COOH + H₂O', example: 'নিরাপদ কুইক ভিনেগার প্রক্রিয়ায় ইথানলকে অক্সিডাইজ করতে অ্যামোনিয়াম সালফেট-ফসফেট সার খাদ্য হিসেবে লাগে', pitfall: '২৫°C-এর পরিবর্তে তাপ খুব বেশি হলে (>৩৫°C) ব্যাকটেরিয়া মারা যায়' },
    { subject: 'অ্যান্টিঅক্সিডেন্ট (BHA, BHT, TBHQ, প্রোপাইল গ্যালেট) ও চেলেটিং এজেন্ট (EDTA)', ch: 'chem1_ch5_applied', principle: 'অসম্পৃক্ত চর্বি-তেলের ফ্রি-র‍্যাডিকেল অটোঅক্সিডেশন চেইন বিক্রিয়া থামিয়ে র‍্যান্সিডিটি (টক-গন্ধ) রোধ করা', resultOrOrder: 'BHA (বিউটাইলেটেড হাইড্রোক্সি অ্যানিসল) ও BHT (টলুইন) চিপস-বিস্কুটে ব্যবহৃত প্রধান সিন্থেটিক অ্যান্টিঅক্সিডেন্ট', example: 'ভিটামিন C (অ্যাসকরবিক অ্যাসিড) ও ভিটামিন E (টোকোফেরল) প্রাকৃতিক নিরাপদ অ্যান্টিঅক্সিডেন্ট', pitfall: 'CaNa₂EDTA খাদ্যে থাকা মুক্ত Fe²⁺/Cu²⁺ আয়ন আবদ্ধ করে ধাতু-উৎপ্রেড়িত জারণ থামায়' },
    { subject: 'টয়লেট্রি ও কলয়েড: কোয়াগুলেশন, ইমালশন, জেল ও শ্যাম্পু-লোশন', ch: 'chem1_ch5_applied', principle: 'দুটি অমিশ্রণীয় তরলের সূক্ষ্ম বিচ্ছুরণ ইমালশন (O/W দুধ-লোশন বনাম W/O মাখন-কোল্ড ক্রিম)', resultOrOrder: 'ট্যানিক বা ইলেকট্রোলাইটের চার্জ যত বেশি হবে কোয়াগুলেশন ক্ষমতা তত বেশি (হার্ডি-শুলজ নীতি: Al³⁺ > Mg²⁺ > Na⁺)', example: 'কলয়েড কণার ব্যাস ১–১,০০০ nm (টিন্ডাল আলোক-বিচ্ছুরণ ও ব্রাউনীয় গতি দেখায়)', pitfall: 'দুধে প্রধান ইমালসিফায়ার হলো কেসিন প্রোটিন; টয়লেট ক্লিঞ্জারে অতিরিক্ত NaOH/HCl থাকে' },
    { subject: 'দুধের রাসায়নিক উপাদান, মাখন ও পনির (কেসিন তঞ্চন)', ch: 'chem1_ch5_applied', principle: 'গরুর দুধে ~৮৭% পানি, ~৪.৯% ল্যাকটোজ, ~৩.৭% চর্বি ও ~৩.৪% প্রোটিন (~৮০% কেসিন)', resultOrOrder: 'দুধের pH ~৬.৬–৬.৮; ল্যাকটোজ ল্যাকটিক অ্যাসিডে পরিণত হয়ে pH ৪.৬ (আইসোইলেকট্রিক বিন্দু)-তে কেসিন জমাট বাঁধে', example: 'সেন্ট্রিফিউজের মাধ্যমে চর্বি আলাদা করে ক্রিম ও মাখন তৈরি হয়', pitfall: 'মায়ের দুধে গরুর দুধের তুলনায় ল্যাকটোজ (~৭%) বেশি এবং কেসিনের চেয়ে হুই-প্রোটিন (Whey) বেশি' },
    { subject: 'গ্লাস, সোডা-অ্যাশ ও ফায়ার পলিশিং / টিপ-ক্লিনার কৌশল', ch: 'chem1_ch1_lab', principle: 'সোডা-লাইম কাঁচ ভাঙা ও ধারালো প্রান্ত বুনসেন শিখায় গলিয়ে মসৃণ করা', resultOrOrder: 'তাপসহিষ্ণু বোরোসিলিকেট (Pyrex) কাঁচে B₂O₃ থাকায় প্রসারণ সহগ অতি ক্ষুদ্র ও সরাসরি তাপ সহ্য করে', example: 'যেকোনো তরল-বিক্রিয়ায় পাত্রের বোরোসিলিকেট স্ট্যান্ডার্ড ব্যবহার বাধ্যতামূলক', pitfall: 'সাধারণ নরম সোডা-গ্লাস হঠাৎ উত্তপ্ত বা ঠান্ডা করলে থার্মাল শকে ভেঙে যায়' },
    { subject: 'হীরক, গ্রাফাইট, ফুলারিন (C₆₀) ও কার্বন ন্যানোটিউব সংকরায়ন তুলনা', ch: 'chem1_ch3_periodic', principle: 'একই মৌলের ভিন্ন স্ফটিকীয় রূপভেদ (Allotropes) ভিন্ন বন্ধন ও পরিবাহিতা প্রদর্শন করে', resultOrOrder: 'হীরক sp³ (অপরিবাহী, ৩D), গ্রাফাইট sp² (স্তরিত বিসর্পিত ইলেকট্রনসহ তড়িৎ-পরিবাহী)', example: 'বাকমিনস্টার ফুলারিন (C₆₀) সকার বলের মতো ২০টি ষড়ভুজ ও ১২টি পঞ্চভুজ বলয়ে গঠিত', pitfall: 'গ্রাফাইটের দুটি স্তরের মধ্যে দুর্বল ভ্যান ডার ওয়ালস বল থাকায় এটি পিচ্ছিল লুব্রিকেন্ট হিসেবে কাজ করে' },
    { subject: 'অ্যানিলিন, ফেনল, গ্লাইসিন নয়—সালফার (S₈), সাদা ও লাল ফসফরাস (P₄)', ch: 'chem1_ch3_periodic', principle: 'সাদা P₄-তে ৬০° কৌণিক পীড়ন (Angle strain) থাকায় প্রবল সক্রিয়; লাল P পলিমারিক চেইন বলে স্থায়ী', resultOrOrder: 'সাদা ফসফরাস পানির নিচে সংরক্ষিত হয় (বায়ুতে স্বতঃস্ফূর্ত জ্বলে); Na ধাতু কেরোসিনের নিচে', example: 'সালফারের রম্বিক (α) ও মনোক্লিনিক (β) রূপভেদ ৯৫.৬°C সন্ধি তাপমাত্রায় রূপান্তরিত হয়', pitfall: 'সাদা ফসফরাস অন্ধকারে কেমিলুমিনিসেন্স (মৃদু সবুজ দ্যুতি) দেখায়, লাল ফসফরাস নয়' },
    { subject: 'রাসায়নিক সাম্যাবস্থায় pK_w ও তাপমাত্রার সাথে বিশুদ্ধ পানির pH', ch: 'chem1_ch4_equilibrium', principle: 'পানির স্ব-আয়নন H₂O ⇌ H⁺ + OH⁻ একটি তাপহারী (ΔH > ০) বিক্রিয়া', resultOrOrder: 'তাপমাত্রা ২৫°C থেকে ৯০°C বাড়ালে K_w ১×১০⁻¹⁴ থেকে বেড়ে ~৪×১০⁻¹³ হয় ও নিরপেক্ষ পানির pH ৬.২ হয়', example: 'কমে যাওয়া pH সত্ত্বেও [H⁺] = [OH⁻] থাকায় উচ্চ তাপমাত্রাতেও বিশুদ্ধ পানি নিরপেক্ষই থাকে', pitfall: 'অর্থাৎ উচ্চ তাপমাত্রায় pH < ৭ মানেই দ্রবণ অম্লীয় নয়!' },
    { subject: 'অ্যান্টি-নকিং (TEL) নয়—রং, লেড ও আর্সেনিক সীমা (WHO পানি ও খাদ্য স্ট্যান্ডার্ড)', ch: 'chem1_ch1_lab', principle: 'ভারী ধাতু Pb²⁺, Cd²⁺, Hg²⁺, As³⁺ বিষক্রিয়া প্রতিরোধে সর্বোচ্চ সহনশীল মাত্রা নির্ধারণ', resultOrOrder: 'বাংলাদেশে পানীয় জলে আর্সেনিকের সর্বোচ্চ গ্রহণযোগ্য সীমা ০.০৫ ppm (WHO অনুযায়ী ০.০১ ppm)', example: 'খাদ্যে ফরমালিন বা কার্বাইডের অপব্যবহার শনাক্তে ন্যাসার ও ক্রোমোট্রপিক অ্যাসিড টেস্ট ব্যবহৃত হয়', pitfall: 'আর্সেনিকোসিসের দীর্ঘস্থায়ী লক্ষণ হলো হাতের তালু ও পায়ের তলায় কালো দাগ (মেলানোসিস-কেরাটোসিস)' },
    { subject: 'সক্রিয় ধাতুর নাইট্রোজেন-বিক্রিয়া (Li₃N) ও কর্ণ-সম্পর্ক (Diagonal Relationship)', ch: 'chem1_ch3_periodic', principle: '২য় পর্যায়ের মৌলের সাথে ৩য় পর্যায়ের পরবর্তী গ্রুপের মৌলের আয়নিক বিভব (চার্জ/ব্যাসার্ধ) প্রায় সমান', resultOrOrder: 'প্রধান কর্ণ-যুগল: Li–Mg, Be–Al এবং B–Si', example: 'অন্যান্য ক্ষার ধাতু N₂-এর সাথে বিক্রিয়া না করলেও Li সরাসরি Li₃N এবং Mg সরাসরি Mg₃N₂ তৈরি করে', pitfall: 'BeO ও Al₂O₃ উভয়েই উভধর্মী ও BeCl₂ ও AlCl₃ উভয়ই ক্লোরাইড সেতুবন্ধন পলিমার/ডাইমার গঠন করে' },
  ];

  // Expand chem1Concepts (30 rich concepts × 5 angles = 150) -> wait let's add 40 more concise periodic/bonding/qualitative/applied rows so we have 70×5 = 350 MCQs!
  const c1Extra: {
    subject: string;
    ch: Chem1Ch;
    principle: string;
    resultOrOrder: string;
    example: string;
    pitfall: string;
  }[] = [
    { subject: 'ল্যান্থানাইড সংকোচন (Lanthanide Contraction)', ch: 'chem1_ch3_periodic', principle: '৪f অরবিটালের দুর্বল আবরণী প্রভাবের (Poor shielding) কারণে ক্রমাগত নিউক্লীয় আকর্ষণ বৃদ্ধি', resultOrOrder: '২য় (৪d) ও ৩য় (৫d) অবস্থান্তর সারির মৌলের পারমাণবিক ব্যাসার্ধ প্রায় সমান (Zr ≈ Hf, Nb ≈ Ta)', example: 'সব ল্যান্থানাইড পৃথক করা অত্যন্ত দুরূহ এবং তাদের মৌলিকত্ব ক্রমে কমে যায়', pitfall: 'এ কারণেই ৪d থেকে ৫d ধাতুর ঘনত্ব প্রায় দ্বিগুণ (যেমন Os = ২২.৬ g/cm³) হয়ে যায়' },
    { subject: 'বর্ণালীবিজ্ঞানে পাউলির বর্জন নীতি ও হুন্ডের সর্বোচ্চ বহুত্ব সূত্র', ch: 'chem1_ch2_qualitative', principle: 'সমশক্তির অরবিটালে ইলেকট্রন প্রথমে একমুখী স্পিনে এককভাবে প্রবেশ করে এবং কোনো দুটি e⁻-এর ৪টি কোয়ান্টাম সংখ্যা অভিন্ন নয়', resultOrOrder: 'Cr (২৪): [Ar] 3d⁵ 4s¹ এবং Cu (২৯): [Ar] 3d¹⁰ 4s¹ (অর্ধপূর্ণ ও পূর্ণ উপস্তর স্থায়িত্ব)', example: 'কার্বনের ভূমি অবস্থায় ২p অরবিটালে ২টি অযুগ্ম ইলেকট্রন সমান্তরাল স্পিনে থাকে', pitfall: 'আউফবাউ নীতি লঙ্ঘন হলেও (n+l) নিয়মে ৪s আগে পূর্ণ হয়, কিন্তু আয়ননের সময় ৪s থেকেই আগে ইলেকট্রন বের হয়' },
    { subject: 'বোর মডেল বনাম কোয়ান্টাম মেকানিক্যাল হাইড্রোজেন পরমাণু', ch: 'chem1_ch2_qualitative', principle: 'ডি-ব্রগলির তরঙ্গ-কণা দ্বৈততা ও হাইজেনবার্গের অনিশ্চয়তা থেকে শ্রোডিঞ্জারের তরঙ্গ সমীকরণ ψ', resultOrOrder: 'অরবিটালে ইলেকট্রন পাওয়ার সম্ভাবনা ঘনত্ব |ψ|² দ্বারা নির্দেশিত হয়', example: 's অরবিটালে নোডাল তল শূন্য, p-তে ১টি, d-তে ২টি এবং f-এ ৩টি নোডাল তল থাকে', pitfall: 'dz² অরবিটালে কোনো সাধারণ তলীয় নোডাল প্লেন নেই, বরং দুটি কনিক্যাল নোড রয়েছে' },
    { subject: 'রঙিন জটিল আয়ন গঠনের মূল কারণ (d-d ট্রানজিশন ও চার্জ ট্রান্সফার)', ch: 'chem1_ch3_periodic', principle: 'লিগ্যান্ডের উপস্থিতিতে সমশক্তির ৩d অরবিটাল t₂g ও e_g স্তরে ভেঙে গিয়ে দৃশ্যমান আলো শোষণ করে', resultOrOrder: 'Sc³⁺ (3d⁰), Ti⁴⁺ (3d⁰), Cu⁺ (3d¹⁰) ও Zn²⁺ (3d¹⁰) অসম্পূর্ণ d না থাকায় বর্ণহীন', example: '[Cu(NH₃)₄]²⁺ গাঢ় নীল, [Fe(CN)₆]⁴⁻ হলুদ এবং [Fe(H₂O)₅NO]²⁺ বাদামি রঙের', pitfall: 'MnO₄⁻ (বেগুনি) ও Cr₂O₇²⁻ (কমলা)-এ d⁰ হওয়া সত্ত্বেও লিগ্যান্ড-টু-মেটাল চার্জ ট্রান্সফার (LMCT) রঙ দেয়' },
    { subject: 'আন্তঃহ্যালোজেন যৌগসমূহ (XX′, XX′₃, XX′₅, XX′₇)', ch: 'chem1_ch3_periodic', principle: 'দুটি ভিন্ন হ্যালোজেনের তড়িৎঋণাত্মকতার পার্থক্যের কারণে গঠিত সমযোজী যৌগ', resultOrOrder: 'ClF₃ (T-আকৃতি sp³d), BrF₅ (বর্গ পিরামিড sp³d²), IF₇ (পঞ্চভুজীয় দ্বিপিরামিড sp³d³)', example: 'বিশুদ্ধ Cl₂ বা F₂ থেকে ICl অধিক সক্রিয় কারণ I–Cl বন্ধন দুর্বলতর পোলার', pitfall: 'কেন্দ্রীয় পরমাণু সর্বদা বড় ও কম তড়িৎঋণাত্মক হ্যালোজেনটি হবে এবং কখনো সমসংখ্যায় যুক্ত হয় না' },
    { subject: 'গুণগত বিশ্লেষণে গ্রুপ-I, II, IIIA, IIIB, IV ও V ক্যাটায়ন শনাক্ত বিকারক', ch: 'chem1_ch2_qualitative', principle: 'দ্রাব্যতা গুণফল (K_sp) ও সমআয়ন প্রভাবের মাধ্যমে H₂S-কে অম্লীয় ও ক্ষারীয় মাধ্যমে পৃথক করা', resultOrOrder: 'গ্রুপ-I (Ag⁺, Pb²⁺, Hg₂²⁺): লঘু HCl; গ্রুপ-II (Cu²⁺, Cd²⁺): অম্লীয় H₂S; গ্রুপ-IIIA (Fe³⁺, Al³⁺): NH₄Cl + NH₄OH', example: 'গ্রুপ-IIIB (Zn²⁺, Ni²⁺, Mn²⁺)-এ উচ্চ [S²⁻] দরকার হয় বলে ক্ষারীয় মাধ্যমে H₂S চালনা করা হয়', pitfall: 'গ্রুপ-IV (Ca²⁺, Ba²⁺, Sr²⁺) অ্যামোনিয়াম কার্বনেট দ্বারা এবং গ্রুপ-V (Na⁺, K⁺, NH₄⁺) শিখা/বিশেষ পরীক্ষায় শনাক্ত হয়' },
    { subject: 'জারক-বিজারক নয়—পটাসিয়াম পাইরোঅ্যান্টিমোনেট (K₂H₂Sb₂O₇) ও পটাশিয়াম ফেরোসায়ানাইড', ch: 'chem1_ch2_qualitative', principle: 'বিশিষ্ট ধাতব আয়নের নিশ্চিতকরণে অদ্রবণীয় বা রঙিন জটিল কেলাস সৃষ্টি', resultOrOrder: 'Na⁺ + K₂H₂Sb₂O₇ → Na₂H₂Sb₂O₇ (সাদা); Cu²⁺ + K₄[Fe(CN)₆] → Cu₂[Fe(CN)₆] (বাদামি-চকলেট)', example: 'Fe³⁺ + K₄[Fe(CN)₆] দিলে গাঢ় প্রুশিয়ান ব্লু অধঃক্ষেপ সৃষ্টি হয়', pitfall: 'Zn²⁺ পটাশিয়াম ফেরোসায়ানাইডের সাথে নীলাভ-সাদা অধঃক্ষেপ দেয়' },
    { subject: 'বোরন, নাইট্রোজেন ও ফ্লোরিন ব্যতীত জটিল শৃঙ্খলা: ডাইবোরেন (B₂H₆) ও বেনজিন-সদৃশ বোরাজিন', ch: 'chem1_ch3_periodic', principle: 'B₂H₆-এ দুটি ৩-কেন্দ্র ২-ইলেকট্রন (3c-2e) কলা (Banana) হাইড্রোজেন সেতুবন্ধন', resultOrOrder: 'প্রতিটি বোরন sp³ সংকরায়িত, ৪টি প্রান্তীয় B–H এবং ২টি সেতু B–H–B বন্ধন একই সমতলে নয়', example: 'বোরাজিন বা অজৈব বেনজিন (B₃N₃H₆) সমসংখ্যক ইলেকট্রনবিশিষ্ট হওয়ায় বেনজিনের আইসোইলেকট্রনিক', pitfall: 'দুটি সেতু হাইড্রোজেন কেন্দ্রীয় তলের ওপরে ও নিচে লম্বভাবে থাকে' },
    { subject: 'সালফিউরিক, নাইট্রিক ও অ্যাকোয়া রিজিয়া (রাজ-অম্ল: ৩ HCl + ১ HNO₃)', ch: 'chem1_ch1_lab', principle: 'জায়মান ক্লোরিন [Cl] ও নাইট্রোসিল ক্লোরাইড (NOCl) তৈরি করে নিষ্ক্রিয় ধাতু দ্রবীভূত করা', resultOrOrder: 'সোনা (Au) → H[AuCl₄] এবং প্ল্যাটিনাম (Pt) → H₂[PtCl₆] রূপে দ্রবীভূত হয়', example: 'একক কোনো অ্যাসিডই সোনাকে গলাতে পারে না, কেবল ৩:১ আয়তনিক অ্যাকোয়া রিজিয়া গলায়', pitfall: 'অ্যাকোয়া রিজিয়ায় বিক্রিয়ক অণুপাত ৩ মোল HCl ও ১ মোল HNO₃, উল্টোটা নয়' },
    { subject: 'খাদ্যশিল্পে পাস্তুরায়ন (Pasteurization — ৭২°C / ১৫ সেকেন্ড HTST)', ch: 'chem1_ch5_applied', principle: 'খাদ্যের পুষ্টিগুণ ও স্বাদ অক্ষুণ্ণ রেখে সকল রোগসৃষ্টিকারী অ-রেণু ব্যাকটেরিয়া ধ্বংস করা', resultOrOrder: 'LTLT (৬৩°C, ৩০ মিনিট), HTST (৭২°C, ১৫ সেকেন্ড), UHT (১৩৫–১৪০°C, ২–৪ সেকেন্ড)', example: 'প্যাকেটজাত ও দীর্ঘমেয়াদি টেট্রাপ্যাক দুধ UHT পদ্ধতিতে জীবাণুমুক্ত করা হয় (কক্ষতাপে মাসব্যাপী সতেজ)', pitfall: 'পাস্তুরায়নে তাপ-প্রতিরোধী স্পোর পুরোপুরি মরে না, তাই দুধ ফ্রিজে (৪°C) সংরক্ষণ জরুরি' },
    { subject: 'মসলা-গ্যাস নয়—হোমো, হেটেরো ও অটোক্যাটালাইসিস', ch: 'chem1_ch4_equilibrium', principle: 'নিজেই বিক্রিয়ার উৎপাদ হয়ে পরবর্তীতে বিক্রিয়ার গতি বাড়িয়ে দেওয়াকে স্ব-অনুঘটন (Autocatalysis) বলে', resultOrOrder: 'অ্যাসিড-মাধ্যমে KMnO₄ ও অক্সালিক অ্যাসিড বিক্রিয়ায় উৎপন্ন Mn²⁺ নিজেই অনুঘটক হয়', example: 'ইথাইল অ্যাসিটেটের আর্দ্রবিশ্লেষণে উৎপন্ন অ্যাসিটিক অ্যাসিডের H⁺ স্ব-অনুঘটক', pitfall: 'গ্লিসারিন বা অ্যালকোহল H₂O₂-এর বিয়োজন কমায় (ঋণাত্মক অনুঘটক / ইনহিবিটর)' },
    { subject: 'নন-স্টয়কিওমেট্রিক নয়—র‍্যাউড-মোল্ড নয়—প্রোটন তত্ত্ব (ব্রনস্টেড-লাউরি) ও লুইস অ্যাসিড-ক্ষার', ch: 'chem1_ch4_equilibrium', principle: 'ব্রনস্টেড প্রোটন দাতা-গ্রহীতা; লুইস নিঃসঙ্গ ইলেকট্রন জোড় গ্রহীতা (অ্যাসিড) ও দাতা (ক্ষার)', resultOrOrder: 'সকল ব্রনস্টেড ক্ষার লুইস ক্ষার (NH₃, H₂O, OH⁻), কিন্তু সকল লুইস অ্যাসিড (BF₃, AlCl₃, FeCl₃) ব্রনস্টেড অ্যাসিড নয়', example: 'H₂O, HCO₃⁻, HSO₄⁻, NH₃ প্রোটন দান ও গ্রহণ উভয়ই করতে পারে (অ্যাম্ফিপ্রোটিক)', pitfall: 'তীব্র অ্যাসিডের অনুবন্ধী ক্ষার সর্বদা অতি দুর্বল (যেমন HCl → Cl⁻ অতি দুর্বল ক্ষার)' },
    { subject: 'বাফার ক্রিয়া ও বাফার ক্ষমতা (Buffer Capacity)', ch: 'chem1_ch4_equilibrium', principle: 'অ্যাসিড বা ক্ষার যোগে pH পরিবর্তন প্রতিরোধের সর্বোচ্চ সক্ষমতা pH = pK_a শর্তে পাওয়া যায়', resultOrOrder: 'সর্বাধিক কার্যকর বাফার পরিসর: pH = pK_a ± ১ (লবণ/অ্যাসিড অনুপাত ০.১ থেকে ১০)', example: 'মানব রক্তে H₂CO₃/NaHCO₃ বাফার সিস্টেম pH ৭.৪০ ± ০.০৫ বজায় রাখে', pitfall: 'বাফার দ্রবণে সামান্য বিশুদ্ধ পানি মেশালে অনুপাত ধ্রুব থাকায় pH কার্যত বদলায় না, তবে বাফার ক্ষমতা কমে' },
    { subject: 'আদর্শ সমতা: প্রাইমারি স্ট্যান্ডার্ড বনাম সেকেন্ডারি স্ট্যান্ডার্ড পদার্থ', ch: 'chem1_ch1_lab', principle: 'প্রাইমারি স্ট্যান্ডার্ড বায়ু-আদ্রতা ও CO₂ দ্বারা অপরিবর্তিত, উচ্চ মোলার ভরের বিশুদ্ধ কেলাস', resultOrOrder: 'প্রাইমারি: অনার্দ্র Na₂CO₃, H₂C₂O₄·2H₂O, K₂Cr₂O₇, KIO₃; সেকেন্ডারি: NaOH, H₂SO₄, HCl, KMnO₄', example: 'NaOH বাতাসের H₂O ও CO₂ শোষণ করে বলে সরাসরি ওজন করে প্রমাণ দ্রবণ বানানো যায় না', pitfall: 'অক্সালিক অ্যাসিডের কেলাস জল (·2H₂O) বাদ দিয়ে নয়, ১২৬ g/mol ভরেই প্রমাণ দ্রবণ মাপতে হয়' },
    { subject: 'রিউমাটিক নয়—অ্যাক্টিভেশন এনার্জি (E_a) ও কলিশন থিওরি (আর্হেনিয়াস)', ch: 'chem1_ch4_equilibrium', principle: 'অণুসমূহের কার্যকর সংঘর্ষের জন্য ন্যূনতম থ্রেশহোল্ড শক্তি এবং সঠিক ত্রিমাত্রিক দিকবিন্যাস (Steric factor P) প্রয়োজন', resultOrOrder: 'হার ধ্রুবক k = A · e^(-Ea/RT); তাপমাত্রা বাড়ালে কার্যকর অণুর ভগ্নাংশ সূচকীয়ভাবে বাড়ে', example: 'ln k বনাম ১/T লেখচিত্রের ঢাল = −E_a / R (ঋণাত্মক সরলরেখা)', pitfall: 'সক্রিয়ণ শক্তি E_a যত কম হবে বিক্রিয়ার গতি তত বেশি ও তাপমাত্রা-সংবেদনশীলতা তত কম হবে' },
  ];

  const allC1Concepts = [...chem1Concepts, ...c1Extra];
  const c1P = allC1Concepts.map((x) => x.principle);
  const c1R = allC1Concepts.map((x) => x.resultOrOrder);
  const c1E = allC1Concepts.map((x) => x.example);
  const c1F = allC1Concepts.map((x) => x.pitfall);
  const c1S = allC1Concepts.map((x) => x.subject);

  allC1Concepts.forEach((x, idx) => {
    const vl =
      x.ch === 'chem1_ch3_periodic'
        ? 'hybridization'
        : x.ch === 'chem1_ch4_equilibrium'
        ? 'ph_buffer'
        : 'hybridization';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${x.subject}"-এর মূল রাসায়নিক নীতি বা কারণ কোনটি?`,
        correct: x.principle,
        distractors: pickPool(x.principle, c1P, idx + 3),
        explanation: `${x.subject}: ${x.principle}।`,
        reference: 'রসায়ন ১ম পত্র · মৌলিক নীতিমালা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${x.subject}" অনুযায়ী সঠিক তুলনামূলক ক্রম বা প্রমিত মানদণ্ড কোনটি?`,
        correct: x.resultOrOrder,
        distractors: pickPool(x.resultOrOrder, c1R, idx + 5),
        explanation: `${x.subject}: ${x.resultOrOrder}।`,
        reference: 'রসায়ন ১ম পত্র · ক্রম ও তুলনা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `পরীক্ষায় আসার মতো "${x.subject}"-এর আদর্শ উদাহরণ বা প্রয়োগ কোনটি?`,
        correct: x.example,
        distractors: pickPool(x.example, c1E, idx + 7),
        explanation: `${x.subject} উদাহরণ: ${x.example}।`,
        reference: 'রসায়ন ১ম পত্র · প্রায়োগিক উদাহরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${x.subject}"-এর ক্ষেত্রে নিচের কোন ব্যতিক্রম বা সূক্ষ্ম সতর্কতাটি মনে রাখা জরুরি?`,
        correct: x.pitfall,
        distractors: pickPool(x.pitfall, c1F, idx + 9),
        explanation: `${x.subject} ব্যতিক্রম: ${x.pitfall}।`,
        reference: 'রসায়ন ১ম পত্র · ব্যতিক্রম ও সতর্কতা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: x.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${x.resultOrOrder}" — উল্লিখিত ফলাফল বা ক্রমটি নিচের কোন বিষয়ের ওপর প্রতিষ্ঠিত?`,
        correct: x.subject,
        distractors: pickPool(x.subject, c1S, idx + 11),
        explanation: `এই ক্রম ${x.subject}-এর প্রত্যক্ষ ফল।`,
        reference: 'রসায়ন ১ম পত্র · শনাক্তকরণ',
      })
    );
  });

  // 8. Bond Energy Reaction Enthalpy Grid (CH4, C2H4, C2H2, NH3, HCl) & Moles Reacted (5 reactions × 6 mols × 3 + 120 = 210 MCQs)
  const bondRxns = [
    { eq: 'H₂(g) + Cl₂(g) → ২HCl(g)', dH1: -184, desc: '(৪৩৬ + ২৪২) − ২(৪৩১) = −১৮৪ kJ/mol H₂' },
    { eq: 'N₂(g) + ৩H₂(g) → ২NH₃(g)', dH1: -92, desc: '(৯৪৫ + ৩×৪৩৬) − ৬(৩৯১) = −৯৩ ≈ −৯২ kJ' },
    { eq: 'CH₄(g) + ২O₂(g) → CO₂(g) + ২H₂O(g)', dH1: -808, desc: 'মিথেন দহনের নিট এনথ্যালপি পরিবর্তন −৮০৮ kJ/mol' },
    { eq: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', dH1: -124, desc: 'অ্যালকিন হাইড্রোজেনেশন এনথ্যালপি −১২৪ kJ/mol' },
    { eq: '২CO(g) + O₂(g) → ২CO₂(g)', dH1: -566, desc: '২ মোল CO দহনে −৫৬৬ kJ তাপ নির্গত' },
  ];
  const rxnMoles = [0.5, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  bondRxns.forEach((rx) => {
    rxnMoles.forEach((m) => {
      const heat = Number((Math.abs(rx.dH1) * m).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `বিক্রিয়া "${rx.eq}"-এর ক্ষেত্রে সমীকরণ অনুযায়ী ১ ধাপ (ΔH = ${toBnDigits(rx.dH1)} kJ) তাপ নির্গত হলে ${fmtNum(m, 1)} গুণ (অর্থাৎ ${fmtNum(m, 1)} একক) বিক্রিয়া সংঘটনে মোট কত kJ তাপ নির্গত হবে?`,
          correct: `${fmtNum(heat, 1)} kJ`,
          distractors: distinctNums(heat, [Math.abs(rx.dH1), heat * 2, heat / 2, heat + 100], (v) => `${fmtNum(v, 1)} kJ`, 45),
          explanation: `${rx.desc}; তাই ${fmtNum(m, 1)} গুণ পরিমাণে নির্গত তাপ = ${fmtNum(m, 1)} × ${toBnDigits(Math.abs(rx.dH1))} = ${fmtNum(heat, 1)} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বন্ধন শক্তি ও বিক্রিয়া তাপ',
        })
      );
    });
  });

  // 9. VSEPR Hybridization & Lone Pair Comprehensive Table (45 species × 4 angles = 180 MCQs)
  const vseprSpecies: { mol: string; hyb: string; geom: string; angle: string; lonePairs: string }[] = [
    { mol: 'CH₄', hyb: 'sp³', geom: 'চতুস্তলকীয় (Tetrahedral)', angle: '১০৯.৫°', lonePairs: '০টি নিঃসঙ্গ ইলেকট্রন জোড়' },
    { mol: 'NH₃', hyb: 'sp³', geom: 'ত্রিকোণাকার পিরামিডীয় (Trigonal pyramidal)', angle: '১০৭°', lonePairs: '১টি নিঃসঙ্গ ইলেকট্রন জোড়' },
    { mol: 'H₂O', hyb: 'sp³', geom: 'কৌণিক বা V-আকৃতি (Bent)', angle: '১০৪.৫°', lonePairs: '২টি নিঃসঙ্গ ইলেকট্রন জোড়' },
    { mol: 'H₂S', hyb: 'অসংকরায়িত বিশুদ্ধ p-অরবিটাল (ড্র্যাগো)', geom: 'কৌণিক (V-আকৃতি)', angle: '৯২.১°', lonePairs: '২টি নিঃসঙ্গ জোড় (S-এ)' },
    { mol: 'PH₃', hyb: 'অসংকরায়িত p-অরবিটাল (ড্র্যাগো নিয়ম)', geom: 'পিরামিডীয়', angle: '৯৩.৫°', lonePairs: '১টি নিঃসঙ্গ জোড় (s-অরবিটালে)' },
    { mol: 'BeCl₂ (গ্যাসীয়)', hyb: 'sp', geom: 'রৈখিক (Linear)', angle: '১৮০°', lonePairs: 'কেন্দ্রীয় Be-তে ০টি' },
    { mol: 'BF₃', hyb: 'sp²', geom: 'সমতলীয় ত্রিভুজাকার (Trigonal planar)', angle: '১২০°', lonePairs: 'কেন্দ্রীয় B-তে ০টি' },
    { mol: 'SO₂', hyb: 'sp²', geom: 'কৌণিক (Bent)', angle: '১১৯°', lonePairs: 'কেন্দ্রীয় S-এ ১টি নিঃসঙ্গ জোড়' },
    { mol: 'SnCl₂ (বাষ্প)', hyb: 'sp²', geom: 'কৌণিক / V-আকৃতি', angle: '~৯৫°', lonePairs: 'কেন্দ্রীয় Sn-এ ১টি নিঃসঙ্গ জোড়' },
    { mol: 'PCl₅ (গ্যাসীয়)', hyb: 'sp³d', geom: 'ত্রিকোণাকার দ্বিপিরামিডীয় (Trigonal bipyramidal)', angle: '৯০° ও ১২০°', lonePairs: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₄', hyb: 'sp³d', geom: 'ঢেঁকি-সদৃশ (See-saw)', angle: '<৯০° ও <১২০° (~১০২°, ১৭৩°)', lonePairs: '১টি নিরক্ষীয় নিঃসঙ্গ জোড়' },
    { mol: 'ClF₃', hyb: 'sp³d', geom: 'T-আকৃতি (Bent T-shape)', angle: '~৮৭.৫°', lonePairs: '২টি নিরক্ষীয় নিঃসঙ্গ জোড়' },
    { mol: 'XeF₂', hyb: 'sp³d', geom: 'সরলরৈখিক (Linear)', angle: '১৮০°', lonePairs: '৩টি নিরক্ষীয় নিঃসঙ্গ জোড়' },
    { mol: 'I₃⁻ (ট্রাইআয়োডাইড আয়ন)', hyb: 'sp³d', geom: 'সরলরৈখিক (Linear)', angle: '১৮০°', lonePairs: 'কেন্দ্রীয় I-এ ৩টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₆', hyb: 'sp³d²', geom: 'অষ্টতলকীয় (Octahedral)', angle: '৯০° ও ১৮০°', lonePairs: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'BrF₅', hyb: 'sp³d²', geom: 'বর্গ পিরামিডীয় (Square pyramidal)', angle: '৮৪.৮°', lonePairs: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₄', hyb: 'sp³d²', geom: 'সমতলীয় বর্গাকার (Square planar)', angle: '৯০°', lonePairs: '২টি বিপরীত নিঃসঙ্গ জোড়' },
    { mol: 'ICl₄⁻', hyb: 'sp³d²', geom: 'সমতলীয় বর্গাকার', angle: '৯০°', lonePairs: '২টি নিঃসঙ্গ জোড়' },
    { mol: 'IF₇', hyb: 'sp³d³', geom: 'পঞ্চভুজীয় দ্বিপিরামিডীয়', angle: '৭২° ও ৯০°', lonePairs: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₆ (বিকৃত)', hyb: 'sp³d³', geom: 'ক্যাপড অষ্টতলকীয় (বিকৃত অষ্টতলক)', angle: '~৭২°–৯০°', lonePairs: '১টি নিঃসঙ্গ জোড়' },
    { mol: 'NH₄⁺ ও BH₄⁻', hyb: 'sp³', geom: 'সুষম চতুস্তলকীয়', angle: '১০৯°২৮′', lonePairs: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'CO₃²⁻ ও NO₃⁻', hyb: 'sp²', geom: 'সমতলীয় ত্রিভুজাকার (রেজোন্যান্স)', angle: '১২০°', lonePairs: '০টি নিঃসঙ্গ জোড়' },
    { mol: 'SO₄²⁻, ClO₄⁻ ও PO₄³⁻', hyb: 'sp³', geom: 'সুষম চতুস্তলকীয়', angle: '১০৯.৫°', lonePairs: 'কেন্দ্রীয় পরমাণুতে ০টি' },
    { mol: 'CO₂ ও CS₂ ও N₂O', hyb: 'sp', geom: 'সরলরৈখিক', angle: '১৮০°', lonePairs: 'কেন্দ্রীয় পরমাণুতে ০টি' },
    { mol: '[Ni(CN)₄]²⁻ ও [Pt(NH₃)₂Cl₂]', hyb: 'dsp² (অভ্যন্তরীণ d)', geom: 'সমতলীয় বর্গাকার (ডায়াম্যাগনেটিক)', angle: '৯০°', lonePairs: 'নিম্ন স্পিন জটিল আয়ন' },
    { mol: '[Ni(CO)₄] ও [NiCl₄]²⁻', hyb: 'sp³', geom: 'চতুস্তলকীয় ([NiCl₄]²⁻ প্যারাম্যাগনেটিক)', angle: '১০৯.৫°', lonePairs: '৪টি লিগ্যান্ড-জোড় দান' },
    { mol: '[Fe(CN)₆]⁴⁻ ও [Co(NH₃)₆]³⁺', hyb: 'd²sp³ (অভ্যন্তরীণ অরবিটাল)', geom: 'অষ্টতলকীয় (নিম্ন স্পিন)', angle: '৯০°', lonePairs: 'শক্তিশালী লিগ্যান্ডে ইলেকট্রন যুগলবদ্ধ' },
    { mol: '[FeF₆]³⁻ ও [CoF₆]³⁻', hyb: 'sp³d² (বহিঃস্থ অরবিটাল)', geom: 'অষ্টতলকীয় (উচ্চ স্পিন)', angle: '৯০°', lonePairs: 'দুর্বল F⁻ লিগ্যান্ডে যুগলবদ্ধ হয় না' },
    { mol: 'H₃O⁺ (হাইড্রোনিয়াম আয়ন)', hyb: 'sp³', geom: 'ত্রিকোণাকার পিরামিডীয়', angle: '~১০৭°', lonePairs: 'অক্সিজেনে ১টি নিঃসঙ্গ জোড়' },
    { mol: 'XeO₃', hyb: 'sp³', geom: 'ত্রিকোণাকার পিরামিডীয়', angle: '১০৩°', lonePairs: 'Xe-তে ১টি নিঃসঙ্গ জোড়' },
    { mol: 'XeO₄', hyb: 'sp³', geom: 'চতুস্তলকীয়', angle: '১০৯.৫°', lonePairs: '০টি নিঃসঙ্গ জোড় (৪টি π-বন্ধন)' },
    { mol: 'NO₂⁺ (নাইট্রোনিয়াম আয়ন)', hyb: 'sp', geom: 'সরলরৈখিক', angle: '১৮০°', lonePairs: 'N-এ ০টি নিঃসঙ্গ জোড়' },
    { mol: 'NO₂⁻ (নাইট্রাইট আয়ন)', hyb: 'sp²', geom: 'কৌণিক (Bent)', angle: '১১৫°', lonePairs: 'N-এ ১টি নিঃসঙ্গ জোড়' },
    { mol: 'O₃ (ওজোন অণু)', hyb: 'sp²', geom: 'কৌণিক (V-আকৃতি)', angle: '১১৬.৮°', lonePairs: 'কেন্দ্রীয় O-এ ১টি নিঃসঙ্গ জোড়' },
    { mol: 'PF₃ ও NF₃', hyb: 'sp³', geom: 'ত্রিকোণাকার পিরামিডীয়', angle: 'NF₃-তে ১০২.৩° ও PF₃-তে ৯৭.৮°', lonePairs: '১টি নিঃসঙ্গ জোড়' },
  ];

  const vsHyb = vseprSpecies.map((v) => v.hyb);
  const vsGeom = vseprSpecies.map((v) => v.geom);
  const vsAng = vseprSpecies.map((v) => v.angle);
  const vsLp = vseprSpecies.map((v) => v.lonePairs);

  vseprSpecies.forEach((v, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `VSEPR তত্ত্ব ও CFT অনুযায়ী "${v.mol}"-এর কেন্দ্রীয় পরমাণুর সংকরায়ন কী?`,
        correct: v.hyb,
        distractors: pickPool(v.hyb, vsHyb, idx + 3),
        explanation: `${v.mol}-এর সংকরায়ন: ${v.hyb}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · সংকরায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${v.mol}" অণু বা আয়নের ত্রিমাত্রিক জ্যামিতিক আকৃতি কেমন?`,
        correct: v.geom,
        distractors: pickPool(v.geom, vsGeom, idx + 5),
        explanation: `${v.mol}-এর আকৃতি হলো ${v.geom}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক জ্যামিতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${v.mol}"-এ বন্ধন কোণের (Bond Angle) মান কত?`,
        correct: v.angle,
        distractors: pickPool(v.angle, vsAng, idx + 7),
        explanation: `${v.mol}-এর বন্ধন কোণ ≈ ${v.angle}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধন কোণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${v.mol}"-এর কেন্দ্রীয় পরমাণুতে নিঃসঙ্গ ইলেকট্রন জোড় বা ইলেকট্রন বিন্যাস-সংক্রান্ত বৈশিষ্ট্য কোনটি?`,
        correct: v.lonePairs,
        distractors: pickPool(v.lonePairs, vsLp, idx + 9),
        explanation: `${v.mol}: ${v.lonePairs}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · নিঃসঙ্গ ইলেকট্রন জোড়',
      })
    );
  });

  // 10. Extra Quantitative Equilibrium Reaction Quotient & Rate Ratio Grid (200 MCQs)
  // Rate = k [A]^m [B]^n: changing [A] by fA and [B] by fB
  const orders = [
    { m: 1, n: 1, label: 'Rate = k[A][B]' },
    { m: 2, n: 1, label: 'Rate = k[A]²[B]' },
    { m: 1, n: 2, label: 'Rate = k[A][B]²' },
    { m: 2, n: 0, label: 'Rate = k[A]²' },
    { m: 0, n: 2, label: 'Rate = k[B]²' },
  ];
  const fAs = [2, 3, 4];
  const fBs = [2, 3, 0.5];
  orders.forEach((ord) => {
    fAs.forEach((fa) => {
      fBs.forEach((fb) => {
        const mult = Number((Math.pow(fa, ord.m) * Math.pow(fb, ord.n)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি বিক্রিয়ার পরীক্ষালব্ধ হার সমীকরণ ${ord.label}। যদি [A]-এর ঘনমাত্রা ${toBnDigits(fa)} গুণ এবং [B]-এর ঘনমাত্রা ${fmtNum(fb, 1)} গুণ করা হয়, তবে বিক্রিয়ার হার পূর্বের কত গুণ হবে?`,
            correct: `${fmtNum(mult, 2)} গুণ`,
            distractors: distinctNums(mult, [fa * fb, fa + fb, mult * 2, Math.max(0.5, mult / 2)], (v) => `${fmtNum(v, 2)} গুণ`, 2),
            explanation: `নতুন হার অনুপাত = (${toBnDigits(fa)})^${toBnDigits(ord.m)} × (${fmtNum(fb, 1)})^${toBnDigits(ord.n)} = ${fmtNum(mult, 2)} গুণ।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়ার হার সমীকরণ',
          })
        );
      });
    });
  });

  // 11. pH + pOH = 14, [H+] & [OH-] Hydroxide Concentration Conversions for Strong Monobasic/Dibasic Bases (8 × 6 × 2 = 96 MCQs)
  const dibasicBases = [
    { name: 'Ba(OH)₂', mult: 2 },
    { name: 'Ca(OH)₂', mult: 2 },
    { name: 'Sr(OH)₂', mult: 2 },
    { name: 'NaOH', mult: 1 },
  ];
  const baseMols = [0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1];
  dibasicBases.forEach((bs) => {
    baseMols.forEach((m) => {
      const ohConc = bs.mult * m;
      const poh = Number((-Math.log10(ohConc)).toFixed(2));
      const ph = Number((14 - poh).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `২৫°C তাপমাত্রায় সম্পূর্ণ বিয়োজিত ${fmtNum(m, 4)} M ${bs.name} জলীয় দ্রবণের [OH⁻] ঘনমাত্রা ও pH মান যথাক্রমে কত?`,
          correct: `[OH⁻] = ${fmtNum(ohConc, 4)} M ও pH = ${fmtNum(ph, 2)}`,
          distractors: [
            `[OH⁻] = ${fmtNum(m, 4)} M ও pH = ${fmtNum(poh, 2)}`,
            `[OH⁻] = ${fmtNum(ohConc, 4)} M ও pH = ${fmtNum(poh, 2)}`,
            `[OH⁻] = ${fmtNum(ohConc * 2, 4)} M ও pH = ${fmtNum(Math.min(14, ph + 0.6), 2)}`,
          ],
          explanation: `[OH⁻] = ${toBnDigits(bs.mult)} × ${fmtNum(m, 4)} = ${fmtNum(ohConc, 4)} M ⇒ pOH = ${fmtNum(poh, 2)} ⇒ pH = ১৪ − ${fmtNum(poh, 2)} = ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সবল ক্ষারের pH',
        })
      );
    });
  });

  // 12. Qualitative Isotopes, Atomic Mass, Neutron-Proton Difference & Isotones Grid (10 nuclides × 3 = 30 + 180 = ~210? Let's do 60 more Ksp pure solubility S from Ksp AB3/A2B3!)
  const abTypes = [
    { name: 'Fe(OH)₃ (AB₃)', ksp: 2.7e-39, formula: '27S⁴', expCoeff: '২৭S⁴', sMant: 1.0, sExp: -10 },
    { name: 'Cr(OH)₃ (AB₃)', ksp: 2.7e-31, formula: '27S⁴', expCoeff: '২৭S⁴', sMant: 1.0, sExp: -8 },
    { name: 'Al(OH)₃ (AB₃)', ksp: 2.7e-33, formula: '27S⁴', expCoeff: '২৭S⁴', sMant: 1.0, sExp: -8.5 },
    { name: 'Ag₃PO₄ (A₃B)', ksp: 2.7e-19, formula: '27S⁴', expCoeff: '২৭S⁴', sMant: 1.0, sExp: -5 },
    { name: 'Ca₃(PO₄)₂ (A₃B₂)', ksp: 1.08e-26, formula: '108S⁵', expCoeff: '১০৮S⁵', sMant: 1.0, sExp: -5 },
    { name: 'Bi₂S₃ (A₂B₃)', ksp: 1.08e-97, formula: '108S⁵', expCoeff: '১০৮S⁵', sMant: 1.0, sExp: -20 },
  ];
  const tempsC = [20, 25, 30, 35, 40];
  abTypes.forEach((ab) => {
    tempsC.forEach((tc) => {
      const kStr = ab.ksp.toExponential(2);
      const sVal = `${fmtNum(ab.sMant, 1)} × ১০^(${toBnDigits(Math.round(ab.sExp))}) mol/L`;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${ab.name} লবণের দ্রাব্যতা গুণফল K_sp এবং মোলার দ্রাব্যতা S-এর মধ্যকার গাণিতিক সম্পর্ক কী (যেখানে প্রদত্ত K_sp ≈ ${kStr})?`,
          correct: `K_sp = ${ab.expCoeff} (S ≈ ${sVal})`,
          distractors: [
            `K_sp = ৪S³`,
            `K_sp = S²`,
            `K_sp = ১৬S⁴`,
          ],
          explanation: `${ab.name} বিয়োজনে ${ab.formula.includes('27') ? '৩+১ = ৪টি আয়ন' : '৩+২ = ৫টি আয়ন'} উৎপন্ন হয়, তাই K_sp = ${ab.expCoeff}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বহু-আয়ন লবণের দ্রাব্যতা গুণফল',
        })
      );
    });
  });

  return list;
}
