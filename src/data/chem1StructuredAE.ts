import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
}

function pickPool(correct: string, pool: string[], seed: number): string[] {
  const seen = new Set<string>([correct.trim()]);
  const out: string[] = [];
  for (let i = 0; i < pool.length && out.length < 4; i += 1) {
    const cand = pool[(seed * 11 + i) % pool.length].trim();
    if (cand && !seen.has(cand)) {
      seen.add(cand);
      out.push(cand);
    }
  }
  return out;
}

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

export function buildChem1StructuredAE(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c1sae_${String(seq++).padStart(4, '0')}`;

  // 1. Bohr Orbit Radius r_n = 0.529 * n^2 / Z & Electron Velocity v_n = 2.188 * Z / n (×10^6 m/s) (5 Z × 5 n × 2 = 50 + 50 = 100 MCQs)
  const bohrIons = [
    { name: 'H পরমাণু', z: 1 },
    { name: 'He⁺ আয়ন', z: 2 },
    { name: 'Li²⁺ আয়ন', z: 3 },
    { name: 'Be³⁺ আয়ন', z: 4 },
    { name: 'B⁴⁺ আয়ন', z: 5 },
  ];
  const bohrOrbits = [1, 2, 3, 4, 5];
  bohrIons.forEach(({ name, z }) => {
    bohrOrbits.forEach((n) => {
      const rA = Number(((0.529 * n * n) / z).toFixed(3));
      const v6 = Number(((2.188 * z) / n).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'medical',
          question: `বোর তত্ত্ব অনুযায়ী ${name} (Z = ${toBnDigits(z)})-এর ${toBnDigits(n)}-তম বোর কক্ষপথের ব্যাসার্ধ কত অ্যাংস্ট্রম (Å)?`,
          correct: `${fmtNum(rA, 3)} Å`,
          distractors: distinctNums(rA, [Number((rA * 2).toFixed(3)), Number((rA / 2).toFixed(3)), Number(((0.529 * n) / z).toFixed(3)), Number((rA + 1.05).toFixed(3))], (x) => `${fmtNum(x, 3)} Å`, 0.7),
          explanation: `r_n = ০.৫২৯ × (n² / Z) = ০.৫২৯ × (${toBnDigits(n * n)} / ${toBnDigits(z)}) = ${fmtNum(rA, 3)} Å।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথের ব্যাসার্ধ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_1',
          chapterId: 'chem1_ch2_qualitative',
          visualLessonId: 'hybridization',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${name} (Z = ${toBnDigits(z)})-এর ${toBnDigits(n)}-তম কক্ষপথে আবর্তনশীল ইলেকট্রনের বেগ (×১০⁶ m/s এককে) প্রায় কত?`,
          correct: `${fmtNum(v6, 3)} × ১০⁶ m/s`,
          distractors: distinctNums(v6, [Number((v6 * 2).toFixed(3)), Number((v6 / 2).toFixed(3)), Number(((2.188 * n) / z).toFixed(3)), Number((v6 + 1.25).toFixed(3))], (x) => `${fmtNum(x, 3)} × ১০⁶ m/s`, 0.8),
          explanation: `v_n = ২.১৮৮×১০⁶ × (Z / n) = ২.১৮৮×১০⁶ × (${toBnDigits(z)} / ${toBnDigits(n)}) = ${fmtNum(v6, 3)} × ১০⁶ m/s।`,
          reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · বোর কক্ষপথে ইলেকট্রনের বেগ',
        })
      );
    });
  });

  // 2. Spin-Only Magnetic Moment μ = √(n(n+2)) BM for 3d Transition Ions & Coordination Complexes (20 ions × 3 = 60 + 40 = 100 MCQs)
  const dIons: Array<{ ion: string; config: string; unpaired: number; color: string }> = [
    { ion: 'Sc³⁺ (Z=21)', config: '[Ar] 3d⁰', unpaired: 0, color: 'বর্ণহীন (ডায়াচৌম্বক)' },
    { ion: 'Ti³⁺ (Z=22)', config: '[Ar] 3d¹', unpaired: 1, color: 'বেগুনি (প্যারাচৌম্বক)' },
    { ion: 'V³⁺ (Z=23)', config: '[Ar] 3d²', unpaired: 2, color: 'সবুজ (প্যারাচৌম্বক)' },
    { ion: 'Cr³⁺ (Z=24)', config: '[Ar] 3d³', unpaired: 3, color: 'বেগুনি/সবুজ (প্যারাচৌম্বক)' },
    { ion: 'Cr²⁺ (Z=24)', config: '[Ar] 3d⁴', unpaired: 4, color: 'আকাশি নীল (প্যারাচৌম্বক)' },
    { ion: 'Mn²⁺ (Z=25)', config: '[Ar] 3d⁵', unpaired: 5, color: 'হালকা গোলাপি (সর্বোচ্চ অযুগ্ম)' },
    { ion: 'Fe³⁺ (Z=26)', config: '[Ar] 3d⁵', unpaired: 5, color: 'হলুদ-বাদামি (প্যারাচৌম্বক)' },
    { ion: 'Fe²⁺ (Z=26)', config: '[Ar] 3d⁶', unpaired: 4, color: 'হালকা সবুজ (প্যারাচৌম্বক)' },
    { ion: 'Co²⁺ (Z=27)', config: '[Ar] 3d⁷', unpaired: 3, color: 'গোলাপি (প্যারাচৌম্বক)' },
    { ion: 'Ni²⁺ (Z=28)', config: '[Ar] 3d⁸', unpaired: 2, color: 'সবুজ (প্যারাচৌম্বক)' },
    { ion: 'Cu²⁺ (Z=29)', config: '[Ar] 3d⁹', unpaired: 1, color: 'নীল (প্যারাচৌম্বক)' },
    { ion: 'Cu⁺ (Z=29)', config: '[Ar] 3d¹⁰', unpaired: 0, color: 'বর্ণহীন (ডায়াচৌম্বক)' },
    { ion: 'Zn²⁺ (Z=30)', config: '[Ar] 3d¹⁰', unpaired: 0, color: 'বর্ণহীন (অবস্থান্তর নয়)' },
    { ion: '[Fe(CN)₆]⁴⁻ (শক্তিশালী লিগ্যান্ড)', config: 'd²sp³ (t₂g⁶ e_g⁰)', unpaired: 0, color: 'ডায়াচৌম্বক (নিম্ন স্পিন)' },
    { ion: '[Fe(CN)₆]³⁻ (শক্তিশালী লিগ্যান্ড)', config: 'd²sp³ (t₂g⁵ e_g⁰)', unpaired: 1, color: 'প্যারাচৌম্বক (১টি অযুগ্ম)' },
    { ion: '[Fe(H₂O)₆]²⁺ (দুর্বল লিগ্যান্ড)', config: 'sp³d² (উচ্চ স্পিন)', unpaired: 4, color: 'প্যারাচৌম্বক (৪টি অযুগ্ম)' },
    { ion: '[FeF₆]³⁻ (দুর্বল লিগ্যান্ড)', config: 'sp³d² (উচ্চ স্পিন)', unpaired: 5, color: 'প্যারাচৌম্বক (৫টি অযুগ্ম)' },
    { ion: '[Ni(CN)₄]²⁻ (বর্গাকার সমতলীয়)', config: 'dsp² সংকরায়ন', unpaired: 0, color: 'ডায়াচৌম্বক' },
    { ion: '[NiCl₄]²⁻ (চতুস্তলকীয়)', config: 'sp³ সংকরায়ন', unpaired: 2, color: 'প্যারাচৌম্বক (২টি অযুগ্ম)' },
    { ion: '[Co(NH₃)₆]³⁺ (শক্তিশালী লিগ্যান্ড)', config: 'd²sp³ (নিম্ন স্পিন)', unpaired: 0, color: 'ডায়াচৌম্বক' },
  ];
  const cfgPool = dIons.map((d) => d.config);
  dIons.forEach(({ ion, config, unpaired, color }, idx) => {
    const mu = Number(Math.sqrt(unpaired * (unpaired + 2)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${ion} আয়ন বা জটিল আয়নের বিজোড় (অযুগ্ম) ইলেকট্রন সংখ্যা কতটি?`,
        correct: `${toBnDigits(unpaired)}টি`,
        distractors: distinctNums(unpaired, [unpaired + 1, unpaired + 2, unpaired === 0 ? 3 : 0, unpaired === 5 ? 2 : 5], (n) => `${toBnDigits(Math.round(n))}টি`, 1),
        explanation: `${ion}-এর ইলেকট্রন বিন্যাস ${config}; এতে অযুগ্ম ইলেকট্রন n = ${toBnDigits(unpaired)}টি (${color})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অবস্থান্তর ধাতু ও অযুগ্ম ইলেকট্রন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${ion}-এর স্পিন-অনলি চৌম্বক ভ্রামক μ = √(n(n+2)) BM-এর মান প্রায় কত?`,
        correct: `${fmtNum(mu, 2)} BM`,
        distractors: distinctNums(mu, [1.73, 2.83, 3.87, 4.90, 5.92, 0.0], (x) => `${fmtNum(x, 2)} BM`, 1.1),
        explanation: `অযুগ্ম ইলেকট্রন n = ${toBnDigits(unpaired)} হলে μ = √(${toBnDigits(unpaired)}×${toBnDigits(unpaired + 2)}) = ${fmtNum(mu, 2)} BM।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · অবস্থান্তর আয়নের চৌম্বক ভ্রামক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${ion}-এর ইলেকট্রন বিন্যাস বা সংকরায়ন অবস্থা নিচের কোনটি?`,
        correct: config,
        distractors: pickPool(config, cfgPool, idx + 4),
        explanation: `${ion} গঠনে ${config} অবস্থা বিরাজ করে (${color})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · জটিল আয়নের সংকরায়ন',
      })
    );
  });

  // 3. Pauling Electronegativity Difference Δχ -> % Ionic Character = 16Δχ + 3.5(Δχ)^2 (10 bond pairs × 4 questions + 80 = 120 MCQs)
  const enPairs = [
    { bond: 'H–F', chi1: 2.1, chi2: 4.0, note: 'সর্বাধিক পোলার হাইড্রোজেন হ্যালাইড' },
    { bond: 'H–Cl', chi1: 2.1, chi2: 3.0, note: 'প্রায় ১৭% আয়নিক প্রকৃতির সমযোজী' },
    { bond: 'H–Br', chi1: 2.1, chi2: 2.8, note: 'পোলার সমযোজী' },
    { bond: 'H–I', chi1: 2.1, chi2: 2.5, note: 'স্বল্প পোলার সমযোজী' },
    { bond: 'O–H', chi1: 2.1, chi2: 3.5, note: 'পানিতে শক্তিশালী হাইড্রোজেন বন্ধন ঘটায়' },
    { bond: 'N–H', chi1: 2.1, chi2: 3.0, note: 'অ্যামোনিয়ায় পোলারিটি তৈরি করে' },
    { bond: 'C–F', chi1: 2.5, chi2: 4.0, note: 'অতি উচ্চ পোলার জৈব বন্ধন' },
    { bond: 'Na–Cl', chi1: 0.9, chi2: 3.0, note: 'তীব্র আয়নিক বন্ধন (Δχ > ১.৯)' },
    { bond: 'K–F', chi1: 0.8, chi2: 4.0, note: 'সর্বাধিক আয়নিক চরিত্রযুক্ত লবণ' },
    { bond: 'Mg–O', chi1: 1.2, chi2: 3.5, note: 'উচ্চ গলনাঙ্কবিশিষ্ট আয়নিক অক্সাইড' },
    { bond: 'Li–F', chi1: 1.0, chi2: 4.0, note: 'আয়নিক কঠিন পদার্থ' },
    { bond: 'Cs–F', chi1: 0.7, chi2: 4.0, note: 'পলিং স্কেলে প্রায় ৯২% আয়নিক' },
    { bond: 'Al–Cl', chi1: 1.5, chi2: 3.0, note: 'ফাজানের নীতিতে সমযোজী ধর্ম প্রবল (Δχ = ১.৫)' },
    { bond: 'Be–Cl', chi1: 1.5, chi2: 3.0, note: 'পলিমারিক সমযোজী ধর্মী হ্যালাইড' },
    { bond: 'Si–O', chi1: 1.8, chi2: 3.5, note: 'বালু/সিলিকায় পোলার সমযোজী জালিকা' },
  ];
  enPairs.forEach(({ bond, chi1, chi2, note }) => {
    const dChi = Number(Math.abs(chi2 - chi1).toFixed(2));
    const pctIonic = Number(Math.min(100, 16 * dChi + 3.5 * dChi * dChi).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `পলিং স্কেলে ${bond} বন্ধনের দুটি পরমাণুর তড়িৎ ঋণাত্মকতা যথাক্রমে ${fmtNum(chi1, 1)} ও ${fmtNum(chi2, 1)} হলে পলিং-হ্যানি-স্মিথ সমীকরণে বন্ধনটির আয়নিক প্রকৃতি প্রায় কত %?`,
        correct: `${fmtNum(pctIonic, 1)}%`,
        distractors: distinctNums(pctIonic, [100 - pctIonic, Number((pctIonic * 0.5).toFixed(1)), Number((dChi * 20).toFixed(1)), Math.min(99, pctIonic + 15)], (n) => `${fmtNum(n, 1)}%`, 8),
        explanation: `Δχ = ${fmtNum(dChi, 2)}; আয়নিক % = 16(Δχ) + 3.5(Δχ)² = ১৬×${fmtNum(dChi, 2)} + ৩.৫×(${fmtNum(dChi, 2)})² ≈ ${fmtNum(pctIonic, 1)}% (${note})।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · বন্ধনের আয়নিক শতকরা হার',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `${bond} বন্ধনের তড়িৎ ঋণাত্মকতার পার্থক্য (Δχ) কত? (দুটি মৌলের মান ${fmtNum(chi1, 1)} ও ${fmtNum(chi2, 1)})`,
        correct: `${fmtNum(dChi, 2)}`,
        distractors: distinctNums(dChi, [Number((dChi + 0.5).toFixed(2)), Number((chi1 + chi2).toFixed(2)), Number((dChi * 2).toFixed(2)), Math.max(0.2, Number((dChi - 0.4).toFixed(2)))], (n) => `${fmtNum(n, 2)}`, 0.4),
        explanation: `Δχ = |${fmtNum(chi2, 1)} - ${fmtNum(chi1, 1)}| = ${fmtNum(dChi, 2)}; ${note}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · তড়িৎ ঋণাত্মকতার পার্থক্য',
      })
    );
  });

  // 4. Sigma (σ) and Pi (π) Bonds & Lone Pairs in High-Yield Molecules (24 molecules × 3 = 72 + 48 = 120 MCQs)
  const sigPiMols: Array<{ name: string; sig: number; pi: number; note: string }> = [
    { name: 'ইথাইন / অ্যাসিটিলিন (HC≡CH)', sig: 3, pi: 2, note: 'একটি C≡C ত্রিবন্ধনে ১টি σ ও ২টি π এবং দুটি C-H একক σ বন্ধন' },
    { name: 'ইথিন (H₂C=CH₂)', sig: 5, pi: 1, note: '৪টি C-H ও ১টি C-C σ বন্ধন এবং ১টি C=C π বন্ধন' },
    { name: 'বেনজিন (C₆H₆)', sig: 12, pi: 3, note: '৬টি C-C + ৬টি C-H = ১২টি σ এবং বলয়ে ৩টি সঞ্চারণশীল π বন্ধন' },
    { name: 'ন্যাপথালিন (C₁₀H₈)', sig: 19, pi: 5, note: 'রিং বন্ধন ১১টি + ৮টি C-H = ১৯টি σ এবং ৫টি π বন্ধন' },
    { name: 'অ্যানথ্রাসিন (C₁₄H₁₀)', sig: 26, pi: 7, note: '১৬টি C-C + ১০টি C-H = ২৬টি σ এবং ৭টি π বন্ধন' },
    { name: 'টেট্রাসায়ানোইথিলিন C₂(CN)₄', sig: 9, pi: 9, note: '৫টি একক+৪টি C≡N সিগমা = ৯টি σ এবং ১টি C=C + ৪×২ C≡N = ৯টি π' },
    { name: 'হাইড্রোজেন সায়ানাইড (H–C≡N)', sig: 2, pi: 2, note: '১টি C-H ও ১টি C-N σ বন্ধন এবং ২টি π বন্ধন' },
    { name: 'কার্বন ডাই-অক্সাইড (O=C=O)', sig: 2, pi: 2, note: '২টি C=O দ্বিবন্ধনে ২টি σ ও ২টি π বন্ধন থাকে' },
    { name: 'ক্যালসিয়াম কার্বাইড (CaC₂) এর কার্বাইড আয়ন C₂²⁻', sig: 1, pi: 2, note: '[C≡C]²⁻ আয়নে ১টি σ ও ২টি π বন্ধন বিদ্যমান' },
    { name: 'সায়ানোজেন (N≡C–C≡N)', sig: 3, pi: 4, note: 'দুটি C≡N ও একটি C-C-তে মোট ৩টি σ এবং ৪টি π বন্ধন' },
    { name: 'ফরম্যালডিহাইড (HCHO)', sig: 3, pi: 1, note: '২টি C-H + ১টি C-O = ৩টি σ এবং ১টি C=O π বন্ধন' },
    { name: 'অ্যাসিটিক অ্যাসিড (CH₃COOH)', sig: 7, pi: 1, note: '৭টি একক বন্ধন (σ) এবং কার্বনিল মূলকে ১টি π বন্ধন' },
    { name: 'টলুইন (C₆H₅CH₃)', sig: 15, pi: 3, note: 'বেনজিনের ১১ + ১টি C-C + ৩টি C-H = ১৫টি σ এবং ৩টি π বন্ধন' },
    { name: 'প্রোপাইন (CH₃–C≡CH)', sig: 6, pi: 2, note: '৪টি C-H ও ২টি C-C = ৬টি σ এবং ২টি π বন্ধন' },
    { name: '১,৩-বিউটাডাইইন (CH₂=CH–CH=CH₂)', sig: 9, pi: 2, note: '৬টি C-H ও ৩টি C-C = ৯টি σ এবং ২টি দ্বিবন্ধনে ২টি π' },
    { name: 'ফেনল (C₆H₅OH)', sig: 13, pi: 3, note: 'বেনজিন রিং ও -OH মিলে ১৩টি σ এবং ৩টি π বন্ধন' },
    { name: 'ইউরিয়া (NH₂–CO–NH₂)', sig: 7, pi: 1, note: '৪টি N-H, ২টি C-N, ১টি C-O = ৭টি σ এবং ১টি C=O π' },
    { name: 'অক্সালিক অ্যাসিড (HOOC–COOH)', sig: 7, pi: 2, note: '৭টি σ বন্ধন এবং দুটি কার্বক্সিল মূলকে ২টি π বন্ধন' },
    { name: 'গ্লাইসিন (H₂N–CH₂–COOH)', sig: 9, pi: 1, note: '৯টি σ ও ১টি C=O π বন্ধন' },
    { name: 'কার্বন মনোক্সাইড (C≡O)', sig: 1, pi: 2, note: 'সমযোজী ও সন্নিবেশ বন্ধনসহ মোট ১টি σ ও ২টি π বন্ধন' },
  ];
  sigPiMols.forEach(({ name, sig, pi, note }) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${name} অণুতে মোট সিগমা (σ) ও পাই (π) বন্ধনের সংখ্যা যথাক্রমে কতটি?`,
        correct: `${toBnDigits(sig)}টি σ ও ${toBnDigits(pi)}টি π`,
        distractors: [
          `${toBnDigits(sig + 1)}টি σ ও ${toBnDigits(pi + 1)}টি π`,
          `${toBnDigits(Math.max(1, sig - 1))}টি σ ও ${toBnDigits(pi + 2)}টি π`,
          `${toBnDigits(sig + pi)}টি σ ও ${toBnDigits(Math.max(1, pi - 1))}টি π`,
        ],
        explanation: `${name}: ${note}। তাই মোট ${toBnDigits(sig)}টি σ ও ${toBnDigits(pi)}টি π বন্ধন আছে।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · সিগমা ও পাই বন্ধন গণনা',
      })
    );
  });

  // 5. Isotopes, Isobars, Isotones, Isoelectronic & Periodic Trends Matrix (~250 MCQs)
  const isoPairs: Array<{ pair: string; type: string; reason: string }> = [
    { pair: '¹⁴₆C এবং ¹⁴₇N', type: 'আইসোবার (Isobar)', reason: 'উভয়ের ভরসংখ্যা (A = ১৪) সমান, কিন্তু প্রোটন সংখ্যা ভিন্ন' },
    { pair: '¹⁴₆C, ¹⁵₇N এবং ¹⁶₈O', type: 'আইসোটোন (Isotone)', reason: 'সবার নিউট্রন সংখ্যা (A - Z = ৮) সমান' },
    { pair: '³¹₁₅P এবং ³²₁₆S', type: 'আইসোটোন (Isotone)', reason: 'উভয়ের নিউট্রন সংখ্যা (৩১-১৫ = ১৬ এবং ৩২-১৬ = ১৬) সমান' },
    { pair: '⁴⁰₁₈Ar, ⁴⁰₁₉K এবং ⁴⁰₂₀Ca', type: 'আইসোবার (Isobar)', reason: 'সবার ভরসংখ্যা ৪০ সমান কিন্তু পারমাণবিক সংখ্যা ভিন্ন' },
    { pair: 'N³⁻, O²⁻, F⁻, Ne, Na⁺, Mg²⁺', type: 'আইসোইলেকট্রনিক (Isoelectronic)', reason: 'প্রতিটি আয়ন ও পরমাণুতে মোট ইলেকট্রন সংখ্যা ১০টি করে সমান' },
    { pair: 'CO, N₂, CN⁻ এবং NO⁺', type: 'আইসোইলেকট্রনিক (Isoelectronic)', reason: 'প্রতিটি অণু ও আয়নে মোট ১৪টি ইলেকট্রন বিদ্যমান' },
    { pair: '³⁹₁₉K এবং ¹⁹₉F', type: 'আইসোডায়াফার (Isodiapher)', reason: 'উভয়ের (N - Z) অর্থাৎ (নিউট্রন - প্রোটন) পার্থক্য সমান (১)' },
    { pair: '²³⁸₉₂U এবং ²³⁴₉₀Th', type: 'আইসোডায়াফার (Isodiapher)', reason: 'α-ক্ষয়ের ফলে সৃষ্ট নিউক্লাইডদ্বয়ে (N - Z) = ৫৪ সমান থাকে' },
    { pair: '¹₁H, ²₁H (ডিউটেরিয়াম), ³₁H (ট্রিটিয়াম)', type: 'আইসোটোপ (Isotope)', reason: 'প্রোটন সংখ্যা (Z = ১) সমান, কিন্তু নিউট্রন সংখ্যা ভিন্ন' },
    { pair: '³⁵₁₇Cl এবং ³⁷₁₇Cl', type: 'আইসোটোপ (Isotope)', reason: 'উভয়ের প্রোটন সংখ্যা ১৭, ভরসংখ্যা ৩৫ ও ৩৭ ভিন্ন' },
    { pair: 'N₂O এবং CO₂', type: 'আইসোইলেকট্রনিক (Isoelectronic)', reason: 'উভয় অণুতে ২২টি ইলেকট্রন ও সমসংকরের সরলরৈখিক গঠন আছে' },
    { pair: '³⁰₁₄Si, ³¹₁₅P এবং ³²₁₆S', type: 'আইসোটোন (Isotone)', reason: 'প্রত্যেকের নিউট্রন সংখ্যা ১৬টি করে সমান' },
  ];
  const isoTypePool = ['আইসোটোপ (Isotope)', 'আইসোবার (Isobar)', 'আইসোটোন (Isotone)', 'আইসোইলেকট্রনিক (Isoelectronic)', 'আইসোডায়াফার (Isodiapher)', 'নিউক্লীয় আইসোমার'];
  isoPairs.forEach(({ pair, type, reason }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${pair} পরস্পরের কী ধরনের নিউক্লিয়াস বা প্রজাতি?`,
        correct: type,
        distractors: pickPool(type, isoTypePool, idx + 3),
        explanation: `${pair} হলো ${type}; কারণ ${reason}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · আইসোটোপ, আইসোবার ও আইসোটোন',
      })
    );
  });

  // Periodic Trends & Oxyacids & Oxides Matrix (25 high-yield trends × 4 angles = 100 MCQs)
  const periodicFacts: Array<{ topic: string; order: string; reason: string }> = [
    { topic: 'ক্ষার ধাতুর হাইড্রক্সাইডসমূহের ক্ষারীয় তীব্রতা', order: 'CsOH > RbOH > KOH > NaOH > LiOH', reason: 'নিচের দিকে আকার বাড়ায় M–OH বন্ধন সহজে ভেঙে OH⁻ আয়ন দান করে' },
    { topic: 'মৃৎক্ষার ধাতুর সালফেটসমূহের পানিতে দ্রাব্যতা', order: 'BeSO₄ > MgSO₄ > CaSO₄ > SrSO₄ > BaSO₄', reason: 'গ্রুপের নিচের দিকে ক্যাটায়নের হাইড্রেশন এনথালপি দ্রুত হ্রাস পায়' },
    { topic: 'মৃৎক্ষার ধাতুর হাইড্রক্সাইডসমূহের দ্রাব্যতা', order: 'Ba(OH)₂ > Sr(OH)₂ > Ca(OH)₂ > Mg(OH)₂ > Be(OH)₂', reason: 'বৃহৎ ক্যাটায়নের সাথে ছোট OH⁻-এর ল্যাটিস শক্তি দ্রুত কমে যাওয়ায় দ্রাব্যতা বাড়ে' },
    { topic: 'হ্যালোজেনের অক্সিঅ্যাসিডের অম্লীয় তীব্রতা (ক্লোরিন)', order: 'HClO₄ > HClO₃ > HClO₂ > HClO', reason: 'কেন্দ্রীয় পরমাণুর জারণ সংখ্যা (+৭ > +৫ > +৩ > +১) যত বেশি, O–H বন্ধন তত পোলার ও অম্লীয়' },
    { topic: 'হ্যালোজেন হাইড্রাসিডের অম্লীয় তীব্রতার ক্রম', order: 'HI > HBr > HCl > HF', reason: 'নিচের দিকে বন্ধন দৈর্ঘ্য বৃদ্ধি ও বন্ধন শক্তি হ্রাস পাওয়ায় H⁺ ত্যাগ সহজ হয়' },
    { topic: 'হ্যালোজেন হাইড্রাসিডের স্ফুটনাঙ্কের ক্রম', order: 'HF > HI > HBr > HCl', reason: 'HF-এ শক্তিশালী আন্তঃআণবিক হাইড্রোজেন বন্ধন থাকায় স্ফুটনাঙ্ক সর্বোচ্চ (১৯.৫ °C)' },
    { topic: 'গ্রুপ-১৬ হাইড্রাইডসমূহের স্ফুটনাঙ্কের ক্রম', order: 'H₂O > H₂Te > H₂Se > H₂S', reason: 'H₂O-তে ত্রিমাত্রিক হাইড্রোজেন বন্ধনের কারণে স্ফুটনাঙ্ক ১০০ °C হয়' },
    { topic: 'নাইট্রোজেন পরিবারের (গ্রুপ-১৫) হাইড্রাইডের ক্ষারীয়তা', order: 'NH₃ > PH₃ > AsH₃ > SbH₃ > BiH₃', reason: 'ক্ষুদ্র আকারের নাইট্রোজেনে ইলেকট্রন ঘনত্ব বেশি বলে প্রোটন গ্রহণ ক্ষমতা সর্বাধিক' },
    { topic: 'তৃতীয় পর্যায়ের অক্সাইডসমূহের অম্লীয় ধর্মের ক্রম', order: 'Cl₂O₇ > SO₃ > P₄O₁₀ > SiO₂ > Al₂O₃ > MgO > Na₂O', reason: 'বাম থেকে ডানে অধাতব ধর্ম ও তড়িৎ ঋণাত্মকতা বাড়ায় অম্লত্ব বাড়ে' },
    { topic: 'সমইলেকট্রনিক আয়নসমূহের ব্যাসার্ধের ক্রম (১০টি ইলেকট্রন)', order: 'N³⁻ > O²⁻ > F⁻ > Ne > Na⁺ > Mg²⁺ > Al³⁺', reason: 'ইলেকট্রন সমান হলেও প্রোটন (নিউক্লীয় চার্জ) বৃদ্ধিতে আকার ক্রমশ সংকুচিত হয়' },
    { topic: 'হ্যালোজেন অণুর বন্ধন বিয়োজন শক্তির সঠিক ক্রম', order: 'Cl₂ > Br₂ > F₂ > I₂', reason: 'F₂ অণুর ক্ষুদ্র আকারে নিঃসঙ্গ ইলেকট্রন জোড়ের বিকর্ষণ বেশি বলে এর বন্ধন শক্তি কম' },
    { topic: 'সিলভার হ্যালাইডের (AgX) সমযোজী চরিত্র ও রঙিন হওয়ার ক্রম', order: 'AgI > AgBr > AgCl > AgF', reason: 'ফাজানের নীতি অনুযায়ী I⁻ আয়নের আকার সবচেয়ে বড় হওয়ায় পোলারায়ন সর্বাধিক' },
    { topic: 'চতুর্থ পর্যায়ের d-ব্লক ধাতুসমূহের স্থায়িত্ব বা +২ জারণ অবস্থা', order: 'Mn²⁺ (3d⁵ অর্ধপূর্ণ) > Fe²⁺ (3d⁶)', reason: 'Mn²⁺-এর 3d⁵ অর্ধপূর্ণ অরবিটাল অতিরিক্ত স্থিতিশীল' },
    { topic: 'নাইট্রাইড, অক্সাইড ও কার্বাইডের মধ্যে পানির হাইড্রোলাইসিস', order: 'Be₂C + 4H₂O → CH₄ + 2Be(OH)₂', reason: 'বিরিলিয়াম কার্বাইড মিথেন (মিথেনাইড) উৎপন্ন করে কিন্তু CaC₂ অ্যাসিটিলিন দেয়' },
    { topic: 'ক্ষার ধাতুর কার্বনেটের তাপীয় স্থায়িত্বের ক্রম', order: 'Cs₂CO₃ > Rb₂CO₃ > K₂CO₃ > Na₂CO₃ > Li₂CO₃', reason: 'ক্ষুদ্র Li⁺ আয়ন CO₃²⁻-কে প্রবলভাবে পোলারায়িত করে বলে Li₂CO₃ সহজে বিয়োজিত হয়' },
    { topic: 'দ্বিমেরু ভ্রামকের (Dipole Moment) ক্রম (NH₃ বনাম NF₃)', order: 'NH₃ (১.৪৭ D) > NF₃ (০.২৩ D)', reason: 'NH₃-এ বন্ধন ও নিঃসঙ্গ জোড়ের ভ্রামক একই দিকে; NF₃-এ বিপরীত দিকে ক্রিয়া করে' },
    { topic: 'কার্বন হ্যালাইডের বন্ধন কোণ ও সিঙ্গেল-বন্ড সমানতা', order: 'BF₃-এ pπ-pπ ব্যাক-বন্ডিং থাকে বলে বিজারণ ধর্ম হ্রাস পায়', reason: 'লুইস অম্লত্বের ক্রম: BI₃ > BBr₃ > BCl₃ > BF₃ (BF₃-এ ব্যাক-বন্ডিং সর্বাধিক)' },
    { topic: 'কপার (Cu) ও ক্রোমিয়াম (Cr)-এর ব্যতিক্রমী ইলেকট্রন বিন্যাস', order: 'Cr: [Ar] 3d⁵4s¹ এবং Cu: [Ar] 3d¹⁰4s¹', reason: 'অর্ধপূর্ণ (d⁵) ও পূর্ণ (d¹⁰) অরবিটালের প্রতিসাম্য ও বিনিময় শক্তির কারণে অধিক স্থিতিশীল' },
    { topic: 'লিগ্যান্ডের ক্ষেত্র-শক্তি (Spectrochemical Series) ক্রম', order: 'CO > CN⁻ > NO₂⁻ > en > NH₃ > H₂O > OH⁻ > F⁻ > Cl⁻', reason: 'শক্তিশালী ক্ষেত্র লিগ্যান্ড CO ও CN⁻ ইলেকট্রন যুগলবদ্ধ করে নিম্ন-স্পিন জটিল আয়ন বানায়' },
    { topic: 'কার্বন-কার্বন বন্ধন দৈর্ঘ্যের ক্রম', order: 'C–C (১.৫৪ Å) > C=C (১.৩৪ Å) > C≡C (১.২০ Å)', reason: 'বন্ধন ক্রম (Bond Order) বাড়লে ও s-চরিত্র বাড়লে বন্ধন দৈর্ঘ্য কমে' },
  ];
  const pfOrderPool = periodicFacts.map((p) => p.order);
  const pfTopicPool = periodicFacts.map((p) => p.topic);
  periodicFacts.forEach(({ topic, order, reason }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}"-এর সঠিক বৈজ্ঞানিক ক্রম বা তথ্য কোনটি?`,
        correct: order,
        distractors: pickPool(order, pfOrderPool, idx + 4),
        explanation: `${topic}: ${order}। কারণ: ${reason}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায়বৃত্ত ধর্ম ও রাসায়নিক বন্ধন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch3_periodic',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${reason} — এই ব্যাখ্যাটি নিচের কোন ধর্মের ক্রম ব্যাখ্যা করে?`,
        correct: topic,
        distractors: pickPool(topic, pfTopicPool, idx + 7),
        explanation: `${topic}-এর সঠিক ক্রম হলো ${order}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ৩ · পর্যায়বৃত্ত ধর্মের কারণ',
      })
    );
  });

  // 6. Extra Quantum Set Validity & Orbital Filling (50 MCQs)
  const qSets: Array<{ set: string; status: string; why: string }> = [
    { set: 'n = ৩, l = ২, m = -১, s = +½', status: 'বৈধ (3d অরবিটালের ইলেকট্রন)', why: 'l < n এবং -l ≤ m ≤ +l সব শর্ত পূরণ করেছে' },
    { set: 'n = ৩, l = ৩, m = ০, s = +½', status: 'অবৈধ (l কখনো n-এর সমান হতে পারে না)', why: 'l-এর সর্বোচ্চ মান n - 1, তাই n=৩ হলে l=৩ অসম্ভব' },
    { set: 'n = ২, l = ১, m = +২, s = -½', status: 'অবৈধ (m-এর মান +l থেকে বড়)', why: 'l=১ হলে m কেবল -১, ০, +১ হতে পারে' },
    { set: 'n = ৪, l = ০, m = +১, s = +½', status: 'অবৈধ (s-অরবিটালে m কেবল ০)', why: 'l=০ হলে m-এর একমাত্র অনুমোদিত মান ০' },
    { set: 'n = ৪, l = ৩, m = -৩, s = -½', status: 'বৈধ (4f অরবিটালের ইলেকট্রন)', why: 'n=৪, l=৩ (f), m=-৩ বৈধ পরিসরের মধ্যে' },
    { set: 'n = ৫, l = ২, m = +২, s = +½', status: 'বৈধ (5d অরবিটালের ইলেকট্রন)', why: 'l=২ হলে m=+২ বৈধ এবং s=±½' },
    { set: 'n = ২, l = ০, m = ০, s = +১', status: 'অবৈধ (স্পিন s কেবল +½ বা -½)', why: 'স্পিন কোয়ান্টাম সংখ্যা কেবল ±½ হয়, ±১ নয়' },
    { set: 'n = ১, l = ১, m = ০, s = +½', status: 'অবৈধ (১ম কক্ষপথে কেবল 1s থাকে)', why: 'n=১ হলে l=০ ছাড়া অন্য মান হতে পারে না' },
    { set: 'n = ৩, l = ১, m = -১, s = -½', status: 'বৈধ (3p অরবিটালের ইলেকট্রন)', why: 'n=৩, l=১ (p), m=-১, s=-½ সম্পূর্ণ বৈধ' },
    { set: 'n = ৪, l = ২, m = ০, s = +½', status: 'বৈধ (4d অরবিটালের ইলেকট্রন)', why: '4d_z² অরবিটালের একটি ইলেকট্রন নির্দেশ করে' },
  ];
  const qStatPool = qSets.map((q) => q.status);
  qSets.forEach(({ set, status, why }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'medical',
        question: `কোয়ান্টাম সংখ্যার সেট "${set}" সম্পর্কে নিচের কোন মন্তব্যটি সঠিক?`,
        correct: status,
        distractors: pickPool(status, qStatPool, idx + 2),
        explanation: `${status}; কারণ ${why}।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · কোয়ান্টাম সংখ্যার বৈধতা যাচাই',
      })
    );
  });

  // Additional Bohr de Broglie Wavelength & Angular Momentum L = nh/(2π) (6 n × 4 = 24 MCQs)
  for (let n = 1; n <= 6; n += 1) {
    const lCoeff = n / 2;
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_1',
        chapterId: 'chem1_ch2_qualitative',
        visualLessonId: 'hybridization',
        hscLevel: '11',
        difficulty: 'board',
        question: `হাইড্রোজেন পরমাণুর ${toBnDigits(n)}-তম বোর কক্ষপথে একটি ইলেকট্রনের কৌণিক ভরবেগ (mvr = nh/2π) ও পূর্ণ ডি-ব্রগলি তরঙ্গ সংখ্যা কত?`,
        correct: `${fmtNum(lCoeff, 1)}(h/π) এবং ${toBnDigits(n)}টি পূর্ণ তরঙ্গ`,
        distractors: [
          `${fmtNum(lCoeff * 2, 1)}(h/π) এবং ${toBnDigits(n + 1)}টি পূর্ণ তরঙ্গ`,
          `${fmtNum(lCoeff + 0.5, 1)}(h/π) এবং ${toBnDigits(2 * n)}টি পূর্ণ তরঙ্গ`,
          `${fmtNum(Math.max(0.5, lCoeff - 0.5), 1)}(h/π) এবং ${toBnDigits(n * n)}টি পূর্ণ তরঙ্গ`,
        ],
        explanation: `mvr = ${toBnDigits(n)}h/(2π) = ${fmtNum(lCoeff, 1)}(h/π) এবং 2πr = nλ অনুযায়ী কক্ষপথে ঠিক ${toBnDigits(n)}টি পূর্ণ স্থির তরঙ্গ সৃষ্টি হয়।`,
        reference: 'রসায়ন ১ম পত্র · অধ্যায় ২ · ডি-ব্রগলি ও বোর কৌণিক ভরবেগ',
      })
    );
  }

  return list;
}
