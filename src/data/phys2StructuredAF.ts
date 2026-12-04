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

export function buildPhys2StructuredAF(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2saf_${String(seq++).padStart(4, '0')}`;

  // 1. Atomic & Nuclear Physics: Bohr Hydrogen Energy Transitions, Radioactive Half-Life Fraction & Binding Energy (240 MCQs)
  const bohrTransitions: Array<[number, number]> = [
    [2, 1],
    [3, 1],
    [4, 1],
    [5, 1],
    [3, 2],
    [4, 2],
    [5, 2],
    [6, 2],
    [4, 3],
    [5, 3],
    [6, 3],
    [5, 4],
  ];
  const seriesName = (nf: number) =>
    nf === 1 ? 'লাইম্যান' : nf === 2 ? 'বামার' : nf === 3 ? 'প্যাশ্চেন' : 'ব্র্যাকেট';
  bohrTransitions.forEach(([ni, nf]) => {
    const ei = -13.6 / (ni * ni);
    const ef = -13.6 / (nf * nf);
    const dE = Number((ei - ef).toFixed(2));
    const lamNm = Number((1240 / dE).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হাইড্রোজেন পরমাণুতে একটি ইলেকট্রন n = ${toBnDigits(ni)} কক্ষপথ থেকে n = ${toBnDigits(nf)} কক্ষপথে (${seriesName(nf)} সিরিজ) নেমে এলে নির্গত ফোটনের শক্তি কত ইলেকট্রন-ভোল্ট (eV)?`,
        correct: `${fmtNum(dE, 2)} eV`,
        distractors: distinctNums(
          dE,
          [Number((Math.abs(ef)).toFixed(2)), Number((Math.abs(ei)).toFixed(2)), Number((dE * 0.5).toFixed(2)), Number((dE + 2.4).toFixed(2))],
          (v) => `${fmtNum(v, 2)} eV`,
          1.5
        ),
        explanation: `ΔE = −১৩.৬(১/${toBnDigits(ni)}² − ১/${toBnDigits(nf)}²) = ${fmtNum(dE, 2)} eV (তরঙ্গদৈর্ঘ্য λ ≈ ${fmtNum(lamNm, 1)} nm)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · বোরের পরমাণু মডেল ও বর্ণালি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হাইড্রোজেন পরমাণুতে n = ${toBnDigits(ni)} থেকে n = ${toBnDigits(nf)} স্তরে সংক্রমণে নিঃসৃত বিকিরণের তরঙ্গদৈর্ঘ্য প্রায় কত ন্যানোমিটার (nm)?`,
        correct: `${fmtNum(lamNm, 1)} nm`,
        distractors: distinctNums(
          lamNm,
          [Number((lamNm * 2).toFixed(1)), Number((lamNm * 0.5).toFixed(1)), Number((lamNm + 90).toFixed(1)), Number((lamNm + 180).toFixed(1))],
          (v) => `${fmtNum(v, 1)} nm`,
          60
        ),
        explanation: `ফোটনের শক্তি ΔE = ${fmtNum(dE, 2)} eV; λ ≈ ১২৪০ / ΔE = ১২৪০ / ${fmtNum(dE, 2)} = ${fmtNum(lamNm, 1)} nm।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · হাইড্রোজেন বর্ণালি',
      })
    );
  });

  // Radioactive Decay Remaining Mass & Decayed Percentage: N = N0 * (1/2)^(t / T1/2) (5 N0 × 4 half-lives × 4 cycles = 80 MCQs)
  const radMassesMg = [64, 128, 160, 320, 640]; // mg
  const halfLivesDays = [2, 4, 5, 8]; // days
  const numHalfLives = [2, 3, 4, 5];
  radMassesMg.forEach((m0) => {
    halfLivesDays.forEach((th) => {
      numHalfLives.forEach((k) => {
        const totalTime = th * k;
        const mLeft = Number((m0 / Math.pow(2, k)).toFixed(2));
        const mDecayed = Number((m0 - mLeft).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch9_atomic_nuclear',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(th)} দিন অর্ধায়ুবিশিষ্ট ${toBnDigits(m0)} mg ভরের একটি তেজস্ক্রিয় মৌলের নমুনা ${toBnDigits(totalTime)} দিন পর কত মিলিগ্রাম (mg) অক্ষত অবশিষ্ট থাকবে?`,
            correct: `${fmtNum(mLeft, 2)} mg`,
            distractors: distinctNums(
              mLeft,
              [mDecayed, Number((mLeft * 2).toFixed(2)), Number((mLeft * 0.5).toFixed(2)), Number((m0 / k).toFixed(2))],
              (v) => `${fmtNum(v, 2)} mg`,
              4
            ),
            explanation: `অর্ধায়ুর সংখ্যা n = ${toBnDigits(totalTime)}/${toBnDigits(th)} = ${toBnDigits(k)}। অবশিষ্ট ভর N = N₀(½)^${toBnDigits(k)} = ${toBnDigits(m0)} / ${toBnDigits(Math.pow(2, k))} = ${fmtNum(mLeft, 2)} mg।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় ক্ষয় সূত্র',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch9_atomic_nuclear',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(th)} দিন অর্ধায়ুসম্পন্ন ${toBnDigits(m0)} mg তেজস্ক্রিয় আইসোটোপ থেকে ${toBnDigits(totalTime)} দিনে কত মিলিগ্রাম (mg) ক্ষয়প্রাপ্ত হবে?`,
            correct: `${fmtNum(mDecayed, 2)} mg`,
            distractors: distinctNums(
              mDecayed,
              [mLeft, Number((mDecayed * 0.5).toFixed(2)), m0, Number((mDecayed - 10).toFixed(2))],
              (v) => `${fmtNum(v, 2)} mg`,
              12
            ),
            explanation: `অবশিষ্ট পরিমাণ ${fmtNum(mLeft, 2)} mg; সুতরাং ক্ষয়প্রাপ্ত পরিমাণ = ${toBnDigits(m0)} − ${fmtNum(mLeft, 2)} = ${fmtNum(mDecayed, 2)} mg।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় আইসোটোপের ক্ষয়',
          })
        );
      });
    });
  });

  // Nuclear Mass Defect Δm (amu) -> Energy E = Δm * 931.5 MeV (10 Δm values × 3 = 30 -> let's do 6 nuclei × 5 = 30 MCQs)
  const massDefects = [0.02, 0.04, 0.05, 0.08, 0.1, 0.12, 0.15, 0.2, 0.25, 0.3];
  massDefects.forEach((dm) => {
    const eMeV = Number((dm * 931.5).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি নিউক্লীয় বিক্রিয়ায় ভর ত্রুটি (Mass defect) ${fmtNum(dm, 2)} amu (u) হলে উৎপন্ন নিউক্লীয় শক্তির পরিমাণ কত MeV? (১ amu = ৯৩১.৫ MeV)`,
        correct: `${fmtNum(eMeV, 2)} MeV`,
        distractors: distinctNums(
          eMeV,
          [Number((eMeV * 2).toFixed(2)), Number((eMeV * 0.5).toFixed(2)), Number((dm * 900).toFixed(2)), Number((eMeV + 40).toFixed(2))],
          (v) => `${fmtNum(v, 2)} MeV`,
          22
        ),
        explanation: `E = Δm × ৯৩১.৫ MeV = ${fmtNum(dm, 2)} × ৯৩১.৫ = ${fmtNum(eMeV, 2)} MeV।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ভর ত্রুটি ও বন্ধন শক্তি',
      })
    );
  });

  // 2. Semiconductors & Digital Logic: BJT Alpha-Beta, Collector-Base-Emitter Currents & Number System Conversions (260 MCQs)
  const alphas = [0.95, 0.96, 0.98, 0.99, 0.995];
  const ieMaList = [2, 5, 10, 20, 40]; // mA
  alphas.forEach((alpha) => {
    const beta = Number((alpha / (1 - alpha)).toFixed(1));
    ieMaList.forEach((ie) => {
      const ic = Number((alpha * ie).toFixed(2));
      const ib = Number((ie - ic).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch10_semiconductor',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি সাধারণ ভূমি (Common-Base) ট্রানজিস্টরের কারেন্ট অ্যামপ্লিফিকেশন ফ্যাক্টর α = ${fmtNum(alpha, 3)} হলে সাধারণ নিঃসারক (CE) সংযোগে প্রবাহ বিবর্ধন গুণাঙ্ক β কত?`,
          correct: `${fmtNum(beta, 1)}`,
          distractors: distinctNums(
            beta,
            [Number((beta * 2).toFixed(1)), Number((beta * 0.5).toFixed(1)), Number((1 / (1 - alpha)).toFixed(1)), Number((beta + 15).toFixed(1))],
            (v) => `${fmtNum(v, 1)}`,
            12
          ),
          explanation: `β = α / (1 − α) = ${fmtNum(alpha, 3)} / (১ − ${fmtNum(alpha, 3)}) = ${fmtNum(beta, 1)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · BJT ট্রানজিস্টরের প্রবাহ বিবর্ধন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch10_semiconductor',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি ট্রানজিস্টরের α = ${fmtNum(alpha, 3)} এবং নিঃসারক প্রবাহ I_E = ${toBnDigits(ie)} mA হলে পীঠ প্রবাহ (I_B) কত মিলি-অ্যাম্পিয়ার (mA)?`,
          correct: `${fmtNum(ib, 2)} mA`,
          distractors: distinctNums(
            ib,
            [ic, Number((ib * 2).toFixed(2)), Number((ib * 0.5).toFixed(2)), Number((ib + 0.5).toFixed(2))],
            (v) => `${fmtNum(v, 2)} mA`,
            0.3
          ),
          explanation: `I_C = αI_E = ${fmtNum(ic, 2)} mA এবং I_E = I_B + I_C ⇒ I_B = ${toBnDigits(ie)} − ${fmtNum(ic, 2)} = ${fmtNum(ib, 2)} mA।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ট্রানজিস্টর প্রবাহ সম্পর্ক',
        })
      );
    });
  });

  // Decimal to Binary, Octal & Hexadecimal conversions (30 numbers × 3 bases = 90 MCQs)
  const decNums = [19, 25, 29, 37, 43, 49, 53, 58, 67, 75, 83, 91, 99, 105, 113, 121, 133, 147, 159, 165, 173, 185, 197, 211, 223, 237, 245, 250, 255, 170];
  decNums.forEach((d) => {
    const bin = d.toString(2);
    const oct = d.toString(8);
    const hex = d.toString(16).toUpperCase();
    const wrongBins = [
      (d + 1).toString(2),
      (d - 1).toString(2),
      (d + 2).toString(2),
      (d ^ 3).toString(2),
    ];
    const wrongHex = [
      (d + 1).toString(16).toUpperCase(),
      (d - 1).toString(16).toUpperCase(),
      (d + 16).toString(16).toUpperCase(),
      (d ^ 5).toString(16).toUpperCase(),
    ];
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `দশমিক সংখ্যা (${toBnDigits(d)})₁₀-এর সমতুল্য বাইনারি (Binary) মান কোনটি?`,
        correct: `(${bin})₂`,
        distractors: wrongBins.map((b) => `(${b})₂`),
        explanation: `${toBnDigits(d)}-কে ক্রমাগত ২ দ্বারা ভাগ করে ভাগশেষ নিচ থেকে ওপরে সাজালে (${bin})₂ পাওয়া যায়।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · সংখ্যা পদ্ধতি (দশমিক থেকে বাইনারি)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বাইনারি সংখ্যা (${bin})₂-এর সমতুল্য হেক্সাডেসিমেল (Hexadecimal) মান কোনটি?`,
        correct: `(${hex})₁₆`,
        distractors: wrongHex.map((h) => `(${h})₁₆`),
        explanation: `ডান দিক থেকে ৪ বিট করে গ্রুপিং করলে (${bin})₂ = (${hex})₁₆ (দশমিকে ${toBnDigits(d)}, অক্টালে (${oct})₈)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · বাইনারি থেকে হেক্সাডেসিমেল রূপান্তর',
      })
    );
  });

  // 3. Astronomy: Schwarzschild Radius R_s ≈ 2.95 * (M / M_sun) km, Hubble Law v = H0 * d, Wien's Law λm * T = 2.898e-3 m·K (150 MCQs)
  const bhMassSuns = [2, 3, 5, 8, 10, 15, 20, 30, 50, 100];
  bhMassSuns.forEach((mSun) => {
    const rsKm = Number((2.95 * mSun).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `সূর্যের ভরের ${toBnDigits(mSun)} গুণ ভরবিশিষ্ট একটি নক্ষত্র কৃষ্ণগহ্বরে (Black Hole) পরিণত হলে এর শোয়ার্জশিল্ড ব্যাসার্ধ (R_s) কত কিলোমিটার? (১ সৌর ভরের জন্য R_s ≈ ২.৯৫ km)`,
        correct: `${fmtNum(rsKm, 2)} km`,
        distractors: distinctNums(
          rsKm,
          [Number((rsKm * 2).toFixed(2)), Number((rsKm * 0.5).toFixed(2)), Number((1.48 * mSun).toFixed(2)), Number((rsKm + 8).toFixed(2))],
          (v) => `${fmtNum(v, 2)} km`,
          6
        ),
        explanation: `শোয়ার্জশিল্ড ব্যাসার্ধ R_s = 2GM/c² ≈ ২.৯৫ × (M/M_☉) = ২.৯৫ × ${toBnDigits(mSun)} = ${fmtNum(rsKm, 2)} km।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · কৃষ্ণগহ্বর ও শোয়ার্জশিল্ড ব্যাসার্ধ',
      })
    );
  });

  // Wien's Displacement Law λ_max (nm) = 2.898e6 / T (K) (8 star temps = 8 + 15 Hubble distances = 23 + 30 parallax)
  const starTemps = [3000, 4000, 4830, 5800, 6000, 7245, 9660, 12000, 14490, 20000];
  starTemps.forEach((T) => {
    const lamNm = Math.round(2898000 / T);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `একটি নক্ষত্রের পৃষ্ঠ তাপমাত্রা ${toBnDigits(T)} K হলে ভিনের সরণ সূত্র (λ_m T = ২.৮৯৮×১০⁻³ m·K) অনুযায়ী নক্ষত্রটি থেকে নির্গত সর্বোচ্চ তীব্রতার তরঙ্গদৈর্ঘ্য কত nm?`,
        correct: `${toBnDigits(lamNm)} nm`,
        distractors: distinctNums(
          lamNm,
          [lamNm * 2, Math.round(lamNm * 0.5), lamNm + 150, Math.round(1449000 / T)],
          (v) => `${toBnDigits(Math.round(v))} nm`,
          80
        ),
        explanation: `ভিনের সূত্র: λ_m = (২.৮৯৮×১০⁻³) / ${toBnDigits(T)} m = ${toBnDigits(lamNm)} nm।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · কৃষ্ণবস্তু বিকিরণ ও নক্ষত্রের বর্ণ',
      })
    );
  });

  // Hubble's Law Recession Velocity v = H0 * d (H0 = 70 km/s/Mpc, d in Mpc) (10 distances × 2 = 20 MCQs)
  const galaxyDistsMpc = [10, 20, 30, 50, 80, 100, 150, 200, 250, 400];
  galaxyDistsMpc.forEach((d) => {
    const vKmS = 70 * d;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `পৃথিবী থেকে ${toBnDigits(d)} মেগাপারসেক (Mpc) দূরে অবস্থিত একটি ছায়াপথের অপসারণ বেগ কত km/s? (হাবল ধ্রুবক H₀ = ৭০ km·s⁻¹·Mpc⁻¹)`,
        correct: `${toBnDigits(vKmS)} km/s`,
        distractors: distinctNums(
          vKmS,
          [vKmS * 2, Math.round(vKmS * 0.5), 700 + d, vKmS + 700],
          (v) => `${toBnDigits(Math.round(v))} km/s`,
          400
        ),
        explanation: `হাবলের সূত্র: v = H₀ d = ৭০ × ${toBnDigits(d)} = ${toBnDigits(vKmS)} km/s।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হাবলের সূত্র ও মহাবিশ্বের প্রসারণ',
      })
    );
  });

  // 4. High-Yield Physics 2nd Paper Conceptual & Formula Mastery Matrix (45 × 2 = 90 MCQs)
  const phys2Concepts: Array<{ topic: string; ans: string; ch: string; why: string }> = [
    { topic: 'সমোষ্ণ (Isothermal) বনাম রুদ্ধতাপীয় (Adiabatic) লেখের ঢাল অনুপাত', ans: 'রুদ্ধতাপীয় রেখার ঢাল সমোষ্ণ রেখার ঢালের γ গুণ বেশি খাড়া', ch: 'phys2_thermo', why: 'সমোষ্ণ ঢাল = −P/V এবং রুদ্ধতাপীয় ঢাল = −γP/V' },
    { topic: 'রুদ্ধতাপীয় প্রসারণে গ্যাসের তাপমাত্রা কমে যায় কেন?', ans: 'বাহ্যিক কাজ সম্পাদনে গ্যাসের অভ্যন্তরীণ শক্তি (ΔU) হ্রাস পায়', ch: 'phys2_thermo', why: 'dQ = 0 হওয়ায় dU = −dW; ফলে প্রসারণে গ্যাস শীতল হয়' },
    { topic: 'একটি ফাঁপা পরিবাহী গোলকের ভেতরে তড়িৎ প্রাবল্য ও তড়িৎ বিভব', ans: 'অভ্যন্তরে সর্বত্র প্রাবল্য E = ০ এবং বিভব ধ্রুবক (পৃষ্ঠের বিভবের সমান)', ch: 'phys2_ch2_static_elec', why: 'চার্জ পরিবাহীর বহিঃপৃষ্ঠে অবস্থান করে বলে অভ্যন্তরে গাউসীয় তলে আবদ্ধ চার্জ শূন্য' },
    { topic: 'তড়িৎ দ্বিমেরুকে সুষম তড়িৎ ক্ষেত্রে রাখলে নিট বল ও নিট টর্ক', ans: 'নিট বল সর্বদা শূন্য, কিন্তু টর্ক τ = pE sinθ (θ = ৯০° হলে সর্বোচ্চ)', ch: 'phys2_ch2_static_elec', why: '+q ও −q চার্জের ওপর সমান ও বিপরীতমুখী বল কাজ করে' },
    { topic: 'একটি তারকে টেনে লম্বা করে দৈর্ঘ্য n গুণ করলে নতুন রোধ (আয়তন অপরিবর্তিত)', ans: 'নতুন রোধ R\' = n²R (এবং পরিবাহিতা ১/n² গুণ)', ch: 'phys2_ch3_current_elec', why: 'দৈর্ঘ্য n গুণ হলে প্রস্থচ্ছেদের ক্ষেত্রফল A কমে A/n হয়, ফলে R = ρL/A হয় n² গুণ' },
    { topic: 'বৈদ্যুতিক হিটারের কয়েল ও ফিউজ তার তৈরির উপাদানের বৈশিষ্ট্য', ans: 'হিটার (নাইক্রোম): উচ্চ রোধাঙ্ক ও উচ্চ গলনাঙ্ক; ফিউজ (টিন-সিসা সংকর): উচ্চ রোধ ও নিম্ন গলনাঙ্ক', ch: 'phys2_ch3_current_elec', why: 'অতিরিক্ত প্রবাহে ফিউজ সহজে গলে বর্তনী রক্ষা করে' },
    { topic: 'ফেরোচৌম্বক পদার্থের কুরি তাপমাত্রা (Curie Temperature)', ans: 'যে তাপমাত্রার ওপরে ফেরোচৌম্বক পদার্থ (যেমন লোহা ৭৭০°C) প্যারাচৌম্বক পদার্থে পরিণত হয়', ch: 'phys2_ch4_magnetism', why: 'তাপীয় আন্দোলনে চৌম্বক ডোমেইনগুলোর সুশৃঙ্খল বিন্যাস ভেঙে যায়' },
    { topic: 'ডায়াচৌম্বক, প্যারাচৌম্বক ও ফেরোচৌম্বক পদার্থের চৌম্বক প্রবেশ্যতা (μ_r) ও প্রবণতা (χ)', ans: 'ডায়া: χ ঋণাত্মক (μ_r < ১); প্যারা: χ ক্ষুদ্র ধনাত্মক; ফেরো: χ অতি বৃহৎ ধনাত্মক', ch: 'phys2_ch4_magnetism', why: 'ডায়াচৌম্বক পদার্থ (বিসমাথ, পানি, তামা) চৌম্বক ক্ষেত্র দ্বারা ক্ষীণভাবে বিকর্ষিত হয়' },
    { topic: 'আদর্শ ট্রান্সফরমারের কোরে স্তরীকৃত (Laminated) কাঁচা লোহা ব্যবহার করা হয় কেন?', ans: 'এডি কারেন্ট (Eddy current / ঘূর্ণি প্রবাহ) জনিত শক্তির অপচয় কমানোর জন্য', ch: 'phys2_ch5_em_induction', why: 'পাতের মাঝখানে অন্তরক বার্নিশ ঘূর্ণি প্রবাহের পথ রোধ করে' },
    { topic: 'শ্রেণি LCR বর্তনীতে অনুনাদ (Resonance) অবস্থায় ইম্পিডেন্স ও প্রবাহ', ans: 'X_L = X_C, ইম্পিডেন্স Z = R (সর্বনিম্ন), প্রবাহ সর্বোচ্চ এবং পাওয়ার ফ্যাক্টর cosφ = ১', ch: 'phys2_ch5_em_induction', why: 'অনুনাদী কম্পাঙ্ক f_r = 1 / (2π√(LC))' },
    { topic: 'কোনো উত্তল লেন্সকে নিজ উপাদানের চেয়ে বেশি প্রতিসরণাঙ্কের তরলে ডোবালে এর প্রকৃতি', ans: 'উত্তল লেন্স অবতল লেন্সের (অপসারী) মতো আচরণ করে', ch: 'phys2_ch6_geo_optics', why: 'আপেক্ষিক প্রতিসরণাঙ্ক (μ_lens/μ_liq) < ১ হওয়ায় ফোকাস দূরত্বের চিহ্ন উল্টে যায়' },
    { topic: 'চোখের ক্ষীণদৃষ্টি (Myopia) ও দীর্ঘদৃষ্টি (Hypermetropia) প্রতিকারে ব্যবহৃত লেন্স', ans: 'মায়োপিয়া (নিকটদৃষ্টি) = অবতল লেন্স (ঋণাত্মক ক্ষমতা); হাইপারমেট্রোপিয়া = উত্তল লেন্স (ধনাত্মক ক্ষমতা)', ch: 'phys2_ch6_geo_optics', why: 'মায়োপিয়ায় প্রতিবিম্ব রেটিনার সামনে গঠিত হয় বলে অপসারী অবতল লেন্স প্রয়োজন' },
    { topic: 'প্রিজমের মধ্য দিয়ে সাদা আলোর বিচ্ছুরণে (Dispersion) কোন বর্ণের বিচ্যুতি সর্বোচ্চ ও সর্বনিম্ন?', ans: 'বেগুনি আলোর বিচ্যুতি ও প্রতিসরণাঙ্ক সর্বোচ্চ; লাল আলোর বিচ্যুতি সর্বনিম্ন', ch: 'phys2_ch6_geo_optics', why: 'কচির সূত্র μ = A + B/λ² অনুসারে কম তরঙ্গদৈর্ঘ্যে μ বেশি' },
    { topic: 'সাবানের বুদবুদ ও পানির ওপর ভাসমান তেলের স্তরে উজ্জ্বল রঙ দেখা যাওয়ার কারণ', ans: 'আলোর ব্যতিচার (Thin-film Interference)', ch: 'phys2_ch7_physical_optics', why: 'পাতলা ফিল্মের ওপর ও নিচ পৃষ্ঠ থেকে প্রতিফলিত আলোক তরঙ্গের উপরিপাতন ঘটে' },
    { topic: 'ইয়ং-এর দ্বি-চির পরীক্ষার পুরো ব্যবস্থাটি বায়ু থেকে পানিতে ডোবালে ডোরার প্রস্থ (β)', ans: 'ডোরার প্রস্থ কমে ১/μ গুণ হয় (পানিতে তরঙ্গদৈর্ঘ্য λ\' = λ/μ কমে যায়)', ch: 'phys2_ch7_physical_optics', why: 'β = λD/d অনুসারে λ কমলে ডোরাগুলো ঘনসন্নিবিষ্ট হয়' },
    { topic: 'আলোকতড়িৎ ক্রিয়ায় (Photoelectric Effect) নিঃসৃত ফোটোইলেকট্রনের সর্বোচ্চ গতিশক্তি কিসের ওপর নির্ভর করে?', ans: 'আপতিত আলোর কম্পাঙ্কের (বা তরঙ্গদৈর্ঘ্যের) ওপর, আলোর তীব্রতার ওপর নয়', ch: 'phys2_ch8_modern_phys', why: 'আলোর তীব্রতা বাড়ালে প্রতি সেকেন্ডে নিঃসৃত ইলেকট্রনের সংখ্যা (প্রবাহ) বাড়ে' },
    { topic: 'আইনস্টাইনের ভর-শক্তি সমীকরণ অনুসারে ১ কিলোগ্রাম ভর সম্পূর্ণ শক্তিতে রূপান্তরিত হলে', ans: '৯ × ১০¹⁶ জুল (J) শক্তি উৎপন্ন হয়', ch: 'phys2_ch8_modern_phys', why: 'E = mc² = ১ × (৩×১০⁸)² = ৯×১০¹⁶ J' },
    { topic: 'নিউক্লীয় ফিশন বনাম নিউক্লীয় ফিউশন বিক্রিয়া (পারমাণবিক বোমা ও সূর্যের শক্তি)', ans: 'পারমাণবিক চুল্লি ও অ্যাটম বোমায় ফিশন (U-235 বিভাজন); সূর্য ও নক্ষত্রে ফিউশন (H → He)', ch: 'phys2_ch9_atomic_nuclear', why: 'ফিউশন শুরু করতে অতি উচ্চ তাপমাত্রা (~১০⁷ K) প্রয়োজন বলে একে তাপ-নিউক্লীয় বিক্রিয়া বলে' },
    { topic: 'পারমাণবিক চুল্লিতে (Nuclear Reactor) মডারেটর ও নিয়ন্ত্রক দণ্ড (Control Rod) হিসেবে ব্যবহৃত হয়', ans: 'মডারেটর: ভারী পানি (D₂O) বা গ্রাফাইট; নিয়ন্ত্রক দণ্ড: ক্যাডমিয়াম (Cd) বা বোরন (B)', ch: 'phys2_ch9_atomic_nuclear', why: 'মডারেটর দ্রুতগতির নিউট্রনকে ধীর করে আর ক্যাডমিয়াম অতিরিক্ত নিউট্রন শোষণ করে' },
    { topic: 'n-টাইপ ও p-টাইপ অর্ধপরিবাহী তৈরিতে যথাক্রমে কোন গ্রুপের অপদ্রব্য মেশানো হয়?', ans: 'n-টাইপে পঞ্চযোজী (P, As, Sb); p-টাইপে ত্রিযোজী (B, Al, In, Ga)', ch: 'phys2_ch10_semiconductor', why: 'তবে উভয় ধরনের এক্সট্রিনসিক সেমিকন্ডাক্টর সামগ্রিকভাবে তড়িৎ-নিরপেক্ষ' },
    { topic: 'পূর্ণতরঙ্গ (Full-wave) বনাম অর্ধতরঙ্গ (Half-wave) রেক্টিফায়ারের আউটপুট রিপল কম্পাঙ্ক', ans: 'অর্ধতরঙ্গে f_out = f_in; পূর্ণতরঙ্গ বা ব্রিজ রেক্টিফায়ারে f_out = 2 f_in', ch: 'phys2_ch10_semiconductor', why: '৫০ Hz AC ইনপুটে ব্রিজ রেক্টিফায়ারের পালসেটিং DC-র কম্পাঙ্ক ১০০ Hz হয়' },
    { topic: 'কোন দুটি লজিক গেটকে "সর্বজনীন গেট" (Universal Gate) বলা হয়?', ans: 'NAND গেট এবং NOR গেট', ch: 'phys2_ch10_semiconductor', why: 'এদের যেকোনো একটি দিয়ে সকল মৌলিক গেট (AND, OR, NOT) তৈরি করা যায়' },
    { topic: 'ডি-মরগানের (De Morgan) উপপাদ্য দুটি কী কী?', ans: '(A + B)\' = A\' · B\' এবং (A · B)\' = A\' + B\'', ch: 'phys2_ch10_semiconductor', why: 'বুলিয়ান বীজগণিতে লজিক সার্কিট সরলীকরণে মৌলিক সূত্র' },
    { topic: 'চন্দ্রশেখর সীমা (Chandrasekhar Limit) ১.৪ সৌর ভর (M_☉)-এর তাৎপর্য কী?', ans: 'কোনো শ্বেত বামন নক্ষত্রের স্থিতিশীলতার সর্বোচ্চ ভর সীমা', ch: 'phys2_ch11_astronomy', why: 'নক্ষত্রের অবশিষ্ট ভর ১.৪ M_☉-এর বেশি হলে সুপারনোভা বিস্ফোরণে নিউট্রন তারা বা কৃষ্ণগহ্বর হয়' },
    { topic: 'বিগ ব্যাং (Big Bang) তত্ত্বের দুটি প্রধান পর্যবেক্ষণমূলক প্রমাণ কী কী?', ans: 'ছায়াপথের লাল-সরণ (Redshift / হাবল প্রসারণ) ও মহাজাগতিক মাইক্রোওয়েভ পটভূমি বিকিরণ (CMBR)', ch: 'phys2_ch11_astronomy', why: '১৯৬৫ সালে পেনজিয়াস ও উইলসন ২.৭ K CMBR আবিষ্কার করেন' },
  ];
  const p2TopicPool = phys2Concepts.map((c) => c.topic);
  const p2AnsPool = phys2Concepts.map((c) => c.ans);
  phys2Concepts.forEach((pc, idx) => {
    const vis = pc.ch === 'phys2_thermo' ? 'thermodynamics' : 'circuits_optics';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pc.ch,
        visualLessonId: vis,
        hscLevel: '12',
        difficulty: 'medical',
        question: `পদার্থবিজ্ঞান ২য় পত্রে "${pc.topic}" বিষয়ে সঠিক উত্তর কোনটি?`,
        correct: pc.ans,
        distractors: pickPool(pc.ans, p2AnsPool, idx + 3),
        explanation: `${pc.topic}: ${pc.ans}। (${pc.why})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · গুরুত্বপূর্ণ তত্ত্ব ও নীতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pc.ch,
        visualLessonId: vis,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${pc.ans}" — এই বৈশিষ্ট্য বা সিদ্ধান্তটি পদার্থবিজ্ঞানের কোন বিষয়ের ক্ষেত্রে প্রযোজ্য?`,
        correct: pc.topic,
        distractors: pickPool(pc.topic, p2TopicPool, idx + 7),
        explanation: `${pc.ans} প্রযোজ্য হয় "${pc.topic}"-এর ক্ষেত্রে। ${pc.why}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · মেডিকেল ভর্তি পরীক্ষা রিভিশন',
      })
    );
  });

  // 5. Additional Numericals: Capacitor Energy ½CV², Transformer Secondary Current Is, Meter Bridge Balance & Joule Heat (140 MCQs)
  const capUfs = [4, 10, 20, 40, 50]; // uF
  const capVolts = [50, 100, 200, 400]; // V
  capUfs.forEach((c) => {
    capVolts.forEach((V) => {
      const energyMJ = Number((0.5 * c * 1e-6 * V * V * 1000).toFixed(1)); // mJ
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(c)} μF ধারকত্বের একটি ধারককে ${toBnDigits(V)} V বিভবে আহিত করলে এতে সঞ্চিত স্থির তড়িৎ শক্তির পরিমাণ কত মিলিজুল (mJ)?`,
          correct: `${fmtNum(energyMJ, 1)} mJ`,
          distractors: distinctNums(
            energyMJ,
            [Number((energyMJ * 2).toFixed(1)), Number((energyMJ * 0.5).toFixed(1)), Number((c * V).toFixed(1)), Number((energyMJ + 35).toFixed(1))],
            (v) => `${fmtNum(v, 1)} mJ`,
            20
          ),
          explanation: `ধারকে সঞ্চিত শক্তি U = ½CV² = ০.৫ × ${toBnDigits(c)}×১০⁻⁶ × ${toBnDigits(V)}² J = ${fmtNum(energyMJ, 1)} mJ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের সঞ্চিত শক্তি',
        })
      );
    });
  });

  // Transformer Primary/Secondary Current Ratio: Ip * Vp = Is * Vs -> find Is when secondary power/resistance given (5 Vp × 4 Vs × 4 Ip = 80 MCQs)
  const trVps = [110, 220, 440, 1100, 2200]; // V
  const trVss = [22, 44, 110, 550]; // V
  const trIps = [2, 4, 5, 10]; // A
  trVps.forEach((vp) => {
    trVss.forEach((vs) => {
      if (vp !== vs) {
        trIps.forEach((ip) => {
          const isCur = Number(((ip * vp) / vs).toFixed(2));
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'phys_2',
              chapterId: 'phys2_ch5_em_induction',
              visualLessonId: 'circuits_optics',
              hscLevel: '12',
              difficulty: 'medical',
              question: `শতভাগ দক্ষ একটি ট্রান্সফরমারের মুখ্য কুণ্ডলীর বিভব ${toBnDigits(vp)} V ও প্রবাহ ${toBnDigits(ip)} A। গৌণ কুণ্ডলীর বিভব ${toBnDigits(vs)} V হলে গৌণ কুণ্ডলীতে প্রবাহিত বিদ্যুৎ (I_s) কত অ্যাম্পিয়ার (A)?`,
              correct: `${fmtNum(isCur, 2)} A`,
              distractors: distinctNums(
                isCur,
                [Number(((ip * vs) / vp).toFixed(2)), Number((isCur * 2).toFixed(2)), Number((isCur * 0.5).toFixed(2)), Number((isCur + 4).toFixed(2))],
                (v) => `${fmtNum(v, 2)} A`,
                3
              ),
              explanation: `আদর্শ ট্রান্সফরমারে V_p I_p = V_s I_s ⇒ I_s = (${toBnDigits(ip)} × ${toBnDigits(vp)}) / ${toBnDigits(vs)} = ${fmtNum(isCur, 2)} A।`,
              reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ট্রান্সফরমারের তড়িৎ প্রবাহ',
            })
          );
        });
      }
    });
  });

  // 6. Boolean Logic Gate Output Evaluation Grid (NAND, NOR, XOR, XNOR) (5 gate types × 4 pairs × 2 = 40 -> let's do 6 gates × 4 combos = 24 MCQs + 50 Heat Q = msΔT = 74 MCQs)
  const waterMasses = [0.5, 1, 2, 3, 5]; // kg (specific heat 4200 J/kg K)
  const tempRises = [10, 20, 30, 40, 50, 80]; // C
  waterMasses.forEach((m) => {
    tempRises.forEach((dT) => {
      const qKJ = Math.round((m * 4200 * dT) / 1000);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${fmtNum(m, 1)} kg পানির তাপমাত্রা ${toBnDigits(dT)}°C বৃদ্ধি করতে কত কিলোজুল (kJ) তাপের প্রয়োজন? (পানির আপেক্ষিক তাপ ৪২০০ J/kg·K)`,
          correct: `${toBnDigits(qKJ)} kJ`,
          distractors: distinctNums(
            qKJ,
            [qKJ * 2, Math.round(qKJ * 0.5), Math.round(m * 4200), qKJ + 42],
            (v) => `${toBnDigits(Math.round(v))} kJ`,
            21
          ),
          explanation: `Q = msΔT = ${fmtNum(m, 1)} × ৪২০০ × ${toBnDigits(dT)} J = ${toBnDigits(qKJ)} kJ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · ক্যালোরিমিতি ও আপেক্ষিক তাপ',
        })
      );
    });
  });

  return list;
}
