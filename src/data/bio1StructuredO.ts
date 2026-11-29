import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

type Bio1Ch = 'bio1_ch3_cell_chem' | 'bio1_ch4_microbe';

interface Bio1OEntry {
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

export function buildBio1StructuredO(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `bio1_so_${String(seq++).padStart(4, '0')}`;

  const entries: Bio1OEntry[] = [
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'মনোস্যাকারাইডের শ্রেণিবিভাগ: অ্যালডোজ বনাম কিটোজ ও এপিমার',
      coreFact: 'মুক্ত অ্যালডিহাইড (-CHO) গ্রুপযুক্ত শর্করা অ্যালডোজ ও কিটো (>C=O) গ্রুপযুক্ত শর্করা কিটোজ; একটি কাইরাল কার্বনে -OH বিন্যাসে ভিন্নতা হলো এপিমার',
      keyValue: 'গ্লুকোজ ও গ্যালাক্টোজ C₄ এপিমার; গ্লুকোজ ও ম্যানোজ C₂ এপিমার',
      examTrap: 'সকল মনোস্যাকারাইড (ট্রায়োজ গ্লিসার‍্যাল্ডিহাইড থেকে হেপ্টোজ পর্যন্ত) বিজারক শর্করা',
      example: 'রাইবোজ ও ডিঅক্সিরাইবোজ হলো ৫-কার্বন পেন্টোজ অ্যালডোজ শর্করা',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'α-D-গ্লুকোজ বনাম β-D-গ্লুকোজের অ্যানোমেরিক কার্বন বিন্যাস',
      coreFact: 'সাইক্লিক পাইরানোজ বলয়ে ১ নং কার্বনে (C₁) হাইড্রক্সিল (-OH) নিচের দিকে থাকলে α এবং উপরের দিকে থাকলে β অ্যানোমার',
      keyValue: 'α(1→4) বন্ধন দিয়ে সঞ্চয়ী স্টার্চ ও গ্লাইকোজেন এবং β(1→4) দিয়ে গাঠনিক সেলুলোজ তৈরি হয়',
      examTrap: 'মানুষের অ্যামাইলেজ এনজাইম কেবল α(1→4) বন্ধন ভাঙতে পারে, সেলুলোজের β(1→4) বন্ধন ভাঙতে পারে না',
      example: 'মল্টোজ = α-D-গ্লুকোজ + α-D-গ্লুকোজ; সেলোবায়োজ = β-D-গ্লুকোজ + β-D-গ্লুকোজ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'সুক্রোজ (টেবিল সুগার / আখ ও বিটের চিনি)',
      coreFact: 'α-D-গ্লুকোজের C₁ এবং β-D-ফ্রুক্টোজের C₂ কার্বন α,β-(1→2) গ্লাইকোসাইডিক বন্ধনে যুক্ত হয়ে গঠিত অ-বিজারক ডাইস্যাকারাইড',
      keyValue: 'সুক্রেজ বা ইনভার্টেজ এনজাইমে আর্দ্রবিশ্লেষিত হয়ে সমমোলার গ্লুকোজ ও ফ্রুক্টোজ (ইনভার্ট সুগার) দেয়',
      examTrap: 'মুক্ত অ্যালডিহাইড/কিটোন মূলক না থাকায় সুক্রোজ একমাত্র প্রধান অ-বিজারক ডাইস্যাকারাইড (বেনেডিক্ট পরীক্ষায় সাড়া দেয় না)',
      example: 'উদ্ভিদের ফ্লোয়েম নালিতে শর্করা পরিবহনের প্রধান রূপ হলো সুক্রোজ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'ল্যাকটোজ (দুগ্ধ শর্করা) ও মল্টোজ (মল্ট শর্করা)',
      coreFact: 'ল্যাকটোজ হলো β-D-গ্যালাক্টোজ ও β-D-গ্লুকোজের β(1→4) বন্ধনজাত ডাইস্যাকারাইড; মল্টোজ স্টার্চের আংশিক পরিপাকে গঠিত α(1→4) ডাইস্যাকারাইড',
      keyValue: 'ল্যাকটেজ এনজাইমের অভাবে দুধ হজম না হওয়াকে ল্যাকটোজ ইনটলারেন্স বলে',
      examTrap: 'উভয়েরই একটি মুক্ত অ্যানোমেরিক কার্বন থাকায় ল্যাকটোজ ও মল্টোজ উভয়েই বিজারক শর্করা',
      example: 'অঙ্কুরিত বার্লি বা যবের দানায় প্রচুর মল্টোজ পাওয়া যায়',
      diff: 'board',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'স্টার্চ (অ্যামাইলোজ ও অ্যামাইলোপেকটিন) বনাম গ্লাইকোজেন',
      coreFact: 'স্টার্চ উদ্ভিদের প্রধান সঞ্চিত শর্করা যার সরল শাখাহীন অংশ অ্যামাইলোজ (২০%) ও শাখান্বিত অংশ অ্যামাইলোপেকটিন (৮০%)',
      keyValue: 'অ্যামাইলোজ আয়োডিন দ্রবণে গাঢ় নীল রঙ দেয় ও গ্লাইকোজেন লালচে-বাদামি রঙ দেয়',
      examTrap: 'গ্লাইকোজেনের (প্রাণী ও ছত্রাকের সঞ্চয়ী শর্করা) শাখা প্রতি ৮–১২ গ্লুকোজ পরপর থাকায় অ্যামাইলোপেকটিনের চেয়ে বেশি ঘনশাখান্বিত',
      example: 'মানুষের যকৃতে (১০০–১২০ গ্রাম) ও কঙ্কাল পেশিতে গ্লাইকোজেন সঞ্চিত থাকে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'carb',
      topic: 'ইনুলিন, কাইটিন ও অ্যাগার (বিশেষ পলিস্যাকারাইড)',
      coreFact: 'ডাহলিয়ার কন্দে সঞ্চিত ফ্রুক্টোজের পলিমার ইনুলিন; ছত্রাক ও আর্থ্রোপোডায় NAG পলিমার কাইটিন; লোহিত শৈবালজাত অ্যাগার',
      keyValue: 'ইনুলিন কিডনির GFR (গ্লোমেরুলার ফিল্ট্রেশন রেট) নিখুঁত পরিমাপের গোল্ড স্ট্যান্ডার্ড মার্কার',
      examTrap: 'অ্যাগার-অ্যাগার হলো লোহিত শৈবাল (Gelidium, Gracilaria) থেকে প্রাপ্ত গ্যালাক্টোজজাত পলিস্যাকারাইড যা কালচার মিডিয়া জমাতে ব্যবহৃত হয়',
      example: 'মানবদেহে পরিপাক বা পুনঃশোষিত হয় না বলে কিডনি পরীক্ষায় ইনুলিন ক্লিয়ারেন্স ব্যবহৃত',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'protein',
      topic: 'অপরিহার্য বনাম অনাবশ্যক অ্যামিনো অ্যাসিড ও জুইটারআয়ন',
      coreFact: 'যেসব অ্যামিনো অ্যাসিড মানবদেহে সংশ্লেষিত হতে পারে না বলে খাদ্য থেকে গ্রহণ করা আবশ্যক (প্রাপ্তবয়স্কে ৮টি, শিশুতে ১০টি)',
      keyValue: 'লিউসিন, আইসোলিউসিন, লাইসিন, মিথিওনিন, ফিনাইলঅ্যালানিন, থ্রিওনিন, ট্রিপটোফ্যান, ভ্যালিন (+ শিশুতে আর্জিনিন ও হিস্টিডিন)',
      examTrap: 'আইসোইলেক্ট্রিক pH-এ অ্যামিনো অ্যাসিড -NH₃⁺ এবং -COO⁻ উভয় চার্জ বহনকারী জুইটারআয়ন (Zwitterion) রূপে থাকে',
      example: 'প্রাকৃতিকভাবে প্রোটিনে থাকা সর্বনিম্ন আণবিক ভরের ও আলোক-নিষ্ক্রিয় অ্যামিনো অ্যাসিড হলো গ্লাইসিন',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'protein',
      topic: 'প্রোটিনের চার মাত্রিক গাঠনিক স্তর (১°, ২°, ৩° ও ৪°)',
      coreFact: 'প্রাইমারিতে পেপটাইড বন্ধন, সেকেন্ডারিতে H-বন্ধন, টারশিয়ারিতে ডাইসালফাইড-হাইড্রোফোবিক ভাঁজ ও কোয়াটারনারিতে বহু-পলিপেপটাইড উপ-একক',
      keyValue: 'কোলাজেন ও কেরাটিন হলো তন্তুময় প্রোটিন; এনজাইম ও হিমোগ্লোবিন হলো গোলকাকার প্রোটিন',
      examTrap: 'হিমোগ্লোবিন ৪টি উপ-এককের (২α + ২β) কোয়াটারনারি গঠন; উচ্চ তাপে ডিন্যাচারেশনে ২°–৪° গঠন ভাঙলেও ১° পেপটাইড বন্ধন অটুট থাকে',
      example: 'দুটি সিস্টিন অ্যামিনো অ্যাসিডের -SH জারিত হয়ে ইনসুলিন ও অ্যান্টিবডিতে ডাইসালফাইড (S–S) সেতু গড়ে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'lipid',
      topic: 'সরল, যৌগিক ও উদ্ভূত লিপিড (সিম্পল, কম্পাউন্ড, ডেরাইভড)',
      coreFact: 'চর্বি-তেল-মোম (সরল এস্টার), ফসফোলিপিড-গ্লাইকোলিপিড-লিপোপ্রোটিন (যৌগিক) এবং স্টেরয়েড-টারপিন-ক্যারোটিনয়েড (উদ্ভূত লিপিড)',
      keyValue: '১ গ্রাম চর্বি সম্পূর্ণ জারণে ৯.৩ kcal শক্তি দেয়; ট্রাইগ্লিসারাইডে ১ গ্লিসারল + ৩ ফ্যাটি অ্যাসিড থাকে',
      examTrap: 'অপরিহার্য ফ্যাটি অ্যাসিড লিনোলিক ও লিনোলেনিক অ্যাসিড কোষঝিল্লির তরলতা ও প্রোস্টাগ্ল্যান্ডিন সংশ্লেষের উৎস',
      example: 'কোলেস্টেরল থেকে ভিটামিন-ডি, পিত্ত-লবণ এবং অ্যাড্রেনাল ও সেক্স হরমোন সংশ্লেষিত হয়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'enzyme',
      topic: 'লক-অ্যান্ড-কি (Fischer) বনাম ইন্ডুসড-ফিট (Koshland) মডেল',
      coreFact: 'ফিশারের মডেলে এনজাইমের সক্রিয় স্থল অনমনীয় তালার মতো; কোশল্যান্ডের মডেলে সাবস্ট্রেট বসলে সক্রিয় স্থলের আকৃতি নমনীয়ভাবে বদলায়',
      keyValue: 'এনজাইম বিক্রিয়ার সক্রিয়ণ শক্তি (Activation Energy) কমিয়ে বিক্রিয়ার গতি ১০⁶–১০¹² গুণ বাড়ায় কিন্তু ΔG বদলায় না',
      examTrap: 'রাইবোজাইম (২৩S rRNA, রাইবোনিউক্লিয়েজ-P) হলো প্রোটিনবিহীন ক্যাটালিটিক RNA এনজাইম',
      example: 'কার্বনিক অ্যানহাইড্রেজ প্রতি সেকেন্ডে প্রায় ৬ লক্ষ CO₂ অণু হাইড্রেট করে অন্যতম দ্রুত এনজাইম হিসেবে কাজ করে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'enzyme',
      topic: 'প্রতিযোগিতামূলক বনাম অ-প্রতিযোগিতামূলক ইনহিবিশন',
      coreFact: 'প্রতিযোগিতামূলক ইনহিবিটর সক্রিয় স্থলের জন্য প্রতিযোগিতা করে; অ-প্রতিযোগিতামূলক অন্য নিয়ন্ত্রক স্থানে যুক্ত হয়',
      keyValue: 'প্রতিযোগিতামূলক ইনহিবিশনে Km বাড়ে কিন্তু Vmax অপরিবর্তিত থাকে; অ-প্রতিযোগিতামূলকে Vmax কমে কিন্তু Km অপরিবর্তিত থাকে',
      examTrap: 'সালফা ড্রাগ PABA-র সাথে ও ম্যালোনেট সাকসিনিক অ্যাসিডের সাথে প্রতিযোগিতামূলক প্রতিবন্ধকতা সৃষ্টি করে',
      example: 'সায়ানাইড ও ভারী ধাতু (Hg²⁺, Pb²⁺) এনজাইমের -SH মূলকে বসে অ-প্রতিযোগিতামূলক বিষক্রিয়া ঘটায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'enzyme',
      topic: 'হলোএনজাইম, অ্যাপোএনজাইম, প্রস্থেটিক গ্রুপ ও কো-এনজাইম',
      coreFact: 'সম্পূর্ণ সক্রিয় কনজুগেটেড এনজাইম (হলোএনজাইম) = প্রোটিন অংশ (অ্যাপোএনজাইম) + অ-প্রোটিন অংশ (কো-ফ্যাক্টর)',
      keyValue: 'দৃঢ়ভাবে আবদ্ধ জৈব কো-ফ্যাক্টর হলো প্রস্থেটিক গ্রুপ (হিম, FAD); আলগাভাবে যুক্ত জৈব কো-ফ্যাক্টর কো-এনজাইম (NAD⁺, CoA)',
      examTrap: 'অধিকাংশ জৈব কো-এনজাইম পানিতে দ্রবণীয় বি-কমপ্লেক্স ভিটামিন (নিয়াসিন থেকে NAD⁺, রিবোফ্লাভিন থেকে FAD) থেকে আসে',
      example: 'হেক্সোকাইনেজ ও রুবিস্কো-তে Mg²⁺ এবং অ্যালকোহল ডিহাইড্রোজিনেজে Zn²⁺ ধাতব অ্যাক্টিভেটর',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'enzyme',
      topic: 'Michaelis–Menten ধ্রুবক (Km) ও এনজাইম আসক্তি সম্পর্ক',
      coreFact: 'সর্বোচ্চ বিক্রিয়া বেগের (Vmax) ঠিক অর্ধেক বেগ অর্জনের জন্য প্রয়োজনীয় সাবস্ট্রেটের ঘনত্বকে মাইকেলিস ধ্রুবক (Km) বলে',
      keyValue: 'Km-এর মান যত কম হবে, সাবস্ট্রেটের প্রতি এনজাইমের আসক্তি (Affinity) তত বেশি হবে',
      examTrap: 'যকৃতে গ্লুকোকাইনেজের Km বেশি (উচ্চ গ্লুকোজে কাজ করে), কিন্তু হেক্সোকাইনেজের Km কম (কম গ্লুকোজেই পূর্ণ বেগে কাজ করে)',
      example: 'এনজাইম ঘনত্ব বাড়ালে Vmax বাড়ে কিন্তু নির্দিষ্ট এনজাইম-সাবস্ট্রেট জোড়ার Km মান পরিবর্তন হয় না',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'enzyme',
      topic: 'জাইমোজেন বা প্রো-এনজাইম ও প্রোটিন-ভিত্তিক সক্রিয়ণ',
      coreFact: 'নিষ্ক্রিয় অবস্থায় ক্ষরিত এনজাইম পূর্বসূরী যাতে একটি পেপটাইড খণ্ড কেটে নির্দিষ্ট স্থানে গিয়ে কার্যকর হয়',
      keyValue: 'পেপসিনোজেন HCl দ্বারা পেপসিনে, ট্রিপসিনোজেন এন্টেরোকাইনেজ দ্বারা ট্রিপসিনে ও প্রোথ্রম্বিন থ্রম্বিনে পরিণত হয়',
      examTrap: 'অগ্ন্যাশয় কোষের নিজস্ব প্রোটিন আত্ম-পরিপাক থেকে বাঁচাতে পরিপাকীয় প্রোটিয়েজগুলো জাইমোজেন হিসেবে তৈরি হয়',
      example: 'তীব্র প্যানক্রিয়াটাইটিসে অগ্ন্যাশয়ের ভেতরেই অকালে ট্রিপসিন সক্রিয় হয়ে অঙ্গটির ক্ষতি করে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'protein',
      topic: 'জন্মগত বিপাকীয় ত্রুটি ও সিকেল-সেল অ্যানিমিয়া প্রোটিন মিউটেশন',
      coreFact: 'হিমোগ্লোবিনের বিটা-চেইনের ৬নং অবস্থানে গ্লুটামিক অ্যাসিডের পরিবর্তে ভ্যালিন বসায় RBC কাস্তে আকৃতির হয়ে যাওয়া',
      keyValue: 'mRNA-র মাত্র ১টি ক্ষারক পরিবর্তনের (GAG → GUG) ফলে ঘটা মিসসেন্স পয়েন্ট মিউটেশন',
      examTrap: 'হেটেরোজাইগাস (HbᴬHbˢ) বাহকরা P. falciparum ম্যালেরিয়ার বিরুদ্ধে প্রাকৃতিক সুরক্ষা (Heterozygote advantage) পায়',
      example: 'ফিনাইলকিটোনিউরিয়া রোগে ফিনাইলঅ্যালানিন হাইড্রোক্সিলেজ এনজাইমের অভাবে মানসিক প্রতিবন্ধিতা ঘটে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch3_cell_chem',
      cat: 'lipid',
      topic: 'প্লাজমামেমব্রেনের ফসফোলিপিড: লেসিথিন ও সেফালিন',
      coreFact: 'ফসফ্যাটিডিক অ্যাসিডের সাথে কোলিন যুক্ত হলে লেসিথিন এবং ইথানলঅ্যামিন যুক্ত হলে সেফালিন গঠিত হয়',
      keyValue: 'ফুসফুসের অ্যালভিওলার সারফ্যাক্ট্যান্টের প্রধান উপাদান হলো ডাইপালমিটয়েল লেসিথিন যা পৃষ্ঠটান কমায়',
      examTrap: 'অ্যাম্ফিপ্যাথিক ধর্মের কারণে পানিতে ফসফোলিপিড স্বতঃস্ফূর্তভাবে মাইসেল ও বাইলেয়ার গড়ে',
      example: 'স্নায়ুকোষের মায়েলিন আবরণে প্রচুর স্ফিংগোমায়েলিন ও সেরিব্রোসাইড গ্লাইকোলিপিড থাকে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'ভাইরাসের জীবীয় বনাম জড় বৈশিষ্ট্য ও লিপিড এনভেলপ',
      coreFact: 'নিজস্ব বিপাকতন্ত্র ও রাইবোজোম না থাকায় কেবল সজীব পোষকের ভেতরেই সংখ্যাবৃদ্ধি ঘটায়; বাইরে নিষ্ক্রিয় ভিরিয়ন ও কেলাসনযোগ্য',
      keyValue: 'স্ট্যানলি (১৯৩৫) প্রথম TMV ভাইরাসকে স্ফটিক বা কেলাসিত করে ১৯৪৬ সালে রসায়নে নোবেল পান',
      examTrap: 'লিপোপ্রোটিন এনভেলপযুক্ত ভাইরাস (HIV, ইনফ্লুয়েঞ্জা, করোনা) সাবান বা ইথারে সহজে নষ্ট হয়, নগ্ন ভাইরাস বেশি টেকসই',
      example: 'ইভানোভস্কি (১৮৯২) প্রথম ভাইরাস আবিষ্কার করেন ও বেইজেরিঙ্ক "Contagium vivum fluidum" বলেন',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'ভিরয়েড (Viroid), প্রিয়ন (Prion) ও ভিরিয়ন (Virion) প্রভেদ',
      coreFact: 'ভিরয়েড ক্যাপসিডবিহীন ক্ষুদ্র বৃত্তাকার নগ্ন RNA; প্রিয়ন নিউক্লিক অ্যাসিডবিহীন সংক্রামক প্রোটিন; ভিরিয়ন সম্পূর্ণ ভাইরাস কণা',
      keyValue: 'টি. ও. ডাইনার (১৯৭১) PSTVd ভিরয়েড ও স্ট্যানলি প্রুসিনার (১৯৮২) প্রিয়ন আবিষ্কার করেন',
      examTrap: 'ভিরয়েড কেবল উদ্ভিদেই রোগ সৃষ্টি করে, কিন্তু প্রিয়ন মানবদেহ ও প্রাণিতে কুরু, CJD ও ম্যাড কাউ (BSE) রোগ সৃষ্টি করে',
      example: 'আক্রান্ত প্রাণীর মস্তিষ্কে স্পঞ্জিফর্ম এনসেফালোপ্যাথি (ছিদ্রাল ধ্বংস) তৈরি করে প্রিয়ন',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'লাইটিক বনাম লাইসোজেনিক ব্যাকটেরিওফাজ চক্র',
      coreFact: 'লাইটিক চক্রে ফাজ পোষক কোষ ধ্বংস করে; লাইসোজেনিক চক্রে ফাজের DNA পোষক ক্রোমোজোমে প্রোফাজ হয়ে সুপ্ত থাকে',
      keyValue: 'T₂/T₄ ফাজ ভিরুলেন্ট লাইটিক চক্র চালায়; ল্যাম্বডা (λ) ফাজ টেম্পারেট হয়ে লাইসোজেনিক চক্র চালাতে পারে',
      examTrap: 'লাইসোজেনিক ব্যাকটেরিয়ার মাধ্যমে এক ব্যাকটেরিয়ার জিন অন্য ব্যাকটেরিয়ায় যাওয়াকে স্পেশালাইজড ট্রান্সডাকশন বলে',
      example: 'ডিপথেরিয়া টক্সিন জিন মূলত β-করিনোফাজের প্রোফাজ অবস্থায় ব্যাকটেরিয়ায় প্রদত্ত বৈশিষ্ট্য',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'ডেঙ্গু ভাইরাস (ফ্ল্যাভিভাইরাস), চিকুনগুনিয়া ও জিকা বাহক',
      coreFact: 'একসূত্রক পজিটিভ-সেন্স ssRNA ভাইরাস যা স্ত্রী Aedes aegypti ও Aedes albopictus মশার কামড়ে মানবদেহে রক্তস্রাবী জ্বর ঘটায়',
      keyValue: 'ডেঙ্গুর ৪টি সেরোটাইপ; রক্তে প্লাটিলেট ১,৫০,০০০/mm³-এর নিচে (গুরুতর ক্ষেত্রে ২০,০০০-এর নিচে) নেমে যায়',
      examTrap: 'ডেঙ্গুর প্লাজমা লিকেজ ঘটে হেমাটোক্রিট ≥২০% বেড়ে যায়; NSAID বা অ্যাসপিরিন সেবন রক্তপাত বাড়াতে পারে বলে নিষিদ্ধ',
      example: 'ব্রেকবোন ফিভার (Breakbone fever) ও অ্যান্টিবডি-নির্ভর এনহ্যান্সমেন্ট (ADE)',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'হেপাটাইটিস ভাইরাস (HAV, HBV, HCV, HDV, HEV) তুলনা',
      coreFact: 'হেপাটাইটিস-B একমাত্র আংশিক দ্বিসূত্রক dsDNA ভাইরাস যা রক্ত/দেহরসে ছড়ায়; HAV ও HEV দূষিত পানিতে ও HCV রক্তের মাধ্যমে ছড়ায়',
      keyValue: 'HDV একটি ত্রুটিপূর্ণ স্যাটেলাইট ভাইরাস যা কেবল HBV-এর উপস্থিতিতেই সংক্রমণ ঘটাতে পারে',
      examTrap: 'HEV (হেপাটাইটিস-E) গর্ভবতী নারীদের ক্ষেত্রে মারাত্মক লিভার ফেইলিউরের ঝুঁকি বাড়ায়; HBV-র কার্যকর রিকম্বিন্যান্ট ভ্যাকসিন আছে',
      example: 'HBsAg স্ক্রিনিং দ্বারা রক্ত পরিসঞ্চালনে হেপাটাইটিস-B শনাক্তকরণ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'virus',
      topic: 'ইন্টারফেরন (Interferon): প্রাকৃতিক অ্যান্টিভাইরাল প্রতিরক্ষা',
      coreFact: 'ভাইরাস-আক্রান্ত কোষ থেকে ক্ষরিত প্রজাতি-নির্দিষ্ট গ্লাইকোপ্রোটিন যা পাশের সুস্থ কোষে ভাইরাল প্রোটিন তৈরি বন্ধ করে',
      keyValue: 'আইজ্যাকস ও লিন্ডেনম্যান (১৯৫৭) আবিষ্কার করেন; ইন্টারফেরন α, β ও γ তিনটি প্রধান ধরন',
      examTrap: 'ইন্টারফেরন সরাসরি ভাইরাস কণাকে মারে না বরং প্রতিবেশী সুস্থ কোষকে অ্যান্টিভাইরাল এনজাইম তৈরিতে উদ্বুদ্ধ করে',
      example: 'হেপাটাইটিস-C ও কিছু ক্যান্সার চিকিৎসায় রিকম্বিন্যান্ট α-ইন্টারফেরন প্রয়োগ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'গ্রাম-পজিটিভ বনাম গ্রাম-নেগেটিভ ব্যাকটেরিয়ার কোষপ্রাচীর',
      coreFact: 'গ্রাম রঞ্জক পদ্ধতিতে ক্রিস্টাল ভায়োলেট-আয়োডিন ধরে রেখে বেগুনি বর্ণ হয় গ্রাম-পজিটিভ; লাল/গোলাপি হয় গ্রাম-নেগেটিভ',
      keyValue: 'গ্রাম-পজিটিভে পেপটাইডোগ্লাইক্যান পুরু (২০–৮০ nm, টিকোয়িক অ্যাসিডযুক্ত); গ্রাম-নেগেটিভে পাতলা (২–৭ nm) ও বাইরে LPS স্তর থাকে',
      examTrap: 'গ্রাম-নেগেটিভের LPS স্তরের লিপিড-A একটি শক্তিশালী এন্ডোটক্সিন যা জ্বর ও সেপটিক শক ঘটায়',
      example: 'গ্রাম-পজিটিভ: Staphylococcus, Bacillus; গ্রাম-নেগেটিভ: E. coli, Vibrio, Salmonella',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'ব্যাকটেরিয়ার জেনেটিক পুনর্বিন্যাস: কনজুগেশন, ট্রান্সফরমেশন ও ট্রান্সডাকশন',
      coreFact: 'পাইলাস দিয়ে সরাসরি DNA আদান-প্রদান (কনজুগেশন), মাধ্যম থেকে নগ্ন DNA গ্রহণ (ট্রান্সফরমেশন) ও ভাইরাসের মাধ্যমে স্থানান্তর (ট্রান্সডাকশন)',
      keyValue: 'গ্রিফিথ (১৯২৮) ট্রান্সফরমেশন; লেডারবার্গ-ট্যাটাম (১৯৪৬) কনজুগেশন; জিন্ডার-লেডারবার্গ (১৯৫২) ট্রান্সডাকশন আবিষ্কার করেন',
      examTrap: 'ব্যাকটেরিয়ায় যৌন জননের বদলে একমুখী জিন স্থানান্তর ঘটে এবং কোনো জাইগোট তৈরি হয় না',
      example: 'অ্যান্টিবায়োটিক প্রতিরোধী R-প্লাজমিড দ্রুত ছড়িয়ে পড়ার প্রধান পথ হলো কনজুগেশন',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'ভিব্রিও কলেরি (Vibrio cholerae) ও ধানের BLB-রোগজনক ব্যাকটেরিয়া',
      coreFact: 'কমা আকৃতির মনোট্রিকাস গ্রাম-নেগেটিভ ব্যাকটেরিয়া যা কলেরাজেন টক্সিনের মাধ্যমে ক্ষুদ্রান্ত্রে তীব্র চাল-ধোয়া পানির মতো ডায়রিয়া ঘটায়',
      keyValue: 'ধানের ব্যাকটেরিয়াল লিফ ব্লাইট (BLB) ঘটায় Xanthomonas oryzae pv. oryzae',
      examTrap: 'কলেরা টক্সিন অন্ত্রের কোষে cAMP বাড়িয়ে দিয়ে Cl⁻ ও পানি লুমেনে বের করে দেয়; ORS (খাওয়ার স্যালাইন) জীবন বাঁচায়',
      example: 'এক মেরুতে ১টি ফ্ল্যাজেলা (মনোট্রিকাস) বিশিষ্ট অলিভ-মসৃণ কলেরা জীবাণু',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'ব্যাকটেরিয়ার এন্ডোস্পোর ও পরিবেশগত টিকে থাকার ক্ষমতা',
      coreFact: 'প্রতিকূল পরিবেশে Bacillus ও Clostridium গণের কিছু গ্রাম-পজিটিভ ব্যাকটেরিয়ার ভেতরে গঠিত তাপ- ও রাসায়নিক-প্রতিরোধী সুপ্ত গঠন',
      keyValue: 'এন্ডোস্পোরের কর্টেক্সে ডাইপিকোলিনিক অ্যাসিড ও ক্যালসিয়াম (Ca-DPA) থাকায় ১০০°C ফুটন্ত পানিতেও মারা যায় না',
      examTrap: 'এন্ডোস্পোর ধ্বংস করতে অটোক্লেভে ১২১°C তাপমাত্রা ও ১৫ psi চাপে ১৫–২০ মিনিট স্টেরিলাইজেশন প্রয়োজন',
      example: 'Clostridium tetani (ধনুষ্টংকার) ও Bacillus anthracis-এর স্পোর মাটিতে বহু বছর সক্রিয় থাকে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'সায়ানোব্যাকটেরিয়া (নস্টক-অ্যানাবিনা): হেটারোসিস্ট ও মিথোজীবিতা',
      coreFact: 'প্রোক্যারিওটিক সালোকসংশ্লেষী জীবে অক্সিজেনমুক্ত পুরু প্রাচীরযুক্ত N₂-সংবন্ধনকারী বিশেষ কোষ হেটারোসিস্ট',
      keyValue: 'অক্সিজেন নাইট্রোজিনেজ এনজাইম নষ্ট করে বলে হেটারোসিস্টে PS-II ও অক্সিজেন মুক্তি অনুপস্থিত থাকে',
      examTrap: 'ধানে জৈব সার হিসেবে ব্যবহৃত Azolla পানা পাতার কোটরে Anabaena azollae মিথোজীবী হিসেবে বাস করে',
      example: 'ক্লোরোফিল-a ও ফাইকোসায়ানিন-ফাইকোএরিথ্রিন থাকায় অক্সিজেনিক সালোকসংশ্লেষ চালায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'bacteria',
      topic: 'রাইজোবিয়াম-লিগিউম নডিউল ও লেগহিমোগ্লোবিন অক্সিজেন স্ক্যাভেঞ্জার',
      coreFact: 'শিমজাতীয় উদ্ভিদের মূলের অর্বুদে Rhizobium ব্যাকটেরিয়া বায়ুমণ্ডলীয় N₂ কে অ্যামোনিয়ায় রূপান্তর করে',
      keyValue: 'রুট-নডিউল কেটে দেখলে গোলাপি দেখায় লেগহিমোগ্লোবিনের কারণে যা O₂ শুষে নিয়ে নাইট্রোজিনেজকে রক্ষা করে',
      examTrap: 'লেগহিমোগ্লোবিনের গ্লোবিন অংশ উদ্ভিদ এবং হিম অংশ Rhizobium ব্যাকটেরিয়া সংশ্লেষ করে',
      example: 'মসুর, ছোলা, শিম ও সয়াবিন চাষ করলে জমিতে নাইট্রোজেন উর্বরতা বৃদ্ধি পায়',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'malaria',
      topic: 'Plasmodium প্রজাতিসমূহ ও ম্যালেরিয়ার জ্বরের পুনরাবৃত্তি কাল',
      coreFact: 'P. vivax (বিনাইন টার্শিয়ান, ৪৮ ঘণ্টা), P. ovale (৪৮ ঘণ্টা), P. malariae (কোয়ার্টান, ৭২ ঘণ্টা) ও P. falciparum (ম্যালিগন্যান্ট টার্শিয়ান, ৩৬–৪৮ ঘণ্টা)',
      keyValue: 'সবচেয়ে মারাত্মক সেরিব্রাল ও ব্ল্যাকওয়াটার ফিভার ঘটায় P. falciparum',
      examTrap: 'P. vivax ও P. ovale যকৃত কোষে হিপনোজয়েট রূপে সুপ্ত থেকে বহু মাস পরেও রোগ পুনরায় ফেরত (Relapse) আনতে পারে',
      example: 'বাংলাদেশে পার্বত্য চট্টগ্রামের বনাঞ্চলে P. falciparum ও P. vivax প্রধান',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'malaria',
      topic: 'মানব যকৃতে হেপাটিক সাইজোগনি: প্রি-এরিথ্রোসাইটিক বনাম এক্সো-এরিথ্রোসাইটিক',
      coreFact: 'মশার লালা থেকে স্পোরোজয়েট যকৃত কোষে ঢুকে ক্রিপ্টোজয়েট ও পরে মেটাক্রিপ্টোজয়েট (ম্যাক্রো ও মাইক্রো) তৈরি করে',
      keyValue: 'ক্ষুদ্র মাইক্রো-মেটাক্রিপ্টোজয়েট রক্তের RBC আক্রমণ করে আর বড় ম্যাক্রো-মেটাক্রিপ্টোজয়েট নতুন যকৃত কোষে ঢোকে',
      examTrap: 'যকৃতে থাকাকালীন কোনো লোহিত কণিকা ভাঙে না ও হিমোজয়েন তৈরি হয় না বলে এই পর্যায়ে ম্যালেরিয়ার জ্বর ওঠে না',
      example: 'যকৃতের একটি সাইজন্ট থেকে প্রায় ১০,০০০–৪০,০০০ মেরোজয়েট তৈরি হতে পারে',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'malaria',
      topic: 'এরিথ্রোসাইটিক সাইজোগনি: সিগনেট রিং, সাফনার্স দানা ও হিমোজয়েন',
      coreFact: 'RBC-তে মেরোজয়েট ঢুকে গহ্বরসহ সিগনেট রিং গঠন করে এবং হিমোগ্লোবিনের গ্লোবিন খেয়ে বিষাক্ত হিমোজয়েন জমায়',
      keyValue: 'P. vivax আক্রান্ত RBC-র সাইটোপ্লাজমে লালচে-কমলা বিন্দু বা সাফনার্স ডটস (Schüffner’s dots) দেখা যায়',
      examTrap: 'RBC ফেটে মেরোজয়েটের সাথে হিমোজয়েন রক্তরসে মুক্ত হওয়ার সাথে সাথেই রোগীর কাঁপুনি দিয়ে তীব্র জ্বর (Paroxysm) আসে',
      example: 'রক্তের পাতলা ও পুরু স্মিয়ার (Giemsa stain) পরীক্ষায় সিগনেট রিং ও রোজেট দশা শনাক্তকরণ',
      diff: 'medical',
    },
    {
      ch: 'bio1_ch4_microbe',
      cat: 'malaria',
      topic: 'স্ত্রী Anopheles মশার দেহে স্পোরোগনি ও এক্সফ্ল্যাজেলেশন',
      coreFact: 'মশার ক্রপে ২৬°C-এর কম তাপমাত্রায় মাইক্রোগ্যামেটোসাইট থেকে ৪–৮টি চাবুকের মতো পুংগ্যামেট সৃষ্টির প্রক্রিয়া এক্সফ্ল্যাজেলেশন',
      keyValue: 'নিষেকের পর চলনক্ষম জাইগোট "উকিনেট" ক্রপের প্রাচীর ভেদ করে বাইরে উওসিস্ট গঠন করে, যা থেকে স্পোরোজয়েট জন্মে',
      examTrap: 'ম্যালেরিয়া পরজীবীর জীবনচক্রে কেবলমাত্র উকিনেট, জাইগোট ও উওসিস্টই ডিপ্লয়েড (2n) — বাকি সব দশাই হ্যাপ্লয়েড (n)',
      example: 'স্যার রোনাল্ড রস (১৮৯৭) মশার পাকস্থলির গায়ে উওসিস্ট আবিষ্কার করে ১৯০২ সালে নোবেল পান',
      diff: 'medical',
    },
  ];

  entries.forEach((r, idx) => {
    const sameCat = entries.filter((x) => x.cat === r.cat && x.topic !== r.topic);
    const othersAll = entries.filter((x) => x.topic !== r.topic);
    const vl = r.ch === 'bio1_ch3_cell_chem' ? 'photosynthesis' : 'mitosis_cell';
    const chLabel = r.ch === 'bio1_ch3_cell_chem' ? 'অধ্যায় ৩ · কোষ রসায়ন' : 'অধ্যায় ৪ · অণুজীব';

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: r.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: r.diff ?? 'medical',
        question: `জৈবরসায়ন বা অণুজীববিজ্ঞানে "${r.coreFact}" — এটি কোনটির মূল পরিচয়?`,
        correct: r.topic,
        distractors: pickDistinct(sameCat.map((x) => x.topic), othersAll.map((x) => x.topic), r.topic, idx + 1),
        explanation: `${r.topic}: ${r.coreFact}। (${r.keyValue})`,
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
        question: `"${r.topic}" প্রসঙ্গে সঠিক মৌলিক ধারণা কোনটি?`,
        correct: r.coreFact,
        distractors: pickDistinct(sameCat.map((x) => x.coreFact), othersAll.map((x) => x.coreFact), r.coreFact, idx + 2),
        explanation: `${r.topic}-এর সঠিক সংজ্ঞা ও তথ্য: ${r.coreFact}।`,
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
        question: `"${r.topic}"-এর জন্য নির্দিষ্ট পরিমাণগত, রাসায়নিক বা প্রামাণিক তথ্য কোনটি?`,
        correct: r.keyValue,
        distractors: pickDistinct(sameCat.map((x) => x.keyValue), othersAll.map((x) => x.keyValue), r.keyValue, idx + 4),
        explanation: `${r.topic}-এর গুরুত্বপূর্ণ পরিমাপ/রাসায়নিক তথ্য: ${r.keyValue}।`,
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
        question: `অ্যাডমিশন ব্যতিক্রম ও ক্লিনিক্যাল ক্লু: "${r.examTrap}" — নিচের কোন বিষয়ের সাথে প্রাসঙ্গিক?`,
        correct: r.topic,
        distractors: pickDistinct(sameCat.map((x) => x.topic), othersAll.map((x) => x.topic), r.topic, idx + 6),
        explanation: `${r.examTrap} — এটি ${r.topic} অধ্যায়ের গুরুত্বপূর্ণ অংশ।`,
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
        question: `"${r.topic}" বিষয়ে পরীক্ষার হলে সবচেয়ে বেশি কাজে আসে এমন বিশেষ তথ্য বা ব্যতিক্রম কোনটি?`,
        correct: r.examTrap,
        distractors: pickDistinct(sameCat.map((x) => x.examTrap), othersAll.map((x) => x.examTrap), r.examTrap, idx + 8),
        explanation: `${r.topic}-এর মূল ব্যতিক্রম/ক্লিনিক্যাল নোট: ${r.examTrap}।`,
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
        question: `"${r.topic}"-এর বাস্তব জৈবিক বা ক্লিনিক্যাল উদাহরণ নিচের কোনটি?`,
        correct: r.example,
        distractors: pickDistinct(sameCat.map((x) => x.example), othersAll.map((x) => x.example), r.example, idx + 10),
        explanation: `${r.example} হলো ${r.topic}-এর যথার্থ উদাহরণ।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${chLabel}`,
      })
    );
  });

  // 2A. Bacterial Growth Doubling Time & Generation Calculation (16 × 2 = 32 MCQs)
  const bacGrowth = [
    { name: 'E. coli', n0: 1, gTime: 20, hrs: 3 },
    { name: 'Vibrio cholerae', n0: 2, gTime: 20, hrs: 2 },
    { name: 'Salmonella typhi', n0: 5, gTime: 30, hrs: 3 },
    { name: 'Staphylococcus aureus', n0: 10, gTime: 30, hrs: 4 },
    { name: 'Bacillus subtilis', n0: 1, gTime: 15, hrs: 2 },
    { name: 'Pseudomonas', n0: 4, gTime: 30, hrs: 2.5 },
    { name: 'Lactobacillus', n0: 8, gTime: 40, hrs: 4 },
    { name: 'Streptococcus', n0: 1, gTime: 30, hrs: 5 },
    { name: 'Clostridium', n0: 2, gTime: 45, hrs: 3 },
    { name: 'Rhizobium', n0: 10, gTime: 60, hrs: 6 },
    { name: 'Azotobacter', n0: 1, gTime: 60, hrs: 8 },
    { name: 'Xanthomonas', n0: 3, gTime: 30, hrs: 3 },
    { name: 'Klebsiella', n0: 1, gTime: 20, hrs: 4 },
    { name: 'Shigella', n0: 5, gTime: 20, hrs: 2 },
    { name: 'Mycobacterium tuberculosis', n0: 1, gTime: 720, hrs: 72 },
    { name: 'Treponema pallidum', n0: 2, gTime: 1800, hrs: 120 },
  ];

  bacGrowth.forEach((bg, idx) => {
    const mins = bg.hrs * 60;
    const gens = Math.round(mins / bg.gTime);
    const totalCells = bg.n0 * Math.pow(2, gens);
    const fmt = (v: number) => toBnDigits(v.toLocaleString('en-US'));

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `ল্যাবরেটরি কালচারে ${bg.name}-এর গড় প্রজন্মকাল ${toBnDigits(bg.gTime)} মিনিট হলে শুরুতে ${fmt(bg.n0)}টি কোষ থেকে ${toBnDigits(bg.hrs)} ঘণ্টা পর মোট প্রজন্ম ও ব্যাকটেরিয়ার সংখ্যা কত হবে?`,
        correct: `${toBnDigits(gens)} প্রজন্ম ও ${fmt(totalCells)}টি কোষ`,
        distractors: [
          `${toBnDigits(gens)} প্রজন্ম ও ${fmt(bg.n0 * 2 * gens)}টি কোষ`,
          `${toBnDigits(gens + 1)} প্রজন্ম ও ${fmt(bg.n0 * Math.pow(2, gens + 1))}টি কোষ`,
          `${toBnDigits(gens - 1)} প্রজন্ম ও ${fmt(bg.n0 * Math.pow(2, Math.max(1, gens - 1)))}টি কোষ`,
        ],
        explanation: `সময় = ${toBnDigits(mins)} মিনিট। প্রজন্ম n = ${toBnDigits(gens)}। মোট কোষ = ${fmt(bg.n0)} × 2^${toBnDigits(gens)} = ${fmt(totalCells)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ব্যাকটেরিয়ার লগারিদমিক বৃদ্ধি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `${fmt(bg.n0)}টি ${bg.name} কোষ প্রতি ${toBnDigits(bg.gTime)} মিনিটে দ্বি-বিভাজিত হয়ে ${fmt(totalCells)}টি কোষে উন্নীত হতে মোট কত সময় প্রয়োজন?`,
        correct: `${toBnDigits(bg.hrs)} ঘণ্টা (${toBnDigits(mins)} মিনিট)`,
        distractors: [
          `${toBnDigits(bg.hrs * 2)} ঘণ্টা`,
          `${toBnDigits(Number((bg.hrs / 2).toFixed(1)))} ঘণ্টা`,
          `${toBnDigits(bg.hrs + 2)} ঘণ্টা`,
          `${toBnDigits(bg.hrs + 3)} ঘণ্টা`,
          `${toBnDigits(bg.hrs + 5)} ঘণ্টা`,
        ],
        explanation: `${fmt(totalCells)} / ${fmt(bg.n0)} = 2^${toBnDigits(gens)}, অর্থাৎ ${toBnDigits(gens)} প্রজন্ম = ${toBnDigits(bg.hrs)} ঘণ্টা।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · প্রজন্মকাল নির্ণয়',
      })
    );
  });

  // 2B. Polysaccharide Glucose Condensation Molecular Weight & Bond Drills (20 × 2 = 40 MCQs)
  [10, 12, 15, 20, 24, 25, 30, 36, 40, 50, 60, 75, 80, 100, 120, 150, 200, 250, 300, 500].forEach((nGlu, idx) => {
    const polyMw = nGlu * 180 - (nGlu - 1) * 18;
    const glycoBonds = nGlu - 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `${toBnDigits(nGlu)} অণু গ্লুকোজ (ভর ১৮০) গ্লাইকোসাইডিক বন্ধনে যুক্ত হয়ে ১টি সরল অ্যামাইলোজ অণু গঠন করলে পলিমারটির আণবিক ভর কত হবে?`,
        correct: `${toBnDigits(polyMw)} ডাল্টন`,
        distractors: [`${toBnDigits(nGlu * 180)} ডাল্টন`, `${toBnDigits(nGlu * 180 - nGlu * 18)} ডাল্টন`, `${toBnDigits(polyMw + 180)} ডাল্টন`],
        explanation: `${toBnDigits(glycoBonds)} অণু পানি (ভর ১৮) অপসারিত হয়: (${toBnDigits(nGlu)}×১৮০) − (${toBnDigits(glycoBonds)}×১৮) = ${toBnDigits(polyMw)}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পলিস্যাকারাইড ঘনীভবন গণনা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `${toBnDigits(nGlu)}টি α-D-গ্লুকোজযুক্ত শাখাহীন শর্করা শিকলকে সম্পূর্ণ আর্দ্রবিশ্লেষণ করতে কত অণু পানি ও কয়টি গ্লাইকোসাইডিক বন্ধন ভাঙতে হবে?`,
        correct: `${toBnDigits(glycoBonds)} অণু পানি ও ${toBnDigits(glycoBonds)}টি বন্ধন`,
        distractors: [`${toBnDigits(nGlu)} অণু পানি ও ${toBnDigits(nGlu)}টি বন্ধন`, `${toBnDigits(nGlu + 1)} অণু পানি ও ${toBnDigits(glycoBonds)}টি বন্ধন`, `${toBnDigits(glycoBonds)} অণু পানি ও ${toBnDigits(nGlu)}টি বন্ধন`],
        explanation: `nটি মনোমারে (n−১)টি বন্ধন ভাঙতে ${toBnDigits(glycoBonds)} অণু H₂O লাগে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · গ্লাইকোসাইডিক আর্দ্রবিশ্লেষণ',
      })
    );
  });

  // 2C. Human Viral & Bacterial Diseases Complete Clinical Matrix (30 × 4 = 120 MCQs)
  const clinicalMicrobes = [
    { disease: 'টাইফয়েড জ্বর', pathogen: 'Salmonella enterica serovar Typhi', type: 'গ্রাম-নেগেটিভ দণ্ডাকার ব্যাকটেরিয়া', test: 'উইডাল (Widal) টেস্ট ও রক্ত কালচার' },
    { disease: 'যক্ষ্মা (Tuberculosis)', pathogen: 'Mycobacterium tuberculosis', type: 'অ্যাসিড-ফাস্ট দণ্ডাকার ব্যাকটেরিয়া', test: 'মঁতু (Mantoux) স্কিন টেস্ট ও কফ AFB/GeneXpert' },
    { disease: 'ধনুষ্টংকার (Tetanus)', pathogen: 'Clostridium tetani', type: 'বাধ্যতামূলক অবাত স্পোর-গঠনকারী গ্রাম-পজিটিভ ব্যাকটেরিয়া', test: 'ক্লিনিক্যাল লক-জ (Trismus) ও ওপিস্থোটোনাস লক্ষণ' },
    { disease: 'সিফিলিস (Syphilis)', pathogen: 'Treponema pallidum', type: 'সর্পিলাকার স্পাইরোকিট ব্যাকটেরিয়া', test: 'VDRL ও TPHA সেরোলজিক্যাল পরীক্ষা' },
    { disease: 'গনোরিয়া', pathogen: 'Neisseria gonorrhoeae', type: 'গ্রাম-নেগেটিভ ডিপ্লোকক্কাস (শিমের বীজাকৃতি)', test: 'মূত্রনালি/সার্ভিক্যাল রসের গ্রাম-রঞ্জক ও PCR' },
    { disease: 'কুষ্ঠরোগ (Leprosy)', pathogen: 'Mycobacterium leprae', type: 'অন্তঃকোষীয় অ্যাসিড-ফাস্ট ব্যাকটেরিয়া', test: 'স্লিট-স্কিন স্মিয়ার ও স্নায়ু পুরুত্ব পরীক্ষা' },
    { disease: 'ডিপথেরিয়া', pathogen: 'Corynebacterium diphtheriae', type: 'গদাকৃতির অ্যাট্রিকাস গ্রাম-পজিটিভ ব্যাকটেরিয়া', test: 'গলায় ধূসর সিউডোমেমব্রেন ও শিক (Schick) পরীক্ষা' },
    { disease: 'হুপিং কাশি (Pertussis)', pathogen: 'Bordetella pertussis', type: 'গ্রাম-নেগেটিভ ক্ষুদ্র কক্কোব্যাসিলাস', test: 'ন্যাসোফ্যারিঞ্জিয়াল কালচার ও পারক্সিজমাল কাশি' },
    { disease: 'প্লেগ (Black Death)', pathogen: 'Yersinia pestis', type: 'বাইপোলার স্টেইনিং গ্রাম-নেগেটিভ ব্যাকটেরিয়া', test: 'লসিকা গ্রন্থি ফোলা (Bubo) ও ওয়েসন স্টেইন' },
    { disease: 'অ্যানথ্রাক্স (তড়কা)', pathogen: 'Bacillus anthracis', type: 'ক্যাপসুল ও স্পোরযুক্ত বৃহৎ গ্রাম-পজিটিভ রড', test: 'চর্মের কালো এস্কার ও অ্যাসকোলি পরীক্ষা' },
    { disease: 'বোটুলিজম (খাদ্য বিষক্রিয়া)', pathogen: 'Clostridium botulinum', type: 'বাধ্যতামূলক অবাত গ্রাম-পজিটিভ এক্সোটক্সিনবাহী', test: 'মাংসপেশির শিথিল পক্ষাঘাত ও টক্সিন বায়োঅ্যাসে' },
    { disease: 'ব্যাসিলারি ডিসেন্ট্রি', pathogen: 'Shigella dysenteriae', type: 'অচলনক্ষম গ্রাম-নেগেটিভ দণ্ডাকার ব্যাকটেরিয়া', test: 'মলে রক্ত-শ্লেষ্মা ও কালচার (MacConkey agar)' },
    { disease: 'পেপটিক আলসার ও গ্যাস্ট্রিক ক্যান্সার ঝুঁকি', pathogen: 'Helicobacter pylori', type: 'ইউরিয়েজ-পজিটিভ সর্পিলাকার গ্রাম-নেগেটিভ ব্যাকটেরিয়া', test: 'ইউরিয়া ব্রেথ টেস্ট ও এন্ডোস্কোপিক বায়োপসি' },
    { disease: 'পোলিওমাইলাইটিস', pathogen: 'পোলিও ভাইরাস (Enterovirus)', type: 'নগ্ন +ssRNA পিকর্নাভাইরাস', test: 'মল বা গলার সোয়াব ভাইরাল কালচার ও PCR' },
    { disease: 'জলাতঙ্ক (Rabies / Hydrophobia)', pathogen: 'লিসাভাইরাস (Lyssavirus)', type: 'বুলেট-আকৃতির নেগেটিভ-সেন্স ssRNA র‍্যাবডোভাইরাস', test: 'মস্তিষ্কের হিপ্পোক্যাম্পাসে "নেগ্রি বডি" (Negri bodies)' },
    { disease: 'হাম (Measles / Rubeola)', pathogen: 'মরবিলিভাইরাস (Paramyxovirus)', type: 'এনভেলপযুক্ত -ssRNA ভাইরাস', test: 'গালের ভেতরে সাদা-নীল "কপলিক স্পট" (Koplik spots)' },
    { disease: 'মাম্পস (গালফোলা)', pathogen: 'প্যারামিক্সোভাইরাস', type: 'একসূত্রক -ssRNA ভাইরাস', test: 'প্যারোটিড লালাগ্রন্থি ফোলা ও অ্যামাইলেজ বৃদ্ধি' },
    { disease: 'রুবেলা (জার্মান হাম)', pathogen: 'টোগাভাইরাস / রুবিভাইরাস', type: 'এনভেলপযুক্ত +ssRNA ভাইরাস', test: 'IgM অ্যান্টিবডি পরীক্ষা ও কনজেনিটাল সিনড্রোম' },
    { disease: 'জলবসন্ত (Chickenpox) ও শিংগলস', pathogen: 'ভ্যারিসেলা-জোস্টার ভাইরাস (VZV)', type: 'ডাবল-স্ট্র্যান্ডেড dsDNA হার্পিসভাইরাস', test: 'ডিউ-ড্রপ র‍্যাশ ও ডার্মাটমাল ভেসিকল' },
    { disease: 'ইনফ্লুয়েঞ্জা (ফ্লু)', pathogen: 'অর্থোমিক্সোভাইরাস (H1N1/H3N2)', type: '৮-খণ্ডিত -ssRNA ভাইরাস (HA ও NA স্পাইক)', test: 'নাসারন্ধ্রের র‍্যাপিড অ্যান্টিজেন ও RT-PCR' },
    { disease: 'পীতজ্বর (Yellow Fever)', pathogen: 'ফ্ল্যাভিভাইরাস (Arbovirus)', type: 'ssRNA মশাবাহিত ভাইরাস', test: 'জন্ডিস, কালো বমি ও লিভার বায়োপসি' },
    { disease: 'নিপাহ ভাইরাস এনসেফালাইটিস', pathogen: 'হেনিপাভাইরাস (Paramyxoviridae)', type: 'এনভেলপযুক্ত বাদুড়বাহিত -ssRNA ভাইরাস', test: 'ELISA ও CSF/গলার সোয়াব RT-PCR' },
    { disease: 'জরায়ুমুখ ক্যান্সার', pathogen: 'হিউম্যান প্যাপিলোমা ভাইরাস (HPV-16, 18)', type: 'নগ্ন বৃত্তাকার dsDNA ভাইরাস', test: 'প্যাপ স্মিয়ার (Pap smear) ও VIA পরীক্ষা' },
    { disease: 'দাদ / রিংওয়ার্ম (Tinea)', pathogen: 'Trichophyton ও Microsporum', type: 'কেরাটিন-ভোজী ডার্মাটোফাইট ছত্রাক', test: 'ত্বকের আঁশ ১০% KOH মাউন্টে হাইফা দেখা' },
    { disease: 'অ্যামিবিক আমাশয়', pathogen: 'Entamoeba histolytica', type: 'সিউডোপোডিয়াযুক্ত পরজীবী প্রোটোজোয়া', test: 'মলে ৪-নিউক্লিয়াসযুক্ত সিস্ট বা RBC-ভোজী ট্রফোজয়েট' },
    { disease: 'কালাজ্বর (Visceral Leishmaniasis)', pathogen: 'Leishmania donovani', type: 'ফ্ল্যাজেলাযুক্ত বেলেমাছি-বাহিত প্রোটোজোয়া', test: 'rK39 স্ট্রিপ টেস্ট ও অস্থিমজ্জায় LD বডি' },
    { disease: 'গোদ রোগ (ফাইলেরিয়াসিস)', pathogen: 'Wuchereria bancrofti', type: 'লসিকানালি অবরোধকারী নেমাটোড কৃমি', test: 'রাত্রিকালীন রক্তের স্মিয়ারে মাইক্রোফাইলেরিয়া' },
    { disease: 'হাসপাতালের MRSA সংক্রমণ', pathogen: 'Staphylococcus aureus (মেথিসিলিন-রোধী)', type: 'আঙুরের থোকার মতো গ্রাম-পজিটিভ কক্কাই', test: 'সেফোক্সিটিন ডিস্ক টেস্ট ও mecA জিন PCR' },
    { disease: 'স্ক্রাব টাইফাস (Scrub Typhus)', pathogen: 'Orientia tsutsugamushi', type: 'অন্তঃকোষীয় রিকেটসিয়া ব্যাকটেরিয়া', test: 'Weil-Felix পরীক্ষা ও ত্বকের এস্কার ক্ষত' },
    { disease: 'সাধারণ সর্দি (Common Cold)', pathogen: 'রাইনোভাইরাস (Picornaviridae)', type: 'অ্যাসিড-সংবেদনশীল ক্ষুদ্র +ssRNA ভাইরাস', test: 'নাক বন্ধ, হাঁচি ও আপার রেসপিরেটরি লক্ষণ' },
  ];

  clinicalMicrobes.forEach((cm, idx) => {
    const others = clinicalMicrobes.filter((x) => x.disease !== cm.disease);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `সংক্রামক রোগ "${cm.disease}"-এর জন্য দায়ী নির্দিষ্ট জীবাণু কোনটি?`,
        correct: cm.pathogen,
        distractors: pickDistinct([], others.map((x) => x.pathogen), cm.pathogen, idx + 1),
        explanation: `${cm.disease} রোগের জীবাণু হলো ${cm.pathogen} (${cm.type})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · অণুজীবজনিত মানব রোগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `রোগ নির্ণয়ে "${cm.test}"-এর মাধ্যমে প্রধানত কোন রোগটি শনাক্ত করা হয়?`,
        correct: cm.disease,
        distractors: pickDistinct([], others.map((x) => x.disease), cm.disease, idx + 3),
        explanation: `${cm.test} ব্যবহার করা হয় ${cm.disease} (${cm.pathogen}) নির্ণয়ের জন্য।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ডায়াগনস্টিক মাইক্রোবায়োলজি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `রোগজীবাণু "${cm.pathogen}" নিচের কোন শ্রেণি বা বৈশিষ্ট্যের অণুজীব?`,
        correct: cm.type,
        distractors: pickDistinct([], others.map((x) => x.type), cm.type, idx + 5),
        explanation: `${cm.pathogen} হলো ${cm.type}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · জীবাণুর প্রকৃতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${cm.disease}" (${cm.pathogen}) নির্ণয়ের স্বীকৃত ডায়াগনস্টিক পদ্ধতি বা প্রধান ক্লিনিক্যাল বৈশিষ্ট্য কোনটি?`,
        correct: cm.test,
        distractors: pickDistinct([], others.map((x) => x.test), cm.test, idx + 7),
        explanation: `${cm.disease} শনাক্তকরণে ${cm.test} প্রধান ভূমিকা রাখে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রোগ নির্ণয়',
      })
    );
  });

  // 2D. Biochemical Monomers, Polymers & Bonds Matrix (25 × 4 = 100 MCQs)
  const bioBonds = [
    { polymer: 'প্রোটিন / পলিপেপটাইড', monomer: 'α-L-অ্যামিনো অ্যাসিড', bond: 'পেপটাইড (অ্যামাইড) বন্ধন (–CO–NH–)', site: 'রাইবোজোমের পেপটাইডিল ট্রান্সফারেজ সাইটে গঠিত' },
    { polymer: 'স্টার্চ ও গ্লাইকোজেন', monomer: 'α-D-গ্লুকোজ', bond: 'α(1→4) ও শাখায় α(1→6) গ্লাইকোসাইডিক বন্ধন', site: 'ক্লোরোপ্লাস্ট (স্টার্চ) ও যকৃত-পেশি (গ্লাইকোজেন)' },
    { polymer: 'সেলুলোজ', monomer: 'β-D-গ্লুকোজ', bond: 'β(1→4) গ্লাইকোসাইডিক বন্ধন', site: 'প্লাজমামেমব্রেনের সেলুলোজ সিন্থেজ রোজেট কমপ্লেক্স' },
    { polymer: 'DNA ও RNA নিউক্লিক অ্যাসিড', monomer: 'নিউক্লিওটাইড (শর্করা+ক্ষারক+ফসফেট)', bond: '৩′→৫′ ফসফোডাইএস্টার ও বিপরীত সূত্রে H-বন্ধন', site: 'নিউক্লিয়াস, মাইটোকন্ড্রিয়া ও ক্লোরোপ্লাস্ট' },
    { polymer: 'ট্রাইগ্লিসারাইড (নিরপেক্ষ চর্বি)', monomer: '১ অণু গ্লিসারল + ৩ অণু ফ্যাটি অ্যাসিড', bond: 'এস্টার বন্ধন (–COO–)', site: 'SER ও অ্যাডিপোজ কলা' },
    { polymer: 'কাইটিন', monomer: 'N-অ্যাসিটাইল-D-গ্লুকোসামিন (NAG)', bond: 'β(1→4) গ্লাইকোসাইডিক বন্ধন', site: 'ছত্রাকের কোষপ্রাচীর ও পোকামাকড়ের বহিঃকঙ্কাল' },
    { polymer: 'পেপটাইডোগ্লাইক্যান (মিউরিন)', monomer: 'NAG ও NAM (N-অ্যাসিটাইলমিউরামিক অ্যাসিড)', bond: 'β(1→4) ও ৪-অ্যামিনো অ্যাসিডের পেপটাইড ক্রস-লিঙ্ক', site: 'প্রায় সব প্রকৃত ব্যাকটেরিয়ার কোষপ্রাচীর' },
    { polymer: 'ইনুলিন', monomer: 'β-D-ফ্রুক্টোজ', bond: 'β(2→1) ফ্রুক্টোসাইডিক বন্ধন', site: 'ডাহলিয়া ও চিকোরি উদ্ভিদের কন্দাল মূল' },
    { polymer: 'পেকটিন', monomer: 'α-D-গ্যালাক্টুরোনিক অ্যাসিড', bond: 'α(1→4) বন্ধন ও Ca²⁺/Mg²⁺ আয়ন সেতু', site: 'উদ্ভিদ কোষপ্রাচীরের মধ্যপর্দা' },
    { polymer: 'লিগনিন', monomer: 'কনিফেরাইল, সিনাপাইল ও কুমারাইল অ্যালকোহল', bond: 'জটিল কার্বন-কার্বন ও ইথার ক্রস-লিংক', site: 'জাইলেম ভেসেল ও স্ক্লেরেনকাইমার সেকেন্ডারি প্রাচীর' },
    { polymer: 'ক্যালোজ (Callose)', monomer: 'β-D-গ্লুকোজ', bond: 'β(1→3) গ্লাইকোসাইডিক বন্ধন', site: 'শীতকালে ফ্লোয়েমের সিভপ্লেট বন্ধকারী প্যাড' },
    { polymer: 'রাবার (প্রাকৃতিক পলিআইসোপ্রিন)', monomer: 'আইসোপ্রিন (২-মিথাইল-১,৩-বিউটাডাইন)', bond: 'সিস-১,৪ পলিআইসোপ্রিন শিকল', site: 'Hevea brasiliensis গাছের ল্যাটেক্স কষ' },
    { polymer: 'অ্যালবুমিন ও গ্লোবিউলিন (বীজ প্রোটিন)', monomer: '২০ ধরনের প্রোটিনোজেনিক অ্যামিনো অ্যাসিড', bond: 'পেপটাইড ও টারশিয়ারি ডাইসালফাইড (S–S)', site: 'অ্যালবুমিন পানিতে দ্রবণীয়, গ্লোবিউলিন লঘু লবণে দ্রবণীয়' },
    { polymer: 'প্রোটিওগ্লাইক্যান (GAG)', monomer: 'গ্লুকোরনিক অ্যাসিড ও অ্যামিনো শর্করা', bond: 'গ্লাইকোসাইডিক ও কোর প্রোটিনের সাথে O-লিঙ্ক', site: 'তরুণাস্থি, কর্নিয়া ও কোষবহির্ভূত ম্যাট্রিক্স' },
    { polymer: 'হিমোগ্লোবিনের হিম (Heme)', monomer: 'প্রোটোপোরফাইরিন IX ও কেন্দ্রস্থ Fe²⁺ আয়ন', bond: 'সমন্বয়ী বন্ধন (হিস্টিডিন ও O₂-এর সাথে)', site: 'RBC ও লাল পেশিকোষ (৪ অণু O₂ বহন করে)' },
    { polymer: 'ক্লোরোফিল-a অণু', monomer: 'পোরফাইরিন হেড (Mg²⁺ কেন্দ্র) ও ফাইটল লেজ', bond: 'এস্টার বন্ধনে যুক্ত ২০-কার্বন ফাইটল চেইন', site: 'C₅₅H₇₂O₅N₄Mg — C₃ অবস্থান –CH₃ মূলকযুক্ত' },
    { polymer: 'ক্লোরোফিল-b অণু', monomer: 'Mg²⁺-পোরফাইরিন হেড ও ফাইটল লেজ', bond: 'C₇ অবস্থানে –CHO ফর্মাইল মূলক', site: 'C₅₅H₇₀O₆N₄Mg — নীল-সবুজ আলো শোষণে সহায়ক' },
    { polymer: 'বিটা-ক্যারোটিন (প্রো-ভিটামিন A)', monomer: '৮টি আইসোপ্রিন একক বিশিষ্ট টেট্রাটারপিন', bond: 'অনুবন্ধী (Conjugated) দ্বিবন্ধন শিকল', site: 'গাজর ও সবুজ পাতার ক্লোরোপ্লাস্ট (কমলা-হলুদ)' },
    { polymer: 'ATP (অ্যাডিনোসিন ট্রাইফসফেট)', monomer: 'অ্যাডেনিন + রাইবোজ + ৩টি ফসফেট মূলক', bond: 'নাইট্রোজেনাস-গ্লাইকোসাইডিক ও ২টি ফসফোঅ্যানহাইড্রাইড বন্ধন', site: 'প্রতি মোল প্রান্তীয় ফসফেট ভাঙনে ~৭.৩ kcal শক্তি মুক্তি' },
    { polymer: 'NAD⁺ / NADH', monomer: 'নিয়াসিন (Vit-B₃) + অ্যাডেনিন + ২ রাইবোজ + ২ ফসফেট', bond: 'ফসফোঅ্যানহাইড্রাইড বন্ধন', site: 'জারণ-বিজারণ বিক্রিয়ায় হাইড্রাইড আয়ন (২e⁻ + H⁺) বাহক' },
    { polymer: 'FAD / FADH₂', monomer: 'রিবোফ্লাভিন (Vit-B₂) + ADP', bond: 'কো-ফ্যাক্টর প্রোটিনের সাথে দৃঢ় ফ্ল্যাভিন বন্ধন', site: 'ক্রেবস চক্রের সাকসিনেট ডিহাইড্রোজিনেজে (FADH₂ তৈরি)' },
    { polymer: 'কো-এনজাইম A (CoA-SH)', monomer: 'প্যান্টোথেনিক অ্যাসিড (Vit-B₅) + β-মারক্যাপ্টোইথাইলঅ্যামিন + ADP', bond: 'অ্যাসাইল গ্রুপের সাথে উচ্চ-শক্তি থায়োএস্টার (–CO–S–)', site: 'পাইরুভেট থেকে অ্যাসিটাইল-CoA ও ফ্যাটি অ্যাসিড বিপাকে' },
    { polymer: 'অ্যান্থোসায়ানিন রঞ্জক', monomer: 'ফিনাইলপ্রোপানয়েড ফ্ল্যাভিলিয়াম ক্যাটায়ন', bond: 'গ্লাইকোসাইড রূপে কোষরসে দ্রবীভূত', site: 'pH-সংবেদনশীল ফুল-ফলের লাল, নীল ও বেগুনি বর্ণদায়ী' },
    { polymer: 'সুক্রোজ ডাইস্যাকারাইড', monomer: 'α-D-গ্লুকোজ ও β-D-ফ্রুক্টোজ', bond: 'α(1→2)β গ্লাইকোসাইডিক বন্ধন', site: 'উদ্ভিদের ফ্লোয়েম স্যাপ ও আখের কাণ্ড' },
    { polymer: 'গ্লাইকোপ্রোটিন অ্যান্টিবডি', monomer: 'অলিগোস্যাকারাইড শিকল + পলিপেপটাইড চেইন', bond: 'N-লিঙ্কড ও O-লিঙ্কড গ্লাইকোসাইডিক বন্ধন', site: 'RER ও গলগি বডির সিস্টার্নির ভেতর সংযুক্ত হয়' },
  ];

  bioBonds.forEach((bb, idx) => {
    const others = bioBonds.filter((x) => x.polymer !== bb.polymer);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `জৈব-অণু "${bb.polymer}"-এর মূল গাঠনিক একক বা মনোমার কোনটি?`,
        correct: bb.monomer,
        distractors: pickDistinct([], others.map((x) => x.monomer), bb.monomer, idx + 1),
        explanation: `${bb.polymer}-এর গাঠনিক একক হলো ${bb.monomer}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · জৈব অণুর মনোমার',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${bb.polymer}" গঠনের সময় মনোমারগুলোর মধ্যে প্রধানত কোন রাসায়নিক বন্ধন তৈরি হয়?`,
        correct: bb.bond,
        distractors: pickDistinct([], others.map((x) => x.bond), bb.bond, idx + 3),
        explanation: `${bb.polymer}-এ ${bb.bond} বিদ্যমান।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · জৈব-রাসায়নিক বন্ধন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'board',
        question: `কোষ রসায়নের তথ্য "${bb.site}" — এটি নিচের কোন অণুটির সাথে যুক্ত?`,
        correct: bb.polymer,
        distractors: pickDistinct([], others.map((x) => x.polymer), bb.polymer, idx + 5),
        explanation: `${bb.polymer}: ${bb.site}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · জৈব অণু প্রোফাইল',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${bb.monomer}" একক দিয়ে গঠিত এবং "${bb.bond}"-সমৃদ্ধ গুরুত্বপূর্ণ জৈব অণু কোনটি?`,
        correct: bb.polymer,
        distractors: pickDistinct([], others.map((x) => x.polymer), bb.polymer, idx + 7),
        explanation: `${bb.monomer} ও ${bb.bond} হলো ${bb.polymer}-এর অনন্য বৈশিষ্ট্য।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পলিমার শনাক্তকরণ',
      })
    );
  });

  // 2E. Virus Genomes & Antibiotic Mechanisms (24 × 3 = 72 MCQs)
  const microTargets = [
    { v: 'TMV (তামাকের মোজাইক ভাইরাস)', g: 'একসূত্রক +ssRNA · রড আকৃতি · ২,১৩০টি ক্যাপসোমিয়ার', host: 'তামাক ও সোলানেসি উদ্ভিদ' },
    { v: 'T₂ ব্যাকটেরিওফাজ', g: 'দ্বিসূত্রক রৈখিক dsDNA · ব্যাঙাচি আকৃতি · ৬টি স্পর্শক তন্তু', host: 'E. coli ব্যাকটেরিয়া' },
    { v: 'কোলিফাজ Φ×174', g: 'ব্যতিক্রমী একসূত্রক বৃত্তাকার ssDNA (৫,৩৮৬ নিউক্লিওটাইড)', host: 'পোষক E. coli' },
    { v: 'রিওভাইরাস ও রোটাভাইরাস', g: 'খণ্ডিত দ্বিসূত্রক dsRNA (১০–১২টি খণ্ড)', host: 'মানব শিশুর ডায়রিয়া' },
    { v: 'ইনফ্লুয়েঞ্জা-A ভাইরাস', g: '৮ খণ্ড বিশিষ্ট এনভেলপযুক্ত -ssRNA (HA ও NA)', host: 'মানুষ, পাখি ও শূকর' },
    { v: 'হেপাটাইটিস-B ভাইরাস', g: 'আংশিক দ্বিসূত্রক বৃত্তাকার dsDNA (রিভার্স ট্রান্সক্রিপ্টেজসহ)', host: 'মানব হেপাটোসাইট' },
    { v: 'ফুলকপির মোজাইক ভাইরাস (CaMV)', g: 'উদ্ভিদ ভাইরাসে বিরল দ্বিসূত্রক বৃত্তাকার dsDNA', host: 'বাঁধাকপি ও ফুলকপি' },
    { v: 'টমেটো লিফ কার্ল ভাইরাস', g: 'যমজ আইকোসাহেড্রাল একসূত্রক বৃত্তাকার ssDNA', host: 'টমেটো (সাদা মাছি বাহিত)' },
    { v: 'পেনিসিলিন ও সেফালোস্পোরিন', g: 'বিটা-ল্যাকটাম রিং দিয়ে পেপটাইডোগ্লাইক্যান ক্রস-লিঙ্কিং বন্ধ করে', host: 'গ্রাম-পজিটিভ ব্যাকটেরিয়া প্রাচীর' },
    { v: 'স্ট্রেপ্টোমাইসিন ও টেট্রাসাইক্লিন', g: 'ব্যাকটেরিয়ার ৭০S রাইবোজোমের ৩০S উপ-এককে যুক্ত হয়ে ট্রান্সলেশন থামায়', host: 'প্রোক্যারিওটিক প্রোটিন সংশ্লেষ' },
    { v: 'ক্লোরামফেনিকল ও ইরিথ্রোমাইসিন', g: 'ব্যাকটেরিয়ার ৫০S রাইবোজোমাল উপ-এককে পেপটাইডিল ট্রান্সফারেজ আটকায়', host: 'ব্যাকটেরিয়াল ৫০S রাইবোজোম' },
    { v: 'সিপ্রোফ্লক্সাসিন (ফ্লুরোকুইনোলোন)', g: 'ব্যাকটেরিয়ার DNA গাইরেজ (টপোআইসোমারেজ-II) নিষ্ক্রিয় করে', host: 'ব্যাকটেরিয়াল DNA রেপ্লিকেশন' },
    { v: 'রিফাম্পিসিন (যক্ষ্মা ওষুধ)', g: 'ব্যাকটেরিয়ার RNA পলিমারেজ আটকে ট্রান্সক্রিপশন বন্ধ করে', host: 'Mycobacterium প্রোটিন প্রকাশ' },
    { v: 'ভ্যাঙ্কোমাইসিন', g: 'পেপটাইডোগ্লাইক্যানের D-Ala-D-Ala প্রান্ত আটকে MRSA ব্যাকটেরিয়া ধ্বংস করে', host: 'প্রতিরোধী গ্রাম-পজিটিভ কোষপ্রাচীর' },
    { v: 'অ্যাসাইক্লোভির (Acyclovir)', g: 'ভাইরাল থাইমিডিন কাইনেজ দ্বারা সক্রিয় হয়ে হার্পিস DNA সংশ্লেষ বন্ধ করে', host: 'HSV ও ভ্যারিসেলা dsDNA ভাইরাস' },
    { v: 'অ্যাজিডোথাইমিডিন (AZT / জিডোভুডিন)', g: 'রিভার্স ট্রান্সক্রিপ্টেজ এনজাইমের নিউক্লিওসাইড অ্যানালগ ইনহিবিটর', host: 'HIV রেট্রোভাইরাস প্রতিলিপন' },
  ];

  microTargets.forEach((mt, idx) => {
    const others = microTargets.filter((x) => x.v !== mt.v);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `${mt.v}-এর আণবিক গঠন বা ক্রিয়াকৌশল নিচের কোনটি?`,
        correct: mt.g,
        distractors: pickDistinct([], others.map((x) => x.g), mt.g, idx + 1),
        explanation: `${mt.v}: ${mt.g} (লক্ষ্য: ${mt.host})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ভাইরাস জিনোম ও অ্যান্টিবায়োটিক ক্রিয়া',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `অণুজীবতত্ত্বে "${mt.g}" — কোন এজেন্ট বা অ্যান্টিবায়োটিকের সুনির্দিষ্ট পরিচয়?`,
        correct: mt.v,
        distractors: pickDistinct([], others.map((x) => x.v), mt.v, idx + 3),
        explanation: `${mt.g} হলো ${mt.v}-এর ক্রিয়াকৌশল/বৈশিষ্ট্য।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · আণবিক অণুজীববিজ্ঞান',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `${mt.v} প্রধানত কোন পোষক বা কোষীয় লক্ষ্যের ওপর কাজ করে?`,
        correct: mt.host,
        distractors: pickDistinct([], others.map((x) => x.host), mt.host, idx + 5),
        explanation: `${mt.v}-এর নির্দিষ্ট লক্ষ্য হলো: ${mt.host}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · লক্ষ্য ও পোষক',
      })
    );
  });

  return list;
}
