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
    const cand = pool[(seed * 7 + i * 5) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
}

interface Bio1XEntry {
  ch:
    | 'bio1_ch1_cell'
    | 'bio1_ch2_division'
    | 'bio1_ch3_cell_chem'
    | 'bio1_ch4_microbe';
  vl: 'mitosis_cell' | 'photosynthesis';
  topic: string;
  mechanism: string;
  exception: string;
  examFact: string;
  diff?: 'board' | 'medical' | 'dental';
}

const MATRIX_X: Bio1XEntry[] = [
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'প্লাজমামেমব্রেনের ফসফোলিপিড অ্যাম্ফিপ্যাথিক প্রকৃতি',
    mechanism: 'মস্তক অংশ গ্লিসারল-ফসফেটযুক্ত হওয়ায় হাইড্রোফিলিক ও লেজ অংশ ফ্যাটি অ্যাসিডযুক্ত হওয়ায় হাইড্রোফোবিক',
    exception: 'উচ্চ তাপমাত্রায় কোলেস্টেরল ঝিল্লির অতিরিক্ত তারল্য রোধ করে ও কম তাপে জমে যাওয়া আটকায়',
    examFact: 'ফসফোলিপিড দ্বিস্তরের পুরুত্ব প্রায় ৭৫–১০০ Å এবং প্রোটিন ৬০–৮০% পর্যন্ত থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'কোষপ্রাচীরের মধ্যপর্দা ও প্লাজমোডেসমাটা',
    mechanism: 'টেলোফেজ দশায় গলগি বডি নিঃসৃত ফ্র্যাগমোপ্লাস্ট ও পেকটিক অ্যাসিড থেকে মধ্যপর্দা গঠিত হয়',
    exception: 'পরিণত উদ্ভিদ কোষে ক্যালসিয়াম পেকটেট গলে গেলে ফল নরম হয়ে পেকে যায়',
    examFact: 'প্লাজমোডেসমাটার ভেতর দিয়ে সংলগ্ন কোষের এন্ডোপ্লাজমিক রেটিকুলাম ডেসমোটিউবিউল হিসেবে যুক্ত থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: '৭০S ও ৮০S রাইবোজোমের উপ-একক ও rRNA বিন্যাস',
    mechanism: 'আদিকোষে ৭০S (৫০S + ৩০S) এবং প্রকৃতকোষে ৮০S (৬০S + ৪০S) রাইবোজোম প্রোটিন সংশ্লেষ করে',
    exception: 'প্রকৃতকোষের মাইটোকন্ড্রিয়া ও ক্লোরোপ্লাস্টের ভেতরে ব্যাকটেরিয়ার মতো ৭০S রাইবোজোম পাওয়া যায়',
    examFact: '৫০S উপ-এককে ২৩S ও ৫S rRNA এবং ৩০S উপ-এককে ১৬S rRNA বিদ্যমান থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'মাইটোকন্ড্রিয়ার অক্সিসোম (F₀-F₁ কণা) ও ম্যাট্রিক্স',
    mechanism: 'অন্তঃঝিল্লির ভাঁজ বা ক্রিস্টির গায়ে অবস্থিত অক্সিসোমে প্রোটন গ্রেডিয়েন্ট ব্যবহার করে ATP সিন্থেজ কাজ করে',
    exception: 'পরিণত লোহিত রক্তকণিকা (RBC) ও প্রোক্যারিওটিক ব্যাকটেরিয়ায় মাইটোকন্ড্রিয়া সম্পূর্ণ অনুপস্থিত',
    examFact: 'মাইটোকন্ড্রিয়ার নিজস্ব বৃত্তাকার ডাবল-স্ট্র্যান্ডেড DNA থাকায় একে অর্ধ-স্বায়ত্তশাসিত অঙ্গাণু বলে',
    diff: 'board',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'ক্লোরোপ্লাস্ট, ক্রোমোপ্লাস্ট ও লিউকোপ্লাস্ট রূপান্তর',
    mechanism: 'সবুজ কাঁচা টমেটো বা মরিচ পাকার সময় ক্লোরোপ্লাস্ট লাইকোপিন/ক্যারোটিনয়েড সমৃদ্ধ ক্রোমোপ্লাস্টে রূপান্তরিত হয়',
    exception: 'অ্যামাইলোপ্লাস্ট শ্বেতসার, ইলায়োপ্লাস্ট চর্বি ও অ্যালিউরোপ্লাস্ট প্রোটিন সঞ্চয় করে',
    examFact: 'ক্লোরোপ্লাস্টের থাইলাকয়েড স্তূপকে গ্রানাম বলে; প্রতি ক্লোরোপ্লাস্টে ৪০–৬০টি গ্রানা থাকে',
    diff: 'board',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'গলগি বডির সিস-ট্রান্স মেরুত্ব ও ক্ষরণ কার্যাবলি',
    mechanism: 'RER থেকে প্রাপ্ত অপরিণত প্রোটিন ও লিপিড সিস (forming) প্রান্তে ঢুকে গ্লাইকোসাইলেশনের পর ট্রান্স প্রান্তে বের হয়',
    exception: 'উদ্ভিদ কোষে গলগি বডিকে ডিকটিওসোম বলে; এটি শুক্রাণুর অ্যাক্রোসোম ও প্রাথমিক লাইসোজোম গঠন করে',
    examFact: 'ক্যামিলো গলগি ১৮৯৮ সালে পেঁচার স্নায়ুকোষে প্রথম গলগি বডি পর্যবেক্ষণ করেন',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'লাইসোজোমের অটোফ্যাগি ও অটোলাইসিস ক্রিয়া',
    mechanism: '৪০টিরও বেশি হাইড্রোলাইটিক এনজাইম pH ৫-এ সক্রিয় থেকে জীবাণু ও অকেজো অঙ্গাণু পরিপাক করে',
    exception: 'ব্যাঙাচির লেজ রূপান্তরে ও ক্যান্সার বা তীব্র ক্ষুধার সময় লাইসোজোম ঝিল্লি ফেটে কোষ ধ্বংস করে',
    examFact: 'এন্ডোপ্লাজমিক রেটিকুলামের ঝিল্লিকে স্থায়িত্ব প্রদানকারী কোলেস্টেরল ও কর্টিসোল ঝিল্লি স্থিতিকারক হিসেবে কাজ করে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'পারঅক্সিসোম ও গ্লাইঅক্সিসোমের এনজাইম পার্থক্য',
    mechanism: 'পারঅক্সিসোমের ক্যাটালেজ এনজাইম বিষাক্ত H₂O₂-কে পানি ও অক্সিজেনে ভেঙে কোষকে রক্ষা করে',
    exception: 'গ্লাইঅক্সিসোম কেবল অঙ্কুরিত তৈলবীজে থাকে ও গ্লাইঅক্সিলেট চক্রে চর্বিকে শর্করায় রূপান্তরিত করে',
    examFact: 'C₃ উদ্ভিদে ফটোরেসপিরেশন প্রক্রিয়ায় ক্লোরোপ্লাস্ট, পারঅক্সিসোম ও মাইটোকন্ড্রিয়া একযোগে অংশ নেয়',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'সাইটোস্কেলেটনের মাইক্রোটিউবিউল ও মাইক্রোফিলামেন্ট',
    mechanism: 'টিউবিউলিন প্রোটিন দিয়ে ২৫ nm ব্যাসের মাইক্রোটিউবিউল গঠিত যা স্পিন্ডল তন্তু ও ফ্ল্যাজেলা (৯+২ বিন্যাস) তৈরি করে',
    exception: 'সেন্ট্রিওলের অনুপ্রস্থচ্ছেদে কেন্দ্রীয় কোনো অণুনালিকা না থাকায় (৯+০) বিন্যাস দেখা যায়',
    examFact: 'অ্যাকটিন প্রোটিন দিয়ে ৭ nm পুরু মাইক্রোফিলামেন্ট গঠিত হয় যা সাইটোপ্লাজমীয় চলন (সাইক্লোসিস) ঘটায়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'নিউক্লিওলাসের NOR অঞ্চল ও রাইবোজোম সংশ্লেষ',
    mechanism: 'স্যাট ক্রোমোজোমের গৌণ কুঞ্চন বা NOR অঞ্চলে অবস্থিত DNA থেকে rRNA সংশ্লেষিত হয়ে নিউক্লিওলাস গড়ে তোলে',
    exception: 'মাইটোসিসের প্রোফেজের শেষে নিউক্লিওলাস বিলুপ্ত হয় ও টেলোফেজে পুনরায় আবির্ভূত হয়',
    examFact: 'নিউক্লিওলাস ঝিল্লিবিহীন অঙ্গাণু এবং এটি প্রোটিন, RNA ও সামান্য DNA ধারণ করে',
    diff: 'board',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'ক্রোমাটিনের ইউক্রোমাটিন ও হেটেরোক্রোমাটিন অবস্থা',
    mechanism: 'হালকা রঞ্জিত ইউক্রোমাটিন ঢিলা প্যাঁচানো ও ট্রান্সক্রিপশনালভাবে সক্রিয়, আর গাঢ় হেটেরোক্রোমাটিন নিষ্ক্রিয়',
    exception: 'স্ত্রী স্তন্যপায়ী কোষে নিষ্ক্রিয় একটি X-ক্রোমোজোম হেটেরোক্রোমাটিন বার বডি (Barr body) হিসেবে থাকে',
    examFact: 'প্রতিটি নিউক্লিওসোমে আটটি হিস্টোন প্রোটিনের অক্টামারকে ঘিরে প্রায় ১৪৬ বেসপেয়ার DNA পেঁচানো থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'A-DNA, B-DNA ও Z-DNA হেলিক্সের গঠনগত বৈচিত্র্য',
    mechanism: 'প্রাকৃতিক ও জলীয় মাধ্যমে বিদ্যমান B-DNA ডানাবর্তী এবং প্রতি ঘূর্ণনে ১০টি বেসপেয়ার ও ৩৪ Å পিচ থাকে',
    exception: 'Z-DNA বামাবর্তী (Left-handed) জিগজ্যাগ কাঠামো বিশিষ্ট যেখানে প্রতি ঘূর্ণনে ১২টি বেসপেয়ার থাকে',
    examFact: 'ডিহাইড্রেটেড অবস্থায় A-DNA গঠিত হয় যা ডানাবর্তী ও প্রতি ঘূর্ণনে ১১টি বেসপেয়ারযুক্ত',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'জেনেটিক কোডনের ওয়াবল (Wobble) প্রকল্প ও স্টপ কোডন',
    mechanism: 'মোট ৬৪টি কোডনের মধ্যে ৬১টি অ্যামিনো অ্যাসিড কোড করে এবং UAA, UAG, UGA তিনটি সমাপ্তি (টার্মিনেশন) কোডন',
    exception: 'AUG সূচনা কোডন হিসেবে মেথিওনিন (আদিকোষে ফরমাইল-মেথিওনিন) সংকেত দেয়; UGG একমাত্র ট্রিপটোফ্যান কোড করে',
    examFact: 'কোনো অ্যামিনো অ্যাসিডের জন্য একাধিক কোডন থাকাকে জেনেটিক কোডের ডিজেনারেসি বলে যা ৩য় বেসে ঘটে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'ট্রান্সক্রিপশনে স্প্লাইসিং (Intron ও Exon অপসারণ)',
    mechanism: 'প্রকৃতকোষের প্রি-mRNA থেকে নন-কোডিং ইন্ট্রন কেটে ফেলে কোডিং এক্সনগুলো জুড়ে পরিণত mRNA তৈরি হয়',
    exception: 'আদিকোষ বা ব্যাকটেরিয়ার জিনোমে ইন্ট্রন না থাকায় স্প্লাইসিং ছাড়াই সরাসরি ট্রান্সলেশন শুরু হয়',
    examFact: 'পরিণত ইউক্যারিওটিক mRNA-এর ৫′ প্রান্তে ৭-মিথাইল গুয়ানোসিন ক্যাপ ও ৩′ প্রান্তে পলি-A লেজ যুক্ত হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'RNA পলিমারেজ I, II ও III-এর ভিন্ন ভূমিকা',
    mechanism: 'প্রকৃতকোষে RNA পলিমারেজ-I রাইবোজোমাল rRNA, পলিমারেজ-II mRNA ও পলিমারেজ-III tRNA সংশ্লেষ করে',
    exception: 'আদিকোষে একক কোর এনজাইম ও সিগমা ফ্যাক্টরযুক্ত একটিই RNA পলিমারেজ সব ধরনের RNA তৈরি করে',
    examFact: 'α-অ্যামানিটিন বিষ মাশরুম থেকে পাওয়া যায় যা ইউক্যারিওটিক RNA পলিমারেজ-II কে নিষ্ক্রিয় করে',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch1_cell',
    vl: 'mitosis_cell',
    topic: 'লিডিং ও ল্যাগিং স্ট্র্যান্ডে ওকাজাকি খণ্ড সংশ্লেষ',
    mechanism: 'DNA পলিমারেজ-III কেবল ৫′→৩′ অভিমুখে নিউক্লিওটাইড যোগ করতে পারে বলে ল্যাগিং স্ট্র্যান্ডে খণ্ডে খণ্ডে রেপ্লিকেশন ঘটে',
    exception: 'আদিকোষে প্রাইমার অপসারণ করে DNA পলিমারেজ-I এবং ফাঁকা ফসফোডাইএস্টার বন্ধন জুড়ে দেয় DNA লাইগেজ',
    examFact: 'হেলিকেজ এনজাইম ATP খরচ করে দুটি DNA সূত্রকের মাঝের হাইড্রোজেন বন্ধন ভেঙে রেপ্লিকেশন ফর্ক খোলে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'কোষ চক্রের G₁, S, G₂ ও G₀ দশার চেকপয়েন্ট',
    mechanism: 'ইন্টারফেজের S দশায় প্রতিটি ক্রোমোজোমের DNA পরিমাণ দ্বিগুণ (২C থেকে ৪C) হলেও ক্রোমোজোম সংখ্যা অপরিবর্তিত থাকে',
    exception: 'স্নায়ুকোষ ও হৃৎপেশি বিভাজন বন্ধ করে স্থায়ীভাবে বিশ্রামরত G₀ দশায় অবস্থান করে',
    examFact: 'একটি মানবকোষের ২৪ ঘণ্টার চক্রে ইন্টারফেজ প্রায় ২৩ ঘণ্টা ও M-দশা মাত্র ১ ঘণ্টা স্থায়ী হয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'মাইটোসিসের মেটাফেজ বনাম অ্যানাফেজ ক্রোমোজোম বিন্যাস',
    mechanism: 'মেটাফেজে ক্রোমোজোমগুলো সবচেয়ে খাটো, মোটা ও বিষুবীয় অঞ্চলে মেটাকাইনেসিসের মাধ্যমে বিন্যস্ত হয়',
    exception: 'অ্যানাফেজে সেন্ট্রোমিয়ার বিভক্ত হয়ে V, L, J বা I আকৃতির অপত্য ক্রোমোজোম মেরুর দিকে চলতে থাকে',
    examFact: 'ক্যারিওটাইপ নির্ণয়ে ও মানুষের ক্রোমোজোম গণনায় মেটাফেজ দশাকে সর্বশ্রেষ্ঠ ধরা হয়',
    diff: 'board',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'মুক্ত নিউক্লীয় বিভাজন ও সিনোসাইট-প্লাজমোডিয়াম পার্থক্য',
    mechanism: 'ক্যারিওকাইনেসিসের পর সাইটোকাইনেসিস না ঘটলে একটি কোষে অসংখ্য নিউক্লিয়াস জমে বহুনিউক্লিয়াসযুক্ত অবস্থা হয়',
    exception: 'উদ্ভিদে (যেমন ডাবের পানি বা শৈবাল Vaucheria) একে সিনোসাইট এবং প্রাণীতে (যেমন অস্থিমজ্জা বা পেশি) সিনসাইটিয়াম বলে',
    examFact: 'নারিকেলের তরল শস্য (ডাবের পানি) হলো মুক্ত নিউক্লীয় বিভাজনের প্রকৃষ্ট প্রাকৃতিক উদাহরণ',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'প্রোফেজ-১ এর লেপ্টোটিন ও জাইগোটিন উপপর্যায়ের ঘটনা',
    mechanism: 'লেপ্টোটিনে ক্রোমোজোম সরু সুতার মতো ক্রোমোমিয়ারসহ দৃশ্যমান হয় ও উদ্ভিদে বুকে (Bouquet) সজ্জা তৈরি করে',
    exception: 'জাইগোটিনে হোমোলোগাস ক্রোমোজোমের সিন্যাপসিস ও সিন্যাপটোনিমাল কমপ্লেক্স গঠিত হয়ে বাইভ্যালেন্ট তৈরি হয়',
    examFact: 'একটি বাইভ্যালেন্টে দুটি হোমোলোগাস ক্রোমোজোম, দুটি সেন্ট্রোমিয়ার এবং চারটি ক্রোমাটিড (টেট্রাড) থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'প্যাকাইটিন, ডিপ্লোটিন ও ডায়াকাইনেসিসের মূল পার্থক্য',
    mechanism: 'প্যাকাইটিনে নন-সিস্টার ক্রোমাটিডের মধ্যে ক্রসিং ওভার ঘটে; ডিপ্লোটিনে X-আকৃতির কায়াজমা স্পষ্ট দৃশ্যমান হয়',
    exception: 'ডায়াকাইনেসিসে কায়াজমাগুলো ক্রোমোজোমের প্রান্তের দিকে সরে যায় যাকে প্রান্তীয়করণ (Terminalization) বলে',
    examFact: 'ক্রসিং ওভারের ফলে নতুন জিনগত প্রকরণ সৃষ্টি হয় যা জৈব অভিব্যক্তির কাঁচামাল জোগায়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'স্পিন্ডল বিষ কলচিসিন ও সাইটোকাইনেসিস পলিপ্লয়েডি',
    mechanism: 'Colchicum autumnale থেকে প্রাপ্ত কলচিসিন অ্যালকালয়েড মাইক্রোটিউবিউল জমাট বাঁধতে না দিয়ে স্পিন্ডল গঠন আটকায়',
    exception: 'ফলে ক্রোমোজোম দ্বিগুণ হলেও কোষ বিভাজিত হতে না পেরে পলিপ্লয়েড (৪n বা ৮n) উদ্ভিদ সৃষ্টি করে',
    examFact: 'উদ্ভিদ প্রজননবিদরা বীজহীন তরমুজ ও উচ্চফলনশীল গম উৎপাদনে কলচিসিন প্রয়োগ করেন',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch2_division',
    vl: 'mitosis_cell',
    topic: 'ক্যান্সার, টিউমার ও p53 জিন (জিনোমের প্রহরী)',
    mechanism: 'DNA ক্ষতিগ্রস্ত হলে p53 টিউমার সাপ্রেসর জিন কোষ চক্র থামিয়ে মেরামত করে বা অ্যাপোপটোসিস ঘটায়',
    exception: 'টিউমার কোষ রক্তনালি ও লসিকা দিয়ে দেহের অন্য স্থানে ছড়িয়ে পড়াকে মেটাস্ট্যাসিস বলে',
    examFact: 'ম্যালিগন্যান্ট টিউমারে কনট্যাক্ট ইনহিবিশন ধর্ম সম্পূর্ণ নষ্ট হয়ে যায় এবং টেলোমারেজ সক্রিয় থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'রিডিউসিং ও নন-রিডিউসিং শর্করার রাসায়নিক ভিত্তি',
    mechanism: 'যেসব শর্করায় মুক্ত অ্যালডিহাইড বা কিটোন (হেমিঅ্যাসিটাল/হেমিকিটাল) মূলক থাকে তারা Cu²⁺ কে Cu₂O-তে বিজারিত করে',
    exception: 'ডাইস্যাকারাইডগুলোর মধ্যে মল্টোজ ও ল্যাক্টোজ বিজারক হলেও সুক্রোজ অবিজারক (Non-reducing) শর্করা',
    examFact: 'সুক্রোজের গ্লুকোজের C-1 ও ফ্রুক্টোজের C-2 কার্বনের মধ্যে α,β(১→২) গ্লাইকোসাইডিক বন্ধন উভয় কার্যকরী মূলক আবদ্ধ করে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'সেলুলোজ, স্টার্চ ও গ্লাইকোজেনের গ্লাইকোসাইডিক বন্ধন',
    mechanism: 'স্টার্চ (অ্যামাইলোজ ও অ্যামাইলোপেকটিন) এবং গ্লাইকোজেন α-D-গ্লুকোজের পলিমার যা α(১→৪) ও α(১→৬) বন্ধনে যুক্ত',
    exception: 'সেলুলোজ β-D-গ্লুকোজের শাখাহীন পলিমার যাতে β(১→৪) বন্ধন থাকায় মানুষের অ্যামাইলেজ এটি হজম করতে পারে না',
    examFact: 'গ্লাইকোজেন প্রাণিদেহের যকৃৎ ও পেশিতে সঞ্চিত থাকে এবং আয়োডিনের সাথে লালচে-বাদামি বর্ণ দেয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'ইনুলিন, কাইটিন ও মিউকোপলিস্যাকারাইড',
    mechanism: 'ফ্রুক্টোজের পলিমার ইনুলিন (ডালিয়া ও পেঁয়াজ মূলে) এবং N-অ্যাসিটাইল গ্লুকোসামিনের পলিমার কাইটিন',
    exception: 'কাইটিন প্রকৃতিতে ২য় সর্বাধিক প্রাচুর্যময় পলিস্যাকারাইড যা ছত্রাকের কোষপ্রাচীর ও সন্ধিপদীর বহিঃকঙ্কাল গড়ে',
    examFact: 'বৃক্কের গ্লোমেরুলার ফিল্ট্রেশন রেট (GFR) নির্ণয়ে দেহে বিপাক না হওয়া ইনুলিন আদর্শ মার্কার',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'অপরিহার্য অ্যামিনো অ্যাসিড ও জুইটারআয়ন অবস্থা',
    mechanism: 'মানবদেহ যে ৮টি (শিশুদের ক্ষেত্রে ১০টি) অ্যামিনো অ্যাসিড সংশ্লেষ করতে পারে না তা খাদ্য থেকে নিতে হয়',
    exception: 'গ্লাইসিন একমাত্র অ্যামিনো অ্যাসিড যাতে কোনো কাইরাল কার্বন (অপ্রতিসম কার্বন) নেই ও আলোক নিষ্ক্রিয়',
    examFact: 'আইসোইলেকট্রিক pH-এ অ্যামিনো অ্যাসিড একই অণুতে ধনাত্মক ও ঋণাত্মক চার্জ বহন করে জুইটারআয়ন রূপে থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'সরল, যুগ্ম ও উদ্ভূত প্রোটিনের উদাহরণ ও কাজ',
    mechanism: 'হিস্টোন ক্ষারীয় প্রোটিন যা DNA-র অম্লীয় ফসফেটের সাথে যুক্ত থাকে; ক্রোমোজোম প্যাকেজিংয়ে প্রধান ভূমিকা রাখে',
    exception: 'কাজেইন (দুধের প্রোটিন) একটি ফসফোপ্রোটিন এবং মিউসিন ও ইন্টারফেরন হলো গ্লাইকোপ্রোটিন',
    examFact: 'হিমোগ্লোবিন চতুর্মাত্রিক (Quaternary) গঠনের গ্লোবুলার ক্রোমোপ্রোটিন যাতে দুটি α ও দুটি β পলিপেপটাইড চেইন থাকে',
    diff: 'board',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'ফসফোলিপিড, কোলেস্টেরল ও টার্পিনয়েডের জৈবিক ভূমিকা',
    mechanism: 'লেসিথিন (ফসফ্যাটিডাইল কোলিন) হলো কোষঝিল্লি ও মায়েলিন শীথের প্রধান গাঠনিক ফসফোলিপিড',
    exception: 'স্টেরয়েডে ৩টি ষড়ভুজ ও ১টি পঞ্চভুজ বলয়যুক্ত ১৭ কার্বনের সাইক্লোপেন্টানোপারহাইড্রোফেনান্থ্রিন কঙ্কাল থাকে',
    examFact: 'রবার গাছের ল্যাটেক্স, পাইনাসের তার্পিন তেল ও ভিটামিন-A এবং ক্যারোটিন মূলত টার্পিনয়েড শ্রেণির লিপিড',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'প্রতিযোগিতামূলক বনাম অপ্রতিযোগিতামূলক এনজাইম ইনহিবিশন',
    mechanism: 'সালফানিলামাইড অ্যান্টিবায়োটিক PABA-র সাথে গঠনে মিল থাকায় ব্যাকটেরিয়ার সক্রিয় স্থানে বসে প্রতিযোগিতামূলক ইনহিবিশন ঘটায়',
    exception: 'প্রতিযোগিতামূলক ইনহিবিশনে সাবস্ট্রেট ঘনত্ব বাড়ালে Vmax অপরিবর্তিত থাকে কিন্তু Km মান বেড়ে যায়',
    examFact: 'সায়ানাইড বা ভারী ধাতু (Hg²⁺, Pb²⁺) অ্যালোস্টেরিক বা অপরিবর্তনীয় স্থানে যুক্ত হয়ে Vmax কমিয়ে দেয়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch3_cell_chem',
    vl: 'photosynthesis',
    topic: 'অ্যাপোএনজাইম, কো-ফ্যাক্টর ও হলোএনজাইমের সম্পর্ক',
    mechanism: 'এনজাইমের নিষ্ক্রিয় প্রোটিন অংশ (অ্যাপোএনজাইম) ও অপ্রোটিন অংশ (কো-ফ্যাক্টর) মিলে সক্রিয় হলোএনজাইম গঠিত হয়',
    exception: 'দৃঢ়ভাবে যুক্ত অপ্রোটিন অংশ হলো প্রস্থেটিক গ্রুপ (যেমন হিম), আর শিথিল জৈব অণু হলো কো-এনজাইম (যেমন NAD⁺)',
    examFact: 'রাইবোজাইম ও পেপটাইডিল ট্রান্সফারেজ হলো প্রোটিনবিহীন RNA নির্মিত ব্যতিক্রমধর্মী এনজাইম',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'লাইটিক (Virulent) ও লাইসোজেনিক (Temperate) ফাজ চক্র',
    mechanism: 'T₂ ফাজের লাইটিক চক্রে পোষক ব্যাকটেরিয়া বিদীর্ণ হয়ে শত শত অপত্য ফাজ বের হয়',
    exception: 'ল্যাম্বডা (λ) ফাজের লাইসোজেনিক চক্রে ভাইরাল DNA পোষকের ক্রোমোজোমে যুক্ত হয়ে প্রোফাজ হিসেবে নিষ্ক্রিয় থাকে',
    examFact: 'ভাইরাসের বাইরে থাকা নিষ্ক্রিয় সংক্রমণক্ষম পূর্ণ কণাকে ভিরিয়ন এবং নিউক্লিক অ্যাসিডবিহীন প্রোটিনকে প্রিয়ন বলে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'ভিরয়েড (Viroid) ও প্রিয়ন (Prion)-এর সংক্রমণ পার্থক্য',
    mechanism: 'ভিরয়েড হলো প্রোটিন ক্যাপসিডবিহীন ক্ষুদ্র বৃত্তাকার একসূত্রক RNA যা আলুর স্পিন্ডল টিউবার রোগ ঘটায়',
    exception: 'প্রিয়ন হলো নিউক্লিক অ্যাসিডবিহীন সংক্রামক ভাঁজ-বিকৃত প্রোটিন যা ম্যাড কাউ (BSE) ও কুরু রোগ সৃষ্টি করে',
    examFact: '১৯৭১ সালে থিওডর ডাইনার প্রথম ভিরয়েড এবং স্ট্যানলি প্রুসিনার প্রিয়ন আবিষ্কার করে নোবেল পান',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'গ্রাম-পজিটিভ ও গ্রাম-নেগেটিভ ব্যাকটেরিয়ার কোষপ্রাচীর',
    mechanism: 'গ্রাম-পজিটিভ ব্যাকটেরিয়ার প্রাচীরে পুরু পেপটাইডোগ্লাইক্যান স্তর (২০–৮০ nm) ও টিকোয়িক অ্যাসিড থাকায় ক্রিস্টাল ভায়োলেট ধরে রাখে',
    exception: 'গ্রাম-নেগেটিভ ব্যাকটেরিয়ায় পাতলা মিউরিন স্তরের বাইরে লিপোপলিস্যাকারাইড (LPS) ঝিল্লি থাকায় অ্যালকোহলে রং ধুয়ে লাল হয়',
    examFact: 'Mycoplasma ব্যাকটেরিয়ায় কোনো কোষপ্রাচীর না থাকায় পেনিসিলিন অ্যান্টিবায়োটিক এর ওপর কাজ করে না',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'ব্যাকটেরিয়ার কনজুগেশন (F⁺ × F⁻) ও ট্রান্সডাকশন',
    mechanism: 'সেক্স-পিলির মাধ্যমে F⁺ দাতা ব্যাকটেরিয়ার প্লাজমিডের একটি সূত্রক F⁻ গ্রহীতা কোষে স্থানান্তরিত হওয়াকে কনজুগেশন বলে',
    exception: 'ব্যাকটেরিওফাজের মাধ্যমে এক ব্যাকটেরিয়া থেকে অন্য ব্যাকটেরিয়ায় জিন স্থানান্তরকে ট্রান্সডাকশন বলে',
    examFact: '১৯২৮ সালে ফ্রেডরিখ গ্রিফিথ Diplococcus pneumoniae নিয়ে ট্রান্সফরমেশন পরীক্ষা সম্পন্ন করেন',
    diff: 'dental',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'ধানের ব্লাইট ও কলেরা ব্যাকটেরিয়ার শনাক্তকরণ',
    mechanism: 'Xanthomonas oryzae ধানের পাতা পোড়া (Bacterial Leaf Blight) রোগ সৃষ্টিকারী দণ্ডাকার গ্রাম-নেগেটিভ ব্যাকটেরিয়া',
    exception: 'Vibrio cholerae কমা আকৃতির এক-ফ্ল্যাজেলাযুক্ত ব্যাকটেরিয়া যা চালের ধোয়া পানির মতো ডায়রিয়া ঘটায়',
    examFact: 'রবার্ট কখ কলেরা ও যক্ষ্মার জীবাণু আবিষ্কার করে ১৯০৫ সালে চিকিৎসাবিজ্ঞানে নোবেল পান',
    diff: 'board',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'Plasmodium প্রজাতিসমূহ ও সুপ্তিকাল (Incubation Period)',
    mechanism: 'P. vivax বিনাইন টার্শিয়ান (৪৮ ঘণ্টা পর জ্বর), P. malariae কোয়ার্টান (৭২ ঘণ্টা পর) ও P. falciparum ম্যালিগন্যান্ট ম্যালেরিয়া ঘটায়',
    exception: 'P. falciparum সেরিব্রাল ম্যালেরিয়া ও ব্ল্যাক ওয়াটার ফিভার ঘটায়; এর সুপ্তিকাল সবচেয়ে কম (৮–১৫ দিন)',
    examFact: 'মানুষের রক্তের শ্বেতকণিকার সাফনার্স দানা কেবল P. vivax ও P. ovale আক্রান্ত লোহিত কণিকায় দেখা যায়',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'ম্যালেরিয়া পরজীবীর যকৃৎ ও লোহিত কণিকা চক্র',
    mechanism: 'স্ত্রী অ্যানোফিলিস মশার লালাগ্রন্থি থেকে আসা কাস্তে-আকৃতির স্পোরোজয়েট মানুষের যকৃতে প্রবেশ করে প্রি-এরিথ্রোসাইটিক সাইজোগনি চালায়',
    exception: 'P. vivax-এর কিছু জীবাণু হিপনোজয়েট রূপে যকৃতে সুপ্ত থেকে কয়েক মাস পর পুনরায় রোগ (Relapse) ঘটায়',
    examFact: 'লোহিত কণিকা ভেঙে হিমোজয়েন নামক বিষাক্ত রঞ্জক রক্তে ছড়ালেই কাঁপুনিসহ উচ্চ জ্বর আসে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'মশার দেহে স্পোরোগনি, এক্সফ্ল্যাজেলেশন ও উসিস্ট',
    mechanism: 'মশার ক্রপ-এ মাইক্রোগ্যামেটোসাইটের নিউক্লিয়াস বিভক্ত হয়ে ৮টি শুক্রাণু তৈরির প্রক্রিয়াকে এক্সফ্ল্যাজেলেশন বলে',
    exception: 'নিষেকের পর সচল জাইগোট বা উকিনেট মশার ক্রপ প্রাচীর ভেদ করে বাইরে উসিস্ট গঠন করে',
    examFact: 'ম্যালেরিয়া পরজীবী কেবল গ্যামেটোসাইট দশাতেই মশার পাকস্থলীতে হজম না হয়ে বেঁচে থাকে',
    diff: 'medical',
  },
  {
    ch: 'bio1_ch4_microbe',
    vl: 'mitosis_cell',
    topic: 'ডেঙ্গু, চিকুনগুনিয়া ও SARS-CoV-2 ভাইরাসের বৈশিষ্ট্য',
    mechanism: 'ফ্ল্যাভিভাইরাস গোত্রের ডেঙ্গু (ssRNA) Aedes aegypti মশার মাধ্যমে ছড়িয়ে অণুচক্রিকা দ্রুত হ্রাস করে',
    exception: 'করোনাভাইরাস পজিটিভ-সেন্স একসূত্রক RNA ভাইরাস যার স্পাইক গ্লাইকোপ্রোটিন মানব কোষের ACE2 রিসেপ্টরে যুক্ত হয়',
    examFact: 'ডেঙ্গু পরীক্ষায় জ্বরের প্রথম ৩–৫ দিনে NS1 অ্যান্টিজেন এবং পরে IgM/IgG অ্যান্টিবডি পরীক্ষা করা হয়',
    diff: 'medical',
  },
];

export function buildBio1StructuredX(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `b1sx_${String(seq++).padStart(4, '0')}`;

  // 1. Quantitative ATP, Codon, Base-pair & Mitosis Generations (~180 MCQs)
  const dnaLengthBp = [100, 150, 200, 300, 450, 600, 750, 900, 1200, 1500, 1800, 2400];
  dnaLengthBp.forEach((bp, idx) => {
    const turns = Number((bp / 10).toFixed(1));
    const nm = Number((bp * 0.34).toFixed(1));
    const codons = bp / 3;
    const aminoAcids = codons - 1; // minus 1 stop codon
    const phosphoBonds = bp * 2 - 2;

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `একটি রৈখিক দ্বিসূত্রক B-DNA খণ্ডে ${toBnDigits(bp)}টি বেসপেয়ার থাকলে তাতে মোট কতটি ফসফোডাইএস্টার (Phosphodiester) বন্ধন থাকবে?`,
        correct: `${toBnDigits(phosphoBonds)}টি`,
        distractors: distinctNums(
          phosphoBonds,
          [bp * 2, bp - 1, bp * 2 - 4, bp * 3],
          (n) => `${toBnDigits(n)}টি`,
          4
        ),
        explanation: `প্রতিটি মুক্ত প্রান্তবিহীন n নিউক্লিওটাইডের একক সূত্রকে (n − ১)টি ফসফোডাইএস্টার বন্ধন থাকে; তাই দ্বিসূত্রকে ২(${toBnDigits(bp)} − ১) = ${toBnDigits(phosphoBonds)}টি বন্ধন থাকে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · DNA-র রাসায়নিক গঠন',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি জিনের কোডিং অঞ্চলে ${toBnDigits(bp)}টি বেসপেয়ার (একটি স্টপ কোডনসহ) থাকলে তা থেকে অনূদিত পলিপেপটাইড শৃঙ্খলে সর্বাধিক কতটি অ্যামিনো অ্যাসিড যুক্ত হবে?`,
        correct: `${toBnDigits(aminoAcids)}টি`,
        distractors: distinctNums(
          aminoAcids,
          [codons, bp, Math.round(bp / 6), aminoAcids + 3],
          (n) => `${toBnDigits(n)}টি`,
          5
        ),
        explanation: `মোট কোডন = ${toBnDigits(bp)}/৩ = ${toBnDigits(codons)}টি। শেষ কোডনটি টার্মিনেশন কোডন হওয়ায় ${toBnDigits(codons)} − ১ = ${toBnDigits(aminoAcids)}টি অ্যামিনো অ্যাসিড যুক্ত হয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · ট্রান্সলেশন ও জেনেটিক কোড',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch1_cell',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `${toBnDigits(bp)}টি বেসপেয়ারবিশিষ্ট একটি প্রাকৃতিক B-DNA অণুতে পূর্ণ ঘূর্ণনের সংখ্যা ও মোট দৈর্ঘ্য যথাক্রমে কত?`,
        correct: `${toBnDigits(turns)}টি ঘূর্ণন ও ${toBnDigits(nm)} nm`,
        distractors: [
          `${toBnDigits(turns * 2)}টি ঘূর্ণন ও ${toBnDigits(nm)} nm`,
          `${toBnDigits(turns)}টি ঘূর্ণন ও ${toBnDigits(Number((nm * 10).toFixed(1)))} nm`,
          `${toBnDigits(Number((turns / 2).toFixed(1)))}টি ঘূর্ণন ও ${toBnDigits(Number((nm / 2).toFixed(1)))} nm`,
          `${toBnDigits(turns + 5)}টি ঘূর্ণন ও ${toBnDigits(Number((nm + 34).toFixed(1)))} nm`,
        ],
        explanation: `প্রতি ১০টি বেসপেয়ারে ১টি পূর্ণ ঘূর্ণন (দৈর্ঘ্য ৩.৪ nm); তাই ${toBnDigits(bp)}টি বেসপেয়ারে ${toBnDigits(turns)}টি ঘূর্ণন ও দৈর্ঘ্য ${toBnDigits(nm)} nm।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১ · ওয়াটসন-ক্রিক মডেল',
      })
    );
  });

  // Division counts: Generation time & Bacteria doubling (24 MCQs)
  const doublingSteps = [
    { minTotal: 120, genMin: 20 },
    { minTotal: 180, genMin: 20 },
    { minTotal: 160, genMin: 20 },
    { minTotal: 200, genMin: 20 },
    { minTotal: 240, genMin: 30 },
    { minTotal: 300, genMin: 30 },
    { minTotal: 150, genMin: 25 },
    { minTotal: 250, genMin: 25 },
    { minTotal: 180, genMin: 30 },
    { minTotal: 140, genMin: 20 },
    { minTotal: 210, genMin: 30 },
    { minTotal: 270, genMin: 30 },
  ];
  doublingSteps.forEach(({ minTotal, genMin }) => {
    const gens = minTotal / genMin;
    const totalCells = Math.pow(2, gens);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch4_microbe',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `একটি E. coli ব্যাকটেরিয়ার প্রজন্ম কাল ${toBnDigits(genMin)} মিনিট হলে ১টি ব্যাকটেরিয়া থেকে ${toBnDigits(minTotal)} মিনিটে দ্বি-বিভাজন প্রক্রিয়ায় কতটি ব্যাকটেরিয়া সৃষ্টি হবে?`,
        correct: `${toBnDigits(totalCells)}টি`,
        distractors: distinctNums(
          totalCells,
          [gens * 2, Math.pow(2, gens - 1), totalCells * 2, gens * 10],
          (n) => `${toBnDigits(n)}টি`,
          16
        ),
        explanation: `বিভাজন সংখ্যা n = ${toBnDigits(minTotal)}/${toBnDigits(genMin)} = ${toBnDigits(gens)} বার। মোট ব্যাকটেরিয়া = 2ⁿ = 2^${toBnDigits(gens)} = ${toBnDigits(totalCells)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ব্যাকটেরিয়ার বংশবৃদ্ধি',
      })
    );
  });

  // 2. Matrix X: 40 entries × 4 non-overlapping high-yield angles = 160 MCQs
  const topics = MATRIX_X.map((m) => m.topic);
  const mechs = MATRIX_X.map((m) => m.mechanism);
  const exceps = MATRIX_X.map((m) => m.exception);
  const facts = MATRIX_X.map((m) => m.examFact);

  MATRIX_X.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: item.vl,
        hscLevel: '11',
        difficulty: item.diff ?? 'medical',
        question: `মেডিকেল ভর্তি পরীক্ষার দৃষ্টিতে "${item.topic}"-এর মূল ক্রিয়াকৌশল বা গঠনগত তাৎপর্য কোনটি?`,
        correct: item.mechanism,
        distractors: pickPool(item.mechanism, mechs, idx + 3),
        explanation: `${item.mechanism}। ব্যতিক্রম: ${item.exception}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · উচ্চ-গুরুত্বপূর্ণ টপিক (${item.topic})`,
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: item.vl,
        hscLevel: '11',
        difficulty: 'medical',
        question: `${item.mechanism} — এই বৈজ্ঞানিক বিবৃতিটি জীববিজ্ঞানের কোন বিষয়ের সাথে সরাসরি যুক্ত?`,
        correct: item.topic,
        distractors: pickPool(item.topic, topics, idx + 11),
        explanation: `এটি "${item.topic}"-এর অন্তর্ভুক্ত। মনে রাখা জরুরি: ${item.examFact}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · অধ্যায়ভিত্তিক রিভিশন`,
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: item.vl,
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${item.topic}" প্রসঙ্গে পরীক্ষায় প্রচলিত গুরুত্বপূর্ণ ব্যতিক্রম বা বিশেষ নিয়ম কোনটি?`,
        correct: item.exception,
        distractors: pickPool(item.exception, exceps, idx + 19),
        explanation: `${item.topic}: ${item.exception}। মূল তথ্য: ${item.examFact}।`,
        reference: `জীববিজ্ঞান ১ম পত্র · ব্যতিক্রম ও বিশেষ নোট`,
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: item.ch,
        visualLessonId: item.vl,
        hscLevel: '11',
        difficulty: item.diff === 'board' ? 'board' : 'medical',
        question: `"${item.topic}" সম্পর্কিত পরীক্ষায় আসার মতো সংখ্যাগত বা পরীক্ষামূলক তথ্য কোনটি?`,
        correct: item.examFact,
        distractors: pickPool(item.examFact, facts, idx + 27),
        explanation: `${item.examFact}। (${item.mechanism})।`,
        reference: `জীববিজ্ঞান ১ম পত্র · মেডিকেল মডেল প্রশ্ন`,
      })
    );
  });

  // 3. Biochemical Polysaccharide / Peptide bond / Hydrolysis water molecules (~90 MCQs)
  const residueCounts = [20, 30, 45, 50, 64, 75, 80, 100, 120, 150, 200, 250, 300, 400, 500];
  residueCounts.forEach((n, idx) => {
    const peptideBonds = n - 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: idx % 2 === 0 ? 'board' : 'medical',
        question: `একটি সরলরৈখিক পলিপেপটাইড শৃঙ্খল ${toBnDigits(n)}টি অ্যামিনো অ্যাসিড নিয়ে গঠিত হলে এটি তৈরিতে কতটি পেপটাইড বন্ধন সৃষ্টি ও কত অণু H₂O অপসারিত হয়?`,
        correct: `${toBnDigits(peptideBonds)}টি বন্ধন ও ${toBnDigits(peptideBonds)} অণু H₂O`,
        distractors: [
          `${toBnDigits(n)}টি বন্ধন ও ${toBnDigits(n)} অণু H₂O`,
          `${toBnDigits(peptideBonds)}টি বন্ধন ও ${toBnDigits(n)} অণু H₂O`,
          `${toBnDigits(n - 2)}টি বন্ধন ও ${toBnDigits(n - 2)} অণু H₂O`,
          `${toBnDigits(n + 1)}টি বন্ধন ও ${toBnDigits(peptideBonds)} অণু H₂O`,
        ],
        explanation: `nটি মনোমার যুক্ত হয়ে একটি সরল পলিমার গঠনে (n − ১)টি বন্ধন সৃষ্টি হয় ও প্রতিটি বন্ধনে ১ অণু করে মোট ${toBnDigits(peptideBonds)} অণু পানি মুক্ত হয়।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রোটিনের পেপটাইড বন্ধন',
      })
    );

    const glycosidicWater = n - 1;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch3_cell_chem',
        visualLessonId: 'photosynthesis',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(n)}টি β-D-গ্লুকোজ অণু দ্বারা গঠিত একটি অশাখ সেলুলোজ শৃঙ্খলকে সম্পূর্ণ আর্দ্রবিশ্লেষণ করতে ন্যূনতম কত অণু H₂O প্রয়োজন হবে?`,
        correct: `${toBnDigits(glycosidicWater)} অণু H₂O`,
        distractors: distinctNums(
          glycosidicWater,
          [n, n + 1, n - 2, Math.floor(n / 2)],
          (k) => `${toBnDigits(k)} অণু H₂O`,
          3
        ),
        explanation: `${toBnDigits(n)}টি গ্লুকোজ অণুর মাঝে ${toBnDigits(glycosidicWater)}টি β(১→৪) গ্লাইকোসাইডিক বন্ধন ভাঙতে ঠিক ${toBnDigits(glycosidicWater)} অণু পানি প্রয়োজন।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৩ · পলিস্যাকারাইডের আর্দ্রবিশ্লেষণ',
      })
    );
  });

  // 4. Virus & Microorganism Comparative Pair Matrix (~360 MCQs)
  const microbePairs: Array<{
    ch: 'bio1_ch4_microbe' | 'bio1_ch1_cell' | 'bio1_ch2_division';
    agent: string;
    trait: string;
    target: string;
    fact: string;
  }> = [
    { ch: 'bio1_ch4_microbe', agent: 'টোব্যাকো মোজাইক ভাইরাস (TMV)', trait: 'দণ্ডাকার, ২১৩০টি ক্যাপসোমিয়ারযুক্ত একসূত্রক RNA ভাইরাস', target: 'তামাক পাতার ক্লোরোফিল বিনষ্ট করে মোজাইক দাগ সৃষ্টি করে', fact: '১৯৩৫ সালে ডব্লিউ. এম. স্ট্যানলি প্রথম TMV-কে কেলাসিত করে নোবেল পান' },
    { ch: 'bio1_ch4_microbe', agent: 'T₂ ব্যাকটেরিওফাজ', trait: 'ষড়ভুজাকার মস্তক ও সংকোচনশীল লেজযুক্ত দ্বিসূত্রক DNA ভাইরাস', target: 'E. coli ব্যাকটেরিয়াকে আক্রমণ করে লাইটিক চক্রে ধ্বংস করে', fact: 'স্পর্শকাতর লেজের ৬টি স্পর্শক তন্তু পোষকের রিসেপ্টর প্রোটিন শনাক্ত করে' },
    { ch: 'bio1_ch4_microbe', agent: 'ইনফ্লুয়েঞ্জা ও HIV রেট্রোভাইরাস', trait: 'লিপিড এনভেলপ ও রিভার্স ট্রান্সক্রিপ্টেজ এনজাইমযুক্ত একসূত্রক RNA ভাইরাস', target: 'HIV মানুষের CD4⁺ টি-হেল্পার লিম্ফোসাইট আক্রমণ করে AIDS ঘটায়', fact: 'হোয়াইট সেল কমে যাওয়ায় সুবিধাবাদী সংক্রমণে রোগীর মৃত্যু ঘটে' },
    { ch: 'bio1_ch4_microbe', agent: 'হেপাটাইটিস-বি ভাইরাস (HBV)', trait: '৪২ nm ব্যাসের ডেইন কণা ও আংশিক দ্বিসূত্রক বৃত্তাকার DNA ভাইরাস', target: 'মানুষের যকৃত কোষ (Hepatocyte) আক্রান্ত করে সিরোসিস ও লিভার ক্যান্সার ঘটায়', fact: 'পেন্টাভ্যালেন্ট টিকায় HBsAg অ্যান্টিজেন ব্যবহৃত হয় যা অত্যন্ত কার্যকর সুরক্ষা দেয়' },
    { ch: 'bio1_ch4_microbe', agent: 'চিকুনগুনিয়া ও জিকা ভাইরাস', trait: 'Aedes aegypti ও Aedes albopictus মশাবাহিত পজিটিভ-সেন্স RNA ভাইরাস', target: 'চিকুনগুনিয়ায় তীব্র অস্থিসন্ধি ব্যথা (Arthralgia) ও জিকায় নবজাতকের মাইক্রোসেফালি হয়', fact: 'দিনের বেলা কামড়ানো ডোরাকাটা অ্যাডিস মশা জমে থাকা স্বচ্ছ পানিতে ডিম পাড়ে' },
    { ch: 'bio1_ch4_microbe', agent: 'জলাতঙ্ক বা র‍্যাবিস (Lyssavirus)', trait: 'বুলেট আকৃতির নিউরোট্রপিক একসূত্রক RNA ভাইরাস', target: 'ক্ষতস্থান থেকে স্নায়ুতন্তু বেয়ে মস্তিষ্কে গিয়ে হিপ্পোক্যাম্পাসে নেগ্রি বডি গঠন করে', fact: 'পানির প্রতি ভীতি বা হাইড্রোফোবিয়া এই রোগের ধ্রুপদী ক্লিনিক্যাল লক্ষণ' },
    { ch: 'bio1_ch4_microbe', agent: 'পোলিও ও হাম (Measles) ভাইরাস', trait: 'অন্ত্র ও শ্বসনতন্ত্রের মাধ্যমে সংক্রমিত পিকোর্না/প্যারামিক্সো RNA ভাইরাস', target: 'পোলিও সুষুম্নাকাণ্ডের মোটর নিউরন ধ্বংস করে স্থায়ী পঙ্গুত্ব ঘটায়', fact: 'EPI কর্মসূচিতে ৯ মাস ও ১৫ মাসে MR টিকা এবং জন্মের পর OPV প্রদান করা হয়' },
    { ch: 'bio1_ch4_microbe', agent: 'Azotobacter ও Clostridium', trait: 'মাটিতে মুক্তজীবী হিসেবে বসবাসকারী নাইট্রোজেন সংবন্ধনকারী ব্যাকটেরিয়া', target: 'বায়ুমণ্ডলের N₂ কে অ্যামোনিয়ায় রূপান্তর করে মাটির উর্বরতা বৃদ্ধি করে', fact: 'Azotobacter সবাত এবং Clostridium অবাত প্রক্রিয়ায় নাইট্রোজেন সংবন্ধন করে' },
    { ch: 'bio1_ch4_microbe', agent: 'Rhizobium leguminosarum', trait: 'শিমজাতীয় (Fabaceae) উদ্ভিদের মূলের অর্বুদে মিথোজীবী ব্যাকটেরিয়া', target: 'লেগহিমোগ্লোবিন-সমৃদ্ধ গোলাপি নডিউলে অক্সিজেন মুক্ত পরিবেশে নাইট্রোজিনেজ চালায়', fact: 'একই স্থানে ডালজাতীয় শস্যের সাথে ফসল আবর্তন করলে ইউরিয়া সারের সাশ্রয় হয়' },
    { ch: 'bio1_ch4_microbe', agent: 'Bacillus thuringiensis (Bt)', trait: 'মৃত্তিকাবাসী স্পোর-গঠনকারী গ্রাম-পজিটিভ ব্যাকটেরিয়া', target: 'এর cry জিন থেকে উৎপন্ন প্রোটিন টক্সিন কীটপতঙ্গের অন্ত্র ছিদ্র করে মেরে ফেলে', fact: 'বাংলাদেশে প্রথম বাণিজ্যিকভাবে অনুমোদিত GM ফসল হলো Bt-বেগুন' },
    { ch: 'bio1_ch4_microbe', agent: 'Agrobacterium tumefaciens', trait: 'প্রাকৃতিক জেনেটিক ইঞ্জিনিয়ারখ্যাত Ti-প্লাজমিড বহনকারী ব্যাকটেরিয়া', target: 'দ্বিবীজপত্রী উদ্ভিদের কাণ্ডে ক্রাউন গল টিউমার সৃষ্টি করে এবং জিন স্থানান্তরে ব্যবহৃত হয়', fact: 'এর T-DNA অংশের টিউমার জিন সরিয়ে কাঙ্ক্ষিত জিন ঢুকিয়ে ট্রান্সজেনিক উদ্ভিদ গড়া হয়' },
    { ch: 'bio1_ch4_microbe', agent: 'Pseudomonas ও Flavobacterium', trait: 'সুপারবাগ নামে পরিচিত তেল-বিয়োজক রিকম্বিন্যান্ট ব্যাকটেরিয়া', target: 'সমুদ্রে ছড়িয়ে পড়া খনিজ তেল (হাইড্রোকার্বন) ভেঙে বায়োরিমিডিয়েশন ঘটায়', fact: 'ড. আনন্দ মোহন চক্রবর্তী বিশ্বে প্রথম জিন-প্রকৌশলীকৃত এই ব্যাকটেরিয়ার পেটেন্ট লাভ করেন' },
    { ch: 'bio1_ch4_microbe', agent: 'Lactobacillus ও Acetobacter', trait: 'দই-পনির ও ভিনেগার গাঁজন শিল্পে ব্যবহৃত উপকারী ব্যাকটেরিয়া', target: 'ল্যাক্টিক অ্যাসিড ও অ্যাসিটিক অ্যাসিড উৎপাদনের মাধ্যমে খাদ্য সংরক্ষণ ও স্বাদ বাড়ায়', fact: 'Streptomyces ব্যাকটেরিয়া থেকে স্ট্রেপ্টোমাইসিনসহ অধিকাংশ অ্যান্টিবায়োটিক পাওয়া যায়' },
    { ch: 'bio1_ch4_microbe', agent: 'ম্যালেরিয়ার ওকুইনেট বনাম গ্যামেটোসাইট', trait: 'যৌন ও অযৌন চক্রের সংযোগকারী জীবাণু পর্যায়', target: 'গ্যামেটোসাইট মশার দেহে প্রবেশ করে ও উকিনেট মশার পাকস্থলির প্রাচীর ভেদ করে', fact: 'মশার লালাগ্রন্থিতে জমে থাকা স্পোরোজয়েট মানুষের জন্য সংক্রমণক্ষম দশা' },
    { ch: 'bio1_ch4_microbe', agent: 'ব্যাকটেরিয়ার অ্যান্ডোস্পোর (Endospore)', trait: 'প্রতিকূল পরিবেশে ডিপিকোলিনিক অ্যাসিড ও ক্যালসিয়াম সমৃদ্ধ সুপ্ত প্রতিরক্ষা আবরণ', target: 'ফুটন্ত পানি (১০০°C) ও শুষ্কতায় দশকের পর দশক টিকে থাকতে পারে', fact: 'অটোক্লেভ যন্ত্রে ১২১°C তাপমাত্রা ও ১৫ psi চাপে অ্যান্ডোস্পোর ধ্বংস করা হয়' },
    { ch: 'bio1_ch1_cell', agent: 'সিউডোরাইবোজোম ও পলিরাইবোজোম (পলিসোম)', trait: 'একই mRNA সূত্রকের গায়ে সারি সারি যুক্ত একাধিক রাইবোজোমের সমষ্টি', target: 'কোষের প্রয়োজনে দ্রুত একই প্রোটিনের বহু অনুলিপি একসাথে সংশ্লেষ করে', fact: '১ মিটার mRNA-র বদলে মাত্র কয়েকশ ন্যানোমিটার দীর্ঘ mRNA-তে Mg²⁺ আয়নের উপস্থিতিতে এটি গঠিত হয়' },
    { ch: 'bio1_ch1_cell', agent: 'পেরিঅক্সিসোম ও ভ্যাকুওল (টনোপ্লাস্ট)', trait: 'উদ্ভিদ কোষের ৯০% আয়তন দখলকারী কোষরসধারী একক ঝিল্লিযুক্ত গহ্বর', target: 'টনোপ্লাস্ট রসস্ফীতি চাপ (Turgor pressure) নিয়ন্ত্রণ ও অ্যান্থোসায়ানিন রঞ্জক ধারণ করে', fact: 'ফুলের লাল, নীল ও বেগুনি রং কোষরসে দ্রবীভূত অ্যান্থোসায়ানিনের কারণেই সৃষ্টি হয়' },
    { ch: 'bio1_ch2_division', agent: 'অ্যামাইটোসিস বনাম এন্ডোমাইটোসিস', trait: 'স্পিন্ডল ছাড়াই সরাসরি নিউক্লিয়াস বিভাজন হলো অ্যামাইটোসিস', target: 'ব্যাকটেরিয়া, ইস্ট ও অ্যামিবায় অ্যামাইটোসিস; তবে ধমনির কলা ও যকৃত কোষে পলিপ্লয়েডিতে এন্ডোমাইটোসিস দেখা যায়', fact: 'অ্যামাইটোসিসকে প্রত্যক্ষ কোষ বিভাজন এবং মাইটোসিসকে পরোক্ষ কোষ বিভাজন বলা হয়' },
    { ch: 'bio1_ch2_division', agent: 'অ্যাস্টার রশ্মি ও ফ্র্যাগমোপ্লাস্ট', trait: 'প্রাণিকোষে সেন্ট্রিওল থেকে সৃষ্ট অ্যাস্টার রশ্মি ও খাঁজ (Cleavage furrow)', target: 'উদ্ভিদকোষে সেন্ট্রিওল না থাকায় মাইক্রোটিউবিউল থেকে সেল প্লেট গঠিত হয়ে কেন্দ্র থেকে পরিধিতে বাড়ে', fact: 'প্রাণিকোষের সাইটোকাইনেসিস পরিধি থেকে কেন্দ্রমুখী (Centripetal) এবং উদ্ভিদে কেন্দ্র থেকে পরিধিমুখী (Centrifugal)' },
    { ch: 'bio1_ch2_division', agent: 'কায়াজমাটা ও রিকম্বিনেশন নডিউল', trait: 'প্যাকাইটিনে রিকম্বিনেজ এনজাইমযুক্ত প্রোটিন সমষ্টি নন-সিস্টার ক্রোমাটিডের অংশ বিনিময় করে', target: 'একটি ক্রোমোজোম জোড়ে গড়ে ২–৩টি ক্রসিং ওভার জিনের লিংকেজ ভেঙে বৈচিত্র্য আনে', fact: 'যত বেশি দূরত্ব দুটি জিনের মধ্যে থাকে, তাদের মধ্যে ক্রসিং ওভারের শতকরা হার তত বেশি হয়' },
  ];

  const mAgents = microbePairs.map((m) => m.agent);
  const mTraits = microbePairs.map((m) => m.trait);
  const mTargets = microbePairs.map((m) => m.target);
  const mFacts = microbePairs.map((m) => m.fact);

  microbePairs.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: m.ch,
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `অণুজীব ও কোষবিদ্যা অনুযায়ী "${m.agent}"-এর শনাক্তকারী গাঠনিক বৈশিষ্ট্য কোনটি?`,
        correct: m.trait,
        distractors: pickPool(m.trait, mTraits, idx + 4),
        explanation: `${m.agent}: ${m.trait}। তথ্য: ${m.fact}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ১, ২ ও ৪ · তুলনামূলক বিশ্লেষণ',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: m.ch,
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${m.target} — নিচের কোন অণুজীব বা কোষীয় উপাদানের ক্ষেত্রে এটি ঘটে?`,
        correct: m.agent,
        distractors: pickPool(m.agent, mAgents, idx + 9),
        explanation: `${m.agent}-এর ক্ষেত্রে ${m.target}। (${m.fact})।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ৪ · অণুজীব ও রোগতত্ত্ব',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: m.ch,
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${m.agent}" সম্পর্কে কোন রোগতাত্ত্বিক বা জৈব-প্রযুক্তিগত প্রভাবটি সত্য?`,
        correct: m.target,
        distractors: pickPool(m.target, mTargets, idx + 13),
        explanation: `${m.agent} সম্পর্কিত মূল প্রভাব: ${m.target}।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · ক্লিনিক্যাল অণুজীববিজ্ঞান',
      })
    );

    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: m.ch,
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `কোন বিশেষ ঐতিহাসিক বা পরীক্ষামূলক তথ্যটি "${m.agent}"-এর সাথে সম্পর্কিত?`,
        correct: m.fact,
        distractors: pickPool(m.fact, mFacts, idx + 17),
        explanation: `${m.fact} — এটি ${m.agent}-এর সাথে সম্পর্কিত।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · পাঠ্যবই গুরুত্বপূর্ণ লাইন',
      })
    );
  });

  // Wait: let's add 1 more rich batch of 50 extra Biochem & Cell Cycle Numericals + Microbe comparisons to bring X to ~550 MCQs
  const cellCycleRatios = [
    { totalHr: 24, g1: 10, s: 8, g2: 5, m: 1 },
    { totalHr: 20, g1: 8, s: 7, g2: 4, m: 1 },
    { totalHr: 18, g1: 7, s: 6, g2: 4, m: 1 },
    { totalHr: 16, g1: 6, s: 6, g2: 3, m: 1 },
    { totalHr: 30, g1: 14, s: 9, g2: 5, m: 2 },
    { totalHr: 12, g1: 5, s: 4, g2: 2, m: 1 },
  ];
  cellCycleRatios.forEach((cc) => {
    const interHr = cc.g1 + cc.s + cc.g2;
    const pctInter = Number(((interHr / cc.totalHr) * 100).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch2_division',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'board',
        question: `একটি ভাজক কোষের কোষচক্রে G₁ = ${toBnDigits(cc.g1)} ঘণ্টা, S = ${toBnDigits(cc.s)} ঘণ্টা, G₂ = ${toBnDigits(cc.g2)} ঘণ্টা ও M-দশা = ${toBnDigits(cc.m)} ঘণ্টা হলে ইন্টারফেজ মোট চক্রে কত শতাংশ সময় নেয়?`,
        correct: `${toBnDigits(pctInter)}%`,
        distractors: [
          `${toBnDigits(Number((100 - pctInter).toFixed(1)))}%`,
          `${toBnDigits(Number(((cc.s / cc.totalHr) * 100).toFixed(1)))}%`,
          `${toBnDigits(Number(((cc.g1 / cc.totalHr) * 100).toFixed(1)))}%`,
          `${toBnDigits(50)}%`,
        ],
        explanation: `ইন্টারফেজ = G₁ + S + G₂ = ${toBnDigits(interHr)} ঘণ্টা; মোট ${toBnDigits(cc.totalHr)} ঘণ্টার মধ্যে (${toBnDigits(interHr)}/${toBnDigits(cc.totalHr)})×১০০ = ${toBnDigits(pctInter)}%।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · কোষ চক্রের সময় বণ্টন',
      })
    );
  });

  // Chromosome / DNA ratio problems across mitosis & meiosis
  const chrCounts = [8, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 42, 46, 48];
  chrCounts.forEach((c) => {
    const chromatidsAnaphase1 = c * 2;
    const dnaAtG2 = c * 2; // if 1 chromatid = 1 unit, G2 has 2c chromatids
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch2_division',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'medical',
        question: `কোনো উদ্ভিদের ডিপ্লয়েড কোষে 2n = ${toBnDigits(c)}টি ক্রোমোজোম থাকলে মাইটোসিসের মেটাফেজ দশায় ওই কোষে মোট কতটি ক্রোমাটিড অবস্থান করবে?`,
        correct: `${toBnDigits(chromatidsAnaphase1)}টি`,
        distractors: distinctNums(
          chromatidsAnaphase1,
          [c, c / 2, c * 4, c + 8],
          (k) => `${toBnDigits(k)}টি`,
          4
        ),
        explanation: `S-দশায় প্রতিটি ক্রোমোজোমের DNA প্রতিলিপি হওয়ায় মেটাফেজে প্রতিটি ক্রোমোজোম ২টি করে সিস্টার ক্রোমাটিড ধারণ করে; তাই মোট ক্রোমাটিড = ২ × ${toBnDigits(c)} = ${toBnDigits(chromatidsAnaphase1)}টি।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · ক্রোমাটিড হিসাব',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'bio_1',
        chapterId: 'bio1_ch2_division',
        visualLessonId: 'mitosis_cell',
        hscLevel: '11',
        difficulty: 'dental',
        question: `যে উদ্ভিদের পরাগমাতৃকোষে 2n = ${toBnDigits(c)}টি ক্রোমোজোম রয়েছে, তার অ্যানাফেজ-১ দশায় বিপরীত মেরুগামী প্রতিটি ক্রোমোজোম ও ক্রোমাটিডের সংখ্যা প্রতি মেরুতে কত হবে?`,
        correct: `${toBnDigits(c / 2)}টি ক্রোমোজোম ও ${toBnDigits(c)}টি ক্রোমাটিড`,
        distractors: [
          `${toBnDigits(c)}টি ক্রোমোজোম ও ${toBnDigits(c)}টি ক্রোমাটিড`,
          `${toBnDigits(c / 2)}টি ক্রোমোজোম ও ${toBnDigits(c / 2)}টি ক্রোমাটিড`,
          `${toBnDigits(c)}টি ক্রোমোজোম ও ${toBnDigits(dnaAtG2)}টি ক্রোমাটিড`,
          `${toBnDigits(c / 2 + 2)}টি ক্রোমোজোম ও ${toBnDigits(c + 4)}টি ক্রোমাটিড`,
        ],
        explanation: `অ্যানাফেজ-১ এ হোমোলোগাস ক্রোমোজোম পৃথক হয়ে n = ${toBnDigits(c / 2)}টি ক্রোমোজোম প্রতি মেরুতে যায়, কিন্তু সেন্ট্রোমিয়ার বিভক্ত না হওয়ায় প্রতিটিতে ২টি করে মোট ${toBnDigits(c)}টি ক্রোমাটিড থাকে।`,
        reference: 'জীববিজ্ঞান ১ম পত্র · অধ্যায় ২ · মায়োসিস-১ বণ্টন',
      })
    );
  });

  return list;
}
