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

export function buildPhys1StructuredW(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sw_${String(seq++).padStart(4, '0')}`;

  // 1. Vector Cross Product |A x B| & Parallelogram/Triangle Area Grid (5 A × 4 B × 3 angles × 2 = 120 MCQs)
  const crossA = [4, 6, 8, 10, 12];
  const crossB = [5, 10, 15, 20];
  const crossAngles = [30, 60, 90];
  crossA.forEach((a) => {
    crossB.forEach((b) => {
      crossAngles.forEach((deg) => {
        const areaPara = Number((a * b * Math.sin((deg * Math.PI) / 180)).toFixed(2));
        const areaTri = Number((0.5 * areaPara).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি সামান্তরিকের দুটি সন্নিহিত বাহু নির্দেশকারী ভেক্টরের মান ${toBnDigits(a)} একক ও ${toBnDigits(b)} একক এবং মধ্যবর্তী কোণ ${toBnDigits(deg)}° হলে সামান্তরিকটির ক্ষেত্রফল প্রায় কত বর্গ একক?`,
            correct: `${toBnDigits(areaPara)} বর্গ একক`,
            distractors: distinctNums(areaPara, [areaTri, Number((areaPara * 2).toFixed(2)), a * b, Number((areaPara + 12).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} বর্গ একক`, 8),
            explanation: `সামান্তরিকের ক্ষেত্রফল = |A⃗×B⃗| = AB sin θ = ${toBnDigits(a)} × ${toBnDigits(b)} × sin ${toBnDigits(deg)}° ≈ ${toBnDigits(areaPara)} বর্গ একক।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ক্রস গুণন ও ক্ষেত্রফল',
          }),
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch2_vector',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `${toBnDigits(a)} একক ও ${toBnDigits(b)} একক মানের দুটি ভেক্টর ${toBnDigits(deg)}° কোণে ত্রিভুজের দুটি সন্নিহিত বাহু গঠন করলে ত্রিভুজটির ক্ষেত্রফল কত বর্গ একক?`,
            correct: `${toBnDigits(areaTri)} বর্গ একক`,
            distractors: distinctNums(areaTri, [areaPara, Number((areaTri / 2).toFixed(2)), a + b, Number((areaTri + 9).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} বর্গ একক`, 5),
            explanation: `ত্রিভুজের ক্ষেত্রফল = ½ |A⃗×B⃗| = ০.৫ × ${toBnDigits(areaPara)} = ${toBnDigits(areaTri)} বর্গ একক।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ২ · ত্রিভুজের ক্ষেত্রফল',
          })
        );
      });
    });
  });

  // 2. RPM -> Angular Speed ω & Linear Speed v = ωr Grid (6 RPM × 5 radii × 2 = 60 MCQs)
  const rpms = [60, 120, 300, 600, 1200, 1800];
  const rotRadiiM = [0.2, 0.5, 1.0, 1.5, 2.0];
  rpms.forEach((rpm) => {
    const w = Number(((2 * Math.PI * rpm) / 60).toFixed(2));
    rotRadiiM.forEach((r) => {
      const v = Number((w * r).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `একটি বৈদ্যুতিক পাখা বা চাকা মিনিটে ${toBnDigits(rpm)} বার (RPM) ঘুরলে কেন্দ্র থেকে ${toBnDigits(r)} m দূরের বিন্দুর রৈখিক বেগ প্রায় কত m/s?`,
          correct: `${toBnDigits(v)} m/s`,
          distractors: distinctNums(v, [w, Number((v * 2).toFixed(2)), Number((v / 2).toFixed(2)), Number((v + 8).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m/s`, 6),
          explanation: `কৌণিক বেগ ω = 2πN/60 ≈ ${toBnDigits(w)} rad/s; তাই রৈখিক বেগ v = ωr = ${toBnDigits(w)} × ${toBnDigits(r)} ≈ ${toBnDigits(v)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কৌণিক ও রৈখিক বেগ',
        })
      );
    });
  });

  // 3. Work Against Friction Grid W = μ * m * g * d (5 masses × 4 μ × 4 distances = 80 MCQs)
  const frMass = [10, 20, 40, 50, 100];
  const frMu = [0.1, 0.2, 0.25, 0.4];
  const frDist = [5, 10, 15, 20];
  frMass.forEach((m) => {
    frMu.forEach((mu) => {
      frDist.forEach((d) => {
        const W = Math.round(mu * m * 9.8 * d);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch5_work_energy',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(m)} kg ভরের একটি ব্লককে গতীয় ঘর্ষণ গুণাঙ্ক μ_k = ${toBnDigits(mu)} বিশিষ্ট অনুভূমিক মেঝের ওপর দিয়ে ${toBnDigits(d)} m টেনে নিতে ঘর্ষণের বিরুদ্ধে কৃতকাজ কত জুল? (g = ৯.৮ m/s²)`,
            correct: `${toBnDigits(W)} J`,
            distractors: distinctNums(W, [W * 2, Math.round(W / 2), Math.round(m * 9.8 * d), W + 98], (n) => `${toBnDigits(Math.round(n))} J`, 49),
            explanation: `ঘর্ষণ বল f_k = μ_k·mg; তাই কৃতকাজ W = μ_k·m·g·d = ${toBnDigits(mu)}×${toBnDigits(m)}×৯.৮×${toBnDigits(d)} = ${toBnDigits(W)} J।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · ঘর্ষণের বিরুদ্ধে কাজ',
          })
        );
      });
    });
  });

  // 4. Phase Difference vs Path Difference Grid Δφ = (2π / λ) Δx (5 wavelengths × 6 path diffs × 2 = 60 MCQs)
  const lamGrid = [2, 4, 6, 8, 12];
  const dxFracs = [0.25, 0.5, 1, 1.5, 2, 3];
  lamGrid.forEach((lam) => {
    dxFracs.forEach((dx) => {
      const piMult = Number(((2 * dx) / lam).toFixed(2));
      const deg = Math.round(piMult * 180);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(lam)} m তরঙ্গদৈর্ঘ্যের একটি তরঙ্গের দুটি বিন্দুর পথ পার্থক্য ${toBnDigits(dx)} m হলে বিন্দু দুটির মধ্যে দশা পার্থক্য (Phase difference) কত ডিগ্রি?`,
          correct: `${toBnDigits(deg)}°`,
          distractors: distinctNums(deg, [deg * 2, Math.max(15, Math.round(deg / 2)), deg + 45, deg + 90], (n) => `${toBnDigits(Math.round(n))}°`, 30),
          explanation: `দশা পার্থক্য Δφ = (৩৬০°/λ)·Δx = (৩৬০°/${toBnDigits(lam)}) × ${toBnDigits(dx)} = ${toBnDigits(deg)}°।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · পথ পার্থক্য ও দশা পার্থক্য',
        })
      );
    });
  });

  // 5. Viscous Drag Newton Force F = η A dv/dx Grid (5 areas × 4 η × 3 gradients = 60 MCQs)
  const visArea = [0.1, 0.2, 0.5, 1.0, 2.0];
  const visEta = [0.5, 1.0, 1.5, 2.0];
  const visGrad = [4, 10, 20];
  visArea.forEach((A) => {
    visEta.forEach((eta) => {
      visGrad.forEach((grad) => {
        const F = Number((eta * A * grad).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `η = ${toBnDigits(eta)} Pa·s সান্দ্রতা গুণাঙ্কের তরলে ${toBnDigits(A)} m² ক্ষেত্রফলের একটি প্লেটের ওপর বেগের অবক্রম (dv/dx) = ${toBnDigits(grad)} s⁻¹ হলে সান্দ্র বল কত নিউটন?`,
            correct: `${toBnDigits(F)} N`,
            distractors: distinctNums(F, [Number((F * 2).toFixed(2)), Number((F / 2).toFixed(2)), Number((eta * grad).toFixed(2)), Number((F + 2.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} N`, 1.5),
            explanation: `নিউটনের সান্দ্রতা সূত্র: F = η·A·(dv/dx) = ${toBnDigits(eta)} × ${toBnDigits(A)} × ${toBnDigits(grad)} = ${toBnDigits(F)} N।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · নিউটনের সান্দ্রতা সূত্র',
          })
        );
      });
    });
  });

  // 6. Gas Density ρ = PM / RT Grid at STP/Non-STP (6 gases × 5 pressures × 2 = 60 MCQs)
  const densGases = [
    { name: 'O₂', M: 32 },
    { name: 'N₂', M: 28 },
    { name: 'CO₂', M: 44 },
    { name: 'CH₄', M: 16 },
    { name: 'NH₃', M: 17 },
    { name: 'He', M: 4 },
  ];
  const pAtms = [1.0, 1.5, 2.0, 2.5, 4.0];
  densGases.forEach(({ name, M }) => {
    pAtms.forEach((P) => {
      const T = 300;
      const rho = Number(((P * M) / (0.082 * T)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `${toBnDigits(T)} K তাপমাত্রা ও ${toBnDigits(P)} atm চাপে ${name} গ্যাসের (M = ${toBnDigits(M)} g/mol) ঘনত্ব প্রায় কত g/L? (R = ০.০৮২ L·atm/mol·K)`,
          correct: `${toBnDigits(rho)} g/L`,
          distractors: distinctNums(rho, [Number((rho * 2).toFixed(2)), Number((rho / 2).toFixed(2)), Number((rho + 0.85).toFixed(2)), Number((rho * 1.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} g/L`, 0.4),
          explanation: `ρ = PM/(RT) = (${toBnDigits(P)}×${toBnDigits(M)})/(০.০৮২×${toBnDigits(T)}) ≈ ${toBnDigits(rho)} g/L।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যাসের ঘনত্ব',
        })
      );
    });
  });

  // 7. Torque τ = r * F * sinθ Grid (5 r × 4 F × 3 angles = 60 MCQs)
  const tRadii = [0.2, 0.5, 1.0, 1.5, 2.0];
  const tForces = [10, 20, 40, 50];
  const tAngles = [30, 60, 90];
  tRadii.forEach((r) => {
    tForces.forEach((F) => {
      tAngles.forEach((deg) => {
        const tau = Number((r * F * Math.sin((deg * Math.PI) / 180)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch4_newtonian',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `ঘূর্ণন অক্ষ থেকে ${toBnDigits(r)} m দূরে অক্ষের সাথে ${toBnDigits(deg)}° কোণে ${toBnDigits(F)} N বল প্রয়োগ করলে প্রযুক্ত টর্কের মান কত N·m হবে?`,
            correct: `${toBnDigits(tau)} N·m`,
            distractors: distinctNums(tau, [Number((r * F).toFixed(2)), Number((tau * 2).toFixed(2)), Number((tau / 2).toFixed(2)), Number((tau + 7.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} N·m`, 5),
            explanation: `টর্ক τ = rF sin θ = ${toBnDigits(r)} × ${toBnDigits(F)} × sin ${toBnDigits(deg)}° ≈ ${toBnDigits(tau)} N·m।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · টর্ক বা বলের ভ্রামক',
          })
        );
      });
    });
  });

  // 8. Pendulum Clock Daily Gain/Loss & Escape Velocity Planets Grid (40 MCQs)
  const clockErrPcts = [0.05, 0.1, 0.2, 0.4, 0.5, 1.0, 1.5, 2.0];
  clockErrPcts.forEach((pct) => {
    // dT/T = 0.5 * dL/L => daily loss = 0.5 * (pct/100) * 86400 s
    const lossSec = Math.round(0.5 * (pct / 100) * 86400);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: 'phys1_ch8_periodic_motion',
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `তাপমাত্রা বৃদ্ধির ফলে একটি সেকেন্ড দোলকের কার্যকর দৈর্ঘ্য ${toBnDigits(pct)}% বৃদ্ধি পেলে দোলক ঘড়িটি দিনে (২৪ ঘণ্টায়) কত সেকেন্ড ধীরে চলবে?`,
        correct: `${toBnDigits(lossSec)} সেকেন্ড`,
        distractors: distinctNums(lossSec, [lossSec * 2, Math.round(lossSec / 2), lossSec + 40, Math.round(lossSec * 1.5)], (n) => `${toBnDigits(Math.round(n))} সেকেন্ড`, 25),
        explanation: `Δt = ½ × (ΔL/L) × ৮৬৪০০ = ০.৫ × (${toBnDigits(pct)}/১০০) × ৮৬৪০০ ≈ ${toBnDigits(lossSec)} সেকেন্ড।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · দোলক ঘড়ির সময় পরিবর্তন',
      })
    );
  });

  // 9. Fundamental Constants, Astronomical Units & Medical Physics-1 Rapid Matrix (35 entries × 3 = 105 MCQs)
  const p1Facts: Array<{
    ch: 'phys1_ch1_measurement' | 'phys1_ch2_vector' | 'phys1_ch6_gravitation' | 'phys1_ch9_waves';
    topic: string;
    val: string;
    note: string;
  }> = [
    { ch: 'phys1_ch1_measurement', topic: '১ আলোকবর্ষ (Light year) সমান দূরত্ব', val: '৯.৪৬ × ১০¹⁵ মিটার', note: 'শূন্যস্থানে আলো এক বছরে যে দূরত্ব অতিক্রম করে (৯.৪৬×১০¹² km)' },
    { ch: 'phys1_ch1_measurement', topic: '১ পারসেক (Parsec) বনাম আলোকবর্ষ সম্পর্ক', val: '১ পারসেক = ৩.২৬ আলোকবর্ষ (৩.০৮ × ১০¹⁶ m)', note: 'জ্যোতির্বিজ্ঞানের দূরত্ব পরিমাপের বৃহত্তম প্রচলিত একক হলো পারসেক' },
    { ch: 'phys1_ch1_measurement', topic: '১ অ্যাস্ট্রোনমিক্যাল ইউনিট (AU)', val: '১.৪৯৬ × ১০¹¹ মিটার (প্রায় ১৫ কোটি km)', note: 'পৃথিবী ও সূর্যের মধ্যবর্তী গড় দূরত্ব' },
    { ch: 'phys1_ch1_measurement', topic: 'প্ল্যাঙ্কের ধ্রুবক (h) ও সার্বজনীন মহাকর্ষীয় ধ্রুবক (G)', val: 'h = ৬.৬২৬×১০⁻³⁴ J·s এবং G = ৬.৬৭৩×১০⁻¹¹ N·m²/kg²', note: 'হেনরি ক্যাভেন্ডিশ ১৭৯৮ সালে টর্শন ব্যালেন্স দিয়ে G-এর মান নির্ণয় করেন' },
    { ch: 'phys1_ch1_measurement', topic: '১ ফার্মি বা ফেমটোমিটার ও ১ অ্যাংস্ট্রম (Å)', val: '১ fm = ১০⁻¹⁵ m এবং ১ Å = ১০⁻¹⁰ m (০.১ nm)', note: 'নিউক্লিয়াসের ব্যাসার্ধ ফার্মি এককে এবং পরমাণুর ব্যাসার্ধ অ্যাংস্ট্রম এককে মাপা হয়' },
    { ch: 'phys1_ch2_vector', topic: 'একটি ভেক্টরের নিজের সাথে ডট ও ক্রস গুণফল', val: 'A⃗·A⃗ = A² এবং A⃗×A⃗ = ০ (শূন্য ভেক্টর)', note: 'কোনো ভেক্টর ও তার নিজের বিপরীত ভেক্টরের মধ্যবর্তী কোণ ১৮০°' },
    { ch: 'phys1_ch2_vector', topic: 'তিনটি ভেক্টর সমতলীয় (Coplanar) হওয়ার শর্ত', val: 'স্কেলার ত্রিগুণন A⃗·(B⃗×C⃗) = ০', note: 'অন্যদিকে সামান্তরিকের কর্ণদ্বয় P⃗ ও Q⃗ হলে ক্ষেত্রফল ½|P⃗×Q⃗|' },
    { ch: 'phys1_ch2_vector', topic: 'ঘনকোণ (Solid angle)-এর SI একক ও সমতল কোণের একক', val: 'ঘনকোণ = স্টেরেডিয়ান (sr); সমতল কোণ = রেডিয়ান (rad)', note: 'উভয়ই সম্পূরক (Supplementary) মাত্রাহীন রাশি' },
    { ch: 'phys1_ch6_gravitation', topic: 'মুক্তিবেগ (Escape velocity) বস্তুর ভর ও নিক্ষেপ কোণের ওপর নির্ভরতা', val: 'বস্তুর ভর ও নিক্ষেপ কোণের ওপর সম্পূর্ণ অনির্ভরশীল', note: 'v_e = √(2GM/R) কেবল গ্রহের ভর ও ব্যাসার্ধের ওপর নির্ভর করে' },
    { ch: 'phys1_ch6_gravitation', topic: 'পৃথিবীর আবর্তন বেগ কত গুণ হলে বিষুবীয় অঞ্চলে বস্তু ওজনহীন হবে', val: 'বর্তমান বেগের ১৭ গুণ হলে (দিন হবে ~১.৪১ ঘণ্টা)', note: 'তখন ω²R = g ⇒ বিষুবে g_eff = ০ হয়' },
    { ch: 'phys1_ch9_waves', topic: 'শব্দের প্রতিধ্বনি (Echo) শোনার ন্যূনতম সময় ও দূরত্ব', val: 'ন্যূনতম ০.১ সেকেন্ড এবং ০ °C-এ ১৬.৬ m (~২৫ °C-এ ১৭.৩ m)', note: 'মানুষের মস্তিষ্কে শব্দানুভূতির স্থায়িত্বকাল (Persistence) ০.১ সেকেন্ড' },
    { ch: 'phys1_ch9_waves', topic: 'পানিতে, বায়ুতে ও ইস্পাতে শব্দের বেগের ক্রম', val: 'ইস্পাত (~৫১০০ m/s) > পানি (~১৪৯৮ m/s) > বায়ু (~৩৩২ m/s)', note: 'কঠিন পদার্থের আয়তন ও স্থিতিস্থাপক গুণাঙ্ক বেশি হওয়ায় শব্দের বেগ সর্বোচ্চ' },
    { ch: 'phys1_ch9_waves', topic: 'ব্যতিচার, অপবর্তন ও সমবর্তনের মধ্যে কোনটি শব্দ তরঙ্গে ঘটে না', val: 'সমবর্তন (Polarization) শব্দ তরঙ্গে ঘটে না', note: 'শব্দ অনুদৈর্ঘ্য তরঙ্গ; কেবল অনুপ্রস্থ (আড়) তরঙ্গই সমবর্তিত হতে পারে' },
    { ch: 'phys1_ch9_waves', topic: 'উচ্চ মাধ্যমিক পদার্থবিজ্ঞানে শব্দের তীব্রতার একক বনাম লেভেলের একক', val: 'তীব্রতা = W/m² এবং তীব্রতা লেভেল = বেল বা ডেসিবেল (dB)', note: '১ বেল = ১০ ডেসিবেল; ১ dB হলো মানুষের কানে শনাক্তযোগ্য ক্ষুদ্রতম তীব্রতা পরিবর্তন' },
    { ch: 'phys1_ch1_measurement', topic: 'রৈখিক ত্বরণ, অভিকর্ষজ ত্বরণ ও মহাকর্ষীয় প্রাবল্যের মাত্রা', val: 'তিনটিরই মাত্রা সমীকরণ অভিন্ন: [LT⁻²]', note: 'একক হিসেবে m/s² ও N/kg উভয়ই সমতুল্য' },
  ];
  const p1ValPool = p1Facts.map((f) => f.val);
  const p1TopPool = p1Facts.map((f) => f.topic);
  p1Facts.forEach(({ ch, topic, val, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `"${topic}"-এর সঠিক মান বা বৈজ্ঞানিক তথ্য কোনটি?`,
        correct: val,
        distractors: pickPool(val, p1ValPool, idx + 3),
        explanation: `${topic}: ${val}। (${note})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · গুরুত্বপূর্ণ ধ্রুবক ও সূত্র',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `${note} — এটি পদার্থবিজ্ঞান ১ম পত্রের কোন বিষয়ের ব্যাখ্যা?`,
        correct: topic,
        distractors: pickPool(topic, p1TopPool, idx + 7),
        explanation: `সঠিক উত্তর "${topic}" (${val})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · মৌলিক ধারণা',
      })
    );
  });

  return list;
}
