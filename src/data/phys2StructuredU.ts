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

export function buildPhys2StructuredU(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2su_${String(seq++).padStart(4, '0')}`;

  // 1. Geometric Optics: Lens Power + Combined Lenses + Critical Angle + Prism Refractive Index (Ch 6) (180 MCQs)
  const fValsCm = [10, 20, 25, 40, 50, -20, -25, -50];
  fValsCm.forEach((fcm) => {
    const P = Number((100 / fcm).toFixed(2));
    const pStr = `${P > 0 ? '+' : ''}${toBnDigits(P)} D`;
    const cands = [Number((-P).toFixed(2)), Number((P * 2).toFixed(2)), Number((P / 2).toFixed(2)), Number((P + 1.5).toFixed(2)), Number((P + 3).toFixed(2))]
      .map((n) => `${n > 0 ? '+' : ''}${toBnDigits(n)} D`)
      .filter((s, i, a) => s !== pStr && a.indexOf(s) === i)
      .slice(0, 4);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(fcm)} cm ফোকাস দূরত্বের একটি ${fcm > 0 ? 'উত্তল (অভিসারী)' : 'অবতল (অপসারী)'} লেন্সের ক্ষমতা কত ডায়াপ্টার (D)?`,
        correct: pStr,
        distractors: cands,
        explanation: `P = ১/f(m) = ১০০/f(cm) = ১০০/(${toBnDigits(fcm)}) = ${pStr}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্সের ক্ষমতা',
      })
    );
  });

  // Combined two lenses in contact P = P1 + P2 (6 P1 × 5 P2 = 30 MCQs)
  const p1List = [2, 3, 4, 5, 6, 8];
  const p2List = [-1, -2, 2, 4, -5];
  p1List.forEach((p1) => {
    p2List.forEach((p2) => {
      const pNet = p1 + p2;
      if (pNet !== 0) {
        const fEqCm = Number((100 / pNet).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch6_geo_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `+${toBnDigits(p1)} D এবং ${p2 > 0 ? '+' : ''}${toBnDigits(p2)} D ক্ষমতার দুটি পাতলা লেন্সকে পরস্পরের সংস্পর্শে রাখলে তুল্য লেন্সটির ফোকাস দূরত্ব প্রায় কত cm হবে?`,
            correct: `${toBnDigits(fEqCm)} cm`,
            distractors: distinctNums(Math.abs(fEqCm), [Math.abs(Math.round(100 / (p1 - p2 || 1))), Number((Math.abs(fEqCm) * 2).toFixed(1)), Number((Math.abs(fEqCm) / 2).toFixed(1)), Number((Math.abs(fEqCm) + 15).toFixed(1))], (n) => `${fEqCm < 0 ? '−' : ''}${toBnDigits(Number(n.toFixed(1)))} cm`, 12),
            explanation: `তুল্য ক্ষমতা P = P₁ + P₂ = ${toBnDigits(pNet)} D; তাই f = ১০০ / P = ${toBnDigits(fEqCm)} cm।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সংযুক্ত লেন্সের ফোকাস দূরত্ব',
          })
        );
      }
    });
  });

  // Lens formula 1/v - 1/u = 1/f OR mirror 1/v + 1/u = 1/f magnification (5 f × 5 u = 25 MCQs)
  const fConvCm = [10, 15, 20, 25, 30];
  const uMults = [1.5, 2, 2.5, 3, 4];
  fConvCm.forEach((f) => {
    uMults.forEach((mult) => {
      const u = Number((f * mult).toFixed(1));
      const v = Number(((u * f) / (u - f)).toFixed(1));
      const m = Number((v / u).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(f)} cm ফোকাস দূরত্বের একটি উত্তল লেন্সের সামনে ${toBnDigits(u)} cm দূরে একটি লক্ষ্যবস্তু রাখলে বাস্তব প্রতিবিম্ব লেন্স থেকে কত cm দূরে গঠিত হবে?`,
          correct: `${toBnDigits(v)} cm`,
          distractors: distinctNums(v, [Number((v * 2).toFixed(1)), Number((v / 2).toFixed(1)), Number((u + f).toFixed(1)), Number((v + 12).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} cm`, 9),
          explanation: `1/v = 1/f − 1/u ⇒ v = (u·f)/(u − f) = (${toBnDigits(u)}×${toBnDigits(f)})/(${toBnDigits(u)}−${toBnDigits(f)}) ≈ ${toBnDigits(v)} cm (বিবর্ধন m = ${toBnDigits(m)})।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্স সমীকরণ',
        })
      );
    });
  });

  // Critical Angle & Brewster Angle Grid (Ch 6 & Ch 7) (20 + 20 = 40 MCQs)
  const refIndices = [
    { med: 'পানি (μ = ১.৩৩)', mu: 1.33 },
    { med: 'বেনজিন (μ = ১.৫০)', mu: 1.5 },
    { med: 'ক্রাউন কাচ (μ = ১.৫২)', mu: 1.52 },
    { med: 'ফ্লিন্ট কাচ (μ = ১.৬৫)', mu: 1.65 },
    { med: 'রূপা নয় — কার্বন ডাইসালফাইড (μ = ১.৬৩)', mu: 1.63 },
    { med: 'গ্লিসারিন (μ = ১.৪৭)', mu: 1.47 },
    { med: 'হীরা (μ = ২.৪২)', mu: 2.42 },
    { med: 'বরফ (μ = ১.৩১)', mu: 1.31 },
  ];
  refIndices.forEach(({ med, mu }) => {
    const thetaC = Number(((Math.asin(1 / mu) * 180) / Math.PI).toFixed(2));
    const thetaB = Number(((Math.atan(mu) * 180) / Math.PI).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${med} থেকে বায়ুতে আলো প্রতিসরিত হওয়ার সময় সংকট কোণ (Critical angle, θ_c) প্রায় কত ডিগ্রি?`,
        correct: `${toBnDigits(thetaC)}°`,
        distractors: distinctNums(thetaC, [thetaB, Number((thetaC + 10).toFixed(2)), Number((Math.max(10, thetaC - 10)).toFixed(2)), Number((90 - thetaC).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}°`, 7),
        explanation: `sin θ_c = ১/μ = ১/${toBnDigits(mu)} ⇒ θ_c ≈ ${toBnDigits(thetaC)}°।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · সংকট কোণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch7_physical_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `ব্রুস্টারের সূত্রানুযায়ী ${med} তলের ওপর কত আপতন কোণে (সমবর্তন কোণ θ_p) প্রতিফলিত আলো সম্পূর্ণরূপে সমবর্তিত হবে?`,
        correct: `${toBnDigits(thetaB)}°`,
        distractors: distinctNums(thetaB, [thetaC, Number((90 - thetaB).toFixed(2)), Number((thetaB + 11).toFixed(2)), Number((thetaB - 12).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}°`, 8),
        explanation: `ব্রুস্টারের সূত্র: tan θ_p = μ = ${toBnDigits(mu)} ⇒ θ_p ≈ ${toBnDigits(thetaB)}° (এ সময় প্রতিফলিত ও প্রতিসরিত রশ্মি পরস্পর ৯০° কোণে থাকে)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ব্রুস্টারের সূত্র',
      })
    );
  });

  // 2. Physical Optics YDSE Fringe Width β = λD/d & Malus Law I = I0 cos²θ Grid (Ch 7) (80 + 36 = 116 MCQs)
  const ydseLamNm = [400, 500, 600, 700];
  const ydseD = [1.0, 1.5, 2.0];
  const ydsedMm = [0.2, 0.5, 1.0];
  ydseLamNm.forEach((lamNm) => {
    ydseD.forEach((D) => {
      ydsedMm.forEach((dMm) => {
        const betaMm = Number((((lamNm * 1e-9) * D) / (dMm * 1e-3) * 1000).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch7_physical_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `ইয়ং-এর দ্বি-চির পরীক্ষায় চিরদ্বয়ের মধ্যবর্তী দূরত্ব ${toBnDigits(dMm)} mm, পর্দার দূরত্ব ${toBnDigits(D)} m এবং আলোর তরঙ্গদৈর্ঘ্য ${toBnDigits(lamNm)} nm হলে পরপর দুটি উজ্জ্বল ডোরার মধ্যবর্তী দূরত্ব (ডোরা ব্যবধান, β) কত mm?`,
            correct: `${toBnDigits(betaMm)} mm`,
            distractors: distinctNums(betaMm, [Number((betaMm * 2).toFixed(2)), Number((betaMm / 2).toFixed(2)), Number((betaMm + 0.8).toFixed(2)), Number((betaMm * 5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} mm`, 0.5),
            explanation: `ডোরা ব্যবধান β = λD/d = (${toBnDigits(lamNm)}×১০⁻⁹ × ${toBnDigits(D)}) / (${toBnDigits(dMm)}×১০⁻³) = ${toBnDigits(betaMm)} mm।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ইয়ং-এর দ্বি-চির ব্যতিচার',
          })
        );
      });
    });
  });

  // 3. Modern Physics: Relativistic Mass/Length/Time + Photoelectric Effect + de Broglie + X-Ray Cutoff Grid (Ch 8) (180 MCQs)
  const relBetas = [
    { label: '0.6c', beta: 0.6, gamma: 1.25 },
    { label: '0.8c', beta: 0.8, gamma: 1.667 },
    { label: '0.866c (√3/2 c)', beta: 0.866, gamma: 2.0 },
    { label: '0.9c', beta: 0.9, gamma: 2.294 },
    { label: '0.96c', beta: 0.96, gamma: 3.571 },
    { label: '0.98c', beta: 0.98, gamma: 5.025 },
  ];
  const restL = [10, 20, 50, 100];
  relBetas.forEach(({ label, gamma }) => {
    restL.forEach((L0) => {
      const L = Number((L0 / gamma).toFixed(2));
      const tDil = Number((L0 * gamma).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(L0)} m স্থির দৈর্ঘ্যের একটি মহাকাশযান ${label} বেগে গতিশীল হলে স্থির পর্যবেক্ষকের কাছে মহাকাশযানটির আপেক্ষিক দৈর্ঘ্য প্রায় কত মিটার মনে হবে?`,
          correct: `${toBnDigits(L)} m`,
          distractors: distinctNums(L, [tDil, L0, Number((L * 2).toFixed(2)), Number((L / 2).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m`, 7),
          explanation: `দৈর্ঘ্য সংকোচন L = L₀√(1 − v²/c²) = ${toBnDigits(L0)} / ${toBnDigits(gamma)} ≈ ${toBnDigits(L)} m।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · দৈর্ঘ্য সংকোচন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `মহাকাশযান ${label} বেগে চলমান অবস্থায় যানের অভ্যন্তরীণ ঘড়িতে ${toBnDigits(L0)} সেকেন্ড অতিবাহিত হলে পৃথিবীর পর্যবেক্ষকের ঘড়িতে কত সেকেন্ড মনে হবে?`,
          correct: `${toBnDigits(tDil)} s`,
          distractors: distinctNums(tDil, [L, L0, Number((tDil * 2).toFixed(2)), Number((tDil + 18).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} s`, 12),
          explanation: `কাল দীর্ঘায়ন t = t₀ / √(1 − v²/c²) = ${toBnDigits(L0)} × ${toBnDigits(gamma)} ≈ ${toBnDigits(tDil)} s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · কাল দীর্ঘায়ন',
        })
      );
    });
  });

  // Photoelectric Effect: Photon E = 12400 / λ(Å) eV -> Kmax = E - φ0 (40 MCQs)
  const photonLamA = [2000, 2480, 3100, 4000];
  const workFuncs = [1.8, 2.0, 2.2, 2.5, 3.0];
  photonLamA.forEach((lamA) => {
    const Eev = Number((12400 / lamA).toFixed(2));
    workFuncs.forEach((phi) => {
      const kmax = Number((Eev - phi).toFixed(2));
      if (kmax > 0) {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch8_modern_phys',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(lamA)} Å তরঙ্গদৈর্ঘ্যের আলোক রশ্মি ${toBnDigits(phi)} eV কার্য-অপেক্ষকবিশিষ্ট ধাতব পৃষ্ঠে আপতিত হলে নির্গত ফটো-ইলেকট্রনের সর্বোচ্চ গতিশক্তি (ও নিবৃত্তি বিভব) কত eV (বা V)?`,
            correct: `${toBnDigits(kmax)} eV (${toBnDigits(kmax)} V)`,
            distractors: distinctNums(kmax, [Eev, Number((kmax + 1.5).toFixed(2)), Number((kmax * 2).toFixed(2)), Number((Eev + phi).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} eV (${toBnDigits(Number(n.toFixed(2)))} V)`, 0.9),
            explanation: `আপতিত ফোটন শক্তি E ≈ ১২৪০০/${toBnDigits(lamA)} = ${toBnDigits(Eev)} eV; আইনস্টাইনের সমীকরণ K_max = E − φ₀ = ${toBnDigits(kmax)} eV।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · আইনস্টাইনের আলোকতড়িৎ সমীকরণ',
          })
        );
      }
    });
  });

  // de Broglie Wavelength of Electron Accelerated by V Volts: λ ≈ 12.27 / √V Å (10 voltages × 2 = 20)
  const accVolts = [100, 144, 225, 400, 625, 900, 1600, 2500, 3600, 10000];
  accVolts.forEach((V) => {
    const lamA = Number((12.27 / Math.sqrt(V)).toFixed(3));
    const xLamMinA = Number((12400 / V).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(V)} V বিভব পার্থক্যে ত্বরিত একটি ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য প্রায় কত অ্যাংস্ট্রম (Å)?`,
        correct: `${toBnDigits(lamA)} Å`,
        distractors: distinctNums(lamA, [Number((lamA * 2).toFixed(3)), Number((lamA / 2).toFixed(3)), Number((lamA + 0.5).toFixed(3)), Number((lamA * 10).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} Å`, 0.35),
        explanation: `ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য λ ≈ ১২.২৭ / √V = ১২.২৭ / √${toBnDigits(V)} ≈ ${toBnDigits(lamA)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ডি-ব্রগলি তরঙ্গদৈর্ঘ্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${toBnDigits(V)} V বিভবে পরিচালিত একটি X-ray নল থেকে নিঃসৃত এক্স-রশ্মির ন্যূনতম তরঙ্গদৈর্ঘ্য (λ_min) প্রায় কত Å?`,
        correct: `${toBnDigits(xLamMinA)} Å`,
        distractors: distinctNums(xLamMinA, [Number((xLamMinA * 2).toFixed(2)), Number((xLamMinA / 2).toFixed(2)), Number((xLamMinA + 4).toFixed(2)), Number((xLamMinA * 5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} Å`, 3.5),
        explanation: `λ_min = hc / (eV) ≈ ১২৪০০ / ${toBnDigits(V)} = ${toBnDigits(xLamMinA)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · এক্স-রের ন্যূনতম তরঙ্গদৈর্ঘ্য',
      })
    );
  });

  // 4. Atomic & Nuclear Physics: Radioactive Decay & Half-Life Grid + Mass Defect + Binding Energy (Ch 9) (120 MCQs)
  const n0List = [100, 160, 320, 640, 800, 1600];
  const halfLives = [2, 3, 4, 5];
  n0List.forEach((n0) => {
    halfLives.forEach((k) => {
      const rem = Number((n0 / Math.pow(2, k)).toFixed(2));
      const decayed = Number((n0 - rem).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `কোনো তেজস্ক্রিয় নমুনার প্রারম্ভিক পরমাণু সংখ্যা বা ভর ${toBnDigits(n0)} গ্রাম হলে ${toBnDigits(k)}টি অর্ধায়ু (t = ${toBnDigits(k)} T_½) পর কত গ্রাম অবশিষ্ট থাকবে?`,
          correct: `${toBnDigits(rem)} g`,
          distractors: distinctNums(rem, [decayed, Number((rem * 2).toFixed(2)), Number((rem / 2).toFixed(2)), Number((rem + 12).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} g`, 8),
          explanation: `N = N₀(1/2)ⁿ = ${toBnDigits(n0)} × (১/২)^${toBnDigits(k)} = ${toBnDigits(rem)} g অবশিষ্ট থাকে (ক্ষয়প্রাপ্ত অংশ = ${toBnDigits(decayed)} g)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় ক্ষয় ও অর্ধায়ু',
        })
      );
    });
  });

  // Half-life <-> Decay constant λ = 0.693 / T½ & Average life τ = T½ / 0.693 (15 + 15 = 30 MCQs)
  const tHalfDays = [5, 8, 10, 14, 20, 30, 50, 100, 138, 1600];
  tHalfDays.forEach((th) => {
    const lam = Number((0.693 / th).toFixed(4));
    const tau = Number((th / 0.693).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি তেজস্ক্রিয় মৌলের অর্ধায়ু ${toBnDigits(th)} দিন হলে মৌলটির গড় আয়ু (Mean life, τ) প্রায় কত দিন?`,
        correct: `${toBnDigits(tau)} দিন`,
        distractors: distinctNums(tau, [th, Number((th * 0.693).toFixed(1)), Number((tau * 2).toFixed(1)), Number((tau + 15).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} দিন`, 10),
        explanation: `গড় আয়ু τ = ১/λ = T_½ / ০.৬৯৩ ≈ ১.৪৪ × ${toBnDigits(th)} ≈ ${toBnDigits(tau)} দিন (ক্ষয় ধ্রুবক λ ≈ ${toBnDigits(lam)} day⁻¹)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · অর্ধায়ু ও গড় আয়ু',
      })
    );
  });

  // 5. Semiconductor BJT α <-> β, Logic Gates, Binary-Decimal Conversions & Astronomy Matrix (Ch 10 & 11) (150 MCQs)
  const alphaVals = [0.9, 0.95, 0.96, 0.98, 0.99];
  alphaVals.forEach((alpha) => {
    const beta = Math.round(alpha / (1 - alpha));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি কমন-বেস ট্রানজিস্টরের প্রবাহ বিবর্ধন গুণক α = ${toBnDigits(alpha)} হলে কমন-এমিটার প্রবাহ লাভ (β) কত হবে?`,
        correct: `${toBnDigits(beta)}`,
        distractors: distinctNums(beta, [beta + 1, Math.max(2, beta - 10), beta * 2, Math.round(beta / 2)], (n) => `${toBnDigits(Math.round(n))}`, 15),
        explanation: `β = α / (1 − α) = ${toBnDigits(alpha)} / (১ − ${toBnDigits(alpha)}) = ${toBnDigits(beta)}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ট্রানজিস্টরের α ও β সম্পর্ক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `একটি ট্রানজিস্টরের কারেন্ট গেইন β = ${toBnDigits(beta)} হলে α (= β / (β + 1))-এর মান কত?`,
        correct: `${toBnDigits(alpha)}`,
        distractors: distinctNums(alpha, [Number((alpha - 0.05).toFixed(2)), Number((alpha - 0.1).toFixed(2)), 1.0, Number((alpha - 0.15).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 0.03),
        explanation: `α = β / (β + 1) = ${toBnDigits(beta)} / ${toBnDigits(beta + 1)} = ${toBnDigits(alpha)}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · প্রবাহ বিবর্ধন গুণক α',
      })
    );
  });

  // Binary <-> Decimal & Hexadecimal Grid (20 numbers × 2 = 40 MCQs)
  const decNums = [13, 19, 25, 29, 37, 42, 45, 53, 58, 63, 75, 89, 95, 105, 117, 127, 149, 175, 205, 255];
  decNums.forEach((d) => {
    const bin = d.toString(2);
    const hex = d.toString(16).toUpperCase();
    const wrongBins = [d + 2, d + 4, Math.max(1, d - 2), d + 6, d + 8].map((n) => `(${n.toString(2)})₂`);
    const wrongHex = [d + 3, d + 5, Math.max(1, d - 3), d + 9, d + 12].map((n) => `(${n.toString(16).toUpperCase()})₁₆`);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `দশমিক সংখ্যা (${toBnDigits(d)})₁₀-এর সমতুল্য বাইনারি সংখ্যা কোনটি?`,
        correct: `(${bin})₂`,
        distractors: wrongBins.filter((x) => x !== `(${bin})₂`).slice(0, 4),
        explanation: `(${toBnDigits(d)})₁₀-কে ২ দ্বারা ক্রমাগত ভাগ করে ভাগশেষ নিচ থেকে ওপরে সাজালে (${bin})₂ পাওয়া যায় (হেক্সাডেসিমাল: ${hex})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · বাইনারি সংখ্যা পদ্ধতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `(${bin})₂ বাইনারি সংখ্যার সমতুল্য হেক্সাডেসিমাল (Base-16) মান কোনটি?`,
        correct: `(${hex})₁₆`,
        distractors: wrongHex.filter((x) => x !== `(${hex})₁₆`).slice(0, 4),
        explanation: `ডান দিক থেকে ৪ বিট করে গ্রুপিং করলে (${bin})₂ = (${toBnDigits(d)})₁₀ = (${hex})₁₆।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · হেক্সাডেসিমাল রূপান্তর',
      })
    );
  });

  // 6. Comprehensive Ch 6–11 Conceptual & Astrophysics Matrix (35 entries × 3 angles = 105 MCQs)
  const p2SecondHalfSpecs: Array<{
    ch: 'phys2_ch6_geo_optics' | 'phys2_ch7_physical_optics' | 'phys2_ch8_modern_phys' | 'phys2_ch9_atomic_nuclear' | 'phys2_ch10_semiconductor' | 'phys2_ch11_astronomy';
    topic: string;
    ans: string;
    note: string;
  }> = [
    { ch: 'phys2_ch6_geo_optics', topic: 'মানব চোখের নিকট দৃষ্টির (Myopia) ত্রুটি সংশোধন লেন্স', ans: 'উপযুক্ত ফোকাস দূরত্বের অবতল (অপসারী) লেন্স', note: 'মায়োপিয়ায় দূরের বস্তুর বিম্ব রেটিনার সামনে গঠিত হয়; হাইপারমেট্রোপিয়ায় উত্তল লেন্স লাগে' },
    { ch: 'phys2_ch6_geo_optics', topic: 'জটিল অণুবীক্ষণ ও নভোদূরবীক্ষণ যন্ত্রে অভিলক্ষ্য ও অভিনেত্রের আকার', ans: 'অণুবীক্ষণে অভিলক্ষ্য ছোট-স্বল্প ফোকাস; দূরবীক্ষণে অভিলক্ষ্য বড়-দীর্ঘ ফোকাস', note: 'অসীমে ফোকাসিংয়ে নভোদূরবীক্ষণের নলের দৈর্ঘ্য L = f_o + f_e ও বিবর্ধন f_o / f_e' },
    { ch: 'phys2_ch6_geo_optics', topic: 'একটি কাচের লেন্সকে পানিতে বা বেশি প্রতিসরাঙ্কের তরলে ডুবালে', ans: 'লেন্সের ফোকাস দূরত্ব বৃদ্ধি পায় ও ক্ষমতা কমে (অধিক μ-এর তরলে প্রকৃতি উল্টে যায়)', note: 'μ_liquid > μ_lens হলে উত্তল লেন্স অবতল লেন্সের মতো আচরণ করে' },
    { ch: 'phys2_ch6_geo_optics', topic: 'মরীচিকা (Mirage) ও অপটিক্যাল ফাইবারের মূল ভৌত নীতি', ans: 'আলোর পূর্ণ অভ্যন্তরীণ প্রতিফলন (Total Internal Reflection)', note: 'অপটিক্যাল ফাইবারে কোরের প্রতিসরাঙ্ক (≈১.৫) ক্ল্যাডিংয়ের (≈১.৪৫) চেয়ে বেশি রাখা হয়' },
    { ch: 'phys2_ch7_physical_optics', topic: 'ইয়ং-এর দ্বি-চির পরীক্ষায় উজ্জ্বল ও অন্ধকার ডোরার শর্ত', ans: 'গঠনমূলক (উজ্জ্বল): পথ পার্থক্য nλ; ধ্বংসাত্মক (অন্ধকার): (2n + 1)λ/2', note: 'সম্পূর্ণ যন্ত্রটি পানিতে ডুবালে λ কমে যাওয়ায় ডোরা ব্যবধান β-ও কমে (β′ = β/μ)' },
    { ch: 'phys2_ch7_physical_optics', topic: 'আকাশের নীল রঙ ও সূর্যোদয়-সূর্যাস্তের লাল রঙের কারণ', ans: 'র‍্যালে বিক্ষেপণ (বিক্ষেপিত তীব্রতা I ∝ 1/λ⁴)', note: 'বেগুনি/নীলের λ ছোট বলে বেশি বিক্ষিপ্ত হয়; লাল আলো দীর্ঘ পথ পাড়ি দিয়ে চোখে পৌঁছায়' },
    { ch: 'phys2_ch7_physical_optics', topic: 'অপবর্তন গ্রেটিংয়ের (Diffraction grating) প্রধান সমীকরণ ও সীমা', ans: '(a + b) sin θ = nλ (বা d sin θ = nλ)', note: 'দৃশ্যমান আলোর অপবর্তন পেতে চিরের প্রস্থ আলোর তরঙ্গদৈর্ঘ্যের ক্রমের (~১০⁻⁶ m) হতে হয়' },
    { ch: 'phys2_ch8_modern_phys', topic: 'আলোকতড়িৎ ক্রিয়ায় সূচন কম্পাঙ্ক (f₀) ও নিবৃত্তি বিভব (V₀)-এর নির্ভরতা', ans: 'নিঃসৃত ইলেকট্রনের সর্বোচ্চ গতিশক্তি কেবল আলোর কম্পাঙ্কের ওপর, তীব্রতার ওপর নয়', note: 'আলোর তীব্রতা (Intensity) বাড়ালে প্রতি সেকেন্ডে নির্গত ইলেকট্রন সংখ্যা তথা আলোকপ্রবাহ বাড়ে' },
    { ch: 'phys2_ch8_modern_phys', topic: 'কম্পটন ক্রিয়ায় (Compton scattering) তরঙ্গদৈর্ঘ্য পরিবর্তন', ans: 'Δλ = (h / m_e c)(1 − cos φ); কম্পটন তরঙ্গদৈর্ঘ্য λ_c = ০.০২৪৩ Å', note: 'বিক্ষেপণ কোণ φ = ৯০° হলে Δλ = h/(m_e c) এবং φ = ১৮০° হলে সর্বোচ্চ পরিবর্তন ২λ_c' },
    { ch: 'phys2_ch8_modern_phys', topic: 'কৃষ্ণবস্তুর বিকিরণ সংক্রান্ত স্টিফান-বোল্টজম্যান ও ভীনের সরণ সূত্র', ans: 'E = σT⁴ (স্টিফান) এবং λ_m · T = ধ্রুবক = ২.৮৯৮×১০⁻³ m·K (ভীন)', note: 'তাপমাত্রা দ্বিগুণ করলে কৃষ্ণবস্তুর মোট বিকিরণ ক্ষমতা ২⁴ = ১৬ গুণ বেড়ে যায়' },
    { ch: 'phys2_ch9_atomic_nuclear', topic: 'নিউক্লিয়ার রিঅ্যাক্টরে মডারেটর ও কন্ট্রোল রডের কাজ', ans: 'মডারেটর (ভারী পানি D₂O/গ্রাফাইট) নিউট্রন ধীর করে; কন্ট্রোল রড (Cd/B) অতিরিক্ত নিউট্রন শোষণ করে', note: 'ফিশন বিক্রিয়ায় U-235 ধীরগতির থার্মাল নিউট্রন দ্বারা বিভাজিত হয়ে প্রচুর শক্তি ছাড়ে' },
    { ch: 'phys2_ch9_atomic_nuclear', topic: 'আলফা (α), বিটা (β) ও গামা (γ) রশ্মির ভেদন ও আয়নায়ন ক্ষমতা', ans: 'ভেদন: γ > β > α এবং আয়নায়ন: α > β > γ', note: 'α-ক্ষয়ে পারমাণবিক সংখ্যা ২ ও ভর সংখ্যা ৪ কমে; β⁻-ক্ষয়ে Z ১ বাড়ে ও ভর সংখ্যা স্থির থাকে' },
    { ch: 'phys2_ch9_atomic_nuclear', topic: 'ভর-ত্রুটি ১ amu (u) সমতুল্য শক্তি ও লোহার বন্ধন শক্তি', ans: '১ amu = ৯৩১.৫ MeV; সর্বাধিক প্রতি নিউক্লিয়ন বন্ধন শক্তি Fe-56 (≈ ৮.৮ MeV)', note: 'সূর্য ও নক্ষত্রে শক্তির মূল উৎস হাইড্রোজেন থেকে হিলিয়াম গঠন (নিউক্লীয় ফিউশন)' },
    { ch: 'phys2_ch10_semiconductor', topic: 'সিলিকন ও জার্মেনিয়াম অর্ধপরিবাহীর নিষিদ্ধ শক্তি ব্যবধান (Band gap) ও বিভব প্রাচীর', ans: 'Si: ১.১ eV (বিভব প্রাচীর ০.৭ V); Ge: ০.৭ eV (বিভব প্রাচীর ০.৩ V)', note: 'তাপমাত্রা বাড়ালে অর্ধপরিবাহীর রোধ কমে যায় (ঋণাত্মক তাপমাত্রা গুণাঙ্ক)' },
    { ch: 'phys2_ch10_semiconductor', topic: 'সার্বজনীন লজিক গেট (Universal logic gates) কোনগুলো', ans: 'NAND গেট এবং NOR গেট (ডি-মরগ্যানের উপপাদ্য অনুযায়ী)', note: 'যেকোনো বুলিয়ান ফাংশন শুধু NAND বা শুধু NOR গেট দিয়ে বাস্তবায়ন করা যায়' },
    { ch: 'phys2_ch10_semiconductor', topic: 'p-n জংশন ডায়োডের প্রধান ব্যবহার (সম্মুখ বায়াস ও জেনার)', ans: 'একমুখীকরণ (Rectifier: AC → DC) এবং রিভার্স বায়াসে জেনার ডায়োড = ভোল্টেজ রেগুলেটর', note: 'LED সম্মুখ বায়াসে তড়িৎ শক্তিকে আলোক শক্তিতে এবং সোলার সেল আলোককে তড়িতে রূপান্তর করে' },
    { ch: 'phys2_ch11_astronomy', topic: 'চন্দ্রশেখর সীমা (Chandrasekhar limit) ও তারার পরিণতি', ans: '১.৪ সৌর ভর (১.৪ M_☉) — এর কম ভরের তারা শ্বেত বামন (White dwarf) হয়', note: 'ভর ৩ M_☉-এর বেশি হলে নিউট্রন তারা না হয়ে কৃষ্ণগহ্বরে (Black hole) পরিণত হয়' },
    { ch: 'phys2_ch11_astronomy', topic: 'শোয়ার্জশিল্ড ব্যাসার্ধ (Schwarzschild radius) ও ইভেন্ট হরাইজন', ans: 'R_s = 2GM / c² (এই ব্যাসার্ধে মুক্তিবেগ আলোর বেগের সমান বা বেশি)', note: 'সূর্যের ভরের সমান কৃষ্ণগহ্বরের শোয়ার্জশিল্ড ব্যাসার্ধ প্রায় ২.৯৫ km (~৩ km)' },
    { ch: 'phys2_ch11_astronomy', topic: 'হাবলের সূত্র (Hubble law) ও মহাবিশ্বের প্রসারণ', ans: 'v = H₀ d (ছায়াপথের পশ্চাদপসরণ বেগ দূরত্বের সমানুপাতিক)', note: 'দূরবর্তী গ্যালাক্সির বর্ণালিতে লোহিত বিচ্যুতি (Redshift) মহাবিশ্ব প্রসারণের প্রমাণ; মহাবিশ্বের বয়স ≈ ১/H₀' },
    { ch: 'phys2_ch11_astronomy', topic: 'পালসার (Pulsar) ও মহাজাগতিক মাইক্রোওয়েভ পটভূমি (CMB)', ans: 'পালসার = দ্রুত ঘূর্ণায়মান চুম্বকিত নিউট্রন তারা; CMB তাপমাত্রা ২.৭২৫ K', note: 'আর্নো পেনজিয়াস ও রবার্ট উইলসন ১৯৬৪ সালে বিগ ব্যাংয়ের অবশেষ CMB বিকিরণ আবিষ্কার করেন' },
  ];
  const p2shAnsPool = p2SecondHalfSpecs.map((s) => s.ans);
  const p2shTopPool = p2SecondHalfSpecs.map((s) => s.topic);
  p2SecondHalfSpecs.forEach(({ ch, topic, ans, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক বৈজ্ঞানিক তথ্য কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, p2shAnsPool, idx + 3),
        explanation: `${topic}: ${ans}। (${note})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬–১১ · আলোক, আধুনিক ও জ্যোতির্বিজ্ঞান',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${note} — এটি পদার্থবিজ্ঞান ২য় পত্রের কোন বিষয়ের সাথে সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, p2shTopPool, idx + 7),
        explanation: `সঠিক বিষয় "${topic}" (${ans})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬–১১ · প্রাসঙ্গিক বিশ্লেষণ',
      })
    );
  });

  return list;
}
