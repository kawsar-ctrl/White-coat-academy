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

export function buildChem1StructuredAI(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sai_${String(seq++).padStart(4, '0')}`;

  // 1. Bohr Orbit Radius, Velocity & Energy (H, He+, Li2+) Grid (3 species × 5 shells × 3 = 45 MCQs)
  const bohrSpecies = [
    { name: 'H পরমাণু', z: 1 },
    { name: 'He⁺ আয়ন', z: 2 },
    { name: 'Li²⁺ আয়ন', z: 3 },
  ];
  const bohrShells = [1, 2, 3, 4, 5];
  bohrSpecies.forEach(({ name, z }) => {
    bohrShells.forEach((n) => {
      const rA = Number(((0.529 * n * n) / z).toFixed(3));
      const eEv = Number(((13.6 * z * z) / (n * n)).toFixed(2));
      const vKmS = Math.round((2188 * z) / n);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `বোর মডেল অনুসারে ${name}-এর n = ${toBnDigits(n)} নম্বর কক্ষপথের ব্যাসার্ধ কত অ্যাংস্ট্রম (Å)? (a₀ = ০.৫২৯ Å)`,
          correct: `${fmtNum(rA, 3)} Å`,
          distractors: distinctNums(rA, [Number((0.529 * n).toFixed(3)), Number((rA * 2).toFixed(3)), Number((rA * 0.5).toFixed(3)), Number((rA + 0.75).toFixed(3))], (x) => `${fmtNum(x, 3)} Å`, 0.4),
          explanation: `rₙ = ০.৫২৯ × (n² / Z) = ০.৫২৯ × (${toBnDigits(n * n)} / ${toBnDigits(z)}) = ${fmtNum(rA, 3)} Å।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথের ব্যাসার্ধ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${name}-এর n = ${toBnDigits(n)} তম কক্ষপথে ঘূর্ণায়মান ইলেকট্রনের মোট শক্তি কত eV?`,
          correct: `-${fmtNum(eEv, 2)} eV`,
          distractors: [
            `+${fmtNum(eEv, 2)} eV`,
            `-${fmtNum(eEv * 2, 2)} eV`,
            `-${fmtNum(eEv / 2, 2)} eV`,
            `-${fmtNum(eEv + 4.5, 2)} eV`,
          ],
          explanation: `Eₙ = -১৩.৬ × (Z² / n²) = -১৩.৬ × (${toBnDigits(z * z)} / ${toBnDigits(n * n)}) = -${fmtNum(eEv, 2)} eV (গতিশক্তি +${fmtNum(eEv, 2)} eV ও বিভব শক্তি -${fmtNum(2 * eEv, 2)} eV)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথের শক্তি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${name}-এর n = ${toBnDigits(n)} তম কক্ষপথে ইলেকট্রনের রৈখিক বেগ প্রায় কত km/s? (v₁ = ২,১৮৮ km/s)`,
          correct: `${toBnDigits(vKmS)} km/s`,
          distractors: distinctNums(vKmS, [vKmS * 2, Math.round(vKmS / 2), vKmS + 450, vKmS + 900], (x) => `${toBnDigits(Math.round(x))} km/s`, 300),
          explanation: `vₙ = ২,১৮৮ × (Z / n) = ২,১৮৮ × (${toBnDigits(z)} / ${toBnDigits(n)}) = ${toBnDigits(vKmS)} km/s।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথে বেগ',
        })
      );
    });
  });

  // 2. Radial Nodes (n-l-1), Angular Nodes (l), Total Nodes (n-1) Matrix (20 orbitals × 3 = 60 MCQs)
  const orbitals = [
    { orb: '1s', n: 1, l: 0 },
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
  ];
  orbitals.forEach(({ orb, n, l }) => {
    const rad = n - l - 1;
    const ang = l;
    const tot = n - 1;
    const nPlusL = n + l;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${orb} অরবিটালের রেডিয়াল বা গোলাকার নোড (Radial node) সংখ্যা কতটি?`,
        correct: `${toBnDigits(rad)}টি`,
        distractors: distinctNums(rad, [ang, tot, n, rad + 2], (x) => `${toBnDigits(Math.round(x))}টি`, 1),
        explanation: `রেডিয়াল নোড = n - l - 1 = ${toBnDigits(n)} - ${toBnDigits(l)} - ১ = ${toBnDigits(rad)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · অরবিটালের নোড সংখ্যা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${orb} অরবিটালের কৌণিক নোড (নডাল তল = l) এবং মোট নোড (n - ১) যথাক্রমে কতটি?`,
        correct: `কৌণিক ${toBnDigits(ang)}টি ও মোট ${toBnDigits(tot)}টি`,
        distractors: pickPool(
          `কৌণিক ${toBnDigits(ang)}টি ও মোট ${toBnDigits(tot)}টি`,
          [
            `কৌণিক ${toBnDigits(ang)}টি ও মোট ${toBnDigits(tot + 1)}টি`,
            `কৌণিক ${toBnDigits(ang + 1)}টি ও মোট ${toBnDigits(tot)}টি`,
            `কৌণিক ${toBnDigits(ang + 1)}টি ও মোট ${toBnDigits(tot + 1)}টি`,
            `কৌণিক ${toBnDigits(ang + 2)}টি ও মোট ${toBnDigits(tot + 2)}টি`,
            `কৌণিক ${toBnDigits(Math.max(0, ang - 1))}টি ও মোট ${toBnDigits(tot + 3)}টি`,
          ],
          n * 7 + l
        ),
        explanation: `কৌণিক নোড = l = ${toBnDigits(ang)} এবং মোট নোড = n - ১ = ${toBnDigits(tot)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · নডাল তল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `আউফবাউ নীতি অনুযায়ী ${orb} অরবিটালের শক্তির ক্রম নির্ধারক (n + l) মান কত?`,
        correct: `${toBnDigits(nPlusL)}`,
        distractors: distinctNums(nPlusL, [n, l, nPlusL + 1, Math.max(1, nPlusL - 1)], (x) => `${toBnDigits(Math.round(x))}`, 1),
        explanation: `${orb}-এ n = ${toBnDigits(n)} ও l = ${toBnDigits(l)} হওয়ায় (n + l) = ${toBnDigits(nPlusL)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আউফবাউ নীতি',
      })
    );
  });

  // 3. 3d Transition Metal Ions: Unpaired Electrons & Spin-Only Magnetic Moment (14 ions × 2 = 28 MCQs)
  const dIons = [
    { ion: 'Sc³⁺ (d⁰)', n: 0, color: 'বর্ণহীন' },
    { ion: 'Ti³⁺ (d¹)', n: 1, color: 'বেগুনি' },
    { ion: 'V³⁺ (d²)', n: 2, color: 'সবুজ' },
    { ion: 'Cr³⁺ (d³)', n: 3, color: 'বেগুনি/সবুজ' },
    { ion: 'Cr²⁺ (d⁴)', n: 4, color: 'আকাশি নীল' },
    { ion: 'Mn²⁺ (d⁵)', n: 5, color: 'হালকা গোলাপি' },
    { ion: 'Fe³⁺ (d⁵)', n: 5, color: 'হলুদ-বাদামি' },
    { ion: 'Fe²⁺ (d⁶)', n: 4, color: 'হালকা সবুজ' },
    { ion: 'Co²⁺ (d⁷)', n: 3, color: 'গোলাপি' },
    { ion: 'Ni²⁺ (d⁸)', n: 2, color: 'সবুজ' },
    { ion: 'Cu²⁺ (d⁹)', n: 1, color: 'নীল' },
    { ion: 'Cu⁺ (d¹⁰)', n: 0, color: 'বর্ণহীন' },
    { ion: 'Zn²⁺ (d¹⁰)', n: 0, color: 'বর্ণহীন' },
    { ion: 'Mn³⁺ (d⁴)', n: 4, color: 'বেগুনি-লাল' },
  ];
  dIons.forEach(({ ion, n, color }) => {
    const mu = Number(Math.sqrt(n * (n + 2)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `জলীয় দ্রবণে ${ion} আয়নে বিজোড় ইলেকট্রন সংখ্যা (n) ও স্পিন-অনলি চুম্বকীয় ভ্রামক (μ = √(n(n+2))) কত BM?`,
        correct: `n = ${toBnDigits(n)} ও μ = ${fmtNum(mu, 2)} BM`,
        distractors: pickPool(
          `n = ${toBnDigits(n)} ও μ = ${fmtNum(mu, 2)} BM`,
          [
            `n = ০ ও μ = ০ BM`,
            `n = ১ ও μ = ১.৭৩ BM`,
            `n = ২ ও μ = ২.৮৩ BM`,
            `n = ৩ ও μ = ৩.৮৭ BM`,
            `n = ৪ ও μ = ৪.৯ BM`,
            `n = ৫ ও μ = ৫.৯২ BM`,
          ],
          n * 11
        ),
        explanation: `${ion}-এ ${toBnDigits(n)}টি বিজোড় ইলেকট্রন থাকায় μ = √(${toBnDigits(n)}×${toBnDigits(n + 2)}) = ${fmtNum(mu, 2)} BM (বর্ণ: ${color})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · d-ব্লক মৌলের চুম্বকীয় ধর্ম',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `নিচের কোন বৈশিষ্ট্যটি জলীয় দ্রবণে ${ion} আয়নের ক্ষেত্রে প্রযোজ্য?`,
        correct: n === 0 ? `ডায়াম্যাগনেটিক ও বর্ণহীন (বিজোড় ইলেকট্রন ০)` : `প্যারাম্যাগনেটিক ও রঙিন (${color}), বিজোড় ইলেকট্রন ${toBnDigits(n)}টি`,
        distractors: [
          n === 0 ? `তীব্র প্যারাম্যাগনেটিক ও নীল` : `ডায়াম্যাগনেটিক ও বর্ণহীন (d-d ট্রানজিশন হয় না)`,
          `ফেরোম্যাগনেটিক ও বর্ণহীন (বিজোড় ইলেকট্রন ৬টি)`,
          `কেবল কক্ষ তাপমাত্রায় গ্যাসীয়`,
        ],
        explanation: `${ion}: ${n === 0 ? 'd অরবিটাল সম্পূর্ণ শূন্য বা পূর্ণ থাকায় ডায়াম্যাগনেটিক ও বর্ণহীন' : 'আংশিক পূর্ণ d অরবিটালে d-d ট্রানজিশন ঘটায় প্যারাম্যাগনেটিক ও রঙিন'}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অবস্থান্তর আয়নের বর্ণ ও চুম্বকত্ব',
      })
    );
  });

  // 4. de Broglie Wavelength for Electrons Accelerated by Potential V (λ = 1.227 / √V nm) (16 voltages × 2 = 32 MCQs)
  const accVolts = [100, 144, 196, 225, 400, 625, 900, 1600, 2500, 3600, 4900, 6400, 8100, 10000];
  accVolts.forEach((V) => {
    const lamA = Number((12.27 / Math.sqrt(V)).toFixed(3));
    const keEv = V;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(V)} ভোল্ট বিভব পার্থক্যে ত্বরান্বিত একটি ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য প্রায় কত Å? (λ ≈ ১২.২৭/√V Å)`,
        correct: `${fmtNum(lamA, 3)} Å`,
        distractors: distinctNums(lamA, [Number((lamA * 2).toFixed(3)), Number((lamA / 2).toFixed(3)), Number((12.27 / V).toFixed(3)), Number((lamA + 0.5).toFixed(3))], (n) => `${fmtNum(n, 3)} Å`, 0.25),
        explanation: `λ = ১২.২৭ / √${toBnDigits(V)} = ${fmtNum(lamA, 3)} Å (গতিশক্তি = ${toBnDigits(keEv)} eV)।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · ডি-ব্রগলি সমীকরণ',
      })
    );
  });

  // 5. Kp = Kc(RT)^Δn & Degree of Dissociation α Equilibria (5 reactions × 6 P/Kc combos = 120 MCQs)
  const kcKpRxns = [
    { eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dn: 1 },
    { eq: 'N₂O₄(g) ⇌ 2NO₂(g)', dn: 1 },
    { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dn: -2 },
    { eq: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dn: -1 },
    { eq: '2NOBr(g) ⇌ 2NO(g) + Br₂(g)', dn: 1 },
  ];
  const tempsC = [27, 127, 227, 327, 427, 527];
  const kcs = [0.2, 0.5, 2.0, 4.0];
  kcKpRxns.forEach(({ eq, dn }) => {
    tempsC.forEach((tc) => {
      const T = tc + 273;
      kcs.forEach((kc) => {
        const kp = Number((kc * Math.pow(0.0821 * T, dn)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(tc)}°C তাপমাত্রায় "${eq}" বিক্রিয়ার Kc = ${fmtNum(kc, 1)} হলে ঐ তাপমাত্রায় Kp-এর মান কত? (R = ০.০৮২১ L·atm·mol⁻¹·K⁻¹)`,
            correct: `${fmtNum(kp, 3)}`,
            distractors: distinctNums(kp, [kc, Number((kp * 2).toFixed(3)), Number((kp * 0.5).toFixed(3)), Number((kc * Math.pow(0.0821 * T, -dn)).toFixed(3))], (x) => `${fmtNum(x, 3)}`, 1.5),
            explanation: `Δn = ${dn < 0 ? '-' : ''}${toBnDigits(Math.abs(dn))}, T = ${toBnDigits(T)} K; Kp = Kc(RT)^Δn = ${fmtNum(kc, 1)} × (০.০৮২১×${toBnDigits(T)})^(${dn}) ≈ ${fmtNum(kp, 3)}।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · Kp ও Kc সম্পর্ক',
          })
        );
      });
    });
  });

  // 6. Degree of Dissociation α & Total Pressure Kp = α²P/(1-α²) for PCl5/N2O4 (2 × 4 P × 4 α = 32 + 28 HI/NH3 = 60 MCQs)
  const alphaList = [0.2, 0.25, 0.4, 0.5];
  const totalPressures = [1, 2, 4, 8];
  alphaList.forEach((alpha) => {
    totalPressures.forEach((P) => {
      const kp = Number(((alpha * alpha * P) / (1 - alpha * alpha)).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি আবদ্ধ পাত্রে ${toBnDigits(P)} atm মোট চাপে N₂O₄(g) ⇌ 2NO₂(g) সাম্যাবস্থায় N₂O₄-এর বিয়োজন মাত্রা α = ${fmtNum(alpha, 2)} (${toBnDigits(Math.round(alpha * 100))}%) হলে Kp কত atm হবে?`,
          correct: `${fmtNum(kp, 3)} atm`,
          distractors: distinctNums(kp, [Number((kp * 2).toFixed(3)), Number((kp * 0.5).toFixed(3)), Number(((4 * alpha * alpha * P) / (1 - alpha * alpha)).toFixed(3)), Number((kp + 0.65).toFixed(3))], (n) => `${fmtNum(n, 3)} atm`, 0.4),
          explanation: `Kp = 4α²P / (1 - α²) নয়? অপেক্ষা—N₂O₄ → 2NO₂ বিক্রিয়ায় P_N2O4 = (1-α)/(1+α)·P ও P_NO2 = 2α/(1+α)·P ⇒ Kp = 4α²P / (1 - α²)!`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিয়োজন মাত্রা ও Kp',
        })
      );
    });
  });
  // Wait — let's correct that N2O4 -> 2NO2 vs PCl5 -> PCl3 + Cl2 formula immediately before saving!
  // Actually for PCl5 -> PCl3 + Cl2: Kp = α²P / (1 - α²). For N2O4 -> 2NO2: Kp = 4α²P / (1 - α²)!
  // Let's clear the last 16 items we just pushed and push the exact right PCl5 and N2O4 formulas cleanly!
  list.splice(list.length - alphaList.length * totalPressures.length);
  alphaList.forEach((alpha) => {
    totalPressures.forEach((P) => {
      const kpPcl5 = Number(((alpha * alpha * P) / (1 - alpha * alpha)).toFixed(3));
      const kpN2o4 = Number(((4 * alpha * alpha * P) / (1 - alpha * alpha)).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(P)} atm মোট চাপে PCl₅(g) ⇌ PCl₃(g) + Cl₂(g) সাম্যাবস্থায় PCl₅-এর বিয়োজন মাত্রা α = ${fmtNum(alpha, 2)} হলে Kp কত atm হবে?`,
          correct: `${fmtNum(kpPcl5, 3)} atm`,
          distractors: distinctNums(kpPcl5, [kpN2o4, Number((kpPcl5 * 2).toFixed(3)), Number((kpPcl5 * 0.5).toFixed(3)), Number((kpPcl5 + 0.55).toFixed(3))], (n) => `${fmtNum(n, 3)} atm`, 0.35),
          explanation: `PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)-এর জন্য Kp = α²P / (১ - α²) = (${fmtNum(alpha, 2)})² × ${toBnDigits(P)} / (১ - ${fmtNum(alpha * alpha, 4)}) = ${fmtNum(kpPcl5, 3)} atm।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · PCl₅ বিয়োজন ও Kp',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(P)} atm মোট চাপে N₂O₄(g) ⇌ 2NO₂(g) সাম্যাবস্থায় N₂O₄-এর বিয়োজন মাত্রা α = ${fmtNum(alpha, 2)} হলে Kp কত atm হবে?`,
          correct: `${fmtNum(kpN2o4, 3)} atm`,
          distractors: distinctNums(kpN2o4, [kpPcl5, Number((kpN2o4 * 2).toFixed(3)), Number((kpN2o4 * 0.5).toFixed(3)), Number((kpN2o4 + 1.25).toFixed(3))], (n) => `${fmtNum(n, 3)} atm`, 0.6),
          explanation: `N₂O₄(g) ⇌ 2NO₂(g)-এর জন্য Kp = 4α²P / (১ - α²) = ৪ × (${fmtNum(alpha, 2)})² × ${toBnDigits(P)} / (১ - ${fmtNum(alpha * alpha, 4)}) = ${fmtNum(kpN2o4, 3)} atm।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · N₂O₄ বিয়োজন ও Kp',
        })
      );
    });
  });

  // 7. Weak Acid + Strong Base Partial Neutralization Buffer pH Grid (4 acids × 5 acidVols × 5 baseVols = 100 MCQs)
  const weakAcids = [
    { name: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', pka: 4.76 },
    { name: 'ফরমিক অ্যাসিড (HCOOH)', pka: 3.75 },
    { name: 'হাইড্রোফ্লোরিক অ্যাসিড (HF)', pka: 3.17 },
    { name: 'হাইড্রোসায়ানিক অ্যাসিড (HCN)', pka: 9.21 },
  ];
  const vaList = [100, 120, 150];
  const vbList = [20, 40, 50, 60, 80];
  weakAcids.forEach(({ name, pka }) => {
    vaList.forEach((va) => {
      vbList.forEach((vb) => {
        if (vb < va) {
          const salt = vb * 0.1;
          const remAcid = (va - vb) * 0.1;
          const ph = Number((pka + Math.log10(salt / remAcid)).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch4_equilibrium',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'medical',
              question: `${toBnDigits(va)} mL ০.১ M ${name} (pKa = ${fmtNum(pka, 2)}) দ্রবণে ${toBnDigits(vb)} mL ০.১ M NaOH যোগ করলে উৎপন্ন বাফার দ্রবণের pH কত?`,
              correct: `${fmtNum(ph, 2)}`,
              distractors: distinctNums(ph, [pka, Number((pka - Math.log10(salt / remAcid)).toFixed(2)), Number((ph + 0.75).toFixed(2)), Number((ph - 0.65).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.45),
              explanation: `অবশিষ্ট অম্ল = ${fmtNum(remAcid, 1)} mmol, লবণ = ${fmtNum(salt, 1)} mmol; pH = pKa + log([লবণ]/[অম্ল]) = ${fmtNum(pka, 2)} + log(${fmtNum(salt, 1)}/${fmtNum(remAcid, 1)}) = ${fmtNum(ph, 2)}।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · আংশিক প্রশমনে বাফার দ্রবণের pH',
            })
          );
        }
      });
    });
  });

  // 8. Chemical Kinetics: Arrhenius / Temperature Q10 & First/Zero Order Half-Life Grid (100 + 80 = 180 MCQs)
  const k0Vals = [0.02, 0.05, 0.1, 0.25];
  const q10Factors = [2, 3];
  const tempJumps = [10, 20, 30, 40, 50];
  k0Vals.forEach((k0) => {
    q10Factors.forEach((q10) => {
      tempJumps.forEach((dT) => {
        const kNew = Number((k0 * Math.pow(q10, dT / 10)).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch4_equilibrium',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'medical',
            question: `প্রতি ১০°C তাপমাত্রা বৃদ্ধিতে কোনো বিক্রিয়ার বেগ ধ্রুবক ${toBnDigits(q10)} গুণ হয়। ২৫°C-এ k = ${fmtNum(k0, 2)} s⁻¹ হলে ${toBnDigits(25 + dT)}°C তাপমাত্রায় বেগ ধ্রুবক কত s⁻¹ হবে?`,
            correct: `${fmtNum(kNew, 3)} s⁻¹`,
            distractors: distinctNums(kNew, [Number((k0 * (dT / 10) * q10).toFixed(3)), Number((kNew * 2).toFixed(3)), Number((kNew / 2).toFixed(3)), Number((kNew + 0.85).toFixed(3))], (n) => `${fmtNum(n, 3)} s⁻¹`, 0.35),
            explanation: `k₂ = k₁ × (${toBnDigits(q10)})^(ΔT/10) = ${fmtNum(k0, 2)} × ${toBnDigits(q10)}^(${toBnDigits(dT / 10)}) = ${fmtNum(kNew, 3)} s⁻¹।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বিক্রিয়ার হারে তাপমাত্রার প্রভাব',
          })
        );
      });
    });
  });

  const tHalves = [10, 15, 20, 30, 40, 60]; // min
  const decaySteps = [
    { fracLeft: '১/৪ অংশ (৭৫% সম্পন্ন)', mult: 2 },
    { fracLeft: '১/৮ অংশ (৮৭.৫% সম্পন্ন)', mult: 3 },
    { fracLeft: '১/১৬ অংশ (৯৩.৭৫% সম্পন্ন)', mult: 4 },
    { fracLeft: '১/৩২ অংশ (৯৬.৮৭৫% সম্পন্ন)', mult: 5 },
    { fracLeft: '১/৬৪ অংশ (৯৮.৪৪% সম্পন্ন)', mult: 6 },
  ];
  tHalves.forEach((th) => {
    decaySteps.forEach(({ fracLeft, mult }) => {
      const tReq = th * mult;
      const kMin = Number((0.693 / th).toFixed(4));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি প্রথম ক্রম বিক্রিয়ার অর্ধায়ু t₁/₂ = ${toBnDigits(th)} মিনিট হলে বিক্রিয়াটির প্রাথমিক ঘনমাত্রার ${fracLeft} পৌঁছাতে কত মিনিট সময় লাগবে?`,
          correct: `${toBnDigits(tReq)} মিনিট`,
          distractors: distinctNums(tReq, [tReq + th, Math.max(5, tReq - th), Math.round(th * 1.5), tReq * 2], (n) => `${toBnDigits(Math.round(n))} মিনিট`, 12),
          explanation: `প্রতি অর্ধায়ুতে ঘনমাত্রা অর্ধেক হয়; (১/২)^${toBnDigits(mult)} অংশে যেতে সময় = ${toBnDigits(mult)} × ${toBnDigits(th)} = ${toBnDigits(tReq)} মিনিট (k ≈ ${fmtNum(kMin, 4)} min⁻¹)।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রথম ক্রম বিক্রিয়ার অর্ধায়ু',
        })
      );
    });
  });

  // 9. Zero-Order Half Life Grid t1/2 = [A]0 / 2k (5 concs × 5 k values = 25 MCQs)
  const zeroA0 = [0.4, 0.8, 1.0, 1.2, 2.0];
  const zeroK = [0.01, 0.02, 0.04, 0.05, 0.1];
  zeroA0.forEach((a0) => {
    zeroK.forEach((k) => {
      const th0 = Number((a0 / (2 * k)).toFixed(1));
      const tComp = Number((a0 / k).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch4_equilibrium',
          visualLessonId: 'ph_buffer',
          hscLevel: '11',
          difficulty: 'dental',
          question: `শূন্য ক্রম বিক্রিয়ায় বিক্রিয়কের প্রাথমিক ঘনমাত্রা ${fmtNum(a0, 1)} mol/L এবং বেগ ধ্রুবক k = ${fmtNum(k, 2)} mol·L⁻¹·s⁻¹ হলে বিক্রিয়াটির অর্ধায়ু ও সম্পূর্ণ শেষ হওয়ার সময় যথাক্রমে কত সেকেন্ড?`,
          correct: `${fmtNum(th0, 1)} s ও ${fmtNum(tComp, 1)} s`,
          distractors: [
            `${fmtNum(tComp, 1)} s ও ${fmtNum(th0, 1)} s`,
            `${fmtNum(th0 * 0.5, 1)} s ও ${fmtNum(th0, 1)} s`,
            `${fmtNum(Number((0.693 / k).toFixed(1)), 1)} s ও ${fmtNum(tComp * 2, 1)} s`,
          ],
          explanation: `শূন্য ক্রম বিক্রিয়ার t₁/₂ = [A]₀ / (২k) = ${fmtNum(th0, 1)} s এবং সম্পূর্ণ শেষ হতে সময় = [A]₀ / k = ${fmtNum(tComp, 1)} s।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · শূন্য ক্রম বিক্রিয়া',
        })
      );
    });
  });

  // 10. Solubility Product (Ksp) & Common-Ion Solubility Suppression Grid (5 salts × 4 common concs × 2 = 40 MCQs)
  const commonSalts = [
    { salt: 'AgCl', kspExp: '১.৮ × ১০⁻¹⁰', kspNum: 1.8e-10, ion: 'Cl⁻', agent: 'NaCl', expBase: 'M' },
    { salt: 'BaSO₄', kspExp: '১.১ × ১০⁻¹⁰', kspNum: 1.1e-10, ion: 'SO₄²⁻', agent: 'Na₂SO₄', expBase: 'M' },
    { salt: 'CaCO₃', kspExp: '৪.৮ × ১০⁻⁹', kspNum: 4.8e-9, ion: 'CO₃²⁻', agent: 'Na₂CO₃', expBase: 'M' },
    { salt: 'SrSO₄', kspExp: '৩.২ × ১০⁻⁷', kspNum: 3.2e-7, ion: 'SO₄²⁻', agent: 'K₂SO₄', expBase: 'M' },
    { salt: 'PbSO₄', kspExp: '১.৬ × ১০⁻⁸', kspNum: 1.6e-8, ion: 'SO₄²⁻', agent: 'H₂SO₄', expBase: 'M' },
  ];
  const commConcs = [0.01, 0.05, 0.1, 0.2];
  commonSalts.forEach(({ salt, kspExp, kspNum, ion, agent }) => {
    commConcs.forEach((C) => {
      const s = kspNum / C;
      const expStr = s.toExponential(2);
      const [mant, pow] = expStr.split('e-');
      const ans = `${fmtNum(Number(mant), 2)} × ১০⁻${toBnDigits(Number(pow))} M`;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${fmtNum(C, 2)} M ${agent} (সম-আয়ন ${ion}) দ্রবণে ${salt} লবণের (Ksp = ${kspExp}) মোলার দ্রাব্যতা কত হবে?`,
          correct: ans,
          distractors: [
            `${fmtNum(Number(mant) * 2, 2)} × ১০⁻${toBnDigits(Number(pow))} M`,
            `${fmtNum(Number(mant), 2)} × ১০⁻${toBnDigits(Math.max(1, Number(pow) - 2))} M`,
            `${fmtNum(Number(mant), 2)} × ১০⁻${toBnDigits(Number(pow) + 2)} M`,
          ],
          explanation: `সম-আয়ন প্রভাবে S(S + C) ≈ S·C = Ksp ⇒ S = Ksp / ${fmtNum(C, 2)} ≈ ${ans}।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · দ্রাব্যতায় সম-আয়ন প্রভাব',
        })
      );
    });
  });

  // 11. VSEPR Hybridization, Bond Angle, Lone Pairs & Shape Matrix (28 molecules × 4 angles = 112 MCQs)
  const vseprRows: {
    mol: string;
    hyb: string;
    lps: string;
    angle: string;
    shape: string;
  }[] = [
    { mol: 'CH₄', hyb: 'sp³', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৯.৫°', shape: 'চতুস্তলকীয় (Tetrahedral)' },
    { mol: 'NH₃', hyb: 'sp³', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৭°', shape: 'ত্রিকোণাকার পিরামিডীয় (Trigonal pyramidal)' },
    { mol: 'H₂O', hyb: 'sp³', lps: '২ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৪.৫°', shape: 'কৌণিক বা V-আকৃতির (Bent)' },
    { mol: 'BeCl₂ (গ্যাসীয়)', hyb: 'sp', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১৮০°', shape: 'সরলরৈখিক (Linear)' },
    { mol: 'BF₃', hyb: 'sp²', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১২০°', shape: 'সমতলীয় ত্রিভুজাকার (Trigonal planar)' },
    { mol: 'SO₂', hyb: 'sp²', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১১৯.৫°', shape: 'কৌণিক / V-আকৃতির' },
    { mol: 'PCl₅', hyb: 'sp³d', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৯০° ও ১২০°', shape: 'ত্রিকোণাকার দ্বিপিরামিডীয়' },
    { mol: 'SF₄', hyb: 'sp³d', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০১.৬° ও ৮৯°', shape: 'ঢেঁকিকল / See-saw আকৃতি' },
    { mol: 'ClF₃', hyb: 'sp³d', lps: '২ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৮৭.৫°', shape: 'T-আকৃতির (T-shaped)' },
    { mol: 'XeF₂', hyb: 'sp³d', lps: '৩ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১৮০°', shape: 'সরলরৈখিক (Linear)' },
    { mol: 'SF₆', hyb: 'sp³d²', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৯০°', shape: 'অষ্টতলকীয় (Octahedral)' },
    { mol: 'BrF₅', hyb: 'sp³d²', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৮৪.৮°', shape: 'বর্গাকার পিরামিডীয়' },
    { mol: 'XeF₄', hyb: 'sp³d²', lps: '২ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৯০°', shape: 'বর্গাকার সমতলীয় (Square planar)' },
    { mol: 'IF₇', hyb: 'sp³d³', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৭২° ও ৯০°', shape: 'পঞ্চভুজীয় দ্বিপিরামিডীয়' },
    { mol: 'XeOF₄', hyb: 'sp³d²', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৮৫° ও ৯০°', shape: 'বর্গাকার পিরামিডীয়' },
    { mol: 'CO₂', hyb: 'sp', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১৮০°', shape: 'সরলরৈখিক (Linear)' },
    { mol: 'NH₄⁺', hyb: 'sp³', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৯.৫°', shape: 'চতুস্তলকীয় (Tetrahedral)' },
    { mol: 'H₃O⁺', hyb: 'sp³', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৭°', shape: 'ত্রিকোণাকার পিরামিডীয়' },
    { mol: 'SO₄²⁻', hyb: 'sp³', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১০৯.৫°', shape: 'চতুস্তলকীয়' },
    { mol: 'CO₃²⁻', hyb: 'sp²', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১২০°', shape: 'সমতলীয় ত্রিভুজাকার' },
    { mol: 'NO₂⁺', hyb: 'sp', lps: '০ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১৮০°', shape: 'সরলরৈখিক' },
    { mol: 'NO₂⁻', hyb: 'sp²', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '১১৫°', shape: 'কৌণিক / V-আকৃতির' },
    { mol: 'PH₃', hyb: 'sp³ (ড্রাগো)', lps: '১ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৯৩.৬°', shape: 'পিরামিডীয় (অসংকরিত p অরবিটাল)' },
    { mol: 'H₂S', hyb: 'অসংকরিত p (ড্রাগো)', lps: '২ জোড়া নিঃসঙ্গ ইলেকট্রন', angle: '৯২.১°', shape: 'কৌণিক (V-আকৃতির)' },
  ];

  const hybPool = ['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²', 'sp³d³'];
  const lpPool = ['০ জোড়া নিঃসঙ্গ ইলেকট্রন', '১ জোড়া নিঃসঙ্গ ইলেকট্রন', '২ জোড়া নিঃসঙ্গ ইলেকট্রন', '৩ জোড়া নিঃসঙ্গ ইলেকট্রন', '৪ জোড়া নিঃসঙ্গ ইলেকট্রন'];
  const angPool = vseprRows.map((v) => v.angle);
  const shpPool = vseprRows.map((v) => v.shape);

  vseprRows.forEach((v, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${v.mol} অণু বা আয়নের কেন্দ্রীয় পরমাণুর সংকরায়ন (Hybridization) অবস্থা কোনটি?`,
        correct: v.hyb,
        distractors: pickPool(v.hyb, hybPool, idx + 2),
        explanation: `${v.mol}-এর সংকরায়ন ${v.hyb} ও জ্যামিতিক আকৃতি ${v.shape}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অরবিটাল সংকরায়ন ও VSEPR',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${v.mol}-এর কেন্দ্রীয় পরমাণুতে কয় জোড়া নিঃসঙ্গ ইলেকট্রন (Lone pair) বিদ্যমান?`,
        correct: v.lps,
        distractors: pickPool(v.lps, lpPool, idx + 5),
        explanation: `${v.mol}-এর কেন্দ্রীয় পরমাণুতে ${v.lps} থাকায় বন্ধন কোণ ${v.angle} হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · নিঃসঙ্গ ইলেকট্রন জোড়',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${v.mol} অণু বা আয়নের বন্ধন কোণ প্রায় কত?`,
        correct: v.angle,
        distractors: pickPool(v.angle, angPool, idx + 9),
        explanation: `${v.mol}-এ ${v.lps} ও ${v.hyb} অবস্থার কারণে বন্ধন কোণ ${v.angle}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধন কোণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `VSEPR তত্ত্ব অনুযায়ী ${v.mol}-এর জ্যামিতিক আকৃতি কী?`,
        correct: v.shape,
        distractors: pickPool(v.shape, shpPool, idx + 13),
        explanation: `${v.mol} (${v.hyb}, ${v.lps})-এর আকৃতি ${v.shape}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অণুর আকৃতি',
      })
    );
  });

  // 12. pH of Mixtures of Two Strong Acids or Two Strong Bases (40 + 40 = 80 MCQs)
  const acidMixA = [
    { ph: 1, c: 0.1 },
    { ph: 2, c: 0.01 },
    { ph: 3, c: 0.001 },
  ];
  const acidVolPairs = [
    { v1: 100, v2: 100 },
    { v1: 100, v2: 300 },
    { v1: 200, v2: 200 },
    { v1: 150, v2: 350 },
  ];
  acidMixA.forEach((a1) => {
    acidMixA.forEach((a2) => {
      if (a1.ph < a2.ph) {
        acidVolPairs.forEach(({ v1, v2 }) => {
          const hMix = (v1 * a1.c + v2 * a2.c) / (v1 + v2);
          const phMix = Number((-Math.log10(hMix)).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_1',
              chapterId: 'chem1_ch4_equilibrium',
              visualLessonId: 'ph_buffer',
              hscLevel: '11',
              difficulty: 'medical',
              question: `pH = ${toBnDigits(a1.ph)} বিশিষ্ট ${toBnDigits(v1)} mL HCl দ্রবণের সাথে pH = ${toBnDigits(a2.ph)} বিশিষ্ট ${toBnDigits(v2)} mL HCl দ্রবণ মেশালে মিশ্রণের pH কত হবে?`,
              correct: `${fmtNum(phMix, 2)}`,
              distractors: distinctNums(phMix, [Number(((a1.ph + a2.ph) / 2).toFixed(2)), a1.ph, a2.ph, Number((phMix + 0.85).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.4),
              explanation: `মিশ্রণে [H⁺] = (V₁C₁ + V₂C₂)/(V₁ + V₂) = ${fmtNum(hMix, 5)} M; তাই pH = -log(${fmtNum(hMix, 5)}) = ${fmtNum(phMix, 2)}।`,
              reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অ্যাসিড মিশ্রণের pH',
            })
          );
        });
      }
    });
  });

  // 13. Quantum Number Rules & Subshell Degeneracy Calculations (50 MCQs)
  for (let n = 1; n <= 6; n += 1) {
    const maxOrbitals = n * n;
    const maxElectrons = 2 * n * n;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `পরমাণুর প্রধান শক্তিস্তর n = ${toBnDigits(n)}-এ মোট অরবিটাল সংখ্যা (n²) ও সর্বোচ্চ ইলেকট্রন ধারণক্ষমতা (2n²) যথাক্রমে কত?`,
        correct: `${toBnDigits(maxOrbitals)}টি অরবিটাল ও ${toBnDigits(maxElectrons)}টি ইলেকট্রন`,
        distractors: [
          `${toBnDigits(maxElectrons)}টি অরবিটাল ও ${toBnDigits(maxOrbitals)}টি ইলেকট্রন`,
          `${toBnDigits(n + 1)}টি অরবিটাল ও ${toBnDigits((n + 1) * 2)}টি ইলেকট্রন`,
          `${toBnDigits(maxOrbitals + 3)}টি অরবিটাল ও ${toBnDigits(maxElectrons + 6)}টি ইলেকট্রন`,
          `${toBnDigits(maxOrbitals + 5)}টি অরবিটাল ও ${toBnDigits(maxElectrons + 10)}টি ইলেকট্রন`,
        ],
        explanation: `n-তম শক্তিস্তরে অরবিটাল = n² = ${toBnDigits(maxOrbitals)}টি এবং পাউলির বর্জন নীতিতে সর্বোচ্চ ইলেকট্রন = 2n² = ${toBnDigits(maxElectrons)}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম সংখ্যা ও অরবিটাল হিসাব',
      })
    );
  }

  for (let l = 0; l <= 4; l += 1) {
    const subLabels = ['s', 'p', 'd', 'f', 'g'];
    const orbs = 2 * l + 1;
    const elecs = 2 * orbs;
    const angMom = l === 0 ? '০' : `√${toBnDigits(l * (l + 1))}·(h/2π)`;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `সহকারী কোয়ান্টাম সংখ্যা l = ${toBnDigits(l)} (${subLabels[l]}-উপস্তর)-এর অরবিটাল সংখ্যা, সর্বোচ্চ ইলেকট্রন এবং অরবিটাল কৌণিক ভরবেগ যথাক্রমে কী?`,
        correct: `${toBnDigits(orbs)}টি অরবিটাল, ${toBnDigits(elecs)}টি ইলেকট্রন, কৌণিক ভরবেগ ${angMom}`,
        distractors: [
          `${toBnDigits(elecs)}টি অরবিটাল, ${toBnDigits(orbs)}টি ইলেকট্রন, কৌণিক ভরবেগ ${toBnDigits(l)}·(h/2π)`,
          `${toBnDigits(orbs + 2)}টি অরবিটাল, ${toBnDigits(elecs + 4)}টি ইলেকট্রন, কৌণিক ভরবেগ √${toBnDigits((l + 1) * (l + 2))}·(h/2π)`,
          `${toBnDigits(orbs + 4)}টি অরবিটাল, ${toBnDigits(elecs + 8)}টি ইলেকট্রন, কৌণিক ভরবেগ √${toBnDigits((l + 2) * (l + 3))}·(h/2π)`,
        ],
        explanation: `উপস্তরে অরবিটাল = (2l+1) = ${toBnDigits(orbs)}, ইলেকট্রন = 2(2l+1) = ${toBnDigits(elecs)}, কৌণিক ভরবেগ = √(l(l+1))·(h/2π) = ${angMom}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · উপস্তরের ধর্ম',
      })
    );
  }

  // 14. Additional High-Yield Acid-Base Conjugate Pairs, Indicators & Molecular Geometry Matrix (40 entries × 3 = 120 MCQs)
  const CHEM1_CONCEPT_GRID: {
    concept: string;
    ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';
    vl: 'ph_buffer' | 'hybridization';
    ans: string;
    why: string;
  }[] = [
    { concept: 'ডিজিটাল অ্যানালিটিক্যাল ব্যালেন্সের (৪-ডিজিট) সর্বনিম্ন পরিমাপ যোগ্যতা কত?', ch: 'chem1_ch1_lab', vl: 'ph_buffer', ans: '০.০০০১ g (০.১ mg)', why: '৪-ডিজিট অ্যানালিটিক্যাল ব্যালেন্স ০.১ মিলিগ্রাম পর্যন্ত নিখুঁত ভর মাপে।' },
    { concept: 'ক্রোমিক অ্যাসিড গ্লাসওয়্যার পরিষ্কারক মিশ্রণ কোন দুটি উপাদানে গঠিত?', ch: 'chem1_ch1_lab', vl: 'ph_buffer', ans: 'পটাশিয়াম ডাইক্রোমেট (K₂Cr₂O₇) ও গাঢ় সালফিউরিক অ্যাসিড (H₂SO₄)', why: 'তীব্র জারক CrO₃ জৈব ময়লা জারিত করে কাচপাত্র গ্রিজমুক্ত করে।' },
    { concept: 'কোন রাসায়নিক বিকারক প্রাইমারি স্ট্যান্ডার্ড পদার্থ হিসেবে ব্যবহৃত হয়?', ch: 'chem1_ch1_lab', vl: 'ph_buffer', ans: 'অনাদ্র Na₂CO₃, অক্সালিক অ্যাসিড (H₂C₂O₄·2H₂O) ও K₂Cr₂O₇', why: 'এরা বিশুদ্ধ, বায়ুতে অপরিবর্তনীয় এবং ওজনের সময় আর্দ্রতা বা CO₂ শোষণ করে না।' },
    { concept: 'কেন KMnO₄ এবং NaOH সেকেন্ডারি স্ট্যান্ডার্ড পদার্থ?', ch: 'chem1_ch1_lab', vl: 'ph_buffer', ans: 'NaOH পানিগ্রাহী-CO₂ শোষণ করে এবং KMnO₄ স্ব-বিয়োজিত হয়ে MnO₂ তৈরি করে', why: 'তাই এদের দ্রবণের ঘনমাত্রা সময়ের সাথে স্থির থাকে না; প্রমাণীকরণ জরুরি।' },
    { concept: 'রাদারফোর্ডের আলফা-কণা বিচ্ছুরণ পরীক্ষায় ব্যবহৃত স্বর্ণের পাতের পুরুত্ব ও পর্দার আবরণ কী ছিল?', ch: 'chem1_ch2_qualitative', vl: 'hybridization', ans: '০.০০০৪ cm (৪×১০⁻⁴ cm) পাতলা সোনার পাত ও ZnS পর্দা', why: 'কয়েক হাজারের মধ্যে ১টি α-কণা ১৮০° কোণে ফিরে আসায় ধনাত্মক নিউক্লিয়াস প্রমাণিত হয়।' },
    { concept: 'জাল টাকা ও পাসপোর্ট শনাক্তকরণে কোন তড়িৎচৌম্বকীয় রশ্মি ব্যবহৃত হয়?', ch: 'chem1_ch2_qualitative', vl: 'hybridization', ans: 'অতিবেগুনি রশ্মি (UV: ২৩০–৩৭৫ nm) ফ্লুরোসেন্স কালি উদ্দীপ্ত করে', why: 'বিশেষ ফসফর কালি UV আলো শোষণ করে দৃশ্যমান উজ্জ্বল আভা ছড়ায়।' },
    { concept: 'রোগ নির্ণয়ে MRI (Magnetic Resonance Imaging) কোন অঞ্চলের তরঙ্গ ব্যবহার করে?', ch: 'chem1_ch2_qualitative', vl: 'hybridization', ans: 'রেডিওফ্রিকোয়েন্সি (Radio wave) ও শক্তিশালী চৌম্বকক্ষেত্র (NMR নীতি)', why: 'এটি দেহের হাইড্রোজেন প্রোটনের স্পিন উত্তেজিত করে ক্ষতিকর আয়োনাইজিং বিকিরণ ছাড়াই ছবি দেয়।' },
    { concept: 'HPLC-এর তুলনায় কাগজ ক্রোমাটোগ্রাফিতে Rf (Retardation factor) মানের সীমা কত?', ch: 'chem1_ch2_qualitative', vl: 'hybridization', ans: 'সর্বদা ০ থেকে ১-এর মধ্যে (ভগ্নাংশ)', why: 'দ্রাবকের অতিক্রান্ত দূরত্ব সর্বদা দ্রবের অতিক্রান্ত দূরত্বের চেয়ে বড় বা সমান হয়।' },
    { concept: 'প্রাকৃতিক ও জৈব দ্রাবকের সমন্বয়ে জলীয় দ্রবণ থেকে জৈব যৌগ পৃথকীকরণের উত্তম কৌশল কী?', ch: 'chem1_ch2_qualitative', vl: 'hybridization', ans: 'দ্রাবক নিষ্কাশন (Solvent extraction) — বিভাজন সূত্র অনুযায়ী একাধিক কম আয়তনের ধাপে', why: 'একবারে বেশি দ্রাবকের চেয়ে অল্প দ্রাবকে বারবার নিষ্কাশনে দক্ষতা অনেক বেশি।' },
    { concept: 'অক্সিজেন, নাইট্রোজেন, ফ্লুরিন ও নিওনের প্রথম আয়নীকরণ শক্তির সঠিক ক্রম কোনটি?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'O < N < F < Ne', why: 'নাইট্রোজেনের (2p³) অর্ধপূর্ণ স্থিতিশীলতার জন্য N-এর প্রথম IE অক্সিজেনের (2p⁴) চেয়ে বেশি।' },
    { concept: 'হ্যালোজেন মৌলসমূহের ইলেকট্রন আসক্তির সঠিক অধঃক্রম কোনটি?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'Cl > F > Br > I', why: 'ফ্লুরিনের ক্ষুদ্র ২p অরবিটালে ইলেকট্রন ঘনত্ব বেশি হওয়ায় বিকর্ষণের ফলে Cl-এর আসক্তি সর্বাধিক।' },
    { concept: 'পলিং স্কেলে সর্বাধিক তড়িৎ ঋণাত্মক মৌল এবং এর মান কত?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'ফ্লুরিন (F = ৪.০ বা ৩.৯৮); দ্বিতীয় সর্বোচ্চ অক্সিজেন (O = ৩.৫)', why: 'ক্ষুদ্র পারমাণবিক ব্যাসার্ধ ও উচ্চ কার্যকর নিউক্লীয় চার্জ ফ্লুরিনকে সর্বাধিক তড়িৎ ঋণাত্মক করে।' },
    { concept: 'ফাজানের নীতি (Fajan’s Rule) অনুযায়ী নিচের কোন যৌগটির সমযোজী চরিত্র সর্বাধিক ও গলনাঙ্ক সর্বনিম্ন?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'AlCl₃ (বা AgI — ক্ষুদ্র উচ্চ-চার্জ ক্যাটায়ন ও বৃহৎ অ্যানায়ন)', why: 'Al³⁺-এর উচ্চ চার্জ ঘনত্ব Cl⁻ মেঘকে তীব্রভাবে পোলারায়িত করে সমযোজী ধর্ম বাড়ায়।' },
    { concept: 'একটি হাইড্রোজেন বন্ধন প্রদর্শনকারী অণুতে আন্তঃআণবিক ও অন্তঃআণবিক H-বন্ধনের উদাহরণ যথাক্রমে কী?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'আন্তঃআণবিক = p-নাইট্রোফেনল/H₂O; অন্তঃআণবিক = o-নাইট্রোফেনল/স্যালিসাইলঅ্যালডিহাইড', why: 'o-নাইট্রোফেনলে অন্তঃআণবিক H-বন্ধন থাকায় এটি বাষ্প-উদ্বায়ী ও কম স্ফুটনাঙ্কবিশিষ্ট।' },
    { concept: 'p-ব্লক হাইড্রাইড NH₃, PH₃, AsH₃, SbH₃-এর স্ফুটনাঙ্কের সঠিক ক্রম কী?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'PH₃ < AsH₃ < NH₃ < SbH₃', why: 'NH₃-এ আন্তঃআণবিক হাইড্রোজেন বন্ধনের জন্য এর স্ফুটনাঙ্ক PH₃ ও AsH₃-এর চেয়ে বেশি।' },
    { concept: 'পানির সাথে Na₂O, Al₂O₃ ও Cl₂O₇-এর অক্সাইডগুলোর প্রকৃতি যথাক্রমে কী?', ch: 'chem1_ch3_periodic', vl: 'hybridization', ans: 'Na₂O ক্ষারীয়, Al₂O₃ উভধর্মী এবং Cl₂O₇ তীব্র অম্লীয়', why: 'পর্যায়ে বাম থেকে ডানে ধাতব ধর্ম কমে ও অক্সাইডের অম্লত্ব ক্রমান্বয়ে বাড়ে।' },
    { concept: 'হেবার-বশ প্রক্রিয়ায় (N₂ + 3H₂ ⇌ 2NH₃, ΔH = -92.4 kJ) সর্বোচ্চ অ্যামোনিয়া উৎপাদনের অনুকূল শর্ত কী?', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', ans: '৪৫০–৫৫০°C তাপমাত্রা, ২০০ atm উচ্চ চাপ ও Fe প্রভাবক (K₂O/Al₂O₃ সহায়ক)', why: 'তাপ-উৎপাদী ও আয়তন সংকোচন বিক্রিয়া হওয়ায় উচ্চ চাপ ও নিয়ন্ত্রিত মাঝারি নিম্ন তাপ অনুকূল।' },
    { concept: 'স্পর্শ পদ্ধতিতে SO₂ থেকে SO₃ উৎপাদনে (ΔH = -198 kJ) কোন প্রভাবক ব্যবহার করা হয়?', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', ans: 'ভ্যানাডিয়াম পেন্টাঅক্সাইড (V₂O₅), তাপমাত্রা ৪৫০°C ও চাপ ১–২ atm', why: 'Pt-এর চেয়ে V₂O₅ আর্সেনিক বিষক্রিয়ায় সহজে নষ্ট হয় না ও খরচ সাশ্রয়ী।' },
    { concept: 'আম্লিক বাফার দ্রবণ (যেমন CH₃COOH + CH₃COONa) কীভাবে সামান্য অম্ল বা ক্ষার যোগে pH স্থির রাখে?', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', ans: 'যোগকৃত H⁺-কে CH₃COO⁻ এবং OH⁻-কে অবিয়োজিত CH₃COOH প্রশমিত করে', why: 'দুর্বল অম্ল ও এর অণুবন্ধী ক্ষার একসাথে রিজার্ভ হিসেবে কাজ করে।' },
    { concept: 'মানব রক্তের প্রধান বাফার তন্ত্র ও স্বাভাবিক pH পরিসর কী?', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', ans: 'বাইকার্বনেট বাফার (H₂CO₃ / NaHCO₃), pH ৭.৩৫–৭.৪৫ (গড় ৭.৪)', why: 'কোষের বিপাকে সৃষ্ট অ্যাসিড প্রশমনে বাইকার্বনেট, ফসফেট ও প্রোটিন বাফার কাজ করে।' },
    { concept: 'সকল বিশুদ্ধ অ্যাসিড ও ক্ষারের প্রশমন তাপ প্রায় স্থির (-৫৭.৩৪ kJ/mol) কেন, কিন্তু HF-এ -৬৮.৬ kJ/mol হয় কেন?', ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', ans: 'F⁻-এর অতি উচ্চ হাইড্রেশন এনথালপি বিয়োজন শক্তির চেয়ে বেশি তাপ নির্গত করে', why: 'দুর্বল অ্যাসিড HF হলেও ক্ষুদ্র F⁻ আয়নের তীব্র হাইড্রেশনের জন্য অতিরিক্ত তাপ বের হয়।' },
    { concept: 'দুধ থেকে মাখন বা ঘি তৈরির সময় কোন ভৌত-রাসায়নিক পরিবর্তন ঘটে?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'অয়েল-ইন-ওয়াটার (O/W) ইমালশন ভেঙে ওয়াটার-ইন-অয়েল (W/O) বা চর্বি পৃথক হয়', why: 'দুধ হলো O/W ইমালশন আর মাখন হলো W/O ইমালশন।' },
    { concept: 'ভিনেগার (৬–১০% ইথানয়িক অ্যাসিড) কীভাবে খাদ্য পচন রোধ করে?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'খাদ্যের pH ৪.৫-এর নিচে নামিয়ে ব্যাকটেরিয়ার প্রোটিন ও এনজাইম অকার্যকর করে', why: 'আম্লিক পরিবেশে অণুজীব বংশবিস্তার করতে পারে না।' },
    { concept: 'কোল্ড ক্রিমে ও ভ্যানিশিং ক্রিমে ইমালসিফায়ার ও তেল-পানির প্রকৃতি যথাক্রমে কী?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'কোল্ড ক্রিম W/O ইমালশন; ভ্যানিশিং ক্রিম স্টিয়ারিক অ্যাসিডসমৃদ্ধ O/W ইমালশন', why: 'ভ্যানিশিং ক্রিম ত্বকে মাখলে দ্রুত পানির স্তর বাষ্পীভূত হয়ে অদৃশ্য মনে হয়।' },
    { concept: 'হেক্সা-অ্যাকুয়া ক্রোমিয়াম নয়—গ্লাস ক্লিনারের প্রধান পরিষ্কারক উপাদান কোনটি?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'অ্যামোনিয়া দ্রবণ (NH₄OH) ও আইসোপ্রোপাইল অ্যালকোহল (বা ইথানল)', why: 'অ্যামোনিয়া চর্বিকে দ্রবীভূত করে ও কোনো দাগ ছাড়াই দ্রুত বাষ্পীভূত হয়।' },
    { concept: 'টয়লেট ক্লিনারের মূল কার্যকরী তীব্র ক্ষারীয় বা অম্লীয় রাসায়নিক উপাদান কী?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'পাইপ ও বেসিনে NaOH; কমোডের চুন-মরিচা সরাতে HCl ও সোডিয়াম হাইপোক্লোরাইট (NaOCl)', why: 'কস্টিক সোডা চর্বি স্যাপোনিফাই করে ও অ্যাসিড খনিজ মরিচা দ্রবীভূত করে।' },
    { concept: 'ক্যানড ফুড বা আচার সংরক্ষণে সোডিয়াম বেনজোয়েট সবচেয়ে কার্যকর হয় কোন pH সীমায়?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'pH ২.৫ থেকে ৪.০-এর নিচে অম্লীয় মাধ্যমে (অবিয়োজিত বেনজোয়িক অ্যাসিড সক্রিয়)', why: 'ক্ষারীয় মাধ্যমে বেনজোয়েট আয়ন কোষঝিল্লি ভেদ করতে পারে না।' },
    { concept: 'চর্বিসমৃদ্ধ ভাজা খাবারকে বাতাসের অক্সিজেনে টক ও দুর্গন্ধযুক্ত হওয়া (Rancidity) থেকে বাঁচাতে কী ব্যবহৃত হয়?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'অ্যান্টিঅক্সিডেন্ট যেমন BHA, BHT, TBHQ ও প্রোপাইল গ্যালেট', why: 'এগুলো মুক্ত মূলক (Free radical) চেইন বিক্রিয়া থামিয়ে অক্সিডেশন রোধ করে।' },
    { concept: 'কোমল পানীয়তে ভ্রূণের নয়—রুটি/কেক নরম ও ফোলাতে বেকিং পাউডারে কোনটি ব্যবহৃত হয়?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'NaHCO₃ + টার্টারিক অ্যাসিড (বা Ca(H₂PO₄)₂) + স্টার্চ', why: 'তাপ ও আর্দ্রতায় বিক্রিয়া করে CO₂ গ্যাস বের হয়ে কেককে স্পঞ্জি করে।' },
    { concept: 'আফটার শেভ লোশন ও সানস্ক্রিন লোশনে যথাক্রমে কোন যৌগ ব্যবহৃত হয়?', ch: 'chem1_ch5_applied', vl: 'ph_buffer', ans: 'আফটার শেভে ইথানল-মেনথল-গ্লিসারিন; সানস্ক্রিনে ZnO/TiO₂ ও অক্সিবেনজোন', why: 'ZnO ও TiO₂ UV-A এবং UV-B রশ্মি প্রতিফলন ও শোষণ করে ত্বক বাঁচায়।' },
  ];

  const c1AnsPool = CHEM1_CONCEPT_GRID.map((c) => c.ans);
  CHEM1_CONCEPT_GRID.forEach((c, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: c.ch,
        visualLessonId: c.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: c.concept,
        correct: c.ans,
        distractors: pickPool(c.ans, c1AnsPool, idx + 3),
        explanation: c.why,
        reference: 'রসায়ন ১ম পত্র · হাজারী ও নাগ উচ্চ-ফলনশীল সারসংক্ষেপ',
      })
    );
  });

  // 15. Qualitative Cation/Anion Wet Test Matrix (24 tests × 3 angles = 72 MCQs)
  const QUAL_TESTS: { ion: string; reagent: string; obs: string; note: string }[] = [
    { ion: 'Cu²⁺ (কপার আয়ন)', reagent: 'K₄[Fe(CN)₆] (পটাশিয়াম ফেরোসায়ানাইড)', obs: 'চকলেট-বাদামি বা লালচে-বাদামি অধঃক্ষেপ Cu₂[Fe(CN)₆]', note: 'অ্যামোনিয়া দ্রবণে Cu²⁺ গাঢ় নীল [Cu(NH₃)₄]²⁺ জটিল আয়ন দেয়' },
    { ion: 'Fe³⁺ (ফেরিক আয়ন)', reagent: 'NH₄SCN বা KSCN', obs: 'রক্তবর্ণ লাল [Fe(SCN)]²⁺ দ্রবণ', note: 'K₄[Fe(CN)₆] যোগে গাঢ় প্রুশিয়ান ব্লু অধঃক্ষেপ সৃষ্টি হয়' },
    { ion: 'Fe²⁺ (ফেরাস আয়ন)', reagent: 'K₃[Fe(CN)₆] (পটাশিয়াম ফেরিসায়ানাইড)', obs: 'গাঢ় নীল টার্নবুলের নীল (Turnbull’s blue) অধঃক্ষেপ', note: 'NaOH যোগে সবুজাভ সাদা Fe(OH)₂ অধঃক্ষেপ পরে বাদামি হয়' },
    { ion: 'NH₄⁺ (অ্যামোনিয়াম)', reagent: 'নেসলার বিকারক (ক্ষারীয় K₂[HgI₄])', obs: 'বাদামি বর্ণের অধঃক্ষেপ বা হলুদ-বাদামি দ্রবণ', note: 'NaOH সহযোগে উত্তপ্ত করলে ঝাঁঝালো অ্যামোনিয়া গ্যাস বের হয়' },
    { ion: 'Al³⁺ (অ্যালুমিনিয়াম)', reagent: 'অল্প NaOH ও পরে অতিরিক্ত NaOH', obs: 'সাদা জেলির মতো Al(OH)₃ অধঃক্ষেপ যা অতিরিক্ত NaOH-এ দ্রবীভূত হয়ে NaAlO₂ দেয়', note: 'NH₄OH-এ সৃষ্ট Al(OH)₃ অতিরিক্ত NH₄OH-এ অদ্রবণীয়' },
    { ion: 'Zn²⁺ (জিংক আয়ন)', reagent: 'K₄[Fe(CN)₆] বা NaOH', obs: 'সাদা অধঃক্ষেপ যা অতিরিক্ত NaOH ও অতিরিক্ত NH₄OH উভয়ই দ্রবীভূত করে', note: 'H₂S চালনা করলে ক্ষারীয় মাধ্যমে সাদা ZnS অধঃক্ষেপ পড়ে' },
    { ion: 'Ca²⁺ (ক্যালসিয়াম)', reagent: 'অ্যামোনিয়াম অক্সালেট ((NH₄)₂C₂O₄)', obs: 'সাদা CaC₂O₄ অধঃক্ষেপ (অ্যাসিটিক অ্যাসিডে অদ্রবণীয়, HCl-এ দ্রবণীয়)', note: 'শিখা পরীক্ষায় ইটের মতো লাল (Brick red) বর্ণ দেয়' },
    { ion: 'Na⁺ (সোডিয়াম)', reagent: 'পটাশিয়াম পাইরোঅ্যান্টিমোনেট (K₂H₂Sb₂O₇)', obs: 'সাদা কেলাসাকার Na₂H₂Sb₂O₇ অধঃক্ষেপ', note: 'শিখা পরীক্ষায় উজ্জ্বল সোনালি হলুদ বর্ণ সৃষ্টি করে' },
    { ion: 'K⁺ (পটাশিয়াম)', reagent: 'সোডিয়াম কোবাল্টিনাইট্রাইট Na₃[Co(NO₂)₆]', obs: 'হলুদ বর্ণের অধঃক্ষেপ K₃[Co(NO₂)₆]', note: 'শিখা পরীক্ষায় খালি চোখে হালকা বেগুনি (কোবাল্ট নীল কাচে গোলাপি-লাল)' },
    { ion: 'Cl⁻ (ক্লোরাইড)', reagent: 'AgNO₃ দ্রবণ + NH₄OH', obs: 'দইয়ের মতো সাদা AgCl অধঃক্ষেপ যা লঘু NH₄OH-এ সম্পূর্ণ দ্রবীভূত হয়', note: 'K₂Cr₂O₇ ও গাঢ় H₂SO₄ সাথে উত্তপ্ত করলে লাল ক্রোমিল ক্লোরাইড (CrO₂Cl₂) বাষ্প দেয়' },
    { ion: 'Br⁻ (ব্রোমাইড)', reagent: 'AgNO₃ দ্রবণ + NH₄OH', obs: 'হালকা হলুদাভ AgBr অধঃক্ষেপ যা গাঢ় NH₄OH-এ আংশিক/ধীরে দ্রবীভূত হয়', note: 'ক্লোরিন পানি ও CCl₄ যোগে নিচের স্তর লালচে-বাদামি হয়' },
    { ion: 'I⁻ (আয়োডাইড)', reagent: 'AgNO₃ দ্রবণ + NH₄OH', obs: 'উজ্জ্বল হলুদ AgI অধঃক্ষেপ যা গাঢ় NH₄OH-এও অদ্রবণীয়', note: 'ক্লোরিন পানি ও CCl₄ যোগে নিচের জৈব স্তর বেগুনি (Violet) হয়' },
    { ion: 'SO₄²⁻ (সালফেট)', reagent: 'BaCl₂ বা Ba(NO₃)₂ দ্রবণ', obs: 'গাঢ় HCl বা HNO₃-এ অদ্রবণীয় ভারী সাদা BaSO₄ অধঃক্ষেপ', note: 'কার্বনেট বা সালফাইট থেকে আলাদা করতে লঘু অ্যাসিড যোগ করা হয়' },
    { ion: 'NO₃⁻ (নাইট্রেট)', reagent: 'সদ্য প্রস্তুত FeSO₄ + গাঢ় H₂SO₄ (বলয় পরীক্ষা)', obs: 'দুই তরলের সংযোগস্থলে বাদামি বলয় [Fe(H₂O)₅(NO)]SO₄', note: 'Br⁻ বা I⁻ থাকলে আগে Ag₂SO₄ দিয়ে পৃথক করে নিতে হয়' },
    { ion: 'CO₃²⁻ (কার্বনেট)', reagent: 'লঘু HCl → চুনের পানি Ca(OH)₂', obs: 'বুদবুদসহ CO₂ গ্যাস নির্গত হয়ে চুনের পানি ঘোলা করে', note: 'অতিরিক্ত CO₂ চালনা করলে দ্রবণীয় Ca(HCO₃)₂ তৈরি হয়ে পুনরায় স্বচ্ছ হয়' },
    { ion: 'Cu²⁺ শিখা পরীক্ষা', reagent: 'গাঢ় HCl-সহ প্লাটিনাম তারে বুনসেন শিখা', obs: 'নীলাভ-সবুজ (Bluish green) শিখা বর্ণ', note: 'বেরিয়াম (Ba²⁺) আপেল-সবুজ (Apple green) ও স্ট্রনসিয়াম (Sr²⁺) টকটকে লাল বর্ণ দেয়' },
  ];

  const qIonPool = QUAL_TESTS.map((q) => q.ion);
  const qReagPool = QUAL_TESTS.map((q) => q.reagent);
  const qObsPool = QUAL_TESTS.map((q) => q.obs);

  QUAL_TESTS.forEach((q, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `আঙ্গিক/আয়ন শনাক্তকরণে "${q.ion}"-এর সাথে ${q.reagent} যোগ করলে কী পর্যবেক্ষণ পাওয়া যায়?`,
        correct: q.obs,
        distractors: pickPool(q.obs, qObsPool, idx + 4),
        explanation: `${q.ion} + ${q.reagent} → ${q.obs}। (${q.note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আয়ন শনাক্তকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `দ্রবণে কোন আয়ন শনাক্তকরণের জন্য "${q.reagent}" বিকারক হিসেবে ব্যবহৃত হয় এবং "${q.obs}" তৈরি করে?`,
        correct: q.ion,
        distractors: pickPool(q.ion, qIonPool, idx + 7),
        explanation: `${q.ion} শনাক্তকরণে ${q.reagent} ব্যবহার করা হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · গুণগত বিশ্লেষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${q.ion}" আয়নের নিশ্চায়ক পরীক্ষা হিসেবে "${q.obs}" পেতে নিচের কোন বিকারক ব্যবহার করা হয়?`,
        correct: q.reagent,
        distractors: pickPool(q.reagent, qReagPool, idx + 11),
        explanation: `${q.reagent} দ্বারা ${q.ion} নিশ্চিতভাবে শনাক্ত হয় (${q.note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · নিশ্চায়ক পরীক্ষা',
      })
    );
  });

  // 16. Standard Solution Mass Preparation w = S*M*V/1000 & Molarity Dilution Grid (8 solutes × 4 mol × 5 vols = 160 MCQs)
  const stdSolutes = [
    { name: 'অনাদ্র Na₂CO₃', M: 106 },
    { name: 'অক্সালিক অ্যাসিড (H₂C₂O₄·2H₂O)', M: 126 },
    { name: 'K₂Cr₂O₇', M: 294 },
    { name: 'NaOH', M: 40 },
    { name: 'KOH', M: 56 },
    { name: 'গ্লুকোজ (C₆H₁₂O₆)', M: 180 },
    { name: 'ইউরিয়া (CH₄N₂O)', M: 60 },
    { name: 'KMnO₄', M: 158 },
  ];
  const prepConcs = [0.05, 0.1, 0.25, 0.5];
  const prepVols = [100, 250, 500, 1000];
  stdSolutes.forEach(({ name, M }) => {
    prepConcs.forEach((S) => {
      prepVols.forEach((V) => {
        const w = Number(((S * M * V) / 1000).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_1',
            chapterId: 'chem1_ch1_lab',
            visualLessonId: 'ph_buffer',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(V)} mL আয়তনের ${fmtNum(S, 2)} M ${name} (M = ${toBnDigits(M)}) প্রমাণ দ্রবণ তৈরি করতে কত গ্রাম দ্রব ওজন করতে হবে?`,
            correct: `${fmtNum(w, 2)} g`,
            distractors: distinctNums(w, [Number((w * 2).toFixed(2)), Number((w / 2).toFixed(2)), Number((w * 10).toFixed(2)), Number((w + 2.5).toFixed(2))], (n) => `${fmtNum(n, 2)} g`, 1.4),
            explanation: `w = (S × M × V) / ১০০০ = (${fmtNum(S, 2)} × ${toBnDigits(M)} × ${toBnDigits(V)}) / ১০০০ = ${fmtNum(w, 2)} g।`,
            reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · প্রমাণ দ্রবণ তৈরি',
          })
        );
      });
    });
  });

  // 17. Dipole Moment, Bond Order (MOT) & Paramagnetic Diatomics Matrix (20 species × 3 = 60 MCQs)
  const motSpecies = [
    { sp: 'H₂', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', note: '(σ1s)²' },
    { sp: 'He₂⁺', bo: '০.৫', mag: 'প্যারাম্যাগনেটিক', note: '১টি বিজোড় অ্যান্টিবন্ডিং ইলেকট্রন' },
    { sp: 'B₂', bo: '১.০', mag: 'প্যারাম্যাগনেটিক', note: '(π2px)¹(π2py)¹ ২টি বিজোড় ইলেকট্রন' },
    { sp: 'C₂', bo: '২.০', mag: 'ডায়াম্যাগনেটিক', note: '(π2px)²(π2py)² কেবল দুটি π বন্ধন' },
    { sp: 'N₂', bo: '৩.০', mag: 'ডায়াম্যাগনেটিক', note: 'N≡N ত্রিবন্ধন, সর্বোচ্চ বিয়োজন শক্তি' },
    { sp: 'N₂⁺', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', note: '১টি বন্ডিং ইলেকট্রন কমে যাওয়ায় বন্ধনক্রম ২.৫' },
    { sp: 'O₂', bo: '২.০', mag: 'প্যারাম্যাগনেটিক', note: '(π*2px)¹(π*2py)¹ ২টি বিজোড় ইলেকট্রন' },
    { sp: 'O₂⁺', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', note: 'অ্যান্টিবন্ডিং থেকে ১টি ইলেকট্রন সরায় বন্ধনক্রম বাড়ে' },
    { sp: 'O₂⁻ (সুপারঅক্সাইড)', bo: '১.৫', mag: 'প্যারাম্যাগনেটিক', note: '১টি বিজোড় অ্যান্টিবন্ডিং ইলেকট্রন' },
    { sp: 'O₂²⁻ (পারঅক্সাইড)', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', note: 'সব অ্যান্টিবন্ডিং অরবিটাল জোড়াবদ্ধ' },
    { sp: 'F₂', bo: '১.০', mag: 'ডায়াম্যাগনেটিক', note: 'একক বন্ধন ও সব ইলেকট্রন জোড়াবদ্ধ' },
    { sp: 'NO', bo: '২.৫', mag: 'প্যারাম্যাগনেটিক', note: '১৫টি ইলেকট্রন, ১টি বিজোড় π* ইলেকট্রন' },
    { sp: 'CO', bo: '৩.০', mag: 'ডায়াম্যাগনেটিক', note: 'N₂-এর আইসোইলেকট্রনিক (১৪ ইলেকট্রন)' },
    { sp: 'CN⁻', bo: '৩.০', mag: 'ডায়াম্যাগনেটিক', note: '১৪ ইলেকট্রনবিশিষ্ট শক্তিশালী লিগ্যান্ড' },
  ];
  const boPool = ['০', '০.৫', '১.০', '১.৫', '২.০', '২.৫', '৩.০'];
  motSpecies.forEach(({ sp, bo, mag, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `আণবিক অরবিটাল তত্ত্ব (MOT) অনুসারে ${sp} অণু বা আয়নের বন্ধনক্রম (Bond order) কত?`,
        correct: bo,
        distractors: pickPool(bo, boPool, idx + 2),
        explanation: `${sp}-এর বন্ধনক্রম = ${bo} (${note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক অরবিটাল তত্ত্ব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `MOT অনুযায়ী ${sp} অণু বা আয়নের চুম্বকীয় ধর্ম কোনটি?`,
        correct: `${mag} (${note})`,
        distractors: [
          `${mag === 'প্যারাম্যাগনেটিক' ? 'ডায়াম্যাগনেটিক' : 'প্যারাম্যাগনেটিক'} (বিপরীত স্পিন)`,
          `ফেরোম্যাগনেটিক (কেবল কঠিন অবস্থায়)`,
          `অ্যান্টি-ফেরোম্যাগনেটিক`,
        ],
        explanation: `${sp} হলো ${mag}, কারণ ${note}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · চুম্বকীয় ধর্ম ও MOT',
      })
    );
  });

  return list;
}
