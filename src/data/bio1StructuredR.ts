import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

type Bio1Ch = 'bio1_ch10_reproduction' | 'bio1_ch11_biotech' | 'bio1_ch12_environment';

interface Bio1REntry {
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

export function buildBio1StructuredR(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio1_sr_${String(seq++).padStart(4, '0')}`;

  const entries: Bio1REntry[] = [
    // Ch 10: Plant Reproduction
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'gametophyte',
      topic: 'পরাগধানী প্রাচীরের ট্যাপেটাম (Tapetum) ও ইউবিস্ক বডি',
      coreFact: 'পরাগধানীর সবচেয়ে ভেতরের পুষ্টিদায়ক কোষস্তর যা বর্ধনশীল পরাগরেণুকে খাদ্য দেয় ও এক্সাইনের স্পোরোপোলেনিন ক্ষরণ করে',
      keyValue: 'ট্যাপেটাম কোষসমূহ প্রায়শই বহু-নিউক্লিয়াসযুক্ত ও পলিপ্লয়েড (এন্ডোমাইটোসিস দ্বারা)',
      examTrap: 'ট্যাপেটাম স্পোরোপোলেনিন ও ক্যালোজ (Callase) এনজাইম ক্ষরণ না করলে পরাগরেণু বন্ধ্যা (Male sterile) হয়ে যায়',
      example: 'পরাগরেণুর জার্মপোরে (Germ pore) স্পোরোপোলেনিন অনুপস্থিত থাকায় সেখান দিয়ে পরাগনালিকা বের হয়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'gametophyte',
      topic: 'আবৃতবীজীর পলিগোনাম (Polygonum) ধরনের ভ্রূণথলি',
      coreFact: 'একটি কার্যকরী হ্যাপ্লয়েড মেগাস্পোর ৩টি ধারাবাহিক মুক্ত নিউক্লীয় মাইটোসিস করে ৭-কোষী ও ৮-নিউক্লিয়াসবিশিষ্ট পরিণত ভ্রূণথলি গঠন করে',
      keyValue: 'ডিম্বক রন্ধ্র প্রান্তে গর্ভযন্ত্র (১টি ডিম্বাণু + ২টি সহকারী কোষ), কেন্দ্রে ২টি মেরু নিউক্লিয়াসযুক্ত কোষ ও ডিম্বকমূলে ৩টি প্রতিপাদ কোষ',
      examTrap: 'ভ্রূণথলির একমাত্র ডিপ্লয়েড (2n) অংশ হলো দুটি পোলার নিউক্লিয়াস মিলিত হয়ে গঠিত সেকেন্ডারি নিউক্লিয়াস',
      example: 'সহকারী কোষের (Synergids) অভ্যন্তরে থাকা ফিলিফর্ম অ্যাপারেটাস পরাগনালিকাকে পথ দেখায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'pollination',
      topic: 'স্ব-পরাগায়ন বনাম পর-পরাগায়নের প্রাকৃতিক কৌশল',
      coreFact: 'ক্লাইস্টোগ্যামি (অবদ্ধ ফুল) স্ব-পরাগায়ন নিশ্চিত করে; ডাইকোগ্যামি, হারকোগ্যামি ও স্ব-বন্ধ্যাত্ব পর-পরাগায়ন বাধ্যতামূলক করে',
      keyValue: 'পুংস্তবক আগে পক্ব হলে প্রোটান্ড্রি (জবা, সূর্যমুখী, কার্পাস); গর্ভমুণ্ড আগে পক্ব হলে প্রোটোগাইনি (কদম, ম্যাগনোলিয়া)',
      examTrap: 'সরিষা ও পেঁয়াজে উভলিঙ্গ ফুল হলেও অসমদৈর্ঘ্য পুংদণ্ড-গর্ভদণ্ড (হেটেরোস্টাইলি) বা স্ব-অসামঞ্জস্যতার জন্য পরপরাগায়ন ঘটে',
      example: 'বাদামি/বাদুড় পরাগী (কাইরোপ্টেরোফিলি) ফুল হলো কদম ও কলা; পাখি পরাগী (অর্নিথোফিলি) শিমুল ও পলাশ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'fertilization',
      topic: 'নাওয়াশিন (Nawaschin, ১৮৯৮)-এর দ্বিনিষেক ও ত্রিমিলন তাৎপর্য',
      coreFact: '১টি পুংগ্যামেট ডিম্বাণুর সাথে মিশে ডিপ্লয়েড জাইগোট (2n) এবং অপর পুংগ্যামেট সেকেন্ডারি নিউক্লিয়াসের (n+n) সাথে মিশে ট্রিপ্লয়েড শস্য (3n) গড়ে',
      keyValue: 'আবৃতবীজী (সপুষ্পক) উদ্ভিদের একচেটিয়া অনন্য বৈশিষ্ট্য; নিষেকের পরে ডিম্বক বীজে ও গর্ভাশয় ফলে রূপান্তরিত হয়',
      examTrap: 'নিষেকোত্তর পরিবর্তনে ডিম্বকের বহিঃত্বক টেস্টা (Testa), অন্তঃত্বক টেগমেন (Tegmen) ও ডিম্বকনাভি হাইলাম গঠন করে',
      example: 'মরিচ ও গোলমরিচের বীজে নিউসেলাসের (ভ্রূণপোষক কলা) অবশিষ্টাংশ পেরিস্পার্ম (2n) হিসেবে থেকে যায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'apomixis',
      topic: 'পার্থেনোজেনেসিস, পার্থেনোকার্পি, অ্যাপোগ্যামি ও অ্যাপোস্পোরি',
      coreFact: 'নিষেক ছাড়াই ডিম্বাণু থেকে ভ্রূণ হলো পার্থেনোজেনেসিস; নিষেক ছাড়া বীজহীন ফল পার্থেনোকার্পি; ডিপ্লয়েড নিউসেলাস থেকে ভ্রূণ অ্যাপোস্পোরি',
      keyValue: 'হ্যাপ্লয়েড ডিম্বাণু ছাড়া ভ্রূণথলির সহকারী বা প্রতিপাদ কোষ থেকে ভ্রূণ তৈরি হলে তাকে অ্যাপোগ্যামি বলে',
      examTrap: 'কলা, আঙুর ও পেঁপের বীজহীন পার্থেনোকার্পিক ফল উৎপাদনে কৃত্রিমভাবে অক্সিন (IAA) ও জিবেরেলিন হরমোন স্প্রে করা হয়',
      example: 'আম ও লেবু বীজে নিষেকজ ভ্রূণের পাশাপাশি নিউসেলাস কোষ থেকে বহু-ভ্রূণতা (Polyembryony) দেখা যায়',
      diff: 'medical',
    },
    // Ch 11: Biotechnology
    {
      ch: 'bio1_ch11_biotech',
      cat: 'tissue_culture',
      topic: 'টিস্যু কালচারে এক্সপ্ল্যান্ট নির্বীজন, ক্যালাস ও মরফোজেনেসিস',
      coreFact: 'মাতৃ উদ্ভিদের রোগমুক্ত ভাজক টিস্যু বা অঙ্গে ৭০% ইথানল ও ০.১% HgCl₂/NaOCl জীবাণুমুক্ত করে MS মিডিয়ায় অসংগঠিত ক্যালাস তৈরি',
      keyValue: 'মুরাশিগি ও স্কুগ (MS, ১৯৬২) মিডিয়াম — এতে সুক্রোজ (২–৪%) কার্বন উৎস, ভিটামিন, অক্সিন-সাইটোকাইনিন ও ০.৬–০.৮% অ্যাগার থাকে',
      examTrap: 'ভাইরাস-আক্রান্ত গাছ (যেমন আলু বা স্ট্রবেরি) থেকে সম্পূর্ণ ভাইরাসমুক্ত চারা উৎপাদনের একমাত্র পথ হলো মেরিস্টেম কালচার (শীর্ষ ০.১–০.৫ মিমি)',
      example: 'হ্যাপ্লয়েড (n) এবং পরবর্তীতে সমজিনীয় (Homozygous) উদ্ভিদ পেতে পরাগধানী বা পোলেন কালচার (Anther culture) করা হয়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'tissue_culture',
      topic: 'প্রোটোপ্লাস্ট ফিউশন, সোমাটিক হাইব্রিড ও সাইব্রিড (Cybrid)',
      coreFact: 'সেলুলেজ ও পেকটিনেজ এনজাইম দিয়ে কোষপ্রাচীর গলিয়ে দুটি ভিন্ন প্রজাতির প্রোটোপ্লাস্ট PEG (পলিইথিলিন গ্লাইকল) দিয়ে মিলানো',
      keyValue: 'আলু (Solanum tuberosum) ও টমেটো (Lycopersicon) প্রোটোপ্লাস্ট ফিউশনে তৈরি হয় "পোম্যাটো" (Pomato)',
      examTrap: 'একটি সম্পূর্ণ কোষের নিউক্লিয়াস নষ্ট করে কেবল সাইটোপ্লাজমের (মাইটোকন্ড্রিয়া-ক্লোরোপ্লাস্ট) সাথে অন্য নিউক্লিয়াসের মিলনকে সাইব্রিড বলে',
      example: 'হয় না এমন দূরবর্তী প্রজাতির যৌন অসঙ্গতি অতিক্রম করে সাইটোপ্লাজমিক পুরুষ-বন্ধ্যাত্ব স্থানান্তরে সাইব্রিড ব্যবহৃত',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'rdna',
      topic: 'টাইপ-II রেস্ট্রিকশন এন্ডোনিউক্লিয়েজ (আণবিক কাঁচি) ও প্যালিনড্রোম',
      coreFact: 'ব্যাকটেরিয়া থেকে সংগৃহীত এনজাইম যা দ্বিসূত্রক DNA-র সুনির্দিষ্ট ৪–৮ বেসপেয়ার দীর্ঘ প্যালিনড্রোমিক সিকোয়েন্স চিনে উভয় সূত্র কেটে দেয়',
      keyValue: 'EcoRI (৫′-G↓AATTC-৩′) কাটে স্টিকি/কোহেসিভ এন্ড তৈরি করে; SmaI বা EcoRV ব্লান্ট (সমান) প্রান্ত কাটে',
      examTrap: 'নাথম, স্মিথ ও আরবার (১৯৭০–৭৮) রেস্ট্রিকশন এনজাইম আবিষ্কার করে নোবেল পান; EcoRI-তে "E"=Escherichia, "co"=coli, "R"=RY13 স্ট্রেইন, "I"=প্রথম এনজাইম',
      example: 'ব্যাকটেরিয়াল কোষ নিজস্ব DNA মিথাইলেশন (Modification enzyme) করে রেস্ট্রিকশন এনজাইমের হাত থেকে নিজেকে বাঁচায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'rdna',
      topic: 'প্লাজমিড ভেক্টর (pBR322) ও Ti প্লাজমিড (প্রাকৃতিক জেনেটিক ইঞ্জিনিয়ার)',
      coreFact: 'Ori (প্রতিলিপন উৎস), সিলেক্টেবল মার্কার (ampᴿ, tetᴿ) ও একক ক্লোনিং সাইট (MCS) যুক্ত ক্লোনিং বাহক প্লাজমিড',
      keyValue: 'Agrobacterium tumefaciens-এর Ti প্লাজমিডের T-DNA খণ্ড ব্যবহার করে দ্বিবীজপত্রী উদ্ভিদে ট্রান্সজেনিক জিন ঢোকানো হয়',
      examTrap: 'pBR322-তে রেস্ট্রিকশন সাইট BamHI-তে বিদেশি জিন বসালে টেট্রাসাইক্লিন প্রতিরোধী জিন নিষ্ক্রিয় (Insertional inactivation) হয়ে যায়',
      example: 'ধান-গম-ভুট্টার মতো একবীজপত্রীতে Agrobacterium কম কার্যকর বলে জিন গান (Biolistic gold/tungsten particles) ব্যবহৃত',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'rdna',
      topic: 'PCR (পলিমারেজ চেইন রিঅ্যাকশন) ও তাপ-স্থিতিশীল Taq পলিমারেজ',
      coreFact: 'থার্মাল সাইক্লারে ৩ ধাপে (ডিন্যাচুরেশন ৯৪°C, অ্যানিলিং ৫০–৬০°C, এক্সটেনশন ৭২°C) একটি নির্দিষ্ট DNA খণ্ডের কোটি কোটি কপি তৈরি',
      keyValue: 'ক্যারি মুলিস (১৯৮৩) আবিষ্কার করেন; প্রতি চক্রে DNA সংখ্যা ২ⁿ গুণে বাড়ে (৩০ চক্রে ~১০০ কোটি বা ২³⁰ কপি)',
      examTrap: 'Thermus aquaticus থেকে প্রাপ্ত Taq পলিমারেজ ৯৫°C তাপেও নষ্ট হয় না বলে প্রতিটি চক্রের পর নতুন এনজাইম যোগ করতে হয় না',
      example: 'রোগ নির্ণয় (COVID-19 RT-PCR), ফরেনসিক ও প্রাচীন জীবাশ্মের ক্ষুদ্র DNA বর্ধন',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'gmo',
      topic: 'গোল্ডেন রাইস (ভিটামিন-A সমৃদ্ধ ধান) ও বিটি-বেগুন (Bt Brinjal)',
      coreFact: 'ড্যাফোডিল/ভুট্টার PSY (ফাইটোন সিন্থেজ) ও Erwinia ব্যাকটেরিয়ার crtI জিন ধানে ঢুকিয়ে এন্ডোস্পার্মে β-ক্যারোটিন তৈরি',
      keyValue: 'Bacillus thuringiensis ব্যাকটেরিয়ার Cry1Ac জিন যুক্ত Bt-বেগুন বাংলাদেশের ডগা ও ফল ছিদ্রকারী পোকা প্রতিরোধী',
      examTrap: 'Cry প্রোটিন মানুষের অম্লীয় পাকস্থলিতে অকার্যকর কিন্তু কীটের ক্ষারীয় মধ্য-অন্ত্রে দ্রবীভূত হয়ে ছিদ্র তৈরি করে পোকা মারে',
      example: 'রিকম্বিন্যান্ট মানব ইনসুলিন (Humulin), গ্রোথ হরমোন ও পাটের জীবনরহস্য উন্মোচন (ড. মাকসুদুল আলম, ২০১০–২০১৩)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'gmo',
      topic: 'DNA ফিঙ্গারপ্রিন্টিং (VNTR / STR) ও সাউদার্ন ব্লটিং',
      coreFact: 'অ্যালেক জেফ্রিজ (১৯৮৪) আবিষ্কৃত ব্যক্তি-নির্দিষ্ট মিনি-স্যাটেলাইট VNTR বা STR পুনরাবৃত্তির জেল ইলেক্ট্রোফোরেসিস ও হাইব্রিডাইজেশন প্রোফাইলিং',
      keyValue: 'সাউদার্ন ব্লট (DNA), নর্দার্ন ব্লট (RNA) এবং ওয়েস্টার্ন ব্লট (প্রোটিন-অ্যান্টিবডি) পৃথকীকরণ কৌশল',
      examTrap: 'একজোড়া অভিন্ন যমজ (Monozygotic twins) ছাড়া পৃথিবীর কোনো দুই মানুষের DNA ফিঙ্গারপ্রিন্ট শতভাগ এক হয় না',
      example: 'পিতৃত্ব-মাতৃত্ব নির্ণয়, অপরাধী শনাক্তকরণ ও জিনোম ম্যাপিং',
      diff: 'medical',
    },
    // Ch 12: Ecology & Conservation
    {
      ch: 'bio1_ch12_environment',
      cat: 'ecology',
      topic: 'বাস্তুতন্ত্রের প্রোডাক্টিভিটি: GPP, NPP ও সেকেন্ডারি প্রোডাক্টিভিটি',
      coreFact: 'সালোকসংশ্লেষণে উৎপন্ন মোট জৈব পদার্থ হলো গ্রস প্রাইমারি প্রোডাক্টিভিটি (GPP); উদ্ভিদের নিজস্ব শ্বসন খরচ (R) বাদে সঞ্চিত অংশ NPP',
      keyValue: 'সূত্র: NPP = GPP − R; পৃথিবীর সর্বোচ্চ NPP পাওয়া যায় ক্রান্তীয় বৃষ্টিবন (Tropical rainforest) ও প্রবাল প্রাচীরে',
      examTrap: 'উন্মুক্ত মহাসাগরে আয়তন বড় হওয়ায় মোট উৎপাদন বেশি হলেও প্রতি একক ক্ষেত্রফলে NPP তুলনামূলক কম',
      example: 'প্রকৃত ভোজ্য জৈবভর যা তৃণভোজীরা (প্রাথমিক খাদক) গ্রহণ করতে পারে তা হলো NPP',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch12_environment',
      cat: 'ecology',
      topic: 'বাস্তুতান্ত্রিক পিরামিডের ব্যতিক্রম: সংখ্যা, জীবভর ও শক্তির পিরামিড',
      coreFact: 'শক্তির পিরামিড লিন্ডেম্যানের ১০% সূত্রানুযায়ী সর্বদা খাড়া; কিন্তু জলাশয়ে জীবভরের ও পরজীবী খাদ্যশৃঙ্খলে সংখ্যার পিরামিড উল্টানো হতে পারে',
      keyValue: 'একটি পুকুর বাস্তুতন্ত্রে ক্ষুদ্র ফাইটোপ্ল্যাংকটনের তাৎক্ষণিক জীবভর বড় মাছের চেয়ে কম হওয়ায় স্পিন্ডল/উল্টানো পিরামিড হয়',
      examTrap: 'যেকোনো বাস্তুতন্ত্রে শক্তির প্রবাহ সর্বদা একমুখী (সূর্য → উৎপাদক → খাদক → তাপ) কিন্তু পুষ্টি ও খনিজের প্রবাহ চক্রীয়',
      example: 'একটি বৃহৎ বটবৃক্ষ → শত শত পাখি → হাজারো পরজীবী উকুন = সংখ্যার উল্টানো পিরামিড',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch12_environment',
      cat: 'biome',
      topic: 'বাংলাদেশের বনজ ও জলাভূমি বায়োম: সুন্দরবন, শালবন ও পাহাড়ি বৃষ্টিবন',
      coreFact: 'সুন্দরবন হলো লবণাক্ত জোয়ার-ভাটা ম্যানগ্রোভ বন; মধুপুর-ভাওয়াল পর্ণমোচী (Deciduous) শালবন; সিলেট-চট্টগ্রাম চিরসবুজ বৃষ্টিবন',
      keyValue: 'টাঙ্গুয়ার হাওর (সুনামগঞ্জ) ও সুন্দরবন বাংলাদেশের আন্তর্জাতিকভাবে স্বীকৃত রামসার জলাভূমি (Ramsar wetlands)',
      examTrap: 'রাতারগুল বাংলাদেশের একমাত্র মিঠাপানির জলাবন (Freshwater swamp forest — করচ ও হিজল বৃক্ষ প্রধান)',
      example: 'সেন্টমার্টিন দ্বীপ (নারিকেল জিঞ্জিরা) বাংলাদেশের একমাত্র প্রবাল-সংশ্লিষ্ট সামুদ্রিক প্রতিবেশ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch12_environment',
      cat: 'conservation',
      topic: 'ইন-সিটু (In-situ) বনাম এক্স-সিটু (Ex-situ) জীববৈচিত্র্য সংরক্ষণ',
      coreFact: 'জীবকে তার নিজস্ব প্রাকৃতিক আবাসে সংরক্ষণ হলো ইন-সিটু; প্রাকৃতিক আবাসের বাইরে কৃত্রিম ব্যবস্থায় সংরক্ষণ হলো এক্স-সিটু',
      keyValue: 'ইন-সিটু: জাতীয় উদ্যান, বন্যপ্রাণী অভয়ারণ্য, ইকোপার্ক, বায়োস্ফিয়ার রিজার্ভ; এক্স-সিটু: বোটানিক্যাল গার্ডেন, চিড়িয়াখানা, জিন ব্যাংক ও ক্রায়োপ্রিজারভেশন',
      examTrap: 'তরল নাইট্রোজেনে (−১৯৬°C তাপমাত্রায়) বীজ, শুক্রাণু বা ভ্রূণ দীর্ঘকাল জীবিত রাখা হলো ক্রায়োপ্রিজারভেশন (এক্স-সিটু সংরক্ষণ)',
      example: 'ভাওয়াল ও লাউয়াছড়া জাতীয় উদ্যান ইন-সিটু এবং মিরপুর জাতীয় উদ্ভিদ উদ্যান এক্স-সিটু সংরক্ষণ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch12_environment',
      cat: 'conservation',
      topic: 'IUCN রেড ডাটা বুক ও জীববৈচিত্র্য বিপদাপন্নতা শ্রেণি',
      coreFact: 'বিলুপ্ত (EX), বন্য পরিবেশে বিলুপ্ত (EW), মহাবিপন্ন (CR), বিপন্ন (EN) ও সংকটাপন্ন (VU) প্রজাতির তালিকা প্রকাশকারী আন্তর্জাতিক সংস্থা',
      keyValue: 'সুন্দরবনের রয়েল বেঙ্গল টাইগার (EN/CR), ঘড়িয়াল (CR) ও তালিপাম (EW — প্রকৃতিতে বিলুপ্ত)',
      examTrap: 'বিশ্ব জীববৈচিত্র্যের সর্বোচ্চ প্রাচুর্যময় অঞ্চল যেখানে ব্যাপক স্থানিক (Endemic) প্রজাতি বিপন্ন অবস্থায় আছে তাকে বায়োডাইভার্সিটি হটস্পট (নরম্যান মায়ার্স) বলে',
      example: 'ইন্দো-বার্মা বায়োডাইভার্সিটি হটস্পটের সীমানায় বাংলাদেশের চট্টগ্রাম-সিলেট পাহাড়ি অঞ্চল অন্তর্ভুক্ত',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch10_reproduction',
      cat: 'pollination',
      topic: 'কৃত্রিম সংকরায়ন: ইমাস্কুলেশন (Emasculation) ও ব্যাগিং',
      coreFact: 'উভলিঙ্গ মাতৃফুলে পরাগধানী পরিপক্ব হওয়ার আগেই চিমটা দিয়ে পুংকেশর অপসারণ (ইমাস্কুলেশন) ও অবাঞ্ছিত পরাগ ঠেকাতে পলিথিন/কাগজের থলিতে ঢাকা (ব্যাগিং)',
      keyValue: 'একলিঙ্গ ফুলে (যেমন লাউ বা ভুট্টা) ইমাস্কুলেশনের প্রয়োজন হয় না, শুধু স্ত্রী ফুলের মুকুলে ব্যাগিং করাই যথেষ্ট',
      examTrap: 'উন্নত ফলনশীল ও রোগ-প্রতিরোধী F₁ হাইব্রিড বীজ (যেমন হাইব্রিড ধান) তৈরির প্রাথমিক ধাপ',
      example: 'মেন্ডেল তাঁর মটরশুঁটির পরীক্ষাগুলোতে ইমাস্কুলেশন ও কৃত্রিম ক্রস-পরাগায়ন পদ্ধতি ব্যবহার করেছিলেন',
      diff: 'board',
    },
    {
      ch: 'bio1_ch11_biotech',
      cat: 'rdna',
      topic: 'CRISPR-Cas9 জিন এডিটিং ও জিন থেরাপি (ADA-SCID)',
      coreFact: 'ব্যাকটেরিয়ার অভিযোজিত প্রতিরক্ষা ব্যবস্থা থেকে প্রাপ্ত গাইড-RNA পরিচালিত সুনির্দিষ্ট DNA কাটিং ও সম্পাদনা প্রযুক্তি',
      keyValue: 'জেনিফার ডৌডনা ও এমানুয়েল শার্পেন্টিয়ে CRISPR-Cas9 আবিষ্কারে ২০২০ সালে রসায়নে নোবেল পান',
      examTrap: 'প্রথম সফল মানব জিন থেরাপি ১৯৯০ সালে আশান্তি ডি সিলভা নামের এক শিশুর ADA (অ্যাডেনোসিন ডিঅ্যামাইনেজ) ঘাটতিজনিত SCID চিকিৎসায় করা হয়',
      example: 'সিকেল-সেল অ্যানিমিয়া ও বিটা-থ্যালাসেমিয়া নিরাময়ে CRISPR-Cas9-ভিত্তিক ক্লিনিক্যাল থেরাপি',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch12_environment',
      cat: 'biome',
      topic: 'অ্যালোথার্মাল, জৈব-বিবর্ধন (Biomagnification) ও ইউট্রোফিকেশন',
      coreFact: 'জলাশয়ে অতিরিক্ত নাইট্রেট-ফসফেট মিশে অ্যালগাল ব্লুম ও DO কমে মাছ মরা হলো ইউট্রোফিকেশন; খাদ্যশৃঙ্খলে DDT/পারদ ক্রমে বেড়ে যাওয়া হলো বায়োম্যাগনিফিকেশন',
      keyValue: 'জলের জৈবদূষণ পরিমাপের প্রধান সূচক BOD (Biochemical Oxygen Demand) — দূষিত পানিতে BOD খুব বেশি ও দ্রবীভূত অক্সিজেন (DO < 4 ppm) কম',
      examTrap: 'জাপানের মিনামাটা রোগ পারদ (মিথাইল মারকারি) দূষণ ও ইটাই-ইটাই রোগ ক্যাডমিয়াম দূষণের বায়োম্যাগনিফিকেশন ফল',
      example: 'DDT-এর জৈব-বিবর্ধনে শিকারী পাখির (ঈগল) ডিমের খোসা পাতলা হয়ে বংশহানি ঘটে',
      diff: 'medical',
    },
  ];

  // 20 deep entries × 6 angles = 120 MCQs
  entries.forEach((r, idx) => {
    const sameCat = entries.filter((x) => x.cat === r.cat && x.topic !== r.topic);
    const othersAll = entries.filter((x) => x.topic !== r.topic);
    const vl = r.ch === 'bio1_ch12_environment' ? 'photosynthesis' : 'mitosis_cell';
    const chLabel =
      r.ch === 'bio1_ch10_reproduction'
        ? 'অধ্যায় ১০ · উদ্ভিদ প্রজনন'
        : r.ch === 'bio1_ch11_biotech'
        ? 'অধ্যায় ১১ · জীবপ্রযুক্তি'
        : 'অধ্যায় ১২ · পরিবেশ ও সংরক্ষণ';

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: r.diff ?? 'medical',
        question: `প্রজনন, জীবপ্রযুক্তি বা পরিবেশবিজ্ঞানে "${r.coreFact}" — এটি কোন বিষয়টিকে নির্দেশ করে?`,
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
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${r.topic}"-এর মূল বৈজ্ঞানিক প্রক্রিয়া বা সংজ্ঞা কোনটি?`,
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
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${r.topic}" সম্পর্কিত নির্ভুল উপাদান, সূত্র বা প্রামাণিক মান কোনটি?`,
        correct: r.keyValue,
        distractors: pickDistinct(sameCat.map((x) => x.keyValue), othersAll.map((x) => x.keyValue), r.keyValue, idx + 4),
        explanation: `${r.topic}: ${r.keyValue}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `পরীক্ষার বিশেষ তথ্য: "${r.examTrap}" — নিচের কোন টপিকের সাথে যুক্ত?`,
        correct: r.topic,
        distractors: pickDistinct(sameCat.map((x) => x.topic), othersAll.map((x) => x.topic), r.topic, idx + 6),
        explanation: `${r.examTrap} — এটি ${r.topic}-এর অন্তর্ভুক্ত।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${r.topic}" প্রসঙ্গে মেডিকেল অ্যাডমিশনে কোন ব্যতিক্রম বা সিদ্ধান্তটি সত্য?`,
        correct: r.examTrap,
        distractors: pickDistinct(sameCat.map((x) => x.examTrap), othersAll.map((x) => x.examTrap), r.examTrap, idx + 8),
        explanation: `${r.topic}: ${r.examTrap}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${r.topic}"-এর বাস্তব উদাহরণ বা প্রয়োগ নিচের কোনটি?`,
        correct: r.example,
        distractors: pickDistinct(sameCat.map((x) => x.example), othersAll.map((x) => x.example), r.example, idx + 10),
        explanation: `${r.example} হলো ${r.topic}-এর যথার্থ উদাহরণ।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
  });

  // 2. Quantitative PCR Amplification & Embryo Sac / Ploidy Cross Drills (30 scenarios × 3 = 90 MCQs)
  [5, 8, 10, 12, 14, 15, 16, 18, 20, 22, 24, 25, 28, 30, 32].forEach((cycles, i) => {
    const copies = Math.pow(2, cycles);
    const fmt = (n: number) => toBnDigits(n.toLocaleString('en-US'));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch11_biotech',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: i % 2 === 0 ? 'medical' : 'dental',
        question: `PCR যন্ত্রে ১টি মাত্র লক্ষ্য দ্বিসূত্রক DNA অণু থেকে শুরু করে পরপর ${toBnDigits(cycles)}টি চক্র সম্পূর্ণ হলে তাত্ত্বিকভাবে কতটি DNA কপি তৈরি হবে?`,
        correct: `${fmt(copies)}টি DNA অণু (2^${toBnDigits(cycles)})`,
        distractors: [
          `${fmt(cycles * 2)}টি DNA অণু`,
          `${fmt(Math.pow(2, cycles - 1))}টি DNA অণু`,
          `${fmt(cycles * cycles)}টি DNA অণু`,
        ],
        explanation: `প্রতি PCR চক্রে DNA সংখ্যা দ্বিগুণ হয়; অতএব n = ${toBnDigits(cycles)} চক্রে 2^${toBnDigits(cycles)} = ${fmt(copies)}টি কপি পাওয়া যায়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১১ · PCR বর্ধন গণনা',
      })
    );
  });

  // 2B. Angiosperm Inter-specific Hybrid Crosses (Male 2n_m x Female 2n_f -> Embryo & Endosperm Ploidy!)
  const crosses = [
    { m2n: 14, f2n: 28, label: 'পুরুষ ডিপ্লয়েড (2n=14) ও স্ত্রী টেট্রাপ্লয়েড (4n=28)' },
    { m2n: 20, f2n: 40, label: 'পুরুষ ডিপ্লয়েড (2n=20) ও স্ত্রী টেট্রাপ্লয়েড (4n=40)' },
    { m2n: 24, f2n: 48, label: 'পুরুষ ডিপ্লয়েড (2n=24) ও স্ত্রী টেট্রাপ্লয়েড (4n=48)' },
    { m2n: 16, f2n: 32, label: 'পুরুষ ডিপ্লয়েড (2n=16) ও স্ত্রী টেট্রাপ্লয়েড (4n=32)' },
    { m2n: 18, f2n: 36, label: 'পুরুষ ডিপ্লয়েড (2n=18) ও স্ত্রী টেট্রাপ্লয়েড (4n=36)' },
    { m2n: 28, f2n: 14, label: 'পুরুষ টেট্রাপ্লয়েড (4n=28) ও স্ত্রী ডিপ্লয়েড (2n=14)' },
    { m2n: 40, f2n: 20, label: 'পুরুষ টেট্রাপ্লয়েড (4n=40) ও স্ত্রী ডিপ্লয়েড (2n=20)' },
    { m2n: 48, f2n: 24, label: 'পুরুষ টেট্রাপ্লয়েড (4n=48) ও স্ত্রী ডিপ্লয়েড (2n=24)' },
    { m2n: 32, f2n: 16, label: 'পুরুষ টেট্রাপ্লয়েড (4n=32) ও স্ত্রী ডিপ্লয়েড (2n=16)' },
    { m2n: 12, f2n: 24, label: 'পুরুষ ডিপ্লয়েড (2n=12) ও স্ত্রী টেট্রাপ্লয়েড (4n=24)' },
    { m2n: 22, f2n: 44, label: 'পুরুষ ডিপ্লয়েড (2n=22) ও স্ত্রী টেট্রাপ্লয়েড (4n=44)' },
    { m2n: 42, f2n: 14, label: 'পুরুষ হেক্সাপ্লয়েড (6n=42) ও স্ত্রী ডিপ্লয়েড (2n=14)' },
  ];

  crosses.forEach((cr, idx) => {
    const maleGamete = cr.m2n / 2;
    const femaleEgg = cr.f2n / 2;
    const femalePolarSum = cr.f2n; // 2 polar nuclei = 2 * (f2n/2)
    const embryo = maleGamete + femaleEgg;
    const endosperm = maleGamete + femalePolarSum;

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch10_reproduction',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `একটি আবৃতবীজী উদ্ভিদের ${cr.label} গাছের মধ্যে কৃত্রিম পরাগায়ন ও দ্বিনিষেক ঘটানো হলে, নতুন বীজের ভ্রূণ (Embryo) ও শস্য (Endosperm) কোষে ক্রোমোজোম সংখ্যা যথাক্রমে কত হবে?`,
        correct: `ভ্রূণ ${toBnDigits(embryo)}টি ও শস্য ${toBnDigits(endosperm)}টি`,
        distractors: [
          `ভ্রূণ ${toBnDigits(endosperm)}টি ও শস্য ${toBnDigits(embryo)}টি`,
          `ভ্রূণ ${toBnDigits(embryo)}টি ও শস্য ${toBnDigits(embryo * 1.5)}টি`,
          `ভ্রূণ ${toBnDigits(cr.m2n)}টি ও শস্য ${toBnDigits(cr.f2n)}টি`,
        ],
        explanation: `পুরুষের পরাগরেণু = ${toBnDigits(maleGamete)}; স্ত্রীর ডিম্বাণু = ${toBnDigits(femaleEgg)} এবং ২টি পোলার নিউক্লিয়াস = ${toBnDigits(femalePolarSum)}। তাই ভ্রূণ = ${toBnDigits(maleGamete)}+${toBnDigits(femaleEgg)} = ${toBnDigits(embryo)}, শস্য = ${toBnDigits(maleGamete)}+${toBnDigits(femalePolarSum)} = ${toBnDigits(endosperm)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০ · অসম-প্লয়েডি দ্বিনিষেক গণনা',
      })
    );
  });

  // 3. Lindemann 10% Ecological Energy Pyramid Quantitative Drills (12 × 2 = 24 MCQs)
  [10000, 20000, 50000, 100000, 250000, 400000, 500000, 1000000, 1500000, 2000000, 3000000, 5000000].forEach((sunPlant, idx) => {
    // Suppose producer captures sunPlant kJ (GPP or NPP at trophic level 1 = sunPlant)
    const t2 = sunPlant / 10;
    const t3 = sunPlant / 100;
    const t4 = sunPlant / 1000;
    const fmt = (v: number) => toBnDigits(v.toLocaleString('en-US'));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch12_environment',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'board',
        question: `লিন্ডেম্যানের ১০ শতাংশ শক্তির সূত্র অনুযায়ী একটি ঘাসফড়িং-ব্যাঙ-সাপ-বাজপাখি খাদ্যশৃঙ্খলে উৎপাদক ঘাসের স্তরে ${fmt(sunPlant)} kJ শক্তি সঞ্চিত থাকলে ৩য় ট্রফিক লেভেল (গৌণ খাদক ব্যাঙ) ও ৪র্থ ট্রফিক লেভেলে (সাপ) কত শক্তি পৌঁছাবে?`,
        correct: `ব্যাঙে ${fmt(t3)} kJ ও সাপে ${fmt(t4)} kJ`,
        distractors: [
          `ব্যাঙে ${fmt(t2)} kJ ও সাপে ${fmt(t3)} kJ`,
          `ব্যাঙে ${fmt(t4)} kJ ও সাপে ${fmt(t4 / 10)} kJ`,
          `ব্যাঙে ${fmt(sunPlant / 20)} kJ ও সাপে ${fmt(sunPlant / 200)} kJ`,
        ],
        explanation: `উৎপাদক (T₁) = ${fmt(sunPlant)} → তৃণভোজী (T₂) = ${fmt(t2)} → গৌণ খাদক (T₃) = ${fmt(t3)} kJ → তৃতীয় স্তর (T₄) = ${fmt(t4)} kJ।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১২ · ১০% শক্তি স্থানান্তর গণনা',
      })
    );
  });

  // 4. Plant Biotechnology Applications & Conservation Protected Areas Matrix (30 entries × 3 = 90 MCQs)
  const bioConservMatrix: Array<{ ch: Bio1Ch; name: string; role: string; loc: string }> = [
    { ch: 'bio1_ch11_biotech', name: 'ভেক্টরবিহীন সরাসরি জিন স্থানান্তর: ইলেকট্রোপোরেশন', role: 'উচ্চ-ভোল্টেজ বৈদ্যুতিক স্পন্দনে প্লাজমামেমব্রেনে ক্ষণস্থায়ী ছিদ্র তৈরি করে DNA প্রবেশ', loc: 'উদ্ভিদ প্রোটোপ্লাস্ট ও স্তন্যপায়ী কোষ' },
    { ch: 'bio1_ch11_biotech', name: 'মাইক্রোইনজেকশন (Microinjection)', role: 'অণুবীক্ষণ যন্ত্রের নিচে অতিসূক্ষ্ম কাঁচের সুঁচ দিয়ে সরাসরি নিউক্লিয়াসে DNA প্রবেশ করানো', loc: 'ট্রান্সজেনিক প্রাণী ভ্রূণ ও বড় কোষ' },
    { ch: 'bio1_ch11_biotech', name: 'জিন গান বা বায়োলিস্টিক (Biolistic) পদ্ধতি', role: 'স্বর্ণ বা টাংস্টেন ন্যানো-কণায় DNA মাখিয়ে উচ্চচাপে কোষপ্রাচীর ভেদ করে গুলি করা', loc: 'ধান, গম, ভুট্টার মতো একবীজপত্রী উদ্ভিদ' },
    { ch: 'bio1_ch11_biotech', name: 'হিমোফিলিয়া ফ্যাক্টর-IX ও tPA উৎপাদন (ফার্মিং)', role: 'ট্রান্সজেনিক ভেড়া ও ছাগলের দুধে মানব রক্ততঞ্চন ফ্যাক্টর ও প্লাজমিনোজেন অ্যাক্টিভেটর উৎপাদন', loc: 'মলিকিউলার ফার্মিং (রোজলিন ইনস্টিটিউট)' },
    { ch: 'bio1_ch11_biotech', name: 'ফ্ল্যাভর স্যাভর (Flavr Savr) ট্রান্সজেনিক টমেটো', role: 'অ্যান্টিসেন্স RNA দিয়ে পলিগ্যালাক্টুরোনেজ এনজাইম দমন করে ফল পচে যাওয়া বিলম্বিত করা', loc: 'বাণিজ্যিকভাবে অনুমোদিত প্রথম GM খাদ্য' },
    { ch: 'bio1_ch11_biotech', name: 'সুপারবাগ (Pseudomonas putida) — আনন্দ মোহন চক্রবর্তী', role: '৪টি ভিন্ন প্লাজমিডের জিন মিলিয়ে সমুদ্রে ছড়িয়ে পড়া অপরিশোধিত তেল (হাইড্রোকার্বন) পচনকারী ব্যাকটেরিয়া', loc: 'বায়োরিমিডিয়েশন ও পরিবেশ সুরক্ষা' },
    { ch: 'bio1_ch11_biotech', name: 'রিকম্বিন্যান্ট এরিথ্রোপয়েটিন (EPO) ও মনোক্লোনাল অ্যান্টিবডি', role: 'হাইব্রিডোমা প্রযুক্তি (মায়েলোমা + B-লিম্ফোসাইট) ও CHO কোষে ডায়ালাইসিস রোগীর রক্তাল্পতার ওষুধ তৈরি', loc: 'ক্যান্সার ও দীর্ঘস্থায়ী কিডনি রোগ চিকিৎসা' },
    { ch: 'bio1_ch11_biotech', name: 'ডলি ভেড়া ক্লোনিং (সোম্যাটিক সেল নিউক্লিয়ার ট্রান্সফার)', role: 'ইয়ান উইলমুট (১৯৯৬) প্রাপ্তবয়স্ক স্তনগ্রন্থি কোষের নিউক্লিয়াস নিউক্লিয়াসহীন ডিম্বাণুতে দিয়ে তৈরি করেন', loc: 'স্তন্যপায়ী প্রাণীর প্রথম ক্লোন' },
    { ch: 'bio1_ch12_environment', name: 'লাউয়াছড়া জাতীয় উদ্যান (মৌলভীবাজার)', role: 'চিরসবুজ বৃষ্টিবনে উল্লুক (Hoolock gibbon), চশমাপরা হনুমান ও শতবর্ষী সেগুন-আগর সংরক্ষণ', loc: 'সিলেট বিভাগ · ইন-সিটু সংরক্ষণ' },
    { ch: 'bio1_ch12_environment', name: 'রাতারগুল সোয়াম্প ফরেস্ট (গোয়াইনঘাট)', role: 'বর্ষায় জলমগ্ন মিঠাপানির করচ, হিজল ও মুর্তা সমৃদ্ধ জলাবন', loc: 'সিলেট · বিশেষ মিঠাপানির বন' },
    { ch: 'bio1_ch12_environment', name: 'হাকালুকি হাওর ও টাঙ্গুয়ার হাওর', role: 'শীতকালীন পরিযায়ী পাখি ও দেশি মাছের প্রাকৃতিক প্রজনন ও মাদার ফিশারিজ অভয়াশ্রম', loc: 'সুনামগঞ্জ ও মৌলভীবাজার (রামসার)' },
    { ch: 'bio1_ch12_environment', name: 'চুনতি ও ফাসিয়াখালী বন্যপ্রাণী অভয়ারণ্য', role: 'বিপন্ন এশীয় হাতি (Elephas maximus) ও গর্জন বনের প্রাকৃতিক করিডোর রক্ষা', loc: 'চট্টগ্রাম-কক্সবাজার অঞ্চল' },
    { ch: 'bio1_ch12_environment', name: 'মধুপুর ও ভাওয়াল জাতীয় উদ্যান', role: 'লাল মাটির গড় অঞ্চলে পর্ণমোচী শাল/গজারি বনাঞ্চল ও কুম্ভী-করই উদ্ভিদ', loc: 'টাঙ্গাইল ও গাজীপুর' },
    { ch: 'bio1_ch12_environment', name: 'নিঝুম দ্বীপ জাতীয় উদ্যান (হাতিয়া)', role: 'কৃত্রিম ও প্রাকৃতিক কেওড়া বনে চিত্রা হরিণ ও শীতে অতিথি পাখির নিরাপদ আশ্রয়', loc: 'নোয়াখালী · উপকূলীয় দ্বীপ' },
    { ch: 'bio1_ch12_environment', name: 'হালদা নদী মৎস্য প্রজনন ক্ষেত্র', role: 'রুই-কাতলা-মৃগেল-কালিবাউসের পৃথিবীর একমাত্র প্রাকৃতিক জোয়ার-ভাটাযুক্ত ডিম ছাড়ার নদী', loc: 'চট্টগ্রাম-খাগড়াছড়ি (বঙ্গবন্ধু মৎস্য হেরিটেজ)' },
    { ch: 'bio1_ch12_environment', name: 'বাংলাদেশ কৃষি গবেষণা ইনস্টিটিউট ও পাট জিন ব্যাংক', role: 'বিলুপ্তপ্রায় ও স্থানীয় হাজারো জাতের ধানের ও পাটের জার্মপ্লাজম শীতলীকৃত ব্যাংকে সংরক্ষণ', loc: 'গাজীপুর ও মানিক মিয়া অ্যাভিনিউ (BJRI/BRRI)' },
    { ch: 'bio1_ch10_reproduction', name: 'স্ব-অসঙ্গতি (Self-incompatibility) ও ডাইকোগ্যামি', role: 'একই ফুলের কার্যকর পরাগরেণু নিজ গর্ভমুণ্ডে অঙ্কুরিত হতে না পারার জিনগত প্রতিরোধ ব্যবস্থা', loc: 'সপুষ্পক উদ্ভিদে আন্তঃপ্রজনন রোধ' },
    { ch: 'bio1_ch10_reproduction', name: 'অটোফ্লাওয়ারিং/ইন্টিগুমেন্ট ভেদ: পোরোগ্যামি, চ্যালাজোগ্যামি ও মেসোগ্যামি', role: 'পরাগনালিকা ডিম্বকরন্ধ্রে (পোরোগ্যামি — অধিকাংশ), ডিম্বকমূলে (চ্যালাজোগ্যামি — ঝাউ) বা ত্বক ভেদ করে (মেসোগ্যামি — কুমড়া) প্রবেশ করে', loc: 'ডিম্বকে পরাগনালিকার প্রবেশপথ' },
  ];

  bioConservMatrix.forEach((bc, idx) => {
    const others = bioConservMatrix.filter((x) => x.name !== bc.name);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: bc.ch,
        visualLessonId: bc.ch === 'bio1_ch12_environment' ? 'photosynthesis' : 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'board',
        question: `বাংলাদেশ ও আধুনিক জীববিজ্ঞানে "${bc.role}" — এটি নিচের কোনটির সাথে সম্পর্কিত?`,
        correct: bc.name,
        distractors: pickDistinct([], others.map((x) => x.name), bc.name, idx + 1),
        explanation: `${bc.name} (${bc.loc}): ${bc.role}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০–১২ · প্রয়োগ ও সংরক্ষণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: bc.ch,
        visualLessonId: bc.ch === 'bio1_ch12_environment' ? 'photosynthesis' : 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${bc.name}"-এর মূল পদ্ধতি, কার্যকারিতা বা সংরক্ষণ-গুরুত্ব কোনটি?`,
        correct: bc.role,
        distractors: pickDistinct([], others.map((x) => x.role), bc.role, idx + 3),
        explanation: `${bc.name}: ${bc.role}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০–১২',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: bc.ch,
        visualLessonId: bc.ch === 'bio1_ch12_environment' ? 'photosynthesis' : 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${bc.name}" কোন ভৌগোলিক ক্ষেত্র, জীবগোষ্ঠী বা প্রয়োগক্ষেত্রের সাথে যুক্ত?`,
        correct: bc.loc,
        distractors: pickDistinct([], others.map((x) => x.loc), bc.loc, idx + 5),
        explanation: `${bc.name}-এর অবস্থান/প্রয়োগক্ষেত্র: ${bc.loc}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১০–১২',
      })
    );
  });

  return list;
}
