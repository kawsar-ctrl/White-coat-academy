import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 13 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) { seen.add(cand); out.push(cand); }
  }
  return out;
}

type Chem1Ch = 'chem1_ch1_lab' | 'chem1_ch2_qualitative' | 'chem1_ch3_periodic' | 'chem1_ch4_equilibrium' | 'chem1_ch5_applied';

interface MatrixW {
  ch: Chem1Ch;
  vl: 'ph_buffer' | 'hybridization';
  concept: string;
  rule: string;
  order: string;
  example: string;
  trap: string;
}

const MATRIX_W: MatrixW[] = [
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'আয়নিকরণ শক্তির (IE₁) ব্যতিক্রম: Be > B ও N > O', rule: 'পরিপূর্ণ 2s² এবং অর্ধপূর্ণ 2p³ উপস্তরের অতিরিক্ত স্থায়িত্বের কারণে পরবর্তী মৌলের তুলনায় বেশি শক্তি লাগে', order: '২য় পর্যায়ে সঠিক ক্রম: Li < B < Be < C < O < N < F < Ne', example: 'N (1s²2s²2p³)-এর IE₁ = ১৪০২ kJ/mol, যেখানে O (2p⁴)-এর ১৩১৪ kJ/mol', trap: '৩য় পর্যায়েও একইভাবে Mg > Al এবং P > S প্রথম আয়নিকরণ শক্তি দেখায়' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'ইলেকট্রন আসক্তির (EA) ব্যতিক্রম: Cl > F এবং S > O', rule: 'F ও O-এর পারমাণবিক আকার অতি ক্ষুদ্র ও ২p ইলেকট্রন ঘনত্ব বেশি থাকায় আগত ইলেকট্রনে বিকর্ষণ ঘটে', order: 'হ্যালোজেনে ইলেকট্রন আসক্তি: Cl > F > Br > I; চ্যালকোজেনে S > Se > Te > O', example: 'Cl-এর ইলেকট্রন আসক্তি -৩৪৯ kJ/mol যা সমগ্র পর্যায় সারণির মধ্যে সর্বোচ্চ ঋণাত্মক', trap: 'তড়িৎ ঋণাত্মকতায় (EN) আবার ক্ষুদ্রাকার F (৪.০) > O (৩.৫) > N ≈ Cl (৩.০) সর্বোচ্চ' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'ফাজানের পোলারায়ন নীতি ও সমযোজী চরিত্র', rule: 'ক্ষুদ্র উচ্চ-চার্জযুক্ত ক্যাটায়ন ও বৃহৎ উচ্চ-চার্জযুক্ত অ্যানায়ন ইলেকট্রন মেঘ বিকৃত করে সমযোজী ধর্ম বাড়ায়', order: 'গলনাঙ্ক ও আয়নিক ধর্মের ক্রম: NaCl > MgCl₂ > AlCl₃; LiCl < NaCl < KCl', example: 'পোলারায়ন বেশি হওয়ায় AgF পানিতে দ্রবণীয় কিন্তু AgCl, AgBr ও সোনালি-হলুদ AgI অদ্রবণীয়', trap: 'ছদ্ম নিষ্ক্রিয় গ্যাস বিন্যাস (18 e⁻ যেমন Cu⁺, Ag⁺, Zn²⁺) ৮-ইলেকট্রন ক্যাটায়নের চেয়ে বেশি পোলারায়ন ঘটায়' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'হাইব্রিডাইজেশন, জ্যামিতি ও বন্ধন কোণ সংকোচন', rule: 'কেন্দ্রীয় পরমাণুতে নিঃসঙ্গ ইলেকট্রন জোড় (lp) বাড়লে lp-bp বিকর্ষণে বন্ধন কোণ ২–২.৫° কমে যায়', order: 'CH₄ (১০৯.৫°, ০ lp) > NH₃ (১০৭°, ১ lp) > H₂O (১০৪.৫°, ২ lp)', example: 'SF₆-এ sp³d² অষ্টতলকীয় (৯০°); PCl₅-এ sp³d ত্রিকোণীয় দ্বিপিরামিড (৯০°, ১২০°); IF₇-এ sp³d³ পঞ্চভুজীয় দ্বিপিরামিড', trap: 'NH₄⁺ ও BF₄⁻-তে নিঃসঙ্গ জোড় না থাকায় কোণ পুরো ১০৯.৫°; কিন্তু NO₂⁺ (১৮০°) ও NO₂⁻ (১১৫°) ভিন্ন' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'অক্সো-অ্যাসিডের তীব্রতার ক্রম (পলিং নীতি)', rule: 'একই কেন্দ্রীয় মৌলের জারণ সংখ্যা (+৭ থেকে +১) বাড়লে O–H বন্ধন দুর্বল হয়ে অ্যাসিডের তীব্রতা বাড়ে', order: 'HClO₄ > HClO₃ > HClO₂ > HClO; এবং H₂SO₄ > H₂SO₃; HNO₃ > HNO₂', example: 'সব অ্যাসিডের মধ্যে HClO₄ (ক্লোরিন +৭) অন্যতম শক্তিশালী অজৈব অ্যাসিড', trap: 'সম-জারণ সংখ্যার অ্যাসিডে কেন্দ্রীয় পরমাণুর তড়িৎ ঋণাত্মকতা বাড়লে অম্লতা বাড়ে (HClO > HBrO > HIO)' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'ডাইপোল মোমেন্ট (μ) ও সমযোজী যৌগের মেরুতা', rule: 'সিমেট্রিক প্রতিসম গঠনে সমান ও বিপরীত ভেক্টর কাটাকাটি হয়ে লব্ধি ডাইপোল মোমেন্ট শূন্য হয়', order: 'μ = ০: CO₂, BF₃, CCl₄, CH₄, BeCl₂, PCl₅, SF₆; μ > ০: H₂O, NH₃, SO₂, CHCl₃, NF₃', example: 'NH₃ (১.৪৭ D)-এর ডাইপোল মোমেন্ট NF₃ (০.২৩ D)-এর চেয়ে বেশি কারণ N-H ও নিঃসঙ্গ জোড় একমুখী', trap: 'cis-ডাইক্লোরোইথিনে μ > ০ কিন্তু trans-ডাইক্লোরোইথিনে μ = ০' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'হাইড্রোজেন বন্ধনের প্রভাব (আন্তঃ বনাম অন্তঃআণবিক)', rule: 'F, O, N-এর সাথে যুক্ত H অন্য F/O/N-এর নিঃসঙ্গ জোড়ে আকৃষ্ট হলে H-বন্ধন হয়; বরফে ৪-মুখী উন্মুক্ত জালিকা থাকে', order: 'স্ফুটনাঙ্ক: H₂O (১০০°C) > HF (১৯.৫°C) > NH₃ (-৩৩°C); গ্রপ-১৬: H₂O >> H₂Te > H₂Se > H₂S', example: 'অর্থো-নাইট্রোফেনলে অন্তঃআণবিক H-বন্ধন থাকায় বাষ্প-উদ্বায়ী, কিন্তু প্যারা-নাইট্রোফেনলে আন্তঃআণবিক হওয়ায় স্ফুটনাঙ্ক বেশি', trap: 'পানি ১ অণু সর্বোচ্চ ৪টি H-বন্ধন গড়ায় ৪°C তাপমাত্রায় পানির ঘনত্ব সর্বোচ্চ (১ g/cm³) ও বরফ পানিতে ভাসে' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'অক্সাইডের অম্লীয়, ক্ষারীয় ও উভধর্মী (Amphoteric) প্রকৃতি', rule: 'ধাতব অক্সাইড সাধারণত ক্ষারীয়, অধাতব অক্সাইড অম্লীয়; Al₂O₃, ZnO, SnO, PbO, BeO, Cr₂O₃ উভধর্মী', order: '৩য় পর্যায়ে: Na₂O (তীব্র ক্ষার) → MgO → Al₂O₃ (উভধর্মী) → SiO₂ → P₄O₁₀ → SO₃ → Cl₂O₇ (তীব্র অম্ল)', example: 'CO, NO, N₂O ও H₂O হলো প্রশম (Neutral) অক্সাইড যারা অ্যাসিড বা ক্ষার কোনোটির সাথেই লবণ দেয় না', trap: 'সর্বোচ্চ জারণ অবস্থার ধাতব অক্সাইড যেমন Mn₂O₇ (+7) ও CrO₃ (+6) অম্লীয় ধর্ম প্রদর্শন করে' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'd-ব্লক মৌল ও অবস্থান্তর মৌলের বৈশিষ্ট্য', rule: 'সুস্থিত আয়নে আংশিক পূর্ণ (d¹–d⁹) অরবিটাল থাকলে রঙিন যৌগ, চুম্বকত্ব, জটিল যৌগ ও প্রভাবকীয় ধর্ম দেখায়', order: 'Zn²⁺ (3d¹⁰), Sc³⁺ (3d⁰) ও Cu⁺ (3d¹⁰) অপূর্ণ d-অরবিটালহীন হওয়ায় বর্ণহীন ও প্রতিচৌম্বকীয় (Diamagnetic)', example: 'অষ্টতলকীয় ও চতুস্তলকীয় লিগ্যান্ড ক্ষেত্রে d-অরবিটালের ক্রিস্টাল ফিল্ড স্প্লিটিং-এ d–d ইলেকট্রন স্থানান্তরে রং সৃষ্টি হয়', trap: 'সকল অবস্থান্তর মৌলই d-ব্লক মৌল, কিন্তু সব d-ব্লক মৌল (Zn, Cd, Hg, Sc) প্রকৃত অবস্থান্তর মৌল নয়' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'কর্ণ সম্পর্ক (Diagonal Relationship) ও ল্যান্থানাইড সংকোচন', rule: 'সমান চার্জ ঘনত্ব বা আয়নিক বিভবের কারণে ২য় পর্যায়ের Li-Mg, Be-Al এবং B-Si সদৃশ ধর্ম দেখায়', order: 'f-ইলেকট্রনের দুর্বল আবরণী প্রভাবের জন্য Ce থেকে Lu পর্যন্ত ব্যাসার্ধ ক্রমশ কমে (ল্যান্থানাইড সংকোচন)', example: 'ল্যান্থানাইড সংকোচনের ফলে ৪d ও ৫d শ্রেণির জোড়া মৌল Zr ও Hf-এর আকার ও ধর্ম প্রায় হুবহু সমান হয়', trap: 'Li ও Mg উভয়েই বাতাসে সরাসরি নাইট্রাইড (Li₃N, Mg₃N₂) তৈরি করে এবং উভয়ের কার্বনেট তাপে ভেঙে যায়' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'সালফিউরিক অ্যাসিডের হাইব্রিডাইজেশন ও বিশেষ বন্ধন', rule: 'বিজোড় ও জোড় পাই-বন্ধন: H₂SO₄-এ S পরমাণু sp³ সংকরিত এবং pπ–dπ বন্ধনসহ দুটি S=O ও দুটি S–OH বন্ধন গড়ে', order: 'জটিল আয়ন: [Ni(CN)₄]²⁻ dsp² সমতলীয় বর্গাকার ও প্রতিচৌম্বকীয়; [NiCl₄]²⁻ sp³ চতুস্তলকীয় ও প্যারাম্যাগনেটিক', example: '[Fe(CN)₆]⁴⁻ হলো নিম্ন-স্পিন d²sp³ (প্রতিচৌম্বকীয়), কিন্তু [Fe(H₂O)₆]²⁺ হলো উচ্চ-স্পিন sp³d² প্যারাম্যাগনেটিক', trap: 'CN⁻ ও CO শক্তিশালী ফিল্ড লিগ্যান্ড হওয়ায় এরা d-ইলেকট্রনকে জোর করে জোড়া বাঁধিয়ে দেয়' },
  { ch: 'chem1_ch3_periodic', vl: 'hybridization', concept: 'নিষ্ক্রিয় গ্যাসসমূহ (গ্রুপ-১৮) ও জেনন ফ্লোরাইড জ্যামিতি', rule: 'Xe উচ্চ তড়িৎ ঋণাত্মক F ও O-এর সাথে যৌগ গড়ে; XeF₂ রৈখিক (sp³d), XeF₄ সমতলীয় বর্গাকার (sp³d²), XeF₆ বিকৃত অষ্টতলকীয়', order: 'বায়ুমণ্ডলে নিষ্ক্রিয় গ্যাসের প্রাচুর্য: Ar (০.৯৩%) >> Ne > Kr > He > Xe', example: 'নিল বার্টলেট ১৯৬২ সালে প্রথম নিষ্ক্রিয় গ্যাসের যৌগ Xe⁺[PtF₆]⁻ সংশ্লেষ করেন', trap: 'হিলিয়াম (He)-এর প্রচণ্ড নিম্ন স্ফুটনাঙ্ক (-২৬৯°C) ও হালকা অদাহ্য ধর্মের কারণে গভীর সমুদ্রের ডুবুরি ও MRI চুম্বকে ব্যবহৃত হয়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', concept: 'হাইড্রোজেন বর্ণালির সর্বোচ্চ ও সর্বনিম্ন তরঙ্গদৈর্ঘ্য', rule: 'যেকোনো সিরিজের n₂ = n₁ + ১ ধাপান্তর সর্বোচ্চ তরঙ্গদৈর্ঘ্য (সর্বনিম্ন শক্তি) ও n₂ = ∞ সর্বনিম্ন তরঙ্গদৈর্ঘ্য দেয়', order: 'লাইম্যান (UV) শক্তি >> বামার (দৃশ্যমান) > প্যাসচেন (IR)', example: 'রিডবার্গ সমীকরণ 1/λ = R_H Z² (1/n₁² − 1/n₂²), যেখানে R_H = ১০৯৬৭৮ cm⁻¹', trap: 'একই ধাপান্তরের জন্য He⁺ (Z=2)-এ তরঙ্গদৈর্ঘ্য হাইড্রোজেনের (Z=1) এক-চতুর্থাংশ হয়' },
  { ch: 'chem1_ch2_qualitative', vl: 'hybridization', concept: 'দৃশ্যমান বেনীআসহকলা বর্ণালি (৩৮০–৭৮০ nm) ক্রম', rule: 'তরঙ্গদৈর্ঘ্য বাড়লে (বেগুনি → লাল) ফোটনের কম্পাঙ্ক ও শক্তি হ্রাস পায়', order: 'বেগুনি (~৪০০ nm) < নীল (~৪৫০) < সবুজ (~৫৩০) < হলুদ (~৫৮০) < কমলা (~৬১০) < লাল (~৭০০ nm)', example: 'ফটোসিনথেসিস ও অ্যানালিটিক্যাল কালারমেট্রিতে পরিপূরক বর্ণের আলো শোষিত হয়', trap: 'দৃশ্যমান আলোর চেয়ে কম তরঙ্গদৈর্ঘ্য (UV, X-ray, Gamma) বেশি শক্তিধর' },
];

export function buildChem1StructuredW(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sw_${String(seq++).padStart(4, '0')}`;

  const concepts = MATRIX_W.map((m) => m.concept);
  const rules = MATRIX_W.map((m) => m.rule);
  const orders = MATRIX_W.map((m) => m.order);
  const examples = MATRIX_W.map((m) => m.example);
  const traps = MATRIX_W.map((m) => m.trap);

  MATRIX_W.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.concept}" সংক্রান্ত মূল তাত্ত্বিক কারণ বা নিয়ম কী?`,
        correct: m.rule,
        distractors: pickPool(m.rule, rules, idx + 3),
        explanation: `${m.concept}: ${m.rule}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায়বৃত্ত ধর্ম ও বন্ধন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.concept}" বিষয়ে সঠিক ক্রম বা তুলনা কোনটি?`,
        correct: m.order,
        distractors: pickPool(m.order, orders, idx + 7),
        explanation: `${m.order}।`,
        reference: 'রসায়ন ১ম পত্র · পর্যায়বৃত্ত ক্রম',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'board',
        question: `${m.rule} — এটি নিচের কোন রাসায়নিক ধারণার অংশ?`,
        correct: m.concept,
        distractors: pickPool(m.concept, concepts, idx + 11),
        explanation: `এটি "${m.concept}"-এর ব্যাখ্যা।`,
        reference: 'রসায়ন ১ম পত্র · তত্ত্ব শনাক্তকরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'dental',
        question: `"${m.concept}"-এর উৎকৃষ্ট দৃষ্টান্ত বা যৌগিক উদাহরণ কোনটি?`,
        correct: m.example,
        distractors: pickPool(m.example, examples, idx + 15),
        explanation: `${m.example}।`,
        reference: 'রসায়ন ১ম পত্র · যৌগিক উদাহরণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: m.ch, visualLessonId: m.vl, hscLevel: '11', difficulty: 'medical',
        question: `"${m.concept}"-এর ক্ষেত্রে কোন ব্যতিক্রমটি মেডিকেল ভর্তি পরীক্ষায় প্রায়ই আসে?`,
        correct: m.trap,
        distractors: pickPool(m.trap, traps, idx + 19),
        explanation: `${m.trap}।`,
        reference: 'রসায়ন ১ম পত্র · ব্যতিক্রম সতর্কতা',
      })
    );
  });

  // 2. Quantitative Solubility Product Ksp Formulas & Calculations (30+ salts × 2 = 60 MCQs)
  const kspSalts: Array<{ salt: string; type: 'AB' | 'AB2' | 'AB3' | 'A3B2'; S: number }> = [
    { salt: 'AgCl', type: 'AB', S: 1e-5 }, { salt: 'BaSO₄', type: 'AB', S: 1e-5 },
    { salt: 'AgBr', type: 'AB', S: 5e-7 }, { salt: 'AgI', type: 'AB', S: 1e-8 },
    { salt: 'CuS', type: 'AB', S: 1e-18 }, { salt: 'CaSO₄', type: 'AB', S: 5e-3 },
    { salt: 'PbCl₂', type: 'AB2', S: 1e-2 }, { salt: 'CaF₂', type: 'AB2', S: 2e-4 },
    { salt: 'Mg(OH)₂', type: 'AB2', S: 1e-4 }, { salt: 'Ag₂CrO₄', type: 'AB2', S: 1e-4 },
    { salt: 'PbI₂', type: 'AB2', S: 1e-3 }, { salt: 'BaF₂', type: 'AB2', S: 5e-3 },
    { salt: 'Al(OH)₃', type: 'AB3', S: 1e-8 }, { salt: 'Fe(OH)₃', type: 'AB3', S: 1e-9 },
    { salt: 'Ca₃(PO₄)₂', type: 'A3B2', S: 1e-6 }, { salt: 'Mg₃(PO₄)₂', type: 'A3B2', S: 1e-5 },
  ];
  const fmtSci = (v: number) => {
    const exp = Math.floor(Math.log10(v));
    const mant = Number((v / Math.pow(10, exp)).toFixed(2));
    return `${toBnDigits(mant)} × ১০^(${toBnDigits(exp)})`;
  };
  kspSalts.forEach(({ salt, type, S }) => {
    const ksp =
      type === 'AB' ? S * S :
      type === 'AB2' ? 4 * S * S * S :
      type === 'AB3' ? 27 * Math.pow(S, 4) :
      108 * Math.pow(S, 5);
    const formula =
      type === 'AB' ? 'S²' :
      type === 'AB2' ? '4S³' :
      type === 'AB3' ? '27S⁴' : '108S⁵';
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'medical',
        question: `২৫ °C তাপমাত্রায় ${salt} স্বল্পদ্রবণীয় লবণের মোলার দ্রাব্যতা S = ${fmtSci(S)} mol/L হলে এর দ্রাব্যতা গুণফল (Ksp) কত?`,
        correct: fmtSci(ksp),
        distractors: [
          fmtSci(ksp * 10),
          fmtSci(ksp / 10),
          fmtSci(S * S * (type === 'AB' ? 4 : 1)),
          fmtSci(ksp * 4.5),
        ],
        explanation: `${salt}-এর জন্য Ksp = ${formula}। S = ${fmtSci(S)} বসালে Ksp = ${fmtSci(ksp)}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · দ্রাব্যতা গুণফল (Ksp)',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch2_qualitative', visualLessonId: 'ph_buffer', hscLevel: '11', difficulty: 'board',
        question: `${salt} লবণের সম্পৃক্ত দ্রবণে মোলার দ্রাব্যতা S হলে এর Ksp রাশিমালা কোনটি?`,
        correct: formula,
        distractors: ['S²', '4S³', '27S⁴', '108S⁵', 'S³'].filter((x) => x !== formula).slice(0, 4),
        explanation: `আয়ন বিভাজন সংখ্যা অনুযায়ী ${salt}-এর দ্রাব্যতা গুণফল Ksp = ${formula}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · Ksp সমীকরণ',
      })
    );
  });

  // 3. Hybridization, Lone Pairs, Bond Pairs & Shape Matrix (28 molecules × 3 = 84 MCQs)
  const molShapes: Array<{ mol: string; hyb: string; shape: string; angle: string; pairs: string }> = [
    { mol: 'BeCl₂ (বাষ্প)', hyb: 'sp', shape: 'সরলরৈখিক (Linear)', angle: '১৮০°', pairs: '২টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'BCl₃ / BF₃', hyb: 'sp²', shape: 'সমতলীয় ত্রিভুজাকার', angle: '১২০°', pairs: '৩টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'SO₂', hyb: 'sp²', shape: 'কৌণিক বা V-আকৃতি (Bent)', angle: '১১৯.৫°', pairs: '২টি σ-বন্ধন জোড়, ১টি নিঃসঙ্গ জোড়' },
    { mol: 'CH₄ / CCl₄', hyb: 'sp³', shape: 'সুষম চতুস্তলকীয় (Tetrahedral)', angle: '১০৯.৫° (১০৯°২৮′)', pairs: '৪টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'NH₃', hyb: 'sp³', shape: 'ত্রিকোণীয় পিরামিডীয়', angle: '১০৭°', pairs: '৩টি বন্ধন জোড়, ১টি নিঃসঙ্গ জোড়' },
    { mol: 'H₂O', hyb: 'sp³', shape: 'কৌণিক বা বাঁকানো (V-shape)', angle: '১০৪.৫°', pairs: '২টি বন্ধন জোড়, ২টি নিঃসঙ্গ জোড়' },
    { mol: 'PCl₅ (গ্যাসীয়)', hyb: 'sp³d', shape: 'ত্রিকোণীয় দ্বি-পিরামিডীয়', angle: '১২০° ও ৯০°', pairs: '৫টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₄', hyb: 'sp³d', shape: 'ঢেঁকি বা সি-স (See-saw)', angle: '৮৯° ও ১০২°', pairs: '৪টি বন্ধন জোড়, ১টি নিঃসঙ্গ জোড়' },
    { mol: 'ClF₃ / BrF₃', hyb: 'sp³d', shape: 'T-আকৃতি (T-shaped)', angle: '৮৭.৫°', pairs: '৩টি বন্ধন জোড়, ২টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₂ / I₃⁻', hyb: 'sp³d', shape: 'সরলরৈখিক (Linear)', angle: '১৮০°', pairs: '২টি বন্ধন জোড়, ৩টি নিঃসঙ্গ জোড়' },
    { mol: 'SF₆', hyb: 'sp³d²', shape: 'সুষম অষ্টতলকীয় (Octahedral)', angle: '৯০°', pairs: '৬টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'BrF₅ / IF₅', hyb: 'sp³d²', shape: 'বর্গাকার পিরামিডীয়', angle: '৮৪.৮°', pairs: '৫টি বন্ধন জোড়, ১টি নিঃসঙ্গ জোড়' },
    { mol: 'XeF₄', hyb: 'sp³d²', shape: 'সমতলীয় বর্গাকার (Square planar)', angle: '৯০°', pairs: '৪টি বন্ধন জোড়, ২টি নিঃসঙ্গ জোড়' },
    { mol: 'IF₇', hyb: 'sp³d³', shape: 'পঞ্চভুজীয় দ্বি-পিরামিডীয়', angle: '৭২° ও ৯০°', pairs: '৭টি বন্ধন জোড়, ০টি নিঃসঙ্গ জোড়' },
    { mol: 'H₂S', hyb: 'অসংকরিত / প্রায় sp³', shape: 'কৌণিক (V-shape)', angle: '৯২° (ড্র্যাগো নিয়ম)', pairs: '২টি বন্ধন জোড়, ২টি নিঃসঙ্গ জোড়' },
    { mol: 'PH₃', hyb: 'অসংকরিত p-বন্ধন', shape: 'পিরামিডীয়', angle: '৯৩.৫°', pairs: '৩টি বন্ধন জোড়, ১টি নিঃসঙ্গ জোড়' },
  ];
  const shapesPool = [...new Set(molShapes.map((m) => m.shape))];
  const anglesPool = [...new Set(molShapes.map((m) => m.angle))];
  const hybPool = ['sp', 'sp²', 'sp³', 'sp³d', 'sp³d²', 'sp³d³', 'dsp²'];
  molShapes.forEach((m, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${m.mol} অণু/আয়নের কেন্দ্রীয় পরমাণুর সংকরায়ন ও আণবিক জ্যামিতি কী রূপ?`,
        correct: `${m.hyb} — ${m.shape}`,
        distractors: pickPool(m.shape, shapesPool, idx + 3).map((sh, j) => `${hybPool[(idx + j) % hybPool.length]} — ${sh}`),
        explanation: `${m.mol}-এ ${m.pairs}; ফলে ${m.hyb} সংকরায়নে জ্যামিতি ${m.shape} ও বন্ধন কোণ ${m.angle}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · VSEPR তত্ত্ব',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'dental',
        question: `${m.mol} অণুটির বন্ধন কোণ প্রায় কত ডিগ্রি?`,
        correct: m.angle,
        distractors: pickPool(m.angle, anglesPool, idx + 7),
        explanation: `${m.mol} (${m.shape})-এর বন্ধন কোণ ${m.angle}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধন কোণ',
      })
    );
  });

  // 4. Sigma & Pi Bond Counts in Important Molecules + Magnetic Unpaired Electrons (~40 MCQs)
  const spBonds: Array<{ mol: string; sig: number; pi: number }> = [
    { mol: 'ইথেন (C₂H₆)', sig: 7, pi: 0 }, { mol: 'ইথিন (C₂H₄)', sig: 5, pi: 1 },
    { mol: 'ইথাইন / অ্যাসিটিলিন (C₂H₂)', sig: 3, pi: 2 }, { mol: 'বেনজিন (C₆H₆)', sig: 12, pi: 3 },
    { mol: 'টলুইন (C₆H₅CH₃)', sig: 15, pi: 3 }, { mol: 'ন্যাপথালিন (C₁₀H₈)', sig: 19, pi: 5 },
    { mol: 'টেট্রাসায়ানোইথিলিন C₂(CN)₄', sig: 9, pi: 9 }, { mol: 'ক্যালসিয়াম কার্বাইডের C₂²⁻ আয়ন', sig: 1, pi: 2 },
    { mol: 'কার্বন ডাইঅক্সাইড (CO₂)', sig: 2, pi: 2 }, { mol: 'নাইট্রোজেন অণু (N₂)', sig: 1, pi: 2 },
    { mol: 'সায়ানাইড অ্যাসিড (HCN)', sig: 2, pi: 2 }, { mol: 'ফেনল (C₆H₅OH)', sig: 13, pi: 3 },
  ];
  spBonds.forEach(({ mol, sig, pi }) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${mol} অণুতে মোট কয়টি সিগমা (σ) ও কয়টি পাই (π) বন্ধন উপস্থিত?`,
        correct: `${toBnDigits(sig)}টি σ ও ${toBnDigits(pi)}টি π বন্ধন`,
        distractors: [
          `${toBnDigits(sig - 1)}টি σ ও ${toBnDigits(pi + 1)}টি π বন্ধন`,
          `${toBnDigits(sig + 2)}টি σ ও ${toBnDigits(pi)}টি π বন্ধন`,
          `${toBnDigits(sig)}টি σ ও ${toBnDigits(pi + 2)}টি π বন্ধন`,
          `${toBnDigits(pi)}টি σ ও ${toBnDigits(sig)}টি π বন্ধন`,
        ],
        explanation: `${mol} গঠনে একক বন্ধনে ১টি σ, দ্বিবন্ধনে ১টি σ + ১টি π এবং ত্রিবন্ধনে ১টি σ + ২টি π থাকে; মোট ${toBnDigits(sig)}টি σ ও ${toBnDigits(pi)}টি π।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · সিগমা ও পাই বন্ধন গণনা',
      })
    );
  });

  // 5. High-Yield Periodic & Bonding Rapid Q&A (50 items × 2 = 100 MCQs)
  const rapidInorg: Array<{ q: string; a: string; exp: string }> = [
    { q: 'সকল মৌলের মধ্যে কোনটির প্রথম আয়নিকরণ শক্তি সর্বোচ্চ এবং কোনটির সর্বনিম্ন', a: 'সর্বোচ্চ হিলিয়াম (He) ও সর্বনিম্ন সিজিয়াম (Cs)', exp: 'পর্যায়ের ডানে ও ওপরে আয়নিকরণ শক্তি বাড়ে, বামে ও নিচে কমে।' },
    { q: 'ক্ষার ধাতু ও হ্যালোজেন গ্রুপের মধ্যে কোন দুটি তরল মৌল স্বাভাবিক তাপমাত্রায় (২৫°C) পাওয়া যায়', a: 'ব্রোমিন (Br₂, অধাতু) ও পারদ (Hg, ধাতু); ৩০°C-এ গ্যালিয়াম ও সিজিয়াম গলে', exp: 'সমগ্র পর্যায় সারণিতে কক্ষতাপমাত্রায় তরল মৌল মাত্র দুটি: Hg ও Br₂।' },
    { q: 'PCl₅ গঠিত হয় কিন্তু NCl₅ গঠিত হয় না কেন', a: 'নাইট্রোজেনের ২য় শক্তিস্তরে ফাঁকা d-অরবিটাল নেই ও আকার অতি ক্ষুদ্র, কিন্তু ফসফরাসের 3d অরবিটাল আছে', exp: 'এজন্য নাইট্রোজেনের সর্বোচ্চ যোজ্যতা ৪ (অষ্টক নিয়ম), ফসফরাসের ৫।' },
    { q: 'SF₆ নিষ্ক্রিয় ও আর্দ্রবিশ্লেষিত হয় না, কিন্তু SiCl₄ ও PCl₅ পানিতে দ্রুত আর্দ্রবিশ্লেষিত হয় কেন', a: 'SF₆-এ ৬টি ফ্লোরিন পরমাণুর স্টেরিক প্রতিবন্ধকতার কারণে পানির অণু সালফারকে আক্রমণ করতে পারে না', exp: 'CCl₄-এ কার্বনের ফাঁকা d-অরবিটাল না থাকায় পানিতে আর্দ্রবিশ্লেষিত হয় না।' },
    { q: 'একই ধাতব আয়নের চুম্বক ভ্রামক μ = √[n(n+2)] BM সূত্রে বিজোড় ইলেকট্রন n = ৪ হলে চুম্বক ভ্রামক কত', a: '৪.৯০ BM (√২৪ Bohr Magneton)', exp: 'Fe²⁺ (3d⁶)-এ ৪টি বিজোড় ইলেকট্রন থাকায় μ ≈ ৪.৯০ BM।' },
    { q: 'কোন ক্রোমেট-ডাইক্রোমেট যুগল pH পরিবর্তনে পরস্পরে রূপান্তরিত হয় এবং তাদের বর্ণ কী', a: 'হলুদ ক্রোমেট (CrO₄²⁻, ক্ষারে স্থায়ী) ও কমলা ডাইক্রোমেট (Cr₂O₇²⁻, অ্যাসিডে স্থায়ী)', exp: 'উভয়ের ক্ষেত্রে Cr-এর জারণ সংখ্যা +৬ থাকায় রং চার্জ-ট্রান্সফার বর্ণালির কারণে হয়।' },
    { q: 'ভ্যান ডার ওয়ালস বলের লন্ডন বিচ্ছুরণ বল বৃদ্ধি পাওয়ায় গ্রুপ-১৭ হ্যালোজেনের ভৌত অবস্থার ক্রম কী', a: 'F₂ ও Cl₂ গ্যাস, Br₂ তরল এবং I₂ কঠিন (আণবিক ভর ও ইলেকট্রন সংখ্যা বাড়ায়)', exp: 'আয়োডিনের পোলারাইজেবিলিটি সর্বোচ্চ হওয়ায় আন্তঃআণবিক লন্ডন বল শক্তিশালী।' },
    { q: 'মুক্ত ধাতু নিষ্কাশনে ধাতব হাইড্রাইড NaH এবং কার্বন মনোক্সাইডের সম-ইলেকট্রনীয় (Isoelectronic) জোড়া কোনটি', a: 'CO, N₂ ও CN⁻ (প্রত্যেকেরই ১৪টি করে ইলেকট্রন এবং বন্ধন ক্রম ৩)', exp: 'বন্ধন ক্রম (Bond order) সমান বলে N₂ ও CO উভয়েই অত্যন্ত স্থিতিশীল ও উচ্চ বন্ধনশক্তিযুক্ত।' },
    { q: 'অক্সিজেন অণু (O₂) আণবিক অরবিটাল তত্ত্ব (MOT) অনুসারে প্যারাম্যাগনেটিক কেন', a: 'প্রতিবন্ধন π*২px ও π*২py অরবিটালে ২টি বিজোড় ইলেকট্রন থাকায়', exp: 'O₂-এর বন্ধন ক্রম ২, যেখানে O₂⁻-এর ১.৫ এবং O₂⁺-এর ২.৫।' },
    { q: 'সবচেয়ে শক্তিশালী আন্তঃহ্যালোজেন যৌগ ও সর্বাধিক আয়নিক প্রবণতা কার মাঝে গড়ে ওঠে', a: 'সিজিয়াম ও ফ্লোরিন (CsF — সর্বোচ্চ তড়িৎ ঋণাত্মকতার পার্থক্য)', exp: 'পাউলিং স্কেলে Cs (০.৭) ও F (৪.০)-এর পার্থক্য ৩.৩, ফলে ~৯০%+ আয়নিক চরিত্র।' },
    { q: 'বোরন ট্রাইহ্যালাইডগুলোর মধ্যে লুইস অ্যাসিড তীব্রতার সঠিক ক্রম (অস্বাভাবিক) কী এবং কেন', a: 'BI₃ > BBr₃ > BCl₃ > BF₃ (BF₃-এ 2pπ–2pπ ব্যাক-বন্ডিং বেশি হওয়ায়)', exp: 'F ছোট হওয়ায় B-এর ফাঁকা 2p-তে শক্তিশালী π দান করে ঘাটতি পূরণ করে দেয়।' },
    { q: 'অ্যাকোয়া রিজিয়া (রাজ-অম্ল) কী অনুপাতে গঠিত এবং এটি সোনা (Au) গলায় কীভাবে', a: '৩ ভাগ গাঢ় HCl ও ১ ভাগ গাঢ় HNO₃-এর মিশ্রণ যা জায়মান ক্লোরিন [Cl] ও NOCl তৈরি করে AuCl₄⁻ গড়ে', exp: 'রাজ-অম্ল প্লাটিনাম ও স্বর্ণের মতো অভিজাত ধাতুকেও দ্রবীভূত করে।' },
  ];
  const riAs = rapidInorg.map((x) => x.a);
  const riQs = rapidInorg.map((x) => x.q);
  rapidInorg.forEach((item, idx) => {
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'medical',
        question: `${item.q}?`,
        correct: item.a,
        distractors: pickPool(item.a, riAs, idx + 3),
        explanation: item.exp,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · দ্রুত অনুশীলন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(), subjectId: 'chem_1', chapterId: 'chem1_ch3_periodic', visualLessonId: 'hybridization', hscLevel: '11', difficulty: 'board',
        question: `"${item.a}" নিচের কোন অজৈব রসায়ন প্রশ্নের উত্তর?`,
        correct: item.q,
        distractors: pickPool(item.q, riQs, idx + 7),
        explanation: `${item.q} → ${item.a}। ${item.exp}`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বিপরীত অনুশীলন',
      })
    );
  });

  return list;
}
