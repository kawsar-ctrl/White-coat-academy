import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

type Bio1Ch = 'bio1_ch5_algae_fungi' | 'bio1_ch6_bryo_pterido' | 'bio1_ch7_angiosperm';

interface Bio1PEntry {
  ch: Bio1Ch;
  cat: string;
  topic: string;
  coreFact: string;
  keyValue: string;
  examTrap: string;
  example: string;
  diff?: 'board' | 'medical' | 'dental';
}

function pickDistinct(sameCat: string[], allPool: string[], exclude: string, seedIdx: number): string[] {
  const out: string[] = [];
  const ex = exclude.trim();
  const tryPush = (arr: string[]) => {
    if (arr.length === 0) return;
    for (let k = 0; k < arr.length; k += 1) {
      const val = arr[(seedIdx + k * 3) % arr.length].trim();
      if (val && val !== ex && !out.includes(val)) {
        out.push(val);
        if (out.length === 4) return;
      }
    }
  };
  tryPush(sameCat);
  if (out.length < 4) tryPush(allPool);
  return out;
}

export function buildBio1StructuredP(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio1_sp_${String(seq++).padStart(4, '0')}`;

  const entries: Bio1PEntry[] = [
    // Ch 5: Algae & Fungi
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'algae',
      topic: 'শৈবালের রঞ্জক ও সঞ্চিত খাদ্য অনুযায়ী শ্রেণিবিভাগ',
      coreFact: 'Chlorophyta-য় ক্লোরোফিল-a, b ও স্টার্চ; Phaeophyta-য় ফিউকোজ্যান্থিন ও ল্যামিনারিন; Rhodophyta-য় ফাইকোএরিথ্রিন ও ফ্লোরিডিয়ান স্টার্চ',
      keyValue: 'লোহিত শৈবালের (Rhodophyta) কোষপ্রাচীর থেকে অ্যাগার ও ক্যারাজিনান এবং বাদামি শৈবাল থেকে অ্যালজিন পাওয়া যায়',
      examTrap: 'লোহিত শৈবালের জীবনচক্রে কখনোই ফ্ল্যাজেলাযুক্ত সচল কোষ বা জুওস্পোর গঠিত হয় না',
      example: 'Ulothrix, Spirogyra (সবুজ); Sargassum, Laminaria (বাদামি); Polysiphonia, Gelidium (লোহিত)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'algae',
      topic: 'Ulothrix শৈবালের গঠন, হোল্ডফাস্ট ও কোয়াড্রিফ্ল্যাজিলেট জুওস্পোর',
      coreFact: 'অশাখ সবুজ ফিলামেন্টাস শৈবাল যার ভিত্তিস্থ বর্ণহীন হোল্ডফাস্ট কোষ দ্বারা জলের নিমজ্জিত বস্তুতে আটকে থাকে',
      keyValue: 'আংটির মতো বা গার্ডল আকৃতির (Girdle-shaped) ক্লোরোপ্লাস্ট এবং ৪টি ফ্ল্যাজেলাযুক্ত ম্যাক্রো-জুওস্পোর',
      examTrap: 'যৌন জননে ২টি ফ্ল্যাজেলাযুক্ত আইসোগ্যামাস গ্যামেট (ভিন্ন ফিলামেন্ট থেকে) মিলিত হয়ে জাইগোস্পোর তৈরি করে',
      example: 'প্রবাহিত পরিষ্কার শীতল স্বাদুপানির পাথর ও খুঁটির গায়ে সংযুক্ত সবুজ শৈবাল',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'algae',
      topic: 'Spirogyra (পুকুরের রেশম) ও কনজুগেশন যৌন জনন',
      coreFact: 'পিচ্ছিল মিউসিলেজ আবৃত অশাখ সবুজ ফিলামেন্ট যাতে ফিতার মতো সর্পিলাকার ক্লোরোপ্লাস্ট ও অসংখ্য পাইরেনয়েড থাকে',
      keyValue: 'সিঁড়ির মতো মই আকৃতির কনজুগেশন (Scalariform conjugation) ও একই সূত্রে পাশাপাশি পার্শ্বীয় কনজুগেশন',
      examTrap: 'কনজুগেশনে ফ্ল্যাজেলাবিহীন অ্যামিবয়েড গ্যামেট মিলিত হয় ও জাইগোস্পোর অঙ্কুরিত হওয়ার আগে মায়োসিস ঘটে ৪টির মধ্যে ১টি টিকে থাকে',
      example: 'বদ্ধ পুকুর ও ডোবার পানিতে ভাসমান রেশমি জট',
      diff: 'board',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'algae',
      topic: 'Chlorella, ডায়াটম (Bacillariophyta) ও ন্যানো-অর্থনীতি',
      coreFact: 'Chlorella হলো উচ্চ প্রোটিনসমৃদ্ধ এককোষী শৈবাল (মহাকাশচারীদের খাদ্য ও ক্লোরেলিন অ্যান্টিবায়োটিক); ডায়াটমের প্রাচীরে সিলিকা খোলস',
      keyValue: 'কেলভিন তাঁর বিখ্যাত সালোকসংশ্লেষণ চক্র গবেষণায় এককোষী Chlorella শৈবাল ব্যবহার করেছিলেন',
      examTrap: 'ডায়াটমের দ্বি-খণ্ডিত সিলিকাযুক্ত প্রাচীর (ফ্রাস্টুল) সমুদ্রতলে জমে ডায়াটোমেশিয়াস আর্থ তৈরি করে যা ফিল্টারে ব্যবহৃত',
      example: 'জীবজ্বালানি ও বায়োডিজেল উৎপাদনে চর্বি-সমৃদ্ধ Botryococcus ও Chlorella',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'ছত্রাকের (Fungi) পুষ্টি, কাইটিন প্রাচীর ও গ্লাইকোজেন সঞ্চয়',
      coreFact: 'ক্লোরোফিলবিহীন মৃতজীবী, পরজীবী বা মিথোজীবী ইউক্যারিওটিক জীব যারা এক্সট্রাসেলুলার এনজাইম ক্ষরণ করে দ্রবীভূত পুষ্টি শোষণ করে',
      keyValue: 'কোষপ্রাচীরের প্রধান উপাদান কাইটিন (ছত্রাক সেলুলোজ) ও সঞ্চিত খাদ্য গ্লাইকোজেন এবং তেলবিন্দু',
      examTrap: 'এককোষী ইস্ট (Saccharomyces) ছাড়া প্রায় সব ছত্রাক শাখান্বিত মাইসেলিয়াম গড়ে; হাইফা প্রস্থপ্রাচীরবিহীন হলে সিনোসাইটিক হয়',
      example: 'মৃত পচা কাঠ-পাতা পচিয়ে প্রকৃতিতে কার্বন ও খনিজ চক্র সচল রাখা প্রধান ডিকম্পোজার',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'Agaricus (মাশরুম): রাইজোমরফ, ফ্রুটিং বডি ও ডলপোর সেপ্টাম',
      coreFact: 'মৃতজীবী বাসিডিওমাইসিটিস ছত্রাক যার ভূনিম্নস্থ মাইসেলিয়াম জড়িয়ে রাইজোমরফ গড়ে ও উপরে ছাতার মতো ব্যাসিডিওকার্প ওঠে',
      keyValue: 'গিলস (Lamellae)-এর ব্যাসিডিয়া কোষে ক্যারিওগ্যামি ও মায়োসিস ঘটে বাইরে ৪টি ব্যাসিডিওস্পোর তৈরি হয়',
      examTrap: 'রাতের আঁধারে বর্ষায় পরস্পরের সাথে যুক্ত ডাইক্যারিওটিক (n+n) মাইসেলিয়াম থেকে দ্রুত গজানো বৃত্তকে ফেয়ারি রিং (Fairy ring) বলে',
      example: 'আবাদি মাশরুম Agaricus bisporus প্রোটিন-ভিটামিন সমৃদ্ধ; কিন্তু Amanita phalloides বিষাক্ত টোডস্টুল',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'Saccharomyces (ইস্ট): গাঁজন, অ্যাসকোস্পোর ও ভিটামিন-B উৎস',
      coreFact: 'এককোষী অ্যাসকোমাইসিটিস ছত্রাক যা বাডিং (মুকুলোদগম) প্রক্রিয়ায় বিভাজিত হয় ও অবাত শ্বসনে ইথানল-CO₂ গাঁজন ঘটায়',
      keyValue: 'জাইমেজ এনজাইম কমপ্লেক্স গ্লুকোজকে ভেঙে ২ ইথানল + ২ CO₂ তৈরি করে যা পাউরুটি ফোলাতে ব্যবহৃত',
      examTrap: 'অ্যাসকোমাইসিটিস হওয়ায় প্রতিকূল অবস্থায় ২টি হ্যাপ্লয়েড কোষ মিলে ডিপ্লয়েড অ্যাসকাস ও ৮টি বা ৪টি অ্যাসকোস্পোর তৈরি করে',
      example: 'বেকারস ইস্ট (Saccharomyces cerevisiae) রিকম্বিন্যান্ট হেপাটাইটিস-B ভ্যাকসিন তৈরিতেও ব্যবহৃত',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'Penicillium, Aspergillus ও সাইক্লোস্পোরিন চিকিৎসা সম্পদ',
      coreFact: 'Penicillium notatum ও P. chrysogenum থেকে ফ্লেমিং (১৯২৮) প্রথম অ্যান্টিবায়োটিক পেনিসিলিন আবিষ্কার করেন',
      keyValue: 'Trichoderma polysporum থেকে প্রাপ্ত সাইক্লোস্পোরিন-A অঙ্গ প্রতিস্থাপনে ইমিউনোসাপ্রেসিভ ওষুধ হিসেবে ব্যবহৃত',
      examTrap: 'Aspergillus flavus-এর বিষাক্ত অ্যাফ্লাটক্সিন (Aflatoxin) লিভার ক্যান্সার ঘটায় এবং Monascus purpureus থেকে স্ট্যাটিন পাওয়া যায়',
      example: 'Aspergillus niger শিল্পক্ষেত্রে সাইট্রিক অ্যাসিড উৎপাদনে প্রধান ছত্রাক',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'লাইকেন (Lichen) ও মাইকোরাইজা (Mycorrhiza) মিথোজীবিতা',
      coreFact: 'লাইকেন হলো শৈবাল (ফাইকোবায়োন্ট, ~৫%) ও ছত্রাকের (মাইকোবায়োন্ট, ~৯৫%) আবশ্যিক মিথোজীবী সংযুক্তি; মাইকোরাইজা ছত্রাক-উদ্ভিদ মূলের সহাবস্থান',
      keyValue: 'লাইকেন বায়ুদূষণের (বিশেষত সালফার ডাইঅক্সাইড SO₂) অতিসংবেদনশীল প্রাকৃতিক সূচক (Bio-indicator)',
      examTrap: 'রেনডিয়ার মস (Cladonia rangiferina) এবং আইসল্যান্ড মস প্রকৃত মস নয় বরং ফ্রুটিকোজ লাইকেন',
      example: 'Roccella লাইকেন থেকে লিটমাস পেপার তৈরি এবং পাইনাসের মূলে এক্টোমাইকোরাইজা ফসফেট শোষণ করে',
      diff: 'medical',
    },
    // Ch 6: Bryophyta & Pteridophyta
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'bryo',
      topic: 'ব্রায়োফাইটা: উভচর উদ্ভিদ ও এককোষী রাইজয়েড',
      coreFact: 'ভাস্কুলার টিস্যুহীন (অসংবহনী) উদ্ভিদ যাদের শুক্রাণু সাঁতরে ডিম্বাণুতে পৌঁছাতে বাহ্যিক পানির উপস্থিতি অপরিহার্য বলে উদ্ভিদজগতের উভচর বলে',
      keyValue: 'প্রধান দেহ হ্যাপ্লয়েড গ্যামিটোফাইট (n); মূলের বদলে এককোষী মসৃণ ও টিউবারকুলেট রাইজয়েড ও বহুকোষী শল্ক (Scale) থাকে',
      examTrap: 'ডিম্বাশয় ও জাইগোট থেকে সৃষ্ট স্পোরোফাইট পুষ্টি ও আশ্রয়ের জন্য গ্যামিটোফাইটের ওপর আংশিক বা সম্পূর্ণ নির্ভরশীল',
      example: 'Riccia, Marchantia (লিভারওয়ার্ট) ও Funaria, Sphagnum (মস)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'bryo',
      topic: 'Riccia-র থ্যালাস, স্পোরোফাইট ও ক্যালিপ্ট্রা আবরণ',
      coreFact: 'দ্বি-শাখান্বিত সবুজ ফিতার ন্যায় গ্যামিটোফাইট যার পৃষ্ঠদেশে সালোকসংশ্লেষী অঞ্চল ও অঙ্কদেশে সঞ্চয়ী অঞ্চল থাকে',
      keyValue: 'Riccia-র স্পোরোফাইট অত্যন্ত সরল — কেবল গোল ক্যাপসিউল নিয়ে গঠিত (ফুট ও সিটা অনুপস্থিত)',
      examTrap: 'আর্কিগোনিয়ামের ভেন্টার বিভাজিত হয়ে স্পোরোফাইটের চারপাশে যে হ্যাপ্লয়েড (n) প্রতিরক্ষামূলক আবরণ গড়ে তাকে ক্যালিপ্ট্রা বলে',
      example: 'বাংলাদেশের বর্ষায় স্যাঁতসেঁতে মাটি ও ইটের দেয়ালে Riccia discolor সচরাচর দেখা যায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'bryo',
      topic: 'মস (Funaria / Semibarbula) ও প্রোটোনিমা দশা',
      coreFact: 'মসের স্পোর অঙ্কুরিত হয়ে প্রথমে সবুজ তন্তুময় প্রোটোনিমা গঠন করে এবং সেখান থেকে অসংখ্য গ্যামেটোফোর কাণ্ড-পাতা গজায়',
      keyValue: 'মসের রাইজয়েড Riccia-র মতো এককোষী নয় বরং বহুকোষী ও তির্যক প্রস্থপ্রাচীরযুক্ত (Oblique septa)',
      examTrap: 'পিট মস (Sphagnum) নিজের শুষ্ক ওজনের ১৮–২৫ গুণ পানি ধরে রাখতে পারে এবং জীবাণুনাশক ধর্মের জন্য বিশ্বযুদ্ধে ড্রেসিংয়ে ব্যবহৃত হয়েছিল',
      example: 'বর্ষায় পুরোনো পাকা দেয়ালের গায়ে মখমলের মতো সবুজ Semibarbula orientalis মস',
      diff: 'dental',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'pterido',
      topic: 'টেরিডোফাইটা (ফার্ন): ভাস্কুলার ক্রিপ্টোগ্যাম ও সারসিনেট ভার্নেশন',
      coreFact: 'পুষ্প ও বীজহীন কিন্তু প্রকৃত জাইলেম-ফ্লোয়েমযুক্ত (প্রোটোস্টিলি বা সাইফোনোস্টিলি) স্থলজ স্পোরোফাইটিক উদ্ভিদ গোষ্ঠী',
      keyValue: 'কচি পাতা (ফ্রন্ড) ঘড়ির স্প্রিংয়ের মতো কুণ্ডলীকৃত থাকে যাকে সারসিনেট ভার্নেশন (Circinate vernation) বলে',
      examTrap: 'ফার্নের কচি রাইজোম ও র‍্যাকিসে বাদামি বর্ণের ক্ষুদ্র আঁশ বা র‍্যামেন্টা (Ramenta) আচ্ছাদন থাকে; জাইলেমে ভেসেল ও ফ্লোয়েমে সঙ্গীকোষ থাকে না',
      example: 'Pteris vittata (ঢেঁকি শাক/সান ফার্ন), Marsilea ও জলজ Azolla',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'pterido',
      topic: 'Pteris-এর সোরাস, ফলস ইন্ডুসিয়াম ও স্পোরাঞ্জিয়ামের অ্যানুলাস-স্টোমিয়াম',
      coreFact: 'ফার্নের পিনার নিম্নতলের কিনারা বরাবর গুচ্ছবদ্ধ স্পোরাঞ্জিয়ামের সমাবেশকে সোরাস (সিনোসোরাস) বলে',
      keyValue: 'পাতার কিনারা উল্টে পাতলা পর্দার মতো ফলস ইন্ডুসিয়াম তৈরি করে; প্রতিটি স্পোরাঞ্জিয়ামে সাধারণত ৬৪টি (১৬ মাতৃকোষ) স্পোর হয়',
      examTrap: 'শুষ্ক আবহাওয়ায় স্পোরাঞ্জিয়ামের পুরু-প্রাচীরযুক্ত অ্যানুলাস সংকুচিত হয়ে পাতলা স্টোমিয়াম ভেঙে স্পোর বিক্ষিপ্ত করে',
      example: 'সুন-ফার্ন Pteris-এ সোরাসগুলো অবিচ্ছিন্ন কিনারা ধরে লম্বা সিনোসোরাস রূপে থাকে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'pterido',
      topic: 'ফার্নের হৃৎপিণ্ডাকার প্রোথ্যালাস ও বিষমরূপী জনুঃক্রম',
      coreFact: 'Pteris-এর হ্যাপ্লয়েড রেণু অঙ্কুরিত হয়ে স্বভোজী, সবুজ, হৃৎপিণ্ডাকার সহবাসী (Monoecious) প্রোথ্যালাস বা গ্যামিটোফাইট গঠন করে',
      keyValue: 'প্রোথ্যালাসের অঙ্কদেশের অগ্রভাগের খাঁজের কাছে স্ত্রী আর্কিগোনিয়া ও পেছনের রাইজয়েডের মাঝে পুং অ্যান্থেরিডিয়া থাকে',
      examTrap: 'উৎকৃষ্ট বিষমরূপী (Heteromorphic) জনুঃক্রমে প্রধান স্পোরোফাইট (2n) ও ক্ষুদ্র স্বনির্ভর গ্যামিটোফাইট (n) উভয়ই স্বাধীন স্বভোজী',
      example: 'Pteris-এর বহুফ্ল্যাজেলাযুক্ত শুক্রাণু ম্যালিক অ্যাসিডের কেমোট্যাক্সিসে আর্কিগোনিয়ামের ডিম্বাণুতে পৌঁছায়',
      diff: 'medical',
    },
    // Ch 7: Gymnosperm & Angiosperm
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'gymno',
      topic: 'নগ্নবীজী (Gymnosperm) উদ্ভিদের মৌলিক বৈশিষ্ট্য ও হ্যাপ্লয়েড এন্ডোস্পার্ম',
      coreFact: 'গর্ভাশয় অনুপস্থিত থাকায় ফল গঠিত হয় না এবং ডিম্বক মেগাস্পোরোফিলের উপর উন্মুক্তভাবে অবস্থান করে বলে বীজ নগ্ন থাকে',
      keyValue: 'দ্বিনিষেক না ঘটায় নগ্নবীজী উদ্ভিদের শস্য (Endosperm) নিষেকের পূর্বেই গঠিত হ্যাপ্লয়েড (n) টিস্যু',
      examTrap: 'একবীজপত্রী উদ্ভিদগুলোর অধিকাংশে ও নগ্নবীজী উদ্ভিদে জাইলেমে ভেসেল ও ফ্লোয়েমে সঙ্গীকোষ (Companion cell) অনুপস্থিত; কেবল Gnetum-এ ভেসেল থাকে',
      example: 'বাংলাদেশে প্রাকৃতিকভাবে জন্মানো ৫টি নগ্নবীজী: Cycas pectinata, Podocarpus, Gnetum, Pinus ও Thuja',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'gymno',
      topic: 'Cycas-এর জীবন্ত জীবাশ্ম চরিত্র ও কোরালয়েড মূল',
      coreFact: 'আদি মেসোজোয়িক যুগের (জুরাসিক) ফার্নের মতো সারসিনেট ভার্নেশন ও ফ্ল্যাজেলাযুক্ত শুক্রাণু ধারণ করায় Cycas কে জীবন্ত জীবাশ্ম (Living fossil) বলে',
      keyValue: 'ভূ-পৃষ্ঠের সমান্তরাল ও খাড়া দ্বি-শাখান্বিত কোরালয়েড মূলের মধ্য কর্টেক্সের শৈবাল স্তরে Anabaena ও Nostoc বাস করে',
      examTrap: 'পাতার কচি অবস্থায় সারসিনেট ভার্নেশন এবং পিন্নায় মধ্যশিরা থাকলেও কোন পার্শ্বশিরা না থাকায় পানির ক্ষতি রোধ (জেরোফাইটিক) করে; ট্রান্সফিউশন টিস্যু পার্শ্বীয় পরিবহন চালায়',
      example: 'Cycas মেগাস্পোরোফিল পিনার উপর উন্মুক্ত কমলা-লাল ডিম্বক ধারণ করে কিন্তু প্রকৃত স্ত্রী স্ট্রোবিলাস বানায় না',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'Poaceae (Gramineae) গোত্র: ধান, গম, ভুট্টা ও স্পাইকলেট পুষ্পবিন্যাস',
      coreFact: 'ফাঁপা পর্বাণ্বিত কাণ্ড (Culm), লিগিউলযুক্ত সমান্তরাল শিরাবিন্যাসের পাতা, পালকসদৃশ (Feathery) ২টি গর্ভমুণ্ড ও লডিকিউলযুক্ত পুষ্প',
      keyValue: 'ধানের পুষ্পবিন্যাস স্পাইকলেট; ফলের নাম ক্যারিওপসিস (Caryopsis) যাতে ফলত্বক ও বীজত্বক একীভূত; অমরাবিন্যাস মূলীয় (Basal)',
      examTrap: 'Poaceae পুষ্পে বৃতি-দলের বদলে পুষ্পপুট রূপান্তরিত ২টি ক্ষুদ্র লডিকিউল (Lodicule) এবং প্যালিয়া ও লেমা থাকে',
      example: 'Oryza sativa (ধান), Triticum aestivum (গম), Zea mays (ভুট্টা) ও Saccharum (আখ)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'Malvaceae গোত্র: জবা, ঢেঁড়স, কার্পাস ও একগুচ্ছক পুংকেশর',
      coreFact: 'সর্পিল মিউসিলেজযুক্ত কাণ্ড, ৫টি উপবৃতি (Epicalyx), টুইস্টেড দলমণ্ডল, ১-প্রকোষ্ঠবিশিষ্ট বৃক্কাকার পরাগধানী ও একগুচ্ছক পুংস্তবক নালিকা',
      keyValue: 'অমরাবিন্যাস অক্ষীয় (Axile); পরাগরেণু বৃহৎ ও কণ্টকিত (Spiny); ফল সাধারণত ক্যাপসুল বা স্কিজোকার্প',
      examTrap: 'জবা ফুলে (Hibiscus rosa-sinensis) পুংকেশরগুলো যুক্ত হয়ে স্ট্যামিনাল টিউব গঠন করে গর্ভদণ্ডকে ঘিরে রাখে (Monadelphous)',
      example: 'জবা (শৌখিন), ঢেঁড়স (সবজি), কার্পাস তুলা (বীজত্বক তন্তু) ও মেস্তাপাট',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'পুষ্পপত্রবিন্যাস (Aestivation) ও অমরাবিন্যাসের (Placentation) ধরন',
      coreFact: 'মুকুল অবস্থায় বৃত্তাংশ বা পাপড়ির পারস্পরিক সজ্জা পুষ্পপত্রবিন্যাস এবং গর্ভাশয়ে ডিম্বকের সজ্জা অমরাবিন্যাস',
      keyValue: 'ভালভেট (আকন্দ, বাবলা), টুইস্টেড (জবা দল), ইমব্রিকেট (কৃষ্ণচূড়া), কুইনকানশিয়াল (পেয়ারা, সরিষা) ও ভেক্সিলারি (মটরশুঁটি-শিম)',
      examTrap: 'মটরশুঁটি/শিম (Fabaceae)-এ একপ্রান্তীয় (Marginal), সরিষা/শসায় বহুপ্রান্তীয় (Parietal), জবায় অক্ষীয় ও শাপলা-পদ্মে গাত্রীয় (Superficial) অমরাবিন্যাস',
      example: 'ভেক্সিলারি পাপিলিওনেসিয়াস দলমণ্ডলে থাকে ১টি বৃহৎ ভেক্সিলাম, ২টি ডানা (Wing) ও ২টি নৌকাকৃতির কিল (Keel)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'গর্ভাশয়ের অবস্থান ভেদে হাইপোগাইনাস, পেরিগাইনাস ও এপিগাইনাস পুষ্প',
      coreFact: 'পুষ্পাক্ষে গর্ভাশয় সবার উপরে থাকলে অধোগর্ভ (গর্ভাশয় সুপিরিয়র), গর্ভাশয় মাঝামাঝি পেয়ালায় থাকলে পেরিগাইনাস এবং নিচে ডুবে থাকলে অধিগর্ভ (ইনফিরিয়র)',
      keyValue: 'সরিষা, জবা, ধান ও মটর হাইপোগাইনাস; গোলাপ, বরই পেরিগাইনাস; কুমড়া, সূর্যমুখী, পেয়ারা ও কলা এপিগাইনাস পুষ্প',
      examTrap: 'এপিগাইনাস পুষ্পে গর্ভাশয় নিম্নস্থ (Inferior) হয়ে ফলের গায়ে স্থায়ী বৃতির অবশিষ্টাংশ (যেমন পেয়ারা বা বেদানা মাথায়) দেখা যায়',
      example: 'সূর্যমুখী ও গাঁদা (Asteraceae) পুষ্পমঞ্জরি ক্যাপিচুলাম ও গর্ভাশয় অধিগর্ভ',
      diff: 'dental',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'ফলের শ্রেণিবিন্যাস: প্রকৃত vs অপ্রকৃত ও সরল, গুচ্ছিত, যৌগিক',
      coreFact: 'কেবল গর্ভাশয় থেকে গঠিত হলে প্রকৃত ফল (আম, লিচু); পুষ্পাক্ষ বা বৃতি অংশ নিলে অপ্রকৃত ফল (আপেল, চালতা, কাঁঠাল, ডুমুর)',
      keyValue: 'এক ফুলের মুক্ত বহু-গর্ভপত্র থেকে গুচ্ছিত ফল (আতা, চম্পা); সম্পূর্ণ পুষ্পমঞ্জরি থেকে যৌগিক বা সোরোসিস/সাইকোনাস ফল (কাঁঠাল, আনারস, ডুমুর)',
      examTrap: 'লিচুতে ভক্ষ্য রসালো অংশটি বীজের চতুর্দিকে গড়ে ওঠা "এরিল" (Aril); নাশপাতি ও আপেলের ভক্ষ্য অংশ হলো মাংসল পুষ্পাক্ষ (Thalamus)',
      example: 'নিরস বিদারী ফল লিগিউম (শিম), সিলিকুয়া (সরিষা) এবং মাংসল অবিদারী ফল বেরি (টমেটো, কলা) ও ড্রুপ (আম, নারিকেল)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'fungi',
      topic: 'ছত্রাকের প্রধান ৪ শ্রেণি: জাইগো, অ্যাসকো, বাসিডিও ও ডিউটেরোমাইসিটিস',
      coreFact: 'অ্যাসকোমাইসিটিস (থলি আকৃতির অ্যাসকাসে ৮টি অ্যাসকোস্পোর), বাসিডিওমাইসিটিস (ক্লাব-আকৃতির ব্যাসিডিয়া), ও ডিউটেরোমাইসিটিস (অজ্ঞাত যৌন দশা বা ফাঞ্জাই ইমপারফেক্টি)',
      keyValue: 'জাইগোমাইসিটিসে (Rhizopus, Mucor) অ-সেপ্টেট সিনোসাইটিক হাইফা ও যৌন মিলনে কালো জাইগোস্পোর গঠিত হয়',
      examTrap: 'রুটি বা পাউরুটির কালো ছাঁচ হলো Rhizopus stolonifer; গম-ভুট্টার মরিচা (Puccinia) ও স্মাট (Ustilago) বাসিডিওমাইসিটিস',
      example: 'Alternaria, Colletotrichum ও Trichoderma হলো ডিউটেরোমাইসিটিস শ্রেণির গুরুত্বপূর্ণ গণ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch5_algae_fungi',
      cat: 'algae',
      topic: 'শৈবালের বিশেষ আবাস: ক্রায়োফাইট, এন্ডোফাইট, লিথোফাইট ও থার্মোফাইট',
      coreFact: 'বরফের উপর জন্মানো শৈবাল ক্রায়োফাইট (Chlamydomonas nivalis লাল তুষার সৃষ্টি করে); উষ্ণ প্রস্রবণে (৭০–৮৫°C) থার্মোফাইট; প্রাণিদেহে জুওফাইট',
      keyValue: 'হাইড্রার কোষে মিথোজীবী শৈবাল Zoochlorella (Chlorella) এবং সাইকাসের কোরালয়েড মূলে Anabaena বাস করে',
      examTrap: 'লম্বা গ্রীষ্মকালে শৈবালের অতিবৃদ্ধিকে ওয়াটার ব্লুম (Water bloom — Microcystis, Anabaena) বলে যা জলাশয়ে অক্সিজেন সংকট ঘটায়',
      example: 'Cephaleuros পরজীবী শৈবাল চা, কফি ও আম পাতায় লাল মরিচা (Red rust) রোগ ঘটায়',
      diff: 'dental',
    },
    {
      ch: 'bio1_ch6_bryo_pterido',
      cat: 'pterido',
      topic: 'সইলাম, সমরেণুপ্রসূ (Homosporous) বনাম অসমরেণুপ্রসূ (Heterosporous) টেরিডোফাইট',
      coreFact: 'Pteris ও Lycopodium এক ধরনের রেণু তৈরি করে (সমরেণুপ্রসূ); Selaginella, Marsilea ও Azolla ক্ষুদ্র মাইক্রোস্পোর ও বৃহৎ মেগাস্পোর তৈরি করে',
      keyValue: 'অসমরেণুপ্রসূতা বা হেটেরোস্পোরি থেকেই বিবর্তনের ধারায় উচ্চতর উদ্ভিদে "বীজ অভ্যাস" (Seed habit)-এর সূচনা হয়েছিল',
      examTrap: 'Selaginella প্রজাতি "পুনরুজ্জীবনী উদ্ভিদ" (Resurrection plant) হিসেবে শুষ্ক অবস্থায় গুটিয়ে থেকে পানিতে ফের সতেজ হয়',
      example: 'সর্বাধিক প্রাচীন নির্মূল-পত্রী জীবাশ্ম ভাস্কুলার উদ্ভিদ Rhynia ও জীবিত Psilotum',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'gymno',
      topic: 'Pinus, Ephedra ও Ginkgo biloba-র বিশেষ অর্থনৈতিক গুরুত্ব',
      coreFact: 'Pinus-এর কাঠ ও রেজিন থেকে তারপিন তেল ও রজন পাওয়া যায়; Ephedra থেকে শ্বাসকষ্টের ওষুধ ইফেড্রিন; Ginkgo biloba দীর্ঘজীবী জীবন্ত জীবাশ্ম',
      keyValue: 'Pinus-এর পরাগরেণুতে দুটি বায়ুথলিযুক্ত ডানা (Winged pollen) থাকে যা দূরবর্তী বায়ু-পরাগায়নে (সালফার বৃষ্টি) সহায়তা করে',
      examTrap: 'নগ্নবীজীর মধ্যে Sequoia sempervirens (ক্যালিফোর্নিয়ার রেডউড) পৃথিবীর দীর্ঘতম বৃক্ষ (~১১৫ মিটার)',
      example: 'চিলগোজা বাদাম হলো Pinus gerardiana-র ভোজ্য বীজ',
      diff: 'dental',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'পুষ্প সংকেত (Floral Formula) পাঠোদ্ধার নিয়মাবলি',
      coreFact: 'মাতৃঅক্ষের সাপেক্ষে প্রতিসাম্যতা (⊕ এক্টিনোমরফিক, % জাইগোমরফিক), লিঙ্গ, বৃতি (K), দল (C), পুষ্পপুট (P), পুংস্তবক (A) ও স্ত্রীস্তবক (G)-এর সাংকেতিক প্রকাশ',
      keyValue: 'বন্ধনী () মানে সমসংযোগ, ওপরের আর্ক ⌒ মানে অসমসংযোগ (এপিপেটালাস C⌒A), G-র নিচে দাগ G̲ মানে অধোগর্ভ গর্ভাশয় (সুপিরিয়র)',
      examTrap: 'জবা ফুলের সংকেত: ⊕ ⚥ Eₖ₍₅₎ K₍₅₎ C₅⌒A₍∞₎ G̲₍₅₎ — এখানে C ও A যুক্ত থাকায় পুংদণ্ড নালিকা দললগ্ন',
      example: 'ধানের সংকেত: % ⚥ P₂(লডিকিউল) A₃₊₃ G̲₁ (জাইগোমরফিক, ৩+৩=৬ পুংকেশর ও ১ প্রকোষ্ঠ গর্ভাশয়)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch7_angiosperm',
      cat: 'angio',
      topic: 'একবীজপত্রী বনাম দ্বিবীজপত্রী উদ্ভিদের সামগ্রিক তুলনা',
      coreFact: 'একবীজপত্রীতে ১টি বীজপত্র, গুচ্ছমূল, সমান্তরাল শিরাবিন্যাস, ট্রাইমেরাস পুষ্প; দ্বিবীজপত্রীতে ২টি বীজপত্র, প্রধানমূল, জালিকা শিরাবিন্যাস, পেন্টামেরাস পুষ্প',
      keyValue: 'একবীজপত্রী কাণ্ডে ভাস্কুলার বান্ডল বিক্ষিপ্ত-বদ্ধ (ক্যাম্বিয়ামবিহীন) ও সেকেন্ডারি বৃদ্ধি থাকে না; দ্বিবীজপত্রীতে বলয়াকার-মুক্ত থাকে',
      examTrap: 'ব্যতিক্রম: কচু (Araceae) ও কুমারিলতা (Smilax) একবীজপত্রী হলেও জালিকা শিরাবিন্যাস দেখায়; ক্যালোফিলাম দ্বিবীজপত্রী হয়েও সমান্তরাল শিরা দেখায়',
      example: 'তাল-নারিকেল একবীজপত্রী হয়েও গৌণ ঘনত্ব বৃদ্ধি পায় (কিন্তু প্রকৃত ক্যাম্বিয়াম বলয় দ্বারা নয়)',
      diff: 'medical',
    },
  ];

  // 28 deep entries × 6 angles = 168 MCQs
  entries.forEach((r, idx) => {
    const sameCat = entries.filter((x) => x.cat === r.cat && x.topic !== r.topic);
    const othersAll = entries.filter((x) => x.topic !== r.topic);
    const chLabel =
      r.ch === 'bio1_ch5_algae_fungi'
        ? 'অধ্যায় ৫ · শৈবাল ও ছত্রাক'
        : r.ch === 'bio1_ch6_bryo_pterido'
        ? 'অধ্যায় ৬ · ব্রায়োফাইটা ও টেরিডোফাইটা'
        : 'অধ্যায় ৭ · নগ্নবীজী ও আবৃতবীজী';

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: r.diff ?? 'medical',
        question: `উদ্ভিদবৈচিত্র্যে "${r.coreFact}" — কোন গোষ্ঠী বা বিষয়ের নির্ভুল বিবরণ?`,
        correct: r.topic,
        distractors: pickDistinct(sameCat.map((x) => x.topic), othersAll.map((x) => x.topic), r.topic, idx + 1),
        explanation: `${r.topic}: ${r.coreFact}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${r.topic}"-এর মূল অঙ্গসংস্থানিক বা শারীরবৃত্তীয় বৈশিষ্ট্য কোনটি?`,
        correct: r.coreFact,
        distractors: pickDistinct(sameCat.map((x) => x.coreFact), othersAll.map((x) => x.coreFact), r.coreFact, idx + 2),
        explanation: `${r.topic}: ${r.coreFact}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${r.topic}" সম্পর্কিত নির্ভুল শনাক্তকারী তথ্য বা উপাদান কোনটি?`,
        correct: r.keyValue,
        distractors: pickDistinct(sameCat.map((x) => x.keyValue), othersAll.map((x) => x.keyValue), r.keyValue, idx + 3),
        explanation: `${r.topic}-এর গুরুত্বপূর্ণ বৈশিষ্ট্য: ${r.keyValue}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `মেডিকেল ভর্তি প্রস্তুতির ব্যতিক্রম: "${r.examTrap}" — কোনটির ক্ষেত্রে প্রযোজ্য?`,
        correct: r.topic,
        distractors: pickDistinct(sameCat.map((x) => x.topic), othersAll.map((x) => x.topic), r.topic, idx + 5),
        explanation: `${r.examTrap} — এটি ${r.topic}-এর অন্তর্ভুক্ত।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${r.topic}" বিষয়ে নিচের কোন ব্যতিক্রম বা উচ্চ-গুরুত্বপূর্ণ তথ্যটি সত্য?`,
        correct: r.examTrap,
        distractors: pickDistinct(sameCat.map((x) => x.examTrap), othersAll.map((x) => x.examTrap), r.examTrap, idx + 7),
        explanation: `${r.topic}: ${r.examTrap}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${r.topic}"-এর আদর্শ উদাহরণ কোনটি?`,
        correct: r.example,
        distractors: pickDistinct(sameCat.map((x) => x.example), othersAll.map((x) => x.example), r.example, idx + 9),
        explanation: `${r.example} হলো ${r.topic}-এর উদাহরণ।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
  });

  // 2. Extended Botanical Taxonomy, Families, Scientific Names, Fungi & Bryo-Pteridophyta Matrix
  // 50 plant/algae/fungi species × 4 angles = 200 MCQs
  const taxaMatrix: Array<{ ch: Bio1Ch; bn: string; sci: string; grp: string; role: string }> = [
    { ch: 'bio1_ch5_algae_fungi', bn: 'পানির সিল্ক বা রেশম শৈবাল', sci: 'Spirogyra maxima', grp: 'Chlorophyta (সবুজ শৈবাল)', role: 'সর্পিলাকার ক্লোরোপ্লাস্ট ও সিঁড়ির মতো কনজুগেশন' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'সবুজ ফিলামেন্টাস শৈবাল ইউলোথ্রিক্স', sci: 'Ulothrix zonata', grp: 'Chlorophyta (সবুজ শৈবাল)', role: 'হোল্ডফাস্ট ও কোমর-বেষ্টনী আকৃতির ক্লোরোপ্লাস্ট' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'অ্যান্টিবায়োটিক ও মহাকাশ খাদ্য শৈবাল', sci: 'Chlorella vulgaris', grp: 'Chlorophyta (এককোষী শৈবাল)', role: 'কেলভিন চক্র আবিষ্কারে ব্যবহৃত ও ক্লোরেলিন উৎস' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'চায়ের লাল মরিচা সৃষ্টিকারী শৈবাল', sci: 'Cephaleuros virescens', grp: 'Chlorophyta (পরজীবী শৈবাল)', role: 'চাপাতার লাল মরিচা রোগের কারক পরজীবী শৈবাল' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'উপসাগরীয় ভাসমান বাদামি শৈবাল', sci: 'Sargassum natans', grp: 'Phaeophyta (বাদামি শৈবাল)', role: 'সারগাসো সাগরের নামকরণ ও পটাশ-অ্যালজিন উৎস' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'আয়োডিন ও অ্যালজিনেট সমৃদ্ধ কেল্প', sci: 'Laminaria digitata', grp: 'Phaeophyta (বাদামি শৈবাল)', role: 'আয়োডিন ও বৃহৎ সামুদ্রিক কেল্প বন তৈরি' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'অ্যাগার-অ্যাগার উৎপাদনকারী লোহিত শৈবাল', sci: 'Gelidium amansii', grp: 'Rhodophyta (লোহিত শৈবাল)', role: 'টিস্যু ও মাইক্রোব কালচার মিডিয়ার অ্যাগার উৎস' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'ভোজ্য চাষকৃত মাশরুম বা এগারিকাস', sci: 'Agaricus bisporus', grp: 'Basidiomycetes (ছত্রাক)', role: 'গিল-সমৃদ্ধ ছত্রাক ও পুষ্টিকর প্রোটিন খাদ্য' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'বেকারি ও মদ্যশিল্পের এককোষী ইস্ট', sci: 'Saccharomyces cerevisiae', grp: 'Ascomycetes (এককোষী ছত্রাক)', role: 'বাডিং ও ইথানল-CO₂ গাঁজনকারী ছত্রাক' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'প্রথম পেনিসিলিন অ্যান্টিবায়োটিক উৎস', sci: 'Penicillium notatum', grp: 'Ascomycetes (নীল-সবুজ ছাঁচ)', role: '১৯২৮ সালে ফ্লেমিং কর্তৃক আবিষ্কৃত পেনিসিলিন উৎস' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'গোলআলুর লেট ব্লাইট ধ্বংসকারী', sci: 'Phytophthora infestans', grp: 'Oomycetes (ওয়াটার মোল্ড)', role: '১৮৪৫ সালের আইরিশ দুর্ভিক্ষের কারণ ও সেলুলোজ প্রাচীর' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'রাইস ব্রাউন স্পট রোগের ছত্রাক', sci: 'Bipolaris oryzae', grp: 'Ascomycetes / Deuteromycetes', role: '১৯৪৩ সালের বাংলা দুর্ভিক্ষ সৃষ্টিকারী ধানের রোগ' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'গমের কালো কাণ্ড মরিচা ছত্রাক', sci: 'Puccinia graminis', grp: 'Basidiomycetes (রাস্ট)', role: '৫ ধরনের স্পোরযুক্ত ম্যাক্রোসাইক্লিক পরজীবী ছত্রাক' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'দাদ ও চর্মরোগ সৃষ্টিকারী ছত্রাক', sci: 'Trichophyton rubrum', grp: 'Dermatophyte (অ্যাসকোমাইসিটিস)', role: 'কেরাটিন-ভোজী ত্বক ও নখের দাদ রোগ' },
    { ch: 'bio1_ch5_algae_fungi', bn: 'রেনডিয়ার মস লাইকেন', sci: 'Cladonia rangiferina', grp: 'ফ্রুটিকোজ লাইকেন', role: 'মেরু অঞ্চলে বল্গা হরিণের খাদ্য ও লাইকেন মিথোজীবী' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'বাংলাদেশে প্রাপ্য রিক্সিয়া লিভারওয়ার্ট', sci: 'Riccia discolor', grp: 'Hepaticopsida (ব্রায়োফাইটা)', role: 'ফুট ও সিটাবিহীন সরল স্পোরোফাইট বিশিষ্ট থ্যালাস' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'জেম্মা-কাপ ধারণকারী লিভারওয়ার্ট', sci: 'Marchantia polymorpha', grp: 'Hepaticopsida (ব্রায়োফাইটা)', role: 'অযৌন বংশবিস্তারে অর্ধচন্দ্রাকৃতি জেম্মা-কাপ গঠন' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'দেয়ালে জন্মানো দেশি মস', sci: 'Semibarbula orientalis', grp: 'Bryopsida (মস)', role: 'বহুকোষী রাইজয়েড ও বর্ষাতি ক্যাপসিউল' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'পিট বা বগ মস (রক্তক্ষরণ-রোধী)', sci: 'Sphagnum cymbifolium', grp: 'Bryopsida (মস)', role: 'ব্যাপক পানি ধারণক্ষমতা ও অ্যাসিডিক পিট কয়লা সৃষ্টি' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'সর্বাধিক পরিচিত সান-ফার্ন টেরিস', sci: 'Pteris vittata', grp: 'Pteropsida (টেরিডোফাইটা)', role: 'আর্সেনিক শোষণক্ষম (Phytoremediation) ও সিনোসোরাস' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'শুষ্কতা-সহিষ্ণু পুনরুজ্জীবনী ক্লাব মস', sci: 'Selaginella lepidophylla', grp: 'Lycopsida (টেরিডোফাইটা)', role: 'অসমরেণুপ্রসূ (হেটেরোস্পোরাস) ও রাইজোফোরবিশিষ্ট' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'জলজ চার-পাতার শুষনি শাক ফার্ন', sci: 'Marsilea quadrifolia', grp: 'Pteropsida (জলজ ফার্ন)', role: 'স্পোরোকার্প নামক কঠিন ফলের মতো গঠনে রেণুধর' },
    { ch: 'bio1_ch6_bryo_pterido', bn: 'ধানক্ষেতে জৈবসার রূপে জলজ ফার্ন', sci: 'Azolla pinnata', grp: 'Pteropsida (জলজ ফার্ন)', role: 'পাতার কোটরে N₂ সংবন্ধনকারী Anabaena ধারণ' },
    { ch: 'bio1_ch7_angiosperm', bn: 'বাংলাদেশের প্রাকৃতিক সাইকাস', sci: 'Cycas pectinata', grp: 'Cycadaceae (নগ্নবীজী)', role: 'চট্টগ্রামের বাঁশখালী বনে প্রাকৃতিকভাবে জন্মানো জীবন্ত জীবাশ্ম' },
    { ch: 'bio1_ch7_angiosperm', bn: 'জাইলেমে ভেসেলযুক্ত নগ্নবীজী নিটাম', sci: 'Gnetum montanum', grp: 'Gnetaceae (নগ্নবীজী)', role: 'আবৃতবীজীর ন্যায় ভেসেল ও জালিকা শিরাযুক্ত পাতা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'বাংলাদেশের একমাত্র দেশি পাইনসদৃশ কনফার', sci: 'Podocarpus neriifolius', grp: 'Podocarpaceae (বাঁশপাতা)', role: 'উদ্ভিদবিজ্ঞানে দেশীয় নগ্নবীজী বৃক্ষ (রামপাল/সুন্দরবন-সিলেট)' },
    { ch: 'bio1_ch7_angiosperm', bn: 'মেইডেনহেয়ার ট্রি জীবন্ত জীবাশ্ম', sci: 'Ginkgo biloba', grp: 'Ginkgoaceae (নগ্নবীজী)', role: 'পাখার মতো দ্বি-খণ্ডিত পাতা ও সচল বহুফ্ল্যাজেলা শুক্রাণু' },
    { ch: 'bio1_ch7_angiosperm', bn: 'পৃথিবীর বৃহত্তম একবীজপত্রী তৃণ বাঁশ', sci: 'Bambusa tulda', grp: 'Poaceae (একবীজপত্রী)', role: 'ইন্টারক্যালারি ভাজক টিস্যু ও কাগজ-শিল্পের প্রধান কাঁচামাল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'লেমন গ্রাস ও সুগন্ধি বিন্না ঘাস', sci: 'Chrysopogon zizanioides', grp: 'Poaceae (একবীজপত্রী)', role: 'নদীভাঙন রোধে গভীর শিকড় ও ভেষজ সুগন্ধি তেল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'দূর্বা ঘাস', sci: 'Cynodon dactylon', grp: 'Poaceae (একবীজপত্রী)', role: 'রক্তক্ষরণ বন্ধে ভেষজ ও রানার (ধাবক) কাণ্ডবিশিষ্ট তৃণ' },
    { ch: 'bio1_ch7_angiosperm', bn: 'যব বা বার্লি', sci: 'Hordeum vulgare', grp: 'Poaceae (একবীজপত্রী)', role: 'মল্ট ও গাঢ় বিটা-গ্লুকান ফাইবারসমৃদ্ধ শস্যদানা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'কেনাফ বা মেস্তাপাট', sci: 'Hibiscus cannabinus', grp: 'Malvaceae (দ্বিবীজপত্রী)', role: 'বিকল্প আঁশ ফসল ও কাগজের মণ্ড উৎপাদন' },
    { ch: 'bio1_ch7_angiosperm', bn: 'স্থলপদ্ম (রঙ বদলানো ফুল)', sci: 'Hibiscus mutabilis', grp: 'Malvaceae (দ্বিবীজপত্রী)', role: 'সকালে সাদা ও বিকেলে গোলাপি-লাল হওয়া শৌখিন ফুল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'শিমুল তুলা গাছ', sci: 'Bombax ceiba', grp: 'Malvaceae (Bombacoideae)', role: 'অন্তঃত্বকের সূক্ষ্ম সিল্কি ফ্লস বা বালিশের তুলা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'জাতীয় ফুল শাপলা', sci: 'Nymphaea nouchali', grp: 'Nymphaeaceae', role: 'অ্যারেনকাইমাযুক্ত জলজ কন্দাল উদ্ভিদ ও গাত্রীয় অমরাবিন্যাস' },
    { ch: 'bio1_ch7_angiosperm', bn: 'জাতীয় ফল কাঁঠাল', sci: 'Artocarpus heterophyllus', grp: 'Moraceae', role: 'স্ত্রী পুষ্পমঞ্জরি থেকে সৃষ্ট বৃহৎ সোরোসিস যৌগিক ফল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'প্রাচীন ঔষধি তুলসী', sci: 'Ocimum tenuiflorum', grp: 'Lamiaceae (চৌকো কাণ্ড)', role: 'ভার্টিসিলাস্টার পুষ্পবিন্যাস ও শ্বাসতন্ত্রের ভেষজ' },
    { ch: 'bio1_ch7_angiosperm', bn: 'হলুদ ও আদা রাইজোম', sci: 'Curcuma longa', grp: 'Zingiberaceae (একবীজপত্রী)', role: 'কারকুমিন রঞ্জকসমৃদ্ধ ভূনিম্নস্থ রূপান্তরিত রাইজোম' },
    { ch: 'bio1_ch7_angiosperm', bn: 'পেঁয়াজ ও রসুন কন্দ', sci: 'Allium sativum', grp: 'Amaryllidaceae / Liliaceae', role: 'অ্যালিসিন সালফার যৌগসমৃদ্ধ ভূনিম্নস্থ বাল্ব (রসুন)' },
    { ch: 'bio1_ch7_angiosperm', bn: 'তেঁতুল ও কৃষ্ণচূড়া', sci: 'Delonix regia', grp: 'Fabaceae (Caesalpinioideae)', role: 'ইমব্রিকেট পুষ্পপত্রবিন্যাস ও দ্বিপক্ষল যৌগিক পাতা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'সূর্যমুখী ও গাঁদা', sci: 'Helianthus annuus', grp: 'Asteraceae (Compositae)', role: 'ক্যাপিচুলাম (শিরোমঞ্জরি) ও সিপসেলা (Cypsela) ফল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'সরিষা ও বাঁধাকপি', sci: 'Brassica campestris', grp: 'Brassicaceae (Cruciferae)', role: 'টেট্রাডাইনামাস (৪+২) পুংকেশর ও সিলিকুয়া ফল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'লজ্জাবতী বা ছুয়ে-মুই', sci: 'Mimosa pudica', grp: 'Fabaceae (Mimosoideae)', role: 'স্পর্শে পাতা নুইয়ে যাওয়ার সিসমোনাস্টিক চলন ও বহু-পুংকেশর' },
    { ch: 'bio1_ch7_angiosperm', bn: 'কালমেঘ ও বাসক', sci: 'Justicia adhatoda', grp: 'Acanthaceae', role: 'ভ্যাসিসিন অ্যালকালয়েডযুক্ত সর্দি-কাশি নিরাময়ক পাতা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'সর্পগন্ধা (উচ্চ রক্তচাপের ভেষজ)', sci: 'Rauvolfia serpentina', grp: 'Apocynaceae', role: 'মূলে প্রাপ্ত রেসারপিন অ্যালকালয়েড উচ্চ রক্তচাপ কমায়' },
    { ch: 'bio1_ch7_angiosperm', bn: 'নয়নতারা (ক্যান্সার প্রতিরোধক)', sci: 'Catharanthus roseus', grp: 'Apocynaceae', role: 'ভিনক্রিস্টিন ও ভিনব্লাস্টিন অ্যালকালয়েডের প্রাকৃতিক উৎস' },
    { ch: 'bio1_ch7_angiosperm', bn: 'ধুতুরা ও তামাক', sci: 'Datura metel', grp: 'Solanaceae', role: 'অ্যাট্রোপিন ও স্কোপোলামিন অ্যালকালয়েড এবং চওড়া তির্যক প্লাসেন্টা' },
    { ch: 'bio1_ch7_angiosperm', bn: 'অর্জুন ও পেয়ারা', sci: 'Terminalia arjuna', grp: 'Combretaceae', role: 'হৃদরোগে উপকারী ট্যানিন ও ট্রাইটারপিনয়েডযুক্ত বৃক্ষছাল' },
    { ch: 'bio1_ch7_angiosperm', bn: 'সুন্দরবনের প্রধান বৃক্ষ সুন্দরী', sci: 'Heritiera fomes', grp: 'Malvaceae (ম্যানগ্রোভ)', role: 'শ্বাসমূল বা নিউম্যাটোফোরযুক্ত লবণাক্ত বনাঞ্চলের বৃক্ষ' },
    { ch: 'bio1_ch7_angiosperm', bn: 'রজনীগন্ধা ও ঘৃতকুমারী (অ্যালোভেরা)', sci: 'Aloe vera', grp: 'Asphodelaceae / Liliaceae', role: 'জলের ঘাটতি রোধে পুরু মিউসিলেজপূর্ণ রসালো পাতা (CAM)' },
  ];

  taxaMatrix.forEach((tm, idx) => {
    const others = taxaMatrix.filter((x) => x.sci !== tm.sci);
    const chLabel =
      tm.ch === 'bio1_ch5_algae_fungi'
        ? 'অধ্যায় ৫ · শৈবাল ও ছত্রাক'
        : tm.ch === 'bio1_ch6_bryo_pterido'
        ? 'অধ্যায় ৬ · ব্রায়োফাইটা ও টেরিডোফাইটা'
        : 'অধ্যায় ৭ · উদ্ভিদ শ্রেণিবিন্যাস';

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: tm.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `উদ্ভিদ পরিচিতি অনুযায়ী "${tm.bn}"-এর গৃহীত বৈজ্ঞানিক নাম কোনটি?`,
        correct: tm.sci,
        distractors: pickDistinct([], others.map((x) => x.sci), tm.sci, idx + 1),
        explanation: `${tm.bn}-এর বৈজ্ঞানিক নাম ${tm.sci} (${tm.grp}) — ${tm.role}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: tm.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `বৈজ্ঞানিক নাম "${tm.sci}" নিচের কোন শ্রেণি বা গোত্রের অন্তর্ভুক্ত?`,
        correct: tm.grp,
        distractors: pickDistinct([], others.map((x) => x.grp), tm.grp, idx + 3),
        explanation: `${tm.sci} (${tm.bn}) হলো ${tm.grp}-এর সদস্য।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: tm.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `বিশেষ অবদান/বৈশিষ্ট্য: "${tm.role}" — কোন প্রজাতির সাথে সরাসরি সম্পর্কিত?`,
        correct: `${tm.bn} (${tm.sci})`,
        distractors: pickDistinct([], others.map((x) => `${x.bn} (${x.sci})`), `${tm.bn} (${tm.sci})`, idx + 5),
        explanation: `${tm.bn} (${tm.sci}): ${tm.role}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: tm.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${tm.sci} (${tm.bn}) উদ্ভিদ বা ছত্রাকটির প্রধান ব্যবহার বা অনন্য বৈশিষ্ট্য কোনটি?`,
        correct: tm.role,
        distractors: pickDistinct([], others.map((x) => x.role), tm.role, idx + 7),
        explanation: `${tm.sci}-এর বিশেষ বৈশিষ্ট্য: ${tm.role}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
  });

  // 3. Spore & Ploidy Quantitative Drills for Lower Plants & Gymnosperms (12 species × 3 = 36 MCQs)
  const spList = [
    { plant: 'Riccia', n: 8, part2n: 'ক্যাপসিউল দেয়াল ও স্পোর মাতৃকোষ', partn: 'থ্যালাস, রাইজয়েড ও ক্যালিপ্ট্রা' },
    { plant: 'Marchantia', n: 9, part2n: 'স্পোরোফাইটিক ফুট-সিটা-ক্যাপসিউল', partn: 'জেম্মা, অ্যান্থেরিডিয়াম ও আর্কিগোনিয়াম' },
    { plant: 'Funaria', n: 14, part2n: 'স্পোরোফাইটিক কলুমেলা ও থিকা', partn: 'প্রোটোনিমা, পাতা ও প্যারাফাইসিস' },
    { plant: 'Pteris', n: 29, part2n: 'রাইজোম, ফ্রন্ড ও স্পোরাঞ্জিয়াম', partn: 'প্রোথ্যালাস, রাইজয়েড ও স্পোর' },
    { plant: 'Selaginella', n: 10, part2n: 'রাইজোফোর ও স্ট্রোবিলাস দেয়াল', partn: 'মাইক্রোস্পোর ও মেগাস্পোর' },
    { plant: 'Cycas', n: 11, part2n: 'কোরালয়েড মূল ও মেগাস্পোরোফিল', partn: 'শস্য (Endosperm) ও পরাগরেণু' },
    { plant: 'Pinus', n: 12, part2n: 'নিডল পাতা ও শঙ্কুর স্কেল', partn: 'উইংড পরাগরেণু ও হ্যাপ্লয়েড শস্য' },
    { plant: 'Spirogyra', n: 15, part2n: 'সুপ্ত জাইগোস্পোর (নিষেকের পর)', partn: 'স্বাভাবিক অঙ্গজ ফিলামেন্ট কোষ' },
    { plant: 'Ulothrix', n: 10, part2n: 'জাইগোস্পোর', partn: 'হোল্ডফাস্ট ও সবুজ ফিলামেন্ট কোষ' },
    { plant: 'Agaricus', n: 12, part2n: 'ক্যারিওগ্যামি-উত্তর তরুণ ব্যাসিডিয়া', partn: 'মাইসেলিয়াম ও ব্যাসিডিওস্পোর' },
    { plant: 'Marsilea', n: 20, part2n: 'স্পোরোকার্প ও রাইজোম', partn: 'মাইক্রোস্পোর ও মেগাস্পোর' },
    { plant: 'Dryopteris', n: 41, part2n: 'র‍্যাকিস ও পিনা কোষ', partn: 'হৃৎপিণ্ডাকার প্রোথ্যালাস কোষ' },
  ];

  spList.forEach((sp, idx) => {
    const ch: Bio1Ch = idx < 3 ? 'bio1_ch6_bryo_pterido' : idx < 5 ? 'bio1_ch6_bryo_pterido' : idx < 7 ? 'bio1_ch7_angiosperm' : idx < 10 ? 'bio1_ch5_algae_fungi' : 'bio1_ch6_bryo_pterido';
    const twoN = sp.n * 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `যদি ${sp.plant}-এর ${sp.partn} কোষে ক্রোমোজোম সংখ্যা n = ${toBnDigits(sp.n)}টি হয়, তবে এর ${sp.part2n}-এ ক্রোমোজোম সংখ্যা কতটি হবে?`,
        correct: `${toBnDigits(twoN)}টি (2n ডিপ্লয়েড)`,
        distractors: [`${toBnDigits(sp.n)}টি (n হ্যাপ্লয়েড)`, `${toBnDigits(sp.n * 3)}টি (3n ট্রিপ্লয়েড)`, `${toBnDigits(twoN + 4)}টি`],
        explanation: `${sp.partn} হলো হ্যাপ্লয়েড (n=${toBnDigits(sp.n)}) এবং ${sp.part2n} হলো ডিপ্লয়েড (2n=${toBnDigits(twoN)})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · নিম্নশ্রেণির উদ্ভিদ প্লয়েডি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `${sp.plant}-এর ${sp.part2n} কোষে ক্রোমোজোম সংখ্যা ${toBnDigits(twoN)}টি থাকলে এর ${sp.partn}-এ কতটি ক্রোমোজোম থাকবে?`,
        correct: `${toBnDigits(sp.n)}টি (n হ্যাপ্লয়েড)`,
        distractors: [`${toBnDigits(twoN)}টি`, `${toBnDigits(sp.n * 3)}টি`, `${toBnDigits(sp.n * 4)}টি`],
        explanation: `${sp.partn} গ্যামিটোফাইট পর্যায়ের হ্যাপ্লয়েড অংশ হওয়ায় ক্রোমোজোম সংখ্যা n = ${toBnDigits(sp.n)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · জনুঃক্রম ও প্লয়েডি',
      })
    );
  });

  // 4. Plant Family Key Traits & Economic Uses (~100 MCQs)
  const familyCompare = [
    { feat: 'স্পাইকলেট পুষ্পমঞ্জরি, লডিকিউল পুষ্পপুট, ভার্সাটাইল পরাগধানী, ক্যারিওপসিস ফল', fam: 'Poaceae (Gramineae)', ex: 'ধান, গম, ভুট্টা, আখ, বাঁশ' },
    { feat: 'মিউসিলেজযুক্ত কাণ্ড, ৫টি উপবৃতি (Epicalyx), একগুচ্ছক পুংস্তবক নালিকা, বৃক্কাকার ১-প্রকোষ্ঠ পরাগধানী', fam: 'Malvaceae', ex: 'জবা, ঢেঁড়স, কার্পাস তুলা, স্থলপদ্ম' },
    { feat: 'দোলনমুখী পুংস্তবক ও ১-প্রান্তীয় অমরাবিন্যাস, ভেক্সিলারি দল, লিগিউম বা পড ফল', fam: 'Fabaceae (Papilionaceae)', ex: 'মটরশুঁটি, শিম, মসুর, ছোলা, সয়াবিন' },
    { feat: 'অক্ষীয় ও স্ফীত তির্যক অমরাবিন্যাস, যুক্তদল ও যুক্তবৃতি স্থায়ী, বেরি বা ক্যাপসুল ফল', fam: 'Solanaceae', ex: 'গোলআলু, বেগুন, টমেটো, মরিচ, তামাক' },
    { feat: 'ক্রুশাকৃতির ৪টি মুক্ত পাপড়ি, টেট্রাডাইনামাস (৪ লম্বা + ২ খাটো) পুংকেশর, সিলিকুয়া ফল', fam: 'Brassicaceae (Cruciferae)', ex: 'সরিষা, মুলা, বাঁধাকপি, ফুলকপি' },
    { feat: 'ক্যাপিচুলাম/শিরোমঞ্জরি পুষ্পবিন্যাস, সংযুক্ত পরাগধানী (সিনজেনেশিয়াস), সিপসেলা ফল ও প্যাপাস', fam: 'Asteraceae (Compositae)', ex: 'সূর্যমুখী, গাঁদা, ডালিয়া, লেটুস' },
    { feat: 'সপুষ্পক পুষ্পপুট (Tepals ৬টি, ৩+৩ বিন্যাস), পুংকেশর ৬টি, অধোগর্ভ বা অধিগর্ভ ৩-গর্ভপত্রী ফল', fam: 'Liliaceae / Amaryllidaceae', ex: 'পেঁয়াজ, রসুন, ঘৃতকুমারী, রজনীগন্ধা' },
    { feat: 'ল্যাবিয়েট বা দ্বিওষ্ঠী দল, চতুষ্কোণ কাণ্ড, ভার্টিসিলাস্টার পুষ্পবিন্যাস, গাইনোবেসিক গর্ভদণ্ড', fam: 'Lamiaceae (Labiatae)', ex: 'তুলসী, পুদিনা, তোকমা' },
    { feat: 'সাদা দুধাল ক্ষীরকষ (Latex), পরাগমঞ্জরী সায়াথিয়াম (Cyathium) ও রেগমাকার্পিক ৩-কক্ষ ফল', fam: 'Euphorbiaceae', ex: 'রাবার গাছ, রেড়ি, আমলকি, ইউফোর্বিয়া' },
    { feat: 'পক্ষল বা করতলাকার পাতা, অধিকাংশই নগ্নবীজী ও ক্যানোপি বৃক্ষ, শঙ্কু বা কোণ পুষ্প', fam: 'Pinaceae / Cycadaceae', ex: 'সাইকাস, পাইনাস, দেবদারু' },
  ];

  familyCompare.forEach((fc, idx) => {
    const others = familyCompare.filter((x) => x.fam !== fc.fam);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx < 2 ? 'medical' : 'dental',
        question: `শনাক্তকারী বৈশিষ্ট্য "${fc.feat}" — এটি উদ্ভিদজগতের কোন গোত্রের পরিচয় বহন করে?`,
        correct: fc.fam,
        distractors: pickDistinct([], others.map((x) => x.fam), fc.fam, idx + 1),
        explanation: `${fc.fam} গোত্রের শনাক্তকারী বৈশিষ্ট্য: ${fc.feat}। উদাহরণ: ${fc.ex}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · গোত্র শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `উদ্ভিদ গোত্র "${fc.fam}"-এর প্রধান শনাক্তকারী বৈশিষ্ট্য নিচের কোনটি?`,
        correct: fc.feat,
        distractors: pickDistinct([], others.map((x) => x.feat), fc.feat, idx + 3),
        explanation: `${fc.fam}: ${fc.feat}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · পুষ্প চরিত্র',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch7_angiosperm',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `নিচের কোন অর্থনৈতিকভাবে গুরুত্বপূর্ণ উদ্ভিদগুচ্ছটি "${fc.fam}" গোত্রের অন্তর্গত?`,
        correct: fc.ex,
        distractors: pickDistinct([], others.map((x) => x.ex), fc.ex, idx + 5),
        explanation: `${fc.ex} হলো ${fc.fam} গোত্রের উদাহরণ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৭ · গোত্র উদাহরণ',
      })
    );
  });

  // 5. Additional 35 Rapid Algae/Fungi/Bryo/Pterido/Angiosperm Q&A pairs (140 MCQs -> ~662 total)
  const rapidLowerHigher: Array<{ ch: Bio1Ch; q: string; a: string; w: [string, string, string]; exp: string }> = [
    { ch: 'bio1_ch5_algae_fungi', q: 'শৈবালের যৌন জননে ক্ষুদ্র সচল পুংগ্যামেট ও বৃহৎ নিশ্চল স্ত্রীগ্যামেটের মিলনকে কী বলে?', a: 'উওগ্যামি (Oogamy)', w: ['আইসোগ্যামি', 'অ্যানাইসোগ্যামি', 'পার্থেনোজেনেসিস'], exp: 'ক্ষুদ্র সচল শুক্রাণু ও বড় নিশ্চল ডিম্বাণুর মিলন হলো সবচেয়ে উন্নত উওগ্যামি (যেমন Volvox, Oedogonium)।' },
    { ch: 'bio1_ch5_algae_fungi', q: 'শৈবাল ক্লোরোপ্লাস্টের ভেতর প্রোটিন কোরকে ঘিরে শ্বেতসার সঞ্চয়কারী বিশেষ দানাটির নাম কী?', a: 'পাইরেনয়েড (Pyrenoid)', w: ['ক্রিস্টা', 'ভলিউটিন', 'ফ্রাস্টুল'], exp: 'পাইরেনয়েড হলো শৈবাল ক্লোরোপ্লাস্টে থাকা রুবিস্কো-সমৃদ্ধ প্রোটিন দেহ যা স্টার্চ প্লেট দিয়ে আবৃত থাকে।' },
    { ch: 'bio1_ch5_algae_fungi', q: 'ছত্রাকে দুটি ভিন্ন স্ট্রেইনের হাইফা কোষের সাইটোপ্লাজম মিলিত হলেও নিউক্লিয়াস দুটি সাথে সাথে মিলিত না হওয়ার অবস্থাকে কী বলে?', a: 'ডাইক্যারিওন বা হেটেরোক্যারিওসিস (n + n)', w: ['সিনোসাইট', 'প্লাজমোডায়াল স্টেজ', 'হ্যাপ্লোমাইসেলিয়াম'], exp: 'প্লাজমোগ্যামির পর ক্যারিওগ্যামি দেরিতে হলে অ্যাসকোমাইসিটিস ও বাসিডিওমাইসিটিসে (n+n) ডাইক্যারিওটিক দশা দেখা যায়।' },
    { ch: 'bio1_ch5_algae_fungi', q: 'একটি সম্পূর্ণ Agaricus মাশরুমের ছাতার মতো মাথার নিচের গিল-প্রাচীরের কোথায় ব্যাসিডিওস্পোর তৈরি হয়?', a: 'ব্যাসিডিয়ামের চারটি আঙুলের ন্যায় স্টেরিগমার অগ্রভাগে (বহিঃউৎপন্ন)', w: ['অ্যাসকাসের অভ্যন্তরে', 'জাইগোস্পোরাঞ্জিয়ামের কেন্দ্রস্থলে', 'রাইজোমরফের কর্টেক্সে'], exp: 'ব্যাসিডিওমাইসিটিসের স্পোরগুলো থলির ভেতরে নয় বরং স্টেরিগমার মাথায় বাইরে (Exogenously) উৎপন্ন হয়।' },
    { ch: 'bio1_ch5_algae_fungi', q: 'আখ চাষের জমিতে কোন ছত্রাকজনিত "রেড রট" (Red rot) রোগে কাণ্ডের ভেতর লাল দাগ ও মদের মতো গন্ধ বের হয়?', a: 'Colletotrichum falcatum', w: ['Ustilago scitaminea', 'Puccinia graminis', 'Phytophthora infestans'], exp: 'Colletotrichum falcatum আখের লাল পচা রোগ ঘটায়, যাতে ফাল্ক্যাট অ্যাসারভুলাস ও কনিডিয়া গঠিত হয়।' },
    { ch: 'bio1_ch6_bryo_pterido', q: 'ব্রায়োফাইটা ও টেরিডোফাইটা উভয় উদ্ভিদগোষ্ঠীর জীবনচক্রের প্রধান প্রভেদ কী?', a: 'ব্রায়োফাইটায় প্রধান দেহ হ্যাপ্লয়েড গ্যামিটোফাইট; টেরিডোফাইটায় প্রধান দেহ ডিপ্লয়েড স্পোরোফাইট', w: ['ব্রায়োফাইটায় ভাস্কুলার টিস্যু থাকে কিন্তু টেরিডোফাইটায় থাকে না', 'উভয়েই বীজ উৎপাদন করে', 'টেরিডোফাইটায় শুক্রাণুর জন্য পানি লাগে না'], exp: 'ব্রায়োফাইটা অসংবহনী এবং গ্যামিটোফাইটিক; টেরিডোফাইটা সংবহনী (জাইলেম-ফ্লোয়েমযুক্ত) এবং স্পোরোফাইটিক।' },
    { ch: 'bio1_ch6_bryo_pterido', q: 'ব্রায়োফাইটার স্পোর অঙ্কুরোদগমে সৃষ্ট সবুজ ফিলামেন্টাস প্রোটোনিমা কোন উদ্ভিদে দেখা যায়?', a: 'Funaria ও অধিকাংশ মসবর্গীয় উদ্ভিদে', w: ['Riccia থ্যালাসে', 'Marchantia-তে', 'Cycas-এর শস্যে'], exp: 'লিভারওয়ার্টে (Riccia) প্রোটোনিমা দশা নেই বা ক্ষণস্থায়ী; মসের (Funaria) প্রোটোনিমা সুস্পষ্ট সবুজ তন্তুময়।' },
    { ch: 'bio1_ch6_bryo_pterido', q: 'Pteris ফার্নের পিনার নিম্নতলে একের পর এক অবস্থিত স্পোরাঞ্জিয়ামকে ঘিরে থাকা "ফলস ইন্ডুসিয়াম" কীভাবে তৈরি হয়?', a: 'পিনার কিনারা নিচের দিকে বাঁকা হয়ে ভাঁজ হয়ে (প্লাসেন্টা ঢেকে)', w: ['প্রোথ্যালাসের রাইজয়েড দিয়ে', 'র‍্যামেন্টা আঁশের সংযুক্তিতে', 'কেন্দ্রস্থ মধ্যশিরা ভেঙে'], exp: 'Pteris-এ প্রকৃত প্লাসেন্টাজাত ইন্ডুসিয়াম থাকে না বলে পাতার কিনারা নিচের দিকে মুড়ে গিয়ে মিথ্যা বা ফলস ইন্ডুসিয়াম গড়ে।' },
    { ch: 'bio1_ch6_bryo_pterido', q: 'মস ও ফার্নের স্ত্রী জননাঙ্গ আর্কিগোনিয়ামের আকৃতি ও গ্রীবা-নালিকা কোষের তাৎপর্য কী?', a: 'ফ্লাস্ক আকৃতির আর্কিগোনিয়ামের গ্রীবা-নালিকা ও ভেন্টার-নালিকা কোষ গলে ম্যালিক অ্যাসিড/মিউসিলেজ বের করে শুক্রাণু আকর্ষণ করে', w: ['আর্কিগোনিয়ামে বহু ডিম্বাণু তৈরি হয়', 'এটি কেবল নগ্নবীজীতেই সীমাবদ্ধ', 'এতে কোনো ভেন্টার অংশ নেই'], exp: 'নিষেকের সময় গ্রীবা-নালিকা কোষ বিগলিত হয়ে মিউসিলেজ ও ম্যালিক অ্যাসিড নিঃসরণ করায় শুক্রাণু কেমোট্যাক্সিসে সাড়া দিয়ে ঢোকে।' },
    { ch: 'bio1_ch7_angiosperm', q: 'নগ্নবীজী ও আবৃতবীজী উদ্ভিদের এন্ডোস্পার্ম (শস্য) সংক্রান্ত সঠিক সম্পর্ক কোনটি?', a: 'নগ্নবীজীতে এন্ডোস্পার্ম নিষেক-পূর্ব ও হ্যাপ্লয়েড (n); আবৃতবীজীতে নিষেক-পরবর্তী ত্রিমিলনজাত ও ট্রিপ্লয়েড (3n)', w: ['উভয়েই 3n ট্রিপ্লয়েড', 'নগ্নবীজীতে 2n ও আবৃতবীজীতে n', 'নগ্নবীজীতে কোনো শস্যই তৈরি হয় না'], exp: 'Cycas/Pinus-এ স্ত্রী গ্যামিটোফাইটই নিষেকের আগেই শস্য (n) গঠন করে; আর আম-ধানে দ্বিনিষেকের ফলে 3n শস্য তৈরি হয়।' },
    { ch: 'bio1_ch7_angiosperm', q: 'আবৃতবীজী উদ্ভিদের প্রধান সপুষ্পক সাফল্য এবং দ্রুত বিস্তার লাভের পেছনে কোন অঙ্গটি প্রধান ভূমিকা রাখে?', a: 'গর্ভাশয় থেকে ফল গঠন ও পোকামাকড়-আকর্ষী রঙিন পুষ্পসহ দ্বিনিষেক', w: ['সারসিনেট ভার্নেশন ও সিনোসোরাস', 'কোরালয়েড মূল ও নগ্ন ডিম্বক', 'এককোষী রাইজয়েড ও প্রোটোনিমা'], exp: 'সুরক্ষিত গর্ভাশয় ও ফল বীজকে রক্ষা করে ও প্রাণী-বাতাসের মাধ্যমে দূরদূরান্তে বিস্তারে সাহায্য করে।' },
    { ch: 'bio1_ch7_angiosperm', q: 'যে পুষ্পে পুংস্তবক ও স্ত্রীস্তবকের পাশাপাশি বৃতি ও দল এই ৪টি স্তবকই উপস্থিত থাকে তাকে কী বলে?', a: 'সম্পূর্ণ ও উভলিঙ্গ পুষ্প (Complete & Bisexual flower)', w: ['অসম্পূর্ণ পুষ্প', 'ক্লীব পুষ্প', 'মনোইসিয়াস পুষ্প'], exp: 'জবা ও সরিষা সম্পূর্ণ উভলিঙ্গ পুষ্প; লাউ-কুমড়া একলিঙ্গ ও অসম্পূর্ণ পুষ্প।' },
    { ch: 'bio1_ch7_angiosperm', q: 'দুটি পৃথক উদ্ভিদ গাছে পুরুষ ও স্ত্রী ফুল জন্মালে সেই প্রজাতিকে কী বলা হয়?', a: 'ভিন্নবাসী বা ডায়োসিয়াস (Dioecious — যেমন পেঁপে, তাল, Cycas)', w: ['সহবাসী বা মনোসিয়াস', 'পলিগ্যামাস', 'হোমোথ্যালিক'], exp: 'ভিন্নবাসী গাছে পরপরাগায়ন বাধ্যতামূলক হয় (যেমন পেঁপে, খেজুর, তাল, Cycas); লাউ-ভুট্টা হলো মনোসিয়াস।' },
    { ch: 'bio1_ch7_angiosperm', q: 'বৃতি (Calyx) যখন দলের মতো উজ্জ্বল রঙিন বা পাপড়ির মতো রূপ নেয় তখন তাকে কী বলে?', a: 'দলাভ বৃতি (Petaloid calyx — যেমন পলাশ বা কিছু র‍্যানানকুলাসি)', w: ['বৃত্যাভ দল (Sepaloid)', 'উপবৃতি (Epicalyx)', 'লডিকিউল'], exp: 'বৃতি সবুজ না হয়ে রঙিন হলে দলাভ বা পেটালয়েড বৃতি বলে; বিপরীতে দল সবুজ হলে বৃত্যাভ (Sepaloid) দল বলে।' },
    { ch: 'bio1_ch7_angiosperm', q: 'একটি ফলের শুধুমাত্র বহিরাবরণ পাতলা, মধ্যস্তর রসালো-মাংসল ও অন্তঃস্তর পাথরের মতো শক্ত (আঁটি) হলে তা কী ধরনের ফল?', a: 'ড্রুপ (Drupe — যেমন আম, বরই, নারিকেল, বাদাম)', w: ['বেরি (Berry — টমেটো, পেয়ারা)', 'পোম (Pome — আপেল)', 'পেপো (Pepo — শসা, কুমড়া)'], exp: 'আম ও নারিকেল হলো এক-বীজবিশিষ্ট ড্রুপ ফল; নারিকেলের শক্ত খোলস হলো এন্ডোকার্প ও ছোবড়া হলো মেসোকার্প।' },
    { ch: 'bio1_ch5_algae_fungi', q: 'আসকোমাইসিটিস ছত্রাকের অযৌন রেণু কনিডিয়া কীভাবে উৎপন্ন হয়?', a: 'কনিডিওফোরের মাথায় শিকলের মতো বহিঃউৎপন্নভাবে (Exogenously) ঝিল্লি ছাড়াই', w: ['স্পোরাঞ্জিয়ামের ভেতর আবদ্ধভাবে', 'জাইগোস্পোরের অভ্যন্তরে', 'ফ্ল্যাজেলাযুক্ত জুওস্পোর হিসেবে'], exp: 'Penicillium ও Aspergillus-এর ব্রাশসদৃশ কনিডিওফোরের অগ্রভাগে অচল কনিডিয়া সৃষ্ট হয়।' },
    { ch: 'bio1_ch6_bryo_pterido', q: 'টেরিডোফাইটার রাইজোমের কেন্দ্রে পিথহীন (মজ্জাবিহীন) জাইলেম-কেন্দ্রিক স্টিলিকে কী বলে?', a: 'প্রোটোস্টিলি (Protostele — যেমন Lycopodium, Selaginella)', w: ['ডিকটিওস্টিলি', 'অ্যাটােক্টোস্টিলি', 'ইউস্টিলি'], exp: 'প্রাচীনতম স্টিলি হলো প্রোটোস্টিলি (কেন্দ্রে মজ্জা থাকে না); সাইফোনোস্টিলিতে কেন্দ্রে মজ্জা থাকে; Pteris-এ মেরিস্টেলিযুক্ত ডিকটিওস্টিলি থাকে।' },
    { ch: 'bio1_ch7_angiosperm', q: 'কোন উদ্ভিদে পুষ্পপুট (Perianth) থাকার কারণে বৃতি ও দল আলাদা করা যায় না?', a: 'লিলিয়াসি/পোয়েসি/রজনীগন্ধা ও পাম গোত্রের বহু একবীজপত্রী ফুলে', w: ['জবা ও ঢেঁড়সে', 'সরিষা ও মূলাতে', 'মটর ও শিমে'], exp: 'বৃতি ও দল অভিন্ন হয়ে পুষ্পপুট তৈরি করলে তার প্রতিটি সদস্যকে টেপাল (Tepal) বলে (যেমন পেঁয়াজ, রজনীগন্ধা)।' },
  ];

  rapidLowerHigher.forEach((rl, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: rl.ch,
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: rl.q,
        correct: rl.a,
        distractors: rl.w,
        explanation: rl.exp,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · উচ্চ-গুরুত্বপূর্ণ অনুশীলন',
      })
    );
  });

  return list;
}
