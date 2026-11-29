import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function distinctNumericOpts(
  correctVal: number,
  candidates: number[],
  format: (n: number) => string,
  stepFallback = 5
): string[] {
  const seen = new Set<string>([format(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = format(c);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    if (out.length === 4) break;
  }
  let offset = stepFallback;
  while (out.length < 4) {
    const s = format(correctVal + offset);
    if (!seen.has(s)) {
      seen.add(s);
      out.push(s);
    }
    offset += stepFallback;
  }
  return out;
}

export function buildBio2StructuredAB(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio2_ab_${String(seq++).padStart(4, '0')}`;

  // 1. Cardiac Output, Stroke Volume, Ejection Fraction, Pulse Pressure & MAP (20 × 3 = 60 MCQs)
  const cardiacCases = [
    { sv: 60, hr: 70, edv: 120, esv: 60, sbp: 111, dbp: 72 },
    { sv: 65, hr: 72, edv: 125, esv: 60, sbp: 117, dbp: 75 },
    { sv: 70, hr: 75, edv: 130, esv: 60, sbp: 120, dbp: 81 },
    { sv: 72, hr: 80, edv: 132, esv: 60, sbp: 126, dbp: 84 },
    { sv: 75, hr: 68, edv: 135, esv: 60, sbp: 129, dbp: 81 },
    { sv: 80, hr: 70, edv: 140, esv: 60, sbp: 132, dbp: 84 },
    { sv: 82, hr: 75, edv: 142, esv: 60, sbp: 135, dbp: 87 },
    { sv: 85, hr: 80, edv: 145, esv: 60, sbp: 138, dbp: 90 },
    { sv: 68, hr: 85, edv: 128, esv: 60, sbp: 141, dbp: 93 },
    { sv: 74, hr: 90, edv: 134, esv: 60, sbp: 144, dbp: 96 },
    { sv: 76, hr: 65, edv: 136, esv: 60, sbp: 147, dbp: 93 },
    { sv: 90, hr: 60, edv: 150, esv: 60, sbp: 150, dbp: 96 },
    { sv: 95, hr: 64, edv: 155, esv: 60, sbp: 156, dbp: 99 },
    { sv: 55, hr: 100, edv: 115, esv: 60, sbp: 105, dbp: 69 },
    { sv: 62, hr: 95, edv: 122, esv: 60, sbp: 108, dbp: 72 },
    { sv: 78, hr: 72, edv: 138, esv: 60, sbp: 123, dbp: 78 },
    { sv: 84, hr: 75, edv: 144, esv: 60, sbp: 120, dbp: 75 },
    { sv: 88, hr: 65, edv: 148, esv: 60, sbp: 114, dbp: 75 },
    { sv: 92, hr: 70, edv: 152, esv: 60, sbp: 162, dbp: 102 },
    { sv: 100, hr: 55, edv: 160, esv: 60, sbp: 168, dbp: 105 },
  ];

  cardiacCases.forEach((c, idx) => {
    const coMl = c.sv * c.hr;
    const coL = Number((coMl / 1000).toFixed(2));
    const pp = c.sbp - c.dbp;
    const map = c.dbp + pp / 3;
    const ef = Math.round((c.sv / c.edv) * 100);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `একজন সুস্থ প্রাপ্তবয়স্ক ব্যক্তির স্ট্রোক ভলিউম (SV) ${toBnDigits(c.sv)} mL এবং হৃৎস্পন্দন হার (HR) প্রতি মিনিটে ${toBnDigits(c.hr)} বার হলে কার্ডিয়াক আউটপুট (CO) কত হবে?`,
        correct: `${toBnDigits(coL)} লিটার/মিনিট`,
        distractors: distinctNumericOpts(
          coL,
          [
            Number((coL + 0.65).toFixed(2)),
            Number((coL - 0.55).toFixed(2)),
            Number((coL * 1.25).toFixed(2)),
            Number((coL + 1.1).toFixed(2)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(2)))} লিটার/মিনিট`,
          0.45
        ),
        explanation: `কার্ডিয়াক আউটপুট (CO) = SV × HR = ${toBnDigits(c.sv)} × ${toBnDigits(c.hr)} = ${toBnDigits(coMl)} mL/min = ${toBnDigits(coL)} লিটার/মিনিট।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কার্ডিয়াক আউটপুট গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কোনো ব্যক্তির সিস্টোলিক রক্তচাপ ${toBnDigits(c.sbp)} mmHg এবং ডায়াস্টোলিক রক্তচাপ ${toBnDigits(c.dbp)} mmHg হলে তার গড় ধমনীয় চাপ (MAP) কত mmHg?`,
        correct: `${toBnDigits(map)} mmHg`,
        distractors: distinctNumericOpts(
          map,
          [pp, Math.round((c.sbp + c.dbp) / 2), map + 6, map - 5],
          (n) => `${toBnDigits(n)} mmHg`,
          4
        ),
        explanation: `পালস প্রেসার PP = ${toBnDigits(c.sbp)} − ${toBnDigits(c.dbp)} = ${toBnDigits(pp)} mmHg। তাই MAP = DBP + (PP ÷ ৩) = ${toBnDigits(c.dbp)} + ${toBnDigits(pp / 3)} = ${toBnDigits(map)} mmHg।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · গড় ধমনীয় চাপ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `নিলয়ের এন্ড-ডায়াস্টোলিক ভলিউম (EDV) ${toBnDigits(c.edv)} mL ও এন্ড-সিস্টোলিক ভলিউম (ESV) ${toBnDigits(c.esv)} mL হলে প্রতি স্পন্দনে পাম্পকৃত রক্ত (SV) ও ইজেকশন ফ্র্যাকশন (EF) কত?`,
        correct: `${toBnDigits(c.sv)} mL (${toBnDigits(ef)}%)`,
        distractors: distinctNumericOpts(
          c.sv,
          [c.edv, c.esv, c.sv + 12, Math.max(10, c.sv - 10)],
          (n) => `${toBnDigits(n)} mL (${toBnDigits(Math.round((n / c.edv) * 100))}%)`,
          8
        ),
        explanation: `SV = EDV − ESV = ${toBnDigits(c.edv)} − ${toBnDigits(c.esv)} = ${toBnDigits(c.sv)} mL। আর EF = (SV ÷ EDV) × ১০০ = ${toBnDigits(ef)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · নিলয়ের পাম্পিং দক্ষতা',
      })
    );
  });

  // 2. ECG R-R Interval Heart Rate & Cardiac Cycle Duration (12 × 2 = 24 MCQs)
  const rrList = [0.4, 0.5, 0.6, 0.65, 0.75, 0.8, 0.85, 0.9, 1.0, 1.2, 1.25, 1.5];
  rrList.forEach((rr) => {
    const bpm = Math.round(60 / rr);
    const status = bpm > 100 ? 'ট্যাকিকার্ডিয়া' : bpm < 60 ? 'ব্র্যাডিকার্ডিয়া' : 'স্বাভাবিক সাইনাস রিদম';
    const systole = Number((rr * 0.375).toFixed(2));

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি ECG চিত্রে দুটি ক্রমিক R-R তরঙ্গের মধ্যবর্তী সময় ব্যবধান ${toBnDigits(rr)} সেকেন্ড পাওয়া গেলে রোগীর হৃৎস্পন্দন হার ও অবস্থা কী হবে?`,
        correct: `মিনিটে ${toBnDigits(bpm)} বার (${status})`,
        distractors: distinctNumericOpts(
          bpm,
          [Math.round(bpm * 0.8), Math.round(bpm * 1.25), bpm + 14, Math.max(20, bpm - 14)],
          (n) => `মিনিটে ${toBnDigits(n)} বার (${n > 100 ? 'ট্যাকিকার্ডিয়া' : n < 60 ? 'ব্র্যাডিকার্ডিয়া' : 'স্বাভাবিক সাইনাস রিদম'})`,
          9
        ),
        explanation: `হৃৎস্পন্দন হার = ৬০ ÷ R-R ব্যবধান = ৬০ ÷ ${toBnDigits(rr)} ≈ ${toBnDigits(bpm)} bpm। (>১০০ হলে ট্যাকিকার্ডিয়া ও <৬০ হলে ব্র্যাডিকার্ডিয়া)।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · ECG ও কার্ডিয়াক চক্র',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `যদি কার্ডিয়াক চক্রের মোট স্থায়িত্বকাল ${toBnDigits(rr)} সেকেন্ড হয় এবং নিলয়ের সিস্টোল ও ডায়াস্টোল সময়ের অনুপাত ৩:৫ হয়, তবে নিলয়ের সিস্টোল কত সেকেন্ড?`,
        correct: `${toBnDigits(systole)} সেকেন্ড`,
        distractors: distinctNumericOpts(
          systole,
          [
            Number((rr - systole).toFixed(2)),
            Number((rr * 0.5).toFixed(2)),
            Number((systole + 0.14).toFixed(2)),
            Number((systole + 0.25).toFixed(2)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(2)))} সেকেন্ড`,
          0.11
        ),
        explanation: `মোট চক্র ${toBnDigits(rr)} সেকেন্ডের ৩/৮ অংশ (০.৩৭৫) নিলয়ের সিস্টোল = ${toBnDigits(systole)} সেকেন্ড এবং ৫/৮ অংশ ডায়াস্টোল।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · কার্ডিয়াক চক্র অনুপাত',
      })
    );
  });

  // 3. Hemoglobin O2 Capacity & Blood Cell Ratio (18 × 2 + 15 = 51 MCQs)
  const hbLevels = [8, 9, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17, 18];
  hbLevels.forEach((hb, idx) => {
    const o2Per100 = Number((hb * 1.34).toFixed(2));
    const o2In5L = Math.round(o2Per100 * 50);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `একজন রোগীর রক্তে হিমোগ্লোবিনের ঘনমাত্রা ${toBnDigits(hb)} g/dL এবং হিমোগ্লোবিন ১০০% অক্সিজেন-সম্পৃক্ত থাকলে প্রতি ১০০ mL রক্তে সর্বোচ্চ কত mL অক্সিজেন যুক্ত থাকতে পারে? (১ g Hb = ১.৩৪ mL O₂)`,
        correct: `${toBnDigits(o2Per100)} mL`,
        distractors: distinctNumericOpts(
          o2Per100,
          [
            Number((hb * 1.0).toFixed(2)),
            Number((hb * 2.0).toFixed(2)),
            Number((o2Per100 + 2.5).toFixed(2)),
            Number(Math.max(1, o2Per100 - 2.4).toFixed(2)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(2)))} mL`,
          1.8
        ),
        explanation: `১ গ্রাম হিমোগ্লোবিন সর্বোচ্চ ১.৩৪ mL অক্সিজেন বহন করে। অতএব ${toBnDigits(hb)} × ১.৩৪ = ${toBnDigits(o2Per100)} mL O₂/১০০ mL রক্ত।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · অক্সিজেন বহন ক্ষমতা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `রক্তে হিমোগ্লোবিনের মাত্রা ${toBnDigits(hb)} g/dL হলে ৫ লিটার সম্পূর্ণ অক্সিজেনযুক্ত ধমনীয় রক্তে হিমোগ্লোবিনের সাথে আবদ্ধ মোট O₂-এর পরিমাণ কত mL?`,
        correct: `${toBnDigits(o2In5L)} mL`,
        distractors: distinctNumericOpts(
          o2In5L,
          [Math.round(o2In5L / 2), o2In5L + 120, Math.max(50, o2In5L - 110), o2In5L + 220],
          (n) => `${toBnDigits(n)} mL`,
          75
        ),
        explanation: `১০০ mL রক্তে ${toBnDigits(o2Per100)} mL হলে ৫,০০০ mL (৫ লিটার)-এ ৫০ × ${toBnDigits(o2Per100)} = ${toBnDigits(o2In5L)} mL O₂ বহন করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · সমগ্র রক্তে O₂ হিসাব',
      })
    );
  });

  const bloodVols = [4.0, 4.2, 4.5, 4.8, 5.0, 5.2, 5.4, 5.5, 5.6, 5.8, 6.0, 6.2, 6.4, 6.5, 7.0];
  bloodVols.forEach((vol) => {
    const plasmaMl = Math.round(vol * 1000 * 0.55);
    const cellMl = Math.round(vol * 1000 * 0.45);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch4_blood',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `একজন প্রাপ্তবয়স্ক মানুষের দেহে মোট রক্তের পরিমাণ ${toBnDigits(vol)} লিটার এবং রক্তরস ও রক্তকণিকার অনুপাত ৫৫:৪৫ হলে প্লাজমা ও রক্তকণিকার আয়তন যথাক্রমে কত mL?`,
        correct: `প্লাজমা ${toBnDigits(plasmaMl)} mL ও কণিকা ${toBnDigits(cellMl)} mL`,
        distractors: distinctNumericOpts(
          plasmaMl,
          [cellMl, plasmaMl + 250, Math.max(500, plasmaMl - 250), Math.round(vol * 500)],
          (n) => `প্লাজমা ${toBnDigits(n)} mL ও কণিকা ${toBnDigits(Math.round(vol * 1000) - n)} mL`,
          180
        ),
        explanation: `মোট রক্ত ${toBnDigits(vol * 1000)} mL-এর ৫৫% = ${toBnDigits(plasmaMl)} mL প্লাজমা এবং ৪৫% = ${toBnDigits(cellMl)} mL রক্তকণিকা।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · প্লাজমা-হেমাটোক্রিট অনুপাত',
      })
    );
  });

  // 4. Spirometry Lung Volumes & Capacities + Alveolar Ventilation (20 × 4 + 15 × 2 = 110 MCQs)
  const spiroSets = [
    { tv: 450, irv: 2800, erv: 1000, rv: 1100 },
    { tv: 480, irv: 2900, erv: 1050, rv: 1150 },
    { tv: 500, irv: 3000, erv: 1100, rv: 1200 },
    { tv: 520, irv: 3100, erv: 1150, rv: 1250 },
    { tv: 540, irv: 3200, erv: 1200, rv: 1300 },
    { tv: 550, irv: 2950, erv: 1120, rv: 1180 },
    { tv: 560, irv: 3300, erv: 1250, rv: 1350 },
    { tv: 420, irv: 2600, erv: 950, rv: 1050 },
    { tv: 460, irv: 2700, erv: 980, rv: 1080 },
    { tv: 510, irv: 3050, erv: 1080, rv: 1160 },
    { tv: 530, irv: 3150, erv: 1140, rv: 1220 },
    { tv: 580, irv: 3400, erv: 1300, rv: 1400 },
    { tv: 600, irv: 3500, erv: 1350, rv: 1450 },
    { tv: 400, irv: 2500, erv: 900, rv: 1000 },
    { tv: 440, irv: 2650, erv: 960, rv: 1060 },
    { tv: 490, irv: 2850, erv: 1020, rv: 1120 },
    { tv: 570, irv: 3250, erv: 1220, rv: 1280 },
    { tv: 590, irv: 3350, erv: 1280, rv: 1320 },
    { tv: 620, irv: 3450, erv: 1320, rv: 1380 },
    { tv: 470, irv: 2750, erv: 1040, rv: 1140 },
  ];

  spiroSets.forEach((s) => {
    const vc = s.tv + s.irv + s.erv;
    const tlc = vc + s.rv;
    const ic = s.tv + s.irv;
    const frc = s.erv + s.rv;

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কোনো ব্যক্তির TV = ${toBnDigits(s.tv)} mL, IRV = ${toBnDigits(s.irv)} mL, ERV = ${toBnDigits(s.erv)} mL এবং RV = ${toBnDigits(s.rv)} mL হলে ফুসফুসের ভাইটাল ক্যাপাসিটি (VC) কত mL?`,
        correct: `${toBnDigits(vc)} mL`,
        distractors: distinctNumericOpts(
          vc,
          [tlc, ic, vc - s.tv, vc + 350],
          (n) => `${toBnDigits(n)} mL`,
          250
        ),
        explanation: `VC = TV + IRV + ERV = ${toBnDigits(s.tv)} + ${toBnDigits(s.irv)} + ${toBnDigits(s.erv)} = ${toBnDigits(vc)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · স্পাইরোমেট্রি হিসাব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'dental',
        question: `যদি ফুসফুসের ভাইটাল ক্যাপাসিটি ${toBnDigits(vc)} mL ও রেসিডুয়াল ভলিউম (RV) ${toBnDigits(s.rv)} mL হয়, তবে ফুসফুসের সর্বমোট ধারণক্ষমতা (TLC) কত mL?`,
        correct: `${toBnDigits(tlc)} mL`,
        distractors: distinctNumericOpts(
          tlc,
          [vc, vc - s.rv, tlc + 450, tlc - 400],
          (n) => `${toBnDigits(n)} mL`,
          220
        ),
        explanation: `TLC = VC + RV = ${toBnDigits(vc)} + ${toBnDigits(s.rv)} = ${toBnDigits(tlc)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · টোটাল লাং ক্যাপাসিটি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `টাইডাল ভলিউম ${toBnDigits(s.tv)} mL এবং প্রশ্বাস সংরক্ষিত আয়তন (IRV) ${toBnDigits(s.irv)} mL হলে ইনস্পিরেটরি ক্যাপাসিটি (IC) কত mL?`,
        correct: `${toBnDigits(ic)} mL`,
        distractors: distinctNumericOpts(
          ic,
          [s.irv, ic + s.erv, ic - s.tv, ic + 250],
          (n) => `${toBnDigits(n)} mL`,
          175
        ),
        explanation: `IC = TV + IRV = ${toBnDigits(s.tv)} + ${toBnDigits(s.irv)} = ${toBnDigits(ic)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ইনস্পিরেটরি ক্যাপাসিটি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `নিঃশ্বাস সংরক্ষিত আয়তন (ERV) ${toBnDigits(s.erv)} mL ও অবশিষ্ট বায়ু (RV) ${toBnDigits(s.rv)} mL হলে ফাংশনাল রেসিডুয়াল ক্যাপাসিটি (FRC) কত mL?`,
        correct: `${toBnDigits(frc)} mL`,
        distractors: distinctNumericOpts(
          frc,
          [frc + s.tv, Math.abs(s.rv - s.erv) + 400, frc + 350, frc - 250],
          (n) => `${toBnDigits(n)} mL`,
          160
        ),
        explanation: `স্বাভাবিক শান্ত নিঃশ্বাস শেষে ফুসফুসে যে বায়ু থাকে তাই FRC = ERV + RV = ${toBnDigits(s.erv)} + ${toBnDigits(s.rv)} = ${toBnDigits(frc)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ফাংশনাল রেসিডুয়াল ক্যাপাসিটি',
      })
    );
  });

  const ventSets = [
    { tv: 450, vd: 130, f: 12 },
    { tv: 480, vd: 140, f: 12 },
    { tv: 500, vd: 150, f: 12 },
    { tv: 500, vd: 150, f: 14 },
    { tv: 500, vd: 150, f: 15 },
    { tv: 520, vd: 150, f: 16 },
    { tv: 550, vd: 150, f: 14 },
    { tv: 600, vd: 150, f: 12 },
    { tv: 600, vd: 160, f: 15 },
    { tv: 400, vd: 150, f: 18 },
    { tv: 460, vd: 140, f: 15 },
    { tv: 540, vd: 160, f: 14 },
    { tv: 650, vd: 150, f: 16 },
    { tv: 700, vd: 150, f: 18 },
    { tv: 750, vd: 150, f: 20 },
  ];

  ventSets.forEach((v) => {
    const ve = v.tv * v.f;
    const va = (v.tv - v.vd) * v.f;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `টাইডাল ভলিউম ${toBnDigits(v.tv)} mL, ডেড স্পেস ${toBnDigits(v.vd)} mL ও শ্বাসহার প্রতি মিনিটে ${toBnDigits(v.f)} বার হলে অ্যালভিওলার ভেন্টিলেশন (VA) কত mL/মিনিট?`,
        correct: `${toBnDigits(va)} mL/মিনিট`,
        distractors: distinctNumericOpts(
          va,
          [ve, v.vd * v.f, va + 600, Math.max(500, va - 550)],
          (n) => `${toBnDigits(n)} mL/মিনিট`,
          420
        ),
        explanation: `অ্যালভিওলার ভেন্টিলেশন VA = (TV − ডেড স্পেস) × শ্বাসহার = (${toBnDigits(v.tv)} − ${toBnDigits(v.vd)}) × ${toBnDigits(v.f)} = ${toBnDigits(va)} mL/min।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · অ্যালভিওলার ভেন্টিলেশন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch5_respiration',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `প্রতি শ্বাসে ${toBnDigits(v.tv)} mL বায়ু গৃহীত হলে এবং শ্বাসহার মিনিটে ${toBnDigits(v.f)} বার হলে মিনিট ভেন্টিলেশন (VE) কত লিটার/মিনিট?`,
        correct: `${toBnDigits(Number((ve / 1000).toFixed(2)))} লিটার/মিনিট`,
        distractors: distinctNumericOpts(
          Number((ve / 1000).toFixed(2)),
          [
            Number((va / 1000).toFixed(2)),
            Number(((ve + 1200) / 1000).toFixed(2)),
            Number((Math.max(1000, ve - 1100) / 1000).toFixed(2)),
            Number(((ve + 2400) / 1000).toFixed(2)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(2)))} লিটার/মিনিট`,
          0.9
        ),
        explanation: `মিনিট ভেন্টিলেশন = TV × শ্বাসহার = ${toBnDigits(v.tv)} × ${toBnDigits(v.f)} = ${toBnDigits(ve)} mL/min = ${toBnDigits(Number((ve / 1000).toFixed(2)))} L/min।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · পালমোনারি ভেন্টিলেশন',
      })
    );
  });

  // 5. Nephron Net Filtration Pressure, 24h GFR & Clearance (20 + 36 + 12 = 68 MCQs)
  const nfpSets = [
    { ghp: 60, bcop: 32, chp: 18 },
    { ghp: 58, bcop: 30, chp: 16 },
    { ghp: 55, bcop: 30, chp: 15 },
    { ghp: 62, bcop: 32, chp: 18 },
    { ghp: 64, bcop: 31, chp: 17 },
    { ghp: 65, bcop: 30, chp: 15 },
    { ghp: 66, bcop: 32, chp: 16 },
    { ghp: 68, bcop: 30, chp: 18 },
    { ghp: 52, bcop: 28, chp: 14 },
    { ghp: 54, bcop: 29, chp: 15 },
    { ghp: 56, bcop: 30, chp: 17 },
    { ghp: 57, bcop: 28, chp: 15 },
    { ghp: 59, bcop: 31, chp: 16 },
    { ghp: 61, bcop: 29, chp: 17 },
    { ghp: 63, bcop: 30, chp: 18 },
    { ghp: 70, bcop: 32, chp: 16 },
    { ghp: 72, bcop: 32, chp: 18 },
    { ghp: 50, bcop: 28, chp: 15 },
    { ghp: 53, bcop: 27, chp: 14 },
    { ghp: 75, bcop: 33, chp: 17 },
  ];

  nfpSets.forEach((p) => {
    const nfp = p.ghp - (p.bcop + p.chp);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch6_excretion',
        visualLessonId: 'nephron',
        hscLevel: '12',
        difficulty: 'medical',
        question: `গ্লোমেরুলাসে রক্তের হাইড্রোস্ট্যাটিক চাপ ${toBnDigits(p.ghp)} mmHg, রক্তের কলয়েডাল অভিস্রবণ চাপ ${toBnDigits(p.bcop)} mmHg এবং বোম্যানস ক্যাপসুলের চাপ ${toBnDigits(p.chp)} mmHg হলে নেট ফিল্ট্রেশন প্রেসার (NFP) কত?`,
        correct: `${toBnDigits(nfp)} mmHg`,
        distractors: distinctNumericOpts(
          nfp,
          [p.ghp - p.bcop, p.bcop - p.chp, nfp + 8, Math.max(2, nfp - 5)],
          (n) => `${toBnDigits(n)} mmHg`,
          4
        ),
        explanation: `NFP = GHP − (BCOP + CHP) = ${toBnDigits(p.ghp)} − (${toBnDigits(p.bcop)} + ${toBnDigits(p.chp)}) = ${toBnDigits(nfp)} mmHg।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নেফ্রন অতিপরিস্রাবণ চাপ',
      })
    );
  });

  const gfrList = [60, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120, 125, 130, 135, 140, 145, 150];
  gfrList.forEach((gfr) => {
    const dayL = Number((gfr * 1.44).toFixed(1));
    const reabsPct = 99;
    const urineMl = Math.round(dayL * 1000 * ((100 - reabsPct) / 100));

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch6_excretion',
        visualLessonId: 'nephron',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একজন ব্যক্তির গ্লোমেরুলার ফিল্ট্রেশন রেট (GFR) ${toBnDigits(gfr)} mL/মিনিট হলে ২৪ ঘণ্টায় (১ দিনে) মোট কত লিটার গ্লোমেরুলার ফিল্ট্রেট উৎপন্ন হবে?`,
        correct: `${toBnDigits(dayL)} লিটার`,
        distractors: distinctNumericOpts(
          dayL,
          [
            Number((dayL / 2).toFixed(1)),
            Number((dayL + 24).toFixed(1)),
            Number(Math.max(10, dayL - 22).toFixed(1)),
            Number((gfr * 0.6).toFixed(1)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(1)))} লিটার`,
          15
        ),
        explanation: `১ দিন = ১,৪৪০ মিনিট। তাই দৈনিক ফিল্ট্রেট = (${toBnDigits(gfr)} × ১,৪৪০) ÷ ১,০০০ = ${toBnDigits(dayL)} লিটার।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · ২৪ ঘণ্টার GFR হিসাব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch6_excretion',
        visualLessonId: 'nephron',
        hscLevel: '12',
        difficulty: 'board',
        question: `দৈনিক ${toBnDigits(dayL)} লিটার গ্লোমেরুলার ফিল্ট্রেটের ৯৯% বৃক্কনালিকায় পুনঃশোষিত হলে দিনে কত mL মূত্র তৈরি হবে?`,
        correct: `${toBnDigits(urineMl)} mL`,
        distractors: distinctNumericOpts(
          urineMl,
          [urineMl * 2, urineMl + 450, Math.max(200, urineMl - 380), Math.round(dayL * 100)],
          (n) => `${toBnDigits(n)} mL`,
          260
        ),
        explanation: `১% মূত্র হিসেবে নির্গত হয়। অতএব ${toBnDigits(dayL * 1000)} mL × ১% = ${toBnDigits(urineMl)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · মূত্র উৎপাদন হার',
      })
    );
  });

  const clearanceSets = [
    { u: 60, v: 2, p: 1 },
    { u: 75, v: 2, p: 1.5 },
    { u: 80, v: 1.5, p: 1 },
    { u: 90, v: 1.2, p: 1 },
    { u: 100, v: 1.5, p: 1.2 },
    { u: 120, v: 1, p: 1 },
    { u: 125, v: 2, p: 2 },
    { u: 110, v: 1.5, p: 1.5 },
    { u: 50, v: 2.2, p: 1 },
    { u: 72, v: 2.5, p: 1.5 },
    { u: 96, v: 1.5, p: 1.2 },
    { u: 140, v: 1.5, p: 1.5 },
  ];
  clearanceSets.forEach((cl) => {
    const res = Math.round((cl.u * cl.v) / cl.p);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch6_excretion',
        visualLessonId: 'nephron',
        hscLevel: '12',
        difficulty: 'medical',
        question: `মূত্রে ইনুলিনের ঘনমাত্রা U = ${toBnDigits(cl.u)} mg/mL, মূত্র প্রবাহ হার V = ${toBnDigits(cl.v)} mL/মিনিট এবং প্লাজমায় ঘনমাত্রা P = ${toBnDigits(cl.p)} mg/mL হলে রেনাল ক্লিয়ারেন্স (GFR) কত mL/মিনিট?`,
        correct: `${toBnDigits(res)} mL/মিনিট`,
        distractors: distinctNumericOpts(
          res,
          [Math.round(res * 0.5), res + 25, Math.max(15, res - 20), Math.round(cl.u * cl.v)],
          (n) => `${toBnDigits(n)} mL/মিনিট`,
          15
        ),
        explanation: `ক্লিয়ারেন্স C = (U × V) ÷ P = (${toBnDigits(cl.u)} × ${toBnDigits(cl.v)}) ÷ ${toBnDigits(cl.p)} = ${toBnDigits(res)} mL/min।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৬ · রেনাল ক্লিয়ারেন্স',
      })
    );
  });

  // 6. BMI & Meal Energy Calculations (20 × 2 + 16 × 2 = 72 MCQs)
  const bmiCases = [
    { w: 45, h: 1.65 },
    { w: 48, h: 1.62 },
    { w: 50, h: 1.70 },
    { w: 52, h: 1.60 },
    { w: 55, h: 1.68 },
    { w: 58, h: 1.72 },
    { w: 60, h: 1.65 },
    { w: 62, h: 1.70 },
    { w: 65, h: 1.66 },
    { w: 68, h: 1.75 },
    { w: 70, h: 1.68 },
    { w: 72, h: 1.62 },
    { w: 75, h: 1.70 },
    { w: 78, h: 1.65 },
    { w: 80, h: 1.60 },
    { w: 84, h: 1.72 },
    { w: 88, h: 1.68 },
    { w: 92, h: 1.70 },
    { w: 96, h: 1.65 },
    { w: 105, h: 1.62 },
  ];

  bmiCases.forEach((b) => {
    const bmi = Number((b.w / (b.h * b.h)).toFixed(1));
    const cat =
      bmi < 18.5
        ? 'স্বল্প ওজন (Underweight)'
        : bmi < 25
        ? 'স্বাভাবিক ওজন (Normal)'
        : bmi < 30
        ? 'অতিরিক্ত ওজন (Overweight)'
        : bmi < 35
        ? 'স্থূলতা গ্রেড-১ (Obese I)'
        : bmi < 40
        ? 'স্থূলতা গ্রেড-২ (Obese II)'
        : 'অতিস্থূলতা গ্রেড-৩ (Morbid Obese)';

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `একজন ব্যক্তির দৈহিক ওজন ${toBnDigits(b.w)} কেজি এবং উচ্চতা ${toBnDigits(b.h)} মিটার হলে তার BMI (Body Mass Index) কত kg/m²?`,
        correct: `${toBnDigits(bmi)} kg/m²`,
        distractors: distinctNumericOpts(
          bmi,
          [
            Number((b.w / b.h).toFixed(1)),
            Number((bmi + 3.4).toFixed(1)),
            Number(Math.max(10, bmi - 3.2).toFixed(1)),
            Number((bmi + 6.1).toFixed(1)),
          ],
          (n) => `${toBnDigits(Number(n.toFixed(1)))} kg/m²`,
          2.2
        ),
        explanation: `BMI = ওজন (kg) ÷ [উচ্চতা (m)]² = ${toBnDigits(b.w)} ÷ (${toBnDigits(b.h)})² ≈ ${toBnDigits(bmi)} kg/m²।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · BMI গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একজন ব্যক্তির BMI যদি ${toBnDigits(bmi)} kg/m² নির্ণীত হয়, তবে WHO মানদণ্ডে তিনি কোন শ্রেণিভুক্ত?`,
        correct: cat,
        distractors: [
          'স্বল্প ওজন (Underweight)',
          'স্বাভাবিক ওজন (Normal)',
          'অতিরিক্ত ওজন (Overweight)',
          'স্থূলতা গ্রেড-১ (Obese I)',
          'স্থূলতা গ্রেড-২ (Obese II)',
          'অতিস্থূলতা গ্রেড-৩ (Morbid Obese)',
        ].filter((x) => x !== cat).slice(0, 4),
        explanation: `WHO চার্ট অনুযায়ী <১৮.৫ স্বল্প ওজন, ১৮.৫–২৪.৯ স্বাভাবিক, ২৫–২৯.৯ অতিরিক্ত, ৩০–৩৪.৯ স্থূলতা-১, ৩৫–৩৯.৯ স্থূলতা-২ এবং ≥৪০ অতিস্থূলতা; ${toBnDigits(bmi)} → ${cat}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · স্থূলতার শ্রেণিবিভাগ',
      })
    );
  });

  const meals = [
    { c: 40, p: 15, f: 10 },
    { c: 50, p: 20, f: 12 },
    { c: 60, p: 25, f: 15 },
    { c: 75, p: 30, f: 10 },
    { c: 80, p: 20, f: 20 },
    { c: 90, p: 25, f: 15 },
    { c: 100, p: 30, f: 20 },
    { c: 110, p: 35, f: 18 },
    { c: 120, p: 40, f: 22 },
    { c: 125, p: 30, f: 25 },
    { c: 140, p: 45, f: 20 },
    { c: 150, p: 50, f: 30 },
    { c: 55, p: 18, f: 8 },
    { c: 65, p: 22, f: 14 },
    { c: 85, p: 28, f: 16 },
    { c: 95, p: 32, f: 12 },
  ];
  meals.forEach((m) => {
    const kcal = m.c * 4 + m.p * 4 + m.f * 9;
    const fatPct = Math.round(((m.f * 9) / kcal) * 100);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `একটি খাদ্যতালিকায় ${toBnDigits(m.c)} গ্রাম শর্করা, ${toBnDigits(m.p)} গ্রাম আমিষ এবং ${toBnDigits(m.f)} গ্রাম চর্বি থাকলে খাদ্যটি থেকে মোট কত কিলোক্যালরি (kcal) শক্তি পাওয়া যাবে?`,
        correct: `${toBnDigits(kcal)} kcal`,
        distractors: distinctNumericOpts(
          kcal,
          [(m.c + m.p + m.f) * 4, kcal + 75, Math.max(50, kcal - 65), m.c * 9 + m.p * 4 + m.f * 4],
          (n) => `${toBnDigits(n)} kcal`,
          45
        ),
        explanation: `প্রতি গ্রাম শর্করা ৪ kcal, আমিষ ৪ kcal ও চর্বি ৯ kcal শক্তি দেয়। মোট = (${toBnDigits(m.c)}×৪) + (${toBnDigits(m.p)}×৪) + (${toBnDigits(m.f)}×৯) = ${toBnDigits(kcal)} kcal।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · খাদ্যের ক্যালরি হিসাব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${toBnDigits(m.c)} g শর্করা, ${toBnDigits(m.p)} g আমিষ ও ${toBnDigits(m.f)} g লিপিডযুক্ত খাবারে মোট ${toBnDigits(kcal)} kcal শক্তির প্রায় কত শতাংশ লিপিড থেকে আসে?`,
        correct: `${toBnDigits(fatPct)}%`,
        distractors: distinctNumericOpts(
          fatPct,
          [fatPct + 9, Math.max(3, fatPct - 7), fatPct + 16, 100 - fatPct],
          (n) => `${toBnDigits(n)}%`,
          6
        ),
        explanation: `লিপিড শক্তি = ${toBnDigits(m.f)} × ৯ = ${toBnDigits(m.f * 9)} kcal। শতাংশ = (${toBnDigits(m.f * 9)} ÷ ${toBnDigits(kcal)}) × ১০০ ≈ ${toBnDigits(fatPct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · পুষ্টি অনুপাত',
      })
    );
  });

  // 7. Skeleton & Anatomical Bone Counts (25 × 2 = 50 MCQs)
  const boneQuestions: { q: string; val: number; exp: string; ref: string; ch: 'bio2_ch7_locomotion' | 'bio2_ch8_coordination'; vl: 'heart_cardiac' | 'bohr_curve' }[] = [
    { q: 'একটি পূর্ণাঙ্গ মানবদেহের উভয় হাত (৬০) ও বক্ষ-অস্থিচক্রে (৪) মোট কতটি অস্থি থাকে?', val: 64, exp: 'বক্ষচক্রের ৪টি (২ স্ক্যাপুলা + ২ ক্ল্যাভিকল) এবং দুই হাতের ৩০×২ = ৬০টি মিলে মোট ৬৪টি অস্থি।', ref: 'অধ্যায় ৭ · ঊর্ধ্বাঙ্গ কঙ্কাল', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'দুই পা (৬০) ও শ্রোণিচক্রে (২) অবস্থিত মোট অস্থির সংখ্যা কতটি?', val: 62, exp: 'শ্রোণিচক্রের ২টি ইনোমিনেট অস্থি ও দুই পায়ের ৩০×২ = ৬০টি মিলে মোট ৬২টি অস্থি।', ref: 'অধ্যায় ৭ · নিম্নাঙ্গ কঙ্কাল', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'একজন প্রাপ্তবয়স্ক মানুষের দুই হাত ও দুই পায়ের আঙুলে অবস্থিত মোট ফ্যাল্যাঞ্জেস (Phalanges) কয়টি?', val: 56, exp: 'প্রতি হাতে ১৪টি ও প্রতি পায়ে ১৪টি করে ৪টি অঙ্গে ৪ × ১৪ = ৫৬টি ফ্যাল্যাঞ্জেস থাকে।', ref: 'অধ্যায় ৭ · আঙুলের অস্থি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানুষের দুই হাতের কব্জিতে থাকা মোট কার্পাল অস্থি ও দুই পায়ের গোড়ালির মোট টার্সাল অস্থির যোগফল কতটি?', val: 30, exp: 'দুই হাতে ২ × ৮ = ১৬টি কার্পাল এবং দুই পায়ে ২ × ৭ = ১৪টি টার্সাল; মোট ১৬ + ১৪ = ৩০টি।', ref: 'অধ্যায় ৭ · কার্পাল ও টার্সাল', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানব করোটিকার মস্তিষ্ক-আবরণী করোটি (৮), মুখমণ্ডল (১৪), কর্ণাস্থি (৬) ও হাইঅয়েড (১) মিলে মোট অস্থি কয়টি?', val: 29, exp: 'করোটিকা-সংশ্লিষ্ট মোট অস্থি = ৮ + ১৪ + ৬ + ১ = ২৯টি।', ref: 'অধ্যায় ৭ · করোটিকার অস্থি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'বক্ষপিঞ্জরের প্রকৃত পর্শুকা (১–৭ জোড়া) ও ভাসমান পর্শুকা (১১–১২ জোড়া) মিলিয়ে মোট কতটি পর্শুকা হয়?', val: 18, exp: 'প্রকৃত ৭ জোড়া (১৪টি) + ভাসমান ২ জোড়া (৪টি) = মোট ১৮টি পর্শুকা।', ref: 'অধ্যায় ৭ · পর্শুকা গণনা', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানুষের অপ্রকৃত পর্শুকা (৮ম–১২তম জোড়া, যাদের মধ্যে ভাসমানও অন্তর্ভুক্ত) মোট কয়টি এবং অস্থিসহ স্টার্নাম যোগ করলে কত হয়?', val: 11, exp: '৮ম–১২তম অর্থাৎ ৫ জোড়া = ১০টি অপ্রকৃত পর্শুকা ও ১টি স্টার্নাম মিলে ১১টি।', ref: 'অধ্যায় ৭ · স্টার্নাম ও অপ্রকৃত পর্শুকা', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'প্রাপ্তবয়স্ক মেরুদণ্ডের সচল কশেরুকা (৭ সার্ভিক্যাল + ১২ থোরাসিক + ৫ লাম্বার) মোট কতটি?', val: 24, exp: 'অচল স্যাক্রাম ও কক্কিক্স বাদে সচল কশেরুকা ৭ + ১২ + ৫ = ২৪টি।', ref: 'অধ্যায় ৭ · সচল কশেরুকা', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'ভ্রূণ অবস্থার ৩৩টি কশেরুকা একীভূত হয়ে প্রাপ্তবয়স্ক মানব মেরুদণ্ডে কতটি অস্থিতে পরিণত হয়?', val: 26, exp: 'স্যাক্রাল ৫টি থেকে ১টি ও কক্কিজিয়াল ৪টি থেকে ১টি হওয়ায় প্রাপ্তবয়স্কে ২৬টি হয়।', ref: 'অধ্যায় ৭ · প্রাপ্তবয়স্ক মেরুদণ্ড', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'শিশুকালের ৩৩টি কশেরুকার মধ্যে কেবল স্যাক্রাল ও কক্কিজিয়াল অঞ্চলের অপরিণত অস্থি মোট কতটি?', val: 9, exp: '৫টি স্যাক্রাল ও ৪টি কক্কিজিয়াল মিলে ৯টি অপরিণত কশেরুকা যা পরে ২টি অস্থি গঠন করে।', ref: 'অধ্যায় ৭ · স্যাক্রাম ও কক্কিক্স', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানুষের করোটিক স্নায়ু (১২ জোড়া) এবং সুষুম্নাস্নায়ু (৩১ জোড়া) মিলিয়ে সর্বমোট কতটি পেরিফেরাল স্নায়ু (জোড়াবিহীন গণনায়) দেহে বিস্তৃত?', val: 86, exp: '(১২ + ৩১) জোড়া = ৪৩ জোড়া অর্থাৎ ৪৩ × ২ = ৮৬টি স্বতন্ত্র স্নায়ু।', ref: 'অধ্যায় ৮ · প্রান্তীয় স্নায়ুর সংখ্যা', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'মানুষের ৩১ জোড়া সুষুম্নাস্নায়ুর মধ্যে কেবল থোরাসিক (১২ জোড়া) ও লাম্বার (৫ জোড়া) অঞ্চলে মোট কয়টি স্নায়ু থাকে?', val: 34, exp: '১৭ জোড়া × ২ = ৩৪টি থোরাসিক ও লাম্বার সুষুম্নাস্নায়ু।', ref: 'অধ্যায় ৮ · সুষুম্নাস্নায়ু বিন্যাস', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'মস্তিষ্কের ১২ জোড়া করোটিক স্নায়ুর মধ্যে কেবল মিশ্র প্রকৃতির (V, VII, IX, X) স্নায়ুগুলোর ক্রমিক নম্বরের যোগফল কত?', val: 31, exp: '৪টি মিশ্র করোটিক স্নায়ু হলো ৫ + ৭ + ৯ + ১০ = ৩১।', ref: 'অধ্যায় ৮ · মিশ্র করোটিক স্নায়ু', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'কেবল সংবেদী করোটিক স্নায়ুর সংখ্যা (জোড়ায়) ও কেবল চেষ্টীয় করোটিক স্নায়ুর সংখ্যা (জোড়ায়)-এর সমষ্টি কত জোড়া?', val: 8, exp: '৩ জোড়া সংবেদী (I, II, VIII) ও ৫ জোড়া চেষ্টীয় (III, IV, VI, XI, XII) মিলে ৮ জোড়া।', ref: 'অধ্যায় ৮ · সংবেদী ও চেষ্টীয় স্নায়ু', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'মানুষের দুহাত ও দুপায়ের তালু/পাতার মেটাকার্পাল (১০) ও মেটাটার্সাল (১০) এবং দুই হাঁটুর প্যাটেলা (২) মিলে মোট কতটি অস্থি?', val: 22, exp: '১০ + ১০ + ২ = ২২টি অস্থি।', ref: 'অধ্যায় ৭ · উপাঙ্গীয় অস্থি সমষ্টি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানবদেহের দুপাশের রেডিয়াস, আলনা, টিবিয়া ও ফিবুলা মিলে মোট কতটি অস্থি গঠিত?', val: 8, exp: 'ডান ও বামে ২টি করে ৪ ধরনের অস্থি = ৪ × ২ = ৮টি।', ref: 'অধ্যায় ৭ · অগ্রবাহু ও জঙ্ঘার অস্থি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'অক্ষীয় কঙ্কালের মোট অস্থি (৮০) ও উপাঙ্গীয় কঙ্কালের মোট অস্থি (১২৬)-র পার্থক্য কতটি?', val: 46, exp: '১২৬ − ৮০ = ৪৬টি (অথবা সমগ্র ২০৬টির মধ্যে ৪৬টি বেশি)।', ref: 'অধ্যায় ৭ · কঙ্কাল পার্থক্য', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানুষের দুই হাতের ১০টি আঙুলের বিপরীতে মুখমণ্ডলের বিজোড় অস্থি (২) ও করোটির বিজোড় অস্থি (৪) যোগ করলে মোট কত হয়?', val: 16, exp: 'আঙুল ১০ + মুখমণ্ডলের বিজোড় ২ + করোটির বিজোড় ৪ = ১৬।', ref: 'অধ্যায় ৭ · বিজোড় করোটিক অস্থি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'মানবদেহের অক্সিপিটাল-জোড় ছাড়া মুখমণ্ডলের জোড় অস্থি (৬ জোড়া) এবং উভয় কানের অসিকল (৬টি) মিলিয়ে সংখ্যা কত?', val: 18, exp: '১২টি জোড় মুখমণ্ডলীয় অস্থি + ৬টি কর্ণাস্থি = ১৮টি।', ref: 'অধ্যায় ৭ · মুখ ও কর্ণাস্থি', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'স্বাভাবিক পূর্ণবয়স্ক মানুষের ৪ ধরনের দাঁতের (আই-সি-পিএম-এম = ২-১-২-৩) মধ্যে মোট প্রিমোলার ও মোলার দাঁতের সংখ্যা কতটি?', val: 20, exp: 'প্রতি অর্ধচোয়ালে ২ প্রিমোলার + ৩ মোলার = ৫টি; চার ভাগে ৪ × ৫ = ২০টি।', ref: 'অধ্যায় ৩ · মানব দন্তসংকেত', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'শিশুর ২০টি দুধদাঁতের অনুপস্থিতির মধ্যে কোন দুটি প্রকারের স্থায়ী দাঁত পূর্ণবয়স্ক ৩২ দাঁতের সাথে তুলনায় মোট ১২টি কম থাকে?', val: 12, exp: 'শিশুর দন্তসংকেত ২-১-০-২ অনুযায়ী প্রিমোলার (৮টি) ও আক্কেল দাঁত ৩য় মোলার (৪টি) অনুপস্থিত থাকায় মোট ১২টি কম।', ref: 'অধ্যায় ৩ · দুধদাঁত বনাম স্থায়ী দাঁত', ch: 'bio2_ch7_locomotion', vl: 'heart_cardiac' },
    { q: 'প্রতি মিনিটে ১২৫ mL GFR-এ ২টি বৃক্কের প্রায় ২০ লক্ষ নেফ্রনের প্রতিটিতে দৈনিক গড়ে কত মাইক্রোলিটার পরিস্রাবণ ঘটে?', val: 90, exp: 'দৈনিক ১৮০ লিটার (১৮০×১০⁶ µL) ÷ ২×১০⁶ নেফ্রন = ৯০ µL/নেফ্রন/দিন।', ref: 'অধ্যায় ৬ · একক নেফ্রন পরিস্রাবণ', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'মুখমণ্ডলের প্যারানেজাল সাইনাস ৪ জোড়া (৮টি) ও মধ্যকর্ণের অসিকল ৩ জোড়া (৬টি) যোগ করলে মোট কয়টি একক হয়?', val: 14, exp: '৮টি সাইনাস + ৬টি কর্ণাস্থি = ১৪।', ref: 'অধ্যায় ৫ ও ৮ · সাইনাস ও কর্ণাস্থি', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'সুষুম্নাকাণ্ড থেকে নির্গত ৮ জোড়া সার্ভিক্যাল ও ৫ জোড়া স্যাক্রাল স্নায়ু মিলিয়ে মোট কয়টি স্বতন্ত্র স্নায়ু তৈরি হয়?', val: 26, exp: '(৮ + ৫) জোড়া × ২ = ২৬টি।', ref: 'অধ্যায় ৮ · সার্ভিক্যাল-স্যাক্রাল স্নায়ু', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
    { q: 'অগ্র পিটুইটারি থেকে সরাসরি ক্ষরিত ৬টি হরমোন ও পশ্চাৎ পিটুইটারি থেকে মুক্ত ২টি হরমোনের সাথে আইলেটসের ৪টি হরমোন কোষ-প্রকার যোগ করলে সংখ্যা কত?', val: 12, exp: '৬ + ২ + ৪ = ১২টি অন্তঃক্ষরা একক।', ref: 'অধ্যায় ৮ · অন্তঃক্ষরা হরমোন সংখ্যা', ch: 'bio2_ch8_coordination', vl: 'bohr_curve' },
  ];

  boneQuestions.forEach((bq, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: bq.ch,
        visualLessonId: bq.vl,
        hscLevel: '12',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: bq.q,
        correct: `${toBnDigits(bq.val)}টি`,
        distractors: distinctNumericOpts(
          bq.val,
          [bq.val + 2, bq.val + 4, Math.max(2, bq.val - 2), bq.val + 6],
          (n) => `${toBnDigits(n)}টি`,
          3
        ),
        explanation: bq.exp,
        reference: `জীববিজ্ঞান ২য় পত্র · ${bq.ref}`,
      })
    );
  });

  // 8. ABO Blood Group Crosses & Rh Probability Drills (20 × 2 + 12 = 52 MCQs)
  const aboCrosses = [
    { p1: 'Iᴬi', p2: 'Iᴮi', target: 'O', pct: 25, exp: 'Iᴬi × Iᴮi থেকে IᴬIᴮ (২৫% AB), Iᴬi (২৫% A), Iᴮi (২৫% B) ও ii (২৫% O) হয়।' },
    { p1: 'Iᴬi', p2: 'Iᴮi', target: 'AB', pct: 25, exp: 'উভয় হেটারোজাইগাস A ও B পিতামাতা থেকে AB সন্তানের সম্ভাবনা ১/৪ বা ২৫%।' },
    { p1: 'IᴬIᴮ', p2: 'ii', target: 'O', pct: 0, exp: 'AB পিতামাতা থেকে কখনোই i অ্যালিল আসে না বলে O (ii) সন্তানের সম্ভাবনা ০%।' },
    { p1: 'IᴬIᴮ', p2: 'ii', target: 'A', pct: 50, exp: 'IᴬIᴮ × ii থেকে ৫০% A (Iᴬi) ও ৫০% B (Iᴮi) সন্তান জন্ম নেয়।' },
    { p1: 'IᴬIᴮ', p2: 'IᴬIᴮ', target: 'AB', pct: 50, exp: 'IᴬIᴮ × IᴬIᴮ থেকে ২৫% A (IᴬIᴬ), ৫০% AB (IᴬIᴮ) ও ২৫% B (IᴮIᴮ) হয়।' },
    { p1: 'IᴬIᴮ', p2: 'IᴬIᴮ', target: 'A', pct: 25, exp: 'উভয় পিতামাতা AB হলে A রক্তগ্রুপ (IᴬIᴬ) হওয়ার সম্ভাবনা ২৫%।' },
    { p1: 'Iᴬi', p2: 'Iᴬi', target: 'O', pct: 25, exp: 'দুই হেটারোজাইগাস A (Iᴬi) পিতামাতা থেকে ২৫% (১/৪) O সন্তান জন্ম নিতে পারে।' },
    { p1: 'Iᴬi', p2: 'Iᴬi', target: 'A', pct: 75, exp: 'Iᴬi × Iᴬi থেকে ৭৫% A (১ IᴬIᴬ + ২ Iᴬi) এবং ২৫% O (ii) হয়।' },
    { p1: 'Iᴮi', p2: 'ii', target: 'B', pct: 50, exp: 'Iᴮi × ii থেকে ৫০% B এবং ৫০% O গ্রুপের সন্তান পাওয়া যায়।' },
    { p1: 'IᴬIᴬ', p2: 'Iᴮi', target: 'AB', pct: 50, exp: 'IᴬIᴬ × Iᴮi থেকে ৫০% AB (IᴬIᴮ) ও ৫০% A (Iᴬi) হবে।' },
    { p1: 'IᴬIᴬ', p2: 'IᴮIᴮ', target: 'AB', pct: 100, exp: 'হোমোজাইগাস A ও হোমোজাইগাস B পিতামাতার ১০০% সন্তানই AB হবে।' },
    { p1: 'IᴬIᴮ', p2: 'Iᴬi', target: 'B', pct: 25, exp: 'IᴬIᴮ × Iᴬi থেকে ২/৪ A (৫০%), ১/৪ AB (২৫%) এবং ১/৪ B (Iᴮi = ২৫%) হয়।' },
    { p1: 'IᴬIᴮ', p2: 'Iᴬi', target: 'A', pct: 50, exp: 'IᴬIᴮ × Iᴬi থেকে IᴬIᴬ (২৫%) ও Iᴬi (২৫%) মিলে মোট ৫০% A রক্তগ্রুপ।' },
    { p1: 'IᴬIᴮ', p2: 'Iᴮi', target: 'A', pct: 25, exp: 'IᴬIᴮ × Iᴮi থেকে ১/৪ A (Iᴬi = ২৫%), ১/৪ AB (২৫%) ও ২/৪ B (৫০%) হয়।' },
    { p1: 'IᴬIᴮ', p2: 'Iᴮi', target: 'B', pct: 50, exp: 'IᴬIᴮ × Iᴮi থেকে IᴮIᴮ (২৫%) ও Iᴮi (২৫%) মিলে মোট ৫০% B গ্রুপ হবে।' },
    { p1: 'ii', p2: 'ii', target: 'O', pct: 100, exp: 'উভয় পিতামাতা O (ii) হলে ১০০% সন্তানই O গ্রুপের হবে।' },
    { p1: 'Iᴬi', p2: 'IᴬIᴬ', target: 'A', pct: 100, exp: 'একজন হোমোজাইগাস A থাকায় প্রতিটি সন্তানই Iᴬ অ্যালিল পাবে; তাই ১০০% A।' },
    { p1: 'IᴮIᴮ', p2: 'ii', target: 'B', pct: 100, exp: 'IᴮIᴮ × ii থেকে সব সন্তানই Iᴮi অর্থাৎ ১০০% B রক্তের গ্রুপ হবে।' },
  ];

  aboCrosses.forEach((ab) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পিতার রক্তগ্রুপের জিনোটাইপ ${ab.p1} এবং মাতার ${ab.p2} হলে তাদের সন্তানের "${ab.target}" রক্তগ্রুপ হওয়ার শতকরা সম্ভাবনা কত?`,
        correct: `${toBnDigits(ab.pct)}%`,
        distractors: distinctNumericOpts(ab.pct, [0, 25, 50, 75, 100], (n) => `${toBnDigits(n)}%`, 15),
        explanation: ab.exp,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ABO মাল্টিপল অ্যালিল ক্রস',
      })
    );
  });

  // 9. Sex-Linked Colorblindness & Hemophilia Crosses (15 × 3 = 45 MCQs)
  const sexCrosses = [
    { desc: 'স্বাভাবিক দৃষ্টিসম্পন্ন পুরুষ (X⁺Y) ও বর্ণান্ধ বাহক নারী (X⁺Xᶜ)', sonPct: 50, dauCarrierPct: 50, dauAffPct: 0, totalAffPct: 25 },
    { desc: 'বর্ণান্ধ পুরুষ (XᶜY) ও সম্পূর্ণ স্বাভাবিক নারী (X⁺X⁺)', sonPct: 0, dauCarrierPct: 100, dauAffPct: 0, totalAffPct: 0 },
    { desc: 'বর্ণান্ধ পুরুষ (XᶜY) ও বর্ণান্ধ বাহক নারী (X⁺Xᶜ)', sonPct: 50, dauCarrierPct: 50, dauAffPct: 50, totalAffPct: 50 },
    { desc: 'স্বাভাবিক পুরুষ (XᴴY) ও হিমোফিলিয়া আক্রান্ত নারী (XʰXʰ)', sonPct: 100, dauCarrierPct: 100, dauAffPct: 0, totalAffPct: 50 },
    { desc: 'হিমোফিলিয়া আক্রান্ত পুরুষ (XʰY) ও হিমোফিলিয়া আক্রান্ত নারী (XʰXʰ)', sonPct: 100, dauCarrierPct: 0, dauAffPct: 100, totalAffPct: 100 },
    { desc: 'স্বাভাবিক পুরুষ (XᴴY) ও হিমোফিলিয়া বাহক নারী (XᴴXʰ)', sonPct: 50, dauCarrierPct: 50, dauAffPct: 0, totalAffPct: 25 },
    { desc: 'হিমোফিলিয়া আক্রান্ত পুরুষ (XʰY) ও সম্পূর্ণ স্বাভাবিক নারী (XᴴXᴴ)', sonPct: 0, dauCarrierPct: 100, dauAffPct: 0, totalAffPct: 0 },
    { desc: 'হিমোফিলিয়া আক্রান্ত পুরুষ (XʰY) ও বাহক নারী (XᴴXʰ)', sonPct: 50, dauCarrierPct: 50, dauAffPct: 50, totalAffPct: 50 },
  ];

  sexCrosses.forEach((sc) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${sc.desc}-এর মধ্যে বিবাহ হলে তাদের পুত্র সন্তানদের কত শতাংশ উক্ত X-লিঙ্কড প্রচ্ছন্ন রোগে আক্রান্ত হবে?`,
        correct: `${toBnDigits(sc.sonPct)}%`,
        distractors: distinctNumericOpts(sc.sonPct, [0, 25, 50, 75, 100], (n) => `${toBnDigits(n)}%`, 15),
        explanation: `পুত্র সন্তান মায়ের কাছ থেকে X ক্রোমোজোম ও বাবার কাছ থেকে Y পায়; তাই মায়ের গ্যামিট অনুসারে পুত্র আক্রান্তের হার ${toBnDigits(sc.sonPct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · সেক্স-লিঙ্কড পুত্র হিসাব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${sc.desc}-এর বিবাহে কন্যাদের কত শতাংশ জিনটির বাহক (Carrier, আক্রান্ত নয়) হবে?`,
        correct: `${toBnDigits(sc.dauCarrierPct)}%`,
        distractors: distinctNumericOpts(sc.dauCarrierPct, [0, 25, 50, 75, 100], (n) => `${toBnDigits(n)}%`, 15),
        explanation: `কন্যারা বাবা ও মা উভয়ের থেকেই ১টি করে X পায়; হেটারোজাইগাস বাহক কন্যা পাওয়ার হার ${toBnDigits(sc.dauCarrierPct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · সেক্স-লিঙ্কড কন্যা বাহক',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `${sc.desc}-এর মোট সন্তানদের (পুত্র+কন্যা মিলিয়ে) কত শতাংশ ফিনোটাইপিকভাবে উক্ত রোগে আক্রান্ত হবে?`,
        correct: `${toBnDigits(sc.totalAffPct)}%`,
        distractors: distinctNumericOpts(sc.totalAffPct, [0, 25, 50, 75, 100], (n) => `${toBnDigits(n)}%`, 15),
        explanation: `৪টি সম্ভাব্য জাইগোটের মধ্যে ফিনোটাইপিক আক্রান্তের সংখ্যা গণনা করলে মোট সন্তানের ${toBnDigits(sc.totalAffPct)}% আক্রান্ত পাওয়া যায়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · সেক্স-লিঙ্কড মোট সন্তান হিসাব',
      })
    );
  });

  // 10. Mendelian & Epistasis Progeny Counts (15 × 8 = 120 MCQs)
  const progenyTotals = [240, 320, 480, 640, 800, 960, 1120, 1280, 1440, 1600, 1760, 1920, 2400, 3200, 4800];
  progenyTotals.forEach((n) => {
    const monohybridRec = Math.round(n / 4);
    const lethalSurv = Math.round((n * 2) / 3); // if n is survivors, wait: make clean integer on n multiple of 48 or use exact ratio
    const dihybDoubleRec = Math.round(n / 16);
    const dihybRecombs = Math.round((n * 6) / 16);
    const compPurple = Math.round((n * 9) / 16);
    const recEpWhite = Math.round((n * 4) / 16);
    const domEpWhite = Math.round((n * 12) / 16);
    const inhibWhite = Math.round((n * 13) / 16);
    const dupTri = Math.round((n * 15) / 16);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `মেন্ডেলের প্রথম সূত্রানুযায়ী মনোহাইব্রিড ক্রসের F₂ জনুতে মোট ${toBnDigits(n)}টি উদ্ভিদ পাওয়া গেলে তার মধ্যে প্রচ্ছন্ন বৈশিষ্ট্যধারী (যেমন খাটো) উদ্ভিদের সংখ্যা কতটি হবে?`,
        correct: `${toBnDigits(monohybridRec)}টি`,
        distractors: distinctNumericOpts(monohybridRec, [n - monohybridRec, Math.round(n / 2), dihybDoubleRec, monohybridRec + 40], (x) => `${toBnDigits(x)}টি`, 30),
        explanation: `মনোহাইব্রিড F₂ অনুপাত ৩:১। তাই প্রচ্ছন্ন অংশ = ${toBnDigits(n)} ÷ ৪ = ${toBnDigits(monohybridRec)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · মনোহাইব্রিড গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `মেন্ডেলের দ্বিতীয় সূত্রের (৯:৩:৩:১) ডাইহাইব্রিড F₂ জনুতে মোট ${toBnDigits(n)}টি বীজ উৎপন্ন হলে উভয় প্রচ্ছন্ন বৈশিষ্ট্যযুক্ত (rryy) বীজের সংখ্যা কতটি?`,
        correct: `${toBnDigits(dihybDoubleRec)}টি`,
        distractors: distinctNumericOpts(dihybDoubleRec, [dihybRecombs, compPurple, monohybridRec, dihybDoubleRec * 3], (x) => `${toBnDigits(x)}টি`, 25),
        explanation: `৯:৩:৩:১ অনুপাতে উভয় প্রচ্ছন্ন (rryy) অংশ ১/১৬ ভাগ। তাই ${toBnDigits(n)} ÷ ১৬ = ${toBnDigits(dihybDoubleRec)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ডাইহাইব্রিড গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `স্বাধীনভাবে বিন্যাস সূত্রের (৯:৩:৩:১) F₂ জনুতে মোট ${toBnDigits(n)}টি সন্তানের মধ্যে নতুন রিকম্বিন্যান্ট ফিনোটাইপ (৩+৩) যুক্ত সন্তানের সংখ্যা কত?`,
        correct: `${toBnDigits(dihybRecombs)}টি`,
        distractors: distinctNumericOpts(dihybRecombs, [compPurple, dihybDoubleRec, Math.round((n * 3) / 16), Math.round((n * 10) / 16)], (x) => `${toBnDigits(x)}টি`, 35),
        explanation: `রিকম্বিন্যান্ট দুটি ফিনোটাইপ মিলে (৩+৩)/১৬ = ৬/১৬ অংশ। অতএব ${toBnDigits(n)} × (৬/১৬) = ${toBnDigits(dihybRecombs)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · রিকম্বিন্যান্ট গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পরিপূরক জিনের (৯:৭ অনুপাত) F₂ জনুতে মোট ${toBnDigits(n)}টি মিষ্টি মটর গাছের মধ্যে কয়টিতে বেগুনি ফুল ফুটবে?`,
        correct: `${toBnDigits(compPurple)}টি`,
        distractors: distinctNumericOpts(compPurple, [n - compPurple, dihybRecombs, recEpWhite, domEpWhite], (x) => `${toBnDigits(x)}টি`, 40),
        explanation: `পরিপূরক জিনে (৯:৭) বেগুনি ফুল হয় ৯/১৬ অংশ = ${toBnDigits(n)} × (৯/১৬) = ${toBnDigits(compPurple)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · পরিপূরক জিন গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রচ্ছন্ন এপিস্ট্যাসিসের (৯:৩:৪ অনুপাত) মাধ্যমে F₂ জনুতে মোট ${toBnDigits(n)}টি ইঁদুর জন্মালে সাদা বা অ্যালবিনো ইঁদুরের সংখ্যা কতটি?`,
        correct: `${toBnDigits(recEpWhite)}টি`,
        distractors: distinctNumericOpts(recEpWhite, [compPurple, Math.round((n * 3) / 16), dihybDoubleRec, dihybRecombs], (x) => `${toBnDigits(x)}টি`, 30),
        explanation: `প্রচ্ছন্ন এপিস্ট্যাসিস ৯:৩:৪ অনুপাতে এপিস্ট্যাটিক সাদা অংশ ৪/১৬ (অর্থাৎ ১/৪) = ${toBnDigits(recEpWhite)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · প্রচ্ছন্ন এপিস্ট্যাসিস গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `প্রকট এপিস্ট্যাসিস (১২:৩:১ অনুপাত) অনুযায়ী F₂ জনুতে ${toBnDigits(n)}টি কুমড়া ফলের মধ্যে কয়টি সাদা রঙের হবে?`,
        correct: `${toBnDigits(domEpWhite)}টি`,
        distractors: distinctNumericOpts(domEpWhite, [compPurple, inhibWhite, Math.round((n * 3) / 16), recEpWhite], (x) => `${toBnDigits(x)}টি`, 40),
        explanation: `১২:৩:১ অনুপাতে প্রকট এপিস্ট্যাসিসের সাদা ফল ১২/১৬ (৩/৪) অংশ = ${toBnDigits(domEpWhite)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · প্রকট এপিস্ট্যাসিস গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হোয়াইট লেগহর্ন মুরগির ইনহিবিটরি এপিস্ট্যাসিস (১৩:৩) ক্রসে মোট ${toBnDigits(n)}টি বাচ্চার মধ্যে কয়টি সাদা পালকযুক্ত হবে?`,
        correct: `${toBnDigits(inhibWhite)}টি`,
        distractors: distinctNumericOpts(inhibWhite, [domEpWhite, dupTri, compPurple, Math.round((n * 3) / 16)], (x) => `${toBnDigits(x)}টি`, 35),
        explanation: `ইনহিবিটরি এপিস্ট্যাসিসে (১৩:৩) সাদা বাচ্চা ১৩/১৬ অংশ = ${toBnDigits(n)} × (১৩/১৬) = ${toBnDigits(inhibWhite)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ইনহিবিটরি এপিস্ট্যাসিস',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `ডুপ্লিকেট জিনের (১৫:১) ক্রসে মোট ${toBnDigits(n)}টি ক্যাপসেলা ফলের মধ্যে কয়টি ত্রিভুজাকৃতির ফল তৈরি হবে?`,
        correct: `${toBnDigits(dupTri)}টি`,
        distractors: distinctNumericOpts(dupTri, [inhibWhite, domEpWhite, compPurple, dihybDoubleRec], (x) => `${toBnDigits(x)}টি`, 25),
        explanation: `১৫:১ অনুপাতে ১৫/১৬ অংশই ত্রিভুজাকৃতির হয়; কেবল ১/১৬ অংশ ডিম্বাকার। অতএব ${toBnDigits(dupTri)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ডুপ্লিকেট জিন গণনা',
      })
    );
    void lethalSurv;
  });

  // 11. Hardy-Weinberg Equilibrium Calculations (18 × 4 = 72 MCQs)
  const qVals = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9];
  qVals.forEach((q) => {
    const p = Number((1 - q).toFixed(2));
    const qqPct = Number((q * q * 100).toFixed(2));
    const pq2Pct = Number((2 * p * q * 100).toFixed(2));
    const ppPct = Number((p * p * 100).toFixed(2));
    const popCount = Math.round(2 * p * q * 10000);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হার্ডি-ওয়াইনবার্গ সাম্যাবস্থায় থাকা একটি জনগোষ্ঠীতে প্রচ্ছন্ন অ্যালিলের ফ্রিকোয়েন্সি q = ${toBnDigits(q)} হলে প্রকট অ্যালিলের ফ্রিকোয়েন্সি (p) কত হবে?`,
        correct: `${toBnDigits(p)}`,
        distractors: distinctNumericOpts(
          p,
          [Number((q * q).toFixed(2)), Number((2 * p * q).toFixed(2)), Number(Math.abs(p - 0.12).toFixed(2)), Number((p + 0.14).toFixed(2))],
          (n) => `${toBnDigits(Number(n.toFixed(2)))}`,
          0.08
        ),
        explanation: `হার্ডি-ওয়াইনবার্গ সূত্রানুযায়ী p + q = ১। তাই p = ১ − ${toBnDigits(q)} = ${toBnDigits(p)}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হার্ডি-ওয়াইনবার্গ অ্যালিল ফ্রিকোয়েন্সি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কোনো পপুলেশনে প্রচ্ছন্ন অ্যালিল q = ${toBnDigits(q)} ও প্রকট অ্যালিল p = ${toBnDigits(p)} হলে হেটারোজাইগাস বাহক (2pq) ব্যক্তির শতকরা হার কত হবে?`,
        correct: `${toBnDigits(pq2Pct)}%`,
        distractors: distinctNumericOpts(
          pq2Pct,
          [qqPct, ppPct, Number((p * q * 100).toFixed(2)), Number((pq2Pct + 8).toFixed(2))],
          (n) => `${toBnDigits(Number(n.toFixed(2)))}%`,
          6
        ),
        explanation: `হেটারোজাইগাস বাহক ফ্রিকোয়েন্সি = ২pq = ২ × ${toBnDigits(p)} × ${toBnDigits(q)} = ${toBnDigits(Number((2 * p * q).toFixed(4)))} অর্থাৎ ${toBnDigits(pq2Pct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হেটারোজাইগাস বাহক হার',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হার্ডি-ওয়াইনবার্গ জনসংখ্যায় q = ${toBnDigits(q)} হলে হোমোজাইগাস প্রকট (p²) জিনোটাইপের শতকরা হার কত?`,
        correct: `${toBnDigits(ppPct)}%`,
        distractors: distinctNumericOpts(
          ppPct,
          [qqPct, pq2Pct, Number((p * 100).toFixed(2)), Number((ppPct + 11).toFixed(2))],
          (n) => `${toBnDigits(Number(n.toFixed(2)))}%`,
          7
        ),
        explanation: `p = ১ − ${toBnDigits(q)} = ${toBnDigits(p)}। অতএব p² = (${toBnDigits(p)})² × ১০০ = ${toBnDigits(ppPct)}%।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · হোমোজাইগাস প্রকট ফ্রিকোয়েন্সি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `১০,০০০ জনের একটি সাম্যাবস্থার জনগোষ্ঠীতে প্রচ্ছন্ন হোমোজাইগাস (q²) ফ্রিকোয়েন্সি ${toBnDigits(qqPct)}% হলে ঐ জনগোষ্ঠীতে আনুমানিক কতজন হেটারোজাইগাস বাহক (2pq) থাকবে?`,
        correct: `${toBnDigits(popCount)} জন`,
        distractors: distinctNumericOpts(
          popCount,
          [Math.round(q * q * 10000), Math.round(p * p * 10000), popCount + 450, Math.max(100, popCount - 420)],
          (n) => `${toBnDigits(n)} জন`,
          310
        ),
        explanation: `q = ${toBnDigits(q)}, p = ${toBnDigits(p)}, ২pq = ${toBnDigits(Number((2 * p * q).toFixed(4)))}। তাই ১০,০০০ জনে বাহক = ${toBnDigits(popCount)} জন।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জনসংখ্যায় বাহক গণনা',
      })
    );
  });

  // 12. Linkage Map Distance (cM) & Gamete/Genotype Combinatorics (15 + 12 × 2 = 39 MCQs)
  const recombCounts = [
    { rec: 40, tot: 1000 },
    { rec: 75, tot: 500 },
    { rec: 90, tot: 1000 },
    { rec: 110, tot: 1000 },
    { rec: 140, tot: 1000 },
    { rec: 180, tot: 1000 },
    { rec: 220, tot: 1000 },
    { rec: 60, tot: 500 },
    { rec: 85, tot: 500 },
    { rec: 120, tot: 600 },
    { rec: 150, tot: 600 },
    { rec: 240, tot: 800 },
    { rec: 280, tot: 800 },
    { rec: 320, tot: 1000 },
    { rec: 360, tot: 1000 },
  ];
  recombCounts.forEach((rc) => {
    const cm = Number(((rc.rec / rc.tot) * 100).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `একটি টেস্ট ক্রসে মোট ${toBnDigits(rc.tot)}টি সন্তানের মধ্যে ${toBnDigits(rc.rec)}টি রিকম্বিন্যান্ট ফিনোটাইপ পাওয়া গেলে ক্রোমোজোমে সংশ্লিষ্ট জিন দুটির মধ্যকার দূরত্ব কত ম্যাপ ইউনিট (cM)?`,
        correct: `${toBnDigits(cm)} cM`,
        distractors: distinctNumericOpts(
          cm,
          [Number((100 - cm).toFixed(1)), Number((cm / 2).toFixed(1)), Number((cm + 5).toFixed(1)), Number(Math.max(1, cm - 3).toFixed(1))],
          (n) => `${toBnDigits(Number(n.toFixed(1)))} cM`,
          4
        ),
        explanation: `১% রিকম্বিন্যান্ট = ১ cM। দূরত্ব = (${toBnDigits(rc.rec)} ÷ ${toBnDigits(rc.tot)}) × ১০০ = ${toBnDigits(cm)} সেন্টিমর্গ্যান (cM)।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ক্রোমোজোম ম্যাপ দূরত্ব',
      })
    );
  });

  [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].forEach((nHet) => {
    const gametes = Math.pow(2, nHet);
    const genotypes = Math.pow(3, Math.min(nHet, 8));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch11_genetics',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `স্বাধীনভাবে বিন্যস্ত হয় এমন ${toBnDigits(nHet)} জোড়া হেটারোজাইগাস অ্যালিলযুক্ত (যেমন AaBb...) একটি জীব সর্বোচ্চ কত ধরনের স্বতন্ত্র গ্যামিট তৈরি করতে পারবে?`,
        correct: `${toBnDigits(gametes)} ধরনের`,
        distractors: distinctNumericOpts(
          gametes,
          [nHet * 2, Math.pow(2, nHet - 1), Math.pow(2, nHet + 1), nHet * nHet + 2],
          (n) => `${toBnDigits(n)} ধরনের`,
          4
        ),
        explanation: `n জোড়া হেটারোজাইগাস জিন থেকে গ্যামিট প্রকার = ২ⁿ = ২^${toBnDigits(nHet)} = ${toBnDigits(gametes)} ধরনের।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · গ্যামিট বিন্যাস',
      })
    );

    if (nHet <= 8) {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch11_genetics',
          visualLessonId: 'mitosis_cell',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(nHet)} জোড়া স্বাধীন অ্যালিলে হেটারোজাইগাস পিতামাতার স্ব-পরাগায়ন বা আন্তঃক্রসে F₂ জনুতে কত প্রকার স্বতন্ত্র জিনোটাইপ পাওয়া যাবে?`,
          correct: `${toBnDigits(genotypes)} প্রকার`,
          distractors: distinctNumericOpts(
            genotypes,
            [gametes, Math.pow(4, Math.min(nHet, 5)), genotypes + 6, Math.max(3, genotypes - 4)],
            (n) => `${toBnDigits(n)} প্রকার`,
            5
          ),
          explanation: `F₂ জিনোটাইপ সংখ্যা = ৩ⁿ = ৩^${toBnDigits(nHet)} = ${toBnDigits(genotypes)} প্রকার।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · F₂ জিনোটাইপ সংখ্যা',
        })
      );
    }
  });

  return list;
}
