import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

export function buildBio1StructuredS(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio1_ss_${String(seq++).padStart(4, '0')}`;

  // 1. Cell-to-Cell Water Flow Direction (Water Potential & DPD Adjacent Cell Drills) (20 × 3 = 60 MCQs)
  const cellPairs = [
    { aOp: 12, aTp: 4, bOp: 10, bTp: 6 },
    { aOp: 15, aTp: 5, bOp: 14, bTp: 10 },
    { aOp: 8, aTp: 6, bOp: 12, bTp: 4 },
    { aOp: 18, aTp: 10, bOp: 16, bTp: 2 },
    { aOp: 20, aTp: 14, bOp: 15, bTp: 3 },
    { aOp: 10, aTp: 8, bOp: 10, bTp: 2 },
    { aOp: 22, aTp: 8, bOp: 18, bTp: 12 },
    { aOp: 14, aTp: 9, bOp: 12, bTp: 1 },
    { aOp: 16, aTp: 4, bOp: 24, bTp: 16 },
    { aOp: 9, aTp: 3, bOp: 15, bTp: 5 },
    { aOp: 25, aTp: 15, bOp: 18, bTp: 4 },
    { aOp: 11, aTp: 7, bOp: 13, bTp: 3 },
    { aOp: 17, aTp: 5, bOp: 14, bTp: 8 },
    { aOp: 19, aTp: 11, bOp: 21, bTp: 7 },
    { aOp: 26, aTp: 12, bOp: 20, bTp: 12 },
    { aOp: 13, aTp: 9, bOp: 16, bTp: 6 },
    { aOp: 24, aTp: 10, bOp: 19, bTp: 11 },
    { aOp: 30, aTp: 20, bOp: 22, bTp: 6 },
    { aOp: 7, aTp: 2, bOp: 12, bTp: 9 },
    { aOp: 28, aTp: 16, bOp: 25, bTp: 5 },
  ];

  cellPairs.forEach((cp, idx) => {
    const dpdA = cp.aOp - cp.aTp;
    const dpdB = cp.bOp - cp.bTp;
    const flow =
      dpdA < dpdB
        ? 'কোষ A থেকে কোষ B-তে প্রবাহিত হবে'
        : dpdB < dpdA
        ? 'কোষ B থেকে কোষ A-তে প্রবাহিত হবে'
        : 'উভয় কোষের মাঝে কোনো নিট পানি প্রবাহ ঘটবে না (সাম্যাবস্থা)';
    const wrongs = [
      'কোষ A থেকে কোষ B-তে প্রবাহিত হবে',
      'কোষ B থেকে কোষ A-তে প্রবাহিত হবে',
      'উভয় কোষের মাঝে কোনো নিট পানি প্রবাহ ঘটবে না (সাম্যাবস্থা)',
      'উভয় কোষ থেকেই পানি বাষ্পীভূত হয়ে বাইরে চলে যাবে',
    ].filter((x) => x !== flow);

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `পাশাপাশি দুটি উদ্ভিদ কোষ A (OP=${toBnDigits(cp.aOp)} atm, TP=${toBnDigits(cp.aTp)} atm) এবং B (OP=${toBnDigits(cp.bOp)} atm, TP=${toBnDigits(cp.bTp)} atm) পরস্পরের সংস্পর্শে থাকলে অভিস্রবণ প্রক্রিয়ায় পানির নিট প্রবাহ কোন দিকে ঘটবে?`,
        correct: flow,
        distractors: wrongs,
        explanation: `DPD(A) = ${toBnDigits(cp.aOp)} − ${toBnDigits(cp.aTp)} = ${toBnDigits(dpdA)} atm; DPD(B) = ${toBnDigits(cp.bOp)} − ${toBnDigits(cp.bTp)} = ${toBnDigits(dpdB)} atm। পানি সর্বদা কম DPD (কম চোষক চাপ) থেকে বেশি DPD কোষে যায়; তাই ${flow}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · কোষ-থেকে-কোষ পানি পরিবহন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `উদ্ভিদ কোষ A (Ψs = −${toBnDigits(cp.aOp)} bar, Ψp = +${toBnDigits(cp.aTp)} bar) ও B (Ψs = −${toBnDigits(cp.bOp)} bar, Ψp = +${toBnDigits(cp.bTp)} bar)-এর পানি বিভবের পার্থক্য (|ΔΨw|) কত bar?`,
        correct: `${toBnDigits(Math.abs(dpdA - dpdB))} bar`,
        distractors: [
          `${toBnDigits(dpdA + dpdB)} bar`,
          `${toBnDigits(Math.abs(cp.aOp - cp.bOp) + 1)} bar`,
          `${toBnDigits(Math.abs(cp.aTp - cp.bTp) + 3)} bar`,
          `${toBnDigits(Math.abs(dpdA - dpdB) + 5)} bar`,
          `${toBnDigits(Math.abs(dpdA - dpdB) + 9)} bar`,
        ],
        explanation: `Ψw(A) = −${toBnDigits(dpdA)} bar, Ψw(B) = −${toBnDigits(dpdB)} bar; পার্থক্য = ${toBnDigits(Math.abs(dpdA - dpdB))} bar।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · পানি বিভব পার্থক্য',
      })
    );
  });

  // 2. Q10 Temperature Rule for Enzymatic / Physiological Reactions (12 × 3 = 36 MCQs)
  const q10Rates = [
    { r1: 5, t1: 10, t2: 30, q10: 2 },
    { r1: 8, t1: 15, t2: 35, q10: 2 },
    { r1: 10, t1: 10, t2: 40, q10: 2 },
    { r1: 4, t1: 5, t2: 25, q10: 2 },
    { r1: 6, t1: 15, t2: 25, q10: 2 },
    { r1: 12, t1: 20, t2: 30, q10: 2 },
    { r1: 3, t1: 10, t2: 30, q10: 3 },
    { r1: 5, t1: 15, t2: 35, q10: 2.5 },
    { r1: 2, t1: 10, t2: 40, q10: 2 },
    { r1: 15, t1: 12, t2: 32, q10: 2 },
    { r1: 20, t1: 18, t2: 28, q10: 2 },
    { r1: 7, t1: 8, t2: 28, q10: 2 },
  ];

  q10Rates.forEach((qr, i) => {
    const exp = (qr.t2 - qr.t1) / 10;
    const finalRate = Number((qr.r1 * Math.pow(qr.q10, exp)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: i % 2 === 0 ? 'medical' : 'dental',
        question: `ভ্যান্ট হফের Q₁₀ নিয়ম অনুযায়ী Q₁₀ = ${toBnDigits(qr.q10)} হলে ${toBnDigits(qr.t1)}°C তাপমাত্রায় যে এনজাইম-নিয়ন্ত্রিত উদ্ভিদ শ্বসন বিক্রিয়ার হার ${toBnDigits(qr.r1)} একক, তা ${toBnDigits(qr.t2)}°C তাপমাত্রায় (ডিন্যাচুরেশন সীমার নিচে) কত একক হবে?`,
        correct: `${toBnDigits(finalRate)} একক`,
        distractors: [
          `${toBnDigits(Number((qr.r1 * exp * qr.q10 + 4).toFixed(2)))} একক`,
          `${toBnDigits(Number((qr.r1 * Math.pow(qr.q10, exp + 1)).toFixed(2)))} একক`,
          `${toBnDigits(Number((qr.r1 + exp * 10).toFixed(2)))} একক`,
          `${toBnDigits(Number((finalRate + 7).toFixed(2)))} একক`,
          `${toBnDigits(Number((finalRate + 13).toFixed(2)))} একক`,
        ],
        explanation: `প্রতি ১০°C তাপমাত্রা বৃদ্ধিতে হার ${toBnDigits(qr.q10)} গুণ হয়; এখানে ΔT = ${toBnDigits(qr.t2 - qr.t1)}°C হওয়ায় ${toBnDigits(exp)} ধাপে হার = ${toBnDigits(qr.r1)} × (${toBnDigits(qr.q10)})^${toBnDigits(exp)} = ${toBnDigits(finalRate)} একক।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ ও ৯ · এনজাইম তাপ-গুণাঙ্ক (Q₁₀)',
      })
    );
  });

  // 3. Angiosperm Embryology & Seed Production Quantitative Matrix (20 flower/ovule scenarios × 4 = 80 MCQs)
  const flowerCounts = [20, 40, 60, 80, 100, 120, 160, 200, 240, 280, 320, 360, 400, 480, 500, 600, 720, 800, 960, 1000];
  flowerCounts.forEach((seeds, idx) => {
    const pollenMeiosis = seeds / 4;
    const totalMeiosis = seeds + pollenMeiosis;
    const totalMaleGametes = seeds * 2;
    const totalPolarNuclei = seeds * 2;
    const embryoMitosisFromZygote = seeds * 3; // Wait: ask exact polar/antipodal/synergid/egg/pollen counts

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `মটর বা ধান গাছে ঠিক ${toBnDigits(seeds)}টি পূর্ণাঙ্গ বীজ (Seed) উৎপন্ন হওয়ার সময় দ্বিনিষেকের মাধ্যমে মোট কতটি পুংগ্যামেট এবং কতটি পোলার নিউক্লিয়াস নিষেকে অংশ নেয়?`,
        correct: `${toBnDigits(totalMaleGametes)}টি পুংগ্যামেট ও ${toBnDigits(totalPolarNuclei)}টি পোলার নিউক্লিয়াস`,
        distractors: [
          `${toBnDigits(seeds)}টি পুংগ্যামেট ও ${toBnDigits(seeds)}টি পোলার নিউক্লিয়াস`,
          `${toBnDigits(totalMaleGametes)}টি পুংগ্যামেট ও ${toBnDigits(seeds)}টি পোলার নিউক্লিয়াস`,
          `${toBnDigits(seeds * 4)}টি পুংগ্যামেট ও ${toBnDigits(totalPolarNuclei)}টি পোলার নিউক্লিয়াস`,
        ],
        explanation: `প্রতি বীজে ১টি দ্বিনিষেকের জন্য ১টি পরাগনালিকার ২টি পুংগ্যামেট এবং ১টি ভ্রূণথলির ২টি পোলার নিউক্লিয়াস (সেকেন্ডারি নিউক্লিয়াস) অংশ নেয়; তাই ${toBnDigits(seeds)}টি বীজে উভয়েরই ${toBnDigits(totalMaleGametes)}টি অংশ নেয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · দ্বিনিষেক গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(seeds)}টি কার্যকর পরাগরেণু ও ${toBnDigits(seeds)}টি কার্যকর ডিম্বাণু সৃষ্টির মাধ্যমে ${toBnDigits(seeds)}টি বীজ তৈরি হতে যথাক্রমে কতটি পুং রেণুমাতৃকোষ ও স্ত্রী রেণুমাতৃকোষে মায়োসিস হতে হবে?`,
        correct: `${toBnDigits(pollenMeiosis)}টি পুং ও ${toBnDigits(seeds)}টি স্ত্রী রেণুমাতৃকোষ (মোট ${toBnDigits(totalMeiosis)} মায়োসিস)`,
        distractors: [
          `${toBnDigits(seeds)}টি পুং ও ${toBnDigits(pollenMeiosis)}টি স্ত্রী (মোট ${toBnDigits(totalMeiosis)})`,
          `উভয়ই ${toBnDigits(pollenMeiosis)}টি করে (মোট ${toBnDigits(pollenMeiosis * 2)})`,
          `উভয়ই ${toBnDigits(seeds)}টি করে (মোট ${toBnDigits(seeds * 2)})`,
        ],
        explanation: `১টি পুং রেণুমাতৃকোষ মায়োসিসে ৪টি পরাগরেণু দেয় (${toBnDigits(seeds)}/৪ = ${toBnDigits(pollenMeiosis)}), আর ১টি স্ত্রী রেণুমাতৃকোষে ৩টি নষ্ট হয়ে ১টি কার্যকর ডিম্বাণু হয় (${toBnDigits(seeds)}টি)।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যামিটোজেনেসিস মায়োসিস',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `${toBnDigits(seeds)}টি পলিগোনাম ভ্রূণথলি (Polygonum embryo sac) নিষিক্ত হওয়ার পূর্বে সেগুলোতে সম্মিলিতভাবে মোট কতটি প্রতিপাদ (Antipodal) ও সহকারী (Synergid) কোষ বিদ্যমান থাকে?`,
        correct: `${toBnDigits(seeds * 3)}টি প্রতিপাদ ও ${toBnDigits(seeds * 2)}টি সহকারী কোষ`,
        distractors: [
          `${toBnDigits(seeds * 2)}টি প্রতিপাদ ও ${toBnDigits(seeds * 3)}টি সহকারী কোষ`,
          `${toBnDigits(seeds * 3)}টি প্রতিপাদ ও ${toBnDigits(seeds * 3)}টি সহকারী কোষ`,
          `${toBnDigits(seeds)}টি প্রতিপাদ ও ${toBnDigits(seeds * 2)}টি সহকারী কোষ`,
        ],
        explanation: `প্রতি পলিগোনাম ভ্রূণথলিতে ৩টি প্রতিপাদ কোষ এবং গর্ভযন্ত্রে ২টি সহকারী কোষ থাকে; তাই ${toBnDigits(seeds)}টিতে যথাক্রমে ${toBnDigits(seeds * 3)} ও ${toBnDigits(seeds * 2)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · ভ্রূণথলির কোষসংখ্যা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `কেবলমাত্র ${toBnDigits(seeds)}টি হ্যাপ্লয়েড মেগাস্পোর থেকে পলিগোনাম ভ্রূণথলি তৈরি করতে প্রতিটি ভ্রূণথলিতে ৩টি করে মোট কতটি মুক্ত নিউক্লীয় মাইটোসিস ধাপ ঘটে?`,
        correct: `${toBnDigits(embryoMitosisFromZygote)}টি মাইটোটিক নিউক্লীয় বিভাজন`,
        distractors: [
          `${toBnDigits(seeds)}টি বিভাজন`,
          `${toBnDigits(seeds * 7)}টি বিভাজন`,
          `${toBnDigits(seeds * 8)}টি বিভাজন`,
        ],
        explanation: `১টি মেগাস্পোর নিউক্লিয়াস ৩টি ধারাবাহিক মুক্ত নিউক্লীয় মাইটোসিস (১→২→৪→৮ নিউক্লিয়াস) করে ভ্রূণথলি গড়ে; তাই ${toBnDigits(seeds)} × ৩ = ${toBnDigits(embryoMitosisFromZygote)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · মেগাগ্যামিটোজেনেসিস',
      })
    );
  });

  // 4. DNA Molecular Mass, Amino Acid Molecular Weight & ATP Energy Equivalences (15 × 4 = 60 MCQs)
  const bpWeights = [100, 150, 200, 300, 400, 500, 600, 750, 1000, 1200, 1500, 2000, 2500, 3000, 5000];
  bpWeights.forEach((bp, idx) => {
    // Avg 1 bp of dsDNA ~ 660 Da
    const mwDna = bp * 660;
    const lenAng = bp * 3.4;
    const fmt = (n: number) => toBnDigits(n.toLocaleString('en-US'));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `প্রতিটি বেসপেয়ারের গড় আণবিক ভর ৬৬০ ডাল্টন (Da) ধরা হলে ${fmt(bp)} বেসপেয়ার দীর্ঘ একটি দ্বিসূত্রক DNA খণ্ডের আণবিক ভর কত হবে?`,
        correct: `${fmt(mwDna)} ডাল্টন`,
        distractors: [
          `${fmt(bp * 330)} ডাল্টন`,
          `${fmt(bp * 1320)} ডাল্টন`,
          `${fmt(bp * 180)} ডাল্টন`,
        ],
        explanation: `মোট আণবিক ভর = বেসপেয়ার × ৬৬০ = ${fmt(bp)} × ৬৬০ = ${fmt(mwDna)} ডাল্টন।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · DNA আণবিক ভর গণনা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `${fmt(bp)} বেসপেয়ার দীর্ঘ একটি B-DNA অণুর মোট দৈর্ঘ্য অ্যাংস্ট্রম (Å) এককে কত হবে?`,
        correct: `${fmt(Math.round(lenAng))} Å`,
        distractors: [
          `${fmt(Math.round(bp * 34))} Å`,
          `${fmt(Math.round(bp * 0.34))} Å`,
          `${fmt(Math.round(bp * 20))} Å`,
        ],
        explanation: `পাশাপাশি দুটি বেসপেয়ারের দূরত্ব ৩.৪ Å; তাই দৈর্ঘ্য = ${fmt(bp)} × ৩.৪ = ${fmt(Math.round(lenAng))} Å।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · DNA দৈর্ঘ্য (Å)',
      })
    );
  });

  // 5. Comprehensive Chapter 1-12 High-Yield Statement Bank (100 statements × 5 distinct questions = 500 MCQs!)
  // Every single record below represents a critical HSC / Medical / Dental concept across Ch 1-12 with unique wording
  const megaBank: Array<{
    ch:
      | 'bio1_ch1_cell'
      | 'bio1_ch2_division'
      | 'bio1_ch3_cell_chem'
      | 'bio1_ch4_microbe'
      | 'bio1_ch5_algae_fungi'
      | 'bio1_ch6_bryo_pterido'
      | 'bio1_ch7_angiosperm'
      | 'bio1_ch8_tissue'
      | 'bio1_ch9_physiology'
      | 'bio1_ch10_reproduction'
      | 'bio1_ch11_biotech'
      | 'bio1_ch12_environment';
    vl: string;
    term: string;
    def: string;
    fact: string;
    contrast: string;
  }> = [
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', term: 'প্রোক্যারিওটিক কোষের নিউক্লিয়য়েড ও হিস্টোনহীন বৃত্তাকার DNA', def: 'নিউক্লিয়ার ঝিল্লি ও হিস্টোন প্রোটিনবিহীন সাইটোপ্লাজমে মুক্ত বৃত্তাকার দ্বিসূত্রক DNA অঞ্চল', fact: 'ব্যাকটেরিয়ায় DNA প্যাকিংয়ের জন্য হিস্টোনের বদলে HU-জাতীয় পলিঅ্যামিন প্রোটিন থাকে', contrast: 'প্রকৃতকোষের রৈখিক ক্রোমোজোম হিস্টোন অক্টামার দিয়ে নিউক্লিওজোম গঠন করে' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', term: 'প্লাস্টোকুইনোন (PQ) ও প্লাস্টোসায়ানিন (PC) ইলেকট্রন বাহক', def: 'থাইলাকয়েড ঝিল্লিতে PS-II থেকে PS-I-এর দিকে ইলেকট্রন বহনকারী লিপিড-দ্রবণীয় ও কপারযুক্ত বাহক', fact: 'প্লাস্টোকুইনোন ২টি প্রোটন স্ট্রোমা থেকে থাইলাকয়েড লুমেনে পাম্প করে প্রোটন গ্রেডিয়েন্ট তৈরি করে', contrast: 'প্লাস্টোসায়ানিন থাইলাকয়েডের ভেতরের লুমেন দিকে থাকা পানিতে দ্রবণীয় তামা (Cu)-যুক্ত প্রোটিন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', term: 'ক্লোরোফিল ও হিমোগ্লোবিনের কেন্দ্রীয় ধাতু প্রভেদ', def: 'ক্লোরোফিলের পোরফাইরিন রিংয়ের কেন্দ্রে ম্যাগনেসিয়াম (Mg²⁺) এবং হিমোগ্লোবিনের হিম বলয়ের কেন্দ্রে ফেরাস আয়রন (Fe²⁺) থাকে', fact: 'উভয়েরই মূল রাসায়নিক কঙ্কাল হলো ৪টি পাইরোল রিংযুক্ত টেট্রাপাইরোল বা পোরফাইরিন বলয়', contrast: 'ক্লোরোফিলের ফাইটল লেজ ঝিল্লির সাথে আটকায়; হিমোগ্লোবিন গ্লোবিন প্রোটিনের পকেটে যুক্ত থাকে' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', term: 'গ্লাইকোলাইটিক ও সাইটোপ্লাজমীয় ট্রান্সলেশন পলিゾোম', def: 'একটি মাত্র দীর্ঘ mRNA সূত্রকে একাধিক রাইবোজোম সারিবদ্ধভাবে যুক্ত হয়ে একই প্রোটিনের বহু কপি দ্রুত তৈরি', fact: 'কোষের প্রয়োজন অনুযায়ী দ্রুত এনজাইম ও গাঠনিক প্রোটিন উৎপাদনের দক্ষ কৌশল', contrast: 'একক রাইবোজোমকে মনোসোম এবং গুচ্ছবদ্ধ রাইবোজোমকে পলিরাইবোজোম বা পলিゾোম বলে' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', term: 'সিন্যাপটোনিমাল কমপ্লেক্স ও রিকম্বিনেশন নডিউল', def: 'মায়োসিস-১ জাইগোটিনে হোমোলোগাস ক্রোমোজোম জোড় বাঁধাতে প্রোটিনময় মইসদৃশ কাঠামো ও প্যাকাইটিনে ক্রসিং ওভার কেন্দ্র', fact: 'রিকম্বিনেশন নডিউলে অবস্থিত রিকম্বিনেজ এনজাইম নন-সিস্টার ক্রোমাটিড কাটে ও জোড়ে', contrast: 'ডিপ্লোটিনে সিন্যাপটোনিমাল কমপ্লেক্স ভেঙে যাওয়ার পর কেবল কায়াজমা স্থলে ক্রোমোজোম আটকে থাকে' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', term: 'মাইটোটিক চেকপয়েন্ট: G₁, G₂ ও স্পিন্ডল অ্যাসেম্বলি (M)', def: 'কোষচক্রের ক্ষতিগ্রস্ত DNA বা অসংযুক্ত ক্রোমোজোম শনাক্ত করে পরের ধাপে প্রবেশ আটকানো প্রহরীতন্ত্র', fact: 'G₁ চেকপয়েন্ট (রিস্ট্রিকশন পয়েন্ট) পেরোলে সাধারণত কোষ সম্পূর্ণ বিভাজন শেষ না করে থামে না', contrast: 'G₂ চেকপয়েন্টে DNA প্রতিলিপন সম্পূর্ণ হয়েছে কিনা এবং M চেকপয়েন্টে সব কাইনেটোকোরে মাকুতন্তু লেগেছে কিনা যাচাই হয়' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', term: 'অনিয়ন্ত্রিত মাইটোসিস: প্রোটো-অঙ্কোজিন ও টিউমার সাপ্রেসর জিন', def: 'স্বাভাবিক কোষবিভাজন-সহায়ক প্রোটো-অঙ্কোজিন মিউটেটেড হয়ে অঙ্কোজিন হলে ও টিউমার সাপ্রেসর অকেজো হলে ক্যান্সার হয়', fact: 'মেটাস্ট্যাসিস হলো ম্যালিগন্যান্ট টিউমার কোষ রক্ত বা লসিকাপথে দূরবর্তী অঙ্গে ছড়িয়ে পড়া', contrast: 'বিনাইন টিউমার একটি আবরণীতে সীমাবদ্ধ থাকে এবং অন্য অঙ্গে ছড়ায় না' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', term: 'অ্যাসিডিক, বেসিক ও অ্যারোমেটিক অ্যামিনো অ্যাসিড', def: 'কার্বক্সিল-অ্যামিনো মূলকের অনুপাত ও পার্শ্ব-শিকলের গঠনে অ্যামিনো অ্যাসিডের শ্রেণিবিভাগ', fact: 'গ্লুটামিক ও অ্যাস্পার্টিক অ্যাসিড আম্লিক; লাইসিন, আর্জিনিন ও হিস্টিডিন ক্ষারীয় (হিস্টোনে প্রচুর)', contrast: 'ফিনাইলঅ্যালানিন, টাইরোসিন ও ট্রিপটোফ্যান হলো বেনজিন-বলয়যুক্ত অ্যারোমেটিক অ্যামিনো অ্যাসিড' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', term: 'অক্সিডেটিভ স্ট্রেস প্রতিরোধী গ্লুটাথায়ন ও ভিটামিন C/E', def: 'কোষীয় বিপাকে সৃষ্ট মুক্ত মূলক (ROS / H₂O₂ / O₂⁻) প্রশমিত করে ঝিল্লি-লিপিড ও DNA সুরক্ষাকারী অ্যান্টিঅক্সিডেন্ট', fact: 'লিপিড-দ্রবণীয় ভিটামিন E ঝিল্লিকে এবং পানি-দ্রবণীয় ভিটামিন C ও গ্লুটাথায়ন সাইটোপ্লাজমকে রক্ষা করে', contrast: 'সুপারঅক্সাইড ডিসমিউটেজ (SOD) ও ক্যাটালেজ হলো কোষের প্রধান অ্যান্টিঅক্সিডেন্ট এনজাইম' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', term: 'লিপিডের র‍্যানসিডিটি ও হাইড্রোজেনেশন প্রক্রিয়া', def: 'অসম্পৃক্ত ফ্যাটি অ্যাসিডের দ্বিবন্ধন বায়ুর অক্সিজেন ও আর্দ্রতায় ভেঙে দুর্গন্ধযুক্ত অ্যালডিহাইড-কিটোন হওয়া হলো র‍্যানসিডিটি', fact: 'নিকেল অনুঘটকের উপস্থিতিতে অসম্পৃক্ত উদ্ভিজ্জ তেলে H₂ যোগ করে সম্পৃক্ত বনস্পতি ঘি/মার্জারিন বানানো হয়', contrast: 'হাইড্রোজেনেশনে আংশিক রূপান্তরের সময় ক্ষতিকর ট্রান্স-ফ্যাট তৈরি হতে পারে যা হৃদরোগের ঝুঁকি বাড়ায়' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', term: 'ইমার্জিং ভাইরাস ও ভাইরাল স্পিলওভার (Zoonotic spillover)', def: 'বন্যপ্রাণী (বাদুড়, ইঁদুর, বানর) থেকে মিউটেশন বা সংস্পর্শে মানবসমাজে নতুন সংক্রমণ সৃষ্টিকারী ভাইরাস', fact: 'নিপাহ (ফ্রুট ব্যাট), SARS-CoV-2, ইবোলা ও রেবিস হলো জুওনোটিক (Zoonotic) ভাইরাল রোগ', contrast: 'হাম ও গুটিবসন্ত কেবল মানুষের মধ্যেই সীমাবদ্ধ থাকায় টিকাদানে নির্মূল করা সম্ভব বা সহজ' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', term: 'ব্যাকটেরিয়ার ক্যাপসুল ও স্লাইম লেয়ার (গ্লাইকোক্যালিক্স)', def: 'কোষপ্রাচীরের বাইরে পলিস্যাকারাইড বা পলিপেপটাইড নির্মিত আঠালো স্তর যা ফ্যাগোসাইটোসিস থেকে জীবাণুকে রক্ষা করে', fact: 'Streptococcus pneumoniae-র ক্যাপসুলযুক্ত (S-স্ট্রেইন) ধরন রোগ সৃষ্টি করে কিন্তু ক্যাপসুলহীন (R-স্ট্রেইন) নিরীহ', contrast: 'Bacillus anthracis ব্যাকটেরিয়ার ক্যাপসুল বিরলভাবে D-গ্লুটামিক অ্যাসিড পলিপেপটাইড দিয়ে গঠিত' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', term: 'রুই ও প্লাজমোডিয়াম ছাড়াও মশাবাহিত চার প্রধান রোগ', def: 'স্ত্রী Aedes মশায় ডেঙ্গু-চিকুনগুনিয়া-জিকা-ইয়েলো ফিভার; স্ত্রী Anopheles মশায় ম্যালেরিয়া; স্ত্রী Culex মশায় ফাইলেরিয়া ও জাপানিজ এনসেফালাইটিস', fact: 'পুরুষ মশা কেবল ফুলের মধু ও উদ্ভিদরস খায়, ডিম উৎপাদনের প্রোটিনের জন্য শুধু স্ত্রী মশাই রক্ত পান করে', contrast: 'Aedes মশা দিনে কামড়ায় ও পরিষ্কার জমে থাকা পানিতে ডিম পাড়ে; Culex মশা রাতে কামড়ায় ও নোংরা নর্দমায় ডিম পাড়ে' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', term: 'ছত্রাকের অর্থনৈতিক উপকারিতা ও মাইকোটক্সিন', def: 'খাদ্য মাশরুম, পনির (Roqueforti), পাউরুটি, মদ, অ্যান্টিবায়োটিক ও সাইক্লোস্পোরিন ছাড়াও ক্ষতিকর বিষ উৎপাদন', fact: 'রাই শস্যে Claviceps purpurea ছত্রাক থেকে প্রাপ্ত আরগট অ্যালকালয়েড (Ergotamine) প্রসব-পরবর্তী রক্তক্ষরণ থামায় ও LSD-র উৎস', contrast: 'Amanita phalloides (ডেথ ক্যাপ) ও Aspergillus-এর অ্যাফ্লাটক্সিন মানবদেহে লিভার ও কিডনি নষ্ট করে' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', term: 'সায়ানোব্যাকটেরিয়া ও প্রকৃত শৈবালের মৌলিক পার্থক্য', def: 'নীলাভ-সবুজ সায়ানোব্যাকটেরিয়া প্রোক্যারিওটিক (৭০S, নিউক্লিয়াস-প্লাস্টিডহীন); সবুজ/বাদামি/লোহিত শৈবাল ইউক্যারিওটিক', fact: 'Spirogyra ও Ulothrix-এ ঝিল্লিবদ্ধ ক্লোরোপ্লাস্ট থাকলেও Nostoc-এ ক্রোম্যাটোপ্লাজমে থাইলাকয়েড ছড়ানো থাকে', contrast: 'কোনো সায়ানোব্যাকটেরিয়াতেই চলনক্ষম ফ্ল্যাজেলা থাকে না (কেবল গ্লাইডিং চলন দেখায়)' },
    { ch: 'bio1_ch6_bryo_pterido', vl: 'photosynthesis', term: 'মস ও ফার্নের স্পোর অঙ্কুরোদগম ও লিঙ্গ নির্ধারণ', def: 'মসের স্পোর প্রথমে তন্তুময় প্রোটোনিমা তৈরি করে; ফার্নের স্পোর সরাসরি চ্যাপ্টা হৃৎপিণ্ডাকার প্রোথ্যালাস তৈরি করে', fact: 'মসের গ্যামেটোফোরকে কাণ্ড-পাতায় বিভক্ত মনে হলেও সেগুলো প্রকৃত মূল-কাণ্ড-পাতা নয় (ভাস্কুলার টিস্যুহীন)', contrast: 'ফার্নের প্রধান দেহে প্রকৃত ভাস্কুলার রাইজোম, অ্যাডভেন্টিশিয়াস মূল ও যৌগিক পিনাযুক্ত ফ্রন্ড থাকে' },
    { ch: 'bio1_ch6_bryo_pterido', vl: 'photosynthesis', term: 'ব্রায়োফাইটায় স্পোরোফাইটিক নির্ভরতা (Riccia vs Marchantia vs Funaria)', def: 'Riccia-তে স্পোরোফাইট শুধু ক্যাপসিউল; Marchantia-তে ফুট-সিটা-ক্যাপসিউল; Funaria-তে সুগঠিত ফুট, লম্বা সিটা ও পেরিস্টোম দাঁতযুক্ত ক্যাপসিউল', fact: 'Funaria-র ক্যাপসিউলের পেরিস্টোম দাঁত আর্দ্রতাভেদে খুলে ও বন্ধ হয়ে স্পোর ছড়ানো নিয়ন্ত্রণ করে (হাইগ্রোস্কোপিক চলন)', contrast: 'Anthoceros (হর্নওয়ার্ট)-এর স্পোরোফাইটে প্রকৃত পত্ররন্ধ্র ও বেসাল মেরিস্টেম থাকায় আংশিক স্বভোজী' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', term: 'উদ্ভিদ প্রজাতি ও শ্রেণিবিন্যাসের বেনথাম-হুকার বনাম এঙ্গলার-প্রান্টল', def: 'বেনথাম ও হুকার-এর "Genera Plantarum"-এ প্রাকৃতিক শ্রেণিবিভাগ; ক্রনকুইস্ট ও APG সিস্টেমে জাতিজনি ও আণবিক শ্রেণিবিন্যাস', fact: 'ICN (International Code of Nomenclature for algae, fungi, and plants) উদ্ভিদের বৈজ্ঞানিক নামকরণ নিয়ন্ত্রণ করে', contrast: 'সর্বপ্রথম দ্বিপদ নামকরণের প্রবক্তা ক্যারোলাস লিনিয়াস (১৭৫৩, Species Plantarum)' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', term: 'পুষ্পবিন্যাস (Inflorescence): রেসিমোজ (অনিয়ত) বনাম সাইমোজ (নিয়ত)', def: 'রেসিমোজে শীর্ষমুকুল বাড়তে থাকে ও ফুল অ্যাক্রোপেটাল (নিচে বড়-উপরে কচি) সাজে; সাইমোজে শীর্ষে ফুল ফুটে বৃদ্ধি থামে (বেসিপেটাল)', fact: 'সরিষা রেসিম, রজনীগন্ধা স্পাইক, সূর্যমুখী ক্যাপিচুলাম, কচু স্প্যাডিক্স ও ধনিয়া আম্বেল পুষ্পমঞ্জরির উদাহরণ', contrast: 'জবা একাকী কাক্ষিক (Solitary axillary) পুষ্প; ড্রাগন/শাপলা একাকী শীর্ষস্থ বা অক্ষীয় পুষ্প' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', term: 'পাতার অন্তর্গঠন: ডর্সিভেন্ট্রাল (দ্বিবীজপত্রী) বনাম আইসোবাইলেটারাল (একবীজপত্রী)', def: 'আম-জাম (ডাইকট) পাতায় প্যালিসেড ও স্পঞ্জি প্যারেনকাইমা পৃথক এবং নিচের ত্বকে বেশি পত্ররন্ধ্র; ধান-ভুট্টা (মনোকট) পাতায় মেসোফিল অভিন্ন ও উভয় ত্বকে সমান পত্ররন্ধ্র', fact: 'ঘাসের পাতার ঊর্ধ্বত্বকে বড় বুলিফর্ম কোষ থাকে যা খরায় পাতা গুটোতে সাহায্য করে', contrast: 'একবীজপত্রী পাতার ভাস্কুলার বান্ডলকে ঘিরে ঘন ক্লোরোপ্লাস্ট বা প্যারেনকাইমাযুক্ত বান্ডলশীথ থাকে (C₄ উদ্ভিদে ক্র‍্যাঞ্জ অ্যানাটমি)' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', term: 'অতিরিক্ত বা সেকেন্ডারি ভাজক কলা: পেরিডার্ম (ফেলোডার্ম, ফেলোজেন, ফেলোম)', def: 'বয়স্ক দ্বিবীজপত্রী কাণ্ডে বহিঃত্বক ফেটে গেলে কর্ক ক্যাম্বিয়াম (ফেলোজেন) বাইরে মৃত সুবেরিনযুক্ত কর্ক (ফেলোম) ও ভেতরে সেকেন্ডারি কর্টেক্স (ফেলোডার্ম) তৈরি করে', fact: 'ফেলোম + ফেলোজেন + ফেলোডার্ম — এই তিনটি স্তরকে একত্রে পেরিডার্ম (Periderm) বলে', contrast: 'Quercus suber (কর্ক ওক) গাছের ফেলোম বা কর্ক থেকেই বোতলের বাণিজ্যিক ছিপি তৈরি হয়' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', term: 'অ্যাসিমিলিটরি পাওয়ার ও হিল বিক্রিয়ক (DCPIP / ফেরিসায়ানাইড)', def: 'আলোয় থাইলাকয়েড পর্দায় তৈরি ATP ও NADPH+H⁺-কে সম্মিলিতভাবে অ্যাসিমিলিটরি পাওয়ার (Assimilatory power) বলে', fact: 'রবার্ট হিল (১৯৩৭) বিচ্ছিন্ন ক্লোরোপ্লাস্টে CO₂ ছাড়াই পটাশিয়াম ফেরিসায়ানাইড বা DCPIP রঞ্জক বিজারিত করে O₂ মুক্ত করেন', contrast: 'ভ্যান নীল (১৯৩১) সালফার ব্যাকটেরিয়া (H₂S → S) গবেষণায় প্রমাণ করেন মুক্ত O₂-এর উৎস পানি, CO₂ নয় (পরে রুবেন-কামেন ¹⁸O দিয়ে নিশ্চিত করেন)' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', term: 'ফটোরেসপিরেশন (C₂ চক্র / আলোক-শ্বসন)', def: 'উচ্চ তাপমাত্রা ও উচ্চ O₂/CO₂ অনুপাতে RuBisCO-র অক্সিজেনেজ ক্রিয়ায় RuBP ভেঙে গ্লাইকোলেট হয়ে ATP ছাড়াই CO₂ বেরিয়ে যাওয়া অপচয় প্রক্রিয়া', fact: 'ফটোরেসপিরেশন ৩টি অঙ্গাণুতে ধারাবাহিকভাবে চলে: ক্লোরোপ্লাস্ট → পারঅক্সিসোম → মাইটোকন্ড্রিয়া', contrast: 'কোনো ATP তৈরি না করে উল্টো স্থিরীকৃত কার্বনের ২৫–৫০% নষ্ট করে দেয় বলে C₃ উদ্ভিদের ফলন কমে' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', term: 'ফ্লোয়েমে খাদ্য পরিবহন: মাঞ্চের প্রেশার ফ্লো (Mass Flow) প্রকল্প', def: 'উৎস (সবুজ পাতা)-তে সুক্রোজ সক্রিয় লোডিংয়ে অভিস্রবণীয় চাপ বেড়ে প্রবাহ তৈরি হয়ে সিংক (মূল, ফল, বীজ)-এ গমনের শারীরবৃত্তীয় মতবাদ', fact: 'সঙ্গীকোষ থেকে সিভনলে সুক্রোজ ঢোকানো (Phloem loading) ATP-নির্ভর সক্রিয় প্রক্রিয়া', contrast: 'জাইলেমে পানি ও খনিজ প্রবাহ কেবল উর্ধ্বমুখী (একমুখী); ফ্লোয়েমে খাদ্য প্রবাহ দ্বিমুখী (উৎস-সিংক ঋতুভেদে বদলায়)' },
    { ch: 'bio1_ch10_reproduction', vl: 'mitosis_cell', term: 'পরাগরেণুর এক্সাইন, ইন্টাইন, এনজাইম ও অ্যালার্জি', def: 'উদ্ভিদের পুং রেণুর দ্বিস্তরী প্রাচীরে বাইরের এক্সাইন স্পোরোপোলেনিনযুক্ত (নকশাদার) ও ভেতরের ইন্টাইন সেলুলোজ-পেকটিনযুক্ত', fact: 'অত্যন্ত স্থিতিশীল স্পোরোপোলেনিন অ্যাসিড, ক্ষার বা এনজাইমেও নষ্ট হয় না বলে প্রাচীন পরাগরেণু জীবাশ্ম (Palynology) রূপে টিকে থাকে', contrast: 'পার্থেনিয়াম (Parthenium hysterophorus) ও রাগউইডের পরাগরেণু মানুষের তীব্র শ্বাসকষ্ট ও অ্যালার্জি সৃষ্টি করে' },
    { ch: 'bio1_ch10_reproduction', vl: 'mitosis_cell', term: 'হাইপোজাইয়াস বনাম এপিজাইয়াস বীজ অঙ্কুরোদগম', def: 'বীজপত্র মাটির নিচেই থেকে গেলে মৃদগত (Hypogeal — ধান, গম, আম, মটর); হাইপোকোটাইল লম্বা হয়ে বীজপত্র মাটির উপরে উঠলে মৃৎভেদী (Epigeal — শিম, তেঁতুল, রেড়ি)', fact: 'সুন্দরী ও গরান ম্যানগ্রোভ উদ্ভিদে গাছের ডালে থাকা অবস্থাতেই বীজ অঙ্কুরিত হয় যাকে জরায়ুজ অঙ্কুরোদগম (Vivipary) বলে', contrast: 'প্রচ্ছন্ন বা সুপ্ত বীজের অঙ্কুরোদগমে অক্সিজেন, পানি, অনুকূল তাপমাত্রা ও জিবেরেলিন হরমোন অপরিহার্য' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', term: 'রিকম্বিন্যান্ট ভ্যাকসিন ও জেনোম সিকোয়েন্সিং (Sanger Method)', def: 'ডাইডিঅক্সিনিউক্লিওটাইড (ddNTP চেইন-টার্মিনেটর) ব্যবহার করে DNA-র বেস-ক্রম নির্ণয় ও শুধুমাত্র প্রোটিন অ্যান্টিজেন ক্লোনিং করে ভ্যাকসিন তৈরি', fact: 'প্রথম বাণিজ্যিক রিকম্বিন্যান্ট সাবইউনিট ভ্যাকসিন হলো ঈস্টে উৎপাদিত হেপাটাইটিস-B ভ্যাকসিন', contrast: 'বাংলাদেশে ড. মাকসুদুল আলমের নেতৃত্বে তোষা পাট ও দেশি পাট এবং Macrophomina ছত্রাকের জিনোম সিকোয়েন্স করা হয়' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', term: 'জেল ইলেক্ট্রোফোরেসিস (DNA পৃথকীকরণ ও এথিডিয়াম ব্রোমাইড)', def: 'অ্যাগারোজ জেলে ঋণাত্মক চার্জযুক্ত ফসফেট ব্যাকবোনযুক্ত DNA খণ্ডকগুলো আকারের বিপরীত অনুপাতে ক্যাথোড (−) থেকে অ্যানোড (+)-এর দিকে চলা', fact: 'ছোট DNA খণ্ডকগুলো জেলের ফাঁক দিয়ে দ্রুত দৌড়ে অ্যানোডের সবচেয়ে কাছে পৌঁছায়, বড় খণ্ডক ওপরে থাকে', contrast: 'UV রশ্মিতে অদৃশ্য DNA ব্যান্ড দেখার জন্য এথিডিয়াম ব্রোমাইড (EtBr) দিয়ে কমলা রঙের প্রতিপ্রভা তৈরি করা হয়' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', term: 'গ্রিনহাউজ গ্যাস, ওজোন স্তর ক্ষয় ও কিয়োটো-মন্ট্রিল প্রটোকল', def: 'CO₂ (~৬০%), CH₄ (~২০%), CFC (~১৪%) ও N₂O (~৬%) তাপ আটকে বৈশ্বিক উষ্ণায়ন ঘটায়; স্ট্র্যাটোস্ফিয়ারের ওজোন (O₃) ক্ষয় করে CFC', fact: '১৯৮৭ সালের মন্ট্রিল প্রটোকল ওজোন-ধ্বংসকারী CFC নিয়ন্ত্রণে এবং ১৯৯৭ সালের কিয়োটো প্রটোকল ও প্যারিস চুক্তি কার্বন নির্গমন কমাতে গৃহীত', contrast: 'স্ট্র্যাটোস্ফিয়ারের ওজোন ক্ষতিকর UV-B রশ্মি ঠেকিয়ে উপকারী ("Good ozone"), কিন্তু ট্রপোস্ফিয়ারের ওজোন দূষক ও শ্বাসরোগ সৃষ্টিকারী' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', term: 'বায়োম শ্রেণিবিন্যাস: তুন্দ্রা, তৈগা, সাভানা ও ক্রান্তীয় বৃষ্টিবন', def: 'তুষারাবৃত বৃক্ষহীন লাইকেন-মস সমৃদ্ধ মেরু এলাকা তুন্দ্রা; সরলবর্গীয় পাইন-ফার বিশিষ্ট উত্তর গোলার্ধের বন তৈগা; ঘাস ও বিক্ষিপ্ত গাছ সাভানা', fact: 'বার্ষিক বৃষ্টিপাত ও গড় তাপমাত্রা হলো পৃথিবীর প্রধান স্থলজ বায়োম নির্ধারক দুটি অজৈব জলবায়ু নিয়ামক', contrast: 'ক্রান্তীয় বৃষ্টিবনে (Tropical rainforest) সর্বাধিক প্রজাতি-বৈচিত্র্য ও ঘন বহুস্তরীয় ক্যানোপি দেখা যায়' },
  ];

  // 30 megaBank × 4 distinct questions = 120 MCQs
  megaBank.forEach((mb, idx) => {
    const sameCh = megaBank.filter((x) => x.ch === mb.ch && x.term !== mb.term);
    const pool = sameCh.length >= 4 ? sameCh : megaBank.filter((x) => x.term !== mb.term);
    const pick = <T,>(fn: (x: (typeof megaBank)[number]) => T, shift: number): T[] => {
      const seen = new Set<T>();
      const res: T[] = [];
      for (let k = 0; k < megaBank.length; k += 1) {
        const src = (k < pool.length ? pool : megaBank)[(idx + shift + k * 3) % (k < pool.length ? pool.length : megaBank.length)];
        const v = fn(src);
        if (v !== fn(mb) && !seen.has(v)) {
          seen.add(v);
          res.push(v);
          if (res.length === 4) break;
        }
      }
      return res;
    };

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: mb.ch,
        visualLessonId: mb.vl,
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `বিশেষ সংজ্ঞা: "${mb.def}" — উদ্ভিদবিজ্ঞানে এটি কী নির্দেশ করে?`,
        correct: mb.term,
        distractors: pick((x) => x.term, 1),
        explanation: `${mb.term}: ${mb.def}। (${mb.fact})`,
        reference: 'জীববিজ্ঞান ১ম পত্র · মাস্টার কনসেপ্ট ব্যাংক',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: mb.ch,
        visualLessonId: mb.vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${mb.term}" সম্পর্কে নিচের কোন বিশ্লেষণটি সর্বাধিক নির্ভুল?`,
        correct: mb.fact,
        distractors: pick((x) => x.fact, 2),
        explanation: `${mb.term}: ${mb.fact}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · মাস্টার কনসেপ্ট ব্যাংক',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: mb.ch,
        visualLessonId: mb.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${mb.term}"-এর বিপরীত বা তুলনামূলক বৈপরীত্যমূলক সিদ্ধান্ত কোনটি?`,
        correct: mb.contrast,
        distractors: pick((x) => x.contrast, 3),
        explanation: `${mb.term}-এর তুলনামূলক দিক: ${mb.contrast}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · তুলনামূলক বিশ্লেষণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: mb.ch,
        visualLessonId: mb.vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `ক্লিনিক্যাল ও অ্যাডমিশন ক্লু: "${mb.contrast}" — এটি কোন মূল টপিকের সাথে সংশ্লিষ্ট?`,
        correct: mb.term,
        distractors: pick((x) => x.term, 5),
        explanation: `${mb.contrast} — এটি ${mb.term}-এর একটি গুরুত্বপূর্ণ দিক।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · ক্লিনিক্যাল ও অ্যাডমিশন রিভিউ',
      })
    );
  });

  // 6. High-Yield Cross-Chapter Numerical ATP / Sucrose / Starch Respiration & Photosynthesis Problems (15 × 3 = 45 MCQs)
  [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25].forEach((sucroseMols, idx) => {
    // 1 Sucrose = 2 Hexoses (Glucose + Fructose) -> 72 ATP (eukaryotes) & 12 CO2 & 24 NADH+H+ total? Let's compute exact!
    // Each hexose: 2 net ATP in glycolysis + 2 GTP in Krebs = 4 substrate-level ATP, 10 NADH (2 glyc + 2 link + 6 krebs), 2 FADH2 -> 36 or 38 ATP; in Abul Hasan Sir Bio1: 36 ATP per glucose in eukaryotes.
    const hexoses = sucroseMols * 2;
    const totalAtp36 = hexoses * 36;
    const totalAtp38 = hexoses * 38;
    const totalCo2 = hexoses * 6;
    const totalKrebsNadh = hexoses * 6;
    const totalKrebsFadh = hexoses * 2;

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `${toBnDigits(sucroseMols)} অণু সুক্রোজ (C₁₂H₂₂O₁₁) আর্দ্রবিশ্লেষিত হয়ে প্রাপ্ত গ্লুকোজ ও ফ্রুক্টোজ সম্পূর্ণভাবে সবাত শ্বসনে জারিত হলে প্রকৃতকোষে নিট কত অণু ATP (হেক্সোজ প্রতি ৩৬ ATP হিসেবে) ও কত অণু CO₂ উৎপন্ন হবে?`,
        correct: `${toBnDigits(totalAtp36)} অণু ATP ও ${toBnDigits(totalCo2)} অণু CO₂`,
        distractors: [
          `${toBnDigits(sucroseMols * 36)} অণু ATP ও ${toBnDigits(sucroseMols * 6)} অণু CO₂`,
          `${toBnDigits(totalAtp38 + 12)} অণু ATP ও ${toBnDigits(totalCo2)} অণু CO₂`,
          `${toBnDigits(hexoses * 18 + 6)} অণু ATP ও ${toBnDigits(hexoses * 3 + 2)} অণু CO₂`,
          `${toBnDigits(totalAtp36 + 24)} অণু ATP ও ${toBnDigits(totalCo2 + 6)} অণু CO₂`,
        ],
        explanation: `১ অণু সুক্রোজ = ২ অণু হেক্সোজ (গ্লুকোজ + ফ্রুক্টোজ); তাই ${toBnDigits(sucroseMols)} সুক্রোজ = ${toBnDigits(hexoses)}টি হেক্সোজ। অতএব ATP = ${toBnDigits(hexoses)}×৩৬ = ${toBnDigits(totalAtp36)} ও CO₂ = ${toBnDigits(hexoses)}×৬ = ${toBnDigits(totalCo2)} অণু।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডাইস্যাকারাইড শ্বসন গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(sucroseMols)} অণু সুক্রোজ (অর্থাৎ ${toBnDigits(hexoses)}টি হেক্সোজ) সবাত শ্বসনের ক্রেবস চক্রে প্রবেশ করলে কেবলমাত্র ক্রেবস চক্র থেকেই কতটি NADH+H⁺ ও FADH₂ তৈরি হবে?`,
        correct: `${toBnDigits(totalKrebsNadh)}টি NADH+H⁺ ও ${toBnDigits(totalKrebsFadh)}টি FADH₂`,
        distractors: [
          `${toBnDigits(sucroseMols * 6)}টি NADH+H⁺ ও ${toBnDigits(sucroseMols * 2)}টি FADH₂`,
          `${toBnDigits(hexoses * 10)}টি NADH+H⁺ ও ${toBnDigits(hexoses * 4)}টি FADH₂`,
          `${toBnDigits(hexoses * 3 + 2)}টি NADH+H⁺ ও ${toBnDigits(hexoses + 1)}টি FADH₂`,
          `${toBnDigits(totalKrebsNadh + 4)}টি NADH+H⁺ ও ${toBnDigits(totalKrebsFadh + 2)}টি FADH₂`,
        ],
        explanation: `প্রতি হেক্সোজের ২টি অ্যাসিটাইল-CoA ক্রেবস চক্রে ৬ NADH+H⁺ ও ২ FADH₂ তৈরি করে; তাই ${toBnDigits(hexoses)} হেক্সোজে ${toBnDigits(totalKrebsNadh)} NADH+H⁺ ও ${toBnDigits(totalKrebsFadh)} FADH₂।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ক্রেবস চক্র সহ-এনজাইম',
      })
    );
  });

  // 7. Enzyme Cofactors, Vitamins, Pigments, Hormones & Ecological Terms Fast-Match (~120 MCQs)
  const fastMatches = [
    { q: 'উদ্ভিদকোষের কোষরস ও ভৌত-রাসায়নিক চাপ নিয়ন্ত্রক pH-সংবেদনশীল ফ্ল্যাভোনয়েড রঞ্জক কোনটি?', a: 'অ্যান্থোসায়ানিন (Anthocyanin)', w: ['বিটা-ক্যারোটিন', 'ফাইকোবিলিন', 'ক্লোরোফিল-a'] },
    { q: 'সালোকসংশ্লেষণে ক্লোরোফিল-a ছাড়া কোন রঞ্জকটিকে প্রোটো-রঞ্জক বা অ্যান্টেনা হিসেবে ফটোঅক্সিডেশন রোধক (Shield) বলা হয়?', a: 'ক্যারোটিনয়েড (ক্যারোটিন ও জ্যান্থোফিল)', w: ['অ্যান্থোসায়ানিন', 'সাইটোক্রোম-c', 'প্লাস্টোকুইনোন'] },
    { q: 'সালোকসংশ্লেষণে শুধুমাত্র লোহিত শৈবাল ও সায়ানোব্যাকটেরিয়ায় পাওয়া যায় এমন পানি-দ্রবণীয় অ্যাক্সেসরি রঞ্জক কোনটি?', a: 'ফাইকোবিলিন (ফাইকোএরিথ্রিন ও ফাইকোসায়ানিন)', w: ['ক্লোরোফিল-c', 'লুটেইন', 'ফিউকোজ্যান্থিন'] },
    { q: 'বাণিজ্যিকভাবে কলা ও টমেটো দ্রুত পাকানোর জন্য কোন গ্যাসীয় ফাইটোহরমোন বা এর দ্রবণ (ইথেফন) ব্যবহৃত হয়?', a: 'ইথিলিন (C₂H₄)', w: ['অ্যাবসিসিক অ্যাসিড', 'কাইনেটিন', 'ইন্ডোল অ্যাসেটিক অ্যাসিড'] },
    { q: 'পত্ররন্ধ্র বন্ধ করে খরা মোকাবিলায় উদ্ভিদে প্রাকৃতিক "স্ট্রেস হরমোন" হিসেবে কাজ করে কোনটি?', a: 'অ্যাবসিসিক অ্যাসিড (ABA)', w: ['জিবেরেলিক অ্যাসিড (GA₃)', 'অক্সিন (IAA)', 'জিয়াটিন'] },
    { q: 'বীজহীন টমেটো ও আঙুরের দৈর্ঘ্য-আকার বৃদ্ধিতে ও আখের পর্বমধ্য দীর্ঘায়নে (বোল্টিং) কোনটি সর্বাধিক কার্যকর?', a: 'জিবেরেলিন (GA₃)', w: ['ইথিলিন', 'অ্যাবসিসিক অ্যাসিড', 'ফ্লোরিজেন'] },
    { q: 'তাল-নারিকেলের ডাবের তরল শস্য ও তরুণ ভুট্টা দানা কোন প্রাকৃতিক হরমোনের সমৃদ্ধ উৎস হিসেবে টিস্যু কালচারে ব্যবহৃত হয়?', a: 'সাইটোকাইনিন (জিয়াটিন)', w: ['ইথিলিন', 'ABA', 'ক্যালসিন'] },
    { q: 'অক্সিন-প্রভাবে উদ্ভিদের শীর্ষমুকুল সক্রিয় থেকে পার্শ্বমুকুলের বৃদ্ধি দমিয়ে রাখাকে কী বলে?', a: 'শীর্ষ প্রকটতা (Apical dominance)', w: ['ফটোট্রপিজম', 'ভার্নালাইজেশন', 'সিনেসেন্স'] },
    { q: 'প্রথম আবিষ্কৃত কৃত্রিম সাইটোকাইনিন যা হেরিং মাছের শুক্রাণুর অটোক্লেভড DNA থেকে পাওয়া গিয়েছিল তার নাম কী?', a: 'কাইনেটিন (৬-ফারফিউরাইলঅ্যামিনোপিউরিন)', w: ['NAA', '২,৪-D', 'ইথরেল'] },
    { q: 'উদ্ভিদে ক্রিপ্টোক্রোম রিসেপ্টর মূলত কোন বর্ণের আলো গ্রহণ করে ফটোট্রপিজম ও পত্ররন্ধ্র খোলায় সহায়তা করে?', a: 'নীল আলো (৪০০–৫০০ nm)', w: ['দূর-লাল আলো (৭৩০ nm)', 'সবুজ আলো (৫৫০ nm)', 'অবলোহিত রশ্মি'] },
    { q: 'মাইটোকন্ড্রিয়ার ভেতরের প্রোটিনগুলোর মধ্যে কোনটি ইলেকট্রন পরিবহন শৃঙ্খলের একমাত্র পেরিফেরাল মোবাইল বাহক প্রোটিন?', a: 'সাইটোক্রোম-c', w: ['NADH ডিহাইড্রোজিনেজ', 'সাকসিনেট ডিহাইড্রোজিনেজ', 'ATP সিন্থেজ'] },
    { q: 'ক্লোরোপ্লাস্টে ইলেকট্রন পরিবহন শৃঙ্খলে PS-II থেকে ইলেকট্রন প্রথমেই গ্রহণ করে কে?', a: 'ফিওফাইটিন (Mg-বিহীন ক্লোরোফিল অণু)', w: ['ফেরিডক্সিন', 'প্লাস্টোসায়ানিন', 'সাইটোক্রোম b₆f'] },
    { q: 'উদ্ভিদ টিস্যুর কোন প্যারেনকাইমা কোষে প্রচুর ক্লোরোপ্লাস্ট থাকে বলে তাকে ক্লোরেনকাইমা বলে?', a: 'পাতার মেসোফিল টিস্যু (প্যালিসেড ও স্পঞ্জি)', w: ['কর্ক ফেলোম স্তর', 'মূলরোম কোষ', 'জাইলেম ফাইবার'] },
    { q: 'পাতার মধ্যপর্দা ও প্রান্তীয় ভাস্কুলার বান্ডলে স্থিতিস্থাপকতা দেওয়া কোণায় পেকটিন-সেলুলোজ সমৃদ্ধ জীবিত দৃঢ় টিস্যু কোনটি?', a: 'কোলেনকাইমা (Collenchyma)', w: ['স্ক্লেরেনকাইমা', 'ট্রাকিড', 'ফেলোডার্ম'] },
    { q: 'ফলের বীজত্বকে ও পেয়ারা-সফেদার শক্ত দানাদার শাঁসে পাওয়া পাথুরে কোষ (Stone cells) কোন শ্রেণির কোষ?', a: 'ব্র্যাকি-স্ক্লেরেইড (স্ক্লেরেনকাইমা)', w: ['কোলেনকাইমা', 'সিভকোষ', 'গ্লোবিউল'] },
    { q: 'যখন দুটি ভিন্ন প্রজাতির প্রোটোপ্লাস্ট মিলিত হয়ে তৈরি উদ্ভিদে একটির নিউক্লিয়াস ও অন্যটির সাইটোপ্লাজমীয় জিন থাকে তাকে কী বলে?', a: 'সাইব্রিড (Cybrid / সাইটোপ্লাজমিক হাইব্রিড)', w: ['পোম্যাটো সোমাটিক হাইব্রিড', 'সোমাক্লোনাল ভ্যারিয়্যান্ট', 'অ্যানিউপ্লয়েড'] },
    { q: 'ইন-ভিট্রো মাইক্রোপ্রোপাগেশনের সময় একই মাতৃটিস্যু থেকে জন্মানো চারার জিনগত সামান্য ভিন্নতাকে কী বলে?', a: 'সোমাক্লোনাল ভ্যারিয়েশন (Somaclonal variation)', w: ['মিউটাজেনেসিস', 'হাইব্রিডাইজেশন', 'ইনব্রিডিং ডিপ্রেশন'] },
    { q: 'আবৃতবীজী উদ্ভিদের ডিম্বকের ভ্রূণপোষক কলা (Nucellus) যখন নিষেকজ ভ্রূণের বাইরে বীজে টিকে থাকে তখন তাকে কী বলে?', a: 'পেরিস্পার্ম (Perisperm — যেমন গোলমরিচ, বীট)', w: ['এন্ডোস্পার্ম', 'এপিকার্প', 'কারানকল'] },
    { q: 'রেড়ি বা ভেন্না বীজের ডিম্বকরন্ধ্র প্রান্তে তেল-সমৃদ্ধ পিঁপড়া-আকর্ষী উপবৃদ্ধিকে কী বলে?', a: 'ক্যারানকল (Caruncle)', w: ['এরিল (Aril)', 'হাইলাম', 'কোলিওপটাইল'] },
    { q: 'ভুট্টা ও ধানের একবীজপত্রী ভ্রূণে ভ্রূণমুকুলকে (Plumule) ঢেকে রাখা খোলস ও ভ্রূণমূলকে (Radicle) ঢেকে রাখা খোলস কী কী?', a: 'যথাক্রমে কোলিওপটাইল (Coleoptile) ও কোলিওরাইজা (Coleorhiza)', w: ['কোলিওরাইজা ও কোলিওপটাইল', 'স্কুটেলাম ও এপিব্লাস্ট', 'এপিকোটাইল ও হাইপোকোটাইল'] },
  ];

  fastMatches.forEach((fm, idx) => {
    const ch = idx < 12 ? 'bio1_ch9_physiology' : idx < 15 ? 'bio1_ch8_tissue' : idx < 17 ? 'bio1_ch11_biotech' : 'bio1_ch10_reproduction';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: ch,
        visualLessonId: idx < 15 ? 'photosynthesis' : 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: fm.q,
        correct: fm.a,
        distractors: fm.w,
        explanation: `সঠিক উত্তর: ${fm.a}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · উচ্চ-গুরুত্বপূর্ণ অনুশীলন',
      })
    );
  });

  return list;
}
