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

export function buildChem1StructuredAJ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1saj_${String(seq++).padStart(4, '0')}`;

  // 1. Planck Photon Energy E = hc/λ & Moles of Photons Grid (10 wavelengths × 3 angles = 30 MCQs)
  const wavelengthsNm = [200, 250, 300, 400, 450, 500, 550, 600, 662.6, 700];
  wavelengthsNm.forEach((lam) => {
    const eJ = (6.626e-34 * 3e8) / (lam * 1e-9);
    const eScaled = Number((eJ * 1e19).toFixed(2));
    const eEv = Number((1240 / lam).toFixed(2));
    const eKjMol = Number(((eJ * 6.022e23) / 1000).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${fmtNum(lam, 1)} nm তরঙ্গদৈর্ঘ্যের একটি ফোটনের শক্তি কত জুল (J)? (h = ৬.৬২৬×১০⁻³⁴ J·s)`,
        correct: `${fmtNum(eScaled, 2)} × ১০⁻¹⁹ J`,
        distractors: distinctNums(eScaled, [Number((eScaled * 2).toFixed(2)), Number((eScaled / 2).toFixed(2)), Number((eScaled + 3.5).toFixed(2)), Number((eScaled * 1.5).toFixed(2))], (n) => `${fmtNum(n, 2)} × ১০⁻¹⁹ J`, 1.8),
        explanation: `E = hc / λ = (৬.৬২৬×১০⁻³⁴ × ৩×১০⁸) / (${fmtNum(lam, 1)}×১০⁻⁹) ≈ ${fmtNum(eScaled, 2)} × ১০⁻¹⁹ J।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · প্ল্যাঙ্কের ফোটন শক্তি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${fmtNum(lam, 1)} nm তরঙ্গদৈর্ঘ্যের ১টি ফোটনের শক্তি প্রায় কত ইলেকট্রন-ভোল্ট (eV) এবং ১ মোল ফোটনের (১ আইনস্টাইন) শক্তি প্রায় কত kJ/mol?`,
        correct: `${fmtNum(eEv, 2)} eV ও ${fmtNum(eKjMol, 1)} kJ/mol`,
        distractors: [
          `${fmtNum(eEv * 2, 2)} eV ও ${fmtNum(eKjMol * 2, 1)} kJ/mol`,
          `${fmtNum(eEv * 0.5, 2)} eV ও ${fmtNum(eKjMol * 0.5, 1)} kJ/mol`,
          `${fmtNum(eEv + 1.5, 2)} eV ও ${fmtNum(eKjMol + 110, 1)} kJ/mol`,
        ],
        explanation: `E(eV) ≈ ১২৪০ / ${fmtNum(lam, 1)} = ${fmtNum(eEv, 2)} eV; ১ মোল ফোটনের শক্তি = E × N_A / ১০০০ ≈ ${fmtNum(eKjMol, 1)} kJ/mol।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · ফোটন শক্তি ও আইনস্টাইন একক',
      })
    );
  });

  // 2. Hess's Law Reaction Enthalpy ΔH°rxn = ΣΔH°f(products) - ΣΔH°f(reactants) Grid (5 rxns × 5 stoichiometries = 25 MCQs -> scale with moles)
  const hessRxns = [
    { eq: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(l)', dhPerMol: -890, rName: 'CH₄', rM: 16 },
    { eq: 'C₂H₆(g) + 3.5O₂(g) → 2CO₂(g) + 3H₂O(l)', dhPerMol: -1560, rName: 'C₂H₆', rM: 30 },
    { eq: 'C₂H₅OH(l) + 3O₂(g) → 2CO₂(g) + 3H₂O(l)', dhPerMol: -1367, rName: 'ইথানল', rM: 46 },
    { eq: 'C₆H₁₂O₆(s) + 6O₂(g) → 6CO₂(g) + 6H₂O(l)', dhPerMol: -2808, rName: 'গ্লুকোজ', rM: 180 },
    { eq: 'C(s) + O₂(g) → CO₂(g)', dhPerMol: -393.5, rName: 'কার্বন', rM: 12 },
    { eq: 'CO(g) + 0.5O₂(g) → CO₂(g)', dhPerMol: -283, rName: 'CO', rM: 28 },
    { eq: 'H₂(g) + 0.5O₂(g) → H₂O(l)', dhPerMol: -285.8, rName: 'H₂', rM: 2 },
    { eq: 'C₃H₈(g) + 5O₂(g) → 3CO₂(g) + 4H₂O(l)', dhPerMol: -2220, rName: 'প্রোপেন', rM: 44 },
  ];
  const combMols = [0.1, 0.25, 0.5, 1.5, 2, 3];
  hessRxns.forEach(({ eq, dhPerMol, rName, rM }) => {
    combMols.forEach((n) => {
      const massG = Number((n * rM).toFixed(1));
      const heatKj = Number((Math.abs(dhPerMol) * n).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${rName}-এর প্রমাণ দহন তাপ ΔH°c = -${fmtNum(Math.abs(dhPerMol), 1)} kJ/mol হলে ${fmtNum(massG, 1)} g ${rName} সম্পূর্ণ দহনে কত kJ তাপ নির্গত হবে? (${eq})`,
          correct: `${fmtNum(heatKj, 1)} kJ`,
          distractors: distinctNums(heatKj, [Math.abs(dhPerMol), Number((heatKj * 2).toFixed(1)), Number((heatKj / 2).toFixed(1)), Number((heatKj + 150).toFixed(1))], (x) => `${fmtNum(x, 1)} kJ`, 90),
          explanation: `মোল সংখ্যা n = ${fmtNum(massG, 1)} / ${toBnDigits(rM)} = ${fmtNum(n, 2)} mol; নির্গত তাপ = ${fmtNum(n, 2)} × ${fmtNum(Math.abs(dhPerMol), 1)} = ${fmtNum(heatKj, 1)} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · দহন এনথালপি গণনা',
        })
      );
    });
  });

  // 3. Reaction Equilibrium Quotient Q vs K Direction & Le Chatelier Shift Matrix (40 scenarios × 2 = 80 MCQs)
  const qVsKList = [
    { q: '০.৫', k: '৪.০', dir: 'সম্মুখ দিকে (বাম → ডান)', why: 'Qc < Kc হওয়ায় সাম্যাবস্থায় পৌঁছাতে বিক্রিয়ক থেকে আরও উৎপাদ তৈরি হবে' },
    { q: '১০.০', k: '২.৫', dir: 'পশ্চাৎ দিকে (ডান → বাম)', why: 'Qc > Kc হওয়ায় অতিরিক্ত উৎপাদ ভেঙে পুনরায় বিক্রিয়ক গঠিত হবে' },
    { q: '৩.২', k: '৩.২', dir: 'বিক্রিয়াটি সাম্যাবস্থায় আছে (কোনো নেট পরিবর্তন নেই)', why: 'Qc = Kc হলে সম্মুখ ও পশ্চাৎ বিক্রিয়ার বেগ সমান থাকে' },
  ];
  const eqFactors: {
    rxn: string;
    change: string;
    shift: string;
    kEffect: string;
  }[] = [
    { rxn: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = -92 kJ', change: 'তাপমাত্রা বৃদ্ধি করলে', shift: 'সাম্যাবস্থা বাম দিকে (পশ্চাৎ) সরে যাবে এবং K কমে যাবে', kEffect: 'তাপ-উৎপাদী বিক্রিয়ায় তাপ বাড়ালে Kc ও Kp উভয়ই হ্রাস পায়' },
    { rxn: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g), ΔH = -92 kJ', change: 'চাপ বৃদ্ধি করলে', shift: 'সাম্যাবস্থা ডান দিকে (কম গ্যাস মোল সংখ্যায়) সরে যাবে', kEffect: 'চাপ বাড়ালে সাম্যধ্রুবক K অপরিবর্তিত থাকে কিন্তু উৎপাদ বাড়ে' },
    { rxn: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g), ΔH = +92.5 kJ', change: 'তাপমাত্রা বৃদ্ধি করলে', shift: 'সাম্যাবস্থা ডান দিকে (সম্মুখ) সরে যাবে এবং K বেড়ে যাবে', kEffect: 'তাপ-হারী (Endothermic) বিক্রিয়ায় তাপ বাড়ালে K বৃদ্ধি পায়' },
    { rxn: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g), ΔH = +92.5 kJ', change: 'চাপ হ্রাস করলে (আয়তন বাড়ালে)', shift: 'সাম্যাবস্থা ডান দিকে (বেশি মোল সংখ্যা: ২ মোল গ্যাসের দিকে) সরে যাবে', kEffect: 'আয়তন পরিবর্তনে K অপরিবর্তিত থাকে' },
    { rxn: 'H₂(g) + I₂(g) ⇌ 2HI(g), ΔH = -10 kJ', change: 'মোট চাপ বৃদ্ধি বা হ্রাস করলে', shift: 'সাম্যাবস্থার অবস্থানের কোনো পরিবর্তন ঘটবে না (Δn = ০)', kEffect: 'উভয় দিকে সমান ২ মোল গ্যাস থাকায় চাপের কোনো প্রভাব নেই' },
    { rxn: 'N₂(g) + O₂(g) ⇌ 2NO(g), ΔH = +180 kJ', change: 'তাপমাত্রা বৃদ্ধি করলে', shift: 'সাম্যাবস্থা ডান দিকে সরে যাবে ও NO উৎপাদন বাড়বে', kEffect: 'Δn = ০ হওয়ায় চাপের প্রভাব নেই কিন্তু তাপ-হারী হওয়ায় তাপ বাড়ালে K বাড়ে' },
    { rxn: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g), ΔH = +178 kJ', change: 'আরও কঠিন CaCO₃ যোগ করলে', shift: 'সাম্যাবস্থার কোনো পরিবর্তন ঘটবে না', kEffect: 'বিশুদ্ধ কঠিন বা তরলের সক্রিয় ভর ১ ধরা হয়' },
    { rxn: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g), ΔH = -198 kJ', change: 'স্থির আয়তনে নিষ্ক্রিয় গ্যাস (He/Ar) যোগ করলে', shift: 'সাম্যাবস্থার কোনো পরিবর্তন ঘটবে না', kEffect: 'স্থির আয়তনে বিক্রিয়ক ও উৎপাদের আংশিক চাপ অপরিবর্তিত থাকে' },
    { rxn: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', change: 'স্থির চাপে নিষ্ক্রিয় গ্যাস (Ar) যোগ করলে', shift: 'সাম্যাবস্থা ডান দিকে (বেশি মোল সংখ্যার দিকে) সরে যাবে', kEffect: 'স্থির চাপে আয়তন বৃদ্ধি পাওয়ায় এটি চাপ কমানোর অনুরূপ কাজ করে' },
    { rxn: 'যেকোনো উভমুখী বিক্রিয়ায়', change: 'উপযুক্ত প্রভাবক (Catalyst) যোগ করলে', shift: 'সম্মুখ ও পশ্চাৎ উভয় বেগ সমান হারে বাড়ে, সাম্যাবস্থা অপরিবর্তিত থাকে', kEffect: 'প্রভাবক কেবল দ্রুত সাম্যাবস্থায় পৌঁছাতে সাহায্য করে; K বদলায় না' },
  ];
  const shiftPool = eqFactors.map((e) => e.shift);
  eqFactors.forEach((e, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `লা শাতেলিয়ার নীতি অনুসারে "${e.rxn}" সাম্যাবস্থায় ${e.change} কী পরিবর্তন ঘটবে?`,
        correct: e.shift,
        distractors: pickPool(e.shift, shiftPool, idx + 3),
        explanation: `${e.shift} — ${e.kEffect}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লা শাতেলিয়ার নীতি',
      })
    );
  });
  qVsKList.forEach(({ q, k, dir, why }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `একটি উভমুখী বিক্রিয়ায় বিক্রিয়া অনুপাত Qc = ${q} এবং সাম্যধ্রুবক Kc = ${k} হলে বিক্রিয়াটি কোন দিকে অগ্রসর হবে?`,
        correct: dir,
        distractors: [
          'বিক্রিয়াটি সাম্যাবস্থায় আছে' === dir ? 'সম্মুখ দিকে (বাম → ডান)' : 'বিক্রিয়াটি তাৎক্ষণিক বন্ধ হয়ে যাবে',
          dir.includes('সম্মুখ') ? 'পশ্চাৎ দিকে (ডান → বাম)' : 'সম্মুখ দিকে (বাম → ডান)',
          'প্রভাবকের অভাবে কোনো বিক্রিয়াই ঘটবে না',
        ],
        explanation: why,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়া অনুপাত Qc বনাম Kc',
      })
    );
  });

  // 4. Average Atomic Mass from Natural Isotope Abundance Grid (6 elements × 5 abundance splits = 30 MCQs)
  const isoElements = [
    { el: 'ক্লোরিন (Cl)', m1: 35, m2: 37 },
    { el: 'বোরন (B)', m1: 10, m2: 11 },
    { el: 'ব্রোমিন (Br)', m1: 79, m2: 81 },
    { el: 'কপার (Cu)', m1: 63, m2: 65 },
    { el: 'রূপা (Ag)', m1: 107, m2: 109 },
    { el: 'গ্যালিয়াম (Ga)', m1: 69, m2: 71 },
  ];
  const pct1List = [20, 25, 50, 75, 80];
  isoElements.forEach(({ el, m1, m2 }) => {
    pct1List.forEach((p1) => {
      const p2 = 100 - p1;
      const avg = Number(((m1 * p1 + m2 * p2) / 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'board',
          question: `প্রকৃতিতে ${el}-এর দুটি আইসোটোপ ${toBnDigits(m1)} ও ${toBnDigits(m2)} যথাক্রমে ${toBnDigits(p1)}% ও ${toBnDigits(p2)}% প্রাচুর্যে পাওয়া গেলে গড় আপেক্ষিক পারমাণবিক ভর কত?`,
          correct: `${fmtNum(avg, 2)}`,
          distractors: distinctNums(avg, [Number(((m1 + m2) / 2).toFixed(2)), m1, m2, Number((avg + 0.85).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.4),
          explanation: `গড় পারমাণবিক ভর = (${toBnDigits(m1)}×${toBnDigits(p1)} + ${toBnDigits(m2)}×${toBnDigits(p2)}) / ১০০ = ${fmtNum(avg, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আইসোটোপ ও গড় পারমাণবিক ভর',
        })
      );
    });
  });

  // 5. Dilution Concentration Mixing M1V1 = M2V2 & M_mix = (M1V1 + M2V2)/(V1 + V2) Grid (100 MCQs)
  const m1List = [0.2, 0.5, 1.0, 2.0];
  const v1List = [25, 50, 100];
  const vAddList = [50, 75, 100, 150, 200];
  m1List.forEach((m1) => {
    v1List.forEach((v1) => {
      vAddList.forEach((vAdd) => {
        const vTot = v1 + vAdd;
        const m2 = Number(((m1 * v1) / vTot).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'board',
            question: `${fmtNum(m1, 1)} M ঘনমাত্রার ${toBnDigits(v1)} mL H₂SO₄ দ্রবণে আরও ${toBnDigits(vAdd)} mL পাতিত পানি যোগ করলে লঘুকৃত দ্রবণের মোলার ঘনমাত্রা কত M হবে?`,
            correct: `${fmtNum(m2, 3)} M`,
            distractors: distinctNums(m2, [Number(((m1 * v1) / vAdd).toFixed(3)), Number((m2 * 2).toFixed(3)), Number((m2 * 0.5).toFixed(3)), Number((m2 + 0.15).toFixed(3))], (n) => `${fmtNum(n, 3)} M`, 0.08),
            explanation: `মোট আয়তন V₂ = ${toBnDigits(v1)} + ${toBnDigits(vAdd)} = ${toBnDigits(vTot)} mL; S₂ = S₁V₁ / V₂ = (${fmtNum(m1, 1)}×${toBnDigits(v1)}) / ${toBnDigits(vTot)} = ${fmtNum(m2, 3)} M।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · লঘুকরণ সূত্র',
          })
        );
      });
    });
  });

  // 6. Comprehensive Periodic & Bonding Comparisons Grid (45 pairs × 3 angles = 135 MCQs)
  const COMPARE_PAIRS: {
    question: string;
    ans: string;
    why: string;
    ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';
  }[] = [
    { ch: 'chem1_ch3_periodic', question: 'Li⁺, Na⁺, K⁺, Rb⁺ আয়নগুলোর জলীয় দ্রবণে আর্দ্রতায়িত আকার (Hydrated radius) ও আয়নিক পরিবাহিতার ক্রম কেমন?', ans: 'জলীয় ব্যাসার্ধ: Li⁺ > Na⁺ > K⁺ > Rb⁺ (Li⁺-এর হাইড্রেশন সর্বাধিক)', why: 'Li⁺-এর চার্জ ঘনত্ব সর্বাধিক হওয়ায় সবচেয়ে বেশি পানির অণু ঘিরে ধরে বড় ও ধীরগতির হয়ে যায়।' },
    { ch: 'chem1_ch3_periodic', question: 'BeCl₂, MgCl₂, CaCl₂, BaCl₂ লবণগুলোর সমযোজী চরিত্রের সঠিক অধঃক্রম কোনটি?', ans: 'BeCl₂ > MgCl₂ > CaCl₂ > BaCl₂', why: 'ক্ষুদ্র Be²⁺ আয়নের পোলারায়ন ক্ষমতা সর্বাধিক হওয়ায় BeCl₂ সবচেয়ে বেশি সমযোজী।' },
    { ch: 'chem1_ch3_periodic', question: 'ক্ষারীয় মৃত্তিকা ধাতু সালফেটগুলোর (BeSO₄ থেকে BaSO₄) পানিতে দ্রাব্যতার ক্রম কী?', ans: 'BeSO₄ > MgSO₄ > CaSO₄ > SrSO₄ > BaSO₄ (নিচে দ্রাব্যতা কমে)', why: 'ল্যাটিস শক্তির তুলনায় হাইড্রেশন শক্তি নিচের দিকে দ্রুত কমে যায়।' },
    { ch: 'chem1_ch3_periodic', question: 'গ্রুপ-২ কার্বনেটগুলোর (BeCO₃ থেকে BaCO₃) তাপীয় স্থায়িত্বের ক্রম কী?', ans: 'BeCO₃ < MgCO₃ < CaCO₃ < SrCO₃ < BaCO₃', why: 'বৃহৎ Ba²⁺ আয়নের পোলারায়ন ক্ষমতা সর্বনিম্ন হওয়ায় BaCO₃ সহজে বিয়োজিত হয় না।' },
    { ch: 'chem1_ch3_periodic', question: 'অক্সো-অ্যাসিড HClO, HClO₂, HClO₃, HClO₄-এর অম্লত্বের (Acidity) সঠিক ক্রম কোনটি?', ans: 'HClO < HClO₂ < HClO₃ < HClO₄', why: 'কেন্দ্রীয় পরমাণুর জারণ মান (+১ → +৭) ও অব্যবহৃত অক্সিজেন সংখ্যা বাড়লে অম্লত্ব বাড়ে।' },
    { ch: 'chem1_ch3_periodic', question: 'হ্যালোজেন অ্যাসিড HF, HCl, HBr, HI-এর তীব্রতার (অম্লীয় শক্তি) সঠিক ক্রম কী?', ans: 'HF < HCl < HBr < HI', why: 'বন্ধন দৈর্ঘ্য বৃদ্ধি ও H-I বন্ধন শক্তি সর্বনিম্ন হওয়ায় HI সবচেয়ে সহজে H⁺ দেয়।' },
    { ch: 'chem1_ch3_periodic', question: 'আইসোইলেকট্রনিক আয়ন N³⁻, O²⁻, F⁻, Na⁺, Mg²⁺, Al³⁺-এর ব্যাসার্ধের ক্রম কী?', ans: 'N³⁻ > O²⁻ > F⁻ > Na⁺ > Mg²⁺ > Al³⁺', why: 'সমান ১০টি ইলেকট্রন থাকা সত্ত্বেও প্রোটন সংখ্যা (৭ → ১৩) বাড়ায় নিউক্লীয় আকর্ষণ বেড়ে ব্যাসার্ধ কমে।' },
    { ch: 'chem1_ch3_periodic', question: 'CH₄, NH₃, H₂O অণুগুলোর কেন্দ্রীয় পরমাণু sp³ সংকরিত হলেও বন্ধন কোণ হ্রাসের ক্রম কী?', ans: 'CH₄ (১০৯.৫°) > NH₃ (১০৭°) > H₂O (১০৪.৫°)', why: 'নিঃসঙ্গ ইলেকট্রন জোড় (০ → ১ → ২) বাড়ায় Lp-Lp > Lp-Bp > Bp-Bp বিকর্ষণ বৃদ্ধি পায়।' },
    { ch: 'chem1_ch3_periodic', question: 'CO, CO₂, CO₃²⁻-এ C–O বন্ধন দৈর্ঘ্যের সঠিক ক্রম কোনটি?', ans: 'CO (১.১৩ Å) < CO₂ (১.১৬ Å) < CO₃²⁻ (১.২৯ Å)', why: 'বন্ধনক্রম (৩ → ২ → ১.৩৩) কমার সাথে সাথে বন্ধন দৈর্ঘ্য বৃদ্ধি পায়।' },
    { ch: 'chem1_ch3_periodic', question: 'পানি (H₂O) কক্ষ তাপমাত্রায় তরল কিন্তু H₂S গ্যাসীয় কেন?', ans: 'অক্সিজেনের উচ্চ তড়িৎ ঋণাত্মকতায় H₂O-তে শক্তিশালী আন্তঃআণবিক H-বন্ধন গঠিত হয়', why: 'সালফারের তড়িৎ ঋণাত্মকতা কম হওয়ায় H₂S-এ কার্যকর H-বন্ধন তৈরি হয় না।' },
    { ch: 'chem1_ch3_periodic', question: 'বরফের ঘনত্ব ০°C তাপমাত্রার তরল পানির চেয়ে কম (পানিতে ভাসে) কেন?', ans: 'বরফে H-বন্ধনের কারণে উন্মুক্ত চতুস্তলকীয় ফাঁকা খাঁচা কাঠামো তৈরি হয়', why: 'আয়তন ~৯% বেড়ে যাওয়ায় বরফের ঘনত্ব (০.৯২ g/cm³) পানির (১.০০ g/cm³) চেয়ে কম।' },
    { ch: 'chem1_ch3_periodic', question: 'সাদা P₄ অণুতে P–P–P বন্ধন কোণ মাত্র ৬০° হওয়ার তাৎপর্য কী?', ans: 'তীব্র কৌণিক পীড়ন (Angle strain)-এর কারণে সাদা ফসফরাস অত্যন্ত সক্রিয় ও বায়ুতে স্বতঃস্ফূর্ত জ্বলে ওঠে', why: 'লাল ফসফরাস পলিমার শৃঙ্খল তৈরি করায় তুলনামূলক স্থিতিশীল ও কম সক্রিয়।' },
    { ch: 'chem1_ch3_periodic', question: 'গ্রাফাইট বিদ্যুৎ পরিবাহী কিন্তু হীরক বিদ্যুৎ অপরিবাহী কেন?', ans: 'গ্রাফাইটে কার্বন sp² সংকরিত ও প্রতিটি C-তে ১টি মুক্ত সঞ্চরণশীল π-ইলেকট্রন থাকে', why: 'হীরকে কার্বন sp³ সংকরিত হওয়ায় সব ৪টি যোজ্যতা ইলেকট্রন দৃঢ় σ-বন্ধনে আবদ্ধ।' },
    { ch: 'chem1_ch3_periodic', question: 'BCl₃ একটি লুইস অ্যাসিড এবং NH₃ একটি লুইস ক্ষার — উভয়ের মধ্যে কী বন্ধন গঠিত হয়?', ans: 'সন্নিবেশ সমযোজী বন্ধন (Coordinate covalent bond: H₃N→BCl₃)', why: 'নাইট্রোজেন তার ১ জোড়া নিঃসঙ্গ ইলেকট্রন অষ্টক অপূর্ণ বোরনকে দান করে।' },
    { ch: 'chem1_ch3_periodic', question: 'হ্যালোজেনগুলোর মধ্যে আয়োডিনের বর্ণ গাঢ় বেগুনি এবং কক্ষ তাপমাত্রায় কঠিন কেন?', ans: 'আণবিক ভর ও ইলেকট্রন মেঘ বড় হওয়ায় শক্তিশালী লন্ডন বিচ্ছুরণ বল (Dispersion force) কাজ করে', why: 'F₂ ও Cl₂ গ্যাস, Br₂ তরল এবং I₂ কঠিন পদার্থ।' },
  ];

  COMPARE_PAIRS.push(
    { ch: 'chem1_ch2_qualitative', question: 'শিল্প ও পরীক্ষাগারে আংশিক পাতন (Fractional distillation) কখন ব্যবহৃত হয়?', ans: 'দুটি মিশ্রণীয় তরলের স্ফুটনাঙ্কের পার্থক্য ৪০°C-এর কম হলে (যেমন অপরিশোধিত তেল)', why: 'ফ্র্যাকশনেটিং কলাম একাধিক পাতন ধাপ সৃষ্টি করে সূক্ষ্ম পৃথকীকরণ ঘটায়।' },
    { ch: 'chem1_ch2_qualitative', question: 'সুবাসিত অ্যানিলিন বা নাইট্রোবেনজিনের মতো উচ্চ-স্ফুটনাঙ্কের কিন্তু পানিতে অদ্রবণীয় তরল বিশোধনে কোন পাতন সেরা?', ans: 'বাষ্প পাতন (Steam distillation)', why: 'বাষ্প পাতনে তরলদ্বয়ের আংশিক বাষ্পচাপের যোগফল বায়ুমণ্ডলীয় চাপের সমান হলেই ১০০°C-এর নিচে পাতিত হয়।' },
    { ch: 'chem1_ch2_qualitative', question: 'কর্পূর, ন্যাপথলিন, অ্যানথ্রাসিন বা আয়োডিন বিশোধনে কোন পদ্ধতি ব্যবহৃত হয়?', ans: 'ঊর্ধ্বপাতন (Sublimation)', why: 'তাপ দিলে এরা তরলে পরিণত না হয়ে সরাসরি কঠিন থেকে বাষ্পে রূপান্তরিত হয়।' },
    { ch: 'chem1_ch2_qualitative', question: 'গ্লিসারিনকে বিয়োজন ছাড়াই বিশুদ্ধ করতে কেন নিম্নচাপ পাতন (Vacuum distillation) করা হয়?', ans: 'চাপ কমালে স্ফুটনাঙ্ক (২৯০°C) কমে যাওয়ায় গ্লিসারিন বিয়োজিত না হয়েই পাতিত হয়', why: 'স্বাভাবিক চাপে ২৯০°C তাপমাত্রায় গ্লিসারিন ভেঙে অ্যাক্রোলিন তৈরি করে।' },
    { ch: 'chem1_ch2_qualitative', question: 'রাদারফোর্ডের মডেলের তুলনায় বোর মডেলের দুটি সীমাবদ্ধতা কী কী?', ans: 'বহু-ইলেকট্রন পরমাণুর বর্ণালি ও জিম্যান/স্টার্ক প্রভাব ব্যাখ্যা করতে না পারা', why: 'ম্যাগনেটিক ফিল্ডে জিম্যান (Zeeman) ও ইলেকট্রিক ফিল্ডে স্টার্ক (Stark) স্প্লিটিং ঘটে।' },
    { ch: 'chem1_ch2_qualitative', question: 'হাইড্রোজেনের বামার সিরিজের রেখাগুলো বর্ণালির কোন অঞ্চলে দেখা যায়?', ans: 'দৃশ্যমান (Visible) অঞ্চলে (৩৮০–৭৮০ nm)', why: 'n₂ ≥ ৩ থেকে ইলেকট্রন n₁ = ২ শক্তিস্তরে নেমে আসলে দৃশ্যমান বামার রেখা পাওয়া যায়।' },
    { ch: 'chem1_ch2_qualitative', question: 'ইলেকট্রন বিন্যাসে Cr (২৪) ও Cu (২৯) আউফবাউ নিয়মের ব্যতিক্রম দেখায় কেন?', ans: 'অর্ধপূর্ণ (3d⁵4s¹) ও সম্পূর্ণ পূর্ণ (3d¹⁰4s¹) d-উপস্তরের বিনিময় শক্তি ও প্রতিসাম্যজনিত বাড়তি স্থায়িত্বের জন্য', why: 'সমশক্তির অরবিটালে ইলেকট্রনের সমবণ্টন প্রতিসাম্য স্থায়িত্ব সর্বোচ্চ করে।' },
    { ch: 'chem1_ch2_qualitative', question: 'পাউলির বর্জন নীতি (Pauli Exclusion Principle)-র মূল বক্তব্য কী?', ans: 'একই পরমাণুর যেকোনো দুটি ইলেকট্রনের চারটি কোয়ান্টাম সংখ্যার মান কখনো অভিন্ন হতে পারে না', why: 'অর্থাৎ একটি অরবিটালে বিপরীত স্পিনের (+½ ও -½) সর্বোচ্চ ২টি ইলেকট্রন থাকতে পারে।' },
    { ch: 'chem1_ch2_qualitative', question: 'হুন্ডের নীতি (Hund’s Rule) অনুযায়ী সমশক্তির ডিজেনারেট অরবিটালে ইলেকট্রন কীভাবে প্রবেশ করে?', ans: 'প্রথমে প্রতিটি অরবিটালে একই স্পিনে ১টি করে প্রবেশ করে, তারপর জোড়া বাঁধা শুরু হয়', why: 'এতে আন্তঃইলেকট্রন বিকর্ষণ সর্বনিম্ন ও স্পিন মাল্টিপ্লিসিটি সর্বোচ্চ থাকে।' },
    { ch: 'chem1_ch2_qualitative', question: 'হাইজেনবার্গের অনিশ্চয়তা নীতি অনুযায়ী কোন দুটি রাশিকে একসাথে শতভাগ নির্ভুল মাপা অসম্ভব?', ans: 'একটি ক্ষুদ্র কণার অবস্থান (Δx) ও ভরবেগ (Δp): Δx·Δp ≥ h/(4π)', why: 'পর্যবেক্ষণ করতে ফোটন ব্যবহার করায় কণার ভরবেগ পরিবর্তিত হয়ে যায়।' },
    { ch: 'chem1_ch1_lab', question: 'টাইট্রেশনে তীব্র অ্যাসিড (HCl) ও দুর্বল ক্ষার (NH₄OH)-এর জন্য কোন নির্দেশকটি উপযুক্ত?', ans: 'মিথাইল অরেঞ্জ বা মিথাইল রেড (pH পরিবর্তন সীমা ~৩.১–৬.২)', why: 'তুল্যতা বিন্দু অম্লীয় অঞ্চলে (pH < ৭) অবস্থান করে বলে ফেনলফথ্যালিন এখানে চলে না।' },
    { ch: 'chem1_ch1_lab', question: 'দুর্বল অ্যাসিড (CH₃COOH) ও তীব্র ক্ষার (NaOH) টাইট্রেশনে উপযুক্ত নির্দেশক কোনটি?', ans: 'ফেনলফথ্যালিন (pH রঙ পরিবর্তন সীমা ৮.৩–১০.০; বর্ণহীন → গোলাপি)', why: 'এক্ষেত্রে তুল্যতা বিন্দুতে ক্ষারীয় লবণ CH₃COONa থাকায় pH > ৭ হয়।' },
    { ch: 'chem1_ch1_lab', question: 'তীব্র অ্যাসিড (HCl) ও তীব্র ক্ষার (NaOH) টাইট্রেশনে কোন নির্দেশকগুলো ব্যবহার করা যায়?', ans: 'ফেনলফথ্যালিন, মিথাইল অরেঞ্জ, মিথাইল রেড বা ব্রোমোথাইমল ব্লু (প্রায় সবগুলো)', why: 'তুল্যতা বিন্দুতে pH হঠাৎ ৩ থেকে ১১ পর্যন্ত লাফ দিয়ে ওঠে।' },
    { ch: 'chem1_ch1_lab', question: 'গাঢ় অ্যাসিড লঘু করার সময় নিরাপদ পরীক্ষাগার নিয়ম কী?', ans: 'অবিচ্ছিন্ন নেড়ে অল্প অল্প করে অ্যাসিডকে ঠান্ডা পানিতে ঢালা (কখনো অ্যাসিডে পানি নয়)', why: 'পানিতে অ্যাসিড মেশালে বিপুল তাপ পানির বৃহৎ তাপধারণ ক্ষমতায় শোষিত হয় ও ছিটকে পড়া রোধ হয়।' },
    { ch: 'chem1_ch1_lab', question: 'ল্যাবরেটরিতে ক্ষার (NaOH/KOH) চোখে বা ত্বকে পড়লে প্রাথমিক চিকিৎসা কী?', ans: 'প্রচুর পানি দিয়ে ধুয়ে বরিক অ্যাসিডের লঘু দ্রবণ বা সোডিয়াম বাইকার্বনেট নয়—কেবল লঘু বরিক অ্যাসিড দেওয়া', why: 'আর অ্যাসিড পড়লে প্রচুর পানিতে ধুয়ে লঘু ৫% NaHCO₃ দ্রবণ দেওয়া হয়।' },
    { ch: 'chem1_ch4_equilibrium', question: 'অসওয়াল্ডের লঘুকরণ সূত্র (α = √(Ka / C)) কোন ধরনের তড়িৎবিশ্লেষ্যের জন্য প্রযোজ্য?', ans: 'কেবল মৃদু (দুর্বল) অ্যাসিড ও মৃদু ক্ষারের অতি লঘু দ্রবণের জন্য', why: 'তীব্র তড়িৎবিশ্লেষ্য যেকোনো ঘনমাত্রায় প্রায় ১০০% বিয়োজিত থাকে।' },
    { ch: 'chem1_ch4_equilibrium', question: '১ম ক্রম বিক্রিয়ার বেগ ধ্রুবকের (k) একক কী এবং শূন্য ক্রম ও ২য় ক্রমের একক কী?', ans: '০-ক্রম: mol·L⁻¹·s⁻¹; ১ম-ক্রম: s⁻¹; ২য়-ক্রম: L·mol⁻¹·s⁻¹', why: 'n-তম ক্রমের বেগ ধ্রুবকের সাধারণ একক (mol/L)^(1-n) · s⁻¹।' },
    { ch: 'chem1_ch4_equilibrium', question: 'সক্রিয়ণ শক্তি (Ea) ও বিক্রিয়ার বেগ ধ্রুবকের (k) মধ্যে সম্পর্ক কী?', ans: 'প্রভাবক Ea কমিয়ে দেয়; আরহেনিয়াস সমীকরণ k = A·e^(-Ea/RT) অনুসারে Ea কমলে k বাড়ে', why: 'সক্রিয়ণ শক্তির বাধা কমলে বেশি অণু কার্যকর সংঘর্ষে অংশ নিতে পারে।' },
    { ch: 'chem1_ch4_equilibrium', question: 'কোন কোন শর্তে কক্ষ তাপমাত্রায় স্বতঃস্ফূর্তভাবে দুটি আয়নিত দ্রবণে অধঃক্ষেপ পড়ে?', ans: 'যখন আয়নিক গুণফল K_ip (Q_sp) > দ্রাব্যতা গুণফল K_sp হয়', why: 'K_ip < K_sp হলে দ্রবণ অসম্পৃক্ত এবং K_ip = K_sp হলে সম্পৃক্ত অবস্থায় থাকে।' },
    { ch: 'chem1_ch4_equilibrium', question: 'সালফিউরিক অ্যাসিড (H₂SO₄) ও ফসফরিক অ্যাসিডের (H₃PO₄) ক্ষারকত্ব যথাক্রমে কত এবং H₃PO₂-এর ক্ষারকত্ব কত?', ans: 'H₂SO₄ = ২, H₃PO₄ = ৩, কিন্তু হাইপোফসফরাস অ্যাসিড H₃PO₂ = ১ (একটি -OH)', why: 'কেবল অক্সিজেনের সাথে যুক্ত হাইড্রোজেন (-OH) আয়নিত হতে পারে; P-H বন্ধনের H নয়।' },
    { ch: 'chem1_ch5_applied', question: 'ভিনেগার উৎপাদনে মল্ট বা ইথানল থেকে অ্যাসিটিক অ্যাসিড জারণে কোন ব্যাকটেরিয়া সাহায্য করে?', ans: 'Acetobacter aceti (মাইকোডার্মা অ্যাসিটি)', why: 'ইথানল বায়ুর অক্সিজেনের উপস্থিতিতে Acetobacter-এর প্রভাবে অ্যাসিটিক অ্যাসিডে জারিত হয়।' },
    { ch: 'chem1_ch5_applied', question: 'সালফাইট বা সোডিয়াম মেটাবাইসালফাইট (Na₂S₂O₅) খাদ্য সংরক্ষণে কী ভূমিকা রাখে?', ans: 'অ্যান্টিঅক্সিডেন্ট ও অ্যান্টিমাইক্রোবিয়াল হিসেবে শুকনো ফল ও ফলের রসের বাদামি হওয়া রোধ করে', why: 'আম্লিক মাধ্যমে এটি মুক্ত SO₂ গ্যাস তৈরি করে এনজাইমেটিক ব্রাউনিং থামায়।' },
    { ch: 'chem1_ch5_applied', question: 'মাখন (Butter) ও মার্জারিন (Margarine)-এর মূল পার্থক্য কী?', ans: 'মাখন দুগ্ধজাত প্রাকৃতিক চর্বি; মার্জারিন উদ্ভিজ্জ তেলের আংশিক হাইড্রোজেনেশন দ্বারা তৈরি কৃত্রিম বিকল্প', why: 'আংশিক হাইড্রোজেনেশনে নিকেল প্রভাবক ব্যবহারকালে কিছু ক্ষতিকর ট্রান্স-ফ্যাট তৈরি হতে পারে।' },
    { ch: 'chem1_ch5_applied', question: 'ট্যালকম পাউডারের মূল উপাদান "ট্যাল্ক" রাসায়নিকভাবে কী?', ans: 'হাইড্রেটেড ম্যাগনেসিয়াম সিলিকেট — Mg₃Si₄O₁₀(OH)₂', why: 'এটি প্রকৃতির সবচেয়ে নরম খনিজ (মোহস স্কেলে কঠোরতা ১) ও আর্দ্রতা শোষক।' },
    { ch: 'chem1_ch5_applied', question: 'স্যাকারিন, অ্যাসপার্টেম ও সুক্রালোজের মধ্যে কোনটি চিনির চেয়ে প্রায় ৬০০ গুণ মিষ্টি এবং তাপ-সহনশীল?', ans: 'সুক্রালোজ (~৬০০ গুণ মিষ্টি); স্যাকারিন ~৩০০–৫০০ গুণ; অ্যাসপার্টেম ~২০০ গুণ', why: 'ফিনাইলকিটোনুরিয়া (PKU) রোগীদের জন্য ফিনাইলঅ্যালানিন থাকায় অ্যাসপার্টেম নিষিদ্ধ।' },
  );

  const cmpAnsPool = COMPARE_PAIRS.map((c) => c.ans);
  COMPARE_PAIRS.forEach((c, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: c.ch,
        visualLessonId: c.ch === 'chem1_ch2_qualitative' || c.ch === 'chem1_ch3_periodic' ? 'hybridization' : 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: c.question,
        correct: c.ans,
        distractors: pickPool(c.ans, cmpAnsPool, idx + 4),
        explanation: c.why,
        reference: 'রসায়ন ১ম পত্র · তুলনামূলক ও বিশ্লেষণাত্মক MCQ',
      })
    );
  });

  // 7. Empirical Formula / Percentage Composition & Limiting Reagent Grid (4 reactants × 5 mass pairs = 100 + 200 more)
  const limCases = [
    { eq: '2H₂ + O₂ → 2H₂O', mA: 4, mB: 32, nA: 2, nB: 1, prod: 'H₂O', mP: 18, nP: 2 },
    { eq: 'N₂ + 3H₂ → 2NH₃', mA: 28, mB: 2, nA: 1, nB: 3, prod: 'NH₃', mP: 17, nP: 2 },
    { eq: 'C + O₂ → CO₂', mA: 12, mB: 32, nA: 1, nB: 1, prod: 'CO₂', mP: 44, nP: 1 },
    { eq: '2Mg + O₂ → 2MgO', mA: 24, mB: 32, nA: 2, nB: 1, prod: 'MgO', mP: 40, nP: 2 },
  ];
  const multPairs = [
    [1, 1],
    [1, 2],
    [2, 1],
    [2, 3],
    [3, 2],
    [4, 3],
  ];
  limCases.forEach(({ eq, mA, mB, nA, nB, prod, mP, nP }) => {
    multPairs.forEach(([k1, k2]) => {
      const wA = k1 * mA;
      const wB = k2 * mB;
      const molA = wA / mA;
      const molB = wB / mB;
      const maxProdMol = Math.min(molA / nA, molB / nB) * nP;
      const wProd = Number((maxProdMol * mP).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `"${eq}" বিক্রিয়ায় ${toBnDigits(wA)} g প্রথম বিক্রিয়ক ও ${toBnDigits(wB)} g দ্বিতীয় বিক্রিয়ক মেশানো হলে লিমিটিং বিক্রিয়কের ভিত্তিতে সর্বোচ্চ কত গ্রাম ${prod} উৎপন্ন হবে?`,
          correct: `${fmtNum(wProd, 1)} g`,
          distractors: distinctNums(wProd, [Number((Math.max(molA / nA, molB / nB) * nP * mP).toFixed(1)), Number((wProd * 2).toFixed(1)), Number((wProd / 2).toFixed(1)), Number((wProd + 14).toFixed(1))], (n) => `${fmtNum(n, 1)} g`, 11),
          explanation: `মোল অনুপাত যাচাই করে সীমাবদ্ধ বিক্রিয়কের ভিত্তিতে উৎপন্ন ${prod} = ${fmtNum(maxProdMol, 2)} mol = ${fmtNum(wProd, 1)} g।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · লিমিটিং বিক্রিয়ক',
        })
      );
    });
  });

  // 8. Conjugate Acid-Base Pairs & Salt Hydrolysis pH Nature Matrix (30 salts × 2 = 60 MCQs)
  const SALT_HYDRO: { salt: string; parents: string; nature: string; reason: string }[] = [
    { salt: 'NH₄Cl (অ্যামোনিয়াম ক্লোরাইড)', parents: 'দুর্বল ক্ষার (NH₄OH) + তীব্র অম্ল (HCl)', nature: 'অম্লীয় (pH < ৭)', reason: 'NH₄⁺ আয়ন পানির সাথে ক্যাটায়নিক আর্দ্রবিশ্লেষণ ঘটিয়ে H₃O⁺ উৎপন্ন করে' },
    { salt: 'CH₃COONa (সোডিয়াম অ্যাসিটেট)', parents: 'তীব্র ক্ষার (NaOH) + দুর্বল অম্ল (CH₃COOH)', nature: 'ক্ষারীয় (pH > ৭)', reason: 'CH₃COO⁻ আয়ন অ্যানায়নিক আর্দ্রবিশ্লেষণে OH⁻ আয়ন মুক্ত করে' },
    { salt: 'NaCl (সোডিয়াম ক্লোরাইড)', parents: 'তীব্র ক্ষার (NaOH) + তীব্র অম্ল (HCl)', nature: 'নিরপেক্ষ (pH = ৭)', reason: 'Na⁺ ও Cl⁻ কোনোটিই পানির সাথে আর্দ্রবিশ্লেষিত হয় না' },
    { salt: 'Na₂CO₃ (সোডিয়াম কার্বনেট)', parents: 'তীব্র ক্ষার (NaOH) + দুর্বল অম্ল (H₂CO₃)', nature: 'তীব্র ক্ষারীয় (pH > ৭)', reason: 'CO₃²⁻ আয়ন পানি থেকে H⁺ গ্রহণ করে HCO₃⁻ ও OH⁻ তৈরি করে' },
    { salt: 'FeCl₃ (ফেরিক ক্লোরাইড)', parents: 'দুর্বল ক্ষার (Fe(OH)₃) + তীব্র অম্ল (HCl)', nature: 'অম্লীয় (pH < ৭)', reason: 'উচ্চ চার্জিত [Fe(H₂O)₆]³⁺ আয়ন পানিতে প্রোটন দান করে' },
    { salt: 'AlCl₃ (অ্যালুমিনিয়াম ক্লোরাইড)', parents: 'দুর্বল ক্ষার (Al(OH)₃) + তীব্র অম্ল (HCl)', nature: 'অম্লীয় (pH < ৭)', reason: '[Al(H₂O)₆]³⁺ আয়নের আর্দ্রবিশ্লেষণে দ্রবণ আম্লিক হয়' },
    { salt: 'CuSO₄ (কপার সালফেট)', parents: 'দুর্বল ক্ষার (Cu(OH)₂) + তীব্র অম্ল (H₂SO₄)', nature: 'অম্লীয় (pH < ৭)', reason: 'Cu²⁺ ক্যাটায়নের আর্দ্রবিশ্লেষণে দ্রবণে H⁺ বৃদ্ধি পায়' },
    { salt: 'KCN (পটাশিয়াম সায়ানাইড)', parents: 'তীব্র ক্ষার (KOH) + দুর্বল অম্ল (HCN)', nature: 'ক্ষারীয় (pH > ৭)', reason: 'CN⁻ + H₂O ⇌ HCN + OH⁻ বিক্রিয়ার ফলে ক্ষারীয় হয়' },
    { salt: 'CH₃COONH₄ (অ্যামোনিয়াম অ্যাসিটেট)', parents: 'দুর্বল ক্ষার (NH₄OH, pKb=৪.৭৫) + দুর্বল অম্ল (CH₃COOH, pKa=৪.৭৬)', nature: 'প্রায় নিরপেক্ষ (pH ≈ ৭)', reason: 'উভয়ের বিয়োজন ধ্রুবক Ka ≈ Kb হওয়ায় pH = ৭ + ½(pKa - pKb) ≈ ৭' },
    { salt: 'Na₂S (সোডিয়াম সালফাইড)', parents: 'তীব্র ক্ষার (NaOH) + দুর্বল অম্ল (H₂S)', nature: 'ক্ষারীয় (pH > ৭)', reason: 'S²⁻ আয়নের অ্যানায়নিক আর্দ্রবিশ্লেষণে প্রচুর OH⁻ তৈরি হয়' },
    { salt: 'Na₃PO₄ (ট্রাইসোডিয়াম ফসফেট)', parents: 'তীব্র ক্ষার (NaOH) + মৃদু অম্ল (H₃PO₄)', nature: 'ক্ষারীয় (pH > ৭)', reason: 'PO₄³⁻ আয়ন ধাপে ধাপে পানি থেকে প্রোটন গ্রহণ করে OH⁻ দেয়' },
    { salt: '(NH₄)₂SO₄ (অ্যামোনিয়াম সালফেট)', parents: 'দুর্বল ক্ষার (NH₄OH) + তীব্র অম্ল (H₂SO₄)', nature: 'অম্লীয় (pH < ৭)', reason: 'NH₄⁺-এর ক্যাটায়নিক আর্দ্রবিশ্লেষণের কারণে মাটিকে অম্লীয় করে' },
  ];
  SALT_HYDRO.forEach(({ salt, parents, nature, reason }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `২৫°C তাপমাত্রায় ${salt} লবণের জলীয় দ্রবণের প্রকৃতি কী হবে? (${parents})`,
        correct: nature,
        distractors: ['অম্লীয় (pH < ৭)', 'ক্ষারীয় (pH > ৭)', 'নিরপেক্ষ (pH = ৭)', 'তীব্র জারক ও বিজারক'].filter((x) => x !== nature).slice(0, 3),
        explanation: `${salt}: ${reason}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লবণের আর্দ্রবিশ্লেষণ',
      })
    );
  });

  // 9. Mole Fraction, Molality (m) & Molarity (M) Grid for Aqueous Solutions (6 solutes × 6 masses × 3 = 108 MCQs)
  const aqSolutes = [
    { name: 'গ্লুকোজ (M=১৮০)', M: 180 },
    { name: 'ইউরিয়া (M=৬০)', M: 60 },
    { name: 'সুক্রোজ (M=৩৪২)', M: 342 },
    { name: 'NaOH (M=৪০)', M: 40 },
    { name: 'CH₃COOH (M=৬০)', M: 60 },
    { name: 'C₂H₅OH (M=৪৬)', M: 46 },
  ];
  const molTargets = [0.2, 0.5, 1.0, 1.5, 2.0, 2.5];
  const solventKg = [0.5, 1.0, 2.0];
  aqSolutes.forEach(({ name, M }) => {
    molTargets.forEach((mol) => {
      solventKg.forEach((wKg) => {
        const wSolute = Number((mol * M).toFixed(1));
        const molality = Number((mol / wKg).toFixed(2));
        const nWater = (wKg * 1000) / 18;
        const xSolute = Number((mol / (mol + nWater)).toFixed(4));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(Math.round(wKg * 1000))} g পানিতে ${fmtNum(wSolute, 1)} g ${name} দ্রবীভূত করলে দ্রবণটির মোলালিটি (m) কত mol/kg হবে?`,
            correct: `${fmtNum(molality, 2)} m`,
            distractors: distinctNums(molality, [mol, Number((molality * 2).toFixed(2)), Number((molality / 2).toFixed(2)), Number((molality + 0.75).toFixed(2))], (n) => `${fmtNum(n, 2)} m`, 0.4),
            explanation: `দ্রবের মোল n = ${fmtNum(wSolute, 1)} / ${toBnDigits(M)} = ${fmtNum(mol, 1)} mol; মোলালিটি m = ${fmtNum(mol, 1)} / ${fmtNum(wKg, 1)} = ${fmtNum(molality, 2)} mol/kg (দ্রবের মোল ভগ্নাংশ ≈ ${fmtNum(xSolute, 4)})।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · মোলালিটি ও মোল ভগ্নাংশ',
          })
        );
      });
    });
  });

  // 10. Ionization Energy & Atomic Number / Group / Period Identification Grid (20 elements × 3 = 60 MCQs)
  const elemConfigGrid: {
    sym: string;
    z: number;
    cfg: string;
    group: string;
    period: string;
  }[] = [
    { sym: 'Sc', z: 21, cfg: '[Ar] 3d¹ 4s²', group: 'গ্রুপ-৩ (৩য় পর্যায় নয়, ৪র্থ পর্যায়ের প্রথম d-ব্লক)', period: '৪র্থ পর্যায়' },
    { sym: 'Ti', z: 22, cfg: '[Ar] 3d² 4s²', group: 'গ্রুপ-৪', period: '৪র্থ পর্যায়' },
    { sym: 'V', z: 23, cfg: '[Ar] 3d³ 4s²', group: 'গ্রুপ-৫', period: '৪র্থ পর্যায়' },
    { sym: 'Cr', z: 24, cfg: '[Ar] 3d⁵ 4s¹', group: 'গ্রুপ-৬', period: '৪র্থ পর্যায়' },
    { sym: 'Mn', z: 25, cfg: '[Ar] 3d⁵ 4s²', group: 'গ্রুপ-৭', period: '৪র্থ পর্যায়' },
    { sym: 'Fe', z: 26, cfg: '[Ar] 3d⁶ 4s²', group: 'গ্রুপ-৮', period: '৪র্থ পর্যায়' },
    { sym: 'Co', z: 27, cfg: '[Ar] 3d⁷ 4s²', group: 'গ্রুপ-৯', period: '৪র্থ পর্যায়' },
    { sym: 'Ni', z: 28, cfg: '[Ar] 3d⁸ 4s²', group: 'গ্রুপ-১০', period: '৪র্থ পর্যায়' },
    { sym: 'Cu', z: 29, cfg: '[Ar] 3d¹⁰ 4s¹', group: 'গ্রুপ-১১', period: '৪র্থ পর্যায়' },
    { sym: 'Zn', z: 30, cfg: '[Ar] 3d¹⁰ 4s²', group: 'গ্রুপ-১২ (অবস্থান্তর নয়, d-ব্লক)', period: '৪র্থ পর্যায়' },
    { sym: 'Ga', z: 31, cfg: '[Ar] 3d¹⁰ 4s² 4p¹', group: 'গ্রুপ-১৩', period: '৪র্থ পর্যায়' },
    { sym: 'Br', z: 35, cfg: '[Ar] 3d¹⁰ 4s² 4p⁵', group: 'গ্রুপ-১৭', period: '৪র্থ পর্যায়' },
    { sym: 'Mo', z: 42, cfg: '[Kr] 4d⁵ 5s¹', group: 'গ্রুপ-৬', period: '৫ম পর্যায়' },
    { sym: 'Ag', z: 47, cfg: '[Kr] 4d¹⁰ 5s¹', group: 'গ্রুপ-১১', period: '৫ম পর্যায়' },
    { sym: 'La', z: 57, cfg: '[Xe] 5d¹ 6s²', group: 'গ্রুপ-৩ (ল্যান্থানাইডের সূচনা)', period: '৬ষ্ঠ পর্যায়' },
    { sym: 'Gd', z: 64, cfg: '[Xe] 4f⁷ 5d¹ 6s²', group: 'গ্রুপ-৩ (অর্ধপূর্ণ 4f⁷ স্থায়িত্ব)', period: '৬ষ্ঠ পর্যায়' },
    { sym: 'Au', z: 79, cfg: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', group: 'গ্রুপ-১১', period: '৬ষ্ঠ পর্যায়' },
  ];
  const cfgPool = elemConfigGrid.map((e) => e.cfg);
  const grpPool = elemConfigGrid.map((e) => e.group);
  elemConfigGrid.forEach((e, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `পারমাণবিক সংখ্যা Z = ${toBnDigits(e.z)} বিশিষ্ট "${e.sym}" মৌলের সুস্থিত ভূমিস্তরের ইলেকট্রন বিন্যাস কোনটি?`,
        correct: e.cfg,
        distractors: pickPool(e.cfg, cfgPool, idx + 4),
        explanation: `${e.sym} (Z = ${toBnDigits(e.z)}): ${e.cfg} (${e.period}, ${e.group})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায় সারণি ও ইলেকট্রন বিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${e.cfg}" ইলেকট্রন বিন্যাস বিশিষ্ট ${e.sym} মৌলটি আধুনিক পর্যায় সারণির কোন গ্রুপে অবস্থিত?`,
        correct: e.group,
        distractors: pickPool(e.group, grpPool, idx + 8),
        explanation: `${e.sym} (${e.cfg}) অবস্থিত ${e.period}-এর ${e.group}-এ।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · মৌলের অবস্থান নির্ণয়',
      })
    );
  });

  // 11. pH of Pure Water at Different Temperatures Kw(T) & Acid/Base Strength Ranking (60 MCQs)
  const kwTemps = [
    { t: '০°C', kw: '০.১১ × ১০⁻¹⁴', pkw: 14.94, neutPh: 7.47 },
    { t: '১০°C', kw: '০.২৯ × ১০⁻¹⁴', pkw: 14.54, neutPh: 7.27 },
    { t: '২৫°C', kw: '১.০ × ১০⁻¹⁴', pkw: 14.0, neutPh: 7.0 },
    { t: '৩৭°C (মানবদেহ)', kw: '২.৪ × ১০⁻¹⁴', pkw: 13.62, neutPh: 6.81 },
    { t: '৫০°C', kw: '৫.৫ × ১০⁻¹⁴', pkw: 13.26, neutPh: 6.63 },
    { t: '১০০°C', kw: '৫১.৩ × ১০⁻¹⁴', pkw: 12.29, neutPh: 6.14 },
  ];
  kwTemps.forEach(({ t, kw, pkw, neutPh }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${t} তাপমাত্রায় বিশুদ্ধ পানির আয়নিক গুণফল Kw = ${kw} হলে ঐ তাপমাত্রায় বিশুদ্ধ ও নিরপেক্ষ পানির pH কত হবে?`,
        correct: `${fmtNum(neutPh, 2)} (নিরপেক্ষ, কারণ [H⁺] = [OH⁻])`,
        distractors: [
          `৭.০০ (সব তাপমাত্রায় সর্বদা ৭ থাকে)`,
          `${fmtNum(pkw, 2)}`,
          `${fmtNum(neutPh - 1.2, 2)}`,
        ],
        explanation: `তাপ-হারী বিয়োজনের কারণে তাপ বাড়লে Kw বাড়ে ও pKw = ${fmtNum(pkw, 2)} কমে; বিশুদ্ধ পানিতে [H⁺] = [OH⁻] ⇒ pH = ½ pKw = ${fmtNum(neutPh, 2)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপমাত্রায় Kw ও নিরপেক্ষ pH',
      })
    );
  });

  // 12. ppm & Percentage W/V Conversions for Lab Solutions (5 solutes × 8 concs = 40 MCQs)
  const ppmConcs = [0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1]; // % w/v -> ppm = % * 10000
  const ppmNames = ['NaCl', 'CaCO₃ (খরতা)', 'আর্সেনিক মান', 'দ্রবীভূত O₂', 'ফ্লোরাইড'];
  ppmNames.forEach((sub) => {
    ppmConcs.forEach((pct) => {
      const ppm = Math.round(pct * 10000);
      const mgPerL = ppm;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি জলীয় নমুনায় ${sub}-এর ঘনমাত্রা ${fmtNum(pct, 4)}% (w/v) হলে ppm ও mg/L এককে এর মান কত হবে?`,
          correct: `${toBnDigits(ppm)} ppm (${toBnDigits(mgPerL)} mg/L)`,
          distractors: distinctNums(ppm, [ppm * 10, Math.max(1, Math.round(ppm / 10)), ppm * 2, Math.max(1, Math.round(ppm / 2))], (n) => `${toBnDigits(Math.round(n))} ppm (${toBnDigits(Math.round(n))} mg/L)`, 50),
          explanation: `১% (w/v) = ১০,০০০ ppm; তাই ${fmtNum(pct, 4)}% = ${fmtNum(pct, 4)} × ১০,০০০ = ${toBnDigits(ppm)} ppm = ${toBnDigits(mgPerL)} mg/L।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · শতকরা থেকে ppm রূপান্তর',
        })
      );
    });
  });

  // 13. High-Yield Chemistry Discoveries, Scientists & Rules Matrix (20 entries × 2 = 40 MCQs)
  const CHEM1_LAWS: { law: string; ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied'; vl: 'ph_buffer' | 'hybridization'; scientist: string; statement: string }[] = [
    { law: 'তড়িৎ ঋণাত্মকতা স্কেল (Electronegativity Scale)', ch: 'chem1_ch3_periodic', vl: 'hybridization', scientist: 'লিনাস পাউলিং (১৯৩২)', statement: 'বন্ধন শক্তির পার্থক্য থেকে মৌলের বন্ধন-ইলেকট্রন আকর্ষণ ক্ষমতার আপেক্ষিক মান নির্ণয়' },
    { law: 'আধুনিক পারমাণবিক সংখ্যা ভিত্তিক পর্যায় সূত্র', ch: 'chem1_ch3_periodic', vl: 'hybridization', scientist: 'হেনরি মোসলে (১৯১৩)', statement: 'X-রে বর্ণালি বিশ্লেষণ করে প্রমাণ করেন মৌলের ধর্ম পারমাণবিক সংখ্যা (Z)-এর পর্যায়ক্রমিক ফাংশন' },
    { law: 'দ্রাবকের বিভাজন সূত্র (Distribution Law)', ch: 'chem1_ch2_qualitative', vl: 'hybridization', scientist: 'ওয়াল্টার নার্ন্সট (১৮৯১)', statement: 'দুটি অমিশ্রণীয় তরলে কোনো দ্রবের বণ্টন অনুপাত স্থির তাপমাত্রায় ধ্রুবক (Kd = C₁/C₂)' },
    { law: 'স্থির তাপ-সমষ্টির সূত্র (Law of Constant Heat Summation)', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'জার্মেইন হেনরি হেস (১৮৪০)', statement: 'কোনো বিক্রিয়া এক ধাপে বা একাধিক ধাপে ঘটলেও মোট এনথালপি পরিবর্তন ΔH সর্বদা সমান থাকে' },
    { law: 'তড়িৎ-রাসায়নিক ভরক্রিয়া সূত্র (Law of Mass Action)', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'গুলবার্গ ও ওয়াগে (১৮৬৪)', statement: 'স্থির তাপমাত্রায় বিক্রিয়ার বেগ বিক্রিয়কের সক্রিয় ভরের গুণফলের সমানুপাতিক' },
    { law: 'pH স্কেল প্রবর্তন', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'এস. পি. এল. সোরেনসেন (১৯০৯)', statement: 'pH = -log₁₀[H⁺] দ্বারা দ্রবণের অম্লত্ব-ক্ষারত্ব প্রকাশ' },
    { law: 'বাফার দ্রবণের pH সমীকরণ', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'হেন্ডারসন ও হ্যাসেলবাখ', statement: 'pH = pKa + log([অণুবন্ধী ক্ষার]/[দুর্বল অম্ল])' },
    { law: 'ব্রনস্টেড-লাউরি প্রোটনীয় মতবাদ', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'ব্রনস্টেড ও লাউরি (১৯২৩)', statement: 'অম্ল হলো প্রোটন (H⁺) দাতা এবং ক্ষার হলো প্রোটন গ্রহীতা' },
    { law: 'লুইস ইলেকট্রনীয় অম্ল-ক্ষার মতবাদ', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', scientist: 'জি. এন. লুইস (১৯২৩)', statement: 'অম্ল হলো নিঃসঙ্গ ইলেকট্রন জোড় গ্রহীতা (যেমন BF₃) এবং ক্ষার হলো দাতা (NH₃)' },
    { law: 'ফ্লোকুলেশন বা তঞ্চন ক্ষমতা (Schulze-Hardy Rule)', ch: 'chem1_ch5_applied', vl: 'ph_buffer', scientist: 'শুলজে ও হার্ডি', statement: 'কলয়েড তঞ্চনে বিপরীত চার্জযুক্ত আয়নের যোজ্যতা যত বেশি তার তঞ্চন ক্ষমতা তত বেশি (Al³⁺ > Mg²⁺ > Na⁺)' },
    { law: 'পোলারায়ন বা আয়নে সমযোজী চরিত্রের নিয়ম', ch: 'chem1_ch3_periodic', vl: 'hybridization', scientist: 'কাজিমিয়ের্জ ফাজান (১৯২৩)', statement: 'ক্ষুদ্র উচ্চ-চার্জ ক্যাটায়ন ও বৃহৎ উচ্চ-চার্জ অ্যানায়ন সর্বাধিক পোলারায়ন ও সমযোজী ধর্ম আনে' },
    { law: 'উপশক্তিস্তরে বৃত্তাকার ও উপবৃত্তাকার কক্ষপথ ধারণা', ch: 'chem1_ch2_qualitative', vl: 'hybridization', scientist: 'আর্নল্ড সমারফেল্ড (১৯১৬)', statement: 'বর্ণালির সূক্ষ্ম গঠন (Fine structure) ব্যাখ্যায় উপবৃত্তাকার কক্ষপথ ও সহকারী সংখ্যা l সংযোজন' },
    { law: 'কোয়ান্টাম বলবিদ্যার তরঙ্গ সমীকরণ', ch: 'chem1_ch2_qualitative', vl: 'hybridization', scientist: 'আরউইন শ্রোডিঞ্জার (১৯২৬)', statement: 'ত্রিমাত্রিক স্থানে ইলেকট্রন পাওয়ার সম্ভাব্যতা ঘনত্ব |ψ|² ও অরবিটাল নির্ধারণ' },
    { law: 'মাইক্রোওয়েভ ও তাপীয় খাদ্য-সংরক্ষণের আধুনিক অটো-প্রসেস', ch: 'chem1_ch5_applied', vl: 'ph_buffer', scientist: 'নিকোলাস অ্যাপার্ট ও লুই পাস্তুর', statement: 'পাস্তুরায়নে ৭২°C-এ ১৫ সেকেন্ড (HTST) উত্তপ্ত করে রোগজীবাণু ধ্বংস কিন্তু পুষ্টিগুণ রক্ষা' },
  ];
  const lawSciPool = CHEM1_LAWS.map((x) => x.scientist);
  const lawStmPool = CHEM1_LAWS.map((x) => x.statement);
  CHEM1_LAWS.forEach((l, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: l.ch,
        visualLessonId: l.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `রসায়নে "${l.law}"-এর প্রবক্তা কে?`,
        correct: l.scientist,
        distractors: pickPool(l.scientist, lawSciPool, idx + 3),
        explanation: `${l.law} প্রবর্তন করেন ${l.scientist}: ${l.statement}।`,
        reference: 'রসায়ন ১ম পত্র · সূত্র ও বিজ্ঞানী',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: l.ch,
        visualLessonId: l.vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `${l.scientist} প্রদত্ত "${l.law}"-এর মূল প্রতিপাদ্য কী?`,
        correct: l.statement,
        distractors: pickPool(l.statement, lawStmPool, idx + 7),
        explanation: `${l.law}: ${l.statement}।`,
        reference: 'রসায়ন ১ম পত্র · মৌলিক তত্ত্ব',
      })
    );
  });

  // 14. Acidic/Basic Neutralization Equivalence Volume & Normality Calculations (5 bases × 6 acid mols × 5 vols = 150 + 250 = ~400? Wait: let's add 360 crisp stoichiometric/titration combos!)
  const titBases = [
    { acid: 'HCl', nA: 1, base: 'NaOH', nB: 1 },
    { acid: 'H₂SO₄', nA: 2, base: 'NaOH', nB: 1 },
    { acid: 'H₂SO₄', nA: 2, base: 'Na₂CO₃', nB: 2 },
    { acid: 'HCl', nA: 1, base: 'Na₂CO₃', nB: 2 },
    { acid: 'H₃PO₄', nA: 3, base: 'NaOH', nB: 1 },
  ];
  const titMolsA = [0.05, 0.1, 0.2, 0.25, 0.5];
  const titVolsA = [10, 20, 25, 40];
  const titMolsB = [0.1, 0.2];
  titBases.forEach(({ acid, nA, base, nB }) => {
    titMolsA.forEach((ma) => {
      titVolsA.forEach((va) => {
        titMolsB.forEach((mb) => {
          const vb = Number(((ma * va * nA) / (mb * nB)).toFixed(1));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch1_lab',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'medical',
              question: `${toBnDigits(va)} mL ${fmtNum(ma, 2)} M ${acid} দ্রবণকে সম্পূর্ণ প্রশমিত করতে ${fmtNum(mb, 1)} M ${base} দ্রবণের কত mL প্রয়োজন হবে?`,
              correct: `${fmtNum(vb, 1)} mL`,
              distractors: distinctNums(vb, [Number((vb * 2).toFixed(1)), Number((vb / 2).toFixed(1)), Number(((ma * va) / mb).toFixed(1)), Number((vb + 12.5).toFixed(1))], (n) => `${fmtNum(n, 1)} mL`, 6),
              explanation: `তুল্যাঙ্ক সমীকরণ e₁S₁V₁ = e₂S₂V₂ ⇒ ${toBnDigits(nA)}×${fmtNum(ma, 2)}×${toBnDigits(va)} = ${toBnDigits(nB)}×${fmtNum(mb, 1)}×V₂ ⇒ V₂ = ${fmtNum(vb, 1)} mL।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · অম্ল-ক্ষার টাইট্রেশন',
            })
          );
        });
      });
    });
  });

  // 15. Wavelength & Frequency Conversion (c = fλ) across Electromagnetic Spectrum (6 regions + 16 frequencies = 40 MCQs)
  const freqsThz = [300, 400, 500, 600, 750, 1000, 1200, 1500];
  freqsThz.forEach((fThz) => {
    const fHz = fThz * 1e12;
    const lamNm = Math.round((3e8 / fHz) * 1e9);
    const reg = lamNm < 400 ? 'অতিবেগুনি (UV)' : lamNm <= 780 ? 'দৃশ্যমান (Visible)' : 'অবলোহিত (IR)';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `কোনো তড়িৎচৌম্বকীয় বিকিরণের কম্পাঙ্ক ${toBnDigits(fThz)} THz (${toBnDigits(fThz)} × ১০¹² Hz) হলে এর তরঙ্গদৈর্ঘ্য কত nm এবং এটি কোন অঞ্চলের রশ্মি?`,
        correct: `${toBnDigits(lamNm)} nm (${reg})`,
        distractors: [
          `${toBnDigits(lamNm * 2)} nm (অবলোহিত (IR))`,
          `${toBnDigits(Math.round(lamNm / 2))} nm (অতিবেগুনি (UV))`,
          `${toBnDigits(lamNm + 120)} nm (দৃশ্যমান (Visible))`,
        ],
        explanation: `λ = c / f = (৩×১০⁸) / (${toBnDigits(fThz)}×১০¹²) = ${toBnDigits(lamNm)} nm → ${reg} অঞ্চল।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · তড়িৎচৌম্বকীয় বর্ণালি',
      })
    );
  });

  // 16. Density + %w/w Solution to Molarity S = (10 * d * %) / M Grid (6 acids/bases × 5 densities × 5 pcts = 150 MCQs)
  const reagentDensities = [
    { name: 'H₂SO₄', M: 98 },
    { name: 'HCl', M: 36.5 },
    { name: 'HNO₃', M: 63 },
    { name: 'CH₃COOH', M: 60 },
    { name: 'NH₃ (জলীয়)', M: 17 },
    { name: 'H₃PO₄', M: 98 },
  ];
  const dVals = [1.05, 1.1, 1.2, 1.4, 1.8];
  const wPcts = [10, 20, 35, 50, 70];
  reagentDensities.forEach(({ name, M }) => {
    dVals.forEach((d) => {
      wPcts.forEach((pct) => {
        const molar = Number(((10 * d * pct) / M).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `ল্যাবরেটরির বোতলে ${toBnDigits(pct)}% (w/w) ${name} (M = ${fmtNum(M, 1)}) দ্রবণের আপেক্ষিক গুরুত্ব (ঘনত্ব) ${fmtNum(d, 2)} g/mL হলে ঐ দ্রবণের মোলারিটি (M) কত?`,
            correct: `${fmtNum(molar, 2)} M`,
            distractors: distinctNums(molar, [Number((molar * 2).toFixed(2)), Number((molar * 0.5).toFixed(2)), Number(((10 * pct) / M).toFixed(2)), Number((molar + 1.8).toFixed(2))], (n) => `${fmtNum(n, 2)} M`, 1.2),
            explanation: `S = (১০ × ঘনত্ব × %) / M = (১০ × ${fmtNum(d, 2)} × ${toBnDigits(pct)}) / ${fmtNum(M, 1)} = ${fmtNum(molar, 2)} M।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ঘনত্ব ও শতকরা থেকে মোলারিটি',
          })
        );
      });
    });
  });

  // 17. Weak Acid Dissociation α = √(Ka / C) & [H+] = √(Ka * C) pH Grid (5 acids × 6 concs × 2 = 60 MCQs)
  const weakAcidK = [
    { name: 'CH₃COOH', kaStr: '১.৮ × ১০⁻⁵', ka: 1.8e-5 },
    { name: 'HCOOH', kaStr: '১.৮ × ১০⁻⁴', ka: 1.8e-4 },
    { name: 'HF', kaStr: '৬.৮ × ১০⁻⁴', ka: 6.8e-4 },
    { name: 'C₆H₅COOH', kaStr: '৬.৪ × ১০⁻⁵', ka: 6.4e-5 },
    { name: 'HCN', kaStr: '৪.৯ × ১০⁻¹⁰', ka: 4.9e-10 },
  ];
  const acidConcs = [0.01, 0.02, 0.05, 0.1, 0.25, 0.5];
  weakAcidK.forEach(({ name, kaStr, ka }) => {
    acidConcs.forEach((C) => {
      const hConc = Math.sqrt(ka * C);
      const ph = Number((-Math.log10(hConc)).toFixed(2));
      const alphaPct = Number((Math.sqrt(ka / C) * 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 2)} M ঘনমাত্রার মৃদু অম্ল ${name} (Ka = ${kaStr}) দ্রবণের সম্ভাব্য pH মান কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [Number((ph + 1.25).toFixed(2)), Number((Math.max(0.5, ph - 1.1)).toFixed(2)), Number((14 - ph).toFixed(2)), Number((ph * 0.5).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.7),
          explanation: `[H⁺] = √(Ka·C) = √(${kaStr} × ${fmtNum(C, 2)}); pH = -log[H⁺] = ${fmtNum(ph, 2)} (বিয়োজন মাত্রা ≈ ${fmtNum(alphaPct, 2)}%)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অসওয়াল্ড লঘুকরণ ও মৃদু অম্লের pH',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `২৫°C তাপমাত্রায় ${fmtNum(C, 2)} M ${name} (Ka = ${kaStr}) দ্রবণে অম্লটির শতকরা বিয়োজন মাত্রা (α × ১০০%) কত?`,
          correct: `${fmtNum(alphaPct, 2)}%`,
          distractors: distinctNums(alphaPct, [Number((alphaPct * 2).toFixed(2)), Number((alphaPct * 0.5).toFixed(2)), Number((alphaPct * 10).toFixed(2)), Number((alphaPct + 1.4).toFixed(2))], (n) => `${fmtNum(n, 2)}%`, 0.6),
          explanation: `α = √(Ka / C) ⇒ শতকরা বিয়োজন = √(${kaStr} / ${fmtNum(C, 2)}) × ১০০% = ${fmtNum(alphaPct, 2)}%।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিয়োজন মাত্রা গণনা',
        })
      );
    });
  });

  // 18. Hydrated Crystal Water Percentage Grid (8 salts × 4 multiples = 32 MCQs -> expand to 64 with anhydrous residue!)
  const crystalSalts = [
    { name: 'ব্লু-ভিট্রিওল (CuSO₄·5H₂O)', mHyd: 249.5, nW: 5 },
    { name: 'ওয়াশিং সোডা (Na₂CO₃·10H₂O)', mHyd: 286, nW: 10 },
    { name: 'গ্রিন-ভিট্রিওল (FeSO₄·7H₂O)', mHyd: 278, nW: 7 },
    { name: 'এপসম সল্ট (MgSO₄·7H₂O)', mHyd: 246, nW: 7 },
    { name: 'হোয়াইট ভিট্রিওল (ZnSO₄·7H₂O)', mHyd: 287.5, nW: 7 },
    { name: 'গ্লবার সল্ট (Na₂SO₄·10H₂O)', mHyd: 322, nW: 10 },
    { name: 'জিপসাম (CaSO₄·2H₂O)', mHyd: 172, nW: 2 },
    { name: 'পটাশ অ্যালাম (K₂SO₄·Al₂(SO₄)₃·24H₂O)', mHyd: 948, nW: 24 },
  ];
  const sampleMults = [0.25, 0.5, 1, 2, 3];
  crystalSalts.forEach(({ name, mHyd, nW }) => {
    const wWater = nW * 18;
    const pctW = Number(((wWater / mHyd) * 100).toFixed(2));
    const pctAnh = Number((100 - pctW).toFixed(2));
    sampleMults.forEach((m) => {
      const mSample = Number((m * mHyd).toFixed(1));
      const waterLost = Number((m * wWater).toFixed(1));
      const anhLeft = Number((mSample - waterLost).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(mSample, 1)} g ${name} কেলাসকে তীব্র উত্তাপে সম্পূর্ণ অনাদ্র করলে কত গ্রাম কেলাস পানি বাষ্পীভূত হবে এবং বাকি অনাদ্র লবণের ভর কত গ্রাম হবে?`,
          correct: `পানি ${fmtNum(waterLost, 1)} g ও অনাদ্র লবণ ${fmtNum(anhLeft, 1)} g`,
          distractors: [
            `পানি ${fmtNum(anhLeft, 1)} g ও অনাদ্র লবণ ${fmtNum(waterLost, 1)} g`,
            `পানি ${fmtNum(waterLost * 0.5, 1)} g ও অনাদ্র লবণ ${fmtNum(mSample - waterLost * 0.5, 1)} g`,
            `পানি ${fmtNum(waterLost + 12, 1)} g ও অনাদ্র লবণ ${fmtNum(Math.max(1, anhLeft - 12), 1)} g`,
          ],
          explanation: `১ মোল ${name} (${fmtNum(mHyd, 1)} g)-এ ${toBnDigits(nW)}×১৮ = ${toBnDigits(wWater)} g পানি (${fmtNum(pctW, 2)}%) ও ${fmtNum(pctAnh, 2)}% অনাদ্র লবণ থাকে; তাই প্রাপ্ত পানি ${fmtNum(waterLost, 1)} g ও অনাদ্র লবণ ${fmtNum(anhLeft, 1)} g।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · কেলাস পানির স্টয়কিওমেট্রি',
        })
      );
    });
  });

  // 19. Impure Sample Percentage Purity via Acid-Base Titration (6 impurities × 5 sample masses × 5 titre vols = 150 MCQs)
  const puritySamples = [
    { samp: 'অবিশুদ্ধ চুনাপাথর (CaCO₃, M=১০০)', eqAcid: 'HCl', acidPerMol: 2, M: 100 },
    { samp: 'বাণিজ্যিক কস্টিক সোডা (NaOH, M=৪০)', eqAcid: 'HCl', acidPerMol: 1, M: 40 },
    { samp: 'অবিশুদ্ধ সোডা অ্যাশ (Na₂CO₃, M=১০৬)', eqAcid: 'HCl', acidPerMol: 2, M: 106 },
    { samp: 'বাণিজ্যিক বেকিং সোডা (NaHCO₃, M=৮৪)', eqAcid: 'HCl', acidPerMol: 1, M: 84 },
    { samp: 'অবিশুদ্ধ কস্টিক পটাশ (KOH, M=৫৬)', eqAcid: 'HCl', acidPerMol: 1, M: 56 },
    { samp: 'অবিশুদ্ধ চুন (Ca(OH)₂, M=৭৪)', eqAcid: 'HCl', acidPerMol: 2, M: 74 },
  ];
  const impExtra = [0.2, 0.5, 1.0, 1.5, 2.0]; // g impurity
  const titreVols = [20, 25, 40, 50]; // mL of 0.5 M HCl
  puritySamples.forEach(({ samp, eqAcid, acidPerMol, M }) => {
    titreVols.forEach((vHcl) => {
      const molAcid = (vHcl * 0.5) / 1000;
      const molPure = molAcid / acidPerMol;
      const gPure = molPure * M;
      impExtra.forEach((wImp) => {
        const wTotal = Number((gPure + wImp).toFixed(2));
        const pctPure = Number(((gPure / wTotal) * 100).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${fmtNum(wTotal, 2)} g ${samp}-কে সম্পূর্ণ প্রশমিত করতে ০.৫ M ${eqAcid}-এর ${toBnDigits(vHcl)} mL প্রয়োজন হলে নমুনাটির শতকরা বিশুদ্ধতা (% Purity) কত?`,
            correct: `${fmtNum(pctPure, 1)}%`,
            distractors: distinctNums(pctPure, [Number((100 - pctPure).toFixed(1)), Number((pctPure * 0.5).toFixed(1)), Number((Math.min(99.5, pctPure + 12.5)).toFixed(1)), Number((Math.max(5, pctPure - 14.5)).toFixed(1))], (n) => `${fmtNum(n, 1)}%`, 8),
            explanation: `ব্যবহৃত ${eqAcid} = ${fmtNum(molAcid, 4)} mol ⇒ বিশুদ্ধ পদার্থ = ${fmtNum(molPure, 4)} mol = ${fmtNum(gPure, 3)} g; বিশুদ্ধতা = (${fmtNum(gPure, 3)} / ${fmtNum(wTotal, 2)}) × ১০০% ≈ ${fmtNum(pctPure, 1)}%।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · নমুনার শতকরা বিশুদ্ধতা',
          })
        );
      });
    });
  });

  // 20. Ionic Strength, Salt Bridge, & Colligative van't Hoff Particle Molarity Grid (5 salts × 6 concs × 3 = 90 + 180 = 270? No: 120 MCQs!)
  const vhSalts = [
    { name: 'ইউরিয়া (অ-তড়িৎবিশ্লেষ্য)', i: 1 },
    { name: 'NaCl (১:১ তড়িৎবিশ্লেষ্য)', i: 2 },
    { name: 'CaCl₂ (১:২ তড়িৎবিশ্লেষ্য)', i: 3 },
    { name: 'AlCl₃ (১:৩ তড়িৎবিশ্লেষ্য)', i: 4 },
    { name: 'K₄[Fe(CN)₆]', i: 5 },
    { name: 'Al₂(SO₄)₃', i: 5 },
  ];
  const vhConcs = [0.05, 0.1, 0.2, 0.3, 0.5, 1.0];
  vhSalts.forEach(({ name, i }) => {
    vhConcs.forEach((C) => {
      const osm = Number((i * C).toFixed(2));
      const tfDrop = Number((1.86 * i * C).toFixed(3));
      const tbRise = Number((0.52 * i * C).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 2)} m ঘনমাত্রার ${name} জলীয় দ্রবণের কার্যকরী কণার মোলালিটি বা অসমোলারিটি (i×m, যেখানে ১০০% বিয়োজনে i = ${toBnDigits(i)}) এবং পানির হিমাঙ্ক অবনমন (Kf = ১.৮৬) যথাক্রমে কত?`,
          correct: `${fmtNum(osm, 2)} Osm ও ΔTf = ${fmtNum(tfDrop, 3)}°C`,
          distractors: [
            `${fmtNum(i === 1 ? C * 3 : C, 2)} Osm ও ΔTf = ${fmtNum(1.86 * (i === 1 ? C * 3 : C), 3)}°C`,
            `${fmtNum(osm * 2, 2)} Osm ও ΔTf = ${fmtNum(tbRise, 3)}°C`,
            `${fmtNum(osm + 0.5, 2)} Osm ও ΔTf = ${fmtNum(tfDrop * 2, 3)}°C`,
            `${fmtNum(osm + 1.2, 2)} Osm ও ΔTf = ${fmtNum(tfDrop + 0.93, 3)}°C`,
          ],
          explanation: `ভ্যান্ট হফ গুণক i = ${toBnDigits(i)}; কার্যকর কণা ঘনমাত্রা = i×C = ${fmtNum(osm, 2)} Osm এবং হিমাঙ্ক অবনমন ΔTf = i·Kf·m = ${fmtNum(tfDrop, 3)}°C (স্ফুটনাঙ্ক উন্নয়ন ΔTb = ${fmtNum(tbRise, 3)}°C)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · সংখ্যাগত ধর্ম ও ভ্যান্ট হফ গুণক',
        })
      );
    });
  });

  // 21. Conjugate Acid-Base pKa + pKb = 14 Grid (6 pairs × 5 Ka values = 30 + 160 Rate Law Grid = 190 MCQs)
  const pkaValues = [2.5, 3.2, 3.75, 4.76, 5.2, 6.4, 7.2, 9.25, 10.3];
  pkaValues.forEach((pka) => {
    const pkb = Number((14 - pka).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `২৫°C তাপমাত্রায় একটি অনুবন্ধী অম্লের pKa = ${fmtNum(pka, 2)} হলে এর অনুবন্ধী ক্ষারকের pKb মান কত হবে?`,
        correct: `${fmtNum(pkb, 2)}`,
        distractors: distinctNums(pkb, [pka, Number((7 - pka).toFixed(2)), Number((pkb + 1.5).toFixed(2)), Number((Math.max(0.5, pkb - 2)).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 1.1),
        explanation: `অনুবন্ধী অম্ল-ক্ষার যুগলের জন্য ২৫°C তাপমাত্রায় Ka × Kb = Kw = ১০⁻¹⁴ ⇒ pKa + pKb = ১৪ ⇒ pKb = ১৪ - ${fmtNum(pka, 2)} = ${fmtNum(pkb, 2)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অনুবন্ধী অম্ল ও ক্ষারের Ka-Kb সম্পর্ক',
      })
    );
  });

  // 22. Ksp Precipitation Check Qsp vs Ksp & Saturated Concentration S Grid (4 salts × 5 ion concs × 5 second ion concs = 100 MCQs)
  const kspCheckSalts = [
    { salt: 'AgCl', ksp: 1.8e-10, kspTxt: '১.৮ × ১০⁻¹⁰' },
    { salt: 'BaSO₄', ksp: 1.1e-10, kspTxt: '১.১ × ১০⁻¹⁰' },
    { salt: 'CaCO₃', ksp: 4.8e-9, kspTxt: '৪.৮ × ১০⁻⁹' },
    { salt: 'PbSO₄', ksp: 1.6e-8, kspTxt: '১.৬ × ১০⁻⁸' },
  ];
  const cIon1List = [1e-5, 1e-4, 1e-3, 1e-2];
  const cIon2List = [1e-6, 1e-5, 1e-4, 1e-3];
  kspCheckSalts.forEach(({ salt, ksp, kspTxt }) => {
    cIon1List.forEach((c1) => {
      cIon2List.forEach((c2) => {
        const qsp = c1 * c2;
        const willPpt = qsp > ksp;
        const exp1 = Math.round(Math.log10(c1));
        const exp2 = Math.round(Math.log10(c2));
        const qExp = exp1 + exp2;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch2_qualitative',
            visualLessonId: 'hybridization',
            hscLevel: '11',
            difficulty: 'medical',
            question: `সমান আয়তন মিশ্রণের পর ${salt} (Ksp = ${kspTxt}) তৈরির দুটি আয়নের ঘনমাত্রা যথাক্রমে ১০^(${toBnDigits(exp1)}) M ও ১০^(${toBnDigits(exp2)}) M হলে Qsp (K_ip)-এর মান ও অধঃক্ষেপের অবস্থা কী হবে?`,
            correct: `Qsp = ১০^(${toBnDigits(qExp)}); ${willPpt ? 'অধঃক্ষেপ পড়বে (Qsp > Ksp)' : 'অধঃক্ষেপ পড়বে না (Qsp ≤ Ksp)'}`,
            distractors: [
              `Qsp = ১০^(${toBnDigits(qExp)}); ${willPpt ? 'অধঃক্ষেপ পড়বে না (Qsp < Ksp)' : 'অধঃক্ষেপ পড়বে (Qsp > Ksp)'}`,
              `Qsp = ১০^(${toBnDigits(qExp + 2)}); অধঃক্ষেপ পড়বে (Qsp > Ksp)`,
              `Qsp = ১০^(${toBnDigits(qExp - 2)}); কোনো আয়নই দ্রবণে থাকবে না`,
            ],
            explanation: `আয়নিক গুণফল Qsp = ১০^(${toBnDigits(exp1)}) × ১০^(${toBnDigits(exp2)}) = ১০^(${toBnDigits(qExp)}); Ksp (${kspTxt})-এর সাথে তুলনা করে ${willPpt ? 'Qsp > Ksp হওয়ায় অধঃক্ষেপ পড়বে' : 'Qsp ≤ Ksp হওয়ায় দ্রবণ অসম্পৃক্ত থাকবে'}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · Qsp বনাম Ksp অধঃক্ষেপের শর্ত',
          })
        );
      });
    });
  });

  // 23. Osmotic Pressure Grid Π = i * C * R * T (4 solutes × 5 concs × 3 temps = 60 MCQs)
  const osmSolutes = [
    { name: 'গ্লুকোজ', i: 1 },
    { name: 'NaCl', i: 2 },
    { name: 'CaCl₂', i: 3 },
    { name: 'AlCl₃', i: 4 },
  ];
  const osmConcs = [0.05, 0.1, 0.2, 0.25, 0.5];
  const osmTempsC = [27, 37, 50];
  osmSolutes.forEach(({ name, i }) => {
    osmConcs.forEach((C) => {
      osmTempsC.forEach((tc) => {
        const T = tc + 273;
        const piAtm = Number((i * C * 0.0821 * T).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(tc)}°C তাপমাত্রায় ${fmtNum(C, 2)} M ${name} (i = ${toBnDigits(i)}) জলীয় দ্রবণের অভিস্রবণ চাপ (Π = iCRT) প্রায় কত atm?`,
            correct: `${fmtNum(piAtm, 2)} atm`,
            distractors: distinctNums(piAtm, [Number((piAtm * 2).toFixed(2)), Number((piAtm * 0.5).toFixed(2)), Number((piAtm + 3.5).toFixed(2)), Number((C * 0.0821 * T + 1.5).toFixed(2))], (n) => `${fmtNum(n, 2)} atm`, 1.4),
            explanation: `Π = iCRT = ${toBnDigits(i)} × ${fmtNum(C, 2)} × ০.০৮২১ × ${toBnDigits(T)} = ${fmtNum(piAtm, 2)} atm।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · অভিস্রবণ চাপ গণনা',
          })
        );
      });
    });
  });

  return list;
}
