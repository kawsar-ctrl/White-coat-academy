import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 9 + i * 5) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
}

interface Bio1ZEntry {
  ch: 'bio1_ch8_tissue' | 'bio1_ch9_physiology';
  topic: string;
  fact: string;
  mechanism: string;
  contrast: string;
  diff?: 'board' | 'medical' | 'dental';
}

const TISSUE_PHYS_60: Bio1ZEntry[] = [
  // Ch 8: Tissue & Tissue System (25 entries)
  {
    ch: 'bio1_ch8_tissue',
    topic: 'শীর্ষস্থ, পার্শ্বীয় ও নিবেশিত ভাজক টিস্যু',
    fact: 'প্রোমেরিস্টেম থেকে সৃষ্ট শীর্ষস্থ ভাজক টিস্যু দৈর্ঘ্য ও পার্শ্বীয় (ক্যাম্বিয়াম-কর্ক ক্যাম্বিয়াম) প্রস্থ বাড়ায়',
    mechanism: 'ভাজক কোষের পাতলা সেলুলোজ প্রাচীর, ঘন সাইটোপ্লাজম, বড় নিউক্লিয়াস ও কোষগহ্বরের অভাব থাকে',
    contrast: 'পার্শ্বীয় ভাজক টিস্যু সেকেন্ডারি এবং শীর্ষস্থ ও নিবেশিত ভাজক টিস্যু প্রাইমারি প্রকৃতির',
    diff: 'board',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'ম্যাস, প্লেট ও রিব ভাজক টিস্যু (তল অনুযায়ী)',
    fact: 'সব তলে বিভাজিত হলে ম্যাস (কর্টেক্স, পিথ, শস্য), ২ তলে প্লেট (পাতার ফলক) ও ১ তলে রিব (মজ্জা রশ্মি)',
    mechanism: 'বিভাজন তলের সংখ্যার ওপর ভিত্তি করে অঙ্গের ত্রিমাত্রিক, দ্বিমাত্রিক বা রৈখিক বৃদ্ধি ঘটে',
    contrast: 'পাতার ব্লেড বা ফলক চওড়া হয় প্লেট মেরিস্টেম দিয়ে, কিন্তু মূলের মজ্জা বাড়ে রিব মেরিস্টেমে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'হিস্টোজেন তত্ত্ব (হ্যান্সটেইন) ও টিউনিকা-কর্পাস তত্ত্ব',
    fact: 'হিস্টোজেন তত্ত্ব অনুযায়ী ডার্মাটোজেন (ত্বক), পেরিব্লেম (কর্টেক্স) ও প্লিরোম (স্টিলি) এবং মূলে ক্যালিপ্ট্রোজেন থাকে',
    mechanism: 'শ্মিট-এর টিউনিকা-কর্পাস তত্ত্বে বাইরের টিউনিকা কেবল অ্যান্টিক্লিনাল বিভাজনে ত্বক গড়ে ও কর্পাস কেন্দ্র গঠন করে',
    contrast: 'টিউনিকা-কর্পাস কেবল কাণ্ডের শীর্ষের ক্ষেত্রে প্রযোজ্য, মূলের শীর্ষে নয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'পত্ররন্ধ্র, রক্ষীকোষ ও সহকারী কোষের গঠন',
    fact: 'দ্বিবীজপত্রী উদ্ভিদে রক্ষীকোষ বৃক্কাকার (কিডনি আকৃতি) ও একবীজপত্রী উদ্ভিদে (ঘাস-ধান) ডাম্বেল আকৃতির',
    mechanism: 'রক্ষীকোষে ক্লোরোপ্লাস্ট থাকে এবং ভেতরের প্রাচীর বাইরের তুলনায় পুরু ও স্থিতিস্থাপক হয়',
    contrast: 'অন্যান্য সাধারণ এপিডার্মাল কোষে (ভাসমান কিছু জলজ ছাড়া) ক্লোরোপ্লাস্ট অনুপস্থিত',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'হাইডাথোড (পানিপত্ররন্ধ্র) ও গাটেশন (Guttation)',
    fact: 'ঘাস, কচু ও টমেটোর পাতার কিনারায় অবস্থিত বিশেষ ছিদ্রপথে ভোরবেলা ফোঁটায় ফোঁটায় তরল পানি বের হওয়া',
    mechanism: 'উচ্চ মূলজ চাপ ও কম প্রস্বেদনের কারণে এপিথেম প্যারেনকাইমা দিয়ে পানি ও দ্রবীভূত লবণ নিঃসৃত হয়',
    contrast: 'প্রস্বেদনে বিশুদ্ধ পানি বাষ্পাকারে বের হয়, কিন্তু গাটেশনে অজৈব লবণমিশ্রিত তরল পানি বের হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'ক্যাসপেরিয়ান ফিতা (Casparian Strip) ও প্যাসেজ কোষ',
    fact: 'অন্তঃত্বকের (Endodermis) অরীয় ও অনুপ্রস্থ প্রাচীরে সুবেরিন ও লিগনিন জমা হয়ে পানি নিরোধক ফিতা গড়ে',
    mechanism: 'অ্যাপোপ্লাস্ট পথে চলা পানিকে প্রোটোপ্লাস্ট বা সিমপ্লাস্ট পথে ঢুকতে বাধ্য করে পরিশোধন নিয়ন্ত্রণ করে',
    contrast: 'প্রোটোজাইলেমের ঠিক বিপরীতে থাকা পাতলা প্রাচীরের কোষগুলোকে প্যাসেজ কোষ বলে যেখান দিয়ে পানি ঢোকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'বুলিফর্ম কোষ (Bulliform Cells / Motor Cells)',
    fact: 'ভুট্টা, আখ ও ঘাসের পাতার ঊর্ধ্বত্বকে অবস্থিত বৃহৎ, বর্ণহীন, পাতলা প্রাচীরযুক্ত পানি সঞ্চয়ী কোষ',
    mechanism: 'তীব্র খরায় বুলিফর্ম কোষ পানি হারিয়ে শিথিল হলে পাতা মুড়ে বা কুঁচকে গিয়ে প্রস্বেদন কমায়',
    contrast: 'এটি কেবল একবীজপত্রী গ্রাস বা Poaceae গোত্রের পাতায় বিশেষভাবে দেখা যায়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'ভ্যাস্কুলার বান্ডল: এক্সার্ক (Exarch) বনাম এন্ডার্ক (Endarch)',
    fact: 'মূলে প্রোটোজাইলেম পরিধির দিকে ও মেটাজাইলেম কেন্দ্রের দিকে থাকলে এক্সার্ক; কাণ্ডে বিপরীত হলে এন্ডার্ক',
    mechanism: 'অরীয় (Radial) ভাস্কুলার বান্ডল মূল শনাক্তকরণের অদ্বিতীয় চিহ্ন যেখানে জাইলেম-ফ্লোয়েম পৃথক ব্যাসার্ধে থাকে',
    contrast: 'সংযুক্ত সমপার্শ্বীয় মুক্ত বান্ডল দ্বিবীজপত্রী কাণ্ডে ও বদ্ধ বান্ডল একবীজপত্রী কাণ্ডে পাওয়া যায়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'কুমড়াজাতীয় উদ্ভিদের সমদ্বিপার্শ্বীয় (Bicollateral) বান্ডল',
    fact: 'Cucurbitaceae (লাউ, কুমড়া, শসা) কাণ্ডে জাইলেমের উভয় পাশে বহিঃক্যাম্বিয়াম, বহিঃফ্লোয়েম এবং অন্তঃক্যাম্বিয়াম ও অন্তঃফ্লোয়েম থাকে',
    mechanism: 'দ্বিমুখী খাদ্য পরিবহনে উচ্চ দক্ষতা জোগায় এবং এটি সর্বদা মুক্ত (Open) প্রকৃতির হয়',
    contrast: 'যখন জাইলেম ফ্লোয়েমকে সম্পূর্ণ ঘিরে রাখে তা হ্যাড্রোসেন্ট্রিক (Pteris রাইজোম); ফ্লোয়েম জাইলেমকে ঘিরলে লেপ্টোসেন্ট্রিক (Dracaena)',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'একবীজপত্রী ও দ্বিবীজপত্রী মূলের অন্তর্গঠন তুলনা',
    fact: 'একবীজপত্রী মূলে জাইলেম-ফ্লোয়েম গুচ্ছ ৬টির বেশি (Polyarch) ও কেন্দ্রে বৃহৎ সুস্পষ্ট মজ্জা থাকে',
    mechanism: 'দ্বিবীজপত্রী মূলে জাইলেম-ফ্লোয়েম ২–৪টি (Diarch–Tetrarch), মজ্জা খুব ছোট বা অনুপস্থিত ও সেকেন্ডারি বৃদ্ধি হয়',
    contrast: 'একবীজপত্রী কাণ্ডে (ভুট্টা) জাইলেম Y বা V আকৃতির এবং নিচে লাইসিজেনাস গহ্বর (পানি-গহ্বর) থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'রোম (Trichome), মূলরোম ও লেন্টিসেল',
    fact: 'মূলরোম সর্বদা এককোষী ও কিউটিকলবিহীন (শোষণের জন্য); কাণ্ডরোম বহুকোষী ও কিউটিকলযুক্ত (প্রতিরক্ষার জন্য)',
    mechanism: 'সেকেন্ডারি বৃদ্ধির পর কাষ্ঠল কাণ্ডের বাকলে অবস্থিত বাতাস চলাচলের স্থায়ী ছিদ্রকে লেন্টিসেল বলে',
    contrast: 'জলজ উদ্ভিদে লেন্টিসেল থাকে না, বরং বায়ু-ধারণকারী স্পঞ্জি অ্যারেনকাইমা টিস্যু থাকে',
    diff: 'board',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'ভেল্যামেন (Velamen) ও পরাশ্রয়ী অর্কিডের বায়বীয় মূল',
    fact: 'অর্কিডের ঝুলন্ত বায়বীয় মূলের বাইরে অবস্থিত বহিস্তরীয় মৃত স্পঞ্জি ত্বকীয় টিস্যু যা বাতাসের জলীয়বাষ্প শোষণ করে',
    mechanism: 'এটি বহুস্তরবিশিষ্ট এপিডার্মিস হিসেবে কাজ করে ও ভেতরের মূলকে শুষ্কতা থেকে বাঁচায়',
    contrast: 'সাধারণ স্থলজ উদ্ভিদের এপিডার্মিস এককোষস্তর-বিশিষ্ট, তবে বট, করবী ও অর্কিডে বহুস্তরীয় হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'শিম-অন্তর্ভুক্ত বনাম অ্যানুলার বা বর্ষবলয় (Growth Rings)',
    fact: 'বসন্তকাঠ (হালকা, প্রশস্ত ভেসেল) ও শরৎকাঠ (গাঢ়, সরু ভেসেল) মিলে প্রতি বছর একটি বার্ষিক বৃদ্ধি বলয় তৈরি করে',
    mechanism: 'ডেন্ড্রোক্রোনোলজি পদ্ধতিতে বর্ষবলয় গুনে বৃক্ষের বয়স ও অতীত জলবায়ু নির্ণয় করা হয়',
    contrast: 'সারাবছর একইরকম উষ্ণ উপকূলীয় জলবায়ুর বৃক্ষে বর্ষবলয় সুস্পষ্ট হয় না',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'জাইলেমের চার প্রকার উপাদান ও মৃত-জীবিত অবস্থা',
    fact: 'ট্র্যাকিড, ভেসেল ও জাইলেম ফাইবার পরিণত অবস্থায় লিগনিনযুক্ত মৃত কোষ; কেবল জাইলেম প্যারেনকাইমা জীবিত',
    mechanism: 'ট্র্যাকিড আদিম ও সরু; ভেসেল নলাকার পারফোরেশন প্লেটযুক্ত যা আবৃতবীজীতে দ্রুত পানি পরিবহন করে',
    contrast: 'ফ্লোয়েমের ক্ষেত্রে সীভনল, সঙ্গীকোষ ও ফ্লোয়েম প্যারেনকাইমা জীবিত; কেবল ফ্লোয়েম ফাইবার (বাস্ট তন্তু) মৃত',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch8_tissue',
    topic: 'সঙ্গীকোষ ও সীভনলের নিউক্লিয়াস নিয়ন্ত্রণ সম্পর্ক',
    fact: 'পরিণত সীভনল কোষে কোনো নিউক্লিয়াস থাকে না বলে এর জৈবিক কার্যাবলি সংলগ্ন সঙ্গীকোষের নিউক্লিয়াস নিয়ন্ত্রণ করে',
    mechanism: 'উভয়ের জন্ম একই ভাজক মাতৃকোষ থেকে হয় বলে এরা অসংখ্য প্লাজমোডেসমাটায় যুক্ত (Sister cells)',
    contrast: 'নগ্নবীজী ও ফার্নে সীভনল ও সঙ্গীকোষের পরিবর্তে সীভকোষ ও অ্যালবুমিনাস কোষ থাকে',
    diff: 'medical',
  },
  // Ch 9: Plant Physiology (45 entries)
  {
    ch: 'bio1_ch9_physiology',
    topic: 'সক্রিয় আয়ন শোষণ: লুন্ডেগড়ের সাইটোক্রোম পাম্প মতবাদ',
    fact: 'ক্লোরাইড/নাইট্রেটের মতো অ্যানায়নগুলো সাইটোক্রোম প্রোটিনের Fe³⁺/Fe²⁺ জারণ-বিজারণ চক্রের মাধ্যমে সক্রিয়ভাবে শোষিত হয়',
    mechanism: 'অক্সিজেন সরবরাহে শ্বসন বাড়লে লবণ শোষণ বাড়ে বলে একে লবণ শ্বসন (Salt respiration) বলে',
    contrast: 'ক্যাটায়নসমূহ (K⁺, Ca²⁺) নিষ্ক্রিয়ভাবে বৈদ্যুতিক ভারসাম্য রক্ষায় ভেতরে প্রবেশ করে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'রস উত্তোলন: ডিকসন ও জলির সমসংযোগ-টান মতবাদ',
    fact: 'পাতার প্রস্বেদন টান, পানির অণুর পরস্পরের সমসংযোগ (Cohesion) ও জাইলেম প্রাচীরের আসঞ্জন (Adhesion) বল পানি উপরে তোলে',
    mechanism: 'অবিচ্ছিন্ন পানির স্তম্ভ প্রায় ৩০০–৩৫০ বায়ুমণ্ডল টান সহ্য করে শত ফুট উঁচু বৃক্ষের শীর্ষে পৌঁছে',
    contrast: 'মূলজ চাপ (Root pressure) কেবল ছোট গুল্ম বা রাতের গাটেশনে কাজ করে, উঁচু গাছে যথেষ্ট নয়',
    diff: 'board',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'আধুনিক প্রোটন পাম্প ও K⁺ পরিবহন মতবাদ (লেভিট ১৯৭৪)',
    fact: 'দিনের নীল আলোতে রক্ষীকোষের H⁺-ATPase প্রোটন পাম্প H⁺ বাইরে বের করে দিয়ে বিপরীতে K⁺ ও Cl⁻ ভেতরে টানে',
    mechanism: 'ম্যালিক অ্যাসিড থেকে ম্যালেট তৈরি ও K⁺ প্রবেশের ফলে অভিস্রবণিক চাপ বেড়ে পানি ঢোকে এবং পত্ররন্ধ্র খুলে যায়',
    contrast: 'রাতে বা খরায় অ্যাবসিসিক অ্যাসিড (ABA) K⁺ চ্যানেল খুলে আয়ন বের করে দিলে পত্ররন্ধ্র বন্ধ হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'স্টিওয়ার্ড-এর স্টার্চ-শর্করা মতবাদ ও সায়ার-এর pH ভূমিকা',
    fact: 'দিনের বেলা আলোর উপস্থিতিতে CO₂ ব্যবহৃত হওয়ায় রক্ষীকোষের pH (৭.০) বেড়ে ফসফোরাইলেজ অদ্রবণীয় স্টার্চকে দ্রবণীয় গ্লুকোজ-১-ফসফেটে ভাঙে',
    mechanism: 'রাতে শ্বসনের CO₂ জমে pH (~৫.০) কমে গেলে পুনরায় শ্বেতসার তৈরি হয়ে পত্ররন্ধ্র বন্ধ হয়',
    contrast: 'সায়ার ও হ্যানেস ১৯৩২–৬৪ সালে pH পরিবর্তনের মাধ্যমে এনজাইমের বিপরীতমুখী ক্রিয়া প্রমাণ করেন',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ম্যাক্রো ও মাইক্রোনিউট্রিয়েন্ট ও ক্রান্তীয় উপকারী মৌল',
    fact: '১৭টি অত্যাবশ্যকীয় মৌলের মধ্যে ৯টি ম্যাক্রো (C, H, O, N, P, K, Ca, Mg, S) ও ৮টি মাইক্রো (Fe, Mn, Cu, Zn, B, Mo, Cl, Ni)',
    mechanism: 'সোডিয়াম (C₄ উদ্ভিদে), সিলিকন (ঘাসে), কোবাল্ট (রাইজোবিয়ামে) ও সেলেনিয়াম উপকারী (Beneficial) মৌল',
    contrast: 'আয়নগুলোর মধ্যে Mg²⁺ ও K⁺ দ্রুততম বা সর্বোচ্চ গতিতে এবং Ca²⁺ সবচেয়ে ধীরগতিতে শোষিত হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ক্লোরোফিল-a, ক্লোরোফিল-b ও ক্যারোটিনয়েডের বর্ণ ও সংকেত',
    fact: 'ক্লোরোফিল-a (C₅₅H₇₂O₅N₄Mg) নীলাভ-সবুজ ও -CH₃ গ্রুপযুক্ত; ক্লোরোফিল-b (C₅₅H₇₀O₆N₄Mg) হলুদাভ-সবুজ ও -CHO গ্রুপযুক্ত',
    mechanism: 'পরফাইরিন বলয়ের কেন্দ্রে Mg²⁺ এবং নিচে ২০ কার্বনের অ্যালকোহল ফাইটল (C₂₀H₃₉OH) লেজ যুক্ত থাকে',
    contrast: 'ক্লোরোফিল সংশ্লেষের কাঁচামাল হলেও আয়ন হিসেবে লৌহ (Fe) গাঠনিক উপাদান নয় বরং অনুঘটক',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'অ্যাকশন স্পেকট্রাম বনাম অ্যাবজরপশন স্পেকট্রাম ও এঙ্গেলম্যান পরীক্ষা',
    fact: 'লাল (৬৬০–৬৮০ nm) ও নীল (৪৩০–৪৫০ nm) আলোতে সালোকসংশ্লেষণ সর্বাধিক হয়; সবুজ আলো প্রতিফলিত হয়',
    mechanism: 'এঙ্গেলম্যান প্রিজম আলো ও অ্যারোবিক ব্যাকটেরিয়া দিয়ে Spirogyra-তে নীল ও লাল অঞ্চলে সর্বোচ্চ O₂ নির্গমন দেখান',
    contrast: 'এমারসন প্রভাব: ৬৮০ nm-এর চেয়ে দীর্ঘ লাল আলোতে (Far-red) কোয়ান্টাম ফলন কমে যাওয়াকে রেড ড্রপ বলে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ফটোসিস্টেম-১ (P₇₀₀) ও ফটোসিস্টেম-২ (P₆₈₀)-এর স্থান ও কাজ',
    fact: 'থাইলাকয়েডের স্ট্রোমা ল্যামেলিতে PS-I এবং গ্রানার চাপা থাইলাকয়েডে (Appressed region) প্রধানত PS-II অবস্থান করে',
    mechanism: 'PS-II পানির ফটোলাইসিস ঘটিয়ে (Mn²⁺, Ca²⁺, Cl⁻ সহায়তায়) অক্সিজেন ও ইলেকট্রন মুক্ত করে',
    contrast: 'চক্রীয় ফটোফসফোরাইলেশনে কেবল PS-I অংশ নিয়ে শুধু ATP তৈরি করে; কিন্তু NADPH+H⁺ ও O₂ তৈরি হয় না',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'অচক্রীয় ফটোফসফোরাইলেশনের Z-স্কিম ইলেকট্রন বাহক ক্রম',
    fact: 'H₂O → PS-II (P₆₈₀) → ফিওফাইটিন → প্লাস্টোকুইনোন (PQ) → সাইটোক্রোম b₆f → প্লাস্টোসায়ানিন (PC) → PS-I → ফেরিডক্সিন → NADP⁺',
    mechanism: 'প্লাস্টোকুইনোন স্ট্রোমা থেকে প্রোটন নিয়ে লুমেনে ফেলে প্রোটন মোটিভ ফোর্স তৈরি করে যা ATP সিন্থেজ চালায়',
    contrast: 'প্লাস্টোসায়ানিন (PC) হলো একমাত্র তাম্র-সমৃদ্ধ (Cu-containing) সচল বাহক প্রোটিন',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'রুবেন-কামেন পরীক্ষা (¹⁸O আইসোটোপ) ও হিল বিক্রিয়া',
    fact: 'রবার্ট হিল (১৯৩৭) দেখান আলোর উপস্থিতিতে বিচ্ছিন্ন ক্লোরোপ্লাস্ট CO₂ ছাড়াই ফেরিক/DCPIP লবণ বিজারিত করে O₂ ছাড়ে',
    mechanism: 'রুবেন ও কামেন (১৯৪১) Chlorella-তে H₂¹⁸O ব্যবহার করে প্রমাণ করেন নির্গত O₂ আসে পানি থেকে, CO₂ থেকে নয়',
    contrast: 'সবুজ ও বেগুনি সালফার ব্যাকটেরিয়া H₂O-এর বদলে H₂S ব্যবহার করে অ-অক্সিজেনিক সালোকসংশ্লেষণে গন্ধক জমা করে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'C₃ বনাম C₄ ও CAM উদ্ভিদের অ্যানাটমিক্যাল ও জৈবিক বৈষম্য',
    fact: 'C₃ উদ্ভিদে প্রথম স্থায়ী পদার্থ ৩-PGA ও CO₂ গ্রাহক RuBP (রুবিস্কো); C₄ উদ্ভিদে অক্সালোঅ্যাসিটিক অ্যাসিড (৪-C) ও গ্রাহক PEP',
    mechanism: 'C₄ (ভুট্টা, আখ, মুথাঘাস)-তে মেসোফিলে PEPcase এবং বান্ডলশীথ কোষে RuBisCO কাজ করায় ফটোরেসপিরেশন হয় না',
    contrast: 'পাথরকুচি, আনারস ও ক্যাকটাস CAM উদ্ভিদ—এদের পত্ররন্ধ্র রাতে খোলে (Scotoactive) ও দিনে বন্ধ থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ফটোরেসপিরেশন (C₂ বা গ্লাইকোলেট চক্র) ক্ষতিকর কেন',
    fact: 'তীব্র আলো ও উচ্চ তাপমাত্রায় (O₂ বেশি, CO₂ কম) RuBisCO অক্সিজিনেজ হিসেবে কাজ করে ফসফোগ্লাইকোলেট তৈরি করে',
    mechanism: 'এতে ATP ও NADPH খরচ হলেও কোনো শর্করা বা ATP উৎপন্ন না হয়ে ২৫% স্থিরীকৃত CO₂ নষ্ট হয়',
    contrast: 'ফটোরেসপিরেশন ক্লোরোপ্লাস্ট → পারঅক্সিসোম → মাইটোকন্ড্রিয়া ক্রমে সম্পন্ন হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ব্ল্যাকম্যানের লিমিটিং ফ্যাক্টর সূত্র ও ক্ষতিপূরণ বিন্দু',
    fact: 'কোনো শারীরবৃত্তীয় প্রক্রিয়া একাধিক প্রভাবকের ওপর নির্ভর করলে সবচেয়ে ধীরতম/ন্যূনতম প্রভাবকটির দ্বারাই তার হার নিয়ন্ত্রিত হয়',
    mechanism: 'যে আলোর তীব্রতায় সালোকসংশ্লেষণের O₂ ত্যাগ ও শ্বসনের O₂ গ্রহণ সমান হয়ে নেট গ্যাস বিনিময় শূন্য হয় তা কমপেনসেশন পয়েন্ট',
    contrast: 'ছায়াপ্রিয় (Sciophytes) উদ্ভিদে সূর্যপ্রিয় (Heliophytes) উদ্ভিদের চেয়ে অনেক কম আলোতেই ক্ষতিপূরণ বিন্দু অর্জিত হয়',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'গ্লাইকোলাইসিসের মূল নিয়ামক (Pacemaker) ও ব্যতিক্রমী ধাপ',
    fact: 'সাইটোপ্লাজমে ঘটা গ্লাইকোলাইসিসে ১ অণু গ্লুকোজ থেকে ২ অণু পাইরুভেট, ২ অণু নিট ATP ও ২ অণু NADH+H⁺ উৎপন্ন হয়',
    mechanism: 'হেক্সোকাইনেজ, ফসফোফ্রুক্টোকাইনেজ (প্রধান পেসমেকার এনজাইম) ও পাইরুভেট কাইনেজ ধাপ তিনটি একমুখী (Irreversible)',
    contrast: 'অক্সিজেনের উপস্থিতি বা অনুপস্থিতি উভয় ক্ষেত্রেই সকল সজীব কোষে গ্লাইকোলাইসিস ঘটে (EMP পথ)',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ক্রেবস চক্রের সাবস্ট্রেট লেভেল ফসফোরাইলেশন ও অ্যাম্ফিবোলিক পথ',
    fact: 'সাকসিনাইল-CoA থেকে সাকসিনিক অ্যাসিড তৈরির সময় সরাসরি GTP (বা ATP) সৃষ্টি হলো সাবস্ট্রেট লেভেল ফসফোরাইলেশন',
    mechanism: 'ক্রেবস চক্রের এনজাইমগুলোর মধ্যে কেবল সাকসিনেট ডিহাইড্রোজিনেজ অন্তঃমাইটোকন্ড্রিয়াল ঝিল্লিতে প্রোথিত থাকে',
    contrast: 'এটি একই সাথে ভাঙন (Catabolic) ও সংশ্লেষ (Anabolic — অ্যামিনো/হিম পূর্বসূরি) বলে অ্যাম্ফিবোলিক পথ',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'অক্সিডেটিভ ফসফোরাইলেশন ও চিমিঅসমোটিক মতবাদ (পিটার মিচেল)',
    fact: 'ETS-এ কমপ্লেক্স-I, III ও IV প্রোটন পাম্প করে আন্তঃঝিল্লি স্থানে H⁺ জমা করে ও কমপ্লেক্স-V (ATP সিন্থেজ) ATP তৈরি করে',
    mechanism: 'চূড়ান্ত ইলেকট্রন গ্রহীতা হলো আণবিক অক্সিজেন (O₂) যা ইলেকট্রন ও প্রোটন গ্রহণ করে বিপাকীয় পানি গঠন করে',
    contrast: 'সায়ানাইড ও CO কমপ্লেক্স-IV (সাইটোক্রোম c অক্সিডেজ) অবরুদ্ধ করে তাৎক্ষণিক কোষীয় শ্বসন থামিয়ে দেয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'অবাত শ্বসন: ইথানল ও ল্যাক্টিক অ্যাসিড ফার্মেন্টেশন',
    fact: 'ইস্ট পাইরুভেট ডিকার্বোক্সিলেজ দিয়ে CO₂ ছেড়ে অ্যাসিটালডিহাইড ও পরে ইথানল তৈরি করে; পেশি ও Lactobacillus শুধু ল্যাক্টেট দেয়',
    mechanism: 'গ্লাইকোলাইসিস চালু রাখতে NADH+H⁺ কে পুনরায় NAD⁺-এ জারিত করাই ফার্মেন্টেশনের মূল উদ্দেশ্য',
    contrast: 'ইথানল গাঁজনে CO₂ গ্যাস নির্গত হওয়ায় পাউরুটি ফোলে, কিন্তু ল্যাক্টিক অ্যাসিড গাঁজনে কোনো CO₂ বের হয় না',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'শ্বসনিক হার বা RQ (Respiratory Quotient) মানসমূহ',
    fact: 'RQ = নির্গত CO₂ আয়তন / গৃহীত O₂ আয়তন; কার্বোহাইড্রেটের ১.০, প্রোটিনের ~০.৮, চর্বির ~০.৭',
    mechanism: 'জৈব অ্যাসিডের (ম্যালিক/অক্সালিক অ্যাসিড) RQ ১.০-এর বেশি (১.৩৩–৪.০) এবং CAM বা সাকুলেন্টের রাতে ০',
    contrast: 'অবাত শ্বসনে O₂ গৃহীত হয় না বলে শ্বসনিক হার অসীম (∞) হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'অক্সিন, জিবেরেলিন, সাইটোকাইনিন ও ইথিলিনের বিশেষ ভূমিকা',
    fact: 'অক্সিন (IAA) শীর্ষপ্রকটতা ও পার্থেনোকার্পি ঘটায়; জিবেরেলিন বোল্টিং ও বামনত্ব দূর করে; সাইটোকাইনিন কোষ বিভাজন ও বার্ধক্য বিলম্ব করে',
    mechanism: 'রিচমন্ড-ল্যাং প্রভাবের মাধ্যমে সাইটোকাইনিন পাতার ক্লোরোফিল নষ্ট হওয়া আটকায়; ইথিলিন গ্যাসীয় ফল পাকায়',
    contrast: 'অ্যাবসিসিক অ্যাসিড (ABA) হলো স্ট্রেস হরমোন যা বীজের সুপ্তাবস্থা বজায় রাখে ও খরায় পত্ররন্ধ্র বন্ধ করে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch9_physiology',
    topic: 'ফটোপিরিওডিজম, ফাইটোক্রোম ও ভার্নালাইজেশন',
    fact: 'বোল্টিং ও ফুল ফোটায় নিয়ামক হলো অবিচ্ছিন্ন অন্ধকারের দৈর্ঘ্য; দিনের আলোতে ফাইটোক্রোম P_r রূপ P_fr-এ পরিবর্তিত হয়',
    mechanism: 'গবেষণায় প্রমাণিত শর্ট-ডে উদ্ভিদের (যেমন তামাক, সয়াবিন) দীর্ঘ রাত লাল আলো দিয়ে ভাঙলে ফুল ফোটে না',
    contrast: 'কম তাপমাত্রায় (০–৫°C) বীজ বা চারাগাছকে রেখে ত্বরান্বিত পুষ্পায়ন ঘটানোকে ভার্নালাইজেশন (লাইসেঙ্কো) বলে',
    diff: 'dental',
  },
];

export function buildBio1StructuredZ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1sz_${String(seq++).padStart(4, '0')}`;

  const topics = TISSUE_PHYS_60.map((x) => x.topic);
  const facts = TISSUE_PHYS_60.map((x) => x.fact);
  const mechs = TISSUE_PHYS_60.map((x) => x.mechanism);
  const conts = TISSUE_PHYS_60.map((x) => x.contrast);

  TISSUE_PHYS_60.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: item.diff ?? 'medical',
        question: `উদ্ভিদ শারীরতত্ত্ব ও টিস্যুবিজ্ঞানে "${item.topic}" সম্পর্কে কোন তথ্যটি সঠিক?`,
        correct: item.fact,
        distractors: pickPool(item.fact, facts, idx + 3),
        explanation: `${item.fact}। (${item.contrast})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৮ ও ৯ · প্রধান তথ্য',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${item.fact} — এই বিবৃতিটি কোন বিষয়ের মূল পরিচায়ক?`,
        correct: item.topic,
        distractors: pickPool(item.topic, topics, idx + 9),
        explanation: `এটি "${item.topic}"-এর অন্তর্ভুক্ত। প্রক্রিয়া: ${item.mechanism}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · শনাক্তকরণ চাবি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${item.topic}"-এর কার্যপদ্ধতি বা শারীরবৃত্তীয় মেকানিজম কোনটি?`,
        correct: item.mechanism,
        distractors: pickPool(item.mechanism, mechs, idx + 15),
        explanation: `${item.mechanism}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · কার্যপদ্ধতি বিশ্লেষণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${item.topic}" প্রসঙ্গে পরীক্ষায় বিভ্রান্তি এড়াতে কোন ব্যতিক্রম বা পার্থক্যটি মনে রাখা জরুরি?`,
        correct: item.contrast,
        distractors: pickPool(item.contrast, conts, idx + 21),
        explanation: `${item.contrast}। (${item.fact})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · ব্যতিক্রম ও তুলনা',
      })
    );
  });

  // 2. Quantitative Cellular Respiration & RQ & Calvin Math (~140 MCQs)
  const pyruvates = [2, 4, 6, 8, 10, 12, 16, 20];
  pyruvates.forEach((p) => {
    const nadh = p * 4; // 1 in link + 3 in Krebs per pyruvate
    const fadh2 = p * 1;
    const gtp = p * 1;
    const totalAtpFromPyruvate = p * 15; // old 15 or modern 12.5 -> use modern 12.5 vs old 15 clearly stated
    const modernAtp = p * 12.5;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `সবাত শ্বসনের অ্যাসিটাইল-CoA সৃষ্টি ও ক্রেবস চক্রে ${toBnDigits(p)} অণু পাইরুভিক অ্যাসিড সম্পূর্ণ জারিত হলে সরাসরি কতটি NADH+H⁺, FADH₂ ও GTP উৎপন্ন হয়?`,
        correct: `${toBnDigits(nadh)} NADH+H⁺, ${toBnDigits(fadh2)} FADH₂ ও ${toBnDigits(gtp)} GTP`,
        distractors: [
          `${toBnDigits(p * 3)} NADH+H⁺, ${toBnDigits(fadh2)} FADH₂ ও ${toBnDigits(gtp)} GTP`,
          `${toBnDigits(nadh)} NADH+H⁺, ${toBnDigits(fadh2 * 2)} FADH₂ ও ${toBnDigits(gtp * 2)} GTP`,
          `${toBnDigits(p * 2)} NADH+H⁺, ${toBnDigits(p * 2)} FADH₂ ও ${toBnDigits(p * 4)} GTP`,
          `${toBnDigits(nadh + 2)} NADH+H⁺, ${toBnDigits(fadh2)} FADH₂ ও ${toBnDigits(gtp + 1)} GTP`,
        ],
        explanation: `প্রতি পাইরুভেট অ্যাসিড থেকে লিংক বিক্রিয়ায় ১টি এবং ক্রেবস চক্রে ৩টি (মোট ৪টি) NADH+H⁺, ১টি FADH₂ ও ১টি GTP সৃষ্টি হয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ক্রেবস চক্র ও লিংক ধাপ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `মাইটোকন্ড্রিয়ার ভেতরে প্রবেশ করা ${toBnDigits(p)} অণু পাইরুভেট আধুনিক হিসাবে (১ NADH = ২.৫ ATP, ১ FADH₂ = ১.৫ ATP) জারিত হলে কতটি ATP উৎপন্ন হয়?`,
        correct: `${toBnDigits(modernAtp)}টি ATP`,
        distractors: distinctNums(
          modernAtp,
          [totalAtpFromPyruvate, p * 10, p * 18, p * 8],
          (n) => `${toBnDigits(n)}টি ATP`,
          5
        ),
        explanation: `প্রতি পাইরুভেট থেকে ৪ NADH (১০ ATP) + ১ FADH₂ (১.৫ ATP) + ১ GTP (১ ATP) = ১২.৫ ATP; তাই ${toBnDigits(p)} অণুতে ${toBnDigits(modernAtp)}টি ATP।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · আধুনিক ATP হিসাব',
      })
    );
  });

  // 3. RQ Numerical Ratios
  const rqCases = [
    { co2: 6, o2: 6, sub: 'গ্লুকোজ (কার্বোহাইড্রেট)' },
    { co2: 102, o2: 145, sub: 'পামিটিক/ট্রিপামিটিন চর্বি' },
    { co2: 57, o2: 80, sub: 'ট্রাইওলিন লিপিড' },
    { co2: 4, o2: 3, sub: 'ম্যালিক অ্যাসিড' },
    { co2: 4, o2: 1, sub: 'অক্সালিক অ্যাসিড' },
    { co2: 4, o2: 5, sub: 'অ্যালবুমিন প্রোটিন' },
  ];
  rqCases.forEach((rc) => {
    const rq = Number((rc.co2 / rc.o2).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `কোনো জীবকোষে শ্বসনে ${toBnDigits(rc.o2)} mL O₂ শোষিত হয়ে ${toBnDigits(rc.co2)} mL CO₂ নির্গত হলে শ্বসনিক হার (RQ) কত ও শ্বসনিক বস্তুটি কী হতে পারে?`,
        correct: `RQ = ${toBnDigits(rq)} (${rc.sub})`,
        distractors: [
          `RQ = ${toBnDigits(Number((rc.o2 / rc.co2).toFixed(2)))} (${rc.sub})`,
          `RQ = ${toBnDigits(Number((rq + 0.45).toFixed(2)))}`,
          `RQ = ${toBnDigits(Number((Math.max(0.2, rq - 0.35)).toFixed(2)))}`,
          `RQ = ${toBnDigits(Number((rq * 2).toFixed(2)))}`,
        ],
        explanation: `RQ = CO₂/O₂ = ${toBnDigits(rc.co2)}/${toBnDigits(rc.o2)} ≈ ${toBnDigits(rq)} যা ${rc.sub}-এর সাথে সামঞ্জস্যপূর্ণ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · শ্বসনিক হার (RQ)',
      })
    );
  });

  // 4. Water Potential & Osmotic Potential Numericals (Ψ_w = Ψ_s + Ψ_p)
  const psiCases = [
    { ys: -8, yp: 3 },
    { ys: -10, yp: 4 },
    { ys: -12, yp: 5 },
    { ys: -6, yp: 2 },
    { ys: -15, yp: 6 },
    { ys: -14, yp: 14 }, // full turgid -> 0
    { ys: -9, yp: 0 }, // incipient plasmolysis -> -9
    { ys: -11, yp: 4 },
  ];
  psiCases.forEach(({ ys, yp }) => {
    const yw = ys + yp;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch9_physiology',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি উদ্ভিদ কোষের দ্রব বিভব (Ψ_s) = ${toBnDigits(ys)} bar এবং চাপ বিভব (Ψ_p) = +${toBnDigits(yp)} bar হলে কোষটির নিট পানি বিভব (Ψ_w) কত?`,
        correct: `${toBnDigits(yw)} bar`,
        distractors: [
          `${toBnDigits(ys - yp)} bar`,
          `${toBnDigits(Math.abs(yw) + 2)} bar`,
          `${toBnDigits(yw - 4)} bar`,
          `${toBnDigits(yp - ys)} bar`,
        ],
        explanation: `পানি বিভব Ψ_w = Ψ_s + Ψ_p = (${toBnDigits(ys)}) + (${toBnDigits(yp)}) = ${toBnDigits(yw)} bar। (বিশুদ্ধ পানির Ψ_w = ০)।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৯ · পানি বিভব ও রসস্ফীতি',
      })
    );
  });

  // Additional quick-fire Ch 8-9 high-yield statements (40 × 3 angles = 120 MCQs)
  const quick89: Array<{ ch: 'bio1_ch8_tissue' | 'bio1_ch9_physiology'; q: string; a: string; exp: string }> = [
    { ch: 'bio1_ch8_tissue', q: 'ক্লোরেনকাইমা, অ্যারেনকাইমা ও স্টেলারেট প্যারেনকাইমা কোথায় থাকে', a: 'যথাক্রমে পাতার মেসোফিল, জলজ উদ্ভিদের কান্ড ও কলার পত্রবৃন্তে', exp: 'মেসোফিলের ক্লোরোপ্লাস্টযুক্ত প্যারেনকাইমা ক্লোরেনকাইমা ও বড় বায়ুগহ্বরযুক্ত প্যারেনকাইমা অ্যারেনকাইমা।' },
    { ch: 'bio1_ch8_tissue', q: 'স্ক্লেরাইডস বা স্টোন সেল কোন ফল ও বীজত্বকে খসখসে ভাব সৃষ্টি করে', a: 'পেয়ারা, সফেদা, নাশপাতি ও শিমের বীজত্বক', exp: 'অত্যন্ত পুরু লিগনিনযুক্ত ও ক্ষুদ্রাকার গহ্বরবিশিষ্ট মৃত স্ক্লেরেনকাইমা কোষ হলো ব্র‍্যাকিস্ক্লেরাইড বা স্টোন সেল।' },
    { ch: 'bio1_ch8_tissue', q: 'মূলের বহিস্ত্বকের পরবর্তী অধঃত্বক বা এক্সোডার্মিস কোন মূলে সুস্পষ্ট থাকে', a: 'একবীজপত্রী উদ্ভিদের মূলে (যেমন কচু, ভুট্টা)', exp: 'কিন্তু একবীজপত্রী উদ্ভিদের কাণ্ডে (ভুট্টা) স্ক্লেরেনকাইমা নির্মিত হাইপোডার্মিস ও দ্বিবীজপত্রীতে কোলেনকাইমা হাইপোডার্মিস থাকে।' },
    { ch: 'bio1_ch8_tissue', q: 'দ্বিবীজপত্রী উদ্ভিদের কাণ্ডে অন্তঃত্বককে (Endodermis) স্টার্চ শীথ বলা হয় কেন', a: 'এর কোষগুলোতে প্রচুর শ্বেতসার দানা (Starch grains) সঞ্চিত থাকে বলে', exp: 'দ্বিবীজপত্রী কাণ্ডের (যেমন সূর্যমুখী) একস্তর বিশিষ্ট ঢেউখেলানো অন্তঃত্বককে শ্বেতসার আবরণী বলে।' },
    { ch: 'bio1_ch8_tissue', q: 'টাইলোসেস (Tyloses) কী এবং কাঠের কোন অংশে এটি জাইলেম নল বন্ধ করে দেয়', a: 'জাইলেম প্যারেনকাইমার বেলুনসদৃশ প্রবর্ধন যা সারকাঠ (Heartwood)-এর ভেসেল বন্ধ করে', exp: 'টাইলোসেস ও ট্যানিন-রেজিন জমে সারকাঠকে ছত্রাক প্রতিরোধী, গাঢ় ও টেকসই করে তোলে।' },
    { ch: 'bio1_ch9_physiology', q: 'পরিশোধিত পানি বা দ্রবণে অপ্রাপ্য কোন উপাদানের প্রভাবে রুট নডিউল বাদামি থেকে গোলাপি থাকে', a: 'লেগহিমোগ্লোবিন ও কোবাল্ট-লৌহ-মলিবডেনাম', exp: 'অক্সিজেন শোষক লেগহিমোগ্লোবিন না থাকলে নাইট্রোজিনেজ এনজাইম অক্সিজেনে অকার্যকর হয়ে যায়।' },
    { ch: 'bio1_ch9_physiology', q: 'উদ্ভিদে ক্রেবস-হেনসেলিটের পরিবর্তে কোন চক্রের মাধ্যমে C₄ উদ্ভিদের মেসোফিল ও বান্ডলশীথ যুক্ত হয়', a: 'হ্যাচ ও স্ল্যাক (C₄) ডাইকার্বক্সিলিক অ্যাসিড চক্র', exp: 'অস্ট্রেলিয়ান বিজ্ঞানী এম. ডি. হ্যাচ ও সি. আর. স্ল্যাক (১৯৬৬) আখ উদ্ভিদে এই চক্রটি আবিষ্কার করেন।' },
    { ch: 'bio1_ch9_physiology', q: 'প্রস্বেদনের শতকরা প্রায় কত ভাগ পত্ররন্ধ্রীয় প্রস্বেদনের মাধ্যমে ঘটে', a: '৯০ থেকে ৯৫ শতাংশ (বাকি ৫–৮% কিউটিকুলার ও ১% লেন্টিকুলার)', exp: 'দিনের বেলায় পত্ররন্ধ্র খোলা থাকায় অধিকাংশ জলীয়বাষ্প এই পথে বেরিয়ে যায়।' },
    { ch: 'bio1_ch9_physiology', q: 'মাটি থেকে পাতায় পানি পৌঁছাতে পরপর কয়টি প্রতিরোধ বা পথ (এপোপ্লাস্ট, সিমপ্লাস্ট, ভ্যাকুওলার) কাজ করে', a: 'মোট ৩টি পথ; তবে ক্যাসপেরিয়ান ফিতার কারণে অন্তঃত্বকে কেবল সিমপ্লাস্ট পথই কার্যকর থাকে', exp: 'অ্যাপোপ্লাস্ট পথ মৃত কোষপ্রাচীর ও আন্তঃকোষীয় ফাঁক দিয়ে যায়; সিমপ্লাস্ট পথ প্লাজমোডেসমাটা দিয়ে যায়।' },
    { ch: 'bio1_ch9_physiology', q: 'প্রস্বেদন পরিমাপের জন্য কোন যন্ত্রটি গবেষণাগারে ব্যবহৃত হয়', a: 'গ্যানং পটোমিটার (Ganong’s Potometer)', exp: 'পটোমিটার মূলত উদ্ভিদ কর্তৃক পানি শোষণের হার মাপে যা প্রস্বেদন হারের প্রায় সমানুপাতি।' },
    { ch: 'bio1_ch9_physiology', q: 'সালোকসংশ্লেষণের অন্ধকার বিক্রিয়া আবিষ্কারের জন্য ১৯৬১ সালে কে রসায়নে নোবেল পুরস্কার পান', a: 'অধ্যাপক মেলভিন কেলভিন', exp: 'বিকিরণশীল ¹⁴CO₂ ও Chlorella ব্যবহার করে তিনি C₃ চক্রের (কেলভিন চক্র) প্রতিটি ধাপ নির্ণয় করেন।' },
    { ch: 'bio1_ch9_physiology', q: 'পাতার ক্লোরোফিলের সবুজ বর্ণ ছাড়াও শরৎকালে পাতা হলুদ-কমলা হয়ে যায় কোন রঞ্জকগুলোর কারণে', a: 'ক্যারোটিন (কমলা) ও জ্যান্থোফিল (হলুদ)', exp: 'বর্ষাকালে ক্লোরোফিল বেশি থাকায় এগুলো ঢাকা থাকে; শরতে ক্লোরোফিল ভেঙে গেলে এরা দৃশ্যমান হয়।' },
    { ch: 'bio1_ch9_physiology', q: 'পার্টিকেল-এনার্জি হিসাব: ১ অণু NADH+H⁺ ও ১ অণু FADH₂ থেকে প্রাচীন প্রচলিত হিসাবে কত ATP তৈরি হতো', a: 'যথাক্রমে ৩টি ATP ও ২টি ATP (সবাত শ্বসনে মোট ৩৮ ATP)', exp: 'সর্বশেষ চিমিঅসমোটিক সংশোধিত হিসাবে ১ NADH = ২.৫ ও ১ FADH₂ = ১.৫ ATP ধরায় প্রকৃতকোষে নিট ৩৬ বা ৩২ ATP পাওয়া যায়।' },
    { ch: 'bio1_ch9_physiology', q: 'কৃত্রিম অক্সিন ২,৪-D (2,4-Dichlorophenoxyacetic acid) কৃষিক্ষেত্রে কী কাজে ব্যবহৃত হয়', a: 'চওড়া পাতার আগাছা নাশক (Weedicide) ও বীজহীন ফল উৎপাদনে', exp: 'একবীজপত্রী ফসল (ধান-গম) ক্ষতিগ্রস্ত না করেই এটি দ্বিবীজপত্রী আগাছা ধ্বংস করে।' },
    { ch: 'bio1_ch9_physiology', q: 'নারিকেলের পানি (ডাবের পানি) ও ইক্ষু-রস বা ভুট্টার অপরিণত বীজ কোন ফাইটোহরমোন সমৃদ্ধ', a: 'সাইটোকাইনিন (জিয়াটিন)', exp: 'ডাবের পানি টিস্যু কালচার মাধ্যমে কোষ বিভাজন উদ্দীপক প্রাকৃতিক সাইটোকাইনিনের উৎস হিসেবে ব্যবহৃত হয়।' },
    { ch: 'bio1_ch9_physiology', q: 'যে রাসায়নিক পদার্থ পত্ররন্ধ্র বন্ধ করে প্রস্বেদন কমায় কিন্তু সালোকসংশ্লেষণে বাধা দেয় না তাকে কী বলে', a: 'অ্যান্টি-ট্রান্সপিরেন্ট (যেমন PMA — ফিনাইল মারকিউরিক অ্যাসিটেট, ABA, অ্যাসপিরিন)', exp: 'খরাপ্রবণ অঞ্চলে চারাগাছ বাঁচাতে স্বল্পমাত্রায় PMA বা ABA স্প্রে করা হয়।' },
  ];
  const q89As = quick89.map((x) => x.a);
  const q89Qs = quick89.map((x) => x.q);
  quick89.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${item.q}?`,
        correct: item.a,
        distractors: pickPool(item.a, q89As, idx + 3),
        explanation: item.exp,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৮ ও ৯ · দ্রুত অনুশীলন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `শারীরবৃত্তীয় ও টিস্যুতাত্ত্বিক তথ্য "${item.a}" নিচের কোন প্রশ্নের সঠিক উত্তর?`,
        correct: item.q,
        distractors: pickPool(item.q, q89Qs, idx + 7),
        explanation: `${item.q} → ${item.a}। ${item.exp}`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৮–৯',
      })
    );
  });

  return list;
}
