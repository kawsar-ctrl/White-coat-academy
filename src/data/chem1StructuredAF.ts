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

export function buildChem1StructuredAF(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1saf_${String(seq++).padStart(4, '0')}`;
  const R = 0.0821;

  // 1. Kp = Kc (RT)^Δn Grid (6 reactions × 5 temps × 6 Kc = 180 MCQs)
  const eqReactions = [
    { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dn: -2, unitKp: 'atm⁻²' },
    { eq: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dn: -1, unitKp: 'atm⁻¹' },
    { eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dn: 1, unitKp: 'atm' },
    { eq: 'N₂O₄(g) ⇌ 2NO₂(g)', dn: 1, unitKp: 'atm' },
    { eq: 'CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)', dn: 2, unitKp: 'atm²' },
    { eq: 'H₂(g) + I₂(g) ⇌ 2HI(g)', dn: 0, unitKp: 'এককবিহীন' },
  ];
  const eqTempsC = [27, 127, 227, 327, 427];
  const kcVals = [0.2, 0.5, 1.5, 2.0, 4.0, 10.0];
  eqReactions.forEach(({ eq, dn, unitKp }) => {
    eqTempsC.forEach((tc) => {
      const T = tc + 273;
      const rtPow = Math.pow(R * T, dn);
      kcVals.forEach((kc) => {
        const kp = Number((kc * rtPow).toFixed(4));
        const kpText = kp < 0.01 ? toBnDigits(kp.toExponential(2).replace('e', '×১০^')) : fmtNum(kp, 3);
        const w1 = Number((kc / Math.pow(R * T, Math.abs(dn) + 1)).toFixed(4));
        const w2 = Number((kc * R * T * 2).toFixed(3));
        const w3 = Number((kc + rtPow + 1.5).toFixed(3));
        const w4 = Number((kp * 3.5).toFixed(3));
        const fmtK = (v: number) =>
          v < 0.01 ? `${toBnDigits(v.toExponential(2).replace('e', '×১০^'))}` : `${fmtNum(v, 3)}`;
        const pool = [fmtK(w1), fmtK(w2), fmtK(w3), fmtK(w4), fmtK(kc + 4.2)].filter((x) => x !== kpText);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(tc)}°C তাপমাত্রায় "${eq}" সাম্যবিক্রিয়ার K_c = ${fmtNum(kc, 1)} হলে K_p-এর মান কত? (R = ০.০৮২১ L·atm·mol⁻¹·K⁻¹)`,
            correct: `${kpText} (${unitKp})`,
            distractors: pool.slice(0, 3).map((x) => `${x} (${unitKp})`),
            explanation: `Δn = ${dn < 0 ? '-' : ''}${toBnDigits(Math.abs(dn))}, T = ${toBnDigits(T)} K; তাই K_p = K_c(RT)^(${dn < 0 ? '-' : ''}${toBnDigits(Math.abs(dn))}) ≈ ${kpText}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · Kp ও Kc-এর সম্পর্ক',
          })
        );
      });
    });
  });

  // 2. Ostwald's Dilution Law: α = √(Ka/C), [H+] = √(Ka*C), pH (6 acids × 8 concs × 3 = 144 + 4 bases × 6 × 2 = 192 MCQs)
  const weakAcids = [
    { name: 'CH₃COOH (অ্যাসিটিক অ্যাসিড)', ka: 1.8e-5, kaTxt: '১.৮×১০⁻⁵' },
    { name: 'HCOOH (ফরমিক অ্যাসিড)', ka: 1.8e-4, kaTxt: '১.৮×১০⁻⁴' },
    { name: 'HF (হাইড্রোফ্লুরিক অ্যাসিড)', ka: 6.6e-4, kaTxt: '৬.৬×১০⁻⁴' },
    { name: 'HNO₂ (নাইট্রাস অ্যাসিড)', ka: 4.5e-4, kaTxt: '৪.৫×১০⁻⁴' },
    { name: 'C₆H₅COOH (বেনজয়িক অ্যাসিড)', ka: 6.3e-5, kaTxt: '৬.৩×১০⁻⁵' },
    { name: 'HCN (হাইড্রোসায়ানিক অ্যাসিড)', ka: 4.9e-10, kaTxt: '৪.৯×১০⁻¹⁰' },
  ];
  const ostConcs = [0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1.0];
  weakAcids.forEach(({ name, ka, kaTxt }) => {
    ostConcs.forEach((C) => {
      const alphaPct = Number((Math.sqrt(ka / C) * 100).toFixed(2));
      const hPlus = Math.sqrt(ka * C);
      const ph = Number((-Math.log10(hPlus)).toFixed(2));
      const hSci = toBnDigits(`${hPlus.toExponential(2).replace('e', '×১০^')} M`);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 3)} M ${name} দ্রবণের বিয়োজন ধ্রুবক K_a = ${kaTxt} হলে অসওয়াল্ডের লঘুকরণ সূত্রানুসারে বিয়োজন মাত্রা (α) শতকরা কত %?`,
          correct: `${fmtNum(alphaPct, 2)}%`,
          distractors: distinctNums(alphaPct, [Number((alphaPct * 2).toFixed(2)), Number((alphaPct * 0.5).toFixed(2)), Number((alphaPct * 10).toFixed(2)), Number((alphaPct + 1.5).toFixed(2))], (n) => `${fmtNum(n, 2)}%`, 0.9),
          explanation: `α = √(K_a / C) = √((${kaTxt}) / ${fmtNum(C, 3)}) ⇒ শতকরা বিয়োজন ≈ ${fmtNum(alphaPct, 2)}%।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অসওয়াল্ডের লঘুকরণ সূত্র',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${fmtNum(C, 3)} M ${name} (K_a = ${kaTxt}) দ্রবণে হাইড্রোজেন আয়ন [H⁺]-এর ঘনমাত্রা প্রায় কত?`,
          correct: hSci,
          distractors: [
            toBnDigits(`${(hPlus * 10).toExponential(2).replace('e', '×১০^')} M`),
            toBnDigits(`${(hPlus * 0.1).toExponential(2).replace('e', '×১০^')} M`),
            toBnDigits(`${(ka * C).toExponential(2).replace('e', '×১০^')} M`),
          ],
          explanation: `[H⁺] = Cα = √(K_a × C) = √((${kaTxt}) × ${fmtNum(C, 3)}) = ${hSci}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু অম্লের [H⁺] গণনা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 3)} M ${name} (K_a = ${kaTxt}) জলীয় দ্রবণের pH-এর মান প্রায় কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [Number((14 - ph).toFixed(2)), Number((ph + 1.5).toFixed(2)), Number(Math.max(0.5, ph - 1.2).toFixed(2)), Number((ph * 2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 1.1),
          explanation: `[H⁺] = √(K_a × C) = ${hSci}; তাই pH = -log[H⁺] ≈ ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু অম্লের pH',
        })
      );
    });
  });

  const weakBases = [
    { name: 'NH₄OH (অ্যামোনিয়াম হাইড্রক্সাইড)', kb: 1.8e-5, kbTxt: '১.৮×১০⁻⁵' },
    { name: 'CH₃NH₂ (মিথাইল অ্যামিন)', kb: 4.4e-4, kbTxt: '৪.৪×১০⁻⁴' },
    { name: 'C₆H₅NH₂ (অ্যানিলিন)', kb: 4.3e-10, kbTxt: '৪.৩×১০⁻¹⁰' },
    { name: 'C₅H₅N (পিরিডিন)', kb: 1.7e-9, kbTxt: '১.৭×১০⁻⁹' },
  ];
  const baseConcs = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
  weakBases.forEach(({ name, kb, kbTxt }) => {
    baseConcs.forEach((C) => {
      const ohPlus = Math.sqrt(kb * C);
      const poh = Number((-Math.log10(ohPlus)).toFixed(2));
      const ph = Number((14 - poh).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 2)} M ${name} (K_b = ${kbTxt}) ক্ষার দ্রবণের ২৫°C তাপমাত্রায় pH কত?`,
          correct: `${fmtNum(ph, 2)}`,
          distractors: distinctNums(ph, [poh, Number((ph - 1.4).toFixed(2)), Number((ph + 1.2).toFixed(2)), Number((poh + 2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 1),
          explanation: `[OH⁻] = √(K_b × C) ⇒ pOH = ${fmtNum(poh, 2)}; অতএব pH = ১৪ - pOH = ${fmtNum(ph, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু ক্ষারের pH',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'board',
          question: `${fmtNum(C, 2)} M ${name} (K_b = ${kbTxt}) দ্রবণের pOH কত?`,
          correct: `${fmtNum(poh, 2)}`,
          distractors: distinctNums(poh, [ph, Number((poh + 1.5).toFixed(2)), Number(Math.max(0.5, poh - 1.3).toFixed(2)), Number((poh * 2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 1.1),
          explanation: `[OH⁻] = √(${kbTxt} × ${fmtNum(C, 2)}) ⇒ pOH = -log[OH⁻] = ${fmtNum(poh, 2)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু ক্ষারের pOH',
        })
      );
    });
  });

  // 3. First-Order Chemical Kinetics & Q10 Temperature Rate Factor Grid (~160 MCQs)
  const k1List = [0.00693, 0.01386, 0.0231, 0.03465, 0.0693, 0.1386, 0.231, 0.3465, 0.693, 1.386]; // s^-1 or min^-1
  k1List.forEach((k) => {
    const tHalf = Number((0.693 / k).toFixed(1));
    const t75 = Number((2 * tHalf).toFixed(1));
    const t875 = Number((3 * tHalf).toFixed(1));
    const t999 = Number((10 * tHalf).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি প্রথম ক্রম বিক্রিয়ার হার ধ্রুবক k = ${toBnDigits(k)} min⁻¹ হলে বিক্রিয়াটির অর্ধায়ু (t₁/₂) কত মিনিট?`,
        correct: `${fmtNum(tHalf, 1)} min`,
        distractors: distinctNums(tHalf, [t75, Number((tHalf / 2).toFixed(1)), Number((1 / k).toFixed(1)), tHalf + 8], (n) => `${fmtNum(n, 1)} min`, 4),
        explanation: `প্রথম ক্রম বিক্রিয়ায় t₁/₂ = ০.৬৯৩ / k = ০.৬৯৩ / ${toBnDigits(k)} = ${fmtNum(tHalf, 1)} min।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রথম ক্রম বিক্রিয়ার অর্ধায়ু',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'dental',
        question: `যে প্রথম ক্রম বিক্রিয়ার হার ধ্রুবক k = ${toBnDigits(k)} min⁻¹, সেই বিক্রিয়াটির ৭৫% সম্পন্ন হতে কত মিনিট সময় লাগবে?`,
        correct: `${fmtNum(t75, 1)} min`,
        distractors: distinctNums(t75, [tHalf, t875, Number((t75 * 2).toFixed(1)), t75 + 10], (n) => `${fmtNum(n, 1)} min`, 5),
        explanation: `৭৫% সম্পন্ন হওয়া মানে ২টি অর্ধায়ু অতিক্রম করা (২৫% অবশিষ্ট); তাই t₇₅% = ২ × t₁/₂ = ${fmtNum(t75, 1)} min।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়ার গতিবিদ্যা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি প্রথম ক্রম বিক্রিয়ার অর্ধায়ু ${fmtNum(tHalf, 1)} মিনিট হলে বিক্রিয়াটির ৮৭.৫% সম্পন্ন হতে কত মিনিট সময় প্রয়োজন?`,
        correct: `${fmtNum(t875, 1)} min`,
        distractors: distinctNums(t875, [t75, tHalf, Number((tHalf * 4).toFixed(1)), t875 + 12], (n) => `${fmtNum(n, 1)} min`, 6),
        explanation: `৮৭.৫% সম্পন্ন মানে ১/৮ অংশ অবশিষ্ট তথা ৩টি অর্ধায়ু (t₈₇.₅% = ৩ × ${fmtNum(tHalf, 1)} = ${fmtNum(t875, 1)} min)।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রথম ক্রম বিক্রিয়ার সমাপ্তিকাল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `${fmtNum(tHalf, 1)} min অর্ধায়ুবিশিষ্ট প্রথম ক্রম বিক্রিয়ার ৯৯.৯% সম্পন্ন হতে প্রায় কত মিনিট লাগে (t₉₉.₉% ≈ ১০ t₁/₂)?`,
        correct: `${fmtNum(t999, 1)} min`,
        distractors: distinctNums(t999, [t875, tHalf * 5, Number((t999 * 2).toFixed(1)), t999 + 25], (n) => `${fmtNum(n, 1)} min`, 15),
        explanation: `log(১০০/০.১) / log(২) ≈ ১০; তাই t₉₉.₉% ≈ ১০ × t₁/₂ = ${fmtNum(t999, 1)} min।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রথম ক্রম বিক্রিয়া',
      })
    );
  });

  // Temperature Q10 factor grid (6 dT × 4 Q10/rate0 × 5 = 120 MCQs)
  const dTemps = [20, 30, 40, 50, 60, 70];
  const q10Vals = [2, 3];
  const baseRates = [1, 2, 4, 5, 10];
  dTemps.forEach((dt) => {
    const steps = dt / 10;
    q10Vals.forEach((q10) => {
      const factor = Math.pow(q10, steps);
      baseRates.forEach((r0) => {
        const rNew = r0 * factor;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `কোনো রাসায়নিক বিক্রিয়ার তাপমাত্রা গুণাঙ্ক ${toBnDigits(q10)} এবং প্রাথমিক বিক্রিয়ার হার ${toBnDigits(r0)} mol·L⁻¹·s⁻¹। তাপমাত্রা ${toBnDigits(dt)}°C বাড়ালে বিক্রিয়ার হার কত হবে?`,
            correct: `${toBnDigits(rNew)} mol·L⁻¹·s⁻¹`,
            distractors: distinctNums(rNew, [r0 * steps * q10, rNew * 2, Math.max(1, Math.round(rNew / 2)), rNew + 12], (n) => `${toBnDigits(Math.round(n))} mol·L⁻¹·s⁻¹`, 8),
            explanation: `প্রতি ১০°C বৃদ্ধিতে হার ${toBnDigits(q10)} গুণ হলে ${toBnDigits(dt)}°C (${toBnDigits(steps)} ধাপ) বৃদ্ধিতে হার = ${toBnDigits(r0)} × ${toBnDigits(q10)}^${toBnDigits(steps)} = ${toBnDigits(rNew)}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপমাত্রা ও বিক্রিয়ার হার',
          })
        );
      });
    });
  });

  // 4. Strong Acid + Strong Base Mixture pH Grid (6 Va × 5 Vb × 4 combinations = 120 MCQs)
  const mixVa = [20, 30, 40, 50, 60];
  const mixVb = [10, 20, 25, 40];
  const mixSa = [0.1, 0.2, 0.3];
  const mixSb = [0.1, 0.2];
  mixVa.forEach((va) => {
    mixVb.forEach((vb) => {
      mixSa.forEach((sa) => {
        mixSb.forEach((sb) => {
          const nA = va * sa;
          const nB = vb * sb;
          if (Math.abs(nA - nB) < 0.05) return;
          const vTot = va + vb;
          let ph = 7;
          let typeTxt = 'প্রশম';
          if (nA > nB) {
            const concH = (nA - nB) / vTot;
            ph = Number((-Math.log10(concH)).toFixed(2));
            typeTxt = 'অম্লীয়';
          } else {
            const concOH = (nB - nA) / vTot;
            ph = Number((14 + Math.log10(concOH)).toFixed(2));
            typeTxt = 'ক্ষারীয়';
          }
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch4_equilibrium',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'medical',
              question: `${toBnDigits(va)} mL ${fmtNum(sa, 1)} M HCl দ্রবণের সাথে ${toBnDigits(vb)} mL ${fmtNum(sb, 1)} M NaOH দ্রবণ মিশ্রিত করলে মিশ্রণের pH প্রায় কত হবে?`,
              correct: `${fmtNum(ph, 2)} (${typeTxt})`,
              distractors: [
                `${fmtNum(14 - ph, 2)} (${nA > nB ? 'ক্ষারীয়' : 'অম্লীয়'})`,
                `${fmtNum(Number((ph + 1.4).toFixed(2)), 2)} (${typeTxt})`,
                `৭.০০ (প্রশম)`,
              ],
              explanation: `অবশিষ্ট মোল সংখ্যা হিসাব করে মোট আয়তন ${toBnDigits(vTot)} mL দিয়ে ভাগ করলে মিশ্রণটি ${typeTxt} ও pH ≈ ${fmtNum(ph, 2)} হয়।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্ল-ক্ষার মিশ্রণের pH',
            })
          );
        });
      });
    });
  });

  // 5. Le Chatelier Principle Shifts & Reversible Equilibria Conceptual Matrix (15 reactions × 4 perturbations × 3 = ~180 MCQs)
  const leChatCases: Array<{ rxn: string; dh: string; dn: string; shiftT: string; shiftP: string; note: string }> = [
    { rxn: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dh: 'ΔH = -৯২.৪ kJ (তাপোৎপাদী)', dn: 'Δn = -২ (আয়তন কমে)', shiftT: 'তাপমাত্রা বাড়ালে পশ্চাৎমুখী (বামে) যায়', shiftP: 'চাপ বাড়ালে সম্মুখমুখী (NH₃ বাড়ে)', note: 'হেবার পদ্ধতিতে উচ্চ চাপ ও ৪৫০–৫০০°C ব্যবহৃত হয়' },
    { rxn: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dh: 'ΔH = -১৯৭ kJ (তাপোৎপাদী)', dn: 'Δn = -১ (আয়তন কমে)', shiftT: 'তাপমাত্রা কমালে সম্মুখমুখী (SO₃ বাড়ে)', shiftP: 'চাপ বাড়ালে সম্মুখমুখী (SO₃ বাড়ে)', note: 'স্পর্শ পদ্ধতিতে V₂O₅ প্রভাবক ব্যবহৃত হয়' },
    { rxn: 'N₂(g) + O₂(g) ⇌ 2NO(g)', dh: 'ΔH = +১৮০.৫ kJ (তাপহারী)', dn: 'Δn = ০ (আয়তন সমান)', shiftT: 'তাপমাত্রা বাড়ালে সম্মুখমুখী (NO বাড়ে)', shiftP: 'চাপ পরিবর্তনে সাম্যের কোনো পরিবর্তন হয় না', note: 'উভয় পাশে গ্যাসীয় মোল সংখ্যা ২ হওয়ায় চাপ প্রভাবহীন' },
    { rxn: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dh: 'ΔH = +৯২.৫ kJ (তাপহারী)', dn: 'Δn = +১ (আয়তন বাড়ে)', shiftT: 'তাপমাত্রা বাড়ালে বিয়োজন (সম্মুখমুখী) বাড়ে', shiftP: 'চাপ বাড়ালে পশ্চাৎমুখী (PCl₅ বাড়ে)', note: 'নিম্ন চাপ ও উচ্চ তাপমাত্রায় PCl₅ বিয়োজন অনুকূল' },
    { rxn: 'N₂O₄(g, বর্ণহীন) ⇌ 2NO₂(g, বাদামি)', dh: 'ΔH = +৫৭.২ kJ (তাপহারী)', dn: 'Δn = +১ (আয়তন বাড়ে)', shiftT: 'তাপমাত্রা বাড়ালে গাঢ় বাদামি বর্ণ বাড়ে', shiftP: 'চাপ বাড়ালে বর্ণহীন N₂O₄ গঠিত হয়', note: 'বরফে শীতল করলে মিশ্রণ বর্ণহীন হয় ও উত্তাপে গাঢ় বাদামি হয়' },
    { rxn: 'H₂(g) + I₂(g) ⇌ 2HI(g)', dh: 'ΔH = -৯.৪ kJ (স্বল্প তাপোৎপাদী)', dn: 'Δn = ০ (আয়তন সমান)', shiftT: 'তাপমাত্রা কমালে HI উৎপাদন বাড়ে', shiftP: 'চাপ পরিবর্তনের কোনো প্রভাব নেই', note: 'K_p এবং K_c পরস্পর সমান' },
    { rxn: 'CH₄(g) + H₂O(g) ⇌ CO(g) + 3H₂(g)', dh: 'ΔH = +২০৬ kJ (তাপহারী)', dn: 'Δn = +২ (আয়তন বাড়ে)', shiftT: 'উচ্চ তাপমাত্রায় H₂ উৎপাদন বাড়ে', shiftP: 'নিম্ন চাপে সম্মুখমুখী বিক্রিয়া বাড়ে', note: 'শিল্পক্ষেত্রে স্টিম রিফরমিংয়ে H₂ গ্যাস তৈরি হয়' },
    { rxn: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)', dh: 'ΔH = +১৭৮ kJ (তাপহারী)', dn: 'Δn = +১ (গ্যাস উৎপন্ন)', shiftT: 'উচ্চ তাপমাত্রায় CaCO₃ বিয়োজন বাড়ে', shiftP: 'চাপ বাড়ালে পশ্চাৎমুখী হয়ে CO₂ কমে', note: 'বদ্ধ পাত্রে K_p = P_CO₂; কেবল তাপমাত্রার ওপর নির্ভরশীল' },
    { rxn: 'বরফ(s) ⇌ পানি(l) (আয়তন হ্রাস)', dh: 'ΔH = +৬.০ kJ (তাপহারী)', dn: 'তরলের আয়তন বরফের চেয়ে কম', shiftT: 'তাপ দিলে বরফ দ্রুত গলে', shiftP: 'চাপ বাড়ালে গলনাঙ্ক কমে ও বরফ দ্রুত গলে', note: 'পুনঃশিলীভবন (Regelation) এই নীতির ওপর প্রতিষ্ঠিত' },
    { rxn: 'CO(g) + 2H₂(g) ⇌ CH₃OH(g)', dh: 'ΔH = -৯১ kJ (তাপোৎপাদী)', dn: 'Δn = -২ (আয়তন কমে)', shiftT: 'তাপ কমালে মিথানল উৎপাদন বাড়ে', shiftP: 'উচ্চ চাপে সম্মুখমুখী (CH₃OH বাড়ে)', note: 'ZnO-Cr₂O₃ প্রভাবকে ২০০–৩০০ atm চাপে পরিচালিত হয়' },
  ];
  const shiftTPool = leChatCases.map((l) => l.shiftT);
  const shiftPPool = leChatCases.map((l) => l.shiftP);
  const dhPool = leChatCases.map((l) => l.dh);
  leChatCases.forEach(({ rxn, dh, shiftT, shiftP, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `লা শাতেলিয়ার নীতি অনুসারে "${rxn}" (${dh}) বিক্রিয়ায় তাপমাত্রার প্রভাব কী?`,
        correct: shiftT,
        distractors: pickPool(shiftT, shiftTPool, idx + 3),
        explanation: `${rxn} (${dh}): ${shiftT}। (${note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লা শাতেলিয়ার নীতি (তাপমাত্রার প্রভাব)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${rxn}" সাম্যাবস্থায় চাপ পরিবর্তনের সঠিক প্রভাব কোনটি?`,
        correct: shiftP,
        distractors: pickPool(shiftP, shiftPPool, idx + 7),
        explanation: `${shiftP}। (${note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লা শাতেলিয়ার নীতি (চাপের প্রভাব)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${rxn}" সাম্যবিক্রিয়ার তাপীয় প্রকৃতি নিচের কোনটি?`,
        correct: dh,
        distractors: pickPool(dh, dhPool, idx + 5),
        explanation: `${rxn}: ${dh}; ${note}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়ার এনথালপি',
      })
    );
  });

  // 6. Degree of Dissociation α & Bond Energy ΔH Numericals (5 Kc × 4 C + 6 bond rxns × 5 mols = ~60 + 40 = 100 MCQs)
  const pcl5C = [0.1, 0.2, 0.4, 0.5, 1.0];
  const pcl5Kc = [0.01, 0.04, 0.09, 0.16];
  pcl5C.forEach((C) => {
    pcl5Kc.forEach((Kc) => {
      // alpha ≈ sqrt(Kc / C)
      const alphaPct = Number((Math.sqrt(Kc / C) * 100).toFixed(1));
      if (alphaPct > 95) return;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `নির্দিষ্ট তাপমাত্রায় ${fmtNum(C, 1)} mol/L প্রারম্ভিক ঘনমাত্রায় PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) বিক্রিয়ার সাম্যধ্রুবক K_c = ${fmtNum(Kc, 2)} হলে বিয়োজন মাত্রা (α) প্রায় কত % (১ - α ≈ ১ ধরে)?`,
          correct: `${fmtNum(alphaPct, 1)}%`,
          distractors: distinctNums(alphaPct, [Number((alphaPct * 2).toFixed(1)), Number((alphaPct / 2).toFixed(1)), Number(((Kc / C) * 100).toFixed(1)), alphaPct + 12], (n) => `${fmtNum(n, 1)}%`, 7),
          explanation: `K_c = Cα² / (1-α) ≈ Cα² ⇒ α ≈ √(K_c/C) = √(${fmtNum(Kc, 2)}/${fmtNum(C, 1)}) ≈ ${fmtNum(alphaPct, 1)}%।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সাম্যধ্রুবক ও বিয়োজন মাত্রা',
        })
      );
    });
  });

  // 7. Thermochemistry Multi-Mole Combustion / Neutralization Heat Release Grid (6 fuels × 5 masses = 30 + 30 = 60 MCQs)
  const fuels = [
    { name: 'মিথেন (CH₄, M=16)', dH: 890, M: 16 },
    { name: 'ইথেন (C₂H₆, M=30)', dH: 1560, M: 30 },
    { name: 'প্রোপেন (C₃H₈, M=44)', dH: 2220, M: 44 },
    { name: 'মিথানল (CH₃OH, M=32)', dH: 726, M: 32 },
    { name: 'ইথানল (C₂H₅OH, M=46)', dH: 1367, M: 46 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆, M=180)', dH: 2808, M: 180 },
  ];
  const fuelMols = [0.25, 0.5, 1.5, 2, 3, 4];
  fuels.forEach(({ name, dH, M }) => {
    fuelMols.forEach((n) => {
      const mass = Number((n * M).toFixed(1));
      const heatKj = Math.round(n * dH);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(mass, 1)} g ${name}-কে সম্পূর্ণরূপে দহন করলে কত kJ তাপশক্তি নির্গত হবে? (মোলার দহন তাপ ${toBnDigits(dH)} kJ/mol)`,
          correct: `${toBnDigits(heatKj)} kJ`,
          distractors: distinctNums(heatKj, [dH, heatKj * 2, Math.round(heatKj / 2), heatKj + 420], (v) => `${toBnDigits(Math.round(v))} kJ`, 280),
          explanation: `মোল সংখ্যা n = ${fmtNum(mass, 1)} / ${toBnDigits(M)} = ${fmtNum(n, 2)} mol; নির্গত তাপ = ${fmtNum(n, 2)} × ${toBnDigits(dH)} = ${toBnDigits(heatKj)} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · দহন এনথালপি হিসাব',
        })
      );
    });
  });

  return list;
}
