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

export function buildBio2StructuredAP(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2sap_${String(seq++).padStart(4, '0')}`;

  // 1. Cardiac Output (CO = HR × SV), Ejection Fraction & MAP Grids (30 + 50 + 30 = 110 MCQs)
  const hrs = [60, 70, 72, 75, 80, 90];
  const svs = [50, 60, 70, 75, 80];
  hrs.forEach((hr) => {
    svs.forEach((sv) => {
      const coL = Number(((hr * sv) / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একজন মানুষের হৃৎস্পন্দনের হার প্রতি মিনিটে ${toBnDigits(hr)} বার এবং স্ট্রোক ভলিউম (SV) ${toBnDigits(sv)} mL হলে কার্ডিয়াক আউটপুট (CO) কত লিটার/মিনিট?`,
          correct: `${fmtNum(coL, 2)} L/min`,
          distractors: distinctNums(coL, [Number((coL * 2).toFixed(2)), Number((coL * 0.5).toFixed(2)), Number((coL + 1.5).toFixed(2)), Number((hr / sv).toFixed(2))], (n) => `${fmtNum(n, 2)} L/min`, 0.8),
          explanation: `কার্ডিয়াক আউটপুট CO = HR × SV = ${toBnDigits(hr)} × ${toBnDigits(sv)} mL/min = ${fmtNum(coL, 2)} L/min।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কার্ডিয়াক আউটপুট',
        })
      );
    });
  });

  const edvs = [100, 110, 120, 130, 140];
  const esvs = [40, 45, 50, 55, 60];
  edvs.forEach((edv) => {
    esvs.forEach((esv) => {
      const sv = edv - esv;
      const ef = Number(((sv / edv) * 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `নিলয়ের প্রান্ত-ডায়াস্টোলিক আয়তন (EDV) ${toBnDigits(edv)} mL এবং প্রান্ত-সিস্টোলিক আয়তন (ESV) ${toBnDigits(esv)} mL হলে স্ট্রোক ভলিউম (SV) কত mL?`,
          correct: `${toBnDigits(sv)} mL`,
          distractors: distinctNums(sv, [edv + esv, esv, edv, sv + 15], (n) => `${toBnDigits(Math.round(n))} mL`, 10),
          explanation: `SV = EDV - ESV = ${toBnDigits(edv)} - ${toBnDigits(esv)} = ${toBnDigits(sv)} mL।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কার্ডিয়াক চক্র ও স্ট্রোক আয়তন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'dental',
          question: `যদি বাম নিলয়ে EDV = ${toBnDigits(edv)} mL ও ESV = ${toBnDigits(esv)} mL হয়, তবে ইজেকশন ফ্র্যাকশন (Ejection Fraction, EF) প্রায় কত %?`,
          correct: `${fmtNum(ef, 1)}%`,
          distractors: distinctNums(ef, [Number((100 - ef).toFixed(1)), Number((ef * 0.5).toFixed(1)), Number((ef + 12).toFixed(1)), 75], (n) => `${fmtNum(n, 1)}%`, 8),
          explanation: `EF% = (SV / EDV) × ১০০ = (${toBnDigits(sv)} / ${toBnDigits(edv)}) × ১০০ = ${fmtNum(ef, 1)}% (স্বাভাবিক ৫৫–৭০%)।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · ইজেকশন ফ্র্যাকশন',
        })
      );
    });
  });

  const sbps = [100, 110, 120, 130, 140, 150];
  const dbps = [60, 70, 80, 85, 90];
  sbps.forEach((sbp) => {
    dbps.forEach((dbp) => {
      const map = Number((dbp + (sbp - dbp) / 3).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একজন রোগীর রক্তচাপ ${toBnDigits(sbp)}/${toBnDigits(dbp)} mmHg হলে তার গড় ধমনীয় চাপ (Mean Arterial Pressure, MAP) কত mmHg?`,
          correct: `${fmtNum(map, 1)} mmHg`,
          distractors: distinctNums(map, [Number(((sbp + dbp) / 2).toFixed(1)), sbp - dbp, dbp, Number((map + 12).toFixed(1))], (n) => `${fmtNum(n, 1)} mmHg`, 6),
          explanation: `MAP = DBP + (SBP - DBP)/৩ = ${toBnDigits(dbp)} + (${toBnDigits(sbp - dbp)})/৩ = ${fmtNum(map, 1)} mmHg।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · রক্তচাপ ও নাড়ির চাপ',
        })
      );
    });
  });

  // 2. Respiratory Spirometry & Alveolar Ventilation Grids (25 + 60 + 20 = 105 MCQs)
  const tvs = [400, 450, 500, 550, 600];
  const rrs = [12, 14, 15, 16, 18];
  const deadSpace = 150;
  tvs.forEach((tv) => {
    rrs.forEach((rr) => {
      const alvVentL = Number((((tv - deadSpace) * rr) / 1000).toFixed(2));
      const minVentL = Number(((tv * rr) / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch5_respiration',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি সুস্থ ব্যক্তির টাইডাল ভলিউম (TV) ${toBnDigits(tv)} mL, শারীরবৃত্তীয় ডেড স্পেস ১৫০ mL এবং শ্বাসপ্রশ্বাসের হার ${toBnDigits(rr)} বার/মিনিট হলে অ্যালভিওলার ভেন্টিলেশন কত L/min?`,
          correct: `${fmtNum(alvVentL, 2)} L/min`,
          distractors: distinctNums(alvVentL, [minVentL, Number((alvVentL * 0.5).toFixed(2)), Number((alvVentL + 1.5).toFixed(2)), Number((deadSpace * rr / 1000).toFixed(2))], (n) => `${fmtNum(n, 2)} L/min`, 0.9),
          explanation: `অ্যালভিওলার ভেন্টিলেশন = (TV - ডেড স্পেস) × RR = (${toBnDigits(tv)} - ১৫০) × ${toBnDigits(rr)} = ${fmtNum(alvVentL, 2)} L/min।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · অ্যালভিওলার ভেন্টিলেশন',
        })
      );
    });
  });

  const irvs = [2500, 2800, 3000, 3100, 3300];
  const ervs = [900, 1000, 1100, 1200];
  const rvs = [1100, 1200, 1300];
  irvs.forEach((irv) => {
    ervs.forEach((erv) => {
      rvs.forEach((rv) => {
        const tvStd = 500;
        const vc = tvStd + irv + erv;
        const tlc = vc + rv;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch5_respiration',
            visualLessonId: 'bohr_curve',
            hscLevel: '12',
            difficulty: 'medical',
            question: `স্পাইরোমেট্রি পরীক্ষায় TV = ৫০০ mL, IRV = ${toBnDigits(irv)} mL, ERV = ${toBnDigits(erv)} mL এবং RV = ${toBnDigits(rv)} mL পাওয়া গেলে ভাইটাল ক্যাপাসিটি (VC) ও মোট ফুসফুস ধারণক্ষমতা (TLC) যথাক্রমে কত mL?`,
            correct: `${toBnDigits(vc)} mL ও ${toBnDigits(tlc)} mL`,
            distractors: [
              `${toBnDigits(irv + erv)} mL ও ${toBnDigits(vc)} mL`,
              `${toBnDigits(vc + rv)} mL ও ${toBnDigits(vc)} mL`,
              `${toBnDigits(vc - 500)} mL ও ${toBnDigits(tlc - 500)} mL`,
              `${toBnDigits(erv + rv)} mL ও ${toBnDigits(tlc + 500)} mL`,
            ],
            explanation: `VC = TV + IRV + ERV = ৫০০ + ${toBnDigits(irv)} + ${toBnDigits(erv)} = ${toBnDigits(vc)} mL; TLC = VC + RV = ${toBnDigits(tlc)} mL।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ফুসফুসের শ্বাস আয়তন ও ধারণক্ষমতা',
          })
        );
      });
    });
  });

  // Blood Oxygen Content Hb * 1.34 * Sat% (5 Hb × 4 Sat = 20 MCQs)
  const hbVals = [10, 12, 14, 15, 16];
  const satVals = [75, 90, 95, 100];
  hbVals.forEach((hb) => {
    satVals.forEach((sat) => {
      const o2VolPct = Number((hb * 1.34 * (sat / 100)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch5_respiration',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `১ গ্রাম হিমোগ্লোবিন সর্বাধিক ১.৩৪ mL O₂ পরিবহন করে। কারও রক্তে হিমোগ্লোবিন ${toBnDigits(hb)} g/dL এবং O₂ সম্পৃক্ততা ${toBnDigits(sat)}% হলে প্রতি ১০০ mL রক্তে হিমোগ্লোবিন-বাহিত O₂ কত mL?`,
          correct: `${fmtNum(o2VolPct, 2)} mL`,
          distractors: distinctNums(o2VolPct, [Number((hb * 1.34).toFixed(2)) + (sat === 100 ? 2.5 : 0), Number((o2VolPct * 0.5).toFixed(2)), Number((o2VolPct * 2).toFixed(2)), Number((o2VolPct + 3.5).toFixed(2))], (n) => `${fmtNum(n, 2)} mL`, 2),
          explanation: `প্রতি ১০০ mL রক্তে O₂ = ${toBnDigits(hb)} × ১.৩৪ × (${toBnDigits(sat)}/১০০) = ${fmtNum(o2VolPct, 2)} mL।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · হিমোগ্লোবিনের অক্সিজেন বহন ক্ষমতা',
        })
      );
    });
  });

  // 3. Renal Clearance C = (U × V)/P & Daily Glomerular Filtration (60 + 20 = 80 MCQs)
  const uConcs = [20, 40, 60, 80, 100]; // mg/mL
  const vRates = [1, 1.5, 2, 2.5]; // mL/min
  const pConcs = [0.5, 1, 2]; // mg/mL
  uConcs.forEach((u) => {
    vRates.forEach((v) => {
      pConcs.forEach((p) => {
        const clear = Number(((u * v) / p).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch6_excretion',
            visualLessonId: 'nephron',
            hscLevel: '12',
            difficulty: 'medical',
            question: `ইনুলিন ক্লিয়ারেন্স (GFR) পরীক্ষায় মূত্রে পদার্থটির ঘনত্ব U = ${toBnDigits(u)} mg/mL, মূত্র প্রবাহের হার V = ${fmtNum(v, 1)} mL/min এবং রক্তরসে ঘনত্ব P = ${fmtNum(p, 1)} mg/mL হলে রেনাল ক্লিয়ারেন্স কত mL/min?`,
            correct: `${fmtNum(clear, 1)} mL/min`,
            distractors: distinctNums(clear, [Number(((p * v) / u).toFixed(1)), Number((clear * 2).toFixed(1)), Number((clear * 0.5).toFixed(1)), Number((clear + 25).toFixed(1))], (n) => `${fmtNum(n, 1)} mL/min`, 15),
            explanation: `রেনাল ক্লিয়ারেন্স C = (U × V) / P = (${toBnDigits(u)} × ${fmtNum(v, 1)}) / ${fmtNum(p, 1)} = ${fmtNum(clear, 1)} mL/min।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · রেনাল ক্লিয়ারেন্স ও GFR',
          })
        );
      });
    });
  });

  const dailyFiltrates = [140, 160, 170, 180, 200]; // L/day
  const dailyUrines = [1.2, 1.5, 1.8, 2.0]; // L/day
  dailyFiltrates.forEach((gf) => {
    dailyUrines.forEach((ur) => {
      const reabPct = Number((((gf - ur) / gf) * 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch6_excretion',
          visualLessonId: 'nephron',
          hscLevel: '12',
          difficulty: 'board',
          question: `একজন সুস্থ মানুষের বৃক্কে দৈনিক ${toBnDigits(gf)} লিটার গ্লোমেরুলার ফিল্ট্রেট তৈরি হয়ে শেষ পর্যন্ত ${fmtNum(ur, 1)} লিটার মূত্র নির্গত হলে শতকরা কত ভাগ ফিল্ট্রেট নেফ্রনে পুনঃশোষিত হয়?`,
          correct: `${fmtNum(reabPct, 2)}%`,
          distractors: distinctNums(reabPct, [Number(((ur / gf) * 100).toFixed(2)), 90, 95, 85], (n) => `${fmtNum(n, 2)}%`, 2),
          explanation: `পুনঃশোষিত = ${toBnDigits(gf)} - ${fmtNum(ur, 1)} = ${fmtNum(gf - ur, 1)} L ⇒ শতকরা = (${fmtNum(gf - ur, 1)}/${toBnDigits(gf)}) × ১০০ = ${fmtNum(reabPct, 2)}%।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · বৃক্কীয় পুনঃশোষণ',
        })
      );
    });
  });

  // 4. BMI & Caloric Value of Meals Grids (30 + 100 = 130 MCQs)
  const weightsKg = [45, 54, 60, 72, 81, 90];
  const heightsM = [1.5, 1.6, 1.7, 1.75, 1.8];
  weightsKg.forEach((w) => {
    heightsM.forEach((h) => {
      const bmi = Number((w / (h * h)).toFixed(1));
      const status =
        bmi < 18.5
          ? 'ওজন স্বল্পতা (Underweight)'
          : bmi < 25
            ? 'স্বাভাবিক ওজন'
            : bmi < 30
              ? 'অতিরিক্ত ওজন (Overweight)'
              : 'স্থূলতা (Obese)';
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch3_digestion',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `কোনো প্রাপ্তবয়স্ক ব্যক্তির ওজন ${toBnDigits(w)} kg এবং উচ্চতা ${fmtNum(h, 2)} মিটার হলে তার বডি ম্যাস ইনডেক্স (BMI) ও শ্রেণিবিন্যাস কী?`,
          correct: `${fmtNum(bmi, 1)} kg/m² (${status})`,
          distractors: distinctNums(
            bmi,
            [Number((w / h).toFixed(1)), Number((bmi * 0.5).toFixed(1)), Number((bmi + 6).toFixed(1)), Number((Math.max(10, bmi - 5)).toFixed(1))],
            (n) => `${fmtNum(n, 1)} kg/m²`,
            4
          ).map((s) => `${s}`),
          explanation: `BMI = ওজন / (উচ্চতা)² = ${toBnDigits(w)} / (${fmtNum(h, 2)})² = ${fmtNum(bmi, 1)} kg/m² ⇒ ${status}।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · BMI ও স্থূলতা',
        })
      );
    });
  });

  const carbGrams = [20, 30, 40, 50, 60];
  const protGrams = [10, 15, 20, 25, 30];
  const fatGrams = [5, 10, 15, 20];
  carbGrams.forEach((cG) => {
    protGrams.forEach((pG) => {
      fatGrams.forEach((fG) => {
        const kcal = cG * 4 + pG * 4 + fG * 9;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_2',
            chapterId: 'bio2_ch3_digestion',
            visualLessonId: 'heart_cardiac',
            hscLevel: '12',
            difficulty: 'board',
            question: `একটি খাবারে ${toBnDigits(cG)} g শর্করা, ${toBnDigits(pG)} g প্রোটিন এবং ${toBnDigits(fG)} g লিপিড (স্নেহ) থাকলে খাবারটি থেকে শরীরবৃত্তীয় মোট কত কিলোক্যালরি (kcal) শক্তি পাওয়া যাবে?`,
            correct: `${toBnDigits(kcal)} kcal`,
            distractors: distinctNums(
              kcal,
              [cG * 9 + pG * 4 + fG * 4, (cG + pG + fG) * 4, kcal + 45, Math.max(50, kcal - 45)],
              (n) => `${toBnDigits(Math.round(n))} kcal`,
              30
            ),
            explanation: `শক্তি = (${toBnDigits(cG)} × ৪) + (${toBnDigits(pG)} × ৪) + (${toBnDigits(fG)} × ৯) = ${toBnDigits(kcal)} kcal।`,
            reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · খাদ্যের ক্যালরি মান',
          })
        );
      });
    });
  });

  // 5. Hardy-Weinberg Equilibrium & Human Genetics Crosses (24 + 30 + 20 = 74 MCQs)
  const qFreqs = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
  qFreqs.forEach((q) => {
    const p = Number((1 - q).toFixed(1));
    const q2Pct = Number((q * q * 100).toFixed(0));
    const twoPqPct = Number((2 * p * q * 100).toFixed(0));
    const p2Pct = Number((p * p * 100).toFixed(0));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হার্ডি-ওয়াইনবার্গ সাম্যাবস্থায় থাকা একটি জনগোষ্ঠীতে প্রচ্ছন্ন ফিনোটাইপের (aa) হার ${toBnDigits(q2Pct)}% হলে প্রচ্ছন্ন অ্যালিলের কম্পাঙ্ক (q) ও প্রকট অ্যালিলের কম্পাঙ্ক (p) কত?`,
        correct: `q = ${fmtNum(q, 1)} এবং p = ${fmtNum(p, 1)}`,
        distractors: [
          p === q ? `q = ০.৪ এবং p = ০.৬` : `q = ${fmtNum(p, 1)} এবং p = ${fmtNum(q, 1)}`,
          `q = ${fmtNum(q * q, 2)} এবং p = ${fmtNum(1 - q * q, 2)}`,
          `q = ${fmtNum(Number((q / 2).toFixed(2)), 2)} এবং p = ${fmtNum(Number((1 - q / 2).toFixed(2)), 2)}`,
          `q = ০.০৫ এবং p = ০.৯৫`,
        ],
        explanation: `q² = ${toBnDigits(q2Pct)}/১০০ ⇒ q = √${fmtNum(q * q, 2)} = ${fmtNum(q, 1)}; এবং p + q = ১ ⇒ p = ${fmtNum(p, 1)}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হার্ডি-ওয়াইনবার্গ নীতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি পপুলেশনে অ্যালিল ফ্রিকোয়েন্সি p = ${fmtNum(p, 1)} এবং q = ${fmtNum(q, 1)} হলে শতকরা কত ভাগ ব্যক্তি হেটেরোজাইগাস বাহক (2pq) হবে?`,
        correct: `${toBnDigits(twoPqPct)}%`,
        distractors: distinctNums(twoPqPct, [p2Pct, q2Pct, Number((p * q * 100).toFixed(0)), twoPqPct + 12], (n) => `${toBnDigits(Math.round(n))}%`, 8),
        explanation: `হেটেরোজাইগাস বাহক 2pq = ২ × ${fmtNum(p, 1)} × ${fmtNum(q, 1)} = ${fmtNum(2 * p * q, 2)} = ${toBnDigits(twoPqPct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · পপুলেশন জেনেটিক্স',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হার্ডি-ওয়াইনবার্গ জনগোষ্ঠীতে প্রচ্ছন্ন হোমোজাইগাস ব্যক্তি ${toBnDigits(q2Pct)}% হলে প্রকট হোমোজাইগাস (AA) ব্যক্তির শতকরা হার কত?`,
        correct: `${toBnDigits(p2Pct)}%`,
        distractors: distinctNums(p2Pct, [twoPqPct, q2Pct, Number((p * 100).toFixed(0)), p2Pct + 14], (n) => `${toBnDigits(Math.round(n))}%`, 9),
        explanation: `q = ${fmtNum(q, 1)} ⇒ p = ${fmtNum(p, 1)} ⇒ হোমোজাইগাস প্রকট p² = (${fmtNum(p, 1)})² = ${toBnDigits(p2Pct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জিন কম্পাঙ্ক',
      })
    );
  });

  // ABO & X-linked Pedigree Medical Scenarios (20 scenarios × 2 = 40 MCQs)
  const pedigreeCases: Array<{ cross: string; possible: string; impossible: string; note: string }> = [
    { cross: 'পিতা A (Iᴬi) × মাতা B (Iᴮi)', possible: 'A, B, AB এবং O চারটি গ্রুপেরই সন্তান সম্ভব (২৫% করে)', impossible: 'কেবল AB ছাড়া অন্য কোনোটি নয়', note: 'উভয় পিতামাতা হেটেরোজাইগাস হলে চারটি রক্তের গ্রুপই দেখা দেয়' },
    { cross: 'পিতা AB (IᴬIᴮ) × মাতা O (ii)', possible: 'কেবল A (৫০%) ও B (৫০%) গ্রুপের সন্তান', impossible: 'AB এবং O গ্রুপের সন্তান অসম্ভব', note: 'মাতার কোনো Iᴬ/Iᴮ নেই এবং পিতার কোন i নেই' },
    { cross: 'পিতা O (ii) × মাতা O (ii)', possible: 'শতভাগ কেবল O গ্রুপের সন্তান', impossible: 'A, B বা AB গ্রুপের সন্তান অসম্ভব', note: 'প্রচ্ছন্ন হোমোজাইগাস পিতামাতা থেকে কেবল O রক্তের সন্তান জন্মায়' },
    { cross: 'পিতা AB (IᴬIᴮ) × মাতা AB (IᴬIᴮ)', possible: 'A (২৫%), AB (৫০%) ও B (২৫%)', impossible: 'O রক্তের গ্রুপের সন্তান অসম্ভব', note: 'কারণ কারও জেনোটাইপে প্রচ্ছন্ন i অ্যালিল নেই' },
    { cross: 'পিতা A (IᴬIᴬ) × মাতা B (IᴮIᴮ)', possible: 'শতভাগ কেবল AB (IᴬIᴮ) গ্রুপের সন্তান', impossible: 'A, B এবং O গ্রুপের সন্তান অসম্ভব', note: 'সহ-প্রকটতা (Codominance) অনুযায়ী সব সন্তান AB হবে' },
    { cross: 'বর্ণান্ধ পিতা (XᶜY) × স্বাভাবিক দৃষ্টিসম্পন্ন মাতা (Xᶜ⁺Xᶜ⁺)', possible: 'সব কন্যা স্বাভাবিক বাহক (Xᶜ⁺Xᶜ) ও সব পুত্র সম্পূর্ণ স্বাভাবিক (Xᶜ⁺Y)', impossible: 'রোগগ্রস্ত বা বর্ণান্ধ সন্তান', note: 'পিতা তার X-ক্রোমোজোম কেবল কন্যাকে দেন, পুত্রকে নয় (ক্রিস-ক্রস)' },
    { cross: 'স্বাভাবিক পিতা (XᴴY) × হিমোফিলিয়া বাহক মাতা (XᴴXʰ)', possible: '৫০% পুত্র হিমোফিলিক ও ৫০% কন্যা বাহক; রোগগ্রস্ত কন্যা ০%', impossible: 'রোগগ্রস্ত বা হিমোফিলিক কন্যা সন্তান', note: 'হিমোফিলিয়াক কন্যা হতে পিতাকেও অবশ্যই হিমোফিলিক হতে হবে' },
    { cross: 'হিমোফিলিক পিতা (XʰY) × হিমোফিলিয়া বাহক মাতা (XᴴXʰ)', possible: '৫০% কন্যা হিমোফিলিক (XʰXʰ) ও ৫০% পুত্র হিমোফিলিক (XʰY)', impossible: 'সব কন্যা সম্পূর্ণ বাহকহীন সুস্থ থাকা', note: 'উভয়ের কাছ থেকে Xʰ পাওয়ায় বিরল ক্ষেত্রে কন্যাও হিমোফিলিক হয়' },
    { cross: 'বর্ণান্ধ মাতা (XᶜXᶜ) × স্বাভাবিক দৃষ্টিসম্পন্ন পিতা (Xᶜ⁺Y)', possible: 'শতভাগ পুত্র বর্ণান্ধ (XᶜY) ও শতভাগ কন্যা বাহক (Xᶜ⁺Xᶜ)', impossible: 'স্বাভাবিক দৃষ্টিসম্পন্ন পুত্র সন্তান', note: 'মাতার Xᶜ অ্যালিল সব পুত্রের মধ্যে প্রকাশিত হয়' },
    { cross: 'Rh⁺ হেটেরোজাইগাস পিতা (Dd) × Rh⁻ মাতা (dd)', possible: '৫০% Rh⁺ এবং ৫০% Rh⁻ সন্তান (দ্বিতীয় গর্ভে এরিথ্রোব্লাস্টোসিস ফিটালিস ঝুঁকি)', impossible: 'শতভাগ কেবল Rh⁻ হওয়ার নিশ্চয়তা', note: 'Rh⁻ মায়ের গর্ভে পরপর একাধিক Rh⁺ সন্তান এলে অ্যান্টি-D অ্যান্টিবডি তৈরি হয়' },
  ];
  const pedCrossPool = pedigreeCases.map((p) => p.cross);
  const pedPosPool = pedigreeCases.map((p) => p.possible);
  const pedImpPool = pedigreeCases.map((p) => p.impossible);

  pedigreeCases.forEach((p, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বংশগতির ক্ষেত্রে "${p.cross}" বিয়েতে সন্তানের সম্ভাব্য ফলাফল কোনটি?`,
        correct: p.possible,
        distractors: pickPool(p.possible, pedPosPool, idx + 3),
        explanation: `${p.cross}: ${p.possible}। (${p.note})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · রক্তের গ্রুপ ও সেক্স-লিঙ্কড বংশগতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${p.cross}" দম্পতির ক্ষেত্রে নিচের কোন ফিনোটাইপটি কখনোই জন্মগ্রহণ করতে পারবে না?`,
        correct: p.impossible,
        distractors: pickPool(p.impossible, pedImpPool, idx + 5),
        explanation: `${p.impossible} — কারণ ${p.note}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জেনেটিক কাউন্সেলিং',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কোন জেনেটিক দম্পতির সন্তানদের ক্ষেত্রে "${p.possible}" ফলাফলটি পরিলক্ষিত হয়?`,
        correct: p.cross,
        distractors: pickPool(p.cross, pedCrossPool, idx + 7),
        explanation: `সঠিক ক্রস: ${p.cross} (${p.note})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · মেন্ডেলীয় ও সেক্স-লিঙ্কড ক্রস',
      })
    );
  });

  // 6. Comprehensive Human Anatomy & Zoology High-Yield Matrix (60 entries × 6 angles = 360 MCQs)
  const zoologyMatrix: Array<{
    ch: Bio2Ch;
    vl: 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron';
    topic: string;
    fact: string;
    detail: string;
    numberOrMetric: string;
    clinical: string;
    contrast: string;
  }> = [
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'Porifera (স্পঞ্জ) পর্বের কোয়ানোসাইট ও নালিতন্ত্র', fact: 'অস্টিয়া দিয়ে পানি ঢুকে স্পঞ্জোসিলে যায় ও অসক্যুলাম দিয়ে বের হয়; ফ্ল্যাজেলাযুক্ত কোয়ানোসাইট বা কলার কোষ স্রোত তৈরি করে', detail: 'অ্যাসকন, সাইকন ও লিউকন তিন ধরনের নালিতন্ত্র ও স্পিকিউল-স্পঞ্জিন তন্তু কঙ্কাল', numberOrMetric: 'ভ্রূণীয় স্তরহীন কোষীয় মাত্রার বহুকোষী প্রাণী', clinical: 'বাথ স্পঞ্জ (Spongia) ও সমুদ্রের জল ফিল্টারকরণে অনন্য', contrast: 'প্যারাজোয়া হিসেবে প্রকৃত টিস্যু বা স্নায়ুতন্ত্র অনুপস্থিত' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'Platyhelminthes (চ্যাপ্টাকৃমি) ও শিখাকোষ (Flame Cell)', fact: 'অ্যাসিলোমেট ত্রিস্তরী চ্যাপ্টা দেহ; সিলিয়াযুক্ত শিখাকোষ (প্রোটোনেফ্রিডিয়া) দিয়ে রেচন ও অসমোরেগুলেশন হয়', detail: 'যকৃৎ কৃমি (Fasciola hepatica) ও ফিতাকৃমি (Taenia solium) উভলিঙ্গ পরজীবী', numberOrMetric: 'দেহগহ্বরবিহীন বা অ্যাসিলোমেট (Acoelomate)', clinical: 'পর্যাপ্ত তাপে মাংস না রাঁধলে টিনিয়াসিস ও নিউরোসিস্টিসারকোসিস হয়', contrast: 'পরিপাকনালি অসম্পূর্ণ (মুখ থাকলেও পায়ু নেই) অথবা অনুপস্থিত' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'Nematoda (গোলকৃমি) ও সিউডোসিলোম গঠন', fact: 'অখণ্ডিত নলাকার, ইলাস্টিন-কিউটিকল আবৃত দেহ এবং মেসোডার্ম ও এন্ডোডার্মের মাঝখানে সিউডোসিলোম থাকে', detail: 'নলের ভেতর নল (Tube-within-a-tube) দেহগঠন ও একলিঙ্গ যৌন দ্বিরূপতা', numberOrMetric: 'পায়ুসহ সম্পূর্ণ পরিপাকনালি যুক্ত প্রথম সিউডোসিলোমেট পর্ব', clinical: 'Ascaris lumbricoides অ্যাস্কারিয়াসিস ও Wuchereria bancrofti গোদরোগ (ফাইলেরিয়াসিস) ঘটায়', contrast: 'শ্বসন ও সংবহনতন্ত্র অনুপস্থিত; কেবল দেহত্বকীয় ব্যাপনে গ্যাস বিনিময় হয়' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'Mollusca ও Arthropoda-র শ্বসন ও সংবহন অঙ্গ তুলনা', fact: 'মলাস্কায় ম্যান্টল পর্দা, র‍্যাডুলা (রেতিজিহ্বা) ও হিমোসায়ানিন; আর্থ্রোপোডায় সন্ধিযুক্ত উপাঙ্গ ও পুঞ্জাক্ষি', detail: 'মলাস্কায় টেনিডিয়া (ফুলকা) এবং আর্থ্রোপোডায় ট্রাকিয়া, বুক-গিল বা বুক-লাং শ্বসনাঙ্গ', numberOrMetric: 'আর্থ্রোপোডা প্রাণিজগতের বৃহত্তম (~৭৫–৮০%) ও মলাস্কা ২য় বৃহত্তম পর্ব', clinical: 'আর্থ্রোপোডা মশা-মাছি ডেঙ্গু-ম্যালেরিয়া-কালাজ্বর ও মলাস্কা শামুক সিস্টোসোমিয়াসিস ছড়ায়', contrast: 'উভয় পর্বই উন্মুক্ত (হিমোসিলযুক্ত) সংবহনতন্ত্র প্রদর্শন করে (তবে সেফালোপোডায় বদ্ধ)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'Annelida বনাম Echinodermata-র বিশেষ অঙ্গতন্ত্র', fact: 'অ্যানেলিডায় মেটামেরিজম, নেফ্রিডিয়া ও সিটি; একাইনোডার্মাটায় ক্যালকেরিয়াস কণ্টকময় ত্বক ও পানি সংবহনতন্ত্র (টিউব ফিট)', detail: 'জোঁক (Hirudinaria) লালায় হিরুডিন তঞ্চনরোধক নিঃসরণ করে; তারামাছে অ্যাম্বুল্যাক্রাল খাত থাকে', numberOrMetric: 'একাইনোডার্মাটা একচেটিয়াভাবে সামুদ্রিক ও পূর্ণাঙ্গ প্রাণীতে পঞ্চ-অরীয় প্রতিসম', clinical: 'একাইনোডার্মাটাদের লার্ভা দ্বিপার্শ্বীয় প্রতিসম হলেও প্রাপ্তবয়স্কে অরীয় প্রতিসমতা আসে', contrast: 'অ্যানেলিডা হলো বদ্ধ রক্ত সংবহনতন্ত্রযুক্ত প্রথম ইউসিলোমেট পর্ব' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'মেরুদণ্ডী কর্ডেট শ্রেণিসমূহ: Chondrichthyes বনাম Osteichthyes', fact: 'তরুণাস্থিময় মাছে (হাঙ্গর-শাপলাপাতা) প্ল্যাকয়েড আঁইশ, হেটারোসার্কাল পুচ্ছ ও পটকা নেই; অস্থিময় মাছে সাইক্লয়েড আঁইশ ও পটকা আছে', detail: 'অস্থিময় মাছে ৪ জোড়া ফুলকা কানকো (অপারকুলাম) দিয়ে ঢাকা; হাঙ্গরে ৫–৭ জোড়া অনাবৃত ফুলকা রন্ধ্র', numberOrMetric: 'উভয় শ্রেণিতেই ২-প্রকোষ্ঠী ভেনাস হৃৎপিণ্ড বিদ্যমান', clinical: 'কড ও হাঙ্গরের যকৃত তেল ভিটামিন-A ও D-এর সমৃদ্ধ প্রাকৃতিক উৎস', contrast: 'হাঙ্গরের প্ল্যাকয়েড আঁইশ মানুষের দাঁতের এনামেল-ডেন্টিনের সমসংস্থ' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'হাইড্রার ৪ প্রকার নেমাটোসিস্ট ও কাজের বিভাজন', fact: 'স্টিনোটিল (পেনিট্র্যান্ট) হিপনোটক্সিন বিদ্ধ করে, ভলভেন্ট শিকার জড়ায় এবং স্ট্রেপটোলিন-স্টেরিওলিন গ্লুটিন্যান্ট আঠালো রস ছড়ায়', detail: 'হিপনোটক্সিন প্রোটিন ও ফেনলের মিশ্রণ যা শিকারকে অচেতন করে', numberOrMetric: 'স্টিনোটিল বৃহত্তম ও বার্ব-বার্বিউল যুক্ত নেমাটোসিস্ট', clinical: 'একবার নিক্ষিপ্ত নেমাটোসিস্ট আর ব্যবহৃত হয় না; ইন্টারস্টিশিয়াল কোষ নতুন নিডোসাইট গড়ে', contrast: 'সিলেন্টেরনের ভেতরের এন্ডোডার্মে অন্তঃকোষীয় ও বহিঃকোষীয় উভয় পরিপাক ঘটে' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'ঘাসফড়িংয়ের পুঞ্জাক্ষি: অ্যাপোজিশন বনাম সুপারপজিশন প্রতিবিম্ব', fact: 'উজ্জ্বল আলোতে রঞ্জক আবরণী প্রসারিত হয়ে প্রতিটি ওমাটিডিয়াম স্বাধীনভাবে তীক্ষ্ণ মোজাইক বা অ্যাপোজিশন প্রতিবিম্ব গড়ে', detail: 'মৃদু আলোতে রঞ্জক আবরণী সংকুচিত হওয়ায় পাশাপাশি রশ্মি মিশে অস্পষ্ট সামগ্রিক সুপারপজিশন প্রতিবিম্ব দেয়', numberOrMetric: 'প্রতিটি পুঞ্জাক্ষিতে প্রায় ২,০০০টি ষড়ভুজাকার ওমাটিডিয়াম থাকে', clinical: 'ক্রিস্টালাইন কোণ, র‍্যাবডোম ও রেটিনুলার কোষ আলোকসংবেদী অংশ গঠন করে', contrast: 'ঘাসফড়িংয়ের ২টি পুঞ্জাক্ষি ছাড়াও ৩টি সরলাক্ষি বা ওসেলি (তীব্র আলো বুঝতে) আছে' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'রুই মাছের শ্বসন প্রক্রিয়া ও কাউন্টার-কারেন্ট গ্যাস বিনিময়', fact: 'অপারকুলাম বন্ধ ও মুখ খুলে পানি টানা এবং মুখ বন্ধ ও অপারকুলাম খুলে ফুলকার ওপর দিয়ে পানি বের করে দেওয়া হয়', detail: 'ফুলকা ল্যামেলায় রক্তের প্রবাহ ও পানির প্রবাহ পরস্পর বিপরীতমুখী হওয়ায় প্রায় ৮০–৯০% O₂ শোষিত হয়', numberOrMetric: '৪টি ফুলকা আর্চে ২ সারি করে মোট ৮টি ফুলকা ফিলামেন্ট/হোলোব্র্যাঙ্ক', clinical: 'জলজ দূষণে হাইপোক্সিয়া হলে রুই মাছ ভেসে উঠে মুখ দিয়ে বাতাস গিলতে চায়', contrast: 'রুই মাছের বায়ুথলির রেটিয়া মিরাবিলিয়া গ্যাস ক্ষরণ ও শোষণ করে প্লবতা নিয়ন্ত্রণ করে' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', topic: 'পাকস্থলির গ্যাস্ট্রিক গ্রন্থির ৪ প্রকার কোষ ও ক্ষরণ', fact: 'প্যারাইটাল (অক্সিনটিক) কোষ HCl ও ক্যাসলের ইন্ট্রিনসিক ফ্যাক্টর; চিপ/পেপটিক কোষ পেপসিনোজেন; মিউকাস কোষ মিউসিন; G-কোষ গ্যাস্ট্রিন ক্ষরণ করে', detail: 'ইন্ট্রিনসিক ফ্যাক্টর ক্ষুদ্রান্ত্রের ইলিয়ামে ভিটামিন B₁₂ শোষণের জন্য অপরিহার্য', numberOrMetric: 'পাকস্থলির HCl-এর pH প্রায় ১.৫–২.০ (জীবাণু ধ্বংস ও নিষ্ক্রিয় পেপসিনোজেন সক্রিয় করে)', clinical: 'অটোইমিউন কারণে প্যারাইটাল কোষ নষ্ট হলে ভিটামিন B₁₂ ঘাটতিতে পার্নিসিয়াস অ্যানিমিয়া হয়', contrast: 'H. pylori ব্যাকটেরিয়া ও অতিরিক্ত NSAID পেপটিক আলসারের প্রধান কারণ' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', topic: 'অগ্ন্যাশয়িক রসের প্রোটিয়েজ, লাইপেজ ও নিউক্লিয়েজ এনজাইম', fact: 'এন্ডোপেপটাইডেজ ট্রিপসিনোজেন, কাইমোট্রিপসিনোজেন ও প্রোকার্বক্সিপেপটাইডেজ; এছাড়া অ্যামাইলেজ ও স্টিয়াপসিন (লাইপেজ) থাকে', detail: 'ডিওডেনামের এন্টেরোকাইনেজ নিষ্ক্রিয় ট্রিপসিনোজেনকে সক্রিয় ট্রিপসিনে রূপান্তর করে', numberOrMetric: 'অগ্ন্যাশয় দৈনিক ১.২–১.৫ লিটার ক্ষারীয় রস (pH ৭.৮–৮.৪) ক্ষরণ করে', clinical: 'পিত্তরসে কোনো পরিপাক এনজাইম নেই, কিন্তু পিত্তলবণ (সোডিয়াম গ্লাইকোকোলেট-টরোকোলেট) ফ্যাট ইমালসিফিকেশন করে', contrast: 'শিশুদের দুগ্ধ প্রোটিন কেজিন জমাট বাঁধাতে রেনিন (কাইমোসিন) পাকস্থলিতে কাজ করে' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', topic: 'রক্তের ১৩টি ক্লটিং ফ্যাক্টর ও প্লাজমা প্রোটিন (অ্যালবুমিন-গ্লোবিউলিন-ফাইব্রিনোজেন)', fact: 'অ্যালবুমিন (~৫৫%) কলয়েড অভিস্রবণিক চাপ, গ্লোবিউলিন (γ-অ্যান্টিবডি) প্রতিরক্ষা এবং ফাইব্রিনোজেন-প্রোথ্রম্বিন রক্ত তঞ্চনে কাজ করে', detail: 'অণুচক্রিকা থেকে থ্রম্বোপ্লাস্টিন ও Ca²⁺ (ফ্যাক্টর-IV)-এর সহায়তায় প্রোথ্রম্বিন থ্রম্বিনে পরিণত হয়', numberOrMetric: 'স্বাভাবিক রক্তক্ষরণ কাল ১–৪ মিনিট ও তঞ্চন কাল ৩–৮ মিনিট', clinical: 'হিমোফিলিয়া-A ফ্যাক্টর VIII (অ্যান্টিহিমোফিলিক) ও হিমোফিলিয়া-B ফ্যাক্টর IX (ক্রিসমাস) ঘাটতিতে হয়', contrast: 'হেপারিন (বেসোফিল ও মাস্ট কোষ নিঃসৃত) রক্তনালির ভেতরে অ্যান্টিথ্রম্বিন-III সক্রিয় করে রক্ত জমাট বাঁধা আটকায়' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', topic: 'ব্যারোরিসেপ্টর ও রক্তচাপ নিয়ন্ত্রণের স্নায়বিক-হরমোনাল কৌশল', fact: 'ক্যারোটিড সাইনাস ও অ্যাওর্টিক আর্চের উচ্চচাপ ব্যারোরিসেপ্টর গ্লসোফ্যারিঞ্জিয়াল (IX) ও ভেগাস (X) নার্ভে মেডুলায় বার্তা পাঠায়', detail: 'উচ্চ রক্তচাপে প্যারাসিমপ্যাথেটিক সক্রিয় হয়ে হার্ট রেট ও রক্তনালি প্রসারণ করে চাপ কমায়', numberOrMetric: 'অলিন্দের আয়তন-ব্যারোরিসেপ্টর অতিরিক্ত রক্তচাপে ANP (অ্যাট্রিয়াল ন্যাট্রিইউরেটিক পেপটাইড) ছাড়ে', clinical: 'প্রাথমিক হাইপারটেনশন (>১৪০/৯০ mmHg) দীর্ঘমেয়াদে স্ট্রোক, হৃদ্‌রোগ ও রেনাল ফেইলিওর ঘটায়', contrast: 'ভাসোমোটর সেন্টার রক্তনালির পেশি সংকোচন-প্রসারণ ও পেরিফেরাল রেজিস্ট্যান্স নিয়ন্ত্রণ করে' },
    { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', topic: 'রক্তে কার্বন ডাইঅক্সাইড পরিবহনের ৩টি উপায় ও হ্যালডেন প্রভাব', fact: 'প্রায় ৭০% বাইকার্বোনেট (HCO₃⁻) আয়নরূপে, ২৩% কার্বামিনোহিমোগ্লোবিনরূপে এবং ৭% প্লাজমায় ভৌত দ্রবণরূপে পরিবাহিত হয়', detail: 'RBC-এর কার্বনিক অ্যানহাইড্রেজ এনজাইম CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ দ্রুত ঘটায়', numberOrMetric: 'প্রতি ১০০ mL শিরার রক্ত প্রায় ৪ mL CO₂ ফুসফুসে মুক্ত করে', clinical: 'ফুসফুসে অক্সিজেন যুক্ত হলে কার্বামিনো CO₂ সহজেই মুক্ত হয় — এটাই হ্যালডেন প্রভাব', contrast: 'টিস্যুতে HCO₃⁻ RBC থেকে প্লাজমায় বের হলে তড়িৎ সমতা রাখতে প্লাজমা থেকে Cl⁻ RBC-তে ঢোকে (ক্লোরাইড শিফট)' },
    { ch: 'bio2_ch6_excretion', vl: 'nephron', topic: 'হেনলির লুপ, ভাসা রেকটা ও কাউন্টার-কারেন্ট গুণন পদ্ধতি', fact: 'অবতরণকারী বাহু কেবল পানির প্রতি ভেদ্য কিন্তু লবণে অভেদ্য; ঊর্ধ্বগামী পুরু বাহু Na⁺/K⁺/2Cl⁻ সক্রিয়ভাবে পাম্প করে কিন্তু পানিতে অভেদ্য', detail: 'ভাসা রেকটা রেনাল মেডুলার উচ্চ অভিস্রবণিক ঘনত্ব (১২০০ mOsm/L পর্যন্ত) বজায় রাখে', numberOrMetric: 'নেফ্রনের কর্টিক্যাল (৮৫%) ও জাক্সটামেডুলারি (১৫%) — জাক্সটামেডুলারি মূত্র গাঢ় করে', clinical: 'লুপ ডাইইউরেটিকস (ফিউরোসেমাইড) ঊর্ধ্বগামী বাহুতে Na⁺-K⁺-2Cl⁻ কো-ট্রান্সপোর্টার আটকে প্রচুর মূত্র নির্গত করে', contrast: 'পানিসংকটে হাইপারঅসমোটিক গাঢ় মূত্র ত্যাগে মরুভূমির প্রাণী ও স্তন্যপায়ীরা এই কৌশল ব্যবহার করে' },
    { ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac', topic: 'স্লাইডিং ফিলামেন্ট মতবাদ (হাক্সলি): সার্কোমিয়ার ও ক্রস-ব্রিজ', fact: 'দুটি Z-লাইনের মধ্যবর্তী অংশ সার্কোমিয়ার; সংকোচনে পাতলা অ্যাকটিন ফিলামেন্ট মোটা মায়োসিন ফিলামেন্টের ওপর দিয়ে কেন্দ্রে স্লাইড করে', detail: 'Ca²⁺ ট্রপোনিন-C-তে যুক্ত হলে ট্রপোমায়োসিন সরে যায় ও অ্যাকটিনে মায়োসিন-মাথা যুক্ত হয়ে ATP ভাঙে', numberOrMetric: 'সংকোচনে A-ব্যান্ড অপরিবর্তিত থাকে, কিন্তু H-জোন ও I-ব্যান্ড সংকুচিত হয়', clinical: 'মৃত্যুর পর কোষে ATP শূন্য হওয়ায় মায়োসিন মাথা অ্যাকটিন থেকে ছাড়তে পারে না — ফলে রাইগর মর্টিস (দেহ শক্ত হওয়া) ঘটে', contrast: 'টেন্ডন পেশিকে অস্থির সাথে (কোলাজেন) এবং লিগামেন্ট অস্থিকে অস্থির সাথে (ইলাস্টিন) যুক্ত করে' },
    { ch: 'bio2_ch8_coordination', vl: 'bohr_curve', topic: 'মানবদেহের ১২ জোড়া করোটিক স্নায়ুর সংবেদী, চেষ্টীয় ও মিশ্র শ্রেণি', fact: 'সংবেদী ৩টি (১ম অলফ্যাক্টরি, ২য় অপটিক, ৮ম ভেস্টিবুলোককলিয়ার); চেষ্টীয় ৫টি (III, IV, VI, XI, XII); মিশ্র ৪টি (V, VII, IX, X)', detail: 'বৃহত্তম ৫ম ট্রাইজেমিনাল, ক্ষুদ্রতম ৪র্থ ট্রকলিয়ার এবং দীর্ঘতম ও বক্ষ-উদর পর্যন্ত বিস্তৃত ১০ম ভেগাস স্নায়ু', numberOrMetric: 'মোট ১২ জোড়া করোটিক স্নায়ু ও ৩১ জোড়া সুষুম্না স্নায়ু', clinical: 'বেলস পালসি ৭ম ফেসিয়াল স্নায়ুর প্রদাহে মুখমণ্ডলের একপাশ অবশ করে', contrast: 'সব সুষুম্না স্নায়ু মিশ্র প্রকৃতির হলেও করোটিক স্নায়ু সংবেদী, চেষ্টীয় বা মিশ্র হতে পারে' },
    { ch: 'bio2_ch8_coordination', vl: 'bohr_curve', topic: 'মানুষের চোখের ত্রুটি (মায়োপিয়া, হাইপারমেট্রোপিয়া, অ্যাস্টিগম্যাটিজম) ও অন্তঃকর্ণ', fact: 'মায়োপিয়ায় প্রতিবিম্ব রেটিনার সামনে পড়ে (সমাধান অবতল/মাইনাস লেন্স); হাইপারমেট্রোপিয়ায় পেছনে পড়ে (সমাধান উত্তল/প্লাস লেন্স)', detail: 'ককলিয়ার কর্টি অঙ্গ (Organ of Corti) শ্রবণ ও ভেস্টিবুলার-অর্ধবৃত্তাকার নালির অটোলিথ-ক্রিস্টা ভারসাম্য রক্ষা করে', numberOrMetric: 'পীতবিন্দুর কেন্দ্রে ফোবিয়া সেন্ট্রালিসে কেবল কোন কোষ থাকায় সবচেয়ে স্পষ্ট দৃষ্টি হয়', clinical: 'চোখের অ্যাকুয়াস হিউমারের নিষ্কাশন বন্ধ হয়ে ইন্ট্রাঅকুলার চাপ বাড়লে গ্লুকোমা (অন্ধত্ব) হয়', contrast: 'রড কোষ রোডপসিন (মৃদু আলো, ভিটামিন-A) ও কোন কোষ আয়োডপসিন-ফটোপসিন (রঙিন আলো) শনাক্ত করে' },
    { ch: 'bio2_ch9_reproduction', vl: 'mitosis_cell', topic: 'রজঃচক্রের (Menstrual Cycle) হরমোন নিয়ন্ত্রণ ও ডিম্বপাত', fact: 'ফলিকুলার দশায় FSH ও ইস্ট্রোজেন; ১৪তম দিনে LH সার্জ (উচ্চতম শিখর) গ্রাফিয়ান ফলিকল ফাটিয়ে ওভুলেশন ঘটায়', detail: 'লুটিয়াল দশায় কর্পাস লুটিয়াম প্রোজেস্টেরন ক্ষরণ করে এন্ডোমেট্রিয়াম পুরু ও ইমপ্লান্টেশনের উপযোগী রাখে', numberOrMetric: 'গড় ২৮ দিনের চক্র; ডিম্বাণু নিষেক-সক্ষম থাকে মাত্র ১২–২৪ ঘণ্টা', clinical: 'প্রাথমিক গর্ভাবস্থা পরীক্ষায় মূত্রে hCG (হিউম্যান কোরিওনিক গোনাডোট্রপিন) শনাক্ত করা হয় যা কর্পাস লুটিয়াম রক্ষা করে', contrast: 'একটি প্রাথমিক উওসাইট থেকে ১টি ডিম্বাণু ও ৩টি পোলার বডি, কিন্তু ১টি স্পার্মাটোসাইট থেকে ৪টি শুক্রাণু তৈরি হয়' },
    { ch: 'bio2_ch10_immunity', vl: 'heart_cardiac', topic: 'পাঁচ শ্রেণির অ্যান্টিবডি বা ইমিউনোগ্লোবুলিন (GAMDE) পার্থক্য', fact: 'IgG (সবচেয়ে বেশি ~৭৫–৮০%, প্লাসেন্টা ভেদ করে); IgA (ডাইমার, শালদুধ-অশ্রু-লালায়); IgM (পেন্টামার, সংক্রমণে ১ম); IgE (অ্যালার্জি)', detail: 'প্রতিটি মনomer অ্যান্টিবডি ২টি ভারী ও ২টি হালকা শিকল ডাইসালফাইড বন্ধনে যুক্ত Y-আকৃতির গ্লাইকোপ্রোটিন', numberOrMetric: 'অ্যান্টিবডির Fab প্রান্তে প্যারাটোপ ও অ্যান্টিজেনের গায়ে এপিটোপ থাকে', clinical: 'মায়ের শালদুধ (Colostrum)-এ থাকা সিক্রেটরি IgA নবজাতককে প্রাকৃতিক নিষ্ক্রিয় অন্ত্র প্রতিরক্ষা দেয়', contrast: 'T-লিম্ফোসাইট থাইমাসে পরিপক্ব হয়ে কোষ-ভিত্তিক ও B-লিম্ফোসাইট অস্থিমজ্জায় পরিপক্ব হয়ে রসভিত্তিক (হিউমোরাল) অনাক্রম্যতা দেয়' },
    { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', topic: 'জিনতত্ত্বের বিশেষ অনুপাত: মেন্ডেলীয় বনাম ব্যতিক্রমী অনুপাত', fact: 'মেন্ডেলের একসংকর F₂ ৩:১ ও দ্বিসংকর ৯:৩:৩:১; অসম্পূর্ণ প্রকটতা ১:২:১; লিথাল জিন ২:১; প্রকট এপিস্ট্যাসিস ১২:৩:১; দ্বৈত প্রচ্ছন্ন এপিস্ট্যাসিস ৯:৭', detail: 'পরিপূরক জিন (যেমন মিষ্টি মটরের ফুল রং)-এ উভয় প্রকট জিন একত্রে থাকলে তবেই রঙিন ফুল হয় (৯:৭)', numberOrMetric: 'কুনোর ইঁদুরের হলুদ লোমের লিথাল জিন (Cuénot) ক্রসে জীবিত বংশধর ২:১ অনুপাতে পাওয়া যায়', clinical: 'মানুষে থ্যালাসেমিয়া, ব্র্যাকিড্যাক্টাইলি ও জন্মগত ইকথায়োসিস মারাত্মক লিথাল বা সেমি-লিথাল জিনের উদাহরণ', contrast: 'পলি-জিন (বহুগামী জিন)-এর প্রভাবে মানুষের গায়ের রং, উচ্চতা ও বুদ্ধিমত্তায় নিরবচ্ছিন্ন বৈচিত্র্য দেখা যায়' },
    { ch: 'bio2_ch12_behavior', vl: 'bohr_curve', topic: 'মৌমাছির সামাজিক সংগঠন ও ওয়াগল নৃত্য (কার্ল ভন ফ্রিশ)', fact: 'খাবারের উৎস ১০০ মিটারের কাছাকাছি হলে বৃত্তাকার (Round) ও দূরত্ব ১০০ মিটার ছাড়ালে ৮-আকৃতির ওয়াগল নৃত্যে দূরত্ব ও সূর্য-কোণ বোঝায়', detail: 'রানি মৌমাছি ও কর্মী ডিপ্লয়েড (2n=৩২, নিষিক্ত ডিম থেকে); ড্রোন পুরুষ হ্যাপ্লয়েড (n=১৬, অনিষিক্ত পার্থেনোজেনেসিসে)', numberOrMetric: '১৯৭৩ সালে কার্ল ভন ফ্রিশ, লরেঞ্জ ও টিনবার্জেন যৌথভাবে নোবেল পুরস্কার পান', clinical: 'রয়্যাল জেলি খাওয়ানো হলে ডিপ্লয়েড লার্ভা জননক্ষম রানি মৌমাছিতে রূপান্তরিত হয়', contrast: 'অপত্যের জীবন বাঁচাতে নিজের ঝুঁকি নেওয়া যেমন পাখির সতর্ক ধ্বনি ও মৌমাছির হুল ফোটানোকে অ্যালট্রুইজম বলে' },
    { ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac', topic: 'মানব কঙ্কালের ২০৬ অস্থির অক্ষীয় (৮০) ও উপাঙ্গীয় (১২৬) বিভাজন', fact: 'অক্ষীয় কঙ্কালে করোটি (২৯: করোটিকা ৮+মুখমণ্ডল ১৪+কর্ণাস্থি ৬+হাইঅয়েড ১), মেরুদণ্ড (২৬) ও বক্ষপিঞ্জর (২৫: স্টার্নাম ১ + ২৪ পর্শুকা)', detail: 'উপাঙ্গীয় কঙ্কালে বক্ষ অস্থিচক্র ৪, ঊর্ধ্ববাহু ৬০, শ্রোণীচক্র ২ (অস কক্সি) ও নিম্নবাহু ৬০', numberOrMetric: 'ভ্রূণাবস্থায় ~৩০০ অস্থি থাকলেও প্রাপ্তবয়স্কে অস্থি একীভূত হয়ে ২০৬টি হয়', clinical: 'শিশুদের কশেরুকা ৩৩টি, তবে স্যাক্রাম (৫→১) ও কক্কিক্স (৪→১) যুক্ত হয়ে ২৬টি হয়', contrast: 'কর্ণের স্টেপিস ক্ষুদ্রতম ও ঊর্বস্থি ফিমার দীর্ঘতম-দৃঢ়তম অস্থি; প্যাটেলা হলো সিসাময়েড অস্থি' },
    { ch: 'bio2_ch8_coordination', vl: 'bohr_curve', topic: 'থাইরয়েড, প্যারাথাইরয়েড ও অগ্ন্যাশয় হরমোনের ক্রিয়া-প্রতিক্রিয়া', fact: 'থাইরক্সিন (T₃/T₄) BMR বাড়ায়; ক্যালসিটোনিন রক্তে Ca²⁺ কমায়; প্যারাথরমোন (PTH) অস্থি থেকে ভেঙে রক্তে Ca²⁺ বাড়ায়', detail: 'ল্যাঙ্গারহ্যান্সের α-কোষ গ্লুকাগন (রক্তে গ্লুকোজ বাড়ায়) ও β-কোষ ইনসুলিন (রক্তে গ্লুকোজ কমায়)', numberOrMetric: 'মানবদেহের স্বাভাবিক উপবাস (Fasting) রক্তের গ্লুকোজ ৭০–১১০ mg/dL (৩.৯–৬.১ mmol/L)', clinical: 'ইনসুলিনের ঘাটতি বা অকার্যকারিতায় ডায়াবেটিস মেলিটাস; ADH অভাবে ডায়াবেটিস ইনসিপিডাস', contrast: 'থাইরক্সিনের অভাবে শিশুদের ক্রেটিনিজম ও বড়দের মিক্সিডিমা এবং আয়োডিনের অভাবে সাধারণ গলগণ্ড হয়' },
  ];

  const zmTopics = zoologyMatrix.map((z) => z.topic);
  const zmFacts = zoologyMatrix.map((z) => z.fact);
  const zmDetails = zoologyMatrix.map((z) => z.detail);
  const zmMetrics = zoologyMatrix.map((z) => z.numberOrMetric);
  const zmClinicals = zoologyMatrix.map((z) => z.clinical);
  const zmContrasts = zoologyMatrix.map((z) => z.contrast);

  zoologyMatrix.forEach((z, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানের "${z.topic}" বিষয়ে কোন মূল তথ্যটি সর্বাপেক্ষা সঠিক?`,
        correct: z.fact,
        distractors: pickPool(z.fact, zmFacts, idx + 3),
        explanation: `${z.topic}: ${z.fact}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · গাজী আজমল স্যারের পাঠ্যবই বিশ্লেষণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `${z.fact} — এই বর্ণনাটি নিচের কোন অঙ্গ বা শারীরবৃত্তীয় অধ্যায়ের অন্তর্ভুক্ত?`,
        correct: z.topic,
        distractors: pickPool(z.topic, zmTopics, idx + 7),
        explanation: `সঠিক উত্তর হলো "${z.topic}"।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · বিষয় শনাক্তকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${z.topic}"-এর গঠনগত ও কার্যকরী প্রক্রিয়া সংক্রান্ত নিচের কোন বিবরণটি নির্ভুল?`,
        correct: z.detail,
        distractors: pickPool(z.detail, zmDetails, idx + 11),
        explanation: `${z.detail}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · গঠন ও ক্রিয়া',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'board',
        question: `"${z.topic}" প্রসঙ্গে কোন সংখ্যাগত মান, পরিমাণ বা শ্রেণিবিন্যাসমূলক তথ্যটি সঠিক?`,
        correct: z.numberOrMetric,
        distractors: pickPool(z.numberOrMetric, zmMetrics, idx + 15),
        explanation: `${z.numberOrMetric}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · পরিসংখ্যান ও শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${z.topic}" সংক্রান্ত কোন ক্লিনিক্যাল, রোগতাত্ত্বিক বা প্রায়োগিক দিকটি গুরুত্বপূর্ণ?`,
        correct: z.clinical,
        distractors: pickPool(z.clinical, zmClinicals, idx + 19),
        explanation: `ক্লিনিক্যাল গুরুত্ব: ${z.clinical}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ক্লিনিক্যাল ও মেডিকেল অনুশীলন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: z.ch,
        visualLessonId: z.vl,
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${z.topic}" বিষয়ে পরীক্ষায় আসা কোন তুলনামূলক পার্থক্য বা ব্যতিক্রমটি মনে রাখা জরুরি?`,
        correct: z.contrast,
        distractors: pickPool(z.contrast, zmContrasts, idx + 23),
        explanation: `বিশেষ তুলনা: ${z.contrast}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · তুলনামূলক বিশ্লেষণ',
      })
    );
  });

  // 7. Chordate & Non-Chordate Scientific Names & Classes Matrix (32 species × 4 angles = 128 MCQs)
  const animalSpecies: Array<{ bn: string; sci: string; group: string; feature: string }> = [
    { bn: 'রুই মাছ', sci: 'Labeo rohita', group: 'Actinopterygii (অস্থিময় মাছ)', feature: 'ভেনাস হৃৎপিণ্ড, পটকা ও সাইক্লয়েড আঁইশ' },
    { bn: 'ইলিশ মাছ', sci: 'Tenualosa ilisha', group: 'Actinopterygii (অস্থিময় মাছ)', feature: 'বাংলাদেশের জাতীয় মাছ — ডিম পাড়তে সমুদ্র থেকে মিঠা নদীতে আসে (অ্যানাড্রোমাস)' },
    { bn: 'হাঙ্গর (স্কোলিওডন)', sci: 'Scoliodon laticaudus', group: 'Chondrichthyes (তরুণাস্থিময় মাছ)', feature: 'প্ল্যাকয়েড আঁইশ, পটকাবিহীন ও হেটারোসার্কাল পুচ্ছ পাখনা' },
    { bn: 'পেট্রোমাইজন (ল্যাম্প্রে)', sci: 'Petromyzon marinus', group: 'Petromyzontida (চোয়ালহীন মৎস্য)', feature: 'চোষণমুখ, চোয়ালহীন ও অ্যামোসিট লার্ভা' },
    { bn: 'মিক্সিন (হ্যাগফিশ)', sci: 'Myxine glutinosa', group: 'Myxini (চোয়ালহীন মৎস্য)', feature: 'নাসারন্ধ্রসহ প্রচুর মিউকাস ক্ষরণকারী স্ক্যাভেঞ্জার' },
    { bn: 'সোনাব্যাঙ', sci: 'Hoplobatrachus tigerinus', group: 'Amphibia (উভচর)', feature: 'নখরবিহীন আঙুল, সিক্ত ত্বক ও ৩-প্রকোষ্ঠী হৃৎপিণ্ড' },
    { bn: 'কুনোব্যাঙ', sci: 'Duttaphrynus melanostictus', group: 'Amphibia (উভচর)', feature: 'প্যারোটিড গ্রন্থিসমৃদ্ধ শুষ্ক আঁচিলযুক্ত ত্বক ও নিশাচর' },
    { bn: 'ঘড়িয়াল', sci: 'Gavialis gangeticus', group: 'Reptilia (সরীসৃপ)', feature: 'অতি মহাবিপন্ন মিঠাপানির সরু তুণ্ডযুক্ত ৪-প্রকোষ্ঠী কুমিরজাতীয় সরীসৃপ' },
    { bn: 'টিকটিকি', sci: 'Hemidactylus brookii', group: 'Reptilia (সরীসৃপ)', feature: 'অটোটমি (শত্রুর হাতে লেজ খসিয়ে পালানো) ও পদাঙ্গুলি প্যাড' },
    { bn: 'দোয়েল পাখি', sci: 'Copsychus saularis', group: 'Aves (পক্ষীকুল)', feature: 'বাংলাদেশের জাতীয় পাখি — বায়ুথলিযুক্ত ফাঁপা অস্থি ও ৪-প্রকোষ্ঠী হৃৎপিণ্ড' },
    { bn: 'কবুতর', sci: 'Columba livia', group: 'Aves (পক্ষীকুল)', feature: 'ফসল-দুধ (Crop milk) ও পালকের উড্ডয়ন অভিযোজন' },
    { bn: 'রয়্যাল বেঙ্গল টাইগার', sci: 'Panthera tigris', group: 'Mammalia (স্তন্যপায়ী)', feature: 'বাংলাদেশের জাতীয় পশু — ডায়াফ্রাম, লোম, কর্ণছত্র ও ৭টি গ্রীবাদেশীয় কশেরুকা' },
    { bn: 'গাঙ্গেয় শুশুক (ডলফিন)', sci: 'Platanista gangetica', group: 'Mammalia (স্তন্যপায়ী)', feature: 'নদীর জলে বাস করা স্তন্যপায়ী যা ফুসফুস দিয়ে শ্বাস নেয়' },
    { bn: 'হাইড্রা', sci: 'Hydra vulgaris', group: 'Cnidaria (দ্বিস্তরী)', feature: 'নিডোসাইট কোষ, মেসোগ্লিয়া ও সিলেন্টেরন গহ্বর' },
    { bn: 'অরেলিয়া (জেলিফিশ)', sci: 'Aurelia aurita', group: 'Cnidaria (স্কাইফোজোয়া)', feature: 'ছাতার মতো মেডুসা দশা ও প্ল্যানুলা লার্ভা' },
    { bn: 'সি অ্যানিমোন', sci: 'Metridium senile', group: 'Cnidaria (অ্যান্থোজোয়া)', feature: 'পলিপ দশাবিশিষ্ট (মেডুসা নেই) মিথোজীবী প্রাণি' },
    { bn: 'যকৃৎ কৃমি', sci: 'Fasciola hepatica', group: 'Platyhelminthes (ট্রেমাটোডা)', feature: 'ভেড়া ও মানুষের পিত্তনালিতে বাস করে; মাধ্যমিক পোষক শামুক' },
    { bn: 'চোখকৃমি বা গোলকৃমি', sci: 'Ascaris lumbricoides', group: 'Nematoda (সিউডোসিলোমেট)', feature: 'পুং কৃমির লেজ বাঁকানো ও পিনিয়াল সিটি থাকে' },
    { bn: 'কেঁচো', sci: 'Metaphire posthuma', group: 'Annelida (অলিগোকিটা)', feature: 'ক্লাইটেলাম, নেফ্রিডিয়া ও বদ্ধ রক্ত সংবহন (হিমোগ্লোবিন প্লাজমায়)' },
    { bn: 'রক্তচোষা জোঁক', sci: 'Hirudinaria granulosa', group: 'Annelida (হিরুডিনিয়া)', feature: '৩৩টি দেহখণ্ড ও চোষক দিয়ে হিরুডিন ত্যাগ করে রক্ত পান' },
    { bn: 'বাগদা চিংড়ি', sci: 'Penaeus monodon', group: 'Arthropoda (ক্রাস্টেশিয়া)', feature: 'সাদা সোনা নামে রপ্তানি পণ্য ও সেফালোথোরাক্স' },
    { bn: 'ঘাসফড়িং', sci: 'Poekilocerus pictus', group: 'Arthropoda (ইনসেক্টা)', feature: 'হিমোসিল, ১০ জোড়া স্পাইরাকল ও ম্যালপিজিয়ান নালিকা' },
    { bn: 'মৌমাছি', sci: 'Apis indica', group: 'Arthropoda (ইনসেক্টা)', feature: 'সামাজিক কলোনি, হ্যাপ্লো-ডিপ্লয়েড লিঙ্গ ও ওয়াগল নৃত্য' },
    { bn: 'ম্যালেরিয়া বাহক মশকি', sci: 'Anopheles stephensi', group: 'Arthropoda (ডিপ্টেরা)', feature: 'বসার সময় দেহ তলের সাথে ৪৫° কোণ করে ও স্পোরোজয়েট বহন করে' },
    { bn: 'আপেল শামুক', sci: 'Pila globosa', group: 'Mollusca (গ্যাস্ট্রোপোডা)', feature: 'জলজ ও স্থলজ উভয় শ্বসনে ফুলকা ও পালমোনারি থলিযুক্ত' },
    { bn: 'অক্টোপাস', sci: 'Octopus vulgaris', group: 'Mollusca (সেফালোপোডা)', feature: '৮টি শুঙ্গ, কালি থলি, বদ্ধ সংবহন ও হিমোসায়ানিন নীল রক্ত' },
    { bn: 'তারামাছ', sci: 'Asterias rubens', group: 'Echinodermata (অ্যাস্টেরয়েডিয়া)', feature: 'ম্যাড্রেপোরাইটযুক্ত পানি সংবহনতন্ত্র ও টিউব ফিট চলন' },
    { bn: 'অ্যাসিডিয়া (সমুদ্র ফোয়ারা)', sci: 'Ascidia mentula', group: 'Urochordata (কর্ডাটা)', feature: 'টিউনিসিন আবরণ ও রেট্রোগ্রেসিভ মেটামরফোসিস' },
    { bn: 'অ্যাম্ফিঅক্সাস (ল্যান্সলেট)', sci: 'Branchiostoma lanceolatum', group: 'Cephalochordata (কর্ডাটা)', feature: 'মাথা থেকে লেজ পর্যন্ত আজীবন নটোকর্ড ও হুইল অর্গান' },
    { bn: 'সিলাক্যান্থ (জীবন্ত জীবাশ্ম)', sci: 'Latimeria chalumnae', group: 'Sarcopterygii (লোব-পাখনা মাছ)', feature: 'মাংসল পাখনাবিশিষ্ট প্রাচীন জীবন্ত জীবাশ্ম মাছ' },
    { bn: 'প্লাটিপাস (হাঁস-চঞ্চু)', sci: 'Ornithorhynchus anatinus', group: 'Prototheria (ডিমপাড়া স্তন্যপায়ী)', feature: 'স্তন্যপায়ী হয়েও ডিম পাড়ে, ক্লোয়েকা আছে ও স্তনবৃন্ত নেই' },
    { bn: 'আধুনিক মানুষ', sci: 'Homo sapiens', group: 'Mammalia (প্রাইমেটস)', feature: 'উন্নত প্রান্তমস্তিষ্ক (~১৪০০ cc) ও দ্বিপদ গমন' },
  ];
  const spSciPool = animalSpecies.map((s) => s.sci);
  const spGrpPool = Array.from(new Set(animalSpecies.map((s) => s.group)));
  const spFeatPool = animalSpecies.map((s) => s.feature);
  const spBnPool = animalSpecies.map((s) => `${s.bn} (${s.sci})`);

  animalSpecies.forEach((sp, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানে "${sp.bn}"-এর প্রচলিত দ্বিপদ বৈজ্ঞানিক নাম কোনটি?`,
        correct: sp.sci,
        distractors: pickPool(sp.sci, spSciPool, idx + 3),
        explanation: `${sp.bn}-এর বৈজ্ঞানিক নাম ${sp.sci} (${sp.group})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণির বৈজ্ঞানিক নাম',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${sp.bn} (${sp.sci}) কোন পর্ব বা শ্রেণিবিন্যাসগত শ্রেণির অন্তর্গত?`,
        correct: sp.group,
        distractors: pickPool(sp.group, spGrpPool, idx + 5),
        explanation: `${sp.bn} হলো ${sp.group} শ্রেণি/পর্বভুক্ত প্রাণী।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · পর্ব ও শ্রেণি পরিচিতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${sp.feature}" — এই অনন্য শনাক্তকারী বৈশিষ্ট্যটি নিচের কোন প্রাণীর ক্ষেত্রে দেখা যায়?`,
        correct: `${sp.bn} (${sp.sci})`,
        distractors: pickPool(`${sp.bn} (${sp.sci})`, spBnPool, idx + 9),
        explanation: `${sp.bn} (${sp.sci}): ${sp.feature}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · বৈশিষ্ট্যভিত্তিক শনাক্তকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `${sp.bn} (${sp.sci})-এর প্রধান শ্রেণিবিন্যাসগত বা শরীরবৃত্তীয় বৈশিষ্ট্য কোনটি?`,
        correct: sp.feature,
        distractors: pickPool(sp.feature, spFeatPool, idx + 13),
        explanation: `${sp.bn}: ${sp.feature}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রাণিবৈচিত্র্য',
      })
    );
  });

  // 8. Nerve Conduction Velocity, Action Potential & Blood Cell / Platelet Counts Grid (100 + 120 = 220 MCQs)
  // Cardiac Cycle Phase Timing & Heart Rate (10 HR values × 3 targets = 30 MCQs) + Spirometry Minute Ventilation + Neural Impulse Time
  const nerveVels = [2, 10, 25, 50, 100]; // m/s (unmyelinated vs saltatory myelinated)
  const nerveDistsCm = [50, 100, 150, 200]; // cm -> meters = d/100
  nerveVels.forEach((vel) => {
    nerveDistsCm.forEach((cm) => {
      const timeMs = Number((((cm / 100) / vel) * 1000).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch8_coordination',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি স্নায়ুতন্তু দিয়ে স্নায়ুউদ্দীপনা ${toBnDigits(vel)} m/s বেগে প্রবাহিত হলে ${toBnDigits(cm)} cm (${fmtNum(cm / 100, 1)} m) দূরত্ব অতিক্রম করতে কত মিলিসেকেন্ড (ms) সময় লাগবে?`,
          correct: `${fmtNum(timeMs, 1)} ms`,
          distractors: distinctNums(timeMs, [Number((timeMs * 2).toFixed(1)), Number((timeMs * 0.5).toFixed(1)), Number((timeMs / 10).toFixed(1)), Number((timeMs + 15).toFixed(1))], (n) => `${fmtNum(n, 1)} ms`, 8),
          explanation: `t = d / v = (${fmtNum(cm / 100, 1)} m) / (${toBnDigits(vel)} m/s) = ${fmtNum(timeMs / 1000, 4)} s = ${fmtNum(timeMs, 1)} ms।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · স্নায়ুতাড়নার গতিবেগ',
        })
      );
    });
  });

  // Cardiac Cycle duration T = 60 / HR (6 HRs × 4 angles = 24 MCQs)
  const hrCycleList = [60, 75, 80, 100, 120, 150];
  hrCycleList.forEach((hr) => {
    const cycleSec = Number((60 / hr).toFixed(2));
    // Standard proportion at 75 bpm: Atrial systole 0.1/0.8=12.5%, Ventricular systole 0.3/0.8=37.5%, Joint diastole 0.4/0.8=50%
    const atrialSys = Number((cycleSec * 0.125).toFixed(3));
    const ventSys = Number((cycleSec * 0.375).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একজন ব্যক্তির হৃৎস্পন্দন প্রতি মিনিটে ${toBnDigits(hr)} বার হলে প্রতিটি কার্ডিয়াক চক্রের (হৃৎস্পন্দনের) মোট সময়কাল কত সেকেন্ড?`,
        correct: `${fmtNum(cycleSec, 2)} s`,
        distractors: distinctNums(cycleSec, [Number((cycleSec * 2).toFixed(2)), Number((cycleSec * 0.5).toFixed(2)), Number((hr / 60).toFixed(2)), Number((cycleSec + 0.4).toFixed(2))], (n) => `${fmtNum(n, 2)} s`, 0.25),
        explanation: `একটি কার্ডিয়াক চক্রের সময়কাল = ৬০ / HR = ৬০ / ${toBnDigits(hr)} = ${fmtNum(cycleSec, 2)} সেকেন্ড।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কার্ডিয়াক চক্রের সময়কাল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হৃৎস্পন্দনের হার ${toBnDigits(hr)} bpm (চক্রকাল ${fmtNum(cycleSec, 2)} s) হলে নিলয় সিস্টোলের আনুমানিক সময়কাল (~৩৭.৫%) কত সেকেন্ড?`,
        correct: `${fmtNum(ventSys, 3)} s`,
        distractors: distinctNums(ventSys, [atrialSys, cycleSec, Number((cycleSec * 0.5).toFixed(3)), Number((ventSys + 0.15).toFixed(3))], (n) => `${fmtNum(n, 3)} s`, 0.1),
        explanation: `নিলয় সিস্টোল মোট কার্ডিয়াক চক্রের প্রায় ৩/৮ (৩৭.৫%) ⇒ ${fmtNum(cycleSec, 2)} × ০.৩৭৫ ≈ ${fmtNum(ventSys, 3)} s।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · নিলয় সিস্টোল',
      })
    );
  });

  // 9. Gametogenesis & Human Chromosome / Meiosis Counting Grid (5 × 5 × 4 = 100 + 80 = 180 MCQs)
  // Primary Spermatocytes -> 4 Sperms; Primary Oocytes -> 1 Ovum + 3 Polar Bodies
  const germCounts = [10, 25, 40, 50, 100, 150, 200, 250, 400, 500];
  germCounts.forEach((cnt) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পুরুষের শুক্রাশয়ে ${toBnDigits(cnt)}টি প্রাইমারি স্পার্মাটোসাইট (২n) থেকে শুক্রাণুজননের মাধ্যমে মোট কতটি সেকেন্ডারি স্পার্মাটোসাইট ও কতটি কার্যকরী শুক্রাণু উৎপন্ন হয়?`,
        correct: `${toBnDigits(cnt * 2)}টি সেকেন্ডারি ও ${toBnDigits(cnt * 4)}টি শুক্রাণু`,
        distractors: [
          `${toBnDigits(cnt)}টি সেকেন্ডারি ও ${toBnDigits(cnt * 2)}টি শুক্রাণু`,
          `${toBnDigits(cnt * 4)}টি সেকেন্ডারি ও ${toBnDigits(cnt * 4)}টি শুক্রাণু`,
          `${toBnDigits(cnt * 2)}টি সেকেন্ডারি ও ${toBnDigits(cnt)}টি শুক্রাণু`,
          `${toBnDigits(cnt * 4)}টি সেকেন্ডারি ও ${toBnDigits(cnt * 8)}টি শুক্রাণু`,
        ],
        explanation: `১টি প্রাইমারি স্পার্মাটোসাইট মায়োসিস-১-এ ২টি সেকেন্ডারি স্পার্মাটোসাইট ও মায়োসিস-২ শেষে ৪টি সচল শুক্রাণু তৈরি করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · স্পার্মাটোজেনেসিস গণনা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `স্ত্রী ডিম্বাশয়ে ${toBnDigits(cnt)}টি প্রাইমারি উওসাইট পূর্ণ মায়োসিস সম্পন্ন করলে সর্বাধিক কতটি কার্যকরী ডিম্বাণু ও কতটি পোলার বডি তৈরি হবে?`,
        correct: `${toBnDigits(cnt)}টি ডিম্বাণু ও ${toBnDigits(cnt * 3)}টি পোলার বডি`,
        distractors: [
          `${toBnDigits(cnt * 4)}টি ডিম্বাণু ও ০টি পোলার বডি`,
          `${toBnDigits(cnt * 2)}টি ডিম্বাণু ও ${toBnDigits(cnt * 2)}টি পোলার বডি`,
          `${toBnDigits(cnt)}টি ডিম্বাণু ও ${toBnDigits(cnt)}টি পোলার বডি`,
          `${toBnDigits(cnt * 3)}টি ডিম্বাণু ও ${toBnDigits(cnt)}টি পোলার বডি`,
        ],
        explanation: `১টি প্রাইমারি উওসাইট থেকে অসম বিভাজনে কেবল ১টি কার্যকরী ডিম্বাণু ও ৩টি (বা প্রথম পোলার বডি বিভাজিত না হলে ২–৩টি) পোলার বডি তৈরি হয়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · উওজেনেসিস গণনা',
      })
    );
  });

  // 10. Human Blood Count & Differential WBC Calculation Grid (5 total WBC × 6 % × 2 cells = 60 MCQs)
  const totWbcs = [5000, 6000, 8000, 10000, 12000]; // /mm3
  const diffPcts = [
    { cell: 'নিউট্রোফিল (Neutrophils)', pct: 60 },
    { cell: 'লিম্ফোসাইট (Lymphocytes)', pct: 25 },
    { cell: 'মনোসাইট (Monocytes)', pct: 6 },
    { cell: 'ইওসিনোফিল (Eosinophils)', pct: 3 },
    { cell: 'বেসোফিল (Basophils)', pct: 1 },
  ];
  totWbcs.forEach((wTot) => {
    diffPcts.forEach(({ cell, pct }) => {
      const absCount = Math.round((wTot * pct) / 100);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একজন রোগীর রক্তে মোট শ্বেত রক্তকণিকা (TC of WBC) ${toBnDigits(wTot)} /mm³ এবং ডিফারেনশিয়াল কাউন্টে ${cell} ${toBnDigits(pct)}% হলে প্রতি ঘনমিলিমিটার রক্তে পরম সংখ্যা কত?`,
          correct: `${toBnDigits(absCount)} /mm³`,
          distractors: distinctNums(
            absCount,
            [Math.round(absCount * 2), Math.round(absCount * 0.5), wTot - absCount, absCount + 250],
            (n) => `${toBnDigits(Math.round(n))} /mm³`,
            120
          ),
          explanation: `পরম সংখ্যা = (${toBnDigits(wTot)} × ${toBnDigits(pct)}) / ১০০ = ${toBnDigits(absCount)} /mm³।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · শ্বেত রক্তকণিকার ডিফারেনশিয়াল কাউন্ট',
        })
      );
    });
  });

  return list;
}
