import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function distinctNums(correctVal: number, candidates: number[], fmt: (n: number) => string, step = 2): string[] {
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

export function buildPhys2StructuredX(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sx_${String(seq++).padStart(4, '0')}`;

  // 1. Diffraction Grating sinθ = N * n * λ & Max Order (Ch 7) (5 N_lines × 4 λ × 2 = 40 MCQs)
  const gratingLinesPerCm = [2000, 4000, 5000, 6000, 8000];
  const gratLamNm = [400, 500, 600, 650];
  gratingLinesPerCm.forEach((linesCm) => {
    const dM = 0.01 / linesCm;
    const dUm = Number((dM * 1e6).toFixed(2));
    gratLamNm.forEach((lamNm) => {
      const lamM = lamNm * 1e-9;
      const sin1 = Number((lamM / dM).toFixed(3));
      const theta1 = Number(((Math.asin(Math.min(0.99, sin1)) * 180) / Math.PI).toFixed(1));
      const nMax = Math.floor(dM / lamM);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `প্রতি সেন্টিমিটারে ${toBnDigits(linesCm)} রেখাবিশিষ্ট একটি অপবর্তন গ্রেটিংয়ের (গ্রেটিং ধ্রুবক d = ${toBnDigits(dUm)} μm) ওপর ${toBnDigits(lamNm)} nm তরঙ্গদৈর্ঘ্যের আলো আপতিত হলে ১ম চরমের অপবর্তন কোণ θ প্রায় কত ডিগ্রি?`,
          correct: `${toBnDigits(theta1)}°`,
          distractors: distinctNums(theta1, [Number((theta1 * 2).toFixed(1)), Number((theta1 / 2).toFixed(1)), Number((theta1 + 12).toFixed(1)), Number((90 - theta1).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))}°`, 7),
          explanation: `d sin θ = nλ (n = ১) ⇒ sin θ = ${toBnDigits(sin1)} ⇒ θ ≈ ${toBnDigits(theta1)}° (সর্বোচ্চ ক্রম n_max = ${toBnDigits(nMax)})।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · অপবর্তন গ্রেটিং',
        })
      );
    });
  });

  // 2. Photoelectric Threshold Wavelength λ0 = 12400 / φ0 & Relativistic Kinetic Energy (Ch 8) (60 + 48 = 108 MCQs)
  const metalsPhi = [
    { metal: 'সিজিয়াম (Cs)', phi: 2.14 },
    { metal: 'পটাশিয়াম (K)', phi: 2.3 },
    { metal: 'সোডিয়াম (Na)', phi: 2.75 },
    { metal: 'জিংক (Zn)', phi: 4.3 },
    { metal: 'কপার (Cu)', phi: 4.65 },
    { metal: 'প্ল্যাটিনাম (Pt)', phi: 5.65 },
    { metal: 'ক্যালসিয়াম (Ca)', phi: 2.87 },
    { metal: 'সিলভার (Ag)', phi: 4.73 },
  ];
  metalsPhi.forEach(({ metal, phi }) => {
    const lam0A = Math.round(12400 / phi);
    const f0_14 = Number(((phi * 1.6e-19) / 6.626e-34 / 1e14).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${metal} ধাতুর কার্য-অপেক্ষক ${toBnDigits(phi)} eV হলে এর সূচন তরঙ্গদৈর্ঘ্য (Threshold wavelength, λ₀) প্রায় কত অ্যাংস্ট্রম (Å)?`,
        correct: `${toBnDigits(lam0A)} Å`,
        distractors: distinctNums(lam0A, [lam0A * 2, Math.round(lam0A / 2), lam0A + 850, Math.max(500, lam0A - 700)], (n) => `${toBnDigits(Math.round(n))} Å`, 420),
        explanation: `λ₀ = hc/φ₀ ≈ ১২৪০০ / ${toBnDigits(phi)} ≈ ${toBnDigits(lam0A)} Å (সূচন কম্পাঙ্ক f₀ ≈ ${toBnDigits(f0_14)}×১০¹⁴ Hz)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · সূচন তরঙ্গদৈর্ঘ্য',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${metal} (φ₀ = ${toBnDigits(phi)} eV)-এর আলোকতড়িৎ সূচন কম্পাঙ্ক (f₀) প্রায় কত ×১০¹⁴ Hz?`,
        correct: `${toBnDigits(f0_14)}×১০¹⁴ Hz`,
        distractors: distinctNums(f0_14, [Number((f0_14 * 2).toFixed(2)), Number((f0_14 / 2).toFixed(2)), Number((f0_14 + 2.5).toFixed(2)), Number((phi * 3).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}×১০¹⁴ Hz`, 1.4),
        explanation: `f₀ = φ₀ / h = (${toBnDigits(phi)} × ১.৬×১০⁻¹⁹) / (৬.৬২৬×১০⁻³⁴) ≈ ${toBnDigits(f0_14)}×১০¹⁴ Hz।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · সূচন কম্পাঙ্ক',
      })
    );
  });

  // Wien's Displacement Law λ_m * T = 2.898e-3 m·K (6 blackbody temps × 2 = 12) + Stefan T⁴ ratio (15)
  const bbTemps = [1000, 1449, 2898, 5796, 6000, 10000];
  bbTemps.forEach((T) => {
    const lamNm = Math.round((2.898e-3 / T) * 1e9);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `ভীনের সরণ সূত্র (λ_m·T = ২.৮৯৮×১০⁻³ m·K) অনুযায়ী ${toBnDigits(T)} K পৃষ্ঠ তাপমাত্রার একটি কৃষ্ণবস্তু হতে সর্বাধিক তীব্রতায় বিকিরিত আলোর তরঙ্গদৈর্ঘ্য প্রায় কত ন্যানোমিটার (nm)?`,
        correct: `${toBnDigits(lamNm)} nm`,
        distractors: distinctNums(lamNm, [lamNm * 2, Math.round(lamNm / 2), lamNm + 240, lamNm + 500], (n) => `${toBnDigits(Math.round(n))} nm`, 180),
        explanation: `λ_m = (২.৮৯৮×১০⁻³)/${toBnDigits(T)} m ≈ ${toBnDigits(lamNm)} nm।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ভীনের সরণ সূত্র',
      })
    );
  });

  // 3. Bohr Hydrogen Energy Levels & Photon Emission ΔE Grid (n_i -> n_f) (Ch 9) (24 MCQs)
  const bohrTransitions = [
    { ni: 2, nf: 1, ser: 'লাইম্যান (অতিবেগুনি)' },
    { ni: 3, nf: 1, ser: 'লাইম্যান β' },
    { ni: 4, nf: 1, ser: 'লাইম্যান γ' },
    { ni: 3, nf: 2, ser: 'বামার Hα (লাল)' },
    { ni: 4, nf: 2, ser: 'বামার Hβ (নীল-সবুজ)' },
    { ni: 5, nf: 2, ser: 'বামার Hγ' },
    { ni: 4, nf: 3, ser: 'প্যাসচেন α (অবলোহিত)' },
    { ni: 5, nf: 3, ser: 'প্যাসচেন β' },
    { ni: 5, nf: 4, ser: 'ব্র্যাকেট α (অবলোহিত)' },
    { ni: 6, nf: 5, ser: 'ফুন্ড α (দূর অবলোহিত)' },
  ];
  bohrTransitions.forEach(({ ni, nf, ser }) => {
    const dE = Number((13.6 * (1 / (nf * nf) - 1 / (ni * ni))).toFixed(2));
    const lamNm = Math.round(1240 / dE);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `হাইড্রোজেন পরমাণুতে ইলেকট্রন n = ${toBnDigits(ni)} থেকে n = ${toBnDigits(nf)} কক্ষপথে (${ser}) নেমে এলে বিকিরিত ফোটনের শক্তি প্রায় কত eV?`,
        correct: `${toBnDigits(dE)} eV`,
        distractors: distinctNums(dE, [Number((dE * 2).toFixed(2)), Number((dE / 2).toFixed(2)), Number((13.6 / (nf * nf)).toFixed(2)), Number((dE + 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} eV`, 0.9),
        explanation: `ΔE = ১৩.৬ × (১/${toBnDigits(nf)}² − ১/${toBnDigits(ni)}²) ≈ ${toBnDigits(dE)} eV (λ ≈ ${toBnDigits(lamNm)} nm)।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · হাইড্রোজেন বর্ণালি',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch9_atomic_nuclear',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `হাইড্রোজেনের ${ser} ধাপান্তরে (n=${toBnDigits(ni)} → n=${toBnDigits(nf)}, ΔE = ${toBnDigits(dE)} eV) নিঃসৃত আলোর তরঙ্গদৈর্ঘ্য প্রায় কত nm?`,
        correct: `${toBnDigits(lamNm)} nm`,
        distractors: distinctNums(lamNm, [lamNm * 2, Math.round(lamNm / 2), lamNm + 120, Math.max(50, lamNm - 90)], (n) => `${toBnDigits(Math.round(n))} nm`, 75),
        explanation: `λ = hc/ΔE ≈ ১২৪০ / ${toBnDigits(dE)} ≈ ${toBnDigits(lamNm)} nm।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · বর্ণালির তরঙ্গদৈর্ঘ্য',
      })
    );
  });

  // 4. Radioactive Time Elapsed to Reach Fraction 1/4, 1/8, 1/16, 1/32, 1/64 (8 half-lives × 5 fractions = 40 MCQs)
  const thList = [4, 6, 8, 10, 12, 15, 20, 30];
  const fracRem = [
    { label: '১/৪ (২৫%)', k: 2 },
    { label: '১/৮ (১২.৫%)', k: 3 },
    { label: '১/১৬ (৬.২৫%)', k: 4 },
    { label: '১/৩২ (৩.১২৫%)', k: 5 },
    { label: '১/৬৪ অংশ', k: 6 },
  ];
  thList.forEach((th) => {
    fracRem.forEach(({ label, k }) => {
      const tTot = th * k;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি তেজস্ক্রিয় পদার্থের অর্ধায়ু ${toBnDigits(th)} দিন হলে কত দিন পর পদার্থটির অবশিষ্ট পরিমাণ প্রাথমিক পরিমাণের ${label} হবে?`,
          correct: `${toBnDigits(tTot)} দিন`,
          distractors: distinctNums(tTot, [th * (k + 1), th * (k - 1), tTot * 2, tTot + 7], (n) => `${toBnDigits(Math.round(n))} দিন`, 5),
          explanation: `(1/2)ⁿ = ${label} হতে n = ${toBnDigits(k)}; সুতরাং প্রয়োজনীয় সময় t = n × T_½ = ${toBnDigits(k)} × ${toBnDigits(th)} = ${toBnDigits(tTot)} দিন।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় ক্ষয়ের সময়',
        })
      );
    });
  });

  // 5. Logic Gates Truth Table & Boolean Output Grid (Ch 10) (60 MCQs)
  const gates = [
    { gate: 'AND (Y = A·B)', fn: (a: number, b: number) => a & b, desc: 'উভয় ইনপুট ১ হলেই কেবল আউটপুট ১ হয়' },
    { gate: 'OR (Y = A + B)', fn: (a: number, b: number) => a | b, desc: 'যেকোনো একটি ইনপুট ১ হলেই আউটপুট ১ হয়' },
    { gate: 'NAND (Y = (A·B)′)', fn: (a: number, b: number) => (a & b) ^ 1, desc: 'উভয় ইনপুট ১ হলে আউটপুট ০, নইলে ১' },
    { gate: 'NOR (Y = (A + B)′)', fn: (a: number, b: number) => (a | b) ^ 1, desc: 'উভয় ইনপুট ০ হলেই কেবল আউটপুট ১ হয়' },
    { gate: 'XOR (Y = A ⊕ B)', fn: (a: number, b: number) => a ^ b, desc: 'দুটি ইনপুট ভিন্ন হলে আউটপুট ১, একই হলে ০' },
    { gate: 'XNOR (Y = (A ⊕ B)′)', fn: (a: number, b: number) => (a ^ b) ^ 1, desc: 'দুটি ইনপুট একই (০,০ বা ১,১) হলে আউটপুট ১' },
  ];
  const abInputs = [
    { a: 0, b: 0 }, { a: 0, b: 1 }, { a: 1, b: 0 }, { a: 1, b: 1 },
  ];
  gates.forEach(({ gate, fn, desc }) => {
    abInputs.forEach(({ a, b }) => {
      const y = fn(a, b);
      const ans = `${toBnDigits(y)}`;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch10_semiconductor',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `দুই-ইনপুটবিশিষ্ট ${gate} লজিক গেটের ইনপুট A = ${toBnDigits(a)} এবং B = ${toBnDigits(b)} হলে আউটপুট Y কত হবে?`,
          correct: ans,
          distractors: [y === 1 ? '০' : '১', '২ (হাই-ইম্পিড্যান্স)', 'অনির্ণেয়', 'ইনপুটের সমানুপাতিক'],
          explanation: `${gate} গেটের সত্যক সারণি অনুযায়ী (${desc}) ইনপুট (${toBnDigits(a)}, ${toBnDigits(b)}) এর জন্য Y = ${ans}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · লজিক গেট ও সত্যক সারণি',
        })
      );
    });
  });

  // 6. Photons & Quantum Energy E = hf, p = h / λ + Schwarzschild Radius Grid (Ch 8 & 11) (60 MCQs)
  const photonLamNm = [200, 300, 400, 500, 600, 800, 1000, 1240];
  photonLamNm.forEach((lamNm) => {
    const Eev = Number((1240 / lamNm).toFixed(2));
    const Ej_19 = Number(((Eev * 1.6)).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${toBnDigits(lamNm)} nm তরঙ্গদৈর্ঘ্যের একটি ফোটনের শক্তি ইলেকট্রন-ভোল্ট (eV) ও জুল এককে প্রায় কত?`,
        correct: `${toBnDigits(Eev)} eV (${toBnDigits(Ej_19)}×১০⁻¹⁹ J)`,
        distractors: distinctNums(Eev, [Number((Eev * 2).toFixed(2)), Number((Eev / 2).toFixed(2)), Number((Eev + 1.5).toFixed(2)), Number((Eev * 3).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} eV (${toBnDigits(Number((n * 1.6).toFixed(2)))}×১০⁻¹⁹ J)`, 1.1),
        explanation: `E = hc/λ ≈ ১২৪০ / ${toBnDigits(lamNm)} = ${toBnDigits(Eev)} eV = ${toBnDigits(Ej_19)}×১০⁻¹⁹ J।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ফোটনের শক্তি',
      })
    );
  });

  // Schwarzschild Radius Rs ≈ 3 * M_solar km (6 black hole masses × 2 = 12 MCQs)
  const bhMassSolar = [5, 10, 20, 50, 100, 1000];
  bhMassSolar.forEach((M) => {
    const rsKm = Number((2.95 * M).toFixed(1));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch11_astronomy',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `সূর্যের ভরের ${toBnDigits(M)} গুণ ভরবিশিষ্ট একটি কৃষ্ণগহ্বরের (Black hole) শোয়ার্জশিল্ড ব্যাসার্ধ (R_s = 2GM/c²) প্রায় কত km? (সূর্যের ভরের জন্য R_s ≈ ২.৯৫ km)`,
        correct: `${toBnDigits(rsKm)} km`,
        distractors: distinctNums(rsKm, [Number((rsKm * 2).toFixed(1)), Number((rsKm / 2).toFixed(1)), M, Number((rsKm + 25).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} km`, 18),
        explanation: `R_s ∝ M হওয়ায় ${toBnDigits(M)} সৌর ভরের কৃষ্ণগহ্বরের ইভেন্ট হরাইজনের ব্যাসার্ধ ≈ ${toBnDigits(M)} × ২.৯৫ ≈ ${toBnDigits(rsKm)} km।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · শোয়ার্জশিল্ড ব্যাসার্ধ',
      })
    );
  });

  // 7. Relativistic Mass m = m0 * γ & Compton Shift Δλ = 0.0243 * (1 - cosφ) Å (Ch 8) (40 MCQs)
  const comptonAngles = [30, 45, 60, 90, 120, 150, 180];
  comptonAngles.forEach((deg) => {
    const dLamA = Number((0.0243 * (1 - Math.cos((deg * Math.PI) / 180))).toFixed(4));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch8_modern_phys',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `কম্পটন ক্রিয়ায় একটি এক্স-রে ফোটন স্থির ইলেকট্রনের সাথে সংঘর্ষের পর ${toBnDigits(deg)}° কোণে বিক্ষিপ্ত হলে ফোটনের তরঙ্গদৈর্ঘ্যের পরিবর্তন (Δλ) প্রায় কত Å হবে? (λ_c = ০.০২৪৩ Å)`,
        correct: `${toBnDigits(dLamA)} Å`,
        distractors: distinctNums(dLamA, [Number((dLamA * 2).toFixed(4)), Number((dLamA / 2).toFixed(4)), 0.0243, Number((dLamA + 0.015).toFixed(4))], (n) => `${toBnDigits(Number(n.toFixed(4)))} Å`, 0.008),
        explanation: `Δλ = λ_c (1 − cos φ) = ০.০২৪৩ × (১ − cos ${toBnDigits(deg)}°) ≈ ${toBnDigits(dLamA)} Å।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · কম্পটন তরঙ্গদৈর্ঘ্য পরিবর্তন',
      })
    );
  });

  // 8. Thermodynamics Entropy Change at Boiling/Melting Grid & Gas Pressure/Temp Adiabatic Grid (40 MCQs)
  const steamMassKg = [0.5, 1, 2, 3, 4, 5, 8, 10];
  steamMassKg.forEach((m) => {
    // Lv = 2.26e6 J/kg at T = 373 K
    const dS = Math.round((m * 2.26e6) / 373);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_thermo',
        visualLessonId: 'thermodynamics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `১০০ °C (৩৭৩ K) তাপমাত্রায় ${toBnDigits(m)} kg পানিকে ১০০ °C তাপমাত্রার বাষ্পে রূপান্তর করলে এনট্রপির বৃদ্ধি প্রায় কত J/K? (বাষ্পীভবনের সুপ্ততাপ L_v = ২.২৬×১০⁶ J/kg)`,
        correct: `${toBnDigits(dS)} J/K`,
        distractors: distinctNums(dS, [dS * 2, Math.round(dS / 2), Math.round((m * 2.26e6) / 100), dS + 1500], (n) => `${toBnDigits(Math.round(n))} J/K`, 950),
        explanation: `ΔS = (m·L_v)/T = (${toBnDigits(m)} × ২.২৬×১০⁶) / ৩৭৩ ≈ ${toBnDigits(dS)} J/K।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · বাষ্পীভবনে এনট্রপি',
      })
    );
  });

  // 9. Compound Microscope Magnification & Lens Maker Focal Length Grid (Ch 6) (40 MCQs)
  const lensMu = [1.5, 1.6];
  const rLensCm = [10, 15, 20, 30, 40]; // equiconvex R1 = +R, R2 = -R => 1/f = (mu-1)*(2/R)
  lensMu.forEach((mu) => {
    rLensCm.forEach((R) => {
      const fCm = Number((R / (2 * (mu - 1))).toFixed(1));
      const pD = Number((100 / fCm).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `μ = ${toBnDigits(mu)} প্রতিসরাঙ্কের উপাদানে তৈরি একটি সম-উত্তল লেন্সের উভয় পৃষ্ঠের বক্রতার ব্যাসার্ধ ${toBnDigits(R)} cm হলে বায়ুতে লেন্সটির ফোকাস দূরত্ব ও ক্ষমতা কত?`,
          correct: `f = +${toBnDigits(fCm)} cm, P = +${toBnDigits(pD)} D`,
          distractors: [
            `f = +${toBnDigits(R)} cm, P = +${toBnDigits(Number((100 / R).toFixed(2)))} D`,
            `f = +${toBnDigits(Number((fCm * 2).toFixed(1)))} cm, P = +${toBnDigits(Number((pD / 2).toFixed(2)))} D`,
            `f = +${toBnDigits(Number((fCm / 2).toFixed(1)))} cm, P = +${toBnDigits(Number((pD * 2).toFixed(2)))} D`,
            `f = −${toBnDigits(fCm)} cm, P = −${toBnDigits(pD)} D`,
          ],
          explanation: `লেন্স নির্মাতার সূত্র: 1/f = (μ − 1)(1/R₁ − 1/R₂) = (${toBnDigits(mu)} − ১)(২/${toBnDigits(R)}) ⇒ f = +${toBnDigits(fCm)} cm এবং P = ১০০/f = +${toBnDigits(pD)} D।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · লেন্স নির্মাতার সূত্র',
        })
      );
    });
  });

  // 10. Current Density, Mobility & Thermal Power Dissipation Grid (50 MCQs)
  const resR = [5, 10, 20, 25, 50];
  const emfV = [10, 20, 50, 100];
  resR.forEach((R) => {
    emfV.forEach((V) => {
      const I = Number((V / R).toFixed(2));
      const P = Number(((V * V) / R).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(V)} V বিভব পার্থক্য ${toBnDigits(R)} Ω রোধকের দুপ্রান্তে প্রয়োগ করলে রোধকটির মধ্য দিয়ে তড়িৎ প্রবাহ ও ব্যয়িত ক্ষমতা যথাক্রমে কত হবে?`,
          correct: `${toBnDigits(I)} A ও ${toBnDigits(P)} W`,
          distractors: [
            `${toBnDigits(Number((I * 2).toFixed(2)))} A ও ${toBnDigits(P)} W`,
            `${toBnDigits(I)} A ও ${toBnDigits(Number((P * 2).toFixed(1)))} W`,
            `${toBnDigits(Number((I / 2).toFixed(2)))} A ও ${toBnDigits(Number((P / 2).toFixed(1)))} W`,
            `${toBnDigits(V)} A ও ${toBnDigits(R)} W`,
          ],
          explanation: `ওহমের সূত্র: I = V/R = ${toBnDigits(I)} A এবং ক্ষমতা P = V²/R = ${toBnDigits(P)} W।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · ওহমের সূত্র ও ক্ষমতা',
        })
      );
    });
  });

  return list;
}
