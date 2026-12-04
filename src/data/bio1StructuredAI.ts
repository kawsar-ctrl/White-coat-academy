import { McqQuestion } from '../types/learning';
import { buildMcq } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
}

type Bio1Ch =
  | 'bio1_ch1_cell'
  | 'bio1_ch2_division'
  | 'bio1_ch3_cell_chem'
  | 'bio1_ch4_microbe'
  | 'bio1_ch5_algae_fungi'
  | 'bio1_ch6_bryo_pterido'
  | 'bio1_ch7_angiosperm'
  | 'bio1_ch8_tissue'
  | 'bio1_ch9_physiology'
  | 'bio1_ch10_reproduction'
  | 'bio1_ch11_biotech'
  | 'bio1_ch12_environment';

export function buildBio1StructuredAI(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1sai_${String(seq++).padStart(4, '0')}`;

  // 1. Microbiology, Pathogens, Viruses, Bacteria & Malaria Clinical Matrix (55 entries × 4 angles = 220 MCQs)
  const microbes: {
    agent: string;
    typeOrShape: string;
    diseaseOrHost: string;
    keyMechanism: string;
  }[] = [
    { agent: 'টামোবিক মোজাইক ভাইরাস (TMV)', typeOrShape: 'দণ্ডাকার, একসূত্রক (+) ssRNA বিশিষ্ট হেলিক্যাল ক্যাপসিড ভাইরাস', diseaseOrHost: 'তামাক পাতার মোজাইক রোগ', keyMechanism: '২,১৩০টি ক্যাপসোমিয়ার ও ৬,৪০০টি নিউক্লিওটাইডবিশিষ্ট আদিম আবিষ্কৃত ভাইরাস (ইভানোভস্কি/স্ট্যানলি)' },
    { agent: 'T₂ ব্যাকটেরিওফাজ (T₂ Bacteriophage)', typeOrShape: 'ব্যাঙ্গাচি আকৃতির (ষড়ভুজাকৃতি মাথা + সংকোচনশীল লেজ) dsDNA ভাইরাস', diseaseOrHost: 'Escherichia coli (অন্ত্রের ব্যাকটেরিয়া)', keyMechanism: 'লাইটিক চক্রের মাধ্যমে ৩০–৪০ মিনিটে ~২০০টি নতুন ফাজ সৃষ্টি করে কোষ বিদীর্ণ করে' },
    { agent: 'ল্যামডা ফাজ (Lambda Phage)', typeOrShape: 'নমনীয় অসংকোচনশীল লেজবিশিষ্ট রৈখিক dsDNA ফাজ', diseaseOrHost: 'Escherichia coli পোষক ব্যাকটেরিয়া', keyMechanism: 'লাইসোজেনিক চক্রে পোষক ক্রোমোজোমে প্রোফাজ হিসেবে সুপ্ত থাকতে পারে' },
    { agent: 'ডেঙ্গু ভাইরাস (DENV 1–4)', typeOrShape: 'গোলাকার লিপিড আবরণীযুক্ত (+) ssRNA ফ্লাভিভাইরাস', diseaseOrHost: 'মানুষে ডেঙ্গু জ্বর ও হেমোরেজিক শক সিনড্রোম (বাহক স্ত্রী Aedes aegypti)', keyMechanism: 'অস্থিমজ্জা দমন ও প্লাজমা লিকেজের কারণে অণুচক্রিকা (Platelet) দ্রুত হ্রাস পায়' },
    { agent: 'SARS-CoV-2 (নভেল করোনাভাইরাস)', typeOrShape: 'স্পাইক গ্লাইকোপ্রোটিন (মুকুটসদৃশ) আবৃত বিশাল (+) ssRNA ভাইরাস', diseaseOrHost: 'COVID-19 শ্বাসতন্ত্রের মহামারি', keyMechanism: 'স্পাইক প্রোটিন শ্বাসনালির ACE2 রিসেপ্টরে আবদ্ধ হয়ে কোষে প্রবেশ করে' },
    { agent: 'HIV (হিউম্যান ইমিউনোডেফিসিয়েন্সি ভাইরাস)', typeOrShape: 'লিপিড এনভেলপ ও দুই কপি ssRNA বিশিষ্ট লেন্টিভাইরাস (রেট্রোভাইরাস)', diseaseOrHost: 'AIDS (অর্জিত ইমিউনোডেফিসিয়েন্সি সিনড্রোম)', keyMechanism: 'রিভার্স ট্রান্সক্রিপ্টেজ দিয়ে RNA থেকে প্রোভাইরাল DNA বানিয়ে CD4+ T-লিম্ফোসাইট ধ্বংস করে' },
    { agent: 'ইনফ্লুয়েঞ্জা-A ভাইরাস (H1N1 / H5N1)', typeOrShape: '৮ খণ্ড বিশিষ্ট (-) ssRNA এবং হিমাগ্লুটিনিন (H) ও নিউরামিনিডেজ (N) স্পাইক', diseaseOrHost: 'মানুষ ও পাখির সিজনাল/বার্ড ফ্লু', keyMechanism: 'জিনোম খণ্ডিত হওয়ায় অ্যান্টিজেনিক শিফট ও ড্রিফটের মাধ্যমে দ্রুত রূপান্তরিত হয়' },
    { agent: 'হেপাটাইটিস-B ভাইরাস (HBV)', typeOrShape: 'আংশিক দ্বিসূত্রক বৃত্তাকার DNA যুক্ত ডেইন পার্টিকেল (Hepadnavirus)', diseaseOrHost: 'মানুষের সিরাম হেপাটাইটিস ও লিভার সিরোসিস/ক্যান্সার', keyMechanism: 'রক্ত, সুই-সিরিঞ্জ ও অরক্ষিত মেলামেশায় ছড়ায়; ডিএনএ ভাইরাস হলেও রিভার্স ট্রান্সক্রিপশন ব্যবহার করে' },
    { agent: 'র‍্যাবিস ভাইরাস (Rabies Lyssavirus)', typeOrShape: 'বুলেট আকৃতির একসূত্রক (-) ssRNA ভাইরাস', diseaseOrHost: 'মানুষ ও কুকুর-বিড়াল-বাদুড়ে জলাতঙ্ক (Hydrophobia)', keyMechanism: 'প্রান্তীয় স্নায়ুপথ ধরে মস্তিষ্কে গিয়ে স্নায়ুকোষে "নেগ্রি বডি" (Negri bodies) সৃষ্টি করে' },
    { agent: 'পোলিও ভাইরাস (Poliovirus)', typeOrShape: 'নগ্ন (এনভেলপবিহীন) ক্ষুদ্র আইকোসাহেড্রাল (+) ssRNA এন্টারোভাইরাস', diseaseOrHost: 'শিশুদের পোলিওমায়েলাইটিস (সুষুম্নাকাণ্ডের মোটর নিউরন পক্ষাঘাত)', keyMechanism: 'মল-মুখ (Fecal-oral) পথে ছড়ায়; সক (IPV) ও সাবিন (OPV) টিকায় প্রতিরোধযোগ্য' },
    { agent: 'পেঁপের রিংস্পট ভাইরাস (PRSV)', typeOrShape: 'নমনীয় সূত্রাকার (+) ssRNA পটিভাইরাস', diseaseOrHost: 'পেঁপে ও কুমড়াজাতীয় ফসল (বাহক জাবপোকা / Aphid)', keyMechanism: 'পাতায় হলদে মোজাইক ও ফলে গোলাকার বলয় দাগ তৈরি করে; ট্রান্সজেনিক পেঁপে প্রতিরোধী' },
    { agent: 'ভ্যারিওলা ভাইরাস (Variola)', typeOrShape: 'ইট-আকৃতির (Brick-shaped) বৃহৎ dsDNA পক্সভাইরাস', diseaseOrHost: 'গুটিবসন্ত (Smallpox — ১৯৮০ সালে বিশ্ব থেকে নির্মূল)', keyMechanism: 'একমাত্র ভাইরাস যা সাইটোপ্লাজমে সম্পূর্ণ রেপ্লিকেশন করে (গুয়ার্নিরি বডি)' },
    { agent: 'নোভাক / রোটাভাইরাস (Rotavirus)', typeOrShape: '১১ খণ্ডের দ্বিসূত্রক dsRNA (চাকার মতো আকার) ভাইরাস', diseaseOrHost: 'শিশুদের তীব্র পানিশূন্যতাযুক্ত ডায়রিয়া (গ্যাস্ট্রোএন্টেরাইটিস)', keyMechanism: 'ক্ষুদ্রান্ত্রের ভিলাইয়ের এন্টেরোসাইট নষ্ট করে; ওআরএস ও রোটারিক্স টিকা কার্যকর' },
    { agent: 'নিপাহ ভাইরাস (Nipah Virus)', typeOrShape: 'এনভেলপযুক্ত (-) ssRNA প্যারামিক্সোভাইরাস', diseaseOrHost: 'মানুষে মারাত্মক এনকেফালাইটিস ও শ্বাসকষ্ট (জলাধার ফলাহারী Pteropus বাদুড়)', keyMechanism: 'শীতে কাঁচা খেজুরের রস পানের মাধ্যমে বাংলাদেশে মৌসুমি সংক্রমণ ঘটে' },
    { agent: 'ভিরিওয়েড (Viroid — থিওডোর ডিনার ১৯৭১)', typeOrShape: 'প্রোটিন ক্যাপসিডবিহীন ক্ষুদ্র নগ্ন বৃত্তাকার ssRNA অণু (২৫০–৪০০ nt)', diseaseOrHost: 'আলুর স্পিন্ডল টিউবার রোগ ও নারিকেলের ক্যাডাং-ক্যাডাং', keyMechanism: 'কোনো প্রোটিন কোড করে না, কেবল উদ্ভিদের হোস্ট এনজাইম দিয়ে প্রতিলিপি গড়ে' },
    { agent: 'প্রায়ন (Prion — স্ট্যানলি প্রুসিনার)', typeOrShape: 'নিউক্লিক অ্যাসিড (DNA/RNA) সম্পূর্ণ অনুপস্থিত কেবল ভাঁজ-বিচ্যুত সংক্রামক প্রোটিন (PrPSc)', diseaseOrHost: 'ম্যাড কাউ (BSE), ভেড়ার স্ক্র্যাপি ও মানুষের CJD/কুরু', keyMechanism: 'স্বাভাবিক মস্তিষ্কের PrPC প্রোটিনকে β-শিটে রূপান্তর করে স্পঞ্জের মতো ছিদ্র তৈরি করে' },
    { agent: 'Vibrio cholerae (কলেরা জীবাণু)', typeOrShape: 'কমা-আকৃতির (Comma-shaped) একক ফ্ল্যাজেলাযুক্ত গ্রাম নেগেটিভ ব্যাকটেরিয়া', diseaseOrHost: 'মানুষে চাল-ধোয়া পানির মতো মলের কলেরা', keyMechanism: 'কলেরা টক্সিন অন্ত্রের কোষে cAMP বাড়িয়ে প্রচুর Cl⁻ ও পানি বের করে দেয়' },
    { agent: 'Xanthomonas oryzae pv. oryzae', typeOrShape: 'দণ্ডাকার (ব্যাসিলাস) পোলার ফ্ল্যাজেলাযুক্ত গ্রাম নেগেটিভ ব্যাকটেরিয়া', diseaseOrHost: 'ধানের ব্যাকটেরিয়াল লিফ ব্লাইট (BLB) বা পাতা ঝলসানো রোগ', keyMechanism: 'পাতার পানি-রন্ধ্র (হাইডাথোড) দিয়ে ঢুকে জাইলেম বন্ধ করে দেয় ও পাতা শুকিয়ে যায়' },
    { agent: 'Mycobacterium tuberculosis', typeOrShape: 'অ্যাসিড-ফাস্ট সরু দণ্ডাকার (মাইকোলিক অ্যাসিড সমৃদ্ধ প্রাচীর) ব্যাকটেরিয়া', diseaseOrHost: 'মানুষের যক্ষ্মা (Tuberculosis — ফুসফুস ও অন্যান্য অঙ্গ)', keyMechanism: 'ম্যাক্রোফেজের ফ্যাগোজোম-লাইসোজোম ফিউশন রোধ করে অন্তঃকোষীয় বেঁচে থাকে; BCG সুরক্ষা দেয়' },
    { agent: 'Salmonella enterica serovar Typhi', typeOrShape: 'পেরিট্রিকাস (চারদিকে) ফ্ল্যাজেলাযুক্ত গ্রাম নেগেটিভ দণ্ডাকার ব্যাকটেরিয়া', diseaseOrHost: 'মানুষে টাইফয়েড বা আন্ত্রিক জ্বর', keyMechanism: 'দূষিত পানি-খাবারে ঢুকে পেয়ার্স প্যাচে সংখ্যাবৃদ্ধি ও ধাপে ধাপে জ্বর বাড়ায়' },
    { agent: 'Escherichia coli (E. coli)', typeOrShape: 'ফ্যাকাল্টেটিভ অ্যানায়েরোবিক গ্রাম নেগেটিভ ব্যাসিলাস', diseaseOrHost: 'মানুষের কোলনের স্বাভাবিক মাইক্রোফ্লোরা (কিছু স্ট্রেইন ডায়রিয়া/UTI ঘটায়)', keyMechanism: 'ভিটামিন K ও B₁₂ সংশ্লেষ করে এবং জেনেটিক ইঞ্জিনিয়ারিংয়ের প্রধান মডেল ব্যাকটেরিয়া' },
    { agent: 'Rhizobium leguminosarum', typeOrShape: 'গ্রাম নেগেটিভ বায়বীয় মৃত্তিকা-ব্যাকটেরিয়া (নডিউলে ব্যাক্টেরয়েড)', diseaseOrHost: 'শিমজাতীয় (Fabaceae) উদ্ভিদের মূলের অর্বুদ/নডিউল', keyMechanism: 'মিথোজীবিতার মাধ্যমে বাতাসের N₂ সংবদ্ধ করে জমির উর্বরতা ও প্রোটিন জোগায়' },
    { agent: 'Agrobacterium tumefaciens', typeOrShape: 'Ti-প্লাজমিড (Tumor-inducing) বহনকারী গ্রাম নেগেটিভ মৃত্তিকা ব্যাকটেরিয়া', diseaseOrHost: 'দ্বিবীজপত্রী উদ্ভিদে ক্রাউন গল (Crown Gall) টিউমার', keyMechanism: 'প্লাজমিডের T-DNA উদ্ভিদ জিনোমে প্রবেশ করায় বলে এটিকে "প্রাকৃতিক জেনেটিক ইঞ্জিনিয়ার" বলে' },
    { agent: 'Bacillus thuringiensis (Bt)', typeOrShape: 'অন্তঃরেণু (Endospore) গঠনকারী গ্রাম পজিটিভ দণ্ডাকার ব্যাকটেরিয়া', diseaseOrHost: 'লেপিডোপ্টেরান মথ/লার্ভা ও কীটপতঙ্গ', keyMechanism: 'Cry জিন থেকে সৃষ্ট δ-এন্ডোটক্সিন পোকার ক্ষারীয় অন্ত্রে ছিদ্র তৈরি করে (Bt বেগুন/তুলা)' },
    { agent: 'Clostridium tetani ও C. botulinum', typeOrShape: 'বাধ্যতামূলক অবাত (Obligate anaerobic) ড্রামস্টিক-সদৃশ অন্তঃরেণুযুক্ত ব্যাসিলাস', diseaseOrHost: 'মানুষে ধনুষ্টংকার (Tetanus) ও খাদ্যবিষক্রিয়া (Botulism)', keyMechanism: 'শক্তিশালী নিউরোটক্সিন (টেটানোস্পাসমিন ও বটুলিনাম) নিঃসরণ করে পেশি পক্ষাঘাত ঘটায়' },
    { agent: 'Streptococcus pneumoniae ও Staphylococcus aureus', typeOrShape: 'যথাক্রমে জোড়বদ্ধ কক্কাস (Diplococcus) ও আঙুরের থোকার ন্যায় (Grape-cluster) গ্রাম পজিটিভ কক্কাস', diseaseOrHost: 'যথাক্রমে নিউমোনিয়া (ক্যাপসুলযুক্ত) ও ফোঁড়া-ত্বকের সংক্রমণ', keyMechanism: 'পলিস্যাকারাইড ক্যাপসুল ফ্যাগোসাইটোসিস এড়ায় (গ্রিফিথের রূপান্তর পরীক্ষা)' },
    { agent: 'Treponema pallidum', typeOrShape: 'পেঁচানো স্পাইরোকিট (Spirochete) ব্যাকটেরিয়া (অ্যাক্সিয়াল ফিলামেন্টযুক্ত)', diseaseOrHost: 'মানুষের যৌনবাহিত সিফিলিস (Syphilis) রোগ', keyMechanism: 'সাধারণ গ্রাম রঞ্জকে রঞ্জিত হয় না, ডার্ক-ফিল্ড মাইক্রোস্কোপিতে দেখা যায়' },
    { agent: 'Plasmodium vivax (বিনাইন টার্শিয়ান)', typeOrShape: 'স্পোরোজোয়া পর্বের (Apicomplexa) অন্তঃকোষীয় প্রোটোজোয়ান পরজীবী', diseaseOrHost: 'মানুষ (গৌণ পোষক) ও স্ত্রী Anopheles মশা (মুখ্য পোষক)', keyMechanism: '৪৮ ঘণ্টা পরপর লোহিত রক্তকণিকা ভেঙে এরিথ্রোসাইটিক সাইজোগনি সম্পন্ন করে কাঁপুনিসহ জ্বর আনে' },
    { agent: 'Plasmodium falciparum (ম্যালিগন্যান্ট টার্শিয়ান)', typeOrShape: 'কলা-আকৃতির (Crescent/Banana) গ্যামেটোসাইট বিশিষ্ট প্রোটোজোয়া', diseaseOrHost: 'সবচেয়ে মারাত্মক সেরিব্রাল ও ব্ল্যাকওয়াটার ফিভার ম্যালেরিয়া', keyMechanism: 'সংক্রান্ত RBC-কে মস্তিষ্কের কৈশিক নালিতে আটকে (Cytoadherence) মারাত্মক জটিলতা ঘটায়' },
    { agent: 'Plasmodium malariae (কোয়ার্টান ম্যালেরিয়া)', typeOrShape: 'স্পোরোজোয়া পরজীবী যার ট্রফোজয়েটে ব্যান্ড ফর্ম ও রোজেট সাইজন্ট দেখা যায়', diseaseOrHost: 'মানুষে ৭২ ঘণ্টা পরপর জ্বর সৃষ্টিকারী কোয়ার্টান ম্যালেরিয়া', keyMechanism: 'সুপ্তাপর্ব (প্রায় ১৮–৪০ দিন) ও এরিথ্রোসাইটিক চক্র সবচেয়ে দীর্ঘ (৭২ ঘণ্টা)' },
    { agent: 'Plasmodium ovale', typeOrShape: 'ডিম্বাকার ও খাঁজকাটা (Fimbriated) আক্রান্ত RBC গঠনকারী পরজীবী', diseaseOrHost: 'পশ্চিম আফ্রিকায় সচরাচর দৃষ্ট মাইল্ড টার্শিয়ান ম্যালেরিয়া', keyMechanism: 'Plasmodium vivax-এর মতো যকৃতে "হিপনোজোয়েট" (Hypnozoite) দশা তৈরি করে পুনরায় রোগ ঘটায়' },
    { agent: 'ম্যালেরিয়ার স্পোরোজয়েট (Sporozoite)', typeOrShape: 'এককোষী সূক্ষ্ম মাকু-আকৃতির (Spindle-shaped, ১০–১৪ µm) সংক্রামক দশা', diseaseOrHost: 'স্ত্রী অ্যানোফিলিসের লালাগ্রন্থি থেকে মানুষের রক্তে প্রবেশকারী দশা', keyMechanism: 'রক্ত থেকে ৩০–৪৫ মিনিটের মধ্যেই যকৃতের হেপাটোসাইটে গিয়ে প্রি-এরিথ্রোসাইটিক সাইজোগনি শুরু করে' },
    { agent: 'ম্যালেরিয়ার ওওকিনেট (Ookinete) ও ওওসিস্ট', typeOrShape: 'স্ত্রী মশার ক্রপ (পাকস্থলি)-এ জাইগোট থেকে তৈরি সচল কৃমি-সদৃশ (Vermiform) ও থলে-সদৃশ দশা', diseaseOrHost: 'মশার দেহে স্পোরোগনি (যৌন) চক্রের গুরুত্বপূর্ণ ধাপসমূহ', keyMechanism: 'হ্যাপ্লয়েড ওওসিস্টের অভ্যন্তরে হাজার হাজার স্পোরোজয়েট উৎপন্ন হয়ে লালাগ্রন্থিতে জমা হয়' },
    { agent: 'ম্যালেরিয়ার হিমোজয়েন (Haemozoin) ও শুফনার্স ডটস', typeOrShape: 'হিমোগ্লোবিন বিপাকে সৃষ্ট অদ্রবণীয় বাদামি-কালো পিগমেন্ট ও আক্রান্ত RBC-তে লালচে বিন্দু', diseaseOrHost: 'RBC সাইজোগনি চলাকালে রক্তরসে মুক্ত হওয়া উপজাত', keyMechanism: 'হিমোজয়েন মুক্ত হলে শরীরে ম্যাক্রোফেজ উদ্দীপ্ত হয়ে পাইরোজেন ও তীব্র কাঁপুনিসহ জ্বর আসে' },
    { agent: 'সায়ানোব্যাকটেরিয়া (Nostoc / Anabaena)', typeOrShape: 'সালোকসংশ্লেষণকারী প্রোক্যারিওট (আগে নীল-সবুজ শৈবাল নামে পরিচিত)', diseaseOrHost: 'ধানক্ষেত ও জলাশয়ের মুক্ত বা মিথোজীবী জীব', keyMechanism: 'ক্লোরোফিল-a ও ফাইকোসায়ানিন থাকায় O₂ নির্গত করে এবং হেটারোসিস্টে N₂ সংবদ্ধ করে' },
    { agent: 'অ্যাসিটোব্যাক্টর ও ল্যাকটোব্যাসিলাস', typeOrShape: 'অ্যাসিড উৎপাদক অ্যারোবিক/অ্যানায়েরোবিক ব্যাকটেরিয়া', diseaseOrHost: 'ভিনেগার (অ্যাসিটিক অ্যাসিড) ও দই-পনির গাঁজন প্রক্রিয়া', keyMechanism: 'দুধের ল্যাকটোজকে ল্যাকটিক অ্যাসিডে রূপান্তর করে কেজিন জমাট বাঁধায়' },
    { agent: 'স্ট্রেপ্টোমাইসিস (Streptomyces griseus)', typeOrShape: 'সূত্রাকার ছত্রাকসদৃশ গ্রাম পজিটিভ ব্যাকটেরিয়া (Actinomycete)', diseaseOrHost: 'মাটিতে বসবাস ও অ্যান্টিবায়োটিক শিল্প', keyMechanism: 'স্ট্রেপ্টোমাইসিন, টেট্রাসাইক্লিন, ক্লোরামফেনিকল ও ইরিথ্রোমাইসিনের প্রধান উৎস' },
    { agent: 'মাইকোপ্লাজমা (Mycoplasma / PPLO)', typeOrShape: 'কোষপ্রাচীরবিহীন ক্ষুদ্রতম স্বাধীনজীবী প্রোক্যারিওট (০.১–০.৩ µm)', diseaseOrHost: 'মানুষে অ্যাটিপিক্যাল নিউমোনিয়া ও উদ্ভিদে "লিটল লিফ"', keyMechanism: 'কোষপ্রাচীর না থাকায় পেনিসিলিন-সেফালোস্পোরিনের প্রতি স্বাভাবিকভাবেই অসংবেদনশীল' },
    { agent: 'আর্কিয়া / আর্কিওব্যাকটেরিয়া (Methanogens / Halophiles)', typeOrShape: 'পেপটিডোগ্লাইক্যানবিহীন (সিউডোমিউরিন) ইথার-সংযুক্ত ঝিল্লিবিশিষ্ট আদিম প্রোক্যারিওট', diseaseOrHost: 'গরুর রুমেন, চরম লবণাক্ত হ্রদ ও গভীর সমুদ্রের তাপীয় ফাটল', keyMechanism: 'মিথানোজেন বায়োগ্যাসে (CH₄) ও Taq-সদৃশ এনজাইম শিল্পে ব্যবহৃত হয়' },
    { agent: 'Pseudomonas putida ("সুপারবাগ" — আনন্দমোহন চক্রবর্তী)', typeOrShape: 'চারটি ভিন্ন প্লাজমিড সমন্বিত জেনেটিক্যালি মডিফায়েড ব্যাকটেরিয়া', diseaseOrHost: 'সমুদ্রে ছড়িয়ে পড়া অপরিশোধিত জ্বালানি তেল (Oil Spill) পরিষ্কারকরণ', keyMechanism: 'বায়োরিমিডিয়েশন প্রক্রিয়ায় অকটেন, জাইলিন, ন্যাপথালিন ও ক্যাম্ফর ভেঙে দেয়' },
    { agent: 'ম্যালেরিয়ার প্রাকৃতিক ও কৃত্রিম চিকিৎসা (কুইনাইন / আর্টেমিসিনিন / ক্লোরোকুইন)', typeOrShape: 'রক্তের সাইজন্ট ধ্বংসকারী ও হাইপনোজোয়েট ধ্বংসকারী (প্রিমাকুইন) ঔষধ', diseaseOrHost: 'সকল Plasmodium প্রজাতির চিকিৎসায় প্রোটোকল', keyMechanism: 'আর্টেমিসিনিন-ভিত্তিক কম্বিনেশন থেরাপি (ACT) বর্তমান বিশ্বে প্রথম সারির চিকিৎসা' },
    { agent: 'চিকুনগুনিয়া ও জিকা ভাইরাস (Zika)', typeOrShape: 'একই এডিস (Aedes) মশাবাহিত (+) ssRNA ভাইরাস (টোগা ও ফ্লাভি)', diseaseOrHost: 'চিকুনগুনিয়ায় তীব্র অস্থিসন্ধি ব্যথা; জিকায় নবজাতকের মাইক্রোসেফালি', keyMechanism: 'দিনের বেলা কামড়ানো এডিস মশার নিয়ন্ত্রণ ও লার্ভা ধ্বংস একমাত্র প্রতিরোধ পথ' },
    { agent: 'গ্রাম পজিটিভ বনাম গ্রাম নেগেটিভ ব্যাকটেরিয়ার মূল প্রাচীর-পার্থক্য', typeOrShape: '২০–৮০ nm পুরু পেপটিডোগ্লাইক্যান + টেইকয়িক অ্যাসিড বনাম পাতলা পেপটিডোগ্লাইক্যান + LPS বহিঃঝিল্লি', diseaseOrHost: 'রঞ্জক ধারণ (বেগুনি ক্রিস্টাল ভায়োলেট বনাম গোলাপি স্যাফ্রানিন)', keyMechanism: 'LPS (এন্ডোটক্সিন)-এর কারণে গ্রাম নেগেটিভ ব্যাকটেরিয়া পেনিসিলিন ও লাইসোজাইমে বেশি প্রতিরোধী' },
    { agent: 'অ্যান্ডোজেন বনাম কনজুগেশন (ব্যাকটেরিয়াল যৌন জননের অনুরূপ প্রক্রিয়া)', typeOrShape: 'F⁺ (সেক্স পিলাস বা কনজুগেশন টিউব)-এর মাধ্যমে F⁻ কোষে প্লাজমিড স্থানান্তর', diseaseOrHost: 'ব্যাকটেরিয়াল জিন পুনর্বিন্যাস ও অ্যান্টিবায়োটিক রেজিস্ট্যান্স বিস্তার', keyMechanism: 'লেডারবার্গ ও টাটাম (১৯৪৬) E. coli-তে কনজুগেশন আবিষ্কার করেন' },
    { agent: 'ট্রান্সডাকশন (Transduction — জিন্ডার ও লেডারবার্গ ১৯৫২)', typeOrShape: 'ব্যাকটেরিওফাজ ভাইরাসের মাধ্যমে এক ব্যাকটেরিয়া থেকে অন্য ব্যাকটেরিয়ায় DNA স্থানান্তর', diseaseOrHost: 'Salmonella ও E. coli ব্যাকটেরিয়াল জিন স্থানান্তর', keyMechanism: 'সাধারণ (Generalized) ও বিশেষায়িত (Specialized) দুভাবে ঘটে থাকে' },
    { agent: 'ইন্টারফেরন (Interferon — অ্যালিক আইজ্যাকস ও জাঁ লিন্ডেনম্যান)', typeOrShape: 'ভাইরাস আক্রান্ত কোষ থেকে নিঃসৃত প্রজাতি-নির্দিষ্ট গ্লাইকোপ্রোটিন সাইটোকাইন', diseaseOrHost: 'পার্শ্ববর্তী সুস্থ কোষকে ভাইরাসের সংখ্যাবৃদ্ধি থেকে রক্ষা করা', keyMechanism: 'অ্যান্টিভাইরাল প্রোটিন সক্রিয় করে ভাইরাল প্রোটিন অনুবাদে (Translation) বাধা দেয়' },
    { agent: 'অ্যালকোহল ও ল্যাবরেটরি অটোক্লেভ নির্বীজন', typeOrShape: '১২১°C তাপমাত্রা ও ১৫ পাউন্ড/বর্গইঞ্চি (psi) বাষ্পচাপে ১৫–২০ মিনিট নির্বীজন', diseaseOrHost: 'তাপসহিষ্ণু ব্যাকটেরিয়াল এন্ডোস্পোরসহ সকল জীবাণু ধ্বংস', keyMechanism: 'মিডিয়া ও সার্জিক্যাল যন্ত্রপাতি সম্পূর্ণ জীবাণুমুক্ত করার স্ট্যান্ডার্ড পদ্ধতি' },
    { agent: 'বোর্ডো মিশ্রণ (Bordeaux Mixture — মিলার্ডেট ১৮৮৫)', typeOrShape: 'কপার সালফেট (CuSO₄), কলিচুন Ca(OH)₂ ও পানির সমন্বয়ে তৈরি প্রথম জৈব-রাসায়নিক ছত্রাকনাশক', diseaseOrHost: 'আঙুরের ডাউনি মিলডিউ ও আলুর লেট ব্লাইট দমন', keyMechanism: 'পাতার ওপরে প্রতিরক্ষামূলক স্তর তৈরি করে ছত্রাকের স্পোর অঙ্কুরোদগম ঠেকায়' },
    { agent: 'ফ্লাজেলিন ও পিলিন প্রোটিন', typeOrShape: 'যথাক্রমে ব্যাকটেরিয়ার চলন অঙ্গ ফ্ল্যাজেলা এবং পোষকে আটকে থাকা ও কনজুগেশনে সহায়ক পিলির উপাদান', diseaseOrHost: 'সকল সচল ও সংক্রামক ব্যাকটেরিয়া', keyMechanism: 'ইউক্যারিওটিক ফ্ল্যাজেলার (৯+২ টিউবিউলিন) বিপরীতে প্রোক্যারিওটিক ফ্ল্যাজেলা ঘূর্ণনশীল মোটরযুক্ত' },
    { agent: 'প্লাজমিড (Plasmid — যোশুয়া লেডারবার্গ ১৯৫২)', typeOrShape: 'প্রধান নিউক্লিওয়েড ক্রোমোজোম বহির্ভূত ক্ষুদ্র বৃত্তাকার স্ব-প্রজননশীল dsDNA অণু', diseaseOrHost: 'ব্যাকটেরিয়া (E. coli) ও ইস্ট কোষের অভ্যন্তরে', keyMechanism: 'অ্যান্টিবায়োটিক প্রতিরোধী (R-প্লাজমিড) ও জিন প্রকৌশলের প্রধান বাহক (pBR322 / pUC19)' },
    { agent: 'ইনফেকশন টাইম: ম্যালেরিয়া পরজীবীতে প্রি-পেটেন্ট বনাম সুপ্তাপর্ব', typeOrShape: 'যথাক্রমে স্পোরোজয়েট প্রবেশের পর প্রথম রক্তে ট্রফোজয়েট দেখা দেওয়া এবং প্রথম জ্বরের লক্ষণ প্রকাশের মধ্যবর্তী সময়', diseaseOrHost: 'ম্যালেরিয়ার ডায়াগনোসিস ও ইনকিউবেশন মূল্যায়ন', keyMechanism: 'P. falciparum-এর ইনকিউবেশন সবচেয়ে কম (৮–১২ দিন) এবং P. vivax-এর ১২–১৫ দিন' },
    { agent: 'সিসমোগ্রাফ নয়—এলিসা (ELISA) ও RT-PCR', typeOrShape: 'যথাক্রমে অ্যান্টিজেন-অ্যান্টিবডি বিক্রিয়া ও রিভার্স-ট্রান্সক্রিপশন রিয়েল-টাইম পলিমারেজ চেইন রিঅ্যাকশন', diseaseOrHost: 'HIV, ডেঙ্গু NS1 ও COVID-19 ভাইরাস নিশ্চিতকরণ পরীক্ষা', keyMechanism: 'RT-PCR ভাইরাল RNA-কে সরাসরি শনাক্ত করে বলে গোল্ড স্ট্যান্ডার্ড পরীক্ষা' },
    { agent: 'রাইস ব্লাস্ট ও গমের ব্ল্যাক স্টেম রাস্ট', typeOrShape: 'যথাক্রমে Magnaporthe oryzae এবং Puccinia graminis ছত্রাক দ্বারা সৃষ্ট রোগ', diseaseOrHost: 'প্রধান দানাদার খাদ্যশস্যের ধ্বংসাত্মক ছত্রাকজনিত রোগ', keyMechanism: 'পাকসিনিয়ার জীবনচক্র ম্যাক্রোসাইক্লিক ও বার্বেরি-গম দুটি পোষকে সম্পন্ন হয়' },
    { agent: 'ক্লোরেলা (Chlorella vulgaris)', typeOrShape: 'এককোষী অচল সবুজ শৈবাল (কাপ-আকৃতির ক্লোরোপ্লাস্ট)', diseaseOrHost: 'মহাকাশযান ও বায়োরিঅ্যাক্টরে O₂ উৎপাদন ও এককোষী আমিষ (SCP)', keyMechanism: 'মেলভিন কেলভিন C₁₄ তেজস্ক্রিয় কার্বন ব্যবহার করে এর মধ্যেই কেলভিন চক্র আবিষ্কার করেন' },
    { agent: 'আগার-আগার (Agar-Agar) ও অ্যালজিনেট', typeOrShape: 'যথাক্রমে Gelidium/Gracilaria লোহিত শৈবাল ও Laminaria/Sargassum বাদামি শৈবাল থেকে প্রাপ্ত পলিস্যাকারাইড', diseaseOrHost: 'মাইক্রোবায়োলজি মিডিয়া, টিস্যু কালচার ও খাদ্য-আইসক্রিম শিল্প', keyMechanism: 'উচ্চ তাপমাত্রায় গলে ও সাধারণ কক্ষ তাপমাত্রায় অদ্রবণীয় জেল গঠন করে' },
  ];
  const mType = microbes.map((m) => m.typeOrShape);
  const mHost = microbes.map((m) => m.diseaseOrHost);
  const mMech = microbes.map((m) => m.keyMechanism);
  const mAgent = microbes.map((m) => m.agent);
  microbes.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `অণুজীবতত্ত্ব অনুসারে "${m.agent}"-এর গাঠনিক ও জৈবিক প্রকৃতি কোনটি?`,
        correct: m.typeOrShape,
        distractors: pickPool(m.typeOrShape, mType, idx + 2),
        explanation: `${m.agent}-এর গঠন প্রকৃতি: ${m.typeOrShape}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · অণুজীব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${m.agent}" প্রধানত কোন রোগ সৃষ্টি বা কোন পোষক-শিল্পের সাথে সরাসরি জড়িত?`,
        correct: m.diseaseOrHost,
        distractors: pickPool(m.diseaseOrHost, mHost, idx + 4),
        explanation: `${m.agent} → ${m.diseaseOrHost}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রোগতত্ত্ব ও প্রয়োগ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `মেডিকেল ভর্তি পরীক্ষার দৃষ্টিতে "${m.agent}"-এর ক্রিয়াকৌশল বা অনন্য বৈশিষ্ট্য কোনটি?`,
        correct: m.keyMechanism,
        distractors: pickPool(m.keyMechanism, mMech, idx + 6),
        explanation: `${m.agent}: ${m.keyMechanism}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · আণবিক ক্রিয়াকৌশল',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${m.keyMechanism}" — বর্ণিত প্রক্রিয়াটি কোন অণুজীব বা অণুজীবীয় তত্ত্বের সাথে যুক্ত?`,
        correct: m.agent,
        distractors: pickPool(m.agent, mAgent, idx + 8),
        explanation: `এই বিবরণ ${m.agent}-এর জন্য প্রযোজ্য।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · শনাক্তকরণ',
      })
    );
  });

  // 2. Algae, Fungi, Bryophyta, Pteridophyta & Gymnosperm Life-Cycle Matrix (60 entries × 4 = 240 MCQs)
  const cryptogams: {
    tax: string;
    ch: Bio1Ch;
    group: string;
    structure: string;
    lifeFeature: string;
  }[] = [
    { tax: 'Ulothrix zonata', ch: 'bio1_ch5_algae_fungi', group: 'Chlorophyta (অশাখ সূত্রাকার সবুজ শৈবাল)', structure: 'গার্ডল বা বেল্ট-আকৃতির ক্লোরোপ্লাস্ট (একাধিক পাইরেনয়েড) ও বর্ণহীন হোল্ডফাস্ট', lifeFeature: 'চতুর্ফ্ল্যাজেলাযুক্ত ম্যাক্রোজুস্পোর এবং দ্বিফ্ল্যাজেলাযুক্ত আইসোগ্যামি যৌন জনন (হ্যাপ্লোন্টিক)' },
    { tax: 'Spirogyra', ch: 'bio1_ch5_algae_fungi', group: 'Chlorophyta (সর্পিল ক্লোরোপ্লাস্টযুক্ত সবুজ শৈবাল)', structure: 'অশাখ সূত্রাকার দেহ ও সর্পিলাকার (Spiral) রিবন ক্লোরোপ্লাস্ট; হোল্ডফাস্টহীন ("পুকুরের রেশম")', lifeFeature: 'ফ্ল্যাজেলাবিহীন জনন কোষ ও মই-সদৃশ স্কেলারিফর্ম কনজুগেশনের মাধ্যমে জাইগোস্পোর গঠন' },
    { tax: 'Oedogonium', ch: 'bio1_ch5_algae_fungi', group: 'Chlorophyta (ক্যাপ-সেলযুক্ত সূত্রাকার শৈবাল)', structure: 'কোষের শীর্ষে ক্যাপ (Cap cell) ও জালিকাকার ক্লোরোপ্লাস্ট', lifeFeature: 'অ্যান্যান্দ্রাস (বামন পুং-উদ্ভিদসহ) ও স্টেফানোকন্ট বহুপক্ষ্মল (ফ্ল্যাজেলা-বলয়) জুস্পোর' },
    { tax: 'Sargassum', ch: 'bio1_ch5_algae_fungi', group: 'Phaeophyta (বাদামি শৈবাল / গালফ উইড)', structure: 'কান্ডসদৃশ, পাতাসদৃশ ও ভাসমান বায়ুথলি (Air bladder) বিশিষ্ট ডিপ্লয়েড দেহ', lifeFeature: 'রঞ্জক ফিউকোজ্যান্থিন, সঞ্চিত খাদ্য ল্যামিনারিন ও ম্যানিটল (আয়োডিন ও অ্যালজিনের উৎস)' },
    { tax: 'Polysiphonia', ch: 'bio1_ch5_algae_fungi', group: 'Rhodophyta (লোহিত শৈবাল)', structure: 'বহুসাইফনযুক্ত কোষীয় নল ও ক্ল্যাম্প/পিট সংযোগ (সচল ফ্ল্যাজেলা দশা সম্পূর্ণ অনুপস্থিত)', lifeFeature: 'কার্পোস্পোরোফাইটসহ ত্রিস্তরীয় (Triphasic) জনুঃক্রম ও ফ্লোরিডিয়ান স্টার্চ সঞ্চয়' },
    { tax: 'Volvox', ch: 'bio1_ch5_algae_fungi', group: 'Chlorophyta (সচল কলোনিয়াল সিনোবিয়াম শৈবাল)', structure: 'নির্দিষ্ট সংখ্যক কোষবিশিষ্ট ফাঁপা গোলকাকার সিনোবিয়াম (প্রোটোপ্লাজমিক সেতুযুক্ত)', lifeFeature: 'উওগ্যামাস (Oogamous) যৌন জনন ও মাতৃকলোনির ভেতরে অপত্য কলোনি গঠন' },
    { tax: 'Agaricus campestris (মাশরুম)', ch: 'bio1_ch5_algae_fungi', group: 'Basidiomycota (ব্যাসিডিওমাইকোটা ছত্রাক)', structure: 'মাটির নিচে মাইসেলিয়াম ও ওপরে ছাতার মতো ফ্রুটিং বডি (ব্যাসিডিওকার্প — স্টাইপ, পাইলিয়াস, গিল)', lifeFeature: 'প্রতিটি ব্যাসিডিয়ামে ডিক্যারিওটিক থেকে মায়োসিস হয়ে ৪টি বহিস্থ ব্যাসিডিওস্পোর জন্মে' },
    { tax: 'Saccharomyces cerevisiae (ইস্ট)', ch: 'bio1_ch5_algae_fungi', group: 'Ascomycota (এককোষী অ্যাসকোমাইসিটিস ছত্রাক)', structure: 'মাইসেলিয়ামবিহীন গোলাকার/ডিম্বাকার এককোষী ছত্রাক (কোষপ্রাচীর কাইটিন ও ম্যানান)', lifeFeature: 'মুকুলোদগম (Budding) দ্বারা দ্রুত অযৌন জনন ও হ্যাপ্লো-ডিপ্লোবায়োন্টিক জনুঃক্রম (বেকারি ও বায়োটেক)' },
    { tax: 'Penicillium notatum / chrysogenum', ch: 'bio1_ch5_algae_fungi', group: 'Ascomycota (নীল-সবুজ ছাঁচ ছত্রাক)', structure: 'প্রস্থপ্রাচীরযুক্ত (Septate) শাখান্বিত হাইফি ও ঝাঁটার ন্যায় কনিডিওফোর (ফায়ালাইড)', lifeFeature: 'বহিঃস্থ শৃঙ্খলাকার কনিডিয়া দিয়ে অযৌন জনন ও পেনিসিলিন অ্যান্টিবায়োটিক নিঃসরণ' },
    { tax: 'Mucor / Rhizopus (রুটি ছত্রাক)', ch: 'bio1_ch5_algae_fungi', group: 'Zygomycota (সিনোসাইটিক প্রস্থপ্রাচীরহীন ছত্রাক)', structure: 'প্রস্থপ্রাচীরহীন বহুনউক্লিয়াসযুক্ত সিনোসাইটিক মাইসেলিয়াম ও স্পোরাঞ্জিওফোর', lifeFeature: 'গ্যামেটানজিয়াল কপুলেশনের মাধ্যমে ডিপ্লয়েড জাইগোস্পোর গঠন' },
    { tax: 'Phytophthora infestans', ch: 'bio1_ch5_algae_fungi', group: 'Oomycota (ওয়াটার মোল্ড — ছত্রাকসদৃশ)', structure: 'কাইটিনের বদলে সেলুলোজযুক্ত কোষপ্রাচীর ও দ্বিফ্ল্যাজেলাযুক্ত (হেটেরোকন্ট) জুস্পোর', lifeFeature: '১৮৪৫ সালের ঐতিহাসিক আইরিশ আলু দুর্ভিক্ষের মূল কারণ (আলুর বিলম্বিত ধসা / Late Blight)' },
    { tax: 'Aspergillus flavus', ch: 'bio1_ch5_algae_fungi', group: 'Ascomycota / Deuteromycota (কালো-হলদে ছাঁচ)', structure: 'অশাখ কনিডিওফোরের মাথায় স্ফীত ভেসিকল ও রেডিয়াল স্টেরিগমাটা', lifeFeature: 'সঞ্চিত চীনাবাদাম-শস্যে মারাত্মক কার্সিনোজেনিক "অ্যাফ্লাটক্সিন" (Aflatoxin) তৈরি করে' },
    { tax: 'Helminthosporium oryzae', ch: 'bio1_ch5_algae_fungi', group: 'Deuteromycota (অপূর্ণাঙ্গ ছত্রাক)', structure: 'বহুকোষী মাকু-সদৃশ গাঢ় বাদামি কনিডিয়া (ফ্রাগমোস্পোর)', lifeFeature: '১৯৪৩ সালের বাংলায় তেতাল্লিশের দুর্ভিক্ষের অন্যতম কারণ (ধানের বাদামি দাগ / Brown Spot রোগ)' },
    { tax: 'লাইকেন — ক্রাসটোজ (Crustose)', ch: 'bio1_ch5_algae_fungi', group: 'শৈবাল (ফাইকোবায়ন্ট) + ছত্রাক (মাইকোবায়ন্ট) মিথোজীবী', structure: 'পাথর বা গাছের ছালে শক্তভাবে লেগে থাকা পাতলা স্তর (যেমন Graphis, Rhizocarpon)', lifeFeature: 'জেরোসিরি উদ্ভিজ্জ অনুক্রমের (Ecological Succession) প্রথম অগ্রদূত ও SO₂ দূষণ সূচক' },
    { tax: 'লাইকেন — ফ্রুটিকোজ (Fruticose)', ch: 'bio1_ch5_algae_fungi', group: 'উদ্ভিদবৎ ঝোপালো বা ঝুলন্ত মিথোজীবী লাইকেন', structure: 'বেলনাকার শাখান্বিত থ্যালাস (যেমন Usnea ও রেইনডিয়ার মস Cladonia)', lifeFeature: 'লিটমাস পেপার (Roccella থেকে), সুগন্ধি ও তুন্দ্রা অঞ্চলের বল্গা হরিণের খাদ্য' },
    { tax: 'মাইকোরাইজা (Mycorrhiza — Ecto & Endo/VAM)', ch: 'bio1_ch5_algae_fungi', group: 'উচ্চতর উদ্ভিদের মূল ও ছত্রাকের মিথোজীবিতা', structure: 'হাইফি মূলের চারপাশে (হার্টিগ নেট) বা কর্টেক্স কোষের ভেতরে (আর্বাস্কুল) প্রবেশ করে', lifeFeature: 'উদ্ভিদকে মাটি থেকে ফসফরাস (P), জিংক ও পানি শোষণে বহু গুণ সাহায্য করে (বিনিময়ে শর্করা নেয়)' },
    { tax: 'Riccia (ব্রায়োফাইটা — লিভারওয়ার্ট)', ch: 'bio1_ch6_bryo_pterido', group: 'Hepaticopsida (সবচেয়ে সরল ব্রায়োফাইট)', structure: 'দ্ব্যাগ্র শাখান্বিত (Dichotomous) প্রোস্ট্রেট থ্যালাস ও এককোষী মসৃণ-টিউবারকুলেট রাইজয়েড', lifeFeature: 'স্পোরোফাইট কেবল ক্যাপসুল (ফুট ও সিটা অনুপস্থিত) এবং সম্পূর্ণ গ্যামিটোফাইটের ওপর নির্ভরশীল' },
    { tax: 'Marchantia (লিভারওয়ার্ট)', ch: 'bio1_ch6_bryo_pterido', group: 'Hepaticopsida (ব্রায়োফাইটা)', structure: 'থ্যালাসের পৃষ্ঠে পেয়ালাকৃতি জেমা কাপ (Gemma cup) এবং অ্যান্থেরিডিওফোর-আর্কিগোনিওফোর ছাতা', lifeFeature: 'স্পোর ছাড়াতে হাইগ্রোস্কোপিক ইলেটার (Elaters) নামক সর্পিলাকার কোষ সাহায্য করে' },
    { tax: 'Anthoceros (হর্নওয়ার্ট)', ch: 'bio1_ch6_bryo_pterido', group: 'Anthocerotopsida (ব্রায়োফাইটা)', structure: 'থ্যালাসের কোষে পাইরেনয়েডযুক্ত একটিমাত্র বৃহৎ ক্লোরোপ্লাস্ট ও Nostoc কলোনি', lifeFeature: 'শিং-আকৃতির লম্বা স্পোরোফাইটের গোড়ায় ভাজক টিস্যু ও কেন্দ্রে কলিউমেলা থাকে' },
    { tax: 'Polytrichum / Sphagnum (মস)', ch: 'bio1_ch6_bryo_pterido', group: 'Bryopsida (মসবর্গীয় উদ্ভিদ)', structure: 'বহুকোষী তির্যক প্রস্থপ্রাচীরযুক্ত রাইজয়েড ও পাতা-কাণ্ডসদৃশ (কাউলিড-ফাইলিড) গ্যামিটোফাইট', lifeFeature: 'অঙ্কুরিত স্পোর থেকে প্রথমে সূত্রাকার প্রোটোনেমা হয়; Sphagnum পিট কয়লা ও জলধারণকারী ব্যান্ডেজ দেয়' },
    { tax: 'Pteris (সান ফার্ন)', ch: 'bio1_ch6_bryo_pterido', group: 'Pterophyta / Polypodiopsida (ভাস্কুলার অপুষ্পক উদ্ভিদ)', structure: 'ভূগর্ভস্থ রাইজোম (র‍্যামেন্টা শল্কপত্রযুক্ত), কচি পাতায় কুণ্ডলিত ক্রোজিয়ার (সারসিনেট ভার্নেশন)', lifeFeature: 'পত্রকের কিনারায় বাদামি সোরাস (ফলস ইন্ডুসিয়াম আবৃত) ও হৃদপিণ্ডাকার প্রোথ্যালাস (হোমোস্পোরাস)' },
    { tax: 'Selaginella (স্পাইক মস / পুনরুজ্জীবী উদ্ভিদ)', ch: 'bio1_ch6_bryo_pterido', group: 'Lycophyta (টেরিডোফাইটা)', structure: 'ক্ষুদ্র লিগিউলযুক্ত মাইক্রোফিল পাতা ও রাইজোফোর (মূল-কাণ্ড মধ্যবর্তী অঙ্গ)', lifeFeature: 'হেটেরোস্পোরাস (মাইক্রোস্পোর ও মেগাস্পোর সৃষ্টি) যা বীজ-বৈশিষ্ট্যের পূর্বসূরি (Seed Habit)' },
    { tax: 'Equisetum (হর্সটেইল)', ch: 'bio1_ch6_bryo_pterido', group: 'Sphenophyta (টেরিডোফাইটা)', structure: 'পর্ব ও পর্বমধ্যযুক্ত খাঁজকাটা সিলিকাময় কাণ্ড (স্কাউরিং রাশ)', lifeFeature: 'শীর্ষস্থ স্ট্রোবিলাস এবং রিবনযুক্ত ৪টি হাইগ্রোস্কোপিক ইলেটারবিশিষ্ট স্পোর' },
    { tax: 'Azolla (জলজ ফার্ন)', ch: 'bio1_ch6_bryo_pterido', group: 'Pterophyta (ভাসমান জলজ ফার্ন)', structure: 'ক্ষুদ্র ভাসমান পাতার গহ্বরে Anabaena azollae সায়ানোব্যাকটেরিয়া ধারণ করে', lifeFeature: 'জৈব-সার হিসেবে ধানক্ষেতে প্রচুর পরিমাণে বায়বীয় নাইট্রোজেন সংযোজন করে' },
    { tax: 'Cycas revoluta / pectinata', ch: 'bio1_ch7_angiosperm', group: 'Cycadophyta (আদিম নগ্নবীজী — "জীবন্ত জীবাশ্ম")', structure: 'অশাখ কাণ্ড, পক্ষল যৌগিক পাতা (সারসিনেট ভার্নেশনসহ) ও ভূ-পৃষ্ঠের কাছে প্রবালসদৃশ কোরালয়েড মূল', lifeFeature: 'উদ্ভিদজগতে বৃহত্তম শুক্রাণু (লাটিমের মতো বহুপক্ষ্মল) ও বৃহত্তম ডিম্বক (গর্ভাশয়হীন)' },
    { tax: 'Pinus (পাইন বৃক্ষ)', ch: 'bio1_ch7_angiosperm', group: 'Coniferophyta (শঙ্কুযুক্ত নগ্নবীজী)', structure: 'বামন শাখায় সূচাকার পাতা ও কাঠের মধ্যে প্রচুর রেজিন নালি (Resin ducts)', lifeFeature: 'সালফার ঝড়ের মতো পক্ষল পরাগরেণু, সাইফনোগ্যামি (অচল পুংগ্যামেট) ও ৪–১২ বীজপত্রযুক্ত বীজ' },
    { tax: 'Gnetum (নেটাম)', ch: 'bio1_ch7_angiosperm', group: 'Gnetophyta (উন্নত নগ্নবীজী)', structure: 'দ্বিবীজপত্রী আবৃতবীজীর মতো প্রশস্ত জালিকা শিরাবিন্যাসযুক্ত পাতা ও জাইলেমে সত্যিকারের ভেসেল', lifeFeature: 'নগ্নবীজী ও আবৃতবীজীর সংযোগকারী সেতু (সিম্পল ডাবল ফার্টিলাইজেশন-সদৃশ প্রক্রিয়া)' },
    { tax: 'Ginkgo biloba (মেইডেনহেয়ার ট্রি)', ch: 'bio1_ch7_angiosperm', group: 'Ginkgophyta (একক জীবিত প্রজাতিবিশিষ্ট নগ্নবীজী)', structure: 'পাখার (Fan) মতো দ্ব্যাগ্র শিরাযুক্ত পর্ণমোচী পাতা', lifeFeature: 'স্মৃতিশক্তি ও রক্তসঞ্চালন বর্ধক ওষুধ ও হিরোশিমা বোমা-সহিষ্ণু "জীবন্ত জীবাশ্ম"' },
    { tax: 'Chlamydomonas', ch: 'bio1_ch5_algae_fungi', group: 'Chlorophyta (সচল এককোষী শৈবাল)', structure: 'দুটি অগ্রস্থ সমান ফ্ল্যাজেলা, লাল চক্ষুবিন্দু (Stigma) ও পেয়ালাকৃতি ক্লোরোপ্লাস্ট', lifeFeature: 'বিরূপ পরিবেশে অচল মিউসিলেজ আবরণে পামেলা দশা (Palmella stage) ধারণ করে' },
    { tax: 'Diatoms (Bacillariophyta — "সমুদ্রের রত্ন")', ch: 'bio1_ch5_algae_fungi', group: 'Chrysophyta / ডায়াটম শৈবাল', structure: 'সাবানের বাক্সের মতো দুটি অর্ধাংশ (Epitheca ও Hypotheca) বিশিষ্ট সিলিকা (SiO₂) কোষপ্রাচীর', lifeFeature: 'সমুদ্রে সর্বাধিক প্রাথমিক উৎপাদক এবং মৃত দেহ "ডায়াটোমেশাস আর্থ" (ফিল্টার ও ডিনামাইটে) তৈরি করে' },
    { tax: 'Neurospora crassa', ch: 'bio1_ch5_algae_fungi', group: 'Ascomycota ("উদ্ভিদজগতের ড্রসোফিলা")', structure: 'অর্ডার্ড (Ordered) অ্যাসকাসে সারিবদ্ধ ৮টি অ্যাসকোস্পোর ধারণকারী লাল রুটি ছত্রাক', lifeFeature: 'বিডল ও টাটাম এর ওপর কাজ করে "এক জিন-এক এনজাইম" (One gene-one enzyme) মতবাদ প্রমাণ করেন' },
    { tax: 'Ustilago ও Puccinia', ch: 'bio1_ch5_algae_fungi', group: 'Basidiomycota (পরজীবী ছত্রাক)', structure: 'মরিচা ও ঝুল রোগ সৃষ্টিকারী (যথাক্রমে স্টেম রাস্ট ও লুজ স্মাট)', lifeFeature: 'পাকসিনিয়া পাঁচ প্রকারের স্পোর (Uredospore, Teleutospore, Basidiospore, Pycniospore, Aeciospore) তৈরি করে' },
    { tax: 'ক্যাপ-সেল বনাম হেটারোথ্যালিক ও হোমোথ্যালিক ছত্রাক', ch: 'bio1_ch5_algae_fungi', group: 'ছত্রাকের যৌন জনন বৈশিষ্ট্য (Blakeslee)', structure: 'প্লাজমোগ্যামি (সাইটোপ্লাজম মিলন), ক্যারিওগ্যামি (নিউক্লিয়াস মিলন) ও মায়োসিস', lifeFeature: 'উচ্চতর ছত্রাকে (Ascomycota/Basidiomycota) ক্যারিওগ্যামি বিলম্বিত হয়ে (n+n) ডিক্যারিওফেজ সৃষ্টি হয়' },
    { tax: 'ব্রায়োফাইটার স্পোরোফাইট (Riccia vs Polytrichum)', ch: 'bio1_ch6_bryo_pterido', group: 'ব্রায়োফাইটার বিবর্তনিক স্পোরোফাইট গ্রেড', structure: 'Riccia-তে কেবল ক্যাপসুল; Marchantia-তে ফুট-সিটা-ক্যাপসুল; মসে পেরিস্টোম দাঁত ও ক্যালিপ্ট্রা', lifeFeature: 'অর্থাৎ Riccia সবচেয়ে আদিম (সরলতম) ও মস সবচেয়ে বিবর্তিত ও উন্নত স্পোরোফাইট বিশিষ্ট' },
    { tax: 'প্রোথ্যালাস (Prothallus of Pteris)', ch: 'bio1_ch6_bryo_pterido', group: 'ফার্নের স্বাধীন ও স্বভোজী গ্যামিটোফাইট', structure: 'সবুজ হৃদপিণ্ডাকার ক্ষুদ্র দেহ (অঙ্কীয় তলে রাইজয়েড, খাঁজের কাছে আর্কিগোনিয়াম, গোড়ায় অ্যান্থেরিডিয়াম)', lifeFeature: 'মসের প্রোটোনেমা থেকে ভিন্নভাবে সরাসরি স্বভোজী যৌন দশায় পূর্ণ হয় (পানি ছাড়া নিষেক সম্ভব নয়)' },
    { tax: 'সাইকাসের পুং ও স্ত্রী জনন অঙ্গের তুলনা', ch: 'bio1_ch7_angiosperm', group: 'Cycas জনন অঙ্গ (ভিন্নবাসী / Dioecious)', structure: 'অসংখ্য মাইক্রোস্পোরোফিল মিলিত হয়ে শীর্ষে সুস্পষ্ট পুং-স্ট্রোবিলাস (কোন) গঠন করে', lifeFeature: 'মেগাস্পোরোফিলগুলো কোণ তৈরি করে না বরং ফণা-সদৃশ হয়ে আলগা মুকুট আকারে কাণ্ডের শীর্ষে সাজানো থাকে' },
    { tax: 'ডায়াটাইপ নয়—র‍্যাফাইড, সিস্টোলিথ ও লিথোসিস্ট', ch: 'bio1_ch1_cell', group: 'উদ্ভিদ কোষের নির্জীব বর্জ্য কেলাস', structure: 'ক্যালসিয়াম অক্সালেটের সূঁচালো কেলাস (র‍্যাফাইড — কচু) ও ক্যালসিয়াম কার্বনেটের আঙুর-থোকা (সিস্টোলিথ — বট)', lifeFeature: 'তৃণভোজী প্রাণীর হাত থেকে পাতাকে সুরক্ষা দেয় ও কোষের অতিরিক্ত Ca²⁺ প্রশমন করে' },
    { tax: 'ব্রায়োফাইটা ও টেরিডোফাইটায় "উদ্ভিদজগতের উভচর" বনাম "সংবহনশীল অপুষ্পক"', ch: 'bio1_ch6_bryo_pterido', group: 'স্থলজ অভিযোজনের দুই প্রধান ধাপ', structure: 'ব্রায়োফাইটে জাইলেম-ফ্লোয়েম নেই; টেরিডোফাইটে সত্যিকারের মূল-কাণ্ড-পাতা ও ভাস্কুলার টিস্যু বিদ্যমান', lifeFeature: 'উভয়েরই ফ্ল্যাজেলাযুক্ত শুক্রাণু (অ্যান্থেরোজয়েড) ডিম্বাণুতে সাঁতার কেটে যেতে মুক্ত জলের প্রয়োজন হয়' },
    { tax: 'অ্যাসকোকার্পের ধরন (Cleistothecium, Perithecium, Apothecium)', ch: 'bio1_ch5_algae_fungi', group: 'Ascomycota ফ্রুটিং বডি শ্রেণিবিন্যাস', structure: 'যথাক্রমে সম্পূর্ণ বদ্ধ গোলক (Penicillium), ফ্লাস্ক-আকৃতির (Neurospora) ও পেয়ালাকৃতি উন্মুক্ত (Peziza)', lifeFeature: 'প্রতিটি অ্যাসকাসের ভেতরে ক্যারিয়োগ্যামি ও মায়োসিসের পর ৮টি অ্যাসকোস্পোর বিন্যস্ত থাকে' },
    { tax: 'ক্লোরোপ্লাস্ট (গ্রানা + স্ট্রোমা) বনাম পাইরেনয়েড (Pyrenoid)', ch: 'bio1_ch5_algae_fungi', group: 'শৈবাল ক্লোরোপ্লাস্টের বিশেষ শর্করা-ঘনীভূত অঙ্গ', structure: 'কেন্দ্রীয় প্রোটিন কোর (প্রধানত RuBisCO) ও চারপাশে শ্বেতসার (Starch) আবরণ', lifeFeature: 'প্রায় সকল সবুজ শৈবাল ও Anthoceros-এ CO₂ ঘনীভূত করে সালোকসংশ্লেষ দক্ষতা বাড়ায়' },
    { tax: 'অ্যাপোগ্যামি (Apogamy) বনাম অ্যাপোস্পোরি (Apospory)', ch: 'bio1_ch6_bryo_pterido', group: 'ফার্নের স্বাভাবিক জনুঃক্রমের ব্যতিক্রম', structure: 'নিষেক ছাড়াই গ্যামিটোফাইটের (n) দেহকোষ থেকে স্পোরোফাইট সৃষ্টি অ্যাপোগ্যামি; স্পোর ছাড়াই ডিপ্লয়েড স্পোরোফাইট থেকে গ্যামিটোফাইট সৃষ্টি অ্যাপোস্পোরি', lifeFeature: 'বিকল্প প্রজনন পথ হিসেবে প্লায়েডি স্তর (n বনাম 2n) পরিবর্তন ছাড়াই চক্রে কাজ করে' },
    { tax: 'সাইকাসের ট্রান্সফিউশন টিস্যু (Transfusion Tissue)', ch: 'bio1_ch7_angiosperm', group: 'Cycas পর্ণপত্রকের পার্শ্বীয় পানি-পরিবহন কলা', structure: 'পার্শ্বীয় শিরা না থাকায় মধ্যশিরা থেকে কিনারার দিকে অনুভূমিকভাবে বিস্তৃত ট্রাকিড ও প্যারেনকাইমা', lifeFeature: 'নগ্নবীজী সূঁচালো/চর্মবৎ পাতায় পাশ্বীয় পানি-বণ্টন সমস্যা সমাধানকারী বিশেষায়িত টিস্যু' },
    { tax: 'পেরিক্সিপ্লাজম নয়—কেলাসাকার অ্যামাইলাজ নয়—প্লাজমোডেসমাটা ও পিট ফিল্ড', ch: 'bio1_ch1_cell', group: 'উদ্ভিদ কোষপ্রাচীরের সিমপ্লাস্টিক সংযোগ', structure: 'এন্ডোপ্লাজমিক রেটিকুলামের ডেসমোটিউবিউল-সমৃদ্ধ সূক্ষ্ম প্রোটোপ্লাজমীয় সূতা', lifeFeature: 'পাশাপাশি দুটি উদ্ভিদ কোষের মধ্যে পানি, হরমোন, mRNA ও ছোট আয়ন সরাসরি চলাচলের সেতু' },
    { tax: 'ভলিউটিন দানা (Metachromatic granules) ও গ্লাইকোক্যালিক্স', ch: 'bio1_ch4_microbe', group: 'ব্যাকটেরিয়াল ইনক্লুশন বডি ও বহিরাবরণ', structure: 'পলিফসফেট সঞ্চয়কারী গ্র্যানিউল ও কোষের বাইরের স্লাইম লেয়ার / ক্যাপসুল', lifeFeature: 'স্লাইম লেয়ার আলগা ও শুষ্কতা-প্রতিরোধী; ক্যাপসুল দৃঢ় ও রোগসৃষ্টিকারী সক্ষমতা বাড়ায়' },
    { tax: 'কোষতত্ত্ব (Schleiden, Schwann, Virchow)', ch: 'bio1_ch1_cell', group: 'আধুনিক জীববিজ্ঞানের মৌলিক ভিত্তি (১৮৩৮–১৮৫৫)', structure: 'সকল জীব এক বা একাধিক কোষে গঠিত; কোষ জীবের গঠন ও কার্যের একক', lifeFeature: '"Omnis cellula-e-cellula" (পূর্ববর্তী কোষ থেকেই নতুন কোষের সৃষ্টি — রুডলফ ভার্চো)' },
  ];
  const crGroup = cryptogams.map((c) => c.group);
  const crStruct = cryptogams.map((c) => c.structure);
  const crLife = cryptogams.map((c) => c.lifeFeature);
  const crTax = cryptogams.map((c) => c.tax);
  cryptogams.forEach((c, idx) => {
    const vl = c.ch === 'bio1_ch1_cell' || c.ch === 'bio1_ch4_microbe' ? 'mitosis_cell' : 'photosynthesis';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `উদ্ভিদ শ্রেণিতত্ত্বে "${c.tax}" নিচের কোন শ্রেণি বা গোষ্ঠীর অন্তর্ভুক্ত?`,
        correct: c.group,
        distractors: pickPool(c.group, crGroup, idx + 2),
        explanation: `${c.tax} হলো ${c.group}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৫–৭ · শ্রেণিবিন্যাস',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `অঙ্গসংস্থানিক বা কোষীয় গঠনে "${c.tax}"-এর অন্যতম প্রধান বৈশিষ্ট্য কোনটি?`,
        correct: c.structure,
        distractors: pickPool(c.structure, crStruct, idx + 4),
        explanation: `${c.tax}-এর গঠন বৈশিষ্ট্য: ${c.structure}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অঙ্গসংস্থান ও গঠন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `জীবনচক্র, জনন ও অর্থনৈতিক গুরুত্বের বিচারে "${c.tax}" সম্পর্কে কোনটি যথার্থ?`,
        correct: c.lifeFeature,
        distractors: pickPool(c.lifeFeature, crLife, idx + 6),
        explanation: `${c.tax}: ${c.lifeFeature}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · জীবনচক্র ও গুরুত্ব',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: c.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${c.lifeFeature}" — এই বিশেষ বৈশিষ্ট্যটি কোন উদ্ভিদ বা ছত্রাক গোষ্ঠীর সাথে সম্পৃক্ত?`,
        correct: c.tax,
        distractors: pickPool(c.tax, crTax, idx + 8),
        explanation: `"${c.lifeFeature}" মূলত ${c.tax}-এ দেখা যায়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · জীবনচক্র বিশ্লেষণ',
      })
    );
  });

  // 3. Plant Tissue, Anatomy, Embryology & Biotechnology Matrix (110 entries × 4 = 440 MCQs)
  const anatBiotech: {
    term: string;
    ch: Bio1Ch;
    locOrType: string;
    funcOrMech: string;
    distinguish: string;
  }[] = [
    { term: 'প্রোমেরিস্টেম ও প্রাইমারি মেরিস্টেম', ch: 'bio1_ch8_tissue', locOrType: 'মূল ও কাণ্ডের একদম অগ্রভাগে ভ্রূণীয় অঞ্চলে', funcOrMech: 'উদ্ভিদের প্রাথমিক দৈর্ঘ্য বৃদ্ধি ও প্রোটোডার্ম-প্রোক্যাম্বিয়াম-গ্রাউন্ড মেরিস্টেম তৈরি করা', distinguish: 'প্রোক্যাম্বিয়াম থেকে জাইলেম-ফ্লোয়েম ও প্রোটোডার্ম থেকে এপিডার্মিস সৃষ্টি হয়' },
    { term: 'ইন্টারক্যালারি (নিবেশিত) ভাজক টিস্যু', ch: 'bio1_ch8_tissue', locOrType: 'ঘাস, ধান, বাঁশ ও পুদিনার পর্ব ও পাতার গোড়ায় দুটি স্থায়ী টিস্যুর মাঝে', funcOrMech: 'তৃণভোজী প্রাণী ঘাসের ডগা খেয়ে ফেললেও পুনরায় পর্বমধ্য লম্বা করা', distinguish: 'একবীজপত্রী উদ্ভিদের দ্রুত দৈর্ঘ্য বৃদ্ধিতে প্রাইমারি ভাজক টিস্যুর উদাহরণ' },
    { term: 'ভাস্কুলার ক্যাম্বিয়াম ও কর্ক ক্যাম্বিয়াম (ফেলোজেন)', ch: 'bio1_ch8_tissue', locOrType: 'দ্বিবীজপত্রী ও নগ্নবীজী কাণ্ড-মূলের পার্শ্বীয় অংশে', funcOrMech: 'সেকেন্ডারি বৃদ্ধি ঘটিয়ে কাণ্ডের প্রস্থ (বেড়), সেকেন্ডারি কাঠ ও পেরিডার্ম-বাকল তৈরি করা', distinguish: 'ফেলোজেন বাইরে ফেলোম (কর্ক) ও ভেতরে ফেলোডার্ম সৃষ্টি করে' },
    { term: 'প্যারেনকাইমা (অ্যারেনকাইমা ও ক্লোরেনকাইমা)', ch: 'bio1_ch8_tissue', locOrType: 'উদ্ভিদের কর্টেক্স, পিথ, মেসোফিল ও জলজ উদ্ভিদের কান্ডে', funcOrMech: 'খাদ্য সঞ্চয়, সালোকসংশ্লেষণ (ক্লোরেনকাইমা) ও জলজ উদ্ভিদে ভাসমানতা (অ্যারেনকাইমা)', distinguish: 'পাতলা সেলুলোজ প্রাচীর ও আন্তঃকোষীয় ফাঁকযুক্ত জীবিত সমব্যাসীয় কোষ' },
    { term: 'কোলেনকাইমা (Collenchyma)', ch: 'bio1_ch8_tissue', locOrType: 'কচি দ্বিবীজপত্রী কাণ্ডের অধঃত্বকে (Hypodermis) ও পাতার বৃন্তে', funcOrMech: 'বর্ধনশীল কচি অঙ্গকে ভেঙে পড়া থেকে রক্ষা করে নমনীয় যান্ত্রিক দৃঢ়তা দেওয়া', distinguish: 'সেলুলোজ, হেমিসেলুলোজ ও পেকটিন জমে কোষের কোণাগুলো অসমভাবে পুরু ও জীবিত থাকে' },
    { term: 'স্ক্লেরেনকাইমা ফাইবার ও স্ক্লেরাইড (স্টোন সেল)', ch: 'bio1_ch8_tissue', locOrType: 'জাইলেম-ফ্লোয়েম, বীজত্বক ও পেয়ারা-নাশপাতির শাঁসে', funcOrMech: 'লিগনিন-যুক্ত সুষম পুরু প্রাচীরসহ পূর্ণবয়স্ক অঙ্গে অনমনীয় যান্ত্রিক শক্তি প্রদান করা', distinguish: 'পূর্ণতাপ্রাপ্তিতে প্রোটোপ্লাজমহীন মৃত কোষ (বোট ও জালের দড়িতে পাটের বাস্ট ফাইবার)' },
    { term: 'সঙ্গী কোষ (Companion Cell) ও সিভনল (Sieve Tube)', ch: 'bio1_ch8_tissue', locOrType: 'আবৃতবীজী উদ্ভিদের ফ্লোয়েম কলায় পাশাপাশি অবস্থিত', funcOrMech: 'নিউক্লিয়াসহীন পরিণত সিভনলের বিপাক ও শর্করা লোডিং-আনলোডিং নিয়ন্ত্রণ করা', distinguish: 'নগ্নবীজী ও ফার্নে সঙ্গী কোষের পরিবর্তে অ্যালবুমিনাস কোষ ও সিভ কোষ থাকে' },
    { term: 'ট্রাকিড বনাম ভেসেল (জাইলেমের দুই পানি-পরিবাহী উপাদান)', ch: 'bio1_ch8_tissue', locOrType: 'উদ্ভিদের প্রাইমারি ও সেকেন্ডারি জাইলেম কলায়', funcOrMech: 'মূল থেকে পাতায় পানি ও দ্রবীভূত খনিজ লবণ ঊর্ধ্বমুখী পরিবহন করা', distinguish: 'ভেসেলের প্রস্থপ্রাচীর গলে ছিদ্রযুক্ত প্লেট হয় ও মূলত আবৃতবীজীতে থাকে (Gnetum ব্যতিক্রম)' },
    { term: 'বুলফর্ম কোষ (Bulliform / মোটর কোষ)', ch: 'bio1_ch8_tissue', locOrType: 'ধান, গম, ভুট্টার মতো একবীজপত্রী পাতার ঊর্ধ্বত্বকে (Adaxial epidermis)', funcOrMech: 'শুকনো আবহাওয়ায় রসস্ফীতি হারিয়ে পাতাকে গুটিয়ে প্রস্বেদন হার কমানো', distinguish: 'বড়, বুদবুদাকৃতির, পাতলা প্রাচীরযুক্ত বর্ণহীন কোষ যা খরা সহনশীলতায় ভূমিকা রাখে' },
    { term: 'হাইডাথোড (Hydathode / পানিপত্ররন্ধ্র)', ch: 'bio1_ch8_tissue', locOrType: 'টমেটো, কচু ও ঘাসের পাতার কিনারায় শিরার প্রান্তে অবস্থিত', funcOrMech: 'অতি-আর্দ্র ও শীতল ভোরে মূলজ চাপের ফলে তরল বিন্দু আকারে পানি বের করা (গাটেশন/Guttation)', distinguish: 'সাধারণ স্টোমাটার মতো এতে খোলা বা বন্ধ হওয়ার রক্ষণশীল রক্ষীকোষ নিয়ন্ত্রণ থাকে না' },
    { term: 'একবীজপত্রী বনাম দ্বিবীজপত্রী কাণ্ডের ভাস্কুলার বান্ডল', ch: 'bio1_ch8_tissue', locOrType: 'কাণ্ডের প্রস্থচ্ছেদে গ্রাউন্ড টিস্যু বা বলয়াকারে', funcOrMech: 'একবীজপত্রীতে বিক্ষিপ্ত-বদ্ধ (ক্যাম্বিয়ামবিহীন) এবং দ্বিবীজপত্রীতে বলয়াকারে-মুক্ত বান্ডল', distinguish: 'ভুট্টা কাণ্ডে ওয়াই-আকৃতির (Y-shaped) প্রোটোজাইলেম গহ্বরসহ বান্ডল শীথ থাকে' },
    { term: 'অরীয় (Radial) ভাস্কুলার বান্ডল ও এক্সার্ক প্রোটোজাইলেম', ch: 'bio1_ch8_tissue', locOrType: 'একবীজপত্রী ও দ্বিবীজপত্রী উভয় প্রকার উদ্ভিদের মূলের কেন্দ্রীয় স্টিলি অংশে', funcOrMech: 'জাইলেম ও ফ্লোয়েম পৃথক ব্যাসার্ধে একান্তরভাবে সজ্জিত থেকে পরিবহন পরিচালনা করা', distinguish: 'মূলে প্রোটোজাইলেম পরিধির দিকে (Exarch) এবং কাণ্ডে কেন্দ্রের দিকে (Endarch) থাকে' },
    { term: 'সমদ্বিপার্শ্বীয় (Bicollateral) ভাস্কুলার বান্ডল', ch: 'bio1_ch8_tissue', locOrType: 'লাউ, কুমড়া, শসা (Cucurbitaceae) ও Solanaceae গোত্রের কাণ্ডে', funcOrMech: 'কেন্দ্রীয় জাইলেমের উভয় পাশে (বাইরে ও ভেতরে) দুটি ফ্লোয়েম ও দুটি ক্যাম্বিয়াম অবস্থান করা', distinguish: 'সাধারণ সমপার্শ্বীয় (Collateral) বান্ডল থেকে স্পষ্টতই ভিন্ন, যেখানে ফ্লোয়েম কেবল বাইরে থাকে' },
    { term: 'হ্যাড্রোসেন্ট্রিক (Amphiscribral) বনাম লেপ্টোসেন্ট্রিক (Amphivasal)', ch: 'bio1_ch8_tissue', locOrType: 'যথাক্রমে Pteris ফার্ন রাইজোম এবং Dracaena / Yucca কাণ্ডে', funcOrMech: 'কেন্দ্রে জাইলেমকে ঘিরে ফ্লোয়েম অথবা কেন্দ্রে ফ্লোয়েমকে ঘিরে জাইলেম অবস্থান করে', distinguish: 'কেন্দ্রীয় (Concentric) ভাস্কুলার বান্ডলের দুটি বিশেষ প্রকারভেদ' },
    { term: 'লেন্টিসেল (Lenticel)', ch: 'bio1_ch8_tissue', locOrType: 'বহুবর্ষজীবী কাষ্ঠল কাণ্ড ও ফলের পেরিডার্ম বা বাকলে লেন্স-আকৃতির ছিদ্র', funcOrMech: 'কর্ক স্তর ভেদ করে অভ্যন্তরীণ জীবিত টিস্যুর সাথে বায়ুমণ্ডলের গ্যাস বিনিময় ও লেন্টিকুলার প্রস্বেদন করা', distinguish: 'আলগাভাবে বিন্যস্ত প্যারেনকাইমা কোষ (কমপ্লিমেন্টারি সেল) দ্বারা পূর্ণ ও সর্বদা খোলা থাকে' },
    { term: 'অ্যানোমোসাইটিক বনাম ডায়াসাইটিক ও প্যারাসাইটিক পত্ররন্ধ্র', ch: 'bio1_ch8_tissue', locOrType: 'উদ্ভিদ পাতার বহিস্ত্বকে রক্ষীকোষ ও সহকারী কোষের সজ্জা', funcOrMech: 'সহকারী কোষের সংখ্যা ও বিন্যাস ভেদে শ্রেণিবদ্ধ প্রস্বেদন ও শ্বসন নিয়ন্ত্রক ছিদ্র', distinguish: 'একবীজপত্রী ঘাসজাতীয় উদ্ভিদে রক্ষীকোষ ডাম্বেল-আকৃতির (Dumbbell-shaped) হয়ে থাকে' },
    { term: 'ব্ল্যাক হেড নয়—হার্টউড (Duramen) বনাম স্যাপউড (Alburnum)', ch: 'bio1_ch8_tissue', locOrType: 'পুরোনো বৃক্ষকাণ্ডের যথাক্রমে কেন্দ্রীয় গাঢ় মৃত কাঠ ও পরিধির হালকা সজীব কাঠ', funcOrMech: 'হার্টউড ট্যানিন-রেজিন জমে কাঠকে পচনরোধী ও দৃঢ় করে; স্যাপউড পানি পরিবহন করে', distinguish: 'স্যাপউডের জাইলেম ভেসেলে টাইলোসেস (Tyloses) জমলে তা ধীরে ধীরে হার্টউডে পরিণত হয়' },
    { term: 'বসন্ত কাঠ (Springwood) ও শারদ কাঠ (Autumnwood) — বর্ষবলয়', ch: 'bio1_ch8_tissue', locOrType: 'নাতিশীতোষ্ণ অঞ্চলের দ্বিবীজপত্রী বৃক্ষকাণ্ডের সেকেন্ডারি জাইলেমে', funcOrMech: 'বর্ষবলয় (Annual Ring) গণনা করে কোনো বৃক্ষের সঠিক বয়স নির্ণয় করা (ডেন্ড্রোক্রোনোলজি)', distinguish: 'বসন্তে চওড়া গহ্বরের ভেসেল ও শীতে সংকীর্ণ গহ্বরের ভেসেল তৈরি হওয়ায় স্পষ্ট বলয় হয়' },
    { term: 'ট্যাপেটাম (Tapetum)', ch: 'bio1_ch10_reproduction', locOrType: 'পরাগধানীর অণুবীজাণুধানীর (Microsporangium) সর্বঅভ্যন্তরীণ পুষ্টিস্তর', funcOrMech: 'বিকাশমান পরাগরেণুকে পুষ্টি, ক্যালোজ এনজাইম ও এক্সাইনের স্পোরোপোলেনিন সরবরাহ করা', distinguish: 'এটি পলিপ্লয়েড ও বহুনউক্লিয়াসযুক্ত হয়ে থাকে (পুরুষ বন্ধ্যাত্বে এর ত্রুটি দায়ী)' },
    { term: 'অর্থোট্রপাস বনাম অ্যানাট্রপাস (অধোমুখী) ডিম্বক', ch: 'bio1_ch10_reproduction', locOrType: 'অধিকাংশ আবৃতবীজী উদ্ভিদ (~৮২%-এ অ্যানাট্রপাস) ও পান-গোলমরিচ (অর্থোট্রপাস)', funcOrMech: 'অ্যানাট্রপাসে ১৮০° বেঁকে ডিম্বকরন্ধ্র ফানিকুলাসের পাশে আসে, অর্থোট্রপাসে সোজা থাকে', distinguish: 'ডিম্বকরন্ধ্রের নিকট থেকে নালিকা প্রবেশকে পোরোগ্যামি এবং ডিম্বকমূল দিয়ে প্রবেশকে চ্যালাজোগ্যামি বলে' },
    { term: 'পলিগোনাম (Polygonum) ধরনের ভ্রূণথলি', ch: 'bio1_ch10_reproduction', locOrType: '৮০% আবৃতবীজী উদ্ভিদের ডিম্বকের ভ্রূণপোষক টিস্যুর ভেতরে', funcOrMech: '১টি সক্রিয় মেগাস্পোর থেকে ৩টি মাইটোসিস হয়ে ৭-কোষী ও ৮-নিউক্লিয়াসযুক্ত ভ্রূণথলি গঠন', distinguish: 'ডিম্বকরন্ধ্রে ১ ডিম্বাণু+২ সিনার্জিড, কেন্দ্রে ২ পোলার (১ কোষ) ও বিপরীতে ৩ প্রতিপাদ কোষ থাকে' },
    { term: 'সিনার্জিড কোষের ফিলিফর্ম অ্যাপারেটাস (Filiform Apparatus)', ch: 'bio1_ch10_reproduction', locOrType: 'ভ্রূণথলির ডিম্বকরন্ধ্র প্রান্তে দুটি সহকারী কোষের প্রাচীরে আঙুল-সদৃশ প্রক্ষেপণ', funcOrMech: 'রাসায়নিক আকর্ষণ (কেমোট্রপিজম) সৃষ্টি করে পরাগনালিকাকে সঠিক পথে ডিম্বাণুর কাছে নির্দেশনা দেওয়া', distinguish: 'পরাগনালিকা প্রদত্ত দুটি হ্যাপ্লয়েড পুংগ্যামেট মুক্ত হওয়ার সাথে সংশ্লিষ্ট' },
    { term: 'দ্বিনিষেক (Double Fertilization — সের্গেই নাভাশিন ১৮৯৮)', ch: 'bio1_ch10_reproduction', locOrType: 'কেবল আবৃতবীজী (Angiosperm) উদ্ভিদের অনন্য প্রজনন বৈশিষ্ট্য', funcOrMech: '১ম পুংগ্যামেট + ডিম্বাণু → ডিপ্লয়েড (2n) জাইগোট ও ২য় পুংগ্যামেট + সেকেন্ডারি নিউক্লিয়াস → ট্রিপ্লয়েড (3n) শস্য', distinguish: 'নগ্নবীজীতে নিষেকের আগেই হ্যাপ্লয়েড (n) শস্য তৈরি হয়, কিন্তু আবৃতবীজীতে নিষেকের পর ট্রিপ্লয়েড (3n) শস্য হয়' },
    { term: 'ক্লিইস্টোগ্যামি (Cleistogamy) ও হার্কোগ্যামি', ch: 'bio1_ch10_reproduction', locOrType: 'যথাক্রমে কখনো না ফোটা বদ্ধ ফুল (দোপাটি/Commelina) ও শারীরিক বাধামুক্ত পর-পরাগায়ন ফুল', funcOrMech: 'ক্লিইস্টোগ্যামি পরাগায়নকারী পতঙ্গের অভাবেও ১০০% নিশ্চিত স্বপরাগায়ন ও বীজ উৎপাদন নিশ্চিত করে', distinguish: 'স্বপরাগায়ন রোধে ডাইকোগ্যামি (প্রোট্যান্ড্রি ও প্রোটোগাইনি) ও স্ব-অসঙ্গতি ব্যবহৃত হয়' },
    { term: 'এ্যানিমোফিলি বনাম এন্টোমোফিলি পরাগায়ন', ch: 'bio1_ch10_reproduction', locOrType: 'যথাক্রমে বায়ু-পরাগী (ধান, ভুট্টা) ও পতঙ্গ-পরাগী (সরিষা, জবা, অর্কিড) ফুল', funcOrMech: 'বায়ুপরাগী ফুল বর্ণহীন-গন্ধহীন ও হালকা অসংখ্য পরাগরেণুযুক্ত; পতঙ্গপরাগী রঙিন ও মকরন্দযুক্ত', distinguish: 'বাদুড়-পরাগী কদম-শিমুলকে কাইরোপ্টেরোফিলি ও পানি-পরাগী পাতাঝাঁঝিকে হাইড্রোফিলি বলে' },
    { term: 'অ্যাপোমিক্সিস ও অ্যাগামোস্পার্মি', ch: 'bio1_ch10_reproduction', locOrType: 'অ্যাস্টারেসি ও পোয়েসি গোত্রের কিছু প্রজাতি (সাইট্রাস, ড্যান্ডেলিয়ন)', funcOrMech: 'মায়োসিস ও নিষেক এড়িয়ে অযৌন পদ্ধতিতে প্রজননশীল বীজ তৈরি করে মাতৃবৈশিষ্ট্য হুবহু ধরে রাখা', distinguish: 'হাইব্রিড ফসলের উন্নত গুণ প্রজন্মের পর প্রজন্ম অপরিবর্তিত রাখতে কৃষিবিজ্ঞানে অত্যন্ত মূল্যবান' },
    { term: 'আধুনিক উদ্ভিদ টিস্যু কালচার (হাবারল্যান্ড ১৯০২)', ch: 'bio1_ch11_biotech', locOrType: 'নিরীক্ষাগারে MS মিডিয়ামে (Murashige & Skoog) অক্সিন-সাইটোকাইনিন সমন্বয়ে', funcOrMech: 'টোটিপোটেন্সির ভিত্তিতে ক্ষুদ্র এক্সপ্লান্ট থেকে অল্প সময়ে লক্ষ লক্ষ রোগমুক্ত চারা (Micropropagation) তৈরি', distinguish: 'শীর্ষ ভাজক টিস্যু (Meristem Culture) ভাইরাসমুক্ত আলু ও স্ট্রবেরি উৎপাদনের শ্রেষ্ঠ উপায়' },
    { term: 'সোমাক্লোনাল ভেরিয়েশন ও সায়ব্রিড (Cybrid)', ch: 'bio1_ch11_biotech', locOrType: 'ক্যালাস কালচার ও প্রোটোপ্লাস্ট ফিউশন প্রক্রিয়ায় সৃষ্ট উদ্ভিদ', funcOrMech: 'এক প্রজাতির নিউক্লিয়াস ও অন্য প্রজাতির সাইটোপ্লাজম (ক্লোরোপ্লাস্ট-মাইটোকন্ড্রিয়া) মিলিয়ে নতুন গুণ আনা', distinguish: 'সাইটোপ্লাজমিক পুরুষ বন্ধ্যাত্ব (CMS) স্থানান্তর ও রোগপ্রতিরোধী জাত উদ্ভাবনে ব্যবহৃত' },
    { term: 'কৃত্রিম বীজ (Synthetic Seed) ও হ্যাপ্লয়েড অ্যান্থার কালচার', ch: 'bio1_ch11_biotech', locOrType: 'সোম্যাটিক ভ্রূণকে সোডিয়াম অ্যালজিনেট ও CaCl₂-এ আবদ্ধ করে বা পরাগধানী কালচার করে', funcOrMech: 'কলচিসিন প্রয়োগ করে হ্যাপ্লয়েড চারা থেকে দ্রুত শতভাগ হোমোজাইগাস ডিপ্লয়েড (Pure line) উদ্ভিদ সৃষ্টি', distinguish: 'পুনঃপুন স্ব-পরাগায়নের দীর্ঘ বছরের পরিবর্তে মাত্র এক প্রজন্মে বিশুদ্ধ লাইন তৈরি হয়' },
    { term: 'রিকম্বিন্যান্ট ইনসুলিন (Humulin — ১৯৭৮/১৯৮২)', ch: 'bio1_ch11_biotech', locOrType: 'E. coli ব্যাকটেরিয়ায় মানুষের ইনসুলিনের A ও B পলিপেপটাইড শৃঙ্খলের জিন প্রবেশ করিয়ে', funcOrMech: 'বিটা-গ্যালাক্টোসিডেজ ফিউশন প্রোটিন পৃথক করে ডাইসালফাইড বন্ধন দিয়ে সক্রিয় হিউমুলিন তৈরি', distinguish: 'প্রাণীজ (গরু-শূকর) ইনসুলিনজনিত অ্যালার্জি দূর করে বিশ্বে প্রথম অনুমোদিত rDNA ওষুধ' },
    { term: 'গোল্ডেন রাইস (Golden Rice — ইঙ্গো পোট্রিকাস ও পিটার বেয়ার)', ch: 'bio1_ch11_biotech', locOrType: 'জিন প্রকৌশলে ড্যাফোডিল/ভুট্টার phytoene synthase (psy) ও Erwinia জিন যুক্ত ধান', funcOrMech: 'ধানের এন্ডোস্পার্মে প্রচুর পরিমাণে β-ক্যারোটিন (প্রো-ভিটামিন A) সংশ্লেষ করে রাতকানা রোগ প্রতিরোধ করা', distinguish: 'স্বাভাবিক সাদা ধানের শস্যে β-ক্যারোটিন সংশ্লেষ পথ সক্রিয় থাকে না' },
    { term: 'টিআই (Ti) প্লাজমিডের Vir জিন ও T-DNA সীমান্ত', ch: 'bio1_ch11_biotech', locOrType: 'Agrobacterium tumefaciens-এর প্রায় ২০০ kb মেগা-প্লাজমিডে', funcOrMech: 'বাম ও ডান ২৫ bp বর্ডার-মধ্যস্থ T-DNA খণ্ডটি কেটে দ্বিবীজপত্রী উদ্ভিদ কোষে একীভূত করা', distinguish: 'টিউমার সৃষ্টিকারী অক্সিন-সাইটোকাইনিন জিন বাদ দিয়ে "Disarmed Ti Vector" বানানো হয়' },
    { term: 'ব্লটিং কৌশল (Southern, Northern ও Western Blot)', ch: 'bio1_ch11_biotech', locOrType: 'আণবিক জীববিজ্ঞান গবেষণাগারে নাইলন বা নাইট্রোসেলুলোজ মেমব্রেনে স্থানান্তর', funcOrMech: 'যথাক্রমে নির্দিষ্ট DNA ক্রম, নির্দিষ্ট mRNA অভিব্যক্তি এবং নির্দিষ্ট প্রোটিন (অ্যান্টিবডি দিয়ে) শনাক্ত করা', distinguish: 'এডওয়ার্ড সাউদার্ন ১৯৭৫ সালে DNA শনাক্তের সাউদার্ন ব্লট আবিষ্কার করেন' },
    { term: 'জেল ইলেকট্রোফোরেসিস (Agarose Gel Electrophoresis)', ch: 'bio1_ch11_biotech', locOrType: 'ইথিডিয়াম ব্রোমাইড (EtBr) রঞ্জকযুক্ত অগারোজ জেলে তড়িৎ ক্ষেত্র প্রয়োগে', funcOrMech: 'ঋণাত্মক চার্জযুক্ত ফসফেট ব্যাকবোনের কারণে DNA খণ্ডসমূহ অ্যানোডের (+) দিকে আকার অনুসারে পৃথক হয়', distinguish: 'সবচেয়ে ক্ষুদ্র DNA খণ্ড সবচেয়ে দ্রুত এগোয় ও UV আলোয় কমলা-লাল ফ্লোরোসেন্স দেয়' },
    { term: 'ডিএনএ ফিঙ্গারপ্রিন্টিং (VNTR / STR — অ্যালেক জেফ্রিস ১৯৮৪)', ch: 'bio1_ch11_biotech', locOrType: 'প্রতিটি মানুষের ক্রোমোজোমে নন-কোডিং ট্যান্ডেম রিপিটের দৈর্ঘ্য পার্থক্যের ওপর ভিত্তি করে', funcOrMech: 'অপরাধী শনাক্তকরণ, পিতৃত্ব নির্ণয় ও দুর্যোগে অজ্ঞাত মরদেহ শনাক্ত করা', distinguish: 'একমাত্র অভিন্ন (Monozygotic) যমজ ছাড়া পৃথিবীর কারো DNA প্রোফাইল সম্পূর্ণ হুবহু মেলে না' },
    { term: 'হিউম্যান জিনোম প্রজেক্ট (HGP — ১৯৯০ থেকে ২০০৩)', ch: 'bio1_ch11_biotech', locOrType: 'আন্তর্জাতিক জৈবপ্রযুক্তি কনসোর্টিয়াম ও ফ্রান্সিস কলিন্স-এর নেতৃত্বে সম্পন্ন', funcOrMech: 'মানব জিনোমের প্রায় ৩.২ বিলিয়ন (৩২০ কোটি) বেসপেয়ার সিকোয়েন্স করা (~২০,০০০–২৫,০০০ জিন)', distinguish: 'মানব জিনোমের মাত্র ~১.৫–২% অংশ সরাসরি প্রোটিন কোডিং (Exons)' },
    { term: 'জিনোমিক্স, ট্রান্সক্রিপ্টোমিক্স ও প্রোটিওমিক্স', ch: 'bio1_ch11_biotech', locOrType: 'বায়োইনফরমেটিক্স ও সিস্টেমস বায়োলজিতে ব্যবহৃত "ওমিক্স" শাখাসমূহ', funcOrMech: 'যথাক্রমে জীবের সম্পূর্ণ DNA ভান্ডার, সকল RNA ট্রান্সক্রিপ্ট এবং সামগ্রিক প্রোটিন গঠন-কাজ অধ্যয়ন', distinguish: 'জিনের সংখ্যা নির্দিষ্ট হলেও অল্টারনেটিভ স্প্লাইসিংয়ে প্রোটিওম বহু গুণ বিশাল হতে পারে' },
    { term: 'ইন-সিটু (In-situ) সংরক্ষণ: জাতীয় উদ্যান, বন্যপ্রাণী অভয়ারণ্য ও সুন্দরবন', ch: 'bio1_ch12_environment', locOrType: 'জীবের নিজস্ব প্রাকৃতিক আবাসস্থলেই (লাউয়াছড়া, ভাওয়াল, নিঝুম দ্বীপ, টাঙ্গুয়ার হাওর) সংরক্ষণ', funcOrMech: 'বাস্তুতান্ত্রিক খাদ্যজাল ও স্বাভাবিক বিবর্তন অব্যাহত রেখে বিপন্ন প্রজাতি রক্ষা করা', distinguish: 'জিন পুল ও প্রাকৃতিক অভিযোজন অক্ষুণ্ণ রাখার সবচেয়ে কার্যকর উপায়' },
    { term: 'এক্স-সিটু (Ex-situ) সংরক্ষণ: সিড ব্যাংক, বোটানিক্যাল গার্ডেন ও ক্রায়োপ্রিজারভেশন', ch: 'bio1_ch12_environment', locOrType: 'প্রাকৃতিক পরিবেশের বাইরে মিরপুর জাতীয় উদ্ভিদ উদ্যান, চিড়িয়াখানা ও তরল নাইট্রোজেনে (-১৯৬°C)', funcOrMech: 'বিলুপ্তপ্রায় বীজ, পরাগরেণু ও ভ্রূণ দীর্ঘ শতাব্দী ধরে জৈবিকভাবে সক্রিয় রাখা', distinguish: 'Svalbard Global Seed Vault বিশ্বের বৃহত্তম আর্কটিক বীজ ভল্ট' },
    { term: 'IUCN রেড ডাটা বুক — বিপন্ন শ্রেণিবিভাগ', ch: 'bio1_ch12_environment', locOrType: 'বিশ্ব প্রকৃতি সংরক্ষণ সংস্থা (IUCN, গ্ল্যান্ড, সুইজারল্যান্ড) কর্তৃক প্রকাশিত তালিকা', funcOrMech: 'প্রজাতিকে বিলুপ্ত (EX), মহাবিপন্ন (CR), বিপন্ন (EN) ও সংকটাপন্ন (VU) ইত্যাদি ৯টি শ্রেণিতে মূল্যায়ন করা', distinguish: 'গোলাপি পাতায় মহাবিপন্ন ও সবুজ পাতায় পুনরুদ্ধারকৃত প্রজাতির বিবরণ থাকে' },
    { term: 'এন্ডেমিক প্রজাতি (Endemic Species)', ch: 'bio1_ch12_environment', locOrType: 'পৃথিবীর কেবল নির্দিষ্ট একটি সীমিত ভৌগোলিক অঞ্চলে প্রাকৃতিকভাবে জন্মানো প্রজাতি', funcOrMech: 'স্থানীয় জলবায়ু ও আবাসের ওপর একান্ত নির্ভরশীল বলে আবাস নষ্ট হলে সহজেই বিলুপ্ত হতে পারে', distinguish: 'বাংলাদেশের এন্ডেমিক উদ্ভিদের মধ্যে কুলিখাঁড়া, তালিপাড়া তাল (Corypha taliera) উল্লেখযোগ্য' },
    { term: 'বাংলাদেশের ১২টি প্রাকৃতিক বায়ো-ইকোলজিক্যাল জোন ও ম্যানগ্রোভ অভিযোজন', ch: 'bio1_ch12_environment', locOrType: 'সুন্দরবন ও চকরিয়া লবণাক্ত কর্দমাক্ত অক্সিজেন-স্বল্প জোয়ার-ভাটা অঞ্চল', funcOrMech: 'নিউম্যাটোফোরের (শ্বাসমূল) লেন্টিসেল দিয়ে শ্বসন ও ঠেসমূলে জলোচ্ছ্বাস মোকাবেলা করা', distinguish: 'জরায়ুজ অঙ্কুরোদগম (Vivipary)-এর কারণে বীজ মাতৃগাছে থাকা অবস্থাতেই ভ্রূণমূল গজায়' },
    { term: 'অম্লবৃষ্টি (Acid Rain) ও ইউট্রোফিকেশন (Eutrophication)', ch: 'bio1_ch12_environment', locOrType: 'বায়ুমণ্ডলে SO₂ ও NOₓ দূষণ এবং জলাশয়ে অতিরিক্ত নাইট্রেট-ফসফেট সার মিশ্রণ', funcOrMech: 'ইউট্রোফিকেশনে অ্যালগাল ব্লুম তৈরি হয়ে দ্রবীভূত অক্সিজেন (DO) কমে জলজ প্রাণী মারা যায়', distinguish: 'একে বলা হয় উচ্চ BOD (Biological Oxygen Demand) জনিত অক্সিজেন-শূন্যতা বা হাইপোক্সিয়া' },
    { term: 'বায়োম্যাগনিফিকেশন (Biomagnification)', ch: 'bio1_ch12_environment', locOrType: 'খাদ্যশৃঙ্খলের নিম্ন স্তর থেকে শীর্ষ মাংসাশী খাদকে (মাছ → পাখি/মানুষ)', funcOrMech: 'DDT, পারদ (Hg) ও আর্সেনিকের মতো অপচনশীল বিষের ঘনত্ব ক্রমেই বহুগুণ বেড়ে যাওয়া', distinguish: 'সঞ্চিত চর্বিতে দ্রবণীয় হওয়ায় বিপাক বা নিষ্কাশন না হয়ে উচ্চ ট্রফিক স্তরে প্রাণঘাতী হয়' },
    { term: 'হাইড্রোফাইট, মেসোফাইট ও জেরোফাইট (অভিযোজনিক তুলনা)', ch: 'bio1_ch12_environment', locOrType: 'যথাক্রমে জলাশয়, স্বাভাবিক আর্দ্র ভূমি ও মরু-শুষ্ক অঞ্চলের উদ্ভিদ', funcOrMech: 'জেরোফাইটে পুরু কিউটিকল, নিবেশিত পত্ররন্ধ্র (Sunken stomata) ও কাঁটায় রূপান্তরিত পাতা থাকে', distinguish: 'ভাসমান হাইড্রোফাইটে মোমজাতীয় প্রলেপ ও অধঃপৃষ্ঠের বদলে কেবল ঊর্ধ্বপৃষ্ঠে পত্ররন্ধ্র (Epistomatic) থাকে' },
    { term: 'মায়োসিস-১ এর লেপ্টোটিন, জাইগোটিন, প্যাকাইটিন, ডিপ্লোটিন, ডায়াকাইনেসিস', ch: 'bio1_ch2_division', locOrType: 'মায়োসিসের দীর্ঘস্থায়ী ও জটিলতম প্রোফেজ-১ ধাপের পাঁচটি উপ-পর্যায়', funcOrMech: 'জাইগোটিনে সিন্যাপসিস (বাইভ্যালেন্ট), প্যাকাইটিনে ক্রসিং ওভার ও ডিপ্লোটিনে কায়াজমা দেখা যায়', distinguish: 'ডায়াকাইনেসিসে কায়াজমার প্রান্তীয়করণ (Terminalization) ঘটে ও নিউক্লিওলাস বিলুপ্ত হয়' },
    { term: 'মাইটোসিসের অ্যানাফেজ বনাম মায়োসিস-১ এর অ্যানাফেজ-১', ch: 'bio1_ch2_division', locOrType: 'বিভাজনরত কোষের বিষুবীয় অঞ্চল থেকে মেরু অভিমুখী চলন ধাপে', funcOrMech: 'মাইটোসিস অ্যানাফেজে সেন্ট্রোমিয়ার বিভক্ত হয়ে সিস্টার ক্রোমাটিড আলাদা হয়', distinguish: 'অ্যানাফেজ-১ এ সেন্ট্রোমিয়ার অবিভক্ত থাকে এবং সম্পূর্ণ হোমোলোগাস ক্রোমোজোম আলাদা হয়ে অর্ধেক (n) হয়' },
    { term: 'সায়ানাইড ও ডিনিট্রোফেনল (DNP) বনাম অক্সিডেটিভ ফসফোরাইলেশন', ch: 'bio1_ch9_physiology', locOrType: 'মাইটোকন্ড্রিয়ার অন্তঃঝিল্লির ইলেকট্রন ট্রান্সপোর্ট চেইন (ETC) ও ATP সিন্থেজ কমপ্লেক্সে', funcOrMech: 'সায়ানাইড সাইটোক্রোম c অক্সিডেজ (কমপ্লেক্স-IV) ব্লক করে ও DNP প্রোটন গ্রেডিয়েন্ট ভেঙে তাপ তৈরি করে', distinguish: 'ফলে প্রচুর O₂ ও NADH ব্যয় হলেও ATP তৈরি সম্পূর্ণ বন্ধ হয়ে দ্রুত মৃত্যু ঘটে' },
    { term: 'ফটোরেসপিরেশন বা C₂ চক্র (আলোকশ্বসন)', ch: 'bio1_ch9_physiology', locOrType: 'C₃ উদ্ভিদের ক্লোরোপ্লাস্ট, পারঅক্সিসোম ও মাইটোকন্ড্রিয়া — তিনটি অঙ্গাণু জুড়ে', funcOrMech: 'উচ্চ তাপমাত্রা ও O₂ বেশি হলে RuBisCO অক্সিজেন যুক্ত করে ATP তৈরি ছাড়াই ২৫% স্থিরকৃত কার্বন নষ্ট করে', distinguish: 'C₄ উদ্ভিদ (ভুট্টা, আখ) ক্র্যাঞ্জ অ্যানাটমির মাধ্যমে RuBisCO-কে CO₂ সমৃদ্ধ রাখায় এটি ঘটে না' },
    { term: 'আধুনিক ফ্লুইড মোজাইক মডেল (সিঙ্গার ও নিকোলসন ১৯৭২)', ch: 'bio1_ch1_cell', locOrType: 'সকল জীবন্ত প্রোক্যারিওট ও ইউক্যারিওট কোষের প্লাজমামেমব্রেন ও অঙ্গাণু ঝিল্লি', funcOrMech: 'ফসফোলিপিড দ্বিস্তরে ইন্টিগ্রাল ও পেরিফেরাল প্রোটিন, কোলেস্টেরল ও গ্লাইকোক্যালিক্স-সহ তরল গতিশীলতা', distinguish: 'কোলেস্টেরল উচ্চ ও নিম্ন উভয় তাপমাত্রায় ঝিল্লির তরলতা স্থিতিশীল (Fluidity buffer) রাখে' },
    { term: 'অ্যান্টিপোরাল নয়—সেন্ট্রিওল, অ্যাস্ট্রাল রশ্মি ও কোষ প্লেট (Phragmoplast)', ch: 'bio1_ch2_division', locOrType: 'প্রাণী কোষের বিপরীতে উচ্চতর উদ্ভিদ কোষের মাইটোসিস বিভাজনে', funcOrMech: 'সেন্ট্রিওল না থাকায় মাইক্রোটিউবিউল থেকে অ্যানাস্ট্রাল স্পিন্ডল ও গলগি ভেসিকলের মাধ্যমে কোষ প্লেট গঠিত হয়', distinguish: 'উদ্ভিদে সাইটোকাইনেসিস কেন্দ্র থেকে পরিধির দিকে (Centrifugal) কোষ প্লেট সৃষ্টি করে ঘটে' },
    { term: 'ইউক্রোমাটিন বনাম হেটেরোক্রোমাটিন', ch: 'bio1_ch1_cell', locOrType: 'ইন্টারফেজ নিউক্লিয়াসের ক্রোমাটিন তন্তু অঞ্চলে', funcOrMech: 'হালকা রঞ্জিত ইউক্রোমাটিন আলগাভাবে ভাঁজ হয়ে থাকে ও সক্রিয়ভাবে ট্রান্সক্রিপশনে অংশ নেয়', distinguish: 'গাঢ় রঞ্জিত হেটেরোক্রোমাটিন ঘনীভূত ও সাধারণত জিনগতভাবে নিষ্ক্রিয় (যেমন বার বডি / সেন্ট্রোমিয়ার)' },
    { term: 'মাইটোকন্ড্রিয়াল ও ক্লোরোপ্লাস্টের অর্ধ-স্বয়ংসম্পূর্ণতা (Endosymbiont Theory)', ch: 'bio1_ch1_cell', locOrType: 'উভয় দ্বি-আবরণীবিশিষ্ট শক্তি উৎপাদনকারী ইউক্যারিওটিক অঙ্গাণুতে', funcOrMech: 'নিজস্ব বৃত্তাকার নগ্ন DNA, ৭০S রাইবোজোম থাকায় প্রোটিন তৈরি ও দ্বি-বিভাজন করতে পারা', distinguish: 'লিন মারগুলিস প্রস্তাবিত এন্ডোসিমবায়োটিক তত্ত্ব অনুসারে আদি বায়বীয় ব্যাকটেরিয়া ও সায়ানোব্যাকটেরিয়া থেকে উদ্ভূত' },
    { term: 'জিন সিকোয়েন্সিংয়ের স্যাঙ্গার পদ্ধতি (Dideoxy Method)', ch: 'bio1_ch11_biotech', locOrType: 'ডাইডিওক্সিনিউক্লিওটাইড ট্রাইফসফেট (ddNTPs) ব্যবহার করে DNA অনুক্রম নির্ণয়', funcOrMech: '৩′-OH মূলক না থাকায় ddNTP যুক্ত হওয়ার সাথে সাথেই DNA পলিপ্রসারণ থেমে যায়', distinguish: 'ফ্রেডেরিক স্যাঙ্গার এটি উদ্ভাবন করে ১৯৮০ সালে দ্বিতীয়বার রসায়নে নোবেল পুরস্কার পান' },
    { term: 'মাস প্যারালিসিস নয়—জিগজ্যাগ ট্রান্সপোর্ট ও প্রেসার ফ্লো হাইপোথিসিস (মুনচ)', ch: 'bio1_ch9_physiology', locOrType: 'ফ্লোয়েম সিভ-নলের সোর্স (পাতা) থেকে সিঙ্ক (মূল/ফল)-এ জৈব খাদ্য পরিবহন', funcOrMech: 'পাতার সুক্রোজ সক্রিয়ভাবে লোড হয়ে অভিস্রবণ চাপে পানি টেনে উচ্চ টারগার চাপে প্রবাহ সৃষ্টি করা', distinguish: 'জাইলেমে পরিবহন একমুখী ও নিষ্ক্রিয় টানে হয়, কিন্তু ফ্লোয়েমে দ্বিমুখী ও ATP-নির্ভর লোডিংয়ে হয়' },
    { term: 'প্লাজমোলাইসিস ও ডিপ্লাজমোলাইসিস', ch: 'bio1_ch9_physiology', locOrType: 'জীবিত উদ্ভিদ কোষকে হাইপারটনিক দ্রবণে এবং পরে হাইপোটনিক (বিশুদ্ধ) পানিতে রাখলে', funcOrMech: 'বহিঃঅভিস্রবণে প্রোটোপ্লাজম কোষপ্রাচীর থেকে সরে যাওয়া ও পরে পুনরায় স্ফীত হয়ে ফিরে আসা', distinguish: 'প্রোটোপ্লাজমীয় সংকোচন কেবল জীবিত অর্ধভেদ্য ঝিল্লিসম্পন্ন কোষেই ঘটে, মৃত কোষে নয়' },
    { term: 'রোটেনোন ও অ্যান্টিমাইসিন-A বনাম ক্রেবস-ফ্লাক্স', ch: 'bio1_ch9_physiology', locOrType: 'সবাত শ্বসনের ইলেকট্রন পরিবহন তন্ত্রে (যথাক্রমে কমপ্লেক্স-১ ও কমপ্লেক্স-৩)', funcOrMech: 'ইলেকট্রন প্রবাহ নির্দিষ্ট স্থানে অবরুদ্ধ করে ATP সংশ্লেষ প্রতিরোধ করা', distinguish: 'রোটেনোন মাছ ও পোকামাকড় দমনে ব্যবহৃত শক্তিশালী প্রাকৃতিক জৈব বিষ' },
    { term: 'লিগিউল, স্পেথ, ব্র্যাক্ট ও ইনভলুকার', ch: 'bio1_ch7_angiosperm', locOrType: 'আবৃতবীজী উদ্ভিদের পাতা ও পুষ্পমঞ্জরির বিশেষ রূপান্তরিত উপাঙ্গ', funcOrMech: 'Poaceae-র লিগিউল, কচুর বিশাল রঙিন স্প্যাথ এবং সূর্যমুখীর ব্র্যাক্ট-বলয় (ইনভলুকার)', distinguish: 'বোটানিক্যাল শনাক্তকরণে পুষ্প সংকেত (Floral Formula) লিখতে অপরিহার্য অঙ্গসংস্থান' },
    { term: 'পিউরিন (A, G) বনাম পাইরিমিডিন (C, T, U) রিং গঠন', ch: 'bio1_ch3_cell_chem', locOrType: 'DNA ও RNA নিউক্লিওটাইডের নাইট্রোজেনঘটিত ক্ষারসমূহ', funcOrMech: 'পিউরিন ৯-সদস্যবিশিষ্ট দ্বি-চক্রাকার ও পাইরিমিডিন ৬-সদস্যবিশিষ্ট এক-চক্রাকার রিং', distinguish: 'গ্লাইকোসিডিক বন্ধনে পেন্টোজ শর্করার ১′-কার্বনের সাথে যুক্ত হয়ে নিউক্লিওসাইড গঠন করে' },
    { term: 'সি৪ (C₄) উদ্ভিদের মেসোফিল বনাম বান্ডল শীথ ক্লোরোপ্লাস্ট (ডাইমর্ফিক ক্লোরোপ্লাস্ট)', ch: 'bio1_ch9_physiology', locOrType: 'ভুট্টা, আখ, জোয়ার-বাজরা পাতার ক্র্যাঞ্জ (Kranz) কলাতন্ত্রে', funcOrMech: 'মেসোফিল ক্লোরোপ্লাস্ট গ্রানাযুক্ত ও PEPcase সমৃদ্ধ; বান্ডল শীথ বৃহৎ, গ্রানাবিহীন ও RuBisCO সমৃদ্ধ', distinguish: 'PS-II অনুপস্থিত থাকায় বান্ডল শীথে অক্সিজেন উৎপন্ন না হয়ে আলোকশ্বসন রোধ হয়' },
    { term: 'ইন-ভিভো (In vivo) বনাম ইন-ভিট্রো (In vitro) জিন থেরাপি', ch: 'bio1_ch11_biotech', locOrType: 'বংশগত ত্রুটিপূর্ণ জিন সংশোধনের জন্য রোগীর কোষে সরাসরি অথবা পরীক্ষাগারে সংস্কৃতি করে প্রতিস্থাপন', funcOrMech: 'ADA-SCID (গুরুতর সম্মিলিত ইমিউনোডেফিসিয়েন্সি) রোগে ১৯৯০ সালে প্রথম সফল চিকিৎসা', distinguish: 'ভেক্টর হিসেবে সাধারণত পরিবর্তিত লেন্টিভাইরাস বা অ্যাডেনো-অ্যাসোসিয়েটেড ভাইরাস (AAV) ব্যবহৃত হয়' },
    { term: 'ইপিজিয়াল (মৃৎভেদী) বনাম হাইপোজিয়াল (মৃৎগত) অঙ্কুরোদ্গম', ch: 'bio1_ch10_reproduction', locOrType: 'যথাক্রমে কুমড়া-তেঁতুল-শিম বীজ এবং ধান-আম-ছোলা-মটর বীজের অঙ্কুরোদ্গম', funcOrMech: 'হাইপোকোটাইল দ্রুত বেড়ে বীজপত্রকে মাটির ওপরে তুললে ইপিজিয়াল এবং মাটির নিচে থাকলে হাইপোজিয়াল', distinguish: 'বীজ অঙ্কুরোদ্গমে সর্বপ্রথম অক্সিজেন-জল শোষণ ও জিব্বেরেলিন দ্বারা অ্যামাইলেজ সক্রিয় হয়' },
    { term: 'ক্রেবস-চক্রের উভয়মুখী (Amphibolic) প্রকৃতি', ch: 'bio1_ch9_physiology', locOrType: 'সবাত শ্বসনের সাইট্রিক অ্যাসিড চক্রে', funcOrMech: 'বিপাকীয় ভাঙন (Catabolism) ছাড়াও α-কিটোগ্লুটারেট ও OAA অ্যামিনো অ্যাসিড ও ক্লোরোফিল সংশ্লেষে (Anabolism) অংশ নেয়', distinguish: 'তাই ক্রেবস চক্রকে কেবল অপচিতি নয়, বরং অ্যাম্ফিবোলিক পথ বলা হয়' },
    { term: 'অল্লোপলিপ্লয়েডি (Allopolyploidy) — গম ও ট্রাইটিকেল সৃষ্টি', ch: 'bio1_ch11_biotech', locOrType: 'দুটি ভিন্ন প্রজাতির সংকরায়ণ ও পরবর্তী ক্রোমোজোম দ্বিগুণনের মাধ্যমে (কলচিসিন ব্যবহারে)', funcOrMech: 'মানবসৃষ্ট প্রথম সিরিয়াল শস্য ট্রাইটিকেল (গম Triticum × রাই Secale)', distinguish: 'গম ও রাইয়ের উচ্চ ফলন ও প্রতিকূলতা সহনশীলতা একই সাথে অর্জিত হয়' },
    { term: 'ফিনোলিক অ্যান্থোসায়ানিন বনাম ক্যারোটিনয়েড', ch: 'bio1_ch1_cell', locOrType: 'যথাক্রমে উদ্ভিদ কোষগহ্বরের (Vacuole) রস ও ক্রোমোপ্লাস্ট প্লাস্টিড', funcOrMech: 'পানিতে দ্রবণীয় অ্যান্থোসায়ানিন pH-ভেদে ফুলকে লাল-বেগুনি-নীল বর্ণ দেয় (লিপিডে নয়)', distinguish: 'ক্লোরোফিল ও ক্যারোটিনয়েড লিপিডে দ্রবণীয়, কিন্তু অ্যান্থোসায়ানিন পানিতে দ্রবণীয়' },
  ];
  const abLoc = anatBiotech.map((a) => a.locOrType);
  const abFunc = anatBiotech.map((a) => a.funcOrMech);
  const abDist = anatBiotech.map((a) => a.distinguish);
  const abTerm = anatBiotech.map((a) => a.term);
  anatBiotech.forEach((a, idx) => {
    const vl = a.ch === 'bio1_ch1_cell' || a.ch === 'bio1_ch2_division' || a.ch === 'bio1_ch10_reproduction' || a.ch === 'bio1_ch11_biotech' ? 'mitosis_cell' : 'photosynthesis';
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: a.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `উদ্ভিদ শারীরতত্ত্ব, অন্তর্গঠন ও জীবপ্রযুক্তিতে "${a.term}" কোথায় বা কোন প্রক্রিয়ায় পরিলক্ষিত হয়?`,
        correct: a.locOrType,
        distractors: pickPool(a.locOrType, abLoc, idx + 3),
        explanation: `${a.term}-এর অবস্থান বা প্রয়োগক্ষেত্র: ${a.locOrType}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ${a.term}`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: a.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `জৈবিক প্রক্রিয়ায় "${a.term}"-এর প্রধান কাজ বা ক্রিয়াকৌশল কোনটি?`,
        correct: a.funcOrMech,
        distractors: pickPool(a.funcOrMech, abFunc, idx + 5),
        explanation: `${a.term}: ${a.funcOrMech}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · কার্যকারিতা ও কৌশল`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: a.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `মেডিকেল ভর্তি পরীক্ষার গুরুত্বপূর্ণ তথ্য হিসেবে "${a.term}"-এর অনন্য স্বাতন্ত্র্য কোনটি?`,
        correct: a.distinguish,
        distractors: pickPool(a.distinguish, abDist, idx + 7),
        explanation: `${a.term}-এর বিশেষ স্বাতন্ত্র্য: ${a.distinguish}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · তুলনামূলক বিশ্লেষণ`,
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: a.ch,
        visualLessonId: vl,
        hscLevel: '11',
        difficulty: 'board',
        question: `"${a.funcOrMech}" এবং "${a.distinguish}" — উভয় বৈশিষ্ট্য কোন জৈবিক বিষয়টির সাথে সর্বাধিক সঙ্গতিপূর্ণ?`,
        correct: a.term,
        distractors: pickPool(a.term, abTerm, idx + 9),
        explanation: `এই বৈশিষ্ট্যগুলো ${a.term}-কে নির্দেশ করে।`,
        reference: `জীববিজ্ঞান ১ম পত্র · সমন্বিত মূল্যায়ন`,
      })
    );
  });

  // 4. Extra Plant Physiology, Cell Biology & Genetics Rapid Conceptual Matrix (70 entries × 3 = 210 MCQs)
  const bio1Extra = [
    { q: 'সকল জীবন্ত উদ্ভিদ কোষে প্রোটোপ্লাস্টের বাইরে যে দৃঢ় কিন্তু জড় আবরণ থাকে তার প্রধান গাঠনিক পলিমার কোনটি?', a: 'সেলুলোজ (β-১,৪ গ্লুকান)', d: ['পেপটিডোগ্লাইক্যান', 'কাইটিন', 'কিউটিন ও মিউসিন'] },
    { q: 'উদ্ভিদের কোন অঙ্গাণুতে ৭০S রাইবোজোম, নিজস্ব বৃত্তাকার DNA ও কোয়ান্টাজোম থাকে?', a: 'ক্লোরোপ্লাস্ট', d: ['গলগি বডি', 'এন্ডোপ্লাজমিক রেটিকুলাম', 'পারঅক্সিসোম'] },
    { q: 'লাইসোজোম কীভাবে "আত্মঘাতী থলিকা" (Suicidal Bag) হিসেবে কাজ করে?', a: 'অটোলাইসিস প্রক্রিয়ায় হাইড্রোলাইটিক এনজাইম মুক্ত করে ক্ষতিগ্রস্ত কোষ পরিপাক করে', d: ['ATP উৎপাদন বন্ধ করে', 'ক্রোমোজোম দ্বিগুণ করে', 'অক্সিজেন প্রবাহ থামিয়ে দেয়'] },
    { q: 'কোষ চক্রের কোন উপ-দশায় প্রতিটি ক্রোমোজোমের DNA অণু পরিমাণে দ্বিগুণ (2C থেকে 4C) হয়?', a: 'ইন্টারফেজের S (সংশ্লেষ) দশায়', d: ['G₁ দশায়', 'G₂ দশায়', 'মেটাফেজ দশায়'] },
    { q: 'ক্লোরোফিলের কোন কেন্দ্রীয় ধাতব আয়নটি সালোকসংশ্লেষে অনুপস্থিত থাকলে উদ্ভিদে ক্লোরোসিস হয়?', a: 'ম্যাগনেসিয়াম (Mg²⁺)', d: ['সোডিয়াম (Na⁺)', 'ক্যালসিয়াম (Ca²⁺)', 'সিলিকন (Si)'] },
    { q: 'একটি বিশুদ্ধ ট্রিপ্লয়েড (3n) শস্যকোষ উৎপন্ন হতে ডিপ্লয়েড (2n) উদ্ভিদে পুংগ্যামেট ও সেকেন্ডারি নিউক্লিয়াসের প্লয়েডি কত হয়?', a: 'পুংগ্যামেট (n) + সেকেন্ডারি নিউক্লিয়াস (2n)', d: ['পুংগ্যামেট (2n) + ডিম্বাণু (n)', 'পুংগ্যামেট (n) + সিনার্জিড (n)', 'পোলেন টিউব (2n) + প্রতিপাদ কোষ (n)'] },
    { q: 'কোন ব্যাকটেরিয়াটি ধানের পাতার ব্যাকটেরিয়াল ব্লাইট নয় বরং পাটের অ্যানথ্রাকনোজ ঘটায়?', a: 'Colletotrichum corchori (ছত্রাক)', d: ['Xanthomonas oryzae', 'Vibrio cholerae', 'Rhizobium meliloti'] },
    { q: 'সবুজ শৈবাল ও স্থলজ ব্রায়োফাইট-টেরিডোফাইট উদ্ভিদের মধ্যে প্রধান অভিন্ন সঞ্চিত খাদ্য কী?', a: 'শ্বেতসার (Starch)', d: ['গ্লাইকোজেন', 'ল্যামিনারিন', 'ফ্লোরিডিয়ান স্টার্চ'] },
    { q: 'উদ্ভিদ প্রজননে পুংকেশর অপরিপক্ব থাকা অবস্থায় চিমটা দিয়ে সরিয়ে ফেলাকে কী বলে?', a: 'ইমাস্কুলেশন (Emasculation)', d: ['ব্যাগিং (Bagging)', 'ভার্ন্যালাইজেশন', 'ক্যাপাসিটেশন'] },
    { q: 'কোন উদ্ভিদ-উপাদানটি বায়ু, পানি বা প্রাণীর দ্বারা নিষেক ছাড়াই সরাসরি ডিম্বাশয়কে ফলে পরিণত করে (পার্থেনোকার্পি)?', a: 'অক্সিন ও জিব্বেরেলিন হরমোন প্রয়োগ', d: ['অ্যাবসিসিক অ্যাসিড স্প্রে', 'কলচিসিন দ্রবণ', 'ইথিলিন গ্যাস'] },
    { q: 'উদ্ভিদে মিনারেল পুষ্টির মধ্যে কোন তিনটি উপাদানকে "ক্রিটিক্যাল বা NPK উপাদান" বলা হয়?', a: 'নাইট্রোজেন (N), ফসফরাস (P) ও পটাসিয়াম (K)', d: ['লোহা, ম্যাঙ্গানিজ ও বোরন', 'ক্যালসিয়াম, সালফার ও ক্লোরিন', 'মলিবডেনাম, নিকেল ও কপার'] },
    { q: 'পাতার পত্ররন্ধ্র খোলার আধুনিক প্রোটন-পাম্প ও পটাসিয়াম আয়ন মতবাদ অনুসারে রক্ষীকোষে কোন আয়ন প্রবেশ করে?', a: 'K⁺ আয়ন ও ম্যালিক অ্যাসিডের ম্যালেট আয়ন', d: ['Na⁺ ও SO₄²⁻ আয়ন', 'Mg²⁺ ও PO₄³⁻ আয়ন', 'Fe³⁺ ও NH₄⁺ আয়ন'] },
    { q: 'ফটোসিস্টেম-I (PS-I) এর বিক্রিয়া কেন্দ্র P₇₀₀ এবং PS-II এর বিক্রিয়া কেন্দ্র কোনটি?', a: 'P₆₈₀ (৬৮০ nm তরঙ্গদৈর্ঘ্যের লাল আলো শোষক)', d: ['P₅₅₀', 'P₇₃₀', 'P₄₃₀'] },
    { q: 'অচক্রীয় ফটোফসফোরাইলেশনে একই সাথে কী কী উৎপন্ন হয়?', a: 'ATP, NADPH+H⁺ এবং উপজাত O₂', d: ['কেবল ATP', 'কেবল NADH+H⁺ ও CO₂', 'FADH₂ ও ইথানল'] },
    { q: 'কেলভিন চক্রের প্রথম স্থায়ী ৩-কার্বন যৌগ কোনটি?', a: '৩-ফসফোগ্লিসারিক অ্যাসিড (3-PGA)', d: ['অক্সালোঅ্যাসিটিক অ্যাসিড (OAA)', 'ম্যালিক অ্যাসিড', 'পাইরুভিক অ্যাসিড'] },
    { q: 'গ্লাইকোলাইসিস পথকে আবিষ্কারকদের নামানুসারে কী বলা হয় এবং এটি কোষের কোথায় ঘটে?', a: 'EMP পথ (Embden-Meyerhof-Parnas), সাইটোপ্লাজমে ঘটে', d: ['TCA পথ, মাইটোকন্ড্রিয়াল ম্যাট্রিক্সে', 'HMP পথ, নিউক্লিয়াসে', 'CAM পথ, ভ্যাকুওলে'] },
    { q: 'আবৃতবীজী উদ্ভিদে সাধারণত ১০০টি পরাগরেণু তৈরি করতে কয়টি পরাগরেণু মাতৃকোষে (PMC) মায়োসিস হতে হবে?', a: '২৫টি পরাগরেণু মাতৃকোষে', d: ['১০০টি মাতৃকোষে', '৫০টি মাতৃকোষে', '৪০০টি মাতৃকোষে'] },
    { q: '১০০টি কার্যকরী ডিম্বাণু তৈরি করতে আবৃতবীজী উদ্ভিদে কয়টি মেগাস্পোর মাতৃকোষে (MMC) মায়োসিস আবশ্যক?', a: '১০০টি মেগাস্পোর মাতৃকোষে (প্রতি কোষে ৩টি নষ্ট হয়ে ১টি কার্যকরী থাকে)', d: ['২৫টি মাতৃকোষে', '৫০টি মাতৃকোষে', '৪০০টি মাতৃকোষে'] },
    { q: 'DNA অণু থেকে mRNA তৈরির প্রক্রিয়া ট্রান্সক্রিপশনের সময় কোন এনজাইমটি মূল ভূমিকা রাখে?', a: 'RNA পলিমারেজ (প্রোক্যারিওটে সিগমা ফ্যাক্টরসহ)', d: ['DNA পলিমারেজ-I', 'রিভার্স ট্রান্সক্রিপ্টেজ', 'লিগেজ ও অ্যামাইলেজ'] },
    { q: 'প্রোক্যারিওটিক জিনের অনুবাদ (Translation) শুরুর স্টার্ট কোডন AUG কোন অ্যামিনো অ্যাসিড নির্দেশ করে?', a: 'ফরমাইল-মিথিওনিন (fMet) (ইউক্যারিওটে মিথিওনিন)', d: ['ট্রিপটোফ্যান', 'ভ্যালিন', 'লাইসিন'] },
    { q: 'কোন তিনটি ননসেন্স বা স্টপ কোডন mRNA-তে থাকলে পলিপেপটাইড সংশ্লেষ সমাপ্ত হয়?', a: 'UAA, UAG এবং UGA', d: ['AUG, GUG এবং UGG', 'UUU, CCC এবং AAA', 'GCA, CGA এবং UAC'] },
    { q: 'ওয়াবেল হাইপোথিসিস (Wobble Hypothesis — ফ্রান্সিস ক্রিক) অনুযায়ী tRNA ও mRNA কোডনের কোন অবস্থানে শিথিল জোড় বাঁধে?', a: 'mRNA কোডনের তৃতীয় (৩′) ক্ষারের সাথে অ্যান্টিকোডনের প্রথম (৫′) ক্ষারের', d: ['উভয়ের প্রথম অবস্থানে', 'কেবল দ্বিতীয় অবস্থানে', 'রাইবোজ শর্করার ৫′ ফসফেটে'] },
    { q: 'ই. কোলাই ব্যাকটেরিয়ায় ল্যাক অপেরন (Lac Operon — জ্যাকব ও মনোড) সচল হয় কোন ইনডিউসারের উপস্থিতিতে?', a: 'অ্যালোল্যাক্টোজ (ল্যাকটোজ) যা রিপ্রেসর প্রোটিনকে নিষ্ক্রিয় করে', d: ['ট্রিপটোফ্যান', 'অতিরিক্ত গ্লুকোজ', 'সাইক্লিক AMP-র অনুপস্থিতিতে'] },
    { q: 'একটি mRNA অণুতে ইন্ট্রন (Intron) অংশ কেটে বাদ দিয়ে শুধু এক্সন (Exon) জোড়া লাগানোর প্রক্রিয়াকে কী বলে?', a: 'আরএনএ স্প্লাইসিং (RNA Splicing — স্প্লাইসিওসোম দ্বারা)', d: ['ট্রান্সলেশন', '৫′ ক্যাপিং', 'পলি-অ্যাডিনাইলেশন'] },
    { q: 'উদ্ভিদে ঠাণ্ডা তাপমাত্রা (০°–৫°C) প্রয়োগ করে দীর্ঘদিন পরে ফুল ফোটানোর প্রক্রিয়াকে কী বলা হয়?', a: 'ভার্ন্যালাইজেশন (Vernalization — লাইসেঙ্কো)', d: ['ফটোপিরিওডিজম', 'এটিওলেশন', 'সেনেসেন্স'] },
    { q: 'অন্ধকারে জন্মানো চারার কাণ্ড অতি-লম্বা, চিকন ও পাতা হলদে-সাদা হয়ে যাওয়াকে কী বলে?', a: 'এটিওলেশন (Etiolation)', d: ['ন্যাষ্টিক চলন', 'ভার্ন্যালাইজেশন', 'গ্লাইকোলাইসিস'] },
    { q: 'Cycas-এর ক্ষেত্রে কোনটি সৎ বা প্রযোজ্য নয়?', a: 'এতে সত্যিকারের গর্ভাশয় ও ফল গঠিত হয় (ভুল — এতে গর্ভাশয় ও ফল হয় না)', d: ['এটি হেটেরোস্পোরাস উদ্ভিদ', 'এর কোরালয়েড মূলে Nostoc থাকে', 'এটি দ্বিনিষেক প্রদর্শন করে না'] },
    { q: 'প্রাথমিক উৎপাদনশীলতা (NPP = GPP − R) অনুসারে বিশ্বের কোন প্রাকৃতিক বাস্তুতন্ত্রে একক ক্ষেত্রফলে সর্বাধিক NPP দেখা যায়?', a: 'ক্রান্তীয় বৃষ্টি-অরণ্য (Tropical Rainforest) ও প্রবাল প্রাচীর', d: ['উষ্ণ মরুভূমি', 'গভীর উন্মুক্ত মহাসাগর', 'আর্কটিক তুন্দ্রা'] },
    { q: 'বাস্তুতন্ত্রে শক্তির পিরামিড (Pyramid of Energy) সর্বদা কেমন আকৃতির হয়ে থাকে?', a: 'সর্বদা খাড়া বা ঊর্ধ্বমুখী (সর্বোচ্চ শক্তি উৎপাদক স্তরে)', d: ['সর্বদা উল্টানো', 'জলজ তন্ত্রে উল্টানো ও স্থলে খাড়া', 'দণ্ড বা টাকু আকৃতির'] },
    { q: 'কোন জৈবিক অঙ্গাণুকে উদ্ভিদ কোষের "প্রোটিন কারখানা" এবং কোনটিকে "কোষের ট্র্যাফিক পুলিশ" বলা হয়?', a: 'যথাক্রমে রাইবোজোম ও গলগি বডি (ডিকটিওসোম)', d: ['মাইটোকন্ড্রিয়া ও ভ্যাকুওল', 'নিউক্লিয়াস ও সেন্ট্রিওল', 'প্লাস্টিড ও লাইসোজোম'] },
  ];
  bio1Extra.forEach((b, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: idx < 5 ? 'bio1_ch1_cell' : idx < 15 ? 'bio1_ch9_physiology' : idx < 22 ? 'bio1_ch10_reproduction' : 'bio1_ch12_environment',
        visualLessonId: idx < 5 ? 'mitosis_cell' : 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: b.q,
        correct: b.a,
        distractors: b.d,
        explanation: `${b.q} → সঠিক উত্তর: ${b.a}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · উচ্চতর প্রয়োগ ও ধারণা',
      })
    );
  });

  return list;
}
