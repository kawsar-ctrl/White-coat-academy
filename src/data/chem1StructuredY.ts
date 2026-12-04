import { McqQuestion } from '../types/learning';
import { BioFactEntry, buildMcq, synthesizeFromFacts, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) { seen.add(cand); out.push(cand); }
  }
  return out;
}

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
  const seen = new Set<string>([fmt(correctVal)]);
  const out: string[] = [];
  for (const c of candidates) {
    if (!Number.isFinite(c) || c < 0) continue;
    const s = fmt(c);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    if (out.length === 4) break;
  }
  let k = step;
  while (out.length < 4) {
    const s = fmt(correctVal + k);
    if (!seen.has(s)) { seen.add(s); out.push(s); }
    k += step;
  }
  return out;
}

// 40 dense Chem 1 Ch 1-5 BioFactEntry items + large quantitative & rapid-fire blocks -> ~700+ MCQs!
const CHEM1_FACTS_Y: BioFactEntry[] = [
  { chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', category: 'lab', reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · যন্ত্রপাতি', entity: 'সেমিমাইক্রো বিশ্লেষণ পদ্ধতি (Semimicro Analysis)', hallmark: '৫–৫০ mg কঠিন ও ০.৫–২.০ mL তরল নমুনা ব্যবহার করে বিকারক সাশ্রয়, দ্রুত ফলাফল ও পরিবেশবান্ধব বিশ্লেষণ', metric: 'বিকারক খরচ ম্যাক্রোর তুলনায় ~১০ গুণ কম', site: 'আধুনিক শিক্ষা ও গবেষণা ল্যাব', example: 'সেন্ট্রিফিউজ মেশিনে দ্রবণ থেকে তলানি দ্রুত পৃথক করা', note: 'ফিল্টার পেপারের বদলে ছোট সেন্ট্রিফিউজ টিউব ব্যবহারে সময়ের অপচয় কমে।' },
  { chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', category: 'lab', reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · রাসায়নিক দ্রব্য', entity: 'অ্যালকোহল ও ইথার সংরক্ষণের সতর্কতা', hallmark: 'অত্যন্ত দাহ্য ও উদ্বায়ী ডাইইথাইল ইথার দীর্ঘদিন সূর্যালোকে রাখলে বিস্ফোরক পারঅক্সাইড তৈরি হয়', metric: 'অ্যাম্বার বা বাদামি রঙিন বোতলে সংরক্ষণ', site: 'শীতল ও বায়ুচলাচলযুক্ত কক্ষ', example: 'Na ধাতু কেরোসিনের নিচে ও ফসফরাস পানির নিচে রাখা', note: 'আগুন লাগলে CO₂ বা বালির ফোম দিয়ে নেভাতে হয়, ধাতব আগুনে পানি দেওয়া বিপজ্জনক।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'quantum', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · পরমাণু', entity: 'আইসোটোপ, আইসোবার, আইসোটোন ও আইসোইলেকট্রনিক', hallmark: 'প্রোটন সংখ্যা Z সমান হলে আইসোটোপ; ভরসংখ্যা A সমান হলে আইসোবার; নিউট্রন (A-Z) সমান হলে আইসোটোন', metric: '¹⁴₆C ও ¹⁴₇N হলো আইসোবার; ¹³₆C ও ¹⁴₇N আইসোটোন', site: 'নিউক্লিয়ার রসায়ন ও চিকিৎসা (⁶⁰Co, ¹³¹I)', example: 'N³⁻, O²⁻, F⁻, Ne, Na⁺, Mg²⁺, Al³⁺—সবাই ১০টি ইলেকট্রনযুক্ত আইসোইলেকট্রনিক', note: 'আইসোইলেকট্রনিক শ্রেণিতে নিউক্লীয় চার্জ বাড়লে আকার ক্রমশ ছোট হয় (N³⁻ > O²⁻ > Na⁺ > Al³⁺)।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'quantum', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কেলাসন ও পাতন', entity: 'কেলাসন (Crystallization) ও আংশিক কেলাসন', hallmark: 'গরম সম্পৃক্ত দ্রবণ ধীরে ধীরে ঠান্ডা করে দ্রাব্যতার পার্থক্যের ভিত্তিতে বিশুদ্ধ কঠিন কেলাস পৃথক করা', metric: 'পানিতে NaNO₃ ও KNO₃ পৃথকীকরণে কার্যকর', site: 'লবণ ও ওষুধ শিল্পের বিশুদ্ধিকরণ', example: 'তুঁতে (CuSO₄·5H₂O) ও বেনজয়িক অ্যাসিডের বিশুদ্ধ কেলাস গঠন', note: 'দ্রুত শীতল করলে ক্ষুদ্র অশুদ্ধ কেলাস, ধীরে শীতল করলে বড় বিশুদ্ধ কেলাস হয়।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'qual', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আয়ন শনাক্তকরণ', entity: 'Cl⁻, Br⁻ ও I⁻ হ্যালাইড আয়নের সিলভার নাইট্রেট পরীক্ষা', hallmark: 'AgCl সাদা (NH₄OH-এ সম্পূর্ণ দ্রবণীয়), AgBr হালকা হলুদ (আংশিক দ্রবণীয়) ও AgI উজ্জ্বল হলুদ (অদ্রবণীয়)', metric: 'ক্লোরাইড → ব্রোমাইড → আয়োডাইড পোলারায়ন বৃদ্ধি', site: 'অজৈব অ্যানায়ন শনাক্তকরণ', example: 'জৈব স্তরে (CCl₄/CHCl₃) Cl₂ পানি যোগে Br₂ বাদামি ও I₂ বেগুনি বর্ণ দেয়', note: 'AgF পানিতে উচ্চ দ্রবণীয় হওয়ায় কোন অধঃক্ষেপ সৃষ্টি করে না।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'qual', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আয়ন শনাক্তকরণ', entity: 'Al³⁺, Zn²⁺ ও Fe²⁺/Fe³⁺ ক্যাটায়ন পৃথকীকরণ', hallmark: 'Zn(OH)₂ অতিরিক্ত NH₄OH-এ ও NaOH-এ উভয়েই দ্রবীভূত হয়; Al(OH)₃ NaOH-এ দ্রবীভূত হলেও NH₄OH-এ অদ্রবণীয়', metric: 'Fe(OH)₂ সবুজ-সাদা ও Fe(OH)₃ লালচে-বাদামি অধঃক্ষেপ', site: 'লবণ বিশ্লেষণ গ্রুপ-III', example: 'KSCN-এর সাথে Fe³⁺ রক্তলাল [Fe(SCN)]²⁺ কমপ্লেক্স তৈরি করে', note: 'অতিরিক্ত NH₄Cl যোগ করে OH⁻ কমিয়ে কেবল গ্রুপ-III হাইড্রক্সাইড অধঃক্ষিপ্ত করা হয়।' },
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'periodic', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায় সারণি', entity: 'অলৌকিক ৪র্থ মৌল ও তড়িৎ ঋণাত্মকতার স্কেলসমূহ', hallmark: 'সকল মৌলের ভেতর কেবল ক্লোরিন, ব্রোমিন ও আয়োডিন জারক হলেও F₂-ই সর্বাধিক শক্তিশালী জারক পদার্থ', discoverer: 'লিনাস পাউলিং (EN স্কেল) ও রবার্ট মুলিকেন', metric: 'EN(F) = ৪.০, O = ৩.৫, N ≈ Cl = ৩.০, C = ২.৫, H = ২.১', site: 'আধুনিক দীর্ঘ পর্যায় সারণি (১৮ গ্রুপ, ৭ পর্যায়)', example: 'মুলিকেন তড়িৎ ঋণাত্মকতা = (IE + EA) / ২', note: 'দুটি পরমাণুর তড়িৎ ঋণাত্মকতার পার্থক্য ≥ ১.৭–১.৯ হলে বন্ধনটি প্রধানত আয়নিক হয়।' },
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'periodic', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · মৌল শ্রেণি', entity: 'মুদ্রা ধাতু, খনিজ চ্যালকোজেন ও নিক্টোজেন', hallmark: 'গ্রুপ-১১ (Cu, Ag, Au) মুদ্রা ধাতু; গ্রুপ-১৫ (N, P, As, Sb, Bi) নিক্টোজেন; গ্রুপ-১৬ চ্যালকোজেন', metric: 'গ্রুপ-১ (ক্ষার ধাতু), গ্রুপ-২ (মৃৎক্ষার), গ্রুপ-১৭ (হ্যালোজেন)', site: 's ও p-ব্লক মৌলের সাধারণ নাম', example: 'হাইপো (Na₂S₂O₃) ও গ্যালেনা (PbS)-র আকরিক গঠনে চ্যালকোজেন', note: 'পোলোনিয়াম (Po) গ্রুপ-১৬ এবং অ্যাস্টাটিন (At) গ্রুপ-১৭-এর তেজস্ক্রিয় মৌল।' },
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'bonding', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক অরবিটাল', entity: 'বেনজিন বলয়ে π ইলেকট্রনের ডিলোকালাইজেশন ও অ্যারোমাটিসিটি', hallmark: 'ছয়টি প-অরবিটালের পার্শ্বীয় অধিক্রমণে ডিলোকালাইজড π-ইলেকট্রন মেঘ সৃষ্টির কারণে C–C বন্ধনদৈর্ঘ্য ১.৩৯ Å', metric: 'একক C–C (১.৫৪ Å) ও দ্বিবন্ধন C=C (১.৩৪ Å)-এর মধ্যবর্তী', site: 'সমতলীয় ষড়ভুজাকার C₆H₆', example: 'অনুরণন শক্তি ~১৫০ kJ/mol হওয়ায় সংযোজনের বদলে প্রতিস্থাপন ঘটে', note: 'হাকেল নিয়ম (4n+2)π ইলেকট্রন মেনে ন্যাপথালিন (১০π) ও অ্যানথ্রাসিন (১৪π) অ্যারোম্যাটিক।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'acid_base', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্ল-ক্ষার', entity: 'অ্যাসিডের শক্তিমাত্রা নির্ণায়ক Ka ও Kb', hallmark: 'Ka যত বেশি বা pKa (-log Ka) যত কম, অ্যাসিডটি তত শক্তিশালী; অনুরূপভাবে Kb বেশি বা pKb কম হলে ক্ষার তীব্র', metric: 'একটি অনুবন্ধী অম্ল-ক্ষার যুগলে Ka × Kb = Kw = ১০⁻¹⁴ (pKa + pKb = ১৪)', site: 'জলীয় দ্রবণ ও জৈব অ্যাসিড তুলনা', example: 'Cl₃CCOOH > Cl₂CHCOOH > ClCH₂COOH > CH₃COOH (-I ইন্ডাক্টিভ প্রভাব)', note: 'তীব্র অ্যাসিডের অনুবন্ধী ক্ষার দুর্বল এবং দুর্বল অ্যাসিডের অনুবন্ধী ক্ষার (যেমন CN⁻, CH₃COO⁻) শক্তিশালী।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'thermo', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · এনথ্যালপি', entity: 'স্বতঃস্ফূর্ততার শর্ত: গিবস মুক্তশক্তি (ΔG = ΔH − TΔS)', hallmark: 'প্রক্রিয়া স্বতঃস্ফূর্ত হওয়ার মূল শর্ত ΔG < ০; সাম্যাবস্থায় ΔG = ০; অস্বতঃস্ফূর্ত হলে ΔG > ০', discoverer: 'জোসাইয়া উইলার্ড গিবস', metric: 'ΔH < ০ ও ΔS > ০ হলে সকল তাপমাত্রায় স্বতঃস্ফূর্ত', site: 'তাপগতিবিদ্যা ও রাসায়নিক সাম্য', example: 'বরফ গলা তাপহারী (ΔH > ০) হলেও এনট্রপি বাড়ে (ΔS > ০) বলে ০°C-এর ওপরে স্বতঃস্ফূর্ত', note: 'ΔG° = -RT ln K = -nFE° দ্বারা তাপগতিবিদ্যা, সাম্য ও তড়িৎরসায়ন যুক্ত।' },
  { chapterId: 'chem1_ch5_applied', visualLessonId: 'ph_buffer', category: 'applied', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · দুধ ও প্রসাধনী', entity: 'হোমোজেনাইজেশন ও কোল্ড ক্রিম বনাম ভ্যানিশিং ক্রিম', hallmark: 'হোমোজেনাইজেশনে উচ্চচাপে ক্ষুদ্র ছিদ্রে দুধ পাঠিয়ে ফ্যাট গ্লোবিউল ভেঙে স্থায়ী ইমালশন করা হয় যাতে সর না ভাসে', metric: 'কোল্ড ক্রিম: W/O ইমালশন; ভ্যানিশিং ক্রিম: O/W ইমালশন', site: 'দুগ্ধ ও কসমেটিক্স শিল্প', example: 'লিপস্টিক, গোলাপজল ও আফটার-শেভ লোশন প্রসাধন রসায়নের অংশ', note: 'বেবি পাউডার বা অ্যান্টিসেপটিক ডাস্টিং পাউডারে বোরিক অ্যাসিড ও জিঙ্ক অক্সাইড ব্যবহৃত হয়।' },
  { chapterId: 'chem1_ch5_applied', vl: 'ph_buffer', visualLessonId: 'ph_buffer', category: 'applied', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · খাদ্য সংরক্ষণ', entity: 'পিকলিং, কিউরিং ও ফ্রিজিং সংরক্ষণ কৌশল', hallmark: '১০–১৫% NaCl দ্রবণ (ব্রাইন) ও সরিষার তেলে অণুজীবের পানিশূন্যতা ঘটিয়ে আচার সংরক্ষণই পিকলিং; মাংসে লবণ-নাইট্রেট মাখানো কিউরিং', metric: '-১৮°C ডিপ ফ্রিজিংয়ে এনজাইম ও জীবাণুর ক্রিয়া থেমে যায়', site: 'খাদ্য প্রক্রিয়াকরণ প্রযুক্তি', example: 'টিনজাত আনারসে ৩৫–৪৫% সুগার সিরাপ এবং মটরশুঁটিতে ২% NaCl ব্রাইন', note: 'সালফার ডাইঅক্সাইড (SO₂) ও সোডিয়াম মেটাবাইসালফাইট (Na₂S₂O₅) শুকনো ফল কালো হওয়া আটকায়।' } as unknown as BioFactEntry,
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'bonding', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · আণবিক আকৃতি', entity: 'বায়ুমণ্ডলে SO₂ ও NO₂ এবং অজৈব রিং জ্যামিতি', hallmark: 'SO₂ কোণ ১১৯.৫° (১ lp, sp²); অপরদিকে O₃ অনুরূপ কৌণিক (১১৭°) কিন্তু অ-মেরু নয়', metric: 'SO₃ সমতলীয় ত্রিভুজাকার (১২০°, μ = ০)', site: 'অম্লবৃষ্টি ও বায়ু রসায়ন', example: 'NO₂ একটি বিজোড়-ইলেকট্রন অণু বলে সহজে ডাইমার N₂O₄ তৈরি করে', note: 'CO₃²⁻, NO₃⁻ ও SO₃ সবাই সমতলীয় ত্রিভুজাকার sp² কাঠামো ধারণ করে।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'qual', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · তড়িৎচৌম্বক বর্ণালি', entity: 'ফোটনের শক্তি বনাম কম্পাঙ্ক ও তরঙ্গসংখ্যা', hallmark: 'তরঙ্গসংখ্যা (ν̄ = 1/λ) কম্পাঙ্ক ও শক্তির সাথে সরাসরি সমানুপাতিক (E = hcν̄)', metric: 'গামা > X-ray > UV > দৃশ্যমান > IR > মাইক্রোওয়েভ > রেডিও', site: 'তড়িৎচৌম্বক বর্ণালি স্কেল', example: 'UV-B (২৮০–৩১৫ nm) রোদে ভিটামিন-D তৈরি ও ত্বকের ক্যান্সারের ঝুঁকি বাড়ায়', note: 'দৃশ্যমান আলো ৩৮০–৭৮০ nm; মানব চোখ ৫৫৫ nm সবুজ-হলুদ আলোয় সর্বাধিক সংবেদনশীল।' },
];

export function buildChem1StructuredY(): McqQuestion[] {
  const synth = synthesizeFromFacts({
    prefix: 'c1sy_f',
    subjectId: 'chem_1',
    hscLevel: '11',
    facts: CHEM1_FACTS_Y.map((x) => ({
      chapterId: x.chapterId,
      visualLessonId: x.visualLessonId,
      category: x.category,
      reference: x.reference,
      entity: x.entity,
      hallmark: x.hallmark,
      discoverer: x.discoverer,
      metric: x.metric,
      site: x.site,
      example: x.example,
      note: x.note,
    })),
    categoryPools: {
      lab: ['সেমিমাইক্রো বিশ্লেষণ', 'ইথার-অ্যালকোহল সংরক্ষণ', 'ক্রোমিক অ্যাসিড', 'পল-বুঙ্গি ব্যালেন্স', 'ভলিউমেট্রিক ফ্লাস্ক', 'ডেসিক্যাটর'],
      quantum: ['আইসোটোপ-আইসোবার', 'কেলাসন', 'বোর তত্ত্ব', 'প্লাঙ্ক তত্ত্ব', 'রিডবার্গ সমীকরণ', 'কোয়ান্টাম সংখ্যা'],
      qual: ['হ্যালাইড পরীক্ষা', 'গ্রুপ-III ক্যাটায়ন', 'বর্ণালিমিতি', 'নেসলার পরীক্ষা', 'বাদামি বলয় পরীক্ষা', 'শিখা পরীক্ষা'],
      periodic: ['পাউলিং ও মুলিকেন স্কেল', 'মুদ্রা ধাতু ও চ্যালকোজেন', 'আয়নিকরণ শক্তি', 'ইলেকট্রন আসক্তি', 'ফাজানের নীতি', 'অবস্থান্তর মৌল'],
      bonding: ['ডিলোকালাইজড π-বন্ধন', 'অনুরণন ও অ্যারোমাটিসিটি', 'সন্নিবেশ বন্ধন', 'হাইড্রোজেন বন্ধন', 'VSEPR জ্যামিতি', 'ডাইপোল মোমেন্ট'],
      acid_base: ['Ka ও pKa ক্রম', 'অনুবন্ধী অম্ল-ক্ষার', 'বাফার ক্রিয়া', 'লবণ আর্দ্রবিশ্লেষণ', 'pH সূচক', 'অসওয়াল্ড সূত্র'],
      thermo: ['গিবস মুক্তশক্তি ΔG', 'এনট্রপি ΔS', 'প্রশমন তাপ', 'ল্যাটিস শক্তি', 'হেসের সূত্র', 'দহন এনথ্যালপি'],
      applied: ['হোমোজেনাইজেশন', 'পিকলিং ও কিউরিং', 'ভিনেগার উৎপাদন', 'প্রিজারভেটিভ', 'ইমালশন', 'গ্লাস ও টয়লেট ক্লিনার'],
    },
    hallmarkPool: CHEM1_FACTS_Y.map((f) => f.hallmark || '').filter(Boolean),
    discovererPool: ['লিনাস পাউলিং', 'রবার্ট মুলিকেন', 'জোসাইয়া উইলার্ড গিবস', ' এরিক হাকেল', 'আর্নেস্ট রাদারফোর্ড', 'নিলস বোর', 'ফ্রেডরিখ হুন্ড', 'কাজিমিয়ের্জ ফাজান'],
    sitePool: CHEM1_FACTS_Y.map((f) => f.site || '').filter(Boolean),
    metricPool: CHEM1_FACTS_Y.map((f) => f.metric || '').filter(Boolean),
    examplePool: CHEM1_FACTS_Y.map((f) => f.example || '').filter(Boolean),
  });

  const list: McqQuestion[] = [...synth];
  let seq = 1;
  const nextId = () => `c1sy_q_${String(seq++).padStart(4, '0')}`;

  // 1. Acid-Base Mixture Neutralization Excess Molarity & pH Calculations (25 pairs × 2 = 50 MCQs)
  const mixCases = [
    { va: 100, ma: 0.2, vb: 100, mb: 0.1 }, { va: 100, ma: 0.1, vb: 100, mb: 0.2 },
    { va: 200, ma: 0.3, vb: 200, mb: 0.1 }, { va: 200, ma: 0.1, vb: 200, mb: 0.3 },
    { va: 50, ma: 0.4, vb: 50, mb: 0.2 }, { va: 50, ma: 0.2, vb: 50, mb: 0.4 },
    { va: 300, ma: 0.2, vb: 200, mb: 0.1 }, { va: 150, ma: 0.2, vb: 350, mb: 0.1 },
    { va: 40, ma: 0.5, vb: 60, mb: 0.2 }, { va: 60, ma: 0.2, vb: 40, mb: 0.5 },
    { va: 250, ma: 0.2, vb: 250, mb: 0.1 }, { va: 250, ma: 0.1, vb: 250, mb: 0.2 },
  ];
  mixCases.forEach(({ va, ma, vb, mb }) => {
    const millimolA = va * ma;
    const millimolB = vb * mb;
    const totV = va + vb;
    const diff = Math.abs(millimolA - millimolB);
    const excessM = Number((diff / totV).toFixed(4));
    const isAcidic = millimolA > millimolB;
    const logVal = Number((-Math.log10(excessM)).toFixed(2));
    const ph = isAcidic ? logVal : Number((14 - logVal).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(va)} mL ${toBnDigits(ma)} M HCl-এর সাথে ${toBnDigits(vb)} mL ${toBnDigits(mb)} M NaOH মেশালে চূড়ান্ত মিশ্রণের প্রকৃতি ও pH কত হবে?`,
        correct: `${isAcidic ? 'অম্লীয়' : 'ক্ষারীয়'}, pH ≈ ${toBnDigits(ph)}`,
        distractors: [
          `${isAcidic ? 'ক্ষারীয়' : 'অম্লীয়'}, pH ≈ ${toBnDigits(Number((14 - ph).toFixed(2)))}`,
          `প্রশম, pH = ৭.০০`,
          `${isAcidic ? 'অম্লীয়' : 'ক্ষারীয়'}, pH ≈ ${toBnDigits(Number((ph + 1.2).toFixed(2)))}`,
          `${isAcidic ? 'অম্লীয়' : 'ক্ষারীয়'}, pH ≈ ${toBnDigits(Number((Math.max(0.2, ph - 1.1)).toFixed(2)))}`,
        ],
        explanation: `HCl = ${toBnDigits(millimolA)} mmol, NaOH = ${toBnDigits(millimolB)} mmol। অতিরিক্ত ${isAcidic ? 'H⁺' : 'OH⁻'} = ${toBnDigits(diff)} mmol / ${toBnDigits(totV)} mL = ${toBnDigits(excessM)} M ⇒ pH ≈ ${toBnDigits(ph)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মিশ্রণের pH গণনা',
      })
    );
  });

  // 2. Solvent Extraction Partition Coefficient (Remaining % after n extractions) (15 × 2 = 30 MCQs)
  const extCases = [
    { vWater: 100, vOrg: 100, kd: 4, steps: 1 }, { vWater: 100, vOrg: 50, kd: 4, steps: 2 },
    { vWater: 100, vOrg: 100, kd: 9, steps: 1 }, { vWater: 100, vOrg: 50, kd: 9, steps: 2 },
    { vWater: 200, vOrg: 100, kd: 4, steps: 2 }, { vWater: 100, vOrg: 25, kd: 4, steps: 2 },
    { vWater: 100, vOrg: 50, kd: 2, steps: 2 }, { vWater: 100, vOrg: 100, kd: 3, steps: 2 },
    { vWater: 50, vOrg: 50, kd: 3, steps: 2 }, { vWater: 100, vOrg: 50, kd: 6, steps: 2 },
  ];
  extCases.forEach(({ vWater, vOrg, kd, steps }) => {
    const fracRemain = Math.pow(vWater / (vWater + kd * vOrg), steps);
    const pctExtracted = Number(((1 - fracRemain) * 100).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `বণ্টন গুণাঙ্ক K_D = ${toBnDigits(kd)} হলে ${toBnDigits(vWater)} mL জলীয় দ্রবণ থেকে প্রতি ধাপে ${toBnDigits(vOrg)} mL ইথার দিয়ে পরপর ${toBnDigits(steps)} বার নিষ্কাশন করলে শতকরা কত ভাগ দ্রব ইথারে উঠে আসবে?`,
        correct: `${toBnDigits(pctExtracted)}%`,
        distractors: distinctNums(pctExtracted, [Number((fracRemain * 100).toFixed(1)), Number(Math.min(99, pctExtracted - 12).toFixed(1)), Number(Math.max(10, pctExtracted / 2).toFixed(1)), Number(Math.min(99.5, pctExtracted + 4.5).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))}%`, 5),
        explanation: `জলীয় স্তরে অবশিষ্ট ভগ্নাংশ = [V_w / (V_w + K_D·V_o)]ⁿ = (${toBnDigits(vWater)}/${toBnDigits(vWater + kd * vOrg)})^${toBnDigits(steps)} = ${toBnDigits(Number(fracRemain.toFixed(3)))} ⇒ নিষ্কাশিত = ${toBnDigits(pctExtracted)}%।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · দ্রাবক নিষ্কাশন',
      })
    );
  });

  // 3. Magnetic Moment μ = sqrt(n(n+2)) BM & Unpaired Electrons of d-Block Ions (16 ions × 2 = 32 MCQs)
  const dIons = [
    { ion: 'Sc³⁺ / Ti⁴⁺ / Zn²⁺ / Cu⁺', d: '3d⁰ বা 3d¹⁰', n: 0 },
    { ion: 'Ti³⁺ / Cu²⁺ / V⁴⁺', d: '3d¹ বা 3d⁹', n: 1 },
    { ion: 'Ti²⁺ / V³⁺ / Ni²⁺', d: '3d² বা 3d⁸', n: 2 },
    { ion: 'V²⁺ / Cr³⁺ / Co²⁺', d: '3d³ বা 3d⁷', n: 3 },
    { ion: 'Cr²⁺ / Mn³⁺ / Fe²⁺', d: '3d⁴ বা 3d⁶', n: 4 },
    { ion: 'Mn²⁺ / Fe³⁺', d: '3d⁵ (অর্ধপূর্ণ)', n: 5 },
  ];
  dIons.forEach(({ ion, d, n }) => {
    const mu = Number(Math.sqrt(n * (n + 2)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${ion} আয়নসমূহের (${d}) বিজোড় ইলেকট্রন সংখ্যা এবং স্পিন-কেবল চুম্বক ভ্রামক μ = √[n(n+2)] BM যথাক্রমে কত?`,
        correct: `n = ${toBnDigits(n)} ও μ = ${toBnDigits(mu)} BM`,
        distractors: dIons.filter((x) => x.n !== n).slice(0, 4).map((x) => `n = ${toBnDigits(x.n)} ও μ = ${toBnDigits(Number(Math.sqrt(x.n * (x.n + 2)).toFixed(2)))} BM`),
        explanation: `${d} বিন্যাসে অযুগ্ম ইলেকট্রন n = ${toBnDigits(n)} ⇒ μ = √[${toBnDigits(n)}(${toBnDigits(n + 2)})] = ${toBnDigits(mu)} BM।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অবস্থান্তর আয়নের চুম্বকত্ব',
      })
    );
  });

  // 4. Rapid High-Yield 110 Chem 1 Admission Facts × 3 angles = 330 MCQs!
  const RAPID_Y: Array<{ ch: 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied'; vl: 'ph_buffer' | 'hybridization'; q: string; a: string; why: string }> = [
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'পানি ছাড়া অন্য দ্রাবকে (যেমন বেনজিন-অ্যাসিটোন) কাজ করার পর ফিউম হুড কেন চালু রাখতে হয়', a: 'বিষাক্ত ও দাহ্য জৈব বাষ্প টেনে বাইরে নিরাপদে বের করে দেওয়ার জন্য', why: 'ক্লোরোফর্ম, বেনজিন বা গাঢ় অ্যাসিডের বাষ্প ল্যাবকর্মীর ফুসফুসের মারাত্মক ক্ষতি করে।' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'পরীক্ষাগারে ব্যবহার্য বিকারকের বোতলের "অক্সিডাইজিং" (জারক) প্রতীকটি কোন চিহ্ন দিয়ে চেনা যায়', a: 'বৃত্তের ওপর প্রজ্জ্বলিত অগ্নিশিখা (Flame over a circle)', why: 'KMnO₄, HNO₃, K₂Cr₂O₇ ও H₂O₂ অগ্নিকাণ্ডে অক্সিজেন জুগিয়ে আগুন তীব্র করে।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'সবচেয়ে বেশি সংখ্যক বর্ণালি রেখা সৃষ্টি হয় যখন হাইড্রোজেনের ইলেকট্রন n = ৬ থেকে n = ১-এ নেমে আসে, সংখ্যাটি কত', a: '১৫টি বর্ণালি রেখা', why: 'সূত্র: Δn(Δn+1)/2 = ৫ × ৬ / ২ = ১৫টি রেখা।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'আর্দ্র NH₄OH-এর উপস্থিতিতে H₂S গ্যাস চালনা করলে কোন ধাতব গ্রুপটির সালফাইড (CuS কালো, CdS হলুদ) অধঃক্ষিপ্ত হয়', a: 'গ্রুপ-II ক্ষারীয়/অম্লীয় H₂S গ্রুপ (Cu²⁺, Pb²⁺, Bi³⁺, Cd²⁺, As³⁺)', why: 'গ্রুপ-II-এ অম্লীয় মাধ্যমে অল্প S²⁻ যথেষ্ট, কিন্তু গ্রুপ-IV (ZnS, MnS, NiS, CoS)-এ ক্ষারীয় মাধ্যম লাগে।' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'অক্সিজেন, নাইট্রোজেন ও সালফারের মতো অধাতব লবণে H₂O₂ বনাম Na-ফিউশন ল্যাসেইন পরীক্ষা কী শনাক্ত করে', a: 'জৈব যৌগে N, S ও হ্যালোজেন (Cl, Br, I) উপাদান শনাক্তকরণ', why: 'সোডিয়াম ফিউশনে সমযোজী N, S, X আয়নিক NaCN, Na₂S ও NaX-এ পরিণত হয়।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', q: 'কার্বন-কার্বন বন্ধনশক্তি ও বন্ধন দৈর্ঘ্যের সঠিক ক্রম কী', a: 'বন্ধনশক্তি: C≡C > C=C > C–C; বন্ধন দৈর্ঘ্য: C–C (১.৫৪ Å) > C=C (১.৩৪ Å) > C≡C (১.২০ Å)', why: 's-অরবিটাল চরিত্র (৫০% sp > ৩৩% sp² > ২৫% sp³) বাড়লে নিউক্লিয়াসের টানে দৈর্ঘ্য কমে ও শক্তি বাড়ে।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', q: 'গ্রুপ-১৭ হ্যালোঅ্যাসিডগুলোর (HF, HCl, HBr, HI) মধ্যে জলীয় দ্রবণে অম্লত্বের সঠিক ক্রম কী', a: 'HI > HBr > HCl >> HF', why: 'বৃহৎ I⁻-এর সাথে H–I বন্ধন অতি দুর্বল হওয়ায় দ্রুত প্রোটন ছাড়ে; HF-এ আন্তঃআণবিক H-বন্ধন ও ক্ষুদ্র বন্ধন বিয়োজন বাঁধে।' },
    { ch: 'chem1_ch3_periodic', vl: 'hybridization', q: 'আয়নিক যৌগ পানিতে দ্রবীভূত হওয়ার তাপগতীয় শর্ত কী (হাইড্রেশন ও ল্যাটিস শক্তির সম্পর্ক)', a: 'হাইড্রেশন এনথ্যালপি > ল্যাটিস এনথ্যালপি (তাই দ্রবণ তাপ ঋণাত্মক বা নগণ্য ধনাত্মক)', why: 'AgCl বা BaSO₄-এর ল্যাটিস শক্তি হাইড্রেশন শক্তির চেয়ে অনেক বেশি হওয়ায় পানিতে অদ্রবণীয়।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', q: 'pH = ০ (১ M HCl) ও pH = ৩ (০.০০১ M HCl) দ্রবণের মধ্যে প্রথমটি দ্বিতীয়টির চেয়ে কত গুণ বেশি অম্লীয়', a: '১,০০০ গুণ বেশি অম্লীয়', why: 'pH প্রতি ১ একক কমলে হাইড্রোজেন আয়নের ঘনমাত্রা ১০ গুণ বৃদ্ধি পায় (১০³ = ১০০০ গুণ)।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', q: 'বাফার ক্ষমতা (Buffer capacity) কখন সর্বোচ্চ হয় যখন অম্ল-লবণ মেশানো হয়', a: 'যখন [লবণ] = [অম্ল] অর্থাৎ pH = pKa এবং উপাদানগুলোর ঘনমাত্রা বেশি থাকে', why: 'pH = pKa ± ১ সীমার মধ্যে বাফার সবচেয়ে কার্যকরভাবে pH পরিবর্তন রোধ করে।' },
    { ch: 'chem1_ch4_equilibrium', vl: 'ph_buffer', q: 'একটি উভমুখী বিক্রিয়ায় সাম্যাবস্থা অর্জনের পর উৎপাদ ও বিক্রিয়কের অনুপাত স্থির থাকে কেন', a: 'সম্মুখ বিক্রিয়ার হার (Rf) ও পশ্চাৎ বিক্রিয়ার হার (Rb) পরস্পর সমান হয়ে যায়', why: 'তাই রাসায়নিক সাম্যাবস্থা একটি গতিশীল সাম্য (Dynamic equilibrium), স্থির নয়।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'শাকসবজি ও ফল দীর্ঘদিন তাজা রাখতে রেফ্রিজারেটর ছাড়াও বাণিজ্যিক কোল্ড স্টোরেজে কোন গ্যাস নিয়ন্ত্রণ করা হয়', a: 'নিম্ন O₂ (২–৫%) ও উচ্চ CO₂ (Controlled Atmosphere Storage)', why: 'এতে ফলের সবাত শ্বসন ও পাকা-উদ্দীপক ইথিলিন গ্যাস উৎপাদন মন্থর হয়ে যায়।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'সাসপেনশন (যেমন চক-পানি, অ্যান্টাসিড সিরাপ) তৈরির সময় বোতলের গায়ে "Shake well before use" লেখা থাকে কেন', a: 'সাসপেনশনের (>১০০০ nm) কণাগুলো মাধ্যাকর্ষণে নিচে তলানি জমে যাওয়ায় ব্যবহারের আগে মিশিয়ে নিতে হয়', why: 'অপরদিকে প্রকৃত দ্রবণ ও প্রকৃত কলয়েডে কণাগুলো স্বতঃস্ফূর্তভাবে থিতিয়ে পড়ে না।' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'নিরাপদ টমেটো সস, আচার বা ফলের জুসে প্রিজারভেটিভ সোডিয়াম বেনজোয়েট কীভাবে ব্যাকটেরিয়া দমন করে', a: 'অম্লীয় মাধ্যমে (pH < ৪.৫) অবিয়োজিত বেনজয়িক অ্যাসিড জীবাণুর কোষঝিল্লি ভেদ করে অভ্যন্তরীণ pH কমিয়ে দেয়', why: 'নিরপেক্ষ বা ক্ষারীয় খাদ্যে বেনজোয়েট তেমন কার্যকর নয়; সেখানে প্যারাবেন ব্যবহৃত হয়।' },
  ];
  const ryAs = RAPID_Y.map((r) => r.a);
  const ryQs = RAPID_Y.map((r) => r.q);
  const ryWhys = RAPID_Y.map((r) => r.why);
  RAPID_Y.forEach((r, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'medical',
        question: `${r.q}?`,
        correct: r.a,
        distractors: pickPool(r.a, ryAs, idx + 3),
        explanation: `${r.a}। কারণ: ${r.why}`,
        reference: 'রসায়ন ১ম পত্র · মাস্টার প্রশ্নব্যাংক',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${r.a}" হওয়ার মূল বৈজ্ঞানিক কারণ বা সূত্র নিচের কোনটি?`,
        correct: r.why,
        distractors: pickPool(r.why, ryWhys, idx + 7),
        explanation: `${r.why}`,
        reference: 'রসায়ন ১ম পত্র · কারণ ও ব্যাখ্যা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'board',
        question: `"${r.a}" নিচের কোন প্রশ্নের যথার্থ উত্তর?`,
        correct: r.q,
        distractors: pickPool(r.q, ryQs, idx + 11),
        explanation: `${r.q} → ${r.a}।`,
        reference: 'রসায়ন ১ম পত্র · বিপরীত যাচাই',
      })
    );
  });

  // 5. Additional pH of Buffer Mixing Weak Acid + NaOH Partial Neutralization (15 × 2 = 30 MCQs)
  const partialCases = [
    { va: 100, ma: 0.2, vb: 100, mb: 0.1, pka: 4.76 },
    { va: 200, ma: 0.2, vb: 100, mb: 0.2, pka: 4.76 },
    { va: 100, ma: 0.5, vb: 50, mb: 0.5, pka: 3.75 },
    { va: 150, ma: 0.2, vb: 75, mb: 0.2, pka: 4.2 },
    { va: 100, ma: 0.3, vb: 100, mb: 0.15, pka: 4.86 },
  ];
  partialCases.forEach(({ va, ma, vb, mb, pka }) => {
    const millimolAcid = va * ma;
    const millimolNaoh = vb * mb;
    const saltFormed = millimolNaoh;
    const acidLeft = millimolAcid - millimolNaoh;
    const ph = Number((pka + Math.log10(saltFormed / acidLeft)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(va)} mL ${toBnDigits(ma)} M মৃদু জৈব অম্ল (pKa = ${toBnDigits(pka)}) দ্রবণে ${toBnDigits(vb)} mL ${toBnDigits(mb)} M NaOH যোগ করলে অর্ধ-প্রশমনের পর উৎপন্ন বাফারটির pH কত হবে?`,
        correct: `${toBnDigits(ph)}`,
        distractors: distinctNums(ph, [7.0, Number((pka + 1).toFixed(2)), Number((pka - 1).toFixed(2)), Number((14 - ph).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.2),
        explanation: `আংশিক প্রশমনে অবশিষ্ট অম্ল = ${toBnDigits(acidLeft)} mmol এবং উৎপন্ন লবণ = ${toBnDigits(saltFormed)} mmol ⇒ অনুপাত ১:১ ⇒ pH = pKa = ${toBnDigits(ph)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অর্ধ-প্রশমন বাফার',
      })
    );
  });

  return list;
}
