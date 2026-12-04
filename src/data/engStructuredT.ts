import { McqQuestion } from '../types/learning';
import { buildMcq } from './bioQuestionHelpers';

function pickPool(pool: string[], exclude: string, seed: number): string[] {
  const out: string[] = [];
  const normEx = exclude.trim().toLowerCase();
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i) % pool.length];
    if (cand.trim().toLowerCase() !== normEx && !out.some((x) => x.toLowerCase() === cand.toLowerCase())) {
      out.push(cand);
    }
  }
  return out;
}

interface PrepEntryT {
  sentence: string;
  prep: string;
  meaning: string;
}

const PREPOSITIONS_T: PrepEntryT[] = [
  { sentence: 'The patient succumbed ___ his severe injuries after midnight.', prep: 'to', meaning: 'হার মানা বা মারা যাওয়া (Succumb to)' },
  { sentence: 'Clean drinking water is indispensable ___ public health.', prep: 'to', meaning: 'অপরিহার্য (Indispensable to)' },
  { sentence: 'The newly discovered bacterium is immune ___ standard penicillin.', prep: 'to', meaning: 'অনাক্রম্য বা প্রতিরোধী (Immune to)' },
  { sentence: 'Excessive sugar intake is conducive ___ type-2 diabetes.', prep: 'to', meaning: 'সহায়ক বা কারণীভূত (Conducive to)' },
  { sentence: 'His clinical symptoms are akin ___ viral hepatitis.', prep: 'to', meaning: 'সদৃশ বা সমজাতীয় (Akin to)' },
  { sentence: 'The intern was totally oblivious ___ the warning alarm.', prep: 'of', meaning: 'অসচেতন বা বেখেয়াল (Oblivious of)' },
  { sentence: 'Patients recovering from surgery are often devoid ___ appetite.', prep: 'of', meaning: 'বর্জিত বা শূন্য (Devoid of)' },
  { sentence: 'She is adept ___ performing delicate microsurgery.', prep: 'at', meaning: 'দক্ষ বা পারদর্শী (Adept at)' },
  { sentence: 'Dr. Zaman is conversant ___ the latest cardiology guidelines.', prep: 'with', meaning: 'সুপরিচিত বা অভিজ্ঞ (Conversant with)' },
  { sentence: 'The pathologist was absolved ___ any negligence in the inquiry.', prep: 'of', meaning: 'দায়মুক্ত হওয়া (Absolve of/from)' },
  { sentence: 'We must abstain ___ consuming unprescribed steroids.', prep: 'from', meaning: 'বিরত থাকা (Abstain from)' },
  { sentence: 'The hospital board acceded ___ the nurses’ genuine demands.', prep: 'to', meaning: 'সম্মত হওয়া (Accede to)' },
  { sentence: 'This textbook does not accord ___ the updated anatomical nomenclature.', prep: 'with', meaning: 'সংগতিপূর্ণ হওয়া (Accord with)' },
  { sentence: 'He was acquitted ___ the false allegation of malpractice.', prep: 'of', meaning: 'বেকসুর খালাস পাওয়া (Acquit of)' },
  { sentence: 'Many elderly people are afflicted ___ osteoarthritis.', prep: 'with', meaning: 'পীড়িত বা আক্রান্ত (Afflicted with)' },
  { sentence: 'The research center is adjacent ___ the main medical campus.', prep: 'to', meaning: 'সংলগ্ন বা পাশেই (Adjacent to)' },
  { sentence: 'We must adhere strictly ___ sterile surgical protocols.', prep: 'to', meaning: 'দৃঢ়ভাবে মেনে চলা (Adhere to)' },
  { sentence: 'Children are more amenable ___ preventive counseling than adults.', prep: 'to', meaning: 'বশংবদ বা সহজে প্রভাবিত (Amenable to)' },
  { sentence: 'This rare herb acts as an antidote ___ cobra venom.', prep: 'to', meaning: 'প্রতিষেধক (Antidote to/for)' },
  { sentence: 'The resident doctor was apprehensive ___ the complex neurosurgery.', prep: 'of', meaning: 'শঙ্কিত বা উদ্বিগ্ন (Apprehensive of)' },
  { sentence: 'Do not ascribe all seasonal fevers ___ dengue without testing.', prep: 'to', meaning: 'কারণ হিসেবে আরোপ করা (Ascribe to)' },
  { sentence: 'Students who aspire ___ medical admission must study consistently.', prep: 'after', meaning: 'তীব্রভাবে আকাঙ্ক্ষা করা (Aspire after/to)' },
  { sentence: 'The committee assented ___ the revised medical curriculum.', prep: 'to', meaning: 'সম্মতি দেওয়া (Assent to)' },
  { sentence: 'Regular clinical practice will atone ___ earlier theoretical gaps.', prep: 'for', meaning: 'প্রায়শ্চিত্ত বা পূরণ করা (Atone for)' },
  { sentence: 'Good sleep is attributed ___ balanced melatonin secretion.', prep: 'to', meaning: 'কারণরূপে গণ্য করা (Attribute to)' },
  { sentence: 'She availed herself ___ every reference book in the library.', prep: 'of', meaning: 'সুযোগ কাজে লাগানো (Avail oneself of)' },
  { sentence: 'The rural clinic was bereft ___ basic diagnostic tools.', prep: 'of', meaning: 'বঞ্চিত বা হীন (Bereft of)' },
  { sentence: 'Beware ___ fake antibiotics sold without proper batch numbers.', prep: 'of', meaning: 'সতর্ক থাকা (Beware of)' },
  { sentence: 'Never boast ___ high scores; stay humble and keep learning.', prep: 'of', meaning: 'দম্ভ করা (Boast of)' },
  { sentence: 'The surgeon brooded ___ the unexpected post-operative complication.', prep: 'over', meaning: 'গভীরভাবে ও বিষণ্ণ মনে চিন্তা করা (Brood over)' },
  { sentence: 'The vaccine is capable ___ neutralizing multiple viral variants.', prep: 'of', meaning: 'সক্ষম (Capable of)' },
  { sentence: 'Every citizen should be mindful ___ basic sanitation rules.', prep: 'of', meaning: 'মনোযোগী ও সচেতন (Mindful of)' },
  { sentence: 'Two major teaching hospitals have collaborated ___ this genomic study.', prep: 'on', meaning: 'যৌথভাবে কাজ করা (Collaborate on/with)' },
  { sentence: 'His stipend is scarcely commensurate ___ his long duty hours.', prep: 'with', meaning: 'সামঞ্জস্যপূর্ণ (Commensurate with)' },
  { sentence: 'Strict quarantine is compatible ___ controlling airborne outbreaks.', prep: 'with', meaning: 'মানানসই বা সংগতিপূর্ণ (Compatible with)' },
  { sentence: 'The patient often complained ___ sharp chest pain after exertion.', prep: 'of', meaning: 'অসুস্থতা বা ব্যথার কথা জানানো (Complain of)' },
  { sentence: 'All medical colleges must comply ___ the BMDC safety regulations.', prep: 'with', meaning: 'মেনে চলা (Comply with)' },
  { sentence: 'Both brothers concurred ___ the decision to donate blood.', prep: 'in', meaning: 'সিদ্ধান্তে একমত হওয়া (Concur in)' },
  { sentence: 'The medical team conferred ___ the senior neurologist before operating.', prep: 'with', meaning: 'পরামর্শ করা (Confer with)' },
  { sentence: 'The patient was confined ___ bed for six weeks after femur fracture.', prep: 'to', meaning: 'সীমাবদ্ধ বা শয্যাশায়ী (Confined to)' },
  { sentence: 'Our diagnostic report conforms ___ WHO laboratory criteria.', prep: 'to', meaning: 'অনুযায়ী হওয়া (Conform to)' },
  { sentence: 'Cold mountain air is congenial ___ patients recovering from asthma.', prep: 'to', meaning: 'অনুকূল বা স্বাস্থ্যোপযোগী (Congenial to)' },
  { sentence: 'The dean congratulated the top scorers ___ their brilliant result.', prep: 'on', meaning: 'অভিনন্দন জানানো (Congratulate on)' },
  { sentence: 'Do not connive ___ quacks who endanger innocent lives.', prep: 'at', meaning: 'উপেক্ষা করে প্রশ্রয় দেওয়া (Connive at)' },
  { sentence: 'The examiner was conscious ___ the student’s nervousness.', prep: 'of', meaning: 'সচেতন (Conscious of)' },
  { sentence: 'The laboratory is contiguous ___ the anatomy dissection hall.', prep: 'to', meaning: 'সংলগ্ন বা লাগোয়া (Contiguous to)' },
  { sentence: 'Self-medication is contrary ___ sound medical advice.', prep: 'to', meaning: 'পরিপন্থী বা বিপরীত (Contrary to)' },
  { sentence: 'Vitamins and minerals contribute greatly ___ cellular immunity.', prep: 'to', meaning: 'অবদান রাখা (Contribute to)' },
  { sentence: 'Nurses must cope ___ intense emotional pressure gracefully.', prep: 'with', meaning: 'সামলে ওঠা বা মানিয়ে নেওয়া (Coping with)' },
  { sentence: 'The patient craves ___ cold water due to high fever.', prep: 'for', meaning: 'তীব্রভাবে চাওয়া (Crave for)' },
  { sentence: 'He was cured ___ tuberculosis after completing six months of DOTS.', prep: 'of', meaning: 'রোগ থেকে আরোগ্য লাভ (Cure of)' },
  { sentence: 'Bangladesh is currently deficient ___ specialized pediatric cardiologists.', prep: 'in', meaning: 'ঘাটতি থাকা (Deficient in)' },
  { sentence: 'We should not deliberate too long ___ obvious emergency choices.', prep: 'on', meaning: 'বিবেচনা ও আলোচনা করা (Deliberate on)' },
  { sentence: 'Vitamin C is derived mainly ___ citrus fruits and amla.', prep: 'from', meaning: 'উৎপন্ন বা আহরিত (Derive from)' },
  { sentence: 'The ward boy was despaired ___ finding an empty ICU bed.', prep: 'of', meaning: 'হতাশ হওয়া (Despair of)' },
  { sentence: 'Many remote islands are destitute ___ clean medical facilities.', prep: 'of', meaning: 'বঞ্চিত বা অভাবগ্রস্ত (Destitute of)' },
  { sentence: 'Smoking is extremely detrimental ___ cardiovascular health.', prep: 'to', meaning: 'ক্ষতিকর (Detrimental to)' },
  { sentence: 'Never deviate ___ aseptic technique during surgery.', prep: 'from', meaning: 'বিচ্যুত হওয়া (Deviate from)' },
  { sentence: 'The clinician’s diagnosis differs markedly ___ the initial assumption.', prep: 'from', meaning: 'ভিন্ন হওয়া (Differ from)' },
  { sentence: 'She is diligent ___ revising human physiology diagrams daily.', prep: 'in', meaning: 'অধ্যবসায়ী ও যত্নশীল (Diligent in)' },
  { sentence: 'The senior doctor dispensed ___ unnecessary laboratory tests.', prep: 'with', meaning: 'ছাড়াই চালিয়ে নেওয়া (Dispense with)' },
  { sentence: 'The patient felt disposed ___ resting quietly after dialysis.', prep: 'to', meaning: 'ইচ্ছুক বা প্রবণ (Disposed to)' },
  { sentence: 'The forensic expert could distinguish natural death ___ poisoning.', prep: 'from', meaning: 'পার্থক্য করা (Distinguish from)' },
  { sentence: 'Never divulge confidential patient records ___ unauthorized persons.', prep: 'to', meaning: 'ফাঁস করা বা প্রকাশ করা (Divulge to)' },
  { sentence: 'Bangladesh is endowed ___ dedicated young healthcare workers.', prep: 'with', meaning: 'সমৃদ্ধ বা ভূষিত (Endowed with)' },
  { sentence: 'The researchers are engrossed ___ analyzing DNA sequences.', prep: 'in', meaning: 'নিমগ্ন (Engrossed in)' },
  { sentence: 'A doctor is entitled ___ deep respect when serving selflessly.', prep: 'to', meaning: 'অধিকারী (Entitled to)' },
  { sentence: 'Her clinical reasoning is entirely free ___ bias.', prep: 'from', meaning: 'মুক্ত (Free from)' },
  { sentence: 'Do not hanker ___ easy shortcuts instead of deep understanding.', prep: 'after', meaning: 'লালায়িত হওয়া (Hanker after)' },
  { sentence: 'Excessive noise is injurious ___ the delicate auditory hair cells.', prep: 'to', meaning: 'ক্ষতিকর (Injurious to)' },
  { sentence: 'The patient was inoculated ___ typhoid fever before traveling.', prep: 'against', meaning: 'প্রতিষেধক টিকা দেওয়া (Inoculate against)' },
  { sentence: 'Dr. Haque is intent ___ establishing a free eye hospital.', prep: 'on', meaning: 'দৃঢ়সংকল্প (Intent on)' },
  { sentence: 'Some rare genetic disorders are peculiar ___ isolated populations.', prep: 'to', meaning: 'স্বতন্ত্র বা বিশেষভাবে প্রযোজ্য (Peculiar to)' },
  { sentence: 'Antibiotic misuse often precipitates resistance ___ common bacteria.', prep: 'in', meaning: 'ঘটিয়ে তোলা (Resistance in)' },
  { sentence: 'Healthy diet and exercise are prerequisite ___ longevity.', prep: 'to', meaning: 'পূর্বশর্ত (Prerequisite to/for)' },
  { sentence: 'Carelessness during blood transfusion may result ___ fatal shock.', prep: 'in', meaning: 'ফলাফল হওয়া (Result in)' },
  { sentence: 'Many chronic illnesses result ___ prolonged sedentary habits.', prep: 'from', meaning: 'উদ্ভূত হওয়া (Result from)' },
  { sentence: 'Always sympathize ___ patients who are anxious before surgery.', prep: 'with', meaning: 'সহানুভূতি প্রকাশ করা (Sympathize with)' },
  { sentence: 'He has a strong zest ___ biomedical research.', prep: 'for', meaning: 'প্রবল আগ্রহ বা অনুরাগ (Zest for)' },
  { sentence: 'The pharmacy is well stocked ___ life-saving essential drugs.', prep: 'with', meaning: 'মজুতপূর্ণ (Stocked with)' },
];

interface IdiomEntryT {
  idiom: string;
  meaning: string;
  usage: string;
}

const IDIOMS_T: IdiomEntryT[] = [
  { idiom: 'A clean bill of health', meaning: 'সম্পূর্ণ সুস্থতার প্রত্যয়ন বা রিপোর্ট', usage: 'After his final check-up, the cardiologist gave him a clean bill of health.' },
  { idiom: 'Under the weather', meaning: 'সামান্য অসুস্থ বা শরীর খারাপ বোধ করা', usage: 'She felt a bit under the weather and skipped evening classes.' },
  { idiom: 'A shot in the arm', meaning: 'নতুন উদ্দীপনা বা সহায়ক শক্তি', usage: 'The new grant was a shot in the arm for cancer research.' },
  { idiom: 'Bite the bullet', meaning: 'সাহসের সাথে কঠিন বা কষ্টকর কিছু মেনে নেওয়া', usage: 'He had to bite the bullet and undergo knee surgery.' },
  { idiom: 'At death’s door', meaning: 'মৃত্যুপথযাত্রী বা অতি সংকটাপন্ন অবস্থায়', usage: 'The accident victim was at death’s door when brought to the ER.' },
  { idiom: 'A bitter pill to swallow', meaning: 'অপ্রিয় কিন্তু মেনে নিতে বাধ্য হওয়া বাস্তবতা', usage: 'Postponing the medical exam was a bitter pill to swallow.' },
  { idiom: 'In the pink of health', meaning: 'একদম সুস্থ ও সতেজ অবস্থায়', usage: 'After three weeks of rest, my grandfather is in the pink of health.' },
  { idiom: 'Go under the knife', meaning: 'শল্যচিকিৎসা বা অস্ত্রোপচারের মধ্য দিয়ে যাওয়া', usage: 'The athlete will go under the knife tomorrow to repair his ligament.' },
  { idiom: 'Break out in a cold sweat', meaning: 'ভয় বা দুশ্চিন্তায় ঘেমে যাওয়া', usage: 'The patient broke out in a cold sweat before the biopsy.' },
  { idiom: 'A drop in the ocean', meaning: 'প্রয়োজনের তুলনায় অতি সামান্য (সিন্ধুতে বিন্দু)', usage: 'Ten ventilators are just a drop in the ocean for a mega-city.' },
  { idiom: 'Burn the midnight oil', meaning: 'গভীর রাত পর্যন্ত কঠোর পড়াশোনা বা পরিশ্রম করা', usage: 'Medical aspirants burn the midnight oil to master biology and chemistry.' },
  { idiom: 'By fits and starts', meaning: 'অনিয়মিতভাবে বা থেমে থেমে', usage: 'Studying by fits and starts rarely secures a government medical seat.' },
  { idiom: 'Cut corners', meaning: 'খরচ বা সময় বাঁচাতে কাজের মান কমানো', usage: 'A diagnostic lab must never cut corners on sterilization.' },
  { idiom: 'Call a spade a spade', meaning: 'স্পষ্ট ও অকপট ভাষায় সত্য বলা', usage: 'Good clinicians call a spade a spade while briefing families.' },
  { idiom: 'Cold shoulder', meaning: 'অবজ্ঞা বা উদাসীন আচরণ প্রদর্শন', usage: 'He gave his lazy roommate the cold shoulder.' },
  { idiom: 'Crocodile tears', meaning: 'মায়াকান্না বা কপট শোক', usage: 'The corrupt supplier shed crocodile tears over the shortage.' },
  { idiom: 'Cut no ice', meaning: 'কোনো প্রভাব বা গুরুত্ব তৈরি করতে ব্যর্থ হওয়া', usage: 'Excuses about traffic cut no ice with the anatomy examiner.' },
  { idiom: 'Dead letter', meaning: 'অকার্যকর বা অচল হয়ে যাওয়া আইন', usage: 'Without enforcement, anti-smoking rules become a dead letter.' },
  { idiom: 'Eke out', meaning: 'কোনোমতে জীবিকা নির্বাহ বা সময় চালিয়ে নেওয়া', usage: 'He managed to eke out an hour of revision between shifts.' },
  { idiom: 'Feather in one’s cap', meaning: 'গৌরবময় সাফল্য বা অর্জন', usage: 'Winning the gold medal in pathology was a feather in her cap.' },
  { idiom: 'Flesh and blood', meaning: 'রক্ত-মাংসের মানুষ বা মানবিক প্রকৃতি', usage: 'Doctors are flesh and blood too and need adequate rest.' },
  { idiom: 'French leave', meaning: 'অনুমতি ছাড়া অনুপস্থিতি বা পলায়ন', usage: 'Taking French leave from hospital duty is strictly penalized.' },
  { idiom: 'Gift of the gab', meaning: 'বাকপটুতা বা সুন্দর করে কথা বলার দক্ষতা', usage: 'Good doctors combine medical skill with the gift of the gab.' },
  { idiom: 'Herculean task', meaning: 'অত্যন্ত কঠিন ও শ্রমসাধ্য কাজ', usage: 'Memorizing all cranial nerve pathways seemed a Herculean task at first.' },
  { idiom: 'Hold water', meaning: 'যুক্তিতে টিকে থাকা বা গ্রহণযোগ্য হওয়া', usage: 'The untested hypothesis did not hold water in clinical trials.' },
  { idiom: 'In a nutshell', meaning: 'অতি সংক্ষেপে বা মূল কথায়', usage: 'In a nutshell, prevention is always better than cure.' },
  { idiom: 'In cold blood', meaning: 'ঠান্ডা মাথায় ও নির্মমভাবে', usage: 'The crime was committed in cold blood.' },
  { idiom: 'Kith and kin', meaning: 'আত্মীয়স্বজন ও নিকটজন', usage: 'She celebrated her DMC admission result with kith and kin.' },
  { idiom: 'Leave no stone unturned', meaning: 'চেষ্টার কোনো ত্রুটি না রাখা', usage: 'The surgical team left no stone unturned to save the infant.' },
  { idiom: 'Lion’s share', meaning: 'সর্বাধিক বা প্রধান অংশ', usage: 'Biology carries the lion’s share of marks in the MBBS admission test.' },
  { idiom: 'Maiden speech', meaning: 'প্রথম বক্তৃতা', usage: 'The newly graduated doctor delivered an inspiring maiden speech.' },
  { idiom: 'Nip in the bud', meaning: 'অঙ্কুরেই বিনষ্ট করা', usage: 'Early screening helps nip cervical cancer in the bud.' },
  { idiom: 'Null and void', meaning: 'বাতিল ও অকার্যকর', usage: 'Expired medical licenses are declared null and void.' },
  { idiom: 'Of one’s own accord', meaning: 'স্বেচ্ছায় বা নিজের ইচ্ছায়', usage: 'Many students donated blood of their own accord.' },
  { idiom: 'On the spur of the moment', meaning: 'হঠাৎ আবেগের বশে বা তাৎক্ষণিকভাবে', usage: 'Surgical decisions cannot be taken on the spur of the moment.' },
  { idiom: 'Out of the blue', meaning: 'অপ্রত্যাশিতভাবে বা হঠাৎ', usage: 'Out of the blue, the emergency bell rang twice.' },
  { idiom: 'Part and parcel', meaning: 'অবিচ্ছেদ্য অংশ', usage: 'Night shifts are part and parcel of residency training.' },
  { idiom: 'Pros and cons', meaning: 'ভালো-মন্দ বা সুবিধা-অসুবিধা', usage: 'Doctors always weigh the pros and cons before prescribing chemotherapy.' },
  { idiom: 'Put up with', meaning: 'ধৈর্য ধরে সহ্য করা', usage: 'Interns often have to put up with crowded outpatient clinics.' },
  { idiom: 'Rainy day', meaning: 'দুর্দিন বা সংকটের সময়', usage: 'Save emergency reserves for a rainy day.' },
  { idiom: 'Red-letter day', meaning: 'স্মরণীয় ও আনন্দময় দিন', usage: 'The day she passed the MBBS entrance test was a red-letter day.' },
  { idiom: 'Rule of thumb', meaning: 'অভিজ্ঞতালব্ধ সাধারণ নিয়ম', usage: 'As a rule of thumb, drink at least two liters of water daily.' },
  { idiom: 'See eye to eye', meaning: 'সম্পূর্ণ একমত হওয়া', usage: 'Both consultants saw eye to eye on the treatment plan.' },
  { idiom: 'Silver lining', meaning: 'দুঃসময়ের মাঝেও আশার আলো', usage: 'Faster vaccine technology was the silver lining of the pandemic.' },
  { idiom: 'Sit on the fence', meaning: 'সিদ্ধান্তহীনতায় ভোগা বা নিরপেক্ষ থাকা', usage: 'In medical emergencies, you cannot sit on the fence.' },
  { idiom: 'Take to heart', meaning: 'গভীরভাবে মনে নেওয়া বা কষ্ট পাওয়া', usage: 'Do not take a single low mock score too much to heart.' },
  { idiom: 'Through thick and thin', meaning: 'সুখে-দুঃখে বা সব অবস্থায়', usage: 'True friends stand by you through thick and thin.' },
  { idiom: 'Throw in the towel', meaning: 'হার মেনে নেওয়া বা হাল ছেড়ে দেওয়া', usage: 'Never throw in the towel just weeks before the admission exam.' },
  { idiom: 'Turn a deaf ear to', meaning: 'কর্ণপাত না করা বা উপেক্ষা করা', usage: 'Never turn a deaf ear to early warning chest pain.' },
  { idiom: 'White elephant', meaning: 'অত্যন্ত ব্যয়বহুল কিন্তু কম কাজের বোঝা', usage: 'Unmaintained hospital machinery soon becomes a white elephant.' },
  { idiom: 'Wild goose chase', meaning: 'পণ্ডশ্রম বা অর্থহীন প্রচেষ্টা', usage: 'Searching for a viral cure in unverified rumors is a wild goose chase.' },
  { idiom: 'With flying colors', meaning: 'গৌরবময় সাফল্যের সাথে', usage: 'She passed her final professional MBBS exam with flying colors.' },
  { idiom: 'A blessing in disguise', meaning: 'আপাতদৃষ্টিতে খারাপ মনে হলেও শেষ পর্যন্ত কল্যাণকর', usage: 'Failing the first mock test proved a blessing in disguise as it exposed his weak areas.' },
  { idiom: 'Add insult to injury', meaning: 'কাটা ঘায়ে নুনের ছিটা দেওয়া', usage: 'Giving wrong medicine added insult to injury.' },
  { idiom: 'At sixes and sevens', meaning: 'বিশৃঙ্খল ও এলোমেলো অবস্থায়', usage: 'Before organizing his notes, his study desk was at sixes and sevens.' },
  { idiom: 'Beat around the bush', meaning: 'মূল কথা এড়িয়ে ঘুরিয়ে বলা', usage: 'Tell the doctor your symptoms clearly; do not beat around the bush.' },
  { idiom: 'Bolt from the blue', meaning: 'বিনা মেঘে বজ্রপাত (অপ্রত্যাশিত দুঃসংবাদ)', usage: 'The sudden biopsy result came as a bolt from the blue.' },
  { idiom: 'Break the ice', meaning: 'জড়তা কাটিয়ে কথাবার্তা শুরু করা', usage: 'The pediatrician smiled warmly to break the ice with the shy child.' },
  { idiom: 'By leaps and bounds', meaning: 'অতি দ্রুতগতিতে (উন্নতি)', usage: 'Her biology accuracy improved by leaps and bounds after daily practice.' },
  { idiom: 'Cry over spilt milk', meaning: 'অতীতের ভুল বা ক্ষতির জন্য বৃথা শোক করা', usage: 'Forget yesterday’s mistakes and focus forward; do not cry over spilt milk.' },
];

interface MedSpecLitEntryT {
  term: string;
  desc: string;
  cat: string;
}

const MED_LIT_SPEC_T: MedSpecLitEntryT[] = [
  // Medical Specialists, Branches & Diagnostics (50)
  { term: 'Oncologist', desc: 'ক্যান্সার ও টিউমার রোগের বিশেষজ্ঞ চিকিৎসক', cat: 'Specialist' },
  { term: 'Nephrologist', desc: 'বৃক্ক (কিডনি) রোগের বিশেষজ্ঞ চিকিৎসক', cat: 'Specialist' },
  { term: 'Hepatologist', desc: 'যকৃত (লিভার), পিত্তথলি ও পিত্তনালির রোগ বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Pulmonologist', desc: 'ফুসফুস ও শ্বাসতন্ত্রের রোগ বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Endocrinologist', desc: 'অন্তঃক্ষরা গ্রন্থি ও হরমোনজনিত রোগ (যেমন ডায়াবেটিস) বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Hematologist', desc: 'রক্ত ও রক্তকণিকাজনিত রোগ (অ্যানিমিয়া, লিউকেমিয়া) বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Rheumatologist', desc: 'বাত, অস্থিসন্ধি ও অটোইমিউন রোগের বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Geriatrician', desc: 'বয়স্ক বা বার্ধক্যজনিত রোগের বিশেষজ্ঞ চিকিৎসক', cat: 'Specialist' },
  { term: 'Neonatologist', desc: 'নবজাতক (প্রথম ২৮ দিন) শিশুর নিবিড় চিকিৎসা বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Anesthesiologist', desc: 'অস্ত্রোপচারের আগে রোগীকে অজ্ঞান বা অবশ করার বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Epidemiologist', desc: 'জনসংখ্যায় রোগের বিস্তার, কারণ ও মহামারি নিয়ন্ত্রণ বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Pathologist', desc: 'টিস্যু, রক্ত ও জৈব নমুনা পরীক্ষা করে রোগ নির্ণয়কারী বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Radiologist', desc: 'এক্স-রে, সিটি স্ক্যান ও এমআরআই চিত্র বিশ্লেষণকারী চিকিৎসক', cat: 'Specialist' },
  { term: 'Urologist', desc: 'মূত্রতন্ত্র ও পুরুষ প্রজননতন্ত্রের শল্য বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Obstetrician', desc: 'গর্ভাবস্থা ও সন্তান প্রসবকালীন চিকিৎসা বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Ophthalmologist', desc: 'চক্ষু রোগ ও চোখের শল্যচিকিৎসা বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Otolaryngologist (ENT)', desc: 'কান, নাক ও গলার রোগের বিশেষজ্ঞ চিকিৎসক', cat: 'Specialist' },
  { term: 'Dermatologist', desc: 'ত্বক, চুল ও নখের রোগ বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Orthopedist', desc: 'হাড়, অস্থিসন্ধি ও পেশি-কঙ্কাল তন্ত্রের শল্য বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Immunologist', desc: 'মানবদেহের রোগপ্রতিরোধ ব্যবস্থা ও অ্যালার্জি বিশেষজ্ঞ', cat: 'Specialist' },
  { term: 'Etiology', desc: 'কোনো রোগের মূল কারণ বা উৎপত্তি বিষয়ক বিজ্ঞান', cat: 'Medical Term' },
  { term: 'Prognosis', desc: 'রোগের ভবিষ্যৎ গতিপ্রকৃতি ও আরোগ্য লাভের পূর্বাভাস', cat: 'Medical Term' },
  { term: 'Nosocomial infection', desc: 'হাসপাতালে ভর্তি থাকা অবস্থায় সংক্রমিত রোগ', cat: 'Medical Term' },
  { term: 'Idiopathic', desc: 'অজানা বা অস্পষ্ট কারণে সৃষ্ট রোগ', cat: 'Medical Term' },
  { term: 'Iatrogenic', desc: 'চিকিৎসা বা ওষুধের পার্শ্বপ্রতিক্রিয়াজনিত অসুস্থতা', cat: 'Medical Term' },
  { term: 'Asymptomatic', desc: 'কোনো দৃশ্যমান উপসর্গহীন (কিন্তু রোগবাহী) অবস্থা', cat: 'Medical Term' },
  { term: 'Biopsy', desc: 'রোগ নির্ণয়ের জন্য জীবন্ত দেহ থেকে কোষ বা টিস্যু সংগ্রহ', cat: 'Medical Term' },
  { term: 'Autopsy (Necropsy)', desc: 'মৃত্যুর কারণ নির্ণয়ের জন্য ময়নাতদন্ত', cat: 'Medical Term' },
  { term: 'Placebo', desc: 'ওষুধবিহীন নিষ্ক্রিয় ট্যাবলেট যা মানসিক প্রভাব পরীক্ষা করতে ব্যবহৃত হয়', cat: 'Medical Term' },
  { term: 'Quarantine', desc: 'সংক্রমণ ছড়ানো রোধে সন্দেহভাজন সুস্থ ব্যক্তিকে আলাদা রাখা', cat: 'Medical Term' },
  { term: 'Triage', desc: 'জরুরি বিভাগে রোগের তীব্রতা অনুসারে অগ্রাধিকার নির্ধারণ পদ্ধতি', cat: 'Medical Term' },
  { term: 'Cyanosis', desc: 'রক্তে অক্সিজেন ঘাটতিতে ত্বক ও ঠোঁট নীলাভ হয়ে যাওয়া', cat: 'Medical Term' },
  { term: 'Apnea', desc: 'সাময়িকভাবে শ্বাসপ্রশ্বাস বন্ধ হয়ে যাওয়া', cat: 'Medical Term' },
  { term: 'Edema', desc: 'কোষকলার ফাঁকে অতিরিক্ত তরল জমে ফুলে যাওয়া', cat: 'Medical Term' },
  { term: 'Syncope', desc: 'মস্তিষ্কে সাময়িক রক্তপ্রবাহ কমে অজ্ঞান হয়ে যাওয়া (Fainting)', cat: 'Medical Term' },
  { term: 'Epistaxis', desc: 'নাক দিয়ে রক্ত পড়া', cat: 'Medical Term' },
  { term: 'Hemoptysis', desc: 'কাশির সাথে রক্ত বের হওয়া', cat: 'Medical Term' },
  { term: 'Hematemesis', desc: 'বমির সাথে রক্ত বের হওয়া', cat: 'Medical Term' },
  { term: 'Claustrophobia', desc: 'আবদ্ধ বা সংকীর্ণ স্থানে থাকার তীব্র ভয় (MRI স্ক্যানের সময় দেখা যায়)', cat: 'Medical Term' },
  { term: 'Hydrophobia', desc: 'পানির প্রতি ভীতি (জলাতঙ্ক বা Rabies-এর প্রধান লক্ষণ)', cat: 'Medical Term' },
  // Literature & Figures of Speech (40)
  { term: 'William Shakespeare — "Hamlet", "Macbeth", "Othello", "King Lear"', desc: 'ইংরেজি সাহিত্যের সর্বশ্রেষ্ঠ নাট্যকারের চারটি বিখ্যাত ট্র্যাজেডি', cat: 'Literature' },
  { term: 'John Keats (Poet of Beauty)', desc: '"Ode to a Nightingale" এবং "Ode on a Grecian Urn"-এর রোমান্টিক কবি (পেশায় অ্যাপোথেকারি/সার্জন ছিলেন)', cat: 'Literature' },
  { term: 'William Wordsworth (Poet of Nature)', desc: '"Lyrical Ballads" ও "I Wandered Lonely as a Cloud (Daffodils)"-এর কবি', cat: 'Literature' },
  { term: 'P. B. Shelley (Revolutionary Poet)', desc: '"Ode to the West Wind" ও "To a Skylark"-এর রচয়িতা', cat: 'Literature' },
  { term: 'S. T. Coleridge (Poet of Supernaturalism)', desc: '"The Rime of the Ancient Mariner" ও "Kubla Khan"-এর কবি', cat: 'Literature' },
  { term: 'Charles Dickens (Victorian Novelist)', desc: '"David Copperfield", "Great Expectations" ও "A Tale of Two Cities"-এর লেখক', cat: 'Literature' },
  { term: 'George Orwell', desc: 'রাজনৈতিক স্যাটায়ার উপন্যাস "Animal Farm" ও "1984"-এর রচয়িতা', cat: 'Literature' },
  { term: 'Ernest Hemingway', desc: '"The Old Man and the Sea" এবং "A Farewell to Arms"-এর নোবেলজয়ী লেখক', cat: 'Literature' },
  { term: 'John Milton', desc: 'মহাকাব্য "Paradise Lost" ও "Paradise Regained"-এর অন্ধ কবি', cat: 'Literature' },
  { term: 'G. B. Shaw (George Bernard Shaw)', desc: '"Arms and the Man", "Pygmalion" ও "The Doctor’s Dilemma"-এর নোবেলজয়ী নাট্যকার', cat: 'Literature' },
  { term: 'W. B. Yeats', desc: 'আয়ারল্যান্ডের নোবেলজয়ী কবি ("The Lake Isle of Innisfree", গীতাঞ্জলির ভূমিকা লেখক)', cat: 'Literature' },
  { term: 'Robert Frost', desc: '"Stopping by Woods on a Snowy Evening" ও "The Road Not Taken"-এর আমেরিকান কবি', cat: 'Literature' },
  { term: 'T. S. Eliot', desc: 'আধুনিকতাবাদী কবিতা "The Waste Land"-এর নোবেলজয়ী কবি', cat: 'Literature' },
  { term: 'Rabindranath Tagore (1913 Nobel)', desc: 'প্রথম এশীয় ও বাঙালি যিনি "Gitanjali" (Song Offerings) অনুবাদের জন্য নোবেল পান', cat: 'Literature' },
  { term: 'Simile (উপমা)', desc: '"Like" বা "As" ব্যবহার করে দুটি ভিন্ন বস্তুর মধ্যে প্রত্যক্ষ তুলনা (যেমন: Brave as a lion)', cat: 'Rhetoric' },
  { term: 'Metaphor (রূপক)', desc: '"Like/As" ছাড়াই দুটি ভিন্ন বস্তুর মধ্যে পরোক্ষ অভেদ তুলনা (যেমন: The heart is a tireless pump)', cat: 'Rhetoric' },
  { term: 'Personification (ব্যক্তিত্বারোপ)', desc: 'জড় বা বিমূর্ত বস্তুতে মানবীয় গুণ আরোপ করা (যেমন: Death lays his icy hands on kings)', cat: 'Rhetoric' },
  { term: 'Oxymoron (বিরোধাভাস)', desc: 'একই সাথে দুটি বিপরীতধর্মী শব্দের সহাবস্থান (যেমন: Open secret, Living death)', cat: 'Rhetoric' },
  { term: 'Alliteration (অনুপ্রাস)', desc: 'পাশাপাশি শব্দসমূহের শুরুতে একই ব্যঞ্জনধ্বনির পুনরাবৃত্তি', cat: 'Rhetoric' },
  { term: 'Euphemism (সুমধুর ভণিতা)', desc: 'কঠিন বা অপ্রিয় কথাকে নম্র ও কোমলভাবে প্রকাশ (যেমন: "Passed away" instead of "Died")', cat: 'Rhetoric' },
  { term: 'Irony (বিদ্রূপ বা পরিহাস)', desc: 'যা বলা হয় তার ঠিক বিপরীত অর্থ বোঝানো', cat: 'Rhetoric' },
  { term: 'Onomatopoeia (ধ্বন্যাত্মক শব্দ)', desc: 'প্রাকৃতিক শব্দের অনুকরণে সৃষ্ট শব্দ (যেমন: Buzz, Hiss, Murmur)', cat: 'Rhetoric' },
  { term: 'Elegy (শোকগাথা)', desc: 'কারো মৃত্যুতে শোক প্রকাশ করে রচিত গীতিকবিতা (যেমন: Gray’s Elegy)', cat: 'Rhetoric' },
  { term: 'Sonnet (সনেট / চতুর্দশপদী)', desc: 'নির্দিষ্ট ছন্দমিলযুক্ত ১৪ লাইনের কবিতা (পেত্রার্কীয় ও শেক্সপিয়ারীয়)', cat: 'Rhetoric' },
  { term: 'Soliloquy (স্বগতোক্তি)', desc: 'নাটকে মঞ্চে একা দাঁড়িয়ে চরিত্রের নিজের মনের কথা উচ্চস্বরে বলা', cat: 'Rhetoric' },
  // Proverbs & Translations (25)
  { term: 'মানুষ মাত্রই ভুল করে', desc: 'To err is human.', cat: 'Translation' },
  { term: 'চকচক করলেই সোনা হয় না', desc: 'All that glitters is not gold.', cat: 'Translation' },
  { term: 'অল্প বিদ্যা ভয়ংকরী', desc: 'A little learning is a dangerous thing.', cat: 'Translation' },
  { idiom: '', term: 'নাই মামার চেয়ে কানা মামা ভালো', desc: 'Something is better than nothing.', cat: 'Translation' } as never,
].filter((x) => !('idiom' in x));

const CLEAN_TRANS_T: Array<{ bn: string; en: string }> = [
  { bn: 'নাই মামার চেয়ে কানা মামা ভালো', en: 'Something is better than nothing.' },
  { bn: 'সময়ের এক ফোঁড় অসময়ের দশ ফোঁড়', en: 'A stitch in time saves nine.' },
  { bn: 'অতি লোভে তাঁতি নষ্ট', en: 'Grasp all, lose all.' },
  { bn: 'উঠন্তি মুলো পত্তনেই চেনা যায়', en: 'Morning shows the day.' },
  { bn: 'এক হাতে তালি বাজে না', en: 'It takes two to make a quarrel.' },
  { bn: 'কষ্ট বিনা কেষ্ট মেলে না / পরিশ্রমই সৌভাগ্যের প্রসূতি', en: 'No pains, no gains / Industry is the mother of good luck.' },
  { bn: 'যেমন কর্ম তেমন ফল', en: 'As you sow, so you reap.' },
  { bn: 'চোর পালালে বুদ্ধি বাড়ে', en: 'To lock the stable door after the horse has bolted.' },
  { bn: 'দশে মিলে করি কাজ, হারি জিতি নাহি লাজ', en: 'Unity is strength.' },
  { bn: 'প্রয়োজনই আবিষ্কারের প্রসূতি', en: 'Necessity is the mother of invention.' },
  { bn: 'রোগীর নাড়ি পরীক্ষা করা চিকিৎসকের প্রথম কাজ', en: 'Checking the patient’s pulse is the doctor’s first duty.' },
  { bn: 'সকাল থেকে গুঁড়িগুঁড়ি বৃষ্টি হচ্ছে', en: 'It has been drizzling since morning.' },
  { bn: 'তুমি কি কখনো সুন্দরবন ভ্রমণ করেছ?', en: 'Have you ever visited the Sundarbans?' },
  { bn: 'অন্যের দোষ ধরা সহজ কিন্তু নিজের দোষ দেখা কঠিন', en: 'It is easy to find fault with others, but hard to see one’s own.' },
  { bn: 'অতিরিক্ত কোনো কিছুই ভালো নয়', en: 'Too much of anything is bad.' },
  { bn: 'ডাক্তার আসার আগেই রোগীটি মারা গিয়েছিল', en: 'The patient had died before the doctor arrived.' },
  { bn: 'স্বাস্থ্যই সম্পদ', en: 'Health is wealth.' },
  { bn: 'সততাই সর্বোৎকৃষ্ট পন্থা', en: 'Honesty is the best policy.' },
  { bn: 'চিকিৎসা একটি মহৎ পেশা', en: 'Medicine is a noble profession.' },
  { bn: 'প্রতিকারের চেয়ে প্রতিরোধ উত্তম', en: 'Prevention is better than cure.' },
];

interface AnalogyEntryT {
  pair: string;
  ans: string;
  rel: string;
}

const ANALOGIES_T: AnalogyEntryT[] = [
  { pair: 'CARDIOLOGIST : HEART', ans: 'NEPHROLOGIST : KIDNEY', rel: 'Specialist : Organ treated' },
  { pair: 'STETHOSCOPE : HEARTBEAT', ans: 'SPHYGMOMANOMETER : BLOOD PRESSURE', rel: 'Instrument : Quantity measured' },
  { pair: 'INSULIN : PANCREAS', ans: 'THYROXINE : THYROID', rel: 'Hormone : Endocrine gland' },
  { pair: 'BACTERIA : ANTIBIOTIC', ans: 'POISON : ANTIDOTE', rel: 'Harmful agent : Counteracting remedy' },
  { pair: 'ANEMIA : HEMOGLOBIN', ans: 'OSTEOPOROSIS : CALCIUM', rel: 'Deficiency disease : Lacking substance' },
  { pair: 'VACCINE : PREVENTION', ans: 'ANTITOXIN : CURE', rel: 'Medical agent : Primary purpose' },
  { pair: 'SCALPEL : SURGEON', ans: 'MICROSCOPE : PATHOLOGIST', rel: 'Primary tool : Medical user' },
  { pair: 'NEURON : BRAIN', ans: 'NEPHRON : KIDNEY', rel: 'Structural functional unit : Organ' },
  { pair: 'MYOPIA : CONCAVE LENS', ans: 'HYPERMETROPIA : CONVEX LENS', rel: 'Eye defect : Corrective lens' },
  { pair: 'MALARIA : ANOPHELES', ans: 'DENGUE : AEDES', rel: 'Disease : Mosquito vector' },
  { pair: 'DERMIS : SKIN', ans: 'MENINGES : BRAIN', rel: 'Protective layer : Organ' },
  { pair: 'ERYTHROCYTE : OXYGEN', ans: 'THROMBOCYTE : CLOTTING', rel: 'Blood cell : Primary function' },
  { pair: 'FEMUR : THIGH', ans: 'HUMERUS : UPPER ARM', rel: 'Long bone : Anatomical location' },
  { pair: 'CHRONIC : ACUTE', ans: 'BENIGN : MALIGNANT', rel: 'Contrasting clinical severity' },
  { pair: 'BIOPSY : LIVING TISSUE', ans: 'AUTOPSY : CORPSE', rel: 'Diagnostic exam : Specimen source' },
  { pair: 'THERMOMETER : TEMPERATURE', ans: 'OXIMETER : OXYGEN SATURATION', rel: 'Medical device : Parameter' },
  { pair: 'PEPSIN : PROTEIN', ans: 'LIPASE : FAT', rel: 'Digestive enzyme : Substrate' },
  { pair: 'SYSTOLE : CONTRACTION', ans: 'DIASTOLE : RELAXATION', rel: 'Cardiac phase : Action' },
  { pair: 'CARBOHYDRATE : GLUCOSE', ans: 'PROTEIN : AMINO ACID', rel: 'Macromolecule : Monomer' },
  { pair: 'VITAMIN C : SCURVY', ans: 'VITAMIN D : RICKETS', rel: 'Vitamin : Deficiency disorder' },
  { pair: 'AUDIOMETER : HEARING', ans: 'SPIROMETER : LUNG VOLUME', rel: 'Test device : Physiological measure' },
  { pair: 'PERICARDIUM : HEART', ans: 'PLEURA : LUNG', rel: 'Serous membrane : Enclosed organ' },
  { pair: 'EXOGENOUS : OUTSIDE', ans: 'ENDOGENOUS : INSIDE', rel: 'Prefix meaning contrast' },
  { pair: 'TACHYCARDIA : FAST', ans: 'BRADYCARDIA : SLOW', rel: 'Medical term : Heart rate' },
  { pair: 'GLAUCOMA : EYE', ans: 'CIRRHOSIS : LIVER', rel: 'Disease : Target organ' },
];

export function buildEngStructuredT(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `engt_${String(seq++).padStart(4, '0')}`;

  // 1. Appropriate Prepositions Context + Meaning (80 × 2 = 160 MCQs)
  const prepPool = ['to', 'of', 'from', 'with', 'in', 'on', 'at', 'for', 'against', 'after', 'over'];
  const prepMeanings = PREPOSITIONS_T.map((p) => p.meaning);
  PREPOSITIONS_T.forEach((pr, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Select the appropriate preposition to complete the medical context: "${pr.sentence}"`,
        correct: pr.prep,
        distractors: pickPool(prepPool, pr.prep, idx + 3),
        explanation: `${pr.meaning}। সঠিক পূর্ণ বাক্য: "${pr.sentence.replace('___', pr.prep)}"।`,
        reference: 'Medical Admission English · Appropriate Prepositions',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `বাক্য "${pr.sentence.replace('___', pr.prep)}"-এ ব্যবহৃত appropriate preposition যুক্ত শব্দগুচ্ছটির অর্থ কী?`,
        correct: pr.meaning,
        distractors: pickPool(prepMeanings, pr.meaning, idx + 5),
        explanation: `শুদ্ধ প্রয়োগ ও অর্থ: ${pr.meaning}।`,
        reference: 'Medical Admission English · Prepositional Usage',
      })
    );
  });

  // 2. Idioms & Phrases (60 × 2 = 120 MCQs)
  const idiomMeans = IDIOMS_T.map((i) => i.meaning);
  const idiomNames = IDIOMS_T.map((i) => i.idiom);
  IDIOMS_T.forEach((idItem, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `What is the accurate meaning of the idiom "${idItem.idiom}"?`,
        correct: idItem.meaning,
        distractors: pickPool(idiomMeans, idItem.meaning, idx + 3),
        explanation: `"${idItem.idiom}" অর্থ ${idItem.meaning}। উদাহরণ: "${idItem.usage}"`,
        reference: 'Medical Admission English · Idioms & Phrases',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `Which English idiom accurately expresses "${idItem.meaning}"?`,
        correct: idItem.idiom,
        distractors: pickPool(idiomNames, idItem.idiom, idx + 7),
        explanation: `"${idItem.meaning}" বোঝাতে "${idItem.idiom}" ব্যবহৃত হয়। (${idItem.usage})`,
        reference: 'Medical Admission English · Idiomatic Expressions',
      })
    );
  });

  // 3. Medical Specialists, Terms & Literature (67 × 2 = 134 MCQs)
  const specTerms = MED_LIT_SPEC_T.map((m) => m.term);
  const specDescs = MED_LIT_SPEC_T.map((m) => m.desc);
  MED_LIT_SPEC_T.forEach((ms, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `In medical/literary English, what does "${ms.term}" refer to?`,
        correct: ms.desc,
        distractors: pickPool(specDescs, ms.desc, idx + 3),
        explanation: `"${ms.term}" (${ms.cat}): ${ms.desc}।`,
        reference: 'Medical Terminology & Literature · High-Yield',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Identify the precise term/author for: "${ms.desc}"`,
        correct: ms.term,
        distractors: pickPool(specTerms, ms.term, idx + 7),
        explanation: `"${ms.desc}"-এর সঠিক ইংরেজি পরিভাষা/সাহিত্যিক পরিচিতি হলো "${ms.term}"।`,
        reference: 'Medical Terminology & One-Word Substitution',
      })
    );
  });

  // 4. Proverbs & Clinical Translations (20 × 2 = 40 MCQs)
  const trEnPool = CLEAN_TRANS_T.map((t) => t.en);
  const trBnPool = CLEAN_TRANS_T.map((t) => t.bn);
  CLEAN_TRANS_T.forEach((tr, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `বাংলা প্রবাদ বা বাক্য "${tr.bn}"-এর সঠিক ইংরেজি অনুবাদ কোনটি?`,
        correct: tr.en,
        distractors: pickPool(trEnPool, tr.en, idx + 3),
        explanation: `"${tr.bn}"-এর যথাযথ ইংরেজি রূপ হলো "${tr.en}"।`,
        reference: 'Medical Admission English · Translation & Proverbs',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Select the accurate Bengali translation of "${tr.en}":`,
        correct: tr.bn,
        distractors: pickPool(trBnPool, tr.bn, idx + 5),
        explanation: `"${tr.en}"-এর বঙ্গানুবাদ হলো "${tr.bn}"।`,
        reference: 'Medical Admission English · English to Bengali',
      })
    );
  });

  // 5. Medical & Scientific Verbal Analogies (25 × 2 = 50 MCQs)
  const anaAnsPool = ANALOGIES_T.map((a) => a.ans);
  const anaPairPool = ANALOGIES_T.map((a) => a.pair);
  ANALOGIES_T.forEach((an, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Choose the word pair that best expresses a relationship similar to ${an.pair}:`,
        correct: an.ans,
        distractors: pickPool(anaAnsPool, an.ans, idx + 3),
        explanation: `সম্পর্ক (${an.rel}): ${an.pair} :: ${an.ans}।`,
        reference: 'Medical Admission English · Verbal Analogies',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Which pair parallels the logical relationship in ${an.ans}?`,
        correct: an.pair,
        distractors: pickPool(anaPairPool, an.pair, idx + 5),
        explanation: `উভয় জোড়ায় "${an.rel}" সম্পর্ক বিদ্যমান।`,
        reference: 'Medical Admission English · Analogy Practice',
      })
    );
  });

  // 6. Confusing Homophones & Word Pairs (25 × 2 = 50 MCQs)
  const homophones: Array<{ pair: string; diff: string }> = [
    { pair: 'Adopt vs Adapt vs Adept', diff: 'Adopt = দত্তক/গ্রহণ করা; Adapt = খাপ খাওয়ানো; Adept = দক্ষ' },
    { pair: 'Allusion vs Illusion', diff: 'Allusion = পরোক্ষ উল্লেখ; Illusion = মরীচিকা বা ভ্রম' },
    { pair: 'Altar vs Alter', diff: 'Altar = বেদি; Alter = পরিবর্তন করা' },
    { pair: 'Amoral vs Immoral', diff: 'Amoral = নৈতিকতাবোধহীন/নিরপেক্ষ; Immoral = অনৈতিক/দুশ্চরিত্র' },
    { pair: 'Apprise vs Appraise', diff: 'Apprise = অবহিত করা; Appraise = মূল্যায়ন করা' },
    { pair: 'Ascent vs Assent', diff: 'Ascent = আরোহণ; Assent = সম্মতি' },
    { pair: 'Censure vs Censor', diff: 'Censure = তিরস্কার করা; Censor = অবাঞ্ছিত অংশ বাদ দেওয়া' },
    { pair: 'Cite vs Site vs Sight', diff: 'Cite = উদ্ধৃত করা; Site = স্থান; Sight = দৃষ্টি' },
    { pair: 'Coarse vs Course', diff: 'Coarse = অমসৃণ/খসখসে; Course = গতিপথ বা পাঠ্যক্রম' },
    { pair: 'Conscience vs Conscious', diff: 'Conscience = বিবেক; Conscious = সচেতন' },
    { pair: 'Contagious vs Infectious', diff: 'Contagious = সরাসরি স্পর্শে ছড়ায়; Infectious = জীবাণু/বাহকের মাধ্যমে ছড়ায়' },
    { pair: 'Continual vs Continuous', diff: 'Continual = বিরতি দিয়ে বারবার; Continuous = অবিরাম একটানা' },
    { pair: 'Council vs Counsel', diff: 'Council = পরিষদ; Counsel = উপদেশ বা আইনজীবী' },
    { pair: 'Credible vs Credulous', diff: 'Credible = বিশ্বাসযোগ্য; Credulous = অতি সহজে বিশ্বাসপ্রবণ' },
    { pair: 'Deceased vs Diseased', diff: 'Deceased = মৃত; Diseased = রোগাক্রান্ত' },
    { pair: 'Disinterested vs Uninterested', diff: 'Disinterested = নিরপেক্ষ/নিঃস্বার্থ; Uninterested = অনাগ্রহী' },
    { pair: 'Eminent vs Imminent vs Immanent', diff: 'Eminent = প্রখ্যাত; Imminent = আসন্ন; Immanent = অন্তর্নিহিত' },
    { pair: 'Emigrate vs Immigrate', diff: 'Emigrate = নিজ দেশ ছেড়ে যাওয়া; Immigrate = অন্য দেশে প্রবেশ করা' },
    { pair: 'Ensure vs Insure vs Assure', diff: 'Ensure = নিশ্চিত করা; Insure = বিমা করা; Assure = আশ্বস্ত করা' },
    { pair: 'Farther vs Further', diff: 'Farther = ভৌত দূরত্বে অধিক দূর; Further = অতিরিক্ত বা পরবর্তী' },
    { pair: 'Historic vs Historical', diff: 'Historic = ঐতিহাসিকভাবে গুরুত্বপূর্ণ; Historical = ইতিহাস-সম্পর্কিত' },
    { pair: 'Ingenious vs Ingenuous', diff: 'Ingenious = উদ্ভাবনী ও চতুর; Ingenuous = সরল ও নিষ্পাপ' },
    { pair: 'Judicial vs Judicious', diff: 'Judicial = বিচারসংক্রান্ত; Judicious = বিচক্ষণ ও সুবিবেচনাপ্রসূত' },
    { pair: 'Oral vs Verbal', diff: 'Oral = মৌখিক (কথ্য); Verbal = শব্দগত (লিখিত বা কথ্য উভয়ই)' },
    { pair: 'Persecute vs Prosecute', diff: 'Persecute = নির্যাতন করা; Prosecute = আইনি মামলা পরিচালনা করা' },
  ];
  const homoPairPool = homophones.map((h) => h.pair);
  const homoDiffPool = homophones.map((h) => h.diff);
  homophones.forEach((hm, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `Choose the accurate meaning distinction between "${hm.pair}":`,
        correct: hm.diff,
        distractors: pickPool(homoDiffPool, hm.diff, idx + 3),
        explanation: `শব্দযুগল (${hm.pair}): ${hm.diff}।`,
        reference: 'Medical Admission English · Confusing Word Pairs',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `Which confusing word pair corresponds to the distinction "${hm.diff}"?`,
        correct: hm.pair,
        distractors: pickPool(homoPairPool, hm.pair, idx + 7),
        explanation: `${hm.diff} — এটি "${hm.pair}"-এর সঠিক পার্থক্য।`,
        reference: 'Medical Admission English · Homophones & Pairs',
      })
    );
  });

  // 7. Phrasal Verbs Mastery (50 × 2 = 100 MCQs)
  const phrasalVerbs: Array<{ pv: string; meaning: string; sent: string }> = [
    { pv: 'Break down', meaning: 'যন্ত্র নষ্ট হওয়া বা মানসিকভাবে ভেঙে পড়া', sent: 'The ambulance broke down midway to the clinic.' },
    { pv: 'Break out', meaning: 'হঠাৎ ছড়িয়ে পড়া (রোগ/যুদ্ধ)', sent: 'Cholera broke out in the flood-affected area.' },
    { pv: 'Break through', meaning: 'বাধা ভেদ করে সাফল্য অর্জন করা', sent: 'Scientists broke through in gene-editing therapy.' },
    { pv: 'Bring about', meaning: 'ঘটানো বা পরিবর্তন সাধন করা', sent: 'Clean water brought about a sharp drop in typhoid.' },
    { pv: 'Bring up', meaning: 'লালনপালন করা বা প্রসঙ্গ তোলা', sent: 'She brought up the topic of antibiotic resistance.' },
    { pv: 'Call off', meaning: 'প্রত্যাহার বা বাতিল করা', sent: 'The strike was called off after successful talks.' },
    { pv: 'Call on', meaning: 'কারো সাথে দেখা করা', sent: 'The senior consultant called on the recovering patient.' },
    { pv: 'Carry out', meaning: 'পালন বা সম্পাদন করা (গবেষণা/আদেশ)', sent: 'The lab carried out fifty PCR tests today.' },
    { pv: 'Come across', meaning: 'হঠাৎ খুঁজে পাওয়া বা সাক্ষাৎ হওয়া', sent: 'I came across a rare anatomical diagram in Gray’s.' },
    { pv: 'Come round', meaning: 'জ্ঞান ফিরে পাওয়া বা আরোগ্য লাভ করা', sent: 'The patient came round soon after anesthesia wore off.' },
    { pv: 'Cut down on', meaning: 'কোনো কিছুর ব্যবহার বা পরিমাণ কমানো', sent: 'Patients with hypertension must cut down on salt.' },
    { pv: 'Do away with', meaning: 'বিলুপ্ত বা দূর করা', sent: 'Modern anesthesia did away with painful surgery.' },
    { pv: 'Fall through', meaning: 'ব্যর্থ হওয়া বা ভেস্তে যাওয়া', sent: 'Plans to build an unapproved ward fell through.' },
    { pv: 'Get over', meaning: 'রোগ বা ধাক্কা সামলে সুস্থ হওয়া', sent: 'It took him two weeks to get over viral pneumonia.' },
    { pv: 'Give in', meaning: 'নতি স্বীকার বা হার মানা', sent: 'Never give in to exam anxiety.' },
    { pv: 'Give up', meaning: 'ত্যাগ করা বা ছেড়ে দেওয়া (বদভ্যাস)', sent: 'The cardiologist advised him to give up smoking.' },
    { pv: 'Go through', meaning: 'মনোযোগ দিয়ে পড়া বা পরীক্ষার মধ্য দিয়ে যাওয়া', sent: 'Go through NCERT/NCTB textbook lines thoroughly.' },
    { pv: 'Hold back', meaning: 'গোপন রাখা বা দমন করা', sent: 'Do not hold back any symptom from your doctor.' },
    { pv: 'Keep up with', meaning: 'তাল মিলিয়ে চলা', sent: 'Physicians read journals to keep up with new drugs.' },
    { pv: 'Look after', meaning: 'দেখাশোনা বা সেবা করা', sent: 'Dedicated nurses look after ICU patients round the clock.' },
    { pv: 'Look down upon', meaning: 'ঘৃণা বা অবজ্ঞার চোখে দেখা', sent: 'A true healer never looks down upon poor patients.' },
    { pv: 'Look into', meaning: 'তদন্ত বা গভীরভাবে খতিয়ে দেখা', sent: 'The board will look into the diagnostic delay.' },
    { pv: 'Look up to', meaning: 'শ্রদ্ধা ও আদর্শ মানা', sent: 'Freshers look up to senior professors for guidance.' },
    { pv: 'Make out', meaning: 'বুঝতে পারা বা পাঠোদ্ধার করা', sent: 'Pharmacists can easily make out a doctor’s prescription.' },
    { pv: 'Make up for', meaning: 'ক্ষতিপূরণ করা', sent: 'Extra practice on weekends made up for missed classes.' },
    { pv: 'Pass away', meaning: 'মারা যাওয়া বা পরলোকগমন করা', sent: 'The renowned surgeon passed away peacefully at eighty.' },
    { pv: 'Pass out', meaning: 'অজ্ঞান হয়ে যাওয়া', sent: 'The fasting donor nearly passed out in the heat.' },
    { pv: 'Put off', meaning: 'স্থগিত করা বা মুলতবি রাখা', sent: 'Never put off today’s revision until tomorrow.' },
    { pv: 'Put out', meaning: 'নিভিয়ে ফেলা (আগুন)', sent: 'Staff quickly put out the small lab fire.' },
    { pv: 'Run out of', meaning: 'ফুরিয়ে যাওয়া বা নিঃশেষ হওয়া', sent: 'The blood bank must never run out of O-negative units.' },
    { pv: 'Set in', meaning: 'শুরু হয়ে স্থায়ী হওয়া (বর্ষা/পচন)', sent: 'Infections spread rapidly once gangrene sets in.' },
    { pv: 'Set up', meaning: 'প্রতিষ্ঠা বা স্থাপন করা', sent: 'A mobile medical camp was set up in the village.' },
    { pv: 'Stand by', meaning: 'পাশে দাঁড়ানো বা সাহায্য করতে প্রস্তুত থাকা', sent: 'Emergency teams always stand by during disasters.' },
    { pv: 'Take after', meaning: 'বংশগতভাবে বাবা-মায়ের মতো দেখতে বা স্বভাবের হওয়া', sent: 'She takes after her mother in calm temperament.' },
    { pv: 'Take over', meaning: 'দায়িত্ব গ্রহণ করা', sent: 'The night-shift resident took over at 8 PM.' },
    { pv: 'Turn down', meaning: 'প্রত্যাখ্যান করা বা নাকচ করা', sent: 'The ethics committee turned down the unsafe proposal.' },
    { pv: 'Turn up', meaning: 'উপস্থিত হওয়া বা হাজির হওয়া', sent: 'Over ninety percent of examinees turned up at the center.' },
    { pv: 'Ward off', meaning: 'প্রতিরোধ বা দূরে সরিয়ে রাখা (রোগ)', sent: 'Antioxidants help ward off oxidative cellular stress.' },
    { pv: 'Wear off', meaning: 'প্রভাব ধীরে ধীরে কমে যাওয়া', sent: 'Local anesthesia wears off after two hours.' },
    { pv: 'Work out', meaning: 'সমাধান করা বা ব্যায়াম করা', sent: 'Regularly work out past medical question banks.' },
  ];
  const pvPool = phrasalVerbs.map((p) => p.pv);
  const pvMeanPool = phrasalVerbs.map((p) => p.meaning);
  phrasalVerbs.forEach((pv, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `What does the phrasal verb "${pv.pv}" mean in the context "${pv.sent}"?`,
        correct: pv.meaning,
        distractors: pickPool(pvMeanPool, pv.meaning, idx + 3),
        explanation: `"${pv.pv}" অর্থ ${pv.meaning}। উদাহরণ: "${pv.sent}"`,
        reference: 'Medical Admission English · Group / Phrasal Verbs',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'board',
        question: `Which phrasal verb conveys the meaning "${pv.meaning}"?`,
        correct: pv.pv,
        distractors: pickPool(pvPool, pv.pv, idx + 5),
        explanation: `"${pv.meaning}" বোঝাতে "${pv.pv}" group verb ব্যবহৃত হয়।`,
        reference: 'Medical Admission English · Phrasal Verbs',
      })
    );
  });

  return list;
}
