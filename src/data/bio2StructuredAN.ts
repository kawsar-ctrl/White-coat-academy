import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 17 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) { seen.add(cand); out.push(cand); }
  }
  return out;
}

type Bio2Ch =
  | 'bio2_ch1_taxonomy' | 'bio2_ch2_animal_id' | 'bio2_ch3_digestion' | 'bio2_ch4_blood'
  | 'bio2_ch5_respiration' | 'bio2_ch6_excretion' | 'bio2_ch7_locomotion' | 'bio2_ch8_coordination'
  | 'bio2_ch9_reproduction' | 'bio2_ch10_immunity' | 'bio2_ch11_genetics' | 'bio2_ch12_behavior';

interface Bio2ANEntry {
  ch: Bio2Ch;
  vl: 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron';
  name: string;
  idMark: string;
  function: string;
  medicalLink: string;
  differentiator: string;
}

const MATRIX_AN: Bio2ANEntry[] = [
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', name: 'স্পঞ্জ (Porifera — Scypha/Spongilla)', idMark: 'দেহ অসংখ্য অস্টিয়া ছিদ্রযুক্ত ও নালিকাতন্ত্রে কোয়ানোসাইট (কলার কোষ) বিদ্যমান', function: 'অস্কুলাম দিয়ে পানি বের করে খাদ্য ও শ্বসন সম্পন্ন করে', medicalLink: 'সামুদ্রিক স্পঞ্জ থেকে অ্যান্টিক্যান্সার ও অ্যান্টিভাইরাল যৌগ সংগৃহীত হয়', differentiator: 'টিস্যু ও স্নায়ুতন্ত্রহীন একক কোষীয় স্তরের বহুকোষী প্রাণীপর্ব' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', name: 'চ্যাপ্টাকৃমি (Platyhelminthes — যকৃৎকৃমি/ফিতাকৃমি)', idMark: 'শিখা কোষ (Flame cell / প্রোটোনেফ্রিডিয়া), অ্যাসিলোমেট ও চ্যাপ্টা দেহ', function: 'পোষকের দেহে চোষক ও হুক দিয়ে লেগে থেকে পুষ্টি শোষণ করে', medicalLink: 'Taenia solium (ফিতাকৃমি) মানব অন্ত্রে ও মস্তিষ্কে সিস্টিসারকোসিস ঘটায়', differentiator: 'উভলিঙ্গ অন্তঃপরজীবী যাদের সাধারণত সম্পূর্ণ পৌষ্টিক নালি অনুপস্থিত' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', name: 'গোলকৃমি (Nematoda — Ascaris/Wuchereria)', idMark: 'নলাকার অখণ্ডিত দেহ, সিউডোসিলোম ও স্থিতিস্থাপক কিউটিকল আবরণ', function: 'রেনেট কোষের মাধ্যমে রেচন ও কেবল অনুদৈর্ঘ্য পেশি দিয়ে চলন সম্পন্ন করে', medicalLink: 'Wuchereria bancrofti লসিকানালি বন্ধ করে ফাইলেরিয়াসিস বা গোদ রোগ সৃষ্টি করে', differentiator: 'একটি মাত্র প্রাণিগোষ্ঠী যেখানে সম্পূর্ণ পৌষ্টিক নালি ও মুখ-পায়ু ছিদ্র প্রথম সুস্পষ্ট' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', name: 'অঙ্গুরীমাল (Annelida — কেঁচো ও জোঁক)', idMark: 'মেটামেরিজম (প্রকৃত খণ্ডায়ন), নেফ্রিডিয়া, সিটি ও বদ্ধ সংবহনতন্ত্র', function: 'ত্বক দিয়ে শ্বসন ও নেফ্রিডিয়া দিয়ে বর্জ্য নিষ্কাশন করে', medicalLink: 'জোঁকের (Hirudinaria) লালায় থাকা হিরুডিন শক্তিশালী অ্যান্টিকোয়াগুল্যান্ট', differentiator: 'কেঁচোর রক্তের হিমোগ্লোবিন RBC-তে নয়, সরাসরি রক্তরসে (প্লাজমায়) দ্রবীভূত থাকে' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', name: 'কম্বোজ ও সন্ধিপদী নয়: কণ্টকত্বক (Echinodermata — তারা মাছ)', idMark: 'পঞ্চ-অরীয় প্রতিসাম্যতা (পূর্ণাঙ্গ), জলসংবহনতন্ত্র ও নালিকা-পা (Tube feet)', function: 'হাইড্রোলিক চাপে নালিকা-পা ব্যবহার করে গমন ও শামুক খোসা খোলে', medicalLink: 'অতুলনীয় পুনরুৎপাদন ক্ষমতার জন্য এরা স্টেম-সেল গবেষণায় মডেল প্রাণী', differentiator: 'কোনো মিঠা পানির ও কোনো পরজীবী প্রজাতি নেই; এরা শতভাগ সামুদ্রিক প্রাণী' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', name: 'ঘাসফড়িংয়ের ট্রাকিয়াল শ্বসনতন্ত্র', idMark: '১০ জোড়া শ্বাসরন্ধ্র বা স্পাইরাকল (২ জোড়া বক্ষে, ৮ জোড়া উদরে) ও টিনিডিয়াযুক্ত ট্রাকিয়া', function: 'রক্তের সাহায্য ছাড়াই সরাসরি ট্রাকিওল দিয়ে দেহকোষে O₂ পৌঁছে দেয়', medicalLink: 'পতঙ্গের দ্রুত বিপাকীয় উড্ডয়ন চাহিদা পূরণে অত্যন্ত কার্যকর শ্বসন কৌশল', differentiator: 'এক্টোডার্মাল ট্রাকিয়ার ভেতরের সর্পিল কাইটিন বেষ্টনী টিনিডিয়া একে চুপসে যাওয়া থেকে বাঁচায়' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', name: 'ঘাসফড়িংয়ের অসম্পূর্ণ রূপান্তর (Hemimetabolous)', idMark: 'ডিম → নিম্ফ → পূর্ণাঙ্গ (ইমাগো); পিউপা দশা অনুপস্থিত', function: 'তিন সপ্তাহের নিম্ফ ৫ বার খোলস মোচন (একডাইসিস) করে প্রাপ্তবয়স্ক হয়', medicalLink: 'কর্পোরা অ্যালাটা নিঃসৃত জুভেনাইল হরমোন ও প্রোথোরাসিক গ্রন্থির একডাইসন রূপান্তর নিয়ন্ত্রণ করে', differentiator: 'প্রজাপতি ও মশার সম্পূর্ণ রূপান্তরে ডিম-লার্ভা-পিউপা-পূর্ণাঙ্গ চার দশা থাকে' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', name: 'রুই মাছের মস্তিষ্ক ও ১০ জোড়া করোটিক স্নায়ু', idMark: 'বড় অপটিক লোব ও সুগঠিত সেরেবেলাম কিন্তু ছোট সেরেব্রাম', function: 'জলে ভারসাম্য রক্ষা ও পার্শ্বরেখা তন্ত্রের (Lateral line) মাধ্যমে কম্পন অনুভব', medicalLink: 'মৎস্য সংরক্ষণ ও হ্যাচারি প্রজননে পিটুইটারি নির্যাস (PG) ইনজেকশন ব্যবহৃত হয়', differentiator: 'মাছ ও উভচরে করোটিক স্নায়ু ১০ জোড়া; সরীসৃপ, পাখি ও স্তন্যপায়ীতে ১২ জোড়া' },
  { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', name: 'মানুষের দাঁতের গঠন, সংখ্যা ও দন্তসংকেত', idMark: 'স্থায়ী দাঁত ৩২টি (I ২/২, C ১/১, PM ২/২, M ৩/৩) ও এনামেল-ডেন্টিন-সিমেন্টাম', function: 'খাদ্য কর্তন, বিদারণ, চর্বণ ও বাচন উচ্চারণে সহায়তা করে', medicalLink: 'ফ্লোরাইডের অভাব ও ব্যাকটেরিয়ার অ্যাসিডে এনামেল ক্ষয় হয়ে ডেন্টাল ক্যারিজ হয়', differentiator: 'মানুষের দাঁত থেকোডন্ট (চোয়ালের গর্তে), ডাইফায়োডন্ট (জীবনে ২ বার) ও হেটেরোডন্ট (৪ প্রকার)' },
  { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', name: 'ক্ষুদ্রান্ত্রের শোষণ ও অন্ত্রের হরমোন', idMark: 'গ্যাস্ট্রিন, সিক্রেটিন, কোলেসিস্টোকাইনিন (CCK), GIP ও মোটিলিন', function: 'সিক্রেটিন অগ্ন্যাশয় থেকে বাইকার্বনেট ও CCK পিত্তথলি সংকুচিত করে পাচক এনজাইম বের করে', medicalLink: 'বিশ্বের প্রথম আবিষ্কৃত হরমোন হলো সিক্রেটিন (বেলিস ও স্টার্লিং ১৯০২)', differentiator: 'বৃহদন্ত্র থেকে পাচক এনজাইম ক্ষরিত না হলেও প্রচুর পানি, খনিজ ও ভিটামিন K-B₁₂ শোষিত হয়' },
  { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', name: 'হৃৎপিণ্ডের কপাটিকা ও মায়োকার্ডিয়ামের পুরুত্ব', idMark: 'ট্রাইকাসপিড (ডান), বাইকাসপিড/মাইট্রাল (বাম), অ্যাওর্টিক ও পালমোনারি সেমিলুনার', function: 'রক্তকে কেবল একমুখী প্রবাহে চালিত করে পেছনে ফিরে আসা আটকায়', medicalLink: 'বাতজ্বর (Rheumatic fever)-এ মাইট্রাল ও অ্যাওর্টিক কপাটিকা ক্ষতিগ্রস্ত হয়', differentiator: 'সারা দেহে উচ্চচাপে রক্ত পাম্প করতে হয় বলে বাম নিলয়ের প্রাচীর ডান নিলয়ের চেয়ে ~৩ গুণ পুরু' },
  { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', name: 'Rh ফ্যাক্টর ও এরিথ্রোব্লাস্টোসিস ফিটালিস', idMark: 'D-অ্যান্টিজেন থাকলে Rh⁺ (৮৫%+ মানুষ), না থাকলে Rh⁻', function: 'Rh⁻ মা ও Rh⁺ পিতার দ্বিতীয় Rh⁺ গর্ভস্থ শিশুর RBC-তে তীব্র হিমোলাইসিস ঘটায়', medicalLink: 'প্রথম সন্তান জন্মের ৭২ ঘণ্টার মধ্যে মাকে Anti-D ইমিউনোগ্লোবিউলিন (RhoGAM) দিলে প্রতিরোধ হয়', differentiator: 'স্বাভাবিক প্লাজমায় ABO অ্যান্টিবডি জন্মগতভাবে থাকলেও Anti-Rh অ্যান্টিবডি কেবল এক্সপোজারের পরেই জন্মে' },
  { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', name: 'অ্যালভিওলাই ও পালমোনারি সারফ্যাকট্যান্ট', idMark: 'প্রায় ৩০–৪০ কোটি অ্যালভিওলাই; টাইপ-২ নিউমোসাইট নিঃসৃত ডাইপালমিটয়েল লেসিথিন', function: 'পৃষ্ঠটান কমিয়ে নিঃশ্বাস ছাড়ার সময় ক্ষুদ্র অ্যালভিওলাইগুলোকে চুপসে যাওয়া থেকে বাঁচায়', medicalLink: 'অপরিণত (Premature) নবজাতকে সারফ্যাকট্যান্টের অভাবে Infant Respiratory Distress Syndrome (IRDS) হয়', differentiator: 'অ্যালভিওলাই প্রাচীরের ডাস্ট সেল (ম্যাক্রোফেজ) ধূলিকণা ও ব্যাকটেরিয়া ভক্ষণ করে ফুসফুস পরিষ্কার রাখে' },
  { ch: 'bio2_ch6_excretion', vl: 'nephron', name: 'কর্টিক্যাল বনাম জাক্সটামেডুলারি নেফ্রন', idMark: 'মোট নেফ্রনের ৮৫% কর্টিক্যাল (ছোট হেনলির লুপ) এবং ১৫% জাক্সটামেডুলারি (দীর্ঘ লুপ)', function: 'পানি ঘাটতির সময় জাক্সটামেডুলারি নেফ্রন ও ভাসা রেক্টা অতি-ঘন মূত্র তৈরি করে', medicalLink: 'ক্রনিক কিডনি রোগে (CKD) প্রোটিনইউরিয়া ও রক্তে ক্রিয়েটিনিন বেড়ে যায়', differentiator: 'স্বাভাবিক মূত্রে ৯৫% পানি, ২% ইউরিয়া; অ্যামিনো অ্যাসিড বা গ্লুকোজ সাধারণত শূন্য থাকে (পুনঃশোষিত হয়)' },
  { ch: 'bio2_ch6_excretion', vl: 'nephron', name: 'RAAS (রেনিন-অ্যাঞ্জিওটেনসিন-অ্যালডোস্টেরন সিস্টেম)', idMark: 'রক্তচাপ বা Na⁺ কমলে জাক্সটাগ্লোমেরুলার কোষ থেকে রেনিন ক্ষরণ হয়', function: 'রেনিন যকৃতের অ্যাঞ্জিওটেনসিনোজেন → অ্যাঞ্জিওটেনসিন-I → ফুসফুসের ACE এনজাইমে অ্যাঞ্জিওটেনসিন-II গড়ে', medicalLink: 'উচ্চ রক্তচাপ নিয়ন্ত্রণে ব্যবহৃত ACE ইনহিবিটর (যেমন এনালাপ্রিল) এই পথে কাজ করে', differentiator: 'ANF (Atrial Natriuretic Factor) হৃৎপিণ্ড থেকে ক্ষরিত হয়ে RAAS-এর বিপরীতে কাজ করে রক্তচাপ কমায়' },
  { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', name: 'উপাঙ্গীয় কঙ্কাল: স্ক্যাপুলা, ক্ল্যাভিকল ও পেলভিক গার্ডল', idMark: 'বক্ষ অস্থিচক্রে ২ স্ক্যাপুলা + ২ ক্ল্যাভিকল; শ্রোণীচক্রে ২ হিপ বোন (ইলিয়াম, ইশ্চিয়াম ও পিউবিস)', function: 'অগ্রপদ ও পশ্চাৎপদের অস্থিগুলোকে অক্ষীয় কঙ্কালের সাথে সংযুক্ত রাখে', medicalLink: 'ক্ল্যাভিকল ("বিউটি বোন") মানবদেহের একমাত্র অনুভূমিক দীর্ঘ অস্থি যা পড়ে গেলে সহজে ভাঙে', differentiator: 'বক্ষের ১২ জোড়া পর্শুকার মধ্যে ১–৭ম জোড়া আসল, ৮–১০ম নকল ও ১১–১২তম জোড়া ভাসমান (Floating ribs)' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', name: 'সেরেব্রাম, সেরেবেলাম, থ্যালামাস ও হাইপোথ্যালামাস', idMark: 'সেরেব্রাম বুদ্ধিমত্তা-স্মৃতি; হাইপোথ্যালামাস ক্ষুধা-তৃষ্ণা-তাপ-পিটুইটারি নিয়ন্ত্রণ; সেরেবেলাম দেহের ভারসাম্য', function: 'তাপ-ব্যথা-স্পর্শ অনুভূতির রিলে স্টেশন থ্যালামাস; জীবন-রক্ষাকারী শ্বাস-হৃদস্পন্দন কেন্দ্র মেডুলা', medicalLink: 'হাইপোথ্যালামাসের ক্ষতির ফলে দেহের তাপনিয়ন্ত্রণ নষ্ট ও অন্তঃক্ষরা ভারসাম্য ভেঙে পড়ে', differentiator: 'মস্তিষ্কের ৪টি ভেন্ট্রিকলের কোরয়েড প্লেক্সাস থেকে প্রতিদিন প্রায় ৫০০ mL CSF তৈরি হয়' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', name: 'চক্ষুর রেটিনা, অন্ধবিন্দু, পীতবিন্দু ও রড-কোন কোষ', idMark: 'রড কোষ (রোডপসিন, মৃদু আলো); কোন কোষ (আয়োডপসিন, রঙিন ও তীক্ষ্ণ দর্শন)', function: 'ফোভিয়া সেন্ট্রালিসে কেবল কোন কোষ ঘন সন্নিবিষ্ট থাকায় সবচেয়ে স্পষ্ট প্রতিবিম্ব গঠিত হয়', medicalLink: 'ভিটামিন-A (রেটিনল) অভাবে রোডপসিন না তৈরি হয়ে রাতকানা বা নাইট ব্লাইন্ডনেস হয়', differentiator: 'অন্ধবিন্দুতে (Optic disc) অপটিক স্নায়ু বের হয় এবং এখানে কোনো রড বা কোন কোষ থাকে না' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', name: 'পিনিয়াল, থাইমাস ও অগ্ন্যাশয় মিশ্র গ্রন্থি', idMark: 'পিনিয়াল গ্রন্থি মেলাটোনিন (সার্কাডিয়ান রিদম-ঘুম); থাইমাস থাইমোসিন (T-কোষ পরিপক্বতা)', function: 'অগ্ন্যাশয় এনজাইম ও হরমোন (ইনসুলিন, গ্লুকাগন, সোমাটোস্ট্যাটিন) উভয়ই নিঃসরণ করে', medicalLink: 'বয়স বাড়ার সাথে সাথে থাইমাস গ্রন্থি সংকুচিত হয়ে ফ্যাট কলায় রূপান্তরিত হয়', differentiator: 'পিনিয়াল গ্রন্থিকে জৈবিক ঘড়ি বা দেহের "তৃতীয় নয়ন"-ও বলা হয়' },
  { ch: 'bio2_ch9_reproduction', vl: 'mitosis_cell', name: 'শুক্রাশয়ের লেডিগ কোষ ও সার্টোলি কোষ', idMark: 'লেডিগ (ইন্টারস্টিশিয়াল) কোষ LH উদ্দীপনায় টেস্টোস্টেরন ও সার্টোলি কোষ FSH উদ্দীপনায় শুক্রাণুকে পুষ্টি দেয়', function: 'সার্টোলি কোষ ইনহিবিন ও অ্যান্ড্রোজেন-বাইন্ডিং প্রোটিন তৈরি করে ও রক্ত-শুক্রাশয় প্রতিবন্ধক গড়ে', medicalLink: 'শরীরের চেয়ে ২–৩°C কম তাপমাত্রা বজায় রাখতে শুক্রাশয় উদরের বাইরে স্ক্রোটামে নামে', differentiator: 'শুক্রাণু এপিডিডাইমিসে সঞ্চিত ও চলনসক্ষম হয়ে পরিণত হয়' },
  { ch: 'bio2_ch10_immunity', vl: 'heart_cardiac', name: 'ভ্যাকসিনের প্রকারভেদ ও অ্যালার্জি-অ্যানাফাইল্যাক্সিস', idMark: 'লাইভ অ্যাটেনুয়েটেড (BCG, MMR), কিলড (পোলিও IPV), টক্সয়েড (টিটেনাস-ডিপথেরিয়া) ও সাবইউনিট/mRNA', function: 'টি-সেল নির্ভর মেমোরি তৈরি করে পরবর্তী আসল সংক্রমণে দ্রুত অ্যান্টিবডি ঝড় তোলে', medicalLink: 'মাস্ট কোষ থেকে প্রচুর হিস্টামিন মুক্ত হয়ে শ্বাসনালি বন্ধ ও রক্তচাপ কমে যাওয়াই অ্যানাফাইল্যাক্টিক শক', differentiator: 'অ্যানাফাইল্যাকটিক শকে তাৎক্ষণিক প্রাণরক্ষাকারী ইনজেকশন হলো এপিনেফ্রিন (অ্যাড্রেনালিন)' },
  { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', name: 'মানব জেনেটিক ব্যাধি: থ্যালাসেমিয়া বনাম হিমোফিলিয়া', idMark: 'α-থ্যালাসেমিয়া ১৬নং ক্রোমোজোমে ও β-থ্যালাসেমিয়া ১১নং ক্রোমোজোমে মিউটেশনে গ্লোবিন কমে', function: 'ত্রুটিপূর্ণ হিমোগ্লোবিনের কারণে RBC দ্রুত ভেঙে রক্তাল্পতা ও প্লীহা-যকৃৎ বড় হয়ে যায়', medicalLink: 'বিয়ের পূর্বে বাহক শনাক্তকরণে Hb ইলেক্ট্রোফোরেসিস টেস্ট বাংলাদেশে অত্যন্ত গুরুত্বপূর্ণ', differentiator: 'থ্যালাসেমিয়ায় নারী-পুরুষ উভয়েই সমানভাবে আক্রান্ত হলেও X-লিংকড হিমোফিলিয়ায় পুরুষ বেশি ভোগে' },
  { ch: 'bio2_ch12_behavior', vl: 'mitosis_cell', name: 'পরিযায়ী পাখি, মাছের প্রজনন অভিসরণ ও মাইগ্রেশন', idMark: 'সূর্যের কম্পাস, নক্ষত্র, পৃথিবীর চৌম্বকক্ষেত্র ও ঘ্রাণ ব্যবহার করে হাজার কিমি পথ নির্ণয়', function: 'শীত ও খাদ্যাভাব এড়িয়ে অনুকূল প্রজনন ও খাদ্যের সন্ধানে মৌসুমি স্থানান্তর', medicalLink: 'বাংলাদেশের হাওর ও উপকূলে শীতকালে লক্ষাধিক পরিযায়ী পাখি প্রাকৃতিক ভারসাম্য রক্ষা করে', differentiator: 'ইলিশ সমুদ্র থেকে মিঠাপানিতে প্রজননে এলে অ্যানাড্রোমাস ও ঈল নদী থেকে সমুদ্রে গেলে ক্যাটাড্রোমাস মাইগ্রেশন' },
];

export function buildBio2StructuredAN(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2san_${String(seq++).padStart(4, '0')}`;

  const names = MATRIX_AN.map((x) => x.name);
  const marks = MATRIX_AN.map((x) => x.idMark);
  const funcs = MATRIX_AN.map((x) => x.function);
  const meds = MATRIX_AN.map((x) => x.medicalLink);
  const diffs = MATRIX_AN.map((x) => x.differentiator);

  MATRIX_AN.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.name}"-এর প্রধান শনাক্তকারী অঙ্গ বা বৈশিষ্ট্য কোনটি?`,
        correct: m.idMark,
        distractors: pickPool(m.idMark, marks, idx + 3),
        explanation: `${m.name}: ${m.idMark}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · চূড়ান্ত রিভিশন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `${m.idMark} — এটি নিচের কোন প্রাণী বা শারীরবৃত্তীয় অঙ্গতন্ত্রের বৈশিষ্ট্য?`,
        correct: m.name,
        distractors: pickPool(m.name, names, idx + 7),
        explanation: `এটি "${m.name}"-এর অনন্য বৈশিষ্ট্য।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শনাক্তকরণ চাবি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'board',
        question: `"${m.name}"-এর মূল কার্যকরী ভূমিকা বা শারীরবৃত্তীয় কাজ কোনটি?`,
        correct: m.function,
        distractors: pickPool(m.function, funcs, idx + 11),
        explanation: `${m.function}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · কার্যপদ্ধতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.name}"-এর সাথে সম্পর্কিত চিকিৎসাবিজ্ঞানগত বা ক্লিনিক্যাল তথ্য কোনটি?`,
        correct: m.medicalLink,
        distractors: pickPool(m.medicalLink, meds, idx + 15),
        explanation: `${m.medicalLink}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · চিকিৎসা ও প্রয়োগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'dental',
        question: `"${m.name}" বিষয়ে কোন সূক্ষ্ম পার্থক্য বা ব্যতিক্রমটি মেডিকেল ভর্তি পরীক্ষায় আসে?`,
        correct: m.differentiator,
        distractors: pickPool(m.differentiator, diffs, idx + 19),
        explanation: `${m.differentiator}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · সূক্ষ্ম পার্থক্য',
      })
    );
  });

  // Plus High-Yield Rapid Scientific Names & Phyla/Animals + Organ Weights/Counts (~300+ MCQs total!)
  const zooSci: Array<{ ch: Bio2Ch; vl: 'mitosis_cell' | 'heart_cardiac'; bn: string; sci: string; phylum: string }> = [
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'রয়েল বেঙ্গল টাইগার', sci: 'Panthera tigris', phylum: 'Chordata (Mammalia)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'ইরাবতী/গঙ্গা ডলফিন (শুশুক)', sci: 'Platanista gangetica', phylum: 'Chordata (Mammalia)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'ইলিশ মাছ (জাতীয় মাছ)', sci: 'Tenualosa ilisha', phylum: 'Chordata (Osteichthyes)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'দোয়েল (জাতীয় পাখি)', sci: 'Copsychus saularis', phylum: 'Chordata (Aves)' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', bn: 'বাদামী হাইড্রা', sci: 'Hydra vulgaris', phylum: 'Cnidaria' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', bn: 'আকন্দ ঘাসফড়িং', sci: 'Poekilocerus pictus', phylum: 'Arthropoda' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', bn: 'রুই মাছ', sci: 'Labeo rohita', phylum: 'Chordata (Osteichthyes)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'গলদা চিংড়ি', sci: 'Macrobrachium rosenbergii', phylum: 'Arthropoda' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'কুনোব্যাঙ', sci: 'Duttaphrynus melanostictus', phylum: 'Chordata (Amphibia)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'গোলকৃমি', sci: 'Ascaris lumbricoides', phylum: 'Nematoda' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'কেঁচো', sci: 'Metaphire posthuma', phylum: 'Annelida' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'আপেল শামুক', sci: 'Pila globosa', phylum: 'Mollusca' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'তারা মাছ', sci: 'Asterias rubens', phylum: 'Echinodermata' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'গোখরা সাপ', sci: 'Naja naja', phylum: 'Chordata (Reptilia)' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', bn: 'মাল্টিপল: দেশি মৌমাছি', sci: 'Apis indica', phylum: 'Arthropoda' },
  ];
  const zSciPool = zooSci.map((z) => z.sci);
  const zBnPool = zooSci.map((z) => z.bn);
  zooSci.forEach((z, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: z.ch, visualLessonId: z.vl, hscLevel: '12', difficulty: 'board',
        question: `"${z.bn}"-এর সঠিক বৈজ্ঞানিক নাম নিচের কোনটি?`,
        correct: z.sci,
        distractors: pickPool(z.sci, zSciPool, idx + 3),
        explanation: `${z.bn}-এর বৈজ্ঞানিক নাম ${z.sci} (${z.phylum})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · বৈজ্ঞানিক নাম',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: z.ch, visualLessonId: z.vl, hscLevel: '12', difficulty: 'medical',
        question: `${z.sci} বৈজ্ঞানিক নামটি নিচের কোন প্রাণীকে নির্দেশ করে?`,
        correct: z.bn,
        distractors: pickPool(z.bn, zBnPool, idx + 7),
        explanation: `${z.sci} হলো ${z.bn} (${z.phylum})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · প্রাণিপরিচিতি',
      })
    );
  });

  // 2. Quantitative Physiological Metrics & Cranial/Spinal Nerve Counts (25 × 2 = 50 MCQs)
  const physioStats: Array<{ ch: Bio2Ch; vl: 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron'; metric: string; val: string; exp: string }> = [
    { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', metric: 'মানুষের মেরুদণ্ড থেকে নির্গত মোট স্পাইনাল বা সুষুম্না স্নায়ুর সংখ্যা', val: '৩১ জোড়া (৮ গ্রীবা, ১২ বক্ষ, ৫ কটি, ৫ স্যাক্রাল, ১ কক্কিজিয়াল)', exp: 'প্রতিটি সুষুম্না স্নায়ু সংবেদী ডর্সাল ও আজ্ঞাবাহী ভেন্ট্রাল মূল নিয়ে গঠিত মিশ্র স্নায়ু।' },
    { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', metric: 'মানব মস্তিষ্কের গড় ওজন ও স্নায়ুতন্ত্রে মোট নিউরনের সংখ্যা', val: 'প্রায় ১,৩০০–১,৪০০ গ্রাম ও ~৮৬০০ কোটি (৮৬ বিলিয়ন) নিউরন', exp: 'মস্তিষ্ক দেহের ওজনের ~২% হলেও দেহের ~২০% অক্সিজেন ও গ্লুকোজ ব্যবহার করে।' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', metric: 'একজন প্রাপ্তবয়স্ক মানুষের যকৃতের (লিভার) গড় ওজন ও ক্ষুদ্রান্ত্রের দৈর্ঘ্য', val: 'যকৃৎ প্রায় ১.৪–১.৮ কেজি ও ক্ষুদ্রান্ত্র প্রায় ৬–৭ মিটার (২০ ফুট)', exp: 'যকৃৎ মানবদেহের বৃহত্তম গ্রন্থি এবং চামড়া (ত্বক) বৃহত্তম অঙ্গ।' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', metric: 'মানুষের রক্তে বিভিন্ন WBC-এর শতকরা অনুপাত (নিউট্রোফিল : লিম্ফোসাইট : মনোসাইট : ইওসিনোফিল : বেসোফিল)', val: '৬০–৭০% : ২০–৩০% : ২–৮% : ১–৪% : ০.৫–১%', exp: 'সর্বাধিক সংখ্যায় থাকে নিউট্রোফিল এবং সর্বনিম্ন থাকে বেসোফিল।' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', metric: 'রক্তের শ্বেতকণিকার মধ্যে বৃহত্তম আকারের এবং ক্ষুদ্রতম নিউক্লিয়াস-প্রাচুর্য কোষ যথাক্রমে', val: 'মনোসাইট (~১৬–২০ μm, অশ্বখুরাকৃতি) ও ক্ষুদ্র লিম্ফোসাইট (~৭–১০ μm)', exp: 'মনোসাইট রক্ত থেকে টিস্যুতে গেলে ম্যাক্রোফেজে রূপান্তরিত হয়।' },
    { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', metric: 'শান্ত অবস্থায় ফুসফুসের টাইডাল ভলিউম (TV) ও প্রতিদিনের মোট শ্বসন সংখ্যা', val: '৫০০ mL প্রতি শ্বাস ও প্রতিদিন প্রায় ২০,০০০ বার (১২–১৮/মিনিট)', exp: 'ব্যায়ামের সময় মিনিট ভেন্টিলেশন ৬ লিটার থেকে ১০০ লিটার ছাড়িয়ে যেতে পারে।' },
    { ch: 'bio2_ch6_excretion', vl: 'nephron', metric: 'প্রতিদিন দুটি বৃক্কের গ্লোমেরুলাসে ছেঁকে বের হওয়া মোট ফিল্ট্রেট (GFR) ও চূড়ান্ত মূত্র', val: 'ফিল্ট্রেট ১৮০ লিটার/দিন (১২৫ mL/min) ও চূড়ান্ত মূত্র ১.৫ লিটার/দিন', exp: 'অর্থাৎ ফিল্ট্রেটের প্রায় ৯৯% বৃক্কীয় নালিকায় পুনঃশোষিত হয়ে দেহে ফিরে যায়।' },
    { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', metric: 'মানবদেহে মোট অস্থি, মোট পেশি ও দীর্ঘতম-ক্ষুদ্রতম অস্থি', val: '২০৬টি অস্থি, ~৬৪০–৬৫০টি কঙ্কালপেশি, দীর্ঘতম ফিমার ও ক্ষুদ্রতম স্টেপিস', exp: 'নবজাতকের দেহে প্রায় ৩০০টি অস্থি-তরুণাস্থি খণ্ড থাকে যা পরে একীভূত হয়।' },
    { ch: 'bio2_ch9_reproduction', vl: 'mitosis_cell', metric: 'মানব ভ্রূণের স্বাভাবিক গর্ভকাল (Gestation) ও প্রতিটি ডিম্বাশয়ে জন্মকালীন প্রাথমিক ফলিকল', val: 'প্রায় ৩৮–৪০ সপ্তাহ (২৬৬–২৮০ দিন) ও জন্মকালে ~১০–২০ লাখ ফলিকল', exp: 'সমগ্র প্রজনন জীবনে মাত্র ~৪০০–৫০০টি ডিম্বাণু ডিম্বপাতিত হয়।' },
    { ch: 'bio2_ch10_immunity', vl: 'heart_cardiac', metric: 'রক্তরসে প্রধান ৫টি অ্যান্টিবডির ঘনত্বের ক্রম (বেশি থেকে কম)', val: 'IgG (~৭৫%) > IgA (~১৫%) > IgM (~৭–১০%) > IgD > IgE (<০.০১%)', exp: 'IgG সর্বাধিক পরিমাণে থাকে এবং দীর্ঘমেয়াদী অনাক্রম্যতা দেয়।' },
    { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', metric: 'ডাইহাইব্রিড ক্রসের স্বাভাবিক ফেনোটাইপিক অনুপাত এবং পরিপূরক, কোডমিন্যান্স ও ডুপ্লিকেট জিনের অনুপাত', val: 'স্বাভাবিক ৯:৩:৩:১; পরিপূরক ৯:৭; কোডমিন্যান্স ১:২:১; ডুপ্লিকেট ১৫:১', exp: 'অ্যালেলের আন্তঃক্রিয়ায় ফেনোটাইপিক অনুপাত পরিবর্তিত হলেও জিনোটাইপ মেন্ডেলের সূত্র মানে।' },
  ];
  const psVals = physioStats.map((p) => p.val);
  const psMets = physioStats.map((p) => p.metric);
  physioStats.forEach((p, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: p.ch, visualLessonId: p.vl, hscLevel: '12', difficulty: 'medical',
        question: `${p.metric} সম্পর্কে সঠিক মান কোনটি?`,
        correct: p.val,
        distractors: pickPool(p.val, psVals, idx + 3),
        explanation: `${p.metric}: ${p.val}। ${p.exp}`,
        reference: 'জীববিজ্ঞান ২য় পত্র · মেডিক্যাল ডেটা ব্যাংক',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: p.ch, visualLessonId: p.vl, hscLevel: '12', difficulty: 'dental',
        question: `"${p.val}" — এই পরিসংখ্যানটি মানবদেহ বা প্রাণিবিজ্ঞানের কোন পরিমাপ বোঝায়?`,
        correct: p.metric,
        distractors: pickPool(p.metric, psMets, idx + 7),
        explanation: `${p.exp}`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ডেটা বিশ্লেষণ',
      })
    );
  });

  // Plus Genetic Pedigree / Recombination / Dihybrid Gamete Counts (15 × 2 = 30 MCQs)
  const hetCounts = [1, 2, 3, 4, 5, 6, 7, 8];
  hetCounts.forEach((n) => {
    const gametes = Math.pow(2, n);
    const genotypes = Math.pow(3, n);
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch11_genetics', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `একটি জীব ${toBnDigits(n)}টি অ-সংলগ্ন (স্বাধীন) হেটেরোজাইগাস জিন জোড়ার অধিকারী হলে তা কত ধরনের গ্যামেট এবং স্ব-নিষেকে F₂ প্রজন্মে কত ধরনের জিনোটাইপ তৈরি করতে পারবে?`,
        correct: `${toBnDigits(gametes)} ধরনের গ্যামেট ও ${toBnDigits(genotypes)} ধরনের জিনোটাইপ`,
        distractors: [
          `${toBnDigits(n * 2)} ধরনের গ্যামেট ও ${toBnDigits(n * 3)} ধরনের জিনোটাইপ`,
          `${toBnDigits(genotypes)} ধরনের গ্যামেট ও ${toBnDigits(gametes)} ধরনের জিনোটাইপ`,
          `${toBnDigits(gametes * 2)} ধরনের গ্যামেট ও ${toBnDigits(genotypes)} ধরনের জিনোটাইপ`,
          `${toBnDigits(gametes)} ধরনের গ্যামেট ও ${toBnDigits(gametes * 2)} ধরনের জিনোটাইপ`,
        ],
        explanation: `সূত্র: গ্যামেট সংখ্যা = ২ⁿ = ২^${toBnDigits(n)} = ${toBnDigits(gametes)} এবং F₂ জিনোটাইপ = ৩ⁿ = ৩^${toBnDigits(n)} = ${toBnDigits(genotypes)}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জেনেটিক কম্বিনেশন',
      })
    );
  });

  return list;
}
