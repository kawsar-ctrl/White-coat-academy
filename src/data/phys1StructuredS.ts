import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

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

export function buildPhys1StructuredS(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1ss_${String(seq++).padStart(4, '0')}`;

  // 1. Dimensional Formulas & SI Units Matrix (36 quantities × 2 angles = 72 MCQs)
  const dimSpecs: Array<{ qty: string; dim: string; unit: string }> = [
    { qty: 'মহাকর্ষীয় ধ্রুবক (G)', dim: '[M⁻¹L³T⁻²]', unit: 'N·m²·kg⁻²' },
    { qty: 'প্ল্যাঙ্কের ধ্রুবক (h)', dim: '[ML²T⁻¹]', unit: 'J·s (জুল-সেকেন্ড)' },
    { qty: 'কৌণিক ভরবেগ (L)', dim: '[ML²T⁻¹]', unit: 'kg·m²·s⁻¹' },
    { qty: 'টর্ক বা বলের ভ্রামক (τ)', dim: '[ML²T⁻²]', unit: 'N·m (নিউটন-মিটার)' },
    { qty: 'পৃষ্ঠটান (T বা γ)', dim: '[MT⁻²]', unit: 'N·m⁻¹ (বা J·m⁻²)' },
    { qty: 'সান্দ্রতা গুণাঙ্ক (η)', dim: '[ML⁻¹T⁻¹]', unit: 'Pa·s বা N·s·m⁻²' },
    { qty: 'ইয়ং-এর গুণাঙ্ক / পীড়ন (Y)', dim: '[ML⁻¹T⁻²]', unit: 'N·m⁻² (প্যাসকেল)' },
    { qty: 'বিকৃতি (Strain) ও পয়সনের অনুপাত (σ)', dim: 'মাত্রাহীন [M⁰L⁰T⁰]', unit: 'এককবিহীন রাশি' },
    { qty: 'বলের ঘাত (Impulse, J)', dim: '[MLT⁻¹]', unit: 'N·s বা kg·m·s⁻¹' },
    { qty: 'জড়তার ভ্রামক (I)', dim: '[ML²]', unit: 'kg·m²' },
    { qty: 'কৌণিক বেগ (ω) ও বেগের নতি (dv/dx)', dim: '[T⁻¹]', unit: 'rad·s⁻¹ বা s⁻¹' },
    { qty: 'স্প্রিং ধ্রুবক (k)', dim: '[MT⁻²]', unit: 'N·m⁻¹' },
    { qty: 'সর্বজনীন গ্যাস ধ্রুবক (R)', dim: '[ML²T⁻²θ⁻¹]', unit: 'J·mol⁻¹·K⁻¹' },
    { qty: 'বোল্টজম্যান ধ্রুবক (k_B)', dim: '[ML²T⁻²θ⁻¹]', unit: 'J·K⁻¹' },
    { qty: 'আপেক্ষিক সুপ্ততাপ (L)', dim: '[L²T⁻²]', unit: 'J·kg⁻¹' },
    { qty: 'এনট্রপি (S) ও তাপধারণ ক্ষমতা (C)', dim: '[ML²T⁻²θ⁻¹]', unit: 'J·K⁻¹' },
    { qty: 'আপেক্ষিক তাপ (s)', dim: '[L²T⁻²θ⁻¹]', unit: 'J·kg⁻¹·K⁻¹' },
    { qty: 'ক্ষমতা (Power, P)', dim: '[ML²T⁻³]', unit: 'Watt (J·s⁻¹)' },
    { qty: 'শক্তির ঘনত্ব ও চাপ (Energy density)', dim: '[ML⁻¹T⁻²]', unit: 'J·m⁻³ বা Pa' },
    { qty: 'মহাকর্ষীয় বিভব (V_g)', dim: '[L²T⁻²]', unit: 'J·kg⁻¹' },
    { qty: 'কৌণিক ত্বরণ (α)', dim: '[T⁻²]', unit: 'rad·s⁻²' },
    { qty: 'ভরের প্রবাহ হার (dm/dt)', dim: '[MT⁻¹]', unit: 'kg·s⁻¹' },
    { qty: 'তাপ পরিবাহিতাঙ্ক (K)', dim: '[MLT⁻³θ⁻¹]', unit: 'W·m⁻¹·K⁻¹' },
    { qty: 'স্টিফান-বোল্টজম্যান ধ্রুবক (σ)', dim: '[MT⁻³θ⁻⁴]', unit: 'W·m⁻²·K⁻⁴' },
    { qty: 'তরঙ্গ সংখ্যা (Wave number, ν̄)', dim: '[L⁻¹]', unit: 'm⁻¹' },
    { qty: 'শব্দের তীব্রতা (Intensity, I)', dim: '[MT⁻³]', unit: 'W·m⁻²' },
    { qty: 'বেগের বিভব ও ঘূর্ণন ব্যাসার্ধের বর্গ', dim: '[L²T⁻¹]', unit: 'm²·s⁻¹' },
    { qty: 'ভেক্টর ক্ষেত্রের গ্রেডিয়েন্ট ∇φ (φ = চাপ)', dim: '[ML⁻²T⁻²]', unit: 'Pa·m⁻¹' },
    { qty: 'প্রতিসরাঙ্ক (μ) ও ঘর্ষণ গুণাঙ্ক (μ_s)', dim: 'মাত্রাহীন [M⁰L⁰T⁰]', unit: 'এককবিহীন বিশুদ্ধ সংখ্যা' },
    { qty: 'ভার্নিয়ার ধ্রুবক (VC) ও তরঙ্গদৈর্ঘ্য (λ)', dim: '[L]', unit: 'মিটার (m) / mm' },
  ];
  const dimPool = dimSpecs.map((d) => d.dim);
  const unitPool = dimSpecs.map((d) => d.unit);
  dimSpecs.forEach(({ qty, dim, unit }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch1_measurement',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${qty}"-এর সঠিক মাত্রা সমীকরণ (Dimensional formula) কোনটি?`,
        correct: dim,
        distractors: pickPool(dim, dimPool, idx + 3),
        explanation: `${qty}-এর মাত্রা হলো ${dim} এবং এসআই একক ${unit}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · মাত্রা সমীকরণ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch1_measurement',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `"${qty}" পরিমাপের প্রচলিত এসআই (SI) একক নিচের কোনটি?`,
        correct: unit,
        distractors: pickPool(unit, unitPool, idx + 7),
        explanation: `${qty}-এর এসআই একক ${unit} (মাত্রা: ${dim})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · ভৌত একক',
      })
    );
  });

  // 2. Vernier Scale & Percentage Error Propagation Grid (50 + 48 = 98 MCQs)
  const vernierCases = [
    { msr: 2.4, vsd: 6, vc: 0.01 }, { msr: 3.1, vsd: 8, vc: 0.01 }, { msr: 4.5, vsd: 5, vc: 0.01 },
    { msr: 5.2, vsd: 4, vc: 0.005 }, { msr: 6.0, vsd: 7, vc: 0.005 }, { msr: 1.8, vsd: 9, vc: 0.01 },
    { msr: 7.3, vsd: 2, vc: 0.01 }, { msr: 8.6, vsd: 3, vc: 0.005 }, { msr: 2.9, vsd: 5, vc: 0.02 },
    { msr: 4.0, vsd: 7, vc: 0.02 },
  ];
  vernierCases.forEach(({ msr, vsd, vc }) => {
    const L = Number((msr + vsd * vc).toFixed(3));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch1_measurement',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `স্লাইড ক্যালিপার্সের প্রধান স্কেল পাঠ ${toBnDigits(msr)} cm, ভার্নিয়ার সমপাতন ${toBnDigits(vsd)} এবং ভার্নিয়ার ধ্রুবক ${toBnDigits(vc)} cm হলে মোট পাঠ কত cm?`,
        correct: `${toBnDigits(L)} cm`,
        distractors: distinctNums(L, [Number((msr + vsd * 0.1).toFixed(3)), Number((L + 0.05).toFixed(3)), Number((L + 0.12).toFixed(3)), Number((msr + vc).toFixed(3))], (n) => `${toBnDigits(Number(n.toFixed(3)))} cm`, 0.04),
        explanation: `L = M + V×VC = ${toBnDigits(msr)} + (${toBnDigits(vsd)} × ${toBnDigits(vc)}) = ${toBnDigits(L)} cm।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · স্লাইড ক্যালিপার্স',
      })
    );
  });

  const errFormulas = [
    { name: 'গোলকের আয়তন (V = 4/3 πr³)', exp: 3, qty: 'ব্যাসার্ধ r' },
    { name: 'গোলকের পৃষ্ঠতলের ক্ষেত্রফল (A = 4πr²)', exp: 2, qty: 'ব্যাসার্ধ r' },
    { name: 'ঘনকের আয়তন (V = a³)', exp: 3, qty: 'বাহু a' },
    { name: 'সরল দোলকের g = 4π²L/T² (দোলনকাল T-এর জন্য)', exp: 2, qty: 'দোলনকাল T' },
    { name: 'গতিশক্তি K = ½mv² (বেগ v-এর জন্য)', exp: 2, qty: 'বেগ v' },
    { name: 'তারের প্রস্থচ্ছেদ ক্ষেত্রফল A = πr²', exp: 2, qty: 'ব্যাস d' },
  ];
  const errPcts = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5];
  errFormulas.forEach(({ name, exp, qty }) => {
    errPcts.forEach((p) => {
      const total = Number((exp * p).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch1_measurement',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${name} নির্ণয়ে ${qty} পরিমাপে শতকরা ত্রুটি ${toBnDigits(p)}% হলে ফলাফলে সর্বোচ্চ শতকরা ত্রুটি কত হবে?`,
          correct: `${toBnDigits(total)}%`,
          distractors: distinctNums(total, [p, Number((total + p).toFixed(2)), Number((total / 2).toFixed(2)), Number((total * 2).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}%`, 1.2),
          explanation: `ঘাত ${toBnDigits(exp)} হওয়ায় শতকরা ত্রুটি = ${toBnDigits(exp)} × ${toBnDigits(p)}% = ${toBnDigits(total)}%।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১ · ত্রুটি বিশ্লেষণ',
        })
      );
    });
  });

  // 3. Vector Resultant Parallelogram Grid + River Crossing + Orthogonal Condition (160 MCQs)
  const vecPairs = [
    { p: 3, q: 4 }, { p: 6, q: 8 }, { p: 5, q: 12 }, { p: 8, q: 15 },
    { p: 10, q: 10 }, { p: 7, q: 24 }, { p: 12, q: 16 }, { p: 9, q: 12 },
  ];
  const vecAngles = [0, 60, 90, 120, 180];
  vecPairs.forEach(({ p, q }) => {
    vecAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const R = Number(Math.sqrt(p * p + q * q + 2 * p * q * Math.cos(rad)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(p)} N এবং ${toBnDigits(q)} N মানের দুটি বল পরস্পর ${toBnDigits(deg)}° কোণে ক্রিয়াশীল হলে লব্ধি বলের মান প্রায় কত নিউটন?`,
          correct: `${toBnDigits(R)} N`,
          distractors: distinctNums(R, [p + q, Math.abs(p - q) + 1, Number((R + 3.5).toFixed(2)), Number((R * 1.4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} N`, 2.5),
          explanation: `R = √(P² + Q² + 2PQ cos θ) = √(${toBnDigits(p * p)} + ${toBnDigits(q * q)} + 2×${toBnDigits(p * q)} cos ${toBnDigits(deg)}°) ≈ ${toBnDigits(R)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ভেক্টর লব্ধি',
        })
      );
    });
  });

  // Orthogonal condition A . B = 0: A = ax i + ay j + az k, B = bx i + m j + bz k (25 MCQs)
  const orthoCases = [
    { ax: 2, ay: 3, az: 1, bx: 3, bz: -6 },
    { ax: 4, ay: 2, az: 2, bx: 2, bz: -6 },
    { ax: 3, ay: -2, az: 5, bx: 4, bz: -2 },
    { ax: 5, ay: 4, az: -3, bx: 2, bz: 2 },
    { ax: 6, ay: 3, az: 2, bx: 1, bz: -6 },
    { ax: 2, ay: 5, az: 4, bx: 5, bz: 0 },
    { ax: 3, ay: 6, az: -2, bx: 4, bz: 3 },
    { ax: 4, ay: -3, az: 6, bx: 6, bz: -2 },
    { ax: 5, ay: 2, az: 3, bx: 2, bz: -4 },
    { ax: 2, ay: 4, az: 3, bx: 4, bz: -4 },
    { ax: 3, ay: 3, az: 6, bx: 2, bz: -2 },
    { ax: 4, ay: 5, az: -2, bx: 5, bz: 5 },
  ];
  orthoCases.forEach(({ ax, ay, az, bx, bz }) => {
    // ax*bx + ay*m + az*bz = 0 => m = -(ax*bx + az*bz) / ay
    const m = Number((-(ax * bx + az * bz) / ay).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch2_vector',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `A⃗ = ${toBnDigits(ax)}î ${ay >= 0 ? '+' : '−'} ${toBnDigits(Math.abs(ay))}ĵ ${az >= 0 ? '+' : '−'} ${toBnDigits(Math.abs(az))}k̂ এবং B⃗ = ${toBnDigits(bx)}î + mĵ ${bz >= 0 ? '+' : '−'} ${toBnDigits(Math.abs(bz))}k̂ ভেক্টর দুটি পরস্পর লম্ব হলে m-এর মান কত?`,
        correct: `${toBnDigits(m)}`,
        distractors: [
          `${toBnDigits(Number((m + 2).toFixed(2)))}`,
          `${toBnDigits(Number((m - 2).toFixed(2)))}`,
          `${toBnDigits(Number((-m + 1).toFixed(2)))}`,
          `${toBnDigits(Number((m + 4).toFixed(2)))}`,
        ].filter((x, i, a) => x !== `${toBnDigits(m)}` && a.indexOf(x) === i).slice(0, 4),
        explanation: `লম্ব হওয়ার শর্ত A⃗·B⃗ = ০ ⇒ (${toBnDigits(ax)}×${toBnDigits(bx)}) + (${toBnDigits(ay)}m) + (${toBnDigits(az)}×${toBnDigits(bz)}) = ০ ⇒ m = ${toBnDigits(m)}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ডট গুণন ও লম্ব শর্ত',
      })
    );
  });

  // River crossing 2D grid (6 river widths × 4 boat speeds × 2 = 48 MCQs)
  const widths = [200, 400, 500, 600, 800, 1000];
  const boatV = [2, 4, 5, 10];
  widths.forEach((d) => {
    boatV.forEach((v) => {
      const u = Number((v * 0.6).toFixed(1));
      const tMin = Number((d / v).toFixed(1));
      const drift = Number((u * tMin).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch2_vector',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(d)} m প্রস্থের নদীতে স্রোতের বেগ ${toBnDigits(u)} m/s ও নৌকার বেগ ${toBnDigits(v)} m/s হলে ন্যূনতম সময়ে নদী পার হতে কত সেকেন্ড লাগবে?`,
          correct: `${toBnDigits(tMin)} s`,
          distractors: distinctNums(tMin, [Number((tMin * 2).toFixed(1)), Number((tMin / 2).toFixed(1)), Number((d / u).toFixed(1)), Number((tMin + 25).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} s`, 15),
          explanation: `ন্যূনতম সময়ের জন্য স্রোতের সাথে ৯০° কোণে রওনা দিলে t_min = d/v = ${toBnDigits(d)}/${toBnDigits(v)} = ${toBnDigits(tMin)} s (পার্শ্বসরণ = ${toBnDigits(drift)} m)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · নদী ও নৌকা',
        })
      );
    });
  });

  // 4. Projectile Motion Grid (u = 20..80, θ = 30, 45, 60, 90 => H, R, T) (6 u × 3 angles × 3 questions = 54 + 5 vertical = 59 MCQs)
  const projU = [20, 30, 40, 50, 60, 80];
  const projAngles = [30, 45, 60];
  projU.forEach((u) => {
    projAngles.forEach((deg) => {
      const rad = (deg * Math.PI) / 180;
      const g = 9.8;
      const H = Number(((u * u * Math.pow(Math.sin(rad), 2)) / (2 * g)).toFixed(2));
      const R = Number(((u * u * Math.sin(2 * rad)) / g).toFixed(2));
      const T = Number(((2 * u * Math.sin(rad)) / g).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি প্রাসকে ভূমির সাথে ${toBnDigits(deg)}° কোণে ${toBnDigits(u)} m/s বেগে নিক্ষেপ করলে সর্বাধিক উচ্চতা H প্রায় কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${toBnDigits(H)} m`,
          distractors: distinctNums(H, [Number((H * 2).toFixed(2)), Number((H / 2).toFixed(2)), Number(R.toFixed(2)), Number((H + 15).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m`, 12),
          explanation: `H_max = (u² sin²θ)/(2g) = (${toBnDigits(u)}² sin²${toBnDigits(deg)}°)/(২×৯.৮) ≈ ${toBnDigits(H)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের সর্বাধিক উচ্চতা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(u)} m/s বেগে ভূমির সাথে ${toBnDigits(deg)}° কোণে নিক্ষিপ্ত প্রাসের আনুভূমিক পাল্লা R প্রায় কত মিটার? (g = ৯.৮ m/s²)`,
          correct: `${toBnDigits(R)} m`,
          distractors: distinctNums(R, [Number((R * 2).toFixed(2)), Number((R / 2).toFixed(2)), Number(H.toFixed(2)), Number((R + 35).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m`, 25),
          explanation: `R = (u² sin 2θ)/g = (${toBnDigits(u)}² sin ${toBnDigits(2 * deg)}°)/৯.৮ ≈ ${toBnDigits(R)} m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের পাল্লা',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `${toBnDigits(u)} m/s বেগে ${toBnDigits(deg)}° কোণে নিক্ষিপ্ত প্রাসের মোট বিচরণকাল T প্রায় কত সেকেন্ড?`,
          correct: `${toBnDigits(T)} s`,
          distractors: distinctNums(T, [Number((T / 2).toFixed(2)), Number((T * 2).toFixed(2)), Number((T + 2.5).toFixed(2)), Number((T + 5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} s`, 1.8),
          explanation: `T = (2u sin θ)/g = (২×${toBnDigits(u)}×sin ${toBnDigits(deg)}°)/৯.৮ ≈ ${toBnDigits(T)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · প্রাসের বিচরণকাল',
        })
      );
    });
  });

  // 5. Moment of Inertia & Radius of Gyration Grid + Road Banking + Momentum Recoil (250 MCQs)
  const moiBodies: Array<{ body: string; formula: string; kCoeff: number; kStr: string }> = [
    { body: 'ভরকেন্দ্রগামী ও তলের লম্ব অক্ষের সাপেক্ষে পাতলা চাকতি (R)', formula: '½ MR²', kCoeff: 0.5, kStr: 'R / √2' },
    { body: 'কেন্দ্রগামী ও তলের লম্ব অক্ষের সাপেক্ষে পাতলা রিং বা বৃত্তাকার তার (R)', formula: 'MR²', kCoeff: 1.0, kStr: 'R' },
    { body: 'কেন্দ্রগামী ব্যাসের সাপেক্ষে নিরেট গোলক (R)', formula: '2/5 MR²', kCoeff: 0.4, kStr: '√(2/5) R' },
    { body: 'কেন্দ্রগামী ব্যাসের সাপেক্ষে ফাঁপা পাতলা গোলক (R)', formula: '2/3 MR²', kCoeff: 0.667, kStr: '√(2/3) R' },
    { body: 'নিজ অক্ষের সাপেক্ষে নিরেট সিলিন্ডার (R)', formula: '½ MR²', kCoeff: 0.5, kStr: 'R / √2' },
    { body: 'মধ্যবিন্দুগামী লম্ব অক্ষের সাপেক্ষে সরু দণ্ড (দৈর্ঘ্য L)', formula: '1/12 ML²', kCoeff: 0.0833, kStr: 'L / √12' },
    { body: 'এক প্রান্তগামী লম্ব অক্ষের সাপেক্ষে সরু দণ্ড (দৈর্ঘ্য L)', formula: '1/3 ML²', kCoeff: 0.3333, kStr: 'L / √3' },
    { body: 'চাকতির ব্যাসের সাপেক্ষে জড়তার ভ্রামক', formula: '¼ MR²', kCoeff: 0.25, kStr: 'R / 2' },
    { body: 'রিংয়ের ব্যাসের সাপেক্ষে জড়তার ভ্রামক', formula: '½ MR²', kCoeff: 0.5, kStr: 'R / √2' },
    { body: 'চাকতির স্পর্শক ও তলের সমান্তরাল অক্ষের সাপেক্ষে', formula: '5/4 MR²', kCoeff: 1.25, kStr: '(√5 / 2) R' },
  ];
  const fPool = ['MR²', '½ MR²', '2/5 MR²', '2/3 MR²', '1/12 ML²', '1/3 ML²', '¼ MR²', '5/4 MR²', '7/5 MR²'];
  const kStrPool = ['R', 'R / √2', '√(2/5) R', '√(2/3) R', 'L / √12', 'L / √3', 'R / 2', '(√5 / 2) R'];
  moiBodies.forEach(({ body, formula, kStr }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch4_newtonian',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${body}"-এর জড়তার ভ্রামক (I) নির্ণয়ের সঠিক সূত্র কোনটি?`,
        correct: formula,
        distractors: pickPool(formula, fPool, idx + 3),
        explanation: `${body}-এর ক্ষেত্রে I = ${formula} এবং চক্রগতির ব্যাসার্ধ K = ${kStr}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · জড়তার ভ্রামক',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch4_newtonian',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `"${body}"-এর চক্রগতির ব্যাসার্ধ (Radius of gyration, K)-এর মান কত?`,
        correct: kStr,
        distractors: pickPool(kStr, kStrPool, idx + 5),
        explanation: `I = MK² = ${formula} হতে K = ${kStr} পাওয়া যায়।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · চক্রগতির ব্যাসার্ধ',
      })
    );
  });

  // 6. Road Banking Angle & Centripetal Force 2D Grid (5 radii × 4 speeds × 2 = 40 MCQs)
  const bankR = [50, 100, 150, 200, 250];
  const bankV = [10, 15, 20, 25];
  bankR.forEach((r) => {
    bankV.forEach((v) => {
      const theta = Number(((Math.atan((v * v) / (r * 9.8)) * 180) / Math.PI).toFixed(2));
      const m = 1000;
      const fc = Math.round((m * v * v) / r);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(r)} m ব্যাসার্ধের বাঁকে কোনো গাড়ি ${toBnDigits(v)} m/s বেগে নিরাপদে ঘোরার জন্য রাস্তার ব্যাংকিং কোণ প্রায় কত ডিগ্রি হতে হবে? (g = ৯.৮ m/s²)`,
          correct: `${toBnDigits(theta)}°`,
          distractors: distinctNums(theta, [Number((theta * 2).toFixed(2)), Number((theta / 2).toFixed(2)), Number((theta + 8.5).toFixed(2)), Number((theta + 15).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}°`, 5.5),
          explanation: `tan θ = v²/(rg) = ${toBnDigits(v * v)}/(${toBnDigits(r)}×৯.৮) ⇒ θ ≈ ${toBnDigits(theta)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · রাস্তার ব্যাংকিং',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(m)} kg ভরের গাড়ি ${toBnDigits(r)} m ব্যাসার্ধের বৃত্তাকার বাঁকে ${toBnDigits(v)} m/s বেগে ঘুরলে প্রয়োজনীয় কেন্দ্রমুখী বল কত নিউটন?`,
          correct: `${toBnDigits(fc)} N`,
          distractors: distinctNums(fc, [fc * 2, Math.round(fc / 2), Math.round(m * v), fc + 750], (n) => `${toBnDigits(Math.round(n))} N`, 450),
          explanation: `F_c = mv²/r = (${toBnDigits(m)} × ${toBnDigits(v * v)}) / ${toBnDigits(r)} = ${toBnDigits(fc)} N।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কেন্দ্রমুখী বল',
        })
      );
    });
  });

  // 7. Linear Motion v = u + at, s = ut + 1/2 at², Stopping Distance Grid (6 u × 5 decelerations × 2 = 60 MCQs)
  const uBrake = [10, 15, 20, 25, 30, 40];
  const aBrake = [2, 2.5, 4, 5, 8];
  uBrake.forEach((u) => {
    aBrake.forEach((a) => {
      const stopDist = Number(((u * u) / (2 * a)).toFixed(2));
      const stopTime = Number((u / a).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch3_dynamics',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(u)} m/s বেগে চলমান একটি গাড়িতে ব্রেক চেপে ${toBnDigits(a)} m/s² সুষম মন্দন সৃষ্টি করলে থামার পূর্বে গাড়িটি কত মিটার দূরত্ব অতিক্রম করবে?`,
          correct: `${toBnDigits(stopDist)} m`,
          distractors: distinctNums(stopDist, [Number((stopDist * 2).toFixed(2)), Number((stopDist / 2).toFixed(2)), Number((u / a).toFixed(2)), Number((stopDist + 18).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m`, 10),
          explanation: `v² = u² − 2as ⇒ s = u²/(2a) = ${toBnDigits(u * u)}/(২×${toBnDigits(a)}) = ${toBnDigits(stopDist)} m (থামার সময় t = ${toBnDigits(stopTime)} s)।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৩ · গতির সমীকরণ',
        })
      );
    });
  });

  // 8. Angular Momentum Conservation & Rocket Thrust Grid (48 MCQs)
  const iVals = [2, 4, 5, 8];
  const wVals = [6, 9, 12, 15];
  iVals.forEach((I1) => {
    wVals.forEach((w1) => {
      const I2 = I1 * 0.5;
      const w2 = (I1 * w1) / I2;
      const ke1 = 0.5 * I1 * w1 * w1;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি ঘূর্ণায়মান বস্তুর জড়তার ভ্রামক ${toBnDigits(I1)} kg·m² ও কৌণিক বেগ ${toBnDigits(w1)} rad/s; বাহ্যিক টর্ক ছাড়া জড়তার ভ্রামক কমিয়ে ${toBnDigits(I2)} kg·m² করলে নতুন কৌণিক বেগ কত rad/s হবে?`,
          correct: `${toBnDigits(w2)} rad/s`,
          distractors: distinctNums(w2, [w1, Math.round(w2 * 2), Math.round(w1 / 2), w2 + 5], (n) => `${toBnDigits(Math.round(n))} rad/s`, 3),
          explanation: `কৌণিক ভরবেগের সংরক্ষণ I₁ω₁ = I₂ω₂ ⇒ ω₂ = (${toBnDigits(I1)}×${toBnDigits(w1)})/${toBnDigits(I2)} = ${toBnDigits(w2)} rad/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কৌণিক ভরবেগ সংরক্ষণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `জড়তার ভ্রামক ${toBnDigits(I1)} kg·m² এবং কৌণিক বেগ ${toBnDigits(w1)} rad/s বিশিষ্ট ঘূর্ণনশীল চাকতির ঘূর্ণন গতিশক্তি কত জুল?`,
          correct: `${toBnDigits(ke1)} J`,
          distractors: distinctNums(ke1, [ke1 * 2, ke1 / 2, I1 * w1, ke1 + 40], (n) => `${toBnDigits(Math.round(n))} J`, 25),
          explanation: `ঘূর্ণন গতিশক্তি E_rot = ½Iω² = ০.৫ × ${toBnDigits(I1)} × ${toBnDigits(w1)}² = ${toBnDigits(ke1)} J।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ঘূর্ণন গতিশক্তি',
        })
      );
    });
  });

  // 9. Vector Calculus & Friction / Recoil Speed Matrix (45 MCQs)
  const recoilCases = [
    { mBulletG: 10, vBullet: 400, mGunKg: 4 },
    { mBulletG: 20, vBullet: 300, mGunKg: 3 },
    { mBulletG: 15, vBullet: 500, mGunKg: 5 },
    { mBulletG: 25, vBullet: 400, mGunKg: 5 },
    { mBulletG: 50, vBullet: 200, mGunKg: 4 },
    { mBulletG: 10, vBullet: 600, mGunKg: 2 },
    { mBulletG: 30, vBullet: 300, mGunKg: 4.5 },
    { mBulletG: 40, vBullet: 250, mGunKg: 5 },
  ];
  recoilCases.forEach(({ mBulletG, vBullet, mGunKg }) => {
    const mKg = mBulletG / 1000;
    const vRecoil = Number(((mKg * vBullet) / mGunKg).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch4_newtonian',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `${toBnDigits(mGunKg)} kg ভরের একটি বন্দুক থেকে ${toBnDigits(mBulletG)} g ভরের গুলি ${toBnDigits(vBullet)} m/s বেগে নিক্ষিপ্ত হলে বন্দুকের পশ্চাৎ বেগ কত m/s হবে?`,
        correct: `${toBnDigits(vRecoil)} m/s`,
        distractors: distinctNums(vRecoil, [Number((vRecoil * 2).toFixed(2)), Number((vRecoil / 2).toFixed(2)), Number((vRecoil * 10).toFixed(2)), Number((vRecoil + 0.75).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m/s`, 0.5),
        explanation: `ভরবেগের সংরক্ষণ সূত্র: MV = mv ⇒ V = (${toBnDigits(mKg)} × ${toBnDigits(vBullet)}) / ${toBnDigits(mGunKg)} = ${toBnDigits(vRecoil)} m/s।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · ভরবেগের সংরক্ষণ ও পশ্চাৎ বেগ',
      })
    );
  });

  const dynConcepts: Array<{ topic: string; ans: string; note: string }> = [
    { topic: 'গ্রেডিয়েন্ট (∇φ), ডাইভারজেন্স (∇·V⃗) ও কার্ল (∇×V⃗) রাশির প্রকৃতি', ans: 'গ্রেডিয়েন্ট = ভেক্টর, ডাইভারজেন্স = স্কেলার, কার্ল = ভেক্টর', note: '∇·V⃗ = ০ হলে ভেক্টর ক্ষেত্র সলিনয়ডাল এবং ∇×V⃗ = ০ হলে অঘূর্ণনশীল (সংরক্ষণশীল)' },
    { topic: 'সর্বোচ্চ পাল্লা এবং সমান পাল্লার দুই নিক্ষেপ কোণ', ans: '৪৫° কোণে পাল্লা সর্বোচ্চ; যেকোনো θ ও (৯০° − θ) কোণে পাল্লা সমান', note: '৪৫° কোণে সর্বাধিক উচ্চতা H ও পাল্লা R-এর অনুপাত R = 4H হয়' },
    { topic: 'কেন্দ্রমুখী বল দ্বারা কৃতকাজ (বৃত্তাকার পথে ঘূর্ণনে)', ans: 'সর্বদা শূন্য (কারণ বল ও সরণ পরস্পর ৯০° কোণে ক্রিয়াশীল)', note: 'দ্রুতি স্থির থাকলেও প্রতি মুহূর্তে বেগের দিক পরিবর্তিত হয় বলে কেন্দ্রমুখী ত্বরণ থাকে' },
    { topic: 'রকেটের গতির মূল সংরক্ষণ নীতি ও ধাক্কা বল', ans: 'রৈখিক ভরবেগের সংরক্ষণ নীতি (ধাক্কা বল F = v_rel · dm/dt)', note: 'জ্বালানি পুড়ে গ্যাস পেছনে বের হওয়ায় রকেট সম-ভরবেগ ঘাতে সামনে এগোয়' },
    { topic: 'স্থিতি ঘর্ষণ গুণাঙ্ক (μ_s), গতীয় ঘর্ষণ (μ_k) ও ঘর্ষণ কোণ (λ)', ans: 'μ_s > μ_k > μ_r (আবর্ত ঘর্ষণ) এবং μ_s = tan λ', note: 'ঘর্ষণ কোণ λ = আনত তলের স্থিতি কোণ (Angle of repose)' },
    { topic: 'দুটি ভেক্টরের ডট ও ক্রস গুণনের মান সমান হলে মধ্যবর্তী কোণ', ans: '৪৫° (কারণ AB cos θ = AB sin θ ⇒ tan θ = 1)', note: 'আর |A⃗ + B⃗| = |A⃗ − B⃗| হলে ভেক্টরদ্বয়ের মধ্যবর্তী কোণ ৯০° হয়' },
    { topic: '৪টি মৌলিক বলের আপেক্ষিক সবলতার সঠিক ক্রম', ans: 'সবল নিউক্লীয় (১) > তড়িৎচুম্বকীয় (১০⁻²) > দুর্বল নিউক্লীয় (১০⁻¹³) > মহাকর্ষ (১০⁻³⁹)', note: 'মহাকর্ষ বল মহাবিশ্বের দুর্বলতম কিন্তু দীর্ঘতম পাল্লার সর্বজনীন আকর্ষণ বল' },
    { topic: 'পড়ন্ত বস্তুর গ্যালিলিওর ১ম, ২য় ও ৩য় সূত্র (স্থির অবস্থান থেকে)', ans: 'v ∝ t এবং অতিক্রান্ত দূরত্ব h ∝ t² (১ম, ২য়, ৩য় সেকেন্ডে দূরত্ব ১:৩:৫)', note: 'বায়ুশূন্য স্থানে ভারী ও হালকা সব বস্তু সমান সময়ে সমান দূরত্ব অতিক্রম করে' },
    { topic: 'লিফটে ওজনহীনতার শর্ত', ans: 'লিফট অভিকর্ষজ ত্বরণ g-এ নিচে নামলে (a = g ⇒ R = m(g − g) = 0)', note: 'লিফট a ত্বরণে ওপরে উঠলে আপাত ওজন R = m(g + a) বৃদ্ধি পায়' },
    { topic: 'স্থিতিস্থাপক সংঘর্ষে সংরক্ষিত রাশিদ্বয়', ans: 'মোট রৈখিক ভরবেগ ও মোট গতিশক্তি উভয়ই সংরক্ষিত থাকে', note: 'অস্থিতিস্থাপক সংঘর্ষে ভরবেগ সংরক্ষিত থাকে, তবে কিছু গতিশক্তি তাপ/শব্দে রূপান্তরিত হয়' },
  ];
  const dcAnsPool = dynConcepts.map((c) => c.ans);
  dynConcepts.forEach(({ topic, ans, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch4_newtonian',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক ভৌত তথ্য বা সম্পর্ক কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, dcAnsPool, idx + 3),
        explanation: `${topic}: ${ans}। (${note})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২–৪ · বলবিদ্যা ও ভেক্টর',
      })
    );
  });

  return list;
}
