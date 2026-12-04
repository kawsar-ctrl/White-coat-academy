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

export function buildPhys1StructuredX(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sx_${String(seq++).padStart(4, '0')}`;

  // 1. Angular Acceleration & Torque τ = I α Grid (6 I × 5 α × 2 = 60 MCQs)
  const moiVals = [2, 4, 5, 8, 10, 12];
  const alphaVals = [2, 3, 4, 5, 6];
  moiVals.forEach((I) => {
    alphaVals.forEach((al) => {
      const tau = I * al;
      const w5 = al * 5;
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(I)} kg·m² জড়তার ভ্রামকের একটি চাকতিতে ${toBnDigits(al)} rad/s² কৌণিক ত্বরণ সৃষ্টি করতে কত N·m টর্ক প্রয়োজন?`,
          correct: `${toBnDigits(tau)} N·m`,
          distractors: distinctNums(tau, [tau * 2, Math.max(1, Math.round(tau / 2)), I + al, tau + 7], (n) => `${toBnDigits(Math.round(n))} N·m`, 4),
          explanation: `টর্ক τ = I·α = ${toBnDigits(I)} × ${toBnDigits(al)} = ${toBnDigits(tau)} N·m।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · টর্ক ও কৌণিক ত্বরণ',
        }),
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch4_newtonian',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `স্থিরাবস্থা হতে ${toBnDigits(al)} rad/s² সমকৌণিক ত্বরণে ঘূর্ণায়মান ${toBnDigits(I)} kg·m² জড়তার ভ্রামকবিশিষ্ট চাকার ৫ সেকেন্ড পর কৌণিক ভরবেগ (L = Iω) কত kg·m²/s হবে?`,
          correct: `${toBnDigits(I * w5)} kg·m²/s`,
          distractors: distinctNums(I * w5, [I * al, I * w5 * 2, Math.round((I * w5) / 2), I * w5 + 18], (n) => `${toBnDigits(Math.round(n))} kg·m²/s`, 12),
          explanation: `৫ সেকেন্ডে কৌণিক বেগ ω = αt = ${toBnDigits(w5)} rad/s; তাই কৌণিক ভরবেগ L = Iω = ${toBnDigits(I * w5)} kg·m²/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৪ · কৌণিক ভরবেগ',
        })
      );
    });
  });

  // 2. Average Kinetic Energy & Escape Kinetic Energy Grid (5 masses × 6 speeds = 30 MCQs)
  const satM = [100, 200, 500, 1000, 2000];
  const speedV = [4, 6, 8, 10, 12, 15];
  satM.forEach((m) => {
    speedV.forEach((v) => {
      const keKj = Number(((0.5 * m * v * v) / 1000).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch5_work_energy',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${toBnDigits(m)} kg ভরের একটি বস্তুকে স্থিরাবস্থা থেকে ${toBnDigits(v)} m/s বেগে গতিশীল করতে কত কিলোজুল (kJ) কাজ সম্পাদন করতে হবে?`,
          correct: `${toBnDigits(keKj)} kJ`,
          distractors: distinctNums(keKj, [Number((keKj * 2).toFixed(2)), Number((keKj / 2).toFixed(2)), Number((m * v / 1000).toFixed(2)), Number((keKj + 4.5).toFixed(2))], (n) => `${toBnDigits(Number(n.toFixed(2)))} kJ`, 2.5),
          explanation: `কাজ-শক্তি উপপাদ্য: W = ΔK = ½mv² = ০.৫ × ${toBnDigits(m)} × ${toBnDigits(v)}² J = ${toBnDigits(keKj)} kJ।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৫ · কাজ-শক্তি উপপাদ্য',
        })
      );
    });
  });

  // 3. Wave Equation Phase Speed & Standing Wave Loop Distance Grid (5 × 6 = 30 MCQs)
  const freqsW = [120, 240, 360, 480, 600];
  const loopCm = [25, 30, 40, 50, 75, 100];
  freqsW.forEach((f) => {
    loopCm.forEach((lCm) => {
      const lamM = (2 * lCm) / 100;
      const v = Number((f * lamM).toFixed(1));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি টানা তারে ${toBnDigits(f)} Hz কম্পাঙ্কের স্থির তরঙ্গের দুটি পরপর নিস্পন্দ বিন্দুর দূরত্ব ${toBnDigits(lCm)} cm হলে তারে সৃষ্ট তরঙ্গের বেগ কত m/s?`,
          correct: `${toBnDigits(v)} m/s`,
          distractors: distinctNums(v, [Number((v * 2).toFixed(1)), Number((v / 2).toFixed(1)), Number((v + 45).toFixed(1)), Number((f * lCm / 100).toFixed(1))], (n) => `${toBnDigits(Number(n.toFixed(1)))} m/s`, 30),
          explanation: `দুটি পরপর নিস্পন্দ বিন্দুর দূরত্ব λ/2 = ${toBnDigits(lCm)} cm ⇒ λ = ${toBnDigits(lamM)} m; তরঙ্গবেগ v = fλ = ${toBnDigits(v)} m/s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · স্থির তরঙ্গের বেগ',
        })
      );
    });
  });

  return list;
}
