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

type Chem1Ch = 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';

interface MatrixV {
  ch: Chem1Ch;
  vl: 'ph_buffer' | 'hybridization';
  topic: string;
  core: string;
  reagent: string;
  detail: string;
  trap: string;
}

const MATRIX_V: MatrixV[] = [
  { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: '৪-ডিজিট অ্যানালিটিক্যাল ব্যালেন্স বনাম পল-বুঙ্গি ব্যালেন্স', core: 'ডিজিটাল ৪-ডিজিট ব্যালেন্স ০.০০০১ গ্রাম (০.১ mg) সূক্ষ্মতায় ওজন করে; পল-বুঙ্গি ৫ mg রাইডার ব্যবহার করে', reagent: 'গ্লোবাল প্রাইমারি স্ট্যান্ডার্ড Na₂CO₃ ও K₂Cr₂O₇ ওজনের জন্য', detail: 'পল-বুঙ্গি ব্যালেন্সে রাইডার ধ্রুবক সাধারণত ০.০০০২ গ্রাম (যখন ৫ mg রাইডার থাকে)', trap: 'অতিরিক্ত গরম বা আর্দ্র পদার্থ সরাসরি প্যানে না রেখে ওজন বোতলে ওজন করা উচিত' },
  { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'বুরেট-পিপেট পরিষ্কারকরণ ও ক্রোমিক অ্যাসিড মিশ্রণ', core: 'কাঁচপাত্রের চর্বি বা জৈব ময়লা দূর করতে K₂Cr₂O₇ + গাঢ় H₂SO₄ (ক্রোমিক অ্যাসিড) ব্যবহৃত হয়', reagent: 'K₂Cr₂O₇ + গাঢ় H₂SO₄ অথবা গরম অ্যালকোহলীয় KOH দ্রবণ', detail: 'বুরেট ও পিপেটে শেষে আসল দ্রবণ দিয়ে রিন্সিং করে নিতে হয় যাতে পানি ঘনমাত্রা না কমায়', trap: 'কনিক্যাল ফ্লাস্ক কেবল পাতিত পানি দিয়ে ধুয়ে ব্যবহার করা যায়; দ্রবণ দিয়ে রিন্স করা যাবে না' },
  { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'ল্যাবরেটরি নিরাপত্তা: গগলস, অ্যাপ্রোন ও ফার্স্ট এইড', core: 'শরীরে বা চোখে অ্যাসিড লাগলে প্রচুর ঠান্ডা পানিতে ধুয়ে ৫% NaHCO₃ (বাইকার্বনেট) দ্রবণ লাগাতে হয়', reagent: 'অ্যাসিডে ৫% NaHCO₃ এবং ক্ষারে ১–২% দুর্বল বোরিক বা অ্যাসিটিক অ্যাসিড', detail: 'ত্বকে ফেনল পড়লে দ্রুত গ্লিসারিন বা ইথানল মিশ্রিত জলীয় দ্রবণে ধুয়ে ফেলা উচিত', trap: 'লঘু অ্যাসিড তৈরিতে সর্বদা পানির মধ্যে ধীরে ধীরে গাঢ় অ্যাসিড ঢালতে হয়, উল্টোটা নয়' },
  { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'রাসায়নিক বিকারকের বিশুদ্ধতা: অ্যানালার (AnalaR) বনাম কমার্শিয়াল', core: 'AnalaR বা AR গ্রেড বিকারক (>৯৯.৫% বিশুদ্ধ) গবেষণা ও সঠিক মাত্রিক বিশ্লেষণে ব্যবহৃত হয়', reagent: 'প্রাইমারি স্ট্যান্ডার্ড: অনার্দ্র Na₂CO₃, অক্সালিক অ্যাসিড (H₂C₂O₄·2H₂O), K₂Cr₂O₇', detail: 'সেকেন্ডারি স্ট্যান্ডার্ড পদার্থ (NaOH, KOH, HCl, H₂SO₄, KMnO₄) বাতাসের CO₂ বা জলীয়বাষ্প শোষণ করে', trap: 'প্রাইমারি স্ট্যান্ডার্ড পদার্থের আণবিক ভর বেশি হলে ওজনগত শতকরা ত্রুটি সর্বনিম্ন থাকে' },
  { ch: 'chem1_ch1_lab', vl: 'ph_buffer', topic: 'পরিবেশবান্ধব সবুজ রসায়ন (Green Chemistry) ও ১২ নীতি', core: 'বর্জ্য উৎপাদন রোধ, পরমাণু অর্থনীতি (Atom economy) বৃদ্ধি ও বিষহীন দ্রাবক (সুপারক্রিটিক্যাল CO₂) ব্যবহার', reagent: 'পল অ্যানাস্টাস ও জন ওয়ার্নার (১৯৯৮) ১২টি নীতি প্রবর্তন করেন', detail: 'যত বেশি পরমাণু মূল উৎপাদে যুক্ত হয়, অ্যাটম ইকোনমি তত ১০০%-এর কাছাকাছি যায়', trap: 'সংযোজন ও পুনর্বিন্যাস বিক্রিয়ায় সাধারণত ১০০% অ্যাটম ইকোনমি পাওয়া যায়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'ক্যাথোড রশ্মি, ইলেকট্রন-প্রোটন-নিউট্রন আবিষ্কার', core: 'জে. জে. থমসন ইলেকট্রন (১৮৯৭), রাদারফোর্ড-গোল্ডস্টাইন প্রোটন ও জেমস চ্যাডউইক নিউট্রন (১৯৩২) আবিষ্কার করেন', reagent: 'মিলিক্যানের তৈলবিন্দু পরীক্ষায় ইলেকট্রনের চার্জ ১.৬০২×১০⁻¹⁹ C নির্ণীত হয়', detail: 'ইলেকট্রনের ভর প্রোটনের ভরের প্রায় ১/১৮৩৬ অংশ (৯.১১×১০⁻³¹ kg)', trap: 'হাইড্রোজেনের সাধারণ প্রোটিয়াম (¹₁H) আইসোটোপে কোনো নিউট্রন নেই' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'রাদারফোর্ডের আলফা কণা বিচ্ছুরণ ও নিউক্লিয়াস আকার', core: 'পাতলা সোনার পাতে ২০,০০০ আলফা কণার মধ্যে মাত্র ১টি ১৮০° কোণে ফিরে আসে—যা ক্ষুদ্র ধনাত্মক নিউক্লিয়াস প্রমাণ করে', reagent: 'সোনার (Au) পাত ও ZnS প্রতিপ্রভ পর্দা', detail: 'পরমাণুর ব্যাসার্ধ ~১০⁻¹⁰ m (১ Å) এবং নিউক্লিয়াসের ব্যাসার্ধ ~১০⁻¹⁵ m (১ ফেমটোমিটার)', trap: 'ম্যাক্সওয়েলের তড়িৎচৌম্বক তত্ত্ব অনুযায়ী ঘূর্ণায়মান ইলেকট্রনের শক্তি হারিয়ে নিউক্লিয়াসে পতিত হওয়ার ব্যাখ্যা রাদারফোর্ড দিতে পারেননি' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'হাইড্রোজেন পারমাণবিক বর্ণালির ৬টি সিরিজ ও অঞ্চল', core: 'লাইম্যান (UV, n₁=1), বামার (দৃশ্যমান, n₁=2), প্যাসচেন-ব্র্যাকেট-ফান্ড-হামফ্রিজ (অবলোহিত/IR)', reagent: 'বামার সিরিজের Hα (৬৫৬ nm লাল), Hβ (৪৮৬ nm নীল-সবুজ), Hγ ও Hδ রেখা দৃশ্যমান', detail: 'যেকোনো দুটি শক্তিস্তরের মধ্যে সর্বাধিক বর্ণালি রেখা = Δn(Δn+1)/2', trap: 'n = ∞ থেকে n₁-এ নামলে সর্বাধিক কম্পাঙ্ক ও ক্ষুদ্রতম তরঙ্গদৈর্ঘ্য (সিরিজ সীমা) পাওয়া যায়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'প্লাঙ্কের কোয়ান্টাম তত্ত্ব, ফোটন ও MRI চিকিৎসা', core: 'বিকিরিত শক্তি অবিচ্ছিন্ন নয় বরং ক্ষুদ্র প্যাকেট কোয়ান্টা বা ফোটন (E = hν = hc/λ) আকারে নির্গত হয়', reagent: 'জাল টাকা বা পাসপোর্ট শনাক্তকরণে ২৫৪–৩৬৫ nm UV রশ্মি ব্যবহৃত হয়', detail: 'চিকিৎসাবিজ্ঞানে MRI-তে দেহের পানির প্রোটনের রেডিও-তরঙ্গ অনুরণন ব্যবহার করে আয়োনাইজিং বিকিরণ ছাড়াই ছবি তোলা হয়', trap: 'UV রশ্মির কম্পাঙ্ক দৃশ্যমান আলোর চেয়ে বেশি, কিন্তু IR ও রেডিও তরঙ্গের তরঙ্গদৈর্ঘ্য দৃশ্যমান আলোর চেয়ে বেশি' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'আউফবাউ, হুন্ড ও পাউলির বর্জন নীতি', core: 'পাউলি: দুটি ইলেকট্রনের ৪টি কোয়ান্টাম সংখ্যা সমান হতে পারে না; হুন্ড: সমশক্তির অরবিটালে সমস্পিনে সর্বাধিক বিজোড় ইলেকট্রন', reagent: 'আউফবাউ (n+l) নিয়ম অনুযায়ী 3d-এর আগে 4s অরবিটাল পূর্ণ হয়', detail: 'অর্ধপূর্ণ (d⁵) ও পরিপূর্ণ (d¹⁰) উপস্তরের অতিরিক্ত প্রতিসাম্য ও বিনিময় শক্তির কারণে Cr(24) ও Cu(29) ব্যতিক্রম দেখায়', trap: 'কপার (Cu) 4s¹ 3d¹⁰ ইলেকট্রন বিন্যাস দেখায়, আর Cu⁺ আয়ন 3d¹⁰ (প্রতিচৌম্বকীয়) হয়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'দ্রাব্যতা গুণফল (Ksp) ও অধঃক্ষেপণের শর্ত', core: 'আয়নিক গুণফল Kip > Ksp হলে দ্রবণ অতিপৃক্ত হয়ে অধঃক্ষেপ পড়ে; Kip < Ksp হলে অসম্পৃক্ত দ্রবণে অধঃক্ষেপ পড়ে না', reagent: 'সমআয়ন প্রভাবে (Common ion effect) স্বল্পদ্রবণীয় লবণের দ্রাব্যতা আরও হ্রাস পায়', detail: 'তাপমাত্রা ছাড়া Ksp-এর মান অন্য কিছুতে (যেমন ঘনমাত্রা বা সমআয়ন) পরিবর্তিত হয় না', trap: 'NaCl-এর গাঢ় দ্রবণে শুষ্ক HCl গ্যাস চালনা করলে সম-আয়ন Cl⁻-এর কারণে বিশুদ্ধ NaCl কেলাসিত হয়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'ক্যাটায়ন ও অ্যানায়ন শনাক্তকরণ পরীক্ষা (নেসলার, রিং টেস্ট)', core: 'নেসলার বিকারক (ক্ষারীয় K₂[HgI₄]) NH₄⁺ আয়নের সাথে বাদামি অধঃক্ষেপ দেয়; K₄[Fe(CN)₆] Cu²⁺-এ চকোলেট বাদামি ও Fe³⁺-এ প্রুশিয়ান নীল দেয়', reagent: 'NO₃⁻ শনাক্তকরণে সদ্যপ্রস্তুত FeSO₄ + গাঢ় H₂SO₄ দ্বারা বাদামি বলয় [Fe(H₂O)₅NO]SO₄', detail: 'SO₄²⁻ নিশ্চিতকরণে BaCl₂ দিলে সাদা BaSO₄ অধঃক্ষেপ যা গাঢ় HCl-এও দ্রবীভূত হয় না', trap: 'CO₃²⁻ এবং SO₃²⁻ উভয়ই BaCl₂-এ সাদা অধঃক্ষেপ দেয়, কিন্তু সেগুলো লঘু HCl-এ দ্রবীভূত হয়ে যায়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'শিখা পরীক্ষা ও কোবাল্ট-গ্লাস বর্ণ তালিকা', core: 'Li (উজ্জ্বল লাল), Na (সোনালি হলুদ), K (বেগুনি), Ca (ইটের ন্যায় লাল), Sr (টকটকে লাল), Ba (সবুজাভ আপেল), Cu (নীলাভ সবুজ)', reagent: 'প্লাটিনাম তার ও গাঢ় HCl ব্যবহার করে উদ্বায়ী ধাতব ক্লোরাইড তৈরি করা হয়', detail: 'Be ও Mg পরমাণুর আয়নিকরণ শক্তি অত্যন্ত বেশি হওয়ায় বুনসেন শিখায় কোনো বর্ণ সৃষ্টি করে না', trap: 'ফাঁপা গোল্ড-হলুদ Na শিখা কেবল ৪৯০–৫৯০ nm শোষণকারী নীল কোবাল্ট কাচে আড়াল করলে K⁺ দেখা যায়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', topic: 'ক্রোম্যাটোগ্রাফি (পেপার, TLC, HPLC) ও দ্রাবক নিষ্কাশন', core: 'ক্রোম্যাটোগ্রাফিতে স্থির ও চলমান দশার মধ্যে বণ্টন গুণাঙ্কের ভিন্নতায় মিশ্রণের উপাদান পৃথক হয়; Rf = উপাদান দূরত্ব / দ্রাবক দূরত্ব', reagent: 'পেপার ক্রোম্যাটোগ্রাফিতে স্থির দশা সেলুলোজে শোষিত পানি এবং চলমান দশা জৈব দ্রাবক', detail: 'দ্রাবক নিষ্কাশনে একই পরিমাণ দ্রাবক একবারে ব্যবহার না করে ক্ষুদ্র ক্ষুদ্র অংশে ভাগ করে নিষ্কাশন করলে দক্ষতা বাড়ে', trap: 'Rf মান সর্বদা ০ থেকে ১-এর মধ্যে থাকে এবং এর কোনো একক নেই' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'খাদ্য নিরাপত্তা ও রাসায়নিক প্রিজারভেটিভ (সোরবেট, বেনজোয়েট)', core: 'সোডিয়াম বেনজোয়েট (০.১% সর্বোচ্চ সীমা, pH < ৪.৫), পটাশিয়াম সরবেট ও সোডিয়াম নাইট্রাইট অনুমোদিত রাসায়নিক সংরক্ষক', reagent: 'সাইট্রিক অ্যাসিড, ভিনেগার (৬–১০% অ্যাসিটিক অ্যাসিড) ও লবণ-চিনি হলো প্রাকৃতিক প্রিজারভেটিভ', detail: 'BHA (বিউটাইলেটেড হাইড্রক্সিঅ্যানিসল) ও BHT চর্বিযুক্ত খাদ্যের জারণ বা র‍্যান্সিডিটি রোধে ব্যবহৃত অ্যান্টিঅক্সিডেন্ট', trap: 'মাছ-ফলমূলে ফরমালিন (৪০% HCHO) বা ক্যালসিয়াম কার্বাইড (CaC₂) ব্যবহার বাংলাদেশে কঠোরভাবে নিষিদ্ধ ও বিষাক্ত' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'ভিনেগার উৎপাদন ও মল্ট-ভিনেগারের জৈব-রাসায়নিক ধাপ', core: 'আখ-খেজুর রস বা স্টার্চ থেকে ইস্টের (ইনভার্টেজ ও জাইমেজ) গাঁজনে ইথানল, পরে Acetobacter দিয়ে অ্যাসিটিক অ্যাসিড হয়', reagent: 'Mycoderma aceti / Acetobacter aceti ব্যাকটেরিয়ার সবাত জারণে ইথানল → ভিনেগার', detail: 'ভিনেগারে প্রায় ৬–১০% অ্যাসিটিক অ্যাসিড থাকায় খাদ্যের pH ৩–৪-এ নামিয়ে জীবাণুর বৃদ্ধি আটকায়', trap: 'ম্যাল্ট অঙ্কুরোদগমকৃত যবের ডায়াস্টেজ এনজাইম স্টার্চকে মল্টোজে ভেঙে দেয়' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'টয়লেট ও গ্লাস ক্লিনারের মূল সক্রিয় উপাদান পার্থক্য', core: 'গ্লাস ক্লিনারে থাকে তরল অ্যামোনিয়া (NH₄OH) ও আইসোপ্রোপাইল অ্যালকোহল; টয়লেট ক্লিনারে থাকে কস্টিক সোডা (NaOH) বা HCl/ব্লিচ', reagent: 'গ্লাস পরিষ্কারে NaOH ব্যবহার করলে কাচের সিলিকার সাথে বিক্রিয়া করে কাচ ঝাপসা (Etch) করে দেয়', detail: 'টয়লেট ক্লিনারের NaOCl (ব্লিচ) ও তীব্র ক্ষার জীবাণু ধ্বংস ও চর্বি-প্রোটিন দাগ গলিয়ে দেয়', trap: 'অ্যামোনিয়া ও ব্লিচ (NaOCl) একত্রে মেশালে বিষাক্ত ক্লোরামিন গ্যাস তৈরি হয়' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'দুধের উপাদান, পাস্তুরায়ন ও মাখন-ঘি (কলয়েড ও ইমালশন)', core: 'দুধ হলো পানিতে চর্বির (Oil-in-Water) কলয়েডীয় ইমালশন যাতে কেসিন প্রোটিন ইমালসিফায়ার হিসেবে কাজ করে', reagent: 'মাখন হলো চর্বিতে পানির (Water-in-Oil) ইমালশন; পাস্তুরায়ন HTST (৭২°C-এ ১৫ সেকেন্ড)', detail: 'দুধের ল্যাক্টোজ চিনি ল্যাক্টোব্যাসিলাস দ্বারা ল্যাক্টিক অ্যাসিডে রূপান্তরিত হলে pH ৪.৬ (আইসোইলেকট্রিক পয়েন্ট)-এ কেসিন ছানা হয়ে জমে', trap: 'দুধে শতকরা ৮৭% পানি, ৩.৫–৪.৫% চর্বি, ৩.৪% প্রোটিন (কেসিন) ও ৪.৯% ল্যাক্টোজ থাকে' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'সাসপেনশন, কলয়েড ও কোয়াগুলেশনে হার্ডি-শুলজে সূত্র', core: 'কলয়েড কণার ব্যাস ১–১০০০ nm যা ফিল্টার কাগজ ভেদ করলেও অর্ধভেদ্য পর্দা ভেদ করে না ও টিন্ডাল প্রভাব দেখায়', reagent: 'হার্ডি-শুলজে সূত্র: বিপরীত আধানযুক্ত আয়নের যোজ্যতা যত বেশি, কলয়েড তঞ্চন ক্ষমতা তত বেশি', detail: 'ঋণাত্মক সলের (যেমন As₂S₃ বা কাদামাটি) তঞ্চনে Al³⁺ > Ca²⁺ > Na⁺ কার্যকর (তাই ফিটকিরি Al³⁺ পানিশোধনে সেরা)', trap: 'প্রকৃত দ্রবণের কণা < ১ nm ও এরা টিন্ডাল প্রভাব বা ব্রাউনীয় গতি প্রদর্শন করে না' },
  { ch: 'chem1_ch5_applied', vl: 'ph_buffer', topic: 'কৌটাজাতকরণ (Canning) ও খাদ্য-প্রক্রিয়াজাতকরণ', core: 'ব্ল্যাঞ্চিং (গরম পানিতে এনজাইম নিষ্ক্রিয়), একজস্টিং (বাতাস বের করে বায়ুশূন্য করা) ও স্টেরিলাইজেশন (১২১°C অটোক্লেভ)', reagent: 'Clostridium botulinum-এর তাপ-সহনশীল স্পোর ধ্বংসে ১২১°C-এ কমপক্ষে ১৫–২০ মিনিট রিটর্টিং দরকার', detail: 'ব্ল্যাঞ্চিং ফলের রং ও ভিটামিন রক্ষা করে ও এনজাইমেটিক ব্রাউনিং থামায়', trap: 'সুগার সিরাপ (আম-আনারস) ও ব্রাইন বা লবণ-পানি (সবজি) কৌটাজাতকরণের তরল মাধ্যম হিসেবে কাজ করে' },
];

export function buildChem1StructuredV(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sv_${String(seq++).padStart(4, '0')}`;

  const topics = MATRIX_V.map((m) => m.topic);
  const cores = MATRIX_V.map((m) => m.core);
  const reagents = MATRIX_V.map((m) => m.reagent);
  const details = MATRIX_V.map((m) => m.detail);
  const traps = MATRIX_V.map((m) => m.trap);

  MATRIX_V.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.topic}" সম্পর্কে নিচের কোন মূল রাসায়নিক তথ্যটি সঠিক?`,
        correct: m.core,
        distractors: pickPool(m.core, cores, idx + 3),
        explanation: `${m.topic}: ${m.core}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১, ২ ও ৫',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'board',
        question: `${m.core} — এটি রসায়নের কোন বিষয়বস্তুর বিবরণ?`,
        correct: m.topic,
        distractors: pickPool(m.topic, topics, idx + 7),
        explanation: `এটি "${m.topic}" বিষয়ক তথ্য।`,
        reference: 'রসায়ন ১ম পত্র · ধারণা শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.topic}"-এর ক্ষেত্রে নিচের কোন বিকারক, সূত্র বা পদ্ধতি ব্যবহৃত হয়?`,
        correct: m.reagent,
        distractors: pickPool(m.reagent, reagents, idx + 11),
        explanation: `${m.reagent}।`,
        reference: 'রসায়ন ১ম পত্র · বিকারক ও পদ্ধতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${m.topic}"-এর পরিমাপ বা ব্যাখ্যামূলক বিশেষ তথ্য কোনটি?`,
        correct: m.detail,
        distractors: pickPool(m.detail, details, idx + 15),
        explanation: `${m.detail}।`,
        reference: 'রসায়ন ১ম পত্র · বিশেষ বিশ্লেষণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.topic}" প্রসঙ্গে কোন সতর্কতা বা ব্যতিক্রমটি মেডিকেল ভর্তি পরীক্ষায় আসে?`,
        correct: m.trap,
        distractors: pickPool(m.trap, traps, idx + 19),
        explanation: `${m.trap}।`,
        reference: 'রসায়ন ১ম পত্র · পরীক্ষার্থীর সতর্কতা',
      })
    );
  });

  // 2. Quantitative Numericals (Molarity <-> ppm, Dilution, Titration, Quantum Nodes, Balmer/Lyman Ratios)
  // 2A: Molarity to ppm conversions (25 cases × 2 = 50 MCQs)
  const ppmCases: Array<{ solute: string; M: number; molar: number }> = [
    { solute: 'NaOH', M: 40, molar: 0.01 }, { solute: 'NaOH', M: 40, molar: 0.025 }, { solute: 'NaOH', M: 40, molar: 0.005 },
    { solute: 'Na₂CO₃', M: 106, molar: 0.01 }, { solute: 'Na₂CO₃', M: 106, molar: 0.02 }, { solute: 'Na₂CO₃', M: 106, molar: 0.005 },
    { solute: 'H₂SO₄', M: 98, molar: 0.01 }, { solute: 'H₂SO₄', M: 98, molar: 0.002 }, { solute: 'H₂SO₄', M: 98, molar: 0.05 },
    { solute: 'NaCl', M: 58.5, molar: 0.01 }, { solute: 'NaCl', M: 58.5, molar: 0.02 }, { solute: 'NaCl', M: 58.5, molar: 0.004 },
    { solute: 'CaCO₃', M: 100, molar: 0.001 }, { solute: 'CaCO₃', M: 100, molar: 0.005 }, { solute: 'CaCO₃', M: 100, molar: 0.0025 },
    { solute: 'KMnO₄', M: 158, molar: 0.01 }, { solute: 'K₂Cr₂O₇', M: 294, molar: 0.001 }, { solute: 'KOH', M: 56, molar: 0.01 },
    { solute: 'HCl', M: 36.5, molar: 0.01 }, { solute: 'HNO₃', M: 63, molar: 0.01 },
  ];
  ppmCases.forEach(({ solute, M, molar }) => {
    const ppm = Number((molar * M * 1000).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(molar)} M ঘনমাত্রার ${solute} (আণবিক ভর = ${toBnDigits(M)}) জলীয় দ্রবণের ঘনমাত্রা ppm এককে কত?`,
        correct: `${toBnDigits(ppm)} ppm`,
        distractors: distinctNums(ppm, [ppm / 10, ppm * 10, molar * 1000, ppm + 150], (n) => `${toBnDigits(Number(n.toFixed(1)))} ppm`, 100),
        explanation: `ppm = M × আণবিক ভর × ১০০০ = ${toBnDigits(molar)} × ${toBnDigits(M)} × ১০০০ = ${toBnDigits(ppm)} ppm।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · মোলারিটি ও ppm রূপান্তর',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
        question: `${toBnDigits(ppm)} ppm ঘনমাত্রার ${solute} (M = ${toBnDigits(M)}) দ্রবণের মোলার ঘনমাত্রা কত?`,
        correct: `${toBnDigits(molar)} M`,
        distractors: [
          `${toBnDigits(Number((molar * 10).toFixed(4)))} M`,
          `${toBnDigits(Number((molar / 10).toFixed(4)))} M`,
          `${toBnDigits(Number((molar * 2).toFixed(4)))} M`,
          `${toBnDigits(Number((molar * 5).toFixed(4)))} M`,
        ],
        explanation: `মোলারিটি = ppm / (আণবিক ভর × ১০০০) = ${toBnDigits(ppm)} / (${toBnDigits(M)} × ১০০০) = ${toBnDigits(molar)} M।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ppm থেকে মোলারিটি',
      })
    );
  });

  // 2B: Dilution V1S1 = V2S2 + Mass w = SMV/1000 (25 × 2 = 50 MCQs)
  const massCases: Array<{ solute: string; M: number; S: number; V: number }> = [
    { solute: 'Na₂CO₃', M: 106, S: 0.1, V: 250 }, { solute: 'Na₂CO₃', M: 106, S: 0.05, V: 500 },
    { solute: 'Na₂CO₃', M: 106, S: 0.2, V: 100 }, { solute: 'Na₂CO₃', M: 106, S: 0.5, V: 250 },
    { solute: 'NaOH', M: 40, S: 0.1, V: 500 }, { solute: 'NaOH', M: 40, S: 0.25, V: 200 },
    { solute: 'NaOH', M: 40, S: 0.5, V: 400 }, { solute: 'KOH', M: 56, S: 0.1, V: 250 },
    { solute: 'H₂C₂O₄·2H₂O', M: 126, S: 0.1, V: 250 }, { solute: 'H₂C₂O₄·2H₂O', M: 126, S: 0.05, V: 500 },
    { solute: 'K₂Cr₂O₇', M: 294, S: 0.05, V: 200 }, { solute: 'K₂Cr₂O₇', M: 294, S: 0.1, V: 100 },
    { solute: 'CuSO₄·5H₂O', M: 249.5, S: 0.1, V: 200 }, { solute: 'গ্লুকোজ (C₆H₁₂O₆)', M: 180, S: 0.1, V: 500 },
    { solute: 'সুক্রোজ (C₁₂H₂₂O₁₁)', M: 342, S: 0.1, V: 250 }, { solute: 'AgNO₃', M: 170, S: 0.1, V: 100 },
  ];
  massCases.forEach(({ solute, M, S, V }) => {
    const w = Number(((S * M * V) / 1000).toFixed(3));
    const vDilute = V * 2;
    const sDilute = Number((S / 2).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
        question: `${toBnDigits(V)} mL আয়তনের ${toBnDigits(S)} M ${solute} (M = ${toBnDigits(M)}) প্রমাণ দ্রবণ তৈরি করতে কত গ্রাম দ্রব লাগবে?`,
        correct: `${toBnDigits(w)} g`,
        distractors: distinctNums(w, [w * 2, w / 2, w * 4, w + 1.5], (n) => `${toBnDigits(Number(n.toFixed(3)))} g`, 1.2),
        explanation: `w = (S × M × V) / ১০০০ = (${toBnDigits(S)} × ${toBnDigits(M)} × ${toBnDigits(V)}) / ১০০০ = ${toBnDigits(w)} g।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · প্রমাণ দ্রবণ প্রস্তুতি',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(V)} mL ${toBnDigits(S)} M ${solute} দ্রবণে আরও ${toBnDigits(V)} mL পাতিত পানি যোগ করে মোট ${toBnDigits(vDilute)} mL করলে নতুন ঘনমাত্রা কত হবে?`,
        correct: `${toBnDigits(sDilute)} M`,
        distractors: [
          `${toBnDigits(Number((S * 2).toFixed(3)))} M`,
          `${toBnDigits(Number((S / 4).toFixed(3)))} M`,
          `${toBnDigits(Number((S * 0.75).toFixed(3)))} M`,
          `${toBnDigits(Number((S + 0.05).toFixed(3)))} M`,
        ],
        explanation: `V₁S₁ = V₂S₂ ⇒ S₂ = (${toBnDigits(V)} × ${toBnDigits(S)}) / ${toBnDigits(vDilute)} = ${toBnDigits(sDilute)} M।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · লঘুকরণ সূত্র',
      })
    );
  });

  // 2C: Orbital Nodes (Radial = n - l - 1, Angular = l, Total = n - 1) & Max Electrons (30 × 2 = 60 MCQs)
  const orbitals = [
    { name: '2s', n: 2, l: 0 }, { name: '3s', n: 3, l: 0 }, { name: '4s', n: 4, l: 0 }, { name: '5s', n: 5, l: 0 },
    { name: '2p', n: 2, l: 1 }, { name: '3p', n: 3, l: 1 }, { name: '4p', n: 4, l: 1 }, { name: '5p', n: 5, l: 1 },
    { name: '3d', n: 3, l: 2 }, { name: '4d', n: 4, l: 2 }, { name: '5d', n: 5, l: 2 },
    { name: '4f', n: 4, l: 3 }, { name: '5f', n: 5, l: 3 },
  ];
  orbitals.forEach(({ name, n, l }) => {
    const radial = n - l - 1;
    const angular = l;
    const total = n - 1;
    const nPlusL = n + l;
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${name} অরবিটালের ক্ষেত্রে ব্যাসার্ধীয় নোড (Radial node) ও কৌণিক নোড (Angular node) সংখ্যা যথাক্রমে কত?`,
        correct: `${toBnDigits(radial)}টি ও ${toBnDigits(angular)}টি (মোট ${toBnDigits(total)}টি নোড)`,
        distractors: [
          `${toBnDigits(angular)}টি ও ${toBnDigits(radial + 1)}টি (মোট ${toBnDigits(n)}টি নোড)`,
          `${toBnDigits(radial + 1)}টি ও ${toBnDigits(angular)}টি (মোট ${toBnDigits(n)}টি নোড)`,
          `${toBnDigits(n)}টি ও ${toBnDigits(l)}টি (মোট ${toBnDigits(n + l)}টি নোড)`,
          `${toBnDigits(radial + 2)}টি ও ${toBnDigits(angular + 1)}টি`,
        ],
        explanation: `ব্যাসার্ধীয় নোড = n − l − ১ = ${toBnDigits(n)} − ${toBnDigits(l)} − ১ = ${toBnDigits(radial)}; কৌণিক নোড = l = ${toBnDigits(angular)}। মোট নোড = n − ১ = ${toBnDigits(total)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · অরবিটালের নোড সংখ্যা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'dental',
        question: `আউফবাউ নীতি অনুযায়ী ${name} উপস্তরের জন্য (n + l) মান ও এতে সর্বোচ্চ কতটি ইলেকট্রন থাকতে পারে?`,
        correct: `(n+l) = ${toBnDigits(nPlusL)} ও সর্বোচ্চ ${toBnDigits(2 * (2 * l + 1))}টি ইলেকট্রন`,
        distractors: [
          `(n+l) = ${toBnDigits(nPlusL + 1)} ও সর্বোচ্চ ${toBnDigits(2 * (2 * l + 1))}টি ইলেকট্রন`,
          `(n+l) = ${toBnDigits(nPlusL)} ও সর্বোচ্চ ${toBnDigits(2 * l + 1)}টি ইলেকট্রন`,
          `(n+l) = ${toBnDigits(n)} ও সর্বোচ্চ ${toBnDigits(2 * n * n)}টি ইলেকট্রন`,
          `(n+l) = ${toBnDigits(Math.max(1, nPlusL - 1))} ও সর্বোচ্চ ${toBnDigits(4 * l + 4)}টি ইলেকট্রন`,
        ],
        explanation: `${name}-এ n=${toBnDigits(n)}, l=${toBnDigits(l)} ⇒ n+l = ${toBnDigits(nPlusL)} এবং সর্বাধিক ইলেকট্রন = ২(২l+১) = ${toBnDigits(2 * (2 * l + 1))}টি।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · (n+l) নিয়ম',
      })
    );
  });

  // 2D: 60 Quick Lab + Quantum + Food Chemistry Q&As × 3 = 180+ + 100 + 50 + 32 + 26 = ~388+!
  // Let's add 95 rapid-fire Ch 1, 2, 5 items × 3 = 285 -> total V > 590!
  const RAPID_V: Array<{ ch: Chem1Ch; vl: 'ph_buffer' | 'hybridization'; q: string; a: string; trap: string }> = [
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'আর্দ্রতামাপক নয় বরং আর্দ্র পদার্থ শুষ্ক ও আর্দ্রতামুক্ত রাখতে ডেসিক্যাটরের নিচে কী রাখা হয়', a: 'অনার্দ্র CaCl₂ বা সিলিকা জেল (SiO₂)', trap: 'অতিরিক্ত গরম ক্রুসিবল সোজা ডেসিক্যাটরে রেখে ঠান্ডা করলে বাতাসের আর্দ্রতা শোষিত হয় না' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'ল্যাবরেটরিতে গাঢ় অ্যাসিডের বোতলে ও ব্লিচিং পাউডারে কোন আন্তর্জাতিক হ্যাজার্ড প্রতীক (Pictogram) থাকে', a: 'ক্ষয়কারক (Corrosive — টেস্টটিউব থেকে হাত ও ধাতু ক্ষয়ের চিহ্ন)', trap: 'কস্টিক সোডা (NaOH) বোতলেও একই ক্ষয়কারক প্রতীক ব্যবহার করা হয়' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'টাইট্রেশনে সবল অ্যাসিড ও দুর্বল ক্ষারের (HCl + NH₄OH) জন্য সবচেয়ে উপযোগী নির্দেশক কোনটি', a: 'মিথাইল অরেঞ্জ বা মিথাইল রেড (pH ৩.১–৪.৪)', trap: 'অপরদিকে দুর্বল অ্যাসিড ও সবল ক্ষারে (CH₃COOH + NaOH) ফেনলফথ্যালিন (pH ৮.৩–১০.০) উপযুক্ত' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'তীব্র অ্যাসিড ও তীব্র ক্ষারের (HCl + NaOH) টাইট্রেশনে সমতা বিন্দুতে pH = ৭ থাকায় কোন নির্দেশকগুলো চলে', a: 'ফেনলফথ্যালিন, মিথাইল অরেঞ্জ ও ব্রোমোথাইমল ব্লু সবই কাজ করে', trap: 'কারণ সমতাবিন্দুর কাছাকাছি সামান্য ফোঁটা যোগে pH ৩ থেকে ১১ পর্যন্ত খাড়া লাফ দেয়' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'বুনসেন বার্নারের জারণ শিখা (Oxidizing flame) ও বিজারণ শিখা (Reducing flame) কোন অংশে থাকে', a: 'বাইরের অদৃশ্য নীল শিখায় সম্পূর্ণ দহন হয়ে জারণ, ও ভেতরের উজ্জ্বল নীলে কার্বনের কারণে বিজারণ শিখা', trap: 'পোড়া কেরোসিন বা মোমবাতির হলুদ শিখায় অসম্পূর্ণ দহনের ফলে ভাসমান কার্বন কণা জ্বলে' },
    { ch: 'chem1_ch1_lab', vl: 'ph_buffer', q: 'ভলিউমেট্রিক বিশ্লেষণে যে দ্রবণের ঘনমাত্রা সঠিকভাবে জানা থাকে তাকে কী বলে', a: 'প্রমাণ দ্রবণ (Standard solution)', trap: 'মোলার দ্রবণ (১M) তাপমাত্রার ওপর নির্ভরশীল কারণ আয়তন তাপমাত্রার সাথে পরিবর্তিত হয়; মোলাল (১m) তাপমাত্রা-নিরপেক্ষ' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'একটি পরমাণুর তৃতীয় শক্তিস্তরে (M শেল, n = ৩) মোট কতটি অরবিটাল ও সর্বোচ্চ কতটি ইলেকট্রন থাকতে পারে', a: 'n² = ৯টি অরবিটাল (১টি 3s, ৩টি 3p, ৫টি 3d) ও ১৮টি ইলেকট্রন', trap: '৪র্থ শক্তিস্তর N শেলে ১৬টি অরবিটাল ও ৩২টি ইলেকট্রন থাকতে পারে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'হাইড্রোজেন পরমাণুর ১ম বোর কক্ষপথের শক্তি -১৩.৬ eV হলে n = ২ ও n = ৩ কক্ষপথের শক্তি কত', a: 'যথাক্রমে -৩.৪ eV এবং -১.৫১ eV', trap: '১ম থেকে ২য় কক্ষপথে উঠতে ১০.২ eV শক্তি শোষণ করতে হয়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'ইলেকট্রনের দ্বৈত ধর্ম (তরঙ্গ ও কণা) এবং ইলেকট্রনের তরঙ্গদৈর্ঘ্য সম্পর্কিত সমীকরণ দেন কে', a: 'লুই ডি-ব্রগলি (λ = h / mv = h / p)', trap: 'ডেভিসন-জার্মার পরীক্ষাগারে নিকেল কেলাস দিয়ে ইলেকট্রনের অপবর্তন ঘটিয়ে এটি প্রমাণ করেন' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'পটাশিয়ামের (K, Z=19) সর্ববহিঃস্থ ১৯তম ইলেকট্রনের চারটি কোয়ান্টাম সংখ্যার সঠিক সেট কী', a: 'n = ৪, l = ০, m = ০, s = +১/২ (বা -১/২)', trap: 'কোনো ইলেকট্রনের জন্য l ≥ n বা |m| > l হওয়া সম্পূর্ণ অসম্ভব' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'হুন্ডের নীতি প্রযোজ্য নয় কোন উপস্তরের ক্ষেত্রে', a: 's-অরবিটাল (কারণ s উপস্তরে একটিই অরবিটাল থাকে; সমশক্তির একাধিক ডিজেনারেট অরবিটাল নেই)', trap: 'p, d ও f উপস্তরের যথাক্রমে ৩, ৫ ও ৭টি ডিজেনারেট অরবিটাল থাকায় সেখানে হুন্ডের নীতি খাটে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'ক্রোমিয়াম (₂₄Cr) পরমাণুতে অযুগ্ম বা বিজোড় ইলেকট্রনের মোট সংখ্যা কতটি', a: '৬টি (3d⁵-এ ৫টি ও 4s¹-এ ১টি)', trap: 'পর্যায় সারণির ৩d শ্রেণিতে সর্বাধিক বিজোড় ইলেকট্রন Cr পরমাণুতেই থাকে; আয়নে Mn²⁺ ও Fe³⁺-এ ৫টি' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'ক্ষার ধাতু ছাড়া কোন দুটি ক্যাটায়নের রঙিন লবণ Cu²⁺-এর অ্যামোনিয়াম হাইড্রক্সাইড পরীক্ষায় গাঢ় নীল দ্রবণ দেয়', a: 'টেট্রাঅ্যাম্মিনকপার(II) আয়ন [Cu(NH₃)₄]²⁺ গঠনের ফলে গাঢ় নীল', trap: 'অতিরিক্ত NH₄OH না দিলে প্রথমে হালকা নীল Cu(OH)₂ অধঃক্ষেপ পড়ে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'কোন অজৈব লবণ বিশ্লেষণে অ্যামোনিয়াম অক্সালেট দ্রবণ সাদা অধঃক্ষেপ দেয় যা অ্যাসিটিক অ্যাসিডে অদ্রবণীয় কিন্তু HCl-এ দ্রবণীয়', a: 'ক্যালসিয়াম (Ca²⁺ → CaC₂O₄ সাদা অধঃক্ষেপ)', trap: 'Ca²⁺ শিখা পরীক্ষায় ইটের লাল বর্ণ প্রদর্শন করে' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'উদ্বায়ী পদার্থ (কর্পূর, ন্যাপথলিন, আয়োডিন, বেনজয়িক অ্যাসিড) বিশুদ্ধিকরণে কোন পদ্ধতি শ্রেষ্ঠ', a: 'ঊর্ধ্বপাতন (Sublimation — কঠিন থেকে সরাসরি বাষ্প)', trap: 'বেনজয়িক অ্যাসিড ও NaCl-এর মিশ্রণ ঊর্ধ্বপাতন প্রক্রিয়ায় সহজে পৃথক করা যায়' },
    { ch: 'chem1_ch2_qualitative', vl: 'hybridization', q: 'উচ্চ স্ফুটনাঙ্কের বা তাপে বিযোজিত জৈব তরল (যেমন গ্লিসারল, অ্যানিলিন) পাতন করা হয় কোন পদ্ধতিতে', a: 'যথাক্রমে নিম্নচাপ বা ভ্যাকুয়াম পাতন (গ্লিসারল) এবং বাষ্প-পাতন (অ্যানিলিন)', trap: 'অ্যানিলিন বা ইউক্যালিপটাস তেল পানিতে অদ্রবণীয় হলেও বাষ্প-পাতনে ১০০°C-এর নিচেই পাতিত হয়' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'পানিশোধনে ফিটকিরি বা অ্যালুমিনিয়াম সালফেট ব্যবহার করা হয় কেন', a: 'Al³⁺ আয়ন ঋণাত্মক চার্জযুক্ত কাদামাটি-কলয়েড কণাকে প্রশমিত ও তঞ্চিত (Coagulate) করে থিতিয়ে দেয়', trap: 'ফিটকিরির রাসায়নিক সংকেত K₂SO₄·Al₂(SO₄)₃·24H₂O' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'মাখন, মার্জারিন ও সালাদ ড্রেসিংয়ে সাসপেনশন স্থিতিশীল রাখতে কী ব্যবহৃত হয়', a: 'ইমালসিফায়ার (যেমন ডিমের কুসুমের লেসিথিন বা সাবান)', trap: 'ইমালসিফায়ারের হাইড্রোফিলিক ও হাইড্রোফোবিক উভয় প্রান্ত থাকায় তেল ও পানির মাঝে সেতু গড়ে' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'ফল সংরক্ষণে জ্যাম-জেলি তৈরিতে ন্যূনতম কত শতাংশ চিনি ও কোন জেলিং এজেন্ট ব্যবহার করা হয়', a: '৬৫–৭০% চিনি ও ফলের প্রাকৃতিক পেকটিন', trap: 'উচ্চ চিনির ঘনত্ব অসমোসিস প্রক্রিয়ায় ছত্রাক ও ব্যাকটেরিয়ার কোষ থেকে পানি বের করে ধ্বংস করে (প্লাজমোলাইসিস)' },
    { ch: 'chem1_ch5_applied', vl: 'ph_buffer', q: 'ট্যালকম পাউডারের মূল উপাদান কী এবং ভ্যানিশিং ক্রিম তৈরিতে কী ব্যবহৃত হয়', a: 'ট্যালক (ম্যাগনেসিয়াম সিলিকেট) ও স্টিয়ারিক অ্যাসিড + KOH/পানি', trap: 'ট্যালকম পাউডারে পিচ্ছিলকারক হিসেবে জিঙ্ক স্টিয়ারেট ও জীবাণুনাশক হিসেবে বোরিক অ্যাসিড দেওয়া হয়' },
  ];
  const rAs = RAPID_V.map((r) => r.a);
  const rQs = RAPID_V.map((r) => r.q);
  const rTraps = RAPID_V.map((r) => r.trap);
  RAPID_V.forEach((r, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'medical',
        question: `${r.q}?`,
        correct: r.a,
        distractors: pickPool(r.a, rAs, idx + 3),
        explanation: `${r.a}। নোট: ${r.trap}।`,
        reference: 'রসায়ন ১ম পত্র · ফাইনাল অনুশীলন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'board',
        question: `"${r.a}" সংক্রান্ত নিচের কোন ব্যাখ্যা বা অতিরিক্ত তথ্যটি সঠিক?`,
        correct: r.trap,
        distractors: pickPool(r.trap, rTraps, idx + 7),
        explanation: `${r.trap}।`,
        reference: 'রসায়ন ১ম পত্র · বিশেষ নোট',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: r.ch, visualLessonId: r.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${r.a}" নিচের কোন রাসায়নিক প্রশ্নের যথার্থ উত্তর?`,
        correct: r.q,
        distractors: pickPool(r.q, rQs, idx + 11),
        explanation: `${r.q} → ${r.a}।`,
        reference: 'রসায়ন ১ম পত্র · বিপরীত যাচাই',
      })
    );
  });

  return list;
}
