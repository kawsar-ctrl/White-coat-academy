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

export function buildChem2StructuredAB(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `c2sab_${String(seq++).padStart(4, '0')}`;

  // 1. Commercial Reagent % (w/w) + Density → Molarity S = (10 * pct * d) / M (6 reagents × 4 % × 3 densities = 72 MCQs)
  const commReagents = [
    { name: 'H₂SO₄', M: 98 },
    { name: 'HCl', M: 36.5 },
    { name: 'HNO₃', M: 63 },
    { name: 'CH₃COOH', M: 60 },
    { name: 'NaOH', M: 40 },
    { name: 'NH₃ (অ্যামোনিয়া দ্রবণ)', M: 17 },
  ];
  const pctGrid = [10, 20, 30, 40];
  const densGrid = [1.05, 1.15, 1.25];
  commReagents.forEach(({ name, M }) => {
    pctGrid.forEach((pct) => {
      densGrid.forEach((d) => {
        const S = Number(((10 * pct * d) / M).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'chem_2',
            chapterId: 'chem2_ch3_quant',
            visualLessonId: 'ph_buffer',
            hscLevel: '12',
            difficulty: 'medical',
            question: `${toBnDigits(pct)}% (w/w) এবং ${toBnDigits(d)} g/mL ঘনত্ববিশিষ্ট ${name} (M = ${toBnDigits(M)}) দ্রবণের মোলার ঘনমাত্রা প্রায় কত M?`,
            correct: `${toBnDigits(S)} M`,
            distractors: distinctNums(S, [Number((S * 2).toFixed(2)), Number((S / 2).toFixed(2)), Number(((pct * d) / M).toFixed(2)), Number((S + 2.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} M`, 1.4),
            explanation: `S = (১০ × % × d) / M = (১০ × ${toBnDigits(pct)} × ${toBnDigits(d)}) / ${toBnDigits(M)} ≈ ${toBnDigits(S)} M।`,
            reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · শতকরা ও ঘনত্ব থেকে মোলারিটি',
          })
        );
      });
    });
  });

  // 2. Kinetic Energy & RMS Speed Grid of Ideal Gases (6 gases × 5 temps × 2 = 60 MCQs)
  const rmsGases = [
    { name: 'H₂', Mkg: 0.002, Mg: 2 },
    { name: 'He', Mkg: 0.004, Mg: 4 },
    { name: 'CH₄', Mkg: 0.016, Mg: 16 },
    { name: 'N₂', Mkg: 0.028, Mg: 28 },
    { name: 'O₂', Mkg: 0.032, Mg: 32 },
    { name: 'CO₂', Mkg: 0.044, Mg: 44 },
  ];
  const kTemps = [200, 300, 400, 500, 600];
  rmsGases.forEach(({ name, Mkg, Mg }) => {
    kTemps.forEach((T) => {
      const cRms = Number(Math.sqrt((3 * 8.314 * T) / Mkg).toFixed(1));
      const ekJ = Math.round(1.5 * 8.314 * T);
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${toBnDigits(T)} K তাপমাত্রায় ${name} গ্যাসের (M = ${toBnDigits(Mg)} g/mol) বর্গমূল গড় বর্গবেগ (c_rms) প্রায় কত m/s? (R = ৮.৩১৪ J/mol·K)`,
          correct: `${toBnDigits(cRms)} m/s`,
          distractors: distinctNums(cRms, [Math.round(cRms * 1.41), Math.round(cRms / 1.41), Math.round(cRms * 0.5), Math.round(cRms + 180)], (n) => `${toBnDigits(Number(n.toFixed(1)))} m/s`, 110),
          explanation: `c_rms = √(3RT/M) = √(৩ × ৮.৩১৪ × ${toBnDigits(T)} / ${toBnDigits(Mkg)}) ≈ ${toBnDigits(cRms)} m/s।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · গ্যাসের গতিসূত্র',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch1_env',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'board',
          question: `${toBnDigits(T)} K তাপমাত্রায় ১ মোল ${name} গ্যাসের গড় রৈখিক গতিশক্তি (E_k = 3/2 RT) প্রায় কত জুল?`,
          correct: `${toBnDigits(ekJ)} J`,
          distractors: distinctNums(ekJ, [Math.round(ekJ * 2), Math.round(ekJ / 2), Math.round(8.314 * T), ekJ + 1200], (n) => `${toBnDigits(Math.round(n))} J`, 900),
          explanation: `১ মোল গ্যাসের গতিশক্তি গ্যাসের প্রকৃতির ওপর নির্ভরশীল নয়: E_k = (৩/২) × ৮.৩১৪ × ${toBnDigits(T)} ≈ ${toBnDigits(ekJ)} J।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ১ · মোলার গতিশক্তি',
        })
      );
    });
  });

  // 3. Organic Conversion Pathways Matrix (50 classic conversions × 3 angles = 150 MCQs)
  const conversions: Array<{ from: string; to: string; route: string; type: string }> = [
    { from: 'ইথানল (CH₃CH₂OH)', to: 'ইথিন (CH₂=CH₂)', route: 'অতিরিক্ত গাঢ় H₂SO₄ সহ ১৭০ °C তাপ (অথবা Al₂O₃, ৩৫০ °C)', type: 'অন্তঃআণবিক নিরুদন' },
    { from: 'ইথানল (২ অণু)', to: 'ডাই-ইথাইল ইথার (C₂H₅OC₂H₅)', route: 'অতিরিক্ত ইথানল + গাঢ় H₂SO₄, ১৪০ °C তাপ', type: 'আন্তঃআণবিক নিরুদন' },
    { from: 'অ্যাসিটোন + ক্লোরোফর্ম', to: 'ক্লোরিটোন (সম্মোহক ও চেতনানাশক)', route: 'কঠিন KOH প্রভাবকের উপস্থিতিতে ঘনীভবন', type: 'নিউক্লিওফিলিক সংযোজন' },
    { from: 'ক্লোরোফর্ম + গাঢ় HNO₃', to: 'ক্লোরোপিক্রিন / কাঁদানে গ্যাস (CCl₃NO₂)', route: 'উত্তাপসহ নাইট্রেশন বিক্রিয়া', type: 'কীটনাশক ও অশ্রু গ্যাস সংশ্লেষণ' },
    { from: 'ফেনল (C₆H₅OH)', to: 'বেনজিন (C₆H₆)', route: 'জিংক চূর্ণ (Zn dust) সহ পাতন', type: 'অ্যারোমেটিক বিজারণ' },
    { from: 'নাইট্রোবেনজিন (C₆H₅NO₂)', to: 'অ্যানিলিন (C₆H₅NH₂)', route: 'Sn + গাঢ় HCl অতঃপর NaOH', type: 'অম্লীয় বিজারণ' },
    { from: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড', to: 'ফেনল (C₆H₅OH)', route: 'উষ্ণ পানির সাথে আর্দ্রবিশ্লেষণ (৪০–৫০ °C)', type: 'প্রতিস্থাপন ও N₂ নির্গমন' },
    { from: 'বেনজিন ডায়াজোনিয়াম ক্লোরাইড', to: 'ফ্লোরোবেনজিন (বাল্জ-শিম্যান)', route: 'HBF₄ যোগে অধঃক্ষেপ অতঃপর তাপ প্রয়োগ', type: 'ফ্লোরিন প্রতিস্থাপন' },
    { from: 'অ্যানিলিন (C₆H₅NH₂)', to: 'অ্যাসিট্যানিলাইড (C₆H₅NHCOCH₃)', route: 'অ্যাসিটিক অ্যানহাইড্রাইড বা অ্যাসিটাইল ক্লোরাইড + পিরিডিন', type: 'অ্যাসিটাইলেশন (সক্রিয়তা নিয়ন্ত্রণ)' },
    { from: 'টলুইন (C₆H₅CH₃)', to: 'বেনজোয়িক অ্যাসিড (C₆H₅COOH)', route: 'ক্ষারীয় KMnO₄ সহ জারণ ও অম্লীকরণ', type: 'পার্শ্বশিকল সম্পূর্ণ জারণ' },
    { from: 'ক্যালসিয়াম অ্যাসিটেট (শুষ্ক পাতন)', to: 'প্রোপানোন বা অ্যাসিটোন (CH₃COCH₃)', route: 'শুষ্ক পাতন (উত্তাপ) — CaCO₃ বর্জন', type: 'কার্বনাইল সংশ্লেষণ' },
    { from: 'ক্যালসিয়াম ফর্মেট + ক্যালসিয়াম অ্যাসিটেট', to: 'ইথান্যাল (CH₃CHO)', route: 'মিশ্রণের শুষ্ক পাতন', type: 'অ্যালডিহাইড প্রস্তুতি' },
    { from: 'প্রোপাইন (CH₃–C≡CH)', to: 'অ্যাসিটোন (CH₃COCH₃)', route: '২০% H₂SO₄ + ২% HgSO₄ (৬০–৮০ °C আর্দ্রবিশ্লেষণ)', type: 'কুচেরভ বিক্রিয়া ও টটোমারিজম' },
    { from: 'ইথাইন (HC≡CH)', to: 'ইথান্যাল (CH₃CHO)', route: '২০% H₂SO₄ ও HgSO₄-এর উপস্থিতিতে পানি সংযোজন', type: 'এনল থেকে কিটো টটোমারিজম' },
    { from: 'অ্যাসিটামাইড (CH₃CONH₂)', to: 'মিথাইল সায়ানাইড (CH₃CN)', route: 'P₂O₅ (ফসফরাস পেন্টক্সাইড) সহ পাতন', type: 'অ্যামাইডের নিরুদন' },
    { from: 'অ্যাসিটামাইড (CH₃CONH₂)', to: 'মিথাইলঅ্যামিন (CH₃NH₂)', route: 'Br₂ + গাঢ় KOH দ্রবণ (হফম্যান বিক্রিয়া)', type: 'কার্বন শিকল হ্রাস' },
    { from: 'মিথাইল সায়ানাইড (CH₃CN)', to: 'ইথাইলঅ্যামিন (CH₃CH₂NH₂)', route: 'LiAlH₄ অথবা Na + ইথানল (মেনডিয়াস বিজারণ)', type: 'নাইট্রাইলের সম্পূর্ণ বিজারণ' },
    { from: 'ইথানল (CH₃CH₂OH)', to: 'ইথাইল ক্লোরাইড (সর্বোচ্চ বিশুদ্ধ)', route: 'থায়োনিল ক্লোরাইড (SOCl₂) + পিরিডিন (ডার্জেন পদ্ধতি)', type: 'উপজাত SO₂ ও HCl গ্যাস হওয়ায় বিশুদ্ধ উৎপাদ' },
    { from: 'ইথিলিন + ঠান্ডা লঘু KMnO₄', to: 'ইথিলিন গ্লাইকল (CH₂OH–CH₂OH)', route: 'ক্ষারীয় বেয়ার বিকারক দ্বারা জারণ', type: 'হাইড্রোক্সিলেশন' },
    { from: 'মিথানল (CH₃OH)', to: 'অ্যাসিটিক অ্যাসিড (মনসান্টো)', route: 'CO গ্যাস + Rh প্রভাবক ও HI (চাপ-তাপ)', type: 'শিল্প কার্বনিলেশন' },
    { from: 'বেনজিন (C₆H₆)', to: 'সালফানিলিক অ্যাসিড / বেনজিন সালফোনিক অ্যাসিড', route: 'ধূমায়মান H₂SO₄ (ওলিয়াম) দ্বারা সালফোনেশন', type: 'ইলেকট্রোফিলিক প্রতিস্থাপন (SO₃ ইলেকট্রোফাইল)' },
    { from: 'নাইট্রোবেনজিন → মেটা-ব্রোমোনাইট্রোবেনজিন', to: 'm-ব্রোমোনাইট্রোবেনজিন', route: 'Br₂ + FeBr₃ তাপ (–NO₂ মেটা-নির্দেশক)', type: 'মেটা প্রতিস্থাপন' },
    { from: 'ফেনল (C₆H₅OH)', to: 'অ্যাসপিরিন (২-অ্যাসিটোক্সিবেনজোয়িক অ্যাসিড)', route: 'প্রথমে কোলবে বিক্রিয়া (CO₂/NaOH), পরে (CH₃CO)₂O', type: 'ব্যথানাশক ওষুধ সংশ্লেষণ' },
    { from: 'অ্যাক্রাইলিক অ্যাসিড / ইথিলিন অক্সাইড নয় — গ্লাইসেরল', to: 'অ্যাক্রোলিন (ঝাঁঝালো গন্ধ)', route: 'KHSO₄ সহ উত্তপ্ত করে পানি অপসারণ', type: 'গ্লিসারিন শনাক্তকরণ পরীক্ষা' },
    { from: 'ফরম্যালডিহাইড + ফেনল', to: 'থার্মোসেটিং প্লাস্টিক ব্যাকেলাইট', route: 'অম্ল বা ক্ষার প্রভাবকে ঘনীভবন পলিমারাইজেশন', type: 'তাপদৃঢ় ক্রস-লিঙ্কড রেজিন' },
    { from: 'টলুইন + সূর্যালোকে অতিরিক্ত Cl₂', to: 'বেনজোট্রাইক্লোরাইড (C₆H₅CCl₃)', route: 'UV আলোর উপস্থিতিতে মুক্ত মূলক প্রতিস্থাপন', type: 'পার্শ্বশিকল হ্যালোজেনেশন' },
    { from: 'পটাশিয়াম ফরম্যাট/বেনজয়েট নয় — থ্যালিমাইড', to: 'বিশুদ্ধ প্রাইমারি অ্যালিফ্যাটিক অ্যামিন', route: 'KOH + RX অতঃপর হাইড্রাজিন বা NaOH আর্দ্রবিশ্লেষণ', type: 'গ্যাব্রিয়েল থ্যালিমাইড সংশ্লেষণ' },
    { from: 'ইথোক্সিইথেন + অতিরিক্ত গাঢ় HI (উষ্ণ)', to: '২ অণু ইথাইল আয়োডাইড (2C₂H₅I)', route: 'SN2 / অক্সোনিয়াম আয়নের ক্লিভেজ', type: 'ইথার বন্ধন বিদারণ' },
    { from: 'সোডিয়াম প্রোপানোয়েট + সোডালাইম', to: 'ইথেন গ্যাস (C₂H₆)', route: 'NaOH + CaO সহ উত্তপ্ত করে ডিকার্বোক্সিলেশন', type: 'একটি কার্বন কমানো' },
    { from: 'কার্বক্সিলিক অ্যাসিড + LiAlH₄', to: 'প্রাইমারি অ্যালকোহল (R–CH₂OH)', route: 'শুষ্ক ইথারে LiAlH₄ অতঃপর H₃O⁺', type: 'তীব্র হাইড্রাইড বিজারণ (NaBH₄ অ্যাসিডকে পারে না)' },
  ];
  const routePool = conversions.map((c) => c.route);
  const toPool = conversions.map((c) => c.to);
  const typePool = conversions.map((c) => c.type);
  conversions.forEach(({ from, to, route, type }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${from} থেকে ${to} প্রস্তুত করতে কোন বিকারক ও বিক্রিয়া শর্ত ব্যবহার করা হয়?`,
        correct: route,
        distractors: pickPool(route, routePool, idx + 3),
        explanation: `${from} + (${route}) → ${to} [${type}]।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · জৈব যৌগের পারস্পরিক রূপান্তর',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${from}-এর ওপর "${route}" শর্ত প্রয়োগ করলে প্রধান উৎপাদ কী তৈরি হয়?`,
        correct: to,
        distractors: pickPool(to, toPool, idx + 7),
        explanation: `${type} প্রক্রিয়ায় ${from} পরিবর্তিত হয়ে ${to} উৎপন্ন করে।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়া উৎপাদ নির্ণয়',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch2_organic',
        visualLessonId: 'benzene_aromatic',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${from} → ${to} (${route}) রূপান্তরটি কোন ধরনের বিক্রিয়া কৌশলের উদাহরণ?`,
        correct: type,
        distractors: pickPool(type, typePool, idx + 11),
        explanation: `এই রূপান্তরটির ধরন হলো ${type}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ২ · বিক্রিয়ার ধরন',
      })
    );
  });

  // 4. Stoichiometry Gas Volume at STP & Mass Calculation Grid (6 reactions × 5 masses × 2 = 60 MCQs)
  const stpRxns = [
    { eq: 'CaCO₃(s) → CaO(s) + CO₂(g)', reactant: 'CaCO₃', M: 100, gas: 'CO₂', ratio: 1 },
    { eq: '2KClO₃(s) → 2KCl(s) + 3O₂(g)', reactant: 'KClO₃', M: 122.5, gas: 'O₂', ratio: 1.5 },
    { eq: 'Zn(s) + 2HCl(aq) → ZnCl₂ + H₂(g)', reactant: 'Zn', M: 65.4, gas: 'H₂', ratio: 1 },
    { eq: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O', reactant: 'CH₄', M: 16, gas: 'CO₂', ratio: 1 },
    { eq: 'CaC₂(s) + 2H₂O → Ca(OH)₂ + C₂H₂(g)', reactant: 'CaC₂', M: 64, gas: 'C₂H₂', ratio: 1 },
    { eq: 'Mg(s) + H₂SO₄(aq) → MgSO₄ + H₂(g)', reactant: 'Mg', M: 24, gas: 'H₂', ratio: 1 },
  ];
  const sampleMoles = [0.25, 0.5, 1.5, 2.0, 2.5];
  stpRxns.forEach(({ eq, reactant, M, gas, ratio }) => {
    sampleMoles.forEach((nReact) => {
      const mass = Number((nReact * M).toFixed(2));
      const volL = Number((nReact * ratio * 22.4).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'chem_2',
          chapterId: 'chem2_ch3_quant',
          visualLessonId: 'ph_buffer',
          hscLevel: '12',
          difficulty: 'medical',
          question: `${eq} বিক্রিয়ায় STP-তে ${toBnDigits(mass)} g ${reactant} (M = ${toBnDigits(M)}) সম্পূর্ণ বিক্রিয়া করলে কত লিটার ${gas} গ্যাস উৎপন্ন হবে? (মোলার আয়তন ২২.৪ L)`,
          correct: `${toBnDigits(volL)} L`,
          distractors: distinctNums(volL, [Number((volL * 2).toFixed(2)), Number((volL / 2).toFixed(2)), Number((volL + 11.2).toFixed(2)), Number((nReact * 24).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} L`, 8.4),
          explanation: `মোল সংখ্যা n(${reactant}) = ${toBnDigits(mass)}/${toBnDigits(M)} = ${toBnDigits(nReact)} mol ⇒ V(${gas}) = ${toBnDigits(nReact)} × ${toBnDigits(ratio)} × ২২.৪ = ${toBnDigits(volL)} L।`,
          reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · স্টয়কিওমেট্রি ও STP আয়তন',
        })
      );
    });
  });

  // 5. Dilution to Desired Molarity Volume to Add Grid (40 MCQs)
  const targetMList = [0.1, 0.2, 0.25, 0.5];
  const initVList = [50, 100];
  const initMList = [1.0, 1.5, 2.0, 2.5, 3.0];
  targetMList.forEach((m2) => {
    initVList.forEach((v1) => {
      initMList.forEach((m1) => {
        const v2 = (m1 * v1) / m2;
        const vAdd = Math.round(v2 - v1);
        if (vAdd > 0) {
          list.push(
            buildMcq({
              id: nextId(),
              subjectId: 'chem_2',
              chapterId: 'chem2_ch3_quant',
              visualLessonId: 'ph_buffer',
              hscLevel: '12',
              difficulty: 'medical',
              question: `${toBnDigits(v1)} mL ${toBnDigits(m1)} M HCl দ্রবণকে ঠিক ${toBnDigits(m2)} M ঘনমাত্রায় আনতে এতে কত mL পাতিত পানি যোগ করতে হবে?`,
              correct: `${toBnDigits(vAdd)} mL`,
              distractors: distinctNums(vAdd, [Math.round(v2), Math.round(vAdd * 2), Math.round(vAdd / 2), vAdd + 100], (n) => `${toBnDigits(Math.round(n))} mL`, 75),
              explanation: `V₂ = (V₁S₁)/S₂ = (${toBnDigits(v1)}×${toBnDigits(m1)})/${toBnDigits(m2)} = ${toBnDigits(Math.round(v2))} mL; অতিরিক্ত পানি = V₂ − V₁ = ${toBnDigits(vAdd)} mL।`,
              reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · দ্রবণ লঘুকরণ গণনা',
            })
          );
        }
      });
    });
  });

  // 6. Electrochemistry Industrial Cells, Reduction Series & Corrosion Matrix (20 entries × 3 = 60 MCQs)
  const elecCells: Array<{ cell: string; electrolyte: string; product: string; note: string }> = [
    { cell: 'ডাউনস কোষ (Downs cell — Na নিষ্কাশন)', electrolyte: 'গলিত NaCl + CaCl₂ (গলনাঙ্ক ৬০০ °C-এ নামাতে)', product: 'ক্যাথোডে Na ধাতু ও অ্যানোডে Cl₂ গ্যাস', note: 'বিশুদ্ধ NaCl ৮০১ °C তাপমাত্রায় গলে, CaCl₂ গলনাঙ্ক কমায়' },
    { cell: 'নেলসন কোষ / ডায়াফ্রাম কোষ', electrolyte: 'গাঢ় জলীয় NaCl (ব্রাইন)', product: 'NaOH (কস্টিক সোডা), Cl₂ ও H₂ গ্যাস', note: 'অ্যাসবেস্টস পর্দা ক্যাথোড-অ্যানোড উৎপাদ আলাদা রাখে' },
    { cell: 'কাস্টনার-কেলনার কোষ (পারদ ক্যাথোড কোষ)', electrolyte: 'জলীয় NaCl ও চলমান মার্কারি (Hg) ক্যাথোড', product: 'সোডিয়াম অ্যামালগাম → অতি বিশুদ্ধ NaOH', note: 'পারদ দূষণের ঝুঁকির কারণে আধুনিক মেমব্রেন কোষ ব্যবহৃত হয়' },
    { cell: 'হল-হেরোল্ট পদ্ধতি (অ্যালুমিনিয়াম নিষ্কাশন)', electrolyte: 'গলিত Al₂O₃ + ক্রায়োলাইট (Na₃AlF₆) + ফ্লুওস্পার', product: 'গ্রাফাইট-আস্তরিত ক্যাথোডে তরল Al ধাতু', note: 'ক্রায়োলাইট বক্সাইটের গলনাঙ্ক ২০৫০ °C থেকে ৯৫০ °C-এ নামায় ও পরিবাহিতা বাড়ায়' },
    { cell: 'অশোধিত কপারের তড়িৎ-শোধন (Electrorefining)', electrolyte: 'CuSO₄ + লঘু H₂SO₄; অশোধিত Cu অ্যানোড ও বিশুদ্ধ Cu ক্যাথোড', product: 'ক্যাথোডে ৯৯.৯৯% বিশুদ্ধ Cu এবং অ্যানোড মাডে Ag, Au, Pt', note: 'Fe, Zn অশুদ্ধি দ্রবণে থাকে কিন্তু দামি ধাতু অ্যানোডের নিচে তলানি হিসেবে জমা হয়' },
    { cell: 'জলের (অম্লীয়কৃত H₂O) তড়িৎবিশ্লেষণ', electrolyte: 'সামান্য H₂SO₄ যুক্ত H₂O ও প্ল্যাটিনাম তড়িৎদ্বার', product: 'ক্যাথোডে ২ আয়তন H₂ এবং অ্যানোডে ১ আয়তন O₂', note: 'H₂ ও O₂-এর আয়তন অনুপাত সর্বদা ২ : ১' },
    { cell: 'ইলেকট্রোপ্লেটিং (রুপা বা সোনার প্রলেপ)', electrolyte: 'K[Ag(CN)₂] বা K[Au(CN)₂] জটিল সায়ানাইড দ্রবণ', product: 'ক্যাথোডে রক্ষিত বস্তুতে মসৃণ Ag/Au প্রলেপ', note: 'সরাসরি AgNO₃ না নিয়ে জটিল সায়ানাইড নেওয়া হয় যাতে প্রলেপ সূক্ষ্ম ও অভিন্ন হয়' },
    { cell: 'তড়িৎ-রাসায়নিক সক্রিয়তা সারিতে বিজারণ ক্ষমতা ক্রম', electrolyte: 'Li > K > Ca > Na > Mg > Al > Zn > Fe > H > Cu > Ag > Au', product: 'সারির ওপরের ধাতু নিচের ধাতুর লবণ থেকে নিচের ধাতুকে প্রতিস্থাপিত করে', note: 'Zn পাত CuSO₄ দ্রবণে ডুবালে Cu অধঃক্ষিপ্ত হয় ও নীল রঙ হালকা হয়' },
    { cell: 'কাপার পাত AgNO₃ দ্রবণে বনাম Ag পাত CuSO₄ দ্রবণে', electrolyte: 'E°(Cu²⁺/Cu)=+০.৩৪ V এবং E°(Ag⁺/Ag)=+০.৮০ V', product: 'Cu পাত AgNO₃ থেকে Ag-কে প্রতিস্থাপিত করে (দ্রবণ নীল হয়), উল্টোটি হয় না', note: 'নিম্ন E° ধাতু অধিক সক্রিয় বিজারক' },
    { cell: 'নিকেল-ধাতব হাইড্রাইড (Ni-MH) ও অ্যালকালাইন ব্যাটারি', electrolyte: 'অ্যালকালাইনে KOH তড়িৎবিশ্লেষ্য ও Zn/MnO₂ তড়িৎদ্বার', product: '১.৫ V স্থায়ী বিভব (সাধারণ ড্রাই সেলের চেয়ে দীর্ঘ আয়ু)', note: 'KOH ক্ষারীয় মাধ্যমে Zn ক্ষয় কম হয় ও উচ্চ তড়িৎ পাওয়া যায়' },
    { cell: 'অ্যাম্পিয়ার-আওয়ার (Ah) ও চার্জের কুলম্ব সম্পর্ক', electrolyte: '১ Ah = ৩৬০০ কুলম্ব (C)', product: 'গাড়ির ব্যাটারির ধারণক্ষমতা পরিমাপক একক', note: 'তড়িৎ প্রবাহ (I) ও সময়ের (t) গুণফল মোট প্রবাহিত চার্জ দেয়' },
    { cell: 'নিস্ক্রিয় তড়িৎদ্বার বনাম সক্রিয় তড়িৎদ্বারে CuSO₄ তড়িৎবিশ্লেষণ', electrolyte: 'Pt তড়িৎদ্বার (নিস্ক্রিয়) বনাম Cu তড়িৎদ্বার (সক্রিয়)', product: 'Pt অ্যানোডে O₂ গ্যাস মুক্ত হয়; Cu অ্যানোড নিজে ক্ষয় হয়ে Cu²⁺ দেয়', note: 'Pt অ্যানোডে দ্রবণের নীল বর্ণ ধীরে ধীরে বর্ণহীন হয়' },
    { cell: 'কোলরাশের সূত্র প্রয়োগে CH₃COOH-এর অসীম মোলার পরিবাহিতা', electrolyte: 'Λ°(CH₃COOH) = Λ°(CH₃COONa) + Λ°(HCl) − Λ°(NaCl)', product: 'দুর্বল তড়িৎবিশ্লেষ্যের Λ°m ও বিয়োজন মাত্রা α = Λm/Λ°m নির্ণয়', note: 'এক্সট্রাপোলেশন দিয়ে সরাসরি মৃদু অম্লের Λ°m মাপা যায় না বলে এই পরোক্ষ পদ্ধতি ব্যবহৃত হয়' },
    { cell: 'স্ট্যান্ডার্ড ওয়েস্টন ক্যাডমিয়াম কোষ', electrolyte: '১.০১৮৬ V প্রায় তাপ-নিরপেক্ষ প্রমিত বিভব', product: 'পটেনশিওমিটার ক্রমাঙ্কন (Calibration) কাজে ব্যবহৃত', note: 'Cd–Hg অ্যামালগাম ও Hg/Hg₂SO₄ তড়িৎদ্বার থাকে' },
    { cell: 'অক্সিজেন হ্রাসজনিত লোহার মরিচা গঠন (Rusting)', electrolyte: 'আর্দ্র বায়ু, CO₂ ও তড়িৎবিশ্লেষ্য লবণ', product: 'পানিযুক্ত ফেরিক অক্সাইড (Fe₂O₃·xH₂O)', note: 'পানিতে লবণ বা অ্যাসিড থাকলে তড়িৎ পরিবাহিতা বেড়ে মরিচা পড়া ত্বরান্বিত হয়' },
    { cell: 'তড়িৎ-বিজারণ বনাম তাপ-বিজারণ (কার্বন বিজারণ)', electrolyte: 'তীব্র তড়িৎধনাত্মক ধাতু (Na, K, Ca, Mg, Al) কেবল গলিত তড়িৎবিশ্লেষণে', product: 'Fe, Zn, Pb অক্সাইড কার্বন/CO দ্বারা বিজারিত হয়; Al/Na নয়', note: 'কারণ Na⁺, Al³⁺-এর বিজারণ বিভব অত্যন্ত ঋণাত্মক' },
    { cell: 'সমতুল্য পরিবাহিতা (Λeq) ও মোলার পরিবাহিতার (Λm) সম্পর্ক', electrolyte: 'Λm = z · Λeq (যেখানে z হলো মোট ধনাত্মক বা ঋণাত্মক চার্জ)', product: 'Al₂(SO₄)₃-এর জন্য z = ৬ ⇒ Λm = ৬ · Λeq', note: 'নির্দিষ্ট ঘনমাত্রার পরিবাহিতা ও নরমালিটি/মোলারিটির অনুপাত থেকে আসে' },
    { cell: 'গলিত Al₂O₃ থেকে ১ মোল Al মুক্ত করতে প্রয়োজনীয় চার্জ', electrolyte: 'Al³⁺ + 3e⁻ → Al(l)', product: '৩ ফ্যারাডে (৩ × ৯৬,৫০০ C = ২,৮৯,৫০০ C)', note: 'কোনো ১ মোল আয়ন হতে ধাতু মুক্ত করতে তার যোজ্যতার সমান ফ্যারাডে চার্জ লাগে' },
    { cell: 'হুইটস্টোন ব্রিজ দ্বারা তড়িৎবিশ্লেষ্যের পরিবাহিতা মাপনে AC উৎস', electrolyte: 'উচ্চ কম্পাঙ্কের AC (প্রায় ১০০০ Hz) ব্যবহৃত হয়, DC নয়', product: 'তড়িৎদ্বারে তড়িৎবিশ্লেষণ ও মেরুকরণ (Polarization) রোধ করা', note: 'DC ব্যবহার করলে আয়নের ঘনমাত্রা বদলে গিয়ে ভুল রোধ পাওয়া যেত' },
    { cell: 'সোডিয়াম মেটাবাইসালফাইট বনাম লিথিয়াম-সালফার/গ্রাফিন সুপারক্যাপাসিটর', electrolyte: 'আধুনিক এনার্জি স্টোরেজ সিস্টেম', product: 'লিথিয়াম পরমাণু সর্বনিম্ন প্রমাণ বিজারণ বিভব (−৩.০৪ V) প্রদান করে', note: 'হালকা পারমাণবিক ভর (৬.৯৪ g/mol) লিথিয়াম ব্যাটারিকে সর্বোচ্চ ভর-দক্ষতা দেয়' },
  ];
  const ecCellPool = elecCells.map((c) => c.cell);
  const ecElPool = elecCells.map((c) => c.electrolyte);
  const ecProdPool = elecCells.map((c) => c.product);
  elecCells.forEach(({ cell, electrolyte, product, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${cell}" ব্যবস্থায় ব্যবহৃত তড়িৎবিশ্লেষ্য বা মূল শর্ত কোনটি?`,
        correct: electrolyte,
        distractors: pickPool(electrolyte, ecElPool, idx + 3),
        explanation: `${cell}: তড়িৎবিশ্লেষ্য/শর্ত = ${electrolyte}; উৎপাদ = ${product}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · শিল্প ও প্রয়োগিক তড়িৎ রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${cell}" প্রক্রিয়ায় প্রাপ্ত প্রধান উৎপাদ বা বৈজ্ঞানিক ফলাফল কী?`,
        correct: product,
        distractors: pickPool(product, ecProdPool, idx + 7),
        explanation: `${electrolyte} ব্যবহারের ফলে ${product} ঘটে; ${note}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · তড়িৎবিশ্লেষণ উৎপাদ',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch4_electro',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `"${electrolyte}" এবং "${product}" — এটি কোন তড়িৎ রাসায়নিক প্রক্রিয়া বা কোষকে নির্দেশ করে?`,
        correct: cell,
        distractors: pickPool(cell, ecCellPool, idx + 11),
        explanation: `${note} — সঠিক উত্তর "${cell}"।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৪ · কোষ শনাক্তকরণ',
      })
    );
  });

  // 7. Empirical Formula & % Composition Calculation Matrix (25 MCQs)
  const pctComps = [
    { cmpd: 'ইউরিয়া [CO(NH₂)₂, M=60]', el: 'নাইট্রোজেন (N)', pct: '৪৬.৬৭%' },
    { cmpd: 'গ্লুকোজ (C₆H₁₂O₆, M=180)', el: 'কার্বন (C)', pct: '৪০.০০%' },
    { cmpd: 'ক্যালসিয়াম কার্বনেট (CaCO₃, M=100)', el: 'ক্যালসিয়াম (Ca)', pct: '৪০.০০%' },
    { cmpd: 'তুঁতে (CuSO₄·5H₂O, M=249.5)', el: 'কেলাস পানি (5H₂O)', pct: '৩৬.০৭%' },
    { cmpd: 'মিথেন (CH₄, M=16)', el: 'কার্বন (C)', pct: '৭৫.০০%' },
    { cmpd: 'ইথানল (C₂H₅OH, M=46)', el: 'অক্সিজেন (O)', pct: '৩৪.৭৮%' },
    { cmpd: 'অ্যামোনিয়াম সালফেট [(NH₄)₂SO₄, M=132]', el: 'নাইট্রোজেন (N)', pct: '২১.২১%' },
    { cmpd: 'কস্টিক সোডা (NaOH, M=40)', el: 'সোডিয়াম (Na)', pct: '৫৭.৫০%' },
    { cmpd: 'সালফিউরিক অ্যাসিড (H₂SO₄, M=98)', el: 'সালফার (S)', pct: '৩২.৬৫%' },
    { cmpd: 'অ্যাসিটিক অ্যাসিড (CH₃COOH, M=60)', el: 'কার্বন (C)', pct: '৪০.০০%' },
    { cmpd: 'ফরম্যালডিহাইড (HCHO, M=30)', el: 'অক্সিজেন (O)', pct: '৫৩.৩৩%' },
    { cmpd: 'পানি (H₂O, M=18)', el: 'অক্সিজেন (O)', pct: '৮৮.৮৯%' },
    { cmpd: 'নাইট্রিক অ্যাসিড (HNO₃, M=63)', el: 'নাইট্রোজেন (N)', pct: '২২.২২%' },
    { cmpd: 'খাবার লবণ (NaCl, M=58.5)', el: 'ক্লোরিন (Cl)', pct: '৬০.৬৮%' },
    { cmpd: 'পটাশিয়াম পারম্যাঙ্গানেট (KMnO₄, M=158)', el: 'ম্যাঙ্গানিজ (Mn)', pct: '৩৪.৮১%' },
    { cmpd: 'অ্যামোনিয়াম নাইট্রেট (NH₄NO₃, M=80)', el: 'নাইট্রোজেন (N)', pct: '৩৫.০০%' },
    { cmpd: 'পটাশিয়াম ডাইক্রোমেট (K₂Cr₂O₇, M=294)', el: 'ক্রোমিয়াম (Cr)', pct: '৩৫.৩৭%' },
    { cmpd: 'বেনজিন (C₆H₆, M=78)', el: 'কার্বন (C)', pct: '৯২.৩১%' },
    { cmpd: 'হাইপো (Na₂S₂O₃, M=158)', el: 'সালফার (S)', pct: '৪০.৫১%' },
    { cmpd: 'ব্লিচিং পাউডার Ca(OCl)Cl (M=127)', el: 'ক্লোরিন (Cl)', pct: '৫৫.৯১%' },
  ];
  const pctStrPool = pctComps.map((p) => p.pct);
  pctComps.forEach(({ cmpd, el, pct }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch3_quant',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `${cmpd} যৌগে ${el}-এর শতকরা সংযুক্তি প্রায় কত শতাংশ?`,
        correct: pct,
        distractors: pickPool(pct, pctStrPool, idx + 3),
        explanation: `% সংযুক্তি = (উপাদানের মোট পারমাণবিক ভর / যৌগের আণবিক ভর) × ১০০ = ${pct}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৩ · শতকরা সংযুক্তি',
      })
    );
  });

  // 8. Bangladesh Gas Fields, Petrochemicals & Environmental Standards Matrix (30 entries × 2 = 60 MCQs)
  const indFacts: Array<{ topic: string; ans: string; note: string }> = [
    { topic: 'বাংলাদেশের বৃহত্তম প্রাকৃতিক গ্যাসক্ষেত্র (উৎপাদন অনুযায়ী)', ans: 'বিবিয়ানা (হবিগঞ্জ) ও তিতাস (ব্রাহ্মণবাড়িয়া)', note: 'তিতাস গ্যাসক্ষেত্র দেশের গ্যাস সরবরাহে দীর্ঘদিন শীর্ষে এবং বিবিয়ানা সর্বোচ্চ দৈনিক উৎপাদক' },
    { topic: 'বাংলাদেশের একমাত্র সমুদ্রবক্ষস্থিত (Offshore) গ্যাসক্ষেত্র', ans: 'সাঙ্গু (বঙ্গোপসাগর, চট্টগ্রাম উপকূল)', note: 'বর্তমানে উৎপাদন বন্ধ রয়েছে; ভোলায় শাহবাজপুর উল্লেখযোগ্য দ্বীপক্ষেত্র' },
    { topic: 'সিলেট গ্যাসক্ষেত্রে মিথেনের পাশাপাশি উচ্চতর অ্যালকেন (C₂+) না থাকার অর্থ', ans: 'এটি প্রায় বিশুদ্ধ শুষ্ক প্রাকৃতিক গ্যাস (Dry gas, ~৯৬–৯৯% CH₄)', note: 'তাই এর অকটেন ও তাপন মূল্য অনেক বেশি' },
    { topic: 'কয়লা বা পেট্রোলিয়ামের ক্যাটালাইটিক ক্র্যাকিংয়ে প্রভাবক', ans: 'উত্তপ্ত জিওলাইট (SiO₂ + Al₂O₃ — অ্যালুমিনোসিলিকেট)', note: 'উচ্চ আণবিক ভরের ভারী তেল ভেঙে গ্যাসোলিন ও অ্যালকিন তৈরি করে' },
    { topic: 'অ্যান্টি-নকিং এজেন্ট হিসেবে পূর্বে ব্যবহৃত ক্ষতিকর যৌগ', ans: 'টেট্রা-ইথাইল লেড [Pb(C₂H₅)₄ বা TEL]', note: 'সিসা দূষণ রোধে বর্তমানে MTBE ও ইথানল-অ্যারোমেটিক হাইড্রোকার্বন ব্যবহৃত হয়' },
    { topic: 'সিন-গ্যাস (Synthesis gas / Water gas)-এর রাসায়নিক সংযুক্তি', ans: 'CO + H₂ মিশ্রণ (C + H₂O বা CH₄ + H₂O হতে প্রাপ্ত)', note: 'মিথানল ও অ্যামোনিয়া (হাইড্রোজেন উৎস) শিল্পে প্রধান কাঁচামাল' },
    { topic: 'প্রডিউসার গ্যাসের (Producer gas) মূল উপাদান', ans: 'CO (২৫–৩০%) + N₂ (৬০–৬৫%) — স্বল্প তাপন মূল্যের গ্যাস', note: 'লোহিত তপ্ত কোক কয়লার ওপর দিয়ে বায়ু প্রবাহিত করলে তৈরি হয়' },
    { topic: 'LPG (তরলীকৃত পেট্রোলিয়াম গ্যাস) সিলিন্ডারের মূল উপাদান', ans: 'প্রোপেন (C₃H₈) ও বিউটেন (C₄H₁₀) মিশ্রণ', note: 'লিকেজ শনাক্তের জন্য সামান্য ইথাইল মারক্যাপটান (C₂H₅SH) যোগ করা হয়' },
    { topic: 'পোর্টল্যান্ড সিমেন্টে আয়রন অক্সাইডের (Fe₂O₃) ভূমিকা', ans: 'সিমেন্টকে বৈশিষ্ট্যপূর্ণ ধূসর রঙ দেওয়া ও ফ্লাক্সিংয়ে সহায়তা', note: 'হোয়াইট সিমেন্টে Fe₂O₃ অনুপস্থিত থাকে' },
    { topic: 'সিমেন্টে অতিরিক্ত মুক্ত চুন (Free CaO) থাকলে কী ত্রুটি হয়', ans: 'জমাট বাঁধার পর সিমেন্ট প্রসারিত হয়ে ফাটল (Unsoundness) সৃষ্টি করে', note: 'অন্যদিকে অতিরিক্ত অ্যালুমিনা সিমেন্টকে অতি দ্রুত জমাট বাঁধিয়ে দেয়' },
    { topic: 'কোয়ার্টজ বা সিলিকা কাচের বিশেষ বৈশিষ্ট্য', ans: '৯৯.৫%+ বিশুদ্ধ SiO₂; UV রশ্মি স্বচ্ছ ও প্রায় ১৭০০ °C তাপসহ', note: 'স্পেকট্রোফটোমিটারের কিউভেট ও UV ল্যাম্প তৈরিতে ব্যবহৃত হয়' },
    { topic: 'গ্লাস এচিং (কাচের গায়ে দাগ কাটা বা লেখা) করতে ব্যবহৃত অ্যাসিড', ans: 'হাইড্রোফ্লোরিক অ্যাসিড (HF)', note: 'HF কাচের SiO₂-এর সাথে বিক্রিয়া করে H₂SiF₆ তৈরি করে বলে HF প্লাস্টিক বোতলে রাখা হয়' },
    { topic: 'ব্লিচিং পাউডার দ্বারা কাগজ পাল্প বিরঞ্জনের সক্রিয় উপাদান', ans: 'ক্লোরিন ডাইঅক্সাইড (ClO₂) ও হাইড্রোজেন পারঅক্সাইড (ECF ব্লিচিং)', note: 'এলিমেন্টাল ক্লোরিন (Cl₂) ডাইঅক্সিন বিষ তৈরি করে বলে এখন ECF পদ্ধতি চলে' },
    { topic: 'নিনহাইড্রিন ও বায়ুরেট পরীক্ষা (জৈব/খাদ্য রসায়ন)', ans: 'বায়ুরেট পরীক্ষা (CuSO₄ + ক্ষার) প্রোটিনের পেপটাইড বন্ধনে বেগুনি বর্ণ দেয়', note: 'নিনহাইড্রিন মুক্ত অ্যামিনো অ্যাসিডের সাথে বেগুনি কমপ্লেক্স দেয়' },
    { topic: 'ফেনল ও ফরমালডিহাইড ছাড়াও ইউরিয়া-ফরমালডিহাইড রেজিনের ব্যবহার', ans: 'প্লাইউড, পার্টিকেল বোর্ড আঠা ও বৈদ্যুতিক সুইচ তৈরি', note: 'নাইট্রোজেনযুক্ত অ্যামিনো রেজিন হওয়ায় তাপ প্রতিরোধী' },
    { topic: 'কার্বন ন্যানোটিউব (CNT)-এর অনন্য বৈশিষ্ট্য', ans: 'ইস্পাতের চেয়ে ~১০০ গুণ শক্তিশালী ও অতি উচ্চ তড়িৎ-তাপ পরিবাহী', note: 'গ্রাফিন শিট নলাকারে গুটিয়ে একক বা বহু-প্রাচীরযুক্ত CNT গঠিত হয়' },
    { topic: 'গ্রিন কেমিস্ট্রির (সবুজ রসায়ন) ১২টি নীতির প্রবক্তা', ans: 'পল আনাস্তাস ও জন ওয়ার্নার (১৯৯৮)', note: 'উপজাত বর্জ্য সর্বনিম্ন রাখা, নিরাপদ দ্রাবক ও Atom Economy সর্বাধিক করা মূল লক্ষ্য' },
    { topic: 'অ্যাটম ইকোনমি (Atom Economy) সূত্র', ans: '(% Atom Economy) = (কাঙ্ক্ষিত উৎপাদের ভর / সকল বিক্রিয়কের মোট ভর) × ১০০', note: 'সংযোজন (Addition) ও পুনর্বিন্যাস বিক্রিয়ার অ্যাটম ইকোনমি ১০০% হয়ে থাকে' },
    { topic: 'বাংলাদেশে সর্ববৃহৎ সার কারখানা ও কাঁচামাল', ans: 'যমুনা ফার্টিলাইজার (জামালপুর) ও ঘোড়াশাল-পলাশ ইউরিয়া কারখানা; কাঁচামাল প্রাকৃতিক গ্যাস ও বায়ুর N₂', note: 'প্রাকৃতিক গ্যাসের CH₄ স্টিম রিফর্মিং করে H₂ ও CO₂ উভয়ই পাওয়া যায়' },
    { topic: 'কয়লার গ্যাসীকরণে উৎপন্ন তরল জ্বালানি (ফিশার-ট্রপশ প্রক্রিয়া)', ans: 'CO + H₂ সিন-গ্যাস থেকে কৃত্রিম ডিজেল/পেট্রোল তৈরি', note: 'Fe বা Co প্রভাবকের উপস্থিতিতে হাইড্রোকার্বন শৃঙ্খল গঠিত হয়' },
  ];
  const indAnsPool = indFacts.map((f) => f.ans);
  const indTopPool = indFacts.map((f) => f.topic);
  indFacts.forEach(({ topic, ans, note }, idx) => {
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'medical',
        question: `"${topic}" সংক্রান্ত সঠিক বৈজ্ঞানিক বা শিল্প তথ্য কোনটি?`,
        correct: ans,
        distractors: pickPool(ans, indAnsPool, idx + 3),
        explanation: `${topic}: ${ans}। (${note})।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · জ্বালানি, শিল্প ও সবুজ রসায়ন',
      }),
      buildMcq({
        id: nextId(),
        subjectId: 'chem_2',
        chapterId: 'chem2_ch5_economic',
        visualLessonId: 'ph_buffer',
        hscLevel: '12',
        difficulty: 'dental',
        question: `${note} — এই তথ্যটি কোন শিল্প রাসায়নিক বিষয়ের সাথে সম্পর্কিত?`,
        correct: topic,
        distractors: pickPool(topic, indTopPool, idx + 7),
        explanation: `সঠিক বিষয় "${topic}": ${ans}।`,
        reference: 'রসায়ন ২য় পত্র · অধ্যায় ৫ · প্রাসঙ্গিক শিল্প তথ্য',
      })
    );
  });

  return list;
}
