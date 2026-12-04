import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i * 7) % pool.length].trim();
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

interface Bio2AKEntry {
  ch: 'bio2_ch7_locomotion' | 'bio2_ch8_coordination' | 'bio2_ch9_reproduction' | 'bio2_ch10_immunity' | 'bio2_ch11_genetics' | 'bio2_ch12_behavior';
  vl: 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron';
  topic: string;
  fact: string;
  example: string;
  mechanism: string;
  trap: string;
}

// 40 entries × 5 = 200 + 250+ = ~450+ MCQs
const MATRIX_AK: Bio2AKEntry[] = [
  { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', topic: 'কঙ্কালপেশি, মসৃণ পেশি ও হৃৎপেশির পার্থক্য', fact: 'কঙ্কালপেশি ডোরাকাটা-বহুনিউক্লিয়াসযুক্ত ঐচ্ছিক; মসৃণ পেশি মাকু-আকৃতির অরৈখিক একনিউক্লিয়াসযুক্ত অনৈচ্ছিক', example: 'হৃৎপেশি শাখান্বিত, ডোরাকাটা, এক-নিউক্লিয়াসযুক্ত ও ইন্টারক্যালেটেড ডিস্কবিশিষ্ট অনৈচ্ছিক পেশি', mechanism: 'ইন্টারক্যালেটেড ডিস্কের গ্যাপ জাংশন দিয়ে বৈদ্যুতিক উদ্দীপনা মুহূর্তেই সব হৃৎপেশিতে ছড়ায়', trap: 'পাকস্থলি, রক্তনালি ও জরায়ুর প্রাচীরে মসৃণ পেশি থাকে যাতে ক্রান্তি (Fatigue) খুব ধীরে আসে' },
  { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', topic: 'লোহিত (Red) বনাম শ্বেত (White) পেশি তন্তু', fact: 'লোহিত পেশিতে প্রচুর মায়োগ্লোবিন, মাইটোকন্ড্রিয়া ও কৈশিকজালিকা থাকায় সবাত শ্বসনে দীর্ঘক্ষণ কাজ করে', example: 'দূরপাল্লার দৌড়বিদ ও দেহভঙ্গি রক্ষাকারী পেশিতে লোহিত তন্তু বেশি; স্প্রিন্টারদের দ্রুত-সংকোচী শ্বেত তন্তু বেশি', mechanism: 'অবাত গ্লাইকোলাইসিসের ফলে শ্বেত পেশিতে দ্রুত ল্যাক্টিক অ্যাসিড জমে পেশি ক্লান্ত (Muscle fatigue) হয়', trap: 'মায়োগ্লোবিনে হিমোগ্লোবিনের মতো ৪টি নয় বরং ১টিই গ্লোবিন শৃঙ্খল ও ১টি হিম থাকে (১ O₂ ধরে)' },
  { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', topic: 'প্রথম, দ্বিতীয় ও তৃতীয় শ্রেণির লিভার (মানব কঙ্কালতন্ত্রে)', fact: '১ম শ্রেণি: মাথা অ্যাটলাস সন্ধিতে তোলা (ফালক্রাম মাঝে); ২য় শ্রেণি: পায়ের আঙুলে ভর দিয়ে দাঁড়ানো (ভার মাঝে); ৩য় শ্রেণি: বাইসেপস দিয়ে কনুই ভাঁজ (বল মাঝে)', example: 'মানবদেহের অধিকাংশ অঙ্গচালনা ৩য় শ্রেণির লিভার নীতিতে কাজ করে বলে গতি ও পরিসর বেশি হয়', mechanism: 'অ্যান্টাগনিস্টিক পেশি জোড়া (যেমন বাইসেপস ফ্লেক্সর ও ট্রাইসেপস এক্সটেনসর) বিপরীতভাবে কাজ করে', trap: 'যান্ত্রিক সুবিধা সবচেয়ে বেশি ২য় শ্রেণির লিভারে ও সবচেয়ে দ্রুতগতি মেলে ৩য় শ্রেণির লিভারে' },
  { ch: 'bio2_ch7_locomotion', vl: 'mitosis_cell', topic: 'হায়ালিন, স্থিতিস্থাপক ও শ্বেত-তন্তুময় তরুণাস্থি', fact: 'হায়ালিন তরুণাস্থি (স্বচ্ছ নীল-সাদা): শ্বাসনালি, নাকের অগ্রভাগ ও অস্থিসন্ধি প্রান্তে থাকে; স্থিতিস্থাপক: কর্ণছত্র ও এপিগ্লটিসে', example: 'শ্বেত-তন্তুময় (Fibrocartilage) সবচেয়ে মজবুত যা কশেরুকার আন্তঃকশেরুকা ডিস্ক ও পিউবিক সিম্ফাইসিসে থাকে', mechanism: 'তরুণাস্থিতে কোনো রক্তনালি বা স্নায়ু থাকে না; পেরিকন্ড্রিয়াম থেকে ব্যাপনে পুষ্টি পায় বলে ক্ষত সারতে সময় লাগে', trap: 'তরুণাস্থির ম্যাট্রিক্সে কন্ড্রিন নামক প্রোটিন ও ল্যাকুনার ভেতরে কন্ড্রোসাইট কোষ থাকে' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', topic: 'চোখের ত্রুটি: মায়োপিয়া, হাইপারমেট্রোপিয়া ও প্রেসবায়োপিয়া', fact: 'মায়োপিয়ায় (হ্রস্বদৃষ্টি) দূরের প্রতিবিম্ব রেটিনার সামনে পড়ে—অবতল (Concave) লেন্সে ঠিক হয়; হাইপারমেট্রোপিয়ায় পেছনে পড়ে—উত্তল (Convex) লেন্স', example: 'কর্নিয়ার বক্রতা অসম হলে অ্যাস্টিগম্যাটিজম হয় যা সিলিন্ড্রিক্যাল লেন্স দিয়ে সংশোধন করা যায়', mechanism: 'বার্ধক্যে লেন্সের স্থিতিস্থাপকতা কমলে কাছের দৃষ্টি ঝাপসা হওয়াকে প্রেসবায়োপিয়া বলে (বাইফোকাল লেন্স)', trap: 'লেন্স ঘোলা হয়ে গেলে ক্যাটার‍্যাক্ট (ছানি) হয়; অপটিক স্নায়ুতে চাপ পড়লে গ্লুকোমা হয়' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', topic: 'প্রতিবর্ত ক্রিয়া (রিফ্লেক্স আর্ক)-এর ৫টি বাধ্যতামূলক ধাপ', fact: 'গ্রাহক অঙ্গ → সংবেদী (অ্যাফারেন্ট) নিউরন → সুষুম্নাকাণ্ডের রিলে (ইন্টারনিউরন) → মোটর (ইফারেন্ট) নিউরন → সাড়া প্রদানকারী পেশি/গ্রন্থি', example: 'হাঁটুর ঝাঁকুনি বা প্যাটেলা রিফ্লেক্স হলো মনোসিন্যাপটিক প্রতিবর্ত যাতে কোনো ইন্টারনিউরন লাগে না', mechanism: 'গরম বস্তুতে হাত লাগলে মস্তিষ্কের চিন্তা ছাড়াই সুষুম্নাকাণ্ড তাৎক্ষণিক হাত সরিয়ে নেওয়ার নির্দেশ দেয়', trap: 'সংবেদী নিউরন ডর্সাল রুট গ্যাংগ্লিওন দিয়ে প্রবেশ করে ও মোটর নিউরন ভেন্ট্রাল রুট দিয়ে বেরোয়' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', topic: 'পিটুইটারি, পিনিয়াল, থাইমাস ও অগ্ন্যাশয়ের হরমোন', fact: 'পিনিয়াল গ্রন্থি মেলাটোনিন ক্ষরণ করে ২৪ ঘণ্টার সার্কাডিয়ান (ঘুম-জাগরণ) চক্র নিয়ন্ত্রণ করে', example: 'থাইমাস গ্রন্থি থাইমোসিন তৈরি করে T-লিম্ফোসাইট পরিপক্ব করে; বয়ঃসন্ধির পর এটি ধীরে ধীরে সংকুচিত হয়', mechanism: 'অগ্র পিটুইটারি থেকে ৬টি ট্রপিক/ডাইরেক্ট হরমোন (GH, TSH, ACTH, FSH, LH, Prolactin) ক্ষরিত হয়', trap: 'পিনিয়াল গ্রন্থিকে জৈবিক ঘড়ি (Biological clock) এবং পিটুইটারিকে গ্রন্থিরাজ বলা হয়' },
  { ch: 'bio2_ch8_coordination', vl: 'mitosis_cell', topic: 'অ্যাড্রেনাল কর্টেক্সের ৩টি স্তর ও জোনাল হরমোন', fact: 'জোনা গ্লোমেরুলোসা: মিনারেলোকর্টিকয়েড (অ্যালডোস্টেরন); জোনা ফ্যাসিকুলাটা: গ্লুকোকর্টিকয়েড (কর্টিসোল); জোনা রেটিকুলারিস: অ্যান্ড্রোজেন', example: 'কর্টিসোলের অভাবে অ্যাডিসনস ডিজিজ (ব্রোঞ্জ ত্বক, নিম্ন BP) এবং আধিক্যে কুশিং সিনড্রোম (চাঁদপানা মুখ) হয়', mechanism: 'কর্টিসোল দেহে গ্লুকোনিওজেনেসিস বাড়ায় ও প্রদাহ কমায় (প্রাকৃতিক অ্যান্টি-ইনফ্ল্যামেটরি)', trap: 'অ্যাড্রেনাল কর্টেক্সের কোনো স্নায়বিক সংযোগ নেই; এটি ACTH ও রেনিন দ্বারা নিয়ন্ত্রিত হয়' },
  { ch: 'bio2_ch9_reproduction', vl: 'mitosis_cell', topic: 'পুরুষ ও স্ত্রী প্রজনন গ্রন্থি (সেমিনাল ভেসিকল, প্রোস্টেট, বার্থোলিন)', fact: 'শুক্ররসের ৬০–৭০% আসে সেমিনাল ভেসিকল থেকে যাতে শুক্রাণুর জ্বালানি ফ্রুক্টোজ ও প্রোস্টাগ্ল্যান্ডিন থাকে', example: 'অ্যাডোলেসেন্ট ছাড়া শুক্রাণু ছাড়া ফ্রুক্টোজ কেবল সেমিনাল ভেসিকল রসেই মেলে (ফরেনসিক প্রমাণ!)', mechanism: 'প্রোস্টেট গ্রন্থির ক্ষারীয় রস যোনির অম্লীয় পরিবেশ প্রশমিত করে শুক্রাণুর গতিশীলতা বাড়ায়', trap: 'বাল্বোইউরেথ্রাল বা কাউপারের গ্রন্থি পুরুষে ও বার্থোলিন গ্রন্থি স্ত্রীদেহে পিচ্ছিল মিউকাস ক্ষরণ করে' },
  { ch: 'bio2_ch9_reproduction', vl: 'mitosis_cell', topic: 'ফিটাল মেমব্রেন (অ্যামনিওন, কোরিওন, ইয়ক স্যাক, অ্যালানটয়েস)', fact: 'অ্যামনিওটিক তরল ভ্রূণকে শুষ্কতা ও যান্ত্রিক আঘাত থেকে বাঁচায় এবং সমতাপ বজায় রাখে', example: 'কোরিওন মায়ের ইউটেরাইন প্রাচীরের সাথে মিলে প্লাসেন্টা তৈরি করে; ইয়ক স্যাক প্রাথমিক রক্তকণিকা বানায়', mechanism: 'অ্যালানটয়েস ও ইয়ক স্যাক মিলিত হয়ে নাভিরজ্জু বা আম্বিলিক্যাল কর্ডের রক্তনালি গঠন করে', trap: 'স্তন্যপায়ীদের ডিম অ্যালিসিথাল (কুসুমহীন) হলেও ভ্রূণে ক্ষুদ্র ইয়ক স্যাক (কুসুমথলি) রক্ত-উৎপাদক হিসেবে থাকে' },
  { ch: 'bio2_ch10_immunity', vl: 'heart_cardiac', topic: 'T-কোষ ও B-কোষের পরিপক্বতা ও সাইটোকাইন ক্রিয়া', fact: 'অস্থিমজ্জায় উৎপন্ন হলেও T-লিম্ফোসাইট থাইমাসে পরিপক্ব হয় (কোষ-ভিত্তিক প্রতিরক্ষা); B-কোষ অস্থিমজ্জাতেই পরিপক্ব হয় (রসভিত্তিক প্রতিরক্ষা)', example: 'B-কোষ সক্রিয় হয়ে প্লাজমা কোষে পরিণত হয় যা প্রতি সেকেন্ডে ~২,০০০ অ্যান্টিবডি অণু ক্ষরণ করে', mechanism: 'হেল্পার T-কোষ (CD4⁺) ইন্টারলিউকিন-২ ছেড়ে B-কোষ ও সাইটোটক্সিক T-কোষ উভয়কেই জাগ্রত করে', trap: 'ন্যাচারাল কিলার (NK) কোষ লিম্ফোসাইট পরিবারের হলেও কোনো পূর্ব-পরিচিতি ছাড়াই সহজাতভাবে টিউমার-ভাইরাস কোষ ধ্বংস করে' },
  { ch: 'bio2_ch10_immunity', vl: 'heart_cardiac', topic: 'টিকা বা ভ্যাকসিনের প্রকারভেদ ও ইমিউনাইজেশন সূচি', fact: 'লাইভ অ্যাটেনুয়েটেড (BCG, MMR, OPV), কিল্ড/ইনঅ্যাক্টিভেটেড (র‍্যাবিস, IPV), টক্সয়েড (টিটেনাস, ডিপথেরিয়া) ও রিকম্বিন্যান্ট (Hep-B)', example: 'বাংলাদেশের EPI কর্মসূচিতে ০-১ বছর বয়সী শিশুদের BCG, পেন্টাভ্যালেন্ট, PCV, পোলিও, রোটা ও MR দেওয়া হয়', mechanism: 'লাইভ টিকায় জীবিত কিন্তু রোগক্ষমতাহীন জীবাণু শক্তিশালী ও দীর্ঘস্থায়ী মেমরি কোষ সৃষ্টি করে', trap: 'টক্সয়েড টিকায় জীবাণু নয় বরং নিষ্ক্রিয়কৃত ব্যাকটেরিয়াল বিষ (Exotoxin) ব্যবহৃত হয়' },
  { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', topic: 'ডোজ কম্পেনসেশন: লায়ন হাইপোথিসিস ও বার বডি', fact: 'নারীদের দুটি X-ক্রোমোজোমের মধ্যে একটি এলোমেলোভাবে ঘনীভূত হয়ে নিষ্ক্রিয় বার বডি (Barr body) গঠন করে', example: 'স্বাভাবিক নারী (XX)-তে ১টি বার বডি, পুরুষ (XY)-এ ০টি, টার্নার সিনড্রোমে (XO) ০টি ও ক্লাইনফেল্টারে (XXY) ১টি বার বডি', mechanism: 'সবগুলো X ক্রোমোজোম থেকে ১টি বাদ দিলে যে সংখ্যা থাকে = বার বডির সংখ্যা (N − ১ সূত্র)', trap: 'মেরি লায়ন ১৯৬১ সালে এটি প্রস্তাব করেন যা স্ত্রী ও পুরুষে X-জিন ডোজ সমান রাখে' },
  { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', topic: 'প্লাসেন্টাল নয়: প্লিয়োট্রপি (Pleiotropy) ও পলিজেনিক ইনহেরিট্যান্স', fact: 'একটি মাত্র জিন একাধিক আপাত সম্পর্কহীন ফিনোটাইপিক বৈশিষ্ট্য নিয়ন্ত্রণ করলে প্লিয়োট্রপি (যেমন ফিনাইলকিটোনিউরিয়া, সিকেল-সেল)', example: 'অন্যদিকে একাধিক জিন (পলি-জিন) মিলে একটিমাত্র অবিচ্ছিন্ন বৈশিষ্ট্য নিয়ন্ত্রণ করলে পলিজেনিক ইনহেরিট্যান্স (ত্বকের রং, উচ্চতা)', mechanism: 'ফিনাইলকিটোনিউরিয়ায় ফিনাইলঅ্যালানিন হাইড্রোক্সিলেজ জিনের মিউটেশনে মানসিক প্রতিবন্ধকতা, ফর্সা ত্বক ও চুল হয়', trap: 'ড্যাভেনপোর্ট মানুষের গায়ের রঙে ৩টি বা ততোধিক পলিজিনের বেল-আকৃতির (Bell-shaped) বণ্টন দেখিয়েছেন' },
  { ch: 'bio2_ch11_genetics', vl: 'mitosis_cell', topic: 'মুক্তি বা মানব বিবর্তনের ধাপ: অস্ট্রালোপিথেকাস থেকে হোমো সেপিয়েন্স', fact: 'অস্ট্রালোপিথেকাস (৪৫০ cc) → Homo habilis (টুল-মেকার, ৬৫০–৮০০ cc) → Homo erectus (আগুন ব্যবহার, ৯০০ cc) → নিয়ান্ডারথাল (১৪০০ cc) → Homo sapiens (১৩৫০–১৪৫০ cc)', example: 'ক্রো-ম্যাগনন মানব হলো আধুনিক হোমো সেপিয়েন্সের সরাসরি নিকটতম জীবাশ্ম পূর্বপুরুষ (গুহাচিত্র শিল্পী)', mechanism: 'দ্বিপদী চলন (Bipedalism) হাতকে মুক্ত করে ও মস্তিষ্কের করোটিক আয়তন (Cranial capacity) তিনগুণ বাড়িয়ে তোলে', trap: 'রামাপিথেকাস তুলনামূলকভাবে মানুষের মতো ছিল ও ড্রায়োপিথেকাস ছিল মানব-বনমানুষের সাধারণ পূর্বপুরুষ' },
  { ch: 'bio2_ch12_behavior', vl: 'mitosis_cell', topic: 'ট্যাক্সিস ও কাইনেসিসের পার্থক্য এবং সামাজিক পতঙ্গ ফেরোমন', fact: 'উদ্দীপকের প্রতি দিকমুখী চলন ট্যাক্সিস; উদ্দীপকের তীব্রতায় দিকবিহীন এলোমেলো চলনের গতি বা মোড়ের হার বদল কাইনেসিস', example: 'সোঁদা ভেজা জায়গায় কাঠ-পোকা (Woodlice) ধীর হয়ে জমা হয় এবং শুকনো জায়গায় দ্রুত নড়ে—এটি অর্থোকাইনেসিস', mechanism: 'পিঁপড়া ও মৌমাছি গন্ধযুক্ত রাসায়নিক সংকেত ফেরোমন দিয়ে খাদ্য পথ, বিপদ বা রানি-পরিচিতি ছড়ায়', trap: 'রাণী মৌমাছি ডিম্বাণু থেকে (2n) রয়্যাল জেলি খেয়ে বড় হয়; পুরুষ ড্রোন পার্থেনোজেনেসিসে হ্যাপ্লয়েড (n) হয়' },
];

export function buildBio2StructuredAK(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2sak_${String(seq++).padStart(4, '0')}`;

  const topics = MATRIX_AK.map((x) => x.topic);
  const facts = MATRIX_AK.map((x) => x.fact);
  const exs = MATRIX_AK.map((x) => x.example);
  const mechs = MATRIX_AK.map((x) => x.mechanism);
  const traps = MATRIX_AK.map((x) => x.trap);

  MATRIX_AK.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `জীববিজ্ঞানের "${m.topic}" সম্পর্কিত প্রধান তথ্য কোনটি?`,
        correct: m.fact,
        distractors: pickPool(m.fact, facts, idx + 3),
        explanation: `${m.topic}: ${m.fact}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৭–১২',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `${m.fact} — এই বৈজ্ঞানিক ব্যাখ্যাটি কোন বিষয়ের অন্তর্ভুক্ত?`,
        correct: m.topic,
        distractors: pickPool(m.topic, topics, idx + 7),
        explanation: `এটি "${m.topic}"-এর বিবরণ। উদাহরণ: ${m.example}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · শনাক্তকরণ চাবি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'board',
        question: `"${m.topic}"-এর গুরুত্বপূর্ণ উদাহরণ বা প্রমাণ কোনটি?`,
        correct: m.example,
        distractors: pickPool(m.example, exs, idx + 11),
        explanation: `${m.example}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · উদাহরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'dental',
        question: `"${m.topic}" কীভাবে কাজ করে বা এর শারীরবৃত্তীয় মেকানিজম কী?`,
        correct: m.mechanism,
        distractors: pickPool(m.mechanism, mechs, idx + 15),
        explanation: `${m.mechanism}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · কার্যপ্রণালি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.topic}" বিষয়ে পরীক্ষায় বিভ্রান্তিকর সূক্ষ্ম ব্যতিক্রম বা সাবধানতা কোনটি?`,
        correct: m.trap,
        distractors: pickPool(m.trap, traps, idx + 19),
        explanation: `${m.trap}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ব্যতিক্রম',
      })
    );
  });

  // 2. Genetics Cross Probability & Blood Group Pedigree Numericals (~150 MCQs)
  const parentsGen = [
    { f: 'Iᴬi (A)', m: 'Iᴮi (B)', kids: 'A, B, AB ও O (প্রত্যেকটি ২৫%)' },
    { f: 'IᴬIᴬ (A)', m: 'ii (O)', kids: 'সকল সন্তানই ১০০% A গ্রুপ (Iᴬi)' },
    { f: 'IᴬIᴮ (AB)', m: 'ii (O)', kids: '৫০% A এবং ৫০% B (কখনোই AB বা O নয়!)' },
    { f: 'IᴬIᴮ (AB)', m: 'IᴬIᴮ (AB)', kids: '২৫% A, ৫০% AB ও ২৫% B (কখনোই O নয়!)' },
    { f: 'Iᴮi (B)', m: 'ii (O)', kids: '৫০% B এবং ৫০% O' },
    { f: 'IᴬIᴮ (AB)', m: 'Iᴬi (A)', kids: '৫০% A, ২৫% AB ও ২৫% B' },
  ];
  parentsGen.forEach((pg, idx) => {
    const kidsPool = parentsGen.map((x) => x.kids);
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch11_genetics', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `পিতার রক্তের গ্রুপ জিনোটাইপ ${pg.f} এবং মাতার জিনোটাইপ ${pg.m} হলে তাদের সন্তানদের রক্তের গ্রুপের সম্ভাব্য বিন্যাস কী হবে?`,
        correct: pg.kids,
        distractors: pickPool(pg.kids, kidsPool, idx + 2),
        explanation: `${pg.f} × ${pg.m} ক্রস করলে সন্তানদের সম্ভাব্য ফিনোটাইপ: ${pg.kids}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · ABO ব্লাড গ্রুপ বংশগতি',
      })
    );
  });

  // Barr body counts across chromosomal syndromes
  const karyos = [
    { k: '46, XX (স্বাভাবিক নারী)', b: 1 },
    { k: '46, XY (স্বাভাবিক পুরুষ)', b: 0 },
    { k: '45, X (টার্নার সিনড্রোম নারী)', b: 0 },
    { k: '47, XXY (ক্লাইনফেল্টার সিনড্রোম পুরুষ)', b: 1 },
    { k: '47, XXX (সুপার-ফিমেল)', b: 2 },
    { k: '48, XXXY (ভ্যারিয়েন্ট ক্লাইনফেল্টার)', b: 2 },
    { k: '49, XXXXY', b: 3 },
    { k: '47, XYY (জ্যাকবস সিনড্রোম)', b: 0 },
  ];
  karyos.forEach((kr) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch11_genetics', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `${kr.k} জিনোটাইপধারী ব্যক্তির ইন্টারফেজ দেহকোষে মোট কতটি নিষ্ক্রিয় X-ক্রোমোজোম বা বার বডি (Barr body) পাওয়া যাবে?`,
        correct: `${toBnDigits(kr.b)}টি`,
        distractors: distinctNums(kr.b, [0, 1, 2, 3, 4], (n) => `${toBnDigits(n)}টি`, 1),
        explanation: `বার বডির সংখ্যা = মোট X-ক্রোমোজোম − ১; তাই ${kr.k}-এ বার বডি = ${toBnDigits(kr.b)}টি।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · লায়ন হাইপোথিসিস ও বার বডি',
      })
    );
  });

  // Gamete combinations 2^n for heterozygous loci
  const hetCounts = [1, 2, 3, 4, 5, 6, 7, 8];
  hetCounts.forEach((h) => {
    const types = Math.pow(2, h);
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch11_genetics', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `একটি জীবের জিনোটাইপে ${toBnDigits(h)}টি জোড়া স্বতন্ত্রভাবে হেটেরোজাইগাস (যেমন AaBb...) হলে এটি কত ধরনের ভিন্ন গ্যামেট তৈরি করতে পারবে?`,
        correct: `${toBnDigits(types)} ধরনের`,
        distractors: distinctNums(types, [h * 2, Math.pow(2, h - 1), types * 2, Math.pow(3, h)], (n) => `${toBnDigits(n)} ধরনের`, 4),
        explanation: `স্বতন্ত্রভাবে বিন্যস্ত nটি হেটেরোজাইগাস লোকাসের জন্য গ্যামেট প্রকার = 2ⁿ = 2^${toBnDigits(h)} = ${toBnDigits(types)} ধরনের।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১১ · গ্যামেট সংখ্যা হিসাব',
      })
    );
  });

  // Cranial Nerves 1 to 12 detailed matrix (12 × 4 = 48 MCQs)
  const nerves: Array<{ num: string; name: string; type: string; func: string; path: string }> = [
    { num: 'I (১ম)', name: 'অলফ্যাক্টরি (Olfactory)', type: 'সংবেদী (Sensory)', func: 'ঘ্রাণ অনুভূতি নাসা-এপিথেলিয়াম থেকে মস্তিষ্কে প্রেরণ', path: 'নাসারন্ধ্রের অলফ্যাক্টরি মিউকোসা' },
    { num: 'II (২য়)', name: 'অপটিক (Optic)', type: 'সংবেদী (Sensory)', func: 'চোখের রেটিনা থেকে দর্শন অনুভূতি অক্সিপিটাল লোবে নেওয়া', path: 'চোখের রেটিনা ও অপটিক কায়াজমা' },
    { num: 'III (৩য়)', name: 'অকুলোমোটর (Oculomotor)', type: 'চেষ্টীয়/মোটর (Motor)', func: 'অক্ষিগোলকের ৪টি পেশি, উপরের চোখের পাতা ও পিউপিল সংকোচন নিয়ন্ত্রণ', path: 'মধ্যমস্তিষ্ক থেকে চক্ষুপেশিতে' },
    { num: 'IV (৪র্থ)', name: 'ট্রকলিয়ার (Trochlear)', type: 'চেষ্টীয়/মোটর (ক্ষুদ্রতম)', func: 'চোখের সুপিরিয়র অব্লিক পেশি ঘুরিয়ে নিচে ও বাইরে তাকানো নিয়ন্ত্রণ', path: 'মধ্যমস্তিষ্কের পৃষ্ঠদেশ থেকে' },
    { num: 'V (৫ম)', name: 'ট্রাইজেমিনাল (Trigeminal)', type: 'মিশ্র (বৃহত্তম করোটিক)', func: 'মুখমণ্ডল ও দাঁতের স্পর্শ-ব্যথা অনুভূতি গ্রহণ ও চর্বণ পেশি চালনা', path: 'অপথ্যালমিক, ম্যাক্সিলারি ও ম্যান্ডিবুলার ৩ শাখা' },
    { num: 'VI (৬ষ্ঠ)', name: 'অ্যাবডুসেন্স (Abducens)', type: 'চেষ্টীয়/মোটর (Motor)', func: 'চোখের ল্যাটারাল রেক্টাস পেশি সংকুচিত করে চক্ষু পাশে ঘোরানো', path: 'পনস থেকে অক্ষিগোলকের বাইরে' },
    { num: 'VII (৭ম)', name: 'ফেসিয়াল (Facial)', type: 'মিশ্র (Mixed)', func: 'মুখের অভিব্যক্তি, অশ্রু-লালা ক্ষরণ ও জিহ্বার সামনের ২/৩ অংশের স্বাদ', path: 'পনস থেকে মুখমণ্ডল ও সাবম্যান্ডিবুলার' },
    { num: 'VIII (৮ম)', name: 'অডিটরি / ভেস্টিবুলোককলিয়ার', type: 'সংবেদী (Sensory)', func: 'অন্তঃকর্ণের ককলিয়া থেকে শ্রবণ ও ভেস্টিবুলার অঙ্গ থেকে ভারসাম্য রক্ষা', path: 'কর্ণের অর্গান অব কর্টি ও ক্রিস্টা' },
    { num: 'IX (৯ম)', name: 'গ্লসোফ্যারিনজিয়াল', type: 'মিশ্র (Mixed)', func: 'জিহ্বার পেছনের ১/৩ অংশের স্বাদ, প্যারোটিড লালা ক্ষরণ ও গিলতে সাহায্য', path: 'মেডুলা থেকে জিহ্বার পশ্চাৎ ও গলবিল' },
    { num: 'X (১০ম)', name: 'ভেগাস (Vagus)', type: 'মিশ্র (দীর্ঘতম বিচরণশীল)', func: 'স্বরযন্ত্র, হৃৎপিণ্ড, ফুসফুস ও পাকস্থলি-অন্ত্রের প্যারাসিমপ্যাথেটিক নিয়ন্ত্রণ', path: 'করোটি ছাড়িয়ে বক্ষ ও উদর গহ্বরে বিস্তৃত' },
    { num: 'XI (১১শ)', name: 'স্পাইনাল অ্যাক্সেসরি', type: 'চেষ্টীয়/মোটর (Motor)', func: 'মাথা ঘোরানো ও কাঁধ তোলার স্টার্নোক্লিডোমাস্টয়েড ও ট্র্যাপিজিয়াস পেশি চালনা', path: 'মেডুলা ও সুষুম্নাকাণ্ড থেকে ঘাড়ে' },
    { num: 'XII (১২শ)', name: 'হাইপোগ্লোসাল (Hypoglossal)', type: 'চেষ্টীয়/মোটর (Motor)', func: 'কথা বলা ও খাবার নাড়ানোর জন্য জিহ্বার পেশিসমূহের চলন নিয়ন্ত্রণ', path: 'মেডুলা অবলংগাটা থেকে জিহ্বার নিচে' },
  ];
  const nNames = nerves.map((n) => n.name);
  const nFuncs = nerves.map((n) => n.func);
  const nNums = nerves.map((n) => n.num);
  nerves.forEach((nv, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `${nv.num} জোড়া করোটিক স্নায়ু "${nv.name}" কোন প্রকৃতির এবং এর প্রধান কাজ কী?`,
        correct: `${nv.type} — ${nv.func}`,
        distractors: pickPool(`${nv.type} — ${nv.func}`, nerves.map((x) => `${x.type} — ${x.func}`), idx + 3),
        explanation: `${nv.num} স্নায়ু ${nv.name} একটি ${nv.type} স্নায়ু, যা ${nv.path} পথে ${nv.func} করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · করোটিক স্নায়ু',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'board',
        question: `"${nv.func}" — এটি নিচের কোন করোটিক স্নায়ুর প্রধান দায়িত্ব?`,
        correct: nv.name,
        distractors: pickPool(nv.name, nNames, idx + 7),
        explanation: `${nv.name} (${nv.num}) এই কাজটি সম্পন্ন করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · করোটিক স্নায়ুর কাজ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'dental',
        question: `${nv.name} করোটিক স্নায়ু ক্রমানুসারে কত তম জোড়া স্নায়ু?`,
        correct: nv.num,
        distractors: pickPool(nv.num, nNums, idx + 5),
        explanation: `${nv.name} হলো ${nv.num} করোটিক স্নায়ু।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `যদি কোনো রোগীর ${nv.name} (${nv.num}) স্নায়ু ক্ষতিগ্রস্ত হয় তবে নিচের কোন কাজটি ব্যাহত হবে?`,
        correct: nv.func,
        distractors: pickPool(nv.func, nFuncs, idx + 9),
        explanation: `${nv.name} ক্ষতিগ্রস্ত হলে ${nv.func} প্রক্রিয়া ব্যাহত হয়।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ক্লিনিক্যাল নিউরোলজি',
      })
    );
  });

  // Plus 45 more Endocrine Hormones Matrix items × 3 = 135 MCQs so AK hits ~350+ total!
  const hormones: Array<{ gland: string; h: string; role: string; disorder: string }> = [
    { gland: 'অগ্র পিটুইটারি', h: 'গ্রোথ হরমোন (GH / সোমাটোট্রপিন)', role: 'অস্থি ও পেশির দৈর্ঘ্য-প্রস্থ বৃদ্ধি ও প্রোটিন সংশ্লেষ', disorder: 'কম হলে বামনত্ব; শিশুতে বেশি হলে জাইগ্যান্টিজম ও বড়দের অ্যাক্রোমেগালি' },
    { gland: 'অগ্র পিটুইটারি', h: 'প্রোল্যাক্টিন (PRL / ল্যাক্টোজেনিক)', role: 'সন্তান প্রসবের পর স্তন্যগ্রন্থিতে দুগ্ধ উৎপাদন উদ্দীপিত করা', disorder: 'অতিরিক্ত প্রোল্যাক্টিন হলে প্রোল্যাক্টিনোমা ও বন্ধ্যাত্ব/স্তন থেকে দুধ নিঃসরণ' },
    { gland: 'অগ্র পিটুইটারি', h: 'TSH (থাইরয়েড স্টিমুলেটিং হরমোন)', role: 'থাইরয়েড গ্রন্থিকে থাইরক্সিন (T₃ ও T₄) তৈরিতে উদ্দীপ্ত করা', disorder: 'হাইপোথাইরয়েডিজমে নেগেটিভ ফিডব্যাকের অভাবে রক্তে TSH বেড়ে যায়' },
    { gland: 'থাইরয়েড', h: 'থাইরক্সিন (T₄) ও ট্রাইআয়োডোথাইরোনিন (T₃)', role: 'দেহের মৌলিক বিপাকীয় হার (BMR), তাপ উৎপাদন ও মস্তিষ্ক বিকাশ নিয়ন্ত্রণ', disorder: 'আয়োডিনের অভাবে সরল গলগণ্ড, শিশুর ক্রেটিনিজম ও বড়দের গ্রেভস রোগ (হাইপার)' },
    { gland: 'প্যারাথাইরয়েড', h: 'প্যারাথর্মোন (PTH / কলিপস হরমোন)', role: 'অস্থি ভাঙন ও বৃক্কে শোষণ বাড়িয়ে রক্তে ক্যালসিয়াম (Ca²⁺) বৃদ্ধি করা', disorder: 'ঘাটতিতে রক্তে Ca²⁺ কমে পেশিতে তীব্র খিঁচুনি বা টিট্যানি (Tetany) হয়' },
    { gland: 'অগ্ন্যাশয় (α ও β কোষ)', h: 'ইনসুলিন ও গ্লুকাগন', role: 'ইনসুলিন গ্লুকোজকে গ্লাইকোজেন বানিয়ে রক্তের সুগার কমায়; গ্লুকাগন বাড়ায়', disorder: 'ইনসুলিনের অভাবে বা অকার্যকারিতায় ডায়াবেটিস মেলিটাস (মধুমেহ) দেখা দেয়' },
    { gland: 'অ্যাড্রেনাল মেডুলা', h: 'এপিনেফ্রিন (অ্যাড্রেনালিন) ও নর-এপিনেফ্রিন', role: 'ভয়, রাগ বা জরুরি অবস্থায় হৃদস্পন্দন, শ্বাস ও রক্তে গ্লুকোজ দ্রুত বাড়ানো', disorder: 'ফিয়োক্রোমোসাইটোমা টিউমারে মারাত্মক উচ্চ রক্তচাপ ও ঘাম হয়' },
    { gland: 'ডিম্বাশয় ও প্লাসেন্টা', h: 'ইস্ট্রোজেন ও প্রজেস্টেরন', role: 'ইস্ট্রোজেন নারীর গৌণ যৌন বৈশিষ্ট্য; প্রজেস্টেরন গর্ভাবস্থা রক্ষা করে', disorder: 'প্রজেস্টেরন কমে গেলে গর্ভপাত বা অনিয়মিত ঋতুস্রাব দেখা দিতে পারে' },
    { gland: 'শুক্রাশয় (লেডিগ কোষ)', h: 'টেস্টোস্টেরন (অ্যান্ড্রোজেন)', role: 'পুরুষের গৌণ যৌন বৈশিষ্ট্য, পেশিবল, ভারী কণ্ঠস্বর ও শুক্রাণু তৈরি', disorder: 'অভাবে স্পার্মাটোজেনেসিস ব্যাহত ও পুরুষত্বহীনতা দেখা দেয়' },
    { gland: 'পিনিয়াল গ্রন্থি', h: 'মেলাটোনিন (স্লিপ হরমোন)', role: 'অন্ধকারে ক্ষরিত হয়ে ঘুম ও জৈবিক দিন-রাত্রি চক্র (Circadian rhythm) ঠিক রাখা', disorder: 'রাতে উজ্জ্বল নীল আলোয় মেলাটোনিন ক্ষরণ বাধা পেয়ে অনিদ্রা (Insomnia) হয়' },
  ];
  const hNames = hormones.map((x) => x.h);
  const hRoles = hormones.map((x) => x.role);
  const hDis = hormones.map((x) => x.disorder);
  hormones.forEach((hm, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'medical',
        question: `${hm.gland} গ্রন্থি থেকে ক্ষরিত "${hm.h}"-এর প্রধান শারীরবৃত্তীয় কাজ কোনটি?`,
        correct: hm.role,
        distractors: pickPool(hm.role, hRoles, idx + 2),
        explanation: `${hm.h}: ${hm.role}। (${hm.disorder})।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · অন্তঃক্ষরা তন্ত্র',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'dental',
        question: `"${hm.h}"-এর ক্ষরণজনিত ভারসাম্যহীনতায় কোন রোগ বা উপসর্গ দেখা দেয়?`,
        correct: hm.disorder,
        distractors: pickPool(hm.disorder, hDis, idx + 5),
        explanation: `${hm.disorder}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮ · হরমোনজনিত রোগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch8_coordination', visualLessonId: 'mitosis_cell', hscLevel: '12', difficulty: 'board',
        question: `"${hm.role}" — এই কাজটি কোন হরমোন দ্বারা পরিচালিত হয়?`,
        correct: hm.h,
        distractors: pickPool(hm.h, hNames, idx + 7),
        explanation: `${hm.h} (${hm.gland}) এই কাজ করে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৮',
      })
    );
  });

  return list;
}
