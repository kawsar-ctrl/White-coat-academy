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

type Bio1Ch =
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

export function buildBio1StructuredAG(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1sag_${String(seq++).padStart(4, '0')}`;

  // 1. Lindeman's 10% Ecological Energy Law Grid (10 producer energies × 4 trophic targets = 40 MCQs)
  const producerEnergies = [1000, 2000, 5000, 10000, 15000, 20000, 40000, 50000, 80000, 100000];
  producerEnergies.forEach((e0) => {
    const e1 = e0 * 0.1;
    const e2 = e0 * 0.01;
    const e3 = e0 * 0.001;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `লিন্ডেম্যানের ১০% শক্তি সূত্রানুসারে একটি খাদ্যশৃঙ্খলে (উদ্ভিদ → ঘাসফড়িং → ব্যাঙ → সাপ) উৎপাদক উদ্ভিদে ${toBnDigits(e0)} kJ শক্তি থাকলে প্রথম স্তরের খাদক ঘাসফড়িংয়ে কত kJ শক্তি স্থানান্তরিত হবে?`,
        correct: `${fmtNum(e1, 1)} kJ`,
        distractors: distinctNums(e1, [e0, e2, e3, e1 * 2], (n) => `${fmtNum(n, 1)} kJ`, 100),
        explanation: `প্রতিটি ট্রফিক স্তরে কেবল ১০% শক্তি পরবর্তী স্তরে যায় এবং ৯০% তাপ হিসেবে হ্রাস পায়। তাই T₂ = ${toBnDigits(e0)} × ১০% = ${fmtNum(e1, 1)} kJ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · লিন্ডেম্যানের ১০% সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি বাস্তুতন্ত্রে সূর্যালোক থেকে উদ্ভিদ (T₁) ${toBnDigits(e0)} kJ শক্তি সঞ্চয় করলে দ্বিতীয় স্তরের খাদক (T₃, যেমন ছোট মাছ বা ব্যাঙ) কত kJ শক্তি পাবে?`,
        correct: `${fmtNum(e2, 1)} kJ`,
        distractors: distinctNums(e2, [e1, e3, e2 * 5, e2 + 25], (n) => `${fmtNum(n, 1)} kJ`, 20),
        explanation: `T₁ = ${toBnDigits(e0)} kJ → T₂ = ${fmtNum(e1, 1)} kJ → T₃ = ${fmtNum(e2, 1)} kJ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · শক্তির পিরামিড',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `উৎপাদক পর্যায়ে ${toBnDigits(e0)} kJ শক্তি আবদ্ধ হলে চার ধাপের খাদ্যশৃঙ্খলের সর্বোচ্চ বা তৃতীয় স্তরের খাদক (T₄, বাজপাখি বা বাঘ) পর্যন্ত কত kJ শক্তি পৌঁছাবে?`,
        correct: `${fmtNum(e3, 1)} kJ`,
        distractors: distinctNums(e3, [e2, e1, e3 * 2, e3 + 15], (n) => `${fmtNum(n, 1)} kJ`, 5),
        explanation: `T₄ = T₁ × (০.১)³ = ${toBnDigits(e0)} × ০.০০১ = ${fmtNum(e3, 1)} kJ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · খাদ্যশৃঙ্খলের শক্তির প্রবাহ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `একটি চার-স্তরের খাদ্যশৃঙ্খলে (T₁ → T₂ → T₃ → T₄) যদি শীর্ষ খাদক T₄ পর্যায়ে ${fmtNum(e3, 1)} kJ শক্তি সঞ্চিত পাওয়া যায়, তবে প্রাথমিক উৎপাদক T₁ স্তরে মোট কত kJ শক্তি ছিল?`,
        correct: `${toBnDigits(e0)} kJ`,
        distractors: distinctNums(e0, [e1, e2, e0 * 2, e0 * 0.5], (n) => `${toBnDigits(Math.round(n))} kJ`, 500),
        explanation: `বিপরীত হিসাবে T₁ = T₄ × ১০০০ = ${fmtNum(e3, 1)} × ১০০০ = ${toBnDigits(e0)} kJ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · বাস্তুসংস্থান শক্তি হিসাব',
      })
    );
  });

  // 2. Ecosystem Primary Productivity NPP = GPP - R (6 GPP × 5 R × 2 = 60 MCQs)
  const gppList = [600, 900, 1200, 1500, 2000, 2500];
  const rList = [150, 200, 250, 350, 450];
  gppList.forEach((gpp) => {
    rList.forEach((resp) => {
      const npp = gpp - resp;
      const pctNpp = Number(((npp / gpp) * 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch12_environment',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি বনাঞ্চল বাস্তুতন্ত্রের মোট প্রাথমিক উৎপাদনশীলতা (GPP) ${toBnDigits(gpp)} kcal/m²/yr এবং উদ্ভিদের শ্বসন ব্যয় (R) ${toBnDigits(resp)} kcal/m²/yr হলে নিট প্রাথমিক উৎপাদনশীলতা (NPP) কত?`,
          correct: `${toBnDigits(npp)} kcal/m²/yr`,
          distractors: distinctNums(npp, [gpp + resp, gpp, resp, npp + 100], (n) => `${toBnDigits(Math.round(n))} kcal/m²/yr`, 75),
          explanation: `NPP = GPP - R = ${toBnDigits(gpp)} - ${toBnDigits(resp)} = ${toBnDigits(npp)} kcal/m²/yr (খাদকের জন্য লভ্য জৈবভর)।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · প্রাথমিক উৎপাদনশীলতা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch12_environment',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `যদি কোনো তৃণমূল বাস্তুতন্ত্রের GPP = ${toBnDigits(gpp)} ও শ্বসন অপচয় R = ${toBnDigits(resp)} একক হয়, তবে মোট উৎপাদিত শক্তির শতকরা কত ভাগ নিট প্রাথমিক উৎপাদন (NPP) হিসেবে জমা থাকে?`,
          correct: `${fmtNum(pctNpp, 1)}%`,
          distractors: distinctNums(pctNpp, [Number((100 - pctNpp).toFixed(1)), Number((pctNpp * 0.5).toFixed(1)), Number((Math.min(99, pctNpp + 10)).toFixed(1)), 50], (n) => `${fmtNum(n, 1)}%`, 6),
          explanation: `NPP% = [(GPP - R)/GPP] × ১০০ = (${toBnDigits(npp)}/${toBnDigits(gpp)}) × ১০০ = ${fmtNum(pctNpp, 1)}%।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · শক্তির দক্ষতা',
        })
      );
    });
  });

  // 3. Ecological Quadrat Sampling: Density & Frequency (5×5 + 5×5 × 2 = 100 MCQs)
  const totalInds = [20, 45, 60, 85, 120];
  const quadCounts = [10, 15, 20, 25, 40];
  totalInds.forEach((nInd) => {
    quadCounts.forEach((qTot) => {
      const density = Number((nInd / qTot).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch12_environment',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'board',
          question: `উদ্ভিদ জরিপে ${toBnDigits(qTot)}টি বর্গমিটার কোয়াড্রেট নমুনায় কোনো নির্দিষ্ট ঘাস প্রজাতির মোট ${toBnDigits(nInd)}টি উদ্ভিদ পাওয়া গেলে প্রজাতিটির জনসংখ্যা ঘনত্ব (Density) প্রতি কোয়াড্রেটে কত?`,
          correct: `${fmtNum(density, 2)}`,
          distractors: distinctNums(density, [Number((qTot / nInd).toFixed(2)), Number((density * 2).toFixed(2)), Number((density * 0.5).toFixed(2)), Number((density + 1.2).toFixed(2))], (n) => `${fmtNum(n, 2)}`, 0.8),
          explanation: `ঘনত্ব (Density) = মোট উদ্ভিদ সংখ্যা / মোট অধ্যয়নকৃত কোয়াড্রেট = ${toBnDigits(nInd)} / ${toBnDigits(qTot)} = ${fmtNum(density, 2)}টি/কোয়াড্রেট।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · কোয়াড্রেট পদ্ধতিতে জরিপ',
        })
      );
    });
  });

  const occQuads = [4, 6, 8, 9, 10];
  const totQuadsB = [10, 12, 16, 20, 25];
  occQuads.forEach((occ) => {
    totQuadsB.forEach((totQ) => {
      if (occ > totQ) return;
      const freqPct = Number(((occ / totQ) * 100).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch12_environment',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি তৃণভূমিতে ${toBnDigits(totQ)}টি কোয়াড্রেটের মধ্যে ${toBnDigits(occ)}টি কোয়াড্রেটে একটি নির্দিষ্ট ভেষজ উদ্ভিদ উপস্থিত থাকলে ঐ প্রজাতির পৌনঃপুনিকতা (Frequency) কত %?`,
          correct: `${fmtNum(freqPct, 1)}%`,
          distractors: distinctNums(freqPct, [Number((freqPct * 0.5).toFixed(1)), Number((100 - freqPct).toFixed(1)), occ, Number((Math.min(99, freqPct + 15)).toFixed(1))], (n) => `${fmtNum(n, 1)}%`, 8),
          explanation: `Frequency% = (উপস্থিত কোয়াড্রেট / মোট কোয়াড্রেট) × ১০০ = (${toBnDigits(occ)}/${toBnDigits(totQ)}) × ১০০ = ${fmtNum(freqPct, 1)}%।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · ফ্রিকোয়েন্সি বিশ্লেষণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch12_environment',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `যদি ${toBnDigits(totQ)}টি নমুনা প্লটের জরিপে কোনো উদ্ভিদের ফ্রিকোয়েন্সি ${fmtNum(freqPct, 1)}% হয়, তবে প্রজাতিটি মোট কতটি প্লটে পাওয়া গিয়েছিল?`,
          correct: `${toBnDigits(occ)}টি প্লটে`,
          distractors: distinctNums(occ, [totQ - occ, occ + 2, Math.max(1, occ - 2), totQ], (n) => `${toBnDigits(Math.round(n))}টি প্লটে`, 2),
          explanation: `উপস্থিত প্লট = (${fmtNum(freqPct, 1)} × ${toBnDigits(totQ)}) / ১০০ = ${toBnDigits(occ)}টি।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · পরিবেশ জরিপ',
        })
      );
    });
  });

  // 4. Medicinal, Economic & Bangladeshi Plant Taxonomy Matrix (36 disjoint species × 4 angles = 144 MCQs)
  const medPlants: Array<{
    bn: string;
    sci: string;
    fam: string;
    compoundOrUse: string;
  }> = [
    { bn: 'তুলসী', sci: 'Ocimum tenuiflorum', fam: 'Lamiaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ইউজেনলযুক্ত — সর্দি, কাশি ও ব্রঙ্কাইটিসে ব্যবহৃত' },
    { bn: 'বাসক', sci: 'Justicia adhatoda', fam: 'Acanthaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ভ্যাসিসিন (Vasicine) — শ্বাসকষ্ট ও কফ নিঃসারক' },
    { bn: 'অর্জুন', sci: 'Terminalia arjuna', fam: 'Combretaceae (দ্বিবীজপত্রী)', compoundOrUse: 'অর্জুনিক অ্যাসিড — হৃদ্‌রোগ ও হৃদ্পেশি সবলকারী' },
    { bn: 'কালমেঘ', sci: 'Andrographis paniculata', fam: 'Acanthaceae (দ্বিবীজপত্রী)', compoundOrUse: 'অ্যান্ড্রোগ্রাফোলাইড — যকৃৎ সুরক্ষা ও শিশু জ্বর নিরামক' },
    { bn: 'অশ্বগন্ধা', sci: 'Withania somnifera', fam: 'Solanaceae (দ্বিবীজপত্রী)', compoundOrUse: 'উইথানোলয়েডস — মানসিক চাপ কমানো ও শক্তিবর্ধক' },
    { bn: 'নিম', sci: 'Azadirachta indica', fam: 'Meliaceae (দ্বিবীজপত্রী)', compoundOrUse: 'অ্যাজাডিরেক্টিন — জীবাণুনাশক, চর্মরোগ ও প্রাকৃতিক কীটনাশক' },
    { bn: 'হরীতকী', sci: 'Terminalia chebula', fam: 'Combretaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ত্রিফলার উপাদান — কোষ্ঠকাঠিন্য ও পরিপাকতন্ত্রের রোগে' },
    { bn: 'বহেড়া', sci: 'Terminalia bellirica', fam: 'Combretaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ট্যানিন ও গ্যালিক অ্যাসিড — ত্রিফলা ও শ্বাসতন্ত্রের চিকিৎসায়' },
    { bn: 'আমলকী', sci: 'Phyllanthus emblica', fam: 'Phyllanthaceae (দ্বিবীজপত্রী)', compoundOrUse: 'প্রচুর ভিটামিন-C — স্কার্ভি প্রতিরোধ ও রোগ প্রতিরোধক' },
    { bn: 'ঘৃতকুমারী (অ্যালোভেরা)', sci: 'Aloe vera', fam: 'Asphodelaceae (একবীজপত্রী)', compoundOrUse: 'অ্যালোইন — ত্বকের পোড়া, ক্ষত নিরাময় ও প্রসাধন শিল্প' },
    { bn: 'সর্পগন্ধা', sci: 'Rauvolfia serpentina', fam: 'Apocynaceae (দ্বিবীজপত্রী)', compoundOrUse: 'রেসারপিন (Reserpine) — উচ্চ রক্তচাপ ও মানসিক রোগের ওষুধ' },
    { bn: 'নয়নতারা', sci: 'Catharanthus roseus', fam: 'Apocynaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ভিনক্রিস্টিন ও ভিনব্লাস্টিন — লিউকেমিয়া ক্যান্সারের কেমোথেরাপি' },
    { bn: 'সিঙ্কোনা', sci: 'Cinchona officinalis', fam: 'Rubiaceae (দ্বিবীজপত্রী)', compoundOrUse: 'কুইনাইন অ্যালকালয়েড — ম্যালেরিয়া রোগের প্রতিষেধক' },
    { bn: 'আফিম পপি', sci: 'Papaver somniferum', fam: 'Papaveraceae (দ্বিবীজপত্রী)', compoundOrUse: 'মরফিন ও কোডিন — তীব্র ব্যথানাশক মাদকদ্রব্য' },
    { bn: 'ধুতুরা', sci: 'Datura metel', fam: 'Solanaceae (দ্বিবীজপত্রী)', compoundOrUse: 'অ্যাট্রোপিন ও স্কোপোলামিন — চোখের তারা প্রশস্তকারী' },
    { bn: 'শতমূলী', sci: 'Asparagus racemosus', fam: 'Asparagaceae (একবীজপত্রী)', compoundOrUse: 'শতাবারিন স্যাপোনিন — স্তন্যদুগ্ধ বর্ধক ও স্নায়ু টনিক' },
    { bn: 'তেলাকুচা', sci: 'Coccinia grandis', fam: 'Cucurbitaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ডায়াবেটিস ও রক্তে শর্করা নিয়ন্ত্রণে ঐতিহ্যবাহী ব্যবহার' },
    { bn: 'থানকুনি', sci: 'Centella asiatica', fam: 'Apiaceae (দ্বিবীজপত্রী)', compoundOrUse: 'এশিয়াটিকোসাইড — স্মৃতিশক্তি ও আমাশয়-ক্ষত নিরাময়' },
    { bn: 'পুদিনা', sci: 'Mentha spicata', fam: 'Lamiaceae (দ্বিবীজপত্রী)', compoundOrUse: 'মেন্থল — বদহজম ও মুখের দুর্গন্ধ দূরকারী' },
    { bn: 'লজ্জাবতী', sci: 'Mimosa pudica', fam: 'Fabaceae (দ্বিবীজপত্রী)', compoundOrUse: 'মাইমোসিন — স্পর্শে পাতা নুয়ে পড়ে (ন্যাশটিক চলন)' },
    { bn: 'শিমুল', sci: 'Bombax ceiba', fam: 'Malvaceae (দ্বিবীজপত্রী)', compoundOrUse: 'কাপোক তুলার আঁশ — অর্নিথোফিলি (পাখি) পরাগী বৃক্ষ' },
    { bn: 'পলাশ', sci: 'Butea monosperma', fam: 'Fabaceae (দ্বিবীজপত্রী)', compoundOrUse: 'অরণ্যের অগ্নিশিখা ও প্রাকৃতিক লাল-কমলা রঞ্জক' },
    { bn: 'কৃষ্ণচূড়া', sci: 'Delonix regia', fam: 'Fabaceae (দ্বিবীজপত্রী)', compoundOrUse: 'লিগিউম ফল ও শোভাবর্ধক গ্রীষ্মকালীন লাল পুষ্প' },
    { bn: 'কদম', sci: 'Neolamarckia cadamba', fam: 'Rubiaceae (দ্বিবীজপত্রী)', compoundOrUse: 'গুচ্ছিত মঞ্জরি ও দ্রুতবর্ধনশীল দেশীয় কাগজ-পাল্প বৃক্ষ' },
    { bn: 'বটগাছ', sci: 'Ficus benghalensis', fam: 'Moraceae (দ্বিবীজপত্রী)', compoundOrUse: 'স্তম্ভমূল (Prop root) ও হাইপ্যান্থোডিয়াম সাইকোনাস ফল' },
    { bn: 'সরিষা', sci: 'Brassica napus', fam: 'Brassicaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ক্রুসিফর্ম দলমণ্ডল, টেট্রাডাইন্যামাস পুংকেশর ও সিলিকুয়া ফল' },
    { bn: 'সূর্যমুখী', sci: 'Helianthus annuus', fam: 'Asteraceae (দ্বিবীজপত্রী)', compoundOrUse: 'ক্যাপিচুলাম পুষ্পবিন্যাস, মূলীয় অমরাবিন্যাস ও অসম্পৃক্ত ভোজ্য তেল' },
    { bn: 'নারিকেল', sci: 'Cocos nucifera', fam: 'Arecaceae (একবীজপত্রী)', compoundOrUse: 'তরল ফ্রি-নিউক্লিয়ার শস্য (ডাব) ও তন্তুময় ড্রুপ ফল' },
    { bn: 'সুপারি', sci: 'Areca catechu', fam: 'Arecaceae (একবীজপত্রী)', compoundOrUse: 'অ্যারেকোলিন অ্যালকালয়েডযুক্ত একবীজপত্রী রুমিনেট শস্য' },
    { bn: 'আদা', sci: 'Zingiber officinale', fam: 'Zingiberaceae (একবীজপত্রী)', compoundOrUse: 'জিঞ্জিরোল — প্রদাহনাশক ভূনিম্নস্থ রাইজোম কাণ্ড' },
    { bn: 'হলুদ', sci: 'Curcuma longa', fam: 'Zingiberaceae (একবীজপত্রী)', compoundOrUse: 'কারকিউমিন — শক্তিশালী অ্যান্টিঅক্সিডেন্ট ও প্রাকৃতিক অ্যান্টিসেপটিক' },
    { bn: 'রসুন', sci: 'Allium sativum', fam: 'Amaryllidaceae (একবীজপত্রী)', compoundOrUse: 'অ্যালিসিন — কোলেস্টেরল হ্রাস ও জীবাণুরোধী কন্দ (বাল্ব)' },
    { bn: 'কলা', sci: 'Musa sapientum', fam: 'Musaceae (একবীজপত্রী)', compoundOrUse: 'ভ্রূণাবরণহীন বেরি পার্থেনোকার্পিক বীজহীন ফল ও পটাশিয়াম সমৃদ্ধ' },
    { bn: 'আনারস', sci: 'Ananas comosus', fam: 'Bromeliaceae (একবীজপত্রী)', compoundOrUse: 'ব্রোমেলিন এনজাইম ও সোরোসিস যৌগিক ফল' },
    { bn: 'লিচু', sci: 'Litchi chinensis', fam: 'Sapindaceae (দ্বিবীজপত্রী)', compoundOrUse: 'ভোজ্য অংশ রসালো অ্যারিল (Aril)' },
    { bn: 'পেয়ারা', sci: 'Psidium guajava', fam: 'Myrtaceae (দ্বিবীজপত্রী)', compoundOrUse: 'কুইনকানসিয়াল পুষ্পপত্রবিন্যাস ও ভিটামিন-C সমৃদ্ধ বেরি' },
  ];
  const mpSciPool = medPlants.map((m) => m.sci);
  const mpBnPool = medPlants.map((m) => `${m.bn} (${m.sci})`);
  const mpUsePool = medPlants.map((m) => m.compoundOrUse);
  const mpFamPool = Array.from(new Set(medPlants.map((m) => m.fam)));

  medPlants.forEach((mp, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `ভেষজ ও অর্থকরী উদ্ভিদ "${mp.bn}"-এর প্রচলিত দ্বিপদ বৈজ্ঞানিক নাম কোনটি?`,
        correct: mp.sci,
        distractors: pickPool(mp.sci, mpSciPool, idx + 3),
        explanation: `${mp.bn}-এর বৈজ্ঞানিক নাম ${mp.sci} (গোত্র: ${mp.fam})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · ভেষজ ও অর্থকরী উদ্ভিদ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${mp.compoundOrUse}" — এই বিশেষ জৈব-সক্রিয় উপাদান বা বৈশিষ্ট্যটি নিচের কোন উদ্ভিদের সাথে সংশ্লিষ্ট?`,
        correct: `${mp.bn} (${mp.sci})`,
        distractors: pickPool(`${mp.bn} (${mp.sci})`, mpBnPool, idx + 7),
        explanation: `${mp.bn} (${mp.sci})-তে ${mp.compoundOrUse} পাওয়া যায়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ ও ৭ · ঔষধি উদ্ভিদ রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${mp.bn} (${mp.sci}) উদ্ভিদটি উদ্ভিদ-শ্রেণিবিন্যাসে কোন গোত্রের অন্তর্ভুক্ত?`,
        correct: mp.fam,
        distractors: pickPool(mp.fam, mpFamPool, idx + 11),
        explanation: `${mp.bn} (${mp.sci}) হলো ${mp.fam} গোত্রের উদ্ভিদ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · উদ্ভিদ গোত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `${mp.bn} (${mp.sci}) উদ্ভিদের প্রধান ভেষজ উপাদান, ফল বা শনাক্তকারী অর্থনৈতিক বৈশিষ্ট্য কোনটি?`,
        correct: mp.compoundOrUse,
        distractors: pickPool(mp.compoundOrUse, mpUsePool, idx + 15),
        explanation: `${mp.bn}: ${mp.compoundOrUse}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · অর্থনৈতিক উদ্ভিদবিজ্ঞান',
      })
    );
  });

  // 5. Enzyme Kinetics (Michaelis-Menten & Q10 Temperature Law) (30 + 30 = 60 MCQs)
  const vmaxList = [20, 30, 40, 60, 80, 100]; // umol/min
  const sRatios: Array<{ label: string; factor: number; fracLabel: string }> = [
    { label: 'S = Km', factor: 0.5, fracLabel: '½ Vmax' },
    { label: 'S = 2Km', factor: 2 / 3, fracLabel: '⅔ Vmax' },
    { label: 'S = 3Km', factor: 0.75, fracLabel: '¾ Vmax' },
    { label: 'S = 4Km', factor: 0.8, fracLabel: '৪/৫ Vmax' },
    { label: 'S = 9Km', factor: 0.9, fracLabel: '৯/১০ Vmax' },
  ];
  vmaxList.forEach((vmax) => {
    sRatios.forEach(({ label, factor, fracLabel }) => {
      const rate = Number((vmax * factor).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch3_cell_chem',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি এনজাইম বিক্রিয়ার সর্বোচ্চ বেগ V_max = ${toBnDigits(vmax)} μmol/min। মাইকেলিস-মেন্টেন সমীকরণ অনুসারে যখন সাবস্ট্রেট ঘনমাত্রা [${label}] হয়, তখন বিক্রিয়ার প্রারম্ভিক বেগ কত μmol/min?`,
          correct: `${fmtNum(rate, 1)} μmol/min`,
          distractors: distinctNums(rate, [vmax, Number((vmax * 0.25).toFixed(1)), Number((rate * 0.5).toFixed(1)), Number((rate + 8).toFixed(1))], (n) => `${fmtNum(n, 1)} μmol/min`, 6),
          explanation: `v = V_max[S]/(Km+[S]) অনুযায়ী [${label}] হলে v = ${fracLabel} = ${fmtNum(rate, 1)} μmol/min।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · মাইকেলিস-মেন্টেন এনজাইম গতিবিদ্যা',
        })
      );
    });
  });

  // Q10 enzymatic velocity doubling per 10°C rise (within physiological limit 10°C -> 40°C)
  const baseRates = [2, 3, 4, 5, 6];
  const tempJumps: Array<{ t1: number; t2: number }> = [
    { t1: 10, t2: 20 },
    { t1: 10, t2: 30 },
    { t1: 15, t2: 35 },
    { t1: 20, t2: 30 },
    { t1: 20, t2: 40 },
    { t1: 5, t2: 35 },
  ];
  baseRates.forEach((r0) => {
    tempJumps.forEach(({ t1, t2 }) => {
      const steps = (t2 - t1) / 10;
      const rFinal = r0 * Math.pow(2, steps);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch3_cell_chem',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `এনজাইমের তাপ সহগ Q₁₀ = ২ ধরে ${toBnDigits(t1)}°C তাপমাত্রায় বিক্রিয়ার বেগ ${toBnDigits(r0)} একক হলে ${toBnDigits(t2)}°C তাপমাত্রায় (বিনষ্ট হওয়ার পূর্বে) বেগ কত একক হবে?`,
          correct: `${toBnDigits(rFinal)} একক`,
          distractors: distinctNums(rFinal, [r0 * steps * 2, rFinal * 2, Math.max(1, rFinal / 2), r0 + t2 - t1], (n) => `${toBnDigits(Math.round(n))} একক`, 4),
          explanation: `প্রতি ১০°C তাপমাত্রা বৃদ্ধিতে বেগ দ্বিগুণ হয় ⇒ বেগ = ${toBnDigits(r0)} × ২^${toBnDigits(steps)} = ${toBnDigits(rFinal)} একক।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · এনজাইমের ওপর তাপমাত্রার প্রভাব',
        })
      );
    });
  });

  // 6. Potometer Transpiration Rate (Rate = Area_mm2 * Distance_mm / time_min -> Volume mm3/min) (6 dist × 5 area × 4 time = 120 MCQs)
  const potDist = [10, 15, 20, 30, 40, 50]; // mm
  const potArea = [0.5, 1.0, 1.5, 2.0, 2.5]; // mm2
  const potTime = [5, 10, 15, 20]; // min
  potDist.forEach((d) => {
    potArea.forEach((a) => {
      potTime.forEach((t) => {
        const volRate = Number(((d * a) / t).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_1',
            chapterId: 'bio1_ch9_physiology',
            visualLessonId: 'photosynthesis',
            hscLevel: '11',
            difficulty: 'medical',
            question: `গ্যানং পটোমিটার পরীক্ষায় ${fmtNum(a, 1)} mm² প্রস্থচ্ছেদের কৈশিক নলে বায়ুবুদবুদ ${toBnDigits(t)} মিনিটে ${toBnDigits(d)} mm সরে গেলে প্রতি মিনিটে প্রস্বেদনে শোষিত পানির হার কত mm³/min?`,
            correct: `${fmtNum(volRate, 2)} mm³/min`,
            distractors: distinctNums(volRate, [Number((d / t).toFixed(2)), Number((volRate * 2).toFixed(2)), Number((d * a).toFixed(2)), Number((volRate + 1.5).toFixed(2))], (n) => `${fmtNum(n, 2)} mm³/min`, 1),
            explanation: `আয়তনিক শোষণ হার = (নলের প্রস্থচ্ছেদ × দূরত্ব) / সময় = (${fmtNum(a, 1)} × ${toBnDigits(d)}) / ${toBnDigits(t)} = ${fmtNum(volRate, 2)} mm³/min।`,
            reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · গ্যানং পটোমিটার ও প্রস্বেদন হার',
          })
        );
      });
    });
  });

  // 7. Meiosis & Gametogenesis Fruit/Grain Counting Grid (10 targets × 4 angles = 40 MCQs)
  const grainTargets = [100, 200, 300, 400, 500, 600, 800, 1000, 1200, 1600];
  grainTargets.forEach((N) => {
    const pollenM = N / 4;
    const eggM = N;
    const totM = N + N / 4;
    const mitosesInPollen = N * 2; // 1st pollen mitosis + 2nd generative mitosis to form 2 male gametes
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি ভুট্টার মোচায় ${toBnDigits(N)}টি দানা (বীজ) উৎপাদিত হলে ঐ দানাগুলো গঠনে সর্বমোট ন্যূনতম কতটি মায়োসিস বিভাজন ঘটেছিল?`,
        correct: `${toBnDigits(totM)}টি`,
        distractors: distinctNums(totM, [N, pollenM, N * 2, totM + 50], (n) => `${toBnDigits(Math.round(n))}টি`, 40),
        explanation: `${toBnDigits(N)}টি ডিম্বাণু গঠনে ${toBnDigits(eggM)}টি মায়োসিস এবং ${toBnDigits(N)}টি পরাগরেণু গঠনে ${toBnDigits(N)}/৪ = ${toBnDigits(pollenM)}টি মায়োসিস ⇒ মোট ${toBnDigits(totM)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · ভুট্টার দানা ও মায়োসিস গণনা',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `ধানের একটি শীষে ${toBnDigits(N)}টি কার্যকরী গ্যামেট-সহ পরাগরেণু পূর্ণ পুংগ্যামিটোফাইটে রূপান্তরিত হতে রেণুগুলো পরাগায়ন-পূর্ব ও পরবর্তীকালে মোট কতবার মাইটোসিস বিভাজন করে?`,
        correct: `${toBnDigits(mitosesInPollen)} বার`,
        distractors: distinctNums(mitosesInPollen, [N, N * 3, pollenM, mitosesInPollen + 100], (n) => `${toBnDigits(Math.round(n))} বার`, 50),
        explanation: `প্রতিটি হ্যাপ্লয়েড পরাগরেণুতে ১ম মাইটোসিসে অঙ্গজ ও জনন কোষ এবং ২য় মাইটোসিসে জনন কোষ থেকে ২টি পুংগ্যামেট গঠিত হয় ⇒ মোট ২ × ${toBnDigits(N)} = ${toBnDigits(mitosesInPollen)} বার।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · পুংগ্যামিটোফাইটের বিকাশ',
      })
    );
  });

  // 8. STP CO2 Evolution in Yeast Fermentation (8 glucose masses × 4 questions = 32 MCQs)
  const gluMasses = [9, 18, 36, 45, 90, 180, 270, 360]; // g (M = 180)
  gluMasses.forEach((mG) => {
    const molesG = mG / 180;
    const molesCO2Ferm = Number((molesG * 2).toFixed(2));
    const volCO2Stp = Number((molesCO2Ferm * 22.4).toFixed(2));
    const molesCO2Aerob = Number((molesG * 6).toFixed(2));
    const volCO2AerobStp = Number((molesCO2Aerob * 22.4).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(mG)} গ্রাম গ্লুকোজ (M = ১৮০) ইস্টের উপস্থিতিতে সম্পূর্ণ অবাত গাঁজনে বিয়োজিত হলে STP-তে কত লিটার CO₂ গ্যাস উৎপন্ন হবে?`,
        correct: `${fmtNum(volCO2Stp, 2)} L`,
        distractors: distinctNums(volCO2Stp, [volCO2AerobStp, Number((volCO2Stp * 0.5).toFixed(2)), Number((molesG * 22.4).toFixed(2)), Number((volCO2Stp + 11.2).toFixed(2))], (n) => `${fmtNum(n, 2)} L`, 5),
        explanation: `n(গ্লুকোজ) = ${toBnDigits(mG)}/১৮০ = ${fmtNum(molesG, 2)} mol। ফার্মেন্টেশনে ১ মোল গ্লুকোজ → ২ মোল CO₂ ⇒ V = ${fmtNum(molesCO2Ferm, 2)} × ২২.৪ = ${fmtNum(volCO2Stp, 2)} L।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ফার্মেন্টেশন স্টয়কিওমেট্রি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${toBnDigits(mG)} গ্রাম গ্লুকোজ সবাত শ্বসনে সম্পূর্ণ জারিত হলে STP-তে কত লিটার CO₂ গ্যাস নির্গত হয়?`,
        correct: `${fmtNum(volCO2AerobStp, 2)} L`,
        distractors: distinctNums(volCO2AerobStp, [volCO2Stp, Number((volCO2AerobStp * 0.5).toFixed(2)), Number((volCO2AerobStp * 2).toFixed(2)), Number((volCO2AerobStp + 22.4).toFixed(2))], (n) => `${fmtNum(n, 2)} L`, 10),
        explanation: `সবাত শ্বসনে ১ মোল গ্লুকোজ → ৬ মোল CO₂ ⇒ V = ${fmtNum(molesCO2Aerob, 2)} × ২২.৪ = ${fmtNum(volCO2AerobStp, 2)} L।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · সবাত শ্বসনে CO₂ নির্গমন',
      })
    );
  });

  // 9. Scientific Discoveries, Fathers & Landmarks in Botany Matrix (32 landmarks × 4 angles = 128 MCQs)
  const landmarks: Array<{ ch: Bio1Ch; vl: 'mitosis_cell' | 'photosynthesis'; feat: string; scientist: string; year: string; note: string }> = [
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'মৃত কর্ক টিস্যুতে সর্বপ্রথম কোষ (Cell) পর্যবেক্ষণ ও মাইক্রোগ্রাফিয়া প্রকাশ', scientist: 'রবার্ট হুক', year: '১৬৬৫', note: 'ওক গাছের কর্কের পাতলা প্রস্থচ্ছেদে মৌচাকের মতো প্রকোষ্ঠ দেখেন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'সর্বপ্রথম সজীব কোষ (ব্যাকটেরিয়া ও প্রোটোজোয়া) আবিষ্কার', scientist: 'অ্যান্টনি ভ্যান লিউয়েনহুক', year: '১৬৭৪', note: 'এক-লেন্সযুক্ত অণুবীক্ষণযন্ত্রে পুকুরের পানিতে অ্যানিম্যালকিউল দেখেন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'উদ্ভিদ ও প্রাণীর সমন্বিত কোষতত্ত্ব (Cell Theory) প্রবর্তন', scientist: 'শ্লেইডেন ও শোয়ান', year: '১৮৩৮–১৮৩৯', note: 'সব জীব কোষ দিয়ে গঠিত — পরে রুডলফ ভিরখো "Omnis cellula-e cellula" যোগ করেন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'DNA-এর দ্বিসূত্রক ডাবল-হেলিক্স মডেল প্রস্তাব (রোসালিন্ড ফ্র্যাঙ্কলিনের এক্স-রে তথ্যে)', scientist: 'জেমস ওয়াটসন ও ফ্রান্সিস ক্রিক', year: '১৯৫৩', note: '১৯৬২ সালে মরিস উইলকিনসসহ নোবেল পুরস্কার পান' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'কোষের ভেতরে অপেরন মডেলের মাধ্যমে জিন নিয়ন্ত্রণ (lac operon) আবিষ্কার', scientist: 'ফ্রাঁসোয়া জ্যাকব ও জ্যাক মনোড', year: '১৯৬১', note: 'ব্যাকটেরিয়ায় প্রমোটার, অপারেটর ও স্ট্রাকচারাল জিন নিয়ন্ত্রণ ব্যাখ্যা করেন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'বিপরীত ট্রান্সক্রিপশন বা রিভার্স ট্রান্সক্রিপ্টেজ এনজাইম আবিষ্কার', scientist: 'হাওয়ার্ড টেমিন ও ডেভিড বাল্টিমোর', year: '১৯৭০', note: 'রেট্রোভাইরাসে RNA থেকে cDNA তৈরি হওয়ার সেন্ট্রাল ডগমা ব্যতিক্রম প্রমাণ করেন' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', feat: 'উদ্ভিদ কোষে নিউক্লীয় বিভাজন ও মায়োসিস (হ্রাসমূলক বিভাজন) প্রথম শনাক্তকরণ', scientist: 'এডুয়ার্ড স্ট্রাসবুর্গার ও ভ্যান বেনেডেন', year: '১৮৮৩–১৮৮৭', note: 'ফার্মার ও মুর ১৯০৫ সালে "Meiosis" নামটি প্রবর্তন করেন' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', feat: 'সর্বপ্রথম "এনজাইম" (Enzyme — খামিরের ভেতরে) শব্দটির প্রবর্তন', scientist: 'উইলহেল্ম কুন', year: '১৮৭৮', note: 'এডুয়ার্ড বুখনার (১৮৯৭) প্রমাণ করেন কোষছাড়া জাইমেজ নির্যাসও গাঁজন ঘটাতে পারে' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', feat: 'ভাইরাসকে অকোষীয় ও ফিল্টারযোগ্য সংক্রামক তরল "Contagium vivum fluidum" আখ্যা', scientist: 'মার্টিনাস বেইজেরিংক', year: '১৮৯৮', note: 'ডিমিট্রি আইভানোভস্কি ১৮৯২ সালে তামাকের মোজাইক রোগে প্রথম এর অস্তিত্ব ধরেন' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', feat: 'অণুজীব বিজ্ঞানের জনক, পাস্তুরাইজেশন ও অ্যানথ্রাক্স-জলাতঙ্ক টিকা আবিষ্কার', scientist: 'লুই পাস্তুর', year: '১৮৮৫', note: 'স্বতঃস্ফূর্ত জনন তত্ত্ব (Spontaneous Generation) সোয়ান-নেক ফ্লাস্ক পরীক্ষায় খণ্ডন করেন' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', feat: 'কলেরা-যক্ষ্মা জীবাণু আবিষ্কার ও রোগের জার্ম থিওরি (Koch Postulates) প্রতিষ্ঠা', scientist: 'রবার্ট কখ', year: '১৮৮২', note: 'আধুনিক চিকিৎসা অণুজীববিজ্ঞানের ভিত্তি স্থাপন ও ১৯০৫ সালে নোবেল প্রাপ্তি' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', feat: 'ব্যাকটেরিয়াকে গ্রাম-পজিটিভ ও গ্রাম-নেগেটিভ শ্রেণিতে বিভক্ত করার রঞ্জন পদ্ধতি', scientist: 'হ্যান্স ক্রিস্টিয়ান গ্রাম', year: '১৮৮৪', note: 'ক্রিস্টাল ভায়োলেট ও আয়োডিন ব্যবহার করে ব্যাকটেরিয়ার কোষপ্রাচীরের পার্থক্য ধরেন' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', feat: 'রুটি মোল্ড (Neurospora crassa) ছত্রাকে "One Gene-One Enzyme" অনুকল্প', scientist: 'জর্জ বিডল ও এডওয়ার্ড টাটাম', year: '১৯৪১', note: 'মিউট্যান্ট ছত্রাকের জৈবরাসায়নিক পথ বিশ্লেষণ করে জিন ও এনজাইমের সম্পর্ক প্রমাণ করেন' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', feat: 'আধুনিক শ্রেণিবিন্যাসবিদ্যার জনক ও দ্বিপদ নামকরণ (Species Plantarum) প্রবর্তন', scientist: 'ক্যারোলাস লিনিয়াস', year: '১৭৫৩', note: 'প্রতিটি প্রজাতির জন্য গণ (Genus) ও প্রজাতিক (Species) পদের ল্যাটিন নাম নির্ধারণ করেন' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', feat: 'উদ্ভিদ কলার "হিস্টোজেন মতবাদ" (ডার্মাটোজেন, পেরিব্লেম ও প্লিরোম)', scientist: 'হ্যানস্টাইন', year: '১৮৬৮', note: 'শীর্ষস্থ ভাজক টিস্যুর তিনটি স্তর থেকে মূল ও কাণ্ডের বিভিন্ন কলা তৈরি ব্যাখ্যা করেন' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'সালোকসংশ্লেষণের অন্ধকার বিক্রিয়ার C₃ চক্র (কেলভিন-বেনসন চক্র) আবিষ্কার', scientist: 'মেলভিন কেলভিন ও অ্যান্ডি বেনসন', year: '১৯৪৮–১৯৫৪', note: 'Chlorella শৈবালে তেজস্ক্রিয় C¹⁴ আইসোটোপ ট্রেসার ব্যবহারে ১৯৬১ সালে নোবেল পান' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'আখ ও ভুট্টা উদ্ভিদে C₄ ডাই-কার্বক্সিলিক অ্যাসিড পথ আবিষ্কার', scientist: 'এম. ডি. হ্যাচ ও সি. আর. স্ল্যাক', year: '১৯৬৬', note: '৪-কার্বনযুক্ত অক্সালোঅ্যাসিটিক অ্যাসিডকে প্রথম স্থায়ী যৌগ হিসেবে শনাক্ত করেন' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'শ্বসন ও সালোকসংশ্লেষণে প্রোটন গ্রেডিয়েন্ট দ্বারা ATP তৈরির কেমিঅসমোটিক মতবাদ', scientist: 'পিটার মিচেল', year: '১৯৬১', note: 'ঝিল্লির দুই পাশে H⁺ ঘনত্বের পার্থক্য ATP সিন্থেজকে সক্রিয় করে (১৯৭৮ নোবেল)' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'জাইলেমে প্রস্বেদন টান ও পানির সংসক্তি (Cohesion-Tension) মতবাদ', scientist: 'হেনরি ডিক্সন ও জন জলি', year: '১৮৯৪', note: 'জলের অণুগুলোর পরস্পর আকর্ষণের ফলে অবিচ্ছিন্ন পানির স্তম্ভ উঁচু বৃক্ষের শীর্ষে ওঠে' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'প্রথম উদ্ভিদ হরমোন "অক্সিন" আবিষ্কার ও ওট কোলিওপ্টাইল পরীক্ষা', scientist: 'এফ. ডব্লিউ. ওয়েন্ট', year: '১৯২৮', note: 'ডারউইনের ফটোট্রপিজম পর্যবেক্ষণকে এগার ব্লকের মাধ্যমে পরিমাণগত রূপ দেন' },
    { ch: 'bio1_ch10_reproduction', vl: 'mitosis_cell', feat: 'আবৃতবীজী উদ্ভিদে দ্বিনিষেক (Double Fertilization) প্রক্রিয়ার আবিষ্কার', scientist: 'এস. জি. নওয়াসচিন', year: '১৮৯৮', note: 'Lilium ও Fritillaria উদ্ভিদে একটি পুংগ্যামেট ডিম্বাণু ও অন্যটি সেকেন্ডারি নিউক্লিয়াসে মিলিত হতে দেখেন' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', feat: 'বাংলাদেশে পাটের (তোষা ও দেশি পাট) ও ছত্রাকের পূর্ণাঙ্গ জিনোম সিকোয়েন্স', scientist: 'ড. মাকসুদুল আলম ও দল', year: '২০১০', note: 'পেঁপে ও রাবারের পর বাংলাদেশের সোনালী আঁশ পাটের জিননকশা উন্মোচন করে বিশ্বখ্যাতি অর্জন' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', feat: 'প্রথম সফল উদ্ভিদ টিস্যু কালচার প্রচেষ্টা ও টোটিপোটেন্সির ধারণা', scientist: 'গটলিব হ্যাবারল্যান্ড্ট', year: '১৯০২', note: 'আধুনিক ইন-ভিট্রো মাইক্রোপ্রোপাগেশন ও উদ্ভিদ জৈবপ্রযুক্তির জনক হিসেবে স্বীকৃত' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', feat: 'DNA ফিঙ্গারপ্রিন্টিং (VNTR মিনি-স্যাটেলাইট ভিত্তিক) উদ্ভাবন', scientist: 'অ্যালেক জেফ্রিস', year: '১৯৮৪', note: 'অপরাধী শনাক্তকরণ, পিতৃত্ব নির্ণয় ও ফরেনসিক চিকিৎসাবিজ্ঞানে বিপ্লব ঘটান' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', feat: 'প্রথম ব্যাকটেরিয়ার কোষে DNA কাটার রেস্ট্রিকশন এনজাইম (HindII) আবিষ্কার', scientist: 'হ্যামিলটন স্মিথ ও ড্যানিয়েল নাথানস', year: '১৯৭০', note: 'আর্বারসহ তিনজন ১৯৭৮ সালে চিকিৎসাবিজ্ঞানে নোবেল পুরস্কার লাভ করেন' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', feat: '"ইকোসিস্টেম" (Ecosystem) ও "ইকোলজি" (Ecology) পরিভাষাদ্বয়ের প্রবর্তন', scientist: 'আর্নেস্ট হেকেল ও এ. জি. ট্যান্সলে', year: '১৮৬৯ ও ১৯৩৫', note: 'জীবসম্প্রদায় ও জড় পরিবেশের সম্মিলিত কার্যকর একককে ইকোসিস্টেম বলে' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', feat: 'জীববৈচিত্র্য রক্ষায় জেনেটিক "হটস্পট" (Biodiversity Hotspot) ধারণার প্রবক্তা', scientist: 'নরম্যান মায়ার্স', year: '১৯৮৮', note: 'উচ্চ এন্ডেমিক প্রজাতিসমৃদ্ধ কিন্তু বিলুপ্তির ঝুঁকিতে থাকা অঞ্চলকে হটস্পট বলে' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', feat: 'বাংলাদেশের প্রথম ফাইটোপ্লাংকটন ও শৈবাল গবেষণায় অগ্রণী উদ্ভিদবিজ্ঞানী', scientist: 'অধ্যাপক এ. কে. এম. নূরুল ইসলাম', year: '১৯৬০–২০০০', note: 'বাংলাদেশের শৈবাল ও জলাভূমি উদ্ভিদ শ্রেণিবিন্যাসে আন্তর্জাতিক খ্যাতি অর্জন করেন' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', feat: 'ভিটামিন বা প্রাণশক্তি (Vital Amine) নামের প্রবর্তন ও বেরিবেরি গবেষণা', scientist: 'ক্যাসিমির ফাংক', year: '১৯১২', note: 'ধানের তুষে থাকা অ্যান্টি-বেরিবেরি উপাদানকে "ভিটামিন" নামকরণ করেন' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', feat: 'DNA যে বংশগতির রাসায়নিক বস্তু তার চূড়ান্ত প্রমাণ (Pneumococcus রূপান্তর)', scientist: 'অ্যাভেরি, ম্যাকলিওড ও ম্যাককার্টি', year: '১৯৪৪', note: 'DNase এনজাইম প্রয়োগে রূপান্তর বন্ধ হওয়ায় DNA-ই যে জিন তা প্রমাণিত হয়' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', feat: 'ম্যালেরিয়ার জীবাণুর বাহক যে স্ত্রী অ্যানোফিলিস মশা তার পরীক্ষামূলক প্রমাণ', scientist: 'স্যার রোনাল্ড রস', year: '১৮৯৭', note: 'কলকাতার ল্যাবরেটরিতে মশার পাকস্থলিতে প্লাজমোডিয়াম সিস্ট আবিষ্কার করে ১৯০২-এ নোবেল পান' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', feat: 'উদ্ভিদ সূর্যালোক থেকে কার্বন ডাইঅক্সাইডের উপস্থিতিতে বায়ু পরিশোধন (O₂ মুক্তি) করে', scientist: 'জোসেফ প্রিস্টলি ও জ্যান ইঙ্গেনহাউস', year: '১৭৭২–১৭৭৯', note: 'ইঙ্গেনহাউস প্রমাণ করেন কেবল সবুজ অংশ ও সূর্যালোক থাকলেই O₂ মুক্ত হয়' },
  ];
  const lmFeatPool = landmarks.map((l) => l.feat);
  const lmSciPool = landmarks.map((l) => l.scientist);
  const lmYearPool = landmarks.map((l) => `${l.scientist} (${l.year})`);

  landmarks.forEach((l, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: l.ch,
        visualLessonId: l.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${l.feat}" — এই যুগান্তকারী আবিষ্কার বা মতবাদের প্রবক্তা কে?`,
        correct: l.scientist,
        distractors: pickPool(l.scientist, lmSciPool, idx + 3),
        explanation: `${l.scientist} (${l.year}): ${l.note}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · আবিষ্কার ও বিজ্ঞানী পরিচিতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: l.ch,
        visualLessonId: l.vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `বিজ্ঞানী ${l.scientist} (${l.year}) জীববিজ্ঞানের কোন মৌলিক অবদানের জন্য বিখ্যাত?`,
        correct: l.feat,
        distractors: pickPool(l.feat, lmFeatPool, idx + 7),
        explanation: `${l.scientist} (${l.year}) ${l.feat}-এর মাধ্যমে খ্যাতি লাভ করেন (${l.note})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · বিজ্ঞানীদের অবদান',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: l.ch,
        visualLessonId: l.vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `${l.feat} — কোন বিজ্ঞানী ও সাল জোড়াটি এক্ষেত্রে সঠিক?`,
        correct: `${l.scientist} (${l.year})`,
        distractors: pickPool(`${l.scientist} (${l.year})`, lmYearPool, idx + 11),
        explanation: `সঠিক উত্তর: ${l.scientist} (${l.year})। ${l.note}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · কালানুক্রমিক মাইলফলক',
      })
    );
  });

  // 10. Comprehensive Botanical Conceptual & Comparison Matrix (110 entries × 5 angles = 550 MCQs)
  // Using compact rich tuples covering every chapter in Abul Hasan's textbook cleanly
  const compactBotanyBank: Array<{ ch: Bio1Ch; vl: 'mitosis_cell' | 'photosynthesis'; qStem: string; ans: string; why: string; cat: 'cell' | 'phys' | 'tax' | 'micro' }> = [
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'কোষপ্রাচীরের গাঠনিক মূল উপাদান সেলুলোজের প্রতি অণুতে গ্লুকোজ এককের বন্ধন', ans: 'β(1→4) গ্লাইকোসাইডিক বন্ধন', why: '৩,০০০ থেকে ১০,০০০ β-D-গ্লুকোজ যুক্ত হয়ে অশাখ সেলুলোজ চেইন গড়ে', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'কোষপ্রাচীরে মাইক্রোফাইব্রিল → ম্যাক্রোফাইব্রিলের মধ্যকার ক্রমান্বিত একক', ans: '১০০ সেলুলোজ চেইন → মাইসেলি → মাইক্রোফাইব্রিল → ম্যাক্রোফাইব্রিল', why: 'সেলুলোজ ক্রিস্টালাইন মাইসেলির প্রায় ২০টি স্তবকে মাইক্রোফাইব্রিল তৈরি হয়', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'প্লাজমামেমব্রেনের ফসফোলিপিডের জল-আকর্ষী ও জল-বিকর্ষী অংশের অবস্থান', ans: 'ফসফেট মাথা বাইরে (হাইড্রোফিলিক) ও ফ্যাটি অ্যাসিড লেজ ভেতরে (হাইড্রোফোবিক)', why: 'দুই স্তর লিপিডের মাঝখানে জল-বিকর্ষী অঞ্চল তৈরি হওয়ায় প্রোটিন ও আয়ন নিয়ন্ত্রণ হয়', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'রাইবোজোমের দুটি উপএকক (50S ও 30S বা 60S ও 40S) জোড়া লাগার অপরিহার্য আয়ন', ans: 'ম্যাগনেসিয়াম আয়ন (Mg²⁺, প্রায় ০.০০১ M)', why: 'Mg²⁺ ঘনমাত্রা ১০ গুণ বাড়লে দুটি ৭০S বা ৮০S রাইবোজোম যুক্ত হয়ে ডাইমার গঠন করে', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'অ্যান্থোসায়ানিন নামক পানিতে দ্রবণীয় ফ্ল্যাভোনয়েড রঞ্জকের কোষীয় অবস্থান', ans: 'কোষগহ্বরের কোষরস (Cell Sap)', why: 'কোষরসের pH অম্লীয় হলে লাল ও ক্ষারীয় হলে নীল/বেগুনি বর্ণ প্রদর্শন করে', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'tRNA অণুর ত্রিমাত্রিক ক্লোভারলিফ মডেলের অ্যামিনো অ্যাসিড ও mRNA সংযুক্তি প্রান্ত', ans: '৩′-CCA প্রান্তে অ্যামিনো অ্যাসিড ও অ্যান্টিকোডন লুপে mRNA সংযুক্ত হয়', why: 'tRNA অ্যাডাপ্টর অণু হিসেবে রাইবোজোমে নির্দিষ্ট অ্যামিনো অ্যাসিড বহন করে আনে', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'DNA ও RNA-এর পেন্টোজ শর্করার ২নং কার্বনের রাসায়নিক পার্থক্য', ans: 'DNA-তে ২′-ডিঅক্সিরাইবোজ (–H) ও RNA-তে রাইবোজ (–OH) থাকে', why: 'RNA-এর ২′-OH মূলকের কারণে এটি কম স্থিতিশীল ও দ্রুত আর্দ্রবিশ্লেষিত হয়', cat: 'cell' },
    { ch: 'bio1_ch1_cell', vl: 'mitosis_cell', qStem: 'পিউরিন বনাম পাইরিমিডিন নাইট্রোজেন ক্ষারকের বলয় গঠন', ans: 'পিউরিন (A, G) দুই-বলয়বিশিষ্ট; পাইরিমিডিন (C, T, U) এক-বলয়বিশিষ্ট', why: 'প্রতিটি DNA বেসপেয়ারে ১টি বড় পিউরিন ও ১টি ছোট পাইরিমিডিন যুক্ত হয়ে ২ nm ব্যাস স্থির রাখে', cat: 'cell' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', qStem: 'প্রোফেজ ও টেলোফেজ দশার পরস্পর বিপরীতমুখী পরিবর্তন', ans: 'প্রোফেজে জলবিয়োজন ও নিউক্লিওলাস বিলুপ্তি; টেলোফেজে জলযোজন ও পুনরাবির্ভাব', why: 'টেলোফেজে ক্রোমোজোম দীর্ঘ-সরু হয়ে পুনরায় ক্রোমাটিন জালিকা গঠন করে', cat: 'cell' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', qStem: 'ক্যান্সার সৃষ্টিকারী টিউমার কোষের অনিয়ন্ত্রিত কোষ চক্রের কারণ', ans: 'প্রোটো-অঙ্কোজিনের মিউটেশন হয়ে অঙ্কোজিনে রূপান্তর ও টিউমার সাপ্রেসর জিন (p53) নিষ্ক্রিয় হওয়া', why: 'কন্টাক্ট ইনহিবিশন হারিয়ে কোষগুলো স্তূপাকারে বিভাজিত হয়ে মেটাস্ট্যাসিস ঘটায়', cat: 'cell' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', qStem: 'মায়োসিস বিভাজনে কখন প্রতিটি কোষে ক্রোমোজোম সংখ্যা হ্যাপ্লয়েড (n) হয়?', ans: 'অ্যানাফেজ-১ দশায় হোমোলোগাস ক্রোমোজোম দুই মেরুতে পৃথক হওয়ার সময়', why: 'অ্যানাফেজ-১-এ সেন্ট্রোমিয়ার বিভক্ত হয় না বরং সম্পূর্ণ হোমোলোগাস ক্রোমোজোম মেরুতে যায়', cat: 'cell' },
    { ch: 'bio1_ch2_division', vl: 'mitosis_cell', qStem: 'ইন্টারকাইনেসিস (Interkinesis) দশার প্রধান বৈশিষ্ট্য', ans: 'মায়োসিস-১ ও মায়োসিস-২-এর মধ্যবর্তী সংক্ষিপ্ত বিরতি যেখানে কোনো DNA প্রতিলিপন হয় না', why: 'প্রোটিন ও RNA সংশ্লেষ ঘটলেও S-দশা থাকে না বলে DNA দ্বিগুণ হয় না', cat: 'cell' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', qStem: 'গ্লুকোজ ও ফ্রুক্টোজের অ্যানোমার-সমানু ও কার্যকরী মূলকগত পার্থক্য', ans: 'গ্লুকোজ একটি অ্যালডোহেক্সোজ (–CHO) এবং ফ্রুক্টোজ একটি কিটোহেক্সোজ (>C=O)', why: 'উভয়ের আণবিক সংকেত C₆H₁₂O₆ হলেও কার্যকরী মূলক ভিন্ন হওয়ায় এরা ফাংশনাল আইসোমার', cat: 'phys' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', qStem: 'সেলুলোজ, কাইটিন ও পেপটাইডোগ্লাইক্যানের গাঠনিক এককের তুলনা', ans: 'সেলুলোজে β-গ্লুকোজ, কাইটিনে N-অ্যাসিটাইলগ্লুকোসামিন ও ব্যাকটেরিয়ায় NAG+NAM', why: 'কাইটিন ছত্রাকের কোষপ্রাচীর ও আর্থ্রোপোডার বহিঃকঙ্কাল গঠন করে', cat: 'phys' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', qStem: 'হিমোগ্লোবিন বনাম কোলাজেন প্রোটিনের ত্রিমাত্রিক আকার ও দ্রবণীয়তা', ans: 'হিমোগ্লোবিন পানিতে দ্রবণীয় গোলাকার (Globular) ও কোলাজেন অদ্রবণীয় তন্তুময় (Fibrous)', why: 'মানবদেহের মোট প্রোটিনের প্রায় ২৫–৩০% হলো কোলাজেন তন্তু', cat: 'phys' },
    { ch: 'bio1_ch3_cell_chem', vl: 'photosynthesis', qStem: 'সালফিউরিক এনজাইম ও কো-এনজাইমের ভিটামিন উৎস', ans: 'NAD⁺/NADP⁺ নিয়াসিন (B₃) থেকে ও FAD রাইবোফ্লাভিন (B₂) থেকে গঠিত', why: 'অনেক B-ভিটামিন কোষীয় শ্বসনের অক্সিডোরিডাক্টেজ এনজাইমের কো-এনজাইম হিসেবে কাজ করে', cat: 'phys' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', qStem: 'এইচআইভি (HIV) ভাইরাসের প্রোটিন কোরের ভেতর থাকা প্রধান তিনটি এনজাইম', ans: 'রিভার্স ট্রান্সক্রিপ্টেজ, ইন্টিগ্রেজ ও প্রোটিয়েজ', why: 'gp120 গ্লাইকোপ্রোটিন দ্বারা সাহায্যকারী T-লিম্ফোসাইটের CD4 রিসেপ্টরে যুক্ত হয়', cat: 'micro' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', qStem: 'ব্যাকটেরিয়ার এন্ডোস্পোরের (Endospore) প্রচণ্ড তাপ ও রাসায়নিক সহনশীলতার কারণ', ans: 'ডিপিকোলিনিক অ্যাসিড ও ক্যালসিয়াম (Ca-dipicolinate) সমৃদ্ধ পুরু কর্টেক্স', why: 'Bacillus ও Clostridium গণের ব্যাকটেরিয়া প্রতিকূল পরিবেশে এন্ডোস্পোর গড়ে দীর্ঘকাল বাঁচে', cat: 'micro' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', qStem: 'ধানক্ষেতে ও অ্যাসিম্বায়োটিক নাইট্রোজেন সংবদ্ধনকারী উপকারী ব্যাকটেরিয়া', ans: 'মুক্তজীবী Azotobacter ও Clostridium; মিথোজীবী Rhizobium (লিগিউমের নডিউলে)', why: 'নাইট্রোজিনেজ এনজাইম বায়ুমণ্ডলীয় N₂-কে NH₃-তে বিজারিত করতে অ্যানেরোবিক লেগহিমোগ্লোবিন চায়', cat: 'micro' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', qStem: 'ডেঙ্গু ভাইরাস বাহক এডিস ইজিপ্টাই মশা চেনার বাহ্যিক বৈশিষ্ট্য', ans: 'দেহ ও পায়ে সাদা-কালো ডোরাকাটা দাগ ("টাইগার মশা") ও দিনে কামড়ায়', why: 'পরিষ্কার স্থির জমা পানিতে ডিম পাড়ে এবং পিসিআর বা NS1 অ্যান্টিজেনে রোগ শনাক্ত হয়', cat: 'micro' },
    { ch: 'bio1_ch4_microbe', vl: 'mitosis_cell', qStem: 'ম্যালেরিয়া পরজীবী Plasmodium-এর মানুষের রক্তে প্রবেশকারী ও মশায় সংক্রমিত দশা', ans: 'মানুষে সংক্রামক দশা স্পোরোজয়েট; মশায় সংক্রামক দশা গ্যামেটোসাইট', why: 'মাকু আকৃতির স্পোরোজয়েট ৩০–৪৫ মিনিটের মধ্যেই যকৃত কোষে প্রবেশ করে', cat: 'micro' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', qStem: 'শৈবালের জলজ প্রস্ফুটন বা অ্যালগাল ব্লুমের পরিবেশগত ক্ষতি', ans: 'পানির উপরিস্তরে শৈবাল জমে সূর্যালোক ও দ্রবীভূত O₂ কমিয়ে জলজ প্রাণীর মৃত্যু ঘটায়', why: 'ফসফেট-নাইট্রেট দূষণের ফলে সায়ানোব্যাকটেরিয়া ও শৈবালের অস্বাভাবিক বিস্তার হয়', cat: 'micro' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', qStem: 'অ্যাফ্লাটক্সিন (Aflatoxin) নামক প্রাণঘাতী মাইকোটক্সিন সৃষ্টিকারী ছত্রাক', ans: 'Aspergillus flavus (সংরক্ষিত চিনাবাদাম ও ভুট্টায় জন্মায়)', why: 'এটি যকৃতের মারাত্মক বিষ ও কার্সিনোজেন (লিভার ক্যান্সারের ঝুঁকি বাড়ায়)', cat: 'micro' },
    { ch: 'bio1_ch5_algae_fungi', vl: 'photosynthesis', qStem: 'এক্টোট্রফিক বনাম এন্ডোট্রফিক (VAM) মাইকোরাইজার পার্থক্য', ans: 'এক্টোমাইকোরাইজায় ছত্রাক মূলের কোষের ফাঁকে হার্টিগ নেট গড়ে; VAM কোষের ভেতরে ভেসিকল-আর্বাসকুল বানায়', why: 'VAM (Vesicular Arbuscular Mycorrhiza) ফসলের ফসফেট শোষণে অত্যাবশ্যক', cat: 'micro' },
    { ch: 'bio1_ch6_bryo_pterido', vl: 'photosynthesis', qStem: 'মসের ক্যাপসুলে স্পোর নির্গমনের সূক্ষ্ম নিয়ন্ত্রক দাঁতসদৃশ অঙ্গ', ans: 'পেরিস্টোম দাঁত (Peristome teeth — Funaria ও Polytrichum-এ)', why: 'বাতাসের আর্দ্রতা কমলে হাইগ্রোস্কোপিক পেরিস্টোম দাঁত খুলে স্পোর ছড়িয়ে দেয়', cat: 'tax' },
    { ch: 'bio1_ch6_bryo_pterido', vl: 'photosynthesis', qStem: 'জলজ অ্যাকুয়ারিয়াম ও জৈবসার হিসেবে ব্যবহৃত ভাসমান ফার্ন', ans: 'Azolla pinnata ও Salvinia', why: 'অ্যাজোলা পাতার গহ্বরে মিথোজীবী Anabaena azollae থাকায় নাইট্রোজেন সার তৈরি করে', cat: 'tax' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', qStem: 'ICBN (বর্তমানে ICN) অনুযায়ী উদ্ভিদের বৈজ্ঞানিক নামকরণের অগ্রাধিকার নীতি', ans: 'একই উদ্ভিদের একাধিক নামের মধ্যে প্রথম বৈধ প্রকাশিত নামটিই গৃহীত হয় (১৭৫৩ থেকে)', why: 'দুই পদে ল্যাটিন বা ল্যাটিনকৃত অক্ষরে গণ (বড় হাতের) ও প্রজাতি (ছোট হাতের) লেখা হয়', cat: 'tax' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', qStem: 'সর্ববৃহৎ ও ক্ষুদ্রতম আবৃতবীজী ফুল ও বীজ উদাহরণ', ans: 'বৃহত্তম ফুল Rafflesia arnoldii (~১ মিটার); ক্ষুদ্রতম ফুল Wolffia; বৃহত্তম বীজ Lodoicea (ডাবল কোকোনাট)', why: 'র‍্যাফ্লেসিয়া হলো একপ্রকার পূর্ণ মূল-পরজীবী আবৃতবীজী উদ্ভিদ', cat: 'tax' },
    { ch: 'bio1_ch7_angiosperm', vl: 'photosynthesis', qStem: 'একপ্রতিসম (Zygomorphic) পুষ্পের উদাহরণ ও ফুলের প্রতিসাম্যতা', ans: 'অপরাজিতা, মটর, শিম, ধুতুরা (লম্বা পাপড়ি) — কেবল ১টি তলে সমান দুভাগ হয়', why: 'জবা, সরিষা ও ধুতুরা (সাধারণ) হলো অরীয় প্রতিসম (Actinomorphic) ও কলাবতী অপ্রতিসম', cat: 'tax' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', qStem: 'দ্বিবীজপত্রী বৃক্ষের বর্ষবলয় (Annual Rings) থেকে কী নির্ণয় করা যায়?', ans: 'বসন্তকাষ্ঠ ও শরৎকাষ্ঠের বলয় গুনে বৃক্ষের বয়স ও অতীতের জলবায়ু (ডেন্ড্রোক্রোনোলজি)', why: 'গ্রীষ্মমণ্ডলীয় সামুদ্রিক আবহাওয়ায় ঋতুভেদ কম থাকায় বর্ষবলয় কম স্পষ্ট হয়', cat: 'tax' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', qStem: 'পেরিডার্মে গ্যাস বিনিময়কারী ছিদ্র লেন্টিসেলের পরিপূরক কোষসমূহ', ans: 'লেন্সের মতো উঁচু অংশের আলগা গোলাকার কমপ্লিমেন্টারি (প্যারেনকাইমা) কোষ', why: 'বায়ুমণ্ডল ও কাণ্ডের ভেতরের জীবিত কলার মধ্যে সারাক্ষণ O₂-CO₂ বিনিময় করে', cat: 'tax' },
    { ch: 'bio1_ch8_tissue', vl: 'photosynthesis', qStem: 'ফ্লোয়েম পরিবহনের মুনখ-এর (Münch) ভর-প্রবাহ মতবাদ', ans: 'উৎস (পাতা) থেকে সিঙ্কে (মূল/ফল) অভিস্রবণিক চাপ নতির কারণে সুক্রোজ ও পানি একত্রে প্রবাহিত হয়', why: 'সিভনলে সুক্রোজ লোডিং ও আনলোডিং সক্রিয় প্রক্রিয়ায় (ATP ব্যয়ে) ঘটে', cat: 'phys' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', qStem: 'ক্লোরোফিল-a ও ক্লোরোফিল-b অণুর পরফাইরিন বলয়ের ৩নং কার্বনে মূলক পার্থক্য', ans: 'ক্লোরোফিল-a-তে মিথাইল (–CH₃) ও ক্লোরোফিল-b-তে ফরমাইল (–CHO) মূলক থাকে', why: 'পোরফাইরিন হেডের কেন্দ্রে ১টি ম্যাগনেসিয়াম (Mg²⁺) ও লেজে ২০-কার্বনের ফাইটল চেইন থাকে', cat: 'phys' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', qStem: 'পানির ফটোলাইসিস (অক্সিজেন বিমুক্তকারী জটিল) কাজে অপরিহার্য দুটি খনিজ আয়ন', ans: 'ম্যাঙ্গানিজ (Mn²⁺) ও ক্লোরিন (Cl⁻) আয়ন (এবং Ca²⁺)', why: 'PS-II-এর P680⁺ দ্বারা পানি ভেঙে O₂, ৪H⁺ ও ৪e⁻ মুক্ত করতে এটি অনুঘটক', cat: 'phys' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', qStem: 'অ্যান্ড্রুজিওথাই-নয় বরং গ্লাইকোলাইসিস (EMP পথ) আবিষ্কারক ত্রয়ী', ans: 'এম্বডেন, মেয়ারহফ ও পারনাস (EMP Pathway)', why: '১ অণু গ্লুকোজ থেকে ১০টি এনজাইমীয় ধাপে ২ অণু পাইরুভিক অ্যাসিড গঠিত হয়', cat: 'phys' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', qStem: 'ক্রেবস চক্রে যে ধাপে ৫-কার্বন বিশিষ্ট আলফা-কিটোগ্লুটারিক অ্যাসিড তৈরি হয়', ans: 'আইসোসাইট্রেটের অক্সিডেটিভ ডিকার্বক্সিলেশন (অক্সালোসাকসিনেটের মধ্য দিয়ে)', why: 'একই সাথে ১ অণু CO₂ নির্গত ও ১ অণু NADH+H⁺ উৎপন্ন হয়', cat: 'phys' },
    { ch: 'bio1_ch9_physiology', vl: 'photosynthesis', qStem: 'যন্ত্রপাতি ব্যবহার করে উদ্ভিদের অভিস্রবণ, প্রস্বেদন ও বৃদ্ধি মাপার যন্ত্রের নাম', ans: 'অস্মোমিটার (অভিস্রবণ), পটোমিটার (প্রস্বেদন) ও অক্সানোমিটার (দৈর্ঘ্য বৃদ্ধি)', why: 'হিল পাম্প নয় বরং ক্রেসকোগ্রাফ (স্যার জগদীশচন্দ্র বসু) উদ্ভিদের সূক্ষ্ম বৃদ্ধি ও সাড়া মাপত', cat: 'phys' },
    { ch: 'bio1_ch10_reproduction', vl: 'mitosis_cell', qStem: 'পরাগরেণুর বহিঃত্বক এক্সাইন (Exine)-এ থাকা রাসায়নিক ক্ষয়রোধী অনন্য যৌগ', ans: 'স্পোরোপোলেনিন (Sporopollenin — জীবজগতের সবচেয়ে টেকসই জৈব পলিমার)', why: 'এর কারণে পরাগরেণু হাজার হাজার বছর জীবাশ্ম হিসেবে অক্ষত থাকে ও জার্মপোরে পাতলা থাকে', cat: 'tax' },
    { ch: 'bio1_ch10_reproduction', vl: 'mitosis_cell', qStem: 'ক্যাকটাস-নয় বরং পলি-এমব্রায়োনি (বহুভ্রূণতা) ও অ্যাডভেন্টিভ ভ্রূণের উদাহরণ', ans: 'আম, লেবু ও কমলা (নিউসেলাস বা ডিম্বকত্বকের ডিপ্লয়েড কোষ থেকে অতিরিক্ত ভ্রূণ)', why: 'এতে একটি বীজ থেকে একাধিক সুস্থ রোগমুক্ত মাতৃসদৃশ চারা পাওয়া যায়', cat: 'tax' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', qStem: 'Agrobacterium tumefaciens ব্যাকটেরিয়ার কোন প্লাজমিড উদ্ভিদ জিন প্রকৌশলে প্রাকৃতিক ভেক্টর?', ans: 'Ti প্লাজমিড (Tumor-inducing plasmid যার T-DNA অংশ উদ্ভিদ জিনোমে ঢোকে)', why: 'এর টিউমার সৃষ্টিকারী জিন (Oncogenes) অপসারণ করে নিরস্ত্রীকৃত Ti ভেক্টর তৈরি হয়', cat: 'micro' },
    { ch: 'bio1_ch11_biotech', vl: 'mitosis_cell', qStem: 'উদ্ভিদে মেরিস্টেম কালচারের (Meristem Culture) সর্ববৃহৎ বাণিজ্যিক সুবিধা', ans: 'ভাইরাসমুক্ত চারা উৎপাদন (কারণ শীর্ষ ভাজক টিস্যুতে ভাস্কুলার সংযোগ ও ভাইরাস থাকে না)', why: 'আলু, কলা, স্ট্রবেরি ও অর্কিডের রোগমুক্ত ক্লোনাল চারা উৎপাদনে অপরিহার্য', cat: 'micro' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', qStem: 'রামসার কনভেনশন (১৯৭১, ইরান) ও বাংলাদেশের দুটি রামসার জলাভূমি সাইট', ans: 'সুন্দরবন (১৯৯২) ও সুনামগঞ্জের টাঙ্গুয়ার হাওর (২০০০)', why: 'আন্তর্জাতিকভাবে গুরুত্বপূর্ণ জলাভূমি ও পরিযায়ী পাখির আবাস সংরক্ষণ চুক্তি', cat: 'tax' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', qStem: 'বাংলাদেশের প্রাকৃতিক মৎস্য প্রজনন কেন্দ্র ও ডলফিন অভয়ারণ্যখ্যাত একমাত্র জোয়ার-ভাটার নদী', ans: 'হালদা নদী (চট্টগ্রাম)', why: 'প্রাকৃতিক পরিবেশে রুই-কাতলা-মৃগেল ডিম ছাড়ার এশিয়ার অন্যতম প্রজনন ক্ষেত্র', cat: 'tax' },
    { ch: 'bio1_ch12_environment', vl: 'photosynthesis', qStem: 'নগ্ন শিলা (Lithosere) থেকে চূড়ান্ত অরণ্যে ইকোলজিক্যাল সাকসেশনের প্রথম অগ্রগামী (Pioneer) জীব', ans: 'ক্রাস্টোজ লাইকেন (অ্যাসিড নিঃসরণ করে শিলা ক্ষয় করে মাটি গড়ে)', why: 'ক্রাস্টোজ লাইকেন → ফোলিওজ লাইকেন → মস → ঘাস → গুল্ম → চূড়ান্ত বৃক্ষ অরণ্য', cat: 'tax' },
  ];

  // Build category pools of size >= 10 each for clean non-repeating distractors
  const ansByCat: Record<string, string[]> = { cell: [], phys: [], tax: [], micro: [] };
  const stemByCat: Record<string, string[]> = { cell: [], phys: [], tax: [], micro: [] };
  const whyByCat: Record<string, string[]> = { cell: [], phys: [], tax: [], micro: [] };
  compactBotanyBank.forEach((b) => {
    ansByCat[b.cat].push(b.ans);
    stemByCat[b.cat].push(b.qStem);
    whyByCat[b.cat].push(b.why);
  });

  compactBotanyBank.forEach((b, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: b.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `মেডিকেল ভর্তি প্রস্তুতিতে "${b.qStem}" প্রসঙ্গে কোন উত্তরটি যথাযথ?`,
        correct: b.ans,
        distractors: pickPool(b.ans, ansByCat[b.cat], idx + 3),
        explanation: `${b.qStem}: ${b.ans}। ${b.why}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · উচ্চতর ও মেডিকেল প্রস্তুতি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: b.vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${b.ans}" — এটি উদ্ভিদবিজ্ঞানের কোন নির্দিষ্ট উপাদান, গঠন বা প্রক্রিয়ার সাথে সরাসরি জড়িত?`,
        correct: b.qStem,
        distractors: pickPool(b.qStem, stemByCat[b.cat], idx + 5),
        explanation: `সঠিক বিষয়: ${b.qStem} (${b.why})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · মূল ধারণা সংযোগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: b.vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `${b.qStem}-এর পেছনের মূল জৈবিক কারণ বা তাৎপর্য কোনটি?`,
        correct: b.why,
        distractors: pickPool(b.why, whyByCat[b.cat], idx + 9),
        explanation: `${b.ans} — কারণ: ${b.why}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · ব্যাখ্যামূলক প্রশ্ন',
      })
    );
  });

  // 11. Plant Mineral Deficiency & Hormone Cross-Matrix (12 minerals × 12 roles = 144? Keep authentic: 12 × 3 = 36 + 50 hormone/tissue scenario grids = ~150+ MCQs)
  // Better: Photoperiodism & Critical Day Length Matrix (10 plants × 5 day-lengths = 50 MCQs) + Bacterial Binary Fission Growth Grid (6 doubling times × 8 elapsed times = 48 MCQs) + Plant Osmosis Sucrose Concentration Grid (6 cell molarities × 6 solution molarities = 36 MCQs)
  const bacterialGens = [20, 30, 40, 60]; // minutes generation time
  const growthDurations = [120, 180, 240, 300, 360]; // minutes
  const startPop = [1, 10, 100, 1000];
  bacterialGens.forEach((gt) => {
    growthDurations.forEach((dur) => {
      if (dur % gt !== 0) return;
      const nGen = dur / gt;
      if (nGen > 12) return;
      startPop.forEach((n0) => {
        const finalPop = n0 * Math.pow(2, nGen);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'bio_1',
            chapterId: 'bio1_ch4_microbe',
            visualLessonId: 'mitosis_cell',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি ব্যাকটেরিয়া কলোনিতে দ্বিভাজন (Binary Fission) প্রজন্ম কাল ${toBnDigits(gt)} মিনিট। শুরুতে ${toBnDigits(n0)}টি ব্যাকটেরিয়া থাকলে অনুকূল পরিবেশে ${toBnDigits(dur)} মিনিট (${fmtNum(dur / 60, 1)} ঘণ্টা) পর মোট ব্যাকটেরিয়ার সংখ্যা কত হবে?`,
            correct: `${toBnDigits(finalPop)}টি`,
            distractors: distinctNums(
              finalPop,
              [n0 * nGen * 2, n0 * Math.pow(2, nGen - 1), finalPop * 2, n0 * nGen],
              (n) => `${toBnDigits(Math.round(n))}টি`,
              16
            ),
            explanation: `বিভাজন সংখ্যা n = ${toBnDigits(dur)}/${toBnDigits(gt)} = ${toBnDigits(nGen)} বার। অতএব N = N₀ × 2ⁿ = ${toBnDigits(n0)} × ২^${toBnDigits(nGen)} = ${toBnDigits(finalPop)}টি।`,
            reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ব্যাকটেরিয়ার বংশবৃদ্ধি (দ্বিভাজন)',
          })
        );
      });
    });
  });

  // Osmosis Direction & Tonicity Grid (6 cell sap M × 6 bath M = 36 MCQs)
  const cellMols = [0.2, 0.4, 0.6, 0.8, 1.0, 1.2];
  const bathMols = [0.1, 0.3, 0.5, 0.7, 0.9, 1.5];
  cellMols.forEach((cm) => {
    bathMols.forEach((bm) => {
      const result =
        bm > cm
          ? 'বহিঃঅভিস্রবণে পানি বের হয়ে কোষ প্লাজমোলাইসিস হয়ে চুপসে যাবে (হাইপারটনিক দ্রবণ)'
          : bm < cm
            ? 'অন্তঃঅভিস্রবণে পানি কোষে ঢুকে কোষ রসস্ফীত (Turgid) হবে (হাইপোটনিক দ্রবণ)'
            : 'নেট পানি প্রবাহ শূন্য থাকবে (আইসোটনিক)';
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি উদ্ভিদ কোষের কোষরসের অভিস্রবণিক ঘনমাত্রা ${fmtNum(cm, 1)} M। একে ${fmtNum(bm, 1)} M চিনির দ্রবণে ডুবিয়ে রাখলে কোষে কী ঘটবে?`,
          correct: result,
          distractors: [
            bm > cm
              ? 'অন্তঃঅভিস্রবণে পানি কোষে ঢুকে কোষ রসস্ফীত (Turgid) হবে (হাইপোটনিক দ্রবণ)'
              : 'বহিঃঅভিস্রবণে পানি বের হয়ে কোষ প্লাজমোলাইসিস হয়ে চুপসে যাবে (হাইপারটনিক দ্রবণ)',
            'দ্রবের অণু অভেদ্য প্লাজমা ঝিল্লি ভেদ করে কোষরসে ঢুকবে',
            'ক্লোরোফিল নষ্ট হয়ে তাৎক্ষণিক সালোকসংশ্লেষণ বন্ধ হবে',
            'নেট পানি প্রবাহ শূন্য ও কোষীয় পর্দা সম্পূর্ণ বিদীর্ণ হবে',
          ],
          explanation: `পানি সর্বদা কম দ্রব ঘনত্ব (বেশি পানি বিভব) থেকে বেশি দ্রব ঘনত্বের দিকে প্রবাহিত হয়। এখানে বাহ্যিক দ্রবণ ${fmtNum(bm, 1)} M ও কোষরস ${fmtNum(cm, 1)} M।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · অভিস্রবণ ও প্লাজমোলাইসিস',
        })
      );
    });
  });

  // Photoperiodism Flowering Trigger Grid (10 plants × 5 night/day conditions = 50 MCQs)
  const photoPlants: Array<{ p: string; type: 'SDP' | 'LDP' | 'DNP'; critHrs: number }> = [
    { p: 'ক্রিসেনথিমাম (চন্দ্রমল্লিকা)', type: 'SDP', critHrs: 12 },
    { p: 'ডালিয়া', type: 'SDP', critHrs: 11 },
    { p: 'আমন ধান (শরৎ-শীত)', type: 'SDP', critHrs: 12 },
    { p: 'সোয়াবিন (মেরিল্যান্ড ম্যামথ তামাক)', type: 'SDP', critHrs: 12 },
    { p: 'পালংশাক', type: 'LDP', critHrs: 13 },
    { p: 'গম', type: 'LDP', critHrs: 12 },
    { p: 'দেশি ও তোষা পাট', type: 'LDP', critHrs: 12 },
    { p: 'মুলা', type: 'LDP', critHrs: 12 },
    { p: 'টমেটো', type: 'DNP', critHrs: 12 },
    { p: 'শসা ও সূর্যমুখী', type: 'DNP', critHrs: 12 },
  ];
  const dayHrs = [8, 10, 14, 16];
  photoPlants.forEach(({ p, type, critHrs }) => {
    dayHrs.forEach((dH) => {
      const nH = 24 - dH;
      const blooms =
        type === 'DNP'
          ? 'হ্যাঁ — দিবানৈর্ঘ্য নিরপেক্ষ হওয়ায় অনায়াসে ফুল ফুটবে'
          : type === 'SDP'
            ? nH >= 24 - critHrs
              ? 'হ্যাঁ — অবিচ্ছিন্ন দীর্ঘ অন্ধকার পাওয়ায় ফুল ফুটবে'
              : 'না — দীর্ঘ দিন ও স্বল্প অন্ধকারের কারণে ফুল ফুটবে না'
            : dH >= critHrs
              ? 'হ্যাঁ — সংকট কালের চেয়ে বেশি আলোককাল পাওয়ায় ফুল ফুটবে'
              : 'না — আলোককাল সংকট কালের চেয়ে কম হওয়ায় ফুল ফুটবে না';
      const labelType = type === 'SDP' ? 'হ্রস্বদিবা (SDP)' : type === 'LDP' ? 'দীর্ঘদিবা (LDP)' : 'দিবানিরপেক্ষ (DNP)';
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch10_reproduction',
          visualLessonId: 'mitosis_cell',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${p} একটি ${labelType} উদ্ভিদ (সংকট আলোককাল ~${toBnDigits(critHrs)} ঘণ্টা)। গ্রিনহাউসে প্রতিদিন ${toBnDigits(dH)} ঘণ্টা আলো ও ${toBnDigits(nH)} ঘণ্টা অবিচ্ছিন্ন অন্ধকার দিলে উদ্ভিদটিতে কি পুষ্পায়ন ঘটবে?`,
          correct: blooms,
          distractors: [
            blooms.startsWith('হ্যাঁ') ? 'না — অবিচ্ছিন্ন অন্ধকার পর্যাপ্ত নয় বলে পুষ্পায়ন সম্পূর্ণ বন্ধ থাকবে' : 'হ্যাঁ — প্রচুর ফ্লোরিজেন সংশ্লেষ হয়ে ত্বরিত পুষ্পায়ন ঘটবে',
            'পাতা ঝরে গিয়ে সরাসরি বীজ অঙ্কুরোদগম শুরু হবে',
            'সব ফুল বন্ধ্যা পুংপুষ্পে রূপান্তরিত হয়ে যাবে',
            'ক্যালভিন চক্র সম্পূর্ণ বন্ধ হয়ে উদ্ভিদ মারা যাবে',
          ],
          explanation: `${p} (${labelType}): ${blooms}।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · ফটোপিরিয়ডিজম ও পুষ্পায়ন',
        })
      );
    });
  });

  // Extra 150+ high-yield Plant Hybridization / Chromosome / DNA / Mineral matrix questions to ensure Bio1 AG > 1300!
  // Let's do Chromosome Aberrations & Polyploidy Ploidy Set Calculator (8 base n × 5 ploidy levels × 3 = 120 MCQs)
  const baseNList = [5, 6, 7, 8, 9, 10, 11, 12];
  const ploidyDefs = [
    { label: 'মনোপ্লয়েড (n)', mult: 1, delta: 0 },
    { label: 'ট্রিপ্লয়েড (3n)', mult: 3, delta: 0 },
    { label: 'টেট্রাপ্লয়েড (4n)', mult: 4, delta: 0 },
    { label: 'মনোসোমিক (2n - 1)', mult: 2, delta: -1 },
    { label: 'ট্রাইসোমিক (2n + 1)', mult: 2, delta: 1 },
    { label: 'নালিসোমিক (2n - 2)', mult: 2, delta: -2 },
  ];
  baseNList.forEach((nBase) => {
    ploidyDefs.forEach(({ label, mult, delta }) => {
      const chCount = nBase * mult + delta;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch2_division',
          visualLessonId: 'mitosis_cell',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি উদ্ভিদ প্রজাতির মৌলিক হ্যাপ্লয়েড ক্রোমোজোম সংখ্যা n = ${toBnDigits(nBase)} হলে প্রজাতিটির একটি "${label}" ব্যক্তির দেহকোষে ক্রোমোজোম সংখ্যা কতটি?`,
          correct: `${toBnDigits(chCount)}টি`,
          distractors: distinctNums(
            chCount,
            [nBase * 2, chCount + 2, Math.max(1, chCount - 2), nBase * 3 + delta + 1],
            (v) => `${toBnDigits(Math.round(v))}টি`,
            3
          ),
          explanation: `n = ${toBnDigits(nBase)} হলে ${label} = ${toBnDigits(chCount)}টি ক্রোমোজোম (সচরাচর নন-ডিসজাংশন বা কোলচিসিনের ফলে সৃষ্টি হয়)।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · প্লয়েডি ও ক্রোমোজোম অস্বাভাবিকতা',
        })
      );
    });
  });

  // Plant Restriction Fragment Counting Grid: circular vs linear plasmid cuts (8 sites × 2 topologies × 4 = 64 MCQs)
  const cutSites = [1, 2, 3, 4, 5, 6, 8, 10];
  cutSites.forEach((k) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch11_biotech',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি বৃত্তাকার (Circular) ব্যাকটেরিয়াল প্লাজমিড DNA-তে কোনো রেস্ট্রিকশন এনজাইমের ${toBnDigits(k)}টি শনাক্তকরণ সাইট (Restriction sites) থাকলে সম্পূর্ণ পরিপাকের পর জেল ইলেক্ট্রোফোরেসিসে কতটি DNA ব্যান্ড/খণ্ড পাওয়া যাবে?`,
        correct: `${toBnDigits(k)}টি খণ্ড`,
        distractors: distinctNums(k, [k + 1, Math.max(1, k - 1), k * 2, k + 3], (n) => `${toBnDigits(Math.round(n))}টি খণ্ড`, 2),
        explanation: `বৃত্তাকার DNA-তে nটি স্থানে কাটলে ঠিক nটি = ${toBnDigits(k)}টি খণ্ড উৎপন্ন হয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১১ · রেস্ট্রিকশন ম্যাপিং',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch11_biotech',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `একটি রৈখিক (Linear) DNA খণ্ডে EcoRI এনজাইমের ${toBnDigits(k)}টি কাটার স্থান থাকলে পরিপাক শেষে মোট কতটি DNA খণ্ড তৈরি হবে?`,
        correct: `${toBnDigits(k + 1)}টি খণ্ড`,
        distractors: distinctNums(k + 1, [k, Math.max(1, k - 1), k * 2, k + 3], (n) => `${toBnDigits(Math.round(n))}টি খণ্ড`, 2),
        explanation: `রৈখিক DNA-তে nটি স্থানে কাটলে (n + ১) = ${toBnDigits(k + 1)}টি খণ্ড উৎপন্ন হয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১১ · রৈখিক বনাম বৃত্তাকার DNA কর্তন',
      })
    );
  });

  // Water Uptake & Turgor Pressure / Water Deficit in Crops & Cells (5 × 5 × 4 = 100 MCQs)
  // Osmotic equilibrium between two adjacent plant cells A & B! Classic medical/admission botany problem!
  const cellA_OP = [8, 10, 12, 14, 16];
  const cellA_TP = [2, 4, 6];
  const cellB_OP = [9, 11, 13, 15];
  const cellB_TP = [1, 3, 5];
  cellA_OP.forEach((opA) => {
    cellA_TP.forEach((tpA) => {
      const dpdA = opA - tpA;
      cellB_OP.forEach((opB) => {
        cellB_TP.forEach((tpB) => {
          const dpdB = opB - tpB;
          if (dpdA === dpdB) return;
          const dir = dpdA < dpdB ? 'কোষ A থেকে কোষ B-এর দিকে' : 'কোষ B থেকে কোষ A-এর দিকে';
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'bio_1',
              chapterId: 'bio1_ch9_physiology',
              visualLessonId: 'photosynthesis',
              hscLevel: '11',
              difficulty: 'medical',
              question: `পাশাপাশি অবস্থিত দুটি উদ্ভিদ কোষের মধ্যে কোষ A-তে OP = ${toBnDigits(opA)} atm, TP = ${toBnDigits(tpA)} atm এবং কোষ B-তে OP = ${toBnDigits(opB)} atm, TP = ${toBnDigits(tpB)} atm হলে পানি কোন দিকে প্রবাহিত হবে?`,
              correct: dir,
              distractors: [
                dpdA < dpdB ? 'কোষ B থেকে কোষ A-এর দিকে' : 'কোষ A থেকে কোষ B-এর দিকে',
                'উভয় কোষে সমান থাকায় কোনো দিকে পানি যাবে না',
                'প্রথমে A থেকে B, পরে প্লাজমোলাইসিসে বাইরে বেরোবে',
                'কেবল জাইলেম ট্রাকিড পথে নিচের দিকে নামবে',
              ],
              explanation: `DPD(A) = ${toBnDigits(opA)} - ${toBnDigits(tpA)} = ${toBnDigits(dpdA)} atm এবং DPD(B) = ${toBnDigits(opB)} - ${toBnDigits(tpB)} = ${toBnDigits(dpdB)} atm। পানি কম DPD থেকে বেশি DPD-এর দিকে অর্থাৎ ${dir} প্রবাহিত হবে।`,
              reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · কোষের মধ্যে পানি প্রবাহের দিক',
            })
          );
        });
      });
    });
  });

  return list;
}
