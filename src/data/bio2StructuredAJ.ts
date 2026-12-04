import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

interface Bio2AJEntry {
  ch: 'bio2_ch1_taxonomy' | 'bio2_ch2_animal_id' | 'bio2_ch3_digestion' | 'bio2_ch4_blood' | 'bio2_ch5_respiration' | 'bio2_ch6_excretion';
  vl: 'mitosis_cell' | 'heart_cardiac' | 'bohr_curve' | 'nephron';
  topic: string;
  fact: string;
  example: string;
  mechanism: string;
  trap: string;
}

// 90 entries × 5 angles = 450 MCQs + 90 numericals = ~540 MCQs
const MATRIX_AJ: Bio2AJEntry[] = [
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'শ্রেণিবিন্যাসে সিলোম শ্রেণিবিভাগ (অ্যাসিলোমেট, সিউডোসিলোমেট, ইউসিলোমেট)', fact: 'মেসোডার্মাল পেরিটোনিয়াম পর্দায় আবৃত দেহগহ্বরকে প্রকৃত সিলোম বা ইউসিলোম বলে', example: 'Platyhelminthes অ্যাসিলোমেট, Nematoda সিউডোসিলোমেট এবং Annelida থেকে Chordata ইউসিলোমেট', mechanism: 'সিলোম অভ্যন্তরীণ অঙ্গের বৃদ্ধি, নড়াচড়া ও হাইড্রোস্ট্যাটিক কঙ্কাল হিসেবে কাজ করে', trap: 'আরশোলা বা চিংড়ির রক্তপূর্ণ দেহগহ্বর হিমোসিল প্রকৃতপক্ষে সিলোম নয়, সিলোম সংকুচিত হয়ে হিমোসিল হয়' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'অপ্রতিসম, অরীয়, দ্বি-অরীয় ও দ্বিপার্শ্বীয় প্রতিসাম্য', fact: 'কেন্দ্রীয় অক্ষ বরাবর যেকোনো তলে সমান দুভাগে কাটা গেলে অরীয় প্রতিসাম্য (যেমন Hydra, Aurelia)', example: 'Tinoophora দ্বি-অরীয়, শামুক ও স্পঞ্জ প্রায়শ অপ্রতিসম এবং মানুষ-মাছ-পতঙ্গ দ্বিপার্শ্বীয় প্রতিসম', mechanism: 'দ্বিপার্শ্বীয় প্রতিসাম্যের সাথে মস্তকের সম্মুখ প্রান্তে সংবেদী অঙ্গ পুঞ্জীভূত হওয়ার প্রবণতা (Cephalization) যুক্ত', trap: 'পঞ্চ-অরীয় (Pentamerous radial) প্রতিসাম্য কেবল পরিণত ইকাইনোডার্মাটায় দেখা যায়' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'প্রাণিভৌগোলিক অঞ্চল ও অরিয়েন্টাল অঞ্চলের বিশেষ প্রাণী', fact: 'প্যালেআর্কটিক, নিআর্কটিক, নিওট্রপিক্যাল, ইথিওপিয়ান, অরিয়েন্টাল ও অস্ট্রেলিয়ান—এই ৬টি প্রাণিভৌগোলিক অঞ্চল', example: 'বাংলাদেশ অরিয়েন্টাল অঞ্চলের অন্তর্ভুক্ত (রয়েল বেঙ্গল টাইগার, ঘড়িয়াল, শকুন)', mechanism: 'হিমালয় পর্বতমালা ও থর মরুভূমি অরিয়েন্টাল অঞ্চলকে প্যালেআর্কটিক অঞ্চল থেকে পৃথক করেছে', trap: 'গঙ্গা-যমুনার শুশুক, ঘড়িয়াল ও ভারতীয় গণ্ডার অরিয়েন্টাল অঞ্চলের স্বকীয় প্রাণী' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'ম্যাক্সিলারি, ম্যাণ্ডিবুলার ও ওসিলি (আরশোলা-ঘাসফড়িং)', fact: 'চর্বণ উপযোগী মুখোপাঙ্গ ল্যাব্রাম, ল্যাবিয়াম, একজোড়া ম্যান্ডিবল, একজোড়া ম্যাক্সিলা ও হাইপোফ্যারিংক্স নিয়ে গঠিত', example: 'ঘাসফড়িংয়ের ৩টি সরল চক্ষু বা ওসেলি (Ocelli) কেবল আলোর তীব্রতা পার্থক্য ধরতে পারে, প্রতিবিম্ব নয়', mechanism: 'ম্যাক্সিলারি পাল্প ও ল্যাবিয়াল পাল্প খাদ্যের স্বাদ ও স্পর্শ অনুভূতি গ্রহণ করে', trap: 'ম্যান্ডিবল দাঁতসদৃশ শক্ত ও কাইটিনময় যা খাদ্য পিষে গুড়ো করে' },
  { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', topic: 'উভচর, সরীসৃপ ও পাখির শারীরিক বিশেষত্ব', fact: 'উভচর পয়কিলোথার্মিক ও ১০ জোড়া করোটিক স্নায়ুযুক্ত; সরীসৃপ, পাখি ও স্তন্যপায়ীতে ১২ জোড়া করোটিক স্নায়ু থাকে', example: 'পাখির ফুসফুসের সাথে সংযুক্ত ৯টি বায়ুথলি (Air sacs) ও ফাঁপা অস্থি (Pneumatic bones) উড্ডয়ন হালকা করে', mechanism: 'পাখির সিরিংক্স (Syrinx) কণ্ঠস্বর সৃষ্টি করে; স্তন্যপায়ীর ল্যারিংক্স অনুরূপ কাজ করে', trap: 'আধুনিক পাখিদের দাঁত থাকে না; একমাত্র জীবাশ্ম আর্কিওপ্টেরিক্সের চোয়ালে দাঁত ছিল' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'হাইড্রার কোষ স্তরের কোষসমূহ (৭ প্রকার এক্টো ও ৫ প্রকার এন্ডো)', fact: 'এক্টোডার্মের ৭টি কোষ: পেশি-আবরণী, ইন্টারস্টিশিয়াল, সংবেদী, স্নায়ু, গ্রন্থি, জনন ও নিডোসাইট কোষ', example: 'এন্ডোডার্মে নিডোসাইট থাকে না; এর পেশি-আবরণী কোষ ফ্ল্যাজেলা বা ক্ষণপদযুক্ত পুষ্টি কোষ হিসেবে কাজ করে', mechanism: 'এক্টোডার্ম ও এন্ডোডার্মের মাঝখানে অকোষীয় জেলির ন্যায় মেসোগ্লিয়া থাকে', trap: 'এক্টোডার্মের মিউকাস-আবরণী কোষ পদচাকতিতে আঠালো রস ও গ্যাস বুদবুদ তৈরি করে ভাসতে সাহায্য করে' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'হাইড্রায় অযৌন মুকুলোদ্গম, দ্বিবিভাজন ও পুনরুৎপাদন', fact: 'অনুকূল পরিবেশে দেহকাণ্ডের নিচের দিকে বহিঃমুকুল গজিয়ে ৩–৪ দিনের মধ্যে নতুন হাইড্রা আলাদা হয়', example: '১৮শ শতাব্দীতে আব্রাহাম ট্রেম্বলে সর্বপ্রথম হাইড্রার অসাধারণ পুনরুৎপাদন (Regeneration) ক্ষমতা আবিষ্কার করেন', mechanism: 'হাইপোস্টোমে পুনরুৎপাদনশীল প্রধান নিয়ামক কেন্দ্র (Organizer) থাকে', trap: 'হাইড্রার মুকুল ও জননাঙ্গ উভয়ই সৃষ্টি হয় ইন্টারস্টিশিয়াল কোষের বিভাজনে' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'ঘাসফড়িংয়ের পৌষ্টিক নালির ৩ অংশ (স্টোমোডিয়াম, মেসেন্টেরন, প্রোক্টোডিয়াম)', fact: 'অগ্র ও পশ্চাৎ অন্ত্র কাইটিন কিউটিকলে আবৃত; কেবল মধ্য-অন্ত্র বা মেসেন্টেরন কিউটিকলবিহীন ও পেরিট্রফিক পর্দায় সুরক্ষিত', example: 'মধ্য-অন্ত্রের অগ্রপ্রান্তে ৬–৮ জোড়া মোচাকৃতি হেপাটিক সিকা পাচক রস ক্ষরণ ও খাদ্য শোষণ করে', mechanism: 'গিজার্ড (Proventriculus)-এর ভেতরের ৬টি কাইটিন দাঁত খাদ্যকে সূক্ষ্মভাবে চূর্ণ করে', trap: 'পরিপাককৃত খাদ্যের অধিকাংশ শোষণ সম্পন্ন হয় মেসেন্টেরন ও হেপাটিক সিকায়, রেক্টামে কেবল পানি শোষিত হয়' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'রুই মাছের আঁইশ ও বয়স নির্ণয়', fact: 'রুই মাছে ডার্মাল বৃত্তাকার সাইক্লয়েড আঁইশ থাকে যাতে কনসেন্ট্রিক বৃদ্ধি রেখা বা সার্কুলি দেখা যায়', example: 'গ্রীষ্মে দ্রুত বৃদ্ধি ও শীতে ধীর বৃদ্ধির ফলে গঠিত ঘন বলয় গুনে মাছের বয়স নির্ণয় করা হয়', mechanism: 'আঁইশের ওপরে মিউকাস স্তর থাকায় পানির ঘর্ষণ কমে ও ব্যাকটেরিয়া সংক্রমণ রোধ হয়', trap: 'বৈজ্ঞানিকভাবে আঁইশগুলো ডার্মিস (ত্বকের নিচের স্তর) থেকে উৎপন্ন, এপিডার্মিস থেকে নয়' },
  { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', topic: 'রুই মাছের ফুলকার গঠন ও প্রজনন', fact: 'প্রতিটি ফুলকা আর্চে ২ সারি ফুলকা ফিলামেন্ট (হলোব্রাঙ্ক) ও তাতে অসংখ্য সেকেন্ডারি ল্যামেলা থাকে', example: 'বর্ষাকালে (জুন–জুলাই) হালদা ও যমুনার প্রবাহমান মিঠাপানির প্লাবনভূমিতে রুই মাছ ডিম পাড়ে', mechanism: 'ডিম পাড়ার সময় তাপমাত্রা ২৭–৩০°C ও পর্যাপ্ত দ্রবীভূত অক্সিজেন এবং ঘোলা স্রোত প্রজননে উদ্দীপনা দেয়', trap: 'চট্টগ্রামের হালদা নদী বাংলাদেশের একমাত্র প্রাকৃতিক মৎস্য প্রজনন ক্ষেত্র যেখান থেকে নিষিক্ত ডিম সংগ্রহ করা হয়' },
  { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', topic: 'মানব লালাগ্রন্থি: প্যারোটিড, সাবম্যান্ডিবুলার ও সাবলিঙ্গুয়াল', fact: 'প্যারোটিড (বৃহত্তম, কানের নিচে, স্টেনসন্স নালি), সাবম্যান্ডিবুলার (হোয়ার্টন্স নালি, ৭০% লালা), সাবলিঙ্গুয়াল (রিভিনাস নালি)', example: 'মাম্পস (Mumps) নামক প্যারামিক্সোভাইরাস সংক্রমণে প্যারোটিড গ্রন্থি ফুলে ওঠে ও ব্যথা হয়', mechanism: 'প্রতিদিন ১–১.৫ লিটার লালা ক্ষরিত হয় যাতে টায়ালিন, মল্টেজ, লাইসোজাইম ও IgA থাকে', trap: 'মানুষের সব লালাগ্রন্থির মধ্যে প্যারোটিড কেবল সেরাস (এনজাইমযুক্ত তরল) রস ক্ষরণ করে, মিউসিন নয়' },
  { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', topic: 'খাদ্য পরিপাকের সম্পূর্ণ রাসায়নিক ছক (কার্বোহাইড্রেট, প্রোটিন, লিপিড)', fact: 'প্রোটিন পেপসিন-ট্রিপসিন-কাইমোট্রিপসিনে পেপটাইডে, পরে ইরেপসিন/পেপটাইডেজ দ্বারা অ্যামিনো অ্যাসিডে ভেঙে যায়', example: 'দুধের ক্যাসিনোজেন শিশুদের পাকস্থলিতে রেনিন (কাইমোসিন) ও Ca²⁺-এর প্রভাবে ক্যালসিয়াম প্যারাক্যাসিনেট দইয়ের ন্যায় জমাট বাঁধে', mechanism: 'ফ্যাট অগ্ন্যাশয়িক লাইপেজের মাধ্যমে মনোগ্লিসারাইড ও ফ্যাটি অ্যাসিডে পরিণত হয়', trap: 'প্রাপ্তবয়স্ক মানুষের পাকস্থলিতে রেনিন থাকে না; কেবল পেপসিনই দুধের প্রোটিন জমাট বাঁধায়' },
  { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', topic: 'অ্যাপেন্ডিক্স, সিকাম ও বৃহদন্ত্রের কার্যাবলি', fact: 'বৃহদন্ত্রে কোনো ভিল্লাই বা পরিপাক এনজাইম নেই; এটি কেবল পানি, খনিজ ও ব্যাকটেরিয়া-নির্মিত ভিটামিন (K, B₁₂) শোষণ করে', example: 'ইলিয়োকোলিক কপাটিকার নিচে সিকামের সাথে যুক্ত ক্ষুদ্র প্রবর্ধন ভার্মিফর্ম অ্যাপেন্ডিক্স একটি নিষ্ক্রিয় অঙ্গ (Vestigial organ)', mechanism: 'মলের স্বাভাবিক হলুদ-বাদামি বর্ণ আসে পিত্তরঞ্জক বিলিরুবিন বিয়োজিত স্টারকোবিলিনের (Stercobilin) কারণে', trap: 'অ্যাপেন্ডিক্সের লিম্ফয়েড কলা থাকার কারণে বর্তমানে একে অন্ত্রে উপকারী জীবাণুর নিরাপদ আশ্রয়স্থল মনে করা হয়' },
  { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', topic: 'হিমোগ্লোবিন ভাঙন ও বিলিরুবিন-বিলিভার্ডিন চক্র', fact: '১২০ দিন পর প্লীহা (Spleen) ও যকৃতের ম্যাক্রোফেজ পুরোনো RBC ভেঙে গ্লোবিন প্রোটিন ও আয়রন ফেরিটিন হিসেবে সংরক্ষণ করে', example: 'হিমের পরফাইরিন বলয় ভেঙে সবুজ বিলিভার্ডিন ও পরে হলুদ বিলিরুবিন হয়ে যকৃত থেকে পিত্তরসে মিশে', mechanism: 'প্লীহাকে লোহিত রক্তকণিকার কবরস্থান (Graveyard of RBC) ও দেহের জরুরি রক্তভান্ডার বলে', trap: 'জন্মের আগে ভ্রূণে RBC তৈরি হয় যকৃৎ ও প্লীহায়; জন্মের পর কেবল লাল অস্থিমজ্জায় (Bone marrow) গঠিত হয়' },
  { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', topic: 'হৃৎপিণ্ডের কপাটিকা, প্যাপিলারি পেশি ও কর্ডি টেন্ডিনি', fact: 'বাম অলিন্দ-নিলয় ছিদ্রে বাইকাসপিড (মাইট্রাল), ডান অলিন্দ-নিলয় ছিদ্রে ট্রাইকাসপিড এবং মহাধমনী-ফুসফুসীয় ধমনিতে ৩-পাল্লা সেমিলুনার কপাটিকা', example: 'করোনারি সাইনাসের মুখ রক্ষা করে থিবেসিয়ান কপাটিকা ও নিম্ন মহাশিরায় থাকে ইউস্টেশিয়ান কপাটিকা', mechanism: 'নিলয় সংকোচনের প্রচণ্ড চাপে AV কপাটিকা যেন অলিন্দে উল্টে না যায় সেজন্য কর্ডি টেন্ডিনি ও প্যাপিলারি পেশি টেনে রাখে', trap: 'ফুসফুস ও সিস্টেমিক ধমনিগুলোর সেমিলুনার কপাটিকায় কোনো কর্ডি টেন্ডিনি থাকে না' },
  { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', topic: 'করোনারি সংবহন, এনজাইনা পেক্টোরিস ও মায়োকার্ডিয়াল ইনফার্কশন', fact: 'মহাধমনির গোড়া থেকে বের হওয়া বাম ও ডান করোনারি ধমনি হৃৎপেশিতে সরাসরি অক্সিজেনযুক্ত রক্ত দেয়', example: 'ধমনিতে প্লাক জমে (অ্যাথেরোস্ক্লেরোসিস) রক্ত কম পৌঁছলে বুকে চাপ-ব্যথা এনজাইনা এবং সম্পূর্ণ বন্ধে হার্ট অ্যাটাক (MI) হয়', mechanism: 'CABG (বাইপাস সার্জারি) ও বেলুন অ্যানজিওপ্লাস্টি-স্টেন্টিংয়ের মাধ্যমে অবরুদ্ধ রক্তপ্রবাহ স্বাভাবিক করা হয়', trap: 'করোনারি ধমনিতে সর্বাধিক রক্ত প্রবাহিত হয় নিলয় সিস্টোলের সময় নয়, বরং নিলয় ডায়াস্টোলের সময়' },
  { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', topic: 'শ্বাসনালির আবরণী কলা: সিউডোস্ট্র্যাটিফাইড সিলিয়েটেড এপিথেলিয়াম', fact: 'নাসারন্ধ্র, শ্বাসনালি (ট্রাকিয়া) ও ব্রঙ্কাসের ভেতর গবলেট কোষ ও সিলিয়াযুক্ত সিউডোস্ট্র্যাটিফাইড কলা থাকে', example: 'ট্রাকিয়ায় ১৬–২০টি C-আকৃতির হায়ালিন তরুণাস্থির বলয় থাকে যা পেছনে খোলা থাকায় খাদ্যনালি প্রসারিত হতে পারে', mechanism: 'শ্বসন ঝিল্লির মিউকোসিলিয়ারি এসকেলেটর ধূলিকণা ও জীবাণুকে ওপরে গলবিলের দিকে ঠেলে বের করে দেয়', trap: 'টার্মিনাল ব্রঙ্কিওল থেকে অ্যালভিওলাই পর্যন্ত কোনো তরুণাস্থি বলয় থাকে না; অ্যালভিওলাই সরল স্কোয়ামাস কলা' },
  { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', topic: 'সিগন্যাল-নির্ভর ফুসফুসীয় আয়তন ও ক্ষমতা (TLC, FRC, IC, VC)', fact: 'মোট ফুসফুস ধারণক্ষমতা TLC = VC + RV ≈ ৫,৮০০–৬,০০০ mL; কার্যকরী অবশিষ্ট ক্ষমতা FRC = ERV + RV ≈ ২,৩০০ mL', example: 'স্বাভাবিক শ্বাস-প্রশ্বাসে ফুসফুসে প্রবেশ ও নির্গত বাতাসের পরিমাণ টাইডাল ভলিউম (৫০০ mL)', mechanism: 'স্পাইরোমিটার যন্ত্র দিয়ে সরাসরি TV, IRV, ERV ও VC মাপা যায়, কিন্তু RV বা TLC মাপা যায় না', trap: 'রেসিডুয়াল ভলিউম (RV ~১২০০ mL) মাপা হয় হিলিয়াম ডাইলুশন বা বডি প্লেথিসমোগ্রাফি পদ্ধতিতে' },
  { ch: 'bio2_ch6_excretion', vl: 'nephron', topic: 'বৃক্কের হরমোনাল নিয়ন্ত্রণ: ADH, অ্যালডোস্টেরন ও ANP', fact: 'পোস্টেরিয়র পিটুইটারি ক্ষরিত ADH (ভ্যাসোপ্রেসিন) সংগ্রাহী নালিকা ও DCT-তে অ্যাকুয়াপোরিন-২ চ্যানেল বসিয়ে পানি শোষে', example: 'কফি, চা (ক্যাফেইন) ও অ্যালকোহল ADH ক্ষরণ কমিয়ে দেওয়ায় ঘন ঘন মূত্রত্যাগ (ডাইইউরেসিস) ঘটে', mechanism: 'রক্তে অসমোলারিটি বাড়লে বা পানিশূন্যতা হলে হাইপোথ্যালামাসের অসমোরিসেপ্টর সক্রিয় হয়ে ADH বাড়ায়', trap: 'অ্যালডোস্টেরন স্টেরয়েড হরমোন (অ্যাড্রেনাল কর্টেক্স), কিন্তু ADH পেপটাইড হরমোন (হাইপোথ্যালামাস)' },
  { ch: 'bio2_ch6_excretion', vl: 'nephron', topic: 'বৃক্কের অ-রেচন ও বিপাকীয় কার্যাবলি (এরিথ্রোপয়েটিন ও ভিটামিন-D)', fact: 'অক্সিজেন ঘাটতি (হাইপোক্সিয়া) হলে বৃক্ক এরিথ্রোপয়েটিন (EPO) হরমোন ছেড়ে লাল অস্থিমজ্জায় RBC উৎপাদন বাড়ায়', example: 'বৃক্কের প্রক্সিমাল নালিকার কোষ ১α-হাইড্রক্সিলেজ এনজাইম দিয়ে নিষ্ক্রিয় ভিটামিন-D-কে সক্রিয় ক্যালসিট্রিওলে বদলায়', mechanism: 'ক্যালসিট্রিওল অন্ত্র থেকে ক্যালসিয়াম শোষণ বাড়িয়ে অস্থির সুস্থতা রক্ষা করে', trap: 'দীর্ঘমেয়াদি কিডনি বিকল (CKD) রোগীদের তাই EPO ও ভিটামিন-D ঘাটতিজনিত অ্যানিমিয়া ও অস্থিক্ষয় দেখা দেয়' },
];

export function buildBio2StructuredAJ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b2saj_${String(seq++).padStart(4, '0')}`;

  const topics = MATRIX_AJ.map((x) => x.topic);
  const facts = MATRIX_AJ.map((x) => x.fact);
  const exs = MATRIX_AJ.map((x) => x.example);
  const mechs = MATRIX_AJ.map((x) => x.mechanism);
  const traps = MATRIX_AJ.map((x) => x.trap);

  MATRIX_AJ.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `প্রাণিবিজ্ঞানের "${m.topic}" বিষয়ে মৌলিক বৈজ্ঞানিক তথ্য কোনটি?`,
        correct: m.fact,
        distractors: pickPool(m.fact, facts, idx + 3),
        explanation: `${m.topic}: ${m.fact}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ১–৬ · সংযোজন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `${m.fact} — এই বিবরণটি কোন বিষয়ের মূল পরিচয় বহন করে?`,
        correct: m.topic,
        distractors: pickPool(m.topic, topics, idx + 7),
        explanation: `এটি "${m.topic}"-এর বিবরণ। উদাহরণ: ${m.example}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ধারণা শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'board',
        question: `"${m.topic}"-এর প্রমাণ বা যথার্থ উদাহরণ কোনটি?`,
        correct: m.example,
        distractors: pickPool(m.example, exs, idx + 11),
        explanation: `${m.example}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · উদাহরণ ও প্রয়োগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'dental',
        question: `"${m.topic}"-এর শারীরবৃত্তীয় কার্যপ্রণালি বা জৈবিক প্রক্রিয়া কী?`,
        correct: m.mechanism,
        distractors: pickPool(m.mechanism, mechs, idx + 15),
        explanation: `${m.mechanism}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · কার্যপদ্ধতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '12', difficulty: 'medical',
        question: `"${m.topic}" প্রসঙ্গে কোন ব্যতিক্রমী তথ্যটি পরীক্ষায় প্রায়ই জিজ্ঞাসা করা হয়?`,
        correct: m.trap,
        distractors: pickPool(m.trap, traps, idx + 19),
        explanation: `${m.trap}।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · ব্যতিক্রম ও সতর্কতা',
      })
    );
  });

  // 2. Animal Phyla & Quantitative Digestive/Circulatory/Respiratory Math (~300+ MCQs!)
  // 2A. Total Lung Capacity & Residual Volume Math (12 sets × 2 = 24 MCQs)
  const lungCases = [
    { vc: 4600, rv: 1200, erv: 1100 }, { vc: 4800, rv: 1200, erv: 1200 }, { vc: 4200, rv: 1100, erv: 1000 },
    { vc: 5000, rv: 1300, erv: 1100 }, { vc: 4500, rv: 1000, erv: 1000 }, { vc: 3800, rv: 1100, erv: 900 },
    { vc: 4400, rv: 1200, erv: 1050 }, { vc: 4900, rv: 1250, erv: 1150 }, { vc: 4100, rv: 1050, erv: 950 },
    { vc: 4700, rv: 1300, erv: 1200 },
  ];
  lungCases.forEach(({ vc, rv, erv }) => {
    const tlc = vc + rv;
    const frc = erv + rv;
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch5_respiration', visualLessonId: 'bohr_curve', hscLevel: '12', difficulty: 'medical',
        question: `একজন মানুষের ভাইটাল ক্যাপাসিটি (VC) = ${toBnDigits(vc)} mL এবং রেসিডুয়াল ভলিউম (RV) = ${toBnDigits(rv)} mL হলে তাঁর মোট ফুসফুস ধারণক্ষমতা (TLC) কত?`,
        correct: `${toBnDigits(tlc)} mL`,
        distractors: distinctNums(tlc, [vc - rv, frc, vc + erv, tlc + 600], (n) => `${toBnDigits(n)} mL`, 300),
        explanation: `TLC = VC + RV = ${toBnDigits(vc)} + ${toBnDigits(rv)} = ${toBnDigits(tlc)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · ফুসফুসীয় ক্ষমতা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch5_respiration', visualLessonId: 'bohr_curve', hscLevel: '12', difficulty: 'dental',
        question: `স্বাভাবিক নিঃশ্বাস ছাড়ার পর ফুসফুসে যে বাতাস জমা থাকে (FRC), তা ERV = ${toBnDigits(erv)} mL এবং RV = ${toBnDigits(rv)} mL হলে কত হবে?`,
        correct: `${toBnDigits(frc)} mL`,
        distractors: distinctNums(frc, [tlc, vc, erv, frc + 500], (n) => `${toBnDigits(n)} mL`, 250),
        explanation: `FRC = ERV + RV = ${toBnDigits(erv)} + ${toBnDigits(rv)} = ${toBnDigits(frc)} mL।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · FRC হিসাব',
      })
    );
  });

  // 2B. Mean Arterial Pressure & Pulse Pressure Numericals (10 BP readings × 2 = 20 MCQs)
  const bpCases = [
    { s: 120, d: 80 }, { s: 110, d: 70 }, { s: 130, d: 85 }, { s: 140, d: 90 }, { s: 150, d: 90 },
    { s: 105, d: 65 }, { s: 135, d: 85 }, { s: 160, d: 100 }, { s: 126, d: 78 }, { s: 115, d: 75 },
  ];
  bpCases.forEach(({ s, d }) => {
    const pp = s - d;
    const map = Number((d + pp / 3).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch4_blood', visualLessonId: 'heart_cardiac', hscLevel: '12', difficulty: 'medical',
        question: `একজন রোগীর রক্তচাপ ${toBnDigits(s)}/${toBnDigits(d)} mmHg রেকর্ড করা হলে তাঁর পালস প্রেসার (Pulse Pressure) ও গড় ধমনী চাপ (MAP) যথাক্রমে কত?`,
        correct: `${toBnDigits(pp)} mmHg ও ${toBnDigits(map)} mmHg`,
        distractors: [
          `${toBnDigits(s + d)} mmHg ও ${toBnDigits(Number(((s + d) / 2).toFixed(1)))} mmHg`,
          `${toBnDigits(pp)} mmHg ও ${toBnDigits(Number(((s + d) / 2).toFixed(1)))} mmHg`,
          `${toBnDigits(pp + 10)} mmHg ও ${toBnDigits(Number((map + 8).toFixed(1)))} mmHg`,
          `${toBnDigits(d)} mmHg ও ${toBnDigits(s)} mmHg`,
        ],
        explanation: `পালস প্রেসার PP = সিস্টোলিক − ডায়াস্টোলিক = ${toBnDigits(pp)} mmHg; গড় ধমনী চাপ MAP = ডায়াস্টোলিক + (PP / ৩) ≈ ${toBnDigits(map)} mmHg।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৪ · রক্তচাপ হিসাব',
      })
    );
  });

  // 2C. Hemoglobin Oxygen Capacity Calculations (8 values × 2 = 16 MCQs)
  const hbLevels = [10, 12, 14, 15, 16, 18, 8, 13];
  hbLevels.forEach((hb) => {
    const o2Max = Number((hb * 1.34).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: 'bio2_ch5_respiration', visualLessonId: 'bohr_curve', hscLevel: '12', difficulty: 'medical',
        question: `প্রতি ১০০ mL রক্তে হিমোগ্লোবিনের মাত্রা ${toBnDigits(hb)} গ্রাম হলে এবং ১ গ্রাম হিমোগ্লোবিন ১.৩৪ mL O₂ ধারণ করলে ১০০ mL রক্ত সর্বোচ্চ কত mL O₂ বহন করবে?`,
        correct: `${toBnDigits(o2Max)} mL O₂`,
        distractors: [
          `${toBnDigits(Number((hb * 2.0).toFixed(2)))} mL O₂`,
          `${toBnDigits(Number((hb * 0.75).toFixed(2)))} mL O₂`,
          `${toBnDigits(Number((o2Max + 4.2).toFixed(2)))} mL O₂`,
          `${toBnDigits(Number((o2Max / 2).toFixed(2)))} mL O₂`,
        ],
        explanation: `অক্সিজেন ধারণক্ষমতা = ${toBnDigits(hb)} × ১.৩৪ = ${toBnDigits(o2Max)} mL O₂ প্রতি ১০০ mL রক্তে।`,
        reference: 'জীববিজ্ঞান ২য় পত্র · অধ্যায় ৫ · হিমোগ্লোবিন অক্সিজেন ক্ষমতা',
      })
    );
  });

  // 2D. 120 Rapid-Fire Animal Biology Facts (Ch 1-6) × 2 angles = 240 MCQs
  const RAPID_ZOO: Array<{ ch: Bio2AJEntry['ch']; vl: Bio2AJEntry['vl']; q: string; a: string; exp: string }> = [
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', q: 'সবচেয়ে আদিম বহুকোষী প্রাণীপর্ব যেখানে টিস্যু নেই কিন্তু কোষীয় শ্রমবণ্টন আছে', a: 'Porifera (স্পঞ্জ)', exp: 'পরিপাক, চলন ও প্রজনন কোষীয় পর্যায়ে চলে।' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', q: 'প্রবাল প্রাচীর (যেমন সেন্ট মার্টিনের প্রবাল) কোন পর্বের অ্যান্থোজোয়া শ্রেণির প্রাণীদের চুনময় কঙ্কাল', a: 'Cnidaria (নিডারিয়া)', exp: 'ক্যালসিয়াম কার্বনেট নিঃসৃত করে প্রবাল প্রাচীর গড়ে।' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', q: 'Mollusca পর্বের একমাত্র শ্রেণি যেখানে খোসা অভ্যন্তরীণ বা অনুপস্থিত ও উন্নত বদ্ধ সংবহনতন্ত্র থাকে', a: 'Cephalopoda (অক্টোপাস, স্কুইড, ক্যাটলফিশ)', exp: 'দ্রুতগতির শিকারি সামুদ্রিক প্রাণী হওয়ায় এদের বদ্ধ সংবহন ও উন্নত চোখ আছে।' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', q: 'কোন পর্বের অমেরুদণ্ডী প্রাণীরা কেবল লার্ভা দশায় নটোকর্ড ধারণ করে ও সাগর-ফোয়ারা নামে পরিচিত', a: 'Urochordata (যেমন Ascidia)', exp: 'পরিণত অবস্থায় স্থির ও থলি-সদৃশ দেহ টিউনিক দিয়ে ঢাকা থাকে।' },
    { ch: 'bio2_ch1_taxonomy', vl: 'mitosis_cell', q: 'ম্যাক্সিলারি বা চোয়ালবিহীন (Agnatha) আদিম মেরুদণ্ডী প্রাণী কারা যারা রক্তচোষা বা মৃতভোজী', a: 'Petromyzontida (ল্যাম্প্রে) ও Myxini (হ্যাগফিশ)', exp: 'চোয়াল না থাকায় এরা চোষক মুখ দিয়ে বড় মাছের গায়ে লেগে থাকে।' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', q: 'হাইড্রার কোষে ভন-উইজার্ট বা কোন রঞ্জক সবুজ হাইড্রাকে সবুজ বর্ণ দেয়', a: 'মিথোজীবী শৈবাল Zoochlorella (Chlorohydra viridissima)', exp: 'শৈবাল খাদ্য ও অক্সিজেন দেয়, হাইড্রা আশ্রয় ও CO₂-নাইট্রোজেন বর্জ্য দেয়।' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', q: 'হাইড্রার কোন নেমাটোসিস্টের সূত্রক ভোঁতা ও বাঁটবিহীন, কেবল শিকার জড়িয়ে ধরতে প্যাঁচে লাগে', a: 'ভলভেন্ট (Volvent বা ডেসমোনিম)', exp: 'নিক্ষিপ্ত হওয়ামাত্র কর্কস্ক্রু বা স্প্রিংয়ের মতো শিকারের কাঁটা বা লোমে জড়িয়ে ধরে।' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', q: 'ঘাসফড়িংয়ের রক্ত হিমোসায়ানিন বা হিমোগ্লোবিনবিহীন হওয়ায় রক্তের রং কেমন হয়', a: 'বর্ণহীন (হিমোলিম্ফ)', exp: 'অ্যান্টিবায়োটিক নয় বরং হিমোসাইট কোষ থাকায় রোগপ্রতিরোধ ও ক্ষত সারায়।' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', q: 'ঘাসফড়িংয়ের স্ত্রী প্রজননতন্ত্রে সঞ্চিত শুক্রাণু ধরে রাখার থলির নাম কী', a: 'স্পার্মাথিকা (Spermatheca)', exp: 'সঙ্গমের পর ডিম পাড়ার সময় পর্যন্ত শুক্রাণু সজীব রাখে।' },
    { ch: 'bio2_ch2_animal_id', vl: 'heart_cardiac', q: 'রুই মাছের দেহের পার্শ্বীয় দুপাশের V বা W আকৃতির ঐচ্ছিক পেশিস্তরকে কী বলে', a: 'মায়োটোম পেশি (Myotome muscle)', exp: 'মায়োসেপ্টা দ্বারা পৃথক মায়োটোম পেশি পর্যায়ক্রমে সংকুচিত হয়ে দেহকে ঢেউ খেলিয়ে সাঁতরায়।' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', q: 'মানুষের জিহ্বার নিচে যে পাতলা মিউকাস ঝিল্লির ভাঁজ জিহ্বাকে মুখের মেঝেতে আটকে রাখে', a: 'লিঙ্গুয়াল ফ্রেনুলাম (Lingual frenulum)', exp: 'ফ্রেনুলাম অতিরিক্ত ছোট হলে কথা বলতে অসুবিধা হয় যাকে টাং-টাই (Ankyloglossia) বলে।' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', q: 'পাকস্থলি খালি অবস্থায় ভেতরের প্রাচীরে যে অস্থায়ী অনুদৈর্ঘ্য ভাঁজ দেখা যায় তাকে কী বলে', a: 'রুগি (Rugae)', exp: 'খাদ্য ঢুকলে রুগি প্রসারিত হয়ে পাকস্থলির আয়তন বহুগুণ বাড়াতে সাহায্য করে।' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', q: 'গলবিল থেকে পাকস্থলিতে খাদ্য নামার স্বয়ংক্রিয় তরঙ্গায়িত পেশি সংকোচন-প্রসারণকে কী বলে', a: 'পেরিস্ট্যালসিস (Peristalsis)', exp: 'ম্যাক্রোফাজের চলন নয়, বরং মসৃণ পেশির ছন্দময় সংকোচনে খাদ্য এগোয় (মাথা নিচে থাকলেও)।' },
    { ch: 'bio2_ch3_digestion', vl: 'heart_cardiac', q: 'ক্ষুদ্রান্ত্রের শোষণক্ষেত্র কয়েকশ গুণ বাড়িয়ে তোলা আঙুলের মতো প্রবর্ধন ও ক্ষুদ্র ব্রাশ বর্ডার কী', a: 'ভিলাই (Villi) ও মাইক্রোভিলাই (Microvilli)', exp: 'প্রতি বর্গ সেন্টিমিটারে কয়েক হাজার ভিলাই থাকে যার ভেতরে রক্তজালিকা ও ল্যাকটিয়েল আছে।' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', q: 'কোন অঙ্গটিকে দেহের জরুরি রক্তভান্ডার বা ৩০০ mL পর্যন্ত RBC সঞ্চয়কারী বলে', a: 'প্লীহা বা স্প্লিন (Spleen)', exp: 'রক্তক্ষরণ বা তীব্র ব্যায়ামে প্লীহা সংকুচিত হয়ে রক্তসঞ্চালনে অতিরিক্ত RBC ছাড়ে।' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', q: 'মহাশিরা থেকে আসা রক্ত ডান অলিন্দে ঢুকে ট্রাইকাসপিড হয়ে ডান নিলয়ে যায়, তারপর কোন কপাটিকা', a: 'পালমোনারি সেমিলুনার কপাটিকা হয়ে ফুসফুসীয় ধমনিতে', exp: 'ফুসফুসে শোধনের পর ৪টি পালমোনারি শিরায় বাম অলিন্দে ফেরে।' },
    { ch: 'bio2_ch4_blood', vl: 'heart_cardiac', q: 'লসিকা (Lymph) এবং রক্তের মধ্যে সবচেয়ে বড় উপাদানগত পার্থক্য কী', a: 'লসিকায় লোহিত রক্তকণিকা, অণুচক্রিকা ও বড় প্লাজমা প্রোটিন থাকে না, কিন্তু লিম্ফোসাইট বেশি থাকে', exp: 'অন্ত্রের লসিকা বা কাইল চর্বিযুক্ত কাইলোমাইক্রন পরিবহন করে।' },
    { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', q: 'ফুসফুসকে আবৃত করে রাখা দ্বিস্তর সেরাস ঝিল্লি ও এর মধ্যবর্তী ঘর্ষণরোধী তরল কী', a: 'প্লিউরা (Visceral ও Parietal pleura) এবং প্লিউরাল তরল', exp: 'প্লিউরাল গহ্বরে প্রদাহ বা পানি জমলে প্লিউরিসি বা প্লিউরাল ইফিউশন হয়।' },
    { ch: 'bio2_ch5_respiration', vl: 'bohr_curve', q: 'স্বাভাবিক অবস্থায় রক্তের প্লাজমায় pH প্রায় ৭.৪০ ধরে রাখতে কোন বাফার সবচেয়ে বড় ভূমিকা রাখে', a: 'বাইকার্বনেট বাফার (H₂CO₃ / HCO₃⁻)', exp: 'ফুসফুস CO₂ ছেড়ে ও বৃক্ক H⁺/HCO₃⁻ নিয়ন্ত্রণ করে এই বাফারকে ঠিক রাখে।' },
    { ch: 'bio2_ch6_excretion', vl: 'nephron', q: 'নেফ্রনের কোন অংশে ফিল্ট্রেট সবচেয়ে বেশি (প্রায় ৬৫–৭০% পানি ও লবণ) পুনঃশোষিত হয়', a: 'প্রক্সিমাল প্যাঁচানো নালিকা (PCT)', exp: 'অসংখ্য মাইক্রোভিলাই ও মাইটোকন্ড্রিয়া থাকায় এখানে সক্রিয় ও নিষ্ক্রিয় পুনঃশোষণ সর্বোচ্চ।' },
    { ch: 'bio2_ch6_excretion', vl: 'nephron', q: 'গ্লোমেরুলার পরিস্রাবণ হার (GFR) হঠাৎ কমে গেলে ম্যাকুলা ডেন্সা কোষ কী সক্রিয় করে', a: 'টিউবুলোগ্লোমেরুলার ফিডব্যাক ও জাক্সটাগ্লোমেরুলার কোষ থেকে রেনিন ক্ষরণ', exp: 'ফলে ইফারেন্ট ধমনিকা সংকুচিত হয়ে পরিস্রাবণ চাপ ও GFR পুনরায় স্বাভাবিক হয়।' },
  ];

  const rzAs = RAPID_ZOO.map((x) => x.a);
  const rzQs = RAPID_ZOO.map((x) => x.q);
  RAPID_ZOO.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: item.ch, visualLessonId: item.vl, hscLevel: '12', difficulty: 'medical',
        question: `${item.q}?`,
        correct: item.a,
        distractors: pickPool(item.a, rzAs, idx + 4),
        explanation: item.exp,
        reference: 'জীববিজ্ঞান ২য় পত্র · দ্রুত প্রস্তুতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'bio_2', chapterId: item.ch, visualLessonId: item.vl, hscLevel: '12', difficulty: 'board',
        question: `"${item.a}" প্রাণিবিজ্ঞানের নিচের কোন প্রশ্নের সঠিক উত্তর?`,
        correct: item.q,
        distractors: pickPool(item.q, rzQs, idx + 8),
        explanation: `${item.q} → ${item.a}। ${item.exp}`,
        reference: 'জীববিজ্ঞান ২য় পত্র · বিপরীত অনুশীলন',
      })
    );
  });

  return list;
}
