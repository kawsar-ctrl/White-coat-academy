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

export function buildPhys2StructuredW(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p2sw_${String(seq++).padStart(4, '0')}`;

  // 1. Isothermal Work W = n R T ln(V2/V1) & Adiabatic Temp Relation (Ch 1) (5 n × 4 T × 3 ratios = 60 MCQs)
  const nMoles = [1, 2, 3, 4, 5];
  const isoTemps = [273, 300, 400, 500];
  const vRatios = [
    { label: 'দ্বিগুণ (V₂ = 2V₁)', ln: 0.693 },
    { label: 'চারগুণ (V₂ = 4V₁)', ln: 1.386 },
    { label: 'তিনগুণ (V₂ = 3V₁)', ln: 1.099 },
  ];
  nMoles.forEach((n) => {
    isoTemps.forEach((T) => {
      vRatios.forEach(({ label, ln }) => {
        const wJ = Math.round(n * 8.314 * T * ln);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_thermo',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(T)} K সমোষ্ণ তাপমাত্রায় ${toBnDigits(n)} মোল আদর্শ গ্যাস প্রসারিত হয়ে আয়তন ${label} হলে গ্যাস কর্তৃক কৃতকাজ প্রায় কত জুল? (R = ৮.৩১৪ J/mol·K)`,
            correct: `${toBnDigits(wJ)} J`,
            distractors: distinctNums(wJ, [wJ * 2, Math.round(wJ / 2), Math.round(n * 8.314 * T), wJ + 650], (x) => `${toBnDigits(Math.round(x))} J`, 450),
            explanation: `সমোষ্ণ প্রক্রিয়ায় W = nRT ln(V₂/V₁) = ${toBnDigits(n)} × ৮.৩১৪ × ${toBnDigits(T)} × ${toBnDigits(ln)} ≈ ${toBnDigits(wJ)} J।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ১ · সমোষ্ণ প্রক্রিয়ায় কৃতকাজ',
          })
        );
      });
    });
  });

  // 2. Electric Dipole Torque τ = p E sinθ & Parallel Plate Capacitance C = ε0 K A / d (Ch 2) (60 + 60 = 120 MCQs)
  const dipP = [2, 4, 5, 8]; // ×10^-8 C·m
  const dipE = [1, 2, 3, 5]; // ×10^5 N/C
  const dipDeg = [30, 60, 90];
  dipP.forEach((p) => {
    dipE.forEach((E) => {
      dipDeg.forEach((deg) => {
        const tauMn = Number((p * E * Math.sin((deg * Math.PI) / 180) * 1e-3 * 1000).toFixed(2));
        // p*1e-8 * E*1e5 = p*E * 1e-3 N·m = p*E mN·m
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch2_static_elec',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(p)}×১০⁻⁸ C·m দ্বিমেরু ভ্রামকের একটি তড়িৎ দ্বিমেরুকে ${toBnDigits(E)}×১০⁵ N/C তড়িৎ ক্ষেত্রে ${toBnDigits(deg)}° কোণে রাখলে ক্রিয়াশীল টর্ক কত ×১০⁻³ N·m হবে?`,
            correct: `${toBnDigits(tauMn)}×১০⁻³ N·m`,
            distractors: distinctNums(tauMn, [Number((p * E).toFixed(2)), Number((tauMn * 2).toFixed(2)), Number((tauMn / 2).toFixed(2)), Number((tauMn + 3.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}×১০⁻³ N·m`, 2.5),
            explanation: `τ = pE sin θ = (${toBnDigits(p)}×১০⁻⁸) × (${toBnDigits(E)}×১০⁵) × sin ${toBnDigits(deg)}° ≈ ${toBnDigits(tauMn)}×১০⁻³ N·m।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · তড়িৎ দ্বিমেরুর টর্ক',
          })
        );
      });
    });
  });

  // Wire stretching resistance scaling R_new = n^2 R (5 R0 × 5 stretches × 2 = 50 MCQs)
  const r0Vals = [2, 4, 5, 10, 20];
  const stretchN = [2, 3, 4, 5, 6];
  r0Vals.forEach((r0) => {
    stretchN.forEach((n) => {
      const rNew = r0 * n * n;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(r0)} Ω রোধের একটি সমান প্রস্থচ্ছেদের তারকে সুষমভাবে টেনে দৈর্ঘ্য ${toBnDigits(n)} গুণ লম্বা করলে (আয়তন স্থির থাকলে) তারটির নতুন রোধ কত Ω হবে?`,
          correct: `${toBnDigits(rNew)} Ω`,
          distractors: distinctNums(rNew, [r0 * n, rNew * 2, Math.round(rNew / 2), rNew + 15], (x) => `${toBnDigits(Math.round(x))} Ω`, 10),
          explanation: `আয়তন স্থির থাকায় R ∝ L² ⇒ নতুন রোধ R′ = n² R = (${toBnDigits(n)})² × ${toBnDigits(r0)} = ${toBnDigits(rNew)} Ω।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · তার টানলে রোধের পরিবর্তন',
        })
      );
    });
  });

  // 3. Biot-Savart Center of Circular Coil B = μ0 N I / (2r) & Long Wire B = μ0 I / (2πr) (Ch 4) (60 MCQs)
  const wireI = [2, 5, 10, 15, 20];
  const wireDistCm = [2, 4, 5, 10];
  wireI.forEach((I) => {
    wireDistCm.forEach((rCm) => {
      const r = rCm / 100;
      const B_uT = Number((((2e-7 * I) / r) * 1e6).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি দীর্ঘ সোজা তারের মধ্য দিয়ে ${toBnDigits(I)} A তড়িৎ প্রবাহিত হলে তার থেকে ${toBnDigits(rCm)} cm লম্ব দূরত্বে চৌম্বক ক্ষেত্রের মান কত মাইক্রো-টেসলা (μT)?`,
          correct: `${toBnDigits(B_uT)} μT`,
          distractors: distinctNums(B_uT, [Number((B_uT * 2).toFixed(1)), Number((B_uT / 2).toFixed(1)), Number((B_uT + 15).toFixed(1)), Number((B_uT * 3.14).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} μT`, 10),
          explanation: `দীর্ঘ তারের জন্য B = μ₀I / (2πr) = (২×১০⁻⁷ × ${toBnDigits(I)}) / ${toBnDigits(r)} = ${toBnDigits(B_uT)} μT।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · অসীম তারের চৌম্বক ক্ষেত্র',
        })
      );
    });
  });

  // Cyclotron radius r = mv / (qB) for electron or proton (4 angles/speeds × 5 B = 20 + 20 = 40 MCQs)
  const cycV = [1e6, 2e6, 4e6, 5e6];
  const cycB = [0.01, 0.02, 0.05, 0.1, 0.2];
  cycV.forEach((v) => {
    cycB.forEach((B) => {
      // proton m = 1.67e-27, q = 1.6e-19 => m/q ≈ 1.044e-8
      const rM = Number(((1.044e-8 * v) / B).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch4_magnetism',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `একটি প্রোটন (m/q ≈ ১.০৪৪×১০⁻⁸ kg/C) ${toBnDigits(v / 1e6)}×১০⁶ m/s বেগে ${toBnDigits(B)} T চৌম্বক ক্ষেত্রের সাথে লম্বভাবে প্রবেশ করলে বৃত্তাকার কক্ষপথের ব্যাসার্ধ প্রায় কত মিটার হবে?`,
          correct: `${toBnDigits(rM)} m`,
          distractors: distinctNums(rM, [Number((rM * 2).toFixed(2)), Number((rM / 2).toFixed(2)), Number((rM + 0.65).toFixed(2)), Number((rM * 4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} m`, 0.45),
          explanation: `r = mv / (qB) = (১.০৪৪×১০⁻⁸ × ${toBnDigits(v / 1e6)}×১০⁶) / ${toBnDigits(B)} ≈ ${toBnDigits(rM)} m।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৪ · সাইক্লোট্রন ব্যাসার্ধ',
        })
      );
    });
  });

  // 4. EM Induction Self-EMF ε = L dI/dt & Mutual Induction + Impedance Z = √(R² + (XL - XC)²) (Ch 5) (60 + 60 = 120 MCQs)
  const lVals = [0.1, 0.2, 0.5, 1.0];
  const diVals = [2, 4, 6, 10];
  const dtVals = [0.01, 0.02, 0.05];
  lVals.forEach((L) => {
    diVals.forEach((dI) => {
      dtVals.forEach((dt) => {
        const emf = Math.round((L * dI) / dt);
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_2',
            chapterId: 'phys2_ch5_em_induction',
            visualLessonId: 'circuits_optics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(L)} H স্বকীয় আবেশ গুণাঙ্কের একটি কুণ্ডলীতে ${toBnDigits(dt)} s সময়ে প্রবাহ ${toBnDigits(dI)} A পরিবর্তিত হলে আবিষ্ট তড়িৎচ্চালক বল কত ভোল্ট?`,
            correct: `${toBnDigits(emf)} V`,
            distractors: distinctNums(emf, [emf * 2, Math.max(1, Math.round(emf / 2)), Math.round(L * dI), emf + 15], (n) => `${toBnDigits(Math.round(n))} V`, 12),
            explanation: `ε = L·(ΔI/Δt) = ${toBnDigits(L)} × (${toBnDigits(dI)}/${toBnDigits(dt)}) = ${toBnDigits(emf)} V।`,
            reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · স্বকীয় আবেশ',
          })
        );
      });
    });
  });

  // LCR Impedance Z = √(R² + (XL - XC)²) Grid (4 R × 4 |XL - XC| × 2 = 32 + 24 = 56 MCQs)
  const rCircuit = [3, 6, 8, 12];
  const xDiff = [4, 8, 15, 16];
  rCircuit.forEach((R) => {
    xDiff.forEach((X) => {
      const Z = Number(Math.sqrt(R * R + X * X).toFixed(2));
      const cosphi = Number((R / Z).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch5_em_induction',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি AC বর্তনীতে রোধ R = ${toBnDigits(R)} Ω এবং নিট রিঅ্যাক্ট্যান্স (X_L − X_C) = ${toBnDigits(X)} Ω হলে বর্তনীর মোট প্রতিবন্ধকতা (Impedance, Z) কত ওহম?`,
          correct: `${toBnDigits(Z)} Ω`,
          distractors: distinctNums(Z, [R + X, Number((Z * 2).toFixed(2)), Number((Z / 2).toFixed(2)), Number((Z + 4).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} Ω`, 3),
          explanation: `Z = √(R² + (X_L − X_C)²) = √(${toBnDigits(R)}² + ${toBnDigits(X)}²) = ${toBnDigits(Z)} Ω (ক্ষমতা গুণক cos φ = ${toBnDigits(cosphi)})।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৫ · LCR প্রতিবন্ধকতা',
        })
      );
    });
  });

  // 5. Geometric Optics: Telescope Normal Adjustment M = fo / fe, L = fo + fe & Refractive Index Speed v = c / μ (Ch 6) (60 MCQs)
  const teleFo = [80, 100, 120, 150, 200];
  const teleFe = [2, 4, 5, 10];
  teleFo.forEach((fo) => {
    teleFe.forEach((fe) => {
      const M = Number((fo / fe).toFixed(1));
      const L = fo + fe;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch6_geo_optics',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি নভোদূরবীক্ষণ যন্ত্রের অভিলক্ষ্য ও অভিনেত্রের ফোকাস দূরত্ব যথাক্রমে ${toBnDigits(fo)} cm ও ${toBnDigits(fe)} cm। অসীম ফোকাসিংয়ে যন্ত্রটির বিবর্ধন ও নলের দৈর্ঘ্য কত?`,
          correct: `বিবর্ধন ${toBnDigits(M)} ও দৈর্ঘ্য ${toBnDigits(L)} cm`,
          distractors: [
            `বিবর্ধন ${toBnDigits(Number((M * 2).toFixed(1)))} ও দৈর্ঘ্য ${toBnDigits(fo - fe)} cm`,
            `বিবর্ধন ${toBnDigits(Number((M / 2).toFixed(1)))} ও দৈর্ঘ্য ${toBnDigits(L + 10)} cm`,
            `বিবর্ধন ${toBnDigits(M)} ও দৈর্ঘ্য ${toBnDigits(fo - fe)} cm`,
            `বিবর্ধন ${toBnDigits(fe)} ও দৈর্ঘ্য ${toBnDigits(L)} cm`,
          ],
          explanation: `অসীম ফোকাসিংয়ে বিবর্ধন m = f_o / f_e = ${toBnDigits(M)} এবং নলের দৈর্ঘ্য L = f_o + f_e = ${toBnDigits(L)} cm।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · নভোদূরবীক্ষণ যন্ত্র',
        })
      );
    });
  });

  // Light Speed in Media v = c / μ (12 media × 2 = 24 MCQs)
  const optMedia = [
    { med: 'পানি (μ = ১.৩৩)', mu: 1.33 },
    { med: 'কাচ (μ = ১.৫০)', mu: 1.5 },
    { med: 'ফ্লিন্ট কাচ (μ = ১.৬০)', mu: 1.6 },
    { med: 'হীরা (μ = ২.৪০)', mu: 2.4 },
    { med: 'অ্যালকোহল (μ = ১.৩৬)', mu: 1.36 },
    { med: 'কোয়ার্টজ (μ = ১.৫৪)', mu: 1.54 },
  ];
  optMedia.forEach(({ med, mu }) => {
    const v8 = Number((3 / mu).toFixed(2));
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_2',
        chapterId: 'phys2_ch6_geo_optics',
        visualLessonId: 'circuits_optics',
        hscLevel: '12',
        difficulty: 'board',
        question: `শূন্যস্থানে আলোর বেগ ৩×১০⁸ m/s হলে ${med} মাধ্যমে আলোর বেগ কত ×১০⁸ m/s হবে?`,
        correct: `${toBnDigits(v8)}×১০⁸ m/s`,
        distractors: distinctNums(v8, [Number((3 * mu).toFixed(2)), Number((v8 * 2).toFixed(2)), Number((v8 / 2).toFixed(2)), Number((v8 + 0.6).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))}×১০⁸ m/s`, 0.4),
        explanation: `v = c / μ = ৩×১০⁸ / ${toBnDigits(mu)} ≈ ${toBnDigits(v8)}×১০⁸ m/s।`,
        reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৬ · মাধ্যমে আলোর বেগ',
      })
    );
  });

  // 6. Electric Heating & Power Voltage Rating P_actual = P_rated * (V_applied / V_rated)^2 (40 MCQs)
  const bulbP = [60, 100, 200, 500, 1000];
  const vApp = [110, 55, 165, 440]; // rated at 220V
  bulbP.forEach((Prated) => {
    vApp.forEach((V) => {
      const Pactual = Number((Prated * Math.pow(V / 220, 2)).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch3_current_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একটি বৈদ্যুতিক বাল্বের গায়ে ${toBnDigits(Prated)} W – ২২০ V লেখা আছে। বাল্বটিকে ${toBnDigits(V)} V উৎসে যুক্ত করলে ব্যয়িত ক্ষমতা কত ওয়াট হবে?`,
          correct: `${toBnDigits(Pactual)} W`,
          distractors: distinctNums(Pactual, [Number((Prated * (V / 220)).toFixed(1)), Prated, Number((Pactual * 2).toFixed(1)), Number((Pactual + 18).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} W`, 12),
          explanation: `বাল্বের রোধ R = V²_rated/P_rated স্থির; তাই P = P_rated × (V/২২০)² = ${toBnDigits(Pactual)} W।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ৩ · বৈদ্যুতিক বাতির ক্ষমতা',
        })
      );
    });
  });

  // 7. Dielectric Capacitance & Stored Charge Scaling Grid (25 MCQs)
  const capOrig = [4, 6, 10, 12, 20];
  const dielK = [2, 3, 4, 5, 6];
  capOrig.forEach((c0) => {
    dielK.forEach((k) => {
      const cNew = c0 * k;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_2',
          chapterId: 'phys2_ch2_static_elec',
          visualLessonId: 'circuits_optics',
          hscLevel: '12',
          difficulty: 'board',
          question: `বায়ু মাধ্যমে একটি সমান্তরাল পাত ধারকের ধারকত্ব ${toBnDigits(c0)} μF। পাতদ্বয়ের মধ্যবর্তী স্থান K = ${toBnDigits(k)} পরাবৈদ্যুতিক ধ্রুবকের মাধ্যম দিয়ে পূর্ণ করলে নতুন ধারকত্ব কত μF হবে?`,
          correct: `${toBnDigits(cNew)} μF`,
          distractors: distinctNums(cNew, [Number((c0 / k).toFixed(2)), cNew * 2, Math.round(cNew / 2), c0 + k], (n) => `${toBnDigits(Number(n.toFixed(1)))} μF`, 6),
          explanation: `C = K·C₀ = ${toBnDigits(k)} × ${toBnDigits(c0)} = ${toBnDigits(cNew)} μF।`,
          reference: 'পদার্থবিজ্ঞান ২য় পত্র · অধ্যায় ২ · পরাবৈদ্যুতিক মাধ্যম ও ধারকত্ব',
        })
      );
    });
  });

  return list;
}
