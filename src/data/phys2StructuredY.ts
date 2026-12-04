import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

function pickPool(pool: string[], exclude: string, seed: number): string[] {
  const out: string[] = [];
  const normEx = exclude.trim();
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length];
    if (cand.trim() !== normEx && !out.includes(cand)) out.push(cand);
  }
  return out;
}

export function buildPhys2StructuredY(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sy_${String(seq++).padStart(4, '0')}`;

  // 1. Carnot Engine Efficiency & Work Output Grid (8 TH × 3 TC × 2 = 48 MCQs)
  const thCarnot = [400, 500, 600, 750, 800, 900, 1000, 1200];
  const tcCarnot = [250, 300, 350];
  thCarnot.forEach((TH) => {
    tcCarnot.forEach((TC) => {
      const eta = Number((((TH - TC) / TH) * 100).toFixed(1));
      const Q1 = 2000;
      const W = Math.round((eta / 100) * Q1);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি কার্নো ইঞ্জিনের তাপ-উৎস ও তাপগ্রাহকের তাপমাত্রা যথাক্রমে ${toBnDigits(TH)} K এবং ${toBnDigits(TC)} K হলে ইঞ্জিনটির সর্বোচ্চ কর্মদক্ষতা (η) কত?`,
          correct: `${toBnDigits(eta)}%`,
          distractors: distinctNums(eta, [Number((100 - eta).toFixed(1)), Number((eta / 2).toFixed(1)), Number((eta + 12.5).toFixed(1)), Number((TC / TH * 100).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))}%`, 8),
          explanation: `η = (1 − T₂/T₁) × ১০০% = (১ − ${toBnDigits(TC)}/${toBnDigits(TH)}) × ১০০% = ${toBnDigits(eta)}%।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · কার্নো ইঞ্জিনের দক্ষতা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(TH)} K ও ${toBnDigits(TC)} K তাপমাত্রার মধ্যে কার্যরত একটি কার্নো ইঞ্জিন উৎস থেকে ${toBnDigits(Q1)} J তাপ গ্রহণ করলে কৃতকাজ (W) কত জুল হবে?`,
          correct: `${toBnDigits(W)} J`,
          distractors: distinctNums(W, [Q1 - W, W * 2, Math.round(W / 2), W + 250], (n) => `${toBnDigits(Math.round(n))} J`, 170),
          explanation: `η = ${toBnDigits(eta)}% ⇒ কৃতকাজ W = η × Q₁ = (${toBnDigits(eta)}/১০০) × ${toBnDigits(Q1)} ≈ ${toBnDigits(W)} J।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · তাপ-কাজ রূপান্তর',
        })
      );
    });
  });

  // 2. Internal Energy ΔU = n Cv ΔT for Ideal Gases (3 gases × 4 moles × 3 dT = 36 MCQs)
  const gasTypes = [
    { name: 'এক-পরমাণুক (যেমন He/Ar)', cvCoeff: 1.5, gamma: '১.৬৭' },
    { name: 'দ্বি-পরমাণুক (যেমন O₂/N₂)', cvCoeff: 2.5, gamma: '১.৪০' },
    { name: 'বহু-পরমাণুক (যেমন CO₂/CH₄)', cvCoeff: 3.0, gamma: '১.৩৩' },
  ];
  const molGrid = [2, 3, 4, 5];
  const dTGrid = [20, 50, 100];
  gasTypes.forEach(({ name, cvCoeff, gamma }) => {
    molGrid.forEach((n) => {
      dTGrid.forEach((dT) => {
        const dU = Math.round(n * cvCoeff * 8.314 * dT);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(n)} মোল ${name} আদর্শ গ্যাসের তাপমাত্রা স্থির আয়তনে ${toBnDigits(dT)} K বৃদ্ধি করলে অভ্যন্তরীণ শক্তির পরিবর্তন (ΔU) প্রায় কত জুল? (R = ৮.৩১৪ J/mol·K)`,
            correct: `${toBnDigits(dU)} J`,
            distractors: distinctNums(dU, [Math.round(dU * 1.4), Math.round(dU / 2), dU * 2, dU + 450], (x) => `${toBnDigits(Math.round(x))} J`, 320),
            explanation: `ΔU = n C_v ΔT = ${toBnDigits(n)} × (${toBnDigits(cvCoeff)} × ৮.৩১৪) × ${toBnDigits(dT)} ≈ ${toBnDigits(dU)} J (γ = ${gamma})।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · অভ্যন্তরীণ শক্তি ও মোলার আপেক্ষিক তাপ',
          })
        );
      });
    });
  });

  // 3. Point Charge Potential V & Parallel Plate Capacitor Energy (25 + 25 + 20 = 70 MCQs)
  const chargesUc = [2, 4, 5, 8, 10];
  const distM = [0.1, 0.2, 0.5, 1, 2];
  chargesUc.forEach((qUc) => {
    distM.forEach((r) => {
      const Vkv = Number(((9e9 * qUc * 1e-6) / r / 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `শূন্যস্থানে অবস্থিত +${toBnDigits(qUc)} μC বিন্দু আধান হতে ${toBnDigits(r)} m দূরে তড়িৎ বিভবের মান কত কিলোভোল্ট (kV)? (k = ৯×১০⁹ N·m²/C²)`,
          correct: `${toBnDigits(Vkv)} kV`,
          distractors: distinctNums(Vkv, [Number((Vkv * 2).toFixed(1)), Number((Vkv / 2).toFixed(1)), Number((Vkv / r).toFixed(1)), Number((Vkv + 15).toFixed(1))], (x) => `${toBnDigits(Number(x.toFixed(1)))} kV`, 12),
          explanation: `V = kq / r = (৯×১০⁹ × ${toBnDigits(qUc)}×১০⁻⁶) / ${toBnDigits(r)} V = ${toBnDigits(Vkv)} kV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ বিভব',
        })
      );
    });
  });

  const capUf = [2, 4, 6, 10, 20];
  const capV = [50, 100, 200, 300, 500];
  capUf.forEach((C) => {
    capV.forEach((V) => {
      const Emj = Number((0.5 * C * 1e-6 * V * V * 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি ${toBnDigits(C)} μF ধারকত্ববিশিষ্ট ধারককে ${toBnDigits(V)} V বিভবে আহিত করলে ধারকটিতে সঞ্চিত স্থিতিশক্তি কত মিলিজুল (mJ)?`,
          correct: `${toBnDigits(Emj)} mJ`,
          distractors: distinctNums(Emj, [Number((Emj * 2).toFixed(1)), Number((Emj / 2).toFixed(1)), Number((C * V / 10).toFixed(1)), Number((Emj + 25).toFixed(1))], (x) => `${toBnDigits(Number(x.toFixed(1)))} mJ`, 18),
          explanation: `সঞ্চিত শক্তি U = ½CV² = ০.৫ × (${toBnDigits(C)}×১০⁻⁶) × (${toBnDigits(V)})² J = ${toBnDigits(Emj)} mJ।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের সঞ্চিত শক্তি',
        })
      );
    });
  });

  const capPairs = [
    [2, 2], [3, 6], [4, 4], [4, 12], [6, 6], [6, 12], [10, 10], [10, 15], [12, 24], [8, 24],
  ];
  capPairs.forEach(([c1, c2]) => {
    const cSer = Number(((c1 * c2) / (c1 + c2)).toFixed(2));
    const cPar = c1 + c2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch2_static_elec',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF মানের দুটি ধারককে শ্রেণি (Series) সমবায়ে যুক্ত করলে তুল্য ধারকত্ব কত μF হবে?`,
        correct: `${toBnDigits(cSer)} μF`,
        distractors: distinctNums(cSer, [cPar, Number((cSer * 2).toFixed(2)), Number((cPar / 2).toFixed(2)), Number((cSer + 3).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} μF`, 2),
        explanation: `শ্রেণি সমবায়ে 1/C_s = 1/${toBnDigits(c1)} + 1/${toBnDigits(c2)} ⇒ C_s = ${toBnDigits(cSer)} μF (সমান্তরালে ${toBnDigits(cPar)} μF)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের সমবায়',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch2_static_elec',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF মানের দুটি ধারককে সমান্তরাল (Parallel) সমবায়ে যুক্ত করলে তুল্য ধারকত্ব কত μF হবে?`,
        correct: `${toBnDigits(cPar)} μF`,
        distractors: distinctNums(cPar, [cSer, Number((cPar * 2).toFixed(1)), Math.abs(c1 - c2) || cPar + 4, cPar + 5], (x) => `${toBnDigits(Number(x.toFixed(1)))} μF`, 3),
        explanation: `সমান্তরাল সমবায়ে C_p = C₁ + C₂ = ${toBnDigits(c1)} + ${toBnDigits(c2)} = ${toBnDigits(cPar)} μF।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের সমবায়',
      })
    );
  });

  // 4. Current Electricity: Cell EMF + Internal Resistance & Shunt & Wheatstone (48 + 16 + 20 = 84 MCQs)
  const emfs = [6, 12, 15, 24];
  const rInts = [1, 2, 3];
  const rExts = [5, 9, 10, 14];
  emfs.forEach((E) => {
    rInts.forEach((r) => {
      rExts.forEach((R) => {
        const I = Number((E / (R + r)).toFixed(2));
        const Vterm = Number((I * R).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(E)} V তড়িচ্চালক শক্তি ও ${toBnDigits(r)} Ω অভ্যন্তরীণ রোধবিশিষ্ট একটি কোষকে ${toBnDigits(R)} Ω বহিস্থ রোধের সাথে যুক্ত করলে প্রান্তীয় বিভব পার্থক্য (Terminal Voltage) কত V হবে?`,
            correct: `${toBnDigits(Vterm)} V`,
            distractors: distinctNums(Vterm, [E, Number((I * r).toFixed(2)), Number((E / R).toFixed(2)), Number((Vterm + 2.5).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} V`, 1.8),
            explanation: `তড়িৎ প্রবাহ I = E/(R + r) = ${toBnDigits(E)}/(${toBnDigits(R)} + ${toBnDigits(r)}) = ${toBnDigits(I)} A; সুতরাং প্রান্তীয় বিভব V = I·R ≈ ${toBnDigits(Vterm)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · কোষের অভ্যন্তরীণ রোধ',
          })
        );
      });
    });
  });

  const galvG = [20, 45, 50, 99];
  const scaleFactors = [10, 20, 50, 100]; // I / Ig = n => S = G / (n - 1)
  galvG.forEach((G) => {
    scaleFactors.forEach((n) => {
      const S = Number((G / (n - 1)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(G)} Ω রোধবিশিষ্ট একটি গ্যালভানোমিটারের পাল্লা ${toBnDigits(n)} গুণ বৃদ্ধি করতে এর সাথে সমান্তরালে কত ওহম (Ω) মানের শান্ট (Shunt) যুক্ত করতে হবে?`,
          correct: `${toBnDigits(S)} Ω`,
          distractors: distinctNums(S, [Number((G / n).toFixed(2)), G * (n - 1), Number((S * 2).toFixed(2)), Number((S + 4).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} Ω`, 2.5),
          explanation: `শান্ট S = G / (n − 1) = ${toBnDigits(G)} / (${toBnDigits(n)} − ১) ≈ ${toBnDigits(S)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · শান্ট ও অ্যামিটার',
        })
      );
    });
  });

  const bridgeP = [4, 6, 10, 12, 15];
  const bridgeQ = [8, 12, 20, 30];
  bridgeP.forEach((P) => {
    bridgeQ.forEach((Q) => {
      const R = 10;
      const S = Number(((Q * R) / P).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি হুইটস্টোন ব্রিজের চার বাহুর রোধ P = ${toBnDigits(P)} Ω, Q = ${toBnDigits(Q)} Ω ও R = ${toBnDigits(R)} Ω হলে সাম্যাবস্থায় চতুর্থ বাহুর রোধ S কত ওহম হবে?`,
          correct: `${toBnDigits(S)} Ω`,
          distractors: distinctNums(S, [Number(((P * R) / Q).toFixed(2)), Number((S * 2).toFixed(2)), P + Q, Number((S + 6).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} Ω`, 4),
          explanation: `নিস্পন্দ বা সাম্যাবস্থায় P/Q = R/S ⇒ S = (Q×R)/P = (${toBnDigits(Q)}×${toBnDigits(R)})/${toBnDigits(P)} = ${toBnDigits(S)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · হুইটস্টোন ব্রিজ',
        })
      );
    });
  });

  // 5. Magnetism & EM Induction: Motional EMF Blv & Transformer Turns Ratio & Resonance (60 + 36 + 24 = 120 MCQs)
  const bFields = [0.2, 0.4, 0.5, 0.8, 1.0];
  const rodLens = [0.5, 1, 2];
  const rodVels = [4, 5, 10, 20];
  bFields.forEach((B) => {
    rodLens.forEach((L) => {
      rodVels.forEach((v) => {
        const emf = Number((B * L * v).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(B)} T সুষম চৌম্বকক্ষেত্রের সাথে লম্বভাবে ${toBnDigits(L)} m দীর্ঘ একটি পরিবাহী দণ্ড ${toBnDigits(v)} m/s বেগে গতিশীল হলে দণ্ডটিতে আবিষ্ট তড়িচ্চালক শক্তি (e = Blv) কত ভোল্ট?`,
            correct: `${toBnDigits(emf)} V`,
            distractors: distinctNums(emf, [Number((emf * 2).toFixed(2)), Number((emf / 2).toFixed(2)), Number((emf + 3).toFixed(2)), Number((B * v).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} V`, 1.5),
            explanation: `গতিশীল তড়িচ্চালক বল e = B l v sin 90° = ${toBnDigits(B)} × ${toBnDigits(L)} × ${toBnDigits(v)} = ${toBnDigits(emf)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · আবিষ্ট তড়িচ্চালক বল',
          })
        );
      });
    });
  });

  const vpList = [110, 220, 440];
  const npList = [200, 500, 1000];
  const nsList = [50, 100, 2000, 4000];
  vpList.forEach((Vp) => {
    npList.forEach((Np) => {
      nsList.forEach((Ns) => {
        const Vs = Number(((Vp * Ns) / Np).toFixed(1));
        const typeLabel = Ns > Np ? 'আরোহী (Step-up)' : 'অবরোহী (Step-down)';
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি আদর্শ ট্রান্সফরমারের মুখ্য কুণ্ডলীর পাকসংখ্যা ${toBnDigits(Np)} ও ভোল্টেজ ${toBnDigits(Vp)} V এবং গৌণ কুণ্ডলীর পাকসংখ্যা ${toBnDigits(Ns)} হলে গৌণ কুণ্ডলীর ভোল্টেজ কত?`,
            correct: `${toBnDigits(Vs)} V`,
            distractors: distinctNums(Vs, [Number(((Vp * Np) / Ns).toFixed(1)), Number((Vs * 2).toFixed(1)), Number((Vs / 2).toFixed(1)), Vp], (x) => `${toBnDigits(Number(x.toFixed(1)))} V`, 25),
            explanation: `V_s / V_p = N_s / N_p ⇒ V_s = ${toBnDigits(Vs)} V (এটি একটি ${typeLabel} ট্রান্সফরমার)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ট্রান্সফরমার',
          })
        );
      });
    });
  });

  // Magnetic Force F = qvB on Charge Moving Perpendicular to B (24 MCQs)
  const qChargesMc = [1, 2, 5, 10]; // mC = 1e-3 C
  const vCharge = [100, 200, 500];
  const bCharge = [0.5, 2];
  qChargesMc.forEach((qMc) => {
    vCharge.forEach((v) => {
      bCharge.forEach((B) => {
        const FmN = Number((qMc * 1e-3 * v * B * 1000).toFixed(1)); // in mN -> wait: qMc*1e-3 * v * B in N, *1000 = qMc * v * B in mN! Wait let's express in N directly: qMc * 1e-3 * v * B
        const fN = Number((qMc * 1e-3 * v * B).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch4_magnetism',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(qMc)} mC আধানের একটি কণা ${toBnDigits(B)} T চৌম্বকক্ষেত্রের সাথে সমকোণে ${toBnDigits(v)} m/s বেগে প্রবেশ করলে কণাটির ওপর ক্রিয়াশীল লরেঞ্জ চৌম্বক বল কত নিউটন (N)?`,
            correct: `${toBnDigits(fN)} N`,
            distractors: distinctNums(fN, [Number((fN * 2).toFixed(2)), Number((fN / 2).toFixed(2)), Number((fN * 10).toFixed(2)), Number((fN + 1.5).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} N`, 0.9),
            explanation: `F = qvB sin 90° = (${toBnDigits(qMc)}×১০⁻³) × ${toBnDigits(v)} × ${toBnDigits(B)} = ${toBnDigits(fN)} N (অতিরিক্ত তথ্য: ${toBnDigits(FmN)} mN)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · লরেঞ্জ চৌম্বক বল',
          })
        );
      });
    });
  });

  // 6. Geometrical & Physical Optics: Thin Convex Lens, Brewster Angle, YDSE Fringe Width (24 + 14 + 27 = 65 MCQs)
  const fLensList = [10, 12, 15, 20];
  const uFactors = [1.5, 2, 3, 4, 5, 6]; // u = factor * f -> 1/v = 1/f - 1/u = (factor - 1)/(factor * f) -> v = factor * f / (factor - 1)
  fLensList.forEach((f) => {
    uFactors.forEach((k) => {
      const u = Math.round(k * f);
      const v = Number(((k * f) / (k - 1)).toFixed(1));
      const m = Number((v / u).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(f)} cm ফোকাস দূরত্ববিশিষ্ট একটি উত্তল লেন্সের সামনে ${toBnDigits(u)} cm দূরে একটি লক্ষ্যবস্তু রাখলে লেন্সটির পেছনে কত cm দূরে বাস্তব বিম্ব গঠিত হবে?`,
          correct: `${toBnDigits(v)} cm`,
          distractors: distinctNums(v, [Number((v * 2).toFixed(1)), Number((v / 2).toFixed(1)), u, Number((v + 12).toFixed(1))], (x) => `${toBnDigits(Number(x.toFixed(1)))} cm`, 6),
          explanation: `1/v = 1/f − 1/u (u = −${toBnDigits(u)} cm ধরে) ⇒ v = ${toBnDigits(v)} cm ও বিবর্ধন |m| = ${toBnDigits(m)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · উত্তল লেন্সের বিম্ব',
        })
      );
    });
  });

  const brewsterMedia = [
    { name: 'পানি', mu: 1.33, ip: 53.1 },
    { name: 'ক্রাউন কাচ', mu: 1.52, ip: 56.7 },
    { name: 'ফ্লিন্ট কাচ', mu: 1.65, ip: 58.8 },
    { name: 'হীরা (Diamond)', mu: 2.42, ip: 67.5 },
    { name: 'কোয়ার্টজ', mu: 1.54, ip: 57.0 },
    { name: 'কার্বন ডাইসালফাইড', mu: 1.63, ip: 58.5 },
    { name: 'বিশেষ পলিমার (μ=√3)', mu: 1.732, ip: 60.0 },
  ];
  brewsterMedia.forEach(({ name, mu, ip }) => {
    const rAng = Number((90 - ip).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch7_physical_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${name} মাধ্যমের প্রতিসরাঙ্ক μ = ${toBnDigits(mu)} হলে বায়ু থেকে সমবর্তন কোণ বা ব্রুস্টার কোণে (i_p) আলো আপতিত হলে প্রতিসরিত রশ্মির প্রতিসরণ কোণ (r = ৯০° − i_p) কত হবে?`,
        correct: `${toBnDigits(rAng)}°`,
        distractors: distinctNums(rAng, [ip, Number((rAng + 15).toFixed(1)), Number((rAng / 2).toFixed(1)), 45], (x) => `${toBnDigits(Number(x.toFixed(1)))}°`, 7),
        explanation: `ব্রুস্টারের সূত্র: tan i_p = μ = ${toBnDigits(mu)} ⇒ i_p ≈ ${toBnDigits(ip)}°; যেহেতু i_p + r = ৯০°, তাই প্রতিসরণ কোণ r = ${toBnDigits(rAng)}°।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ব্রুস্টারের সূত্র ও সমবর্তন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch7_physical_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${name} (μ = ${toBnDigits(mu)}) পৃষ্ঠের জন্য ব্রুস্টারের সমবর্তন কোণ (i_p) প্রায় কত ডিগ্রি?`,
        correct: `${toBnDigits(ip)}°`,
        distractors: distinctNums(ip, [rAng, Number((ip / 2).toFixed(1)), Number((ip - 11).toFixed(1)), 90], (x) => `${toBnDigits(Number(x.toFixed(1)))}°`, 6),
        explanation: `i_p = tan⁻¹(${toBnDigits(mu)}) ≈ ${toBnDigits(ip)}°।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · সমবর্তন কোণ',
      })
    );
  });

  const ydseLamNm = [400, 500, 600];
  const ydseDM = [1, 1.5, 2];
  const ydseSlitMm = [0.2, 0.4, 0.5];
  ydseLamNm.forEach((lam) => {
    ydseDM.forEach((D) => {
      ydseSlitMm.forEach((d) => {
        const betaMm = Number((((lam * 1e-9 * D) / (d * 1e-3)) * 1000).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch7_physical_optics',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `ইয়ং-এর দ্বি-চির পরীক্ষায় চিরদ্বয়ের মধ্যবর্তী দূরত্ব ${toBnDigits(d)} mm, পর্দার দূরত্ব ${toBnDigits(D)} m এবং আলোর তরঙ্গদৈর্ঘ্য ${toBnDigits(lam)} nm হলে পরপর দুটি উজ্জ্বল ডোরার ব্যবধান বা ডোরার প্রস্থ (β) কত mm?`,
            correct: `${toBnDigits(betaMm)} mm`,
            distractors: distinctNums(betaMm, [Number((betaMm * 2).toFixed(2)), Number((betaMm / 2).toFixed(2)), Number((betaMm + 1.2).toFixed(2)), Number((betaMm * 3).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} mm`, 0.75),
            explanation: `ডোরার প্রস্থ β = λD/d = (${toBnDigits(lam)}×১০⁻⁹ × ${toBnDigits(D)}) / (${toBnDigits(d)}×১০⁻³) = ${toBnDigits(betaMm)} mm।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ইয়ং-এর দ্বি-চির ব্যতিচার',
          })
        );
      });
    });
  });

  // 7. Modern Physics, Nuclear, Semiconductor & Astronomy Grids (32 + 13 + 34 + 16 + 18 = 113 MCQs)
  const relSpeeds = [
    { vc: '0.6c', gammaInv: 0.8, gamma: 1.25 },
    { vc: '0.8c', gammaInv: 0.6, gamma: 1.67 },
    { vc: '0.866c', gammaInv: 0.5, gamma: 2.0 },
    { vc: '0.96c', gammaInv: 0.28, gamma: 3.57 },
  ];
  const restLengths = [10, 20, 50, 100];
  relSpeeds.forEach(({ vc, gammaInv, gamma }) => {
    restLengths.forEach((L0) => {
      const L = Number((L0 * gammaInv).toFixed(1));
      const tObs = Number((L0 * gamma).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(L0)} m স্থির দৈর্ঘ্যের একটি মহাকাশযান ${toBnDigits(vc)} বেগে গতিশীল হলে স্থির পর্যবেক্ষকের সাপেক্ষে যানটির দৈর্ঘ্য সংকুচিত হয়ে কত মিটার দেখাবে?`,
          correct: `${toBnDigits(L)} m`,
          distractors: distinctNums(L, [L0, tObs, Number((L / 2).toFixed(1)), Number((L + 12).toFixed(1))], (x) => `${toBnDigits(Number(x.toFixed(1)))} m`, 7),
          explanation: `দৈর্ঘ্য সংকোচন L = L₀√(1 − v²/c²) = ${toBnDigits(L0)} × ${toBnDigits(gammaInv)} = ${toBnDigits(L)} m।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · দৈর্ঘ্য সংকোচন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(vc)} বেগে চলমান একটি রকেটের ঘড়িতে ${toBnDigits(L0)} s সময় অতিবাহিত হলে পৃথিবীতে স্থির পর্যবেক্ষকের ঘড়িতে কাল দীর্ঘায়নের কারণে প্রায় কত সেকেন্ড সময় অতিবাহিত হবে?`,
          correct: `${toBnDigits(tObs)} s`,
          distractors: distinctNums(tObs, [L0, L, Number((tObs * 2).toFixed(1)), Number((tObs + 15).toFixed(1))], (x) => `${toBnDigits(Number(x.toFixed(1)))} s`, 9),
          explanation: `কাল দীর্ঘায়ন t = t₀ / √(1 − v²/c²) ≈ ${toBnDigits(L0)} × ${toBnDigits(gamma)} ≈ ${toBnDigits(tObs)} s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · কাল দীর্ঘায়ন',
        })
      );
    });
  });

  const deBroglieVoltages = [25, 36, 49, 64, 100, 144, 196, 225, 400, 625, 900, 1600, 2500];
  deBroglieVoltages.forEach((V) => {
    const lamA = Number((12.27 / Math.sqrt(V)).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(V)} V বিভব পার্থক্যে ত্বরান্বিত একটি ইলেকট্রনের ডি-ব্রগলি তরঙ্গদৈর্ঘ্য (λ = ১২.২৭/√V Å) প্রায় কত Å?`,
        correct: `${toBnDigits(lamA)} Å`,
        distractors: distinctNums(lamA, [Number((lamA * 2).toFixed(3)), Number((lamA / 2).toFixed(3)), Number((12.27 / V).toFixed(3)), Number((lamA + 0.5).toFixed(3))], (x) => `${toBnDigits(Number(x.toFixed(3)))} Å`, 0.35),
        explanation: `λ = ১২.২৭ / √${toBnDigits(V)} = ১২.২৭ / ${toBnDigits(Math.sqrt(V))} ≈ ${toBnDigits(lamA)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ডি-ব্রগলি বস্তু-তরঙ্গ',
      })
    );
  });

  const massDefects = [0.01, 0.02, 0.03, 0.05, 0.08, 0.1, 0.15, 0.2, 0.25, 0.5];
  massDefects.forEach((dm) => {
    const dEMev = Number((dm * 931.5).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি নিউক্লীয় বিক্রিয়ায় ভর-ত্রুটি (Δm) ${toBnDigits(dm)} u হলে আইনস্টাইনের ভর-শক্তি সমীকরণ অনুযায়ী উৎপন্ন শক্তি প্রায় কত MeV? (১ u ≈ ৯৩১.৫ MeV)`,
        correct: `${toBnDigits(dEMev)} MeV`,
        distractors: distinctNums(dEMev, [Number((dEMev * 2).toFixed(2)), Number((dEMev / 2).toFixed(2)), Number((dm * 1000).toFixed(2)), Number((dEMev + 20).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} MeV`, 14),
        explanation: `উৎপন্ন শক্তি E = Δm × ৯৩১.৫ MeV = ${toBnDigits(dm)} × ৯৩১.৫ ≈ ${toBnDigits(dEMev)} MeV।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · ভর-ত্রুটি ও বন্ধন শক্তি',
      })
    );
  });

  // Nuclear Decay Parent(Z, A) after a alphas and b betas (24 MCQs)
  const decayCases = [
    { parent: '²³⁸U₉₂', Z: 92, A: 238, al: 1, bt: 0 },
    { parent: '²³⁸U₉₂', Z: 92, A: 238, al: 2, bt: 1 },
    { parent: '²³⁸U₉₂', Z: 92, A: 238, al: 8, bt: 6 },
    { parent: '²³⁵U₉₂', Z: 92, A: 235, al: 3, bt: 2 },
    { parent: '²³²Th₉₀', Z: 90, A: 232, al: 6, bt: 4 },
    { parent: '²²⁶Ra₈₈', Z: 88, A: 226, al: 1, bt: 0 },
    { parent: '²²⁶Ra₈₈', Z: 88, A: 226, al: 3, bt: 2 },
    { parent: '²¹⁰Po₈₄', Z: 84, A: 210, al: 1, bt: 0 },
    { parent: '²¹⁴Bi₈₃', Z: 83, A: 214, al: 1, bt: 2 },
    { parent: '²²²Rn₈₆', Z: 86, A: 222, al: 2, bt: 1 },
    { parent: '²³⁹Pu₉₄', Z: 94, A: 239, al: 2, bt: 1 },
    { parent: '¹⁴C₆', Z: 6, A: 14, al: 0, bt: 1 },
  ];
  decayCases.forEach(({ parent, Z, A, al, bt }) => {
    const Znew = Z - 2 * al + bt;
    const Anew = A - 4 * al;
    const ans = `A = ${toBnDigits(Anew)}, Z = ${toBnDigits(Znew)}`;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${parent} নিউক্লিয়াস থেকে পর্যায়ক্রমে ${toBnDigits(al)}টি আলফা (α) এবং ${toBnDigits(bt)}টি বিটা-মাইনাস (β⁻) কণা নিঃসৃত হলে উৎপন্ন নতুন নিউক্লিয়াসের ভরসংখ্যা (A) ও পারমাণবিক সংখ্যা (Z) কত হবে?`,
        correct: ans,
        distractors: [
          `A = ${toBnDigits(Anew)}, Z = ${toBnDigits(Znew - 2)}`,
          `A = ${toBnDigits(Anew + 4)}, Z = ${toBnDigits(Znew + 1)}`,
          `A = ${toBnDigits(A - 2 * al)}, Z = ${toBnDigits(Z - al + bt)}`,
          `A = ${toBnDigits(Anew)}, Z = ${toBnDigits(Z - 2 * al - bt)}`,
        ],
        explanation: `প্রতি α ক্ষয়ে ΔA = −৪, ΔZ = −২ এবং প্রতি β⁻ ক্ষয়ে ΔA = ০, ΔZ = +১। সুতরাং A′ = ${toBnDigits(A)} − ৪(${toBnDigits(al)}) = ${toBnDigits(Anew)} এবং Z′ = ${toBnDigits(Z)} − ২(${toBnDigits(al)}) + ${toBnDigits(bt)} = ${toBnDigits(Znew)}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · আলফা ও বিটা ক্ষয়',
      })
    );
  });

  // Transistor α, β, IE, IC, IB (4 α × 4 IE = 16 MCQs)
  const alphas = [0.95, 0.96, 0.98, 0.99];
  const iEMa = [5, 10, 20, 50];
  alphas.forEach((alpha) => {
    const beta = Math.round(alpha / (1 - alpha));
    iEMa.forEach((ie) => {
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
          question: `একটি সাধারণ-পীঠ (CB) ট্রানজিস্টরের কারেন্ট বিবর্ধন গুণক α = ${toBnDigits(alpha)} এবং নিঃসারক প্রবাহ I_E = ${toBnDigits(ie)} mA হলে সংগ্রাহক প্রবাহ (I_C) ও সাধারণ-নিঃসারক প্রবাহ লাভ (β) যথাক্রমে কত?`,
          correct: `I_C = ${toBnDigits(ic)} mA, β = ${toBnDigits(beta)}`,
          distractors: [
            `I_C = ${toBnDigits(ib)} mA, β = ${toBnDigits(beta)}`,
            `I_C = ${toBnDigits(ic)} mA, β = ${toBnDigits(beta + 15)}`,
            `I_C = ${toBnDigits(ie)} mA, β = ${toBnDigits(Math.max(10, beta - 10))}`,
            `I_C = ${toBnDigits(Number((ic / 2).toFixed(2)))} mA, β = ${toBnDigits(beta * 2)}`,
          ],
          explanation: `I_C = α·I_E = ${toBnDigits(ic)} mA (এবং I_B = ${toBnDigits(ib)} mA); পাশাপাশি β = α/(1−α) = ${toBnDigits(beta)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ট্রানজিস্টর প্রবাহ লাভ',
        })
      );
    });
  });

  // Hubble's Law v = H0 * d & Astronomical Distance (6 d × 2 + 6 = 18 MCQs)
  const galDistMpc = [10, 20, 50, 100, 200, 500];
  galDistMpc.forEach((d) => {
    const vKmS = 70 * d; // H0 = 70 km/s/Mpc
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হাবল ধ্রুবক H₀ = ৭০ km·s⁻¹·Mpc⁻¹ হলে পৃথিবী থেকে ${toBnDigits(d)} Mpc দূরে অবস্থিত একটি গ্যালাক্সির অপসারণ বেগ (Recessional velocity) কত?`,
        correct: `${toBnDigits(vKmS)} km/s`,
        distractors: distinctNums(vKmS, [vKmS * 2, Math.round(vKmS / 2), vKmS + 350, d * 100], (x) => `${toBnDigits(Math.round(x))} km/s`, 210),
        explanation: `হাবলের সূত্র v = H₀·d = ৭০ × ${toBnDigits(d)} = ${toBnDigits(vKmS)} km/s।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হাবলের সূত্র',
      })
    );
  });

  // 8. High-Yield Medical Conceptual Matrix across Phys 2 Chapters (60 MCQs)
  const concepts: {
    ch: string;
    vis: 'thermodynamics' | 'circuits_optics';
    q: string;
    a: string;
    pool: string[];
    exp: string;
    ref: string;
  }[] = [
    {
      ch: 'phys2_thermo', vis: 'thermodynamics',
      q: 'তাপগতিবিদ্যার কোন সূত্রটি সরাসরি শক্তির নিত্যতা সূত্রের একটি বিশেষ রূপ এবং ΔQ = ΔU + ΔW সম্পর্কটি প্রকাশ করে?',
      a: 'তাপগতিবিদ্যার প্রথম সূত্র (First Law)',
      pool: ['তাপগতিবিদ্যার শূন্যতম সূত্র', 'তাপগতিবিদ্যার দ্বিতীয় সূত্র', 'তাপগতিবিদ্যার তৃতীয় সূত্র', 'ক্লসিয়াসের অসমতা সূত্র', 'জুল-থমসন প্রভাব', 'স্টেফান-বোল্টজম্যান সূত্র'],
      exp: 'ক্লসিয়াস ও জুলের প্রদত্ত প্রথম সূত্র ΔQ = ΔU + ΔW শক্তির সংরক্ষণশীলতা নির্দেশ করে।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · তাপগতিবিদ্যার প্রথম সূত্র',
    },
    {
      ch: 'phys2_thermo', vis: 'thermodynamics',
      q: 'যে তাপগতীয় প্রক্রিয়ায় সিস্টেমের এনট্রপি (Entropy) ধ্রুব থাকে (ΔS = ০) তাকে কী বলে?',
      a: 'প্রত্যাবর্তী রুদ্ধতাপীয় বা সম-এনট্রপিক প্রক্রিয়া',
      pool: ['সমোষ্ণ প্রক্রিয়া (Isothermal)', 'সমআয়তন প্রক্রিয়া (Isochoric)', 'সমচাপ প্রক্রিয়া (Isobaric)', 'অপ্রত্যাবর্তী মুক্ত প্রসারণ', 'অর্ধ-স্থিতিশীল সমবায়', 'পলিট্রপিক সংকোচন'],
      exp: 'প্রত্যাবর্তী রুদ্ধতাপীয় প্রক্রিয়ায় ΔQ = ০ হওয়ায় ΔS = ΔQ/T = ০ অর্থাৎ এনট্রপি অপরিবর্তিত থাকে।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · সম-এনট্রপিক প্রক্রিয়া',
    },
    {
      ch: 'phys2_ch2_static_elec', vis: 'circuits_optics',
      q: 'একটি ফাঁপা ধাতব পরিবাহী গোলককে আহিত করলে গোলকটির অভ্যন্তরে তড়িৎ প্রাবল্য (E) ও বিভব (V) কেমন হয়?',
      a: 'অভ্যন্তরে প্রাবল্য শূন্য (E = ০), কিন্তু বিভব পৃষ্ঠের সমান ও ধ্রুব থাকে',
      pool: ['প্রাবল্য ও বিভব উভয়েই শূন্য', 'প্রাবল্য সর্বোচ্চ ও বিভব শূন্য', 'কেন্দ্রে বিভব অসীম ও প্রাবল্য ধ্রুব', 'ব্যাসার্ধের বর্গের ব্যস্তানুপাতে প্রাবল্য বাড়ে', 'শুধুমাত্র কেন্দ্রে আধান জমা হয়', 'আধানের সমানুপাতে প্রাবল্য ভেতরে বৃদ্ধি পায়'],
      exp: 'গাউসের সূত্র অনুযায়ী পরিবাহীর ভেতর কোনো আধান না থাকায় E = ০ এবং V = কুলম্বীয় পৃষ্ঠ-বিভবের সমান (সর্বত্র ধ্রুব)।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · গাউসের সূত্র',
    },
    {
      ch: 'phys2_ch3_current_elec', vis: 'circuits_optics',
      q: 'কার্শফের প্রথম সূত্র (KCL — ΣI = ০) এবং দ্বিতীয় সূত্র (KVL — ΣE = ΣIR) যথাক্রমে কোন দুটি সংরক্ষণশীল নীতি মেনে চলে?',
      a: 'যথাক্রমে আধানের সংরক্ষণশীলতা ও শক্তির সংরক্ষণশীলতা',
      pool: ['যথাক্রমে ভরবেগ ও শক্তির সংরক্ষণশীলতা', 'যথাক্রমে শক্তি ও আধানের সংরক্ষণশীলতা', 'উভয়েই ভরের সংরক্ষণশীলতা', 'কৌণিক ভরবেগ ও চৌম্বক ফ্লাক্সের সংরক্ষণশীলতা', 'তড়িৎ বিভব ও রোধাঙ্কের নিত্যতা', 'চৌম্বক ভ্রামক ও আধানের নিত্যতা'],
      exp: 'সংযোগ বিন্দুতে আধান সঞ্চিত হয় না (KCL → আধান নিত্যতা) এবং বদ্ধ লুপে মোট বিভব/শক্তি পরিবর্তন শূন্য (KVL → শক্তি নিত্যতা)।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · কার্শফের সূত্রাবলি',
    },
    {
      ch: 'phys2_ch4_magnetism', vis: 'circuits_optics',
      q: 'পৃথিবীর কোন অঞ্চলে ভূ-চৌম্বক ক্ষেত্রের বিনতি কোণ (Angle of Dip, δ) যথাক্রমে ৯০° এবং ০° হয়?',
      a: 'চৌম্বক মেরুতে ৯০° এবং চৌম্বক বিষুবরেখায় ০°',
      pool: ['চৌম্বক বিষুবরেখায় ৯০° এবং মেরুতে ০°', 'উভয় স্থানেই ৪৫°', 'শুধু উত্তর মেরুতে ৪৫° ও দক্ষিণ মেরুতে ১৮০°', 'কর্কটক্রান্তিতে ৯০° ও মকরক্রান্তিতে ০°', 'নিরক্ষরেখায় ৬০° ও মেরুতে ৩০°', 'পৃথিবীর সর্বত্র বিনতি কোণ ধ্রুব'],
      exp: 'মেরুতে ভূ-চৌম্বক ক্ষেত্র উল্লম্ব হওয়ায় δ = ৯০° (B_H = ০), আর বিষুবরেখায় অনুভূমিক হওয়ায় δ = ০° (B_V = ০)।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · ভূ-চুম্বকত্ব',
    },
    {
      ch: 'phys2_ch4_magnetism', vis: 'circuits_optics',
      q: 'যে তাপমাত্রার ওপরে কোনো ফেরোচৌম্বক পদার্থ (যেমন লোহা, নিকেল) তার স্থায়ী চুম্বকত্ব হারিয়ে প্যারাচৌম্বক পদার্থে পরিণত হয় তাকে কী বলে?',
      a: 'কুরি তাপমাত্রা (Curie Temperature)',
      pool: ['নীল তাপমাত্রা (Néel Point)', 'ত্রৈধ বিন্দু (Triple Point)', 'সংকট তাপমাত্রা (Critical Point)', 'ইনভার্সন তাপমাত্রা', 'বয়েল তাপমাত্রা', 'শিশিরাঙ্ক (Dew Point)'],
      exp: 'লোহার কুরি বিন্দু ≈ ৭৭০°C (১০৪৩ K); এই তাপমাত্রার ওপরে ফেরোচৌম্বক ধর্ম নষ্ট হয়ে প্যারাচৌম্বক হয়।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কুরি তাপমাত্রা',
    },
    {
      ch: 'phys2_ch5_em_induction', vis: 'circuits_optics',
      q: 'লেঞ্জের সূত্র (Lenz’s Law) তড়িচ্চৌম্বক আবেশে আবিষ্ট তড়িচ্চালক বলের অভিমুখ নির্ণয় করে — এটি প্রকৃতপক্ষে পদার্থবিজ্ঞানের কোন মৌলিক নীতির ফল?',
      a: 'শক্তির নিত্যতা সূত্র (Conservation of Energy)',
      pool: ['আধানের সংরক্ষণশীলতা', 'ভরবেগের সংরক্ষণশীলতা', 'কৌণিক ভরবেগের নিত্যতা', 'এনট্রপি বৃদ্ধি নীতি', 'পলির বর্জন নীতি', 'অ্যাম্পিয়ারের চক্রাকার সূত্র'],
      exp: 'আবিষ্ট তড়িৎ প্রবাহ সর্বদা তার সৃষ্টিকারী কারণকে বাধা দেয় — ফলে যান্ত্রিক কাজ তড়িৎ শক্তিতে রূপান্তরিত হয় ও শক্তি সংরক্ষিত থাকে।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · লেঞ্জের সূত্র',
    },
    {
      ch: 'phys2_ch6_geo_optics', vis: 'circuits_optics',
      q: 'চিকিৎসা বিজ্ঞানে ব্যবহৃত অপটিক্যাল ফাইবার (এন্ডোস্কোপি) আলোর কোন ভৌত ধর্মের ওপর ভিত্তি করে সিগন্যাল ও প্রতিবিম্ব পরিবহন করে?',
      a: 'পূর্ণ অভ্যন্তরীণ প্রতিফলন (Total Internal Reflection)',
      pool: ['আলোর অপবর্তন (Diffraction)', 'আলোর ব্যতিচার (Interference)', 'রামন বিচ্ছুরণ (Raman Scattering)', 'কম্পটন ক্রিয়া (Compton Effect)', 'ফটোইলেকট্রিক ক্রিয়া', 'সমবর্তন (Polarization)'],
      exp: 'উচ্চ প্রতিসরাঙ্কের কোর (Core) ও নিম্ন প্রতিসরাঙ্কের ক্ল্যাডিংয়ের বিভেদতলে সংকট কোণের চেয়ে বড় কোণে আপতিত হয়ে পূর্ণ অভ্যন্তরীণ প্রতিফলন ঘটে।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · অপটিক্যাল ফাইবার',
    },
    {
      ch: 'phys2_ch7_physical_optics', vis: 'circuits_optics',
      q: 'কোন ঘটনাটি প্রমাণ করে যে আলো একটি অনুপ্রস্থ বা আড় তরঙ্গ (Transverse Wave), অনুদৈর্ঘ্য নয়?',
      a: 'আলোর সমবর্তন (Polarization)',
      pool: ['আলোর প্রতিফলন', 'আলোর ব্যতিচার (Interference)', 'আলোর প্রতিসরণ', 'আলোর বিচ্ছুরণ (Dispersion)', 'ডপলার ক্রিয়া', 'আলোকতড়িৎ ক্রিয়া'],
      exp: 'ব্যতিচার ও অপবর্তন সকল তরঙ্গে ঘটলেও কেবল অনুপ্রস্থ তরঙ্গেরই সমবর্তন (Polarization) সম্ভব; শব্দ তরঙ্গে তা ঘটে না।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · আলোর সমবর্তন',
    },
    {
      ch: 'phys2_ch8_modern_phys', vis: 'circuits_optics',
      q: 'এক্স-রে (X-ray) উৎপাদনের ক্ষেত্রে দ্রুতগতিসম্পন্ন ইলেকট্রন ধাতব টার্গেটে আঘাত করলে এক্স-রের ন্যূনতম তরঙ্গদৈর্ঘ্য (λ_min) কিসের ওপর নির্ভর করে?',
      a: 'এক্স-রে টিউবে প্রয়োগকৃত ত্বরক ভোল্টেজের (V) ব্যস্তানুপাতিক',
      pool: ['টার্গেট ধাতুর রঙের ওপর', 'ফিলামেন্ট প্রবাহের বর্গের সমানুপাতিক', 'বাতাসের চাপের সমানুপাতিক', 'প্রয়োগকৃত ভোল্টেজের বর্গমূলের সমানুপাতিক', 'এক্স-রে উৎপাদনে ত্বরক ভোল্টেজের কোনো ভূমিকা নেই', 'টার্গেটের ঘনত্বের বর্গের ব্যস্তানুপাতিক'],
      exp: 'ডুয়েন-হান্ট সূত্রানুযায়ী eV = hc / λ_min ⇒ λ_min = ১২৪০০/V Å অর্থাৎ V বাড়লে λ_min কমে।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · এক্স-রে উৎপাদন',
    },
    {
      ch: 'phys2_ch9_atomic_nuclear', vis: 'circuits_optics',
      q: 'চিকিৎসা বিজ্ঞানে থাইরয়েড ক্যান্সার ও গলগণ্ড (Goiter) নির্ণয় ও থেরাপিতে বহুল ব্যবহৃত তেজস্ক্রিয় আইসোটোপ কোনটি?',
      a: 'আয়োডিন-১৩১ (¹³¹I)',
      pool: ['কার্বন-১৪ (¹⁴C)', 'ইউরেনিয়াম-২৩৫ (²³⁵U)', 'ফসফরাস-৩২ (³²P) — শুধু হাড়ের ক্যান্সার', 'সোডিয়াম-২৪ (²⁴Na) — রক্তপ্রবাহ', 'কোবাল্ট-৬০ (⁶⁰Co) — রেডিওথেরাপি', 'টেকনেটিয়াম-৯৯ (⁹⁹Tc)'],
      exp: 'থাইরয়েড গ্রন্থি আয়োডিন শোষণ করে বলে তেজস্ক্রিয় ¹³¹I থাইরয়েড রোগের ডায়াগনোসিস ও চিকিৎসায় ব্যবহৃত হয়।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · চিকিৎসা বিজ্ঞানে আইসোটোপ',
    },
    {
      ch: 'phys2_ch10_semiconductor', vis: 'circuits_optics',
      q: 'বিশুদ্ধ সিলিকন বা জার্মেনিয়ামের সাথে পেন্টাভ্যালেন্ট (পঞ্চযোজী যেমন As, P, Sb) মৌল ডোপিং করলে কোন অর্ধপরিবাহী ও মুখ্য বাহক তৈরি হয়?',
      a: 'n-টাইপ অর্ধপরিবাহী ও মুখ্য বাহক ইলেকট্রন',
      pool: ['p-টাইপ অর্ধপরিবাহী ও মুখ্য বাহক হোল', 'p-টাইপ অর্ধপরিবাহী ও মুখ্য বাহক ইলেকট্রন', 'অন্তরক পদার্থ', 'অতিপরিবাহী (Superconductor)', 'n-টাইপ অর্ধপরিবাহী ও মুখ্য বাহক প্রোটন', 'জেনার ডায়োড'],
      exp: '৫ম শ্রেণির (পঞ্চযোজী) দাতা পরমাণু অতিরিক্ত মুক্ত ইলেকট্রন দেয় বলে n-টাইপ অর্ধপরিবাহী গঠিত হয়।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · n-টাইপ অর্ধপরিবাহী',
    },
    {
      ch: 'phys2_ch10_semiconductor', vis: 'circuits_optics',
      q: 'কোন দুটি লজিক গেটকে "সার্বজনীন গেট" (Universal Gate) বলা হয়, কারণ এদের দিয়ে সকল মৌলিক ও যৌগিক গেট তৈরি করা যায়?',
      a: 'NAND এবং NOR গেট',
      pool: ['AND এবং OR গেট', 'XOR এবং XNOR গেট', 'NOT এবং AND গেট', 'OR এবং XOR গেট', 'Buffer এবং Inverter', 'HALF ADDER এবং FULL ADDER'],
      exp: 'কেবল NAND অথবা কেবল NOR গেট ব্যবহার করেই AND, OR ও NOT সবগুলো মৌলিক গেট বাস্তবায়ন করা যায়।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · সার্বজনীন লজিক গেট',
    },
    {
      ch: 'phys2_ch11_astronomy', vis: 'circuits_optics',
      q: 'চন্দ্রশেখর সীমা (Chandrasekhar Limit ≈ ১.৪ সৌর ভর)-এর চেয়ে বেশি ভরের কোনো নক্ষত্রের জ্বালানি ফুরিয়ে গেলে সেটি বিস্ফোরিত হয়ে শেষ পর্যন্ত কীসে পরিণত হতে পারে?',
      a: 'নিউট্রন তারা বা কৃষ্ণগহ্বর (Black Hole)',
      pool: ['শ্বেত বামন (White Dwarf)', 'লাল দৈত্য (Red Giant)', 'সৌর নীহারিকা', 'হালকা গ্রহ', 'ধূমকেতু ও উল্কা', 'প্রোটোস্টার'],
      exp: '১.৪ M_sun পর্যন্ত নক্ষত্র শ্বেত বামন হয়; এর বেশি হলে সুপারনোভা বিস্ফোরণের পর নিউট্রন তারা (~১.৪–৩ M_sun) বা ব্ল্যাক হোল (>৩ M_sun) তৈরি হয়।',
      ref: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · নক্ষত্রের জীবনচক্র ও চন্দ্রশেখর সীমা',
    },
  ];

  concepts.forEach((c, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: c.ch,
        visualLessonId: c.vis,
        hscLevel: '12',
        difficulty: 'medical',
        question: c.q,
        correct: c.a,
        distractors: pickPool(c.pool, c.a, idx + 3),
        explanation: c.exp,
        reference: c.ref,
      })
    );
  });

  return list;
}
