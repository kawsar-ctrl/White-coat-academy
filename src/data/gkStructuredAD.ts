import { McqQuestion } from '../types/learning';
import { buildMcq } from './bioQuestionHelpers';

function pickPool(pool: string[], exclude: string, seed: number): string[] {
  const out: string[] = [];
  const normEx = exclude.trim();
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length];
    if (cand.trim() !== normEx && !out.includes(cand)) out.push(cand);
  }
  return out;
}

export function buildGkStructuredAD(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `gksad_${String(seq++).padStart(4, '0')}`;

  // 1. Human Body & High-Yield Clinical Facts for Medical GK (55 × 2 = 110 MCQs)
  const medFacts = [
    { key: 'মানবদেহের বৃহত্তম অঙ্গ (বাহ্যিক) ও বৃহত্তম অভ্যন্তরীণ গ্রন্থি', val: 'বৃহত্তম অঙ্গ ত্বক (Skin) ও বৃহত্তম গ্রন্থি যকৃত (Liver)' },
    { key: 'মানবদেহের দীর্ঘতম ও ক্ষুদ্রতম অস্থি (Bone)', val: 'দীর্ঘতম ফিমার (ঊর্বস্থি) ও ক্ষুদ্রতম মধ্যকর্ণের স্টেপিস (Stapes)' },
    { key: 'মানবদেহের কঠিনতম পদার্থ (Hardest substance)', val: 'দাঁতের এনামেল (Enamel — ক্যালসিয়াম হাইড্রোক্সিঅ্যাপাটাইট)' },
    { key: 'প্রাপ্তবয়স্ক সুস্থ মানুষের স্বাভাবিক রক্তচাপ ও হৃৎস্পন্দন', val: 'রক্তচাপ ১২০/৮০ mmHg এবং বিশ্রামাবস্থায় হৃৎস্পন্দন ~৭২ বিট/মিনিট' },
    { key: 'মানুষের ধমনি রক্তের স্বাভাবিক pH এবং দেহের স্বাভাবিক তাপমাত্রা', val: 'pH ৭.৩৫–৭.৪৫ (প্রায় ৭.৪, সামান্য ক্ষারীয়) এবং তাপমাত্রা ৯৮.৬°F বা ৩৭°C' },
    { key: 'লোহিত রক্তকণিকা (RBC), অণুচক্রিকা ও শ্বেত রক্তকণিকার গড় আয়ুষ্কাল', val: 'RBC ~১২০ দিন, অণুচক্রিকা ~৫–৯ দিন এবং শ্বেতকণিকা ধরনের ওপর নির্ভরশীল (~১–১৫ দিন)' },
    { key: 'পূর্ণবয়স্ক মানবদেহে মোট অস্থি, করোটিক স্নায়ু ও সুষুম্না স্নায়ুর সংখ্যা', val: '২০৬টি অস্থি, ১২ জোড়া করোটিক স্নায়ু (Cranial) ও ৩১ জোড়া সুষুম্না স্নায়ু (Spinal)' },
    { key: 'সর্বজনীন রক্তদাতা (Universal RBC Donor) ও সর্বজনীন রক্তগ্রহীতা গ্রুপ', val: 'যথাক্রমে "O নেগেটিভ (O⁻)" এবং "AB পজিটিভ (AB⁺)"' },
    { key: 'হৃৎপিণ্ডের প্রাকৃতিক পেসমেকার (Natural Pacemaker)', val: 'সাইনো-অ্যাট্রিয়াল নোড (SA Node — ডান অলিন্দে অবস্থিত)' },
    { key: 'রক্তে স্বাভাবিক গ্লুকোজ (খালি পেটে) ও হিমোগ্লোবিনের পরিমাণ', val: 'খালি পেটে গ্লুকোজ ৩.৯–৫.৫ mmol/L (~৭০–১০০ mg/dL); হিমোগ্লোবিন ১২–১৭ g/dL' },
    { key: 'বাইরে থেকে সূর্যালোকের উপস্থিতিতে মানবত্বকে প্রাকৃতিকভাবে উৎপন্ন ভিটামিন', val: 'ভিটামিন ডি (ক্যালসিফেরল)' },
    { key: 'মানব অন্ত্রে উপকারী ব্যাকটেরিয়া (E. coli) দ্বারা সংশ্লেষিত ভিটামিন', val: 'ভিটামিন কে এবং ভিটামিন বি১২ / বায়োটিন' },
    { key: 'দেহের রক্তে অক্সিজেন পরিবহনকারী ধাতব প্রোটিন ও তার কেন্দ্রীয় মৌল', val: 'হিমোগ্লোবিন — কেন্দ্রে লৌহ বা আয়রন (Fe²⁺)' },
    { key: 'রক্ত জমাট বাঁধায় সহায়তা করে কোন ভিটামিন ও কোন খনিজ আয়ন', val: 'ভিটামিন কে (Vitamin K) এবং ক্যালসিয়াম আয়ন (Ca²⁺)' },
    { key: 'থাইরয়েড গ্রন্থি থেকে থাইরক্সিন হরমোন তৈরিতে অপরিহার্য খনিজ মৌল', val: 'আয়োডিন (Iodine — অভাবে গলগণ্ড/গয়টার হয়)' },
    { key: 'অগ্নাশয়ের আইলেটস অব ল্যাঙ্গারহ্যান্সের বিটা (β) কোষ নিঃসৃত হরমোন', val: 'ইনসুলিন (রক্তে গ্লুকোজের মাত্রা কমায়; অভাব বা রেজিস্ট্যান্সে ডায়াবেটিস)' },
    { key: 'মানবদেহের "মাস্টার গ্ল্যান্ড" বা প্রভু গ্রন্থি ও মস্তিষ্কের ভারসাম্য রক্ষাকারী অংশ', val: 'যথাক্রমে পিটুইটারি গ্রন্থি (হাইপোফাইসিস) এবং সেরেবেলাম (Cerebellum)' },
    { key: 'কিডনি বা বৃক্কের গঠনগত ও কার্যকরী একক এবং ফুসফুসের গ্যাস বিনিময় একক', val: 'যথাক্রমে নেফ্রন (Nephron — প্রতি কিডনিতে ~১০–১২ লক্ষ) এবং অ্যালভিওলাস' },
    { key: 'স্বাভাবিক চোখের নিকটবিন্দু (স্পষ্ট দর্শনের ন্যূনতম দূরত্ব) ও ক্ষীণদৃষ্টি (Myopia) প্রতিকার', val: 'নিকটবিন্দু ২৫ cm; ক্ষীণদৃষ্টি বা মায়োপিয়া প্রতিকারে অবতল (Concave) লেন্স' },
    { key: 'দীর্ঘদৃষ্টি (Hypermetropia) ও বার্ধক্যজনিত চালশে (Presbyopia) প্রতিকার লেন্স', val: 'দীর্ঘদৃষ্টিতে উত্তল (Convex) লেন্স এবং চালশেতে বাইফোকাল/প্রগ্রেসিভ লেন্স' },
    { key: 'মানুষের দেহকোষে মোট ক্রোমোজোম ও লিঙ্গ নির্ধারক ক্রোমোজোম সংখ্যা', val: '২৩ জোড়া (৪৬টি): ২২ জোড়া অটোজোম + ১ জোড়া সেক্স ক্রোমোজোম (XX বা XY)' },
    { key: 'অক্সিজেনবাহী ও কার্বন ডাই-অক্সাইডবাহী ব্যতিক্রমী ধমনি ও শিরা', val: 'পালমোনারি ধমনি (CO₂-সমৃদ্ধ রক্ত বহন করে) ও পালমোনারি শিরা (O₂-সমৃদ্ধ রক্ত বহন করে)' },
    { key: 'পিত্তরস (Bile) কোথায় তৈরি হয় এবং কোথায় সাময়িকভাবে জমা থাকে', val: 'তৈরি হয় যকৃতে (Liver) এবং জমা থাকে পিত্তথলিতে (Gallbladder)' },
    { key: 'বংশগতিবিদ্যার তথ্য অনুযায়ী কোন রোগটি সাধারণত X-সংযুক্ত প্রচ্ছন্ন (মা থেকে পুত্রের) হয়', val: 'হিমোফিলিয়া ও লাল-সবুজ বর্ণান্ধতা (Color Blindness)' },
    { key: 'পানিবাহিত, বায়ুবাহিত ও রক্তবাহিত তিনটি প্রসিদ্ধ রোগের উদাহরণ', val: 'পানিবাহিত কলেরা-টাইফয়েড-হেপাটাইটিস A; বায়ুবাহিত যক্ষ্মা-হাম; রক্তবাহিত হেপাটাইটিস B-C ও HIV' },
    { key: 'গাউট বা গেঁটেবাত রোগের জন্য রক্তে কোন উপাদানের ক্রিস্টাল জমা হয়', val: 'ইউরিক অ্যাসিড (Uric Acid)' },
    { key: 'মানব মস্তিষ্কের গড় ওজন এবং সেরিব্রাল কর্টেক্সের কাজ', val: 'গড় ওজন ~১.৩৫–১.৪ kg; বুদ্ধি, স্মৃতি ও ঐচ্ছিক ক্রিয়ার কেন্দ্র' },
    { key: 'এক গ্রাম শর্করা, প্রোটিন ও চর্বি থেকে প্রাপ্ত গড় ক্যালরি শক্তি', val: 'শর্করা ও প্রোটিন ~৪ kcal/g, চর্বি (Lipid) সর্বাধিক ~৯ kcal/g' },
    { key: 'প্রশম বা নিরাপদ BMI (Body Mass Index) পরিসীমা (WHO সাধারণ মানদণ্ড)', val: '১৮.৫ থেকে ২৪.৯ kg/m² (৩০ বা তার বেশি স্থূলতা/Obesity)' },
    { key: 'দেহের "বিপাকীয় শক্তিঘর" ও "প্রোটিন কারখানা" কোষীয় অঙ্গাণু', val: 'যথাক্রমে মাইটোকন্ড্রিয়া (ATP উৎপাদন) ও রাইবোজোম (প্রোটিন সংশ্লেষণ)' },
  ];
  const mfKeyPool = medFacts.map((m) => m.key);
  const mfValPool = medFacts.map((m) => m.val);
  medFacts.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'medical',
        question: `চিকিৎসা ও মানবদেহ সম্পর্কিত সাধারণ জ্ঞান: "${m.key}" নিচের কোনটি?`,
        correct: m.val, distractors: pickPool(mfValPool, m.val, idx + 2),
        explanation: `${m.key}: ${m.val}।`,
        reference: 'সাধারণ জ্ঞান · মানবদেহ ও চিকিৎসা বিজ্ঞান',
      }),
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'dental',
        question: `"${m.val}" — চিকিৎসা সাধারণ জ্ঞানের এই তথ্যটি কোন বিষয়ের জন্য প্রযোজ্য?`,
        correct: m.key, distractors: pickPool(mfKeyPool, m.key, idx + 4),
        explanation: `${m.key} → ${m.val}।`,
        reference: 'সাধারণ জ্ঞান · প্রাত্যহিক চিকিৎসাবিজ্ঞান',
      })
    );
  });

  // 2. High-Frequency Acronyms in Science, Health & International Affairs (60 × 2 = 120 MCQs)
  const acronyms = [
    { abbr: 'DNA ও RNA', full: 'Deoxyribonucleic Acid এবং Ribonucleic Acid' },
    { abbr: 'AIDS ও HIV', full: 'Acquired Immunodeficiency Syndrome এবং Human Immunodeficiency Virus' },
    { abbr: 'SARS ও MERS', full: 'Severe Acute Respiratory Syndrome এবং Middle East Respiratory Syndrome' },
    { abbr: 'BCG (যক্ষ্মা টিকা)', full: 'Bacillus Calmette–Guérin' },
    { abbr: 'ELISA (ডায়াগনস্টিক)', full: 'Enzyme-Linked Immunosorbent Assay' },
    { abbr: 'RT-PCR', full: 'Reverse Transcription Polymerase Chain Reaction' },
    { abbr: 'MRI ও CT Scan', full: 'Magnetic Resonance Imaging এবং Computed Tomography' },
    { abbr: 'ECG ও EEG', full: 'Electrocardiogram এবং Electroencephalogram' },
    { abbr: 'LASER', full: 'Light Amplification by Stimulated Emission of Radiation' },
    { abbr: 'RADAR ও SONAR', full: 'Radio Detection and Ranging এবং Sound Navigation and Ranging' },
    { abbr: 'LED ও LCD', full: 'Light Emitting Diode এবং Liquid Crystal Display' },
    { abbr: 'GPS ও GIS', full: 'Global Positioning System এবং Geographic Information System' },
    { abbr: 'SIM ও PIN', full: 'Subscriber Identity Module এবং Personal Identification Number' },
    { abbr: 'ATM ও OTP', full: 'Automated Teller Machine এবং One-Time Password' },
    { abbr: 'USB ও PDF', full: 'Universal Serial Bus এবং Portable Document Format' },
    { abbr: 'WIFI ও LAN', full: 'Wireless Fidelity এবং Local Area Network' },
    { abbr: 'WHO ও UNICEF', full: 'World Health Organization এবং United Nations Children’s Fund' },
    { abbr: 'UNESCO ও UNHCR', full: 'UN Educational, Scientific and Cultural Organization এবং UN High Commissioner for Refugees' },
    { abbr: 'SAARC ও BIMSTEC', full: 'South Asian Association for Regional Cooperation এবং Bay of Bengal Initiative for Multi-Sectoral Technical and Economic Cooperation' },
    { abbr: 'BRICS ও ASEAN', full: 'Brazil-Russia-India-China-South Africa এবং Association of Southeast Asian Nations' },
    { abbr: 'NATO ও OIC', full: 'North Atlantic Treaty Organization এবং Organisation of Islamic Cooperation' },
    { abbr: 'IMF ও IBRD', full: 'International Monetary Fund এবং International Bank for Reconstruction and Development' },
    { abbr: 'GDP ও GNP', full: 'Gross Domestic Product এবং Gross National Product' },
    { abbr: 'HDI ও SDG', full: 'Human Development Index এবং Sustainable Development Goals' },
    { abbr: 'COP (জলবায়ু সম্মেলন)', full: 'Conference of the Parties (UNFCCC)' },
    { abbr: 'IPCC ও IUCN', full: 'Intergovernmental Panel on Climate Change এবং International Union for Conservation of Nature' },
    { abbr: 'BIRDEM ও ICDDR,B', full: 'Bangladesh Institute of Research and Rehabilitation in Diabetes, Endocrine and Metabolic Disorders এবং International Centre for Diarrhoeal Disease Research, Bangladesh' },
    { abbr: 'IEDCR ও DGHS', full: 'Institute of Epidemiology, Disease Control and Research এবং Directorate General of Health Services' },
    { abbr: 'BMDC ও DGDA', full: 'Bangladesh Medical & Dental Council এবং Directorate General of Drug Administration' },
    { abbr: 'BTRC ও BSTI', full: 'Bangladesh Telecommunication Regulatory Commission এবং Bangladesh Standards and Testing Institution' },
  ];
  const acAbbrPool = acronyms.map((a) => a.abbr);
  const acFullPool = acronyms.map((a) => a.full);
  acronyms.forEach((a, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'board',
        question: `মেডিকেল ভর্তি ও সাধারণ জ্ঞানে বহুল ব্যবহৃত "${a.abbr}"-এর সঠিক পূর্ণরূপ কোনটি?`,
        correct: a.full, distractors: pickPool(acFullPool, a.full, idx + 2),
        explanation: `${a.abbr} = ${a.full}।`,
        reference: 'সাধারণ জ্ঞান · গুরুত্বপূর্ণ সংক্ষিপ্ত ও পূর্ণরূপ',
      }),
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'dental',
        question: `"${a.full}"-এর প্রচলিত সংক্ষিপ্ত রূপ (Acronym) কোনটি?`,
        correct: a.abbr, distractors: pickPool(acAbbrPool, a.abbr, idx + 4),
        explanation: `${a.full} → ${a.abbr}।`,
        reference: 'সাধারণ জ্ঞান · Acronyms & Abbreviations',
      })
    );
  });

  // 3. World Famous Books, Historical Leaders, Nobel Peace & Global Awards (70 × 2 = 140 MCQs)
  const worldBooksLeaders = [
    { item: 'The Republic (দার্শনিক গ্রন্থ)', info: 'প্রাচীন গ্রিক দার্শনিক প্লেটো (সক্রেটিসের শিষ্য ও অ্যারিস্টটলের গুরু)' },
    { item: 'Politics ও Nicomachean Ethics', info: 'রাষ্ট্রবিজ্ঞান ও প্রাণিবিজ্ঞানের জনক অ্যারিস্টটল' },
    { item: 'The Wealth of Nations (১৭৭৬)', info: 'আধুনিক অর্থনীতির জনক অ্যাডাম স্মিথ' },
    { item: 'Das Kapital ও Communist Manifesto', info: 'কার্ল মার্ক্স (ও ফ্রেডরিখ এঙ্গেলস)' },
    { item: 'The Prince (১৫৩২)', info: 'আধুনিক রাষ্ট্রচিন্তার পথিকৃৎ নিকোলো ম্যাকিয়াভেলি ("শেষ লক্ষ্য উপায়কে বৈধ করে")' },
    { item: 'The Social Contract (সামাজিক চুক্তি)', info: 'ফরাসি দার্শনিক জ্যাঁ-জ্যাক রুশো ("মানুষ স্বাধীন হয়ে জন্মায়, কিন্তু সর্বত্র শৃঙ্খলিত")' },
    { item: 'A Brief History of Time ও The Grand Design', info: 'তাত্ত্বিক পদার্থবিদ স্টিফেন হকিং (কৃষ্ণগহ্বর ও হকিং বিকিরণ)' },
    { item: 'Principia Mathematica (১৬৮৭)', info: 'স্যার আইজ্যাক নিউটন (গতির সূত্র ও মহাকর্ষ তত্ত্ব)' },
    { item: 'Long Walk to Freedom', info: 'দক্ষিণ আফ্রিকার বর্ণবাদবিরোধী অবিসংবাদিত নেতা নেলসন ম্যান্ডেলা (১৯৯৩ নোবেল শান্তি)' },
    { item: 'Wings of Fire', info: 'ভারতের "মিসাইল ম্যান" ও প্রাক্তন রাষ্ট্রপতি ড. এ. পি. জে. আব্দুল কালাম' },
    { item: 'The Story of My Experiments with Truth', info: 'মহাত্মা গান্ধী (অহিংস আন্দোলনের প্রবক্তা)' },
    { item: 'Mein Kampf (১৯২৫)', info: 'অ্যাডলফ হিটলার' },
    { item: 'War and Peace ও Anna Karenina', info: 'রুশ মহা-ঔপন্যাসিক লিও টলস্টয়' },
    { item: 'Crime and Punishment ও The Brothers Karamazov', info: 'রুশ মনস্তাত্ত্বিক ঔপন্যাসিক ফিওদোর দস্তয়েভস্কি' },
    { item: 'Iliad ও Odyssey', info: 'প্রাচীন গ্রিক মহাকবি হোমার (ট্রয়ের যুদ্ধ ও ওডিসিউসের গল্প)' },
    { item: 'শাহনামা (পারস্যের মহাকাব্য)', info: 'মহাকবি ফেরদৌসী' },
    { item: 'গুলিস্তাঁ ও বোস্তাঁ', info: 'ফারসি কবি শেখ সাদী' },
    { item: 'ড. মুহাম্মদ ইউনূস ও গ্রামীণ ব্যাংক (২০০৬)', info: 'ক্ষুদ্রঋণের মাধ্যমে দারিদ্র্য বিমোচনের জন্য বাংলাদেশ প্রথম নোবেল শান্তি পুরস্কার লাভ করে' },
    { item: 'স্যার ফজলে হাসান আবেদ (ব্র্যাক — BRAC)', info: 'বিশ্বের অন্যতম বৃহৎ এনজিও ব্র্যাক প্রতিষ্ঠাতা ও ২০১৫ বিশ্ব খাদ্য পুরস্কার বিজয়ী' },
    { item: 'প্রথম নারী নোবেল বিজয়ী (১৯০৩) ও প্রথম মুসলিম নারী শান্তিতে নোবেল', info: 'যথাক্রমে মাদাম মারি কুরি (১৯০৩) এবং শিরিন এবাদি (ইরান, ২০০৩; সর্বকনিষ্ঠ মালালা ইউসুফজাই ২০১৪)' },
    { item: 'শান্তিতে নোবেল পুরস্কার প্রদানের শহর (অন্যান্য ৫টি স্টকহোমে)', info: 'নরওয়ের রাজধানী অসলো থেকে (অসলোতে শান্তি, সুইডেনের স্টকহোমে বাকি ৫টি)' },
    { item: 'ম্যাগসাইসাই পুরস্কার ("এশিয়ার নোবেল")', info: 'ফিলিপাইনের প্রয়াত প্রেসিডেন্ট র‍্যামন ম্যাগসাইসাইয়ের নামে (১৯৫৭ সাল থেকে প্রদত্ত)' },
    { item: 'বুকার পুরস্কার (Booker Prize) ও পুলিৎজার পুরস্কার', info: 'যথাক্রমে ইংরেজি ভাষার শ্রেষ্ঠ কথাসাহিত্য (যুক্তরাজ্য) ও সাংবাদিকতা-সাহিত্যের সর্বোচ্চ মার্কিন সম্মাননা' },
    { item: 'আব্রাহাম লিংকন (১৬তম মার্কিন প্রেসিডেন্ট)', info: '১৮৬৩ সালে দাসপ্রথা বিলুপ্তি ঘোষণা ও গেটিসবার্গ ভাষণ ("Government of the people, by the people, for the people")' },
    { item: 'মার্টিন লুথার কিং জুনিয়র (১৯৬৩)', info: 'যুক্তরাষ্ট্রের নাগরিক অধিকার আন্দোলনের নেতা ("I Have a Dream" ভাষণ; ১৯৬৪ নোবেল শান্তি)' },
    { item: 'মাদার তেরেসা (মিশনারিজ অব চ্যারিটি, কলকাতা)', info: 'আর্তমানবতার সেবায় ১৯৭৯ সালে নোবেল শান্তি ও ১৯৭১-এ বাংলাদেশ শরণার্থী সেবা' },
    { item: 'বিখ্যাত চিত্রকর্ম "মোনালিসা" ও "দ্য লাস্ট সাপার"', info: 'রেনেসাঁসের মহাশিল্পী লিওনার্দো দা ভিঞ্চি (লুভর জাদুঘর, প্যারিস)' },
    { item: 'বিখ্যাত চিত্রকর্ম "গুয়ের্নিকা" (Guernica)', info: 'স্প্যানিশ কিউবিস্ট শিল্পী পাবলো পিকাসো (যুদ্ধের বিভীষিকা)' },
    { item: '"দ্য স্টারি নাইট" (Starry Night) ও "সানফ্লাওয়ার্স"', info: 'ডাচ পোস্ট-ইমপ্রেশনিস্ট শিল্পী ভিনসেন্ট ভ্যান গঘ' },
    { item: 'আইফেল টাওয়ার (প্যারিস) ও স্ট্যাচু অব লিবার্টি (নিউইয়র্ক)', info: 'যথাক্রমে গুস্তাভ আইফেল (১৮৮৯) এবং ফ্রান্স কর্তৃক যুক্তরাষ্ট্রকে উপহার (ফ্রেদেরিক বার্তোলদি)' },
    { item: 'পেরিস্কোপ, পিরামিড (গিজা), কলোসিয়াম (রোম) ও অ্যাংকর ওয়াট (কম্বোডিয়া)', info: 'বিশ্ববিখ্যাত প্রাচীন সভ্যতার স্থাপত্য ও কম্বোডিয়ার অ্যাংকর ওয়াট বৃহত্তম ধর্মীয় মন্দির চত্বর' },
    { item: 'ব্রিটিশ সাম্রাজ্যের "মুক্তার মুকুট" বনাম ভারতের স্বাধীনতা', info: '১৫ আগস্ট ১৯৪৭ ভারত ও ১৪ আগস্ট ১৯৪৭ পাকিস্তান স্বাধীনতা লাভ' },
    { item: 'কোরিয়ার বিভক্তি (১৯৪৫–১৯৪৮) ও জার্মানির পুনরেকত্রীকরণ', info: 'বার্লিন প্রাচীর পতন ৯ নভেম্বর ১৯৮৯ এবং দুই জার্মানি পুনর্মিলন ৩ অক্টোবর ১৯৯০' },
    { item: 'চীন-তাইওয়ান প্রণালি ও পানামা খাল হস্তান্তর', info: '১৯৯৯ সালের ৩১ ডিসেম্বর যুক্তরাষ্ট্র পানামার কাছে পানামা খালের সম্পূর্ণ নিয়ন্ত্রণ হস্তান্তর করে' },
    { item: 'যুক্তরাষ্ট্রের জাতীয় স্মারক ও ওয়াশিংটন মনুমেন্ট বনাম ব্রিটিশ ম্যাগনা কার্টা', info: 'যুক্তরাষ্ট্রের সর্বোচ্চ আদালত সুপ্রিম কোর্ট (৯ বিচারপতি, আজীবন মেয়াদ)' },
  ];
  const wblItemPool = worldBooksLeaders.map((w) => w.item);
  const wblInfoPool = worldBooksLeaders.map((w) => w.info);
  worldBooksLeaders.forEach((w, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'medical',
        question: `বিশ্ব ইতিহাস, সাহিত্য ও সম্মাননা বিষয়ক "${w.item}" সম্পর্কে সঠিক তথ্য কোনটি?`,
        correct: w.info, distractors: pickPool(wblInfoPool, w.info, idx + 3),
        explanation: `${w.item}: ${w.info}।`,
        reference: 'সাধারণ জ্ঞান · বিশ্ববরেণ্য গ্রন্থ, ব্যক্তিত্ব ও পুরস্কার',
      }),
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_health_intl', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'dental',
        question: `"${w.info}" — বর্ণিত বিবরণটি নিচের কোন গ্রন্থ, পুরস্কার বা ঐতিহাসিক ব্যক্তিত্বের সাথে যুক্ত?`,
        correct: w.item, distractors: pickPool(wblItemPool, w.item, idx + 5),
        explanation: `${w.item} → ${w.info}।`,
        reference: 'সাধারণ জ্ঞান · আন্তর্জাতিক সাধারণ জ্ঞান',
      })
    );
  });

  // 4. Bangladesh Economy, Governance, Armed Forces, Diplomacy & Climate Resilience (70 × 2 = 140 MCQs)
  const bdGovEco = [
    { item: 'বাংলাদেশের প্রতিরক্ষা ও মুক্তিযুদ্ধভিত্তিক দিবস: সশস্ত্র বাহিনী দিবস', val: '২১ নভেম্বর (১৯৭১ সালের এ দিনে সেনা-নৌ-বিমান বাহিনী সম্মিলিত আক্রমণ শুরু করে)' },
    { item: 'বাংলাদেশ পুলিশের সর্বোচ্চ ও প্রথম নারী সদস্যবৃন্দসহ প্রতিষ্ঠাকাল', val: 'রাজারবাগ পুলিশ লাইনস ২৫ মার্চ ১৯৭১-এ প্রথম সশস্ত্র প্রতিরোধ গড়ে তোলে' },
    { item: 'বর্ডার গার্ড বাংলাদেশ (BGB) ও পূর্বসূরি ইপিআর (EPR)', val: '১৭৯৫ সালে রামগড় লোকাল ব্যাটালিয়ন; ২০০৯ সালের পর বর্তমান নাম BGB' },
    { item: 'বাংলাদেশ কোস্ট গার্ড ও ফায়ার সার্ভিস ও সিভিল ডিফেন্স', val: 'সমুদ্র উপকূল রক্ষায় কোস্ট গার্ড (১৯৯৫) ও জরুরি দুর্যোগ মোকাবিলায় ফায়ার সার্ভিস' },
    { item: 'জাতীয় মানবাধিকার কমিশন (NHRC) ও দুর্নীতি দমন কমিশন (দুদক / ACC)', val: 'দুদক প্রতিষ্ঠিত ২০০৪ সালে (আইন ২০০৪) এবং মানবাধিকার কমিশন ২০০৯ সালে' },
    { item: 'বাংলাদেশ তথ্য অধিকার আইন ও জাতীয় তথ্য কমিশন', val: 'তথ্য অধিকার আইন ২০০৯ সালে প্রণীত হয়' },
    { item: 'জাতীয় জরুরি সেবা হেল্পলাইন ৯৯৯ এবং শিশু-নারী সহায়তা হেল্পলাইন ১০৯', val: 'পুলিশ-ফায়ার-অ্যাম্বুলেন্স সেবা ৯৯৯ এবং স্বাস্থ্য বাতায়ন ১৬২৬৩ ও নারী-শিশু সহায়তা ১০৯' },
    { item: 'বাংলাদেশের প্রথম ডিজিটাল জেলা ও ১ম সম্পূর্ণ সাক্ষর জেলা', val: 'প্রথম ডিজিটাল জেলা যশোর এবং প্রথম নিরক্ষরমুক্ত/সাক্ষরতায় এগোনো জেলা মাগুরা-লালমনিরহাট/জয়পুরহাট' },
    { item: 'সুপার সাইক্লোন সিডর (২০০৭), আইলা (২০০৯), আম্ফান (২০২০) ও মোখা (২০২৩)', val: 'বাংলাদেশের উপকূলীয় অঞ্চলে আঘাত হানা প্রধান ঘূর্ণিঝড়সমূহ ও সাইক্লোন প্রিপেয়ার্ডনেস প্রোগ্রাম (CPP)' },
    { item: 'সুন্দরবন সুরক্ষায় আন্তর্জাতিক দিবস ও বাংলাদেশের "বদ্বীপ পরিকল্পনা ২১০০"', val: 'বাংলাদেশ ডেল্টা প্ল্যান ২১০০ — জলবায়ু পরিবর্তন ও বদ্বীপ ব্যবস্থাপনায় শতবর্ষী মহাপরিকল্পনা' },
    { item: 'মুজিব জলবায়ু সমৃদ্ধি পরিকল্পনা ও বাংলাদেশ জলবায়ু পরিবর্তন ট্রাস্ট ফান্ড (BCCTF)', val: 'নিজস্ব অর্থায়নে ২০০৯-১০ সালে বিশ্বে প্রথম জলবায়ু পরিবর্তন ট্রাস্ট ফান্ড গঠন করে বাংলাদেশ' },
    { item: 'বাংলাদেশের জাতীয় বৃক্ষরোপণ অভিযান ও উপকূলীয় সবুজ বেষ্টনী', val: 'উপকূলে ম্যানগ্রোভ ও ঝাউবন তৈরি করে প্রাকৃতিক দুর্যোগ থেকে সুরক্ষা' },
    { item: 'জাতিসংঘ শান্তিরক্ষা মিশনে (UN Peacekeeping) বাংলাদেশের অবদান', val: '১৯৮৮ সালে UNIIMOG (ইরাক-ইরান) দিয়ে শুরু; দীর্ঘদিন ধরে অন্যতম শীর্ষ সৈন্য ও নারী পুলিশ প্রেরণকারী দেশ' },
    { item: 'সিয়েরা লিওনে বাংলা ভাষার মর্যাদা', val: 'বাংলাদেশি শান্তিরক্ষীদের অবদানের স্বীকৃতিস্বরূপ ২০০২ সালে সিয়েরা লিওন বাংলাকে অন্যতম সরকারি ভাষার মর্যাদা দেয়' },
    { item: 'বাংলাদেশকে প্রথম স্বীকৃতিদানকারী মুসলিম ও আফ্রিকান দেশ', val: 'আফ্রিকান প্রথম সেনেগাল (১ ফেব্রুয়ারি ১৯৭২) এবং আরব প্রথম ইরাক (৮ জুলাই ১৯৭২)' },
    { item: 'বাংলাদেশের প্রথম রাষ্ট্রদূত ও প্রথম জাতিসংঘ স্থায়ী প্রতিনিধি', val: 'মুক্তিযুদ্ধে প্রথম কূটনৈতিক আনুগত্য প্রকাশ করেন এম হোসেন আলী (কলকাতা, ১৮ এপ্রিল ১৯৭১); ১ম স্থায়ী প্রতিনিধি সাঈদ আনোয়ারুল করিম / এস এ করিম' },
    { item: 'বাংলাদেশের প্রথম নারী প্রধানমন্ত্রী ও প্রথম নারী জাতীয় সংসদ স্পিকার', val: 'যথাক্রমে বেগম খালেদা জিয়া (১৯৯১) এবং ড. শিরীন শারমিন চৌধুরী (২০১৩)' },
    { item: 'বাংলাদেশের প্রথম নারী বিচারপতি ও প্রথম নারী প্যারাট্রুপার/বৈমানিক', val: 'হাইকোর্টে নাজমুন আরা সুলতানা (আপিল বিভাগেরও ১ম নারী বিচারপতি); ১ম বৈমানিক ক্যাপ্টেন কানিজ ফাতেমা / নায়লা-জান্নাতুল ফেরদৌস' },
    { item: 'বাংলাদেশের প্রথম পূর্ণাঙ্গ জাতীয় পতাকা উত্তোলন দিবস ও জাতীয় শোক/স্বাধীনতা দিবস', val: '২ মার্চ জাতীয় পতাকা দিবস, ২৬ মার্চ স্বাধীনতা ও জাতীয় দিবস, ১৬ ডিসেম্বর বিজয় দিবস' },
    { item: 'আন্তর্জাতিক মাতৃভাষা ইনস্টিটিউট (IMLI)', val: 'সেগুনবাগিচা, ঢাকায় অবস্থিত বিশ্বের বিলুপ্তপ্রায় ও সব মাতৃভাষা গবেষণার আন্তর্জাতিক প্রতিষ্ঠান (UNESCO ক্যাটাগরি-২)' },
    { item: 'বাংলাদেশের বৃহত্তম সেচ প্রকল্পসমূহ: তিস্তা ব্যারেজ ও গঙ্গা-কপোতাক্ষ (জি-কে)', val: 'তিস্তা ব্যারেজ লালমনিরহাটের দোয়ানীতে (বৃহত্তম) ও জি-কে প্রকল্প কুষ্টিয়ার ভেড়ামারায় (প্রথম)' },
    { item: 'বাংলাদেশের প্রথম বাণিজ্যিক এলএনজি (LNG) টার্মিনাল ও সোনাদিয়া-মহেশখালী', val: 'কক্সবাজারের মহেশখালীতে ভাসমান এলএনজি টার্মিনাল (FSRU) স্থাপিত' },
    { item: 'জাতীয় শিক্ষানীতি (২০১০) ও বাংলাদেশের প্রথম মেডিকেল স্কুল', val: '১৮৭৫ সালে প্রতিষ্ঠিত ঢাকা মেডিকেল স্কুল (মিটফোর্ড) বাংলাদেশের প্রাচীনতম চিকিৎসাবিদ্যা প্রতিষ্ঠান' },
    { item: 'বাংলাদেশের রপ্তানি বাণিজ্যে শীর্ষ ৩টি প্রধান খাত (তৈরি পোশাক ব্যতীত উল্লেখযোগ্য খাত)', val: '১ম তৈরি পোশাক, ২য় চামড়া ও চামড়াজাত পণ্য এবং পাট-হোম টেক্সটাইল-ওষুধ-হিমায়িত মৎস্য' },
    { item: 'বাংলাদেশের ওষুধ শিল্প (Pharmaceuticals) ও রপ্তানি সক্ষমতা', val: 'দেশের মোট অভ্যন্তরীণ চাহিদার ~৯৮% ওষুধ দেশেই উৎপাদিত হয় এবং শতাধিক দেশে রপ্তানি হয়' },
    { item: 'একুশে বইমেলা (অমর একুশে গ্রন্থমেলা) প্রবর্তন ও আয়োজক', val: '১৯৭২ সালে চিত্তরঞ্জন সাহার উদ্যোগে শুরু; ১৯৮৪ থেকে বাংলা একাডেমি আনুষ্ঠানিকভাবে আয়োজন করে' },
    { item: 'নজরুল ইনস্টিটিউট (কবি নজরুল ইনস্টিটিউট) ও বাংলা একাডেমি', val: 'বাংলা একাডেমি ৩ ডিসেম্বর ১৯৫৫ (বর্ধমান হাউস) এবং কবি নজরুল ইনস্টিটিউট ১৯৮৫ (ধানমন্ডি)' },
    { item: 'বাংলাদেশের প্রসিদ্ধ লোকসংগীত: ভাওয়াইয়া, ভাটিয়ালি, গম্ভীরা ও লালনগীতি', val: 'ভাওয়াইয়া উত্তরবঙ্গ (রংপুর-কুড়িগ্রাম), ভাটিয়ালি নদী-হাওরাঞ্চল, গম্ভীরা চাঁপাইনবাবগঞ্জ, লালনগীতি কুষ্টিয়া' },
    { item: 'পহেলা বৈশাখের মঙ্গল শোভাযাত্রা (বর্তমান বর্ষবরণ আনন্দ শোভাযাত্রা)', val: '১৯৮৯ সালে ঢাবির চারুকলা অনুষদ থেকে সূচনা ও ২০১৬ সালে ইউনেস্কো বিশ্ব ঐতিহ্য (অপরিমেয়) স্বীকৃতি' },
    { item: 'বাংলাদেশের প্রথম কৃত্রিম উপগ্রহের পাশাপাশি প্রথম সাবমেরিন ক্যাবল সংযোগ', val: 'SEA-ME-WE 4 (কক্সবাজার, ২০০৬) এবং ২য় সাবমেরিন ক্যাবল SEA-ME-WE 5 (কুয়াকাটা, ২০১৭)' },
  ];
  const bgItemPool = bdGovEco.map((x) => x.item);
  const bgValPool = bdGovEco.map((x) => x.val);
  bdGovEco.forEach((x, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_bangladesh', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'medical',
        question: `বাংলাদেশ ও সাম্প্রতিক অর্জনবিষয়ক "${x.item}" সম্পর্কে সঠিক তথ্য কোনটি?`,
        correct: x.val, distractors: pickPool(bgValPool, x.val, idx + 2),
        explanation: `${x.item}: ${x.val}।`,
        reference: 'সাধারণ জ্ঞান · বাংলাদেশ ও সাম্প্রতিক প্রসঙ্গ',
      }),
      buildMcq({
        id: nextId(), subjectId: 'gk', medicalGroup: 'gk', chapterId: 'gk_bd_geo_economy', visualLessonId: 'gk_timeline', hscLevel: 'admission', difficulty: 'dental',
        question: `"${x.val}" — বর্ণিত তথ্যটি নিচের কোন জাতীয় প্রতিষ্ঠান, অর্জন বা খাতের সাথে যুক্ত?`,
        correct: x.item, distractors: pickPool(bgItemPool, x.item, idx + 4),
        explanation: `${x.item} → ${x.val}।`,
        reference: 'সাধারণ জ্ঞান · অর্থনীতি, কূটনীতি ও প্রযুক্তি',
      })
    );
  });

  return list;
}
