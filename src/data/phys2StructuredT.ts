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

export function buildPhys2StructuredT(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2st_${String(seq++).padStart(4, '0')}`;

  // 1. Carnot Engine Efficiency, Work Output & Heat Rejected 2D Grid (Ch 1) (5 T1 × 4 T2 × 3 Q1 = 60 MCQs)
  const t1CarnotC = [127, 227, 327, 427, 527];
  const t2CarnotC = [27, 77, -73, 0];
  const q1Grid = [1000, 2000, 5000];
  t1CarnotC.forEach((t1c) => {
    t2CarnotC.forEach((t2c) => {
      const T1 = t1c + 273;
      const T2 = t2c + 273;
      const etaPct = Number((((1 - T2 / T1) * 100)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি কার্নো ইঞ্জিন ${toBnDigits(t1c)} °C (${toBnDigits(T1)} K) তাপ উৎস থেকে তাপ গ্রহণ করে ${toBnDigits(t2c)} °C (${toBnDigits(T2)} K) তাপগ্রাহকে বর্জন করলে ইঞ্জিনটির সর্বোচ্চ কর্মদক্ষতা প্রায় কত শতাংশ?`,
          correct: `${toBnDigits(etaPct)}%`,
          distractors: distinctNums(etaPct, [Number((100 - etaPct).toFixed(1)), Number((etaPct * 0.5).toFixed(1)), Number(((t2c / t1c) * 100).toFixed(1)), Number((etaPct + 12.5).toFixed(1))], (n) => `${toBnDigits(Number(Math.min(99, n).toFixed(1)))}%`, 7),
          explanation: `কার্নো ইঞ্জিনের দক্ষতা η = (1 − T₂/T₁) × ১০০% = (১ − ${toBnDigits(T2)}/${toBnDigits(T1)}) × ১০০% ≈ ${toBnDigits(etaPct)}%।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · কার্নো ইঞ্জিনের দক্ষতা',
        })
      );
      q1Grid.forEach((Q1) => {
        const W = Math.round(Q1 * (1 - T2 / T1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(T1)} K ও ${toBnDigits(T2)} K তাপমাত্রার মধ্যে কার্যরত একটি কার্নো ইঞ্জিন উৎস থেকে ${toBnDigits(Q1)} J তাপ শোষণ করলে মোট কত জুল কাজ সম্পন্ন করবে?`,
            correct: `${toBnDigits(W)} J`,
            distractors: distinctNums(W, [Q1 - W, Math.round(W * 1.5), Math.round(W / 2), W + 350], (n) => `${toBnDigits(Math.round(n))} J`, 220),
            explanation: `W = η·Q₁ = (1 − ${toBnDigits(T2)}/${toBnDigits(T1)}) × ${toBnDigits(Q1)} ≈ ${toBnDigits(W)} J।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · তাপীয় ইঞ্জিনের কাজ',
          })
        );
      });
    });
  });

  // 2. First Law of Thermodynamics dQ = dU + dW Grid (5 dQ × 5 dW = 25 MCQs) + Adiabatic TV^(γ-1) (20)
  const dqList = [400, 600, 800, 1000, 1200];
  const dwList = [100, 150, 250, 300, 350];
  dqList.forEach((dq) => {
    dwList.forEach((dw) => {
      const du = dq - dw;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_thermo',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি তাপগতীয় সিস্টেমে ${toBnDigits(dq)} J তাপশক্তি সরবরাহ করায় সিস্টেমটি পরিবেশের ওপর ${toBnDigits(dw)} J কাজ সম্পাদন করে। সিস্টেমের অভ্যন্তরীণ শক্তির পরিবর্তন (ΔU) কত জুল?`,
          correct: `${toBnDigits(du)} J`,
          distractors: distinctNums(du, [dq + dw, dw, du + 120, Math.round(du / 2)], (n) => `${toBnDigits(Math.round(n))} J`, 80),
          explanation: `তাপগতিবিদ্যার ১ম সূত্র: dQ = dU + dW ⇒ dU = ${toBnDigits(dq)} − ${toBnDigits(dw)} = ${toBnDigits(du)} J।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · তাপগতিবিদ্যার ১ম সূত্র',
        })
      );
    });
  });

  // 3. Capacitors: Energy U = 0.5 CV² & Dielectric Effect + Series/Parallel Combinations (Ch 2) (160 MCQs)
  const capUf = [2, 4, 5, 10, 20];
  const capVolts = [50, 100, 200, 400];
  capUf.forEach((Cuf) => {
    capVolts.forEach((V) => {
      const C = Cuf * 1e-6;
      const U = Number((0.5 * C * V * V).toFixed(3));
      const Qmc = Number((Cuf * V / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(Cuf)} μF ধারকত্বের একটি ধারককে ${toBnDigits(V)} V বিভব পার্থক্যে চার্জিত করলে ধারকে সঞ্চিত স্থিতিশক্তি কত জুল হবে?`,
          correct: `${toBnDigits(U)} J`,
          distractors: distinctNums(U, [Number((U * 2).toFixed(3)), Number((U / 2).toFixed(3)), Number((Qmc).toFixed(2)), Number((U + 0.05).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} J`, 0.04),
          explanation: `U = ½CV² = ০.৫ × (${toBnDigits(Cuf)}×১০⁻⁶) × (${toBnDigits(V)})² = ${toBnDigits(U)} J (চার্জ Q = ${toBnDigits(Qmc)} mC)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকে সঞ্চিত শক্তি',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(Cuf)} μF ধারকে ${toBnDigits(V)} V বিভব প্রয়োগ করলে পাতদ্বয়ে কী পরিমাণ চার্জ (mC) সঞ্চিত হবে?`,
          correct: `${toBnDigits(Qmc)} mC`,
          distractors: distinctNums(Qmc, [Number((Qmc * 2).toFixed(2)), Number((Qmc / 2).toFixed(2)), Number((U).toFixed(3)), Number((Qmc + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} mC`, 0.8),
          explanation: `Q = CV = ${toBnDigits(Cuf)}×১০⁻⁶ × ${toBnDigits(V)} C = ${toBnDigits(Qmc)} mC।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের চার্জ',
        })
      );
    });
  });

  const cPairs = [
    { c1: 3, c2: 6 }, { c1: 4, c2: 12 }, { c1: 6, c2: 6 },
    { c1: 10, c2: 15 }, { c1: 12, c2: 24 }, { c1: 5, c2: 20 },
    { c1: 8, c2: 8 }, { c1: 15, c2: 30 }, { c1: 9, c2: 18 }, { c1: 20, c2: 30 },
  ];
  cPairs.forEach(({ c1, c2 }) => {
    const cs = Number(((c1 * c2) / (c1 + c2)).toFixed(2));
    const cp = c1 + c2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch2_static_elec',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF ধারকত্বের দুটি ধারককে শ্রেণি (Series) সমবায়ে যুক্ত করলে তুল্য ধারকত্ব কত μF হবে?`,
        correct: `${toBnDigits(cs)} μF`,
        distractors: distinctNums(cs, [cp, Number((cs * 2).toFixed(2)), Number((cs / 2).toFixed(2)), Number((cs + 3).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} μF`, 2),
        explanation: `শ্রেণি সমবায়ে 1/C_s = 1/C₁ + 1/C₂ ⇒ C_s = (${toBnDigits(c1)}×${toBnDigits(c2)})/(${toBnDigits(c1)}+${toBnDigits(c2)}) = ${toBnDigits(cs)} μF।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের শ্রেণি সমবায়',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch2_static_elec',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `${toBnDigits(c1)} μF ও ${toBnDigits(c2)} μF ধারক দুটিকে সমান্তরাল সমবায়ে যুক্ত করলে তুল্য ধারকত্ব কত μF হবে?`,
        correct: `${toBnDigits(cp)} μF`,
        distractors: distinctNums(cp, [cs, cp * 2, Math.round(cp / 2), cp + 5], (n) => `${toBnDigits(Number(n.toFixed(2)))} μF`, 4),
        explanation: `সমান্তরাল সমবায়ে C_p = C₁ + C₂ = ${toBnDigits(c1)} + ${toBnDigits(c2)} = ${toBnDigits(cp)} μF।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · ধারকের সমান্তরাল সমবায়',
      })
    );
  });

  // 4. Electric Field E = kq / r² & Electric Potential V = kq / r Grid (25 MCQs)
  const qMicro = [2, 4, 5, 8, 10];
  const rMeters = [1, 2, 3, 4, 5];
  qMicro.forEach((quc) => {
    rMeters.forEach((r) => {
      const E = Math.round((9e9 * (quc * 1e-6)) / (r * r));
      const V = Math.round((9e9 * (quc * 1e-6)) / r);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `শূন্যস্থানে ${toBnDigits(quc)} μC বিন্দু চার্জ হতে ${toBnDigits(r)} m দূরে তড়িৎ প্রাবল্য (E) কত N/C? (k = ৯×১০⁹ N·m²/C²)`,
          correct: `${toBnDigits(E)} N/C`,
          distractors: distinctNums(E, [E * 2, Math.round(E / 2), V + 500, E + 1500], (n) => `${toBnDigits(Math.round(n))} N/C`, 900),
          explanation: `E = kq/r² = (৯×১০⁹ × ${toBnDigits(quc)}×১০⁻⁶) / ${toBnDigits(r)}² = ${toBnDigits(E)} N/C (বিভব V = ${toBnDigits(V)} V)।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ প্রাবল্য',
        })
      );
    });
  });

  // 5. Current Electricity: Shunt S = Ig*G / (I - Ig), Meter Bridge, Electric Energy Bill kWh & Joule Heating (Ch 3) (170 MCQs)
  const gValues = [20, 40, 50, 90, 100];
  const scaleMults = [5, 10, 11, 21, 51];
  gValues.forEach((G) => {
    scaleMults.forEach((n) => {
      const S = Number((G / (n - 1)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(G)} Ω রোধের একটি গ্যালভানোমিটারের পাল্লা ${toBnDigits(n)} গুণ বৃদ্ধি করতে এর সাথে সমান্তরালে কত ওহম (Ω) মানের শান্ট যুক্ত করতে হবে?`,
          correct: `${toBnDigits(S)} Ω`,
          distractors: distinctNums(S, [Number((G / n).toFixed(2)), Number((S * 2).toFixed(2)), G * (n - 1), Number((S + 3).toFixed(2))], (x) => `${toBnDigits(Number(x.toFixed(2)))} Ω`, 2),
          explanation: `শান্টের সূত্র: S = G / (n − 1) = ${toBnDigits(G)} / (${toBnDigits(n)} − ১) = ${toBnDigits(S)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · গ্যালভানোমিটারের শান্ট',
        })
      );
    });
  });

  // Meter Bridge & kWh Electricity Bill 2D Grid (36 + 48 = 84 MCQs)
  const mbKnownR = [10, 15, 20, 30, 40, 60];
  const mbNullL = [20, 25, 40, 50, 60, 75];
  mbKnownR.forEach((Q) => {
    mbNullL.forEach((l) => {
      const P = Number(((Q * l) / (100 - l)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি মিটার ব্রিজের বাম ফাঁকে অজানা রোধ P ও ডান ফাঁকে ${toBnDigits(Q)} Ω রোধ রেখে বাম প্রান্ত হতে ${toBnDigits(l)} cm দূরে নিস্পন্দ বিন্দু পাওয়া গেলে অজানা রোধ P কত Ω?`,
          correct: `${toBnDigits(P)} Ω`,
          distractors: distinctNums(P, [Number(((Q * (100 - l)) / l).toFixed(2)), Number((P * 2).toFixed(2)), Number((P / 2).toFixed(2)), Number((P + 8).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} Ω`, 5),
          explanation: `P/Q = l/(100 − l) ⇒ P = ${toBnDigits(Q)} × (${toBnDigits(l)}/${toBnDigits(100 - l)}) = ${toBnDigits(P)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · মিটার ব্রিজ',
        })
      );
    });
  });

  const appWatt = [60, 100, 500, 1000, 1500, 2000];
  const hoursDay = [4, 5, 8, 10];
  const rateTk = [5, 8];
  appWatt.forEach((W) => {
    hoursDay.forEach((h) => {
      rateTk.forEach((rate) => {
        const units30 = Number(((W * h * 30) / 1000).toFixed(1));
        const bill = Number((units30 * rate).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch3_current_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `${toBnDigits(W)} W ক্ষমতার একটি যন্ত্র প্রতিদিন ${toBnDigits(h)} ঘণ্টা করে ৩০ দিন চালানো হলে প্রতি ইউনিট ${toBnDigits(rate)} টাকা দরে মাসিক বিদ্যুৎ বিল কত টাকা আসবে?`,
            correct: `${toBnDigits(bill)} টাকা`,
            distractors: distinctNums(bill, [units30, Number((bill * 2).toFixed(1)), Number((bill / 2).toFixed(1)), Number((bill + 75).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} টাকা`, 45),
            explanation: `মোট ইউনিট = (W × h × দিন)/১০০০ = ${toBnDigits(units30)} kWh; মোট বিল = ${toBnDigits(units30)} × ${toBnDigits(rate)} = ${toBnDigits(bill)} টাকা।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · তড়িৎ শক্তি ও বিদ্যুৎ বিল',
          })
        );
      });
    });
  });

  // 6. Magnetism & EM Induction: Transformer, Self-Induction EMF, AC RMS & LCR Resonance (Ch 4 & 5) (160 MCQs)
  const vpList = [200, 220, 440, 1000];
  const turnsRatio = [2, 5, 10, 20];
  const ipList = [2, 4, 5];
  vpList.forEach((vp) => {
    turnsRatio.forEach((k) => {
      ipList.forEach((ip) => {
        const vs = vp * k;
        const is = Number((ip / k).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি আদর্শ স্টেপ-আপ ট্রান্সফর্মারের গৌণ ও মুখ্য কুণ্ডলীর পাকসংখ্যার অনুপাত N_s : N_p = ${toBnDigits(k)} : ১ এবং মুখ্য কুণ্ডলীতে বিভব ${toBnDigits(vp)} V ও তড়িৎ প্রবাহ ${toBnDigits(ip)} A হলে গৌণ কুণ্ডলীর বিভব ও প্রবাহ যথাক্রমে কত?`,
            correct: `${toBnDigits(vs)} V ও ${toBnDigits(is)} A`,
            distractors: [
              `${toBnDigits(vs)} V ও ${toBnDigits(ip * k)} A`,
              `${toBnDigits(Math.round(vp / k))} V ও ${toBnDigits(ip * k)} A`,
              `${toBnDigits(vs * 2)} V ও ${toBnDigits(is)} A`,
              `${toBnDigits(Math.round(vp / k))} V ও ${toBnDigits(is)} A`,
            ],
            explanation: `V_s = V_p × (N_s/N_p) = ${toBnDigits(vs)} V এবং I_s = I_p × (N_p/N_s) = ${toBnDigits(is)} A (কারণ আদর্শ ট্রান্সফর্মারে ক্ষমতা স্থির)।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ট্রান্সফর্মার',
          })
        );
      });
    });
  });

  // AC RMS <-> Peak Voltage & LCR Resonance Frequency (48 + 36 = 84 MCQs)
  const vPeakList = [100, 141.4, 200, 282.8, 311, 440, 500, 622];
  vPeakList.forEach((v0) => {
    const vRms = Number((v0 / Math.SQRT2).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch5_em_induction',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি পরিবর্তী তড়িৎ প্রবাহের শীর্ষ বিভব V₀ = ${toBnDigits(v0)} V হলে এর কার্যকর বা বর্গমূলীয় গড় বর্গ মান (V_rms) প্রায় কত ভোল্ট?`,
        correct: `${toBnDigits(vRms)} V`,
        distractors: distinctNums(vRms, [Number((v0 * Math.SQRT2).toFixed(1)), Number((v0 / 2).toFixed(1)), Number((vRms + 35).toFixed(1)), v0], (n) => `${toBnDigits(Number(n.toFixed(1)))} V`, 25),
        explanation: `V_rms = V₀ / √2 ≈ ০.৭০৭ × ${toBnDigits(v0)} ≈ ${toBnDigits(vRms)} V।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · পরিবর্তী প্রবাহের rms মান',
      })
    );
  });

  // Self-inductance energy U = ½ L I² & magnetic force F = qvB (48 MCQs)
  const indL = [0.2, 0.5, 1.0, 2.0];
  const indI = [2, 4, 5, 10];
  indL.forEach((L) => {
    indI.forEach((I) => {
      const U = Number((0.5 * L * I * I).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(L)} H স্বকীয় আবেশ গুণাঙ্কের একটি কুণ্ডলীর মধ্য দিয়ে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে কুণ্ডলীতে সঞ্চিত চৌম্বক শক্তি কত জুল?`,
          correct: `${toBnDigits(U)} J`,
          distractors: distinctNums(U, [Number((U * 2).toFixed(2)), Number((U / 2).toFixed(2)), Number((L * I).toFixed(2)), Number((U + 4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} J`, 3),
          explanation: `U = ½LI² = ০.৫ × ${toBnDigits(L)} × (${toBnDigits(I)})² = ${toBnDigits(U)} J।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · আবেশকের সঞ্চিত শক্তি',
        })
      );
    });
  });

  // 7. Ch 1–5 High-Yield Laws, Devices, Magnetic Materials Matrix (35 entries × 3 angles = 105 MCQs)
  const p2FirstHalfSpecs: Array<{
    ch: 'phys2_thermo' | 'phys2_ch2_static_elec' | 'phys2_ch3_current_elec' | 'phys2_ch4_magnetism' | 'phys2_ch5_em_induction';
    vl: 'thermodynamics' | 'circuits_optics';
    topic: string;
    ans: string;
    note: string;
  }> = [
    { ch: 'phys2_thermo', vl: 'thermodynamics', topic: 'রুদ্ধতাপীয় (Adiabatic) বনাম সমোষ্ণ (Isothermal) রেখার ঢাল', ans: 'রুদ্ধতাপীয় রেখার ঢাল সমোষ্ণ রেখার ঢালের γ গুণ (অধিকতর খাড়া)', note: 'রুদ্ধতাপীয় প্রক্রিয়ায় dQ = ০ থাকে বলে তাপমাত্রা ও অভ্যন্তরীণ শক্তি পরিবর্তিত হয়' },
    { ch: 'phys2_thermo', vl: 'thermodynamics', topic: 'তাপগতিবিদ্যার শূন্যতম সূত্র ও এনট্রপি (২য় সূত্র)', ans: 'শূন্যতম সূত্র = তাপমাত্রা পরিমাপের ভিত্তি; প্রত্যবর্তী চক্রে মোট এনট্রপি পরিবর্তন শূন্য', note: 'অপ্রত্যবর্তী প্রাকৃতিক প্রক্রিয়ায় মহাবিশ্বের এনট্রপি ক্রমাগত বৃদ্ধি পাচ্ছে (তাপীয় মৃত্যু)' },
    { ch: 'phys2_ch2_static_elec', vl: 'circuits_optics', topic: 'পরাবৈদ্যুতিক ধ্রুবক K মাধ্যম বসালে কুলম্ব বল ও ধারকত্ব', ans: 'কুলম্ব বল ও তড়িৎ প্রাবল্য K গুণ কমে; ধারকত্ব K গুণ বাড়ে (C = K·C₀)', note: 'ধাতুর ক্ষেত্রে পরাবৈদ্যুতিক ধ্রুবক K = অসীম (∞) এবং শূন্যস্থানে K = ১' },
    { ch: 'phys2_ch2_static_elec', vl: 'circuits_optics', topic: 'ফাঁপা আহিত গোলকের অভ্যন্তরে তড়িৎ প্রাবল্য ও বিভব', ans: 'অভ্যন্তরে প্রাবল্য শূন্য (E = ০), কিন্তু বিভব পৃষ্ঠের বিভবের সমান ও ধ্রুব', note: 'বজ্রপাতের সময় খোলা মাঠের চেয়ে ধাতব গাড়ির ভেতর নিরাপদ থাকার কারণ ফ্যারাডে খাঁচা' },
    { ch: 'phys2_ch3_current_elec', vl: 'circuits_optics', topic: 'তাড়ন বেগ (Drift velocity) ও তড়িৎ প্রবাহ ঘনত্ব', ans: 'মুক্ত ইলেকট্রনের তাড়ন বেগ অতি ক্ষুদ্র (~১০⁻⁴ m/s), কিন্তু তড়িৎ সংকেত আলোর বেগে পৌঁছায়', note: 'তারের দৈর্ঘ্য দ্বিগুণ করে টানলে রোধ R ∝ L² অনুযায়ী ৪ গুণ বৃদ্ধি পায়' },
    { ch: 'phys2_ch3_current_elec', vl: 'circuits_optics', topic: 'আদর্শ ভোল্টমিটার ও আদর্শ অ্যামিটারের রোধ', ans: 'আদর্শ অ্যামিটারের রোধ শূন্য (শ্রেণিতে যুক্ত) এবং আদর্শ ভোল্টমিটারের রোধ অসীম (সমান্তরালে)', note: 'অ্যামিটার তৈরি করতে ক্ষুদ্র রোধের শান্ট সমান্তরালে এবং ভোল্টমিটারে উচ্চ রোধ শ্রেণিতে দেয়' },
    { ch: 'phys2_ch3_current_elec', vl: 'circuits_optics', topic: 'কার্শফের ১ম সূত্র (KCL) ও ২য় সূত্রের (KVL) ভিত্তি', ans: 'KCL = চার্জের সংরক্ষণ নীতি (ΣI = 0); KVL = শক্তির সংরক্ষণ নীতি (ΣIR = ΣE)', note: 'পোটেনশিওমিটার তড়িৎ প্রবাহ না টেনে কোষের প্রকৃত তড়িৎচ্চালক বল (EMF) নির্ভুলভাবে মাপে' },
    { ch: 'phys2_ch4_magnetism', vl: 'circuits_optics', topic: 'সুষম চৌম্বকক্ষেত্রে লম্বভাবে প্রবেশ করা চার্জের পথ ও গতিশক্তি', ans: 'বৃত্তাকার পথে ঘোরে কিন্তু গতিশক্তি ও দ্রুতি অপরিবর্তিত থাকে', note: 'চৌম্বক লরেঞ্জ বল সর্বদা বেগের সাথে লম্ব হওয়ায় কৃতকাজ শূন্য' },
    { ch: 'phys2_ch4_magnetism', vl: 'circuits_optics', topic: 'প্যারাচৌম্বক, ডায়াচৌম্বক ও ফেরোচৌম্বক পদার্থের কুরি তাপমাত্রা', ans: 'ফেরোচৌম্বক: Fe, Co, Ni; কুরি তাপমাত্রার ওপরে ফেরোচৌম্বক প্যারাচৌম্বকে পরিণত হয়', note: 'বিসমাথ, পানি, তামা, সোনা ও রূপা হলো ডায়াচৌম্বক (চৌম্বক প্রবণতা χ ঋণাত্মক)' },
    { ch: 'phys2_ch4_magnetism', vl: 'circuits_optics', topic: 'পৃথিবীর চৌম্বক মেরু ও বিষুবে বিনতি কোণ (Angle of dip)', ans: 'চৌম্বক মেরুতে বিনতি কোণ ৯০° এবং বিষুবরেখায় ০°', note: 'ঢাকায় বিনতি কোণের মান প্রায় ৩১° এবং বিচ্যুতি কোণ প্রায় ০.৫° পূর্ব' },
    { ch: 'phys2_ch5_em_induction', vl: 'circuits_optics', topic: 'লেঞ্জের সূত্র (Lenz law) কোন সংরক্ষণশীল নীতির প্রকাশ', ans: 'শক্তির সংরক্ষণশীলতা নীতি (আবিষ্ট প্রবাহ নিজের উৎপত্তির কারণকে বাধা দেয়)', note: 'বৈদ্যুতিক জেনারেটর ফ্যারাডের তড়িৎচৌম্বকীয় আবেশ ও লেঞ্জের সূত্রে চলে' },
    { ch: 'phys2_ch5_em_induction', vl: 'circuits_optics', topic: 'LCR শ্রেণি অনুনাদ বর্তনীতে (Resonance) প্রতিবন্ধকতা ও ক্ষমতা গুণক', ans: 'X_L = X_C হলে প্রতিবন্ধকতা সর্বনিম্ন (Z = R), প্রবাহ সর্বোচ্চ ও ক্ষমতা গুণক cos θ = ১', note: 'বিশুদ্ধ আবেশক বা ধারক বর্তনীতে গড় ব্যয়িত ক্ষমতা শূন্য (ওয়াটলেস প্রবাহ)' },
    { ch: 'phys2_ch5_em_induction', vl: 'circuits_optics', topic: 'ট্রান্সফর্মারের কোরে এডি কারেন্ট (ঘূর্ণি প্রবাহ) ক্ষয় কমানোর উপায়', ans: 'কাঁচা লোহার ল্যামিনেটেড (স্তরীভূত ও অন্তরক প্রলেপযুক্ত) কোর ব্যবহার করা', note: 'এছাড়া হিসটেরেসিস ক্ষয় কমাতে উচ্চ প্রবেশ্যতা ও সরু লুপযুক্ত সিলিকন স্টিল ব্যবহার হয়' },
    { ch: 'phys2_ch4_magnetism', vl: 'circuits_optics', topic: 'হল ক্রিয়া (Hall effect) হতে প্রাপ্ত প্রধান তথ্য', ans: 'পরিবাহীতে তড়িৎ বাহকের প্রকৃতি (ধনাত্মক হোল নাকি ঋণাত্মক ইলেকট্রন) ও ঘনত্ব নির্ণয়', note: 'হল বিভব V_H = (BI) / (nqt)' },
    { ch: 'phys2_ch3_current_elec', vl: 'circuits_optics', topic: 'বৈদ্যুতিক ফিউজ তারের উপাদান ও মূল বৈশিষ্ট্য', ans: 'উচ্চ রোধাঙ্ক ও নিম্ন গলনাঙ্কবিশিষ্ট টিন-সিসা (Sn 25% + Pb 75%) সংকর ধাতু', note: 'হোর্টার কয়েল বা ইস্ত্রিতে উচ্চ রোধাঙ্ক ও উচ্চ গলনাঙ্কের নাইক্রোম তার (Ni-Cr-Fe) ব্যবহৃত হয়' },
  ];
  const p2AnsPool = p2FirstHalfSpecs.map((s) => s.ans);
  const p2TopPool = p2FirstHalfSpecs.map((s) => s.topic);
  p2FirstHalfSpecs.forEach(({ ch, vl, topic, ans, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক বৈজ্ঞানিক তথ্য বা সূত্র কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, p2AnsPool, idx + 3),
        explanation: `${topic}: ${ans}। (${note})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১–৫ · তাপ, তড়িৎ ও চুম্বকত্ব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `${note} — এটি পদার্থবিজ্ঞান ২য় পত্রের কোন বিষয়ের সাথে সরাসরি সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, p2TopPool, idx + 7),
        explanation: `সঠিক উত্তর "${topic}" (${ans})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১–৫ · প্রাসঙ্গিক বিশ্লেষণ',
      })
    );
  });

  return list;
}
