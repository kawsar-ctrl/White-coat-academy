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

export function buildBio1StructuredAH(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1sah_${String(seq++).padStart(4, '0')}`;

  // 1. Polypeptide Molecular Weight, Peptide Bonds & Water Loss Grid (10 aaCounts × 5 avgMasses × 2 = 100 MCQs)
  const aaCounts = [20, 45, 51, 75, 100, 120, 141, 146, 200, 300];
  const aaMasses = [100, 110, 120, 125, 130];
  aaCounts.forEach((n) => {
    const bonds = n - 1;
    aaMasses.forEach((mAa) => {
      const polyMw = n * mAa - bonds * 18;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch3_cell_chem',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি একক পলিপেপটাইড শৃঙ্খলে ${toBnDigits(n)}টি অ্যামিনো অ্যাসিড (গড় আণবিক ভর ${toBnDigits(mAa)} Da) যুক্ত থাকলে পলিপেপটাইডটির আনুমানিক আণবিক ভর কত Da হবে?`,
          correct: `${toBnDigits(polyMw)} Da`,
          distractors: distinctNums(polyMw, [n * mAa, n * mAa - n * 18, polyMw + 180, polyMw - 180], (v) => `${toBnDigits(Math.round(v))} Da`, 90),
          explanation: `পলিপেপটাইড ভর = (${toBnDigits(n)} × ${toBnDigits(mAa)}) − (${toBnDigits(bonds)} × ১৮) = ${toBnDigits(polyMw)} Da (প্রতি পেপটাইড বন্ধনে ১ অণু H₂O নির্গত হয়)।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রোটিন ও পেপটাইড বন্ধন',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch3_cell_chem',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `গড় ${toBnDigits(mAa)} Da আণবিক ভরবিশিষ্ট ${toBnDigits(n)}টি অ্যামিনো অ্যাসিড নিয়ে গঠিত পলিপেপটাইডে মোট কয়টি পেপটাইড বন্ধন ও কতটি পানির অণু অপসারিত হয়?`,
          correct: `${toBnDigits(bonds)}টি বন্ধন ও ${toBnDigits(bonds)}টি H₂O`,
          distractors: [
            `${toBnDigits(n)}টি বন্ধন ও ${toBnDigits(n)}টি H₂O`,
            `${toBnDigits(bonds - 1)}টি বন্ধন ও ${toBnDigits(n)}টি H₂O`,
            `${toBnDigits(n + 1)}টি বন্ধন ও ${toBnDigits(bonds)}টি H₂O`,
          ],
          explanation: `একটি উন্মুক্ত শৃঙ্খলে nটি অ্যামিনো অ্যাসিডের মাঝে (n − ১) = ${toBnDigits(bonds)}টি পেপটাইড বন্ধন গঠিত হয় এবং সমসংখ্যক H₂O নির্গত হয়।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পলিপেপটাইড সংশ্লেষ',
        })
      );
    });
  });

  // 2. DNA Length, Base Pairs, Mass (660 Da/bp) & Nucleotides Grid (10 lengths × 3 angles = 30 + 60 = 90 MCQs)
  const bpCounts = [100, 250, 500, 1000, 1500, 2000, 3000, 4500, 5000, 10000];
  bpCounts.forEach((bp) => {
    const nt = bp * 2;
    const turns = bp / 10;
    const lenNm = Number((bp * 0.34).toFixed(1));
    const massKda = Number(((bp * 660) / 1000).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(bp)} বেসপেয়ার (bp) বিশিষ্ট একটি B-DNA খণ্ডের মোট আণবিক ভর (গড়ে ১ bp ≈ ৬৬০ Da ধরে) প্রায় কত kDa এবং মোট নিউক্লিওটাইড কতটি?`,
        correct: `${fmtNum(massKda, 1)} kDa ও ${toBnDigits(nt)}টি নিউক্লিওটাইড`,
        distractors: [
          `${fmtNum(massKda / 2, 1)} kDa ও ${toBnDigits(bp)}টি নিউক্লিওটাইড`,
          `${fmtNum(massKda * 2, 1)} kDa ও ${toBnDigits(nt)}টি নিউক্লিওটাইড`,
          `${fmtNum(massKda + 33, 1)} kDa ও ${toBnDigits(nt * 2)}টি নিউক্লিওটাইড`,
        ],
        explanation: `ভর = ${toBnDigits(bp)} × ৬৬০ Da = ${fmtNum(massKda, 1)} kDa এবং দ্বিসূত্রক হওয়ায় মোট নিউক্লিওটাইড = ২ × ${toBnDigits(bp)} = ${toBnDigits(nt)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · DNA আণবিক পরিমাণগত হিসাব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `একটি দ্বিসূত্রক B-DNA খণ্ডে ${toBnDigits(bp)} জোড়া নাইট্রোজেন ক্ষার থাকলে হেলিক্সটিতে মোট পূর্ণ প্যাঁচ (turn) ও দৈর্ঘ্য কত হবে?`,
        correct: `${fmtNum(turns, 1)}টি প্যাঁচ ও ${fmtNum(lenNm, 1)} nm`,
        distractors: [
          `${fmtNum(turns * 2, 1)}টি প্যাঁচ ও ${fmtNum(lenNm, 1)} nm`,
          `${fmtNum(turns, 1)}টি প্যাঁচ ও ${fmtNum(lenNm * 2, 1)} nm`,
          `${fmtNum(turns / 2, 1)}টি প্যাঁচ ও ${fmtNum(lenNm / 2, 1)} nm`,
        ],
        explanation: `প্রতি প্যাঁচে ১০টি বেসপেয়ার ও ৩.৪ nm দৈর্ঘ্য থাকে; তাই প্যাঁচ = ${toBnDigits(bp)}/১০ = ${fmtNum(turns, 1)} ও দৈর্ঘ্য = ${fmtNum(lenNm, 1)} nm।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · ওয়াটসন-ক্রিক মডেল',
      })
    );
  });

  // 3. C3 vs C4 ATP & NADPH Consumption Grid (10 glucose counts × 4 angles = 40 MCQs)
  const hexoses = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
  hexoses.forEach((g) => {
    const c3Atp = g * 18;
    const c4Atp = g * 30;
    const nadph = g * 12;
    const extraAtp = c4Atp - c3Atp;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `সালোকসংশ্লেষণের কেলভিন চক্রে (C₃ উদ্ভিদে) ${toBnDigits(g)} অণু গ্লুকোজ সংশ্লেষ করতে মোট কত অণু ATP ও NADPH+H⁺ ব্যয় হয়?`,
        correct: `${toBnDigits(c3Atp)} ATP ও ${toBnDigits(nadph)} NADPH+H⁺`,
        distractors: [
          `${toBnDigits(c4Atp)} ATP ও ${toBnDigits(nadph)} NADPH+H⁺`,
          `${toBnDigits(nadph)} ATP ও ${toBnDigits(c3Atp)} NADPH+H⁺`,
          `${toBnDigits(c3Atp + 6)} ATP ও ${toBnDigits(nadph + 6)} NADPH+H⁺`,
        ],
        explanation: `১ অণু গ্লুকোজ তৈরিতে C₃ চক্রে ১৮ ATP ও ১২ NADPH+H⁺ লাগে; তাই ${toBnDigits(g)} অণুতে ${toBnDigits(c3Atp)} ATP ও ${toBnDigits(nadph)} NADPH+H⁺ প্রয়োজন।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · কেলভিন চক্র (শক্তি হিসাব)',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `হ্যাচ ও স্ল্যাক চক্রে (C₄ উদ্ভিদ যেমন ভুট্টা বা ইক্ষু) ${toBnDigits(g)} অণু গ্লুকোজ তৈরিতে C₃ উদ্ভিদের তুলনায় অতিরিক্ত কত অণু ATP ব্যয় হয়?`,
        correct: `${toBnDigits(extraAtp)} অণু অতিরিক্ত ATP (মোট ${toBnDigits(c4Atp)})`,
        distractors: [
          `${toBnDigits(c3Atp)} অণু অতিরিক্ত ATP (মোট ${toBnDigits(c4Atp)})`,
          `${toBnDigits(extraAtp / 2)} অণু অতিরিক্ত ATP (মোট ${toBnDigits(c3Atp + extraAtp / 2)})`,
          `${toBnDigits(nadph)} অণু অতিরিক্ত ATP (মোট ${toBnDigits(c4Atp + 12)})`,
        ],
        explanation: `প্রতি CO₂ স্থিরীকরণে C₄ উদ্ভিদে ২টি অতিরিক্ত ATP (১ গ্লুকোজে ১২টি অতিরিক্ত; মোট ৩০ ATP) লাগে। ${toBnDigits(g)} গ্লুকোজে ${toBnDigits(extraAtp)}টি অতিরিক্ত ATP লাগে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · C₃ বনাম C₄ চক্র',
      })
    );
  });

  // 4. Plant Osmotic Pressure π = iMRT Grid (8 molarities × 6 temps × 2 = 96 MCQs)
  const molarities = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5];
  const tempsC = [17, 20, 25, 27, 30, 37];
  molarities.forEach((m) => {
    tempsC.forEach((tc) => {
      const tk = tc + 273;
      const piSucrose = Number((m * 0.0821 * tk).toFixed(2));
      const piNacl = Number((2 * m * 0.0821 * tk).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় ${fmtNum(m, 2)} M সুক্রোজ (অতড়িৎবিশ্লেষ্য, i = ১) দ্রবণের অভিস্রবণিক চাপ (Osmotic Pressure) কত atm হবে?`,
          correct: `${fmtNum(piSucrose, 2)} atm`,
          distractors: distinctNums(piSucrose, [piNacl, Number((piSucrose * 0.5).toFixed(2)), Number((piSucrose * 1.5).toFixed(2)), Number((m * 0.0821 * tc).toFixed(2))], (v) => `${fmtNum(v, 2)} atm`, 1.2),
          explanation: `π = iMRT = ১ × ${fmtNum(m, 2)} × ০.০৮২১ × (${toBnDigits(tc)}+২৭৩) = ${fmtNum(piSucrose, 2)} atm।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · অভিস্রবণ চাপ (ভ্যান্ট হফ সমীকরণ)',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch9_physiology',
          visualLessonId: 'photosynthesis',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(tc)}°C তাপমাত্রায় সম্পূর্ণ বিয়োজিত ${fmtNum(m, 2)} M NaCl দ্রবণের (i = ২) তাত্ত্বিক অভিস্রবণিক চাপ কত atm হবে?`,
          correct: `${fmtNum(piNacl, 2)} atm`,
          distractors: distinctNums(piNacl, [piSucrose, Number((piNacl * 1.5).toFixed(2)), Number((piNacl * 2).toFixed(2)), Number((piNacl - 1.5).toFixed(2))], (v) => `${fmtNum(v, 2)} atm`, 2.0),
          explanation: `NaCl → Na⁺ + Cl⁻ হওয়ায় i = ২; অতএব π = ২ × ${fmtNum(m, 2)} × ০.০৮২১ × ${toBnDigits(tk)} = ${fmtNum(piNacl, 2)} atm।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · অভিস্রবণ ও খনিজ লবণ শোষণ',
        })
      );
    });
  });

  // 5. Mitotic Index (MI = dividing/total × 100%) & Meiotic Reduction Grid (8 div × 6 tot = 48 × 2 = 96 MCQs)
  const divCounts = [12, 18, 24, 30, 36, 45, 60, 75];
  const totCounts = [150, 200, 250, 300, 400, 500];
  divCounts.forEach((div) => {
    totCounts.forEach((tot) => {
      const mi = Number(((div / tot) * 100).toFixed(1));
      const nonDiv = tot - div;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch2_division',
          visualLessonId: 'mitosis_cell',
          hscLevel: '11',
          difficulty: 'medical',
          question: `পেঁয়াজের মূল প্রান্তের স্লাইডে মোট ${toBnDigits(tot)}টি কোষের মধ্যে ${toBnDigits(div)}টি কোষ বিভাজনরত (প্রোফেজ-টেলোফেজ) অবস্থায় দেখা গেলে মাইটোটিক ইনডেক্স (MI) কত শতাংশ?`,
          correct: `${fmtNum(mi, 1)}%`,
          distractors: distinctNums(mi, [Number((mi * 2).toFixed(1)), Number((mi / 2).toFixed(1)), Number((100 - mi).toFixed(1)), Number((mi + 7).toFixed(1))], (v) => `${fmtNum(v, 1)}%`, 3.5),
          explanation: `মাইটোটিক ইনডেক্স (MI) = (বিভাজনরত কোষ / মোট কোষ) × ১০০% = (${toBnDigits(div)} / ${toBnDigits(tot)}) × ১০০% = ${fmtNum(mi, 1)}%।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · মাইটোটিক ইনডেক্স',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'bio_1',
          chapterId: 'bio1_ch2_division',
          visualLessonId: 'mitosis_cell',
          hscLevel: '11',
          difficulty: 'board',
          question: `কোনো ভাজক টিস্যুতে মাইটোটিক ইনডেক্স ${fmtNum(mi, 1)}% এবং মোট পর্যবেক্ষিত কোষ ${toBnDigits(tot)}টি হলে ইন্টারফেজ দশায় অবস্থানরত অবিভাজনশীল কোষ কয়টি?`,
          correct: `${toBnDigits(nonDiv)}টি`,
          distractors: distinctNums(nonDiv, [div, tot - Math.round(div / 2), tot + div, nonDiv - 15], (v) => `${toBnDigits(Math.round(v))}টি`, 12),
          explanation: `বিভাজনরত কোষ = ${toBnDigits(tot)} × ${fmtNum(mi, 1)}% = ${toBnDigits(div)}টি; তাই ইন্টারফেজ কোষ = ${toBnDigits(tot)} − ${toBnDigits(div)} = ${toBnDigits(nonDiv)}টি।`,
          reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · কোষ চক্র ও ইন্টারফেজ',
        })
      );
    });
  });

  // 6. Respiration Pathway Accounting: Glycolysis, Link Reaction, Krebs (10 glucose × 4 = 40 MCQs)
  const respGluc = [1, 2, 3, 4, 5, 6, 8, 10, 12, 20];
  respGluc.forEach((g) => {
    const pyr = g * 2;
    const krebsFadh2 = g * 2;
    const totalNadh = g * 10;
    const totalCo2 = g * 6;
    const linkNadh = g * 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `সবাত শ্বসনে ${toBnDigits(g)} মোল গ্লুকোজ সম্পূর্ণ জারিত হলে গ্লাইকোলাইসিস, অ্যাসিটাইল CoA সৃষ্টি ও ক্রেবস চক্র মিলিয়ে সর্বমোট কত মোল NADH+H⁺ এবং FADH₂ উৎপন্ন হয়?`,
        correct: `${toBnDigits(totalNadh)} NADH+H⁺ ও ${toBnDigits(krebsFadh2)} FADH₂`,
        distractors: [
          `${toBnDigits(g * 8)} NADH+H⁺ ও ${toBnDigits(g * 4)} FADH₂`,
          `${toBnDigits(g * 6)} NADH+H⁺ ও ${toBnDigits(krebsFadh2)} FADH₂`,
          `${toBnDigits(totalNadh + 2)} NADH+H⁺ ও ${toBnDigits(g * 3)} FADH₂`,
        ],
        explanation: `১ মোল গ্লুকোজে ২+২+৬ = ১০ NADH+H⁺ ও ২ FADH₂ উৎপন্ন হয়; তাই ${toBnDigits(g)} মোলে ${toBnDigits(totalNadh)} NADH+H⁺ ও ${toBnDigits(krebsFadh2)} FADH₂ পাওয়া যায়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · সবাত শ্বসনের নিট হিসাব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${toBnDigits(g)} অণু গ্লুকোজ থেকে সৃষ্ট পাইরুভিক অ্যাসিড মাইটোকন্ড্রিয়ায় অ্যাসিটাইল CoA-তে রূপান্তরিত হওয়ার ধাপে কয় অণু CO₂ ও NADH+H⁺ তৈরি হয়?`,
        correct: `${toBnDigits(linkNadh)} CO₂ ও ${toBnDigits(linkNadh)} NADH+H⁺`,
        distractors: [
          `${toBnDigits(totalCo2)} CO₂ ও ${toBnDigits(g * 6)} NADH+H⁺`,
          `${toBnDigits(g)} CO₂ ও ${toBnDigits(g)} NADH+H⁺`,
          `${toBnDigits(g * 4)} CO₂ ও ${toBnDigits(g * 2)} NADH+H⁺`,
        ],
        explanation: `প্রতি গ্লুকোজ থেকে ${toBnDigits(pyr)} অণু পাইরুভিক অ্যাসিড তৈরি হয়ে লিংক বিক্রিয়ায় ${toBnDigits(linkNadh)} CO₂ ও ${toBnDigits(linkNadh)} NADH+H⁺ উৎপন্ন করে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · অ্যাসিটাইল CoA সৃষ্টি',
      })
    );
  });

  // 7. Botanical Enzymes, Pigments, Coenzymes & Molecular Tools Matrix (65 items × 4 angles = 260 MCQs)
  const bioChemTools: {
    name: string;
    ch: Bio1Ch;
    role: string;
    siteOrSource: string;
    specialFact: string;
  }[] = [
    { name: 'RuBisCO (Ribulose-1,5-bisphosphate carboxylase-oxygenase)', ch: 'bio1_ch9_physiology', role: 'কেলভিন চক্রে RuBP-এর সাথে CO₂ যুক্ত করে ৩-ফসফোগ্লিসারেট তৈরি করা', siteOrSource: 'ক্লোরোপ্লাস্টের স্ট্রোমা', specialFact: 'পৃথিবীতে সর্বাধিক পরিমাণে প্রাপ্ত প্রোটিন/এনজাইম (~১৬টি সাব-ইউনিট)' },
    { name: 'PEP কার্বক্সিলেজ (PEPcase)', ch: 'bio1_ch9_physiology', role: 'C₄ উদ্ভিদে বায়ুর CO₂ (HCO₃⁻) গ্রহণ করে অক্সালোঅ্যাসিটিক অ্যাসিড (OAA) তৈরি করা', siteOrSource: 'C₄ পাতার মেসোফিল কোষের সাইটোপ্লাজম', specialFact: 'অক্সিজেনের প্রতি কোনো আসক্তি না থাকায় আলোকশ্বসন ঘটায় না' },
    { name: 'নাইট্রোজিনেজ (Nitrogenase)', ch: 'bio1_ch4_microbe', role: 'বায়ুমণ্ডলীয় নিষ্ক্রিয় N₂-কে বিজারিত করে অ্যামোনিয়ায় (NH₃) রূপান্তর করা', siteOrSource: 'Rhizobium ও Azotobacter-এর রুট নডিউল/কোষ', specialFact: 'Mo-Fe সমৃদ্ধ এনজাইম যা O₂-সংবেদনশীল (লেগহিমোগ্লোবিন দ্বারা সুরক্ষিত)' },
    { name: 'লেগহিমোগ্লোবিন (Leghemoglobin)', ch: 'bio1_ch4_microbe', role: 'অক্সিজেন স্ক্যাভেঞ্জার হিসেবে নাইট্রোজিনেজ এনজাইমকে নিষ্ক্রিয় হওয়া থেকে বাঁচানো', siteOrSource: 'শিমজাতীয় উদ্ভিদের রুট নডিউল (গোলাপি রঙ)', specialFact: 'হিম অংশ Rhizobium ও গ্লোবিন অংশ পোষক উদ্ভিদ তৈরি করে' },
    { name: 'Taq পলিমারেজ (Taq Polymerase)', ch: 'bio1_ch11_biotech', role: 'পিসিআর (PCR)-এর ৭২°C তাপমাত্রায় DNA শৃঙ্খল সম্প্রসারণ করা', siteOrSource: 'Thermus aquaticus নামক তাপসহিষ্ণু ব্যাকটেরিয়া', specialFact: 'উচ্চ তাপে (৯৪°C ডিন্যাচুরেশন) নষ্ট না হয়ে তাপস্থায়ী থাকে' },
    { name: 'EcoRI রেস্ট্রিকশন এন্ডোনিউক্লিয়েজ', ch: 'bio1_ch11_biotech', role: '৫′-GAATTC-৩′ প্যালিনড্রোমিক ক্রমে G ও A-এর মাঝে কেটে স্টিকি প্রান্ত তৈরি করা', siteOrSource: 'Escherichia coli RY13 স্ট্রেইন', specialFact: 'জিন প্রকৌশলে "আণবিক কাঁচি" হিসেবে সর্বাধিক ব্যবহৃত' },
    { name: 'T4 DNA লাইগেজ (DNA Ligase)', ch: 'bio1_ch11_biotech', role: 'ভেক্টর প্লাজমিড ও কাঙ্ক্ষিত DNA খণ্ডের মাঝে ফসফোডাইএস্টার বন্ধন তৈরি করা', siteOrSource: 'T4 ব্যাকটেরিওফাজ', specialFact: '"আণবিক আঠা" (Molecular Glue) নামে পরিচিত যা ATP খরচ করে' },
    { name: 'রিভার্স ট্রান্সক্রিপ্টেজ (Reverse Transcriptase)', ch: 'bio1_ch4_microbe', role: 'একসূত্রক RNA ছাঁচ ব্যবহার করে পরিপূরক DNA (cDNA) সংশ্লেষ করা', siteOrSource: 'HIV-সহ রেট্রোভাইরাস গোষ্ঠী', specialFact: 'ডেভিড বাল্টিমোর ও হাওয়ার্ড টেমিন কর্তৃক আবিষ্কৃত (রিভার্স ট্রান্সক্রিপশন)' },
    { name: 'হেলিকেজ (Helicase)', ch: 'bio1_ch1_cell', role: 'ATP ব্যবহার করে DNA-এর দুই সূত্রকের মধ্যকার হাইড্রোজেন বন্ধন ভেঙে রেপ্লিকেশন ফর্ক তৈরি করা', siteOrSource: 'রেপ্লিকেশন ফর্ক (প্রোক্যারিওট ও ইউক্যারিওট)', specialFact: 'সুপারকয়েলিং চাপ কমাতে এরপর টপোআইসোমারেজ/গাইরেজ কাজ করে' },
    { name: 'প্রাইমেজ (Primase)', ch: 'bio1_ch1_cell', role: 'DNA রেপ্লিকেশন শুরু করার জন্য স্বল্প দৈর্ঘ্যের ৮–১২ নিউক্লিওটাইডের RNA প্রাইমার তৈরি করা', siteOrSource: 'রেপ্লিকেশন ফর্কের প্রাইমোসোম', specialFact: 'DNA পলিমারেজ-III শূন্য থেকে শুরু করতে পারে না বলে এটি অপরিহার্য' },
    { name: 'টেলোমারেজ (Telomerase)', ch: 'bio1_ch1_cell', role: 'ক্রোমোজোমের প্রান্তের টেলোমিয়ার পুনরাবৃত্ত ক্রম বজায় রেখে কোষের অকাল বার্ধক্য রোধ করা', siteOrSource: 'জার্ম কোষ, স্টেম কোষ ও ক্যান্সার কোষ', specialFact: 'এটি নিজস্ব RNA ছাঁচ বহনকারী একটি রাইবোনিউক্লিওপ্রোটিন রিভার্স ট্রান্সক্রিপ্টেজ' },
    { name: 'সেলুলোজ সিন্থেজ (Cellulose Synthase)', ch: 'bio1_ch1_cell', role: 'প্লাজমামেমব্রেনে অবস্থান করে β-(১→৪) গ্লুকোজ শৃঙ্খল বা সেলুলোজ মাইক্রোফাইব্রিল তৈরি করা', siteOrSource: 'উদ্ভিদ কোষঝিল্লির রোজেট কমপ্লেক্স', specialFact: 'গলগি বডি হেমিসেলুলোজ ও পেকটিন জোগায় আর এটি সরাসরি সেলুলোজ দেয়' },
    { name: 'ক্যাটালজ ও পারঅক্সিডেজ', ch: 'bio1_ch1_cell', role: 'বিষাক্ত হাইড্রোজেন পারঅক্সাইড (H₂O₂)-কে ভেঙে পানি ও অক্সিজেনে পরিণত করা', siteOrSource: 'উদ্ভিদ ও প্রাণীর পারঅক্সিসোম অঙ্গাণু', specialFact: 'সবচেয়ে দ্রুত টার্নওভার নম্বরসম্পন্ন এনজাইমের অন্যতম' },
    { name: 'আইসোসাইট্রেট লাইয়েজ ও ম্যালেট সিন্থেজ', ch: 'bio1_ch1_cell', role: 'গ্লাইঅক্সিলেট চক্রের মাধ্যমে সঞ্চিত চর্বিকে (ফ্যাটি অ্যাসিড) শর্করায় রূপান্তর করা', siteOrSource: 'তৈলবীজের অঙ্কুরোদ্গমে গ্লাইঅক্সিসোম', specialFact: 'প্রাণী কোষে গ্লাইঅক্সিসোম অনুপস্থিত বলে চর্বি থেকে নেট গ্লুকোজ হয় না' },
    { name: 'নাইট্রেট রিডাক্টেজ (Nitrate Reductase)', ch: 'bio1_ch9_physiology', role: 'উদ্ভিদে শোষিত NO₃⁻ আয়নকে NO₂⁻ আয়নে বিজারিত করা', siteOrSource: 'পাতা ও মূলের সাইটোসল (মলিবডেনাম নির্ভর)', specialFact: 'ক্লোরিন নয় বরং মলিবডেনাম (Mo) এই এনজাইমের অপরিহার্য কো-ফ্যাক্টর' },
    { name: 'সুক্রেজ / ইনভার্টেজ (Invertase)', ch: 'bio1_ch3_cell_chem', role: 'অবিজারক ডাইস্যাকারাইড সুক্রোজকে ভেঙে সমমোলার গ্লুকোজ ও ফ্রুক্টোজে রূপান্তর করা', siteOrSource: 'ইস্ট (Saccharomyces) ও উদ্ভিদ কোষ', specialFact: 'ডেক্সট্রোরোটেটরি সুক্রোজ থেকে লেভোরোটেটরি ইনভার্ট চিনি তৈরি হয়' },
    { name: 'ডায়াস্টেজ / α-অ্যামাইলেজ', ch: 'bio1_ch3_cell_chem', role: 'অঙ্কুরিত বীজে সঞ্চিত শ্বেতসার (Starch) ভেঙে মল্টোজে পরিণত করা', siteOrSource: 'অঙ্কুরিত যব/ধান বীজের অ্যালেউরন স্তর', specialFact: '১৮৩৩ সালে পেয়েন ও পার্সোজ কর্তৃক আবিষ্কৃত ইতিহাসের প্রথম এনজাইম' },
    { name: 'জাইমেজ এনজাইম কমপ্লেক্স', ch: 'bio1_ch5_algae_fungi', role: 'অবাত গাঁজন প্রক্রিয়ায় গ্লুকোজকে ভেঙে ইথানল ও CO₂ উৎপন্ন করা', siteOrSource: 'Saccharomyces cerevisiae (ইস্ট কোষ)', specialFact: 'এডওয়ার্ড বুখনার এটি পৃথক করে ১৯০৭ সালে রসায়নে নোবেল পান' },
    { name: 'ক্লোরোফিল-a (C₅₅H₇₂O₅N₄Mg)', ch: 'bio1_ch9_physiology', role: 'সালোকসংশ্লেষণের প্রতিক্রিয়া কেন্দ্রে (P₆₈₀ ও P₇₀₀) আলোক শক্তি গ্রহণ ও ইলেকট্রন ত্যাগ করা', siteOrSource: 'থাইলাকয়েড ঝিল্লির গ্রানা', specialFact: 'পোরফাইরিন বলয়ের কেন্দ্রে Mg²⁺ এবং C-3 স্থানে মিথাইল (-CH₃) মূলক থাকে' },
    { name: 'ক্লোরোফিল-b (C₅₅H₇₀O₆N₄Mg)', ch: 'bio1_ch9_physiology', role: 'সহায়ক অ্যান্টেনা রঞ্জক হিসেবে আলো শোষণ করে ক্লোরোফিল-a তে হস্তান্তর করা', siteOrSource: 'সবুজ শৈবাল ও উচ্চতর উদ্ভিদের ক্লোরোপ্লাস্ট', specialFact: 'পোরফাইরিন রিংয়ে -CH₃ এর বদলে -CHO (অ্যালডিহাইড) মূলক থাকে' },
    { name: 'ক্যারোটিনয়েডস (β-ক্যারোটিন ও জ্যান্থোফিল)', ch: 'bio1_ch9_physiology', role: 'নীল-বেগুনি আলো শোষণ এবং অতিরিক্ত শক্তিতে ক্লোরোফিলকে ফটো-অক্সিডেশন থেকে রক্ষা করা', siteOrSource: 'ক্লোরোপ্লাস্ট ও ক্রোমোপ্লাস্ট (গাজর-টমেটো)', specialFact: 'ভিটামিন-A এর পূর্বসূরি β-ক্যারোটিন অক্সিজেনবিহীন হাইড্রোকার্বন (C₄₀H₅₆)' },
    { name: 'ফাইকোএরিথ্রিন ও ফাইকোসায়ানিন', ch: 'bio1_ch5_algae_fungi', role: 'যথাক্রমে লোহিত শৈবালকে লাল ও নীলাভ-সবুজ শৈবালকে নীল বর্ণ দেওয়া প্রোটিনযুক্ত রঞ্জক', siteOrSource: 'Rhodophyta ও Cyanobacteria-র ফাইকোবিলিসোম', specialFact: 'গভীর পানিতে প্রবেশকৃত সবুজ ও নীল আলো শোষণে অত্যন্ত দক্ষ' },
    { name: 'ফাইটোক্রোম (Pr ও Pfr রূপ)', ch: 'bio1_ch9_physiology', role: 'লাল (৬৬০ nm) ও দূর-লাল (৭৩০ nm) আলো সংবেদনের মাধ্যমে ফটোপিরিওডিজম, ফুল ফোটা ও বীজ অঙ্কুরোদগম নিয়ন্ত্রণ করা', siteOrSource: 'উদ্ভিদ পাতা ও ভ্রূণাক্ষ', specialFact: 'Pfr (৭৩০ nm শোষক) হলো জীববৈজ্ঞানিকভাবে সক্রিয় রূপ' },
    { name: 'ক্লোরোফিল-P₆₈₀ (ফটোসিস্টেম-II)', ch: 'bio1_ch9_physiology', role: 'জলের আলোক বিশ্লেষণ (Photolysis) ঘটিয়ে ইলেকট্রন, প্রোটন ও O₂ মুক্ত করা', siteOrSource: 'অ্যাপ্রেসড গ্রানা থাইলাকয়েড অঞ্চল', specialFact: 'Mn²⁺, Ca²⁺ ও Cl⁻ আয়ন OEC কমপ্লেক্সে অপরিহার্য' },
    { name: 'প্লাস্টোকুইনোন (PQ) ও প্লাস্টোসায়ানিন (PC)', ch: 'bio1_ch9_physiology', role: 'PS-II ও PS-I-এর মধ্যে যথাক্রমে প্রোটন-ইলেকট্রন ও কেবল ইলেকট্রন পরিবহন করা', siteOrSource: 'থাইলাকয়েড পর্দা ও লুমেন', specialFact: 'প্লাস্টোসায়ানিনে কপার (Cu) ও ফেরিডক্সিনে আয়রন-সালফার (Fe-S) থাকে' },
    { name: 'অ্যাক্সেনিক ও প্রোটোপ্লাস্ট ফিউশন (PEG)', ch: 'bio1_ch11_biotech', role: 'কোষপ্রাচীরমুক্ত দুটি ভিন্ন উদ্ভিদ প্রোটোপ্লাস্টকে পলিইথিলিন গ্লাইকল (PEG) দিয়ে একীভূত করে সাইব্রিড বা সোমাটিক হাইব্রিড তৈরি করা', siteOrSource: 'উদ্ভিদ টিস্যু কালচার গবেষণাগার', specialFact: 'আলু ও টমেটোর সমন্বয়ে "পম্যাটো" এভাবে সৃষ্টি হয়েছিল' },
    { name: 'অ্যাকুয়াপোরিন (Aquaporin)', ch: 'bio1_ch9_physiology', role: 'কোষঝিল্লি ভেদ করে পানির দ্রুত ও নিয়ন্ত্রিত অভিস্রবণ পরিবহনে চ্যানেল প্রোটিন হিসেবে কাজ করা', siteOrSource: 'টোনোপ্লাস্ট ও প্লাজমামেমব্রেন', specialFact: 'পিটার আগ্রে ২০০৩ সালে এটি আবিষ্কারের জন্য রসায়নে নোবেল পান' },
    { name: 'সুক্রোজ ফসফেট সিন্থেজ ও ক্যালোজ', ch: 'bio1_ch8_tissue', role: 'ফ্লোয়েম পরিবহনের জন্য সুক্রোজ তৈরি এবং শীতকালে সিভ-নলের ছিদ্র সাময়িকভাবে বন্ধ করা', siteOrSource: 'ফ্লোয়েম সিভটিউব ও মেসোফিল', specialFact: 'পাতা থেকে মূলে খাদ্য সুক্রোজ (অবিজারক শর্করা) আকারে পরিবাহিত হয়' },
    { name: 'লাইসোজাইম (Lysozyme)', ch: 'bio1_ch4_microbe', role: 'ব্যাকটেরিয়ার কোষপ্রাচীরের পেপটিডোগ্লাইক্যান স্তরের β-(১→৪) বন্ধন ভেঙে দেওয়া', siteOrSource: 'টি২ ফাজের লেজের পিন, অশ্রু ও লালা', specialFact: 'ফাজ ভাইরাস পোষক E. coli ভেদ করতে এটি ব্যবহার করে' },
    { name: 'অক্সিন (IAA — ইনডোল অ্যাসিটিক অ্যাসিড)', ch: 'bio1_ch9_physiology', role: 'অগ্রস্থ প্রকটতা (Apical dominance), কোষের দৈর্ঘ্য বৃদ্ধি ও কাটিংয়ে অস্থানিক মূল সৃষ্টি করা', siteOrSource: 'কাণ্ড ও মূলের ভাজক শীর্ষ', specialFact: 'ট্রিপটোফ্যান অ্যামিনো অ্যাসিড থেকে সংশ্লেষিত ও ফটোট্রপিজমের মূল নিয়ন্ত্রক' },
    { name: 'জিব্বেরেলিন (GA₃)', ch: 'bio1_ch9_physiology', role: 'বামন উদ্ভিদের পর্বমধ্য দীর্ঘ করা (Bolting), বীজের সুপ্তাবস্থা ভঙ্গ ও বীজবিহীন ফল তৈরি করা', siteOrSource: 'Gibberella fujikuroi ছত্রাক থেকে প্রথম আবিষ্কৃত', specialFact: 'ধানের "বাকানি" বা ফুলিশ সিডলিং রোগের সাথে সম্পর্কিত' },
    { name: 'সাইটোকাইনিন (জিয়াটিন / কাইনেটিন)', ch: 'bio1_ch9_physiology', role: 'কোষ বিভাজন (সাইটোকাইনেসিস) উদ্দীপিত করা ও পাতার বার্ধক্য বিলম্বিত করা (Richmond-Lang প্রভাব)', siteOrSource: 'ভুট্টার দানা, নারকেলের পানি ও মূলের ডগা', specialFact: 'টিস্যু কালচারে অক্সিন:সাইটোকাইনিন অনুপাত উচ্চ হলে মূল ও কম হলে বিটপ হয়' },
    { name: 'অ্যাবসিসিক অ্যাসিড (ABA — স্ট্রেস হরমোন)', ch: 'bio1_ch9_physiology', role: 'খরার সময় পত্ররন্ধ্র দ্রুত বন্ধ করা এবং বীজ ও মুকুলের সুপ্তাবস্থা বজায় রাখা', siteOrSource: 'পরিণত পাতার ক্লোরোপ্লাস্ট', specialFact: 'জিব্বেরেলিন ও অক্সিনের বিপরীতমুখী বৃদ্ধিরোধক হরমোন' },
    { name: 'ইথিলিন (C₂H₄ — গ্যাসীয় হরমোন)', ch: 'bio1_ch9_physiology', role: 'ফলের পরিপক্বতা (Climacteric ripening) ও পত্রমোচন (Abscission) ত্বরান্বিত করা', siteOrSource: 'পাকা ফল ও জরাগ্রস্ত কলা', specialFact: 'প্রাকৃতিকভাবে গ্যাসীয় অবস্থায় থাকা একমাত্র ফাইটোহরমোন' },
    { name: 'ফ্লোরিজেন (FT প্রোটিন)', ch: 'bio1_ch9_physiology', role: 'পুষ্পায়নের সংকেত হিসেবে পাতা থেকে ফ্লোয়েমের মাধ্যমে অগ্রমুকুলে প্রবাহিত হওয়া', siteOrSource: 'পাতার সঙ্গী কোষ (মিখাইল চায়লাখিয়ান প্রস্তাবিত)', specialFact: 'প্রকল্পিত হরমোন যা বর্তমানে Flowering Locus T প্রোটিন হিসেবে স্বীকৃত' },
    { name: 'কাইনিন ও জ্যাসমোনিক অ্যাসিড / স্যালিসাইলিক অ্যাসিড', ch: 'bio1_ch12_environment', role: 'তৃণভোজী পোকা বা রোগজীবাণুর আক্রমণে উদ্ভিদের সিস্টেমিক অ্যাকোয়ার্ড রেজিস্ট্যান্স (SAR) সৃষ্টি করা', siteOrSource: 'আক্রান্ত উদ্ভিদ দেহকোষ', specialFact: 'উদ্ভিদের প্রতিরক্ষামূলক সংকেত অণু (অ্যাসপিরিনের মূল উৎস উইলো গাছের স্যালিসিন)' },
    { name: 'পেকটিনেজ ও সেলুলেজ', ch: 'bio1_ch11_biotech', role: 'উদ্ভিদ কোষের মধ্যপর্দা ও কোষপ্রাচীর দ্রবীভূত করে প্রোটোপ্লাস্ট বিচ্ছিন্ন করা', siteOrSource: 'ছত্রাক (Aspergillus / Trichoderma)', specialFact: 'ফল ও রস শিল্পে জুস স্বচ্ছকরণেও ব্যাপক ব্যবহৃত' },
    { name: 'ক্যাস্পারিয়ান স্ট্রিপ (সুবেরিন ও লিগনিন)', ch: 'bio1_ch8_tissue', role: 'অন্তঃত্বকের কোষে অ্যাসোপ্লাস্ট পথ রুদ্ধ করে পানি ও খনিজ আয়নকে সিমপ্লাস্ট পথে কোষঝিল্লি ভেদ করতে বাধ্য করা', siteOrSource: 'মূলের এন্ডোডার্মিস স্তর', specialFact: 'যার ফলে বিষাক্ত বা অনাকাঙ্ক্ষিত পদার্থ জাইলেমে ঢুকতে পারে না' },
    { name: 'সায়ানোব্যাকটেরিয়ার হেটারোসিস্ট', ch: 'bio1_ch5_algae_fungi', role: 'পুরু প্রাচীরবিশিষ্ট ও PS-II বিহীন অক্সিজেনমুক্ত কোষ যেখানে নাইট্রোজেন সংবদ্ধ হয়', siteOrSource: 'Nostoc ও Anabaena সূত্রক', specialFact: 'Azolla পানা ও Cycas-এর কোরালয়েড মূলের সাথে মিথোজীবিতায় থাকে' },
    { name: 'স্পোরোপোলেনিন (Sporopollenin)', ch: 'bio1_ch10_reproduction', role: 'পরাগরেণুর এক্সাইন আবরণ ও মস-ফার্নের স্পোরকে রাসায়নিক ও তাপীয় ক্ষয় থেকে সুরক্ষা দেওয়া', siteOrSource: 'পরাগরেণুর বহিস্ত্বক (Exine)', specialFact: 'জৈবজগতের অন্যতম সর্বাধিক প্রতিরোধী জৈব পলিমার (যা জীবাশ্মে অক্ষত থাকে)' },
    { name: 'হিমোসায়ানিন বনাম ক্যালসিয়াম পেকটেট', ch: 'bio1_ch1_cell', role: 'পাশাপাশি দুটি উদ্ভিদ কোষকে শক্তভাবে জোড়া লাগিয়ে মধ্যপর্দা (Middle Lamella) গঠন করা', siteOrSource: 'কোষপ্রাচীরের মধ্যপর্দা', specialFact: 'ফল পাকলে পেকটিনেজ এনজাইম এটি ভেঙে দেয় বলে ফল নরম হয়' },
    { name: 'অ্যামাইলোজ বনাম অ্যামাইলোপেকটিন', ch: 'bio1_ch3_cell_chem', role: 'যথাক্রমে সরলরৈখিক α-(১→৪) এবং শাখান্বিত α-(১→৪) ও α-(১→৬) গ্লুকোজ শৃঙ্খল দ্বারা শ্বেতসার তৈরি করা', siteOrSource: 'আলু, চাল ও গমের অ্যামাইলোপ্লাস্ট', specialFact: 'আয়োডিন দ্রবণে অ্যামাইলোজ গাঢ় নীল ও অ্যামাইলোপেকটিন লালচে-বেগুনি রঙ দেয়' },
    { name: 'সেলুলোজ বনাম গ্লাইকোজেন', ch: 'bio1_ch3_cell_chem', role: 'β-D-গ্লুকোজের অশাখান্বিত গাঠনিক পলিমার বনাম α-D-গ্লুকোজের অতি-শাখান্বিত সঞ্চিত পলিমার', siteOrSource: 'উদ্ভিদ কোষপ্রাচীর বনাম ছত্রাক ও প্রাণী যকৃৎ', specialFact: 'সেলুলোজ পৃথিবীর সর্বাধিক পরিমাণে প্রাপ্ত জৈব পলিমার' },
    { name: 'টক্সিন "রিভিন", "রিকিন" ও অ্যালকালয়েড ভিনক্রিস্টিন', ch: 'bio1_ch7_angiosperm', role: 'নয়নতারা (Catharanthus roseus) থেকে প্রাপ্ত ক্যান্সার ও লিউকেমিয়া প্রতিরোধী উপক্ষার', siteOrSource: 'ভেষজ আবৃতবীজী উদ্ভিদ', specialFact: 'উদ্ভিদের সেকেন্ডারি মেটাবোলাইট থেকে গুরুত্বপূর্ণ আধুনিক ঔষধ তৈরি হয়' },
    { name: 'রাইবোজাইম (Ribozyme)', ch: 'bio1_ch3_cell_chem', role: 'প্রোটিন না হয়েও RNA অণু হিসেবে অনুঘটক বা এনজাইমের মতো পেপটাইড বন্ধন বা স্প্লাইসিং করা', siteOrSource: 'রাইবোজোমের ২৩S/২৮S rRNA ও স্প্লাইসিওসোম', specialFact: 'টমাস চেক ও সিডনি অল্টম্যান আবিষ্কার করেন (সকল এনজাইম প্রোটিন—ধারণার ব্যতিক্রম)' },
  ];
  const btRoles = bioChemTools.map((b) => b.role);
  const btSites = bioChemTools.map((b) => b.siteOrSource);
  const btFacts = bioChemTools.map((b) => b.specialFact);
  const btNames = bioChemTools.map((b) => b.name);
  bioChemTools.forEach((b, idx) => {
    const vl = b.ch === 'bio1_ch1_cell' || b.ch === 'bio1_ch4_microbe' || b.ch === 'bio1_ch11_biotech' ? 'mitosis_cell' : 'photosynthesis';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `উদ্ভিদ কোষ ও শারীরতত্ত্বে "${b.name}"-এর প্রধান জৈবিক ভূমিকা কোনটি?`,
        correct: b.role,
        distractors: pickPool(b.role, btRoles, idx + 2),
        explanation: `${b.name}-এর কাজ হলো ${b.role}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${b.name}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `জৈব-রাসায়নিক উপাদান বা এনজাইম "${b.name}" প্রধানত কোথায় পাওয়া যায় বা কোন উৎস থেকে সংগৃহীত হয়?`,
        correct: b.siteOrSource,
        distractors: pickPool(b.siteOrSource, btSites, idx + 4),
        explanation: `${b.name}-এর অবস্থান বা উৎস: ${b.siteOrSource}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · অবস্থান ও উৎস`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `ভর্তি পরীক্ষায় আলোচিত "${b.name}" প্রসঙ্গে কোন বিশেষ তথ্যটি যথার্থ?`,
        correct: b.specialFact,
        distractors: pickPool(b.specialFact, btFacts, idx + 6),
        explanation: `${b.name}: ${b.specialFact}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · বিশেষ বৈশিষ্ট্য`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: b.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${b.role}" এবং "${b.specialFact}" — এই দুটি বৈশিষ্ট্য কোন জৈবিক উপাদানের পরিচয় দেয়?`,
        correct: b.name,
        distractors: pickPool(b.name, btNames, idx + 8),
        explanation: `বর্ণিত বৈশিষ্ট্যগুলো ${b.name}-এর নির্দেশক।`,
        reference: `জীববিজ্ঞান ১ম পত্র · সমন্বিত শনাক্তকরণ`,
      })
    );
  });

  // 8. Angiosperm Plant Families, Floral Characteristics & Economic Botany Matrix (45 items × 4 angles = 180 MCQs)
  const plantFamilies: {
    plant: string;
    sciName: string;
    family: string;
    morphology: string;
    useOrFeature: string;
  }[] = [
    { plant: 'ধান (Rice)', sciName: 'Oryza sativa', family: 'Poaceae (Gramineae)', morphology: 'স্পাইকলেট পুষ্পবিন্যাস, লিগিউলযুক্ত পাতা, পালকসদৃশ গর্ভমুণ্ড ও সর্বমুখ পরাগধানী', useOrFeature: 'ফল ক্যারিঅপসিস (Caryopsis); গ্লাইসেমিক শস্যভাণ্ডার ও ১নং খাদ্যশস্য' },
    { plant: 'গম (Wheat)', sciName: 'Triticum aestivum', family: 'Poaceae (Gramineae)', morphology: 'ফাঁপা সন্ধিময় কাণ্ড (Culm), সমান্তরাল শিরাবিন্যাস ও দুই লডিকিউলবিশিষ্ট পুষ্প', useOrFeature: 'হেক্সাপ্লয়েড (২n = ৪২) প্রজাতি যাতে গ্লুটেন প্রোটিন থাকে' },
    { plant: 'ভুট্টা (Maize)', sciName: 'Zea mays', family: 'Poaceae (Gramineae)', morphology: 'সহবাসী একলিঙ্গিক পুষ্প (শীর্ষে ট্যাসেল পুং ও কক্ষে কোব স্ত্রী), ক্রেঞ্জ অ্যানাটমিযুক্ত C₄ উদ্ভিদ', useOrFeature: '২n = ২০; জাম্পিং জিন (ট্রান্সপোজন) আবিষ্কারের মডেল উদ্ভিদ' },
    { plant: 'আখ / ইক্ষু (Sugarcane)', sciName: 'Saccharum officinarum', family: 'Poaceae (Gramineae)', morphology: 'নিরেট পর্ব-পর্বমধ্যযুক্ত শক্ত কাণ্ড ও C₄ সালোকসংশ্লেষণ পথ', useOrFeature: 'কাণ্ডে প্রচুর সুক্রোজ সঞ্চিত থাকে (চিনি ও ইথানল শিল্পের কাঁচামাল)' },
    { plant: 'জবা (China Rose)', sciName: 'Hibiscus rosa-sinensis', family: 'Malvaceae', morphology: 'মুক্তপার্শ্বীয় উপপত্র, উপবৃত্তি ৫–৭টি, একগুচ্ছ (Monadelphous) পুংকেশর নালিকা ও বৃক্কাকার পরাগধানী', useOrFeature: 'কণ্টকময় পরাগরেণু, অক্ষীয় অমরাবিন্যাস ও মিউসিলেজ সমৃদ্ধ কোষ' },
    { plant: 'ঢেঁড়শ (Okra)', sciName: 'Abelmoschus esculentus', family: 'Malvaceae', morphology: 'পাঁচটি যুক্তপাপড়ি নয়—মুক্ত দলমণ্ডল, করতলাকার খণ্ডিত পাতা ও পঞ্চ-প্রকোষ্ঠী ক্যাপসুল ফল', useOrFeature: 'আঁশ ও আয়োডিন-পেকটিনসমৃদ্ধ সবজি; পরাগধানী একপ্রকোষ্ঠী' },
    { plant: 'কার্পাস তুলা (Cotton)', sciName: 'Gossypium herbaceum', family: 'Malvaceae', morphology: 'তিনটি বড় উপবৃত্তিযুক্ত ও একগুচ্ছ পুংকেশরীয় হলদে-সাদা ফুল', useOrFeature: 'বীজত্বকের বহিস্ত্বক থেকে নির্গত সেলুলোজ আঁশ (Surface fiber) বিশ্বে শ্রেষ্ঠ বস্ত্রতন্তু' },
    { plant: 'কেনাফ ও মেস্তা', sciName: 'Hibiscus cannabinus', family: 'Malvaceae', morphology: 'উপবৃত্তি ও তারকা-সদৃশ রোমযুক্ত দীর্ঘ কাণ্ড', useOrFeature: 'কাণ্ডের সেকেন্ডারি ফ্লোয়েম বা বাস্ট ফাইবার কাগজ ও বস্তা শিল্পে ব্যবহৃত' },
    { plant: 'বাঁশ (Bamboo)', sciName: 'Bambusa tulda', family: 'Poaceae (Gramineae)', morphology: 'কাষ্ঠল বহুবর্ষজীবী ফাঁপা সন্ধি-পর্বমধ্যযুক্ত বৃক্ষবৎ ঘাস', useOrFeature: 'সর্বাধিক দ্রুত বর্ধনশীল উদ্ভিদ যা কয়েক দশক পর একবার ফুল দিয়ে মরে যায় (Monocarpic)' },
    { plant: 'দূর্বাঘাস (Bermuda Grass)', sciName: 'Cynodon dactylon', family: 'Poaceae (Gramineae)', morphology: 'ভূ-শায়িত ধাবক (Runner) কাণ্ড ও আঙুলের মতো প্রসারিত স্পাইক মঞ্জরী', useOrFeature: 'রক্তপাত বন্ধকারী ভেষজ গুণ ও মাটি ক্ষয়রোধক ঘাস' },
    { plant: 'গোলআলু (Potato)', sciName: 'Solanum tuberosum', family: 'Solanaceae', morphology: 'ভূ-নিম্নস্থ রূপান্তরিত কাণ্ড বা স্ফীত কন্দ (Tuber) যাতে "চোখ" (কাক্ষিক মুকুল) থাকে', useOrFeature: '২n = ৪৮; টিস্যু কালচারে ভাইরামুক্ত চারা উৎপাদনের সর্বাধিক সফল ফসল' },
    { plant: 'বেগুন (Brinjal)', sciName: 'Solanum melongena', family: 'Solanaceae', morphology: 'স্থায়ী বৃতিযুক্ত বেগুনি দলমণ্ডল ও ছিদ্র দিয়ে পরাগায়নশীল (Poricidal) পুংকেশর', useOrFeature: 'জিন প্রকৌশলের মাধ্যমে Cry1Ac জিন যুক্ত করে পোকা-প্রতিরোধী "বিটি বেগুন" উদ্ভাবিত' },
    { plant: 'টমেটো (Tomato)', sciName: 'Solanum lycopersicum', family: 'Solanaceae', morphology: 'অক্ষীয় ও স্ফীত অমরাবিন্যাস (Axile placentation) এবং রসালো বেরি (Berry) ফল', useOrFeature: 'লাইকোপিন রঞ্জক (অ্যান্টি-অক্সিডেন্ট) সমৃদ্ধ ও Flavr Savr প্রথম বাণিজ্যিক GM খাদ্য' },
    { plant: 'ধুতুরা (Datura)', sciName: 'Datura metel', family: 'Solanaceae', morphology: 'ফানেল বা শঙ্খাকার যুক্তদলমণ্ডল ও কণ্টকময় ক্যাপসুল ফল', useOrFeature: 'অ্যাট্রোপিন ও স্কোপোলামিন উপক্ষার সমৃদ্ধ যা হাঁপানি ও চক্ষু চিকিৎসায় লাগে' },
    { plant: 'মরিচ (Chilli)', sciName: 'Capsicum frutescens', family: 'Solanaceae', morphology: 'সাদা পাঁচ-পাপড়িযুক্ত ফুল ও খোসা-রসালো পড (Berry) ফল', useOrFeature: 'ঝালের কারণ ক্যাপসাইসিন (Capsaicin) উপক্ষার ও ভিটামিন C' },
    { plant: 'মটরশুঁটি (Pea)', sciName: 'Pisum sativum', family: 'Fabaceae (Papilionoideae)', morphology: 'প্রজাপতিসদৃশ (Papilionaceous) দলমণ্ডল (ভেক্সিলাম, উইংস, কিল) ও দ্বিগুচ্ছ (9)+1 পুংকেশর', useOrFeature: 'মেন্ডেলের বংশগতিবিদ্যার পরীক্ষাধীন প্রধান উদ্ভিদ; ফল লিগিউম বা শিম' },
    { plant: 'মসুর ডাল (Lentil)', sciName: 'Lens culinaris', family: 'Fabaceae (Papilionoideae)', morphology: 'সচূড় পক্ষল যৌগিক পাতা ও শিকড়ে নাইট্রোজেন সংবন্ধনকারী রুট নডিউল', useOrFeature: 'উদ্ভিজ্জ প্রোটিন (প্রায় ২৫%) ও আয়রন সমৃদ্ধ প্রধান ডাল জাতীয় শস্য' },
    { plant: 'সয়াবিন (Soybean)', sciName: 'Glycine max', family: 'Fabaceae (Papilionoideae)', morphology: 'ত্রিফলক পাতা ও রোমশ শিম ফল', useOrFeature: 'প্রায় ৪০% প্রোটিন ও ২০% তেল বিশিষ্ট বিশ্বসেরা তেল-প্রোটিন শস্য' },
    { plant: 'সরিষা (Mustard)', sciName: 'Brassica napus', family: 'Brassicaceae (Cruciferae)', morphology: 'ক্রুশাকার (চার পাপড়ি) দলমণ্ডল ও টেট্রাডায়নামাস (৪টি লম্বা + ২টি খাটো) পুংকেশর', useOrFeature: 'সিলিকুয়া (Siliqua) নামক বিশেষ শুষ্ক ফল ও প্যারাইটাল অমরাবিন্যাস (রেপলাম সহ)' },
    { plant: 'মুলা (Radish)', sciName: 'Raphanus sativus', family: 'Brassicaceae (Cruciferae)', morphology: 'ফিউজিফর্ম রূপান্তরিত প্রধান মূল ও চার পাপড়ির ক্রুসিফর্ম ফুল', useOrFeature: 'জর্জ কার্পেচেঙ্কো র‍্যাফানোব্রাসিকা (Raphanobrassica) আন্তঃগণ সংকর তৈরি করেন' },
    { plant: 'সূর্যমুখী (Sunflower)', sciName: 'Helianthus annuus', family: 'Asteraceae (Compositae)', morphology: 'মঞ্জরি ক্যাপিচুলাম (রশ্মি ও চাকতি পুষ্পক), প্যাপাস রোম ও সিপসেলা ফল', useOrFeature: 'উন্নত পলি-অসম্পৃক্ত লিনোলিক অ্যাসিডসমৃদ্ধ স্বাস্থ্যকর ভোজ্যতেল উৎস' },
    { plant: 'গাঁদা (Marigold)', sciName: 'Tagetes erecta', family: 'Asteraceae (Compositae)', morphology: 'যুক্তপরাগধানী (Syngenesious) পুংকেশর ও ক্যাপিচুলাম মঞ্জরী', useOrFeature: 'লুটেইন রঞ্জক ও ক্ষত-নিরাময়কারী ভেষজ গুণযুক্ত আলঙ্কারিক উদ্ভিদ' },
    { plant: 'পেঁয়াজ (Onion)', sciName: 'Allium cepa', family: 'Liliaceae / Amaryllidaceae', morphology: 'ভূ-নিম্নস্থ কন্দ (Bulb), অণুপ্রস্থ মাংসল শল্কপত্র ও আম্বেল পুষ্পমঞ্জরী', useOrFeature: 'অ্যালাইল প্রোপাইল ডাইসালফাইডের কারণে ঝাঁঝ ও কোষ বিভাজন পর্যবেক্ষণের আদর্শ মূল' },
    { plant: 'ঘৃতকুমারী (Aloe Vera)', sciName: 'Aloe vera', family: 'Asphodelaceae / Liliaceae', morphology: 'মাংসল জেরোফাইটিক রসালো পাতা ও CAM (Crassulacean Acid Metabolism) সালোকসংশ্লেষণ', useOrFeature: 'ত্বক-বার্ন চিকিৎসা ও জেলের অ্যালোইন উপাদানের জন্য প্রসিদ্ধ' },
    { plant: 'শাপলা (White Water Lily)', sciName: 'Nymphaea nouchali', family: 'Nymphaeaceae', morphology: 'বায়ুকুঠুরিযুক্ত (Aerenchyma) স্পঞ্জি বৃন্ত ও অসংখ্য ক্রমাগত দলমণ্ডল-পুংকেশর', useOrFeature: 'বাংলাদেশের জাতীয় ফুল; হাইড্রোফাইট ভাসমান জলজ উদ্ভিদ' },
    { plant: 'সুন্দরী (Sundari)', sciName: 'Heritiera fomes', family: 'Malvaceae (Sterculiaceae)', morphology: 'শ্বাসমূল (Pneumatophore) ও ঠেসমূল এবং জরায়ুজ অঙ্কুরোদগম (Vivipary) প্রবণতা', useOrFeature: 'সুন্দরবনের প্রধান ম্যানগ্রোভ বৃক্ষ যা থেকে সুন্দরবনের নামকরণ' },
    { plant: 'কেওড়া ও গরান', sciName: 'Sonneratia apetala', family: 'Lythraceae / Rhizophoraceae', morphology: 'লোনাপানির কর্দমাক্ত মাটিতে ঊর্ধ্বমুখী নিউম্যাটোফোর বা শ্বাসমূল', useOrFeature: 'সুন্দরবন উপকূলে হরিণের প্রধান খাদ্য ও শক্তিশালী জ্বালানি-খুঁটি কাঠ' },
    { plant: 'আম (Mango)', sciName: 'Mangifera indica', family: 'Anacardiaceae', morphology: 'বহুভ্রূণতা (Polyembryony) ও রসালো মধ্যত্বকবিশিষ্ট ড্রুপ (Drupe) ফল', useOrFeature: 'বাংলাদেশের জাতীয় বৃক্ষ; ভিটামিন-A ও ক্যারোটিন সমৃদ্ধ' },
    { plant: 'কাঁঠাল (Jackfruit)', sciName: 'Artocarpus heterophyllus', family: 'Moraceae', morphology: 'সরোসিস (Sorosis) নামক যৌগিক ফল যেখানে পুষ্পপুট রসালো ভোজ্য কোষে রূপান্তরিত হয়', useOrFeature: 'বাংলাদেশের জাতীয় ফল ও বিশ্বের বৃহত্তম বৃক্ষ-উৎপন্ন যৌগিক ফল' },
    { plant: 'নারিকেল (Coconut)', sciName: 'Cocos nucifera', family: 'Arecaceae (Palmae)', morphology: 'অশাখ কাণ্ড, পক্ষল বৃহৎ পাতা ও তন্তুময় মেসোকার্পযুক্ত ড্রুপ ফল', useOrFeature: 'কোকোনাট মিল্ক মুক্ত নিউক্লিয়ার তরল শস্য (Liquid Endosperm) ও সাইটোকাইনিন উৎস' },
    { plant: 'কলা (Banana)', sciName: 'Musa sapientum', family: 'Musaceae', morphology: 'পত্রখোল জড়িয়ে তৈরি ছদ্মকাণ্ড (Pseudostem) ও স্প্যাডিক্স পুষ্পমঞ্জরী', useOrFeature: 'ট্রিপ্লয়েড (3n) ও পার্থেনোকার্পিক বীজবিহীন বেরি ফল' },
    { plant: 'পাট (White & Tossa Jute)', sciName: 'Corchorus capsularis / olitorius', family: 'Malvaceae (Tiliaceae)', morphology: 'ক্যাপসুলারিস গোলাকার তিতো ও অলিটোরিয়াস লম্বাটে মিঠা পাটের ফল দেয়', useOrFeature: 'বাংলাদেশের সোনালি আঁশ; ২০১০ সালে ড. মাকসুদুল আলমের নেতৃত্বে জিনোম উন্মোচিত' },
    { plant: 'চা (Tea)', sciName: 'Camellia sinensis', family: 'Theaceae', morphology: 'অ্যাসিডিক পাহাড়ি ঢালে জন্ম নেওয়া চিরহরিৎ গুল্ম ও স্ক্লেরাইডযুক্ত চর্মবৎ পাতা', useOrFeature: 'ক্যাফেইন, থিয়োফাইলিন ও পলিফেনল (ক্যাটেচিন) অ্যান্টি-অক্সিডেন্ট সমৃদ্ধ পানীয়' },
    { plant: 'রাবার (Rubber Tree)', sciName: 'Hevea brasiliensis', family: 'Euphorbiaceae', morphology: 'ল্যাটিসিফার নালিকোষ (Laticifers) যা পলি-আইসোপ্রিন দুধসাদা ল্যাটেক্স ক্ষরণ করে', useOrFeature: 'প্রাকৃতিক রাবারের প্রধান উৎস (সালফার দিয়ে ভলকানাইজেশন করা হয়)' },
    { plant: 'তুলসী (Holy Basil)', sciName: 'Ocimum tenuiflorum', family: 'Lamiaceae', morphology: 'চতুষ্কোণ কাণ্ড, প্রতিমুখ-আবর্ত পাতা ও ভার্টিসিলাস্টার মঞ্জরী', useOrFeature: 'ইউজেনল (Eugenol) ও উরসোলিক অ্যাসিড সমৃদ্ধ সর্দি-কাশি উপশমকারী ভেষজ' },
    { plant: 'অর্জুন (Arjuna)', sciName: 'Terminalia arjuna', family: 'Combretaceae', morphology: 'পাঁচটি পক্ষযুক্ত ফল ও মসৃণ ধূসর-সাদা বাকল', useOrFeature: 'হৃদ্‌রোগ ও রক্তচাপ নিয়ন্ত্রণে ব্যবহৃত আয়ুর্বেদিক প্রধান ছাল' },
    { plant: 'সর্পগন্ধা (Snakeroot)', sciName: 'Rauvolfia serpentina', family: 'Apocynaceae', morphology: 'চক্রাকার-আবর্ত পাতা ও লালচে ফুলের চূড়াযুক্ত গুচ্ছ', useOrFeature: 'মূলের "রেসারপিন" (Reserpine) উপক্ষার উচ্চ রক্তচাপ ও মানসিক রোগের ওষুধে লাগে' },
    { plant: 'নিম (Neem)', sciName: 'Azadirachta indica', family: 'Meliaceae', morphology: 'অচূড় পক্ষল যৌগিক পাতা ও সবুজাভ-হলুদ ড্রুপ ফল', useOrFeature: 'অ্যাজাডিরাকটিন ও নিম্বিন জীবাণুনাশক, ছত্রাকনাশক ও জৈব-কীটনাশক' },
    { plant: 'সিংকোনা (Cinchona)', sciName: 'Cinchona officinalis', family: 'Rubiaceae', morphology: 'আন্তঃবৃন্তিক উপপত্রযুক্ত চিরহরিৎ পাহাড়ি বৃক্ষ', useOrFeature: 'বাকল থেকে ম্যালেরিয়ার ঐতিহাসিক ঔষধ "কুইনাইন" (Quinine) আহরিত হয়' },
    { plant: 'কুমড়া / লাউ (Gourd)', sciName: 'Cucurbita maxima', family: 'Cucurbitaceae', morphology: 'বাইকোল্যাটেরাল ভাস্কুলার বান্ডল, আকর্ষীযুক্ত লতানো কাণ্ড ও সিন্যান্ড্রাস পুংকেশর', useOrFeature: 'প্যারাইটাল অমরাবিন্যাস (ফল পেপো / Pepo ধরনের)' },
    { plant: 'পেঁপে (Papaya)', sciName: 'Carica papaya', family: 'Caricaceae', morphology: 'ভিন্নবাসী (Dioecious) বা উভলিঙ্গ বৃক্ষ এবং পাতায় প্যাপেইন প্রোটিয়েজ এনজাইম', useOrFeature: 'ডেঙ্গুতে প্লেটলেট রক্ষায় পাতার নির্যাস ও হজমসহায়ক প্যাপেইনের উৎস' },
    { plant: 'বট (Banyan Tree)', sciName: 'Ficus benghalensis', family: 'Moraceae', morphology: 'কাণ্ড থেকে স্তম্ভমূল (Prop roots) ও হাইপ্যান্থোডিয়াম (ডুমুর) মঞ্জরী', useOrFeature: 'ব্লাস্টোফাগা (Blastophaga) বোলতার মাধ্যমে বিশেষ পরাগায়ন ও সাইকোনাস ফল' },
    { plant: 'রক্তচন্দন / মেহগনি', sciName: 'Swietenia mahagoni', family: 'Meliaceae', morphology: 'পক্ষল পাতা ও কাষ্ঠল ৫-ভালভ ক্যাপসুল ফল যাতে পক্ষল বীজ থাকে', useOrFeature: 'বাংলাদেশের অন্যতম মূল্যবান ও টেকসই আসবাবপত্রের কাঠ' },
    { plant: 'লজ্জাবতী (Touch-me-not)', sciName: 'Mimosa pudica', family: 'Fabaceae (Mimosoideae)', morphology: 'পালভিনাসের টারগার চাপ পরিবর্তনে সিসমোন্যাষ্টি (স্পর্শকাতর চলন) প্রদর্শনকারী পাতা', useOrFeature: 'পটাসিয়াম আয়ন ও পানির দ্রুত বহির্গমন উদ্ভিদের দ্রুত নত হওয়ার কারণ' },
    { plant: 'গাজর (Carrot)', sciName: 'Daucus carota', family: 'Apiaceae (Umbelliferae)', morphology: 'শঙ্কু আকৃতির সঞ্চিত প্রধান মূল ও যৌগিক আম্বেল পুষ্পমঞ্জরী', useOrFeature: 'টিস্যু কালচারের স্টুয়ার্ডের টোটিপোটেন্সি পরীক্ষার প্রথম সফল উদ্ভিদ ও প্রো-ভিটামিন A উৎস' },
  ];
  const pfSci = plantFamilies.map((p) => p.sciName);
  const pfFam = plantFamilies.map((p) => p.family);
  const pfMorph = plantFamilies.map((p) => p.morphology);
  const pfUse = plantFamilies.map((p) => p.useOrFeature);
  plantFamilies.forEach((p, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `বাংলাদেশ ও মেডিকেল ভর্তি পরীক্ষার উদ্ভিদতত্ত্ব অনুযায়ী "${p.plant}"-এর সঠিক বৈজ্ঞানিক নাম কোনটি?`,
        correct: p.sciName,
        distractors: pickPool(p.sciName, pfSci, idx + 3),
        explanation: `${p.plant}-এর বৈজ্ঞানিক নাম ${p.sciName} (গোত্র: ${p.family})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · আবৃতবীজী উদ্ভিদের শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${p.plant}" (${p.sciName}) নিচের কোন আবৃতবীজী উদ্ভিদ গোত্রের অন্তর্ভুক্ত?`,
        correct: p.family,
        distractors: pickPool(p.family, pfFam, idx + 5),
        explanation: `${p.plant} হলো ${p.family} গোত্রের উদ্ভিদ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · উদ্ভিদ গোত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `অঙ্গসংস্থানিক দিক থেকে "${p.plant}" (${p.family})-এর শনাক্তকারী প্রধান বৈশিষ্ট্য কোনটি?`,
        correct: p.morphology,
        distractors: pickPool(p.morphology, pfMorph, idx + 7),
        explanation: `${p.plant}-এর শনাক্তকারী বৈশিষ্ট্য: ${p.morphology}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · অঙ্গসংস্থান',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `অর্থনৈতিক ও বৈজ্ঞানিক গুরুত্ব অনুযায়ী "${p.plant}" সম্পর্কে কোন তথ্যটি সঠিক?`,
        correct: p.useOrFeature,
        distractors: pickPool(p.useOrFeature, pfUse, idx + 9),
        explanation: `${p.plant}: ${p.useOrFeature}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · অর্থনৈতিক উদ্ভিদবিজ্ঞান',
      })
    );
  });

  return list;
}
