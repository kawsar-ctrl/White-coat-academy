import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function distinctNumericOpts(
  correctVal: number,
  candidates: number[],
  format: (n: number) => string,
  stepFallback = 4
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

function distinctStringOpts(correctVal: string, pool: string[], seedIdx: number): string[] {
  const seen = new Set<string>([correctVal]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const item = pool[(seedIdx * 3 + i) % pool.length];
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

export function buildBio2StructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio2_ad_${String(seq++).padStart(4, '0')}`;

  // 1. ABO + Rh Compatibility Matrix (8 groups × donor/recipient check = 64 MCQs)
  const bloodGroups = [
    { name: 'O⁻', antigen: 'কোনো A, B বা Rh (D) অ্যান্টিজেন নেই', antibody: 'প্লাজমায় Anti-A ও Anti-B (এবং সংস্পর্শে Anti-D)', canDonate: ['O⁻', 'O⁺', 'A⁻', 'A⁺', 'B⁻', 'B⁺', 'AB⁻', 'AB⁺'], canReceive: ['O⁻'] },
    { name: 'O⁺', antigen: 'কেবল Rh (D) অ্যান্টিজেন আছে (A, B নেই)', antibody: 'প্লাজমায় Anti-A ও Anti-B', canDonate: ['O⁺', 'A⁺', 'B⁺', 'AB⁺'], canReceive: ['O⁻', 'O⁺'] },
    { name: 'A⁻', antigen: 'কেবল A অ্যান্টিজেন আছে', antibody: 'প্লাজমায় Anti-B', canDonate: ['A⁻', 'A⁺', 'AB⁻', 'AB⁺'], canReceive: ['O⁻', 'A⁻'] },
    { name: 'A⁺', antigen: 'A এবং Rh (D) অ্যান্টিজেন উভয়ই আছে', antibody: 'প্লাজমায় Anti-B', canDonate: ['A⁺', 'AB⁺'], canReceive: ['O⁻', 'O⁺', 'A⁻', 'A⁺'] },
    { name: 'B⁻', antigen: 'কেবল B অ্যান্টিজেন আছে', antibody: 'প্লাজমায় Anti-A', canDonate: ['B⁻', 'B⁺', 'AB⁻', 'AB⁺'], canReceive: ['O⁻', 'B⁻'] },
    { name: 'B⁺', antigen: 'B এবং Rh (D) অ্যান্টিজেন উভয়ই আছে', antibody: 'প্লাজমায় Anti-A', canDonate: ['B⁺', 'AB⁺'], canReceive: ['O⁻', 'O⁺', 'B⁻', 'B⁺'] },
    { name: 'AB⁻', antigen: 'A এবং B অ্যান্টিজেন আছে (Rh নেই)', antibody: 'প্লাজমায় Anti-A বা Anti-B কোনোটিই নেই', canDonate: ['AB⁻', 'AB⁺'], canReceive: ['O⁻', 'A⁻', 'B⁻', 'AB⁻'] },
    { name: 'AB⁺', antigen: 'A, B ও Rh (D) তিনটি অ্যান্টিজেনই আছে', antibody: 'প্লাজমায় Anti-A বা Anti-B কোনোটিই নেই', canDonate: ['AB⁺'], canReceive: ['O⁻', 'O⁺', 'A⁻', 'A⁺', 'B⁻', 'B⁺', 'AB⁻', 'AB⁺'] },
  ];

  bloodGroups.forEach((donor) => {
    bloodGroups.forEach((rec) => {
      const ok = donor.canDonate.includes(rec.name);
      const outcome = ok
        ? 'নিরাপদ: গ্রহীতার প্লাজমায় দাতার RBC-র বিপরীত অ্যান্টিবডি না থাকায় রক্ত জমাট বাঁধবে না'
        : 'বিপজ্জনক অসংগতি: গ্রহীতার অ্যান্টিবডি (বা Rh সংবেদনশীলতা) দাতার RBC-কে অ্যাগ্লুটিনেট করে ভাঙবে';
      const allOutcomes = [
        'নিরাপদ: গ্রহীতার প্লাজমায় দাতার RBC-র বিপরীত অ্যান্টিবডি না থাকায় রক্ত জমাট বাঁধবে না',
        'বিপজ্জনক অসংগতি: গ্রহীতার অ্যান্টিবডি (বা Rh সংবেদনশীলতা) দাতার RBC-কে অ্যাগ্লুটিনেট করে ভাঙবে',
        'কেবল প্লাজমা দেওয়া নিরাপদ হলেও সম্পূর্ণ রক্তে সবসময় গ্রহীতা মারা যায়',
        'প্রথমবার নিরাপদ হলেও দাতার অণুচক্রিকা রক্তে গ্লাইকোসুরিয়া ঘটায়',
      ];
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'bio_2',
          chapterId: 'bio2_ch4_blood',
          visualLessonId: 'heart_cardiac',
          hscLevel: '12',
          difficulty: 'medical',
          question: `রক্ত সঞ্চালনকালে দাতার রক্তের গ্রুপ "${donor.name}" এবং গ্রহীতার রক্তের গ্রুপ "${rec.name}" হলে পূর্ণলোহিত রক্তকণিকা (Packed RBC) সঞ্চালনের ফলাফল কী হবে?`,
          correct: outcome,
          distractors: allOutcomes.filter((x) => x !== outcome),
          explanation: `দাতা ${donor.name} (${donor.antigen}) → গ্রহীতা ${rec.name} (${rec.antibody})। দাতার গ্রুপ ${rec.canReceive.includes(donor.name) ? 'গ্রহণযোগ্য' : 'গ্রহণযোগ্য নয়'}।`,
          reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ ও ১১ · রক্ত সঞ্চালন ক্রস-ম্যাচিং',
        })
      );
    });
  });

  // 2. Gametogenesis Cell Count Math (18 counts × 4 = 72 MCQs)
  const gamCounts = [5, 8, 10, 12, 15, 18, 20, 24, 25, 30, 36, 40, 50, 60, 75, 80, 100, 125];
  gamCounts.forEach((n) => {
    const sperms = n * 4;
    const secSperm = n * 2;
    const polarBodies = n * 3;
    const neededPriOocyte = n * 4; // for 4*n ova you need 4*n primary oocytes

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `${toBnDigits(n)}টি ডিপ্লয়েড প্রাইমারি স্পার্মাটোসাইট সম্পূর্ণ মায়োসিস-১ ও মায়োসিস-২ সম্পন্ন করলে সর্বমোট কতটি হ্যাপ্লয়েড সচল শুক্রাণু উৎপন্ন হবে?`,
        correct: `${toBnDigits(sperms)}টি`,
        distractors: distinctNumericOpts(sperms, [n, secSperm, n * 8, sperms + 12], (x) => `${toBnDigits(x)}টি`, 8),
        explanation: `প্রতিটি প্রাইমারি স্পার্মাটোসাইট থেকে ৪টি কার্যকর শুক্রাণু হয়। অতএব ${toBnDigits(n)} × ৪ = ${toBnDigits(sperms)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · শুক্রাণুজনন গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${toBnDigits(n)}টি প্রাইমারি স্পার্মাটোসাইট থেকে মায়োসিস-১ বিভাজনের ঠিক পরপর কতটি সেকেন্ডারি স্পার্মাটোসাইট (n) পাওয়া যায়?`,
        correct: `${toBnDigits(secSperm)}টি`,
        distractors: distinctNumericOpts(secSperm, [n, sperms, n * 3, secSperm + 6], (x) => `${toBnDigits(x)}টি`, 4),
        explanation: `মায়োসিস-১ এ প্রতিটি প্রাইমারি স্পার্মাটোসাইট ২টি সেকেন্ডারি স্পার্মাটোসাইট দেয়। তাই ${toBnDigits(n)} × ২ = ${toBnDigits(secSperm)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · মায়োসিস-১ ধাপ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `ডিম্বাণুজনন প্রক্রিয়ায় ${toBnDigits(n)}টি প্রাইমারি উওসাইট পূর্ণ মায়োসিস সম্পন্ন করলে (নিষেক সাপেক্ষে) সর্বোচ্চ কতটি নিষ্ক্রিয় পোলার বডি (১ম ও ২য় সহ) তৈরি হতে পারে?`,
        correct: `${toBnDigits(polarBodies)}টি`,
        distractors: distinctNumericOpts(polarBodies, [n, secSperm, sperms, polarBodies + 5], (x) => `${toBnDigits(x)}টি`, 5),
        explanation: `১টি প্রাইমারি উওসাইট থেকে ১টি ডিম্বাণু ও সর্বোচ্চ ৩টি পোলার বডি উৎপন্ন হয়। অতএব ${toBnDigits(n)} × ৩ = ${toBnDigits(polarBodies)}টি পোলার বডি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · পোলার বডি গণনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch9_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পরিণত মানব ডিম্বাশয়ে ${toBnDigits(neededPriOocyte)}টি কার্যকর ডিম্বাণু ও সমসংখ্যক জাইগোট তৈরির জন্য ন্যূনতম কতটি প্রাইমারি উওসাইট মায়োসিসে অংশ নিতে হবে?`,
        correct: `${toBnDigits(neededPriOocyte)}টি`,
        distractors: distinctNumericOpts(neededPriOocyte, [n, secSperm, neededPriOocyte * 4, Math.round(neededPriOocyte / 2)], (x) => `${toBnDigits(x)}টি`, 10),
        explanation: `প্রতি প্রাইমারি উওসাইট থেকে কেবল ১টিই কার্যকর ডিম্বাণু তৈরি হয় (বাকি ৩টি পোলার বডি)। তাই ${toBnDigits(neededPriOocyte)}টি ডিম্বাণুর জন্য ${toBnDigits(neededPriOocyte)}টিই প্রাইমারি উওসাইট প্রয়োজন।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৯ · উওজেনেসিস অনুপাত',
      })
    );
  });

  // 3. 12 Cranial Nerves Complete Matrix (12 × 4 = 48 MCQs)
  const cranialNerves = [
    { num: 'I', bnNum: '১ম', name: 'অলফ্যাক্টরি (Olfactory)', type: 'কেবল সংবেদী (Sensory)', origin: 'সেরেব্রামের অলফ্যাক্টরি বাল্ব', fn: 'নাসিকা ঝিল্লি থেকে ঘ্রাণ অনুভূতি মস্তিষ্কে বহন করা' },
    { num: 'II', bnNum: '২য়', name: 'অপটিক (Optic)', type: 'কেবল সংবেদী (Sensory)', origin: 'রেটিনা ও ডায়েনসেফালন (থ্যালামাস)', fn: 'চোখের রেটিনা থেকে দর্শন অনুভূতি মস্তিষ্কে পৌঁছানো' },
    { num: 'III', bnNum: '৩য়', name: 'অকুলোমোটর (Oculomotor)', type: 'কেবল চেষ্টীয় (Motor)', origin: 'মধ্যমস্তিষ্কের অঙ্কীয়দেশ', fn: 'চোখের ৪টি পেশি, উপরের পাতা তোলা ও পুতলি সংকুচিত করা' },
    { num: 'IV', bnNum: '৪র্থ', name: 'ট্রকলিয়ার (Trochlear)', type: 'কেবল চেষ্টীয় (Motor)', origin: 'মধ্যমস্তিষ্কের পৃষ্ঠতল (ক্ষুদ্রতম করোটিক স্নায়ু)', fn: 'চোখের সুপিরিয়র অব্লিক পেশি চালনা করে নিচে-বাইরে তাকানো' },
    { num: 'V', bnNum: '৫ম', name: 'ট্রাইজেমিনাল (Trigeminal)', type: 'মিশ্র (Mixed — বৃহত্তম করোটিক স্নায়ু)', origin: 'পন্সের পার্শ্বদেশ (অপথ্যালমিক, ম্যাক্সিলারি ও ম্যান্ডিবুলার শাখা)', fn: 'মুখ-দাঁত-জিহ্বার স্পর্শ-ব্যথা ও চোয়ালের চর্বণ পেশি চালনা' },
    { num: 'VI', bnNum: '৬ষ্ঠ', name: 'অ্যাবডুসেন্স (Abducens)', type: 'কেবল চেষ্টীয় (Motor)', origin: 'পন্স ও মেডুলার সংযোগস্থল', fn: 'চোখের ল্যাটারাল রেকটাস পেশি সংকুচিত করে চক্ষু বাইরে ঘোরানো' },
    { num: 'VII', bnNum: '৭ম', name: 'ফেসিয়াল (Facial)', type: 'মিশ্র (Mixed)', origin: 'পন্স-মেডুলা সংযোগস্থল', fn: 'মুখভঙ্গির পেশি চালনা, লালা-অশ্রু ক্ষরণ ও জিহ্বার সম্মুখ ২/৩ অংশের স্বাদ' },
    { num: 'VIII', bnNum: '৮ম', name: 'ভেস্টিবুলোককলিয়ার / অডিটরি (Auditory)', type: 'কেবল সংবেদী (Sensory)', origin: 'পন্স ও মেডুলা (অন্তঃকর্ণ থেকে)', fn: 'ককলিয়া থেকে শ্রবণ এবং ভেস্টিবুল থেকে দেহের ভারসাম্য রক্ষা' },
    { num: 'IX', bnNum: '৯ম', name: 'গ্লসোফ্যারিনজিয়াল (Glossopharyngeal)', type: 'মিশ্র (Mixed)', origin: 'মেডুলা অবলংগাটা', fn: 'জিহ্বার পেছনের ১/৩ অংশের স্বাদ, প্যারোটিড লালাক্ষরণ ও গলধঃকরণ' },
    { num: 'X', bnNum: '১০ম', name: 'ভেগাস (Vagus — দীর্ঘতম বিস্তৃত স্নায়ু)', type: 'মিশ্র (Mixed)', origin: 'মেডুলা অবলংগাটা', fn: 'হৃৎপিণ্ডের গতি কমানো, শ্বসন, পাকস্থলি-অন্ত্রের পেরিস্ট্যালসিস ও গলবিল নিয়ন্ত্রণ' },
    { num: 'XI', bnNum: '১১শ', name: 'অ্যাক্সেসরি / স্পাইনাল অ্যাক্সেসরি (Accessory)', type: 'কেবল চেষ্টীয় (Motor)', origin: 'মেডুলা ও সুষুম্নাকাণ্ডের ঊর্ধ্বভাগ', fn: 'স্টার্নোক্লিডোমাস্টয়েড ও ট্রাপিজিয়াস পেশি দিয়ে মাথা ঘোরানো ও কাঁধ তোলা' },
    { num: 'XII', bnNum: '১২শ', name: 'হাইপোগ্লোসাল (Hypoglossal)', type: 'কেবল চেষ্টীয় (Motor)', origin: 'মেডুলা অবলংগাটা', fn: 'জিহ্বার অন্তঃস্থ ও বহিঃস্থ পেশি চালিয়ে কথা বলা ও খাদ্য গিলতে সাহায্য করা' },
  ];

  const allCranialNames = cranialNerves.map((c) => c.name);
  const allCranialFns = cranialNerves.map((c) => c.fn);
  const allCranialOrigins = cranialNerves.map((c) => c.origin);

  cranialNerves.forEach((cn, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `মানব মস্তিষ্কের ${cn.bnNum} (${cn.num}) করোটিক স্নায়ু কোনটি?`,
        correct: cn.name,
        distractors: distinctStringOpts(cn.name, allCranialNames, idx),
        explanation: `${cn.bnNum} করোটিক স্নায়ু হলো ${cn.name}, যা ${cn.type} প্রকৃতির।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ১২ জোড়া করোটিক স্নায়ু',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `কার্যকরী প্রকৃতি অনুসারে "${cn.name}" কোন ধরনের করোটিক স্নায়ু?`,
        correct: cn.type,
        distractors: [
          'কেবল সংবেদী (Sensory)',
          'কেবল চেষ্টীয় (Motor)',
          'মিশ্র (Mixed)',
          'শুধু প্যারাসিম্প্যাথেটিক ভিসেরাল',
        ].filter((x) => !cn.type.startsWith(x.split(' ')[0]) && x !== cn.type).slice(0, 3).concat(['স্বয়ংক্রিয় হাইপোথ্যালামিক']),
        explanation: `${cn.name} প্রকৃতিগতভাবে ${cn.type}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · স্নায়ুর প্রকৃতি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${cn.name}" স্নায়ুর প্রধান শারীরবৃত্তীয় কাজ কোনটি?`,
        correct: cn.fn,
        distractors: distinctStringOpts(cn.fn, allCranialFns, idx + 3),
        explanation: `${cn.name}-এর প্রধান কাজ: ${cn.fn}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · করোটিক স্নায়ুর কাজ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${cn.fn}" — এই কাজটি নিচের কোন করোটিক স্নায়ু দ্বারা সম্পাদিত হয়?`,
        correct: `${cn.num} — ${cn.name}`,
        distractors: distinctStringOpts(`${cn.num} — ${cn.name}`, cranialNerves.map((c) => `${c.num} — ${c.name}`), idx + 5),
        explanation: `উৎপত্তিস্থল ${cn.origin} থেকে উদ্ভূত ${cn.name} (${cn.num}) এই কাজটি নিয়ন্ত্রণ করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · স্নায়ু-কাজ মিলকরণ',
      })
    );
    void allCranialOrigins;
  });

  // 4. Vitamins & Essential Biomolecules Clinical Matrix (18 × 4 = 72 MCQs)
  const vitamins = [
    { name: 'ভিটামিন A (রেটিনল)', sol: 'চর্বিতে দ্রবণীয়', def: 'রাতকানা (Nyctalopia), জেরোপথ্যালমিয়া ও বিটট স্পট', src: 'গাজর, মিষ্টিকুমড়া, কড লিভার তেল ও গাঢ় সবুজ শাকসবজি', role: 'চোখের রড কোষের রোডপসিন সংশ্লেষ ও আবরণী কলার সুস্থতা' },
    { name: 'ভিটামিন D (ক্যালসিফেরল)', sol: 'চর্বিতে দ্রবণীয় (সানশাইন হরমোন-ভিটামিন)', def: 'শিশুদের রিকেটস (ধনুকের মতো পা) ও বড়দের অস্টিওম্যালাশিয়া', src: 'সকালের রোদে ত্বকের ৭-ডিহাইড্রোকোলেস্টেরল, ডিমের কুসুম ও তৈলাক্ত মাছ', role: 'অন্ত্র থেকে ক্যালসিয়াম ও ফসফেট শোষণ বাড়িয়ে অস্থি গঠন' },
    { name: 'ভিটামিন E (টোকোফেরল)', sol: 'চর্বিতে দ্রবণীয় অ্যান্টিঅক্সিডেন্ট', def: 'লোহিত কণিকা ভঙ্গুরতা (হিমোলাইটিক অ্যানিমিয়া) ও প্রজনন দুর্বলতা', src: 'উদ্ভিজ্জ তেল (সয়াবিন, সূর্যমুখী), বাদাম ও গমের অঙ্কুর', role: 'কোষঝিল্লির ফসফোলিপিডকে ফ্রি-র‍্যাডিকেল জারণ থেকে রক্ষা করা' },
    { name: 'ভিটামিন K (ফাইলোকুইনোন / মেনাকুইনোন)', sol: 'চর্বিতে দ্রবণীয়', def: 'রক্ত জমাট বাঁধায় বিলম্ব ও নবজাতকের রক্তক্ষরণ (Hemorrhage)', src: 'পালংশাক, বাঁধাকপি ও বৃহদন্ত্রের উপকারী ব্যাকটেরিয়া (E. coli)', role: 'যকৃতে রক্ততঞ্চন ফ্যাক্টর II (প্রোথ্রম্বিন), VII, IX ও X তৈরি করা' },
    { name: 'ভিটামিন B₁ (থায়ামিন)', sol: 'পানিতে দ্রবণীয়', def: 'বেরিবেরি (স্নায়ু-পেশির অবশতা বা হৃদ্‌বিকল) ও ওয়ের্নিক-করসাকফ সিনড্রোম', src: 'ঢেঁকিছাঁটা লাল চাল, ডাল, বাদাম ও ইস্ট', role: 'পাইরুভেট ডিহাইড্রোজিনেজ ও শর্করা বিপাকে TPP কো-এনজাইম' },
    { name: 'ভিটামিন B₂ (রাইবোফ্লাভিন)', sol: 'পানিতে দ্রবণীয়', def: 'মুখের কোণে ঘা (Angular stomatitis / Cheilosis) ও জিহ্বা প্রদাহ', src: 'দুধ, ডিম, যকৃত, মাংস ও সবুজ পাতা', role: 'কোষীয় শ্বসনের প্রধান হাইড্রোজেন বাহক FAD ও FMN গঠন' },
    { name: 'ভিটামিন B₃ (নিয়াসিন / নিকোটিনিক অ্যাসিড)', sol: 'পানিতে দ্রবণীয়', def: 'পেলাগ্রা (ডার্মাটাইটিস, ডায়রিয়া, ডিমেনশিয়া — 3D/4D)', src: 'মাছ, মাংস, বাদাম, শস্যদানা (ও ট্রিপটোফ্যান)', role: 'NAD⁺ ও NADP⁺ কো-এনজাইম গঠনে অপরিহার্য' },
    { name: 'ভিটামিন B₅ (প্যান্টোথেনিক অ্যাসিড)', sol: 'পানিতে দ্রবণীয়', def: 'বার্নিং ফিট সিনড্রোম (হাত-পায়ের তলায় জ্বালাপোড়া) ও অবসাদ', src: 'প্রায় সব প্রাণিজ ও উদ্ভিজ্জ খাদ্যে সর্বব্যাপী', role: 'ক্রেবস চক্র ও ফ্যাটি অ্যাসিড সংশ্লেষের কো-এনজাইম A (CoA) গঠন' },
    { name: 'ভিটামিন B₆ (পাইরিডক্সিন)', sol: 'পানিতে দ্রবণীয়', def: 'পেরিফেরাল নিউরোপ্যাথি, খিঁচুনি ও মাইক্রোসাইটিক অ্যানিমিয়া', src: 'কলা, আলু, মুরগির মাংস ও ছোলা', role: 'অ্যামিনো অ্যাসিডের ট্রান্সঅ্যামিনেশন ও নিউরোট্রান্সমিটার (GABA) সংশ্লেষ' },
    { name: 'ভিটামিন B₇ / H (বায়োটিন)', sol: 'পানিতে দ্রবণীয়', def: 'ত্বকের র‍্যাশ, চুল পড়া ও স্নায়বিক দুর্বলতা (কাঁচা ডিমের অ্যাভিডিন বাধা দেয়)', src: 'ডিমের কুসুম, যকৃত, বাদাম ও অন্ত্রের ব্যাকটেরিয়া', role: 'কার্বক্সিলেজ এনজাইমের কো-এনজাইম হিসেবে ফ্যাটি অ্যাসিড ও গ্লুকোনিওজেনেসিস' },
    { name: 'ভিটামিন B₉ (ফলিক অ্যাসিড / ফোলেট)', sol: 'পানিতে দ্রবণীয়', def: 'মেগালোব্লাস্টিক অ্যানিমিয়া ও ভ্রূণের নিউরাল টিউব ডিফেক্ট (Spina bifida)', src: 'গাঢ় সবুজ পাতাযুক্ত শাকসবজি, ডাল ও কমলা', role: 'DNA-র থাইমিডিন-পিউরিন সংশ্লেষ ও এক-কার্বন স্থানান্তর' },
    { name: 'ভিটামিন B₁₂ (সায়ানোকোবালামিন — কোবাল্টযুক্ত)', sol: 'পানিতে দ্রবণীয় (যকৃতে কয়েক বছর সঞ্চিত থাকে)', def: 'পার্নিসিয়াস অ্যানিমিয়া ও সাব-অ্যাকিউট সম্মিলিত সুষুম্নাকাণ্ড ক্ষয়', src: 'কেবল প্রাণিজ উৎস (মাংস, মাছ, দুধ, ডিম) — উদ্ভিদ খাদ্যে অনুপস্থিত', role: 'DNA সংশ্লেষ, RBC পরিপক্বতা ও স্নায়ুর মায়েলিন রক্ষণাবেক্ষণ' },
    { name: 'ভিটামিন C (অ্যাসকরবিক অ্যাসিড)', sol: 'পানিতে দ্রবণীয় (তাপে সহজেই নষ্ট হয়)', def: 'স্কার্ভি (মাড়ি ফুলে রক্তপাত, ক্ষত দেরিতে শুকানো, ত্বকে পেটিকিয়ে)', src: 'আমলকী, পেয়ারা, লেবু, কমলা, কাঁচামরিচ ও টমেটো', role: 'কোলাজেন প্রোটিনের প্রোলিন-লাইসিন হাইড্রোক্সিলেশন ও অন্ত্র থেকে লোহা শোষণ বাড়ানো' },
    { name: 'আয়রন বা লৌহ (Fe²⁺)', sol: 'অত্যাবশ্যকীয় ট্রেস খনিজ', def: 'হাইপোক্রোমিক মাইক্রোসাইটিক অ্যানিমিয়া ও পিকা লক্ষণ', src: 'যকৃত, লাল মাংস, কচুশাক, ডিম ও ডাল (ভিটামিন C সাথে শোষণ বাড়ে)', role: 'হিমোগ্লোবিন, মায়োগ্লোবিন ও ইলেকট্রন পরিবহন সাইটোক্রোমের কেন্দ্রীয় ধাতু' },
    { name: 'আয়োডিন (I)', sol: 'অত্যাবশ্যকীয় ট্রেস খনিজ', def: 'সরল গলগণ্ড (Goitre), শিশুর ক্রেটিনিজম ও প্রাপ্তবয়স্কের মিক্সিডিমা', src: 'আয়োডিনযুক্ত লবণ, সামুদ্রিক মাছ ও শৈবাল', role: 'থাইরয়েড গ্রন্থিতে T₃ ও T₄ (থাইরক্সিন) হরমোন তৈরি করা' },
    { name: 'জিঙ্ক (Zn)', sol: 'অত্যাবশ্যকীয় ট্রেস খনিজ', def: 'শিশুর বৃদ্ধি ব্যাহত হওয়া, ডায়রিয়া দীর্ঘস্থায়ী হওয়া ও ক্ষত শুকাতে দেরি', src: 'ঝিনুক, মাংস, কুমড়ার বীজ ও বাদাম', role: 'কার্বনিক অ্যানহাইড্রেজসহ ৩০০+ এনজাইমের কো-ফ্যাক্টর ও ইমিউনিটি রক্ষা' },
    { name: 'ফ্লোরিন / ফ্লোরাইড (F⁻)', sol: 'ট্রেস খনিজ', def: 'অভাবে দাঁতের ক্ষয় (Dental caries) ও অতিরিক্ত হলে দাঁতে ছোপ (ফ্লোরোসিস)', src: 'পানীয় জল, চা ও সামুদ্রিক মাছ', role: 'দাঁতের এনামেলের ফ্লোরঅ্যাপাটাইট ক্রিস্টাল শক্ত করে ব্যাকটেরিয়ার অ্যাসিড রোধ করা' },
    { name: 'ক্যালসিয়াম (Ca²⁺)', sol: 'ম্যাক্রো খনিজ (দেহে সর্বাধিক)', def: 'অস্টিওপোরোসিস, রিকেটস ও রক্তে কমলে হাইপোক্যালসেমিক টিটানি', src: 'দুধ, দই, কাঁটাসহ ছোট মাছ (মলা-ঢেলা), তিল ও ব্রকলি', role: 'অস্থি-দাঁত গঠন, সিন্যাপস ক্ষরণ, পেশি সংকোচন ও রক্ত তঞ্চন ফ্যাক্টর IV' },
  ];

  const allVitNames = vitamins.map((v) => v.name);
  const allVitDefs = vitamins.map((v) => v.def);
  const allVitRoles = vitamins.map((v) => v.role);

  vitamins.forEach((v, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${v.def}" — নিচের কোন ভিটামিন বা খনিজ উপাদানের অভাবে এই রোগ বা লক্ষণ দেখা দেয়?`,
        correct: v.name,
        distractors: distinctStringOpts(v.name, allVitNames, idx),
        explanation: `${v.name}-এর অভাবে ${v.def} হয়। প্রধান উৎস: ${v.src}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · ভিটামিন ও খনিজ পুষ্টি',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `দেহে "${v.name}"-এর দীর্ঘস্থায়ী ঘাটতি তৈরি হলে প্রধানত কোন শারীরবৃত্তীয় জটিলতা সৃষ্টি হয়?`,
        correct: v.def,
        distractors: distinctStringOpts(v.def, allVitDefs, idx + 2),
        explanation: `${v.name}-এর কাজ: ${v.role}। তাই এর অভাবে ${v.def} ঘটে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · অভাবজনিত ব্যাধি',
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
        question: `মানবদেহে "${v.name}"-এর মুখ্য জৈবরাসায়নিক ভূমিকা কোনটি?`,
        correct: v.role,
        distractors: distinctStringOpts(v.role, allVitRoles, idx + 4),
        explanation: `মুখ্য ভূমিকা: ${v.role}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · কো-এনজাইম ও খনিজ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `নিচের কোনটি "${v.name}"-এর দ্রবণীয়তা ও সমৃদ্ধ প্রাকৃতিক খাদ্যের উৎসকে সঠিকভাবে নির্দেশ করে?`,
        correct: `${v.sol} — উৎস: ${v.src}`,
        distractors: distinctStringOpts(`${v.sol} — উৎস: ${v.src}`, vitamins.map((x) => `${x.sol} — উৎস: ${x.src}`), idx + 6),
        explanation: `${v.name} (${v.sol}): সমৃদ্ধ উৎস ${v.src}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · খাদ্য উৎস ও দ্রবণীয়তা',
      })
    );
  });

  // 5. Digestive Enzymes, Glands, Substrates & End Products Matrix (18 × 4 = 72 MCQs)
  const enzymes = [
    { enz: 'টায়ালিন / স্যালিভারি অ্যামাইলেজ', source: 'লালাগ্রন্থি (প্যারোটিড প্রধানত)', ph: 'প্রায় ৬.৫–৬.৮ (ঈষৎ অম্লীয়)', rxn: 'সিদ্ধ শ্বেতসার (Starch) → মল্টোজ + ডেক্সট্রিন' },
    { enz: 'গ্যাস্ট্রিক পেপসিন (পেপসিনোজেন + HCl)', source: 'পাকস্থলির চিফ / জাইমোজেনিক কোষ', ph: '১.৫–২.৫ (তীব্র অম্লীয়)', rxn: 'জটিল আমিষ (Protein) → প্রোটিওজ ও পেপটোন' },
    { enz: 'রেনিন (Rennin / Chymosin)', source: 'নবজাতক শিশুর পাকস্থলির চিফ কোষ', ph: 'প্রায় ২.০–৩.৫', rxn: 'দ্রবণীয় দুগ্ধ প্রোটিন কেসিনোজেন → Ca²⁺-সহ অদ্রবণীয় প্যারাকেসিন (দই)' },
    { enz: 'গ্যাস্ট্রিক লাইপেজ', source: 'পাকস্থলির মিউকোসাল কোষ', ph: 'প্রায় ৪.০–৫.০', rxn: 'দুধের মাখনের চর্বি (Tributyrin) → ফ্যাটি অ্যাসিড ও গ্লিসারল' },
    { enz: 'অ্যান্টেরোকাইনেজ (অ্যান্টেরোপেপটিডেজ)', source: 'ডিওডেনামের আন্ত্রিক গ্রন্থি (ব্রাশ বর্ডার)', ph: 'প্রায় ৭.৫–৮.০ (ক্ষারীয়)', rxn: 'নিষ্ক্রিয় ট্রিপসিনোজেন → সক্রিয় ট্রিপসিন (অ-পাচক সক্রিয়কারী এনজাইম)' },
    { enz: 'ট্রিপসিন (Trypsin)', source: 'অগ্ন্যাশয়ের অ্যাসিনার কোষ (ট্রিপসিনোজেন রূপে)', ph: 'প্রায় ৭.৮–৮.৫ (ক্ষারীয়)', rxn: 'প্রোটিন ও প্রোটিওজ-পেপটোন → পলিপেপটাইড (+ কাইমোট্রিপসিনোজেন সক্রিয় করা)' },
    { enz: 'কাইমোট্রিপসিন ও কার্বক্সিপেপটাইডেজ', source: 'অগ্ন্যাশয় রস', ph: 'প্রায় ৮.০ (ক্ষারীয়)', rxn: 'পলিপেপটাইড শৃঙ্খল → ক্ষুদ্র পেপটাইড ও মুক্ত অ্যামিনো অ্যাসিড' },
    { enz: 'প্যানক্রিয়াটিক অ্যামাইলেজ (অ্যামাইলোপসিন)', source: 'অগ্ন্যাশয় রস', ph: 'প্রায় ৭.১–৮.০', rxn: 'অপচিত কাঁচা ও সিদ্ধ স্টার্চ → মল্টোজ, আইসোমল্টোজ ও লিমিট ডেক্সট্রিন' },
    { enz: 'প্যানক্রিয়াটিক লাইপেজ (স্টিয়াপসিন)', source: 'অগ্ন্যাশয় রস', ph: 'প্রায় ৭.৫–৮.০', rxn: 'পিত্তলবণে ইমালসিফাইড ট্রাইগ্লিসারাইড → ২-মনোগ্লিসারাইড ও মুক্ত ফ্যাটি অ্যাসিড' },
    { enz: 'নিউক্লিয়েজ (DNase ও RNase)', source: 'অগ্ন্যাশয় রস', ph: 'প্রায় ৭.৫–৮.০', rxn: 'খাদ্যের DNA ও RNA → ডিঅক্সিরাইবো ও রাইবোনিউক্লিওটাইড' },
    { enz: 'ইরেপসিন / ডাইপেপটাইডেজ-অ্যামিনোপেপটাইডেজ', source: 'ক্ষুদ্রান্ত্রের আন্ত্রিক রস (Succus entericus)', ph: 'প্রায় ৭.৮–৮.২', rxn: 'ডাইপেপটাইড ও ক্ষুদ্র পেপটাইড → সম্পূর্ণ শোষিত হওয়ার উপযোগী মুক্ত অ্যামিনো অ্যাসিড' },
    { enz: 'মল্টেজ (Maltase)', source: 'ক্ষুদ্রান্ত্রের ব্রাশ বর্ডার', ph: 'প্রায় ৭.৫', rxn: '১ অণু মল্টোজ → ২ অণু গ্লুকোজ (চূড়ান্ত মনোস্যাকারাইড)' },
    { enz: 'সুক্রেজ / ইনভার্টেজ (Sucrase)', source: 'ক্ষুদ্রান্ত্রের ব্রাশ বর্ডার', ph: 'প্রায় ৭.৫', rxn: '১ অণু সুক্রোজ (চিনি) → ১ অণু গ্লুকোজ + ১ অণু ফ্রুক্টোজ' },
    { enz: 'ল্যাকটেজ (Lactase)', source: 'ক্ষুদ্রান্ত্রের ব্রাশ বর্ডার', ph: 'প্রায় ৭.০–৭.৫', rxn: '১ অণু ল্যাকটোজ (দুগ্ধ শর্করা) → ১ অণু গ্লুকোজ + ১ অণু গ্যালাকটোজ' },
    { enz: 'নিউক্লিওটাইডেজ ও নিউক্লিওসাইডেজ', source: 'ক্ষুদ্রান্ত্রের আন্ত্রিক রস', ph: 'প্রায় ৭.৫–৮.০', rxn: 'নিউক্লিওটাইড → ফসফেট + পেন্টোজ শর্করা + নাইট্রোজেনাস ক্ষারক' },
    { enz: 'কার্বনিক অ্যানহাইড্রেজ', source: 'পাকস্থলির প্যারাইটাল কোষ ও লোহিত রক্তকণিকা', ph: 'অন্তঃকোষীয় ~৭.২', rxn: 'CO₂ + H₂O ⇌ H₂CO₃ → HCl ক্ষরণ ও রক্তে HCO₃⁻ বাফার তৈরি' },
  ];

  const allEnzNames = enzymes.map((z) => z.enz);
  const allEnzRxns = enzymes.map((z) => z.rxn);
  const allEnzSources = enzymes.map((z) => z.source);

  enzymes.forEach((z, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পরিপাকতন্ত্রে "${z.rxn}" — এই নির্দিষ্ট বিক্রিয়াটি নিচের কোন এনজাইম দ্বারা সংঘটিত হয়?`,
        correct: z.enz,
        distractors: distinctStringOpts(z.enz, allEnzNames, idx),
        explanation: `${z.enz} (${z.source} থেকে ক্ষরিত, উপযোগী pH ${z.ph}) এই বিক্রিয়াটি ত্বরান্বিত করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · পরিপাক এনজাইম চার্ট',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch3_digestion',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${z.enz}" এনজাইমের ক্রিয়ায় সাবস্ট্রেট ভেঙে কোন চূড়ান্ত বা মধ্যবর্তী উৎপাদ গঠিত হয়?`,
        correct: z.rxn,
        distractors: distinctStringOpts(z.rxn, allEnzRxns, idx + 3),
        explanation: `${z.enz}-এর ক্রিয়া: ${z.rxn}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · এনজাইম সাবস্ট্রেট',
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
        question: `পৌষ্টিকতন্ত্রে "${z.enz}"-এর ক্ষরণ উৎস ও কার্যকর pH পরিসীমা কোনটি?`,
        correct: `${z.source} · pH: ${z.ph}`,
        distractors: distinctStringOpts(`${z.source} · pH: ${z.ph}`, enzymes.map((x) => `${x.source} · pH: ${x.ph}`), idx + 5),
        explanation: `ক্ষরণ স্থল ${z.source} এবং অনুকূল pH ${z.ph}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৩ · এনজাইম উৎস ও pH',
      })
    );
    void allEnzSources;
  });

  // 6. Endocrine Axis Hormone-Gland-Target-Effect Matrix (20 × 4 = 80 MCQs)
  const hormones = [
    { h: 'সোমাটোট্রপিন বা গ্রোথ হরমোন (GH)', gland: 'অগ্র পিটুইটারি (সোমাটোট্রপ)', target: 'অস্থি, তরুণাস্থি, পেশি ও যকৃৎ (IGF-1)', act: 'মাইটোসিস ও প্রোটিন সংশ্লেষ বাড়িয়ে দৈহিক বৃদ্ধি ঘটানো' },
    { h: 'থাইরয়েড উদ্দীপক হরমোন (TSH)', gland: 'অগ্র পিটুইটারি (থাইরোট্রপ)', target: 'থাইরয়েড গ্রন্থির ফলিকল', act: 'আয়োডিন গ্রহণ বাড়িয়ে T₃ ও T₄ সংশ্লেষ ও ক্ষরণ উদ্দীপিত করা' },
    { h: 'অ্যাড্রেনোকর্টিকোট্রপিক হরমোন (ACTH)', gland: 'অগ্র পিটুইটারি (কর্টিকোট্রপ)', target: 'অ্যাড্রেনাল কর্টেক্স (জোনা ফ্যাসিকুলাটা)', act: 'কর্টিসল ও অ্যাড্রেনাল কর্টেক্সের স্টেরয়েড ক্ষরণ নিয়ন্ত্রণ' },
    { h: 'ফলিকল উদ্দীপক হরমোন (FSH)', gland: 'অগ্র পিটুইটারি (গোনাডোট্রপ)', target: 'ডিম্বাশয়ের ফলিকল ও শুক্রাশয়ের সার্টোলি কোষ', act: 'নারীতে ডিম্বথলির বৃদ্ধি-ইস্ট্রোজেন ও পুরুষে শুক্রাণুজনন উদ্দীপনা' },
    { h: 'লুটিনাইজিং হরমোন (LH / ICSH)', gland: 'অগ্র পিটুইটারি (গোনাডোট্রপ)', target: 'গ্রাফিয়ান ফলিকল ও শুক্রাশয়ের লেডিগ কোষ', act: '১৪তম দিনে ওভুলেশন ও কর্পাস লুটিয়াম গঠন এবং পুরুষে টেস্টোস্টেরন ক্ষরণ' },
    { h: 'প্রোল্যাক্টিন (PRL / ল্যাকটোট্রপিক)', gland: 'অগ্র পিটুইটারি (ল্যাকটোট্রপ)', target: 'স্তন্যগ্রন্থির অ্যালভিওলার এপিথেলিয়াম', act: 'প্রসবের পর স্তন্যগ্রন্থিতে দুগ্ধ উৎপাদন (Lactogenesis) চালু রাখা' },
    { h: 'অক্সিটোসিন (নন্যাপেপটাইড)', gland: 'হাইপোথ্যালামাস (ক্ষরিত: পশ্চাৎ পিটুইটারি)', target: 'জরায়ুর মায়োমেট্রিয়াম ও স্তনের মায়োএপিথেলিয়াম', act: 'প্রসব বেদনায় জরায়ু সংকোচন ও স্তন্যপানে দুগ্ধ নির্গমন (Let-down reflex)' },
    { h: 'ভ্যাসোপ্রেসিন বা ADH', gland: 'হাইপোথ্যালামাস (সঞ্চিত: পশ্চাৎ পিটুইটারি)', target: 'নেফ্রনের DCT ও সংগ্রহ নালিকা', act: 'অ্যাকুয়াপোরিন-২ যুক্ত করে পানি পুনঃশোষণ ও মূত্রের পরিমাণ কমানো' },
    { h: 'থাইরক্সিন (T₄ ও T₃)', gland: 'থাইরয়েডের ফলিকুলার কোষ', target: 'দেহের প্রায় সব কোষীয় মাইটোকন্ড্রিয়া', act: 'মৌল বিপাক হার (BMR), তাপ উৎপাদন ও স্নায়বিক পরিপক্বতা বৃদ্ধি' },
    { h: 'ক্যালসিটোনিন (থাইরোক্যালসিটোনিন)', gland: 'থাইরয়েডের প্যারাফলিকুলার C-কোষ', target: 'অস্থির অস্টিওক্লাস্ট ও বৃক্ক', act: 'রক্তের অতিরিক্ত Ca²⁺ কমিয়ে অস্থিতে ক্যালসিয়াম জমায় সাহায্য করা' },
    { h: 'প্যারাথরমোন (PTH)', gland: 'প্যারাথাইরয়েড গ্রন্থির প্রধান কোষ', target: 'অস্থি, বৃক্ক (DCT) ও পরোক্ষভাবে ক্ষুদ্রান্ত্র', act: 'রক্তে কমে যাওয়া Ca²⁺ স্বাভাবিক করতে অস্থি ক্ষয় ও বৃক্কীয় Ca²⁺ শোষণ বাড়ানো' },
    { h: 'অ্যালডোস্টেরন (মিনারেলোকর্টিকয়েড)', gland: 'অ্যাড্রেনাল কর্টেক্সের জোনা গ্লোমেরুলোসা', target: 'বৃক্কের DCT ও সংগ্রহ নালিকার প্রধান কোষ', act: 'Na⁺ ও পানি ধরে রাখা এবং K⁺ ও H⁺ মূত্রে ত্যাগ করে রক্তচাপ বাড়ানো' },
    { h: 'কর্টিসল (গ্লুকোকর্টিকয়েড)', gland: 'অ্যাড্রেনাল কর্টেক্সের জোনা ফ্যাসিকুলাটা', target: 'যকৃৎ, পেশি, মেদকলা ও ইমিউন কোষ', act: 'গ্লুকোনিওজেনেসিস বাড়িয়ে স্ট্রেস মোকাবেলা ও প্রদাহ-ইমিউনিটি দমন করা' },
    { h: 'এপিনেফ্রিন বা অ্যাড্রেনালিন', gland: 'অ্যাড্রেনাল মেডুলার ক্রোমাফিন কোষ', target: 'হৃৎপিণ্ড, ব্রঙ্কিওল, রক্তনালি ও যকৃৎ', act: 'হৃৎস্পন্দন-রক্তচাপ বাড়িয়ে ও গ্লাইকোজেন ভেঙে জরুরি "Fight-or-Flight" সাড়া দেওয়া' },
    { h: 'ইনসুলিন (৫১ অ্যামিনো অ্যাসিডের ২-চেইন)', gland: 'অগ্ন্যাশয়ের আইলেটস অব ল্যাঙ্গারহ্যান্সের β-কোষ', target: 'যকৃৎ, কঙ্কাল পেশি ও অ্যাডিপোজ টিস্যু', act: 'কোষে গ্লুকোজ প্রবেশ ও গ্লাইকোজেনেসিস বাড়িয়ে রক্তের সুগার কমানো' },
    { h: 'গ্লুকাগন (২৯ অ্যামিনো অ্যাসিড)', gland: 'অগ্ন্যাশয়ের আইলেটস অব ল্যাঙ্গারহ্যান্সের α-কোষ', target: 'যকৃৎ ও মেদকলা', act: 'উপবাসে গ্লাইকোজেনোলাইসিস ও গ্লুকোনিওজেনেসিস ঘটিয়ে রক্তে গ্লুকোজ বাড়ানো' },
    { h: 'মেলাটোনিন', gland: 'পিনিয়াল গ্রন্থি (এপিথ্যালামাস)', target: 'হাইপোথ্যালামাসের SCN ও স্নায়ুতন্ত্র', act: 'অন্ধকারে বেড়ে গিয়ে দেহের সার্ক্যাডিয়ান ঘুম-জাগরণ চক্র নিয়ন্ত্রণ করা' },
    { h: 'থাইমোসিন', gland: 'থাইমাস গ্রন্থি', target: 'অপরিণত প্রি-T লিম্ফোসাইট', act: 'শৈশবে কোষ-ভিত্তিক প্রতিরক্ষার জন্য T-কোষের পরিপক্বতা ও পৃথকীকরণ ঘটানো' },
    { h: 'এরিথ্রোপোয়েটিন (EPO)', gland: 'বৃক্কের পেরিটিউবুলার ইন্টারস্টিশিয়াল কোষ (~৮৫%)', target: 'লাল অস্থিমজ্জার এরিথ্রয়েড স্টেম সেল', act: 'রক্তশূন্যতা বা উচ্চ পর্বতে O₂ ঘাটতি হলে নতুন RBC উৎপাদন (Erythropoiesis) ত্বরান্বিত করা' },
    { h: 'অ্যাট্রিয়াল ন্যাট্রিউরেটিক পেপটাইড (ANP)', gland: 'হৃৎপিণ্ডের ডান অলিন্দ প্রসারিত পেশিকোষ', target: 'বৃক্ক, রক্তনালি ও অ্যাড্রেনাল কর্টেক্স', act: 'অতিরিক্ত রক্তের আয়তন ও চাপ কমাতে মূত্রে Na⁺ ও পানি নিষ্কাশন বাড়ানো' },
  ];

  const allHNames = hormones.map((x) => x.h);
  const allHGlands = hormones.map((x) => x.gland);
  const allHActs = hormones.map((x) => x.act);

  hormones.forEach((hr, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হরমোন "${hr.h}" মানবদেহের কোন অন্তঃক্ষরা গ্রন্থি বা কোষ থেকে উৎপন্ন বা ক্ষরিত হয়?`,
        correct: hr.gland,
        distractors: distinctStringOpts(hr.gland, allHGlands, idx),
        explanation: `${hr.h}-এর ক্ষরণ স্থল ${hr.gland} এবং এর লক্ষ্য অঙ্গ ${hr.target}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · অন্তঃক্ষরা হরমোন তালিকা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${hr.act}" — মানবদেহে এই প্রধান শারীরবৃত্তীয় কাজটি কোন হরমোন সম্পন্ন করে?`,
        correct: hr.h,
        distractors: distinctStringOpts(hr.h, allHNames, idx + 3),
        explanation: `${hr.gland} থেকে ক্ষরিত ${hr.h} হরমোনটি ${hr.target}-এর ওপর কাজ করে এই ভূমিকা পালন করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · হরমোনের কাজ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch8_coordination',
        visualLessonId: 'bohr_curve',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${hr.h}" তার লক্ষ্য অঙ্গ "${hr.target}"-এ পৌঁছে কোন প্রধান জৈবিক প্রভাব সৃষ্টি করে?`,
        correct: hr.act,
        distractors: distinctStringOpts(hr.act, allHActs, idx + 6),
        explanation: `লক্ষ্য অঙ্গ ${hr.target}-এ ${hr.h}-এর ক্রিয়া: ${hr.act}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · হরমোন লক্ষ্য কোষ',
      })
    );
  });

  // 7. Animal Phylum Characteristic Cross-Matrix (12 major taxa × 4 = 48 MCQs)
  const taxa = [
    { name: 'Porifera (স্পঞ্জ)', body: 'কোষীয় মাত্রার গঠন, দেহপ্রাচীরে অস্টিয়া-অসকুলাম', circ: 'নালিতন্ত্রের (Canal system) পানির স্রোতে', exc: 'দেহপৃষ্ঠ দিয়ে সরল ব্যাপন', rep: 'Sycon, Spongilla, Euplectella' },
    { name: 'Cnidaria (নিডারিয়া)', body: 'টিস্যু মাত্রার দ্বিস্তরী দেহ, সিলেন্টেরন ও নিডোসাইট', circ: 'গ্যাস্ট্রোভাস্কুলার সিলেন্টেরন দ্বারা', exc: 'বহিঃ ও অন্তঃত্বকীয় কোষ দিয়ে ব্যাপন', rep: 'Hydra, Obelia, Aurelia' },
    { name: 'Platyhelminthes (চ্যাপ্টা কৃমি)', body: 'ত্রিস্তরী অ্যাসিলোমেট, পৃষ্ঠ-অঙ্কীয় চ্যাপ্টা দেহ', circ: 'পরিবহনতন্ত্র অনুপস্থিত (প্যারেনকাইমা ব্যাপন)', exc: 'শিখাকোষ (Flame cells / প্রোটোনেফ্রিডিয়া)', rep: 'Planaria, Fasciola, Taenia' },
    { name: 'Nematoda (গোলকৃমি)', body: 'অখণ্ডকায়িত বেলনাকার সিউডোসিলোমেট, টিউব-উইদিন-টিউব', circ: 'সিউডোসিলোমিক তরল দ্বারা', exc: 'H-আকৃতির রেনেট কোষ ও রেচননালি', rep: 'Ascaris, Wuchereria, Loa loa' },
    { name: 'Mollusca (কম্বোজ)', body: 'নরম দেহ, ম্যান্টল পর্দা, পেশল পদ ও র‍্যাডুলা', circ: 'অর্ধ-মুক্ত (অক্টোপাস ব্যতীত) ও হিমোসায়ানিন', exc: 'বোযানাসের অঙ্গ বা মেটানেফ্রিডিয়া', rep: 'Pila, Lamellidens, Octopus' },
    { name: 'Annelida (অঙ্গুরীমাল)', body: 'প্রকৃত সমখণ্ডকায়িত (Metameric) ইউসিলোমেট', circ: 'প্লাজমায় হিমোগ্লোবিনসহ বদ্ধ সংবহনতন্ত্র', exc: 'খণ্ডকীয় কুণ্ডলিত নেফ্রিডিয়া', rep: 'Metaphire (কেঁচো), Hirudinaria, Nereis' },
    { name: 'Arthropoda (সন্ধিপদী)', body: 'সন্ধিযুক্ত উপাঙ্গ, ট্যাগমা ও কাইটিন বহিঃকঙ্কাল', circ: 'হিমোসিলযুক্ত মুক্ত সংবহনতন্ত্র (বর্ণহীন রক্ত)', exc: 'ম্যালপিজিয়ান নালিকা / সবুজ গ্রন্থি / কক্সাল গ্রন্থি', rep: 'Poekilocerus, Macrobrachium, Limulus' },
    { name: 'Echinodermata (কণ্টকত্বক)', body: 'শিশু দ্বিপার্শ্বীয় কিন্তু পূর্ণাঙ্গ পঞ্চ-অরীয় ও মস্তকহীন', circ: 'পানি সংবহনতন্ত্র (Water vascular system) ও নালিকাপদ', exc: 'অ্যামিবোসাইট ও ডার্মাল ব্র্যাঙ্কিয়া', rep: 'Asterias (তারামাছ), Echinus, Holothuria' },
    { name: 'Chondrichthyes (তরুণাস্থিময় মাছ)', body: 'প্ল্যাকয়েড আঁইশ, ৫–৭ জোড়া অনাবৃত ফুলকা, হেটারোসার্কাল পুচ্ছ', circ: '২ প্রকোষ্ঠযুক্ত ভেনাস হার্ট ও রক্তে ইউরিয়া', exc: 'মেসোনেফ্রিক বৃক্ক (ইউরিয়া ধরে রাখে)', rep: 'Scoliodon (হাঙর), Torpedo, Pristis' },
    { name: 'Osteichthyes (অস্থিময় মাছ)', body: 'সাইক্লয়েড/টিনয়েড আঁইশ, কানকো (Operculum), পটকা ও হোমোসার্কাল লেজ', circ: '২ প্রকোষ্ঠযুক্ত ভেনাস হার্ট (একচক্রীয় সংবহন)', exc: 'মেসোনেফ্রিক বৃক্ক (মূলত অ্যামোনিয়া ত্যাগ)', rep: 'Labeo rohita, Tenualosa ilisha, Hippocampus' },
    { name: 'Amphibia (উভচর)', body: 'আঁইশবিহীন আর্দ্র গ্রন্থিময় ত্বক, নখরহীন ৪–৫ আঙুল', circ: '৩ প্রকোষ্ঠযুক্ত হৃৎপিণ্ড (২ অলিন্দ + ১ নিলয়)', exc: 'ব্যাঙাচিতে অ্যামোনিয়া ও পূর্ণাঙ্গে ইউরিয়া ত্যাগী মেসোনেফ্রিক বৃক্ক', rep: 'Hoplobatrachus (সোনাব্যাঙ), Bufo, Salamandra' },
    { name: 'Aves (পাখি)', body: 'পালকে আবৃত দেহ, বায়ুভর্তি অস্থি (Pneumatic) ও ডানা', circ: '৪ প্রকোষ্ঠযুক্ত হৃৎপিণ্ড (কেবল ডান অ্যার্টিক আর্চ)', exc: 'মেটানেফ্রিক বৃক্ক (মূত্রাশয় অনুপস্থিত, ইউরিক অ্যাসিড ত্যাগ)', rep: 'Copsychus saularis (দোয়েল), Columba, Struthio' },
  ];

  const allTaxaNames = taxa.map((t) => t.name);
  const allTaxaExc = taxa.map((t) => t.exc);
  const allTaxaBody = taxa.map((t) => t.body);

  taxa.forEach((tx, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানের শ্রেণিবিন্যাসে "${tx.body}" — এই অনন্য দেহ-গঠনটি নিচের কোন পর্ব বা শ্রেণির বৈশিষ্ট্য?`,
        correct: tx.name,
        distractors: distinctStringOpts(tx.name, allTaxaNames, idx),
        explanation: `${tx.name}-এর মূল শনাক্তকারী দেহ-গঠন: ${tx.body}। উদাহরণ: ${tx.rep}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · পর্ব ও শ্রেণির তুলনা',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'board',
        question: `"${tx.name}" গোষ্ঠীভুক্ত প্রাণীদের প্রধান রেচন অঙ্গ বা বর্জ্য নিষ্কাশন পদ্ধতি কোনটি?`,
        correct: tx.exc,
        distractors: distinctStringOpts(tx.exc, allTaxaExc, idx + 3),
        explanation: `${tx.name}-এ রেচন ও অভিস্রবণ নিয়ন্ত্রণ করে ${tx.exc}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · তুলনামূলক রেচন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${tx.rep}" উদাহরণসমূহ কোন প্রাণিগোষ্ঠীর অন্তর্ভুক্ত এবং তাদের প্রধান গঠন বৈশিষ্ট্য কী?`,
        correct: `${tx.name} — ${tx.body}`,
        distractors: distinctStringOpts(`${tx.name} — ${tx.body}`, taxa.map((y) => `${y.name} — ${y.body}`), idx + 5),
        explanation: `${tx.rep} হলো ${tx.name} গোষ্ঠীর প্রতিনিধি (${tx.circ})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · প্রতিনিধি ও গঠন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch1_taxonomy',
        visualLessonId: 'mitosis_cell',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${tx.name}" শ্রেণি বা পর্বে সংবহন ও পরিবহন ব্যবস্থা কীরূপ?`,
        correct: tx.circ,
        distractors: distinctStringOpts(tx.circ, taxa.map((y) => y.circ), idx + 7),
        explanation: `${tx.name}-এর পরিবহন ব্যবস্থা: ${tx.circ}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১ · তুলনামূলক সংবহন',
      })
    );
    void allTaxaBody;
  });

  // 8. Organismal Specifics: Hydra, Grasshopper, Labeo rohita Quick Count & Fact Drills (18 × 2 = 36 MCQs)
  const bio2AnimalDrills = [
    { q: 'হাইড্রার আদর্শ দেহে প্রধানত কত ধরনের কোষ ও কত প্রকার নেমাটোসিস্ট থাকে?', a: 'এপিডার্মিসে ৭ ধরনের কোষ ও ভলভেন্ট-পেনিট্র্যান্টসহ ৪ প্রকার নেমাটোসিস্ট', exp: 'বিজ্ঞানী ভার্নার হাইড্রায় ৪ প্রকার নেমাটোসিস্ট (স্টিনোটিল/পেনিট্র্যান্ট, ভলভেন্ট, স্ট্রেপটোলিন গ্লুটিন্যান্ট ও স্টেরিওলিন গ্লুটিন্যান্ট) শনাক্ত করেন।' },
    { q: 'ঘাসফড়িংয়ের (Poekilocerus pictus) বক্ষ অঞ্চলে কত জোড়া পা, কত জোড়া ডানা ও কত জোড়া শ্বাসরন্ধ্র (Spiracles) থাকে?', a: '৩ জোড়া সন্ধিযুক্ত পা, ২ জোড়া ডানা এবং বক্ষে ২ জোড়া + উদরে ৮ জোড়া = ১০ জোড়া স্পাইরাকল', exp: 'ঘাসফড়িংয়ের ৩ জোড়া পা ও ২ জোড়া ডানা বক্ষীয় খণ্ডকে এবং ১০ জোড়া শ্বাসরন্ধ্রের মধ্যে ২ জোড়া বক্ষে ও ৮ জোড়া উদরে থাকে।' },
    { q: 'রুই মাছের (Labeo rohita) প্রতিটি দেহে কয় জোড়া ফুলকা আর্চ, কতটি পাখনা ও হৃৎপিণ্ডে কয়টি প্রকোষ্ঠ থাকে?', a: '৪ জোড়া ফুলকা (ফুলকা আর্চ), ৭টি পাখনা (৩টি বিজোড় + ২ জোড়া) এবং ২ প্রকোষ্ঠযুক্ত ভেনাস হার্ট', exp: 'রুই মাছের ভেনাস হার্টে ১টি অলিন্দ ও ১টি নিলয় (তাছাড়া সাইনাস ভেনোসাস ও বাল্বাস আর্টারিওসাস উপপ্রকোষ্ঠ) ও মোট ৭টি পাখনা থাকে।' },
    { q: 'একটি ঘাসফড়িংয়ের প্রতি পুঞ্জাক্ষিতে আনুমানিক কতটি ওমাটিডিয়াম (Ommatidia) থাকে এবং তার দৃষ্টি কেমন?', a: 'প্রায় ২,০০০টি ওমাটিডিয়াম (মোজাইক দৃষ্টি — উজ্জ্বল আলোয় অ্যাপজিশন ও মৃদু আলোয় সুপারপজিশন)', exp: 'প্রতিটি পুঞ্জাক্ষিতে ~২,০০০টি ষড়ভুজাকার ওমাটিডিয়াম থাকে; ৩টি সরলাক্ষি বা ওসেলিও থাকে।' },
    { q: 'হাইড্রায় অযৌন মুকুলোদ্গম, যৌন জননের শুক্রাশয়-ডিম্বাশয়ের অবস্থান ও মিঠা পানির শৈবালের মিথোজীবিতা কেমন?', a: 'ঊর্ধ্বাংশে মোচাকার শুক্রাশয়, নিম্নাংশে গোল ডিম্বাশয় ও গ্যাস্ট্রোডার্মিসে Zoochlorella শৈবাল', exp: 'Hydra viridissima-র এন্ডোডার্মাল কোষে সবুজ Zoochlorella (Chlorella vulgaris) মিথোজীবী হিসেবে বাস করে।' },
    { q: 'ঘাসফড়িংয়ের পৌষ্টিকনালির কোন অংশে ৬টি চুনময় বা কাইটিনময় দাঁতযুক্ত গিজার্ড (প্রোভেন্ট্রিকুলাস) এবং কতটি হেপাটিক সিকা থাকে?', a: 'স্টোমোডিয়াম বা ফোরগাটের শেষে গিজার্ড এবং মেসেন্টেরন ও স্টোমোডিয়ামের সংযোগে ৬ জোড়া (১২টি) হেপাটিক সিকা', exp: '৬ জোড়া ফাঁপা শঙ্কু-আকৃতির হেপাটিক সিকা পাচক রস ক্ষরণ করে ও গিজার্ডের ৬টি দাঁত খাদ্য চূর্ণ করে।' },
    { q: 'রুই মাছের বায়ুথলি (পটকা) ও পার্শ্বরেখা তন্ত্র (Lateral line)-এর প্রধান কাজ কী?', a: 'রেটিয়া মিরাবিলিয়ার মাধ্যমে গ্যাস নিয়ন্ত্রণ করে প্লবতা রক্ষা (পটকা) ও পানির কম্পন-চাপ অনুভব (পার্শ্বরেখা)', exp: 'পটকার অক্সিজেন-নাইট্রোজেন-CO₂ গ্যাস লাল গ্রন্থি বা রেড গ্ল্যান্ড থেকে আসে এবং নিউম্যাটিক ডাক্ট গলবিলের সাথে যুক্ত।' },
    { q: 'হাইড্রার চলনের মধ্যে দ্রুত দীর্ঘ দূরত্ব অতিক্রমে ব্যবহৃত "ডিগবাজি" (Somersaulting) ও ধীরে চলা "লুপিং" চলনের পার্থক্য কী?', a: 'লুপিং শুঁয়োপোকার মতো দেহ বাঁকিয়ে চলে, কিন্তু সমারসল্টিংয়ে কর্ষিকা ও পদতল পর্যায়ক্রমে উল্টে দ্রুত লুপ তৈরি করে', exp: 'সবচেয়ে দ্রুত ও সাধারণ দীর্ঘ চলন হলো সমারসল্টিং; এছাড়া গ্লাইডিং, ভাসা, সাঁতার ও আরোহণ চলনও আছে।' },
    { q: 'ঘাসফড়িংয়ের মস্তকের অংশবিশেষে ৫ প্রকারের মুখোপাঙ্গ কী কী দিয়ে গঠিত (ল্যাব্রাম, ম্যান্ডিবল, ম্যাক্সিলা, ল্যাবিয়াম, হাইপোফ্যারিংক্স)?', a: 'ম্যান্ডিবুলেট বা চর্বণ-দংশন (Biting and Chewing) প্রকারের মুখোপাঙ্গ', exp: '১টি ল্যাব্রাম, ১ জোড়া শক্ত ম্যান্ডিবল, ১ জোড়া ম্যাক্সিলা, ১টি ল্যাবিয়াম (নিম্ন ওষ্ঠ) ও ১টি হাইপোফ্যারিংক্স (উপজিহ্বা)।' },
    { q: 'রুই মাছের প্রধান ২ জোড়া ও ৩ বিজোড় পাখনার মধ্যে কোন দুটি জোড় পাখনা এবং কোনটি হোমোসার্কাল?', a: 'বক্ষ (Pectoral) ও শ্রোণি (Pelvic) জোড় পাখনা; পৃষ্ঠ, পায়ু ও পুচ্ছ (হোমোসার্কাল সমদ্বিখণ্ডিত) বিজোড় পাখনা', exp: 'রুই মাছের লেজের বা পুচ্ছ পাখনার দুটি লোব সমান আকারের বলে একে হোমোসার্কাল পাখনা বলে।' },
  ];

  const allA = bio2AnimalDrills.map((d) => d.a);
  bio2AnimalDrills.forEach((d, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_2',
        chapterId: 'bio2_ch2_animal_id',
        visualLessonId: 'heart_cardiac',
        hscLevel: '12',
        difficulty: 'medical',
        question: d.q,
        correct: d.a,
        distractors: distinctStringOpts(d.a, allA, idx),
        explanation: d.exp,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ২ · হাইড্রা-ঘাসফড়িং-রুইমাছ',
      })
    );
  });

  return list;
}
