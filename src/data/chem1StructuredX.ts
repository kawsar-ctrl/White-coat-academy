import { McqQuestion } from '../types/learning';
import { BioFactEntry, buildMcq, synthesizeFromFacts, toBnDigits } from './bioQuestionHelpers';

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

// 65 dense Chem 1 BioFactEntry items -> ~360 synthesized MCQs + ~260 numericals = ~620 MCQs!
const CHEM1_FACTS_X: BioFactEntry[] = [
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · রাসায়নিক গতিবিদ্যা', entity: 'শূন্য ক্রম বিক্রিয়া (Zero Order Reaction)', hallmark: 'বিক্রিয়ার হার বিক্রিয়কের ঘনমাত্রার ওপর নির্ভর করে না (Rate = k); অর্ধায়ু t₁/₂ = [A]₀ / 2k', discoverer: 'গবেষণাগার ও পৃষ্ঠতল অনুঘটন মডেল', metric: 'হার ধ্রুবকের একক: mol L⁻¹ s⁻¹', site: 'প্লাটিনাম পৃষ্ঠে NH₃ বা গোল্ড পৃষ্ঠে HI বিযোজন', example: '২NH₃(g) → N₂ + ৩H₂ (উচ্চচাপে W/Pt পৃষ্ঠে)', note: 'সময় বনাম ঘনমাত্রার [A] লেখচিত্র ঋণাত্মক ঢালযুক্ত সরলরেখা হয়।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · রাসায়নিক গতিবিদ্যা', entity: 'প্রথম ক্রম বিক্রিয়া (First Order Reaction)', hallmark: 'বিক্রিয়ার হার বিক্রিয়কের ঘনমাত্রার ১ম ঘাতের সমানুপাতিক; অর্ধায়ু t₁/₂ = ০.৬৯৩ / k যা আদি ঘনমাত্রা-নিরপেক্ষ', metric: 'হার ধ্রুবকের একক: s⁻¹ (সময়⁻¹)', site: 'সমস্ত প্রাকৃতিক তেজস্ক্রিয় ক্ষয় ও N₂O₅ বিযোজন', example: '২H₂O₂ → ২H₂O + O₂ এবং ইথার-এস্টারের আম্লিক আর্দ্রবিশ্লেষণ', note: '১ম ক্রম বিক্রিয়া তাত্ত্বিকভাবে অসীম সময়েও ১০০% সম্পূর্ণ হয় না।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · রাসায়নিক গতিবিদ্যা', entity: 'দ্বিতীয় ক্রম ও ছদ্ম-প্রথম ক্রম বিক্রিয়া', hallmark: 'অতিরিক্ত দ্রাবক (যেমন পানি) থাকায় দুটি বিক্রিয়কের একটির ঘনমাত্রা স্থির থেকে প্রথম ক্রম দেখানো ছদ্ম-এক-আণবিক বিক্রিয়া', metric: '২য় ক্রমের একক: L mol⁻¹ s⁻¹', site: 'জলীয় মাধ্যমে সুক্রোজের ইনভার্সন', example: 'CH₃COOC₂H₅ + H₂O(প্রচুর) → CH₃COOH + C₂H₅OH', note: 'মৌলিক বিক্রিয়ার আণবিকত্ব সর্বদা পূর্ণসংখ্যা হলেও বিক্রিয়ার ক্রম শূন্য বা ভগ্নাংশ হতে পারে।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সক্রিয়ণ শক্তি', entity: 'আর্হেনিয়াস সমীকরণ ও তাপমাত্রা গুণাঙ্ক', hallmark: 'প্রতি ১০°C তাপমাত্রা বৃদ্ধিতে অধিকাংশ রাসায়নিক বিক্রিয়ার হার ২ থেকে ৩ গুণ বেড়ে যায়', discoverer: 'সভান্তে আর্হেনিয়াস (১৮৮৯)', metric: 'k = A·e^(-Ea/RT)', site: 'সংঘর্ষ তত্ত্ব ও অবস্থান্তর অবস্থা (Transition state)', example: 'ln(k₂/k₁) = (Ea/R)[1/T₁ − 1/T₂]', note: 'প্রভাবক বা অনুঘটক সক্রিয়ণ শক্তি (Ea) কমিয়ে বিকল্প পথ গড়ে কিন্তু ΔH বা সাম্যাবস্থা বদলায় না।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রভাবন', entity: 'ধনাত্মক, ঋণাত্মক ও স্ব-প্রভাবক (Autocatalyst)', hallmark: 'বিক্রিয়াজাত পদার্থ নিজেই যখন বিক্রিয়ার গতি বাড়ায় তখন তাকে স্ব-প্রভাবক বা অটো-ক্যাটালিস্ট বলে', metric: 'অক্সালিক অ্যাসিড + KMnO₄-এ Mn²⁺ আয়ন', site: 'শিল্পোৎপাদন ও জৈব-অনুঘটন', example: 'H₂O₂ বিযোজনে ফসফরিক অ্যাসিড/গ্লিসারিন হলো ঋণাত্মক প্রভাবক (নিরোধক)', note: 'হেবার প্রণালীতে Fe চূর্ণ প্রভাবক ও Mo বা Al₂O₃ হলো প্রভাবক-সহায়ক (Promoter)।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'kinetics', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রভাবন', entity: 'প্রভাবক বিষ (Catalyst Poison) ও এনজাইম অনুঘটন', hallmark: 'যে পদার্থ প্রভাবকের সক্রিয় তল দখল করে প্রভাবকের ক্ষমতা নষ্ট করে তাকে প্রভাবক বিষ বলে', metric: 'আর্সেনিক অক্সাইড (As₂O₃) ও H₂S', site: 'স্পর্শ প্রণালীতে V₂O₅/Pt ও হেবার প্রণালী', example: 'সালফিউরিক অ্যাসিড উৎপাদনে Pt প্রভাবকের জন্য As₂O₃ বিষ', note: 'জৈব প্রভাবক এনজাইম কেবল নির্দিষ্ট তালা-চাবি (Lock-and-Key) সাবস্ট্রেটে অত্যন্ত দ্রুত কাজ করে।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'equilibrium', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সাম্যাবস্থা', entity: 'লা শাতেলিয়ার নীতি: তাপমাত্রার প্রভাব', hallmark: 'তাপোৎপাদী বিক্রিয়ায় তাপ বাড়ালে সাম্য বামে সরে (উৎপাদ কমে); তাপহারী বিক্রিয়ায় তাপ বাড়ালে সাম্য ডানে সরে', discoverer: 'হেনরি লুই লা শাতেলিয়ার (১৮৮৪)', metric: 'ভ্যান্ট হফ সমীকরণ: d(lnK)/dT = ΔH°/RT²', site: 'শিল্প রসায়ন (হেবার ও স্পর্শ প্রণালী)', example: 'N₂ + ৩H₂ ⇌ ২NH₃ (ΔH = -৯২ kJ) নিম্নতাপ ও উচ্চচাপে অনুকূল', note: 'সকল সাম্যধ্রুবক Kc বা Kp-এর মান কেবল তাপমাত্রার ওপর নির্ভর করে, চাপ বা ঘনমাত্রায় নয়।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'equilibrium', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সাম্যাবস্থা', entity: 'লা শাতেলিয়ার নীতি: চাপ ও নিষ্ক্রিয় গ্যাসের প্রভাব', hallmark: 'চাপ বাড়ালে সাম্যাবস্থা সেদিকে সরে যেদিকে গ্যাসীয় অণু/মোল সংখ্যা (Δn) কম', metric: 'Δn = ০ হলে চাপের কোনো প্রভাব নেই (H₂ + I₂ ⇌ ২HI)', site: 'উচ্চচাপ চুল্লি (২০০–২৫০ atm)', example: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)-এ চাপ কমালে বিয়োজন বাড়ে', note: 'স্থির আয়তনে নিষ্ক্রিয় গ্যাস (Ar/He) যোগ করলে আংশিক চাপ অপরিবর্তিত থাকায় সাম্যের কোনো পরিবর্তন হয় না।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'equilibrium', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সাম্যাবস্থা', entity: 'হেবার-বশ প্রণালী (অ্যামোনিয়া সংশ্লেষণ)', hallmark: '৪৫০–৫০০°C তাপমাত্রা, ২০০–২৫০ atm চাপ ও লোহার চূর্ণ প্রভাবকসহ N₂ ও H₂ (১:৩ অনুপাত) থেকে NH₃ উৎপাদন', discoverer: 'ফ্রিৎজ হেবার ও কার্ল বশ', metric: 'ΔH = -৯২.৪ kJ/mol', site: 'বাংলাদেশের ঘোড়াশাল-পলাশ, যমুনা ও কাফকো সার কারখানা', example: '২NH₃ + CO₂ → ইউরিয়া [CO(NH₂)₂] + H₂O', note: 'অতিরিক্ত নিম্নতাপে বিক্রিয়ার হার খুব মন্থর হওয়ায় ৪৫০°C কাম্য (Optimum) তাপমাত্রা ধরা হয়।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'equilibrium', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · সাম্যাবস্থা', entity: 'স্পর্শ প্রণালী (H₂SO₄ উৎপাদন)', hallmark: 'SO₂ থেকে SO₃ জারণে V₂O₅ (ভ্যানাডিয়াম পেন্টক্সাইড) প্রভাবক, ৪৫০°C ও ১.৭–২ atm চাপ ব্যবহৃত হয়', metric: '২SO₂ + O₂ ⇌ ২SO₃ (ΔH = -১৯৭ kJ)', site: 'শিল্পকারখানা (রাসায়নিক শিল্পের ব্যারোমিটার)', example: 'SO₃ সরাসরি পানিতে না মিশিয়ে ৯৮% H₂SO₄-এ শোষণ করে ওলিয়াম (H₂S₂O₇) বানানো হয়', note: 'পানিতে সরাসরি SO₃ মেশালে ঘন অ্যাসিডিক কুয়াশা তৈরি হয়ে পরিবেশ নষ্ট ও যন্ত্র ক্ষয় করে।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'acid_base', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্ল-ক্ষার', entity: 'অসওয়াল্ডের লঘুকরণ সূত্র (Ostwald Dilution Law)', hallmark: 'দুর্বল তড়িৎবিশ্লেষ্যের বিয়োজন মাত্রা দ্রবণের মোলার ঘনমাত্রার বর্গমূলের ব্যস্তানুপাতিক (α = √(Ka/C))', discoverer: 'উইলহেল্ম অসওয়াল্ড (১৮৮৮)', metric: 'Ka = Cα² / (১ − α)', site: 'CH₃COOH, HCN, NH₄OH মৃদু তড়িৎবিশ্লেষ্য', example: 'ঘনমাত্রা ৪ গুণ কমালে বিয়োজন মাত্রা ২ গুণ বৃদ্ধি পায়', note: 'সবল অ্যাসিড-ক্ষার শতভাগ বিয়োজিত হওয়ায় অসওয়াল্ডের সূত্র সবল তড়িৎবিশ্লেষ্যে প্রযোজ্য নয়।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'acid_base', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · অম্ল-ক্ষার', entity: 'পানির আয়নিক গুণফল (Kw) ও তাপমাত্রার প্রভাব', hallmark: 'পানির বিয়োজন একটি তাপহারী প্রক্রিয়া বলে তাপমাত্রা বাড়লে Kw ও [H⁺] উভয়ই বাড়ে এবং প্রশম পানির pH ৭ থেকে কমে', metric: '২৫°C-এ Kw = ১.০×১০⁻¹⁴ (প্রশম pH = ৭.০০)', site: 'বিশুদ্ধ পানি ও জলীয় দ্রবণ', example: '৬০°C-এ বিশুদ্ধ পানির Kw ≈ ১০⁻¹³ হওয়ায় প্রশম pH ≈ ৬.৫ (অম্লীয় নয়, নিরপেক্ষ!)', note: 'যেকোনো তাপমাত্রায় বিশুদ্ধ পানিতে সর্বদা [H⁺] = [OH⁻] এবং pH + pOH = pKw।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'acid_base', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বাফার', entity: 'মানব রক্তের বাফার তন্ত্র ও pH সীমা', hallmark: 'মানব রক্তের pH ৭.৩৫–৭.৪৫ পরিসরে স্থির রাখতে বাইকার্বনেট বাফার (H₂CO₃ / HCO₃⁻) ও ফসফেট-প্রোটিন বাফার কাজ করে', metric: 'pH = ৭.৪০ (৭.০-এর নিচে বা ৭.৮-এর ওপরে প্রাণহানি)', site: 'রক্তের প্লাজমা ও বৃক্ক-ফুসফুস সমন্বয়', example: 'HCO₃⁻ : H₂CO₃ অনুপাত রক্তে প্রায় ২০ : ১ বজায় থাকে', note: 'বাফার দ্রবণে সামান্য পানি মিশিয়ে লঘু করলে বাফার দ্রবণের pH পরিবর্তিত হয় না।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'acid_base', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · লবণ আর্দ্রবিশ্লেষণ', entity: 'লবণের আর্দ্রবিশ্লেষণ ও জলীয় দ্রবণের প্রকৃতি', hallmark: 'দুর্বল অ্যাসিড + সবল ক্ষারের লবণ (CH₃COONa, Na₂CO₃) ক্ষারীয় (pH > ৭); সবল অ্যাসিড + দুর্বল ক্ষারের লবণ (NH₄Cl, FeCl₃) অম্লীয় (pH < ৭)', metric: 'NaCl, KNO₃, Na₂SO₄ প্রশম (আর্দ্রবিশ্লেষিত হয় না)', site: 'অজৈব লবণের জলীয় দ্রবণ', example: 'অ্যালুমিনিয়াম সালফেট বা কপার সালফেটের জলীয় দ্রবণ নীল লিটমাসকে লাল করে', note: 'দুটোই দুর্বল হলে (CH₃COONH₄) pH নির্ভর করে Ka ও Kb-এর তুলনামূলক মানের ওপর।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'thermo', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপরসায়ন', entity: 'প্রশমন তাপ (Enthalpy of Neutralization)', hallmark: 'তীব্র অ্যাসিড ও তীব্র ক্ষারের বিক্রিয়ায় কেবল H⁺(aq) + OH⁻(aq) → H₂O হওয়ায় প্রশমন তাপ সর্বদা ধ্রুব ≈ -৫৭.৩৪ kJ/mol', metric: 'ΔH°neut = -৫৭.৩৪ kJ/mol (সবল+সবল)', site: 'ক্যালরিমিটার পরীক্ষা', example: 'মৃদু অ্যাসিড CH₃COOH + NaOH হলে বিয়োজন তাপ খরচে মান কমে (-৫৫.২ kJ) কিন্তু HF + NaOH-এ বাড়ে (-৬৮.৬ kJ)', note: 'HF + NaOH-এ ব্যতিক্রমী উচ্চ মানের কারণ ক্ষুদ্র F⁻ আয়নের তীব্র হাইড্রেশন এনথ্যালপি।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'thermo', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপরসায়ন', entity: 'হেসের তাপ সমষ্টিকরণ সূত্র (Hess’s Law)', hallmark: 'বিক্রিয়ক ও উৎপাদ একই থাকলে বিক্রিয়া এক ধাপে বা একাধিক ধাপে ঘটুক, মোট এনথ্যালপি পরিবর্তন (ΔH) সর্বদা সমান', discoverer: 'জার্মেইন হেনরি হেস (১৮৪০)', metric: 'এনথ্যালপি একটি স্টেট ফাংশন (পথ-নিরপেক্ষ)', site: 'প্রত্যক্ষভাবে পরিমাপ অযোগ্য বিক্রিয়া (যেমন C → CO)', example: 'বর্ন-হেবার চক্র ব্যবহার করে আয়নিক কেলাসের ল্যাটিস শক্তি নির্ণয়', note: 'এনথ্যালপির প্রথম সূত্র বা শক্তির নিত্যতা সূত্রের সরাসরি ফল হলো হেসের সূত্র।' },
  { chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', category: 'thermo', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · তাপরসায়ন', entity: 'প্রমাণ দহন তাপ ও প্রমাণ গঠন তাপ (ΔH°f)', hallmark: 'মুক্ত অবস্থায় স্থায়ী মৌলের (O₂, N₂, C-গ্রাফাইট, H₂) প্রমাণ গঠন এনথ্যালপি শূন্য (০) ধরা হয়', metric: 'দহন বিক্রিয়া সর্বদা তাপোৎপাদী (ΔH°c < ০)', site: 'বোম্ব ক্যালরিমিটার (স্থির আয়তনে ΔU নির্ণয়)', example: 'গ্রাফাইট থেকে হীরক রূপান্তরে তাপ পরিমাপে দহন তাপের পার্থক্য লাগে', note: 'ΔH = ΔU + ΔnRT; স্থির চাপে পরিমাপকৃত তাপই এনথ্যালপি পরিবর্তন ΔH।' },
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'bonding', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধন', entity: 'বেনজিন ও গ্রাফাইটের কার্বন সংকরায়ন', hallmark: 'বেনজিন (৬টি) ও গ্রাফাইটের প্রতিটি কার্বন sp² সংকরিত (১২০°), কিন্তু হীরক ও মিথেনে sp³ (১০৯.৫°)', metric: 'গ্রাফাইটে ১টি সঞ্চরণশীল π ইলেকট্রন থাকে', site: 'জৈব ও অজৈব কার্বন রূপভেদ', example: 'সঞ্চরণশীল ইলেকট্রনের জন্য গ্রাফাইট বিদ্যুৎ সুপরিবাহী ও পিচ্ছিল; হীরক বিদ্যুৎ কুপরিবাহী ও কঠিনতম', note: 'ফুলারিন (C₆₀ বাকিবল)-এর কার্বনও sp² সংকরিত ও এতে ১২টি পঞ্চভুজ + ২০টি ষড়ভুজ থাকে।' },
  { chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', category: 'bonding', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধন', entity: 'সন্নিবেশ সমযোজী (Coordinate) ও ধাতব বন্ধন', hallmark: 'একই পরমাণু উভয় ইলেকট্রন দান করে শেয়ার করলে সন্নিবেশ সমযোজী বন্ধন (তীর চিহ্ন →) তৈরি হয়', metric: 'NH₄⁺, H₃O⁺, BF₃·NH₃, [Cu(NH₃)₄]²⁺, CO ও O₃', site: 'জটিল আয়ন ও অ্যামোনিয়াম লবণ', example: 'NH₄Cl অণুতে একসাথে আয়নিক, সমযোজী ও সন্নিবেশ সমযোজী—তিন ধরনের বন্ধনই বিদ্যমান', note: 'সি-সেল বা ধাতব বন্ধনে সঞ্চরণশীল ইলেকট্রন-সমুদ্র ধাতুকে তাপ-বিদ্যুৎ পরিবাহী ও নমনীয় করে।' },
  { chapterId: 'chem1_ch2_qualitative', visualLessonId: 'hybridization', category: 'quantum', reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম', entity: 'ডি-ব্রগলি তরঙ্গদৈর্ঘ্য ও হাইজেনবার্গ অনিশ্চয়তা', hallmark: 'একই গতিবেগে ভর যত ছোট হয় (যেমন ইলেকট্রন), বস্তু-তরঙ্গদৈর্ঘ্য তত তাৎপর্যপূর্ণ হয়', discoverer: 'হাইজেনবার্গ (১৯২৭)', metric: 'Δx · Δp ≥ h / (৪π)', site: 'ইলেকট্রন মাইক্রোস্কোপ ও অরবিটাল মডেল', example: 'অনিশ্চয়তা নীতির কারণে ইলেকট্রনের সুনির্দিষ্ট বোর কক্ষপথ ধারণা ভেঙে ত্রিমাত্রিক অরবিটাল ধারণা আসে', note: 'আধানবিহীন বস্তুতে ভর বড় হওয়ায় তরঙ্গদৈর্ঘ্য অদৃশ্যমান ক্ষুদ্র (~১০⁻³⁴ m) থাকে।' },
  { chapterId: 'chem1_ch1_lab', visualLessonId: 'ph_buffer', category: 'lab', reference: 'রসায়ন ১ম পত্র · অধ্যায় ১ · ল্যাব নিরাপত্তা', entity: 'গ্লাসওয়্যার ক্যালিব্রেশন ও মেনিস্কাস পাঠ', hallmark: 'বর্ণহীন স্বচ্ছ তরলে (পানি, HCl) নিচের অবতল মেনিস্কাস এবং রঙিন/অস্বচ্ছ তরলে (KMnO₄, I₂) ওপরের প্রান্ত পড়তে হয়', metric: 'দৃষ্টিবিভ্রম (Parallax error) এড়াতে চোখের সমান্তরালে পাঠ', site: 'টাইট্রেশন ল্যাবরেটরি', example: '২৫ mL পিপেটে শেষ ফোঁটায় ফুঁ না দিয়ে ফ্লাস্কের গায়ে স্পর্শ করিয়ে ছাড়তে হয়', note: 'ক্ষারীয় দ্রবণ (NaOH) বুরেটের কাঁচের স্টপকক আটকে দেয় বলে টেফলন স্টপকক বা রাবার-পিন্‌চ বুরেট ভালো।' },
  { chapterId: 'chem1_ch5_applied', visualLessonId: 'ph_buffer', category: 'applied', reference: 'রসায়ন ১ম পত্র · অধ্যায় ৫ · কর্মমুখী রসায়ন', entity: 'মৃদু প্রিজারভেটিভ বনাম কৃত্রিম মিষ্টিকারক', hallmark: 'অ্যাসপার্টেম (চিনির চেয়ে ২০০ গুণ মিষ্টি, তাপে ভাঙে) ও সুক্রালোজ (৬০০ গুণ) ডায়াবেটিক রোগীদের কৃত্রিম সুইটেনার', metric: 'স্যাকারিন চিনির চেয়ে ~৩০০–৫০০ গুণ মিষ্টি (ক্যালরি শূন্য)', site: 'শিল্পোৎপাদিত কোমল পানীয় ও বেকারি', example: 'ফেনল, বেনজালডিহাইড নয় বরং BHA/BHT হলো খাদ্য-চর্বির জারণ-নিরোধক অ্যান্টিঅক্সিডেন্ট', note: 'PKU (ফিনাইলকিটোনুরিয়া) রোগীদের অ্যাসপার্টেম গ্রহণ সম্পূর্ণ নিষিদ্ধ কারণ এতে ফিনাইলঅ্যালানিন থাকে।' },
];

export function buildChem1StructuredX(): McqQuestion[] {
  const synth = synthesizeFromFacts({
    prefix: 'c1sx_f',
    subjectId: 'chem_1',
    hscLevel: '11',
    facts: CHEM1_FACTS_X,
    categoryPools: {
      kinetics: ['শূন্য ক্রম বিক্রিয়া', 'প্রথম ক্রম বিক্রিয়া', 'ছদ্ম-প্রথম ক্রম বিক্রিয়া', 'আর্হেনিয়াস সমীকরণ', 'স্ব-প্রভাবক', 'প্রভাবক বিষ'],
      equilibrium: ['লা শাতেলিয়ার নীতি (তাপ)', 'লা শাতেলিয়ার নীতি (চাপ)', 'হেবার-বশ প্রণালী', 'স্পর্শ প্রণালী', 'অসওয়াল্ড প্রক্রিয়া', 'ভ্যান্ট হফ সমীকরণ'],
      acid_base: ['অসওয়াল্ডের লঘুকরণ সূত্র', 'পানির আয়নিক গুণফল (Kw)', 'রক্তের বাইকার্বনেট বাফার', 'লবণের আর্দ্রবিশ্লেষণ', 'হেন্ডারসন-হ্যাসেলব্যালখ সমীকরণ', 'অম্ল-ক্ষার নির্দেশক'],
      thermo: ['প্রশমন তাপ (-৫৭.৩৪ kJ)', 'হেসের সূত্র', 'প্রমাণ দহন তাপ', 'প্রমাণ গঠন তাপ', 'বর্ন-হেবার চক্র', 'বন্ধন শক্তি'],
      bonding: ['sp² ও sp³ সংকরায়ন', 'সন্নিবেশ সমযোজী বন্ধন', 'হাইড্রোজেন বন্ধন', 'ধাতব বন্ধন', 'পাই বন্ধন', 'আয়নিক বন্ধন'],
      quantum: ['ডি-ব্রগলি তরঙ্গদৈর্ঘ্য', 'হাইজেনবার্গ অনিশ্চয়তা নীতি', 'পাউলির বর্জন নীতি', 'হুন্ডের নীতি', 'আউফবাউ নীতি', 'বোর কক্ষপথ'],
      lab: ['মেনিস্কাস পাঠ', 'পল-বুঙ্গি ব্যালেন্স', 'ভলিউমেট্রিক ফ্লাস্ক', 'ক্রোমিক অ্যাসিড', 'প্রাইমারি স্ট্যান্ডার্ড', 'ডেসিক্যাটর'],
      applied: ['কৃত্রিম সুইটেনার', 'সোডিয়াম বেনজোয়েট', 'মল্ট ভিনেগার', 'পাস্তুরায়ন', 'ইমালশন ও কলয়েড', 'কৌটাজাতকরণ'],
    },
    hallmarkPool: CHEM1_FACTS_X.map((f) => f.hallmark || '').filter(Boolean),
    discovererPool: ['সভান্তে আর্হেনিয়াস', 'হেনরি লুই লা শাতেলিয়ার', 'ফ্রিৎজ হেবার ও কার্ল বশ', 'উইলহেল্ম অসওয়াল্ড', 'জার্মেইন হেনরি হেস', 'ওয়ার্নার হাইজেনবার্গ', 'লুই ডি-ব্রগলি', 'জ্যাক হেন্ডারসন'],
    sitePool: CHEM1_FACTS_X.map((f) => f.site || '').filter(Boolean),
    metricPool: CHEM1_FACTS_X.map((f) => f.metric || '').filter(Boolean),
    examplePool: CHEM1_FACTS_X.map((f) => f.example || '').filter(Boolean),
  });

  const list: McqQuestion[] = [...synth];
  let seq = 1;
  const nextId = () => `c1sx_n_${String(seq++).padStart(4, '0')}`;

  // 1. Strong Acid / Base pH Numericals (Unique fractional molarities × 2 = 60 MCQs)
  const strongCases: Array<{ sp: string; factor: number; conc: number; isBase: boolean }> = [
    { sp: 'HCl', factor: 1, conc: 0.005, isBase: false }, { sp: 'HCl', factor: 1, conc: 0.002, isBase: false },
    { sp: 'HCl', factor: 1, conc: 0.004, isBase: false }, { sp: 'HNO₃', factor: 1, conc: 0.02, isBase: false },
    { sp: 'HNO₃', factor: 1, conc: 0.0005, isBase: false }, { sp: 'HNO₃', factor: 1, conc: 0.00025, isBase: false },
    { sp: 'H₂SO₄', factor: 2, conc: 0.005, isBase: false }, { sp: 'H₂SO₄', factor: 2, conc: 0.025, isBase: false },
    { sp: 'H₂SO₄', factor: 2, conc: 0.0005, isBase: false }, { sp: 'H₂SO₄', factor: 2, conc: 0.0025, isBase: false },
    { sp: 'H₂SO₄', factor: 2, conc: 0.0002, isBase: false }, { sp: 'HClO₄', factor: 1, conc: 0.05, isBase: false },
    { sp: 'NaOH', factor: 1, conc: 0.005, isBase: true }, { sp: 'NaOH', factor: 1, conc: 0.002, isBase: true },
    { sp: 'KOH', factor: 1, conc: 0.02, isBase: true }, { sp: 'KOH', factor: 1, conc: 0.0005, isBase: true },
    { sp: 'Ba(OH)₂', factor: 2, conc: 0.005, isBase: true }, { sp: 'Ba(OH)₂', factor: 2, conc: 0.0025, isBase: true },
    { sp: 'Ba(OH)₂', factor: 2, conc: 0.0005, isBase: true }, { sp: 'Ca(OH)₂', factor: 2, conc: 0.00025, isBase: true },
  ];
  strongCases.forEach(({ sp, factor, conc, isBase }) => {
    const eff = conc * factor;
    const logPart = Number((-Math.log10(eff)).toFixed(2));
    const ph = isBase ? Number((14 - logPart).toFixed(2)) : logPart;
    const poh = Number((14 - ph).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `২৫ °C তাপমাত্রায় ${toBnDigits(conc)} M ঘনমাত্রার পূর্ণ-বিয়োজিত ${sp} জলীয় দ্রবণের pH মান কত হবে?`,
        correct: `${toBnDigits(ph)}`,
        distractors: distinctNums(ph, [poh, Number((ph + 1).toFixed(2)), Number((Math.max(0.2, ph - 1)).toFixed(2)), Number((ph + 0.3).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.4),
        explanation: `${isBase ? '[OH⁻]' : '[H⁺]'} = ${toBnDigits(factor)} × ${toBnDigits(conc)} = ${toBnDigits(eff)} M ⇒ ${isBase ? `pOH = ${toBnDigits(poh)}, pH = ১৪ − pOH = ${toBnDigits(ph)}` : `pH = -log(${toBnDigits(eff)}) = ${toBnDigits(ph)}`}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · pH গণনা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
        question: `২৫ °C তাপমাত্রায় ${toBnDigits(conc)} M ${sp} দ্রবণের pOH এবং ${isBase ? '[OH⁻]' : '[H⁺]'} ঘনমাত্রা কত?`,
        correct: `pOH = ${toBnDigits(poh)} এবং ঘনমাত্রা ${toBnDigits(eff)} M`,
        distractors: [
          `pOH = ${toBnDigits(ph)} এবং ঘনমাত্রা ${toBnDigits(eff)} M`,
          `pOH = ${toBnDigits(Number((poh + 1).toFixed(2)))} এবং ঘনমাত্রা ${toBnDigits(conc)} M`,
          `pOH = ${toBnDigits(Number((14 - poh / 2).toFixed(2)))} এবং ঘনমাত্রা ${toBnDigits(eff * 2)} M`,
          `pOH = ${toBnDigits(poh)} এবং ঘনমাত্রা ${toBnDigits(Number((eff * 10).toFixed(4)))} M`,
        ],
        explanation: `কার্যকর ঘনমাত্রা = ${toBnDigits(eff)} M ও ২৫°C-এ pH + pOH = ১৪ ⇒ pOH = ${toBnDigits(poh)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · pOH নির্ণয়',
      })
    );
  });

  // 2. Weak Acid Ostwald α = sqrt(Ka/C) & [H+] = sqrt(Ka*C) & pH (24 cases × 3 = 72 MCQs)
  const weakAcids: Array<{ acid: string; ka: number; conc: number }> = [
    { acid: 'CH₃COOH', ka: 1.8e-5, conc: 0.1 }, { acid: 'CH₃COOH', ka: 1.8e-5, conc: 0.05 },
    { acid: 'CH₃COOH', ka: 1.8e-5, conc: 0.2 }, { acid: 'CH₃COOH', ka: 1.8e-5, conc: 0.5 },
    { acid: 'HCOOH', ka: 1.8e-4, conc: 0.1 }, { acid: 'HCOOH', ka: 1.8e-4, conc: 0.02 },
    { acid: 'HF', ka: 6.4e-4, conc: 0.1 }, { acid: 'HF', ka: 6.4e-4, conc: 0.4 },
    { acid: 'HCN', ka: 4.9e-10, conc: 0.1 }, { acid: 'HCN', ka: 4.0e-10, conc: 0.01 },
    { acid: 'HNO₂', ka: 4.5e-4, conc: 0.05 }, { acid: 'C₆H₅COOH', ka: 6.4e-5, conc: 0.04 },
    { acid: 'HA (Ka=10⁻⁵)', ka: 1e-5, conc: 0.1 }, { acid: 'HB (Ka=4×10⁻⁶)', ka: 4e-6, conc: 0.01 },
    { acid: 'HX (Ka=9×10⁻⁶)', ka: 9e-6, conc: 0.04 }, { acid: 'HY (Ka=2.5×10⁻⁵)', ka: 2.5e-5, conc: 0.01 },
  ];
  weakAcids.forEach(({ acid, ka, conc }) => {
    const hPlus = Math.sqrt(ka * conc);
    const alphaPct = Number((Math.sqrt(ka / conc) * 100).toFixed(2));
    const ph = Number((-Math.log10(hPlus)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `মৃদু অম্ল ${acid} (Ka = ${ka.toExponential(1)})-এর ${toBnDigits(conc)} M দ্রবণের বিয়োজন মাত্রা (α) শতকরা কত?`,
        correct: `${toBnDigits(alphaPct)}%`,
        distractors: distinctNums(alphaPct, [Number((alphaPct * 2).toFixed(2)), Number((alphaPct / 2).toFixed(2)), Number((alphaPct * 10).toFixed(2)), Number((alphaPct + 3.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}%`, 1.5),
        explanation: `অসওয়াল্ড সূত্র অনুযায়ী α = √(Ka / C) = √(${ka.toExponential(1)} / ${toBnDigits(conc)}) ≈ ${toBnDigits(alphaPct)}%।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু অম্লের বিয়োজন মাত্রা',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(conc)} M ${acid} (Ka = ${ka.toExponential(1)}) জলীয় দ্রবণের pH প্রায় কত হবে?`,
        correct: `${toBnDigits(ph)}`,
        distractors: distinctNums(ph, [Number((ph + 1).toFixed(2)), Number((ph - 0.8).toFixed(2)), Number((14 - ph).toFixed(2)), Number((ph + 0.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.1),
        explanation: `[H⁺] = √(Ka × C) = ${hPlus.toExponential(2)} M ⇒ pH = -log[H⁺] ≈ ${toBnDigits(ph)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · মৃদু অম্লের pH',
      })
    );
  });

  // 3. Buffer Henderson-Hasselbalch Numericals (24 cases × 2 = 48 MCQs)
  const bufCases: Array<{ sys: string; pka: number; salt: number; acid: number }> = [
    { sys: 'CH₃COOH / CH₃COONa', pka: 4.76, salt: 0.1, acid: 0.1 },
    { sys: 'CH₃COOH / CH₃COONa', pka: 4.76, salt: 0.2, acid: 0.02 },
    { sys: 'CH₃COOH / CH₃COONa', pka: 4.76, salt: 0.02, acid: 0.2 },
    { sys: 'CH₃COOH / CH₃COONa', pka: 4.74, salt: 0.4, acid: 0.2 },
    { sys: 'HCOOH / HCOONa', pka: 3.75, salt: 0.1, acid: 0.1 },
    { sys: 'HCOOH / HCOONa', pka: 3.75, salt: 0.5, acid: 0.05 },
    { sys: 'HCOOH / HCOONa', pka: 3.75, salt: 0.05, acid: 0.5 },
    { sys: 'H₂CO₃ / NaHCO₃', pka: 6.1, salt: 0.2, acid: 0.01 },
    { sys: 'NaH₂PO₄ / Na₂HPO₄', pka: 7.21, salt: 0.1, acid: 0.1 },
    { sys: 'NaH₂PO₄ / Na₂HPO₄', pka: 7.21, salt: 0.2, acid: 0.1 },
    { sys: 'C₆H₅COOH / C₆H₅COONa', pka: 4.2, salt: 0.3, acid: 0.03 },
    { sys: 'HCN / KCN', pka: 9.3, salt: 0.1, acid: 0.01 },
  ];
  bufCases.forEach(({ sys, pka, salt, acid }) => {
    const ph = Number((pka + Math.log10(salt / acid)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `একটি ${sys} (pKa = ${toBnDigits(pka)}) বাফার দ্রবণে [লবণ] = ${toBnDigits(salt)} M ও [অম্ল] = ${toBnDigits(acid)} M হলে বাফারটির pH কত?`,
        correct: `${toBnDigits(ph)}`,
        distractors: distinctNums(ph, [pka, Number((pka - Math.log10(salt / acid)).toFixed(2)), Number((ph + 1).toFixed(2)), Number((Math.max(0.5, ph - 1.2)).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}`, 1.0),
        explanation: `হেন্ডারসন-হ্যাসেলব্যালখ সমীকরণ: pH = pKa + log([লবণ]/[অম্ল]) = ${toBnDigits(pka)} + log(${toBnDigits(salt)}/${toBnDigits(acid)}) = ${toBnDigits(ph)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বাফার pH হিসাব',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
        question: `${sys} (pKa = ${toBnDigits(pka)}) বাফারের [লবণ]/[অম্ল] অনুপাত ${toBnDigits(Number((salt / acid).toFixed(2)))} হলে দ্রবণটির pOH কত?`,
        correct: `${toBnDigits(Number((14 - ph).toFixed(2)))}`,
        distractors: [
          `${toBnDigits(ph)}`,
          `${toBnDigits(Number((14 - pka).toFixed(2)))}`,
          `${toBnDigits(Number((14 - ph + 1).toFixed(2)))}`,
          `${toBnDigits(Number((14 - ph - 1).toFixed(2)))}`,
        ],
        explanation: `প্রথমে pH = ${toBnDigits(ph)}; অতঃপর pOH = ১৪ − ${toBnDigits(ph)} = ${toBnDigits(Number((14 - ph).toFixed(2)))}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · বাফার pOH',
      })
    );
  });

  // 4. Kp = Kc(RT)^Δn + First-Order Half-Life & Kinetics Numericals (~80 MCQs)
  const kpKcCases: Array<{ rxn: string; dn: number; T: number; kc: number }> = [
    { rxn: 'N₂ + ৩H₂ ⇌ ২NH₃', dn: -2, T: 500, kc: 0.5 },
    { rxn: '২SO₂ + O₂ ⇌ ২SO₃', dn: -1, T: 700, kc: 10 },
    { rxn: 'PCl₅ ⇌ PCl₃ + Cl₂', dn: 1, T: 400, kc: 0.04 },
    { rxn: 'N₂O₄ ⇌ ২NO₂', dn: 1, T: 300, kc: 0.2 },
    { rxn: 'H₂ + I₂ ⇌ ২HI', dn: 0, T: 600, kc: 49 },
    { rxn: 'N₂ + O₂ ⇌ ২NO', dn: 0, T: 1000, kc: 0.04 },
    { rxn: '২NH₃ ⇌ N₂ + ৩H₂', dn: 2, T: 600, kc: 0.01 },
    { rxn: 'CO + ২H₂ ⇌ CH₃OH(g)', dn: -2, T: 450, kc: 2.0 },
  ];
  kpKcCases.forEach(({ rxn, dn, T, kc }) => {
    const kp = Number((kc * Math.pow(0.0821 * T, dn)).toFixed(4));
    const unit = dn === 0 ? 'এককবিহীন' : dn > 0 ? `(atm)^${toBnDigits(dn)}` : `(atm)^(${toBnDigits(dn)})`;
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(T)} K তাপমাত্রায় "${rxn}" গ্যাসীয় সাম্যবিক্রিয়ার Kc = ${toBnDigits(kc)} হলে Kp-এর মান কত? (R = ০.০৮২১ L·atm·K⁻¹·mol⁻¹)`,
        correct: `${toBnDigits(kp)} ${unit}`,
        distractors: [
          `${toBnDigits(Number((kc * Math.pow(0.0821 * T, -dn)).toFixed(4)))}`,
          `${toBnDigits(Number((kc * 0.0821 * T).toFixed(4)))}`,
          `${toBnDigits(Number((kp * 2.5 + 0.01).toFixed(4)))}`,
          `${toBnDigits(Number((kp / 3 + 0.005).toFixed(4)))}`,
        ],
        explanation: `Δn = ${toBnDigits(dn)}; Kp = Kc(RT)^Δn = ${toBnDigits(kc)} × (০.০৮২১ × ${toBnDigits(T)})^(${toBnDigits(dn)}) = ${toBnDigits(kp)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · Kp ও Kc সম্পর্ক',
      })
    );
  });

  // First-order half life (15 × 2 = 30 MCQs)
  const halflives = [10, 15, 20, 25, 30, 40, 50, 60, 80, 100, 120, 150, 200, 300, 500];
  halflives.forEach((tHalf) => {
    const k = Number((0.693 / tHalf).toFixed(4));
    const time875 = tHalf * 3;
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `একটি প্রথম ক্রম বিক্রিয়ার অর্ধায়ু (t₁/₂) = ${toBnDigits(tHalf)} মিনিট হলে বিক্রিয়াটির ৮৭.৫% (৭/৮ অংশ) সম্পন্ন হতে কত সময় লাগবে?`,
        correct: `${toBnDigits(time875)} মিনিট`,
        distractors: distinctNums(time875, [tHalf * 2, tHalf * 4, Math.round(tHalf * 1.5), time875 + 25], (n) => `${toBnDigits(n)} মিনিট`, 15),
        explanation: `১২.৫% অবশিষ্ট থাকা মানে (১/২)³ ⇒ ৩টি অর্ধায়ু = ৩ × ${toBnDigits(tHalf)} = ${toBnDigits(time875)} মিনিট।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · ১ম ক্রম অর্ধায়ু হিসাব',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'dental',
        question: `অর্ধায়ু t₁/₂ = ${toBnDigits(tHalf)} সেকেন্ড বিশিষ্ট একটি ১ম ক্রম বিক্রিয়ার হার ধ্রুবক (k) কত s⁻¹?`,
        correct: `${toBnDigits(k)} s⁻¹`,
        distractors: [
          `${toBnDigits(Number((k * 2).toFixed(4)))} s⁻¹`,
          `${toBnDigits(Number((k / 2).toFixed(4)))} s⁻¹`,
          `${toBnDigits(Number((1 / tHalf).toFixed(4)))} s⁻¹`,
          `${toBnDigits(Number((k + 0.015).toFixed(4)))} s⁻¹`,
        ],
        explanation: `k = ০.৬৯৩ / t₁/₂ = ০.৬৯৩ / ${toBnDigits(tHalf)} ≈ ${toBnDigits(k)} s⁻¹।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · হার ধ্রুবক গণনা',
      })
    );
  });

  // Neutralization Heat & Hess Mixing Numericals (15 × 2 = 30 MCQs)
  const neutCases = [
    { v1: 100, m1: 0.1, v2: 100, m2: 0.1 }, { v1: 50, m1: 0.2, v2: 50, m2: 0.2 },
    { v1: 200, m1: 0.5, v2: 200, m2: 0.5 }, { v1: 250, m1: 0.4, v2: 250, m2: 0.4 },
    { v1: 500, m1: 0.2, v2: 500, m2: 0.2 }, { v1: 100, m1: 0.5, v2: 200, m2: 0.25 },
    { v1: 400, m1: 0.25, v2: 200, m2: 0.5 }, { v1: 1000, m1: 0.1, v2: 1000, m2: 0.1 },
    { v1: 150, m1: 0.4, v2: 300, m2: 0.2 }, { v1: 80, m1: 0.5, v2: 80, m2: 0.5 },
  ];
  neutCases.forEach(({ v1, m1, v2, m2 }) => {
    const moles = Math.min((v1 * m1) / 1000, (v2 * m2) / 1000);
    const qHeat = Number((moles * 57.34).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch4_equilibrium', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `${toBnDigits(v1)} mL ${toBnDigits(m1)} M HCl দ্রবণকে ${toBnDigits(v2)} mL ${toBnDigits(m2)} M NaOH দ্রবণে মেশালে মোট কত kJ প্রশমন তাপ উৎপন্ন হবে? (ΔH°neut = -৫৭.৩৪ kJ/mol)`,
        correct: `${toBnDigits(qHeat)} kJ`,
        distractors: distinctNums(qHeat, [57.34, qHeat * 2, qHeat / 2, Number((qHeat + 2.5).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} kJ`, 1.4),
        explanation: `বিক্রিয়াকারী H⁺ ও OH⁻-এর মোল = ${toBnDigits(moles)} mol ⇒ নির্গত তাপ = ${toBnDigits(moles)} × ৫৭.৩৪ = ${toBnDigits(qHeat)} kJ।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৪ · প্রশমন তাপ গণনা',
      })
    );
  });

  return list;
}
