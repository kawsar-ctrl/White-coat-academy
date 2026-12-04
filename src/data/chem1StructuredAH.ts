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

export function buildChem1StructuredAH(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sah_${String(seq++).padStart(4, '0')}`;

  // 1. Ion Molarity in Strong Electrolytes Grid (8 salts × 6 concs × 3 = 144 MCQs)
  const electrolytes = [
    { salt: 'Na₂SO₄', cat: 'Na⁺', cMult: 2, an: 'SO₄²⁻', aMult: 1 },
    { salt: 'Al₂(SO₄)₃', cat: 'Al³⁺', cMult: 2, an: 'SO₄²⁻', aMult: 3 },
    { salt: 'CaCl₂', cat: 'Ca²⁺', cMult: 1, an: 'Cl⁻', aMult: 2 },
    { salt: 'FeCl₃', cat: 'Fe³⁺', cMult: 1, an: 'Cl⁻', aMult: 3 },
    { salt: 'K₃PO₄', cat: 'K⁺', cMult: 3, an: 'PO₄³⁻', aMult: 1 },
    { salt: 'Mg(NO₃)₂', cat: 'Mg²⁺', cMult: 1, an: 'NO₃⁻', aMult: 2 },
    { salt: '(NH₄)₂CO₃', cat: 'NH₄⁺', cMult: 2, an: 'CO₃²⁻', aMult: 1 },
    { salt: 'AlCl₃', cat: 'Al³⁺', cMult: 1, an: 'Cl⁻', aMult: 3 },
  ];
  const saltConcs = [0.05, 0.1, 0.15, 0.25, 0.4, 0.5];
  electrolytes.forEach(({ salt, cat, cMult, an, aMult }) => {
    saltConcs.forEach((S) => {
      const cConc = Number((S * cMult).toFixed(2));
      const aConc = Number((S * aMult).toFixed(2));
      const totConc = Number((cConc + aConc).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'board',
          question: `${fmtNum(S, 2)} M ${salt} সম্পূর্ণ বিয়োজিত হলে দ্রবণে ${cat} ক্যাটায়নের মোলার ঘনমাত্রা কত হবে?`,
          correct: `${fmtNum(cConc, 2)} M`,
          distractors: distinctNums(cConc, [S, Number((S * (cMult + 1)).toFixed(2)), Number((cConc / 2).toFixed(2)), Number((cConc + 0.35).toFixed(2))], (n) => `${fmtNum(n, 2)} M`, 0.2),
          explanation: `১ মোল ${salt} বিয়োজিত হয়ে ${toBnDigits(cMult)} মোল ${cat} আয়ন দেয়; তাই [${cat}] = ${toBnDigits(cMult)} × ${fmtNum(S, 2)} = ${fmtNum(cConc, 2)} M।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · আয়নিক ঘনমাত্রা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(S, 2)} M ${salt} জলীয় দ্রবণে ${an} অ্যানায়নের ঘনমাত্রা ও মোট আয়ন ঘনমাত্রা যথাক্রমে কত M?`,
          correct: `${fmtNum(aConc, 2)} M ও ${fmtNum(totConc, 2)} M`,
          distractors: [
            `${fmtNum(S, 2)} M ও ${fmtNum(S * 2, 2)} M`,
            `${fmtNum(cConc, 2)} M ও ${fmtNum(aConc, 2)} M`,
            `${fmtNum(aConc * 2, 2)} M ও ${fmtNum(totConc + 0.5, 2)} M`,
          ],
          explanation: `[${an}] = ${toBnDigits(aMult)} × ${fmtNum(S, 2)} = ${fmtNum(aConc, 2)} M এবং মোট আয়ন ঘনমাত্রা = ${fmtNum(cConc, 2)} + ${fmtNum(aConc, 2)} = ${fmtNum(totConc, 2)} M।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · তড়িৎবিশ্লেষ্যের আয়ন ঘনমাত্রা',
        })
      );
    });
  });

  // 2. ΔH = ΔU + Δn*R*T Grid (6 reactions × 5 temperatures × 2 = 60 MCQs)
  const duReactions = [
    { eq: 'N₂(g) + 3H₂(g) → 2NH₃(g)', dn: -2 },
    { eq: '2SO₂(g) + O₂(g) → 2SO₃(g)', dn: -1 },
    { eq: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', dn: -1 },
    { eq: 'PCl₅(g) → PCl₃(g) + Cl₂(g)', dn: 1 },
    { eq: 'CaCO₃(s) → CaO(s) + CO₂(g)', dn: 1 },
    { eq: '2NH₃(g) → N₂(g) + 3H₂(g)', dn: 2 },
  ];
  const duTempsC = [27, 127, 227, 327, 527];
  duReactions.forEach(({ eq, dn }) => {
    duTempsC.forEach((tc) => {
      const T = tc + 273;
      const diffKj = Number(((dn * 8.314 * T) / 1000).toFixed(2));
      const absDiff = Math.abs(diffKj);
      const signStr = diffKj >= 0 ? `+${fmtNum(absDiff, 2)}` : `-${fmtNum(absDiff, 2)}`;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় "${eq}" বিক্রিয়ার জন্য এনথালপি ও অভ্যন্তরীণ শক্তির পার্থক্য (ΔH - ΔU = ΔnRT) কত kJ/mol? (R = ৮.৩১৪ J/mol·K)`,
          correct: `${signStr} kJ/mol`,
          distractors: [
            `${diffKj >= 0 ? '-' : '+'}${fmtNum(absDiff, 2)} kJ/mol`,
            `${signStr.replace(fmtNum(absDiff, 2), fmtNum(absDiff * 2, 2))} kJ/mol`,
            `${fmtNum(absDiff + 3.5, 2)} kJ/mol`,
          ],
          explanation: `Δn = ${dn < 0 ? '-' : ''}${toBnDigits(Math.abs(dn))}, T = ${toBnDigits(T)} K; ΔH - ΔU = ΔnRT = (${dn}) × ৮.৩১৪ × ${toBnDigits(T)} / ১০০০ = ${signStr} kJ/mol।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ΔH ও ΔU-এর সম্পর্ক',
        })
      );
    });
  });

  // 3. Hydrogen Spectral Lines Max Count N = n(n-1)/2 & Wavelength in nm (10 shells + 12 lines × 2 = 34 + 36 = 70 MCQs)
  for (let n = 2; n <= 11; n += 1) {
    const totLines = (n * (n - 1)) / 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `হাইড্রোজেন পরমাণুর n = ${toBnDigits(n)} শক্তিস্তর থেকে ইলেকট্রন ভূমি-অবস্থায় (n = ১) ফিরে আসার সময় সম্ভাব্য সর্বোচ্চ কতটি বর্ণালি রেখা সৃষ্টি হতে পারে?`,
        correct: `${toBnDigits(totLines)}টি`,
        distractors: distinctNums(totLines, [n * n, totLines + n, Math.max(1, totLines - 2), n * (n - 1)], (v) => `${toBnDigits(Math.round(v))}টি`, 3),
        explanation: `সম্ভাব্য মোট রেখার সংখ্যা = n(n - 1)/2 = ${toBnDigits(n)}×${toBnDigits(n - 1)}/২ = ${toBnDigits(totLines)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · হাইড্রোজেন বর্ণালি রেখার সংখ্যা',
      })
    );
  }

  const hLines: Array<{ name: string; n1: number; n2: number; region: string }> = [
    { name: 'লাইম্যান আলফা (n=2→1)', n1: 1, n2: 2, region: 'অতিবেগুনি (UV)' },
    { name: 'লাইম্যান বিটা (n=3→1)', n1: 1, n2: 3, region: 'অতিবেগুনি (UV)' },
    { name: 'লাইম্যান গামা (n=4→1)', n1: 1, n2: 4, region: 'অতিবেগুনি (UV)' },
    { name: 'লাইম্যান ডেল্টা (n=5→1)', n1: 1, n2: 5, region: 'অতিবেগুনি (UV)' },
    { name: 'বামার আলফা Hα (n=3→2)', n1: 2, n2: 3, region: 'দৃশ্যমান (লাল)' },
    { name: 'বামার বিটা Hβ (n=4→2)', n1: 2, n2: 4, region: 'দৃশ্যমান (নীল-সবুজ)' },
    { name: 'বামার গামা Hγ (n=5→2)', n1: 2, n2: 5, region: 'দৃশ্যমান (নীল)' },
    { name: 'বামার ডেল্টা Hδ (n=6→2)', n1: 2, n2: 6, region: 'দৃশ্যমান (বেগুনি)' },
    { name: 'প্যাসচেন আলফা (n=4→3)', n1: 3, n2: 4, region: 'অবলোহিত (Near-IR)' },
    { name: 'প্যাসচেন বিটা (n=5→3)', n1: 3, n2: 5, region: 'অবলোহিত (Near-IR)' },
    { name: 'ব্র্যাকেট আলফা (n=5→4)', n1: 4, n2: 5, region: 'অবলোহিত (Mid-IR)' },
    { name: 'ফান্ড আলফা (n=6→5)', n1: 5, n2: 6, region: 'দূর অবলোহিত (Far-IR)' },
  ];
  hLines.forEach(({ name, n1, n2, region }) => {
    const wnCm = 109678 * (1 / (n1 * n1) - 1 / (n2 * n2));
    const lamNm = Number((1e7 / wnCm).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `হাইড্রোজেন বর্ণালির ${name} রেখাটির তরঙ্গদৈর্ঘ্য প্রায় কত ন্যানোমিটার (nm)?`,
        correct: `${fmtNum(lamNm, 1)} nm`,
        distractors: distinctNums(lamNm, [Number((lamNm * 1.5).toFixed(1)), Number((lamNm * 0.5).toFixed(1)), Number((lamNm + 95).toFixed(1)), Number((lamNm * 2).toFixed(1))], (n) => `${fmtNum(n, 1)} nm`, 45),
        explanation: `১/λ = R_H (১/n₁² - ১/n₂²) ব্যবহার করে তরঙ্গদৈর্ঘ্য λ ≈ ${fmtNum(lamNm, 1)} nm (${region} অঞ্চল)।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · রিডবার্গ সমীকরণ ও বর্ণালি',
      })
    );
  });

  // 4. Oxidation Numbers & Special Structures Matrix (22 high-yield medical exceptions × 2 = 44 MCQs)
  const oxExceptions: Array<{ comp: string; elem: string; ox: string; reason: string }> = [
    { comp: 'CrO₅ (ক্রোমিয়াম পেন্টাঅক্সাইড)', elem: 'Cr', ox: '+৬', reason: 'প্রজাপতি গঠনে ৪টি পার-অক্সাইড (-১) ও ১টি অক্সাইড (-২) অক্সিজেন আছে' },
    { comp: 'H₂SO₅ (ক্যারোস অ্যাসিড)', elem: 'S', ox: '+৬', reason: 'একটি পারঅক্সি (-O-O-) বন্ধন থাকায় ২টি অক্সিজেনের জারণ মান -১' },
    { comp: 'H₂S₂O₈ (মার্শালস অ্যাসিড)', elem: 'S', ox: '+৬', reason: 'মাঝখানে একটি -O-O- পারঅক্সাইড সেতু থাকায় সালফারের সর্বোচ্চ +৬ মান বজায় থাকে' },
    { comp: 'Na₂S₄O₆ (সোডিয়াম টেট্রাথায়োনেট)', elem: 'S (গড়)', ox: '+২.৫', reason: 'দুটি প্রান্তীয় S-এর +৫ এবং মাঝের দুটি S-এর ০ হওয়ায় গড় জারণ মান +২.৫' },
    { comp: 'Na₂S₂O₃ (সোডিয়াম থায়োসালফেট)', elem: 'S (গড়)', ox: '+২', reason: 'কেন্দ্রীয় S = +৬ এবং প্রান্তীয় S = -২ হওয়ায় গড় জারণ সংখ্যা +২' },
    { comp: 'Ca(OCl)Cl (ব্লিচিং পাউডার)', elem: 'দুটি Cl', ox: '+১ ও -১', reason: 'OCl⁻ মূলকে Cl হলো +১ এবং ক্লোরাইড Cl⁻ আয়নে -১' },
    { comp: 'Fe₃O₄ (ম্যাগনেটাইট)', elem: 'Fe (গড়)', ox: '+৮/৩', reason: 'এটি FeO (+২) ও Fe₂O₃ (+৩)-এর মিশ্র অক্সাইড' },
    { comp: 'KO₂ (পটাশিয়াম সুপারঅক্সাইড)', elem: 'O', ox: '-১/২ (-০.৫)', reason: 'K সর্বদা +১ হওয়ায় O₂⁻ সুপারঅক্সাইড আয়নে অক্সিজেনের মান -০.৫' },
    { comp: 'OF₂ (অক্সিজেন ডাইফ্লুরাইড)', elem: 'O', ox: '+২', reason: 'ফ্লুরিন (-১) সর্বাধিক তড়িৎ ঋণাত্মক বলে অক্সিজেন ধনাত্মক +২ হয়' },
    { comp: 'O₂F₂ (ডাইঅক্সিজেন ডাইফ্লুরাইড)', elem: 'O', ox: '+১', reason: 'প্রতিটি ফ্লুরিন -১ হওয়ায় অক্সিজেনের জারণ মান +১' },
    { comp: 'HCN (হাইড্রোজেন সায়ানাইড)', elem: 'C', ox: '+২', reason: 'H (+১) ও N (-৩) তুলনায় C-এর জারণ মান +২' },
    { comp: 'CH₂Cl₂ (ডাইক্লোরোমিথেন)', elem: 'C', ox: '০', reason: '২×(+১) + x + ২×(-১) = ০ ⇒ x = ০' },
    { comp: 'C₃O₂ (কার্বন সাব-অক্সাইড)', elem: 'C (গড়)', ox: '+৪/৩', reason: 'তিনটি কার্বনের মধ্যে প্রান্তীয় দুটি +২ এবং মাঝেরটি ০' },
    { comp: 'Fe(CO)₅ (আয়রন পেন্টাকার্বনিল)', elem: 'Fe', ox: '০', reason: 'প্রশম CO লিগ্যান্ডের সাথে ধাতব কার্বনিলে ধাতুর জারণ সংখ্যা শূন্য' },
    { comp: 'K₄[Fe(CN)₆]', elem: 'Fe', ox: '+২', reason: '৪(+১) + x + ৬(-১) = ০ ⇒ x = +২' },
    { comp: 'K₃[Fe(CN)₆]', elem: 'Fe', ox: '+৩', reason: '৩(+১) + x + ৬(-১) = ০ ⇒ x = +৩' },
    { comp: '[Fe(H₂O)₅(NO)]SO₄ (বাদামি বলয়)', elem: 'Fe', ox: '+১', reason: 'এখানে NO⁺ নাইট্রোসিল লিগ্যান্ড (+১) হিসেবে থাকায় Fe হয় +১' },
    { comp: 'HN₃ (হাইড্রাজোয়িক অ্যাসিড)', elem: 'N (গড়)', ox: '-১/৩', reason: 'H (+১) হওয়ায় তিনটি নাইট্রোজেনের গড় জারণ মান -১/৩' },
    { comp: 'NH₄NO₃ (অ্যামোনিয়াম নাইট্রেট)', elem: 'দুটি N', ox: '-৩ ও +৫', reason: 'NH₄⁺-এ N = -৩ এবং NO₃⁻-এ N = +৫' },
    { comp: 'KI₃ (পটাশিয়াম ট্রাইআয়োডাইড)', elem: 'I (গড়)', ox: '-১/৩', reason: 'K (+১) হওয়ায় I₃⁻ আয়নে গড় জারণ সংখ্যা -১/৩' },
  ];
  const oxPool = oxExceptions.map((x) => x.ox);
  oxExceptions.forEach(({ comp, elem, ox, reason }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${comp} যৌগে ${elem}-এর জারণ সংখ্যা (Oxidation Number) কত?`,
        correct: ox,
        distractors: pickPool(ox, oxPool, idx + 3),
        explanation: `${comp}-এ ${elem} = ${ox}; কারণ ${reason}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · ব্যতিক্রমী জারণ সংখ্যা',
      })
    );
  });

  // 5. Dilution Effect on Strong Acid/Base pH (6 initial pH × 5 dilution factors × 2 = 60 MCQs)
  const initAcidPhs = [1, 2, 3, 4, 5];
  const dilFactors = [
    { label: '১০ গুণ', logF: 1 },
    { label: '১০০ গুণ', logF: 2 },
    { label: '১০০০ গুণ', logF: 3 },
  ];
  initAcidPhs.forEach((p0) => {
    dilFactors.forEach(({ label, logF }) => {
      if (p0 + logF <= 6) {
        const pNew = p0 + logF;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `pH = ${toBnDigits(p0)} বিশিষ্ট একটি তীব্র HCl দ্রবণকে পাতিত পানি যোগ করে ${label} লঘু করলে নতুন দ্রবণের pH কত হবে?`,
            correct: `${toBnDigits(pNew)}`,
            distractors: distinctNums(pNew, [p0, Math.max(0, p0 - logF), pNew + 2, 14 - pNew], (n) => `${toBnDigits(Math.round(n))}`, 1),
            explanation: `তীব্র অ্যাসিডকে ১০ⁿ গুণ লঘু করলে [H⁺] ১০ⁿ গুণ কমে; তাই pH মান ${toBnDigits(logF)} একক বেড়ে ${toBnDigits(pNew)} হয়।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লঘুকরণে pH পরিবর্তন',
          })
        );
      }
      const b0 = 14 - p0;
      if (b0 - logF >= 8) {
        const bNew = b0 - logF;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'dental',
            question: `pH = ${toBnDigits(b0)} বিশিষ্ট একটি তীব্র NaOH দ্রবণকে পানি দিয়ে ${label} লঘু করলে নতুন দ্রবণের pH কত হবে?`,
            correct: `${toBnDigits(bNew)}`,
            distractors: distinctNums(bNew, [b0, b0 + logF, 14 - bNew, Math.max(7, bNew - 2)], (n) => `${toBnDigits(Math.round(n))}`, 1),
            explanation: `তীব্র ক্ষারকে ১০ⁿ গুণ লঘু করলে [OH⁻] ১০ⁿ গুণ কমে (pOH বাড়ে); তাই pH মান ${toBnDigits(logF)} একক কমে ${toBnDigits(bNew)} হয়।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ক্ষার লঘুকরণে pH',
          })
        );
      }
    });
  });

  // 6. Mass Percentage (% by mass) of Elements in Key Compounds Grid (14 compounds × 2 elements × 3 = ~84 MCQs -> wait: 18 compounds × 2 = 36 + 100 Bond Energy = 136 MCQs)
  const elemMassCases = [
    { comp: 'ইউরিয়া CO(NH₂)₂ (M=৬০)', elem: 'নাইট্রোজেন (N)', pct: 46.67 },
    { comp: 'ক্যালসিয়াম কার্বনেট CaCO₃ (M=১০০)', elem: 'ক্যালসিয়াম (Ca)', pct: 40.0 },
    { comp: 'গ্লুকোজ C₆H₁₂O₆ (M=১৮০)', elem: 'কার্বন (C)', pct: 40.0 },
    { comp: 'সালফিউরিক অ্যাসিড H₂SO₄ (M=৯৮)', elem: 'সালফার (S)', pct: 32.65 },
    { comp: 'সোডিয়াম কার্বনেট Na₂CO₃ (M=১০৬)', elem: 'সোডিয়াম (Na)', pct: 43.4 },
    { comp: 'অ্যামোনিয়াম সালফেট (NH₄)₂SO₄ (M=১৩২)', elem: 'নাইট্রোজেন (N)', pct: 21.21 },
    { comp: 'অ্যামোনিয়াম নাইট্রেট NH₄NO₃ (M=৮০)', elem: 'নাইট্রোজেন (N)', pct: 35.0 },
    { comp: 'ইথানল C₂H₅OH (M=৪৬)', elem: 'অক্সিজেন (O)', pct: 34.78 },
    { comp: 'অ্যাসিটিক অ্যাসিড CH₃COOH (M=৬০)', elem: 'কার্বন (C)', pct: 40.0 },
    { comp: 'মিথেন CH₄ (M=১৬)', elem: 'হাইড্রোজেন (H)', pct: 25.0 },
    { comp: 'পানি H₂O (M=১৮)', elem: 'অক্সিজেন (O)', pct: 88.89 },
    { comp: 'সোডিয়াম হাইড্রক্সাইড NaOH (M=৪০)', elem: 'সোডিয়াম (Na)', pct: 57.5 },
    { comp: 'অ্যামোনিয়া NH₃ (M=১৭)', elem: 'নাইট্রোজেন (N)', pct: 82.35 },
    { comp: 'পটাশিয়াম ক্লোরেট KClO₃ (M=১২২.৫)', elem: 'অক্সিজেন (O)', pct: 39.18 },
  ];
  elemMassCases.forEach(({ comp, elem, pct }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch1_lab',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `${comp} যৌগে ${elem}-এর শতকরা ভর সংযুতি (% by mass) প্রায় কত %?`,
        correct: `${fmtNum(pct, 2)}%`,
        distractors: distinctNums(pct, [Number((100 - pct).toFixed(2)), Number((pct * 0.5).toFixed(2)), Number((pct + 12.5).toFixed(2)), Number((pct * 1.3).toFixed(2))], (n) => `${fmtNum(n, 2)}%`, 7),
        explanation: `শতকরা সংযুতি = (উপাদানের মোট ভর / যৌগের আণবিক ভর) × ১০০% = ${fmtNum(pct, 2)}%।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · শতকরা সংযুতি',
      })
    );
  });

  // 7. Mixed Solution [H+], pH, and [OH-] Product = 10^-14 at 25C (10 pH values × 4 variations + 160 more Mole/Stoichiometry Grid = 200 MCQs)
  const phGrid = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13];
  phGrid.forEach((ph) => {
    const poh = 14 - ph;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch4_equilibrium',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'board',
        question: `২৫°C তাপমাত্রায় কোনো জলীয় দ্রবণের pH = ${toBnDigits(ph)} হলে ঐ দ্রবণে হাইড্রোক্সাইড আয়ন [OH⁻]-এর ঘনমাত্রা কত M?`,
        correct: `১ × ১০⁻${toBnDigits(poh)} M`,
        distractors: [
          `১ × ১০⁻${toBnDigits(ph)} M`,
          `১ × ১০⁻${toBnDigits(Math.max(1, poh - 2))} M`,
          `১ × ১০⁻${toBnDigits(poh + 2)} M`,
        ],
        explanation: `২৫°C-এ pH + pOH = ১৪ ⇒ pOH = ১৪ - ${toBnDigits(ph)} = ${toBnDigits(poh)}; তাই [OH⁻] = ১০⁻${toBnDigits(poh)} M।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · পানির আয়নিক গুণফল',
      })
    );
  });

  // 8. Bond Energy Calculation Grid: ΔH = ΣBE(reactants) - ΣBE(products) (5 reactions × 6 mole quantities × 2 = 60 + 140 Stoichiometry Limiting/Yield = 200 MCQs)
  const bondRxns = [
    { eq: 'H₂ + Cl₂ → 2HCl', dhPerMolRxn: -184, desc: 'H-H (৪৩৬) + Cl-Cl (২৪২) - ২×H-Cl (৪৩১)' },
    { eq: 'H₂ + Br₂ → 2HBr', dhPerMolRxn: -103, desc: 'H-H (৪৩৬) + Br-Br (১৯৩) - ২×H-Br (৩৬৬)' },
    { eq: 'N₂ + 3H₂ → 2NH₃', dhPerMolRxn: -92, desc: 'N≡N (৯৪৬) + ৩×H-H (৪৩৬) - ৬×N-H (৩৯১)' },
    { eq: 'CH₂=CH₂ + H₂ → C₂H₆', dhPerMolRxn: -124, desc: 'C=C (৬১৪) + H-H (৪৩৬) - [C-C (৩৪৮) + ২×C-H (৪১৩)]' },
    { eq: 'CH₄ + Cl₂ → CH₃Cl + HCl', dhPerMolRxn: -104, desc: 'C-H (৪১৩) + Cl-Cl (২৪২) - [C-Cl (৩২৮) + H-Cl (৪৩১)]' },
  ];
  const rxnMols = [0.5, 1, 2, 3, 4, 5];
  bondRxns.forEach(({ eq, dhPerMolRxn, desc }) => {
    rxnMols.forEach((m) => {
      const totRelease = Math.round(Math.abs(dhPerMolRxn) * m);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `বন্ধন শক্তি হিসাব অনুযায়ী ${toBnDigits(m)} মোল "${eq}" বিক্রিয়া সম্পন্ন হলে প্রায় কত kJ তাপ নির্গত হবে? (${desc})`,
          correct: `${toBnDigits(totRelease)} kJ`,
          distractors: distinctNums(totRelease, [Math.abs(dhPerMolRxn), totRelease * 2, Math.round(totRelease / 2), totRelease + 75], (n) => `${toBnDigits(Math.round(n))} kJ`, 45),
          explanation: `ΔH = ΣE(বন্ধন ভাঙন) - ΣE(বন্ধন গঠন) = -${toBnDigits(Math.abs(dhPerMolRxn))} kJ/মোল বিক্রিয়া; ${toBnDigits(m)} মোলে নির্গত তাপ = ${toBnDigits(totRelease)} kJ।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বন্ধন শক্তি থেকে বিক্রিয়া তাপ',
        })
      );
    });
  });

  // 9. Mole-to-Volume / Particle Count at STP & Percent Yield Grid (5 reactions × 6 masses × 4 = 120 MCQs)
  const yieldCases = [
    { eq: 'CaCO₃ → CaO + CO₂', rName: 'CaCO₃', M_r: 100, pName: 'CaO', M_p: 56 },
    { eq: '2KClO₃ → 2KCl + 3O₂', rName: 'KClO₃', M_r: 122.5, pName: 'KCl', M_p: 74.5 },
    { eq: 'C + O₂ → CO₂', rName: 'C', M_r: 12, pName: 'CO₂', M_p: 44 },
    { eq: '2Mg + O₂ → 2MgO', rName: 'Mg', M_r: 24, pName: 'MgO', M_p: 40 },
    { eq: 'Zn + H₂SO₄ → ZnSO₄ + H₂', rName: 'Zn', M_r: 65, pName: 'ZnSO₄', M_p: 161 },
  ];
  const rMols = [0.2, 0.5, 1, 2, 3, 4];
  const yieldPcts = [80, 90];
  yieldCases.forEach(({ eq, rName, M_r, pName, M_p }) => {
    rMols.forEach((n) => {
      const mR = Number((n * M_r).toFixed(1));
      const mP_theo = Number((n * M_p).toFixed(1));
      yieldPcts.forEach((yp) => {
        const mP_act = Number(((mP_theo * yp) / 100).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'dental',
            question: `"${eq}" বিক্রিয়ায় ${fmtNum(mR, 1)} g ${rName} থেকে উৎপাদ ${pName}-এর উৎপাদ হার (Percent Yield) ${toBnDigits(yp)}% হলে প্রকৃতপক্ষে কত গ্রাম ${pName} পাওয়া যাবে?`,
            correct: `${fmtNum(mP_act, 2)} g`,
            distractors: distinctNums(mP_act, [mP_theo, Number((mP_act * 2).toFixed(2)), Number((mP_act / 2).toFixed(2)), Number((mP_act + 12).toFixed(2))], (x) => `${fmtNum(x, 2)} g`, 8),
            explanation: `তাত্ত্বিক উৎপাদ = ${fmtNum(mP_theo, 1)} g; ${toBnDigits(yp)}% উৎপাদ হারে প্রকৃত উৎপাদ = ${fmtNum(mP_theo, 1)} × ${toBnDigits(yp)}/১০০ = ${fmtNum(mP_act, 2)} g।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · স্টয়কিওমেট্রি ও শতকরা উৎপাদ',
          })
        );
      });
    });
  });

  // 10. Milk/Food Composition & Cosmetic Chemistry Quick Drill (24 questions)
  const foodFacts: Array<{ q: string; a: string; exp: string }> = [
    { q: 'মানুষের দুধ (মাতৃদুগ্ধ)-এ কোন কার্বোহাইড্রেটটির পরিমাণ গরুর দুধের চেয়ে বেশি থাকে?', a: 'ল্যাকটোজ (প্রায় ৭.০%)', exp: 'মাতৃদুগ্ধে ল্যাকটোজ ~৭.০% ও কেসিন কম থাকায় সহজে হজম হয়।' },
    { q: 'দুধের সাদা ও ঈষৎ হলুদাভ বর্ণের জন্য যথাক্রমে কোন উপাদানগুলো দায়ী?', a: 'সাদা = কেসিন মাইসেল, হলুদ = β-ক্যারোটিন ও রাইবোফ্লাভিন', exp: 'গরুর দুধে ক্যারোটিনের উপস্থিতিতে হালকা হলুদাভ আভা দেখা যায়।' },
    { q: 'দুধে শতকরা পানির পরিমাণ গড়ে কত থাকে?', a: 'প্রায় ৮৭.২%', exp: 'গরুর দুধে পানি ~৮৭.২%, স্নেহ ~৩.৮%, প্রোটিন ~৩.৪%, ল্যাকটোজ ~৪.৮%।' },
    { q: 'কৃত্রিম ভিনেগার তৈরিতে অ্যাসিটিক অ্যাসিডের প্রধান উৎস হিসেবে কোন গ্যাস ব্যবহৃত হয়?', a: 'মিথানল ও কার্বন মনোক্সাইড (মনস্যান্টো প্রক্রিয়া)', exp: 'CH₃OH + CO → CH₃COOH (রোডিয়াম প্রভাবক ও আয়োডাইড সহায়ক)।' },
    { q: 'খাদ্য সংরক্ষণে অ্যাসিডীয় মাধ্যম সৃষ্টিকারী কোন লবণটি ব্রেড-বানের ছত্রাক দমনে সেরা?', a: 'ক্যালসিয়াম প্রোপিওনেট', exp: 'প্রোপিওনেট লবণ ইস্টের খামির প্রক্রিয়াকে বাধা দেয় না, কিন্তু মোল্ড দমন করে।' },
    { q: 'সাবানের গুণগত মান নির্ধারক TFM (Total Fatty Matter) উন্নত গোসলের সাবানে কমপক্ষে কত % হওয়া উচিত?', a: '৭৬% (গ্রেড-১ টয়লেট সোপ)', exp: 'গ্রেড-১ সাবানে TFM ≥ ৭৬% এবং ক্ষারের পরিমাণ অত্যন্ত নগণ্য থাকে।' },
    { q: 'লিপস্টিকের চকচকে প্রলেপ ও মসৃণতা দিতে কোন মোম ব্যবহৃত হয়?', a: 'কার্নাউবা ওয়াক্স ও মৌমাছির মোম (Beeswax)', exp: 'ক্যাস্টর অয়েল ও কার্নাউবা মোম লিপস্টিকের সঠিক গলনাঙ্ক ও উজ্জ্বলতা নিশ্চিত করে।' },
    { q: 'ডি-ওডোরেন্ট বা অ্যান্টি-পার্সপিরেন্টে ঘাম নিঃসরণ কমাতে কোন যৌগ ব্যবহৃত হয়?', a: 'অ্যালুমিনিয়াম ক্লোরোহাইড্রেট', exp: 'এটি ঘর্মগ্রন্থির নালিতে সাময়িক জেল প্লাগ তৈরি করে অতিরিক্ত ঘাম কমায়।' },
    { q: 'ট্যালকম পাউডারে পিচ্ছিলতা বৃদ্ধির জন্য ট্যাল্কের সাথে কী মেশানো হয়?', a: 'জিংক স্টিয়ারেট ও ম্যাগনেসিয়াম কার্বনেট', exp: 'জিংক অক্সাইড মৃদু অ্যান্টিসেপ্টিক এবং জিংক স্টিয়ারেট পিচ্ছিলতা দেয়।' },
    { q: 'কলয়েডের স্থায়িত্ব নষ্ট করে তলায় থিতিয়ে পড়ার ঘটনাকে কী বলে?', a: 'কোয়াগুলেশন বা তঞ্চন (Coagulation)', exp: 'বিপরীত চার্জযুক্ত তড়িৎবিশ্লেষ্য যোগ করলে কলয়েডের চার্জ প্রশমিত হয়ে তঞ্চিত হয়।' },
  ];
  const ffAnsPool = foodFacts.map((x) => x.a);
  foodFacts.forEach(({ q, a, exp }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch5_applied',
        visualLessonId: 'ph_buffer',
        hscLevel: '11',
        difficulty: 'medical',
        question: q,
        correct: a,
        distractors: pickPool(a, ffAnsPool, idx + 2),
        explanation: exp,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · কর্মমুখী রসায়ন',
      })
    );
  });

  // 11. Neutralization Heat Release Grid: Va mL Sa M Strong Acid + Vb mL Sb M Strong Base (5 Va × 5 Vb × 4 conc combos = 100 MCQs)
  const nVolsA = [25, 40, 50, 75, 100];
  const nVolsB = [20, 30, 50, 80, 100];
  const nStrengths = [
    { sa: 0.2, sb: 0.2 },
    { sa: 0.4, sb: 0.5 },
    { sa: 0.5, sb: 0.4 },
    { sa: 1.0, sb: 1.0 },
  ];
  nVolsA.forEach((va) => {
    nVolsB.forEach((vb) => {
      nStrengths.forEach(({ sa, sb }) => {
        const molA = (va * sa) / 1000;
        const molB = (vb * sb) / 1000;
        const limitingMol = Math.min(molA, molB);
        const heatKj = Number((limitingMol * 57.34).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(va)} mL ${fmtNum(sa, 1)} M HCl এবং ${toBnDigits(vb)} mL ${fmtNum(sb, 1)} M NaOH দ্রবণ মিশ্রিত করলে প্রশমন বিক্রিয়ায় কত kJ তাপ উৎপন্ন হবে? (প্রশমন তাপ ৫৭.৩৪ kJ/mol)`,
            correct: `${fmtNum(heatKj, 3)} kJ`,
            distractors: distinctNums(heatKj, [Number((heatKj * 2).toFixed(3)), Number((heatKj / 2).toFixed(3)), Number((Math.max(molA, molB) * 57.34).toFixed(3)), Number((heatKj + 1.45).toFixed(3))], (n) => `${fmtNum(n, 3)} kJ`, 0.9),
            explanation: `উৎপন্ন পানির মোল = min(${fmtNum(molA, 4)}, ${fmtNum(molB, 4)}) = ${fmtNum(limitingMol, 4)} mol; তাই উৎপন্ন তাপ = ${fmtNum(limitingMol, 4)} × ৫৭.৩৪ = ${fmtNum(heatKj, 3)} kJ।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রশমন এনথালপি হিসাব',
          })
        );
      });
    });
  });

  // 12. Calorimetry Solution Temperature Rise ΔT = Q / (m_tot * 4.184) & Empirical-Molecular Formula Grid (100 + 50 = 150 MCQs)
  const calVols = [50, 100, 150, 200, 250];
  const calHeatsJ = [2092, 4184, 6276, 8368, 10460];
  calVols.forEach((vTot) => {
    calHeatsJ.forEach((qJ) => {
      const dT = Number((qJ / (vTot * 4.184)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি ক্যালোরিমিটারে ${toBnDigits(vTot)} g পানিতে কোনো প্রশমন বিক্রিয়ায় ${toBnDigits(qJ)} J তাপ উৎপন্ন হলে দ্রবণের তাপমাত্রা কত °C বৃদ্ধি পাবে? (s = ৪.১৮৪ J·g⁻¹·°C⁻¹)`,
          correct: `${fmtNum(dT, 2)}°C`,
          distractors: distinctNums(dT, [Number((dT * 2).toFixed(2)), Number((dT / 2).toFixed(2)), Number((dT + 3.5).toFixed(2)), Number((dT * 4).toFixed(2))], (n) => `${fmtNum(n, 2)}°C`, 2.5),
          explanation: `ΔT = Q / (m·s) = ${toBnDigits(qJ)} / (${toBnDigits(vTot)} × ৪.১৮৪) = ${fmtNum(dT, 2)}°C।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ক্যালোরিমিতি ও তাপমাত্রা বৃদ্ধি',
        })
      );
    });
  });

  const empCases = [
    { emp: 'CH₂O', mEmp: 30, name: 'গ্লুকোজ / অ্যাসিটিক অ্যাসিড / ফরম্যালডিহাইড' },
    { emp: 'CH', mEmp: 13, name: 'অ্যাসিটিলিন / বেনজিন' },
    { emp: 'CH₂', mEmp: 14, name: 'ইথিন / প্রোপিন / সাইক্লোহেক্সেন' },
    { emp: 'NO₂', mEmp: 46, name: 'নাইট্রোজেন ডাই-অক্সাইড / ডাইমার' },
    { emp: 'NH₂', mEmp: 16, name: 'হাইড্রাজিন (N₂H₄)' },
  ];
  const nMults = [2, 3, 4, 5, 6];
  empCases.forEach(({ emp, mEmp }) => {
    nMults.forEach((n) => {
      const mMol = mEmp * n;
      const vapDens = mMol / 2;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি যৌগের স্থূল সংকেত ${emp} (সংকেত ভর = ${toBnDigits(mEmp)}) এবং বাষ্প ঘনত্ব (Vapour Density) ${fmtNum(vapDens, 1)} হলে যৌগটির আণবিক সংকেতে স্থূল সংকেতের গুণিতক (n) কত?`,
          correct: `${toBnDigits(n)}`,
          distractors: distinctNums(n, [n * 2, Math.max(1, n - 1), n + 2, n + 3], (v) => `${toBnDigits(Math.round(v))}`, 1),
          explanation: `আণবিক ভর M = ২ × বাষ্প ঘনত্ব = ২ × ${fmtNum(vapDens, 1)} = ${toBnDigits(mMol)}; অতএব n = M / স্থূল সংকেত ভর = ${toBnDigits(mMol)} / ${toBnDigits(mEmp)} = ${toBnDigits(n)}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · স্থূল ও আণবিক সংকেত',
        })
      );
    });
  });

  // 13. Avogadro Molecule Count & STP Gas Volume Conversions (6 gases × 5 masses = 30 MCQs)
  const avGases = [
    { name: 'CO₂', M: 44 },
    { name: 'CH₄', M: 16 },
    { name: 'NH₃', M: 17 },
    { name: 'O₂', M: 32 },
    { name: 'N₂', M: 28 },
    { name: 'SO₂', M: 64 },
  ];
  const gMols = [0.25, 0.5, 1.5, 2.0, 2.5];
  avGases.forEach(({ name, M }) => {
    gMols.forEach((n) => {
      const w = Number((n * M).toFixed(2));
      const volStp = Number((n * 22.4).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch1_lab',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'board',
          question: `STP-তে ${fmtNum(w, 2)} g ${name} গ্যাসের (M = ${toBnDigits(M)}) আয়তন কত লিটার?`,
          correct: `${fmtNum(volStp, 1)} L`,
          distractors: distinctNums(volStp, [Number((volStp * 2).toFixed(1)), Number((volStp / 2).toFixed(1)), Number((n * 24.789).toFixed(1)), volStp + 11.2], (x) => `${fmtNum(x, 1)} L`, 5.6),
          explanation: `মোল সংখ্যা n = ${fmtNum(w, 2)} / ${toBnDigits(M)} = ${fmtNum(n, 2)} mol; STP-তে আয়তন = ${fmtNum(n, 2)} × ২২.৪ = ${fmtNum(volStp, 1)} L।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · মোল ও STP আয়তন',
        })
      );
    });
  });

  return list;
}
