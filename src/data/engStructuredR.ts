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

interface PluralItemR {
  sing: string;
  plur: string;
  origin: string;
  meaning: string;
}

const MEDICAL_PLURALS_R: PluralItemR[] = [
  { sing: 'Alumnus', plur: 'Alumni', origin: 'Latin (-us → -i)', meaning: 'প্রাক্তন ছাত্র (পুরুষ/সমষ্টি)' },
  { sing: 'Alumna', plur: 'Alumnae', origin: 'Latin (-a → -ae)', meaning: 'প্রাক্তন ছাত্রী (নারী)' },
  { sing: 'Bacterium', plur: 'Bacteria', origin: 'Latin (-um → -a)', meaning: 'এককোষী অণুজীব / ব্যাকটেরিয়া' },
  { sing: 'Stimulus', plur: 'Stimuli', origin: 'Latin (-us → -i)', meaning: 'উদ্দীপক' },
  { sing: 'Criterion', plur: 'Criteria', origin: 'Greek (-on → -a)', meaning: 'মানদণ্ড' },
  { sing: 'Phenomenon', plur: 'Phenomena', origin: 'Greek (-on → -a)', meaning: 'প্রাকৃতিক ঘটনা বা দৃশ্য' },
  { sing: 'Diagnosis', plur: 'Diagnoses', origin: 'Greek (-is → -es)', meaning: 'রোগ নির্ণয়' },
  { sing: 'Prognosis', plur: 'Prognoses', origin: 'Greek (-is → -es)', meaning: 'রোগের পূর্বাভাস' },
  { sing: 'Analysis', plur: 'Analyses', origin: 'Greek (-is → -es)', meaning: 'বিশ্লেষণ' },
  { sing: 'Thesis', plur: 'Theses', origin: 'Greek (-is → -es)', meaning: 'গবেষণাপত্র বা মূল প্রতিপাদ্য' },
  { sing: 'Crisis', plur: 'Crises', origin: 'Greek (-is → -es)', meaning: 'সংকটকাল' },
  { sing: 'Axis', plur: 'Axes', origin: 'Latin (-is → -es)', meaning: 'অক্ষরেখা বা ২য় গ্রীবাদেশীয় কশেরুকা' },
  { sing: 'Basis', plur: 'Bases', origin: 'Greek (-is → -es)', meaning: 'ভিত্তি' },
  { sing: 'Hypothesis', plur: 'Hypotheses', origin: 'Greek (-is → -es)', meaning: 'অনুকল্প / প্রকল্প' },
  { sing: 'Vertebra', plur: 'Vertebrae', origin: 'Latin (-a → -ae)', meaning: 'কশেরুকা' },
  { sing: 'Atrium', plur: 'Atria', origin: 'Latin (-um → -a)', meaning: 'হৃৎপিণ্ডের অলিন্দ' },
  { sing: 'Alveolus', plur: 'Alveoli', origin: 'Latin (-us → -i)', meaning: 'ফুসফুসের বায়ুথলি' },
  { sing: 'Bronchus', plur: 'Bronchi', origin: 'Latin (-us → -i)', meaning: 'শ্বাসনালীর প্রধান শাখা' },
  { sing: 'Ganglion', plur: 'Ganglia', origin: 'Greek (-on → -a)', meaning: 'স্নায়ুগ্রন্থি' },
  { sing: 'Locus', plur: 'Loci', origin: 'Latin (-us → -i)', meaning: 'জিনের অবস্থান বা সঞ্চারপথ' },
  { sing: 'Focus', plur: 'Foci', origin: 'Latin (-us → -i)', meaning: 'কেন্দ্রবিন্দু' },
  { sing: 'Radius', plur: 'Radii', origin: 'Latin (-us → -i)', meaning: 'ব্যাসার্ধ বা অগ্রবাহুর অস্থি' },
  { sing: 'Nucleus', plur: 'Nuclei', origin: 'Latin (-us → -i)', meaning: 'কোষ বা পরমাণুর কেন্দ্রক' },
  { sing: 'Bacillus', plur: 'Bacilli', origin: 'Latin (-us → -i)', meaning: 'দণ্ডাকার ব্যাকটেরিয়া' },
  { sing: 'Fungus', plur: 'Fungi', origin: 'Latin (-us → -i)', meaning: 'ছত্রাক' },
  { sing: 'Syllabus', plur: 'Syllabi', origin: 'Latin (-us → -i)', meaning: 'পাঠ্যসূচি' },
  { sing: 'Corpus', plur: 'Corpora', origin: 'Latin (-us → -ora)', meaning: 'দেহ বা সংগ্রহ (যেমন Corpora quadrigemina)' },
  { sing: 'Genus', plur: 'Genera', origin: 'Latin (-us → -era)', meaning: 'জীববিজ্ঞানের গণ শ্রেণি' },
  { sing: 'Larva', plur: 'Larvae', origin: 'Latin (-a → -ae)', meaning: 'শূককীট / লার্ভা' },
  { sing: 'Antenna', plur: 'Antennae', origin: 'Latin (-a → -ae)', meaning: 'পতঙ্গের শুঙ্গ / অ্যান্টেনা' },
  { sing: 'Formula', plur: 'Formulae', origin: 'Latin (-a → -ae)', meaning: 'গাণিতিক বা রাসায়নিক সূত্র' },
  { sing: 'Appendix', plur: 'Appendices', origin: 'Latin (-ix → -ices)', meaning: 'পরিশিষ্ট বা অ্যাপেন্ডিক্স' },
  { sing: 'Index', plur: 'Indices', origin: 'Latin (-ex → -ices)', meaning: 'সূচক বা নির্ঘণ্ট' },
  { sing: 'Matrix', plur: 'Matrices', origin: 'Latin (-ix → -ices)', meaning: 'ম্যাট্রিক্স বা ধাত্র' },
  { sing: 'Vertex', plur: 'Vertices', origin: 'Latin (-ex → -ices)', meaning: 'শীর্ষবিন্দু' },
  { sing: 'Cortex', plur: 'Cortices', origin: 'Latin (-ex → -ices)', meaning: 'বহিঃস্তর বা কর্টেক্স' },
  { sing: 'Thorax', plur: 'Thoraces', origin: 'Greek (-ax → -aces)', meaning: 'বক্ষগহ্বর' },
  { sing: 'Ovum', plur: 'Ova', origin: 'Latin (-um → -a)', meaning: 'ডিম্বাণু' },
  { sing: 'Spermatozoon', plur: 'Spermatozoa', origin: 'Greek (-on → -a)', meaning: 'শুক্রাণু' },
  { sing: 'Flagellum', plur: 'Flagella', origin: 'Latin (-um → -a)', meaning: 'কোষীয় চলনসূত্র ফ্ল্যাজেলা' },
  { sing: 'Cilium', plur: 'Cilia', origin: 'Latin (-um → -a)', meaning: 'সূক্ষ্ম রোম বা সিলিয়া' },
  { sing: 'Mitochondrion', plur: 'Mitochondria', origin: 'Greek (-on → -a)', meaning: 'কোষের শক্তিঘর মাইটোকন্ড্রিয়া' },
  { sing: 'Curriculum', plur: 'Curricula', origin: 'Latin (-um → -a)', meaning: 'পাঠ্যক্রম' },
  { sing: 'Medium', plur: 'Media', origin: 'Latin (-um → -a)', meaning: 'আবাদ মাধ্যম বা গণমাধ্যম' },
  { sing: 'Datum', plur: 'Data', origin: 'Latin (-um → -a)', meaning: 'উপাত্ত' },
  { sing: 'Erratum', plur: 'Errata', origin: 'Latin (-um → -a)', meaning: 'শুদ্ধিপত্র / মুদ্রণ ত্রুটি' },
  { sing: 'Stratum', plur: 'Strata', origin: 'Latin (-um → -a)', meaning: 'ভূ-স্তর বা কলাস্তর' },
  { sing: 'Cranium', plur: 'Crania', origin: 'Latin (-um → -a)', meaning: 'করোটি' },
  { sing: 'Septum', plur: 'Septa', origin: 'Latin (-um → -a)', meaning: 'বিভেদক পর্দা বা প্রাচীর' },
  { sing: 'Serum', plur: 'Sera', origin: 'Latin (-um → -a)', meaning: 'রক্তরসের সিরাম' },
  { sing: 'Stigma', plur: 'Stigmata', origin: 'Greek (-ma → -mata)', meaning: 'গর্ভমুণ্ড বা ক্ষতচিহ্ন' },
  { sing: 'Carcinoma', plur: 'Carcinomata', origin: 'Greek (-ma → -mata)', meaning: 'আবরণী কলার ক্যান্সার' },
  { sing: 'Femur', plur: 'Femora', origin: 'Latin (-ur → -ora)', meaning: 'ঊর্বস্থি (দীর্ঘতম অস্থি)' },
  { sing: 'Viscus', plur: 'Viscera', origin: 'Latin (-us → -era)', meaning: 'অভ্যন্তরীণ অঙ্গপ্রত্যঙ্গ' },
  { sing: 'Phalanx', plur: 'Phalanges', origin: 'Greek (-nx → -nges)', meaning: 'হাত-পায়ের আঙুলের অস্থি' },
  { sing: 'Larynx', plur: 'Larynges', origin: 'Greek (-nx → -nges)', meaning: 'স্বরযন্ত্র' },
  { sing: 'Meninx', plur: 'Meninges', origin: 'Greek (-nx → -nges)', meaning: 'মস্তিষ্কের আবরণী পর্দা' },
  { sing: 'Sarcoma', plur: 'Sarcomata', origin: 'Greek (-ma → -mata)', meaning: 'যোজক কলার টিউমার/ক্যান্সার' },
  { sing: 'Nebula', plur: 'Nebulae', origin: 'Latin (-a → -ae)', meaning: 'নীহারিকা' },
  { sing: 'Oasis', plur: 'Oases', origin: 'Greek (-is → -es)', meaning: 'মরূদ্যান' },
];

interface MedRootR {
  affix: string;
  meaning: string;
  example: string;
  cat: 'Prefix' | 'Suffix' | 'Anatomical Root';
}

const MED_ROOTS_60_R: MedRootR[] = [
  { affix: 'Brady-', meaning: 'ধীর বা মন্থর (Slow)', example: 'Bradycardia (মন্থর হৃৎস্পন্দন)', cat: 'Prefix' },
  { affix: 'Tachy-', meaning: 'দ্রুত বা প্রবল গতিসম্পন্ন (Fast)', example: 'Tachycardia (দ্রুত হৃৎস্পন্দন)', cat: 'Prefix' },
  { affix: 'Dys-', meaning: 'কষ্টকর, বেদনাদায়ক বা ত্রুটিপূর্ণ (Difficult/Painful)', example: 'Dyspnea (শ্বাসকষ্ট), Dysuria', cat: 'Prefix' },
  { affix: 'Eu-', meaning: 'স্বাভাবিক, সুস্থ বা ভালো (Normal/Good)', example: 'Eupnea (স্বাভাবিক শ্বাস), Euthyroid', cat: 'Prefix' },
  { affix: 'Hyper-', meaning: 'অতিরিক্ত বা স্বাভাবিকের বেশি (Excessive)', example: 'Hypertension (উচ্চ রক্তচাপ)', cat: 'Prefix' },
  { affix: 'Hypo-', meaning: 'কম বা স্বাভাবিকের নিচে (Deficient/Below)', example: 'Hypoglycemia (রক্তে শর্করা কমে যাওয়া)', cat: 'Prefix' },
  { affix: 'Poly-', meaning: 'বহু বা অতিরিক্ত (Many/Excess)', example: 'Polyuria (অতিমূত্র), Polycythemia', cat: 'Prefix' },
  { affix: 'Oligo-', meaning: 'অল্প বা স্বল্পসংখ্যক (Few/Scanty)', example: 'Oliguria (মূত্র স্বল্পতা)', cat: 'Prefix' },
  { affix: 'Pan-', meaning: 'সকল বা সর্বব্যাপী (All/Entire)', example: 'Pandemic, Pancytopenia', cat: 'Prefix' },
  { affix: 'Peri-', meaning: 'চারপাশে বা বেষ্টনকারী (Around)', example: 'Pericardium (হৃৎপিণ্ডের আবরণ)', cat: 'Prefix' },
  { affix: 'Endo-', meaning: 'ভেতরের বা অভ্যন্তরীণ (Within/Inner)', example: 'Endocardium, Endometriosis', cat: 'Prefix' },
  { affix: 'Sub-', meaning: 'নিচে বা অধীন (Under/Beneath)', example: 'Subcutaneous (ত্বকের নিচে)', cat: 'Prefix' },
  { affix: '-ectomy', meaning: 'শল্যচিকিৎসায় কেটে সম্পূর্ণ অপসারণ (Surgical removal)', example: 'Appendectomy, Tonsillectomy', cat: 'Suffix' },
  { affix: '-otomy', meaning: 'অস্ত্রোপচারে কেটে খোলা বা ছিদ্র করা (Cutting into)', example: 'Tracheotomy, Laparotomy', cat: 'Suffix' },
  { affix: '-ostomy', meaning: 'কৃত্রিম স্থায়ী পথ বা ছিদ্রমুখ তৈরি করা (Surgical opening)', example: 'Colostomy, Tracheostomy', cat: 'Suffix' },
  { affix: '-itis', meaning: 'প্রদাহ বা সংক্রমণ (Inflammation)', example: 'Gastritis, Hepatitis, Meningitis', cat: 'Suffix' },
  { affix: '-oma', meaning: 'টিউমার বা অস্বাভাবিক বৃদ্ধি (Tumor/Swelling)', example: 'Lymphoma, Melanoma, Hematoma', cat: 'Suffix' },
  { affix: '-pathy', meaning: 'রোগ বা ব্যাধি (Disease condition)', example: 'Neuropathy, Cardiomyopathy', cat: 'Suffix' },
  { affix: '-megaly', meaning: 'অস্বাভাবিক আয়তন বৃদ্ধি (Enlargement)', example: 'Hepatomegaly, Splenomegaly', cat: 'Suffix' },
  { affix: '-penia', meaning: 'সংখ্যা বা পরিমাণে ঘাটতি (Deficiency/Decrease)', example: 'Leukopenia, Thrombocytopenia', cat: 'Suffix' },
  { affix: '-rrhea', meaning: 'অতিরিক্ত স্রাব বা প্রবাহ (Excessive flow/discharge)', example: 'Diarrhea, Rhinorrhea', cat: 'Suffix' },
  { affix: '-rrhage', meaning: 'তীব্র রক্তক্ষরণ বা ফেটে বের হওয়া (Bursting forth)', example: 'Hemorrhage, Menorrhagia', cat: 'Suffix' },
  { affix: '-uria', meaning: 'মূত্রে কোনো উপাদানের উপস্থিতি বা মূত্রাবস্থা (Urine condition)', example: 'Hematuria, Glycosuria', cat: 'Suffix' },
  { affix: '-emia', meaning: 'রক্তে কোনো উপাদানের উপস্থিতি (Blood condition)', example: 'Anemia, Bacteremia, Uremia', cat: 'Suffix' },
  { affix: '-lysis', meaning: 'বিশ্লেষণ, ভাঙন বা ধ্বংস (Destruction/Breakdown)', example: 'Hemolysis, Dialysis, Glycolysis', cat: 'Suffix' },
  { affix: '-plasty', meaning: 'শল্যচিকিৎসায় অঙ্গের পুনর্গঠন (Surgical repair)', example: 'Angioplasty, Rhinoplasty', cat: 'Suffix' },
  { affix: '-scopy', meaning: 'যন্ত্রের সাহায্যে ভেতরে পর্যবেক্ষণ (Visual examination)', example: 'Endoscopy, Laparoscopy', cat: 'Suffix' },
  { affix: '-algia', meaning: 'বেদনাদায়ক ব্যথা (Pain)', example: 'Neuralgia, Myalgia, Arthralgia', cat: 'Suffix' },
  { affix: 'Hepato-', meaning: 'যকৃত বা লিভার সম্পর্কিত (Liver)', example: 'Hepatitis, Hepatic portal vein', cat: 'Anatomical Root' },
  { affix: 'Nephro-', meaning: 'বৃক্ক বা কিডনি সম্পর্কিত (Kidney)', example: 'Nephron, Nephritis, Nephrolith', cat: 'Anatomical Root' },
  { affix: 'Osteo-', meaning: 'অস্থি বা হাড় সম্পর্কিত (Bone)', example: 'Osteoporosis, Osteoblast', cat: 'Anatomical Root' },
  { affix: 'Arthro-', meaning: 'অস্থিসন্ধি বা জয়েন্ট সম্পর্কিত (Joint)', example: 'Arthritis, Arthroscopy', cat: 'Anatomical Root' },
  { affix: 'Pneumo-', meaning: 'ফুসফুস বা বায়ু সম্পর্কিত (Lung / Air)', example: 'Pneumonia, Pneumothorax', cat: 'Anatomical Root' },
  { affix: 'Chole-', meaning: 'পিত্ত বা পিত্তরস সম্পর্কিত (Bile/Gall)', example: 'Cholecystitis, Cholelithiasis', cat: 'Anatomical Root' },
  { affix: 'Ophthalmo-', meaning: 'চক্ষু বা চোখ সম্পর্কিত (Eye)', example: 'Ophthalmoscope, Ophthalmia', cat: 'Anatomical Root' },
  { affix: 'Oto-', meaning: 'কর্ণ বা কান সম্পর্কিত (Ear)', example: 'Otitis media, Otoscope', cat: 'Anatomical Root' },
  { affix: 'Rhino-', meaning: 'নাসিকা বা নাক সম্পর্কিত (Nose)', example: 'Rhinitis, Rhinoplasty', cat: 'Anatomical Root' },
  { affix: 'Myo-', meaning: 'পেশি বা মাংসপেশি সম্পর্কিত (Muscle)', example: 'Myocardium, Myoglobin', cat: 'Anatomical Root' },
  { affix: 'Angio-', meaning: 'রক্তনালী বা বাহিকা সম্পর্কিত (Blood vessel)', example: 'Angiogram, Angiotensin', cat: 'Anatomical Root' },
  { affix: 'Leuko-', meaning: 'সাদা বা শ্বেত বর্ণের (White)', example: 'Leukocyte, Leukemia', cat: 'Anatomical Root' },
  { affix: 'Erythro-', meaning: 'লাল বা লোহিত বর্ণের (Red)', example: 'Erythrocyte, Erythropoietin', cat: 'Anatomical Root' },
  { affix: 'Phlebo-', meaning: 'শিরা সম্পর্কিত (Vein)', example: 'Phlebotomy, Thrombophlebitis', cat: 'Anatomical Root' },
  { affix: 'Blepharo-', meaning: 'চোখের পাতা বা অক্ষিপল্লব সম্পর্কিত (Eyelid)', example: 'Blepharitis', cat: 'Anatomical Root' },
  { affix: 'Spondylo-', meaning: 'মেরুদণ্ডের কশেরুকা সম্পর্কিত (Vertebra/Spine)', example: 'Spondylitis, Spondylosis', cat: 'Anatomical Root' },
  { affix: 'Glosso-', meaning: 'জিহ্বা সম্পর্কিত (Tongue)', example: 'Glossitis, Hypoglossal nerve', cat: 'Anatomical Root' },
];

interface IdiomItemR {
  idiom: string;
  meaning: string;
  sent: string;
}

const IDIOMS_80_R: IdiomItemR[] = [
  { idiom: 'A blessing in disguise', meaning: 'ছদ্মবেশী আশীর্বাদ (প্রথমে খারাপ মনে হলেও পরে ভালো)', sent: 'Failing the early practice quiz proved ___ because it exposed his weak physiology topics.' },
  { idiom: 'Acid test', meaning: 'চূড়ান্ত অগ্নিপরীক্ষা বা নির্ভুল প্রমাণ', sent: 'The timed 100-MCQ full mock exam is the true ___ of admission readiness.' },
  { idiom: 'At the eleventh hour', meaning: 'ঠিক শেষ মুহূর্তে', sent: 'Do not try to memorize unfamiliar organic reactions ___.' },
  { idiom: 'Beat around the bush', meaning: 'আসল কথা এড়িয়ে ঘুরিয়ে কথা বলা', sent: 'During medical history-taking, ask clear questions instead of ___.' },
  { idiom: 'Bite the bullet', meaning: 'দাঁতে দাঁত চেপে কঠিন কাজ মেনে নেওয়া', sent: 'Students must ___ and tackle difficult numericals rather than skipping them.' },
  { idiom: 'Blue blood', meaning: 'অভিজাত বা রাজকীয় বংশমর্যাদা', sent: 'Hard work and merit outweigh ___ in medical entrance admissions.' },
  { idiom: 'Break the ice', meaning: 'জড়তা কাটিয়ে কথাবার্তা শুরু করা', sent: 'The anatomy tutor told a brief story to ___ on the first day of dissection.' },
  { idiom: 'Burn the midnight oil', meaning: 'রাত জেগে কঠোর পড়াশোনা বা পরিশ্রম করা', sent: 'Dedicated MBBS aspirants regularly ___ while reviewing biology diagrams.' },
  { idiom: 'By fits and starts', meaning: 'অনিয়মিতভাবে / থেমে থেমে', sent: 'Studying ___ never builds lasting retention for competitive tests.' },
  { idiom: 'By leaps and bounds', meaning: 'অত্যন্ত দ্রুতগতিতে', sent: 'With daily spaced revision, her accuracy grew ___.' },
  { idiom: 'Call a spade a spade', meaning: 'স্পষ্টভাষী হয়ে সত্যকে সত্য বলা', sent: 'A reliable mentor will ___ regarding your current preparation gaps.' },
  { idiom: 'Crocodile tears', meaning: 'মায়াকান্না বা কপট শোক', sent: 'The unregulated clinic shed ___ after failing public safety inspections.' },
  { idiom: 'Cut corners', meaning: 'খরচ বা পরিশ্রম বাঁচাতে মানের সাথে আপস করা', sent: 'Surgical sterilization teams can never afford to ___.' },
  { idiom: 'Dead letter', meaning: 'অকার্যকর বা অচল আইন/নিয়ম', sent: 'Without strict enforcement, hospital sanitation rules become a ___.' },
  { idiom: 'Every inch', meaning: 'সর্বাংশে বা সম্পূর্ণরূপে', sent: 'Dr. Khan proved himself ___ a dedicated humanitarian surgeon.' },
  { idiom: 'Face the music', meaning: 'নিজের কাজের পরিণতি বা সমালোচনা সাহসের সাথে মোকাবিলা করা', sent: 'Examinees who skip negative-marking checks eventually have to ___.' },
  { idiom: 'Feather in one’s cap', meaning: 'গর্বের নতুন অর্জন বা কৃতিত্ব', sent: 'Publishing clinical research as an intern is a bright ___.' },
  { idiom: 'Fish out of water', meaning: 'অপরিচিত পরিবেশে চরম অস্বস্তিকর অবস্থা', sent: 'Without core terminology, a freshman feels like a ___ in pathology.' },
  { idiom: 'From hand to mouth', meaning: 'দিন আনে দিন খায় অবস্থা (কোনোমতে টিকে থাকা)', sent: 'Universal health coverage protects families living ___ from medical bankruptcy.' },
  { idiom: 'Get into hot water', meaning: 'বড় ঝামেলা বা বিপদে জড়িয়ে পড়া', sent: 'Prescribing unverified supplements will quickly land a practitioner ___.' },
  { idiom: 'Gift of the gab', meaning: 'বাকপটুতা বা সাবলীলভাবে কথা বলার ক্ষমতা', sent: 'Counseling anxious families requires empathy alongside the ___.' },
  { idiom: 'Hard and fast', meaning: 'অনড় বা ধরাবাঁধা (নিয়ম)', sent: 'Clinical judgment cannot always follow a ___ single-symptom rule.' },
  { idiom: 'Heart and soul', meaning: 'সর্বান্তকরণে / পূর্ণ আন্তরিকতার সাথে', sent: 'He devoted himself ___ to community immunization outreach.' },
  { idiom: 'Hit the nail on the head', meaning: 'ঠিক মূল জায়গায় আঘাত করা / একদম সঠিক কথা বলা', sent: 'Her differential diagnosis of pernicious anemia ___.' },
  { idiom: 'Hold water', meaning: 'যুক্তিতে টিকে থাকা / বিশ্বাসযোগ্য হওয়া', sent: 'Anecdotal claims without randomized trial data fail to ___.' },
  { idiom: 'In a nutshell', meaning: 'অতি সংক্ষেপে / মূল কথায়', sent: 'The professor explained the entire Krebs cycle ___ before class ended.' },
  { idiom: 'In black and white', meaning: 'লিখিত আকারে', sent: 'Every informed surgical consent must be documented ___.' },
  { idiom: 'In cold blood', meaning: 'ঠান্ডা মাথায় ও নির্মমভাবে', sent: 'Medical ethics condemns harming innocent civilians ___ during conflict.' },
  { idiom: 'In high spirits', meaning: 'অত্যন্ত প্রফুল্ল ও উৎসাহিত মেজাজে', sent: 'After acing three consecutive mock exams, the group remained ___.' },
  { idiom: 'In the nick of time', meaning: 'ঠিক শেষ মুহূর্তে (অল্পের জন্য রক্ষা)', sent: 'Epinephrine was administered ___ to reverse anaphylactic shock.' },
  { idiom: 'Ins and outs', meaning: 'খুঁটিনাটি সকল বিবরণ', sent: 'An experienced resident knows the ___ of emergency triage.' },
  { idiom: 'Keep an eye on', meaning: 'সতর্ক দৃষ্টি রাখা', sent: 'Post-op nurses closely ___ every patient’s oxygen saturation.' },
  { idiom: 'Keep one’s chin up', meaning: 'বিপদে সাহস ও মনোবল ধরে রাখা', sent: 'Even after one tough practice paper, ___ and trust your consistency.' },
  { idiom: 'Leave no stone unturned', meaning: 'চেষ্টার কোনো ত্রুটি না রাখা', sent: 'Top rankers ___ when revising textbook exceptions and tables.' },
  { idiom: 'Lion’s share', meaning: 'সবচেয়ে বড় বা সিংহভাগ অংশ', sent: 'Biology accounts for the ___ of total marks in the medical admission exam.' },
  { idiom: 'Maiden speech', meaning: 'কোনো ব্যক্তি বা সাংসদের প্রথম বক্তৃতা', sent: 'The young intern won applause during her ___ at the medical conference.' },
  { idiom: 'Make both ends meet', meaning: 'সীমিত আয়ে কোনোমতে সংসার চালানো', sent: 'Subsidized clinics ease financial strain for families struggling to ___.' },
  { idiom: 'Man of letters', meaning: 'বিদ্বান বা সাহিত্য-সংস্কৃতিমনা পণ্ডিত ব্যক্তি', sent: 'Dr. Humayun Kabir was renowned both as a physician and a ___.' },
  { idiom: 'Nip in the bud', meaning: 'অঙ্কুরেই বিনাশ করা', sent: 'Early vector surveillance helps ___ seasonal dengue outbreaks.' },
  { idiom: 'Null and void', meaning: 'বাতিল ও অকার্যকর', sent: 'Unsigned prescription slips for controlled narcotics are legally ___.' },
  { idiom: 'Once in a blue moon', meaning: 'কদাচিৎ / কালেভদ্রে', sent: 'Such an unusual congenital situs inversus case presents ___.' },
  { idiom: 'Out of the blue', meaning: 'অপ্রত্যাশিতভাবে / হঠাৎ করে', sent: 'The sudden allergic reaction appeared completely ___.' },
  { idiom: 'Part and parcel', meaning: 'অবিচ্ছেদ্য অংশ', sent: 'Night-shift empathy is ___ of clinical residency training.' },
  { idiom: 'Pros and cons', meaning: 'ভালো-মন্দ উভয় দিক (সুবিধা ও অসুবিধা)', sent: 'Always weigh the ___ of surgical intervention versus conservative care.' },
  { idiom: 'Rainy day', meaning: 'ভবিষ্যতের দুর্দিন বা জরুরি প্রয়োজনের সময়', sent: 'Smart examinees save condensed summary cards for ___ revision before the test.' },
  { idiom: 'Read between the lines', meaning: 'অপ্রকাশিত বা নিহিত অর্থ অনুধাবন করা', sent: 'Clinical examiners expect candidates to ___ of textbook footnotes.' },
  { idiom: 'Red tape', meaning: 'আমলাতান্ত্রিক দীর্ঘসূত্রিতা ও লাল ফিতার দৌরাত্ম্য', sent: 'Emergency organ transport requires cutting through unnecessary ___.' },
  { idiom: 'Rule of thumb', meaning: 'বাস্তব অভিজ্ঞতালব্ধ সাধারণ নিয়ম', sent: 'As a practical ___, double-check every negative option twice.' },
  { idiom: 'Silver lining', meaning: 'হতাশার মাঝেও আশার আলো', sent: 'Discovering a weak topic in October has a ___ — you still have time to fix it.' },
  { idiom: 'Sine die', meaning: 'অনির্দিষ্টকালের জন্য (মুলতবি)', sent: 'Because of severe flooding, campus classes were adjourned ___.' },
  { idiom: 'Spick and span', meaning: 'অত্যন্ত পরিষ্কার-পরিচ্ছন্ন ও ঝকঝকে', sent: 'Operating theaters must be maintained ___ between consecutive procedures.' },
  { idiom: 'Swan song', meaning: 'জীবনের বা কর্মজীবনের শেষ রচনা/পারফরম্যান্স', sent: 'The retiring professor’s farewell lecture on cardiac physiology was a memorable ___.' },
  { idiom: 'Through thick and thin', meaning: 'সুখে-দুঃখে সকল অবস্থায়', sent: 'Loyal study partners support each other ___ until admission day.' },
  { idiom: 'To the letter', meaning: 'অক্ষরে অক্ষরে বা হুবহুভাবে', sent: 'Lab safety manuals must be followed ___ inside biosafety suites.' },
  { idiom: 'Turn a deaf ear to', meaning: 'কর্ণপাত না করা বা উপেক্ষা করা', sent: 'Patients cannot afford to ___ persistent chest tightness.' },
  { idiom: 'Up to the mark', meaning: 'মানসম্মত বা প্রত্যাশিত মানের', sent: 'Generic tablets must be tested to verify their potency is ___.' },
  { idiom: 'White elephant', meaning: 'অত্যন্ত ব্যয়বহুল অথচ অকেজো বা বোঝাস্বরূপ সম্পত্তি', sent: 'Buying MRI scanners without trained technicians turns them into a ___.' },
  { idiom: 'Wild goose chase', meaning: 'নিষ্ফল বা পণ্ডশ্রম অনুসন্ধান', sent: 'Memorizing unverified rumors about question leaks is a pure ___.' },
  { idiom: 'With flying colors', meaning: 'গৌরবময় সাফল্যের সাথে', sent: 'Consistent practice helped her clear the MBBS entrance test ___.' },
  { idiom: 'Word for word', meaning: 'হুবহু প্রতিটি শব্দ (অক্ষরে অক্ষরে)', sent: 'Do not memorize essays ___; grasp the underlying logic first.' },
];

interface LitTransItemR {
  cat: 'Literature' | 'Figure of Speech' | 'Translation';
  q: string;
  a: string;
  wrongs: [string, string, string];
  exp: string;
}

const LIT_TRANS_80_R: LitTransItemR[] = [
  // Literature & Figures of Speech (40)
  { cat: 'Literature', q: 'Who is celebrated as the "Father of English Poetry" and authored "The Canterbury Tales"?', a: 'Geoffrey Chaucer', wrongs: ['William Shakespeare', 'Edmund Spenser', 'John Milton'], exp: 'জিওফ্রে চসার (১৩৪৩–১৪০০)-কে ইংরেজি কবিতার জনক বলা হয়।' },
  { cat: 'Literature', q: 'Who wrote the epic poem "Paradise Lost" portraying the fall of humanity?', a: 'John Milton', wrongs: ['John Dryden', 'Alexander Pope', 'William Wordsworth'], exp: '১৭শ শতাব্দীর মহাকবি জন মিল্টন ১৬৬৭ সালে "Paradise Lost" রচনা করেন।' },
  { cat: 'Literature', q: 'Which Romantic poet and qualified apothecary-surgeon wrote "Ode to a Nightingale" and "Beauty is truth, truth beauty"?', a: 'John Keats', wrongs: ['P. B. Shelley', 'S. T. Coleridge', 'Lord Byron'], exp: 'জন কিটস (১৭৯৫–১৮২১) চিকিৎসাবিদ্যায় প্রশিক্ষিত রোমান্টিক কবি ছিলেন।' },
  { cat: 'Literature', q: 'Who authored the famous tragedies "Hamlet", "Macbeth", "Othello", and "King Lear"?', a: 'William Shakespeare', wrongs: ['Christopher Marlowe', 'Ben Jonson', 'John Webster'], exp: 'এলিজাবেথীয় নাট্যকার উইলিয়াম শেক্সপিয়ার (১৫৬৪–১৬১৬)-এর চার মহা-ট্র্যাজেডি।' },
  { cat: 'Literature', q: '"Water, water, every where, / Nor any drop to drink" appears in which poem by S. T. Coleridge?', a: 'The Rime of the Ancient Mariner', wrongs: ['Kubla Khan', 'Christabel', 'Frost at Midnight'], exp: 'স্যামুয়েল টেইলর কোলরিজের বিখ্যাত ব্যালাড "The Rime of the Ancient Mariner" (১৭৯৮)।' },
  { cat: 'Literature', q: 'Which English novelist created "Oliver Twist", "David Copperfield", and "Great Expectations"?', a: 'Charles Dickens', wrongs: ['Thomas Hardy', 'William Thackeray', 'George Eliot'], exp: 'ভিক্টোরীয় যুগের শ্রেষ্ঠ ঔপন্যাসিক চার্লস ডিকেন্স।' },
  { cat: 'Literature', q: 'Who wrote the dystopian novels "1984" and "Animal Farm"?', a: 'George Orwell', wrongs: ['Aldous Huxley', 'H. G. Wells', 'Ray Bradbury'], exp: 'জর্জ অরওয়েল (এরিক আর্থার ব্লেয়ার) ১৯৪৫-এ "Animal Farm" ও ১৯৪৯-এ "1984" রচনা করেন।' },
  { cat: 'Literature', q: 'Who wrote "Pride and Prejudice", "Sense and Sensibility", and "Emma"?', a: 'Jane Austen', wrongs: ['Charlotte Brontë', 'Emily Brontë', 'Virginia Woolf'], exp: 'জেন অস্টেন ১৮–১৯শ শতাব্দীর বাস্তবধর্মী পারিবারিক উপন্যাসের অগ্রদূত।' },
  { cat: 'Literature', q: '"To be, or not to be: that is the question" is a famous soliloquy spoken by:', a: 'Prince Hamlet', wrongs: ['Macbeth', 'Othello', 'Julius Caesar'], exp: 'উইলিয়াম শেক্সপিয়ারের "Hamlet" নাটকের ৩য় অঙ্কের ১ম দৃশ্যের স্বগতোক্তি।' },
  { cat: 'Literature', q: 'Which American Nobel laureate wrote "The Old Man and the Sea" and "A Farewell to Arms"?', a: 'Ernest Hemingway', wrongs: ['F. Scott Fitzgerald', 'William Faulkner', 'John Steinbeck'], exp: 'আর্নেস্ট হেমিংওয়ে ১৯৫৪ সালে সাহিত্যে নোবেল পুরস্কার পান।' },
  { cat: 'Literature', q: 'Who translated Rabindranath Tagore’s "Gitanjali" and wrote the introduction to its 1912 English edition?', a: 'W. B. Yeats wrote the introduction (Tagore translated it himself)', wrongs: ['T. S. Eliot translated and introduced it', 'Robert Frost translated it', 'Ezra Pound wrote the original poems'], exp: 'রবীন্দ্রনাথ নিজেই ইংরেজিতে অনুবাদ করেন ("Song Offerings") এবং আইরিশ কবি ডব্লিউ. বি. ইয়েটস ভূমিকা লেখেন।' },
  { cat: 'Literature', q: 'Who wrote "The Waste Land" (1922) and "The Love Song of J. Alfred Prufrock"?', a: 'T. S. Eliot', wrongs: ['W. H. Auden', 'Philip Larkin', 'Dylan Thomas'], exp: 'আধুনিকতাবাদী কবি টি. এস. এলিয়ট (১৯৪৮ সালে সাহিত্যে নোবেল)।' },
  { cat: 'Literature', q: 'Which Irish dramatist wrote "Pygmalion", "Arms and the Man", and "Man and Superman"?', a: 'George Bernard Shaw', wrongs: ['Oscar Wilde', 'Samuel Beckett', 'J. M. Synge'], exp: 'জর্জ বার্নার্ড শ (১৯২৫ সালে নোবেল পুরস্কার ও পরে অস্কার বিজয়ী)।' },
  { cat: 'Literature', q: 'Who is known as the "Poet of Nature" and co-authored "Lyrical Ballads" (1798) launching the Romantic Age?', a: 'William Wordsworth', wrongs: ['John Keats', 'Robert Browning', 'Alfred Tennyson'], exp: 'উইলিয়াম ওয়ার্ডসওয়ার্থ ও কোলরিজের "Lyrical Ballads" ইংরেজি সাহিত্যে রোমান্টিক যুগের সূচনা করে।' },
  { cat: 'Literature', q: 'Who authored "The Origin of Species" (1859), a landmark Victorian non-fiction treatise on evolution?', a: 'Charles Darwin', wrongs: ['Gregor Mendel', 'Francis Bacon', 'Thomas Malthus'], exp: 'চার্লস ডারউইনের প্রাকৃতিক নির্বাচন তত্ত্বের ভিত্তিগ্রন্থ।' },
  { cat: 'Literature', q: 'Which Victorian poet wrote "Ulysses" ("To strive, to seek, to find, and not to yield") and "In Memoriam"?', a: 'Alfred, Lord Tennyson', wrongs: ['Matthew Arnold', 'Robert Browning', 'Rudyard Kipling'], exp: 'আলফ্রেড লর্ড টেনিসন ভিক্টোরীয় যুগের রাজকবি (Poet Laureate) ছিলেন।' },
  { cat: 'Literature', q: 'Who wrote the novel "Frankenstein" (1818), often considered the first science-fiction medical ethics tale?', a: 'Mary Shelley', wrongs: ['Bram Stoker', 'R. L. Stevenson', 'H. G. Wells'], exp: 'মেরি শেলি (পি. বি. শেলির স্ত্রী) ১৯ বছর বয়সে "Frankenstein" রচনা করেন।' },
  { cat: 'Literature', q: 'Who wrote "Dr. Jekyll and Mr. Hyde" and "Treasure Island"?', a: 'Robert Louis Stevenson', wrongs: ['Arthur Conan Doyle', 'Edgar Allan Poe', 'Daniel Defoe'], exp: 'স্কটিশ লেখক রবার্ট লুই স্টিভেনসন।' },
  { cat: 'Literature', q: 'Who is called the "Father of English Essay" ("Of Studies" — Reading maketh a full man)?', a: 'Francis Bacon', wrongs: ['Joseph Addison', 'Charles Lamb', 'Jonathan Swift'], exp: 'ফ্রান্সিস বেকন (১৫৬১–১৬২৬) সংক্ষিপ্ত ও সুভাষিত ইংরেজি প্রবন্ধের জনক।' },
  { cat: 'Literature', q: '"A Passage to India" was written by which British novelist?', a: 'E. M. Forster', wrongs: ['Rudyard Kipling', 'Joseph Conrad', 'Graham Greene'], exp: 'ই. এম. ফরস্টার ১৯২৪ সালে "A Passage to India" রচনা করেন।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "The stethoscope became the silent witness in the ICU."', a: 'Personification', wrongs: ['Simile', 'Oxymoron', 'Onomatopoeia'], exp: 'জড় বস্তু ("stethoscope")-কে মানুষের গুণ ("witness") দেওয়ায় এটি Personification।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "Her memory was as sharp as a surgeon’s scalpel."', a: 'Simile', wrongs: ['Metaphor', 'Alliteration', 'Paradox'], exp: '"As ... as" বা "like" দিয়ে দুটি ভিন্ন বস্তুর সরাসরি তুলনা করলে Simile হয়।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "Sleep is nature’s gentle physician."', a: 'Metaphor', wrongs: ['Simile', 'Hyperbole', 'Pun'], exp: '"like/as" ছাড়াই সরাসরি অভেদ কল্পনা ("Sleep is ... physician") করলে Metaphor হয়।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech in "deafening silence" or "cruel kindness":', a: 'Oxymoron', wrongs: ['Euphemism', 'Metonymy', 'Anaphora'], exp: 'পাশাপাশি দুটি পরস্পরবিরোধী শব্দের সমাহারকে Oxymoron বলে।' },
  { cat: 'Figure of Speech', q: 'Using "the White Coat" to refer to the entire medical profession is an example of:', a: 'Metonymy', wrongs: ['Simile', 'Apostrophe', 'Hyperbole'], exp: 'সংশ্লিষ্ট প্রতীকের মাধ্যমে মূল বিষয় বা পেশা বোঝানোকে Metonymy বলে।' },
  { cat: 'Figure of Speech', q: 'Saying "He passed away peacefully" instead of "He died" is an example of:', a: 'Euphemism', wrongs: ['Irony', 'Hyperbole', 'Litotes'], exp: 'কঠোর বা অপ্রীতিকর সত্যকে কোমল ও মার্জিত ভাষায় প্রকাশ করাকে Euphemism বলে।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "I have told you a million times to sanitize your hands!"', a: 'Hyperbole', wrongs: ['Litotes', 'Synecdoche', 'Oxymoron'], exp: 'গুরুত্ব বোঝাতে অতিরঞ্জন করাকে Hyperbole (অতিশয়োক্তি) বলে।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "Buzzing bees and hissing steam filled the botanical garden."', a: 'Onomatopoeia', wrongs: ['Assonance', 'Paradox', 'Chiasmus'], exp: 'প্রাকৃতিক ধ্বনির অনুকরণে শব্দ গঠন ("buzzing", "hissing") হলো Onomatopoeia।' },
  { cat: 'Figure of Speech', q: 'Identify the figure of speech: "The child is father of the man" (Wordsworth):', a: 'Paradox', wrongs: ['Simile', 'Onomatopoeia', 'Euphemism'], exp: 'আপাতদৃষ্টিতে স্ববিরোধী মনে হলেও গভীর সত্য বহনকারী উক্তিকে Paradox বলে।' },
  { cat: 'Figure of Speech', q: '"Not a bad score at all" (meaning a very good score) uses understatement via negation called:', a: 'Litotes', wrongs: ['Hyperbole', 'Apostrophe', 'Allusion'], exp: 'নঞর্থক শব্দের মাধ্যমে ইতিবাচক ভাব জোরালোভাবে প্রকাশ করার অলংকার হলো Litotes।' },

  // Translations (30 high-yield medical/academic BD admission Bengali -> English)
  { cat: 'Translation', q: 'Translate into accurate English: "সে চিকিৎসক হওয়ার তীব্র আকাঙ্ক্ষা পোষণ করে।"', a: 'She aspires to become a physician.', wrongs: ['She is aspiring for a doctor.', 'She wishes that she becomes physician.', 'She hopes becoming a physician.'], exp: '"Aspire to + V1" (বা "aspire after/to + Noun") উচ্চাকাঙ্ক্ষা বোঝাতে প্রমিত ব্যবহার।' },
  { cat: 'Translation', q: 'Translate into accurate English: "রোগীটি কলেরায় মারা গেছে।"', a: 'The patient died of cholera.', wrongs: ['The patient died from cholera.', 'The patient died by cholera.', 'The patient has died with cholera.'], exp: 'রোগে মারা যাওয়া বোঝাতে "die of + disease" বসে।' },
  { cat: 'Translation', q: 'Translate into accurate English: "সকাল থেকে গুঁড়ি গুঁড়ি বৃষ্টি হচ্ছে।"', a: 'It has been drizzling since morning.', wrongs: ['It is drizzling from morning.', 'It was raining cats and dogs since morning.', 'It drizzles since morning.'], exp: '"গুঁড়ি গুঁড়ি বৃষ্টি হওয়া" = drizzle; অতীতে শুরু হয়ে এখনো চলমান থাকায় Present Perfect Continuous ("has been drizzling since morning")।' },
  { cat: 'Translation', q: 'Translate into accurate English: "মানুষ মাত্রই ভুল করে।"', a: 'To err is human.', wrongs: ['Every man does mistakes.', 'Human are always wrong.', 'Men only make error.'], exp: 'আলেকজান্ডার পোপের বিখ্যাত প্রবচন ও প্রমিত অনুবাদ: "To err is human."' },
  { cat: 'Translation', q: 'Translate into accurate English: "রোগ নিরাময়ের চেয়ে রোগ প্রতিরোধ করা উত্তম।"', a: 'Prevention is better than cure.', wrongs: ['Preventing is best than curing.', 'Disease prevention beats medicine.', 'To prevent is good than cure.'], exp: 'প্রচলিত মেডিকেল প্রবাদ: "Prevention is better than cure."' },
  { cat: 'Translation', q: 'Translate into accurate English: "তার রক্তচাপ পরীক্ষা করা প্রয়োজন।"', a: 'Her blood pressure needs checking.', wrongs: ['Her blood pressure needs to check.', 'She needs checking her blood pressure by self.', 'Blood pressure wants to check.'], exp: 'বস্তুর পর "needs + V-ing" (= needs to be checked) Passive অর্থে ব্যবহৃত হয়।' },
  { cat: 'Translation', q: 'Translate into accurate English: "আমি অপমান অপেক্ষা মৃত্যুকে অধিক পছন্দ করি।"', a: 'I prefer death to dishonor.', wrongs: ['I prefer death than dishonor.', 'I more prefer death from dishonor.', 'I choose death over than dishonor.'], exp: '"Prefer + Noun + to + Noun" প্রমিত গঠন।' },
  { cat: 'Translation', q: 'Translate into accurate English: "যেমন কর্ম তেমন ফল।"', a: 'As you sow, so you reap.', wrongs: ['Like work, like result.', 'What you do, you get same.', 'Doing good brings same fruit.'], exp: 'চিরাচরিত প্রবাদ: "As you sow, so you reap."' },
  { cat: 'Translation', q: 'Translate into accurate English: "অসময়ের বন্ধুই প্রকৃত বন্ধু।"', a: 'A friend in need is a friend indeed.', wrongs: ['A bad time friend is real friend.', 'Friends at crisis are true.', 'A friend in sorrow makes real friend.'], exp: 'প্রমিত ইংরেজি প্রবাদ: "A friend in need is a friend indeed."' },
  { cat: 'Translation', q: 'Translate into accurate English: "এক হাতে তালি বাজে না।"', a: 'It takes two to make a quarrel.', wrongs: ['One hand cannot clap sound.', 'Clapping needs double hand.', 'Single hand does not make clap.'], exp: 'ভাবানুবাদ প্রবাদ: "It takes two to make a quarrel."' },
  { cat: 'Translation', q: 'Translate into accurate English: "সময় ও স্রোত কারো জন্য অপেক্ষা করে না।"', a: 'Time and tide wait for none.', wrongs: ['Time and wave waits for nobody.', 'Time with tide do not wait.', 'Times and tides never waits anyone.'], exp: '"Time and tide wait for none" (এখানে একাধিক ধারণা অর্থে "wait" বহুবচন ক্রিয়া প্রমিত রূপ)।' },
  { cat: 'Translation', q: 'Translate into accurate English: "ডাক্তার আসিবার পূর্বেই রোগী মারা গেল।"', a: 'The patient had died before the doctor came.', wrongs: ['The patient died before the doctor had come.', 'The patient was dead before doctor comes.', 'Before the doctor came, the patient died.'], exp: 'অতীতে দুটি কাজের মধ্যে আগে সংঘটিত কাজটি ("মারা গেল") Past Perfect এবং পরেরটি Past Indefinite হয়।' },
  { cat: 'Translation', q: 'Translate into accurate English: "সে সাঁতার জানে না।"', a: 'He does not know how to swim.', wrongs: ['He does not know to swim.', 'He cannot know swimming.', 'He did not learn swim.'], exp: 'দক্ষতা বা পদ্ধতি জানা বোঝাতে "know + how to + V1" বসে।' },
  { cat: 'Translation', q: 'Translate into accurate English: "আমার জ্বর জ্বর লাগছে।"', a: 'I feel feverish.', wrongs: ['I am feeling fever fever.', 'Fever is touching me.', 'I have a feverish feeling like.'], exp: '"জ্বর জ্বর ভাব" বোঝাতে প্রমিত Adjective "feverish" ("I feel feverish") ব্যবহৃত হয়।' },
  { cat: 'Translation', q: 'Translate into accurate English: "চিকিৎসা পেশায় সততা অপরিহার্য।"', a: 'Integrity is indispensable in the medical profession.', wrongs: ['Honesty is necessary to doctor job.', 'Truthfulness is essential for medicals.', 'Integrity makes indispensable to doctor.'], exp: '"অপরিহার্য" = indispensable; সৎ ও নীতিবান চরিত্র = integrity।' },
  { cat: 'Translation', q: 'Translate into accurate English: "তাড়াতাড়ি হাঁটো পাছে ট্রেন মিস করো।"', a: 'Walk fast lest you should miss the train.', wrongs: ['Walk fast lest you will not miss the train.', 'Hurry up lest you miss not train.', 'Walk fast otherwise you would miss train.'], exp: '"Lest ... should + V1" প্রমিত গঠন।' },
  { cat: 'Translation', q: 'Translate into accurate English: "আমরা এখনো আমাদের জাতীয় কর্তব্য ভুলে যাইনি।"', a: 'We have not yet forgotten our national duty.', wrongs: ['We did not forgot our national duty yet.', 'We are not forgetting national duty yet.', 'Yet we do not forget our national duty.'], exp: '"এখনো না" অর্থে Present Perfect Tense-এ "have not yet + V3" ব্যবহৃত হয়।' },
  { cat: 'Translation', q: 'Translate into accurate English: "পরিশ্রম সৌভাগ্যের প্রসূতি।"', a: 'Industry is the mother of good luck.', wrongs: ['Hard work is father of luck.', 'Labor makes fortune mother.', 'Diligence brings mother fortune.'], exp: 'বিখ্যাত প্রমিত প্রবাদ: "Industry is the mother of good luck."' },
  { cat: 'Translation', q: 'Translate into accurate English: "অতি লোভে তাঁতি নষ্ট।"', a: 'Grasp all, lose all.', wrongs: ['Too much greed destroys weaver.', 'Extreme greed kills the man.', 'Wanting everything breaks loom.'], exp: 'প্রমিত প্রবাদ: "Grasp all, lose all."' },
  { cat: 'Translation', q: 'Translate into accurate English: "ঢাকা বাংলাদেশের বৃহত্তম শহরগুলোর অন্যতম।"', a: 'Dhaka is one of the largest cities in Bangladesh.', wrongs: ['Dhaka is one of the largest city in Bangladesh.', 'Dhaka is largest among cities of Bangladesh.', 'Dhaka is the one largest city in Bangladesh.'], exp: '"One of the + Superlative + Plural Noun (cities)"।' },
];

export function buildEngStructuredR(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `engsr_${String(seq++).padStart(4, '0')}`;

  // 1. Irregular Medical/Latin Plurals & Singulars (60 × 2 = 120 MCQs)
  const plurPool = MEDICAL_PLURALS_R.map((p) => p.plur);
  const singPool = MEDICAL_PLURALS_R.map((p) => p.sing);
  MEDICAL_PLURALS_R.forEach((p, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `What is the accurate academic PLURAL form of "${p.sing}" (${p.meaning})?`,
        correct: p.plur,
        distractors: [`${p.sing}s`, `${p.sing}es`, ...pickPool(plurPool, p.plur, idx + 3)].slice(0, 3),
        explanation: `${p.origin} নিয়ম অনুযায়ী "${p.sing}"-এর বহুবচন হলো "${p.plur}"।`,
        reference: 'Medical Admission English · Irregular Plurals',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Identify the SINGULAR form corresponding to the plural noun "${p.plur}":`,
        correct: p.sing,
        distractors: pickPool(singPool, p.sing, idx + 5),
        explanation: `"${p.plur}" বহুবচনটির একবচন রূপ হলো "${p.sing}" (${p.meaning})।`,
        reference: 'Medical Admission English · Classical Singular-Plural',
      })
    );
  });

  // 2. Medical Roots, Prefixes & Suffixes (45 × 2 = 90 MCQs)
  const rootMeaningPool = MED_ROOTS_60_R.map((r) => r.meaning);
  const rootAffixPool = MED_ROOTS_60_R.map((r) => r.affix);
  MED_ROOTS_60_R.forEach((r, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `In clinical terminology (${r.cat}), what does the root/affix "${r.affix}" signify (e.g., ${r.example})?`,
        correct: r.meaning,
        distractors: pickPool(rootMeaningPool, r.meaning, idx + 2),
        explanation: `"${r.affix}" অর্থ: ${r.meaning}। উদাহরণ: ${r.example}।`,
        reference: 'Medical Admission English · Clinical Roots & Affixes',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Which medical ${r.cat.toLowerCase()} matches the meaning "${r.meaning}"?`,
        correct: r.affix,
        distractors: pickPool(rootAffixPool, r.affix, idx + 4),
        explanation: `"${r.meaning}" বোঝাতে "${r.affix}" ব্যবহৃত হয় (যেমন: ${r.example})।`,
        reference: 'Medical Admission English · Root Identification',
      })
    );
  });

  // 3. Idioms & Phrases (60 × 2 = 120 MCQs)
  const idiomMeaningPool = IDIOMS_80_R.map((i) => i.meaning);
  const idiomPhrasePool = IDIOMS_80_R.map((i) => i.idiom);
  IDIOMS_80_R.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `What is the accurate meaning of the idiom "${item.idiom}"?`,
        correct: item.meaning,
        distractors: pickPool(idiomMeaningPool, item.meaning, idx + 3),
        explanation: `"${item.idiom}" অর্থ: ${item.meaning}।`,
        reference: 'Medical Admission English · High-Yield Idioms',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Choose the right idiom to complete the sentence: "${item.sent}"`,
        correct: item.idiom,
        distractors: pickPool(idiomPhrasePool, item.idiom, idx + 6),
        explanation: `বাক্যের ভাব অনুযায়ী "${item.idiom}" (${item.meaning}) সঠিক।`,
        reference: 'Medical Admission English · Idiomatic Usage',
      })
    );
  });

  // 4. Literature, Figures of Speech & Translations (50 MCQs)
  LIT_TRANS_80_R.forEach((lt) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: lt.q,
        correct: lt.a,
        distractors: lt.wrongs,
        explanation: lt.exp,
        reference: `Medical Admission English · ${lt.cat}`,
      })
    );
  });

  // 5. Clinical Latin Abbreviations & Prescription Terms (30 × 2 = 60 MCQs)
  const rxTerms: Array<{ abbr: string; latin: string; meaning: string }> = [
    { abbr: 'Rx', latin: 'Recipe', meaning: 'Take / চিকিৎসকের ব্যবস্থাপত্রের সূচনা প্রতীক' },
    { abbr: 'Stat', latin: 'Statim', meaning: 'অবিলম্বে / তাৎক্ষণিকভাবে (Immediately)' },
    { abbr: 'PRN', latin: 'Pro re nata', meaning: 'প্রয়োজন অনুযায়ী (As needed)' },
    { abbr: 'BID', latin: 'Bis in die', meaning: 'দিনে দুবার (Twice a day)' },
    { abbr: 'TID', latin: 'Ter in die', meaning: 'দিনে তিনবার (Three times a day)' },
    { abbr: 'QID', latin: 'Quater in die', meaning: 'দিনে চারবার (Four times a day)' },
    { abbr: 'OD', latin: 'Omni die / Oculus dexter', meaning: 'দিনে একবার / ডান চোখ' },
    { abbr: 'OS', latin: 'Oculus sinister', meaning: 'বাম চোখ (Left eye)' },
    { abbr: 'OU', latin: 'Oculus uterque', meaning: 'উভয় চোখ (Both eyes)' },
    { abbr: 'PO', latin: 'Per os', meaning: 'মুখে খাওয়ার ওষুধ (By mouth)' },
    { abbr: 'NPO', latin: 'Nil per os', meaning: 'মুখে কিছু খাওয়া নিষেধ (Nothing by mouth)' },
    { abbr: 'AC', latin: 'Ante cibum', meaning: 'খাবারের আগে (Before meals)' },
    { abbr: 'PC', latin: 'Post cibum', meaning: 'খাবারের পরে (After meals)' },
    { abbr: 'HS', latin: 'Hora somni', meaning: 'ঘুমানোর সময় / রাতে (At bedtime)' },
    { abbr: 'IM', latin: 'Intramuscular', meaning: 'পেশির অভ্যন্তরে ইনজেকশন' },
    { abbr: 'IV', latin: 'Intravenous', meaning: 'শিরার অভ্যন্তরে ইনজেকশন বা স্যালাইন' },
    { abbr: 'SC / SQ', latin: 'Subcutaneous', meaning: 'ত্বকের ঠিক নিচে (যেমন ইনসুলিন)' },
    { abbr: 'SOS', latin: 'Si opus sit', meaning: 'জরুরি প্রয়োজন হলে (If necessary)' },
    { abbr: 'q.d.', latin: 'Quaque die', meaning: 'প্রতিদিন একবার (Every day)' },
    { abbr: 'q.h.', latin: 'Quaque hora', meaning: 'প্রতি ঘণ্টায় (Every hour)' },
    { abbr: 'e.g.', latin: 'Exempli gratia', meaning: 'উদাহরণস্বরূপ (For example)' },
    { abbr: 'i.e.', latin: 'Id est', meaning: 'অর্থাৎ / তা হলো (That is)' },
    { abbr: 'et al.', latin: 'Et alii', meaning: 'এবং অন্যান্য সহলেখক (And others)' },
    { abbr: 'etc.', latin: 'Et cetera', meaning: 'ইত্যাদি / এবং অন্যান্য সমজাতীয়' },
    { abbr: 'vs.', latin: 'Versus', meaning: 'বিপরীতে / বনাম (Against)' },
    { abbr: 'N.B.', latin: 'Nota bene', meaning: 'বিশেষ দ্রষ্টব্য / মনোযোগ দিয়ে লক্ষ করুন' },
    { abbr: 'A.M.', latin: 'Ante meridiem', meaning: 'মধ্যাহ্নের পূর্বে (রাত ১২টা থেকে দুপুর ১২টা)' },
    { abbr: 'P.M.', latin: 'Post meridiem', meaning: 'মধ্যাহ্নের পরে (দুপুর ১২টা থেকে রাত ১২টা)' },
    { abbr: 'A.D.', latin: 'Anno Domini', meaning: 'খ্রিস্টাব্দ (In the year of the Lord)' },
    { abbr: 'Curriculum Vitae (CV)', latin: 'Course of life', meaning: 'জীবনবৃত্তান্ত' },
  ];
  const rxMeanPool = rxTerms.map((x) => x.meaning);
  const rxAbbrPool = rxTerms.map((x) => `${x.abbr} (${x.latin})`);
  rxTerms.forEach((rx, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_med_lit_trans',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: `In medical prescriptions & academic English, what does "${rx.abbr}" (${rx.latin}) denote?`,
        correct: rx.meaning,
        distractors: pickPool(rxMeanPool, rx.meaning, idx + 2),
        explanation: `"${rx.abbr}" (ল্যাটিন: ${rx.latin}) অর্থ: ${rx.meaning}।`,
        reference: 'Medical Admission English · Prescription & Academic Latin',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: 'eng_vocab_prep',
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'dental',
        question: `Which clinical/academic abbreviation stands for "${rx.meaning}"?`,
        correct: `${rx.abbr} (${rx.latin})`,
        distractors: pickPool(rxAbbrPool, `${rx.abbr} (${rx.latin})`, idx + 4),
        explanation: `"${rx.meaning}" বোঝাতে "${rx.abbr}" (${rx.latin}) ব্যবহৃত হয়।`,
        reference: 'Medical Admission English · Clinical Abbreviations',
      })
    );
  });

  // 6. Voice, Narration & Gender / Collective Noun High-Yield Bank (80 MCQs)
  const miscDrills: Array<{ cat: string; ch: string; q: string; a: string; wrongs: [string, string, string]; exp: string }> = [
    { cat: 'Collective Noun', ch: 'eng_medical', q: 'What is the collective noun for a group of doctors or physicians attending a medical seminar?', a: 'A panel / corps / faculty of physicians', wrongs: ['A flock of physicians', 'A herd of physicians', 'A swarm of physicians'], exp: 'চিকিৎসক বা বিশেষজ্ঞ দলের ক্ষেত্রে "panel / faculty / board / corps" ব্যবহৃত হয়।' },
    { cat: 'Collective Noun', ch: 'eng_medical', q: 'Choose the right collective noun: "A ___ of judges delivered the ethics verdict."', a: 'bench', wrongs: ['pride', 'school', 'pack'], exp: 'বিচারকমণ্ডলীর সমষ্টিকে "A bench of judges / jury" বলে।' },
    { cat: 'Collective Noun', ch: 'eng_medical', q: 'Choose the right collective noun: "The pathologist photographed a ___ of bacteria under the lens."', a: 'colony', wrongs: ['fleet', 'gaggle', 'troop'], exp: 'ব্যাকটেরিয়া বা ছত্রাকের সমষ্টিকে "colony / culture" বলে।' },
    { cat: 'Collective Noun', ch: 'eng_medical', q: 'Choose the right collective noun: "The ambulance yielded to a ___ of military vehicles."', a: 'convoy', wrongs: ['choir', 'sheaf', 'bunch'], exp: 'একসাথে যাত্রারত যানবাহনের সারি = "convoy"।' },
    { cat: 'Gender', ch: 'eng_med_lit_trans', q: 'What is the feminine gender of "Executor" (will/estate)?', a: 'Executrix', wrongs: ['Executress', 'Executora', 'Executine'], exp: '"Executor"-এর প্রমিত ল্যাটিন-ভিত্তিক স্ত্রীলিঙ্গ হলো "Executrix"।' },
    { cat: 'Gender', ch: 'eng_med_lit_trans', q: 'What is the feminine gender of "Bachelor"?', a: 'Spinster / Maid', wrongs: ['Bachelorette only in US slang', 'Widow', 'Matron'], exp: 'প্রথাগত ব্যাকরণে "Bachelor"-এর বিপরীত হলো "Spinster / Maid"।' },
    { cat: 'Gender', ch: 'eng_med_lit_trans', q: 'Which of the following nouns is always considered "Common Gender"?', a: 'Physician / Patient / Infant', wrongs: ['Waitress', 'Rooster', 'Countess'], exp: '"Physician", "Doctor", "Patient", "Infant" নারী ও পুরুষ উভয়কেই বোঝায় (Common Gender)।' },
    { cat: 'Degree', ch: 'eng_medical', q: 'Identify the positive form of "Nothing else in surgery is as vital as asepsis."', a: 'Asepsis is the most vital thing in surgery.', wrongs: ['Asepsis is more vital than most things.', 'Very few things are as vital as asepsis.', 'Asepsis is so vital than anything else.'], exp: 'দুটো ভিন্ন দিক থেকে সুপারলেটিভ রূপান্তর: "No other ... as X as Y" = "Y is the most X"।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'ANEMIA : BLOOD :: HYPOXIA : ___', a: 'OXYGEN', wrongs: ['GLUCOSE', 'CALCIUM', 'INSULIN'], exp: 'রক্তের ঘাটতি Anemia হলে অক্সিজেনের ঘাটতি হলো Hypoxia।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'CARDIOLOGIST : HEART :: NEPHROLOGIST : ___', a: 'KIDNEY', wrongs: ['BRAIN', 'LIVER', 'SKIN'], exp: 'Cardiologist হৃদরোগের চিকিৎসক; Nephrologist কিডনি বা বৃক্কের চিকিৎসক।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'ANTIDOTE : POISON :: ANTIPYRETIC : ___', a: 'FEVER', wrongs: ['INFECTION', 'BLEEDING', 'ANXIETY'], exp: 'Antidote বিষের প্রতিষেধক; Antipyretic জ্বর প্রশমক।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'STETHOSCOPE : AUSCULTATION :: SPHYGMOMANOMETER : ___', a: 'BLOOD PRESSURE', wrongs: ['TEMPERATURE', 'BLOOD GLUCOSE', 'BRAIN WAVES'], exp: 'Stethoscope দিয়ে শ্রবণ-পরীক্ষা (Auscultation) এবং Sphygmomanometer দিয়ে রক্তচাপ মাপা হয়।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'BIOPSY : LIVING TISSUE :: AUTOPSY : ___', a: 'DECEASED BODY', wrongs: ['LIVE BLOOD', 'BACTERIAL CULTURE', 'URINE SAMPLE'], exp: 'Biopsy জীবিত কোষ/কলা পরীক্ষা; Autopsy মৃতদেহ ময়নাতদন্ত।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'HEPATITIS : LIVER :: ENCEPHALITIS : ___', a: 'BRAIN', wrongs: ['HEART', 'STOMACH', 'LUNGS'], exp: 'Hepatitis যকৃতের প্রদাহ; Encephalitis মস্তিষ্কের প্রদাহ।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'PROGNOSIS : FUTURE OUTCOME :: DIAGNOSIS : ___', a: 'IDENTIFICATION OF ILLNESS', wrongs: ['SURGICAL SCAR', 'DRUG COST', 'HOSPITAL STAY'], exp: 'Diagnosis রোগ শনাক্তকরণ; Prognosis রোগের ভবিষ্যৎ গতিপ্রকৃতির পূর্বাভাস।' },
    { cat: 'Analogy', ch: 'eng_vocab_prep', q: 'VACCINE : PREVENTION :: ANTIBIOTIC : ___', a: 'BACTERIAL TREATMENT', wrongs: ['VIRAL IMMUNITY', 'RADIATION THERAPY', 'BLOOD TYPING'], exp: 'টিকা রোগ প্রতিরোধে আর অ্যান্টিবায়োটিক ব্যাকটেরিয়া সংক্রমণের চিকিৎসায় ব্যবহৃত হয়।' },
    { cat: 'Voice', ch: 'eng_medical', q: 'Choose the active form: "The patient was operated on by a team of cardiothoracic surgeons."', a: 'A team of cardiothoracic surgeons operated on the patient.', wrongs: ['A team of cardiothoracic surgeons operated the patient.', 'The surgeons were operating the patient.', 'Patient operated by the surgeons.'], exp: '"Operate on" Phrasal Verb হওয়ায় Active-এও "on" অব্যাহত থাকে।' },
    { cat: 'Voice', ch: 'eng_medical', q: 'Choose the passive form: "Antibiotics cannot cure viral infections."', a: 'Viral infections cannot be cured by antibiotics.', wrongs: ['Viral infections cannot cured by antibiotics.', 'Viral infections could not be cured by antibiotics.', 'Antibiotics are not cured by viral infections.'], exp: 'Modal ("cannot") যুক্ত বাক্যের Passive = "cannot be + V3 (cured)"।' },
    { cat: 'Narration', ch: 'eng_medical', q: 'Indirect speech of: The doctor said, "Take plenty of oral fluids daily."', a: 'The doctor advised taking plenty of oral fluids daily.', wrongs: ['The doctor said to take plenty of oral fluids daily.', 'The doctor asked that take plenty of fluids.', 'The doctor told me taking fluids.'], exp: 'উপদেশমূলক Imperative বাক্যে "advised + V-ing" অথবা "advised + Object + to + V1" বসে।' },
    { cat: 'Clause', ch: 'eng_medical', q: 'Identify the underlined part: "Whether the tumor is benign or malignant depends on the biopsy."', a: 'Noun Clause (Subject)', wrongs: ['Adjective Clause', 'Adverbial Clause', 'Infinitive Phrase'], exp: 'সম্পূর্ণ Clause-টি "depends" Verb-এর Subject হওয়ায় এটি Noun Clause।' },
  ];

  miscDrills.forEach((m) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'eng',
        medicalGroup: 'eng',
        chapterId: m.ch,
        visualLessonId: 'english_grammar',
        hscLevel: 'admission',
        difficulty: 'medical',
        question: m.q,
        correct: m.a,
        distractors: m.wrongs,
        explanation: m.exp,
        reference: `Medical Admission English · ${m.cat}`,
      })
    );
  });

  return list;
}
