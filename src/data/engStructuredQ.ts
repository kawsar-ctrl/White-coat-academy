import { McqQuestion } from '../types/learning';
import { buildMcq } from './bioQuestionHelpers';

function pickPool(pool: string[], exclude: string, seed: number): string[] {
  const out: string[] = [];
  const normEx = exclude.trim().toLowerCase();
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length];
    if (cand.trim().toLowerCase() !== normEx && !out.some((x) => x.toLowerCase() === cand.toLowerCase())) {
      out.push(cand);
    }
  }
  return out;
}

interface VocabEntryQ {
  word: string;
  bn: string;
  syn: string;
  ant: string;
}

const VOCAB_150_Q: VocabEntryQ[] = [
  { word: 'Aberration', bn: 'বিচ্যুতি / অস্বাভাবিকতা', syn: 'Anomaly', ant: 'Normality' },
  { word: 'Abstain', bn: 'বিরত থাকা', syn: 'Refrain', ant: 'Indulge' },
  { word: 'Abundant', bn: 'প্রচুর / প্রাচুর্যপূর্ণ', syn: 'Plentiful', ant: 'Scarce' },
  { word: 'Acerbic', bn: 'তীব্র / কটু (বাক্য বা স্বাদ)', syn: 'Caustic', ant: 'Mild' },
  { word: 'Acrimonious', bn: 'তিক্ত ও বিদ্বেষপূর্ণ', syn: 'Bitter', ant: 'Amicable' },
  { word: 'Acumen', bn: 'তীক্ষ্ণ বুদ্ধি ও দূরদর্শিতা', syn: 'Astuteness', ant: 'Ignorance' },
  { word: 'Acute', bn: 'তীব্র / আকস্মিক (রোগ)', syn: 'Severe', ant: 'Mild' },
  { word: 'Adroit', bn: 'দক্ষ ও চতুর', syn: 'Dexterous', ant: 'Clumsy' },
  { word: 'Adulation', bn: 'অতিরিক্ত তোষামোদ', syn: 'Flattery', ant: 'Criticism' },
  { word: 'Adversity', bn: 'দুর্দশা / প্রতিকূলতা', syn: 'Hardship', ant: 'Prosperity' },
  { word: 'Affluent', bn: 'সমৃদ্ধশালী / ধনী', syn: 'Wealthy', ant: 'Impoverished' },
  { word: 'Alacrity', bn: 'উৎসাহপূর্ণ তৎপরতা', syn: 'Eagerness', ant: 'Apathy' },
  { word: 'Alleviate', bn: 'উপশম বা লাঘব করা (ব্যথা)', syn: 'Mitigate', ant: 'Aggravate' },
  { word: 'Altruistic', bn: 'পরার্থপর / নিঃস্বার্থ', syn: 'Benevolent', ant: 'Selfish' },
  { word: 'Ambiguous', bn: 'দ্ব্যর্থবোধক / অস্পষ্ট', syn: 'Equivocal', ant: 'Explicit' },
  { word: 'Ambivalent', bn: 'দ্বিধাগ্রস্ত / পরস্পরবিরোধী অনুভূতিযুক্ত', syn: 'Uncertain', ant: 'Decisive' },
  { word: 'Ameliorate', bn: 'অবস্থার উন্নতি সাধন করা', syn: 'Improve', ant: 'Worsen' },
  { word: 'Amicable', bn: 'বন্ধুত্বপূর্ণ / সৌহার্দ্যপূর্ণ', syn: 'Cordial', ant: 'Hostile' },
  { word: 'Anachronism', bn: 'কালানৌচিত্য / যুগবিরোধী বিষয়', syn: 'Misplacement', ant: 'Modernity' },
  { word: 'Analogous', bn: 'সাদৃশ্যপূর্ণ / অনুরূপ', syn: 'Comparable', ant: 'Dissimilar' },
  { word: 'Animosity', bn: 'তীব্র শত্রুতা বা বিদ্বেষ', syn: 'Hostility', ant: 'Goodwill' },
  { word: 'Anomalous', bn: 'ব্যতিক্রমী / অনিয়মিত', syn: 'Irregular', ant: 'Typical' },
  { word: 'Antipathy', bn: 'গভীর ঘৃণা বা অনীহা', syn: 'Aversion', ant: 'Affinity' },
  { word: 'Apathy', bn: 'উদাসীনতা / অনীহা', syn: 'Indifference', ant: 'Enthusiasm' },
  { word: 'Appease', bn: 'শান্ত করা / প্রশমিত করা', syn: 'Pacify', ant: 'Provoke' },
  { word: 'Apprehensive', bn: 'শঙ্কিত / উদ্বিগ্ন', syn: 'Anxious', ant: 'Confident' },
  { word: 'Arduous', bn: 'কঠোর শ্রমসাধ্য / দুষ্কর', syn: 'Strenuous', ant: 'Effortless' },
  { word: 'Articulate', bn: 'স্পষ্টভাষী / প্রাঞ্জল', syn: 'Eloquent', ant: 'Incoherent' },
  { word: 'Ascetic', bn: 'কঠোর সংযমী / তপস্বী', syn: 'Austere', ant: 'Hedonistic' },
  { word: 'Assiduous', bn: 'অধ্যবসায়ী ও পরিশ্রমী', syn: 'Diligent', ant: 'Negligent' },
  { word: 'Assuage', bn: 'প্রশমিত করা (কষ্ট বা ভয়)', syn: 'Soothe', ant: 'Exacerbate' },
  { word: 'Astute', bn: 'সূক্ষ্মদর্শী ও চতুর', syn: 'Shrewd', ant: 'Naive' },
  { word: 'Attenuate', bn: 'দুর্বল বা লঘু করা (ভাইরাসের তীব্রতা)', syn: 'Weaken', ant: 'Intensify' },
  { word: 'Audacious', bn: 'অত্যন্ত সাহসী / দুঃসাহসিক', syn: 'Daring', ant: 'Timid' },
  { word: 'Augment', bn: 'বৃদ্ধি বা সম্প্রসারণ করা', syn: 'Increase', ant: 'Diminish' },
  { word: 'Auspicious', bn: 'শুভ / মঙ্গলজনক', syn: 'Propitious', ant: 'Ominous' },
  { word: 'Austere', bn: 'নিরলংকার ও কঠোর সংযমী', syn: 'Severe', ant: 'Lavish' },
  { word: 'Avarice', bn: 'অর্থলোভ / লালসা', syn: 'Greed', ant: 'Generosity' },
  { word: 'Aversion', bn: 'তীব্র বিমুখতা বা অনীহা', syn: 'Repugnance', ant: 'Fondness' },
  { word: 'Banal', bn: 'গতানুগতিক / নীরস ও তুচ্ছ', syn: 'Trite', ant: 'Original' },
  { word: 'Belittle', bn: 'তুচ্ছতাচ্ছিল্য বা খাটো করা', syn: 'Disparage', ant: 'Extol' },
  { word: 'Belligerent', bn: 'যুদ্ধংদেহী / কলহপ্রিয়', syn: 'Pugnacious', ant: 'Peaceful' },
  { word: 'Benevolent', bn: 'দয়ালু ও পরোপকারী', syn: 'Compassionate', ant: 'Malevolent' },
  { word: 'Benign', bn: 'নিরীহ / অক্ষতিকর (যেমন টিউমার)', syn: 'Harmless', ant: 'Malignant' },
  { word: 'Blatant', bn: 'নির্লজ্জভাবে সুস্পষ্ট', syn: 'Flagrant', ant: 'Subtle' },
  { word: 'Bolster', bn: 'সমর্থন বা শক্তিশালী করা', syn: 'Reinforce', ant: 'Undermine' },
  { word: 'Brevity', bn: 'সংক্ষিপ্ততা / স্বল্পায়ু', syn: 'Conciseness', ant: 'Verbosity' },
  { word: 'Cacophony', bn: 'কর্কশ শ্রুতিকটু শব্দ', syn: 'Discord', ant: 'Harmony' },
  { word: 'Cajole', bn: 'মিষ্টি কথায় পটানো বা প্ররোচিত করা', syn: 'Coax', ant: 'Coerce' },
  { word: 'Candid', bn: 'অকপট ও স্পষ্টবাদী', syn: 'Frank', ant: 'Deceptive' },
  { word: 'Capricious', bn: 'খামখেয়ালি / ক্ষণে ক্ষণে পরিবর্তনশীল', syn: 'Whimsical', ant: 'Steadfast' },
  { word: 'Castigate', bn: 'কঠোর তিরস্কার বা শাস্তি দেওয়া', syn: 'Rebuke', ant: 'Praise' },
  { word: 'Catalyst', bn: 'প্রভাবক / পরিবর্তন ত্বরান্বিতকারী', syn: 'Stimulus', ant: 'Inhibitor' },
  { word: 'Caustic', bn: 'ক্ষারকীয় দহনকারী / বিদ্রূপাত্মক', syn: 'Sarcastic', ant: 'Soothing' },
  { word: 'Censure', bn: 'কঠোর সমালোচনা বা নিন্দা করা', syn: 'Condemn', ant: 'Commend' },
  { word: 'Chicanery', bn: 'প্রতারণা / ছলচাতুরী', syn: 'Deception', ant: 'Honesty' },
  { word: 'Chronic', bn: 'দীর্ঘস্থায়ী (রোগ বা অভ্যাস)', syn: 'Persistent', ant: 'Transient' },
  { word: 'Circumspect', bn: 'সতর্ক ও বিচক্ষণ', syn: 'Prudent', ant: 'Reckless' },
  { word: 'Clemency', bn: 'ক্ষমাশীলতা / দয়া', syn: 'Mercy', ant: 'Cruelty' },
  { word: 'Coalesce', bn: 'একত্রিত হয়ে মিশে যাওয়া', syn: 'Merge', ant: 'Disperse' },
  { word: 'Cogent', bn: 'জোরালো ও যুক্তিসংগত', syn: 'Convincing', ant: 'Unconvincing' },
  { word: 'Coherent', bn: 'সুসংগত ও সুস্পষ্ট', syn: 'Logical', ant: 'Muddled' },
  { word: 'Complacent', bn: 'আত্মতুষ্ট (ঝুঁকি সম্পর্কে অসচেতন)', syn: 'Smug', ant: 'Vigilant' },
  { word: 'Compliant', bn: 'বাধ্য / নিয়মানুবর্তী', syn: 'Obedient', ant: 'Defiant' },
  { word: 'Concise', bn: 'সংক্ষিপ্ত অথচ অর্থবহ', syn: 'Succinct', ant: 'Wordy' },
  { word: 'Condone', bn: 'উপেক্ষা করে ক্ষমা বা প্রশ্রয় দেওয়া', syn: 'Overlook', ant: 'Penalize' },
  { word: 'Confound', bn: 'বিভ্রান্ত বা হতবুদ্ধি করা', syn: 'Perplex', ant: 'Clarify' },
  { word: 'Congenital', bn: 'জন্মগত (বৈশিষ্ট্য বা ত্রুটি)', syn: 'Inborn', ant: 'Acquired' },
  { word: 'Conjecture', bn: 'অনুমান বা কল্পনা', syn: 'Speculation', ant: 'Certainty' },
  { word: 'Conscientious', bn: 'বিবেকবুদ্ধিসম্পন্ন ও কর্তব্যপরায়ণ', syn: 'Meticulous', ant: 'Careless' },
  { word: 'Consensus', bn: 'সর্বসম্মত ঐকমত্য', syn: 'Agreement', ant: 'Disagreement' },
  { word: 'Contagious', bn: 'ছোঁয়াচে / সংক্রামক', syn: 'Infectious', ant: 'Noncommunicable' },
  { word: 'Contrite', bn: 'অনুতপ্ত ও মর্মাহত', syn: 'Remorseful', ant: 'Unrepentant' },
  { word: 'Convalescence', bn: 'রোগমুক্তির পর আরোগ্যলাভ কাল', syn: 'Recuperation', ant: 'Deterioration' },
  { word: 'Copious', bn: 'বিপুল / অজস্র', syn: 'Abundant', ant: 'Meager' },
  { word: 'Corroborate', bn: 'তথ্য বা সাক্ষ্য দিয়ে সমর্থন করা', syn: 'Substantiate', ant: 'Refute' },
  { word: 'Credulous', bn: 'সহজে বিশ্বাসপ্রবণ / সরলমনা', syn: 'Gullible', ant: 'Skeptical' },
  { word: 'Cryptic', bn: 'গুপ্ত / রহস্যময়', syn: 'Enigmatic', ant: 'Obvious' },
  { word: 'Cursory', bn: 'ভাসা-ভাসা / তাড়াহুড়ো করে করা', syn: 'Superficial', ant: 'Thorough' },
  { word: 'Curtail', bn: 'সংক্ষিপ্ত বা হ্রাস করা', syn: 'Reduce', ant: 'Extend' },
  { word: 'Dauntless', bn: 'নির্ভীক / অকুতোভয়', syn: 'Fearless', ant: 'Cowardly' },
  { word: 'Debilitate', bn: 'দুর্বল ও শক্তিহীন করা', syn: 'Enfeeble', ant: 'Invigorate' },
  { word: 'Decorum', bn: 'শালীনতা ও শিষ্টাচার', syn: 'Propriety', ant: 'Indecency' },
  { word: 'Deference', bn: 'বিনীত শ্রদ্ধা বা বশ্যতা', syn: 'Respect', ant: 'Disrespect' },
  { word: 'Deleterious', bn: 'ক্ষতিকর / স্বাস্থ্যের জন্য হানিকর', syn: 'Harmful', ant: 'Beneficial' },
  { word: 'Delineate', bn: 'সুস্পষ্টভাবে চিত্রিত বা বর্ণনা করা', syn: 'Depict', ant: 'Obscure' },
  { word: 'Demur', bn: 'আপত্তি বা দ্বিধা প্রকাশ করা', syn: 'Object', ant: 'Consent' },
  { word: 'Denounce', bn: 'প্রকাশ্যে নিন্দা বা অভিযোগ করা', syn: 'Condemn', ant: 'Endorse' },
  { word: 'Deplete', bn: 'নিঃশেষ বা কমিয়ে ফেলা', syn: 'Exhaust', ant: 'Replenish' },
  { word: 'Deride', bn: 'উপহাস বা বিদ্রূপ করা', syn: 'Ridicule', ant: 'Admire' },
  { word: 'Despondent', bn: 'নিরাশ ও বিষণ্ণ', syn: 'Dejected', ant: 'Elated' },
  { word: 'Destitute', bn: 'নিঃস্ব ও দরিদ্র', syn: 'Impoverished', ant: 'Affluent' },
  { word: 'Deteriorate', bn: 'অবনতি ঘটা (স্বাস্থ্য বা অবস্থা)', syn: 'Decline', ant: 'Improve' },
  { word: 'Dexterous', bn: 'হাত ও কাজে অত্যন্ত পটু', syn: 'Skillful', ant: 'Inept' },
  { word: 'Diaphanous', bn: 'অত্যন্ত স্বচ্ছ ও সূক্ষ্ম (পর্দা)', syn: 'Translucent', ant: 'Opaque' },
  { word: 'Dichotomy', bn: 'দ্বিবিভাজন বা দুই বিপরীত ভাগ', syn: 'Division', ant: 'Unity' },
  { word: 'Diffident', bn: 'লাজুক ও আত্মবিশ্বাসহীন', syn: 'Shy', ant: 'Bold' },
  { word: 'Diligent', bn: 'কঠোর পরিশ্রমী ও যত্নবান', syn: 'Industrious', ant: 'Indolent' },
  { word: 'Diminutive', bn: 'অতি ক্ষুদ্রাকার', syn: 'Tiny', ant: 'Colossal' },
  { word: 'Discern', bn: 'সূক্ষ্মভাবে উপলব্ধি বা পৃথক করা', syn: 'Perceive', ant: 'Overlook' },
  { word: 'Discrepancy', bn: 'অসংগতি বা গরমিল', syn: 'Inconsistency', ant: 'Consistency' },
  { word: 'Disseminate', bn: 'বিস্তৃতভাবে ছড়িয়ে দেওয়া (জ্ঞান/রোগ)', syn: 'Propagate', ant: 'Suppress' },
  { word: 'Dissonance', bn: 'বেসুরো ভাব বা মতভেদ', syn: 'Discord', ant: 'Concord' },
  { word: 'Divergent', bn: 'বিভিন্ন দিকে বিচ্যুত বা ভিন্নমুখী', syn: 'Differing', ant: 'Convergent' },
  { word: 'Docile', bn: 'বাধ্য ও সহজে শিক্ষণীয়', syn: 'Submissive', ant: 'Stubborn' },
  { word: 'Dogmatic', bn: 'গোঁড়া ও বিনা যুক্তিতে অনড়', syn: 'Opinionated', ant: 'Open-minded' },
  { word: 'Dormant', bn: 'সুপ্ত / নিষ্ক্রিয় অবস্থায় থাকা', syn: 'Inactive', ant: 'Active' },
  { word: 'Dubious', bn: 'সন্দেহজনক / অনিশ্চিত', syn: 'Doubtful', ant: 'Indisputable' },
  { word: 'Ebullient', bn: 'উচ্ছ্বসিত ও প্রাণবন্ত', syn: 'Exuberant', ant: 'Subdued' },
  { word: 'Eclectic', bn: 'বহু উৎস থেকে নির্বাচিত', syn: 'Diverse', ant: 'Narrow' },
  { word: 'Efficacy', bn: 'কার্যকারিতা (ওষুধ বা চিকিৎসার)', syn: 'Effectiveness', ant: 'Futility' },
  { word: 'Egregious', bn: 'ভয়াবহ বা চরম মাত্রার খারাপ', syn: 'Atrocious', ant: 'Exemplary' },
  { word: 'Elated', bn: 'অত্যন্ত আনন্দিত ও উৎফুল্ল', syn: 'Jubilant', ant: 'Melancholy' },
  { word: 'Elucidate', bn: 'স্পষ্টভাবে ব্যাখ্যা করা', syn: 'Clarify', ant: 'Obfuscate' },
  { word: 'Emaciated', bn: 'অত্যন্ত কৃশ ও রোগা', syn: 'Gaunt', ant: 'Plump' },
  { word: 'Emulate', bn: 'আদর্শ ধরে অনুকরণ বা সমকক্ষ হওয়ার চেষ্টা করা', syn: 'Imitate', ant: 'Neglect' },
  { word: 'Endemic', bn: 'নির্দিষ্ট অঞ্চল বা গোষ্ঠীতে সীমাবদ্ধ (রোগ)', syn: 'Indigenous', ant: 'Pandemic' },
  { word: 'Enervate', bn: 'তেজ বা শক্তি নিঃশেষ করা', syn: 'Exhaust', ant: 'Energize' },
  { word: 'Enigma', bn: 'ধাঁধা / দুর্বোধ্য রহস্য', syn: 'Mystery', ant: 'Clarity' },
  { word: 'Ephemeral', bn: 'ক্ষণস্থায়ী / স্বল্পায়ু', syn: 'Transient', ant: 'Perpetual' },
  { word: 'Equanimity', bn: 'সংকটে ধৈর্য ও মানসিক স্থিরতা', syn: 'Composure', ant: 'Agitation' },
  { word: 'Equivocal', bn: 'দ্ব্যর্থক / অস্পষ্ট', syn: 'Ambiguous', ant: 'Clear' },
  { word: 'Eradicate', bn: 'সমূলে নির্মূল করা (রোগ)', syn: 'Exterminate', ant: 'Foster' },
  { word: 'Erratic', bn: 'অনিয়মিত ও খামখেয়ালি', syn: 'Unpredictable', ant: 'Steady' },
  { word: 'Erudite', bn: 'গভীর পাণ্ডিত্যপূর্ণ', syn: 'Scholarly', ant: 'Uneducated' },
  { word: 'Esoteric', bn: 'শুধুমাত্র বিশেষজ্ঞদের বোধগম্য / গূঢ়', syn: 'Arcane', ant: 'Commonplace' },
  { word: 'Euphoria', bn: 'প্রবল আনন্দের অনুভূতি', syn: 'Bliss', ant: 'Despair' },
  { word: 'Exacerbate', bn: 'রোগ বা সমস্যা আরও বাড়িয়ে তোলা', syn: 'Aggravate', ant: 'Alleviate' },
  { word: 'Exonerate', bn: 'অভিযোগ থেকে সম্পূর্ণ দায়মুক্ত করা', syn: 'Absolve', ant: 'Incriminate' },
  { word: 'Expedite', bn: 'কাজ বা প্রক্রিয়া ত্বরান্বিত করা', syn: 'Accelerate', ant: 'Delay' },
  { word: 'Explicit', bn: 'সুস্পষ্ট ও দ্বিধাহীন', syn: 'Clear', ant: 'Vague' },
  { word: 'Extol', bn: 'উচ্চকণ্ঠে প্রশংসা করা', syn: 'Laud', ant: 'Disparage' },
  { word: 'Extraneous', bn: 'অপ্রাসঙ্গিক / বহিরাগত', syn: 'Irrelevant', ant: 'Essential' },
  { word: 'Facetious', bn: 'রসিক বা হালকা হাস্যকর (অসময়ে)', syn: 'Flippant', ant: 'Solemn' },
  { word: 'Fallacious', bn: 'ভ্রান্ত ও যুক্তিহীন', syn: 'Erroneous', ant: 'Valid' },
  { word: 'Fastidious', bn: 'খুঁতখুঁতে ও অতি যত্নশীল', syn: 'Meticulous', ant: 'Sloppy' },
  { word: 'Feasible', bn: 'বাস্তবায়নযোগ্য / সম্ভবপর', syn: 'Viable', ant: 'Impracticable' },
  { word: 'Fervid', bn: 'প্রবল আবেগ ও উৎসাহপূর্ণ', syn: 'Ardent', ant: 'Apathetic' },
  { word: 'Fluctuate', bn: 'ওঠানামা করা (জ্বর বা হার)', syn: 'Oscillate', ant: 'Stabilize' },
  { word: 'Fortuitous', bn: 'দৈবক্রমে বা আকস্মিকভাবে ঘটা', syn: 'Accidental', ant: 'Intentional' },
  { word: 'Frugal', bn: 'মিতব্যয়ী ও সংযত', syn: 'Thrifty', ant: 'Extravagant' },
  { word: 'Furtive', bn: 'গোপন / চুপিচুপি করা', syn: 'Stealthy', ant: 'Overt' },
  { word: 'Futile', bn: 'ব্যর্থ / নিষ্ফল', syn: 'Vain', ant: 'Fruitful' },
  { word: 'Garrulous', bn: 'অতি বাচাল', syn: 'Loquacious', ant: 'Taciturn' },
  { word: 'Germane', bn: 'প্রাসঙ্গিক ও যথাযথ', syn: 'Pertinent', ant: 'Irrelevant' },
  { word: 'Gregarious', bn: 'মিশুক ও দলপ্রিয়', syn: 'Sociable', ant: 'Reclusive' },
  { word: 'Guile', bn: 'কপটতা ও ধূর্তামি', syn: 'Cunning', ant: 'Candor' },
  { word: 'Hackneyed', bn: 'অতি ব্যবহারে পুরোনো ও জীর্ণ', syn: 'Clichéd', ant: 'Novel' },
  { word: 'Hapless', bn: 'দুর্ভাগা / অসহায়', syn: 'Unfortunate', ant: 'Fortunate' },
  { word: 'Harbinger', bn: 'অগ্রদূত / পূর্বাভাসবাহী', syn: 'Forerunner', ant: 'Follower' },
];

const SPELLINGS_Q: Array<{ correct: string; wrongs: [string, string, string]; hint: string }> = [
  { correct: 'Diarrhea', wrongs: ['Diarhea', 'Diarrhoea', 'Diarea'], hint: 'US Medical Admission Standard: D-i-a-r-r-h-e-a (অথবা UK Diarrhoea, তবে US রূপই মূল পরীক্ষায় বেশি আসে)।' },
  { correct: 'Hemorrhage', wrongs: ['Hemorrage', 'Haemorhage', 'Hemorhage'], hint: 'রক্তক্ষরণ: H-e-m-o-r-r-h-a-g-e (double r ও rh)।' },
  { correct: 'Pneumonia', wrongs: ['Numonia', 'Pnuemonia', 'Pneumonea'], hint: 'শুরুতে অনুচ্চারিত "P": P-n-e-u-m-o-n-i-a।' },
  { correct: 'Anesthesia', wrongs: ['Anaesthesiaa', 'Anasthesia', 'Anesthezia'], hint: 'চেতনাশক্তি লোপ: A-n-e-s-t-h-e-s-i-a।' },
  { correct: 'Sphygmomanometer', wrongs: ['Sphygmomanometre', 'Sphigmomanometer', 'Sfigmomanometer'], hint: 'রক্তচাপ মাপার যন্ত্র: S-p-h-y-g-m-o-m-a-n-o-m-e-t-e-r।' },
  { correct: 'Stethoscope', wrongs: ['Stethescope', 'Stethascope', 'Stathoscope'], hint: 'S-t-e-t-h-o-s-c-o-p-e।' },
  { correct: 'Arrhythmia', wrongs: ['Arhythmia', 'Arrythmia', 'Arrhytmia'], hint: 'অনিয়মিত হৃৎস্পন্দন: A-r-r-h-y-t-h-m-i-a (double r + h)।' },
  { correct: 'Cirrhosis', wrongs: ['Cirhosis', 'Sirrhosis', 'Cirosis'], hint: 'লিভার সিরোসিস: C-i-r-r-h-o-s-i-s।' },
  { correct: 'Cholesterol', wrongs: ['Cholestrol', 'Colesterol', 'Cholessterol'], hint: 'C-h-o-l-e-s-t-e-r-o-l।' },
  { correct: 'Diabetes', wrongs: ['Diabetis', 'Diabites', 'Diabeates'], hint: 'D-i-a-b-e-t-e-s।' },
  { correct: 'Pharmacology', wrongs: ['Farmacology', 'Pharmacalogy', 'Pharmocology'], hint: 'P-h-a-r-m-a-c-o-l-o-g-y।' },
  { correct: 'Ophthalmology', wrongs: ['Opthalmology', 'Ophthamology', 'Opthalmoloji'], hint: 'চক্ষুবিদ্যা: O-p-h-t-h-a-l-m-o-l-o-g-y (দুটো h!)।' },
  { correct: 'Otorhinolaryngology', wrongs: ['Otorinolaryngology', 'Otorhinolaringology', 'Othorhinolaryngology'], hint: 'নাক-কান-গলা বিদ্যা: O-t-o-r-h-i-n-o-l-a-r-y-n-g-o-l-o-g-y।' },
  { correct: 'Accommodate', wrongs: ['Acommodate', 'Accomodate', 'Acomodate'], hint: 'জায়গা বা খাপ খাওয়ানো: double c এবং double m (A-c-c-o-m-m-o-d-a-t-e)।' },
  { correct: 'Millennium', wrongs: ['Milennium', 'Millenium', 'Millennum'], hint: 'সহস্রাব্দ: double l এবং double n (M-i-l-l-e-n-n-i-u-m)।' },
  { correct: 'Bureaucracy', wrongs: ['Bureucracy', 'Beaurocracy', 'Burocracy'], hint: 'আমলাতন্ত্র: B-u-r-e-a-u-c-r-a-c-y।' },
  { correct: 'Lieutenant', wrongs: ['Lieutanant', 'Leutenant', 'Lutenant'], hint: 'মনে রাখার কৌশল: Lie + u + ten + ant।' },
  { correct: 'Colonel', wrongs: ['Kernal', 'Colonal', 'Collonel'], hint: 'উচ্চারণ "কর্নেল" হলেও বানান C-o-l-o-n-e-l।' },
  { correct: 'Entrepreneur', wrongs: ['Entreprenur', 'Entrepreneure', 'Entrapreneur'], hint: 'E-n-t-r-e-p-r-e-n-e-u-r।' },
  { correct: 'Questionnaire', wrongs: ['Questionaire', 'Questionnair', 'Questioneer'], hint: 'প্রশ্নপত্র: double n এবং শেষে -aire (Q-u-e-s-t-i-o-n-n-a-i-r-e)।' },
  { correct: 'Surveillance', wrongs: ['Surveilance', 'Survellance', 'Survaillance'], hint: 'নজরদারি: S-u-r-v-e-i-l-l-a-n-c-e।' },
  { correct: 'Conscientious', wrongs: ['Consciencious', 'Consientious', 'Conscientous'], hint: 'বিবেকবান: Con + science + tious।' },
  { correct: 'Rendezvous', wrongs: ['Rendevous', 'Randezvous', 'Rendevouz'], hint: 'নির্ধারিত সাক্ষাৎস্থল: R-e-n-d-e-z-v-o-u-s।' },
  { correct: 'Renaissance', wrongs: ['Renaisance', 'Rennaisance', 'Ranaissance'], hint: 'নবজাগরণ: R-e-n-a-i-s-s-a-n-c-e (একটি n, দুটি s)।' },
  { correct: 'Miscellaneous', wrongs: ['Miscelaneous', 'Miscellanous', 'Misscellaneous'], hint: 'বিবিধ: M-i-s-c-e-l-l-a-n-e-o-u-s।' },
  { correct: 'Supersede', wrongs: ['Supercede', 'Superseed', 'Suppercede'], hint: 'স্থান অধিকার করা: ইংরেজিতে "-sede" যুক্ত একমাত্র শব্দ S-u-p-e-r-s-e-d-e।' },
  { correct: 'Maintenance', wrongs: ['Maintainance', 'Maintanance', 'Mentenance'], hint: 'রক্ষণাবেক্ষণ: M-a-i-n-t-e-n-a-n-c-e ("tain" নয়, "ten")।' },
  { correct: 'Pronunciation', wrongs: ['Pronounciation', 'Prenunciation', 'Pronunciassion'], hint: 'উচ্চারণ: Pronounce থেকে কিন্তু Noun-এ u বাদ গিয়ে P-r-o-n-u-n-c-i-a-t-i-o-n।' },
  { correct: 'Exaggerate', wrongs: ['Exagerate', 'Exaggarate', 'Exeggerate'], hint: 'অতিরঞ্জিত করা: E-x-a-g-g-e-r-a-t-e (double g)।' },
  { correct: 'Occurrence', wrongs: ['Occurence', 'Ocurrence', 'Occurrance'], hint: 'ঘটনা: double c এবং double r + -ence।' },
  { correct: 'Embarrassment', wrongs: ['Embarassment', 'Embarrasment', 'Imbarrassment'], hint: 'বিব্রতকর অবস্থা: double r ও double s।' },
  { correct: 'Privilege', wrongs: ['Privilage', 'Priviledge', 'Previlage'], hint: 'বিশেষ অধিকার: P-r-i-v-i-l-e-g-e ("d" নেই!)।' },
  { correct: 'Guarantee', wrongs: ['Garantee', 'Guarentee', 'Guaranty'], hint: 'নিশ্চয়তা: G-u-a-r-a-n-t-e-e।' },
  { correct: 'Committee', wrongs: ['Comittee', 'Commitee', 'Commttee'], hint: 'double m, double t, double e (C-o-m-m-i-t-t-e-e)।' },
  { correct: 'Vacillation', wrongs: ['Vacilation', 'Vaccilation', 'Vasillation'], hint: 'দোদুল্যমানতা: V-a-c-i-l-l-a-t-i-o-n।' },
  { correct: 'Idiosyncrasy', wrongs: ['Idiosyncracy', 'Ideosyncrasy', 'Idiosincrasy'], hint: 'স্বকীয় মানসিক বৈশিষ্ট্য: শেষে -sy (I-d-i-o-s-y-n-c-r-a-s-y)।' },
  { correct: 'Hierarchy', wrongs: ['Heirarchy', 'Hierarcy', 'Hierachy'], hint: 'পদমর্যাদার ক্রম: H-i-e-r-a-r-c-h-y।' },
  { correct: 'Auspicious', wrongs: ['Auspiciouss', 'Auspecious', 'Ospicious'], hint: 'শুভ: A-u-s-p-i-c-i-o-u-s।' },
  { correct: 'Connoisseur', wrongs: ['Conoisseur', 'Connoissure', 'Connossieur'], hint: 'শিল্প-সংস্কৃতির সমঝদার: C-o-n-n-o-i-s-s-e-u-r।' },
  { correct: 'Asphyxia', wrongs: ['Asphixia', 'Asfyxia', 'Asphyxsia'], hint: 'শ্বাসরোধজনিত অচেতনতা: A-s-p-h-y-x-i-a।' },
  { correct: 'Dyspnea', wrongs: ['Dispnea', 'Dyspnoia', 'Dyspna'], hint: 'শ্বাসকষ্ট: D-y-s-p-n-e-a (UK: Dyspnoea)।' },
  { correct: 'Schizophrenia', wrongs: ['Skizophrenia', 'Schizofrenia', 'Shizophrenia'], hint: 'মানসিক ব্যাধি: S-c-h-i-z-o-p-h-r-e-n-i-a।' },
  { correct: 'Prophylaxis', wrongs: ['Profylaxis', 'Prophilaxis', 'Prophylaxsis'], hint: 'রোগ প্রতিরোধ ব্যবস্থা: P-r-o-p-h-y-l-a-x-i-s।' },
  { correct: 'Erythrocyte', wrongs: ['Erythrosite', 'Erithrocyte', 'Erythrocyet'], hint: 'লোহিত রক্তকণিকা: E-r-y-t-h-r-o-c-y-t-e।' },
  { correct: 'Acetaminophen', wrongs: ['Acetominophen', 'Acitaminophen', 'Acetaminofen'], hint: 'প্যারাসিটামলের জেনেরিক নাম: A-c-e-t-a-m-i-n-o-p-h-e-n।' },
  { correct: 'Diphtheria', wrongs: ['Diptheria', 'Diftheria', 'Diphteria'], hint: 'ডিপথেরিয়া রোগ: D-i-p-h-t-h-e-r-i-a (ph + th পাশাপাশি!)।' },
  { correct: 'Appendicitis', wrongs: ['Apendicitis', 'Appendisitis', 'Appendicites'], hint: 'অ্যাপেন্ডিসাইটিস: A-p-p-e-n-d-i-c-i-t-i-s।' },
  { correct: 'Meningitis', wrongs: ['Menengitis', 'Maningitis', 'Meningites'], hint: 'মেনিনজাইটিস: M-e-n-i-n-g-i-t-i-s।' },
  { correct: 'Tetanus', wrongs: ['Tetnus', 'Tetanous', 'Tatanus'], hint: 'ধনুষ্টংকার: T-e-t-a-n-u-s।' },
  { correct: 'Psychology', wrongs: ['Sychology', 'Psycology', 'Psycholgy'], hint: 'মনোবিজ্ঞান: P-s-y-c-h-o-l-o-g-y।' },
  { correct: 'Psychiatrist', wrongs: ['Sychiatrist', 'Psychatrist', 'Psychiatryst'], hint: 'মনোরোগ বিশেষজ্ঞ: P-s-y-c-h-i-a-t-r-i-s-t।' },
  { correct: 'Gynecology', wrongs: ['Gynacology', 'Gynecolgy', 'Gynecologi'], hint: 'স্ত্রী-রোগবিদ্যা: G-y-n-e-c-o-l-o-g-y।' },
  { correct: 'Pediatrics', wrongs: ['Padiatrics', 'Pediatriks', 'Pediatrix'], hint: 'শিশুরোগ চিকিৎসা: P-e-d-i-a-t-r-i-c-s।' },
  { correct: 'Anemia', wrongs: ['Animia', 'Enemia', 'Anemea'], hint: 'রক্তাল্পতা: A-n-e-m-i-a (UK: Anaemia)।' },
  { correct: 'Leukemia', wrongs: ['Lukemia', 'Leukimia', 'Leucaemia'], hint: 'রক্তের ক্যান্সার: L-e-u-k-e-m-i-a।' },
  { correct: 'Quarantine', wrongs: ['Quaranteen', 'Quarentine', 'Quarantinee'], hint: 'পৃথকীকরণ: Q-u-a-r-a-n-t-i-n-e।' },
  { correct: 'Vaccine', wrongs: ['Vacine', 'Vaccin', 'Vaksine'], hint: 'টিকা: V-a-c-c-i-n-e।' },
  { correct: 'Antibiotic', wrongs: ['Antiobiotic', 'Antibiotik', 'Antebiotic'], hint: 'জীবাণুনাশক ওষুধ: A-n-t-i-b-i-o-t-i-c।' },
  { correct: 'Anatomy', wrongs: ['Anatomi', 'Anatomey', 'Enatomy'], hint: 'শরীরস্থানবিদ্যা: A-n-a-t-o-m-y।' },
  { correct: 'Physiology', wrongs: ['Physiolgy', 'Phisiology', 'Physiologey'], hint: 'শারীরবিদ্যা: P-h-y-s-i-o-l-o-g-y।' },
];

const CONFUSING_PAIRS_Q: Array<{ q: string; a: string; wrongs: [string, string, string]; exp: string }> = [
  { q: 'Choose the right word: "High fever did not ___ the patient’s mental alertness."', a: 'affect', wrongs: ['effect', 'affecting', 'effective'], exp: '"Affect" (Verb) = প্রভাব ফেলা; আর "Effect" (Noun) = ফলাফল বা প্রভাব (Verb হিসেবে "বাস্তবায়ন করা")।' },
  { q: 'Choose the right word: "The new antibiotic produced a remarkable therapeutic ___ within 48 hours."', a: 'effect', wrongs: ['affect', 'affection', 'effective'], exp: 'এখানে Noun ("প্রভাব/ফল") প্রয়োজন, তাই "effect" বসবে।' },
  { q: 'Choose the right word: "A severe cyclone is ___ along the coastal belt; clinics must prepare."', a: 'imminent', wrongs: ['eminent', 'immanent', 'immense'], exp: '"Imminent" = আসন্ন (ঘটতে যাচ্ছে); "Eminent" = খ্যাতিমান।' },
  { q: 'Choose the right word: "Dr. Ibrahim was an ___ pioneer of diabetes care in Bangladesh."', a: 'eminent', wrongs: ['imminent', 'immanent', 'immaculate'], exp: '"Eminent" = প্রখ্যাত/বরেণ্য।' },
  { q: 'Choose the right word: "Doctors should avoid writing ___ prescriptions that pharmacists misread."', a: 'illegible', wrongs: ['ineligible', 'illegal', 'illicit'], exp: '"Illegible" = দুষ্পাঠ্য (পড়া যায় না); "Ineligible" = অযোগ্য।' },
  { q: 'Choose the right word: "A neutral ethics panel must remain ___ regarding commercial funding."', a: 'disinterested', wrongs: ['uninterested', 'interesting', 'biased'], exp: '"Disinterested" = নিরপেক্ষ/স্বার্থহীন; "Uninterested" = অনাগ্রহী।' },
  { q: 'Choose the right word: "During viva, the examiner tried to ___ the exact mechanism from the student."', a: 'elicit', wrongs: ['illicit', 'explicit', 'solicit'], exp: '"Elicit" = প্রশ্নের মাধ্যমে উত্তর বের করে আনা; "Illicit" = অবৈধ।' },
  { q: 'Choose the right word: "The physician will ___ amoxicillin for the acute ear infection."', a: 'prescribe', wrongs: ['proscribe', 'describe', 'inscribe'], exp: '"Prescribe" = ওষুধ বা পথ্য নির্ধারণ করে দেওয়া; "Proscribe" = নিষিদ্ধ করা।' },
  { q: 'Choose the right word: "Vitamin D acts as a vital ___ to calcium absorption."', a: 'complement', wrongs: ['compliment', 'complaint', 'compliance'], exp: '"Complement" = পরিপূরক (সম্পূর্ণ করে); "Compliment" = প্রশংসা বা শুভেচ্ছা।' },
  { q: 'Choose the right word: "A ___ ambulance waited outside the emergency wing with lights off."', a: 'stationary', wrongs: ['stationery', 'stature', 'statue'], exp: '"Stationary" = স্থির/নিশ্চল; "Stationery" = লেখার সামগ্রী।' },
  { q: 'Choose the right word: "The patient experienced ___ pain throughout the night until surgery."', a: 'continual', wrongs: ['continuous', 'contagious', 'contingent'], exp: 'কিছুটা বিরতি দিয়ে বারবার ঘটলে "Continual"; আর বিরতিহীন একটানা ঘটলে "Continuous"।' },
  { q: 'Choose the right word: "Ethical duty is the guiding ___ of every medical oath."', a: 'principle', wrongs: ['principal', 'princely', 'proviso'], exp: '"Principle" = নীতি/আদর্শ; "Principal" = অধ্যক্ষ বা প্রধান।' },
  { q: 'Choose the right word: "The surgeon stayed remarkably ___ about the confidential VIP case."', a: 'discreet', wrongs: ['discrete', 'decree', 'desperate'], exp: '"Discreet" = বিচক্ষণ ও গোপনীয়তা রক্ষাকারী; "Discrete" = পৃথক বা বিচ্ছিন্ন।' },
  { q: 'Choose the right word: "Wait inside the quiet room; it is ___ warm enough after heating."', a: 'quite', wrongs: ['quiet', 'quit', 'quilt'], exp: '"Quite" (Adv) = বেশ/সম্পূর্ণ; "Quiet" (Adj) = শান্ত/নীরব।' },
  { q: 'Choose the right word: "Please ___ the patient’s legs slightly to improve venous return."', a: 'raise', wrongs: ['rise', 'arise', 'roused'], exp: '"Raise" (Transitive) = কোনো কিছু ওপরে তোলা; "Rise" (Intransitive) = নিজে ওঠা।' },
  { q: 'Choose the right word: "A sharp headache may ___ sudden elevation in blood pressure."', a: 'precede', wrongs: ['proceed', 'recede', 'concede'], exp: '"Precede" = পূর্বে ঘটা; "Proceed" = সামনে এগিয়ে যাওয়া।' },
  { q: 'Choose the right word: "She plans to ___ to Canada to complete her surgical residency."', a: 'emigrate', wrongs: ['immigrate', 'migrate', 'integrate'], exp: 'নিজ দেশ ছেড়ে বিদেশে যাওয়া = "Emigrate (from)"; নতুন দেশে প্রবেশ = "Immigrate (to)"।' },
  { q: 'Choose the right word: "Only ___ diagnostic reports from accredited labs are accepted."', a: 'credible', wrongs: ['credulous', 'creditable', 'incredible'], exp: '"Credible" = বিশ্বাসযোগ্য; "Credulous" = সহজে বিশ্বাসপ্রবণ ব্যক্তি।' },
  { q: 'Choose the right word: "Her speech contained a subtle ___ to Hippocrates’ famous aphorism."', a: 'allusion', wrongs: ['illusion', 'delusion', 'elusion'], exp: '"Allusion" = পরোক্ষ উল্লেখ বা ইঙ্গিত; "Illusion" = মায়া/ভ্রম।' },
  { q: 'Choose the right word: "The ___ scientist invented a low-cost portable incubator."', a: 'ingenious', wrongs: ['ingenuous', 'indigenous', 'ignominious'], exp: '"Ingenious" = উদ্ভাবনী প্রতিভাসম্পন্ন; "Ingenuous" = সরল/নিষ্পাপ।' },
  { q: 'Choose the right word: "Careful cross-checking helps ___ zero errors in blood typing."', a: 'ensure', wrongs: ['insure', 'assure', 'endure'], exp: '"Ensure" = নিশ্চিত করা; "Insure" = বিমা করা; "Assure" = ব্যক্তিকে আশ্বস্ত করা।' },
  { q: 'Choose the right word: "Dehydration can make a patient suddenly ___ in warm weather."', a: 'faint', wrongs: ['feint', 'feign', 'fain'], exp: '"Faint" = অজ্ঞান হওয়া বা ক্ষীণ; "Feint" = ভান বা ছলনা।' },
  { q: 'Choose the right word: "Abnormal ___ is often a classic clinical clue in Parkinson’s disease."', a: 'gait', wrongs: ['gate', 'gage', 'gaze'], exp: '"Gait" = হাঁটার ভঙ্গি বা চলন; "Gate" = ফটক।' },
  { q: 'Choose the right word: "Do not ___ precious weight-loss time; revise the formula daily."', a: 'lose', wrongs: ['loose', 'loosen', 'lost'], exp: '"Lose" (Verb) = হারানো; "Loose" (Adj) = ঢিলেঢালা।' },
  { q: 'Choose the right word: "Before signing, review the exact medical ___ for the new clinic."', a: 'site', wrongs: ['cite', 'sight', 'sigh'], exp: '"Site" = স্থান/অবস্থান; "Cite" = উদ্ধৃত করা; "Sight" = দৃষ্টি।' },
  { q: 'Choose the right word: "Phlebotomists easily locate the median cubital ___ at the elbow."', a: 'vein', wrongs: ['vain', 'vane', 'waning'], exp: '"Vein" = শিরা; "Vain" = বৃথা বা অহংকারী; "Vane" = বায়ুনির্দেশক পাখা।' },
  { q: 'Choose the right word: "Wait until we ___ the new protocol with senior faculty members."', a: 'apprise', wrongs: ['appraise', 'praise', 'appease'], exp: 'অর্থ অনুযায়ী "Appraise" = মূল্যায়ন করা, আর "Apprise" = অবহিত করা (এখানে মূল্যায়নের চেয়ে খবর জানানো অর্থে বা "apprise ... of" / এখানে মূল্যায়ন করতে চাইলে "appraise")।' },
  { q: 'Choose the right word: "A ___ medical journal is published twice every year."', a: 'biannual', wrongs: ['biennial', 'annual', 'centennial'], exp: '"Biannual / Semiannual" = বছরে দুবার; "Biennial" = প্রতি দুই বছরে একবার।' },
  { q: 'Choose the right word: "Pathologists observed a ___ nerve pathway winding around the artery."', a: 'tortuous', wrongs: ['torturous', 'tortious', 'turgid'], exp: '"Tortuous" = আঁকাবাঁকা বা প্যাঁচানো; "Torturous" = যন্ত্রণাদায়ক।' },
  { q: 'Choose the right word: "An ___ doctor acts ethically regardless of wealth or status."', a: 'upright', wrongs: ['outright', 'uptight', 'upward'], exp: '"Upright" = সৎ ও নীতিবান।' },
];

interface OneWordQ {
  def: string;
  term: string;
}

const ONE_WORD_80_Q: OneWordQ[] = [
  { term: 'Pediatrician', def: 'A medical specialist who treats infants, children, and adolescents' },
  { term: 'Cardiologist', def: 'A physician specializing in disorders of the heart and blood vessels' },
  { term: 'Nephrologist', def: 'A doctor specializing in kidney diseases and renal function' },
  { term: 'Neurologist', def: 'A specialist in disorders of the brain, spinal cord, and nervous system' },
  { term: 'Dermatologist', def: 'A medical specialist who treats skin, hair, and nail conditions' },
  { term: 'Ophthalmologist', def: 'A physician and surgeon specializing in eye diseases and vision' },
  { term: 'Orthopedist', def: 'A doctor specializing in deformities and injuries of bones and joints' },
  { term: 'Oncologist', def: 'A specialist dedicated to diagnosing and treating malignant cancer' },
  { term: 'Hematologist', def: 'A doctor specializing in blood disorders, anemia, and leukemia' },
  { term: 'Endocrinologist', def: 'A physician who treats hormone imbalances and endocrine glands' },
  { term: 'Gastroenterologist', def: 'A specialist treating disorders of the stomach, liver, and digestive tract' },
  { term: 'Pulmonologist', def: 'A doctor specializing in lung and respiratory tract diseases' },
  { term: 'Geriatrician', def: 'A physician specializing in the healthcare of elderly patients' },
  { term: 'Pathologist', def: 'A medical scientist who diagnoses disease by examining tissues and fluids' },
  { term: 'Anesthesiologist', def: 'A specialist who administers anesthesia and monitors vitals during surgery' },
  { term: 'Psychiatrist', def: 'A medical doctor trained to diagnose and prescribe medication for mental disorders' },
  { term: 'Radiologist', def: 'A specialist who interprets X-rays, CT scans, and MRI imaging' },
  { term: 'Philanthropist', def: 'A person who seeks to promote human welfare by generous donations' },
  { term: 'Misanthrope', def: 'A person who dislikes and avoids human society in general' },
  { term: 'Altruist', def: 'Someone who shows selfless concern for the well-being of others' },
  { term: 'Polyglot', def: 'A person who knows and is able to speak several languages fluently' },
  { term: 'Iconoclast', def: 'A person who attacks or criticizes cherished traditional beliefs or institutions' },
  { term: 'Stoic', def: 'A person who endures pain or hardship without showing feelings or complaining' },
  { term: 'Panacea', def: 'A supposed universal solution or remedy for all diseases or difficulties' },
  { term: 'Placebo', def: 'An inactive substance given to a patient in a clinical trial for psychological benefit' },
  { term: 'Euthanasia', def: 'The painless mercy killing of a patient suffering from an incurable disease' },
  { term: 'Autopsy', def: 'A post-mortem surgical examination to determine the exact cause of death' },
  { term: 'Biopsy', def: 'Extraction and microscopic examination of living tissue to detect disease' },
  { term: 'Prognosis', def: 'A medical forecast of the likely course and outcome of a disease' },
  { term: 'Etiology', def: 'The study or investigation of the underlying cause of a disease' },
  { term: 'Analgesic', def: 'A medication administered specifically to relieve pain without loss of consciousness' },
  { term: 'Antipyretic', def: 'A drug used to lower elevated body temperature or fever' },
  { term: 'Amnesia', def: 'Partial or total loss of memory following trauma or illness' },
  { term: 'Insomnia', def: 'Chronic inability to fall asleep or stay asleep adequately' },
  { term: 'Anorexia', def: 'Loss of appetite or an eating disorder characterized by food refusal' },
  { term: 'Aphasia', def: 'Loss of ability to understand or express speech due to brain injury' },
  { term: 'Claustrophobia', def: 'An irrational fear of confined or narrow enclosed spaces' },
  { term: 'Agoraphobia', def: 'Fear of open, crowded public places from which escape might feel difficult' },
  { term: 'Hydrophobia', def: 'Abnormal fear of water, historically a classic symptom of clinical rabies' },
  { term: 'Acrophobia', def: 'Extreme or irrational fear of heights' },
  { term: 'Xenophobia', def: 'Fear, prejudice, or hatred toward strangers or people from other countries' },
  { term: 'Hemophobia', def: 'An intense phobia or fainting reaction triggered by the sight of blood' },
  { term: 'Epitaph', def: 'Words inscribed on a tombstone in memory of the person buried there' },
  { term: 'Plagiarism', def: 'Passing off another person’s academic ideas or writing as one’s own' },
  { term: 'Verbatim', def: 'Repeating or quoting a text in exactly the same words word for word' },
  { term: 'Posthumous', def: 'Occurring, awarded, or published after the death of the originator' },
  { term: 'Omniscient', def: 'Having complete, unlimited knowledge of everything' },
  { term: 'Infallible', def: 'Incapable of making any mistakes or being wrong' },
  { term: 'Inevitable', def: 'Certain to happen and impossible to avoid or prevent' },
  { term: 'Quarantine', def: 'Strict isolation period imposed to prevent the spread of contagious disease' },
];

export function buildEngStructuredQ(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `engsq_${String(seq++).padStart(4, '0')}`;

  const synPool = VOCAB_150_Q.map((v) => v.syn);
  const antPool = VOCAB_150_Q.map((v) => v.ant);
  const bnPool = VOCAB_150_Q.map((v) => v.bn);

  // 1. Vocabulary 150 × 3 = 450 MCQs
  VOCAB_150_Q.forEach((v, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `Select the closest SYNONYM of the word "${v.word}":`,
        correct: v.syn,
        distractors: pickPool(synPool, v.syn, idx + 2),
        explanation: `"${v.word}" (${v.bn})-এর সমার্থক শব্দ হলো "${v.syn}" (বিপরীত: ${v.ant})।`,
        reference: 'Medical Admission English · High-Yield Synonyms',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Choose the most accurate ANTONYM (opposite meaning) of "${v.word}":`,
        correct: v.ant,
        distractors: pickPool(antPool, v.ant, idx + 4),
        explanation: `"${v.word}" (${v.bn})-এর বিপরীত শব্দ হলো "${v.ant}"।`,
        reference: 'Medical Admission English · High-Yield Antonyms',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `Which Bengali meaning accurately represents the English word "${v.word}"?`,
        correct: v.bn,
        distractors: pickPool(bnPool, v.bn, idx + 6),
        explanation: `"${v.word}" অর্থ: ${v.bn} (Synonym: ${v.syn})।`,
        reference: 'Medical Admission English · Vocabulary Meaning',
      })
    );
  });

  // 2. Medical & Academic Spellings (60 MCQs)
  SPELLINGS_Q.forEach((s) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Identify the CORRECTLY spelled English word:`,
        correct: s.correct,
        distractors: s.wrongs,
        explanation: `${s.hint}`,
        reference: 'Medical Admission English · Spelling Precision',
      })
    );
  });

  // Fix question uniqueness on spelling by customizing prompt with first letter / clue so dedup doesn't collapse 60 identical prompts!
  // WAIT — look closely at line above! `question: 'Identify the CORRECTLY spelled English word:'` would collide across all 60 spelling items!!
  // Good thing I noticed immediately! Let's pop those and write unique question prompts per word!
  list.splice(list.length - SPELLINGS_Q.length, SPELLINGS_Q.length);

  SPELLINGS_Q.forEach((s, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: idx % 2 === 0 ? 'medical' : 'dental',
        question: `Choose the correctly spelled option (${idx + 1}: starting with "${s.correct.slice(0, 2)}..." meaning "${s.hint.split(':')[0]}"):`,
        correct: s.correct,
        distractors: s.wrongs,
        explanation: s.hint,
        reference: 'Medical Admission English · Spelling Precision',
      })
    );
  });

  // 3. Confusing Word Pairs / Homophones (30 MCQs)
  CONFUSING_PAIRS_Q.forEach((c) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_medical',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: c.q,
        correct: c.a,
        distractors: c.wrongs,
        explanation: c.exp,
        reference: 'Medical Admission English · Confusing Word Pairs',
      })
    );
  });

  // 4. One-Word Substitutions (50 × 2 = 100 MCQs)
  const termPool = ONE_WORD_80_Q.map((o) => o.term);
  const defPool = ONE_WORD_80_Q.map((o) => o.def);
  ONE_WORD_80_Q.forEach((o, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `One-word substitution: "${o.def}" is best termed as:`,
        correct: o.term,
        distractors: pickPool(termPool, o.term, idx + 3),
        explanation: `"${o.term}" অর্থ: ${o.def}।`,
        reference: 'Medical Admission English · One-Word Substitution',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Which definition accurately describes the medical/academic term "${o.term}"?`,
        correct: o.def,
        distractors: pickPool(defPool, o.def, idx + 5),
        explanation: `"${o.term}" বলতে বোঝায়: ${o.def}।`,
        reference: 'Medical Admission English · Medical & Academic Terminology',
      })
    );
  });

  return list;
}
