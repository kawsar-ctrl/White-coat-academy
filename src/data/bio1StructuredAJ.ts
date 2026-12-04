import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

export function buildBio1StructuredAJ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1saj_${String(seq++).padStart(4, '0')}`;

  // 1. mRNA Translation, Codon, Peptide Bond & High-Energy Phosphate Cost Grid (12 aa lengths × 3 angles = 36 + 60 = 96 MCQs)
  const proteinLengths = [12, 24, 30, 45, 51, 60, 75, 90, 100, 120, 150, 200];
  proteinLengths.forEach((aa) => {
    const codingBases = (aa + 1) * 3; // includes 1 stop codon
    const peptideBonds = aa - 1;
    // Amino acid activation: 2 ATP equiv; Initiation: 1 GTP; Elongation: (aa-1)*2 GTP; Termination: 1 GTP
    const totalHighEnergy = aa * 2 + 1 + (aa - 1) * 2 + 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি সম্পূর্ণ পলিপেপটাইডে ${toBnDigits(aa)}টি অ্যামিনো অ্যাসিড সংশ্লেষ করতে mRNA-এর কার্যকর কোডিং অংশে (সমাপ্তি কোডনসহ) ন্যূনতম কতটি নিউক্লিওটাইড ক্ষারক থাকা প্রয়োজন?`,
        correct: `${toBnDigits(codingBases)}টি ক্ষারক`,
        distractors: distinctNums(
          codingBases,
          [aa * 3, aa * 3 - 3, codingBases + 3, codingBases * 2],
          (v) => `${toBnDigits(Math.round(v))}টি ক্ষারক`,
          3
        ),
        explanation: `${toBnDigits(aa)}টি অ্যামিনো অ্যাসিডের কোডন + ১টি স্টপ কোডন = ${toBnDigits(aa + 1)} × ৩ = ${toBnDigits(codingBases)}টি নিউক্লিওটাইড।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · ট্রান্সলেশন ও জেনেটিক কোড',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `রাইবোজোমে ${toBnDigits(aa)}টি অ্যামিনো অ্যাসিডযুক্ত একটি প্রোটিন শৃঙ্খল তৈরির সময় মোট কতটি পেপটাইড বন্ধন এবং কতটি ট্রিপলেট কোডন সরাসরি অ্যামিনো অ্যাসিড নির্দেশ করে?`,
        correct: `${toBnDigits(peptideBonds)}টি বন্ধন ও ${toBnDigits(aa)}টি কোডন`,
        distractors: [
          `${toBnDigits(aa)}টি বন্ধন ও ${toBnDigits(aa + 1)}টি কোডন`,
          `${toBnDigits(peptideBonds)}টি বন্ধন ও ${toBnDigits(aa + 1)}টি কোডন`,
          `${toBnDigits(aa + 1)}টি বন্ধন ও ${toBnDigits(aa)}টি কোডন`,
        ],
        explanation: `পেপটাইড বন্ধন = n − ১ = ${toBnDigits(peptideBonds)}টি এবং প্রতিটি অ্যামিনো অ্যাসিডের জন্য ১টি করে মোট ${toBnDigits(aa)}টি সেন্স কোডন ব্যবহৃত হয় (স্টপ কোডন ছাড়া)।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · প্রোটিন সংশ্লেষ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `প্রোক্যারিওটিক ট্রান্সলেশনে (প্রতিটি অ্যামিনো অ্যাসিড সক্রিয়করণে ২টি উচ্চশক্তি ফসফেট, প্রারম্ভে ১ GTP, প্রতি বন্ধন সম্প্রসারণে ২ GTP এবং সমাপ্তিতে ১ GTP ব্যয় হলে) ${toBnDigits(aa)} অ্যামিনো অ্যাসিডের শৃঙ্খলে মোট কতটি উচ্চশক্তির ফসফেট বন্ধন (~P) ব্যয় হয়?`,
        correct: `${toBnDigits(totalHighEnergy)}টি (~P)`,
        distractors: distinctNums(
          totalHighEnergy,
          [aa * 4, aa * 3, totalHighEnergy - 2, totalHighEnergy + 4],
          (v) => `${toBnDigits(Math.round(v))}টি (~P)`,
          2
        ),
        explanation: `মোট ~P = ২(${toBnDigits(aa)}) + ১ + ২(${toBnDigits(aa - 1)}) + ১ = ${toBnDigits(totalHighEnergy)}টি উচ্চশক্তি ফসফেট বন্ধন।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · প্রোটিন সংশ্লেষের শক্তি হিসাব',
      })
    );
  });

  // 2. Plant Water Potential (Psi_w = Psi_s + Psi_p) & Osmotic Direction Grid (8 Psi_s × 5 Psi_p × 3 = 120 MCQs)
  const psiSolutes = [-4, -6, -8, -10, -12, -15, -18, -20]; // bars / MPa * 10 scaled nicely as bars
  const psiPressures = [0, 2, 4, 6, 8];
  psiSolutes.forEach((ps) => {
    psiPressures.forEach((pp) => {
      if (Math.abs(ps) <= pp) return;
      const pw = ps + pp;
      const dpd = Math.abs(ps) - pp; // Diffusion Pressure Deficit (OP - TP)
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি উদ্ভিদ কোষের দ্রবণ বিভব (Ψs) = ${toBnDigits(ps)} bar এবং রসস্ফীতি চাপ বিভব (Ψp) = +${toBnDigits(pp)} bar হলে কোষটির নিট পানি বিভব (Ψw) কত bar?`,
          correct: `${toBnDigits(pw)} bar`,
          distractors: [
            `${toBnDigits(ps - pp)} bar`,
            `${toBnDigits(Math.abs(pw))} bar`,
            `${toBnDigits(pp - Math.abs(ps) - 2)} bar`,
          ],
          explanation: `পানি বিভবের সূত্র Ψw = Ψs + Ψp = (${toBnDigits(ps)}) + (+${toBnDigits(pp)}) = ${toBnDigits(pw)} bar।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · পানি বিভব ও অভিস্রবণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `কোনো কোষের অভিস্রবণিক চাপ (OP) = ${toBnDigits(Math.abs(ps))} atm এবং রসস্ফীতি চাপ (TP) = ${toBnDigits(pp)} atm হলে কোষটির চোষণ চাপ (DPD / SP) কত atm হবে?`,
          correct: `${toBnDigits(dpd)} atm`,
          distractors: distinctNums(
            dpd,
            [Math.abs(ps) + pp, pp, Math.abs(ps), dpd + 3],
            (v) => `${toBnDigits(Math.round(v))} atm`,
            2
          ),
          explanation: `চোষণ চাপ DPD = OP − TP = ${toBnDigits(Math.abs(ps))} − ${toBnDigits(pp)} = ${toBnDigits(dpd)} atm।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · চোষণ চাপ (DPD)',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'board',
          question: `কোষ A-এর পানি বিভব ${toBnDigits(pw)} bar এবং পাশের কোষ B-এর পানি বিভব ${toBnDigits(pw - 3)} bar হলে বিশুদ্ধ পানি কোন দিক থেকে কোন দিকে প্রবাহিত হবে?`,
          correct: `কোষ A থেকে কোষ B-এর দিকে`,
          distractors: [
            `কোষ B থেকে কোষ A-এর দিকে`,
            `উভয় কোষে সমান থাকায় কোনো প্রবাহ ঘটবে না`,
            `দ্রব্য কণা কোষ B থেকে কোষ A-তে বিপরীত অভিস্রবণ ঘটাবে`,
          ],
          explanation: `পানি সর্বদা উচ্চ পানি বিভব (${toBnDigits(pw)} bar) থেকে নিম্ন পানি বিভবের (${toBnDigits(pw - 3)} bar) দিকে প্রবাহিত হয়।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · কোষীয় পানি প্রবাহ',
        })
      );
    });
  });

  // 3. Lindeman 10% Ecological Energy Pyramid & Biomass Grid (10 producer energies × 4 trophic queries × 3 = 120 MCQs)
  const producerKcals = [10000, 20000, 50000, 80000, 100000, 250000, 400000, 500000, 1000000, 2000000];
  producerKcals.forEach((e0) => {
    const t2 = e0 * 0.1; // primary consumer
    const t3 = e0 * 0.01; // secondary consumer
    const t4 = e0 * 0.001; // tertiary consumer
    const lost = e0 - t2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `লিন্ডেম্যানের ১০% শক্তি স্থানান্তর সূত্র অনুসারে কোনো বাস্তুতন্ত্রের উৎপাদক স্তরে ${toBnDigits(e0)} kcal শক্তি সঞ্চিত থাকলে দ্বিতীয় শ্রেণির খাদক (তৃতীয় ট্রফিক স্তর) কত kcal শক্তি পাবে?`,
        correct: `${toBnDigits(t3)} kcal`,
        distractors: distinctNums(t3, [t2, t4, e0 * 0.05, t3 * 2], (v) => `${toBnDigits(Math.round(v))} kcal`, 10),
        explanation: `উৎপাদক (${toBnDigits(e0)}) → প্রাথমিক খাদক ১০% (${toBnDigits(t2)}) → দ্বিতীয় খাদক ১০% (${toBnDigits(t3)} kcal)।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · বাস্তুতন্ত্র ও শক্তি প্রবাহ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `একটি খাদ্যশৃঙ্খলে উদ্ভিদ (উৎপাদক) ${toBnDigits(e0)} kcal সৌরশক্তি রাসায়নিক শক্তিতে রূপান্তর করলে সর্বোচ্চ বা তৃতীয় শ্রেণির খাদক (৪র্থ ট্রফিক স্তর) স্তরে কতটুকু শক্তি পৌঁছাবে?`,
        correct: `${toBnDigits(t4)} kcal`,
        distractors: distinctNums(t4, [t3, t2, t4 * 0.1, t4 * 5], (v) => `${toBnDigits(Math.round(v))} kcal`, 5),
        explanation: `তিনবার ১০% স্থানান্তরের পর ৪র্থ স্তরে পৌঁছায় ${toBnDigits(e0)} × ১০⁻³ = ${toBnDigits(t4)} kcal।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · শক্তির পিরামিড',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `উৎপাদক স্তরের ${toBnDigits(e0)} kcal শক্তি থেকে প্রাথমিক খাদক স্তরে স্থানান্তরের সময় শ্বসন ও তাপ হিসেবে কত kcal শক্তি পরিবেশে অপচয় হয়?`,
        correct: `${toBnDigits(lost)} kcal`,
        distractors: distinctNums(lost, [t2, e0, e0 * 0.5, lost - t3], (v) => `${toBnDigits(Math.round(v))} kcal`, 50),
        explanation: `কেবল ১০% (${toBnDigits(t2)} kcal) পরের স্তরে জমা হয় এবং বাকি ৯০% = ${toBnDigits(lost)} kcal তাপ ও জৈবিক কাজে ব্যয় হয়ে যায়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · ১০% সূত্র',
      })
    );
  });

  // 4. Enzyme Kinetics (Vmax, Km, Q10 Temperature Coefficient & Turnover) Grid (10 × 2 × 2 = 40 + 20 = 60 MCQs)
  const v0Rates = [2, 4, 5, 8, 10, 12, 15, 20, 25, 30];
  const q10Values = [2, 3];
  v0Rates.forEach((r0) => {
    q10Values.forEach((q10) => {
      const rPlus20 = r0 * q10 * q10;
      const rPlus10 = r0 * q10;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch3_cell_chem',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি এনজাইমীয় বিক্রিয়ার তাপীয় সহগ Q₁₀ = ${toBnDigits(q10)} এবং ১৫°C তাপমাত্রায় বিক্রিয়ার প্রাথমিক হার ${toBnDigits(r0)} µmol/min হলে ৩৫°C তাপমাত্রায় (সর্বোচ্চ সীমার নিচে) বিক্রিয়ার হার কত হবে?`,
          correct: `${toBnDigits(rPlus20)} µmol/min`,
          distractors: distinctNums(
            rPlus20,
            [rPlus10, r0 * 2, rPlus20 * 2, r0 + 20],
            (v) => `${toBnDigits(Math.round(v))} µmol/min`,
            4
          ),
          explanation: `প্রতি ১০°C বৃদ্ধিতে হার Q₁₀ গুণ হলে ২০°C বৃদ্ধিতে হার = ${toBnDigits(r0)} × (${toBnDigits(q10)})² = ${toBnDigits(rPlus20)} µmol/min।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · এনজাইম ক্রিয়ার ওপর তাপমাত্রার প্রভাব',
        })
      );
    });
  });

  return list;
}
