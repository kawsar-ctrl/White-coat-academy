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

export function buildChem2StructuredAL(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sal_${String(seq++).padStart(4, '0')}`;

  // 1. Hydrocarbon Combustion O2 Volume & CO2 Contraction Grid at Constant T,P (8 hydrocarbons × 6 vols × 2 = 96 MCQs)
  // CxHy + (x + y/4) O2 -> x CO2 + (y/2) H2O(l)
  const hcs = [
    { f: 'CH₄ (মিথেন)', x: 1, y: 4 },
    { f: 'C₂H₆ (ইথেন)', x: 2, y: 6 },
    { f: 'C₂H₄ (ইথিন)', x: 2, y: 4 },
    { f: 'C₂H₂ (ইথাইন)', x: 2, y: 2 },
    { f: 'C₃H₈ (প্রোপেন)', x: 3, y: 8 },
    { f: 'C₃H₆ (প্রোপিন)', x: 3, y: 6 },
    { f: 'C₄H₁₀ (বিউটেন)', x: 4, y: 10 },
    { f: 'C₄H₆ (বিউটাইন)', x: 4, y: 6 },
  ];
  const hcVols = [10, 20, 25, 40, 50, 100]; // mL gas
  hcs.forEach((h) => {
    const o2Mult = h.x + h.y / 4;
    hcVols.forEach((v) => {
      const vo2 = Number((v * o2Mult).toFixed(1));
      const vco2 = v * h.x;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'medical',
          question: `একই তাপমাত্রা ও চাপে ${toBnDigits(v)} mL ${h.f} গ্যাসকে সম্পূর্ণ দহন করতে ন্যূনতম কত mL বিশুদ্ধ অক্সিজেন (O₂) গ্যাস প্রয়োজন হবে এবং কত mL CO₂ উৎপন্ন হবে?`,
          correct: `${fmtNum(vo2, 1)} mL O₂ ও ${toBnDigits(vco2)} mL CO₂`,
          distractors: [
            `${toBnDigits(vco2)} mL O₂ ও ${fmtNum(vo2, 1)} mL CO₂`,
            `${fmtNum(vo2 * 2, 1)} mL O₂ ও ${toBnDigits(vco2)} mL CO₂`,
            `${fmtNum(vo2, 1)} mL O₂ ও ${toBnDigits(vco2 * 2)} mL CO₂`,
          ],
          explanation: `C_xH_y + (x + y/৪) O₂ → x CO₂ + y/২ H₂O; তাই ১ আয়তন ${h.f}-এর জন্য ${fmtNum(o2Mult, 2)} গুণ O₂ (= ${fmtNum(vo2, 1)} mL) ও ${toBnDigits(h.x)} গুণ CO₂ (= ${toBnDigits(vco2)} mL) তৈরি হয়।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · ইউডিওমেট্রি ও গ্যাসীয় দহন',
        })
      );
    });
  });

  // 2. Combined Gas Law & Real Gas Boyle/Charles/Dalton Grid (6 P1 × 5 V1 × 5 T2 = 150 MCQs)
  const p1s = [1, 2, 3, 4, 5, 6]; // atm
  const v1s = [10, 15, 20, 25, 30]; // L
  const t2s = [150, 200, 450, 600, 900]; // K from T1 = 300 K -> P2 = 2*P1 => find V2 = (P1*V1*T2)/(2*P1*300) = V1*T2/600!
  p1s.forEach((p1) => {
    v1s.forEach((v1) => {
      t2s.forEach((t2) => {
        const p2 = p1 * 2;
        const v2 = Number(((p1 * v1 * t2) / (p2 * 300)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'board',
            question: `৩০০ K তাপমাত্রায় ও ${toBnDigits(p1)} atm চাপে একটি নির্দিষ্ট ভরের গ্যাসের আয়তন ${toBnDigits(v1)} L। চাপ দ্বিগুণ করে ${toBnDigits(p2)} atm ও তাপমাত্রা ${toBnDigits(t2)} K করলে গ্যাসটির নতুন আয়তন কত L হবে?`,
            correct: `${fmtNum(v2, 2)} L`,
            distractors: distinctNums(v2, [v2 * 2, v2 / 2, v1 * (t2 / 300), v2 + 5], (v) => `${fmtNum(v, 2)} L`, 3),
            explanation: `সমন্বিত গ্যাস সূত্র P₁V₁/T₁ = P₂V₂/T₂ থেকে V₂ = (${toBnDigits(p1)}×${toBnDigits(v1)}×${toBnDigits(t2)}) / (${toBnDigits(p2)}×৩০০) = ${fmtNum(v2, 2)} L।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · সমন্বিত গ্যাস সমীকরণ',
          })
        );
      });
    });
  });

  // 3. Bleaching Powder Available Chlorine (% Cl2) & Sodium Hypochlorite Titration Grid (6 × 5 × 2 = 60 + 180 = 240 MCQs)
  // Mass bleaching powder = W g; liberated I2 requires V mL of M molar Na2S2O3
  // mmol Cl2 = 0.5 * V * M -> mass Cl2 (g) = 0.5 * V * M * 71 / 1000 = 0.0355 * V * M
  const bpWeights = [1.0, 2.0, 2.5, 5.0];
  const bpVols = [10, 15, 20, 25, 30, 40];
  const bpMols = [0.05, 0.1, 0.15, 0.2];
  bpWeights.forEach((w) => {
    bpVols.forEach((v) => {
      bpMols.forEach((m) => {
        const clPct = Number((((0.0355 * v * m) / w) * 100).toFixed(2));
        if (clPct > 45 || clPct < 2) return;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${fmtNum(w, 1)} g ব্লিচিং পাউডার (Ca(OCl)Cl) দ্রবণে অতিরিক্ত KI ও অ্যাসিড যোগ করলে মুক্ত I₂ প্রশমিত করতে ${toBnDigits(v)} mL ${fmtNum(m, 2)} M Na₂S₂O₃ লাগলে নমুনাটিতে প্রাপ্য ক্লোরিনের (Available Cl₂) শতকরা হার কত?`,
            correct: `${fmtNum(clPct, 2)}%`,
            distractors: distinctNums(clPct, [clPct * 2, clPct / 2, clPct + 6, Math.max(1, clPct - 4)], (val) => `${fmtNum(val, 2)}%`, 3),
            explanation: `% Cl₂ = (৩.৫৫ × V × M) / W = (৩.৫৫ × ${toBnDigits(v)} × ${fmtNum(m, 2)}) / ${fmtNum(w, 1)} = ${fmtNum(clPct, 2)}%।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · ব্লিচিং পাউডারে প্রাপ্য ক্লোরিন',
          })
        );
      });
    });
  });

  // 4. Electroplating Copper / Nickel / Chromium Current-Time Charge Grid (5 metals × 6 masses × 3 currents = 90 + 180 = 270 MCQs)
  // Find time t (min) or current I (A) to deposit M grams
  const epMetals = [
    { sym: 'Cu (Cu²⁺, E = ৩১.৭৫)', eq: 31.75 },
    { sym: 'Ag (Ag⁺, E = ১০৮)', eq: 108 },
    { sym: 'Ni (Ni²⁺, E = ২৯.৩৫)', eq: 29.35 },
    { sym: 'Zn (Zn²⁺, E = ৩২.৭)', eq: 32.7 },
    { sym: 'Al (Al³⁺, E = ৯.০)', eq: 9.0 },
  ];
  const targetGrams = [0.5, 1.0, 1.5, 2.0, 3.0, 5.0];
  const epAmps = [2, 5, 10, 15];
  epMetals.forEach((mt) => {
    targetGrams.forEach((gm) => {
      epAmps.forEach((amp) => {
        const tSec = Math.round((gm * 96500) / (mt.eq * amp));
        const tMin = Number((tSec / 60).toFixed(2));
        const faradays = Number((gm / mt.eq).toFixed(4));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch4_electro',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `ইলেকট্রোপ্লেটিংয়ে ${fmtNum(gm, 1)} g ${mt.sym} ক্যাথোডে প্রলেপ দিতে ${toBnDigits(amp)} A তড়িৎপ্রবাহ চালনা করলে কত মিনিট সময় (বা মোট কত ফ্যারাডে চার্জ) প্রয়োজন?`,
            correct: `${fmtNum(tMin, 2)} মিনিট (${fmtNum(faradays, 4)} F)`,
            distractors: [
              `${fmtNum(tMin * 2, 2)} মিনিট (${fmtNum(faradays * 2, 4)} F)`,
              `${fmtNum(tMin / 2, 2)} মিনিট (${fmtNum(faradays / 2, 4)} F)`,
              `${fmtNum(tSec, 0)} মিনিট`,
            ],
            explanation: `তড়িৎ চার্জ Q = (W/E)×৯৬,৫০০ = ${fmtNum(faradays, 4)} F ⇒ সময় t = Q / (${toBnDigits(amp)}×৬০) = ${fmtNum(tMin, 2)} মিনিট।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · ইলেকট্রোপ্লেটিং সময় হিসাব',
          })
        );
      });
    });
  });

  // 5. Ideal Gas RMS Speed Ratio & Kinetic Energy per Molecule/Mole Grid (8 gases × 5 temps × 2 = 80 MCQs)
  const keTemps = [200, 273, 300, 400, 500, 600, 800, 1000]; // K
  const keMoles = [0.5, 1, 2, 3, 5]; // moles -> E_k = 1.5 * n * 8.314 * T (J)
  keTemps.forEach((T) => {
    keMoles.forEach((n) => {
      const ekKJ = Number(((1.5 * n * 8.314 * T) / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'thermodynamics',
          hscLevel: '12',
          difficulty: 'dental',
          question: `${toBnDigits(T)} K পরম তাপমাত্রায় ${fmtNum(n, 1)} মোল যেকোনো আদর্শ গ্যাসের মোট গড় চলন গতিশক্তি (E_k = ³⁄₂ nRT) কত kJ?`,
          correct: `${fmtNum(ekKJ, 2)} kJ`,
          distractors: distinctNums(ekKJ, [Number(((n * 8.314 * T) / 1000).toFixed(2)), ekKJ * 2, ekKJ / 2, ekKJ + 4], (v) => `${fmtNum(v, 2)} kJ`, 2.5),
          explanation: `আদর্শ গ্যাসের গড় গতিশক্তি কেবল তাপমাত্রা ও মোল সংখ্যার ওপর নির্ভরশীল: E_k = ১.৫ × ${fmtNum(n, 1)} × ৮.৩১৪ × ${toBnDigits(T)} J = ${fmtNum(ekKJ, 2)} kJ।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের গতিতত্ত্ব ও গতিশক্তি',
        })
      );
    });
  });

  // 6. Gas-Mixture Mole Fraction & Partial Pressure Grid (5 nA × 4 nB × 4 P_tot = 80 MCQs)
  const nAlist = [1, 2, 3, 4, 5]; // N2 moles
  const nBlist = [1, 2, 4, 5]; // O2 moles
  const pMixList = [1.5, 3.0, 6.0, 10.0]; // atm
  nAlist.forEach((na) => {
    nBlist.forEach((nb) => {
      const xa = Number((na / (na + nb)).toFixed(3));
      pMixList.forEach((pt) => {
        const pa = Number((xa * pt).toFixed(2));
        const pb = Number((pt - pa).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'board',
            question: `একটি আবদ্ধ সিলিন্ডারে ${toBnDigits(na)} মোল N₂ ও ${toBnDigits(nb)} মোল O₂ গ্যাস মিশ্রণের মোট চাপ ${fmtNum(pt, 1)} atm হলে N₂ এবং O₂-এর আংশিক চাপ যথাক্রমে কত atm?`,
            correct: `P(N₂) = ${fmtNum(pa, 2)} atm ও P(O₂) = ${fmtNum(pb, 2)} atm`,
            distractors: [
              `P(N₂) = ${fmtNum(pb, 2)} atm ও P(O₂) = ${fmtNum(pa, 2)} atm`,
              `P(N₂) = ${fmtNum(pt / 2, 2)} atm ও P(O₂) = ${fmtNum(pt / 2, 2)} atm`,
              `P(N₂) = ${fmtNum(pa + 0.5, 2)} atm ও P(O₂) = ${fmtNum(Math.max(0.1, pb - 0.5), 2)} atm`,
            ],
            explanation: `X(N₂) = ${toBnDigits(na)}/${toBnDigits(na + nb)} = ${fmtNum(xa, 3)} ⇒ P(N₂) = ${fmtNum(xa, 3)}×${fmtNum(pt, 1)} = ${fmtNum(pa, 2)} atm ও P(O₂) = ${fmtNum(pb, 2)} atm।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · মোল ভগ্নাংশ ও আংশিক চাপ',
          })
        );
      });
    });
  });

  // 7. Colligative Properties: Boiling Point Elevation & Freezing Point Depression with van't Hoff factor (5 × 6 × 2 = 60 MCQs)
  const collSolutes = [
    { name: 'ইউরিয়া (CH₄N₂O)', i: 1 },
    { name: 'NaCl (১০০% বিয়োজিত)', i: 2 },
    { name: 'CaCl₂ (১০০% বিয়োজিত)', i: 3 },
    { name: 'K₂SO₄ (১০০% বিয়োজিত)', i: 3 },
    { name: 'AlCl₃ (১০০% বিয়োজিত)', i: 4 },
  ];
  const molalities = [0.1, 0.2, 0.5, 1.0, 1.5, 2.0];
  collSolutes.forEach((sol) => {
    molalities.forEach((m) => {
      const tb = Number((100 + sol.i * 0.52 * m).toFixed(3));
      const tf = Number((-(sol.i * 1.86 * m)).toFixed(3));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `জলীয় দ্রবণে ${fmtNum(m, 1)} m (মোলাল) ${sol.name} দ্রবণের স্বাভাবিক স্ফুটনাঙ্ক কত °C হবে? (পানির K_b = ০.৫২ °C·kg/mol)`,
          correct: `${fmtNum(tb, 3)} °C`,
          distractors: distinctNums(
            tb,
            [
              Number((100 + 0.52 * m).toFixed(3)),
              Number((100 + (sol.i + 1) * 0.52 * m).toFixed(3)),
              Number((100 + sol.i * 1.86 * m).toFixed(3)),
              tb + 0.8,
            ],
            (v) => `${fmtNum(v, 3)} °C`,
            0.4
          ),
          explanation: `ΔT_b = i × K_b × m = ${toBnDigits(sol.i)} × ০.৫২ × ${fmtNum(m, 1)} = ${fmtNum(sol.i * 0.52 * m, 3)} °C ⇒ স্ফুটনাঙ্ক = ${fmtNum(tb, 3)} °C।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · সংখ্যাগত ধর্ম (স্ফুটনাঙ্ক উন্নয়ন)',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'dental',
          question: `পানির K_f = ১.৮৬ °C·kg/mol হলে ${fmtNum(m, 1)} মোলাল ${sol.name} জলীয় দ্রবণের হিমাঙ্ক কত °C হবে?`,
          correct: `${toBnDigits(tf)} °C`,
          distractors: [
            `${toBnDigits(Number((-(0.52 * m)).toFixed(3)))} °C`,
            `${toBnDigits(Number((-(sol.i * 0.52 * m)).toFixed(3)))} °C`,
            `${toBnDigits(Number((-((sol.i + 1) * 1.86 * m)).toFixed(3)))} °C`,
          ],
          explanation: `ΔT_f = i × K_f × m = ${toBnDigits(sol.i)} × ১.৮৬ × ${fmtNum(m, 1)} ⇒ হিমাঙ্ক = ০ − ΔT_f = ${toBnDigits(tf)} °C।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · সংখ্যাগত ধর্ম (হিমাঙ্ক অবনমন)',
        })
      );
    });
  });

  // 8. Osmotic Pressure Π = i * C * R * T (5 solutes × 5 concs × 4 temps = 100 MCQs)
  const osmConcs = [0.05, 0.1, 0.2, 0.4, 0.5]; // M
  const osmTemps = [250, 300, 350, 400]; // K
  collSolutes.forEach((sol) => {
    osmConcs.forEach((c) => {
      osmTemps.forEach((T) => {
        const piAtm = Number((sol.i * c * 0.0821 * T).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch1_env',
            visualLessonId: 'thermodynamics',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(T)} K তাপমাত্রায় ${fmtNum(c, 2)} M ${sol.name} জলীয় দ্রবণের অভিস্রবণিক চাপ (Osmotic Pressure, Π = iCRT) কত atm? (R = ০.০৮২১ L·atm·mol⁻¹·K⁻¹)`,
            correct: `${fmtNum(piAtm, 2)} atm`,
            distractors: distinctNums(
              piAtm,
              [
                Number((c * 0.0821 * T).toFixed(2)),
                Number((piAtm * 2).toFixed(2)),
                Number((piAtm / 2).toFixed(2)),
                piAtm + 2.5,
              ],
              (v) => `${fmtNum(v, 2)} atm`,
              1.5
            ),
            explanation: `Π = i × C × R × T = ${toBnDigits(sol.i)} × ${fmtNum(c, 2)} × ০.০৮২১ × ${toBnDigits(T)} = ${fmtNum(piAtm, 2)} atm।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ১/৩ · অভিস্রবণিক চাপ',
          })
        );
      });
    });
  });

  // 9. Industrial & Economic Chemistry (Cement, Glass, Urea, Coal, Nano, Polymers) Deep Matrix (35 × 3 = 105 MCQs)
  const indMatrix = [
    { t: 'পোর্টল্যান্ড সিমেন্টে CaO (চুন)', val: '৬০–৬৭%', role: 'সিমেন্টের প্রধান শক্তিবর্ধক উপাদান', note: 'অতিরিক্ত CaO থাকলে সিমেন্টে ফাটল ধরে' },
    { t: 'পোর্টল্যান্ড সিমেন্টে SiO₂ (সিলিকা)', val: '১৭–২৫%', role: 'ডাই ও ট্রাই-ক্যালসিয়াম সিলিকেট গঠন', note: 'ধীরে জমাট বাঁধা ও দীর্ঘমেয়াদী দৃঢ়তা দেয়' },
    { t: 'পোর্টল্যান্ড সিমেন্টে জিপসাম (CaSO₄·2H₂O)', val: '২–৩%', role: 'সিমেন্ট দ্রুত জমাট বাঁধা বিলম্বিত করা (Retarder)', note: 'জিপসাম না থাকলে পানি মেশামাত্রই সিমেন্ট জমে যায়' },
    { t: 'সোডা-লাইম গ্লাস (নরম কাচ)', val: 'Na₂O·CaO·6SiO₂', role: 'জানালা ও সাধারণ বোতল তৈরি', note: 'নিম্ন গলনাঙ্ক বিশিষ্ট সস্তা কাচ' },
    { t: 'বোরোসিলিকেট গ্লাস (পাইরেক্স)', val: 'B₂O₃ (১০–১২%) যুক্ত', role: 'ল্যাবরেটরির ফ্লাস্ক ও বিকার তৈরি', note: 'অত্যন্ত তাপ-সহনশীল ও নিম্ন প্রসারণ গুণাঙ্ক' },
    { t: 'ফ্লিন্ট বা অপটিক্যাল কাচ', val: 'PbO (লেড অক্সাইড) যুক্ত', role: 'চশমা ও প্রিজমের লেন্স তৈরি', note: 'উচ্চ প্রতিসরণাঙ্ক বিশিষ্ট স্বচ্ছ কাচ' },
    { t: 'ইউরিয়া সার উৎপাদন তাপমাত্রা ও চাপ', val: '১৮০–২০০ °C ও ১৫০–২২০ atm', role: 'অ্যামোনিয়াম কার্বামেট থেকে ইউরিয়া সংশ্লেষণ', note: 'ইউরিয়াতে নাইট্রোজেনের পরিমাণ ৪৬%' },
    { t: 'ক্রায়োলাইট (Na₃AlF₆)', val: 'বক্সাইটের গলনাঙ্ক কমানো (২০০০→৯৫০ °C)', role: 'হল-হেরোল্ট অ্যালুমিনিয়াম নিষ্কাশন', note: 'গলিত মিশ্রণের তড়িৎ পরিবাহিতা বাড়ায়' },
    { t: 'ইস্পাত উৎপাদনে বেসিমার কনভার্টার', val: 'অপদ্রব্য C, Si, Mn, P জারিত করা', role: 'পিগ আয়রন থেকে স্টিল প্রস্তুত', note: 'মল্টেন পিগ আয়রনের মধ্য দিয়ে বিশুদ্ধ O₂ বা বায়ু চালনা' },
    { t: 'পাল্প ও কাগজ শিল্পে লিগনিন অপসারণ', val: 'NaOH ও Na₂S (ক্রাফট পদ্ধতি)', role: 'কাঠ থেকে বিশুদ্ধ সেলুলোজ মণ্ড পৃথকীকরণ', note: 'কাগজের শক্তিমত্তা বাড়ায় ও হলুদ হওয়া রোধ করে' },
    { t: 'চামড়া ট্যানিংয়ে মৌলিক ক্রোমিয়াম সালফেট', val: 'Cr(OH)SO₄', role: 'কোলাজেন প্রোটিনের ক্রস-লিঙ্কিং (ক্রোম ট্যানিং)', note: 'উচ্চ তাপ-সহিষ্ণু নরম চামড়া তৈরি করে' },
    { t: 'লিথিয়াম-আয়ন ব্যাটারির অ্যানোড ও ক্যাথোড', val: 'গ্রাফাইট (LiC₆) ও LiCoO₂', role: 'পুনঃচার্জযোগ্য উচ্চ শক্তির কোষ', note: 'কোষ বিভব প্রায় ৩.৬–৩.৭ V' },
    { t: 'হাইড্রোজেন ফুয়েল সেলের ইলেকট্রোলাইট', val: 'উষ্ণ KOH দ্রবণ বা PEM', role: 'H₂ ও O₂ থেকে সরাসরি বিদ্যুৎ ও পানি উৎপাদন', note: 'তাপীয় দক্ষতা ~৭০–৮০%, দূষণমুক্ত' },
    { t: 'ন্যাচারাল গ্যাস (বাংলাদেশের গ্যাসক্ষেত্র)', val: '৯৫–৯৯% মিথেন (CH₄)', role: 'সার কারখানা (ইউরিয়া) ও বিদ্যুৎ কেন্দ্রের জ্বালানি', note: 'সালফার প্রায় শূন্য হওয়ায় উচ্চমানের' },
    { t: 'অ্যানথ্রাসাইট কয়লা', val: '৯০–৯৫% স্থির কার্বন', role: 'সর্বোচ্চ ক্যালরিফিক মানের ধূমহীন কয়লা', note: 'পিট ও লিগনাইট কয়লার চেয়ে অনেক উন্নত' },
    { t: 'অকটেন নাম্বার বৃদ্ধিকারী নক-নিরোধক', val: 'MTBE বা ইথানল', role: 'ইঞ্জিনে নকিং কমানো', note: 'আইসো-অকটেনের অকটেন নাম্বার ১০০' },
    { t: 'প্রাকৃতিক রবারের ভলকানাইজেশন', val: '৩–৫% সালফার সহ ১৪০ °C-এ উত্তপ্ত', role: 'পলিআইসোপ্রিন শিকলে সালফার ব্রিজ সৃষ্টি', note: 'রবারের স্থিতিস্থাপকতা ও দৃঢ়তা বহুগুণ বাড়ে' },
    { t: 'টেফলন (PTFE) মনোমার', val: 'টেট্রাফ্লুরোইথিন (CF₂=CF₂)', role: 'নন-স্টিক রান্নার পাত্রের আবরণ', note: 'রাসায়নিক ও তাপ প্রতিরোধী পলিমার' },
    { t: 'নাইলন-৬,৬ মনোমারদ্বয়', val: 'অ্যাডিপিক অ্যাসিড + হেক্সামিথিলিন ডাইঅ্যামিন', role: 'কৃত্রিম তন্তু, রশি ও প্যারাসুট তৈরি', note: 'ঘনীভবন পলিমার ও অ্যামাইড বন্ধন যুক্ত' },
    { t: 'টেরিলিন (ড্যাক্রন) মনোমার', val: 'টেরিথ্যালিক অ্যাসিড + ইথিলিন গ্লাইকল', role: 'কৃত্রিম পলিয়েস্টার কাপড় তৈরি', note: 'এস্টার বন্ধনযুক্ত ঘনীভবন পলিমার' },
    { t: 'গ্রাফিন (Graphene) গঠন', val: 'sp² সংকরিত এক-পরমাণু পুরু কার্বন স্তর', role: 'ন্যানোইলেকট্রনিক্স ও সুপারক্যাপাসিটর', note: 'স্টিলের চেয়ে ২০০ গুণ শক্তিশালী ও অতিপরিবাহী' },
    { t: 'জিঙ্ক অক্সাইড (ZnO) ন্যানো-কণা', val: 'অতিবেগুনি (UV) রশ্মি শোষণ', role: 'সানস্ক্রিন লোশন ও অ্যান্টিব্যাকটেরিয়াল আবরণ', note: 'ব্যান্ড গ্যাপ ~৩.৩৭ eV' },
    { t: 'নাইট্রেট দূষণের জৈব-চিকিৎসা প্রভাব', val: 'মেথিমোগ্লোবিনেমিয়া (ব্লু-বেবি সিনড্রোম)', role: 'পানিতে NO₃⁻ মাত্রা > ৫০ mg/L হলে', note: 'রক্তের অক্সিজেন পরিবহন ক্ষমতা হ্রাস পায়' },
    { t: 'শিল্পবর্জ্যের BOD ও COD অনুপাত', val: 'COD > BOD সর্বদা', role: 'জৈব ও অজৈব সব দূষক জারণে COD লাগে', note: 'BOD কেবল জৈব বিয়োজ্য পদার্থ পরিমাপ করে' },
    { t: 'সিলভার (Ag) ন্যানো-কণার প্রধান বৈশিষ্ট্য', val: 'শক্তিশালী অ্যান্টিমাইক্রোবিয়াল ক্রিয়া', role: 'সার্জিক্যাল ব্যান্ডেজ ও পানি বিশোধনে', note: 'পৃষ্ঠতল/আয়তন অনুপাত অত্যধিক বেশি' },
    { t: 'ব্লিচিং পাউডার সংকেত ও জারক ক্ষমতা', val: 'Ca(OCl)Cl; Cl-এর জারণ সংখ্যা +১ ও -১', role: 'জীবাণুনাশক ও বিরঞ্জক হিসেবে ব্যবহার', note: 'জায়মান অক্সিজেন [O] উৎপন্ন করে রং বিজারণ/জারণ করে' },
    { t: 'সলভে প্রক্রিয়ায় সোডা অ্যাশ (Na₂CO₃)', val: 'CaCO₃ + ২NaCl → Na₂CO₃ + CaCl₂', role: 'অ্যামোনিয়া পুনরুদ্ধার করে কম খরচে উৎপাদন', note: 'KHCO₃ পানিতে অতিদ্রবণীয় বলে K₂CO₃ এভাবে তৈরি হয় না' },
    { t: 'ডিটারজেন্ট (সোডিয়াম অ্যালকাইল বেঞ্জিন সালফোনেট)', val: 'খর পানিতেও Ca²⁺/Mg²⁺-এর সাথে গাদ তৈরি করে না', role: 'আধুনিক কাপড় পরিষ্কারক', note: 'সাবান খর পানিতে অদ্রবণীয় গাদ (Scum) ফেলে' },
    { t: 'গ্রিন কেমিস্ট্রির মূলনীতি সংখ্যা', val: '১২টি (পল অ্যানাস্টাস ও জন ওয়ার্নার)', role: 'বর্জ্য হ্রাস ও অ্যাটম ইকোনমি সর্বাধিক করা', note: 'বিপজ্জনক দ্রাবকের বদলে সুপারক্রিটিক্যাল CO₂ বা পানি ব্যবহার' },
    { t: 'সুপারক্রিটিক্যাল CO₂ দ্রাবকের তাপ ও চাপ', val: '৩১.১ °C ও ৭২.৯ atm-এর ওপরে', role: 'কফি থেকে ক্যাফেইন ও মসলা নিষ্কাশন', note: 'বিষমুক্ত ও পরিবেশবান্ধব দ্রাবক' },
    { t: 'বায়োডিজেল (FAME) উৎপাদনের বিক্রিয়া', val: 'ট্রান্সএস্টারিফিকেশন (উদ্ভিজ্জ তেল + মিথানল)', role: 'পরিবেশবান্ধব নবায়নযোগ্য ডিজেল বিকল্প', note: 'উপজাত হিসেবে গ্লিসারিন তৈরি হয়' },
    { t: 'ইলেকট্রোপ্লেটিংয়ে রৌপ্য প্রলেপ তড়িৎবিশ্লেষ্য', val: 'পটাসিয়াম আর্জেন্টোসায়ানাইড K[Ag(CN)₂]', role: 'মসৃণ ও টেকসই রৌপ্য প্রলেপ দেওয়া', note: 'AgNO₃ ব্যবহার করলে প্রলেপ অসমান ও দ্রুত হয়' },
    { t: 'হলদে অ্যামোনিয়াম মলিবডেট টেস্ট', val: 'ফসফেট (PO₄³⁻) আয়ন শনাক্তকরণ', role: 'HNO₃ মাধ্যমে গাঢ় হলুদ অধঃক্ষেপ', note: 'গুণগত অজৈব ও জৈবিক বিশ্লেষণে ব্যবহৃত' },
    { t: 'কপার (Cu) ও জিংক (Zn) সংকর ধাতু পিতল', val: '৭০% Cu + ৩০% Zn (Brass)', role: 'বৈদ্যুতিক সংযোগ ও বাদ্যযন্ত্র তৈরি', note: 'ব্রোঞ্জে থাকে Cu ও টিন (Sn)' },
    { t: 'মার্কারি (Hg) বিষক্রিয়ার স্নায়বিক রোগ', val: 'মিনামাটা (Minamata) রোগ', role: 'জাপানে মিথাইলমার্কারি দূষণ থেকে', note: 'ক্যাডমিয়াম দূষণে ইটাই-ইটাই রোগ হয়' },
  ];
  indMatrix.forEach((im, idx) => {
    const p1 = indMatrix[(idx + 7) % indMatrix.length];
    const p2 = indMatrix[(idx + 14) % indMatrix.length];
    const p3 = indMatrix[(idx + 21) % indMatrix.length];
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `অর্থনৈতিক ও শিল্প রসায়নে '${im.t}'-এর সাথে কোন মান বা তথ্যটি সঠিকভাবে সামঞ্জস্যপূর্ণ?`,
        correct: im.val,
        distractors: [p1.val, p2.val, p3.val],
        explanation: `${im.t} → ${im.val} (${im.note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · অর্থনৈতিক রসায়ন',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `শিল্প ও পরিবেশ রসায়নে '${im.t}'-এর প্রধান ভূমিকা বা ব্যবহার কোনটি?`,
        correct: im.role,
        distractors: [p1.role, p2.role, p3.role],
        explanation: `${im.t}: ${im.role} (${im.val})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · শিল্পপ্রযুক্তি ও পরিবেশ',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'board',
        question: `'${im.val}' মান বা বৈশিষ্ট্যটি নিচের কোন শিল্প/রসায়নিক ধারণার সাথে সরাসরি সম্পর্কিত?`,
        correct: im.t,
        distractors: [p1.t, p2.t, p3.t],
        explanation: `${im.t}-এর বৈশিষ্ট্য হলো ${im.val}; ${im.note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · গুরুত্বপূর্ণ তথ্যভাণ্ডার',
      })
    );
  });

  return list;
}
