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
    const cand = pool[(seed * 17 + i) % pool.length].trim();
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

type Bio2Ch =
  | 'bio2_ch1_taxonomy'
  | 'bio2_ch2_animal_id'
  | 'bio2_ch3_digestion'
  | 'bio2_ch4_blood'
  | 'bio2_ch5_respiration'
  | 'bio2_ch6_excretion'
  | 'bio2_ch7_locomotion'
  | 'bio2_ch8_coordination'
  | 'bio2_ch9_reproduction'
  | 'bio2_ch10_immunity'
  | 'bio2_ch11_genetics'
  | 'bio2_ch12_behavior';

export function buildBio2StructuredAR(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2sar_${String(seq++).padStart(4, '0')}`;

  // 1. Poiseuille Vascular Resistance (R ~ 1/r^4) & Flow Q = ΔP / R Grid (5 factors × 5 pressures × 3 = 75 + 25 = 100 MCQs)
  const radFactors = [2, 3, 4, 5, 1.5];
  const baseFlows = [10, 20, 40, 50, 100]; // mL/min
  radFactors.forEach((f) => {
    const flowGain = Number(Math.pow(f, 4).toFixed(2));
    const resDrop = flowGain;
    baseFlows.forEach((q0) => {
      const qNew = Number((q0 * flowGain).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `পয়সয়্যি সূত্রানুসারে একটি ধমনির ব্যাসার্ধ ${fmtNum(f)} গুণ প্রসারিত হলে (চাপ পার্থক্য ও সান্দ্রতা স্থির থাকলে) পূর্বের ${toBnDigits(q0)} mL/min রক্ত প্রবাহ বেড়ে কত mL/min হবে?`,
          correct: `${fmtNum(qNew, 1)} mL/min`,
          distractors: distinctNums(
            qNew,
            [q0 * f, q0 * f * f, q0 * Math.pow(f, 3), qNew / 2],
            (v) => `${fmtNum(v, 1)} mL/min`,
            15
          ),
          explanation: `রক্ত প্রবাহ Q ∝ r⁴ হওয়ায় ব্যাসার্ধ ${fmtNum(f)} গুণ হলে প্রবাহ (${fmtNum(f)})⁴ = ${fmtNum(flowGain)} গুণ হয় → ${fmtNum(qNew, 1)} mL/min।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · হেমোডাইনামিক্স ও রক্ত সংবহন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'dental',
          question: `ধমনি-সংকোচনে (Vasoconstriction) কোনো রক্তনালির ব্যাসার্ধ পূর্বের তুলনায় ১/${fmtNum(f)} গুণ হলে এবং স্বাভাবিক রক্তপ্রবাহ ${toBnDigits(q0)} mL/min থেকে পরিবর্তিত হলে ভাস্কুলার রোধ (Resistance) কত গুণ বাড়বে?`,
          correct: `${fmtNum(resDrop)} গুণ`,
          distractors: distinctNums(resDrop, [f, f * f, Math.pow(f, 3), resDrop * 2], (v) => `${fmtNum(v)} গুণ`, 4),
          explanation: `ভাস্কুলার রোধ R ∝ ১/r⁴। ব্যাসার্ধ ১/${fmtNum(f)} অংশ হলে রোধ (${fmtNum(f)})⁴ = ${fmtNum(resDrop)} গুণ বৃদ্ধি পায় (চিকিৎসা বিজ্ঞানের জন্য অত্যন্ত গুরুত্বপূর্ণ)।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · রক্তনালির রোধ ও রক্তচাপ',
        })
      );
    });
  });

  // 2. Alveolar Gas Equation (PAO2 = FiO2*(760-47) - PaCO2/0.8) & A-a Gradient Grid (6 FiO2 × 5 PaCO2 × 2 = 60 MCQs)
  const fios = [0.21, 0.3, 0.4, 0.5, 0.6, 0.8];
  const pacos = [32, 36, 40, 44, 48];
  fios.forEach((fio) => {
    pacos.forEach((pco2) => {
      const pao2 = Number((fio * 713 - pco2 / 0.8).toFixed(1));
      const arterialO2 = Math.max(40, Math.round(pao2 - 15));
      const grad = Number((pao2 - arterialO2).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch5_respiration',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `সমুদ্রপৃষ্ঠে (PB = ৭৬০ mmHg, বাষ্পচাপ = ৪৭ mmHg, RQ = ০.৮) শ্বাসবায়ুতে অক্সিজেনের ভগ্নাংশ (FiO₂) = ${fmtNum(fio)} এবং ধমনির PaCO₂ = ${toBnDigits(pco2)} mmHg হলে অ্যালভিওলার অক্সিজেন আংশিক চাপ (PAO₂) কত mmHg হবে?`,
          correct: `${fmtNum(pao2, 1)} mmHg`,
          distractors: distinctNums(
            pao2,
            [fio * 760 - pco2, pao2 + 25, pao2 - 20, fio * 713],
            (v) => `${fmtNum(v, 1)} mmHg`,
            12
          ),
          explanation: `PAO₂ = ${fmtNum(fio)} × (৭৬০ − ৪৭) − (${toBnDigits(pco2)} / ০.৮) = ${fmtNum(pao2, 1)} mmHg।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · অ্যালভিওলার গ্যাস বিনিময়',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch5_respiration',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একজন রোগীর FiO₂ = ${fmtNum(fio)}, PaCO₂ = ${toBnDigits(pco2)} mmHg এবং ধমনি-রক্তের PaO₂ = ${toBnDigits(arterialO2)} mmHg হলে অ্যালভিওলার-আর্টারিয়াল অক্সিজেন গ্র্যাডিয়েন্ট (A-a gradient) কত?`,
          correct: `${fmtNum(grad, 1)} mmHg`,
          distractors: distinctNums(grad, [grad + 10, grad + 25, Math.abs(grad - 8), pao2], (v) => `${fmtNum(v, 1)} mmHg`, 6),
          explanation: `A-a গ্র্যাডিয়েন্ট = PAO₂ − PaO₂ = ${fmtNum(pao2, 1)} − ${toBnDigits(arterialO2)} = ${fmtNum(grad, 1)} mmHg।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · গ্যাস পরিবহন মূল্যায়ন',
        })
      );
    });
  });

  // 3. Renal Filtration Fraction (FF = GFR/RPF) & Starling Net Filtration Pressure (NFP = BHP - BCOP - CHP) (6×5×2 + 6×4×3 = 132 MCQs)
  const gfrs = [90, 100, 110, 120, 125, 135];
  const rpfs = [500, 550, 600, 625, 650];
  gfrs.forEach((gfr) => {
    rpfs.forEach((rpf) => {
      const ffPct = Number(((gfr / rpf) * 100).toFixed(1));
      const hct = 0.45; // 45% hematocrit -> RBF = RPF / 0.55
      const rbf = Math.round(rpf / (1 - hct));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch6_excretion',
          visualLessonId: 'nephron',
          hscLevel: '12',
          difficulty: 'medical',
          question: `গ্লোমেরুলার পরিস্রাবণ হার (GFR) = ${toBnDigits(gfr)} mL/min এবং রেনাল প্লাজমা প্রবাহ (RPF) = ${toBnDigits(rpf)} mL/min হলে পরিস্রাবণ ভগ্নাংশ (Filtration Fraction) শতকরা কত?`,
          correct: `${fmtNum(ffPct, 1)}%`,
          distractors: distinctNums(ffPct, [ffPct + 5, ffPct - 4, (rpf / gfr), ffPct + 12], (v) => `${fmtNum(v, 1)}%`, 3),
          explanation: `পরিস্রাবণ ভগ্নাংশ FF = (GFR / RPF) × ১০০ = (${toBnDigits(gfr)} / ${toBnDigits(rpf)}) × ১০০ ≈ ${fmtNum(ffPct, 1)}%।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নেফ্রন ও বৃক্কীয় পরিস্রাবণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch6_excretion',
          visualLessonId: 'nephron',
          hscLevel: '12',
          difficulty: 'dental',
          question: `রেনাল প্লাজমা প্রবাহ (RPF) = ${toBnDigits(rpf)} mL/min, GFR = ${toBnDigits(gfr)} mL/min এবং রক্তে হেমাটোক্রিট (PCV) ৪৫% হলে মোট রেনাল রক্ত প্রবাহ (RBF) প্রায় কত mL/min?`,
          correct: `${toBnDigits(rbf)} mL/min`,
          distractors: distinctNums(rbf, [rpf, Math.round(rpf * 1.45), rbf + 150, rbf - 120], (v) => `${toBnDigits(Math.round(v))} mL/min`, 60),
          explanation: `রেনাল ব্লাড ফ্লো RBF = RPF / (১ − Hct) = ${toBnDigits(rpf)} / ০.৫৫ ≈ ${toBnDigits(rbf)} mL/min।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · রেনাল রক্ত প্রবাহ',
        })
      );
    });
  });

  const bhps = [50, 55, 60, 65, 70, 75]; // Glomerular capillary hydrostatic pressure
  const bcops = [25, 28, 30, 32]; // Blood colloid osmotic pressure
  const chps = [12, 15, 18]; // Capsular hydrostatic pressure
  bhps.forEach((bhp) => {
    bcops.forEach((bcop) => {
      chps.forEach((chp) => {
        const nfp = bhp - bcop - chp;
        if (nfp <= 0) return;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch6_excretion',
            visualLessonId: 'nephron',
            hscLevel: '12',
            difficulty: 'medical',
            question: `গ্লোমেরুলাসের রক্ত হাইড্রোস্ট্যাটিক চাপ ${toBnDigits(bhp)} mmHg, রক্তের কলয়েড অভিস্রবণিক চাপ ${toBnDigits(bcop)} mmHg এবং বোম্যানস ক্যাপসুলের চাপ ${toBnDigits(chp)} mmHg হলে নিট পরিস্রাবণ চাপ (NFP) কত mmHg?`,
            correct: `${toBnDigits(nfp)} mmHg`,
            distractors: distinctNums(nfp, [bhp - bcop, bhp - chp, nfp + 8, nfp + 14], (v) => `${toBnDigits(Math.round(v))} mmHg`, 3),
            explanation: `নিট পরিস্রাবণ চাপ NFP = GBHP − (BCOP + CHP) = ${toBnDigits(bhp)} − (${toBnDigits(bcop)} + ${toBnDigits(chp)}) = ${toBnDigits(nfp)} mmHg।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · স্টার্লিং পরিস্রাবণ বল',
          })
        );
      });
    });
  });

  // 4. Eye Lens Power (P = 1/f), Myopia / Hypermetropia Correction & Decibel Sound Intensity Grid (60 + 40 = 100 MCQs)
  const myopicFarCm = [25, 40, 50, 80, 100, 125, 200, 250, 400, 500];
  myopicFarCm.forEach((farCm) => {
    const pDiopter = Number((-100 / farCm).toFixed(2));
    const hyperNearCm = farCm >= 40 ? farCm : 35;
    // Hypermetropia correcting near point from hyperNearCm to 25 cm: 1/f = 1/0.25 - 1/(d/100)
    const pHyper = Number((4 - 100 / hyperNearCm).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `মায়োপিয়ায় আক্রান্ত কোনো ব্যক্তির চোখের দূরবিন্দু ${toBnDigits(farCm)} cm দূরে থাকলে অসীমে স্পষ্ট দেখার জন্য কত ক্ষমতার অবতল লেন্সের চশমা ব্যবহার করতে হবে?`,
        correct: `${toBnDigits(pDiopter)} D`,
        distractors: [
          `+${toBnDigits(Math.abs(pDiopter))} D`,
          `${toBnDigits(Number((pDiopter / 2).toFixed(2)))} D`,
          `${toBnDigits(Number((pDiopter - 1.5).toFixed(2)))} D`,
        ],
        explanation: `অবতল লেন্সের ক্ষমতা P = −১ / f(m) = −১০০ / ${toBnDigits(farCm)} = ${toBnDigits(pDiopter)} ডায়প্টার।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · দর্শন ও চোখের ত্রুটি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
          chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হাইপারমেট্রোপিয়ায় আক্রান্ত এক রোগীর স্পষ্ট দৃষ্টির নিকটবিন্দু ২৫ cm থেকে সরে ${toBnDigits(hyperNearCm)} cm-এ পৌঁছালে স্বাভাবিক ২৫ cm-এ পড়ার জন্য কত ক্ষমতার উত্তল লেন্স প্রয়োজন?`,
        correct: `+${toBnDigits(pHyper)} D`,
        distractors: [
          `−${toBnDigits(pHyper)} D`,
          `+${toBnDigits(Number((pHyper + 1.25).toFixed(2)))} D`,
          `+${toBnDigits(Number((100 / hyperNearCm).toFixed(2)))} D`,
        ],
        explanation: `P = ১/০.২৫ − ১/(${toBnDigits(hyperNearCm)}/১০০) = ৪ − ${toBnDigits(Number((100 / hyperNearCm).toFixed(2)))} = +${toBnDigits(pHyper)} D।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · হাইপারমেট্রোপিয়া প্রতিকার',
      })
    );
  });

  const dBSteps = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const baseDbList = [20, 30, 40];
  dBSteps.forEach((delta) => {
    const fold = Math.pow(10, delta / 10);
    baseDbList.forEach((bDb) => {
      const targetDb = bDb + delta;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch8_coordination',
          visualLessonId: 'mitosis_cell',
          hscLevel: '12',
          difficulty: 'medical',
          question: `কর্ণের অর্গান অব কর্টির শ্রবণ সংবেদনশীলতায় কোনো শব্দের তীব্রতা লেভেল ${toBnDigits(bDb)} dB থেকে বেড়ে ${toBnDigits(targetDb)} dB হলে শব্দের ভৌত তীব্রতা পূর্বের কত গুণ বৃদ্ধি পায়?`,
          correct: `১০^${toBnDigits(delta / 10)} গুণ (${toBnDigits(fold)} গুণ)`,
          distractors: [
            `${toBnDigits(delta / 10)} গুণ`,
            `${toBnDigits(delta)} গুণ`,
            `১০^${toBnDigits(delta / 10 + 1)} গুণ`,
          ],
          explanation: `প্রতি ১০ dB বৃদ্ধিতে শব্দের তীব্রতা ১০ গুণ বাড়ে। ΔL = ${toBnDigits(delta)} dB অর্থাৎ ১০^(${toBnDigits(delta)}/১০) = ১০^${toBnDigits(delta / 10)} গুণ।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · শ্রবণযন্ত্র ও শব্দের তীব্রতা',
        })
      );
    });
  });

  // 5. Daily Basal Metabolic Rate (BMR) & Metabolic Heat Grid (8 weights × 5 hours × 2 = 80 MCQs)
  const bmrWeights = [45, 50, 55, 60, 65, 70, 75, 80];
  const hoursList = [6, 8, 10, 12, 24];
  bmrWeights.forEach((wt) => {
    hoursList.forEach((hr) => {
      const maleBmr = wt * hr * 1.0;
      const femBmr = Number((wt * hr * 0.9).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch3_digestion',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'board',
          question: `প্রতি কেজি দৈহিক ভরে প্রতি ঘণ্টায় ১.০ kcal ব্যয় ধরা হলে ${toBnDigits(wt)} kg ওজনের একজন প্রাপ্তবয়স্ক পুরুষের পূর্ণ বিশ্রামকালে ${toBnDigits(hr)} ঘণ্টায় মৌল বিপাকীয় শক্তি (BMR) কত kcal হবে?`,
          correct: `${toBnDigits(maleBmr)} kcal`,
          distractors: distinctNums(maleBmr, [femBmr, maleBmr + 120, maleBmr * 1.5, Math.round(maleBmr * 0.7)], (v) => `${toBnDigits(Math.round(v))} kcal`, 30),
          explanation: `পুরুষের BMR ≈ ১.০ × ${toBnDigits(wt)} × ${toBnDigits(hr)} = ${toBnDigits(maleBmr)} kcal।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · মৌল বিপাকীয় হার (BMR)',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch3_digestion',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'dental',
          question: `মহিলাদের গড় মৌল বিপাকীয় হার ০.৯ kcal/kg/hr হলে ${toBnDigits(wt)} kg ওজনের একজন নারীর ${toBnDigits(hr)} ঘণ্টা বিশ্রামে কত kcal শক্তি ব্যয় হয়?`,
          correct: `${fmtNum(femBmr, 1)} kcal`,
          distractors: distinctNums(femBmr, [maleBmr, femBmr + 100, femBmr * 0.8, femBmr + 55], (v) => `${fmtNum(v, 1)} kcal`, 25),
          explanation: `নারীর BMR ≈ ০.৯ × ${toBnDigits(wt)} × ${toBnDigits(hr)} = ${fmtNum(femBmr, 1)} kcal।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · খাদ্য ও বিপাক',
        })
      );
    });
  });

  // 6. Comprehensive Comparative Zoology & Human Pathophysiology Deep 5-Angle Matrix (140 entries × 5 angles = 700 MCQs)
  const deepBio2: {
    subject: string;
    ch: Bio2Ch;
    locOrClass: string;
    mechanism: string;
    clinicalOrUnique: string;
    contrast: string;
  }[] = [
    // Hydra (10)
    { subject: 'হাইড্রার পেনিট্র্যান্ট (স্টিনোটিল) নেমাটোসিস্ট', ch: 'bio2_ch2_animal_id', locOrClass: 'নিডোসাইট কোষের ভেতরের সর্ববৃহৎ ও মারাত্মক দংশক অঙ্গাণু', mechanism: 'হিপনোটক্সিন (ফেনল+প্রোটিন) ইনজেক্ট করে শিকার অবশ করে', clinicalOrUnique: 'নলের বাট চওড়া ও গোড়ায় ৩টি বড় কাঁটা (বার্ব) ও সর্পিল বার্বিউল থাকে', contrast: 'ভলভেন্ট প্যাঁচিয়ে ধরে ও গ্লুটিন্যান্ট আঠা দিয়ে আঁকড়ে রাখে' },
    { subject: 'হাইড্রার ইন্টারস্টিশিয়াল কোষ', ch: 'bio2_ch2_animal_id', locOrClass: 'এপিডার্মিসের পেশি-আবরণী কোষগুলোর ফাঁকে ফাঁকে গুচ্ছাকারে', mechanism: 'হাইড্রার দেহের যেকোনো ক্ষয়ক্ষতি পূরণ ও যেকোনো কোষে রূপান্তর (টোটিপোটেন্ট)', clinicalOrUnique: 'প্রতি ৪৫ দিনে দেহের পুরোনো কোষ প্রতিস্থাপন ও মুকুল-জনন কোষ তৈরি করে', contrast: 'পুনরুৎপত্তি (Regeneration) ক্ষমতার মূল চাবিকাঠি হিসেবে আব্রাহাম ট্রেম্বলের গবেষণায় খ্যাত' },
    { subject: 'হাইড্রার মেসোগ্লিয়া (Mesoglea)', ch: 'bio2_ch2_animal_id', locOrClass: 'এপিডার্মিস ও গ্যাস্ট্রোডার্মিসের মধ্যবর্তী অকোষীয় জেলির মতো স্তর', mechanism: 'নমনীয় অন্তঃকঙ্কাল হিসেবে দেহকে আকার দেয় ও পুষ্টি-বর্জ্য ব্যাপনে সাহায্য করে', clinicalOrUnique: 'স্নায়ুকোষের প্রবর্ধন ছাড়া নিজস্ব কোনো কোষ এতে থাকে না (~০.১ µm)', contrast: 'প্রবাল বা জেলিফিশের মোটা মেসোগ্লিয়ার বিপরীতে হাইড্রায় অত্যন্ত পাতলা' },
    { subject: 'হাইড্রার মিথোজীবিতা (Hydra viridissima ও Zoochlorella)', ch: 'bio2_ch2_animal_id', locOrClass: 'সবুজ হাইড্রার গ্যাস্ট্রোডার্মিসের পেশি-আবরণী কোষের সাইটোপ্লাজমে', mechanism: 'শৈবাল সালোকসংশ্লেষণে O₂ ও শর্করা দেয় এবং হাইড্রার বিপাকীয় CO₂-N₂ পায়', clinicalOrUnique: 'উভয় জীব পারস্পরিক উপকৃত হওয়ায় এটি প্রকৃত মিউচুয়ালিজম', contrast: 'পরজীবিতা নয় যেখানে কেবল একটি জীব ক্ষতিগ্রস্ত হয়' },
    { subject: 'হাইড্রার লুপিং বনাম সমারসল্টিং চলন', ch: 'bio2_ch2_animal_id', locOrClass: 'যথাক্রমে জোঁকের মতো শুঁয়োপোকা চলন ও দ্রুত ডিগবাজি চলন', mechanism: 'পেশি-আবরণী কোষের সংকোচন-প্রসারণ ও গ্লুটিন্যান্ট নেমাটোসিস্টের সাহায্যে', clinicalOrUnique: 'সমারসল্টিংয়ে একবার মুখতল ও একবার পাদতল মাটিতে রেখে দ্রুত এগোয়', contrast: 'লুপিং-এ পাদতল সর্বদা মাটিতে টেনে কাছে আনা হয়, মুখতল উল্টে স্থায়ী ভর দেয় না' },
    // Grasshopper (8)
    { subject: 'ঘাসফড়িংয়ের ম্যান্ডিবল ও ম্যাক্সিলা (চর্বণ উপযোগী মুখোপাঙ্গ)', ch: 'bio2_ch2_animal_id', locOrClass: 'মস্তকের অঙ্কীয় দিকে অবস্থিত জোড়াভিত্তিক উপাঙ্গ', mechanism: 'খাঁজকাটা করাত-দাঁতযুক্ত ম্যান্ডিবল পাশাপাশি চালিয়ে শক্ত ঘাস কেটে চিবানো', clinicalOrUnique: 'ম্যাক্সিলারি পাল্প ও ল্যাবিয়াম খাবার ধরে মুখে ঢোকায় ও স্বাদ নেয়', contrast: 'মশার শোষক বা প্রজাপতির সাইফনিং মুখোপাঙ্গ থেকে সম্পূর্ণ ভিন্ন' },
    { subject: 'ঘাসফড়িংয়ের ওমাটিডিয়াম ও সুপারপজিশন প্রতিবিম্ব', ch: 'bio2_ch2_animal_id', locOrClass: 'পুঞ্জাক্ষির একক হিসেবে প্রায় ২,০০০টি ওমাটিডিয়াম থাকে', mechanism: 'মৃদু আলোয় আইরিস ও রেটিনাল পিগমেন্ট সংকুচিত হয়ে প্রতিবিম্বগুলো মিলিত ঝাপসা ছবি তোলে', clinicalOrUnique: 'উজ্জ্বল দিনের আলোয় অপোজিশন (মোজাইক) প্রতিবিম্ব তৈরি করে', contrast: 'মানুষের একক লেন্সযুক্ত ক্যামেরা চোখের চেয়ে নড়াচড়া শনাক্তে বহুগুণ সংবেদনশীল' },
    { subject: 'ঘাসফড়িংয়ের ম্যালপিজিয়ান নালিকা', ch: 'bio2_ch2_animal_id', locOrClass: 'মেসেন্টেরন (মধ্যপৌষ্টিকনালি) ও ইলিয়ামের (পশ্চাৎপৌষ্টিকনালি) সংযোগস্থলে ~১০০টি', mechanism: 'হিমোলিম্ফ থেকে পটাশিয়াম ইউরেট শুষে রেক্টামে ইউরিক অ্যাসিডের শুষ্ক কেলাস বানানো', clinicalOrUnique: 'মরু-স্থলজ জীবনে পানির সর্বোচ্চ সাশ্রয় (ইউরিকোটেলিক রেচন) নিশ্চিত করে', contrast: 'মানুষের নেফ্রন বা কেঁচোর নেফ্রিডিয়া থেকে সম্পূর্ণ ভিন্ন ধরনের রেচন অঙ্গ' },
    { subject: 'ঘাসফড়িংয়ের ট্রাকিয়াল শ্বসনতন্ত্র ও স্পাইরাকল', ch: 'bio2_ch2_animal_id', locOrClass: '১০ জোড়া শ্বাসরন্ধ্র (২ জোড়া বক্ষে ও ৮ জোড়া উদরে)', mechanism: 'ট্রাকিওল প্রান্তের রস সরাসরি টিস্যু কোষে O₂ পৌঁছে দেয় (রক্ত বা হিমোগ্লোবিন লাগে না)', clinicalOrUnique: 'হিমোলিম্ফে কোনো শ্বাসরঞ্জক না থাকায় তা বর্ণহীন ও কেবল খাদ্য-বর্জ্য বহন করে', contrast: 'টিনিডিয়া নামক কাইটিনের বলয় ট্রাকিয়াকে চুপসে যাওয়া থেকে রক্ষা করে' },
    { subject: 'ঘাসফড়িংয়ের অসম্পূর্ণ রূপান্তর (হেমিমেটাবোলাস মেটামরফোসিস)', ch: 'bio2_ch2_animal_id', locOrClass: 'ডিম → নিম্ফ (৫ বার খোলস মোচন / একডাইসিস) → পূর্ণাঙ্গ ইমাগো', mechanism: 'প্রোথোরাসিক গ্রন্থির একডাইসোন ও কর্পোরা অ্যাল্যাটার জুভেনাইল হরমোনে নিয়ন্ত্রিত', clinicalOrUnique: 'এতে পিউপা (Pupa) দশা অনুপস্থিত ও নিম্ফ দেখতে পূর্ণাঙ্গের ক্ষুদ্র সংস্করণের মতো', contrast: 'প্রজাপতি বা মৌমাছির সম্পূর্ণ রূপান্তরের (ডিম-লার্ভা-পিউপা-পূর্ণাঙ্গ) বিপরীত' },
    // Rohu Fish (7)
    { subject: 'রুই মাছের (Labeo rohita) ভেনাস হার্ট ও একক সংবহন', ch: 'bio2_ch2_animal_id', locOrClass: 'ফুলকার পেছনে পেরিকার্ডিয়াল গহ্বরে ২ প্রকোষ্ঠবিশিষ্ট (সাইনাস ভেনোসাস + অলিন্দ + নিলয় + বাল্বাস আর্টারিওসাস)', mechanism: 'হৃৎপিণ্ডের মধ্য দিয়ে সর্বদা কেবল CO₂ যুক্ত (অশুদ্ধ) রক্ত প্রবাহিত হয়ে ফুলকায় যায়', clinicalOrUnique: 'বাল্বাস আর্টারিওসাস ভেন্ট্রাল অ্যাওর্টার গোড়ায় স্থিতিস্থাপক চাপ সামঞ্জস্য করে', contrast: 'স্তন্যপায়ী বা পাখির ৪-প্রকোষ্ঠ দ্বিসংবহনের (Double circulation) বিপরীত' },
    { subject: 'রুই মাছের বায়ুথলি বা পটকা (Swim Bladder)', ch: 'bio2_ch2_animal_id', locOrClass: 'মেরুদণ্ডের নিচে ও পৌষ্টিকনালির ওপরে চকচকে রুপালি দ্বি-প্রকোষ্ঠীয় থলি', mechanism: 'রেটিয়া মিরাবিলিয়া (গ্যাস গ্রন্থি) O₂-N₂ নিয়ন্ত্রণ করে পানির গভীরতা অনুযায়ী প্লবতা রক্ষা করে', clinicalOrUnique: 'নিউম্যাটিক নালির মাধ্যমে অগ্রপ্রকোষ্ঠ গলবিলের সাথে যুক্ত (ফাইসোস্টোমাস)', contrast: 'ওয়েবেরিয়ান অসিকলের মাধ্যমে অন্তঃকর্ণে শব্দ কম্পন পৌঁছাতে সাহায্য করে' },
    { subject: 'রুই মাছের পার্শ্বরেখা সংবেদী তন্ত্র (Lateral Line System)', ch: 'bio2_ch2_animal_id', locOrClass: 'দেহের উভয় পাশে কানকো থেকে পুচ্ছ-পাখনা পর্যন্ত সারি বাঁধা ছিদ্রযুক্ত আঁশ', mechanism: 'নিউরোমাস্ট কোষ পানির নিম্ন-কম্পাঙ্কের তরঙ্গ, স্রোতের বেগ ও বাধা শনাক্ত করে', clinicalOrUnique: 'ঘোলা পানিতেও শিকার বা শত্রুর দূরত্ব নির্ভুলভাবে অনুধাবন করে', contrast: 'স্থলজ চতুষ্পদী প্রাণীতে বিলুপ্ত হয়ে অন্তঃকর্ণে সীমাবদ্ধ হয়েছে' },
    { subject: 'রুই মাছের কাউন্টার-কারেন্ট ফুলকা শ্বসন', ch: 'bio2_ch2_animal_id', locOrClass: 'অপ্যারকুলামের নিচে ৪ জোড়া ফুলকা আর্চে অবস্থিত ফুলকা ল্যামেলি', mechanism: 'পানি ও রক্ত বিপরীত দিকে প্রবাহিত হওয়ায় পানির প্রায় ৮০% দ্রবীভূত O₂ শোষিত হয়', clinicalOrUnique: 'সমমুখী প্রবাহে কখনো ৫০%-এর বেশি গ্যাস বিনিময় সম্ভব হতো না', contrast: 'অ্যামোনিওটেলিক প্রাণী হিসেবে অতিরিক্ত অ্যামোনিয়াও ফুলকা দিয়ে বের করে দেয়' },
    // Digestion & GI Physiology (15)
    { subject: 'পাকস্থলির প্যারাইটাল (অক্সিন্টিক) কোষ', ch: 'bio2_ch3_digestion', locOrClass: 'পাকস্থলির ফান্ডিক ও বডি গ্যাস্ট্রিক গ্রন্থিতে', mechanism: 'প্রবল HCl (pH ১.৫–২.০) এবং ভিটামিন B₁₂ শোষণের জন্য ক্যাসল ইন্ট্রিনসিক ফ্যাক্টর ক্ষরণ করে', clinicalOrUnique: 'এর অভাবে পার্নিসিয়াস অ্যানিমিয়া (মেগালোব্লাস্টিক রক্তাল্পতা) হয়', contrast: 'চিফ বা পেপটিক কোষ নিষ্ক্রিয় পেপসিনোজেন ক্ষরণ করে' },
    { subject: 'আর্জেন্টাফিন (G-কোষ) ও গ্যাস্ট্রিন হরমোন', ch: 'bio2_ch3_digestion', locOrClass: 'পাকস্থলির পাইলোরিক অ্যান্ট্রামের শ্লৈষ্মিক ঝিল্লিতে', mechanism: 'রক্তে প্রবাহিত হয়ে প্যারাইটাল কোষকে প্রচুর HCl ও গ্যাস্ট্রিক জুস ক্ষরণে উদ্দীপ্ত করে', clinicalOrUnique: 'জোলিঙ্গার-এলিসন সিনড্রোমে অতিরিক্ত গ্যাস্ট্রিনে তীব্র পেপটিক আলসার হয়', contrast: 'সিক্রেটিন ও GIP পাকস্থলির ক্ষরণ কমিয়ে বিপরীত কাজ করে' },
    { subject: 'সিক্রেটিন (বিশ্বের প্রথম আবিষ্কৃত হরমোন — বেলিস ও স্টার্লিং ১৯০২)', ch: 'bio2_ch3_digestion', locOrClass: 'ডিওডেনামের এস-কোষ (S-cells) থেকে অম্লীয় কাইম পৌঁছলে নিঃসৃত', mechanism: 'অগ্ন্যাশয়ের ডাক্ট কোষকে প্রচুর বাইকার্বনেট (HCO₃⁻) সমৃদ্ধ ক্ষারীয় রস ক্ষরণে উদ্দীপ্ত করে', clinicalOrUnique: 'ডিওডেনামে pH প্রশমিত করে প্যানক্রিয়াটিক এনজাইমগুলোকে ধ্বংস হওয়া থেকে বাঁচায়', contrast: 'কলেসিস্টোকাইনিন (CCK) মূলত এনজাইম ক্ষরণ ও পিত্তথলি সংকোচন করায়' },
    { subject: 'কলেসিস্টোকাইনিন (CCK-PZ)', ch: 'bio2_ch3_digestion', locOrClass: 'ডিওডেনাম ও জেজুনামের আই-কোষ (I-cells) থেকে চর্বি ও অ্যামিনো অ্যাসিডের উপস্থিতিতে', mechanism: 'পিত্তথলি সংকুচিত করে পিত্তরস বের করে, অডির স্ফিংটার শিথিল করে এবং অগ্ন্যাশয়ের এনজাইম ক্ষরণ ঘটায়', clinicalOrUnique: 'পিত্তপাথরি রোগীকে চর্বিযুক্ত খাবার খেলে CCK বেড়ে তীব্র ব্যথা হয়', contrast: 'এন্টারোগ্যাস্ট্রোন হিসেবে পাকস্থলি খালি হওয়ার গতি ধীর করে' },
    { subject: 'এন্টারোকাইনেজ (Enteropeptidase)', ch: 'bio2_ch3_digestion', locOrClass: 'ক্ষুদ্রান্ত্রের ডিওডেনাম মিউকোসার ব্রাশ-বর্ডার ঝিল্লি', mechanism: 'নিষ্ক্রিয় ট্রিপসিনোজেনকে সক্রিয় ট্রিপসিনে রূপান্তরিত করে (প্রোটিন পরিপাকের মাস্টার সুইচ)', clinicalOrUnique: 'এটি কোনো এনজাইমকে সরাসরি খাদ্য ভাঙতে দেয় না বরং অন্যান্য প্রোটিনেজ অ্যাক্টিভেট করে', contrast: 'ট্রিপসিন পরবর্তীতে কাইমোট্রিপসিনোজেন ও প্রোকার্বক্সিপেপটাইডেজ সক্রিয় করে' },
    { subject: 'অগ্ন্যাশয়ের α-অ্যামাইলেজ, লাইপেজ ও কোলাইপেজ', ch: 'bio2_ch3_digestion', locOrClass: 'অগ্ন্যাশয়ের অ্যাসিনার কোষ থেকে ক্ষরিত প্রধান এক্সোক্রাইন পরিপাক এনজাইম', mechanism: 'যথাক্রমে স্টার্চকে মল্টোজ এবং ইমালসিফায়েড চর্বিকে ফ্যাটি অ্যাসিড ও মনোগ্লিসারাইডে ভাঙা', clinicalOrUnique: 'অগ্ন্যাশয় প্রদাহে (Acute Pancreatitis) রক্তে অ্যামাইলেজ ও লাইপেজ বহুগুণ বাড়ে', contrast: 'পিত্তলবণ (সোডিয়াম গ্লাইকোকোলেট-টরোকোলেট) লাইপেজের জন্য পটভূমি ইমালসিফাই করে (এনজাইম নয়)' },
    { subject: 'ল্যাকটিয়াল (Lacteal) ও কাইলোমাইক্রন', ch: 'bio2_ch3_digestion', locOrClass: 'ক্ষুদ্রান্ত্রের প্রতিটি ভিলাসের কেন্দ্রে অবস্থিত লসিকানালি', mechanism: 'শোষিত ফ্যাটি অ্যাসিড ও কোলেস্টেরল প্রোটিনে মোড়া কাইলোমাইক্রন রূপে লসিকাপথে নেওয়া', clinicalOrUnique: 'চর্বি ও ফ্যাট-দ্রবণীয় ভিটামিন (A, D, E, K) হেপাটিক পোর্টাল শিরায় না গিয়ে থোরাসিক ডাক্টে যায়', contrast: 'গ্লুকোজ ও অ্যামিনো অ্যাসিড সরাসরি রক্তকৈশিক নালিতে প্রবেশ করে' },
    { subject: 'ব্রুনারের গ্রন্থি (Brunner’s Glands) ও ক্রিপ্টস অব লিবারকুন', ch: 'bio2_ch3_digestion', locOrClass: 'যথাক্রমে ডিওডেনামের সাবমিউকোসায় এবং ক্ষুদ্রান্ত্রের মিউকোসার ভাঁজে', mechanism: 'ক্ষারীয় মিউকাস ক্ষরণ করে HCl থেকে ডিওডেনাম বাঁচায় ও প্যানেথ কোষ থেকে লাইসোজাইম-ডিফেনসিন দেয়', clinicalOrUnique: 'ব্রুনার গ্রন্থির উপস্থিতি হিস্টোলজিতে ডিওডেনাম শনাক্তকরণের প্রধান চিহ্ন', contrast: 'পাকস্থলিতে নয় বরং কেবল ক্ষুদ্রান্ত্রের আদি অংশে পাওয়া যায়' },
    { subject: 'যকৃতের ডিঅ্যামিনেশন ও অরনিথিন (ইউরিয়া) চক্র', ch: 'bio2_ch3_digestion', locOrClass: 'হেপাটোসাইট কোষের মাইটোকন্ড্রিয়া ও সাইটোপ্লাজম জুড়ে (ক্রেবস-হেনসেলিট চক্র)', mechanism: 'বিষাক্ত অ্যামোনিয়া (NH₃) ও CO₂ কে কম বিষাক্ত পানিতে দ্রবণীয় ইউরিয়ায় রূপান্তর', clinicalOrUnique: 'লিভার ফেইলিওরে রক্তে অ্যামোনিয়া বেড়ে হেপাটিক এনকেফালোপ্যাথি ঘটে', contrast: 'কিডনি ইউরিয়া তৈরি করে না বরং যকৃতের তৈরি ইউরিয়া কেবল ফিল্টার করে' },
    { subject: 'বিলিরুবিন, স্টার্কোবিলিন ও ইউরোবিলিন', ch: 'bio2_ch3_digestion', locOrClass: 'প্লীহা ও যকৃতের ম্যাক্রোফেজে মৃত লোহিত কণিকার হিম ভেঙে সৃষ্ট', mechanism: 'পিত্তরসে মুক্ত হয়ে মলের বাদামি রঙ (স্টার্কোবিলিন) ও মূত্রের খড়বর্ণ (ইউরোবিলিন) তৈরি করে', clinicalOrUnique: 'পিত্তনালি বন্ধ বা হেপাটাইটিসে বিলিরুবিন বেড়ে (>২ mg/dL) জন্ডিস হয়', contrast: 'ক্লোরেসিস্টাস নয়—পিত্তরসে কোনো পরিপাককারী এনজাইম নেই, তবুও চর্বি হজমে অপরিহার্য' },
    // Blood & Coagulation (13)
    { subject: 'রক্ত তঞ্চনের ফ্যাক্টর I, II, IV ও VIII', ch: 'bio2_ch4_blood', locOrClass: 'যথাক্রমে ফাইব্রিনোজেন, প্রোথ্রম্বিন, ক্যালসিয়াম আয়ন (Ca²⁺) ও অ্যান্টি-হিমোফিলিক ফ্যাক্টর', mechanism: 'ক্ষতস্থানে থ্রম্বোপ্লাস্টিন ক্যাসকেড চালিয়ে অদ্রবণীয় ফাইব্রিন জালক তৈরি করা', clinicalOrUnique: 'ফ্যাক্টর VIII-এর অভাবে হিমোফিলিয়া-A ও IX (ক্রিসমাস ফ্যাক্টর)-এর অভাবে হিমোফিলিয়া-B হয়', contrast: 'রক্তে EDTA বা সাইট্রেট দিলে Ca²⁺ (ফ্যাক্টর IV) চেলেট হয়ে তঞ্চন থামে' },
    { subject: 'হেপারিন বনাম ওয়ারফারিন (কৌমারিন)', ch: 'bio2_ch4_blood', locOrClass: 'বেসোফিল-মাস্ট কোষ নিঃসৃত প্রাকৃতিক তঞ্চনরোধক বনাম মুখের অ্যান্টিকোয়াগুল্যান্ট ওষুধ', mechanism: 'হেপারিন অ্যান্টিথ্রম্বিন-III সক্রিয় করে; ওয়ারফারিন যকৃতে ভিটামিন-K নির্ভর ফ্যাক্টর (II, VII, IX, X) বাধা দেয়', clinicalOrUnique: 'রক্তনালির ভেতরে স্বাভাবিক রক্ত জমাট বাঁধতে না দেওয়ার প্রধান প্রহরী হেপারিন', contrast: 'অ্যাসপিরিন অণুচক্রিকার (Platelet) অ্যাগ্রিগেশন ঠেকায়, জমাট ফ্যাক্টর নয়' },
    { subject: 'ভ্রূণীয় এরিথ্রোব্লাস্টোসিস ফিটালিস (Rh অসংগতি)', ch: 'bio2_ch4_blood', locOrClass: 'Rh⁻ মায়ের গর্ভে Rh⁺ বাবা থেকে পাওয়া দ্বিতীয় Rh⁺ সন্তানের ক্ষেত্রে', mechanism: 'প্রথম প্রসবের সময় মায়ের রক্তে তৈরি অ্যান্টি-D IgG অ্যান্টিবডি প্লাসেন্টা ভেদ করে ভ্রূণের RBC ভাঙে', clinicalOrUnique: 'প্রসবের ৭২ ঘণ্টার মধ্যে মাকে RhoGAM (অ্যান্টি-D) দিলে ১০০% প্রতিরোধ হয়', contrast: 'ABO অসংগতি সাধারণত মৃদু কারণ অ্যান্টি-A/B প্রধানত বড় IgM যা প্লাসেন্টা পেরোয় না' },
    { subject: 'বোম্বে ফেনোটাইপ (hh রক্তের গ্রুপ)', ch: 'bio2_ch4_blood', locOrClass: '১৯৫২ সালে ড. ওয়াই. এম. ভেন্দে কর্তৃক মুম্বাইয়ে আবিষ্কৃত বিরল রক্ত গ্রুপ', mechanism: 'H-অ্যান্টিজেন (FUT1 জিন) অনুপস্থিত থাকায় A বা B জিন থাকলেও রক্ত O গ্রুপের মতো আচরণ করে', clinicalOrUnique: 'কেবল অপর একজন বোম্বে (hh) দাতার রক্তই এরা গ্রহণ করতে পারে, সাধারণ O গ্রুপও নয়', contrast: 'সাধারণ O গ্রুপে H-অ্যান্টিজেন থাকে কিন্তু বোম্বে গ্রুপের সিরামে অ্যান্টি-H থাকে' },
    { subject: 'ফ্র্যাংক-স্টার্লিং হৃৎসূত্র (Frank-Starling Law)', ch: 'bio2_ch4_blood', locOrClass: 'বাম ও ডান নিলয়ের মায়োকার্ডিয়াল তন্তুর দৈর্ঘ্য-টান সম্পর্ক', mechanism: 'শিরা দিয়ে যত বেশি রক্ত নিলয়ে ফিরবে (Preload / EDV), পেশি প্রসারিত হয়ে তত বেশি স্ট্রোক ভলিউমে রক্ত পাম্প করবে', clinicalOrUnique: 'সর্বদা ডান ও বাম নিলয়ের আউটপুট সমান রাখতে এবং ব্যায়ামে হার্ট রেসপন্স দিতে কাজ করে', contrast: 'হৃৎপেশির অতিরিক্ত প্রসারণে (Heart Failure) এই সূত্রের কার্যকারিতা কমে যায়' },
    { subject: 'SA নোড, AV নোড ও পার্কিনজি তন্তু (গতি ও বিরতি)', ch: 'bio2_ch4_blood', locOrClass: 'হৃৎপিণ্ডের বিশেষায়িত মায়োজেনিক পরিবহন তন্ত্র', mechanism: 'SA নোড (~৭৫/মিনিট পেসমেকার) → AV নোড (০.১ সেকেন্ড বিলম্ব) → বান্ডল অব হিজ → পার্কিনজি তন্তু (~৪ m/s)', clinicalOrUnique: 'AV নোডের ০.১s বিলম্ব অলিন্দ থেকে নিলয়ে সম্পূর্ণ রক্ত ভরে যাওয়ার সুযোগ দেয়', contrast: 'রোগে SA নোড নষ্ট হলে AV নোড (~৪৫–৫০/মিনিট) ব্যাকআপ পেসমেকার হয়' },
    { subject: 'ইসিজি (ECG)-এর P, QRS, T তরঙ্গ ও PR/ST অংশ', ch: 'bio2_ch4_blood', locOrClass: 'আইন্থোভেন আবিষ্কৃত ১২-লিড ইলেকট্রোকার্ডিওগ্রাম গ্রাফ', mechanism: 'P = অলিন্দের ডিপোলারাইজেশন, QRS = নিলয়ের ডিপোলারাইজেশন, T = নিলয়ের রিপোলারাইজেশন', clinicalOrUnique: 'ST এলিভেশন বা কিউ-তরঙ্গ তীব্র মায়োকার্ডিয়াল ইনফার্কশন (হার্ট অ্যাটাক) নির্দেশ করে', contrast: 'অলিন্দের রিপোলারাইজেশন বড় QRS কমপ্লেক্সের আড়ালে চাপা পড়ে যায়' },
    { subject: 'প্রথম ও দ্বিতীয় হৃৎশব্দ (Lubb vs Dupp)', ch: 'bio2_ch4_blood', locOrClass: 'বুকের বাম পাশে স্টেথোস্কোপে শ্রুত স্বাভাবিক হৃদস্পন্দনের শব্দ', mechanism: 'যথাক্রমে নিলয় সিস্টোলের শুরুতে AV (ট্রাই/বাইকাসপিড) এবং ডায়াস্টোলের শুরুতে সেমিলুনার কপাটিকা বন্ধ হওয়া', clinicalOrUnique: 'কপাটিকা ছিদ্র বা সরু হলে অস্বাভাবিক শোঁ-শোঁ শব্দ বা হার্ট মার্মার (Murmur) শোনা যায়', contrast: 'তৃতীয় বা চতুর্থ হৃৎশব্দ স্বাভাবিক প্রাপ্তবয়স্কে সাধারণত শোনা যায় না' },
    { subject: 'অ্যাথেরোস্ক্লেরোসিস বনাম অ্যাঞ্জাইনা পেকটোরিস ও MI', ch: 'bio2_ch4_blood', locOrClass: 'করোনারি ধমনির এন্ডোথেলিয়ামে কোলেস্টেরল প্লাক ও হৃৎপেশিতে অক্সিজেন ঘাটতি', mechanism: 'হৃৎপেশিতে অস্থায়ী অক্সিজেন অভাব (ইস্কেমিয়া) থেকে বুকে ব্যথা অ্যাঞ্জাইনা; স্থায়ী কোষমৃত্যু হার্ট অ্যাটাক', clinicalOrUnique: 'ট্রপোনিন-I রক্ত পরীক্ষা হার্ট অ্যাটাক নিশ্চিতকরণের গোল্ড স্ট্যান্ডার্ড মার্কার', contrast: 'নাইট্রোগ্লিসারিন শিরাপ্রসারণ করে অ্যাঞ্জাইনায় তাৎক্ষণিক ব্যথা কমায়' },
    { subject: 'ক্যারোটিড সাইনাস ও অ্যাট্রিয়াল ন্যাট্রিইউরেটিক পেপটাইড (ANP)', ch: 'bio2_ch4_blood', locOrClass: 'অন্তঃস্থ ক্যারোটিড ধমনির প্রান্তের ব্যারোরিসেপ্টর ও ডান অলিন্দের প্রাচীর', mechanism: 'রক্তচাপ বাড়লে ব্যারোরিসেপ্টর ভেগাস স্নায়ু দিয়ে হৃদস্পন্দন কমায় ও ANP বৃক্ক দিয়ে Na⁺-পানি বের করে দেয়', clinicalOrUnique: 'শরীরের হাইপারটেনশন ও অতিরিক্ত রক্ত-আয়তন তাৎক্ষণিক প্রশমনকারী প্রতিরক্ষাব্যবস্থা', contrast: 'রেনিন-অ্যাঞ্জিওটেনসিন (RAAS)-এর সম্পূর্ণ বিপরীতভাবে কাজ করে' },
    // Endocrine Disorders (16)
    { subject: 'অ্যাক্রোমেগালি বনাম জাইগ্যান্টিজম (পিটুইটারি গ্রোথ হরমোন আধিক্য)', ch: 'bio2_ch8_coordination', locOrClass: 'অগ্র পিটুইটারির সোমাটোট্রপ অ্যাডেনোমা থেকে অতিরিক্ত GH নিঃসরণ', mechanism: 'এপিফাইসিয়াল প্লেট বন্ধ হওয়ার আগে জাইগ্যান্টিজম (লম্বা) ও বন্ধের পরে অ্যাক্রোমেগালি (চোয়াল-হাত-পা মোটা)', clinicalOrUnique: 'বয়ঃসন্ধির আগে GH অভাবে পিটুইটারি বামনত্ব (সমানুপাতিক মস্তিষ্ক-স্বাভাবিক ডোয়ার্ফ) হয়', contrast: 'থাইরয়েড ডোয়ার্ফিজম (ক্রেটিনিজম)-এ বুদ্ধিবৃত্তিক প্রতিবন্ধিতা ও অসমানুপাতিক দেহ থাকে' },
    { subject: 'ডায়াবেটিস ইনসিপিডাস বনাম ডায়াবেটিস মেলিটাস', ch: 'bio2_ch8_coordination', locOrClass: 'যথাক্রমে পশ্চাৎ পিটুইটারি ADH (ভ্যাসোপ্রেসিন) ঘাটতি এবং অগ্ন্যাশয় ইনসুলিন ঘাটতি', mechanism: 'ডায়াবেটিস ইনসিপিডাসে গ্লুকোজ স্বাভাবিক কিন্তু পাতলা পানির মতো বিপুল মূত্র (১০–২০ L/দিন) বের হয়', clinicalOrUnique: 'উভয়েই পলিউরিয়া (ঘন ঘন মূত্র) ও পলিডিপসিয়া (প্রবল তৃষ্ণা) দেখা যায়', contrast: 'মেলিটাসে মূত্রে গ্লুকোজ (গ্লাইকোসুরিয়া) থাকে, ইনসিপিডাসে থাকে না' },
    { subject: 'গ্রেভস রোগ (Graves’ Disease — হাইপারথাইরয়েডিজম)', ch: 'bio2_ch8_coordination', locOrClass: 'থাইরয়েড TSH রিসেপ্টরের বিরুদ্ধে তৈরি অটোঅ্যান্টিবডিজনিত থাইরয়েড অতি-সক্রিয়তা', mechanism: 'হৃৎস্পন্দন দ্রুত (ট্যাকিকার্ডিয়া), ওজন হ্রাস, অসহিষ্ণু গরম ও বিস্ফোরিত চোখ (এক্সঅফথ্যালমোস)', clinicalOrUnique: 'রক্তে T₃/T₄ উচ্চ এবং নেগেটিভ ফিডব্যাকের কারণে TSH খুব কম থাকে', contrast: 'হাসিমোটো থাইরয়েডাইটিস হলো অটোইমিউন হাইপোথাইরয়েডিজম' },
    { subject: 'ক্রেটিনিজম ও মিক্সিডেমা (হাইপোথাইরয়েডিজম)', ch: 'bio2_ch8_coordination', locOrClass: 'যথাক্রমে ভ্রূণ/শৈশবকালে এবং প্রাপ্তবয়স্ক অবস্থায় থাইরক্সিনের মারাত্মক অভাব', mechanism: 'ক্রেটিনিজমে স্থায়ী মানসিক প্রতিবন্ধিতা, খর্বাকৃতি ও বধিরতা; মিক্সিডেমায় মুখ-ত্বক ফোলা ও শ্লথ বিপাক', clinicalOrUnique: 'আয়োডিনযুক্ত লবণ খাওয়ালে গর্ভকালীন ক্রেটিনিজম সম্পূর্ণ প্রতিরোধ করা যায়', contrast: 'সহজ গলগণ্ড (Simple Goiter)-এ আয়োডিনের অভাবে কেবল গ্রন্থি ফোলে, হরমোন মোটামুটি স্বাভাবিক থাকে' },
    { subject: 'প্যারাথাইরয়েড টিটানি (হাইপোক্যালসেমিক টিটানি)', ch: 'bio2_ch8_coordination', locOrClass: 'প্যারাথাইরয়েড গ্রন্থি অপসারণ বা প্যারাথরমোন (PTH) অভাবে রক্তে Ca²⁺ হ্রাস', mechanism: 'বহিঃকোষীয় Ca²⁺ কমে গেলে স্নায়ু ও পেশির সোডিয়াম চ্যানেল অতি-উত্তেজিত হয়ে খিঁচুনি তৈরি করে', clinicalOrUnique: 'হাতের খিঁচুনি (কার্পোপেডাল স্প্যাজম) ও ল্যারিঞ্জিয়াল স্প্যাজমে শ্বাসরোধ হতে পারে', contrast: 'থাইরয়েডের প্যারাফলিকুলার কোষের ক্যালসিটোনিন রক্তে Ca²⁺ কমায় (PTH-এর বিপরীত)' },
    { subject: 'কুশিং সিনড্রোম বনাম অ্যাডিসন রোগ (অ্যাড্রেনাল কর্টেক্স)', ch: 'bio2_ch8_coordination', locOrClass: 'যথাক্রমে জোনা ফ্যাসিকুলাটার অতিরিক্ত কর্টিসল ও সমগ্র কর্টেক্সের হরমোন (অ্যালডোস্টেরন-কর্টিসল) ঘাটতি', mechanism: 'কুশিংয়ে মুন ফেস-স্থূলতা-উচ্চরক্তচাপ; অ্যাডিসনে ত্বকে ব্রোঞ্জ রঞ্জকতা ও মারাত্মক হাইপোটেনশন', clinicalOrUnique: 'অ্যাডিসন রোগে ACTH বেড়ে যাওয়ায় মেলানিন-উদ্দীপক প্রভাবে মুখ ও হাতের রেখা কালো হয়', contrast: 'অ্যাড্রেনাল মেডুলার অ্যাড্রেনালিন টিউমারকে ফিওক্রোমোসাইটোমা বলে' },
    { subject: 'মেলাটোনিন ও সার্কাডিয়ান রিদম (পিনিয়াল গ্রন্থি)', ch: 'bio2_ch8_coordination', locOrClass: 'এপিথ্যালামাসের পৃষ্ঠীয় অংশে অবস্থিত মটরদানা আকৃতির পিনিয়াল গ্রন্থি', mechanism: 'অন্ধকারে সেরোটোনিন থেকে মেলাটোনিন নিঃসরণ বেড়ে ঘুম-জাগরণ (২৪ ঘণ্টা) চক্র নিয়ন্ত্রণ করে', clinicalOrUnique: 'রেটিনার আলোক-সংবেদ থেকে সুপ্রাকিয়াজম্যাটিক নিউক্লিয়াস (SCN) পিনিয়ালকে নিয়ন্ত্রণ করে', contrast: 'নগ্ন চোখের আলো বা মোবাইল নীল আলো মেলাটোনিন নিঃসরণ দমন করে' },
    { subject: 'হাইপোথ্যালামাস — "হরমোন ও স্বয়ংক্রিয় স্নায়ুতন্ত্রের সর্বোচ্চ কেন্দ্র"', ch: 'bio2_ch8_coordination', locOrClass: 'ডায়েনসেফালনের অঙ্কীয় তলে পিটুইটারির ঠিক ওপরে', mechanism: 'ক্ষুধা, তৃষ্ণা, দেহতাপ (থার্মোস্ট্যাট), আবেগ ও রিলিজিং হরমোনের (GnRH, TRH, CRH) মাধ্যমে পিটুইটারি চালনা', clinicalOrUnique: 'সুপ্রাঅপটিক নিউক্লিয়াস ADH ও প্যারাভেন্ট্রিকুলার নিউক্লিয়াস অক্সিটোসিন সংশ্লেষ করে', contrast: 'পশ্চাৎ পিটুইটারি হরমোন তৈরি করে না, কেবল হাইপোথ্যালামাসের অ্যাক্সন দিয়ে জমা রেখে ছাড়ে' },
    // Immunity & Genetics & Cranial Nerves (30+)
    { subject: 'IgG অ্যান্টিবডি বনাম IgA ও IgE', ch: 'bio2_ch10_immunity', locOrClass: 'রক্তরসে সর্বাধিক (~৭৫–৮০%) মনোজাতীয় অ্যান্টিবডি বনাম যথাক্রমে মিউকোসা ও অ্যালার্জি মাধ্যম', mechanism: 'একমাত্র IgG অমরা (Placenta) অতিক্রম করে নবজাতককে প্যাসিভ ইমিউনিটি দেয়; IgA মায়ের শালদুধে থাকে', clinicalOrUnique: 'IgE মাস্ট কোষে বসে হিস্টামিন ছেড়ে হাঁপানি ও অ্যানাফাইলাক্সিস ঘটায়; IgM বৃহত্তম পেন্টামার', contrast: 'ভ্রূণে সর্বপ্রথম উৎপন্ন অ্যান্টিবডি IgM এবং প্রাথমিক সংক্রমণে প্রথম বাড়ে' },
    { subject: 'অ্যান্টিবডি-নির্ভর B-লিম্ফোসাইট বনাম কোষ-ভিত্তিক T-লিম্ফোসাইট', ch: 'bio2_ch10_immunity', locOrClass: 'যথাক্রমে অস্থিমজ্জায় (Bone Marrow) ও থাইমাস গ্রন্থিতে পরিপক্ব', mechanism: 'B-কোষ প্লাজমা কোষ হয়ে অ্যান্টিবডি ছাড়ে (হিউমোরাল); CD8+ T-কোষ পারফোরিন দিয়ে আক্রান্ত কোষ ধ্বংস করে', clinicalOrUnique: 'CD4+ হেল্পার T-কোষ উভয় প্রতিরক্ষা বাহিনীর "জেনারেল" (HIV এই কোষ নষ্ট করে)', contrast: 'ন্যাচারাল কিলার (NK) কোষ সহজাত প্রতিরক্ষার অংশ হয়ে MHC-I হীন টিউমার ধ্বংস করে' },
    { subject: 'টিকা: লাইভ অ্যাটেনুয়েটেড (BCG, OPV) বনাম টক্সয়েড (TT)', ch: 'bio2_ch10_immunity', locOrClass: 'যথাক্রমে দুর্বলকৃত জীবন্ত জীবাণু ও নিষ্ক্রিয়কৃত ব্যাকটেরিয়াল বিষ', mechanism: 'মেমোরি B ও T-কোষ তৈরি করে দীর্ঘস্থায়ী সক্রিয় অর্জিত প্রতিরক্ষা (Active Acquired Immunity) গড়ে', clinicalOrUnique: 'অ্যান্টিভেনম বা রেবিস-ইমিউনোগ্লোবুলিন সরাসরি তৈরি অ্যান্টিবডি দেয় (কৃত্রিম নিষ্ক্রিয় প্রতিরক্ষা)', contrast: 'গর্ভাবস্থায় ও রোগপ্রতিরোধহীন রোগীতে লাইভ টিকা সাধারণত দেওয়া হয় না' },
    { subject: 'অলফ্যাক্টরি (I), অপটিক (II) ও ভেস্টিবুলোককলিয়ার (VIII) স্নায়ু', ch: 'bio2_ch8_coordination', locOrClass: 'মানবদেহের ১২ জোড়া করোটিক স্নায়ুর মধ্যে কেবল ৩টি বিশুদ্ধ সংবেদী (Sensory)', mechanism: 'যথাক্রমে নাসিকা থেকে ঘ্রাণ, রেটিনা থেকে দৃষ্টি এবং অন্তঃকর্ণ থেকে শ্রবণ ও ভারসাম্য মস্তিষ্কে নেয়', clinicalOrUnique: 'মেডিকেল ভর্তি পরীক্ষায় "১২৮" সংবেদী স্নায়ু কোড দিয়ে সহজে মনে রাখা যায়', contrast: 'III, IV, VI, XI, XII বিশুদ্ধ মোটর এবং V, VII, IX, X মিশ্র স্নায়ু' },
    { subject: 'ভেগাস স্নায়ু (X — প্যারাসিমপ্যাথেটিক দীর্ঘতম করোটিক স্নায়ু)', ch: 'bio2_ch8_coordination', locOrClass: 'মস্তিষ্কের মেডুলা থেকে বক্ষ ও উদর গহ্বর জুড়ে বিস্তৃত', mechanism: 'গলবিল-স্বরযন্ত্র থেকে হৃদপিণ্ডের গতি কমানো, ব্রঙ্কোকনস্ট্রিকশন ও অন্ত্রের পেরিস্ট্যালসিস বাড়ানো', clinicalOrUnique: 'অ্যাসেটাইলকোলিন নিঃসরণ করে দেহে "Rest and Digest" অবস্থা বজায় রাখে', contrast: 'কেবল মাথা-গলায় সীমাবদ্ধ না থাকায় এর নামকরণ (Vagus = পরিব্রাজক)' },
    { subject: 'ট্রাইজেমিনাল স্নায়ু (V — সবচেয়ে বড় মিশ্র করোটিক স্নায়ু)', ch: 'bio2_ch8_coordination', locOrClass: 'অপথ্যালমিক, ম্যাক্সিলারি ও ম্যান্ডিবুলার তিনটি শাখায় মুখমণ্ডলে বিস্তৃত', mechanism: 'মুখ-দাঁত-জিহ্বার অগ্র ২/৩ সাধারণ স্পর্শ-ব্যথা অনুভূতি ও চর্বণ পেশি (Mastication) পরিচালনা করা', clinicalOrUnique: 'এর তীব্র স্নায়বিক ব্যথাকে ট্রাইজেমিনাল নিউরালজিয়া বা টিক ডোলোরোক্স বলে', contrast: 'VII ফেসিয়াল স্নায়ু মুখের অভিব্যক্তি নিয়ন্ত্রণ করে (বেলস পলসিতে পক্ষাঘাত হয়)' },
    { subject: 'সার্কোমিয়ারের H-জোন, A-ব্যান্ড ও I-ব্যান্ড (স্লাইডিং ফিলামেন্ট তত্ত্ব)', ch: 'bio2_ch7_locomotion', locOrClass: 'দুটি Z-ডিস্কের মধ্যবর্তী অস্থিপেশির সংকোচনের মৌলিক একক', mechanism: 'মায়োসিন মাথার ATP ভেঙে অ্যাক্টিনের সাথে ক্রস-ব্রিজ গড়ে ভেতরে টেনে নেয়', clinicalOrUnique: 'সংকোচনকালে A-ব্যান্ডের (মায়োসিন) দৈর্ঘ্য অপরিবর্তিত থাকে, কিন্তু I-ব্যান্ড ও H-জোন ছোট হয়ে আসে', contrast: 'ক্যালসিয়াম (Ca²⁺) ট্রপোনিন-C তে যুক্ত হয়ে ট্রপোমায়োসিন সরিয়ে বাইন্ডিং সাইট খুলে দেয়' },
    { subject: 'রেনিন-অ্যাঞ্জিওটেনসিন-অ্যালডোস্টেরন সিস্টেম (RAAS)', ch: 'bio2_ch6_excretion', locOrClass: 'রক্তচাপ বা GFR কমে গেলে বৃক্কের জাক্সটাগ্লোমেরুলার (JG) কোষ থেকে সূচিত', mechanism: 'রেনিন → অ্যাঞ্জিওটেনসিন-II (তীব্র ধমনি সংকোচন) → অ্যাড্রেনাল থেকে অ্যালডোস্টেরন → DCT-তে Na⁺ ও পানি শোষণ', clinicalOrUnique: 'ACE-ইনহিবিটর ওষুধ অ্যাঞ্জিওটেনসিন-I থেকে II তৈরি ঠেকিয়ে উচ্চ রক্তচাপ কমায়', contrast: 'যকৃতে অ্যাঞ্জিওটেনসিনোজেন ও ফুসফুসের এন্ডোথেলিয়ামে ACE এনজাইম উৎপন্ন হয়' },
    { subject: 'হেনলির লুপের কাউন্টার-কারেন্ট মাল্টিপ্লায়ার', ch: 'bio2_ch6_excretion', locOrClass: 'জাক্সটামেডুলারি নেফ্রনের দীর্ঘ লুপ ও ভাসা রেক্টার সমন্বয়', mechanism: 'অবরোহী বাহু কেবল পানির জন্য এবং ঊর্ধ্বগামী পুরু বাহু সক্রিয় Na⁺-K⁺-2Cl⁻ পাম্পের জন্য ভেদ্য', clinicalOrUnique: 'রেনাল মেডুলায় ৩০০ থেকে ১,২০০ mOsm/L অসমোটিক গ্রেডিয়েন্ট তৈরি করে ঘন মূত্র বানায়', contrast: 'ADH উপস্থিতিতে সংগ্রহী নালিকা এই গ্রেডিয়েন্টের সাহায্যে প্রচুর পানি টেনে নেয়' },
    { subject: 'অ্যানিম্যাল ট্যাক্সোনমি: Cnidaria বনাম Ctenophora', ch: 'bio2_ch1_taxonomy', locOrClass: 'অরীয়-দ্বিস্তরী প্রবাল-জেলিফিশ বনাম দ্বি-অরীয় চিরুনি-জেলি', mechanism: 'নিডারিয়ায় দংশক নিডোসাইট; টিনোফোরায় ৮টি সিলিয়াময় কম্ব প্লেট ও আঠালো কোলোব্লাস্ট কোষ', clinicalOrUnique: 'টিনোফোরার প্রাণীতে বিখ্যাত বায়োলুমিনিসেন্স (জৈব দ্যুতি) দেখা যায়', contrast: 'টিনোফোরায় নিডোসাইট সম্পূর্ণ অনুপস্থিত ও যৌন জনন ছাড়া পলিপ-মেডুসা জনুঃক্রম নেই' },
    { subject: 'প্লাটিহেলমিনথেস (শিখাকোষ) বনাম অ্যানেলিডা (নেফ্রিডিয়া)', ch: 'bio2_ch1_taxonomy', locOrClass: 'অ্যাসিলোমেট চ্যাপ্টা কৃমি বনাম প্রকৃত সিলোমেট খণ্ডকায়িত কেঁচো-জোঁক', mechanism: 'প্লাটিহেলমিনথেসে ফ্লেম সেল (সোলেনোসাইট) অসমোরেগুলেশন করে; অ্যানেলিডায় মেটানেফ্রিডিয়া রক্ত-সিলোম ছাঁকে', clinicalOrUnique: 'অ্যানেলিডায় বদ্ধ রক্ত সংবহন ও বক্ষ-হৃৎপিণ্ড দেখা যায়, প্লাটিহেলমিনথেসে সংবহনতন্ত্র নেই', contrast: 'নেমাটোডার (গোলকৃমি) দেহগহ্বর সিউডোসিলোম এবং রেনেট কোষে রেচন সম্পন্ন হয়' },
    { subject: 'আর্থ্রোপোডা বনাম মোলাস্কা ও একাইনোডার্মাটা', ch: 'bio2_ch1_taxonomy', locOrClass: 'প্রাণিজগতের বৃহত্তম পর্ব বনাম দ্বিতীয় বৃহত্তম কোমলদেহী পর্ব বনাম কণ্টকত্বক সামুদ্রিক পর্ব', mechanism: 'আর্থ্রোপোডায় হিমোসিল ও ট্রাকিয়া/বুক-লাং; মোলাস্কায় ম্যান্টল-র‍্যাডুলা; একাইনোডার্মে পানি-সংবহন তন্ত্র (টিউব ফিট)', clinicalOrUnique: 'একাইনোডার্মে লার্ভা দ্বিপার্শ্বীয় কিন্তু পূর্ণাঙ্গ পঞ্চ-অরীয় প্রতিসম হয় ও রেচনতন্ত্র অনুপস্থিত', contrast: 'কোনো মিঠা পানির বা স্থলজ একাইনোডার্ম পৃথিবীতে নেই, শতভাগ সামুদ্রিক' },
    { subject: 'উভচর বনাম সরীসৃপ ও পক্ষী শ্রেণি (হৃৎপিণ্ড ও খুলি-কন্ডাইল)', ch: 'bio2_ch1_taxonomy', locOrClass: 'মেরুদণ্ডী কর্ডেটার স্থলজ বিবর্তন ধাপসমূহ', mechanism: 'উভচরে ৩ প্রকোষ্ঠ হৃৎপিণ্ড (একটি নিলয়); সরীসৃপে অসম্পূর্ণ বিভক্ত ৪-প্রকোষ্ঠ (কুমিরে পূর্ণ ৪); পাখিতে পূর্ণ ৪ ও কেবল ডান অ্যার্টিক আর্চ', clinicalOrUnique: 'পাখির হিমোগ্লোবিনযুক্ত RBC নিউক্লিয়াসযুক্ত, হাঁড় বায়ুপূর্ণ (নিউম্যাটিক) এবং ইউরিন ব্লাডার অনুপস্থিত (উটপাখি ব্যতিক্রম)', contrast: 'স্তন্যপায়ীতে ডাই-কন্ডাইলিক খুলি, মধ্যকর্ণে ৩টি অস্থি (MIS), ডায়াফ্রাম ও কেবল বাম অ্যার্টিক আর্চ থাকে' },
    { subject: 'মানবদেহের শুক্রাণু (Spermatozoon)-এর অ্যাক্রোজোম ও মধ্যখণ্ড', ch: 'bio2_ch9_reproduction', locOrClass: 'যথাক্রমে গলগি বডি থেকে সৃষ্ট শীর্ষটুপি এবং নেবেনকর্ন (সর্পিল মাইটোকন্ড্রিয়া)', mechanism: 'অ্যাক্রোজোমের হায়ালুরোনিডেজ ও অ্যাক্রোসিন ডিম্বাণুর করোনা রেডিয়েটা ও জোনা পেলুসিডা ভেদ করে', clinicalOrUnique: 'কর্টিক্যাল বিক্রিয়ায় জোনা পেলুসিডা শক্ত হয়ে পলিস্পার্মি (একাধিক শুক্রাণু প্রবেশ) রোধ করে', contrast: 'প্রোক্সিমাল সেন্ট্রিওল নিষিক্ত জাইগোটের প্রথম ক্লিভেজ স্পিন্ডল তৈরি করে' },
    { subject: 'কর্পাস লুটিয়াম ও হিউম্যান কোরিওনিক গোনাডোট্রপিন (hCG)', ch: 'bio2_ch9_reproduction', locOrClass: 'ডিম্বস্ফোটনের পর গ্রাফিয়ান ফলিকলের অবশিষ্ট অংশ ও ভ্রূণের ট্রফোব্লাস্ট স্তর', mechanism: 'নিষেক ঘটলে ট্রফোব্লাস্টের hCG প্রথম ৩ মাস কর্পাস লুটিয়ামকে বাঁচিয়ে প্রজেস্টেরন ক্ষরণ চালু রাখে', clinicalOrUnique: 'প্রেগন্যান্সি স্ট্রিপ পরীক্ষায় প্রস্রাবে এই hCG শনাক্ত করা হয়; ১২ সপ্তাহ পর প্লাসেন্টা দায়িত্ব নেয়', contrast: 'নিষেক না হলে ১৪ দিনের মাথায় কর্পাস অ্যালবিক্যান্সে পরিণত হয়ে ঋতুস্রাব শুরু হয়' },
    { subject: 'ক্লিভেজ, মরুলা, ব্লাস্টোসিস্ট ও ইমপ্ল্যান্টেশন সময়রেখা', ch: 'bio2_ch9_reproduction', locOrClass: 'ফ্যালোপিয়ান নালির অ্যাম্পুলা থেকে জরায়ুর এন্ডোমেট্রিয়াম পর্যন্ত ভ্রূণীয় যাত্রা', mechanism: 'নিষেকের ~৩–৪ দিনে ১৬-কোষী মরুলা এবং ~৬–৭ দিনের মাথায় ব্লাস্টোসিস্ট এন্ডোমেট্রিয়ামে প্রোথিত হয়', clinicalOrUnique: 'ব্লাস্টোসিস্টের ইনার সেল মাস (এমব্রায়োব্লাস্ট) থেকেই পূর্ণ মানবভ্রূণের ৩টি স্তর গঠিত হয়', contrast: 'ভ্রূণ জরায়ুর বাইরে ফ্যালোপিয়ান নালিতে প্রোথিত হলে প্রাণঘাতী এক্টোপিক প্রেগন্যান্সি হয়' },
    { subject: 'মেন্ডেলীয় ব্যতিক্রম: এপিস্ট্যাসিস (১২:৩:১ ও ৯:৭) বনাম পলিজেনিক ইনহেরিট্যান্স', ch: 'bio2_ch11_genetics', locOrClass: 'নন-অ্যালিলিক জিন মিথস্ক্রিয়া বনাম বহু-জিনের সংযোজনশীল প্রভাব', mechanism: 'এপিস্ট্যাসিসে এক লোকাসের জিন অন্য লোকাসের প্রকাশ ঢেকে দেয়; ডুপ্লিকেট রিসেসিভ (৯:৭) মিষ্টি মটরের ফুলের রঙ', clinicalOrUnique: 'মানুষের ত্বকের রঙ (মেলানিন), উচ্চতা ও বুদ্ধিমত্তা একাধিক জিনের সম্মিলিত পলিজেনিক বৈশিষ্ট্য (বক্ররেখা বেল-শেপড)', contrast: 'ক্লিওট্রপি (Pleiotropy)-তে উল্টোভাবে একটি জিন একাধিক বৈশিষ্ট্য প্রভাবিত করে (যেমন সিকল সেল অ্যানিমিয়া)' },
    { subject: 'ক্লাইনফেল্টার (৪৭, XXY), টার্নার (৪৫, X0) ও ডাউন সিনড্রোম (ট্রাইসোমি ২১)', ch: 'bio2_ch11_genetics', locOrClass: 'মায়োসিসে ক্রোমোজোম নন-ডিসজাংশনজনিত অ্যানিউপ্লয়েডি বংশগত ত্রুটি', mechanism: 'ক্লাইনফেল্টারে পুরুষে গাইনোকোমাস্টিয়া-বন্ধ্যাত্ব; টার্নারে খর্বাকৃতি-ওয়েবড নেক-বার বডি শূন্য; ডাউনে মঙ্গোলীয় মুখমণ্ডল', clinicalOrUnique: 'স্বাভাবিক নারীতে ১টি ও ক্লাইনফেল্টার পুরুষে ১টি বার বডি (নিষ্ক্রিয় X ক্রোমোজোম) দেখা যায়', contrast: 'ক্রাই-ডু-চ্যাট সিনড্রোম হলো ৫ নম্বর ক্রোমোজোমের ক্ষুদ্র বাহুর আংশিক বিলোপন (Deletion)' },
    { subject: 'হোমোলোগাস (সমসংস্থ) বনাম অ্যানালোগাস (সমবৃত্তীয়) অঙ্গ', ch: 'bio2_ch11_genetics', locOrClass: 'বিবর্তনিক তুলনামূলক অঙ্গসংস্থানের দুই মৌলিক প্রমাণ', mechanism: 'অভিন্ন পূর্বপুরুষ থেকে অভিসারী নয়—অপসারী বিবর্তনে (Divergent) সমসংস্থ অঙ্গ (মানুষের হাত, পাখির ডানা, তিমির ফ্লিপার)', clinicalOrUnique: 'ভিন্ন উৎপত্তি কিন্তু অভিসারী বিবর্তনে (Convergent) একই কাজের জন্য অ্যানালোগাস অঙ্গ (পতঙ্গ ও পাখির ডানা)', contrast: 'মানবদেহের অ্যাপেনডিক্স, কক্কিক্স ও আক্কেল দাঁত নিষ্ক্রিয় (Vestigial) অঙ্গের উদাহরণ' },
    { subject: 'মিথ বা অস্তিত্বের প্রমাণ: আর্কিওপ্টেরিক্স (Archaeopteryx lithographica)', ch: 'bio2_ch11_genetics', locOrClass: 'জুরাসিক যুগের জার্মানির সোলেনহোফেন চুনাপাথরে প্রাপ্ত প্রসিদ্ধ জীবাশ্ম', mechanism: 'সরীসৃপের মতো দাঁতযুক্ত চোয়াল-নখর-দীর্ঘ লেজের সাথে পাখির মতো পালক ও ফার্চুলা বিশিষ্ট ছিল', clinicalOrUnique: 'সরীসৃপ ও পক্ষী শ্রেণির মধ্যবর্তী বিবর্তনের অকাট্য সংযোগকারী মিসিং লিংক', contrast: 'প্লাটিপাস সরীসৃপ ও স্তন্যপায়ীর, আর পেরিপেটাস অ্যানেলিডা ও আর্থ্রোপোডার সংযোগকারী জীব' },
    { subject: 'প্রাণী আচরণ: ফিক্সড অ্যাকশন প্যাটার্ন (FAP) ও সাইন স্টিমুলাস', ch: 'bio2_ch12_behavior', locOrClass: 'নিকো টিনবার্জেনের বর্ণিত সহজাত জিনগত প্রোগ্রামকৃত প্রজাতি-নির্দিষ্ট আচরণ', mechanism: 'একবার নির্দিষ্ট সংকেত (Sign stimulus) দ্বারা শুরু হলে উদ্দীপক সরে গেলেও ক্রিয়া শেষ না হওয়া পর্যন্ত চলে', clinicalOrUnique: 'যেমন ধূসর রাজহাঁসের (Greylag goose) ডিম গড়িয়ে বাসায় আনার আচরণ বা থ্রি-স্পাইনড স্টিকলব্যাকের লাল পেট আক্রমণ', contrast: 'প্যাভলভের ঘণ্টার সাথে লালাক্ষরণ একটি অর্জিত বা শর্তাধীন প্রতিবর্ত (Conditioned Reflex)' },
    { subject: 'কনরাড লরেঞ্জের ইমপ্রিন্টিং (Imprinting) বনাম অভ্যাসায়ন (Habituation)', ch: 'bio2_ch12_behavior', locOrClass: 'অর্জিত ও সহজাত আচরণের সংবেদনশীল সংকটকালভিত্তিক (Critical period) ধাপ', mechanism: 'হাঁসের ছানা ডিম ফুটেই প্রথম চলমান বস্তুকে (লরেঞ্জকে) মা হিসেবে চিনে আজীবন অনুসরণ করে', clinicalOrUnique: 'অভ্যাসায়নে অকার্যকর বা ক্ষতিহীন বারবার উদ্দীপনার প্রতি সাড়া দেওয়া বন্ধ হয়ে শক্তি সাশ্রয় হয়', contrast: 'ইমপ্রিন্টিং একবার হয়ে গেলে সাধারণত অপরিবর্তনীয়, কিন্তু অভ্যাসায়ন সাময়িক ও দ্রুত শিক্ষণ' },
    { subject: 'মৌমাছির ওয়াগল ড্যান্স (Waggle Dance — কার্ল ভন ফ্রিচ ১৯৭৩ নোবেল)', ch: 'bio2_ch12_behavior', locOrClass: 'মৌচাকে শ্রমিক মৌমাছিদের খাদ্যের উৎসের দিক ও দূরত্ব সংকেতায়ন আচরণ', mechanism: 'খাদ্য >১০০ মিটার দূরে হলে ইংরেজি "৮" আকারের নাচের কোণ সূর্যের সাথে ও কম্পন-গতি দিয়ে দূরত্ব জানায়', clinicalOrUnique: 'রঙ-কম্পন দিয়ে সমগ্র উপনিবেশকে খাদ্য-অন্বেষণে সুশৃঙ্খল করে তোলে', contrast: 'খাদ্য ৫০ মিটারের মধ্যে হলে বৃত্তাকার "রাউন্ড ড্যান্স" প্রদর্শন করে' },
    { subject: 'ট্যাক্সিস বনাম রিফ্লেক্স ও মাইগ্রেশন', ch: 'bio2_ch12_behavior', locOrClass: 'উদ্দীপকের অভিমুখে বা বিপরীতে সমগ্র প্রাণীর দিকনির্দেশিত চলন', mechanism: 'যেমন শামুকের মাধ্যাকর্ষণবিরোধী জিওট্যাক্সিস, মথের ধনাত্মক ফটোট্যাক্সিস ও মাছের রিওট্যাক্সিস', clinicalOrUnique: 'পরিযায়ী পাখি পৃথিবীর চৌম্বকক্ষেত্র (ম্যাগনেটোট্যাক্সিস) ও নক্ষত্র দেখে হাজার মাইল উড়ে যায়', contrast: 'কিনেসিস (Kinesis) হলো দিকবিহীন কেবল চলনগতির হ্রাস-বৃদ্ধি (উডলাইস আর্দ্র স্থানে ধীর হওয়া)' },
    // Extra high-yield zoology comparisons to exceed 65 entries:
    { subject: 'রেনিন (Renin) বনাম রেনিন (Rennin / Chymosin)', ch: 'bio2_ch3_digestion', locOrClass: 'যথাক্রমে বৃক্কের জাক্সটাগ্লোমেরুলার হরমোন-এনজাইম ও শিশুর পাকস্থলির দুগ্ধ-দঞ্চনকারী এনজাইম', mechanism: 'কিডনির রেনিন রক্তচাপ নিয়ন্ত্রণ করে; পাকস্থলির রেনিন (Rennin) দুধের ক্যাসিনোজেনকে ক্যাসিনে জমাট বাঁধায়', clinicalOrUnique: 'উচ্চারণ একই হলেও দুটির উৎস ও কাজ সম্পূর্ণ আলাদা (মেডিকেল ভর্তির প্রিয় ফাঁদ)', contrast: 'প্রাপ্তবয়স্ক মানুষের পাকস্থলিতে রেনিন থাকে না, পেপসিন সেই কাজ করে' },
    { subject: 'বোর প্রভাব (Bohr Effect) বনাম হ্যালডেন প্রভাব (Haldane Effect)', ch: 'bio2_ch5_respiration', locOrClass: 'শ্বসনতন্ত্রের গ্যাস পরিবহনে CO₂-pH এবং O₂-র পারস্পরিক প্রভাবে হিমোগ্লোবিনের আসক্তি পরিবর্তন', mechanism: 'টিস্যুতে উচ্চ CO₂ ও কম pH-এ O₂ বিমুক্তি সহজতর হয় (বোর); ফুসফুসে উচ্চ O₂-তে CO₂ বিমুক্তি সহজতর হয় (হ্যালডেন)', clinicalOrUnique: 'যথাক্রমে টিস্যুতে অক্সিজেন পৌঁছে দিতে এবং ফুসফুসে CO₂ বের করে দিতে অপরিহার্য', contrast: 'বোর প্রভাবে অক্সিজেন-ডিসোসিয়েশন কার্ভ ডানদিকে সরে যায় (P₅₀ বাড়ে)' },
    { subject: 'ক্লোরাইড শিফট (হ্যামবার্গার ফেনোমেনন)', ch: 'bio2_ch5_respiration', locOrClass: 'টিস্যু কৈশিক নালিতে RBC ও প্লাজমার মধ্যবর্তী তড়িৎ-নিরপেক্ষ আয়ন বিনিময়', mechanism: 'RBC-তে কার্বনিক অ্যানহাইড্রেজ নির্মিত HCO₃⁻ বাইরে বের হয়ে এলে বৈদ্যুতিক সাম্য রাখতে Cl⁻ ভেতরে ঢোকে', clinicalOrUnique: 'শিরা-রক্তের RBC-তে Cl⁻ ঘনত্ব ধমনির তুলনায় সামান্য বেশি ও RBC-এর অভিস্রবণিক আয়তন বড় হয়', contrast: 'ফুসফুসে ঠিক বিপরীত "রিভার্স ক্লোরাইড শিফট" ঘটে CO₂ বের হওয়ার সময়' },
    { subject: 'প্যানক্রিয়াস (মিশ্র গ্রন্থি): α, β, δ এবং PP কোষ', ch: 'bio2_ch8_coordination', locOrClass: 'অগ্ন্যাশয়ের অন্তঃক্ষরা আইলেটস অব ল্যাঙ্গারহ্যান্স অঞ্চল (~১০ লাখ দ্বীপ)', mechanism: 'α গ্লুকাগন (রক্তে চিনি বাড়ায়), β ইনসুলিন (কমায়), δ সোমাটোস্ট্যাটিন (উভয়কে দমন করে)', clinicalOrUnique: 'সকল আইলেট কোষের প্রায় ৬৫–৭৫%-ই হলো ইনসুলিন ক্ষরণকারী বিটা (β) কোষ', contrast: 'প্যানক্রিয়াটিক অ্যাসিনাই বহিঃক্ষরা (৯৮% অংশ) যা নালির মাধ্যমে এনজাইম ক্ষরণ করে' },
    { subject: 'হৃৎচক্র ও রক্তচাপের সাইলেন্সিং: ব্যারন/করোটকফ শব্দ', ch: 'bio2_ch4_blood', locOrClass: 'স্ফিগমোম্যানোমিটার ও স্টেথোস্কোপ দিয়ে ব্রাকিয়াল ধমনিতে মাপা রক্তচাপ', mechanism: 'ট্যাপ-শব্দ প্রথম শোনা যাওয়া সিস্টোলিক চাপ (১২০ mmHg) এবং সম্পূর্ণ থেমে যাওয়া ডায়াস্টোলিক চাপ (৮০ mmHg)', clinicalOrUnique: 'পালস প্রেসার = সিস্টোলিক − ডায়াস্টোলিক (~৪০ mmHg) যা ধমনির স্থিতিস্থাপকতা নির্দেশ করে', contrast: 'পালস প্রেসার বাড়ে অ্যাথেরোস্ক্লেরোসিসে এবং কমে হাইপোভলিউমিক শকে' },
    { subject: 'অক্সিজেন হিমোগ্লোবিন ডিসোসিয়েশন কার্ভের ডান বনাম বাম সরণ', ch: 'bio2_ch5_respiration', locOrClass: 'PO₂-এর বিপরীতে Hb-O₂ সম্পৃক্ততার সিগময়েড বক্ররেখা', mechanism: 'তাপমাত্রা, pCO₂, H⁺ ও ২,৩-BPG বাড়লে বক্ররেখা ডানে সরে (টিস্যুতে বেশি O₂ ছাড়ে)', clinicalOrUnique: 'ভ্রূণীয় হিমোগ্লোবিন (HbF) ২,৩-BPG-তে কম সংবেদনশীল বলে বামদিকে সরে মায়ের থেকে সহজে O₂ টানে', contrast: 'কার্বন মনোক্সাইড (CO) হিমোগ্লোবিনের সাথে ২১০–২৪০ গুণ তীব্র আসক্তিতে যুক্ত হয়ে কার্বক্সিহিমোগ্লোবিন তৈরি করে' },
    { subject: 'হৃৎপেশি বনাম কঙ্কাল ও মসৃণ পেশির গঠনের তুলনা', ch: 'bio2_ch7_locomotion', locOrClass: 'তিন শ্রেণির মানব পেশিকলা', mechanism: 'কঙ্কাল পেশি বহু-নিউক্লিয়াস ও ডোরাযুক্ত ঐচ্ছিক; মসৃণ পেশি মাকু-আকৃতির অনৈচ্ছিক; হৃৎপেশি শাখান্বিত, ডোরাযুক্ত ও ইন্টারক্যালেটেড ডিস্কযুক্ত', clinicalOrUnique: 'ইন্টারক্যালেটেড ডিস্কের গ্যাপ জাংশন হৃৎপিণ্ডকে একক ফাংশনাল সিনসিটিয়াম হিসেবে স্পন্দিত করে', contrast: 'এক-নিউক্লিয়াসযুক্ত হয়েও হৃৎপেশিতে দ্রুত ছন্দময় সংকোচনের জন্য প্রচুর মাইটোকন্ড্রিয়া (~৩৫%) থাকে' },
    { subject: 'মানব করোটিকার অস্থি সংখ্যা (৮টি ক্রেনিয়াল + ১৪টি ফেসিয়াল)', ch: 'bio2_ch7_locomotion', locOrClass: 'অক্ষীয় কঙ্কালের মাথার খুলি অংশে অবস্থিত (হাইঅয়েড ও ৬ কর্ণাস্থিসহ ২৯টি)', mechanism: '৮টি কপাল-করোটিকা অস্থির মধ্যে প্যারাইটাল ও টেমপোরাল জোড়ায় এবং ফ্রন্টাল, অক্সিপিটাল, স্ফেনয়েড, এথময়েড একক', clinicalOrUnique: 'মুখমণ্ডলের ১৪টি অস্থির মধ্যে ম্যান্ডিবলই একমাত্র চলনশীল অস্থি এবং ভোমার-ম্যান্ডিবল বিজোড়', contrast: 'প্যারানাজাল সাইনাস থাকে ফ্রন্টাল, ম্যাক্সিলারি, স্ফেনয়েড ও এথময়েড — এই ৪ অস্থিতে' },
    { subject: 'মানব মেরুদণ্ড ও বক্ষপিঞ্জরের কশেরুকা-পর্শুকা বিন্যাস', ch: 'bio2_ch7_locomotion', locOrClass: 'শিশুতে ৩৩টি কিন্তু প্রাপ্তবয়স্কে একীভূত হয়ে ২৬টি অস্থিতে (C₇ T₁₂ L₅ S₁ Co₁)', mechanism: 'অ্যাটলাস (১ম সারভাইকাল) মস্তিষ্ককে ধরে রাখে ও অ্যাক্সিস-এর ওডন্টয়েড প্রসেসে মাথা ঘোরে', clinicalOrUnique: '১২ জোড়া পর্শুকার মধ্যে ১–৭ আসল, ৮–১০ নকল (৭ম কার্টিলেজে যুক্ত) এবং ১১–১২ ভাসমান পর্শুকা', contrast: 'বক্ষদেশীয় কশেরুকায় দীর্ঘ নিম্নমুখী স্পাইনাস প্রসেস ও পাঁজরের সাথে যুক্ত হওয়ার ডেমিফ্যাসেট থাকে' },
    { subject: 'অস্থিসন্ধির প্রকার: সাইনোভিয়াল, কার্টিলেজিনাস ও ফাইব্রাস', ch: 'bio2_ch7_locomotion', locOrClass: 'হাড়ের সংযোগস্থল (আর্থ্রোলজি)', mechanism: 'করোটিকার সুচার (ফাইব্রাস/অচল), পিউবিক সিম্ফাইসিস (কার্টিলেজিনাস/ঈষৎ চল), হাঁটু-কাঁধ-কনুই (সাইনোভিয়াল/সচল)', clinicalOrUnique: 'সাইনোভিয়াল মেমব্রেন নিঃসৃত হায়ালুরোনিক অ্যাসিডযুক্ত তরল ঘর্ষণ শূন্য করে ও তরুণাস্থিতে পুষ্টি জোগায়', contrast: 'অ্যান্টি-CCP বা রিউমাটয়েড ফ্যাক্টর সাইনোভিয়ামে প্রদাহ করে রিউমাটয়েড আর্থ্রাইটিস ঘটায়' },
    { subject: 'সেরেবেলাম, মেডুলা অবলংগাটা ও কর্পাস ক্যালোসাম', ch: 'bio2_ch8_coordination', locOrClass: 'মানব মস্তিষ্কের বিভিন্ন সংযোগ ও সমন্বয় কেন্দ্র', mechanism: 'সেরেবেলাম ঐচ্ছিক পেশির ভারসাম্য ও ভঙ্গিমা রাখে; মেডুলা শ্বাস-হৃৎস্পন্দন-রক্তচাপ চালায়; কর্পাস ক্যালোসাম দুই হেমিস্ফিয়ার জোড়ে', clinicalOrUnique: 'পশ্চাৎ মস্তিষ্কের মেডুলায় আঘাত লাগলে শ্বাস-হৃদযন্ত্র বন্ধ হয়ে তাৎক্ষণিক মৃত্যু ঘটে', contrast: 'মধ্যমস্তিষ্কের কর্পোরা কোয়াড্রিজেমিনা দৃশ্য-শ্রাব্য প্রতিবর্তে কাজ করে' },
    { subject: 'পোলারাইজেশন, ডিপোলারাইজেশন (-৭০ থেকে +৩০ mV) ও রিপোলারাইজেশন', ch: 'bio2_ch8_coordination', locOrClass: 'নিউরনের অ্যাক্সোলেমা ঝিল্লিজুড়ে অ্যাকশন পটেনশিয়াল প্রবাহ', mechanism: 'ভোল্টেজ-গেটেড Na⁺ খুলে দ্রুত Na⁺ প্রবেশে ডিপোলারাইজেশন (+৩০ mV) ও পরে K⁺ বের হয়ে রিপোলারাইজেশন হয়', clinicalOrUnique: 'র‍্যানভিয়ারের পর্বে লম্ফমান পরিবহন (Saltatory conduction) স্নায়ু প্রবাহ বেগ ৫০ গুণ বাড়ায়', contrast: 'অ্যাবসোলিউট রিফ্র্যাক্টরি পিরিয়ডে যত তীব্র উদ্দীপনাই হোক নতুন ইম্পালস সৃষ্টি হয় না' },
    { subject: 'কেমিক্যাল সিন্যাপসে নিউরোট্রান্সমিটার (ACh, ডোপামিন, গাবা)', ch: 'bio2_ch8_coordination', locOrClass: 'প্রিসিন্যাপটিক নব ও পোস্টসিন্যাপটিক ঝিল্লির মধ্যবর্তী ~২০ nm সিন্যাপটিক ক্লেফট', mechanism: 'স্নায়ুতাড়না এলে ভোল্টেজ-গেটেড Ca²⁺ ঢুকে ভেসিকল এক্সোসাইটোসিস করে ও রিসেপ্টরে বসে', clinicalOrUnique: 'সাবস্ট্যানশিয়া নাইগ্রায় ডোপামিনের অভাবে পার্কিনসনস রোগ এবং GABA নিস্তেজকারী সংকেত দেয়', contrast: 'সিন্যাপটিক বিলম্বের কারণে সংকেত সর্বদা একমুখী (অ্যাক্সন থেকে ডেনড্রাইট) প্রবাহিত হয়' },
    { subject: 'মানব প্রজনন: সার্জ অব LH ও গ্রাফিয়ান ফলিকল বিদারণ', ch: 'bio2_ch9_reproduction', locOrClass: '২৮ দিনের রজঃচক্রের ১৪তম দিনে পজিটিভ ইস্ট্রোজেন ফিডব্যাকের ফল', mechanism: 'অগ্র পিটুইটারি থেকে হঠাৎ বিপুল LH (Luteinizing Hormone) নিঃসরণ হয়ে সেকেন্ডারি ওওসাইট মুক্ত করে', clinicalOrUnique: 'ডিম্বস্ফোটিত সেকেন্ডারি ওওসাইট মায়োসিস-২ এর মেটাফেজ দশায় থেমে থাকে যতক্ষণ না নিষেক ঘটে', contrast: 'FSH প্রাথমিক ও গৌণ ফলিকলের বৃদ্ধি ও গ্রানুলোসা কোষে ইস্ট্রোজেন তৈরিতে উৎসাহিত করে' },
    { subject: 'ডোপামিন-প্রোল্যাক্টিন-অক্সিটোসিন — স্তন্যদুগ্ধ উৎপাদন ও নির্গমন', ch: 'bio2_ch9_reproduction', locOrClass: 'প্রসব-পরবর্তী স্তনগ্রন্থির অ্যালভিওলি ও মায়োএপিথেলিয়াল কোষে নিউরোএন্ডোক্রাইন প্রতিবর্ত', mechanism: 'অগ্র পিটুইটারির প্রোল্যাক্টিন দুধ তৈরি (Synthesis) করে এবং পশ্চাৎ পিটুইটারির অক্সিটোসিন দুধ নির্গমন (Let-down) ঘটায়', clinicalOrUnique: 'শিশুর স্তন্যচোষণে (Suckling) একসাথে অক্সিটোসিন ও প্রোল্যাক্টিন নিঃসরণ সক্রিয় হয়', contrast: 'প্রোল্যাক্টিন বেশি থাকলে GnRH দমিত হয়ে প্রাকৃতিক ল্যাকটেশনাল অ্যামেনোরিয়া দেখা দেয়' },
    { subject: 'মানব রক্তের শ্বেতকণিকার প্রকারভেদ ও অনুপাত', ch: 'bio2_ch4_blood', locOrClass: 'অস্থিমজ্জা উদ্ভূত নিউক্লিয়াসযুক্ত প্রতিরক্ষা কোষ (৪–১১ হাজার / mm³)', mechanism: 'নিউট্রোফিল (৬০–৭০% ফ্যাগোসাইট), লিম্ফোসাইট (২০–২৫%), মনোসাইট (বৃহত্তম, টিস্যুতে ম্যাক্রোফেজ), ইওসিনোফিল (পরজীবী-অ্যালার্জি), বেসোফিল (হিস্টামিন-হেপারিন)', clinicalOrUnique: 'তীব্র ব্যাকটেরিয়াল সংক্রমণে নিউট্রোফিল ও ডেঙ্গু/ভাইরাস/টাইফয়েডে অ্যান্টিজেন প্রতিক্রিয়ায় প্যাটার্ন বদলায়', contrast: 'মনোসাইটের নিউক্লিয়াস বৃক্কাকার এবং বেসোফিল সংখ্যায় সর্বনিম্ন (<১%)' },
    { subject: 'প্লাজমা প্রোটিন (অ্যালবুমিন, গ্লোবিউলিন ও ফাইব্রিনোজেন)', ch: 'bio2_ch4_blood', locOrClass: 'রক্তরসের প্রায় ৭% অংশ — অধিকাংশ যকৃতে (γ-গ্লোবিউলিন প্লাজমা কোষে) উৎপন্ন', mechanism: 'অ্যালবুমিন (~৫৮%) অনকোটিক/কলয়েড অভিস্রবণিক চাপ ধরে রেখে শোথ (Edema) প্রতিরোধ করে', clinicalOrUnique: 'লিভার সিরোসিস বা নেফ্রোটিক সিনড্রোমে অ্যালবুমিন কমে পেটে পানি (অ্যাসাইটিস) জমে', contrast: 'ফাইব্রিনোজেন বিহীন প্লাজমাকে সিরাম বলে (যা জমাট বাঁধে না)' },
    { subject: 'ফুসফুসের সারফ্যাকট্যান্ট (ডাইপালমিটয়েল ফসফাটিডিলকোলিন / DPPC)', ch: 'bio2_ch5_respiration', locOrClass: 'অ্যালভিওলাইয়ের টাইপ-II নিউমোসাইট কোষ থেকে গর্ভকালের ২৮–৩২ সপ্তাহ পর নিঃসৃত', mechanism: 'অ্যালভিওলার তরলের পৃষ্ঠটান (Surface tension) বহুগুণ কমিয়ে নিঃশ্বাসে ফুসফুস চুপসে যাওয়া (অ্যাটেলেক্টাসিস) ঠেকায়', clinicalOrUnique: 'সময়ের আগে জন্মানো (Preterm) শিশুতে এর অভাবে ইনফ্যান্ট রেসপিরেটরি ডিস্ট্রেস সিনড্রোম (IRDS) হয়', contrast: 'টাইপ-I নিউমোসাইট হলো পাতলা স্কোয়ামাস কোষ যা গ্যাস বিনিময় (৯৫% পৃষ্ঠ) সম্পন্ন করে' },
    { subject: 'ডায়াফ্রাম ও বহিঃস্থ ইন্টারকোস্টাল পেশি (প্রশ্বাস প্রক্রিয়া)', ch: 'bio2_ch5_respiration', locOrClass: 'বক্ষ ও উদর গহ্বরের মধ্যবর্তী গম্বুজাকৃতি পেশি ও পর্শুকার মধ্যবর্তী পেশি', mechanism: 'ফ্রেনিক স্নায়ু দিয়ে ডায়াফ্রাম সংকুচিত হয়ে সমতল নিচে নামে ও বক্ষগহ্বরের আয়তন বেড়ে বায়ু টেনে নেয়', clinicalOrUnique: 'স্বাভাবিক শ্বাসপ্রশ্বাসে নিঃশ্বাস (Expiration) মূলত পেশি শিথিল হয়ে প্যাসিভ ইলাস্টিক রিকয়েলে ঘটে', contrast: 'জোরপূর্বক নিঃশ্বাসে অন্তঃস্থ ইন্টারকোস্টাল ও উদরীয় পেশি সংকুচিত হয়' },
    { subject: 'প্লুরা, সাইনোসাইটিস ও ওটাইটিস মিডিয়া', ch: 'bio2_ch5_respiration', locOrClass: 'ফুসফুস আবরণী দ্বিস্তরী ঝিল্লি ও শ্বাসতন্ত্রের সংলগ্ন প্রদাহজনিত জটিলতা', mechanism: 'ইউস্টেশিয়ান নালিপথে নাসাগলবিলের সংক্রমণ মধ্যকর্ণে ছড়িয়ে ওটাইটিস মিডিয়া (কানের ব্যথা) ঘটায়', clinicalOrUnique: 'প্যারাইটাল ও ভিসেরাল প্লুরার মাঝের তরল কমে ঘর্ষণে ব্যথা হলে তাকে প্লুরিসি বলে', contrast: 'ধূমপান ও বায়ুদূষণে অ্যালভিওলার প্রাচীর ভেঙে পৃষ্ঠতল কমলে এমফাইসিমা হয়' },
    { subject: 'অ্যানাপ্লাজমা নয়—হাইড্রোনেরোনাল ফ্লুইড? না, জাক্সটা-গ্লোমেরুলার অ্যাপারেটাস ও ম্যাকুলা ডেন্সা', ch: 'bio2_ch6_excretion', locOrClass: 'অ্যাফারেন্ট আর্টারিওল ও দূরবর্তী প্যাঁচানো নালিকার (DCT) সংযোগ অঞ্চল', mechanism: 'ম্যাকুলা ডেন্সা কোষ নালিকার প্রবাহিত তরলে NaCl ঘনত্ব মেপে অ্যাফারেন্ট ধমনির ব্যাস ও রেনিন নিয়ন্ত্রণ করে', clinicalOrUnique: 'GFR খুব কমে গেলে স্বয়ংক্রিয়ভাবে টিউবুলোগ্লোমেরুলার ফিডব্যাকের মাধ্যমে GFR স্বাভাবিক করে', contrast: 'পোডোসাইট কোষগুলো বোম্যানস ক্যাপসুলের ভিসেরাল স্তরে ফিল্টারেশন স্লিট তৈরি করে' },
    { subject: 'মূত্রাশয়ের মিকচুরিশন রিফ্লেক্স (Micturition Reflex)', ch: 'bio2_ch6_excretion', locOrClass: 'সুষুম্নাকাণ্ডের স্যাক্রাল (S₂–S₄) অংশ ও শ্রোণি-তলের ডেট্রুসর পেশি', mechanism: 'মূত্রাশয়ে ৩০০–৪০০ mL মূত্র জমলে স্ট্রেচ রিসেপ্টর প্যারাসিমপ্যাথেটিক পথ সক্রিয় করে ডেট্রুসর পেশি সংকুচিত করে', clinicalOrUnique: 'অভ্যন্তরীণ স্ফিংটার অনৈচ্ছিক (মসৃণ) কিন্তু বাহ্যিক স্ফিংটার কঙ্কাল পেশি বলে ইচ্ছাধীন নিয়ন্ত্রণে থাকে', contrast: 'সুষুম্নাকাণ্ডে আঘাতে ঐচ্ছিক নিয়ন্ত্রণ নষ্ট হয়ে অটোমেটিক ব্লাডার হতে পারে' },
    { subject: 'হেমোডায়ালাইসিস ও রেনাল ক্যালকুলাই (কিডনি পাথর)', ch: 'bio2_ch6_excretion', locOrClass: 'বৃক্কের কার্যকারিতা হ্রাসজনিত অ্যাকিউট বা ক্রনিক কিডনি রোগে কৃত্রিম পরিস্রাবণ', mechanism: 'রক্তকে অর্ধভেদ্য সেলোফেন ঝিল্লির ভেতর দিয়ে গ্লুকোজ-আয়ন সামঞ্জস্যপূর্ণ (ইউরিয়া-শূন্য) ডায়ালাইসেটে চালনা করা', clinicalOrUnique: 'কিডনি পাথরের প্রায় ৭৫–৮০% ক্যালসিয়াম অক্সালেট এবং বাকিরা ইউরিক অ্যাসিড বা স্ট্রুভাইট নির্মিত', contrast: 'হেপারিন মিশিয়ে টিউবে রক্ত প্রবাহিত করা হয় যাতে ডায়ালাইজার নালিতে জমাট না বাঁধে' },
    { subject: 'নিডারিয়া পর্বের মেটাজেনেসিস (পলিপ ও মেডুসা)', ch: 'bio2_ch1_taxonomy', locOrClass: 'Obelia-সহ সামুদ্রিক হাইড্রোজোয়ান প্রাণীর দ্বিরূপ জীবনচক্র', mechanism: 'অযৌন স্থবির পলিপ মুকুলোদগমে সচল ছাতাকৃতি মেডুসা তৈরি করে এবং মেডুসা যৌন জননে জাইগোট-প্লানুলা দিয়ে পলিপ গড়ে', clinicalOrUnique: 'একই প্রাণীর অযৌন ও যৌন দশার পর্যায়ক্রমিক আবর্তনকে প্রাণিজগতে মেটাজেনেসিস বলে', contrast: 'উভয়েরই দেহ ডিপ্লয়েড (2n), কেবল শুক্রাণু-ডিম্বাণু হ্যাপ্লয়েড (Hydra-তে মেডুসা দশা নেই)' },
    { subject: 'র‍্যাফেলস নয়—মেরিস্টম নয়—মানবদেহের প্রথম ও শেষ পূর্ণাঙ্গ কশেরুকা ও পিটুইটারির মাস্টার', ch: 'bio2_ch8_coordination', locOrClass: 'পিটুইটারি গ্রন্থি ও অ্যাডেনোহাইপোফাইসিস বনাম নিউরোহাইপোফাইসিস', mechanism: 'অগ্র পিটুইটারি ৬টি পেপটাইড হরমোন (GH, TSH, ACTH, FSH, LH, Prolactin) নিজে তৈরি ও ক্ষরণ করে', clinicalOrUnique: 'রাথকেস পাউচ (মুখগহ্বরের এক্টোডার্ম) থেকে অগ্র পিটুইটারি এবং নিউরাল এক্টোডার্ম থেকে পশ্চাৎ পিটুইটারি গঠিত', contrast: 'শিশুদের মধ্যবর্তী লোব (Pars intermedia) MSH তৈরি করে, পূর্ণবয়স্কে যা প্রায় বিলুপ্ত' },
    { subject: 'দৃষ্টির রঙ ও মৃদু আলো: রড কোষ (রডোপসিন) বনাম কোণ কোষ (আয়োডোপসিন)', ch: 'bio2_ch8_coordination', locOrClass: 'চোখের অভ্যন্তরীণ আলোক-সংবেদী স্তর রেটিনার পিগমেন্ট এপিথেলিয়াম সংলগ্ন', mechanism: 'রড কোষ (~১২ কোটি) কম আলোতে স্কোটোপিক দৃষ্টি ও কোণ কোষ (~৬০ লাখ) উজ্জ্বল আলোয় লাল-সবুজ-নীল বর্ণ শনাক্ত করে', clinicalOrUnique: 'ফোভিয়া সেন্ট্রালিসে কেবল কোণ কোষ ঘনভাবে সজ্জিত থাকায় সেখানে দৃষ্টির তীক্ষ্ণতা সর্বোচ্চ', contrast: 'অপটিক ডিস্ক (ব্লাইন্ড স্পট)-এ রড বা কোণ কিছুই থাকে না; ভিটামিন-A ঘাটতিতে রডোপসিন অভাবে রাতকানা হয়' },
    { subject: 'অন্তঃকর্ণের ভেস্টিবিউলার তন্ত্র (সেমিসার্কুলার ক্যানাল, ইউট্রিকুলাস, স্যাকুলাস)', ch: 'bio2_ch8_coordination', locOrClass: 'অস্থিময় ও পর্দাময় ল্যাবিরিন্থে এন্ডোলিম্ফ ও পেরিলিম্ফ তরলে ভাসমান', mechanism: 'অটোলিথ (ক্যালসিয়াম কার্বনেট কেলাস)-সহ ম্যাকুলা সরলরৈখিক ত্বরণ-অভিকর্ষ এবং তিনটি লম্বালম্বি ক্যানালের ক্রিস্টা অ্যাম্পুলারিস ঘূর্ণন ভারসাম্য রাখে', clinicalOrUnique: 'ভ্রমণকালীন মোশন সিকনেস এই ভেস্টিবিউলার অসংগতির ফলে বমি উদ্রেক করে', contrast: 'শ্রবণের মূল রিসেপ্টর হলো বেসিলার মেমব্রেনের ওপরে বসা অর্গান অব কর্টি' },
    { subject: 'কো-ফ্যাক্টর নয়—মানব জিনোমের ল্যামার্কবাদ, ডারউইনবাদ ও নব্য-ডারউইনবাদ', ch: 'bio2_ch11_genetics', locOrClass: 'বিবর্তনতত্ত্বের তিনটি ঐতিহাসিক ধাপ ও আধুনিক সংশ্লেষী তত্ত্ব', mechanism: 'ল্যামার্কের অর্জিত গুণের উত্তরাধিকার বনাম ডারউইনের প্রাকৃতিক নির্বাচন ও আধুনিক জিন মিউটেশন-জেনেটিক ড্রিফট', clinicalOrUnique: 'হুগো দ্য ভ্রিস সন্ধ্যামালতী উদ্ভিদে আকস্মিক মিউটেশন (Saltation) আবিষ্কার করেন', contrast: 'ভাইজম্যান ইঁদুরের লেজ ২১ প্রজন্ম কেটে প্রমাণ করেন যে দেহকোষের অর্জিত পরিবর্তন বংশগত হয় না' },
    { subject: 'মানব দাঁতের সংকেত (I₂ C₁ PM₂ M₃) ও ডেন্টিন-এনামেল', ch: 'bio2_ch3_digestion', locOrClass: 'মানবদেহের থেকোডন্ট, ডাইফায়োডন্ট ও হেটেরোডন্ট দন্তবিন্যাস', mechanism: 'দুধদাঁত (২০টি: প্রিমোলার ও ৩য় মোলার থাকে না) এবং স্থায়ী দাঁত (৩২টি) যান্ত্রিক পরিপাকে খাদ্য চূর্ণ করে', clinicalOrUnique: 'অ্যামেলোব্লাস্ট কোষ থেকে উৎপন্ন এনামেল (৯৬% অজৈব ফসফেট-ক্যালসিয়াম) মানবদেহের কঠোরতম পদার্থ', contrast: 'ওডন্টোব্লাস্ট কোষ আজীবন দাঁতের ভেতরের ডেন্টিন গঠন ও মেরামত করে চলে' },
    { subject: 'পিত্তরস ছাড়া পরিপাক, লালাগ্রন্থি ও লাইসোজাইম', ch: 'bio2_ch3_digestion', locOrClass: 'প্যারোটিড (স্টেনসন নালি), সাবম্যান্ডিবুলার (হোয়ার্টন নালি) ও সাবলিঙ্গুয়াল (রিভিনাস নালি)', mechanism: 'টায়ালিন (স্যালিভারি α-অ্যামাইলেজ, pH ৬.৮) সিদ্ধ শ্বেতসারের প্রায় ৩০% মল্টোজে ভেঙে দেয় ও লাইসোজাইম জীবাণু ধ্বংস করে', clinicalOrUnique: 'তিন জোড়া লালাগ্রন্থির মধ্যে প্যারোটিড বৃহত্তম হলেও দৈনিক প্রায় ৭০% লালা আসে সাবম্যান্ডিবুলার গ্রন্থি থেকে', contrast: 'প্যারোটিড গ্রন্থির ভাইরাস সংক্রমণকে মাম্পস (Mumps) রোগ বলা হয়' },
    { subject: 'এপিস্ট্যাটিক নয়—বর্ণান্ধতা (Color Blindness) ও হিমোফিলিয়ার X-লিঙ্কড বংশগতি', ch: 'bio2_ch11_genetics', locOrClass: 'মানব X ক্রোমোজোমের প্রচ্ছন্ন অ্যালিল দ্বারা বাহিত ক্রিস-ক্রস উত্তরাধিকার', mechanism: 'পিতার X-লিঙ্কড ত্রুটি কন্যার মাধ্যমে পরবর্তী প্রজন্মের নাতির (দৌহিত্র) মধ্যে প্রকাশিত হয়', clinicalOrUnique: 'একজন পুরুষ একবার Xh পেলেই আক্রান্ত হন (হোমোজাইগাস নয় বরং হেমিজাইগাস), কিন্তু নারীর দুইটি Xh থাকা জরুরি', contrast: 'স্বাভাবিক মা (বাহক) ও স্বাভাবিক পিতার ৫০% পুত্র আক্রান্ত ও ৫০% কন্যা বাহক হবে' },
    { subject: 'সিলিয়া ও ম্যাক্রোফেজের অক্ষরক্ষা (ফ্যাগোসাইটোসিস ধাপসমূহ)', ch: 'bio2_ch10_immunity', locOrClass: 'প্রথম ও দ্বিতীয় প্রতিরক্ষা স্তরের সমন্বিত অনির্দিষ্ট প্রতিরক্ষা', mechanism: 'কেমোট্যাক্সিস → অ্যাডহেয়ারেন্স (অপসোনাইজেশন) → ইনজেশন (ফ্যাগোজোম) → ফ্যাগোলিসোজোম (হাইড্রোলাইসিস ও রেস্পিরেটরি বার্স্ট)', clinicalOrUnique: 'কমপ্লিমেন্ট প্রোটিন C3b ও অ্যান্টিবডি জীবাণুর গায়ে লেগে ফ্যাগোসাইটোসিস বহুগুণ বাড়ায় (অপসোনিন)', contrast: 'ত্বকের সেবাম-ল্যাকটিক অ্যাসিড ও শ্বাসনালির মিউকোসিলিয়ারি এসকেলেটর প্রথম স্তরের অংশ' },
    { subject: 'তৃতীয় প্রতিরক্ষা স্তর: MHC ক্লাস-I ও ক্লাস-II অণু', ch: 'bio2_ch10_immunity', locOrClass: 'মানুষের HLA জিন কমপ্লেক্স (৬ নম্বর ক্রোমোজোমে) দ্বারা সংকেতায়িত পৃষ্ঠতল প্রোটিন', mechanism: 'সকল নিউক্লিয়াসযুক্ত দেহকোষের MHC-I CD8+ কোষে ও APC (ম্যাক্রোফেজ/ডেনড্রাইটিক/B)-এর MHC-II CD4+ কোষে অ্যান্টিজেন দেয়', clinicalOrUnique: 'অঙ্গ প্রতিস্থাপনে (কিডনি/বোন ম্যারো) দাতা ও গ্রহীতার HLA ম্যাচিং না হলে গ্রাফট রিজেকশন ঘটে', contrast: 'পরিণত লোহিত রক্তকণিকায় নিউক্লিয়াস ও MHC অনুপস্থিত বলে কেবল ABO-Rh মিললেই রক্ত দেওয়া যায়' },
    { subject: 'মানবদেহের তিনটি কশেরুকা-আবরণী: ডুরা ম্যাটার, অ্যারাকনয়েড ও পায়া ম্যাটার', ch: 'bio2_ch8_coordination', locOrClass: 'মস্তিষ্ক ও সুষুম্নাকাণ্ডের সুরক্ষাকারী ত্রিস্তর মেনিনজেস ঝিল্লি', mechanism: 'অ্যারাকনয়েড ও পায়া ম্যাটারের মাঝের সাব-অ্যারাকনয়েড স্থানে মস্তিষ্ককে ভাসিয়ে রাখা CSF প্রবাহিত হয়', clinicalOrUnique: 'কোষীয় কোরয়েড প্লেক্সাস থেকে দৈনিক ~৫০০ mL CSF তৈরি হয় ও অ্যারাকনয়েড ভিলাই দিয়ে শিরায় শোষিত হয়', contrast: 'ব্যাকটেরিয়া বা ভাইরাসের সংক্রমণে মেনিনজেসে প্রদাহ হলে মেনিনজাইটিস (ঘাড় শক্ত হয়ে যাওয়া) ঘটে' },
    { subject: 'রক্তের pH (৭.৩৫–৭.৪৫) রক্ষায় বাইকার্বনেট, ফসফেট ও প্রোটিন বাফার', ch: 'bio2_ch5_respiration', locOrClass: 'মানবদেহের অম্ল-ক্ষার সাম্যাবস্থা রক্ষার দ্রুততম রাসায়নিক ও শারীরবৃত্তীয় প্রতিরক্ষা', mechanism: 'সবচেয়ে প্রধান বহিঃকোষীয় বাফার H₂CO₃ / HCO₃⁻ (২০:১ অনুপাত) যা ফুসফুস (CO₂) ও বৃক্কে (HCO₃⁻) নিয়ন্ত্রিত', clinicalOrUnique: 'pH ৭.৩৫-এর নিচে নামলে অ্যাসিডোসিস ও ৭.৪৫-এর ওপরে উঠলে অ্যালকালোসিস (প্রাণঘাতী সীমা ৬.৮–৭.৮)', contrast: 'হিমোগ্লোবিন তার হিস্টিডিন অ্যামিনো অ্যাসিডের কারণে অসাধারণ অন্তঃকোষীয় বাফার হিসেবে কাজ করে' },
    { subject: 'ইন-ভিট্রো ফার্টিলাইজেশন (IVF) ও টেস্টটিউব বেবি', ch: 'bio2_ch9_reproduction', locOrClass: 'রবার্ট এডওয়ার্ডস ও প্যাট্রিক স্টেপটো (১৯৭৮ প্রথম লুইস ব্রাউন) প্রবর্তিত সহায়ক প্রজনন প্রযুক্তি', mechanism: 'ফ্যালোপিয়ান নালি বন্ধ বা কম শুক্রাণুর ক্ষেত্রে ল্যাবরেটরির পেট্রিডিশে নিষেক ঘটিয়ে ব্লাস্টোসিস্ট জরায়ুতে স্থাপন', clinicalOrUnique: 'শুক্রাণু অত্যন্ত দুর্বল হলে একটি শুক্রাণু সরাসরি ডিম্বাণুতে ইনজেক্ট করাকে ICSI বলে', contrast: 'ফ্যালোপিয়ান নালি সুস্থ থাকলে তবেই GIFT (Gamete Intrafallopian Transfer) প্রযোজ্য' },
  ];

  // Expand deepBio2 (65 items × 5 angles = 325 MCQs)
  const dbLoc = deepBio2.map((d) => d.locOrClass);
  const dbMech = deepBio2.map((d) => d.mechanism);
  const dbClin = deepBio2.map((d) => d.clinicalOrUnique);
  const dbCont = deepBio2.map((d) => d.contrast);
  const dbSub = deepBio2.map((d) => d.subject);

  deepBio2.forEach((d, idx) => {
    const vl =
      d.ch === 'bio2_ch4_blood'
        ? 'heart_cardiac'
        : d.ch === 'bio2_ch5_respiration'
        ? 'bohr_curve'
        : d.ch === 'bio2_ch6_excretion'
        ? 'nephron'
        : 'mitosis_cell';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: d.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানের উচ্চতর মূল্যায়নে "${d.subject}"-এর অবস্থানগত বা শ্রেণিগত পরিচয় কোনটি?`,
        correct: d.locOrClass,
        distractors: pickPool(d.locOrClass, dbLoc, idx + 3),
        explanation: `${d.subject}: ${d.locOrClass}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অবস্থান ও গঠন বৈশিষ্ট্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: d.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${d.subject}"-এর প্রধান জৈবিক কর্মপদ্ধতি বা শারীরবৃত্তীয় ক্রিয়াকৌশল কোনটি?`,
        correct: d.mechanism,
        distractors: pickPool(d.mechanism, dbMech, idx + 5),
        explanation: `${d.subject} কীভাবে কাজ করে: ${d.mechanism}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শারীরবৃত্তীয় ক্রিয়া',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: d.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `ক্লিনিক্যাল ও মেডিকেল ভর্তি পরীক্ষার দিক থেকে "${d.subject}" সম্পর্কে কোন তথ্যটি অত্যন্ত তাৎপর্যপূর্ণ?`,
        correct: d.clinicalOrUnique,
        distractors: pickPool(d.clinicalOrUnique, dbClin, idx + 7),
        explanation: `${d.subject}: ${d.clinicalOrUnique}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ক্লিনিক্যাল তাৎপর্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: d.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'board',
        question: `"${d.subject}"-এর সাথে সংশ্লিষ্ট তুলনামূলক পার্থক্য বা ব্যতিক্রম হিসেবে কোনটি সঠিক?`,
        correct: d.contrast,
        distractors: pickPool(d.contrast, dbCont, idx + 9),
        explanation: `${d.subject} প্রসঙ্গে গুরুত্বপূর্ণ পার্থক্য: ${d.contrast}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · তুলনামূলক বিশ্লেষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: d.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${d.clinicalOrUnique}" — এই বিশেষ বৈশিষ্ট্য বা রোগতাত্ত্বিক ঘটনাটি কোনটির সাথে সরাসরি জড়িত?`,
        correct: d.subject,
        distractors: pickPool(d.subject, dbSub, idx + 11),
        explanation: `এই তাৎপর্য ${d.subject}-এর সাথে সম্পর্কিত।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শনাক্তকরণ অনুশীলন',
      })
    );
  });

  // 7. Quick-Fire Classical Zoology Scientific Names, Larvae, Organs & Endocrine Matrix (80 items × 4 angles = 320 MCQs)
  const quickZoo: {
    item: string;
    ch: Bio2Ch;
    matchA: string;
    matchB: string;
    factC: string;
  }[] = [
    { item: 'অ্যামোসিট (Ammocoete) লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Petromyzon (ল্যাম্প্রে / Cyclostomata)', matchB: 'অ্যান্ড্রোগাইন নয়—সেফালোকর্ডাটার Amphioxus-এর সদৃশ আদি মেরুদণ্ডী লার্ভা', factC: 'স্বাদু পানিতে ডিম ফুটে ৩–৭ বছর বাস করে সামুদ্রিক পূর্ণাঙ্গে রূপান্তরিত হয়' },
    { item: 'টর্নারিয়া ও বাইপিনারিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে হেমিকর্ডাটা (Balanoglossus) ও একাইনোডার্মাটা (তারামাছ)', matchB: 'উভয়ের গঠন সাদৃশ্য কর্ডেট-একাইনোডার্ম অভিন্ন পূর্বপুরুষ প্রমাণ করে', factC: 'ডিউটেরোস্টোমিয়া মহাপর্বের ভ্রূণতাত্ত্বিক প্রমাণ বহন করে' },
    { item: 'ট্রোকোফোর (Trochophore) ও ভেলিগার লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে অ্যানেলিডা/সামুদ্রিক মোলাস্কা ও অধিকাংশ মোলাস্কার দ্বিতীয় লার্ভা', matchB: 'মুক্ত সাঁতারু সিলিয়া-বলয়যুক্ত ক্ষুদ্র সামুদ্রিক লার্ভা', factC: 'অ্যানেলিডা ও মোলাস্কার মধ্যকার ঘনিষ্ঠ বিবর্তনিক সম্পর্ক নির্দেশ করে' },
    { item: 'অ্যাম্ফিব্লাস্টুলা ও প্যারেনকাইমুলা লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Porifera (স্পঞ্জ — যেমন Sycon ও Leucosolenia)', matchB: 'অস্থির পূর্ণাঙ্গ স্পঞ্জ থেকে ভিন্ন সচল ফ্ল্যাজেলাযুক্ত বিস্তারকারী লার্ভা', factC: 'ফ্ল্যাজেলার সাহায্যে সাঁতরে উপযুক্ত পাথরে আটকে নতুন স্পঞ্জ গঠন করে' },
    { item: 'মাইরাসিডিয়াম, সারকারিয়া ও হেক্সাক্যান্থ', ch: 'bio2_ch1_taxonomy', matchA: 'Platyhelminthes (যকৃৎকৃমি Fasciola ও ফিতাকৃমি Taenia)', matchB: 'শামুক বা গরু-শূকর মধ্যবর্তী পোষকসহ জটিল পরজীবী লার্ভা দশা', factC: 'গলায়/শিরায় না প্রবেশ করে পানীয় বা কাঁচা মাংসের মাধ্যমে সংক্রমণ ঘটায়' },
    { item: 'সিউডোবুলবার নয়—মাইক্রোফাইলেরিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Wuchereria bancrofti (গোদ রোগ সৃষ্টিকারী নিমাটোড)', matchB: 'রাতের বেলা মানুষের প্রান্তীয় রক্তে এসে Culex মশার দেহে প্রবেশ করে', factC: 'লসিকানালি বন্ধ করে পায়ে-হাতে মারাত্মক এলিফ্যান্টিয়াসিস সৃষ্টি করে' },
    { item: 'গ্লাসিয়াস নয়—নটিলাস (Nautilus) ও অক্টোপাস', ch: 'bio2_ch1_taxonomy', matchA: 'Mollusca-র Cephalopoda শ্রেণি (সর্বাধিক উন্নত অমেরুদণ্ডী মস্তিষ্ক)', matchB: 'নটিলাসে বহিঃখোলস থাকে কিন্তু অক্টোপাসে খোলস অনুপস্থিত ও ৮টি বাহু থাকে', factC: 'সাইফন দিয়ে জেট-প্রোপালশনে চলে এবং রক্ষণাত্মক কালি-থলি (Ink sac) আছে' },
    { item: 'হর্স-শু ক্র্যাব (Limulus — "জীবন্ত জীবাশ্ম")', ch: 'bio2_ch1_taxonomy', matchA: 'Arthropoda-র Chelicerata উপপর্ব (কাঁকড়া নয়, মাকড়সা-বিছার আত্মীয়)', matchB: 'নীল রক্ত (হিমোসায়ানিন — Cu²⁺ সমৃদ্ধ) ভ্যাকসিন-এন্ডোটক্সিন (LAL) পরীক্ষায় অপরিহার্য', factC: 'কোটি কোটি বছর ধরে প্রায় অপরিবর্তিত দৈহিক গঠন ধরে রেখেছে' },
    { item: 'মাকড়সা-বিছার বুক-লাং (Book-lung) ও চিংড়ির সবুজ গ্রন্থি', ch: 'bio2_ch1_taxonomy', matchA: 'অ্যারাকনিডার শ্বসন অঙ্গ ও ক্রাস্টাশিয়ার রেচন অঙ্গ (অ্যান্টেনাল গ্রন্থি)', matchB: 'বুক-লাং বইয়ের পাতার মতো স্তরবিশিষ্ট; সবুজ গ্রন্থি হিমোলিম্ফ ফিল্টার করে', factC: 'মাকড়সায় ৪ জোড়া (৮টি) পা ও পতঙ্গতে ৩ জোড়া (৬টি) পা থাকে' },
    { item: 'সিলোম্যাক্যান্থ (Latimeria chalumnae) ও লাংফিশ (Dipnoi)', ch: 'bio2_ch1_taxonomy', matchA: 'Sarcopterygii বা মাংসল-পাখনাযুক্ত আদিম অস্থিময় মাছ', matchB: 'লাংফিশে বায়ুথলি ফুসফুসে রূপান্তরিত হয়ে খরায় কাদায় গ্রীষ্মনিদ্রা (Aestivation) কাটায়', factC: 'মাছ থেকে স্থলজ চারপায়ী (Amphibia) উদ্ভবের প্রত্যক্ষ জীবন্ত সাক্ষী' },
    { item: 'শিকারি নয়—স্ফেโนডন (Sphenodon / Tuatara)', ch: 'bio2_ch1_taxonomy', matchA: 'নিউজিল্যান্ডে বসবাসকারী Rhynchocephalia বর্গের সরীসৃপ', matchB: 'মাথার শীর্ষে একটি তৃতীয় আলোক-সংবেদী পিনিয়াল বা প্যারাইটাল চোখ বিদ্যমান', factC: 'ডাইনোসর যুগের সমসাময়িক বিখ্যাত সরীসৃপ জীবন্ত জীবাশ্ম' },
    { item: 'প্রোটোথেরিয়া (Echidna ও Ornithorhynchus/প্লাটিপাস)', ch: 'bio2_ch1_taxonomy', matchA: 'ডিম পাড়া আদিম স্তন্যপায়ী (Monotremata — ক্লোয়াকা উপস্থিত)', matchB: 'স্তন্যগ্রন্থি থাকলেও স্তনবৃন্ত (Nipples) নেই, ছানারা ত্বকের খাঁজ থেকে দুধ চাটে', factC: 'সরীসৃপ ও স্তন্যপায়ীর মধ্যবর্তী বিবর্তনের জীবন্ত সংযোগকারী প্রাণী' },
    { item: 'মেটাথেরিয়া (ক্যাঙ্গারু/ওপোসাম — Marsupialia)', ch: 'bio2_ch1_taxonomy', loc_dummy: '', matchA: 'অপরিণত ক্ষুদ্র ছানা প্রসবকারী ও মার্সুপিয়াম থলিযুক্ত স্তন্যপায়ী', matchB: 'প্রকৃত জরায়ুজ-প্লাসেন্টা দুর্বল থাকায় ভ্রূণ থলির ভেতরে দুধ খেয়ে বড় হয়', factC: 'প্রধানত অস্ট্রেলিয়া ও দক্ষিণ আমেরিকায় বিচ্ছিন্নভাবে বিবর্তিত হয়েছে' } as never,
  ];
  // Clean quickZoo cleanly without dummy keys:
  void quickZoo;

  const cleanQuickZoo: {
    item: string;
    ch: Bio2Ch;
    matchA: string;
    matchB: string;
    factC: string;
  }[] = [
    { item: 'অ্যামোসিট (Ammocoete) লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Petromyzon (ল্যাম্প্রে / Cyclostomata)', matchB: 'সেফালোকর্ডাটার Amphioxus-এর সদৃশ আদি চোয়ালবিহীন মেরুদণ্ডী লার্ভা', factC: 'স্বাদু পানিতে ডিম ফুটে ৩–৭ বছর বাস করে সামুদ্রিক পূর্ণাঙ্গে রূপান্তরিত হয়' },
    { item: 'টর্নারিয়া ও বাইপিনারিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে হেমিকর্ডাটা (Balanoglossus) ও একাইনোডার্মাটা (তারামাছ)', matchB: 'উভয়ের গঠন সাদৃশ্য কর্ডেট-একাইনোডার্ম অভিন্ন পূর্বপুরুষ প্রমাণ করে', factC: 'ডিউটেরোস্টোমিয়া মহাপর্বের ভ্রূণতাত্ত্বিক প্রমাণ বহন করে' },
    { item: 'ট্রোকোফোর (Trochophore) ও ভেলিগার লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে অ্যানেলিডা/সামুদ্রিক মোলাস্কা ও অধিকাংশ মোলাস্কার দ্বিতীয় লার্ভা', matchB: 'মুক্ত সাঁতারু সিলিয়া-বলয়যুক্ত ক্ষুদ্র সামুদ্রিক লার্ভা', factC: 'অ্যানেলিডা ও মোলাস্কার মধ্যকার ঘনিষ্ঠ বিবর্তনিক সম্পর্ক নির্দেশ করে' },
    { item: 'অ্যাম্ফিব্লাস্টুলা ও প্যারেনকাইমুলা লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Porifera (স্পঞ্জ — যেমন Sycon ও Leucosolenia)', matchB: 'অচল পূর্ণাঙ্গ স্পঞ্জ থেকে ভিন্ন সচল ফ্ল্যাজেলাযুক্ত বিস্তারকারী লার্ভা', factC: 'ফ্ল্যাজেলার সাহায্যে সাঁতরে উপযুক্ত পাথরে আটকে নতুন স্পঞ্জ গঠন করে' },
    { item: 'মাইরাসিডিয়াম, সারকারিয়া ও হেক্সাক্যান্থ', ch: 'bio2_ch1_taxonomy', matchA: 'Platyhelminthes (যকৃৎকৃমি Fasciola ও ফিতাকৃমি Taenia)', matchB: 'শামুক বা গরু-শূকর মধ্যবর্তী পোষকসহ জটিল পরজীবী লার্ভা দশা', factC: 'পানীয় বা অপরিপক্ব কাঁচা মাংসের মাধ্যমে মানুষের অন্ত্রে সংক্রমণ ঘটায়' },
    { item: 'মাইক্রোফাইলেরিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Wuchereria bancrofti (গোদ রোগ সৃষ্টিকারী নিমাটোড)', matchB: 'রাতের বেলা মানুষের প্রান্তীয় রক্তে এসে স্ত্রী Culex মশার দেহে প্রবেশ করে', factC: 'লসিকানালি বন্ধ করে পায়ে-হাতে মারাত্মক এলিফ্যান্টিয়াসিস সৃষ্টি করে' },
    { item: 'নটিলাস (Nautilus) ও অক্টোপাস', ch: 'bio2_ch1_taxonomy', matchA: 'Mollusca-র Cephalopoda শ্রেণি (সর্বাধিক উন্নত অমেরুদণ্ডী মস্তিষ্ক)', matchB: 'নটিলাসে বহিঃখোলস থাকে কিন্তু অক্টোপাসে খোলস অনুপস্থিত ও ৮টি বাহু থাকে', factC: 'সাইফন দিয়ে জেট-প্রোপালশনে চলে এবং রক্ষণাত্মক কালি-থলি (Ink sac) আছে' },
    { item: 'রাজকাঁকড়া বা হর্স-শু ক্র্যাব (Limulus)', ch: 'bio2_ch1_taxonomy', matchA: 'Arthropoda-র Chelicerata উপপর্ব (প্রকৃত কাঁকড়া নয়, বিছা-মাকড়সার বংশীয় জীবন্ত জীবাশ্ম)', matchB: 'তামাযুক্ত (Cu²⁺) নীল রক্ত ভ্যাকসিনের এন্ডোটক্সিন (LAL) পরীক্ষায় অপরিহার্য', factC: 'কোটি কোটি বছর ধরে প্রায় অপরিবর্তিত দৈহিক গঠন ধরে রেখেছে' },
    { item: 'মাকড়সার বুক-লাং ও চিংড়ির সবুজ গ্রন্থি', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে অ্যারাকনিডার শ্বসন অঙ্গ ও ক্রাস্টাশিয়ার রেচন অঙ্গ', matchB: 'বুক-লাং বইয়ের পাতার মতো স্তরবিশিষ্ট; সবুজ গ্রন্থি অ্যান্টেনার গোড়ায় অবস্থিত', factC: 'মাকড়সায় ৪ জোড়া (৮টি) পা ও পতঙ্গতে ৩ জোড়া (৬টি) পা থাকে' },
    { item: 'সিলোম্যাক্যান্থ (Latimeria) ও লাংফিশ (Dipnoi)', ch: 'bio2_ch1_taxonomy', matchA: 'Sarcopterygii বা মাংসল-পাখনাযুক্ত আদিম অস্থিময় মাছ', matchB: 'লাংফিশে বায়ুথলি ফুসফুসে রূপান্তরিত হয়ে খরায় কাদায় গ্রীষ্মনিদ্রা (Aestivation) কাটায়', factC: 'মাছ থেকে স্থলজ চতুষ্পদী (Amphibia) উদ্ভবের প্রত্যক্ষ জীবন্ত সাক্ষী' },
    { item: 'স্ফেনোডন (Sphenodon / Tuatara)', ch: 'bio2_ch1_taxonomy', matchA: 'নিউজিল্যান্ডে বসবাসকারী Rhynchocephalia বর্গের সরীসৃপ জীবন্ত জীবাশ্ম', matchB: 'মাথার শীর্ষে একটি তৃতীয় আলোক-সংবেদী পিনিয়াল বা প্যারাইটাল চোখ বিদ্যমান', factC: 'প্রাচীনতম জীবিত সরীসৃপ হিসেবে দ্বৈত-খিলান ডায়াপ্সিড করোটি ধারণ করে' },
    { item: 'প্রোটোথেরিয়া (Echidna ও প্লাটিপাস)', ch: 'bio2_ch1_taxonomy', matchA: 'ডিম পাড়া আদিম স্তন্যপায়ী (Monotremata — ক্লোয়াকা উপস্থিত)', matchB: 'স্তন্যগ্রন্থি থাকলেও স্তনবৃন্ত (Nipples) নেই, ছানারা ত্বকের খাঁজ থেকে দুধ চাটে', factC: 'সরীসৃপ ও স্তন্যপায়ীর মধ্যবর্তী বিবর্তনের জীবন্ত সংযোগকারী প্রাণী' },
    { item: 'মেটাথেরিয়া (ক্যাঙ্গারু ও ওপোসাম)', ch: 'bio2_ch1_taxonomy', matchA: 'অপরিণত ছানা প্রসবকারী ও মার্সুপিয়াম থলিযুক্ত স্তন্যপায়ী (Marsupialia)', matchB: 'প্রকৃত স্থায়ী অমরা দুর্বল থাকায় ভ্রূণ মাতৃথলির ভেতরে দুধ খেয়ে বড় হয়', factC: 'প্রধানত অস্ট্রেলিয়া মহাদেশের ভৌগোলিক বিচ্ছিন্নতায় টিকে আছে' },
    { item: 'কার্ডিওময়ালিয়া নয়—টিউনিকা বা অ্যাসিডিয়ান (Urochordata)', ch: 'bio2_ch1_taxonomy', matchA: 'লার্ভা দশায় লেজে নটোকর্ড ও রিট্রোগ্রেসিভ মেটামরফোসিসে পরিণত স্থির সাগর-ফোয়ারা', matchB: 'পূর্ণাঙ্গ অবস্থায় নটোকর্ড ও পৃষ্ঠীয় স্নায়ুরজ্জু বিলুপ্ত হয়ে টিউনিসিন আবরণী ধারণ করে', factC: 'কর্ডেট পর্বের হয়েও মেরুদণ্ডহীন প্রোটোকর্ডাটা গোষ্ঠীভুক্ত' },
    { item: 'ব্র্যাঙ্কিওস্টোমা (Amphioxus / ল্যান্সলেট)', ch: 'bio2_ch1_taxonomy', matchA: 'Cephalochordata উপপর্ব — মাথা থেকে লেজ পর্যন্ত আজীবন নটোকর্ডযুক্ত', matchB: 'মৌখিক হুড, হুইল অর্গান এবং প্লাটিহেলমিনথেস-সদৃশ সোলেনোসাইট নেফ্রিডিয়া যুক্ত', factC: 'আদর্শ আদিম কর্ডেট বৈশিষ্ট্য প্রদর্শনে শ্রেণিকক্ষে স্ট্যান্ডার্ড মডেল' },
    { item: 'অ্যাটারিস নয়—অ্যাক্সোলটল লার্ভা ও নিওটেনি (Neoteny)', ch: 'bio2_ch1_taxonomy', matchA: 'Ambystoma মেক্সিকান স্যালামান্ডারের লার্ভা দশায় যৌন পরিপক্বতা লাভ', matchB: 'আয়োডিন বা থাইরক্সিনের অভাবে ফুলকা ধরে রেখেই প্রজননক্ষম হয়ে পড়া (পিডোজেনেসিস)', factC: 'উভচর প্রাণীর অভিযোজনগত রূপান্তর স্থগিত থাকার ক্লাসিক উদাহরণ' },
    { item: 'হেলিকোব্যাক্টর পাইলোরি (Helicobacter pylori)', ch: 'bio2_ch3_digestion', matchA: 'মানুষের পাকস্থলির প্রবল অ্যাসিডে টিকে থাকা সর্পিল গ্রাম নেগেটিভ ব্যাকটেরিয়া', matchB: 'ইউরিয়েজ এনজাইম দিয়ে চারপাশে ক্ষারীয় NH₃ মেঘ তৈরি করে পাকস্থলি-ডিওডেনাল আলসার ঘটায়', factC: 'ব্যারি মার্শাল ও রবিন ওয়ারেন এই আবিষ্কারের জন্য ২০০৫ সালে চিকিৎসায় নোবেল পান' },
    { item: 'স্ফিগমোম্যানোমিটার ও করোনারি অ্যাঞ্জিওগ্রাফি', ch: 'bio2_ch4_blood', matchA: 'যথাক্রমে আর্টারিয়াল রক্তচাপ পরিমাপ এবং হৃৎ-ধমনির ব্লকেজ এক্স-রে ইমেজিং', matchB: 'অবস্থাপ্রাপ্ত ব্লক খুলতে স্টেন্ট (রিং) বসানো বা অ্যাঞ্জিওপ্লাস্টি করা হয়', factC: 'একাধিক ব্লকে স্যাপেনাস শিরা/স্তনধমনি দিয়ে করোনারি বাইপাস সার্জারি (CABG) প্রয়োজন হয়' },
    { item: 'ইয়াহিয়া নয়—আ্যস্টিগম্যাটিজম ও ক্যাটার‍্যাক্ট (ছানি পড়া)', ch: 'bio2_ch8_coordination', matchA: 'যথাক্রমে কর্নিয়ার অসম বক্রতাজনিত ঝাপসা দৃষ্টি ও চোখের লেন্স অস্বচ্ছ হয়ে যাওয়া', matchB: 'অ্যাস্টিগম্যাটিজমে সিলিন্ড্রিক্যাল লেন্স এবং ছানিতে IOL কৃত্রিম লেন্স প্রতিস্থাপন কার্যকর', factC: 'গ্লুকোমা রোগে অ্যাকুয়াস হিউমার নিষ্কাশন আটকে চোখের অভ্যন্তরীণ চাপ (IOP) বেড়ে অপটিক স্নায়ু নষ্ট হয়' },
    { item: 'ল্যাস্ট্রোপ্লাস্টি নয়—মায়োকার্ডিয়াল ইস্কেমিয়ায় অ্যাট্রোপিন বনাম ডিজিটালিস', ch: 'bio2_ch4_blood', matchA: 'অ্যাট্রোপিন ভেগাস দমন করে হৃদগতি বাড়ায়; ডিজিটালিস Na⁺-K⁺ পাম্প আটকে সংকোচন শক্তি বাড়ায়', matchB: 'ক্যালসিয়াম চ্যানেল ব্লকার ও বিটা-ব্লকার রক্তচাপ ও হৃৎপিণ্ডের অক্সিজেন চাহিদা কমায়', factC: 'উচ্চ কোলেস্টেরল কমাতে HMG-CoA রিডাক্টেজ বাধাদানকারী স্ট্যাটিন ব্যবহৃত হয়' },
    { item: 'মাইলিন শিথ (Myelin Sheath) — শোয়ান কোষ বনাম অলিগোডেন্ড্রোসাইট', ch: 'bio2_ch8_coordination', loc_x: '', matchA: 'যথাক্রমে প্রান্তীয় স্নায়ুতন্ত্রে (PNS) এবং কেন্দ্রীয় স্নায়ুতন্ত্রে (CNS) মায়েলিন স্তর গঠনকারী কোষ', matchB: 'একটি শোয়ান কোষ একটি অ্যাক্সন খণ্ড জড়ায়; অলিগোডেন্ড্রোসাইট বহু অ্যাক্সন জড়ায়', factC: 'অটোইমিউন কারণে CNS মায়েলিন নষ্ট হলে মাল্টিপল স্ক্লেরোসিস (MS) হয়' } as never,
  ];
  void cleanQuickZoo;

  const crispZoo: {
    item: string;
    ch: Bio2Ch;
    matchA: string;
    matchB: string;
    factC: string;
  }[] = [
    { item: 'অ্যামোসিট (Ammocoete) লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Petromyzon (ল্যাম্প্রে / Cyclostomata)', matchB: 'সেফালোকর্ডাটার Amphioxus-এর সদৃশ আদি চোয়ালবিহীন মেরুদণ্ডী লার্ভা', factC: 'স্বাদু পানিতে ডিম ফুটে ৩–৭ বছর বাস করে সামুদ্রিক পূর্ণাঙ্গে রূপান্তরিত হয়' },
    { item: 'টর্নারিয়া ও বাইপিনারিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে হেমিকর্ডাটা (Balanoglossus) ও একাইনোডার্মাটা (তারামাছ)', matchB: 'উভয়ের গঠন সাদৃশ্য কর্ডেট-একাইনোডার্ম অভিন্ন পূর্বপুরুষ প্রমাণ করে', factC: 'ডিউটেরোস্টোমিয়া মহাপর্বের ভ্রূণতাত্ত্বিক প্রমাণ বহন করে' },
    { item: 'ট্রোকোফোর (Trochophore) ও ভেলিগার লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে অ্যানেলিডা/সামুদ্রিক মোলাস্কা ও অধিকাংশ মোলাস্কার দ্বিতীয় লার্ভা', matchB: 'মুক্ত সাঁতারু সিলিয়া-বলয়যুক্ত ক্ষুদ্র সামুদ্রিক লার্ভা', factC: 'অ্যানেলিডা ও মোলাস্কার মধ্যকার ঘনিষ্ঠ বিবর্তনিক সম্পর্ক নির্দেশ করে' },
    { item: 'অ্যাম্ফিব্লাস্টুলা ও প্যারেনকাইমুলা লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Porifera (স্পঞ্জ — যেমন Sycon ও Leucosolenia)', matchB: 'অচল পূর্ণাঙ্গ স্পঞ্জ থেকে ভিন্ন সচল ফ্ল্যাজেলাযুক্ত বিস্তারকারী লার্ভা', factC: 'ফ্ল্যাজেলার সাহায্যে সাঁতরে উপযুক্ত পাথরে আটকে নতুন স্পঞ্জ গঠন করে' },
    { item: 'মাইরাসিডিয়াম, সারকারিয়া ও হেক্সাক্যান্থ', ch: 'bio2_ch1_taxonomy', matchA: 'Platyhelminthes (যকৃৎকৃমি Fasciola ও ফিতাকৃমি Taenia)', matchB: 'শামুক বা গরু-শূকর মধ্যবর্তী পোষকসহ জটিল পরজীবী লার্ভা দশা', factC: 'পানীয় বা অপরিপক্ব কাঁচা মাংসের মাধ্যমে মানুষের অন্ত্রে সংক্রমণ ঘটায়' },
    { item: 'মাইক্রোফাইলেরিয়া লার্ভা', ch: 'bio2_ch1_taxonomy', matchA: 'Wuchereria bancrofti (গোদ রোগ সৃষ্টিকারী নিমাটোড)', matchB: 'রাতের বেলা মানুষের প্রান্তীয় রক্তে এসে স্ত্রী Culex মশার দেহে প্রবেশ করে', factC: 'লসিকানালি বন্ধ করে পায়ে-হাতে মারাত্মক এলিফ্যান্টিয়াসিস সৃষ্টি করে' },
    { item: 'নটিলাস (Nautilus) ও অক্টোপাস', ch: 'bio2_ch1_taxonomy', matchA: 'Mollusca-র Cephalopoda শ্রেণি (সর্বাধিক উন্নত অমেরুদণ্ডী মস্তিষ্ক)', matchB: 'নটিলাসে বহিঃখোলস থাকে কিন্তু অক্টোপাসে খোলস অনুপস্থিত ও ৮টি বাহু থাকে', factC: 'সাইফন দিয়ে জেট-প্রোপালশনে চলে এবং রক্ষণাত্মক কালি-থলি (Ink sac) আছে' },
    { item: 'রাজকাঁকড়া বা হর্স-শু ক্র্যাব (Limulus)', ch: 'bio2_ch1_taxonomy', matchA: 'Arthropoda-র Chelicerata উপপর্ব (বিছা-মাকড়সার বংশীয় জীবন্ত জীবাশ্ম)', matchB: 'তামাযুক্ত (Cu²⁺) নীল রক্ত ভ্যাকসিনের এন্ডোটক্সিন (LAL) পরীক্ষায় অপরিহার্য', factC: 'কোটি কোটি বছর ধরে প্রায় অপরিবর্তিত দৈহিক গঠন ধরে রেখেছে' },
    { item: 'মাকড়সার বুক-লাং ও চিংড়ির সবুজ গ্রন্থি', ch: 'bio2_ch1_taxonomy', matchA: 'যথাক্রমে অ্যারাকনিডার শ্বসন অঙ্গ ও ক্রাস্টাশিয়ার রেচন অঙ্গ', matchB: 'বুক-লাং বইয়ের পাতার মতো স্তরবিশিষ্ট; সবুজ গ্রন্থি অ্যান্টেনার গোড়ায় অবস্থিত', factC: 'মাকড়সায় ৪ জোড়া (৮টি) পা ও পতঙ্গতে ৩ জোড়া (৬টি) পা থাকে' },
    { item: 'সিলোম্যাক্যান্থ (Latimeria) ও লাংফিশ (Dipnoi)', ch: 'bio2_ch1_taxonomy', matchA: 'Sarcopterygii বা মাংসল-পাখনাযুক্ত আদিম অস্থিময় মাছ', matchB: 'লাংফিশে বায়ুথলি ফুসফুসে রূপান্তরিত হয়ে খরায় কাদায় গ্রীষ্মনিদ্রা (Aestivation) কাটায়', factC: 'মাছ থেকে স্থলজ চতুষ্পদী (Amphibia) উদ্ভবের প্রত্যক্ষ জীবন্ত সাক্ষী' },
    { item: 'স্ফেনোডন (Sphenodon / Tuatara)', ch: 'bio2_ch1_taxonomy', matchA: 'নিউজিল্যান্ডে বসবাসকারী Rhynchocephalia বর্গের সরীসৃপ জীবন্ত জীবাশ্ম', matchB: 'মাথার শীর্ষে একটি তৃতীয় আলোক-সংবেদী পিনিয়াল বা প্যারাইটাল চোখ বিদ্যমান', factC: 'প্রাচীনতম জীবিত সরীসৃপ হিসেবে দ্বৈত-খিলান ডায়াপ্সিড করোটি ধারণ করে' },
    { item: 'প্রোটোথেরিয়া (Echidna ও প্লাটিপাস)', ch: 'bio2_ch1_taxonomy', matchA: 'ডিম পাড়া আদিম স্তন্যপায়ী (Monotremata — ক্লোয়াকা উপস্থিত)', matchB: 'স্তন্যগ্রন্থি থাকলেও স্তনবৃন্ত (Nipples) নেই, ছানারা ত্বকের খাঁজ থেকে দুধ চাটে', factC: 'সরীসৃপ ও স্তন্যপায়ীর মধ্যবর্তী বিবর্তনের জীবন্ত সংযোগকারী প্রাণী' },
    { item: 'মেটাথেরিয়া (ক্যাঙ্গারু ও ওপোসাম)', ch: 'bio2_ch1_taxonomy', matchA: 'অপরিণত ছানা প্রসবকারী ও মার্সুপিয়াম থলিযুক্ত স্তন্যপায়ী (Marsupialia)', matchB: 'প্রকৃত স্থায়ী অমরা দুর্বল থাকায় ভ্রূণ মাতৃথলির ভেতরে দুধ খেয়ে বড় হয়', factC: 'প্রধানত অস্ট্রেলিয়া মহাদেশের ভৌগোলিক বিচ্ছিন্নতায় টিকে আছে' },
    { item: 'অ্যাসিডিয়ান সাগর-ফোয়ারা (Urochordata)', ch: 'bio2_ch1_taxonomy', matchA: 'লার্ভা দশায় লেজে নটোকর্ড ও রিট্রোগ্রেসিভ মেটামরফোসিসে পরিণত স্থির প্রোটোকর্ডেট', matchB: 'পূর্ণাঙ্গ অবস্থায় নটোকর্ড ও পৃষ্ঠীয় স্নায়ুরজ্জু বিলুপ্ত হয়ে টিউনিসিন আবরণী ধারণ করে', factC: 'কর্ডেট পর্বের হয়েও মেরুদণ্ডহীন অবস্থায় সাগরের তলদেশে আটকে থাকে' },
    { item: 'ব্র্যাঙ্কিওস্টোমা (Amphioxus / ল্যান্সলেট)', ch: 'bio2_ch1_taxonomy', matchA: 'Cephalochordata উপপর্ব — মাথা থেকে লেজ পর্যন্ত আজীবন নটোকর্ডযুক্ত', matchB: 'মৌখিক হুড, হুইল অর্গান এবং সোলেনোসাইট নেফ্রিডিয়া যুক্ত', factC: 'আদর্শ আদিম কর্ডেট বৈশিষ্ট্য প্রদর্শনে শ্রেণিকক্ষে স্ট্যান্ডার্ড মডেল' },
    { item: 'অ্যাক্সোলটল লার্ভা ও নিওটেনি (Neoteny)', ch: 'bio2_ch1_taxonomy', matchA: 'Ambystoma মেক্সিকান স্যালামান্ডারের লার্ভা দশায় যৌন পরিপক্বতা লাভ', matchB: 'আয়োডিন বা থাইরক্সিনের অভাবে ফুলকা ধরে রেখেই প্রজননক্ষম হয়ে পড়া (পিডোজেনেসিস)', factC: 'উভচর প্রাণীর অভিযোজনগত রূপান্তর স্থগিত থাকার ক্লাসিক উদাহরণ' },
    { item: 'হেলিকোব্যাক্টর পাইলোরি (Helicobacter pylori)', ch: 'bio2_ch3_digestion', matchA: 'মানুষের পাকস্থলির প্রবল অ্যাসিডে টিকে থাকা সর্পিল গ্রাম নেগেটিভ ব্যাকটেরিয়া', matchB: 'ইউরিয়েজ এনজাইম দিয়ে চারপাশে ক্ষারীয় NH₃ মেঘ তৈরি করে গ্যাস্ট্রিক আলসার ঘটায়', factC: 'ব্যারি মার্শাল ও রবিন ওয়ারেন এই আবিষ্কারের জন্য ২০০৫ সালে চিকিৎসায় নোবেল পান' },
    { item: 'মাইলিন শিথ — শোয়ান কোষ বনাম অলিগোডেন্ড্রোসাইট', ch: 'bio2_ch8_coordination', matchA: 'যথাক্রমে প্রান্তীয় স্নায়ুতন্ত্রে (PNS) এবং কেন্দ্রীয় স্নায়ুতন্ত্রে (CNS) মায়েলিন স্তর গঠনকারী কোষ', matchB: 'একটি শোয়ান কোষ একটি অ্যাক্সন খণ্ড জড়ায়; অলিগোডেন্ড্রোসাইট বহু অ্যাক্সন জড়ায়', factC: 'অটোইমিউন কারণে CNS মায়েলিন নষ্ট হলে মাল্টিপল স্ক্লেরোসিস (MS) হয়' },
    { item: 'অ্যাস্টিগম্যাটিজম ও গ্লুকোমা (চক্ষু রোগ)', ch: 'bio2_ch8_coordination', matchA: 'যথাক্রমে কর্নিয়ার অসম বক্রতা ও অ্যাকুয়াস হিউমার আটকে উচ্চ ইন্ট্রাঅকুলার চাপ (IOP)', matchB: 'অ্যাস্টিগম্যাটিজমে সিলিন্ড্রিক্যাল লেন্স কার্যকর; গ্লুকোমা নীরবে অপটিক স্নায়ু ধ্বংস করে', factC: 'ছানি (Cataract)-তে লেন্স অস্বচ্ছ হয় ও কৃত্রিম IOL লেন্স বসাতে হয়' },
    { item: 'অ্যাটারি নয়—সাইনাসাইটিস: ম্যাক্সিলারি, ফ্রন্টাল, এথময়েড ও স্ফেনয়েড', ch: 'bio2_ch5_respiration', matchA: 'নাসাগহ্বরের চারপাশের বায়ুপূর্ণ ৪ জোড়া প্যারানাজাল সাইনাসের প্রদাহ', matchB: 'ভাইরাস বা ব্যাকটেরিয়া সংক্রমণে শ্লেষ্মা জমে মাথা-মুখমণ্ডলে ভারী ব্যথা হয়', factC: 'সাইনাসগুলো কণ্ঠস্বরের অনুরণন বাড়ায় ও মাথার খুলির ওজন হালকা করে' },
    { item: 'ভ্যাসেকটমি ও টিউবেকটমি (স্থায়ী জন্মনিয়ন্ত্রণ)', ch: 'bio2_ch9_reproduction', matchA: 'যথাক্রমে পুরুষের ভ্যাস ডিফারেন্স ও নারীর ফ্যালোপিয়ান নালি কেটে বেঁধে দেওয়া', matchB: 'যৌন হরমোন উৎপাদন বা কামশক্তি অক্ষুণ্ণ রেখে গ্যামেট মিলন স্থায়ীভাবে বন্ধ করে', factC: 'অস্থায়ী পদ্ধতির মধ্যে ওসিপি (OCP), কপার-টি (IUD) ও ইমপ্ল্যান্ট উল্লেখযোগ্য' },
    { item: 'সিফিলিস ও গনোরিয়া (যৌনবাহিত ব্যাকটেরিয়াল রোগ)', ch: 'bio2_ch9_reproduction', matchA: 'যথাক্রমে Treponema pallidum (স্পাইরোকিট) ও Neisseria gonorrhoeae (ডিপ্লোকক্কাস)', matchB: 'সিফিলিসে ব্যথাহীন শ্যাঙ্কার ঘা ও পরবর্তী স্নায়ু-হৃৎ জটিলতা; গনোরিয়ায় মূত্রনালিতে পুঁজ ও জ্বালাপোড়া', factC: 'প্রাথমিক পর্যায়ে পেনিসিলিন ও সেফালোস্পোরিন অ্যান্টিবায়োটিকে সম্পূর্ণ নিরাময়যোগ্য' },
    { item: 'অ্যামনিওসেন্টেসিস ও ক্রায়োপ্রিজারভেশন', ch: 'bio2_ch9_reproduction', matchA: 'গর্ভের ১৪–২০ সপ্তাহে অ্যামনিওটিক তরল নিয়ে ভ্রূণের ক্রোমোজোম ত্রুটি (ডাউন সিনড্রোম) পরীক্ষা', matchB: 'তরল নাইট্রোজেনে (-১৯৬°C) শুক্রাণু, ডিম্বাণু ও ভ্রূণ দীর্ঘদিন সংরক্ষণ করা', factC: 'কোরিওনিক ভিলাস স্যাম্পলিং (CVS) আরও আগে ১০–১২ সপ্তাহেই করা যায়' },
    { item: 'কর্ডিলেরা নয়—ব্ল্যাডার থেকে মলদ্বার? না, ডেনিসোভা নয়—পেলভিস, ভার্টিব্রা ও সিস্টিক ফাইব্রোসিস', ch: 'bio2_ch11_genetics', matchA: '৭ নম্বর ক্রোমোজোমের CFTR ক্লোরাইড চ্যানেল জিনের প্রচ্ছন্ন অটোসোমাল মিউটেশন', matchB: 'ফুসফুস ও অগ্ন্যাশয়ে অত্যন্ত ঘন ও আঠালো শ্লেষ্মা জমে শ্বাসকষ্ট ও অপুষ্টি ঘটায়', factC: 'ক্লোরাইড আয়ন ঘামের মাধ্যমে বেশি বেরিয়ে যায় বলে রোগীর ঘাম অতিরিক্ত লবণাক্ত হয়' },
    { item: 'ফিনাইলকিটোনিউরিয়া (PKU) ও অ্যালক্যাপটোনিউরিয়া', ch: 'bio2_ch11_genetics', matchA: 'অটোসোমাল রিসেসিভ জন্মগত বিপাকীয় ত্রুটি (গ্যারোডের "Inborn Errors of Metabolism")', matchB: 'PKU-তে ফিনাইলঅ্যালানিন হাইড্রোক্সিলেজ অভাবে বুদ্ধিপ্রতিবন্ধিতা; অ্যালক্যাপটোনিউরিয়ায় মূত্র কালো হয়', factC: 'নবজাতকের স্ক্রিনিং করে ফিনাইলঅ্যালানিন-মুক্ত খাদ্য দিলে PKU-র মস্তিষ্ক-ক্ষতি সম্পূর্ণ ঠেকানো যায়' },
    { item: 'থ্যালাসেমিয়া (α- ও β-থ্যালাসেমিয়া)', ch: 'bio2_ch11_genetics', matchA: 'হিমোগ্লোবিনের α (১৬ নং ক্রোমোজোম) বা β (১১ নং ক্রোমোজোম) গ্লোবিন চেইন সংশ্লেষ হ্রাসজনিত অটোসোমাল প্রচ্ছন্ন রোগ', matchB: 'ভয়াবহ রক্তাল্পতা, যকৃৎ-প্লীহা বড় হওয়া (হ্যাপ্যাটোস্প্লেনোমেগালি) ও ঘন ঘন রক্ত সঞ্চালন প্রয়োজন', factC: 'বিয়ের আগে Hb ইলেকট্রোফোরেসিস পরীক্ষা করে দুটি বাহকের বিয়ে এড়ালে প্রতিরোধ সম্ভব' },
    { item: 'সিকল সেল অ্যানিমিয়া (Glu → Val প্রতিস্থাপন)', ch: 'bio2_ch11_genetics', matchA: '১১ নং ক্রোমোজোমে β-গ্লোবিন জিনের ৬ষ্ঠ কোডনে (GAG → GTG) পয়েন্ট মিউটেশন', matchB: 'কম অক্সিজেনে লোহিত রক্তকণিকা কাস্তের মতো (Sickle-shaped) হয়ে কৈশিকনালিতে আটকে যায়', factC: 'হেটারোজাইগাস বাহকরা আফ্রিকায় P. falciparum ম্যালিগন্যান্ট ম্যালেরিয়ার বিরুদ্ধে প্রাকৃতিক সুরক্ষা পায়' },
    { item: 'ম্যান্ডেলিয়ান ও এক্স-লিঙ্কড রিসেসিভ "হিমোফিলিয়া-A" এর বিখ্যাত ইতিহাস', ch: 'bio2_ch11_genetics', matchA: 'রানি ভিক্টোরিয়ার মাধ্যমে ইউরোপের রাজপরিবারগুলোতে ছড়িয়ে পড়া "রয়েল ডিজিজ"', matchB: 'ফ্যাক্টর-VIII জিনের ত্রুটিতে সামান্য কাটায় বা অস্থিসন্ধিতে অনির্দিষ্ট রক্তক্ষরণ হতে থাকে', factC: 'রিকম্বিন্যান্ট ফ্যাক্টর-VIII ইনজেকশনের মাধ্যমে আধুনিক চিকিৎসা দেওয়া হয়' },
    { item: 'ABO রক্ত গ্রুপের মাল্টিপল অ্যালিল (Iᴬ, Iᴮ, i — ৯নং ক্রোমোজোম)', ch: 'bio2_ch11_genetics', matchA: '৩টি অ্যালিল থেকে মানুষে ৬টি জিনোটাইপ ও ৪টি ফেনোটাইপ সৃষ্টি হয়', matchB: 'Iᴬ ও Iᴮ উভয়েই i-এর ওপর প্রকট এবং নিজেরা পরস্পরের সাথে সহ-প্রকট (Codominant — AB গ্রুপ)', factC: 'সন্তান O গ্রুপ হলে পিতামাতা Iᴬi × Iᴮi বা এমন হেটারোজাইগাস হতে পারে কিন্তু AB × AB অসম্ভব' },
    { item: 'লিংকিং ও ক্রসিং ওভার (থॉमাস হান্ট মর্গান ও ড্রসোফিলা)', ch: 'bio2_ch11_genetics', matchA: 'একই ক্রোমোজোমে কাছাকাছি অবস্থিত জিনগুলোর একসাথে পরবর্তী বংশে যাওয়ার প্রবণতা (Linkage)', matchB: 'জিনদ্বয়ের দূরত্ব যত বেশি হয়, প্যাকাইটিনে ক্রসিং ওভার ও রিকম্বিন্যান্ট ফ্রিকোয়েন্সি তত বাড়ে (১% = ১ ম্যাপ ইউনিট / সেন্টিমর্গান)', factC: 'সর্বপ্রথম অ্যালফ্রেড স্টুর্টেভ্যান্ট ড্রসোফিলার জেনেটিক ম্যাপ অঙ্কন করেন' },
  ];

  const qzA = crispZoo.map((c) => c.matchA);
  const qzB = crispZoo.map((c) => c.matchB);
  const qzC = crispZoo.map((c) => c.factC);
  const qzI = crispZoo.map((c) => c.item);

  crispZoo.forEach((c, idx) => {
    const vl =
      c.ch === 'bio2_ch4_blood'
        ? 'heart_cardiac'
        : c.ch === 'bio2_ch5_respiration'
        ? 'bohr_curve'
        : 'mitosis_cell';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানের পরিভাষায় "${c.item}" মূলত কোন শ্রেণি, জীবাণু বা ধারণাকে নির্দেশ করে?`,
        correct: c.matchA,
        distractors: pickPool(c.matchA, qzA, idx + 2),
        explanation: `${c.item} → ${c.matchA}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শ্রেণিবিন্যাস ও চিকিৎসাবিজ্ঞান',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${c.item}"-এর প্রধান জৈবিক প্রক্রিয়া বা রোগতাত্ত্বিক বৈশিষ্ট্য কোনটি?`,
        correct: c.matchB,
        distractors: pickPool(c.matchB, qzB, idx + 4),
        explanation: `${c.item}: ${c.matchB}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শারীরবৃত্তীয় বিশ্লেষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'board',
        question: `"${c.item}" সম্পর্কে নিচের কোন গুরুত্বপূর্ণ তথ্যটি মনে রাখা আবশ্যক?`,
        correct: c.factC,
        distractors: pickPool(c.factC, qzC, idx + 6),
        explanation: `${c.item}: ${c.factC}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · উচ্চ-গুরুত্ব তথ্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${c.matchA}" — বর্ণিত বৈশিষ্ট্য বা শ্রেণিবিভাগের মূল আলোচ্য বিষয় কোনটি?`,
        correct: c.item,
        distractors: pickPool(c.item, qzI, idx + 8),
        explanation: `এই বিবরণ ${c.item}-এর ক্ষেত্রে প্রযোজ্য।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · পুনরালোচনা',
      })
    );
  });

  return list;
}
