import { McqQuestion } from '../types/learning';
import { buildMcq, toBnDigits } from './bioQuestionHelpers';

function fmtNum(n: number, dec = 2): string {
  const rounded = Number(n.toFixed(dec));
  return toBnDigits(rounded);
}

function distinctNums(
  correctVal: number,
  candidates: number[],
  fmt: (n: number) => string,
  step = 1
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

export function buildPhys2StructuredAI(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sai_${String(seq++).padStart(4, '0')}`;

  // 1. Physical Optics: Malus's Law & Phase/Path Difference (100 + 80 = 180 MCQs)
  const malusI0 = [10, 20, 32, 40, 50, 64, 80, 100, 120, 200]; // W/m^2
  const malusAngles = [0, 30, 45, 60, 90]; // deg between polarizer & analyzer
  malusI0.forEach((i0) => {
    malusAngles.forEach((ang) => {
      const cosA = Math.cos((ang * Math.PI) / 180);
      const outPolarized = Number((i0 * cosA * cosA).toFixed(2));
      const outUnpolarized = Number((0.5 * i0 * cosA * cosA).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(i0)} W/m² তীব্রতার একটি সমতল সমবর্তিত (Plane Polarized) আলো পোলারয়েড অক্ষের সাথে ${toBnDigits(ang)}° কোণে রাখা বিশ্লেষক (Analyzer) অতিক্রম করলে নির্গত আলোর তীব্রতা কত W/m² হবে?`,
          correct: `${fmtNum(outPolarized, 2)} W/m²`,
          distractors: distinctNums(
            outPolarized,
            [outUnpolarized, Number((i0 * cosA).toFixed(2)), Number((i0 / 2).toFixed(2)), outPolarized + 8],
            (x) => `${fmtNum(x, 2)} W/m²`,
            6
          ),
          explanation: `ম্যালাসের সূত্রানুসারে I = I₀ cos²θ = ${toBnDigits(i0)} × cos²(${toBnDigits(ang)}°) = ${fmtNum(outPolarized, 2)} W/m²।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ম্যালাসের সূত্র',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(i0)} W/m² তীব্রতার অসমবর্তিত (Unpolarized) আলো পরস্পর ${toBnDigits(ang)}° কোণে স্থাপিত দুটি পোলারয়েড (পোলারাইজার ও অ্যানালাইজার) ভেদ করে বের হলে চূড়ান্ত তীব্রতা কত W/m² হবে?`,
          correct: `${fmtNum(outUnpolarized, 2)} W/m²`,
          distractors: distinctNums(
            outUnpolarized,
            [outPolarized, Number((i0 * 0.25).toFixed(2)), i0, outUnpolarized + 7],
            (x) => `${fmtNum(x, 2)} W/m²`,
            5
          ),
          explanation: `প্রথম পোলারাইজার অসমবর্তিত আলোর তীব্রতা অর্ধেক (I₀/২) করে এবং দ্বিতীয়টিতে ম্যালাস সূত্রে I = (I₀/২)cos²(${toBnDigits(ang)}°) = ${fmtNum(outUnpolarized, 2)} W/m² হয়।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · অসমবর্তিত আলোর সমবর্তন',
        })
      );
    });
  });

  const optLamsNm = [400, 480, 500, 600, 640, 720]; // nm
  const optPathFracs = [
    { label: 'λ / ৪', mult: 0.25 },
    { label: 'λ / ২', mult: 0.5 },
    { label: 'λ / ৬', mult: 1 / 6 },
    { label: '৩λ / ৪', mult: 0.75 },
    { label: '২λ / ৩', mult: 2 / 3 },
  ];
  optLamsNm.forEach((lam) => {
    optPathFracs.forEach((pf) => {
      const dxNm = Number((lam * pf.mult).toFixed(1));
      const phaseDeg = Math.round(360 * pf.mult);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(lam)} nm তরঙ্গদৈর্ঘ্যের দুটি সুসংগত আলোক তরঙ্গের মধ্যে পথ পার্থক্য ${fmtNum(dxNm, 1)} nm (${pf.label}) হলে এদের দশা পার্থক্য (Phase Difference) কত ডিগ্রি?`,
          correct: `${toBnDigits(phaseDeg)}°`,
          distractors: distinctNums(phaseDeg, [phaseDeg * 2, Math.round(phaseDeg / 2), 360 - phaseDeg, phaseDeg + 45], (x) => `${toBnDigits(Math.round(x))}°`, 30),
          explanation: `দশা পার্থক্য Δφ = (২π / λ) × Δx = ৩৬০° × ${fmtNum(pf.mult, 3)} = ${toBnDigits(phaseDeg)}°।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · পথ পার্থক্য ও দশা পার্থক্য',
        })
      );
    });
  });

  const ydseIntens = [1, 4, 9, 16, 25]; // ratio I1/I2 = k (say I1 = k, I2 = 1 -> Imax/Imin = (sqrt(k)+1)^2 / (sqrt(k)-1)^2)
  const ydseOrders = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15];
  ydseIntens.forEach((k) => {
    const sk = Math.sqrt(k);
    const imax = Math.round((sk + 1) * (sk + 1));
    const imin = Math.round((sk - 1) * (sk - 1));
    ydseOrders.forEach((n) => {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch7_physical_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `ইয়ং-এর দ্বি-চির পরীক্ষায় (n = ${toBnDigits(n)}-তম অর্ডার ডোরা পর্যবেক্ষণে) দুটি আলোক তরঙ্গের তীব্রতার অনুপাত ${toBnDigits(k * n)} : ${toBnDigits(n)} (অর্থাৎ ${toBnDigits(k)} : ১) হলে ব্যতিচার ঝালরের সর্বোচ্চ ও সর্বনিম্ন তীব্রতার অনুপাত (I_max : I_min) কত?`,
          correct: `${toBnDigits(imin === 0 ? 1 : imax)} : ${toBnDigits(imin)}`,
          distractors: [
            `${toBnDigits(k + 1)} : ${toBnDigits(Math.max(1, k - 1))}`,
            `${toBnDigits(imax + 4)} : ${toBnDigits(imin + 2)}`,
            `${toBnDigits(sk + 1)} : ${toBnDigits(Math.max(0, sk - 1))}`,
          ],
          explanation: `I_max / I_min = (√I₁ + √I₂)² / (√I₁ − √I₂)² = (${toBnDigits(sk)} + ১)² : (${toBnDigits(sk)} − ১)² = ${toBnDigits(imax)} : ${toBnDigits(imin)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৭ · ব্যতিচারের সর্বোচ্চ ও সর্বনিম্ন তীব্রতা',
        })
      );
    });
  });

  // 2. Modern Physics: Photoelectric Kmax & Stopping Potential + Relativistic Total Energy & Photon Count (96 + 50 + 60 = 206 MCQs)
  const peLamsNm = [100, 150, 200, 220, 250, 300, 310, 400]; // nm -> E_eV = 1240 / lamNm >= 3.1 eV
  const pePhisEv = [1.5, 1.8, 2.0, 2.1, 2.3, 2.5]; // eV (< 3.1 always!)
  peLamsNm.forEach((lam) => {
    const ePhot = 1240 / lam;
    pePhisEv.forEach((phi) => {
      const kMax = Number((ePhot - phi).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${fmtNum(phi, 1)} eV কার্য-অপেক্ষকের (Work Function) একটি ধাতব পাতে ${toBnDigits(lam)} nm তরঙ্গদৈর্ঘ্যের আলোক রশ্মি আপতিত হলে নির্গত ফটোইলেকট্রনের সর্বোচ্চ গতিশক্তি (K_max) কত eV? (hc ≈ ১২৪০ eV·nm)`,
          correct: `${fmtNum(kMax, 2)} eV`,
          distractors: distinctNums(
            kMax,
            [Number(ePhot.toFixed(2)), Number((ePhot + phi).toFixed(2)), Number((kMax * 2).toFixed(2)), kMax + 1.5],
            (x) => `${fmtNum(x, 2)} eV`,
            0.8
          ),
          explanation: `আইনস্টাইনের সমীকরণ K_max = (hc/λ) − φ = (১২৪০/${toBnDigits(lam)}) − ${fmtNum(phi, 1)} = ${fmtNum(ePhot, 2)} − ${fmtNum(phi, 1)} = ${fmtNum(kMax, 2)} eV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · আইনস্টাইনের আলোকতড়িৎ সমীকরণ',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${fmtNum(phi, 1)} eV কার্য-অপেক্ষক বিশিষ্ট পৃষ্ঠে ${toBnDigits(lam)} nm তরঙ্গদৈর্ঘ্যের ফোটন পড়লে নিবৃত্তি বিভব (Stopping Potential, V₀) কত ভোল্ট হবে?`,
          correct: `${fmtNum(kMax, 2)} V`,
          distractors: distinctNums(
            kMax,
            [Number(ePhot.toFixed(2)), Number((kMax / 2).toFixed(2)), Number((kMax * 1.5).toFixed(2)), kMax + 1.2],
            (x) => `${fmtNum(x, 2)} V`,
            0.7
          ),
          explanation: `নিবৃত্তি বিভব V₀ = K_max / e = ${fmtNum(kMax, 2)} eV / e = ${fmtNum(kMax, 2)} V।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ফটোতড়িৎ নিবৃত্তি বিভব',
        })
      );
    });
  });

  const relBetas = [0.6, 0.8, 0.866, 0.9, 0.96]; // v/c
  const relRestMeV = [0.511, 1.0, 2.0, 5.0, 10.0]; // rest energy m0 c^2 in MeV
  relBetas.forEach((b) => {
    const gamma = 1 / Math.sqrt(1 - b * b);
    relRestMeV.forEach((e0) => {
      const kMeV = Number(((gamma - 1) * e0).toFixed(3));
      const eTotMeV = Number((gamma * e0).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি কণার স্থির ভরশক্তি m₀c² = ${fmtNum(e0, 3)} MeV। কণাটি ${fmtNum(b, 3)}c বেগে গতিশীল হলে এর আপেক্ষিক গতিশক্তি K = (γ − ১)m₀c² কত MeV হবে?`,
          correct: `${fmtNum(kMeV, 3)} MeV`,
          distractors: distinctNums(
            kMeV,
            [eTotMeV, Number((0.5 * b * b * e0).toFixed(3)), Number((kMeV * 2).toFixed(3)), kMeV + 1.5],
            (x) => `${fmtNum(x, 3)} MeV`,
            0.6
          ),
          explanation: `লরেঞ্জ গুণক γ = ১/√(১ − ${fmtNum(b, 3)}²) = ${fmtNum(gamma, 3)} ⇒ গতিশক্তি K = (${fmtNum(gamma - 1, 3)}) × ${fmtNum(e0, 3)} = ${fmtNum(kMeV, 3)} MeV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · আপেক্ষিক গতিশক্তি',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'board',
          question: `${fmtNum(e0, 3)} MeV স্থির ভরশক্তির একটি কণা ${fmtNum(b, 3)}c দ্রুতিতে চললে এর মোট আপেক্ষিক শক্তি (E = γm₀c²) কত MeV?`,
          correct: `${fmtNum(eTotMeV, 3)} MeV`,
          distractors: distinctNums(
            eTotMeV,
            [kMeV, e0, Number((eTotMeV * 2).toFixed(3)), eTotMeV + 2],
            (x) => `${fmtNum(x, 3)} MeV`,
            0.9
          ),
          explanation: `মোট শক্তি E = γ·m₀c² = ${fmtNum(gamma, 3)} × ${fmtNum(e0, 3)} = ${fmtNum(eTotMeV, 3)} MeV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · আইনস্টাইনের ভর-শক্তি সমীকরণ',
        })
      );
    });
  });

  const laserWatts = [1, 2, 5, 10, 20, 50]; // mW -> 10^-3 W
  const laserLamsNm = [400, 500, 600, 632.8, 660]; // nm
  laserWatts.forEach((pw) => {
    laserLamsNm.forEach((lam) => {
      // N/t = P*lam / (h*c) ; hc = 1.989e-25 J*m ; P = pw * 1e-3 W ; lam = lam * 1e-9 m
      // N/t = (pw * lam * 1e-12) / (1.989e-25) = (pw * lam / 1.989) * 1e13 s^-1
      const nPerS_10_15 = Number(((pw * lam) / 198.9).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(pw)} mW ক্ষমতার একটি লেজার উৎস থেকে ${fmtNum(lam, 1)} nm তরঙ্গদৈর্ঘ্যের একবর্ণী আলো নির্গত হলে প্রতি সেকেন্ডে কত × ১০¹⁵টি ফোটন নির্গত হয়?`,
          correct: `${fmtNum(nPerS_10_15, 2)} × ১০¹⁵ s⁻¹`,
          distractors: distinctNums(
            nPerS_10_15,
            [
              Number((nPerS_10_15 * 2).toFixed(2)),
              Number((nPerS_10_15 / 2).toFixed(2)),
              Number((nPerS_10_15 * 10).toFixed(2)),
              nPerS_10_15 + 15,
            ],
            (x) => `${fmtNum(x, 2)} × ১০¹⁵ s⁻¹`,
            10
          ),
          explanation: `প্রতি সেকেন্ডে ফোটন সংখ্যা n = Pλ / (hc) = (${toBnDigits(pw)}×১০⁻³ × ${fmtNum(lam, 1)}×১০⁻⁹) / (১.৯৮৯×১০⁻²⁵) ≈ ${fmtNum(nPerS_10_15, 2)} × ১০¹⁵ s⁻¹।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · লেজার রশ্মিতে ফোটন প্রবাহ',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch8_modern_phys',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${fmtNum(lam, 1)} nm তরঙ্গদৈর্ঘ্য ও ${toBnDigits(pw)} mW ক্ষমতাবিশিষ্ট আলোক রশ্মির প্রতিটি ফোটনের ভরবেগ (p = h/λ) কত × ১০⁻²⁷ kg·m/s?`,
          correct: `${fmtNum(662.6 / lam, 2)} × ১০⁻²⁷ kg·m/s`,
          distractors: distinctNums(
            Number((662.6 / lam).toFixed(2)),
            [Number(((662.6 / lam) * 2).toFixed(2)), Number(((662.6 / lam) / 2).toFixed(2)), Number((662.6 / lam + 1.5).toFixed(2))],
            (x) => `${fmtNum(x, 2)} × ১০⁻²⁷ kg·m/s`,
            0.5
          ),
          explanation: `ফোটনের ভরবেগ p = h/λ = (৬.৬২৬×১০⁻³⁴) / (${fmtNum(lam, 1)}×১০⁻⁹) = ${fmtNum(662.6 / lam, 2)} × ১০⁻²⁷ kg·m/s।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৮ · ফোটনের ভরবেগ',
        })
      );
    });
  });

  // 3. Atomic & Nuclear Physics: Mean Life / Decay Constant / Activity, Nuclear Radius R = R0 A^(1/3), Bohr Orbit Speed & Radius (100 + 50 + 50 = 200 MCQs)
  const decHalfLives = [2, 4, 5, 10, 12, 15, 20, 25, 30, 50]; // days or hours
  const decInitActs = [100, 200, 400, 800, 1600]; // Bq or mCi
  decHalfLives.forEach((th) => {
    const lambda = Number((0.693 / th).toFixed(4));
    const tau = Number((th / 0.693).toFixed(2));
    decInitActs.forEach((a0) => {
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(a0)} Bq প্রাথমিক সক্রিয়তার একটি তেজস্ক্রিয় নমুনার অর্ধায়ু ${toBnDigits(th)} দিন হলে মৌলটির ক্ষয় ধ্রুবক (λ) ও গড় আয়ু (τ) যথাক্রমে কত?`,
          correct: `λ = ${fmtNum(lambda, 4)} d⁻¹ ও τ = ${fmtNum(tau, 2)} দিন`,
          distractors: [
            `λ = ${fmtNum(1 / th, 4)} d⁻¹ ও τ = ${toBnDigits(th)} দিন`,
            `λ = ${fmtNum(lambda * 2, 4)} d⁻¹ ও τ = ${fmtNum(tau / 2, 2)} দিন`,
            `λ = ${fmtNum(lambda / 2, 4)} d⁻¹ ও τ = ${fmtNum(th * 0.693, 2)} দিন`,
          ],
          explanation: `ক্ষয় ধ্রুবক λ = ০.৬৯৩ / T₁/₂ = ${fmtNum(lambda, 4)} d⁻¹ এবং গড় আয়ু τ = ১/λ = ১.৪৪ × T₁/₂ = ${fmtNum(tau, 2)} দিন।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় ক্ষয় ধ্রুবক ও গড় আয়ু',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'board',
          question: `একটি তেজস্ক্রিয় আইসোটোপের প্রাথমিক সক্রিয়তা ${toBnDigits(a0)} Bq এবং অর্ধায়ু ${toBnDigits(th)} ঘণ্টা হলে ${toBnDigits(3 * th)} ঘণ্টা পর নমুনাটির সক্রিয়তা কত Bq-এ নেমে আসবে?`,
          correct: `${fmtNum(a0 / 8, 1)} Bq`,
          distractors: distinctNums(a0 / 8, [a0 / 4, a0 / 16, a0 / 2, a0 / 8 + 15], (x) => `${fmtNum(x, 1)} Bq`, 10),
          explanation: `n = t/T₁/₂ = ৩ অর্ধায়ু ⇒ সক্রিয়তা A = A₀ / ২³ = ${toBnDigits(a0)} / ৮ = ${fmtNum(a0 / 8, 1)} Bq।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · তেজস্ক্রিয় সক্রিয়তার হ্রাস',
        })
      );
    });
  });

  const nucMassNums = [
    { name: 'He-৪', a: 4, cbrt: 1.587 },
    { name: 'Be-৮', a: 8, cbrt: 2 },
    { name: 'Al-২৭', a: 27, cbrt: 3 },
    { name: 'Cu-৬৪', a: 64, cbrt: 4 },
    { name: 'Te-১২৫', a: 125, cbrt: 5 },
  ];
  const nucR0s = [1.2, 1.25, 1.3, 1.35, 1.4]; // fm (femtometer)
  nucMassNums.forEach((n1) => {
    nucR0s.forEach((r0) => {
      const rFm = Number((r0 * n1.cbrt).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `ধ্রুবক R₀ = ${fmtNum(r0, 2)} fm ধরা হলে ${n1.name} নিউক্লিয়াসের ব্যাসার্ধ (R = R₀ A¹/³) কত ফেমটোমিটার (fm)?`,
          correct: `${fmtNum(rFm, 2)} fm`,
          distractors: distinctNums(
            rFm,
            [Number((r0 * n1.a).toFixed(2)), Number((rFm * 2).toFixed(2)), Number((rFm / 2).toFixed(2)), rFm + 1.5],
            (x) => `${fmtNum(x, 2)} fm`,
            0.8
          ),
          explanation: `R = R₀ A^(¹/₃) = ${fmtNum(r0, 2)} × ${toBnDigits(n1.a)}^(¹/₃) = ${fmtNum(rFm, 2)} fm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · নিউক্লীয় ব্যাসার্ধ',
        })
      );
    });
  });

  // Also add 25 Nuclear Radius Ratio questions (5 × 5) -> 25 + 25 = 50 MCQs
  const nPairsA = [8, 27, 64, 125, 216]; // cube roots 2, 3, 4, 5, 6
  const nPairsB = [1, 8, 27, 64, 125]; // cube roots 1, 2, 3, 4, 5
  nPairsA.forEach((a1) => {
    nPairsB.forEach((a2) => {
      const ratio = Number((Math.cbrt(a1) / Math.cbrt(a2)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `দুটি নিউক্লিয়াসের ভরসংখ্যা যথাক্রমে ${toBnDigits(a1)} ও ${toBnDigits(a2)} হলে তাদের নিউক্লীয় ব্যাসার্ধের অনুপাত (R₁ / R₂) কত?`,
          correct: fmtNum(ratio, 2),
          distractors: distinctNums(ratio, [Number((a1 / a2).toFixed(2)), Number(Math.sqrt(a1 / a2).toFixed(2)), ratio * 2, ratio + 0.8], (x) => fmtNum(x, 2), 0.5),
          explanation: `R₁ / R₂ = (A₁ / A₂)^(¹/₃) = (${toBnDigits(a1)}/${toBnDigits(a2)})^(¹/₃) = ${fmtNum(ratio, 2)}।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · নিউক্লিয়াসের আকার তুলনা',
        })
      );
    });
  });

  const hydZs = [1, 2, 3, 4, 5]; // Z (H, He+, Li2+, Be3+, B4+)
  const hydNs = [1, 2, 3, 4, 5]; // orbit n
  hydZs.forEach((Z) => {
    hydNs.forEach((n) => {
      const rAng = Number(((0.529 * n * n) / Z).toFixed(3));
      const eEv = Number(((-13.6 * Z * Z) / (n * n)).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'medical',
          question: `পারমাণবিক সংখ্যা Z = ${toBnDigits(Z)}-বিশিষ্ট এক-ইলেকট্রনবিশিষ্ট বোর পরমাণু/আয়নের n = ${toBnDigits(n)}-তম কক্ষপথের ব্যাসার্ধ কত Å?`,
          correct: `${fmtNum(rAng, 3)} Å`,
          distractors: distinctNums(
            rAng,
            [Number(((0.529 * n) / Z).toFixed(3)), Number((rAng * 2).toFixed(3)), Number((rAng / 2).toFixed(3)), rAng + 0.8],
            (x) => `${fmtNum(x, 3)} Å`,
            0.4
          ),
          explanation: `r_n = ০.৫২৯ × (n² / Z) Å = ০.৫২৯ × (${toBnDigits(n * n)} / ${toBnDigits(Z)}) = ${fmtNum(rAng, 3)} Å।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · বোর কক্ষপথের ব্যাসার্ধ',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch9_atomic_nuclear',
          visualLessonId: 'bohr_curve',
          hscLevel: '12',
          difficulty: 'dental',
          question: `পারমাণবিক সংখ্যা Z = ${toBnDigits(Z)} বিশিষ্ট হাইড্রোজেনসদৃশ পরমাণু/আয়নের n = ${toBnDigits(n)} কক্ষপথে ইলেকট্রনের মোট শক্তি কত eV?`,
          correct: `${toBnDigits(eEv)} eV`,
          distractors: [
            `${toBnDigits(Math.abs(eEv))} eV`,
            `${toBnDigits(Number((eEv / 2).toFixed(2)))} eV`,
            `${toBnDigits(Number((eEv * 2).toFixed(2)))} eV`,
          ],
          explanation: `E_n = −১৩.৬ × (Z² / n²) = −১৩.৬ × (${toBnDigits(Z * Z)} / ${toBnDigits(n * n)}) = ${toBnDigits(eEv)} eV।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৯ · বোর শক্তির স্তর',
        })
      );
    });
  });

  // 4. Semiconductors, Number Systems & Astronomy (80 + 100 + 80 + 40 = 300 MCQs)
  const binAddPairs: Array<[number, number]> = [
    [5, 3], [6, 5], [7, 4], [9, 6], [10, 5], [11, 7], [12, 9], [13, 6], [14, 11], [15, 9],
    [17, 13], [19, 12], [21, 14], [23, 18], [25, 15], [27, 19],
  ];
  binAddPairs.forEach(([a, b]) => {
    const ba = a.toString(2);
    const bb = b.toString(2);
    const sumB = (a + b).toString(2);
    const diffB = (a - b).toString(2);
    const xorB = (a ^ b).toString(2);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `বাইনারি যোগফল নির্ণয় করো: (${toBnDigits(ba)})₂ + (${toBnDigits(bb)})₂ = কত?`,
        correct: `(${toBnDigits(sumB)})₂`,
        distractors: [`(${toBnDigits((a + b + 2).toString(2))})₂`, `(${toBnDigits((a + b - 1).toString(2))})₂`, `(${toBnDigits((a + b + 4).toString(2))})₂`],
        explanation: `(${toBnDigits(ba)})₂ = ${toBnDigits(a)} এবং (${toBnDigits(bb)})₂ = ${toBnDigits(b)} ⇒ যোগফল = ${toBnDigits(a + b)} = (${toBnDigits(sumB)})₂।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · বাইনারি যোগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `বাইনারি বিয়োগফল নির্ণয় করো: (${toBnDigits(ba)})₂ − (${toBnDigits(bb)})₂ = কত?`,
        correct: `(${toBnDigits(diffB)})₂`,
        distractors: [`(${toBnDigits((a - b + 1).toString(2))})₂`, `(${toBnDigits((a - b + 2).toString(2))})₂`, `(${toBnDigits((a + b).toString(2))})₂`],
        explanation: `${toBnDigits(a)} − ${toBnDigits(b)} = ${toBnDigits(a - b)} = (${toBnDigits(diffB)})₂।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · বাইনারি বিয়োগ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বিট-ওয়াইজ XOR লজিক অপারেশনে (${toBnDigits(ba.padStart(5, '0'))})₂ ⊕ (${toBnDigits(bb.padStart(5, '0'))})₂-এর আউটপুট কত?`,
        correct: `(${toBnDigits(xorB)})₂`,
        distractors: [`(${toBnDigits((a & b).toString(2))})₂`, `(${toBnDigits((a | b).toString(2))})₂`, `(${toBnDigits(sumB)})₂`],
        explanation: `XOR গেটে দুটি বিট ভিন্ন হলে আউটপুট ১ এবং সমান হলে ০ হয় ⇒ ফলাফল (${toBnDigits(xorB)})₂।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · এক্স-অর (XOR) গেট',
      })
    );
  });

  // Add 32 Hex/Octal conversion MCQs -> 48 + 32 = 80 MCQs
  const hexDecList = [18, 26, 35, 42, 58, 63, 74, 89, 95, 112, 127, 140, 165, 192, 210, 240];
  hexDecList.forEach((d) => {
    const hx = d.toString(16).toUpperCase();
    const oc = d.toString(8);
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `হেক্সাডেসিমেল সংখ্যা (${hx})₁₆-এর সমতুল্য দশমিক মান কত?`,
        correct: `(${toBnDigits(d)})₁₀`,
        distractors: [`(${toBnDigits(d + 10)})₁₀`, `(${toBnDigits(d - 6)})₁₀`, `(${toBnDigits(d + 16)})₁₀`],
        explanation: `(${hx})₁₆ = ${toBnDigits(d)}₁₀।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · হেক্সাডেসিমেল-দশমিক রূপান্তর',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch10_semiconductor',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `অক্টাল সংখ্যা (${toBnDigits(oc)})₈-এর সমতুল্য হেক্সাডেসিমেল মান কোনটি?`,
        correct: `(${hx})₁₆`,
        distractors: [`(${(d + 2).toString(16).toUpperCase()})₁₆`, `(${(d - 3).toString(16).toUpperCase()})₁₆`, `(${(d + 16).toString(16).toUpperCase()})₁₆`],
        explanation: `(${toBnDigits(oc)})₈ = ${toBnDigits(d)}₁₀ = (${hx})₁₆।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · অক্টাল-হেক্সাডেসিমেল রূপান্তর',
      })
    );
  });

  const ceBetas = [40, 50, 80, 100, 120];
  const ceRLsK = [2, 4, 5, 8, 10]; // kOhm = 1000 Ohm
  const ceRins = [200, 400, 500, 1000]; // Ohm
  ceBetas.forEach((beta) => {
    ceRLsK.forEach((rlk) => {
      ceRins.forEach((rin) => {
        const av = Math.round((beta * (rlk * 1000)) / rin);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch10_semiconductor',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি কমন-এমিটার (CE) ট্রানজিস্টর বিবর্ধকের প্রবাহ লাভ β = ${toBnDigits(beta)}, লোড রোধ R_L = ${toBnDigits(rlk)} kΩ এবং ইনপুট রোধ R_in = ${toBnDigits(rin)} Ω হলে ভোল্টেজ বিবর্ধন (A_v) কত?`,
            correct: toBnDigits(av),
            distractors: distinctNums(av, [Math.round(av / 2), av * 2, beta, av + 150], (x) => toBnDigits(Math.round(x)), 100),
            explanation: `ভোল্টেজ গেইন A_v = β × (R_L / R_in) = ${toBnDigits(beta)} × (${toBnDigits(rlk * 1000)} / ${toBnDigits(rin)}) = ${toBnDigits(av)}।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১০ · ট্রানজিস্টর ভোল্টেজ বিবর্ধন',
          })
        );
      });
    });
  });

  const astRMults = [1, 2, 3, 4, 5]; // R2 / R1
  const astTMults = [1.5, 2, 3, 4]; // T2 / T1
  const astBaseLum = [1, 2, 5, 10]; // L_sun multiples
  astRMults.forEach((rm) => {
    astTMults.forEach((tm) => {
      astBaseLum.forEach((l0) => {
        const lNew = Number((l0 * rm * rm * Math.pow(tm, 4)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch11_astronomy',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `একটি নক্ষত্রের দীপন ক্ষমতা (Luminosity) সূর্যের ${toBnDigits(l0)} গুণ। অন্য একটি নক্ষত্রের ব্যাসার্ধ সূর্যের ${toBnDigits(rm)} গুণ ও পৃষ্ঠতাপমাত্রা ${fmtNum(tm, 1)} গুণ হলে স্টিফান-বোল্টজম্যান সূত্রানুসারে নতুন দীপন ক্ষমতা কত হবে?`,
            correct: `${fmtNum(lNew, 1)} গুণ`,
            distractors: distinctNums(
              lNew,
              [
                Number((l0 * rm * Math.pow(tm, 4)).toFixed(1)),
                Number((l0 * rm * rm * tm).toFixed(1)),
                Number((lNew / 2).toFixed(1)),
                lNew + 20,
              ],
              (x) => `${fmtNum(x, 1)} গুণ`,
              15
            ),
            explanation: `স্টিফান-বোল্টজম্যান সূত্র L = ৪πR²σT⁴ ⇒ L₂ = ${toBnDigits(l0)} × (${toBnDigits(rm)})² × (${fmtNum(tm, 1)})⁴ = ${fmtNum(lNew, 1)} গুণ।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · স্টিফান-বোল্টজম্যান সূত্র ও নক্ষত্রের দীপ্তি',
          })
        );
      });
    });
  });

  const starParsecList = [1, 2, 4, 5, 8, 10, 12, 20]; // parsecs -> ly = pc * 3.26, parallax arcsec = 1/pc
  const unitBases = [1, 2, 3, 4, 5]; // just factor or distinct templates
  starParsecList.forEach((pc) => {
    unitBases.forEach((b, bi) => {
      const distPc = pc * b;
      const lyVal = Number((distPc * 3.26).toFixed(2));
      const arcSec = Number((1 / distPc).toFixed(4));
      if (bi % 2 === 0) {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch11_astronomy',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'board',
            question: `পৃথিবী থেকে একটি নক্ষত্রের দূরত্ব ${toBnDigits(distPc)} পারসেক (pc) হলে আলোকবর্ষ (ly) এককে এর দূরত্ব কত?`,
            correct: `${fmtNum(lyVal, 2)} আলোকবর্ষ`,
            distractors: distinctNums(lyVal, [distPc, Number((distPc * 9.46).toFixed(2)), Number((lyVal / 2).toFixed(2)), lyVal + 10], (x) => `${fmtNum(x, 2)} আলোকবর্ষ`, 6),
            explanation: `১ পারসেক = ৩.২৬ আলোকবর্ষ ⇒ ${toBnDigits(distPc)} × ৩.২৬ = ${fmtNum(lyVal, 2)} আলোকবর্ষ।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · পারসেক ও আলোকবর্ষ রূপান্তর',
          })
        );
      } else {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch11_astronomy',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'dental',
            question: `${toBnDigits(distPc)} পারসেক দূরত্বের কোনো নক্ষত্রের বার্ষিক লম্বন (Annual Parallax) কোণ কত আর্ক-সেকেন্ড (arcsec)?`,
            correct: `${fmtNum(arcSec, 4)}″`,
            distractors: distinctNums(arcSec, [distPc, Number((arcSec * 2).toFixed(4)), Number((arcSec / 2).toFixed(4)), arcSec + 0.2], (x) => `${fmtNum(x, 4)}″`, 0.05),
            explanation: `লম্বন কোণ p (arcsec) = ১ / d(parsec) = ১ / ${toBnDigits(distPc)} = ${fmtNum(arcSec, 4)}″।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১১ · জ্যোতির্বৈজ্ঞানিক লম্বন',
          })
        );
      }
    });
  });

  // 5. High-Yield Physics 2nd Paper Conceptual, Discoverers & Medical Physics Matrix (55 × 4 = 220 MCQs)
  const phys2Matrix: Array<{ t: string; ch: McqQuestion['chapterId']; ans: string; why: string; app: string }> = [
    { t: 'তাপগতিবিদ্যার শূন্যতম সূত্র (Zeroth Law)', ch: 'phys2_thermo', ans: 'তাপীয় সাম্যাবস্থা ও তাপমাত্রার ধারণা', why: 'দুটি বস্তু তৃতীয় বস্তুর সাথে তাপীয় সাম্যে থাকলে তারা পরস্পর সাম্যে থাকে', app: 'থার্মোমিটারের ক্রিয়ানীতি' },
    { t: 'সমআয়তন (Isochoric) প্রক্রিয়ায় কৃতকাজ', ch: 'phys2_thermo', ans: 'শূন্য (ΔV = ০ বলে dW = PdV = ০)', why: 'প্রদত্ত সম্পূর্ণ তাপ অভ্যন্তরীণ শক্তি বাড়ায় (dQ = dU)', app: 'স্থির আয়তন গ্যাস থার্মোমিটার' },
    { t: 'প্রত্যাবর্তী প্রক্রিয়ায় মহাবিশ্বের এনট্রপি পরিবর্তন', ch: 'phys2_thermo', ans: 'শূন্য (ΔS = ০)', why: 'অপ্রত্যাবর্তী প্রক্রিয়ায় এনট্রপি সর্বদা বৃদ্ধি পায় (ΔS > ০)', app: 'প্রাকৃতিক প্রক্রিয়ার দিক নির্ণয়' },
    { t: 'ফাঁপা গোলকীয় পরিবাহীর অভ্যন্তরে তড়িৎ ক্ষেত্র ও বিভব', ch: 'phys2_ch2_static_elec', ans: 'ক্ষেত্র শূন্য (E = ০) কিন্তু বিভব ধ্রুবক ও পৃষ্ঠের সমান', why: 'অভ্যন্তরে কোনো চার্জ আবদ্ধ না থাকায় E = ০ এবং V ধ্রুবক', app: 'ইলেকট্রোস্ট্যাটিক শিল্ডিং (ফ্যারাডে খাঁচা)' },
    { t: 'তড়িৎ দ্বিমেরুতে (Dipole) সুষম তড়িৎক্ষেত্রে নিট বল ও টর্ক', ch: 'phys2_ch2_static_elec', ans: 'নিট বল শূন্য (F = ০) কিন্তু টর্ক τ = pE sinθ', why: 'সম-বিপরীত দুই চার্জের ওপর সমান বিপরীত বল কাজ করে', app: 'ডাইইলেকট্রিক পোলারায়ন ও মাইক্রোওয়েভ হিটিং' },
    { t: 'হুইটস্টোন ব্রিজের ভারসাম্য অবস্থায় গ্যালভানোমিটার প্রবাহ', ch: 'phys2_ch3_current_elec', ans: 'শূন্য (I_g = ০ যখন P/Q = R/S)', why: 'বিপরীত সংযোগ বিন্দুদ্বয়ের বিভব সমান হয়', app: 'মিটার ব্রিজ ও পোস্ট অফিস বক্স দ্বারা অজানা রোধ' },
    { t: 'কার্শফের প্রথম সূত্র (KCL) ও দ্বিতীয় সূত্র (KVL)', ch: 'phys2_ch3_current_elec', ans: 'যথাক্রমে চার্জ সংরক্ষণ ও শক্তি সংরক্ষণ নীতি', why: 'সংযোগ বিন্দুতে চার্জ জমা হয় না এবং লুপে মোট বিভব পতন শূন্য', app: 'জটিল তড়িৎ নেটওয়ার্ক বিশ্লেষণ' },
    { t: 'ফিউজ তারের বৈশিষ্ট্য', ch: 'phys2_ch3_current_elec', ans: 'উচ্চ আপেক্ষিক রোধ ও নিম্ন গলনাঙ্ক (টিন + সিসা)', why: 'অতিরিক্ত প্রবাহে I²Rt তাপে দ্রুত গলে বর্তনী রক্ষা করে', app: 'গৃহস্থালি বৈদ্যুতিক নিরাপত্তা ব্যবস্থা' },
    { t: 'অ্যামিটার ও ভোল্টমিটারের আদর্শ অভ্যন্তরীণ রোধ', ch: 'phys2_ch3_current_elec', ans: 'আদর্শ অ্যামিটারের রোধ শূন্য এবং আদর্শ ভোল্টমিটারের রোধ অসীম', why: 'যাতে মূল বর্তনীর প্রবাহ বা বিভব পতন ব্যাহত না হয়', app: 'সঠিক প্রবাহ ও বিভব পার্থক্য পরিমাপ' },
    { t: 'ডায়া, প্যারা ও ফেরোচৌম্বক পদার্থের কুরী তাপমাত্রা (T_c)', ch: 'phys2_ch4_magnetism', ans: 'T_c-এর ওপরে ফেরোচৌম্বক পদার্থ প্যারাচৌম্বক হয়ে যায়', why: 'তাপীয় আন্দোলনে চৌম্বক ডোমেইনগুলোর সুশৃঙ্খল সজ্জা ভেঙে যায়', app: 'লোহার কুরী তাপমাত্রা ~৭৭০ °C (১০৪৩ K)' },
    { t: 'ভৌগোলিক মধ্যতল ও চৌম্বক মধ্যতলের মধ্যবর্তী কোণ', ch: 'phys2_ch4_magnetism', ans: 'বিচ্যুতি কোণ (Angle of Declination)', why: 'ভৌগোলিক উত্তর ও চৌম্বক উত্তর মেরুর মধ্যে কৌণিক ব্যবধান', app: 'নৌ ও বিমান কম্পাস দিক নির্ণয়' },
    { t: 'মাইকেল ফ্যারাডের তড়িৎচৌম্বকীয় আবেশ ও লেঞ্জের সূত্র', ch: 'phys2_ch5_em_induction', ans: 'আবিষ্ট তড়িচ্চালক শক্তি সর্বদা সৃষ্টির কারণকে বাধা দেয় (শক্তি সংরক্ষণ)', why: 'e = −N(dΦ/dt)-এ ঋণাত্মক চিহ্নটিই লেঞ্জের সূত্র', app: 'বৈদ্যুতিক জেনারেটর, ট্রান্সফরমার ও ইনডাকশন চুলা' },
    { t: 'অ্যাডি কারেন্ট বা ঘূর্ণি প্রবাহ (Eddy Current) কমানোর উপায়', ch: 'phys2_ch5_em_induction', ans: 'ট্রান্সফরমারের মজ্জা স্তরীভূত (Laminated) সফট আয়রন দিয়ে তৈরি করা', why: 'অন্তরিত পাতলা পাত ব্যবহারে রোধ বেড়ে তাপীয় অপচয় কমে', app: 'উচ্চ দক্ষতার পাওয়ার ট্রান্সফরমার' },
    { t: 'অপটিক্যাল ফাইবারের কার্যপ্রণালি', ch: 'phys2_ch6_geo_optics', ans: 'পূর্ণ অভ্যন্তরীণ প্রতিফলন (Total Internal Reflection)', why: 'কোরের প্রতিসরণাঙ্ক (μ₁) ক্ল্যাডিংয়ের (μ₂) চেয়ে বেশি রাখা হয়', app: 'এন্ডোস্কোপি ও উচ্চগতির টেলিকমিউনিকেশন' },
    { t: 'উত্তল ও অবতল লেন্সের বর্ণাপ্রেরণ (Chromatic Aberration) দূর করা', ch: 'phys2_ch6_geo_optics', ans: 'ক্রাউন (উত্তল) ও ফ্লিন্ট (অবতল) কাচের অবর্ণ যুগল (Achromatic Doublet)', why: 'বিপরীত বিচ্ছুরণ ক্ষমতা একে অপরের ত্রুটি প্রশমিত করে', app: 'যৌগিক অণুবীক্ষণ ও টেলিস্কোপের অভিলক্ষ্য' },
    { t: 'আলোর অপবর্তনের (Diffraction) প্রধান শর্ত', ch: 'phys2_ch7_physical_optics', ans: 'প্রতিবন্ধক বা ছিদ্রের আকার আলোর তরঙ্গদৈর্ঘ্যের সমকক্ষ হওয়া', why: 'জ্যামিতিক ছায়া অঞ্চলে আলোর বেঁকে যাওয়ার প্রবণতা বাড়ে', app: 'স্পেকট্রোমিটারে গ্রেটিং দ্বারা তরঙ্গদৈর্ঘ্য নির্ণয়' },
    { t: 'ব্রুস্টারের কোণে (θ_p) প্রতিফলিত ও প্রতিসরিত রশ্মির মধ্যবর্তী কোণ', ch: 'phys2_ch7_physical_optics', ans: '৯০° (পরস্পর লম্ব) এবং প্রতিফলিত আলো সম্পূর্ণ সমতল সমবর্তিত', why: 'tanθ_p = μ হলে θ_p + r = ৯০° হয়', app: 'পোলারয়েড সানগ্লাস ও ফটোগ্রাফি ফিল্টার' },
    { t: 'আলোর কণা ধর্ম প্রমাণকারী ঘটনা', ch: 'phys2_ch8_modern_phys', ans: 'আলোকতড়িৎ ক্রিয়া, কম্পটন ক্রিয়া ও কৃষ্ণবস্তু বিকিরণ', why: 'তরঙ্গ তত্ত্ব দিয়ে থ্রেশোল্ড কম্পাঙ্ক ও তাৎক্ষণিক নিঃসরণ ব্যাখ্যা হয় না', app: 'সৌরকোষ (Solar Cell) ও ফটোমাল্টিপ্লায়ার টিউব' },
    { t: 'ডি-ব্রগলির বস্তু-তরঙ্গ (Matter Wave) সমীকরণ', ch: 'phys2_ch8_modern_phys', ans: 'λ = h / p = h / (mv)', why: 'গতিশীল প্রতিটি কণার সাথেই তরঙ্গ ধর্ম যুক্ত থাকে', app: 'ইলেকট্রন মাইক্রোস্কোপে ন্যানোস্কেল পর্যবেক্ষণ' },
    { t: 'কম্পটন ক্রিয়ায় (Compton Scattering) সর্বোচ্চ তরঙ্গদৈর্ঘ্য বৃদ্ধি', ch: 'phys2_ch8_modern_phys', ans: 'θ = ১৮০° (পশ্চাৎ বিক্ষেপণ)-এ Δλ_max = ২h/(m_e c) ≈ ০.০৪৮৫ Å', why: '১ − cos১৮০° = ২ হওয়ায় ফোটন সর্বোচ্চ শক্তি ইলেকট্রনকে দেয়', app: 'চিকিৎসা বিজ্ঞানে গামা-এক্সরে মিথস্ক্রিয়া বিশ্লেষণ' },
    { t: 'এক্স-রে (X-ray) রশ্মির ভেদন ক্ষমতা নিয়ন্ত্রণ', ch: 'phys2_ch8_modern_phys', ans: 'কুলিজ নলের অ্যানোড-ক্যাথোড বিভব পার্থক্য (V) বাড়িয়ে', why: 'V বাড়লে ন্যূনতম তরঙ্গদৈর্ঘ্য কমে ও শক্তি বাড়ে (Hard X-ray)', app: 'চিকিৎসা ডায়াগনস্টিক রেডিওগ্রাফি ও সিটি স্ক্যান' },
    { t: 'হাইড্রোজেন বর্ণালির বামার (Balmer) ও লাইম্যান (Lyman) অঞ্চল', ch: 'phys2_ch9_atomic_nuclear', ans: 'লাইম্যান অতিবেগুনি (UV) এবং বামার দৃশ্যমান অঞ্চলে অবস্থিত', why: 'প্যাশ্চেন, ব্র্যাকেট ও ফান্ড অবলোহিত (IR) অঞ্চলে পড়ে', app: 'নাক্ষত্রিক বর্ণালি বিশ্লেষণে হাইড্রোজেন শনাক্তকরণ' },
    { t: 'সবচেয়ে স্থায়ী নিউক্লিয়াস (সর্বোচ্চ প্রতি নিউক্লিয়ন বন্ধন শক্তি)', ch: 'phys2_ch9_atomic_nuclear', ans: 'লোহা-৫৬ (⁵⁶Fe, প্রায় ৮.৮ MeV/নিউক্লিয়ন)', why: 'ভাল ও প্রশমিত নিউক্লীয় আকর্ষণ বলের ভারসাম্য সর্বোচ্চ', app: 'নক্ষত্রে ভারী মৌল সংশ্লেষণের সীমারেখা' },
    { t: 'নিউক্লীয় চুল্লিতে (Nuclear Reactor) মডারেটর ও কন্ট্রোল রড', ch: 'phys2_ch9_atomic_nuclear', ans: 'মডারেটর: ভারী পানি (D₂O)/গ্রাফাইট; কন্ট্রোল রড: ক্যাডমিয়াম বা বোরন', why: 'মডারেটর নিউট্রনের গতি কমায় ও কন্ট্রোল রড অতিরিক্ত নিউট্রন শোষণ করে', app: 'রূপপুর পারমাণবিক বিদ্যুৎ কেন্দ্র (VVER-১২০০)' },
    { t: 'বিশুদ্ধ অর্ধপরিবাহীতে তাপমাত্রা বৃদ্ধির প্রভাব', ch: 'phys2_ch10_semiconductor', ans: 'পরিবাহিতা বৃদ্ধি পায় ও রোধাঙ্ক হ্রাস পায় (ঋণাত্মক তাপ সহগ)', why: 'সমযোজী বন্ধন ভেঙে ইলেকট্রন-হোল জোড়ের ঘনত্ব দ্রুত বাড়ে', app: 'থার্মিস্টর তাপমাত্রা সেন্সর' },
    { t: 'n-টাইপ ও p-টাইপ ডোপিংয়ের পঞ্চযোজী ও ত্রিযোজী মৌল', ch: 'phys2_ch10_semiconductor', ans: 'n-টাইপে P, As, Sb; p-টাইপে B, Al, In, Ga', why: 'পঞ্চযোজী মৌল মুক্ত ইলেকট্রন ও ত্রিযোজী মৌল হোল সৃষ্টি করে', app: 'ডায়োড, ট্রানজিস্টর ও ইন্টিগ্রেটেড সার্কিট (IC)' },
    { t: 'জেনার ডায়োড (Zener Diode)-এর মূল ব্যবহার ও বায়াসিং', ch: 'phys2_ch10_semiconductor', ans: 'বিমুখী (Reverse) বায়াসে ভোল্টেজ নিয়ন্ত্রক (Voltage Regulator)', why: 'ব্রেকডাউন অঞ্চলে প্রবাহ বদলালেও প্রান্তীয় বিভব স্থির রাখে', app: 'পাওয়ার সাপ্লাই ভোল্টেজ স্ট্যাবিলাইজার' },
    { t: 'সর্বজনীন (Universal) লজিক গেটসমূহ', ch: 'phys2_ch10_semiconductor', ans: 'NAND ও NOR গেট', why: 'শুধু NAND বা শুধু NOR ব্যবহার করে যেকোনো মৌলিক গেট তৈরি যায়', app: 'মাইক্রোপ্রসেসর ও ডিজিটাল মেমোরি ডিজাইন' },
    { t: 'বুলিয়ান বীজগণিতে ডি-মরগ্যানের উপপাদ্য (De Morgan)', ch: 'phys2_ch10_semiconductor', ans: '(A + B)̄ = Ā·B̄ এবং (A·B)̄ = Ā + B̄', why: 'যোগ ও গুণনের পূরক পরস্পরের বিপরীত অপারেশনে রূপান্তরিত হয়', app: 'লজিক সার্কিট সরলীকরণ' },
    { t: 'হাবলের সূত্র (Hubble Law, v = H₀ d)', ch: 'phys2_ch11_astronomy', ans: 'ছায়াপথের অপসারণ বেগ দূরত্বের সমানুপাতিক (মহাবিশ্ব প্রসারণশীল)', why: 'দূরবর্তী নক্ষত্রের বর্ণালিতে লোহিত বিচ্যুতি (Redshift) দেখা যায়', app: 'মহাবিশ্বের বয়স (~১৩.৮ বিলিয়ন বছর) নির্ণয়' },
    { t: 'চন্দ্রশেখর সীমা (Chandrasekhar Limit ≈ ১.৪ M_sun)', ch: 'phys2_ch11_astronomy', ans: 'শ্বেত বামন (White Dwarf) নক্ষত্রের সর্বোচ্চ স্থিতিশীল ভর', why: 'এর বেশি ভর হলে ইলেকট্রন ডিজেনারেসি চাপ অভিকর্ষ আটকাতে পারে না', app: 'সুপারনোভা বিস্ফোরণ ও নিউট্রন তারা গঠন' },
    { t: 'কৃষ্ণগহ্বরের ঘটনা দিগন্ত (Event Horizon) ও শোয়ার্জশিল্ড ব্যাসার্ধ', ch: 'phys2_ch11_astronomy', ans: 'R_s = ২GM / c² (মুক্তিবেগ আলোর বেগের সমান হয়)', why: 'এই ব্যাসার্ধের ভেতর থেকে আলোও বের হয়ে আসতে পারে না', app: 'ব্ল্যাক হোল জ্যোতির্পদার্থবিদ্যা ও মহাকর্ষীয় তরঙ্গ' },
    { t: 'গামা রশ্মির (Gamma Ray) চার্জ ও ভর ও বিচ্যুতি', ch: 'phys2_ch9_atomic_nuclear', ans: 'চার্জ ও স্থির ভর শূন্য; তড়িৎ বা চৌম্বকক্ষেত্রে বিচ্যুত হয় না', why: 'এটি অতি উচ্চশক্তির তড়িৎচৌম্বকীয় বিকিরণ ফোটন', app: 'চিকিৎসা বিজ্ঞানে ক্যান্সার রেডিওথেরাপি (Co-৬০)' },
    { t: 'কার্বন-১৪ (¹⁴C) তেজস্ক্রিয় ডেটিংয়ের অর্ধায়ু', ch: 'phys2_ch9_atomic_nuclear', ans: 'প্রায় ৫,৭৩০ বছর', why: 'জীবিত জীবে ¹⁴C/¹²C ধ্রুবক থাকে, মৃত্যুর পর ক্ষয় হতে থাকে', app: 'প্রাচীন জীবাশ্ম ও প্রত্নতাত্ত্বিক নিদর্শনের বয়স নির্ণয়' },
    { t: 'পয়েন্টিং ভেক্টর (Poynting Vector, S⃗ = (E⃗ × B⃗)/μ₀)', ch: 'phys2_ch5_em_induction', ans: 'তড়িৎচৌম্বক তরঙ্গের প্রতি একক ক্ষেত্রফলে শক্তি প্রবাহের হার', why: 'অভিমুখ তরঙ্গ সঞ্চালনের দিকে নির্দেশ করে', app: 'বেতার ও রাডার অ্যান্টেনা বিকিরণ তীব্রতা পরিমাপ' },
    { t: 'বাইনারি-টু-হেক্সাডেসিমেল গ্রুপিং নিয়ম', ch: 'phys2_ch10_semiconductor', ans: 'ডান থেকে ৪ বিট করে গ্রুপ করা (অক্টালে ৩ বিট করে)', why: '২⁴ = ১৬ এবং ২³ = ৮ ভিত্তির সরাসরি সম্পর্ক', app: 'কম্পিউটার মেমোরি অ্যাড্রেসিং' },
    { t: 'মুক্ত শূন্যস্থানে তড়িৎচৌম্বক তরঙ্গের বেগ c সূত্র', ch: 'phys2_ch5_em_induction', ans: 'c = ১ / √(μ₀ ε₀) ≈ ৩×১০⁸ m/s', why: 'ম্যাক্সওয়েলের সমীকরণ থেকে শূন্যস্থানে তরঙ্গ বেগের মান প্রাপ্ত', app: 'আলো যে তড়িৎচৌম্বকীয় তরঙ্গ তার তাত্ত্বিক প্রমাণ' },
    { t: 'হাইড্রোজেনের ৩টি আইসোটোপ (¹H, ²H, ³H)-এর মধ্যে তেজস্ক্রিয়', ch: 'phys2_ch9_atomic_nuclear', ans: 'ট্রিটিয়াম (³₁H) — এতে ২টি নিউট্রন থাকে (বিটা-মাইনাস ক্ষয়ী)', why: 'প্রোটিয়াম (০ নিউট্রন) ও ডিউটেরিয়াম (১ নিউট্রন) স্থায়ী', app: 'নিউক্লীয় ফিউশন জ্বালানি (D-T বিক্রিয়া)' },
    { t: 'সূর্যের শক্তি উৎপাদনের মূল নিউক্লীয় প্রক্রিয়া', ch: 'phys2_ch9_atomic_nuclear', ans: 'প্রোটন-প্রোটন চেইন নিউক্লীয় ফিউশন (হাইড্রোজেন → হিলিয়াম)', why: 'প্রায় ১.৫×১০⁷ K তাপমাত্রায় ৪টি প্রোটন যুক্ত হয়ে ১টি ⁴He গড়ে', app: 'নাক্ষত্রিক জ্যোতিঃপদার্থবিদ্যা' },
    { t: 'ফোটন ও ইলেকট্রনের তরঙ্গদৈর্ঘ্য সমান হলে তাদের ভরবেগ', ch: 'phys2_ch8_modern_phys', ans: 'উভয়ের ভরবেগ সমান (p = h/λ)', why: 'ডি-ব্রগলি এবং প্ল্যাঙ্ক উভয়ের ক্ষেত্রেই p = h/λ প্রযোজ্য', app: 'ইলেকট্রন ও এক্স-রে ক্রিস্টালোগ্রাফি তুলনা' },
    { t: 'মৌলিক কণিকা পজিট্রন (Positron, e⁺) আবিষ্কারক', ch: 'phys2_ch9_atomic_nuclear', ans: 'কার্ল ডেভিড অ্যান্ডারসন (১৯৩২, মহাজাগতিক রশ্মিতে)', why: 'ইলেকট্রনের প্রতিকণা, ভর সমান কিন্তু চার্জ +১.৬×১০⁻¹⁹ C', app: 'PET স্ক্যান (Positron Emission Tomography) মেডিকেল ইমেজিং' },
    { t: 'আদর্শ ট্রান্সফরমারের রূপান্তর অনুপাত ও শক্তির অপরিবর্তনশীলতা', ch: 'phys2_ch5_em_induction', ans: 'ক্ষমতা ও কম্পাঙ্ক (Frequency) অপরিবর্তিত থাকে', why: 'ভোল্টেজ বাড়লে প্রবাহ সমানুপাতিক হারে কমে (V_p I_p = V_s I_s)', app: 'দীর্ঘ দূরত্বের বৈদ্যুতিক পাওয়ার গ্রিড সঞ্চালন' },
    { t: 'শ্রেণি LCR বর্তনীতে অনুনাদ (Resonance) অবস্থায় দশা পার্থক্য', ch: 'phys2_ch5_em_induction', ans: 'শূন্য (ভোল্টেজ ও প্রবাহ সমদশায় থাকে; Z = R সর্বনিম্ন)', why: 'X_L = X_C হওয়ায় প্রতিঘাত পরস্পরকে বাতিল করে দেয়', app: 'রেডিও টিউনার ও সিগন্যাল ফিল্টার সার্কিট' },
    { t: 'তড়িৎচৌম্বকীয় বর্ণালিতে তরঙ্গদৈর্ঘ্যের সঠিক ঊর্ধ্বক্রম', ch: 'phys2_ch7_physical_optics', ans: 'গামা < এক্স-রে < UV < দৃশ্যমান < IR < মাইক্রোওয়েভ < রেডিও', why: 'তরঙ্গদৈর্ঘ্য যত কম, ফোটন শক্তি ও কম্পাঙ্ক তত বেশি', app: 'MRI (রেডিও) বনাম CT (এক্স-রে) ইমেজিং' },
    { t: 'বিটা-মাইনাস (β⁻) ক্ষয়ে নিউক্লিয়াসের পরিবর্তন', ch: 'phys2_ch9_atomic_nuclear', ans: 'পারমাণবিক সংখ্যা Z ১ বৃদ্ধি পায়, ভরসংখ্যা A অপরিবর্তিত', why: 'একটি নিউট্রন প্রোটন, ইলেকট্রন ও অ্যান্টিনিউট্রিনোতে রূপান্তরিত হয়', app: 'থাইরয়েড ক্যান্সার চিকিৎসায় আয়োডিন-১৩১ (¹³¹I)' },
    { t: 'আলফা (α) ক্ষয়ে নিউক্লিয়াসের পরিবর্তন', ch: 'phys2_ch9_atomic_nuclear', ans: 'Z কমে ২ একক এবং ভরসংখ্যা A কমে ৪ একক', why: 'একটি ⁴₂He নিউক্লিয়াস নির্গত হয়', app: 'ধোঁয়া শনাক্তকারী (Smoke Detector)-এ Am-২৪১' },
    { t: 'বিভিন্ন মাধ্যমের মধ্য দিয়ে যাওয়ার সময় আলোর যে রাশি অপরিবর্তিত থাকে', ch: 'phys2_ch6_geo_optics', ans: 'কম্পাঙ্ক (Frequency, f) ও দশা', why: 'বেগ (v) ও তরঙ্গদৈর্ঘ্য (λ) মাধ্যমের প্রতিসরণাঙ্ক অনুসারে বদলায়', app: 'আলো বায়ু থেকে পানিতে প্রবেশ করলে রঙ (কম্পাঙ্ক) বদলায় না' },
    { t: 'জুল-থমসন (Joule-Thomson) প্রসারণে সম-এনথালপি প্রক্রিয়া', ch: 'phys2_thermo', ans: 'উচ্চ চাপ থেকে ছিদ্র দিয়ে নিম্ন চাপে গ্যাস প্রসারিত হয়ে শীতল হওয়া', why: 'বাস্তব গ্যাসে আন্তঃআণবিক আকর্ষণের বিরুদ্ধে কাজে তাপমাত্রা কমে', app: 'তরল নাইট্রোজেন ও অক্সিজেন উৎপাদন' },
    { t: 'অর্ধপরিবাহীর ফরবিডেন এনার্জি গ্যাপ (E_g) সিলিকন ও জার্মেনিয়ামে', ch: 'phys2_ch10_semiconductor', ans: 'সিলিকন ১.১ eV এবং জার্মেনিয়াম ০.৭ eV (০.৬৭ eV)', why: 'সিলিকনের ব্যান্ড গ্যাপ বেশি বলে উচ্চ তাপমাত্রায় কম লিকেজ হয়', app: 'IC ও সোলার সেলে সিলিকনের ব্যাপক ব্যবহার' },
    { t: 'একটি কুলিজ নলের ফিলামেন্ট প্রবাহ বাড়ালে কী বৃদ্ধি পায়', ch: 'phys2_ch8_modern_phys', ans: 'উৎপন্ন এক্স-রের তীব্রতা (ফোটনের সংখ্যা)', why: 'তাপীয় ইলেকট্রন নিঃসরণ বেশি হলে বেশি X-ray ফোটন জন্মায়', app: 'এক্স-রে ছবির উজ্জ্বলতা (Contrast/Exposure) নিয়ন্ত্রণ' },
    { t: 'রেসিপ্রোক্যাল বা বিপরীত কার্নো চক্রের কর্মসম্পাদন সহগ (COP)', ch: 'phys2_thermo', ans: 'রেফ্রিজারেটরে K = T₂ / (T₁ − T₂) > ১ হতে পারে', why: 'উৎসারিত তাপের তুলনায় যান্ত্রিক কাজ কম লাগে', app: 'শীতাতপ নিয়ন্ত্রক যন্ত্র ও ভ্যাকসিন কোল্ড চেইন' },
    { t: 'মাইক্রোওয়েভ ও এক্স-রের শূন্যস্থানে বেগের অনুপাত', ch: 'phys2_ch7_physical_optics', ans: '১ : ১ (সকল তড়িৎচৌম্বকীয় তরঙ্গের বেগ শূন্যস্থানে c)', why: 'শূন্যস্থানে তরঙ্গদৈর্ঘ্যের ওপর বেগ নির্ভর করে না', app: 'মহাকাশ যোগাযোগ ও জ্যোতির্বিজ্ঞান পর্যবেক্ষণ' },
    { t: 'হাইজেনবার্গের অনিশ্চয়তা নীতি (Uncertainty Principle)', ch: 'phys2_ch8_modern_phys', ans: 'Δx · Δp ≥ ħ / ২ (h / ৪π)', why: 'অতিপারমাণবিক কণার অবস্থান ও ভরবেগ এক সাথে নিখুঁত মাপা অসম্ভব', app: 'নিউক্লিয়াসের ভেতরে মুক্ত ইলেকট্রন না থাকার প্রমাণ' },
    { t: 'পালসার (Pulsar) বস্তুত কী ধরনের মহাজাগতিক বস্তু', ch: 'phys2_ch11_astronomy', ans: 'দ্রুত ঘূর্ণায়মান শক্তিশালী চৌম্বকক্ষেত্রবিশিষ্ট নিউট্রন তারা', why: 'মেরু দিয়ে নিয়মিত পালসে বেতার/এক্স-রে রশ্মি বিকিরণ করে', app: 'মহাকাশের নিখুঁত প্রাকৃতিক ঘড়ি ও নেভিগেশন' },
    { t: 'একই ধাতব গোলকের অভ্যন্তরীণ বিভব ও পৃষ্ঠ বিভবের সম্পর্ক', ch: 'phys2_ch2_static_elec', ans: 'সমান (V_inside = V_surface = kQ/R)', why: 'গোলকের ভেতরে তড়িৎ ক্ষেত্র শূন্য বলে বিভবের নতি শূন্য', app: 'ভ্যান ডি গ্রাফ জেনারেটর উচ্চ বিভব সঞ্চয়' },
  ];
  phys2Matrix.forEach((pm, idx) => {
    const d1 = phys2Matrix[(idx + 7) % phys2Matrix.length];
    const d2 = phys2Matrix[(idx + 17) % phys2Matrix.length];
    const d3 = phys2Matrix[(idx + 29) % phys2Matrix.length];
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `পদার্থবিজ্ঞান ২য় পত্রের '${pm.t}' বিষয়ে সঠিক সিদ্ধান্ত কোনটি?`,
        correct: pm.ans,
        distractors: [d1.ans, d2.ans, d3.ans],
        explanation: `${pm.t} ⇒ ${pm.ans} (${pm.why})।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · মৌলিক ধারণা ও সিদ্ধান্ত',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'dental',
        question: `'${pm.ans}' সিদ্ধান্তটি নিচের কোন তত্ত্ব বা নীতির সরাসরি ফলাফল?`,
        correct: pm.t,
        distractors: [d1.t, d2.t, d3.t],
        explanation: `${pm.t}: ${pm.ans}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · নীতি ও সূত্র ম্যাচিং',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `পদার্থবিজ্ঞানে '${pm.t}' তত্ত্বের মূল ভৌত ব্যাখ্যা কী?`,
        correct: pm.why,
        distractors: [d1.why, d2.why, d3.why],
        explanation: `${pm.t}: ${pm.why}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · তাত্ত্বিক বিশ্লেষণ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'medical',
        question: `বাস্তব প্রযুক্তি বা চিকিৎসাবিজ্ঞানে '${pm.t}' নীতির প্রধান প্রয়োগ কোনটি?`,
        correct: pm.app,
        distractors: [d1.app, d2.app, d3.app],
        explanation: `${pm.t}-এর গুরুত্বপূর্ণ প্রয়োগ হলো ${pm.app}।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · ব্যবহারিক ও মেডিকেল প্রয়োগ',
      })
    );
  });

  return list;
}
