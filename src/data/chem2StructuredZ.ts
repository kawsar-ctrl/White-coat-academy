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

export function buildChem2StructuredZ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sz_${String(seq++).padStart(4, '0')}`;

  // 1. Acid-Base Titration Volume Grid V1 * S1 * e1 = V2 * S2 * e2 (6 acid-base pairs × 5 V1 × 3 S1 = 90 MCQs)
  const titrPairs = [
    { acid: 'HCl', ea: 1, base: 'NaOH', eb: 1, s2: 0.1 },
    { acid: 'H₂SO₄', ea: 2, base: 'NaOH', eb: 1, s2: 0.2 },
    { acid: 'H₂SO₄', ea: 2, base: 'Na₂CO₃', eb: 2, s2: 0.15 },
    { acid: 'HCl', ea: 1, base: 'Na₂CO₃', eb: 2, s2: 0.25 },
    { acid: 'H₂C₂O₄ (অক্সালিক অ্যাসিড)', ea: 2, base: 'KOH', eb: 1, s2: 0.5 },
    { acid: 'HNO₃', ea: 1, base: 'Ba(OH)₂', eb: 2, s2: 0.1 },
  ];
  const tV1 = [10, 15, 20, 25, 30];
  const tS1 = [0.1, 0.2, 0.4];
  titrPairs.forEach(({ acid, ea, base, eb, s2 }) => {
    tV1.forEach((v1) => {
      tS1.forEach((s1) => {
        const v2 = Number(((v1 * s1 * ea) / (s2 * eb)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(v1)} mL ${toBnDigits(s1)} M ${acid} দ্রবণকে সম্পূর্ণ প্রশমিত করতে ${toBnDigits(s2)} M ${base} দ্রবণের কত mL প্রয়োজন?`,
            correct: `${toBnDigits(v2)} mL`,
            distractors: distinctNums(v2, [Number((v2 * 2).toFixed(2)), Number((v2 / 2).toFixed(2)), Number((v2 + 12.5).toFixed(2)), Number(((v1 * s1) / s2).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} mL`, 7.5),
            explanation: `V₁S₁e₁ = V₂S₂e₂ ⇒ V₂ = (${toBnDigits(v1)} × ${toBnDigits(s1)} × ${toBnDigits(ea)}) / (${toBnDigits(s2)} × ${toBnDigits(eb)}) = ${toBnDigits(v2)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অম্ল-ক্ষার টাইট্রেশন',
          })
        );
      });
    });
  });

  // 2. Molarity <-> ppm Conversion Grid: ppm = Molarity * M * 1000 (8 solutes × 5 molarities × 2 = 80 MCQs)
  const ppmSolutes = [
    { name: 'NaOH', M: 40 },
    { name: 'Na₂CO₃', M: 106 },
    { name: 'H₂SO₄', M: 98 },
    { name: 'NaCl', M: 58.5 },
    { name: 'K₂Cr₂O₇', M: 294 },
    { name: 'KMnO₄', M: 158 },
    { name: 'CaCO₃', M: 100 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', M: 180 },
  ];
  const ppmMols = [0.001, 0.005, 0.01, 0.02, 0.05];
  ppmSolutes.forEach(({ name, M }) => {
    ppmMols.forEach((S) => {
      const ppm = Number((S * M * 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(S)} M ${name} (আণবিক ভর = ${toBnDigits(M)}) জলীয় দ্রবণের ঘনমাত্রা ppm এককে কত?`,
          correct: `${toBnDigits(ppm)} ppm`,
          distractors: distinctNums(ppm, [Number((ppm / 10).toFixed(1)), Number((ppm * 2).toFixed(1)), Number((ppm / 2).toFixed(1)), Number((ppm + 250).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} ppm`, 150),
          explanation: `ppm = মোলারিটি × আণবিক ভর × ১০০০ = ${toBnDigits(S)} × ${toBnDigits(M)} × ১০০০ = ${toBnDigits(ppm)} ppm।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · ppm ঘনমাত্রা রূপান্তর',
        })
      );
      const pct = Number(((S * M) / 10).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(S)} M ${name} (M = ${toBnDigits(M)}) দ্রবণের শতকরা মাত্রা % (w/v) কত?`,
          correct: `${toBnDigits(pct)}%`,
          distractors: distinctNums(pct, [Number((pct * 10).toFixed(3)), Number((pct * 2).toFixed(3)), Number((pct / 2).toFixed(3)), Number((pct + 0.15).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))}%`, 0.08),
          explanation: `% (w/v) = (S × M) / ১০ = (${toBnDigits(S)} × ${toBnDigits(M)}) / ১০ = ${toBnDigits(pct)}%।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · শতকরা (w/v) ঘনমাত্রা',
        })
      );
    });
  });

  // 3. Beer-Lambert Law A = ε * c * l & Absorbance-Transmittance (6 systems × 5 concs = 30 + T/A = 20 = 50 MCQs)
  const epsList = [200, 450, 800, 1200, 2500, 4000];
  const blConcs = [0.0001, 0.0002, 0.0004, 0.0005, 0.001];
  epsList.forEach((eps) => {
    blConcs.forEach((c) => {
      const l = 2; // 2 cm cell
      const A = Number((eps * c * l).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `বিয়ার-ল্যাম্বার্ট সূত্রানুযায়ী ${toBnDigits(l)} cm পুরুত্বের কোষে ${toBnDigits(c)} M দ্রবণের মোলার শোষণ ক্ষমতা ε = ${toBnDigits(eps)} L·mol⁻¹cm⁻¹ হলে শোষণমাত্রা (Absorbance, A) কত?`,
          correct: `${toBnDigits(A)}`,
          distractors: distinctNums(A, [Number((A / 2).toFixed(3)), Number((A * 2).toFixed(3)), Number((A + 0.4).toFixed(3)), Number((A * 5).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))}`, 0.25),
          explanation: `A = ε·c·l = ${toBnDigits(eps)} × ${toBnDigits(c)} × ${toBnDigits(l)} = ${toBnDigits(A)}।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · বিয়ার-ল্যাম্বার্ট সূত্র',
        })
      );
    });
  });

  // 4. Redox Equivalent Mass (M / n-factor) Grid (16 key redox reagents × 2 = 32 MCQs)
  const redoxAgents: Array<{ agent: string; molMass: number; nFactor: number; eqMass: string; change: string }> = [
    { agent: 'KMnO₄ (অম্লীয় মাধ্যমে)', molMass: 158, nFactor: 5, eqMass: '৩১.৬', change: 'MnO₄⁻ (+7) → Mn²⁺ (+2)' },
    { agent: 'KMnO₄ (প্রশম বা মৃদু ক্ষারীয় মাধ্যমে)', molMass: 158, nFactor: 3, eqMass: '৫২.৬৭', change: 'MnO₄⁻ (+7) → MnO₂ (+4)' },
    { agent: 'KMnO₄ (তীব্র ক্ষারীয় মাধ্যমে)', molMass: 158, nFactor: 1, eqMass: '১৫৮.০', change: 'MnO₄⁻ (+7) → MnO₄²⁻ (+6)' },
    { agent: 'K₂Cr₂O₇ (অম্লীয় মাধ্যমে)', molMass: 294, nFactor: 6, eqMass: '৪৯.০', change: 'Cr₂O₇²⁻ (+6) → 2Cr³⁺ (+3)' },
    { agent: 'Na₂S₂O₃ (আয়োডোমিতিতে)', molMass: 158, nFactor: 1, eqMass: '১৫৮.০', change: '2S₂O₃²⁻ (+2) → S₄O₆²⁻ (+2.5)' },
    { agent: 'H₂C₂O₄ (অক্সালিক অ্যাসিড জারণে)', molMass: 90, nFactor: 2, eqMass: '৪৫.০', change: 'C₂O₄²⁻ (+3) → 2CO₂ (+4)' },
    { agent: 'FeSO₄·7H₂O (জারণে)', molMass: 278, nFactor: 1, eqMass: '২৭৮.০', change: 'Fe²⁺ (+2) → Fe³⁺ (+3)' },
    { agent: 'I₂ (আয়োডিন বিজারণে)', molMass: 254, nFactor: 2, eqMass: '১২৭.০', change: 'I₂ (0) → 2I⁻ (-1)' },
    { agent: 'H₂O₂ (বিজারক বা জারক হিসেবে)', molMass: 34, nFactor: 2, eqMass: '১৭.০', change: 'O₂²⁻ (-1) → O₂ (0) বা 2H₂O (-2)' },
    { agent: 'KIO₃ (অম্লীয় KI সহ)', molMass: 214, nFactor: 6, eqMass: '৩৫.৬৭', change: 'IO₃⁻ (+5) → I⁻ (-1)' },
    { agent: 'Na₂C₂O₄ (সোডিয়াম অক্সালেট)', molMass: 134, nFactor: 2, eqMass: '৬৭.০', change: 'C₂O₄²⁻ → 2CO₂' },
    { agent: 'CuSO₄ (KI-এর সাথে আয়োডোমিতি)', molMass: 159.5, nFactor: 1, eqMass: '১৫৯.৫', change: '2Cu²⁺ + 4I⁻ → Cu₂I₂ + I₂' },
    { agent: 'Fe₂(SO₄)₃ (বিজারণে)', molMass: 400, nFactor: 2, eqMass: '২০০.০', change: '2Fe³⁺ → 2Fe²⁺' },
    { agent: 'K₂C₂O₄ (পটাশিয়াম অক্সালেট)', molMass: 166, nFactor: 2, eqMass: '৮৩.০', change: 'C₂O₄²⁻ → 2CO₂' },
    { agent: 'As₂O₃ (জারণে)', molMass: 198, nFactor: 4, eqMass: '৪৯.৫', change: 'As³⁺ (2টি) → As⁵⁺ (2টি)' },
    { agent: 'Mohr লবণ FeSO₄·(NH₄)₂SO₄·6H₂O', molMass: 392, nFactor: 1, eqMass: '৩৯২.০', change: 'Fe²⁺ → Fe³⁺' },
  ];
  const eqPool = redoxAgents.map((r) => r.eqMass);
  const chgPool = redoxAgents.map((r) => r.change);
  redoxAgents.forEach(({ agent, molMass, nFactor, eqMass, change }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${agent} (আণবিক ভর M = ${toBnDigits(molMass)})-এর জারণ-বিজারণ তুল্যাঙ্ক ভর (M/${toBnDigits(nFactor)}) কত?`,
        correct: eqMass,
        distractors: pickPool(eqMass, eqPool, idx + 3),
        explanation: `${agent}-এ তুল্য সংখ্যা e = ${toBnDigits(nFactor)} (${change}); তাই তুল্যাঙ্ক ভর = ${toBnDigits(molMass)} / ${toBnDigits(nFactor)} = ${eqMass}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · জারণ-বিজারণ তুল্যাঙ্ক ভর',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${agent}-এর অর্ধ-বিক্রিয়ায় মূল জারণ সংখ্যার পরিবর্তন ও তুল্য ইলেকট্রন সংখ্যা কোনটি?`,
        correct: `${change} (n = ${toBnDigits(nFactor)})`,
        distractors: pickPool(change, chgPool, idx + 7).map((c, j) => `${c} (n = ${toBnDigits((nFactor + j + 1) % 6 + 1)})`),
        explanation: `${agent}-এ ${change} পরিবর্তনের জন্য মোট ${toBnDigits(nFactor)} মোল ইলেকট্রন আদান-প্রদান হয়।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অর্ধ-বিক্রিয়া ও ইলেকট্রন সংখ্যা',
      })
    );
  });

  // 5. Acid-Base Indicators & Titration Suitability Matrix (12 entries × 3 = 36 MCQs)
  const indicators = [
    { ind: 'মিথাইল অরেঞ্জ', range: '৩.১ – ৪.৪', acidColor: 'লাল / গোলাপি', baseColor: 'হলুদ', bestFor: 'তীব্র অ্যাসিড বনাম মৃদু ক্ষার (যেমন HCl + Na₂CO₃)' },
    { ind: 'মিথাইল রেড', range: '৪.২ – ৬.৩', acidColor: 'লাল', baseColor: 'হলুদ', bestFor: 'তীব্র অ্যাসিড বনাম মৃদু ক্ষার (যেমন HCl + NH₄OH)' },
    { ind: 'ফেনলফথ্যালিন', range: '৮.৩ – ১০.০', acidColor: 'বর্ণহীন', baseColor: 'গোলাপি / ম্যাজেন্টা', bestFor: 'মৃদু অ্যাসিড বনাম তীব্র ক্ষার (যেমন CH₃COOH + NaOH)' },
    { ind: 'ব্রোমোথাইমল ব্লু', range: '৬.০ – ৭.৬', acidColor: 'হলুদ', baseColor: 'নীল', bestFor: 'তীব্র অ্যাসিড বনাম তীব্র ক্ষার (HCl + NaOH)' },
    { ind: 'লিটমাস দ্রবণ', range: '৫.০ – ৮.০', acidColor: 'লাল', baseColor: 'নীল', bestFor: 'সাধারণ অম্ল-ক্ষার শনাক্তকরণ' },
    { ind: 'থাইমল ব্লু (ক্ষারীয় সীমা)', range: '৮.০ – ৯.৬', acidColor: 'হলুদ', baseColor: 'নীল', bestFor: 'দুর্বল অম্লীয় টাইট্রেশন' },
    { ind: 'ফেনল রেড', range: '৬.৮ – ৮.৪', acidColor: 'হলুদ', baseColor: 'লাল', bestFor: 'রক্ত বা জৈব বাফারের প্রশম টাইট্রেশন' },
    { ind: 'কঙ্গো রেড', range: '৩.০ – ৫.০', acidColor: 'নীল-বেগুনি', baseColor: 'কমলা-লাল', bestFor: 'উচ্চ অম্লীয় মাধ্যমে টাইট্রেশন' },
  ];
  const rangePool = indicators.map((i) => i.range);
  const bestPool = indicators.map((i) => i.bestFor);
  const indPool = indicators.map((i) => i.ind);
  indicators.forEach(({ ind, range, acidColor, baseColor, bestFor }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${ind}" নির্দেশকের কার্যকর pH পরিসর (বর্ণ পরিবর্তনের সীমা) কত?`,
        correct: range,
        distractors: pickPool(range, rangePool, idx + 2),
        explanation: `${ind}-এর pH পরিসর ${range} (অম্লীয় বর্ণ: ${acidColor}, ক্ষারীয় বর্ণ: ${baseColor})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · অম্ল-ক্ষার নির্দেশক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${bestFor} টাইট্রেশনে নিচের কোন নির্দেশকটি সর্বাধিক উপযোগী?`,
        correct: ind,
        distractors: pickPool(ind, indPool, idx + 4),
        explanation: `${bestFor} টাইট্রেশনের প্রশমন বিন্দুর pH মান ${range} সীমায় পড়ে, তাই ${ind} সবচেয়ে উপযোগী।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · নির্দেশক নির্বাচন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `${ind} নির্দেশক অম্লীয় ও ক্ষারীয় মাধ্যমে যথাক্রমে কী বর্ণ ধারণ করে?`,
        correct: `অম্লীয়ে ${acidColor} ও ক্ষারীয়ে ${baseColor}`,
        distractors: [
          `অম্লীয়ে ${baseColor} ও ক্ষারীয়ে ${acidColor}`,
          'অম্লীয়ে সবুজ ও ক্ষারীয়ে কালো',
          'অম্লীয়ে বেগুনি ও ক্ষারীয়ে সাদা',
          'উভয় মাধ্যমে বর্ণহীন থাকে',
        ],
        explanation: `${ind} pH < ${range.split(' ')[0]} এ ${acidColor} এবং ক্ষারীয়ে ${baseColor} বর্ণ দেখায়।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · নির্দেশকের বর্ণ পরিবর্তন',
      })
    );
  });

  // 6. Comprehensive Organic Concept Matrix: Aromaticity, Directive Influence, Acidity/Basicity, Isomerism, Biomolecules, Polymers (45 entries × 3 = 135 MCQs)
  const orgConcepts: Array<{ topic: string; ans: string; reason: string }> = [
    { topic: 'হাকেল (Hückel) তত্ত্ব অনুযায়ী অ্যারোমেটিকতার শর্ত', ans: '(4n + 2)টি সঞ্চরণশীল π-ইলেকট্রন ও সমতলীয় চাক্রিক গঠন', reason: 'বেনজিন (৬π), ন্যাপথালিন (১০π), অ্যানথ্রাসিন (১৪π) এবং সাইক্লোপেন্টাডাইইনাইল অ্যানায়ন অ্যারোমেটিক' },
    { topic: 'বেনজিন বলয়ে সক্রিয়কারী অর্থো-প্যারা নির্দেশক মূলক', ans: '–NH₂, –OH, –OCH₃, –NHCOCH₃, –CH₃', reason: '+M বা +I প্রভাবে অর্থো ও প্যারা অবস্থানে ইলেকট্রন ঘনত্ব বৃদ্ধি করে' },
    { topic: 'নিষ্ক্রিয়কারী কিন্তু অর্থো-প্যারা নির্দেশক মূলক (ব্যতিক্রম)', ans: 'হ্যালোজেন মূলক (–F, –Cl, –Br, –I)', reason: '–I প্রভাব (নিষ্ক্রিয়করণ) > +M প্রভাব (অর্থো-প্যারা নির্দেশনা)' },
    { topic: 'বেনজিন বলয়ে নিষ্ক্রিয়কারী মেটা নির্দেশক মূলক', ans: '–NO₂, –CN, –CHO, –COOH, –SO₃H, –COR', reason: 'বলয় থেকে ইলেকট্রন টেনে নেয় ফলে মেটা অবস্থানে অপেক্ষাকৃত কম ঘাটতি থাকে' },
    { topic: 'বেনজিন বলয়ে ইলেকট্রোফিলিক প্রতিস্থাপন সক্রিয়তার ক্রম', ans: 'ফেনল > অ্যানিলিন > টলুইন > বেনজিন > ক্লোরোবেনজিন > নাইট্রোবেনজিন', reason: '+M দাতা মূলক বিক্রিয়া বেগ বাড়ায় এবং –NO₂ তীব্রভাবে কমায়' },
    { topic: 'SN2 বনাম SN1 বিক্রিয়ার সক্রিয়তার ক্রম (অ্যালকাইল হ্যালাইড)', ans: 'SN2: মিথাইল > ১° > ২° > ৩° এবং SN1: ৩° > ২° > ১° > মিথাইল', reason: 'SN2 এক ধাপে ঘটে (স্টেরিক বাধা প্রধান); SN1 দুই ধাপে (কার্বোক্যাটায়ন স্থায়িত্ব প্রধান)' },
    { topic: 'হ্যালাইডের সক্রিয়তার ক্রম (R–X বন্ধন ভাঙার ক্ষেত্রে)', ans: 'R–I > R–Br > R–Cl > R–F', reason: 'C–I বন্ধন দীর্ঘ ও দুর্বলতম হওয়ায় সহজে ভেঙে যায়' },
    { topic: 'জ্যামিতিক (সিস-ট্রান্স) সমাণুতা প্রদর্শনের অপরিহার্য শর্ত', ans: 'C=C দ্বিবন্ধন বা চাক্রিক অণুর কার্বনে দুটি ভিন্ন মূলক (abC=Cab)', reason: 'একই কার্বনে দুটি অভিন্ন মূলক থাকলে (যেমন প্রোপিন) জ্যামিতিক সমাণুতা দেখা যায় না' },
    { topic: 'আলোক সক্রিয় (অপটিক্যাল) সমাণুতার প্রধান শর্ত', ans: 'অপ্রতিসম কাইরাল কার্বন (৪টি ভিন্ন গ্রুপ) ও অপ্রতিসাম্যতা (অ্যাসিমেট্রি)', reason: 'মেসো-টারটারিক অ্যাসিডে ২টি কাইরাল কার্বন থাকলেও প্রতিসাম্য তলের কারণে আলোক নিষ্ক্রিয়' },
    { topic: 'ল্যাকটিক অ্যাসিড ও ২-বিউটানলের আলোক সমাণুর সংখ্যা', ans: '১টি কাইরাল কার্বনের জন্য ২ⁿ = ২টি আলোক সক্রিয় (d ও l)', reason: 'সমমোলার d ও l মিশ্রণকে রেসিমিক মিশ্রণ বলে যা আলোক নিষ্ক্রিয়' },
    { topic: 'অ্যামিনের ক্ষারকীয়তার সঠিক ক্রম (জলীয় দ্রবণে মিথাইল অ্যামিন)', ans: '(CH₃)₂NH (২°) > CH₃NH₂ (১°) > (CH₃)₃N (৩°) > NH₃ > C₆H₅NH₂', reason: '+I প্রভাব ও হাইড্রেশন স্থায়িত্বের সম্মিলিত প্রভাবে ২° অ্যামিন সর্বাধিক ক্ষারীয়' },
    { topic: 'জলীয় দ্রবণে ইথাইল অ্যামিনসমূহের ক্ষারকীয়তার ক্রম', ans: '(C₂H₅)₂NH (২°) > (C₂H₅)₃N (৩°) > C₂H₅NH₂ (১°) > NH₃', reason: 'বড় ইথাইল মূলকে +I প্রভাব বেশি হওয়ায় ৩° অবস্থান ১°-এর আগে থাকে' },
    { topic: 'অ্যানিলিন অ্যামোনিয়া অপেক্ষা দুর্বল ক্ষার হওয়ার কারণ', ans: 'নাইট্রোজেনের নিঃসঙ্গ ইলেকট্রন জোড় বেনজিন রিং-এ রেজোন্যান্সে অংশ নেয়', reason: 'ইলেকট্রন প্রাপ্যতা কমে যাওয়ায় H⁺ গ্রহণের প্রবণতা হ্রাস পায়' },
    { topic: 'কার্বক্সিলিক অ্যাসিডের অম্লত্বের ক্রম (ক্লোরো-প্রতিস্থাপিত)', ans: 'CCl₃COOH > CHCl₂COOH > CH₂ClCOOH > HCOOH > CH₃COOH', reason: '–Cl এর ইলেকট্রন আকর্ষী (–I) প্রভাবে কনজুগেট বেস স্থিতিশীল হয়' },
    { topic: 'ফেনল অ্যালকোহল অপেক্ষা বেশি অম্লীয় হওয়ার কারণ', ans: 'ফিনোক্সাইড আয়ন (C₆H₅O⁻) রেজোন্যান্স দ্বারা সুস্থিত হয়', reason: 'অ্যালকোক্সাইড (RO⁻)-এ কোনো অনুরণন না থাকায় প্রোটন ছাড়ার প্রবণতা কম' },
    { topic: 'ইথানল, ফেনল, পানি ও অ্যাসিটিক অ্যাসিডের অম্লত্ব ক্রম', ans: 'CH₃COOH > H₂CO₃ > C₆H₅OH > H₂O > CH₃CH₂OH', reason: 'তাই CH₃COOH NaHCO₃-এর সাথে CO₂ দেয় কিন্তু ফেনল দেয় না' },
    { topic: 'ডাইস্যাকারাইড সুক্রোজ (আখের চিনি)-এর আর্দ্রবিশ্লেষণ উৎপাদ', ans: 'গ্লুকোজ + ফ্রুক্টোজ (অবিজারক শর্করা)', reason: 'C1–C2 গ্লাইকোসাইড বন্ধনে উভয় অ্যানোমেরিক কার্বন যুক্ত থাকায় সুক্রোজ অবিজারক' },
    { topic: 'ইনভার্ট চিনি (Invert sugar) বলতে কী বোঝায়', ans: 'সুক্রোজ আর্দ্রবিশ্লেষণে প্রাপ্ত সমমোলার D-গ্লুকোজ ও D-ফ্রুক্টোজ মিশ্রণ', reason: 'সুক্রোজ (+৬৬.৫°) থেকে বামাবর্তী (−১৯.৮°) মিশ্রণে আলোক আবর্তনের দিক উল্টে যায়' },
    { topic: 'দুধের শর্করা ল্যাকটোজ ও মল্টোজের মনোমার একক', ans: 'ল্যাকটোজ = গ্লুকোজ + গ্যালাকটোজ; মল্টোজ = α-গ্লুকোজ + α-গ্লুকোজ', reason: 'ল্যাকটোজ ও মল্টোজ উভয়ই বিজারক ডাইস্যাকারাইড (টলেন/ফেহলিংয়ে সাড়া দেয়)' },
    { topic: 'স্টার্চ (অ্যামাইলোজ-অ্যামাইলোপেকটিন) বনাম সেলুলোজ বন্ধন', ans: 'স্টার্চে α-১,৪ ও α-১,৬ এবং সেলুলোজে β-১,৪ গ্লাইকোসাইডিক বন্ধন', reason: 'মানবদেহে সেলুলেজ এনজাইম না থাকায় সেলুলোজ হজম হয় না' },
    { topic: 'অ্যামিনো অ্যাসিডের জুইটার আয়ন (Zwitterion) ও আইসোইলেকট্রিক বিন্দু', ans: 'একই অণুতে –NH₃⁺ ও –COO⁻ দ্বিমেরু আয়ন; নির্দিষ্ট pH-এ তড়িৎ-নিরপেক্ষ', reason: 'জুইটার আয়ন গঠনের কারণে অ্যামিনো অ্যাসিড উচ্চ গলনাঙ্কবিশিষ্ট স্ফটিকাকার কঠিন' },
    { topic: 'পলিথিন, PVC ও টেফলন (PTFE)-এর মনোমার একক', ans: 'যথাক্রমে ইথিন (CH₂=CH₂), ভিনাইল ক্লোরাইড ও টেট্রাফ্লোরোইথিন (CF₂=CF₂)', reason: 'এগুলো শৃঙ্খল বা সংযোজন (Addition) পলিমারাইজেশনে গঠিত' },
    { topic: 'নাইলন-৬,৬ পলিমারের মনোমার ও সংযোগ বন্ধন', ans: 'হেক্সামিথিলিন ডাইঅ্যামিন + অ্যাডিপিক অ্যাসিড (অ্যামাইড বন্ধন)', reason: 'উভয় মনোমারে ৬টি করে কার্বন থাকায় একে নাইলন-৬,৬ বলা হয়' },
    { topic: 'টেরিলিন বা ড্যাক্রন (পলিয়েস্টার) তন্তুর মনোমার', ans: 'ইথিলিন গ্লাইকল + টেরেপথ্যালিক অ্যাসিড', reason: 'ঘনীভবন পলিমারাইজেশনে পানি অপসারণের মাধ্যমে এস্টার বন্ধন গঠিত হয়' },
    { topic: 'ব্যাকেলাইট ও মেলামাইন ফরমালডিহাইড রেজিন', ans: 'ফেনল + ফরমালডিহাইড (ব্যাকেলাইট) এবং মেলামাইন + ফরমালডিহাইড', reason: 'থার্মোসেটিং প্লাস্টিক হওয়ায় গরম করলে গলে না বরং স্থায়ী শক্ত হয়' },
    { topic: 'প্রাকৃতিক রাবার ও ভলকানাইজেশন প্রক্রিয়া', ans: 'সিস-পলিআইসোপ্রিন; ৩%–৫% সালফারসহ উত্তপ্ত করে স্থিতিস্থাপকতা বৃদ্ধি', reason: 'সালফার ক্রস-লিংক তৈরি করে রাবারকে শক্ত ও টেকসই করে' },
    { topic: 'বায়োডিগ্রেডেবল পলিমার PHBV-এর মনোমার', ans: '৩-হাইড্রোক্সিবিউটাইরিক অ্যাসিড ও ৩-হাইড্রোক্সিভ্যালিরিক অ্যাসিড', reason: 'অস্ত্রোপচারের সেলাই (Sutures) ও বিশেষ প্যাকেজিংয়ে ব্যবহৃত হয়' },
    { topic: 'কাইরাল নয় কিন্তু আলোক নিষ্ক্রিয় নয় — গ্লিসার‍্যালডিহাইডের D/L কনফিগারেশন', ans: '১ম কাইরাল কার্বনে –OH ডানদিকে থাকলে D এবং বামদিকে থাকলে L', reason: 'সমস্ত মনোস্যাকারাইডের আপেক্ষিক কনফিগারেশনের ভিত্তি গ্লিসার‍্যালডিহাইড' },
    { topic: 'মিথেন, ইথিন ও ইথাইনের C–H বন্ধনের অম্লীয়তা ক্রম', ans: 'HC≡CH (sp, ৫০% s) > CH₂=CH₂ (sp², ৩৩%) > CH₃–CH₃ (sp³, ২৫%)', reason: 's-চরিত্র বাড়লে কার্বনের তড়িৎ ঋণাত্মকতা বাড়ে ও প্রোটন দান সহজ হয়' },
    { topic: 'কার্বোক্যাটায়ন ও মুক্ত মূলকের স্থায়িত্বের ক্রম', ans: 'বেনজাইল ≈ অ্যালিল > ৩° > ২° > ১° > CH₃⁺', reason: 'হাইপারকনজুগেশন (α-H) ও রেজোন্যান্স যত বেশি, স্থায়িত্ব তত বেশি' },
  ];
  const orgAnsPool = orgConcepts.map((c) => c.ans);
  const orgTopicPool = orgConcepts.map((c) => c.topic);
  orgConcepts.forEach(({ topic, ans, reason }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক বৈজ্ঞানিক তথ্য বা ক্রম কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, orgAnsPool, idx + 3),
        explanation: `${topic}: ${ans}। ব্যাখ্যা: ${reason}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব রসায়নের মূলনীতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${ans}" — এই জৈব রাসায়নিক বৈশিষ্ট্য বা ক্রমটি কোন বিষয়ের জন্য প্রযোজ্য? (${reason})`,
        correct: topic,
        distractors: pickPool(topic, orgTopicPool, idx + 9),
        explanation: `${reason} — এটি "${topic}" বিষয়টির অন্তর্ভুক্ত।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · প্রাসঙ্গিক বিশ্লেষণ',
      })
    );
  });

  // 7. Empirical Formula / Mole Percentage & Hydrocarbon Isomer Counts (45 MCQs)
  const alkaneIsomers = [
    { formula: 'C₄H₁₀ (বিউটেন)', count: '২টি', names: 'n-বিউটেন ও আইসোবিউটেন' },
    { formula: 'C₅H₁₂ (পেন্টেন)', count: '৩টি', names: 'n-পেন্টেন, আইসোপেন্টেন ও নিওপেন্টেন' },
    { formula: 'C₆H₁₄ (হেক্সেন)', count: '৫টি', names: 'n-হেক্সেনসহ ৫টি গাঠনিক সমাণু' },
    { formula: 'C₇H₁₆ (হেপ্টেন)', count: '৯টি', names: '৯টি গাঠনিক সমাণু' },
    { formula: 'C₄H₈ (বিউটিন-অ্যালকিন শুধু)', count: '৪টি (জ্যামিতিকসহ)', names: 'বিউট-১-ইন, সিস- ও ট্রান্স-বিউট-২-ইন, ২-মিথাইলপ্রোপিন' },
    { formula: 'ডাইক্লোরোবেনজিন C₆H₄Cl₂', count: '৩টি', names: 'অর্থো-, মেটা- ও প্যারা-ডাইক্লোরোবেনজিন' },
    { formula: 'ট্রাইব্রোমোবেনজিন C₆H₃Br₃', count: '৩টি', names: '১,২,৩-, ১,২,৪- ও ১,৩,৫-ট্রাইব্রোমোবেনজিন' },
    { formula: 'C₄H₁₀O (অ্যালকোহল + ইথার)', count: '৭টি (৪ অ্যালকোহল + ৩ ইথার)', names: '৪টি অ্যালকোহল ও ৩টি ইথার গাঠনিক সমাণু' },
    { formula: 'C₃H₆O (অ্যালডিহাইড + কিটোন কার্যকরী)', count: '২টি প্রধান কার্বনাইল', names: 'প্রোপান্যাল ও প্রোপানোন' },
    { formula: 'C₂H₆O (অ্যালকোহল-ইথার কার্যকরী)', count: '২টি', names: 'ইথানল (CH₃CH₂OH) ও ডাইমিথাইল ইথার (CH₃OCH₃)' },
  ];
  const countPool = alkaneIsomers.map((a) => a.count);
  const nameListPool = alkaneIsomers.map((a) => a.names);
  alkaneIsomers.forEach(({ formula, count, names }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${formula} আণবিক সংকেতবিশিষ্ট যৌগের সম্ভাব্য সমাণুর সংখ্যা কতটি?`,
        correct: count,
        distractors: pickPool(count, countPool, idx + 2),
        explanation: `${formula}-এর সমাণু সংখ্যা ${count} (${names})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · গাঠনিক সমাণু সংখ্যা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'board',
        question: `${formula}-এর প্রসিদ্ধ সমাণুগুলোর সঠিক সেট কোনটি?`,
        correct: names,
        distractors: pickPool(names, nameListPool, idx + 5),
        explanation: `${formula}-এ মোট ${count} সমাণু গঠিত হয়: ${names}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · সমাণুর উদাহরণ',
      })
    );
  });

  // 8. Redox Titration Stoichiometry Grid (KMnO4 & K2Cr2O7 vs Fe2+ / C2O4^2-) (60 MCQs)
  const oxList = [
    { ox: 'KMnO₄ (অম্লীয়)', eOx: 5, sOx: 0.02 },
    { ox: 'K₂Cr₂O₇ (অম্লীয়)', eOx: 6, sOx: 0.05 },
    { ox: 'KMnO₄ (অম্লীয়)', eOx: 5, sOx: 0.04 },
  ];
  const redList = [
    { red: 'FeSO₄ (Fe²⁺)', eRed: 1, vRed: 25 },
    { red: 'H₂C₂O₄ (অক্সালিক অ্যাসিড)', eRed: 2, vRed: 20 },
    { red: 'FeSO₄ (Fe²⁺)', eRed: 1, vRed: 50 },
    { red: 'Na₂C₂O₄', eRed: 2, vRed: 25 },
  ];
  const sRedGrid = [0.1, 0.2, 0.25, 0.3, 0.4];
  oxList.forEach(({ ox, eOx, sOx }) => {
    redList.forEach(({ red, eRed, vRed }) => {
      sRedGrid.forEach((sRed) => {
        const vOx = Number(((vRed * sRed * eRed) / (sOx * eOx)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(vRed)} mL ${toBnDigits(sRed)} M ${red} দ্রবণকে অম্লীয় মাধ্যমে সম্পূর্ণ জারিত করতে ${toBnDigits(sOx)} M ${ox} দ্রবণের কত mL প্রয়োজন?`,
            correct: `${toBnDigits(vOx)} mL`,
            distractors: distinctNums(vOx, [Number((vOx * 2).toFixed(2)), Number((vOx / 2).toFixed(2)), Number((vOx + 15).toFixed(2)), Number(((vRed * sRed) / sOx).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} mL`, 9),
            explanation: `V₁S₁e₁ = V₂S₂e₂ ⇒ V(${ox}) = (${toBnDigits(vRed)} × ${toBnDigits(sRed)} × ${toBnDigits(eRed)}) / (${toBnDigits(sOx)} × ${toBnDigits(eOx)}) = ${toBnDigits(vOx)} mL।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · রেডক্স টাইট্রেশন',
          })
        );
      });
    });
  });

  return list;
}
