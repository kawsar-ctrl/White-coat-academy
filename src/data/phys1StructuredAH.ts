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

export function buildPhys1StructuredAH(): McqQuestion[] {
  const list: McqQuestion[] = [];
  let seq = 1;
  const nextId = () => `p1sah_${String(seq++).padStart(4, '0')}`;

  // 1. Fluid Mechanics & Elasticity: Hydraulic Press, Stokes Terminal Velocity & Thermal Stress (80 + 120 + 100 = 300 MCQs)
  const hydF1 = [10, 20, 40, 50, 100]; // N
  const hydD1 = [2, 3, 4, 5]; // cm
  const hydD2 = [10, 12, 20, 25]; // cm
  hydF1.forEach((f1) => {
    hydD1.forEach((d1) => {
      hydD2.forEach((d2) => {
        const f2 = Number((f1 * (d2 / d1) * (d2 / d1)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'board',
            question: `একটি হাইড্রোলিক প্রেসের ছোট পিস্টনের ব্যাস ${toBnDigits(d1)} cm এবং বড় পিস্টনের ব্যাস ${toBnDigits(d2)} cm। ছোট পিস্টনে ${toBnDigits(f1)} N বল প্রয়োগ করলে বড় পিস্টনে কত নিউটন বল পাওয়া যাবে?`,
            correct: `${fmtNum(f2, 1)} N`,
            distractors: distinctNums(
              f2,
              [
                Number((f1 * (d2 / d1)).toFixed(1)),
                Number((f1 * (d1 / d2)).toFixed(1)),
                Number((f2 / 2).toFixed(1)),
                f2 + 50,
              ],
              (x) => `${fmtNum(x, 1)} N`,
              25
            ),
            explanation: `প্যাসকেলের সূত্রানুসারে F₂ = F₁ × (d₂/d₁)² = ${toBnDigits(f1)} × (${toBnDigits(d2)}/${toBnDigits(d1)})² = ${fmtNum(f2, 1)} N।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · প্যাসকেলের সূত্র ও হাইড্রোলিক প্রেস',
          })
        );
      });
    });
  });

  const stkR1 = [1, 2, 3, 4, 5, 6]; // mm
  const stkMults = [2, 3, 4, 5, 1.5]; // radius scale
  const stkV1 = [2, 4, 5, 8]; // cm/s
  stkR1.forEach((r1) => {
    stkMults.forEach((m) => {
      stkV1.forEach((v1) => {
        const v2 = Number((v1 * m * m).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি সান্দ্র প্রবাহীর ভেতর দিয়ে ${toBnDigits(r1)} mm ব্যাসার্ধের একটি গোলকের অন্ত্যবেগ (Terminal Velocity) ${toBnDigits(v1)} cm/s। একই উপাদানের ${fmtNum(r1 * m, 1)} mm ব্যাসার্ধের আরেকটি গোলকের অন্ত্যবেগ কত cm/s হবে?`,
            correct: `${fmtNum(v2, 2)} cm/s`,
            distractors: distinctNums(
              v2,
              [Number((v1 * m).toFixed(2)), Number((v2 * 2).toFixed(2)), Number((v1 / m).toFixed(2)), v2 + 10],
              (x) => `${fmtNum(x, 2)} cm/s`,
              5
            ),
            explanation: `স্টোকসের সূত্রানুসারে অন্ত্যবেগ v_t ∝ r² ⇒ v₂ = ${toBnDigits(v1)} × (${fmtNum(m, 1)})² = ${fmtNum(v2, 2)} cm/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · স্টোকসের সূত্র ও অন্ত্যবেগ',
          })
        );
      });
    });
  });

  const thMetals = [
    { name: 'ইস্পাত', y: 200, alpha: 1.2e-5 }, // Y in GPa = 10^9 Pa
    { name: 'তামা', y: 110, alpha: 1.7e-5 },
    { name: 'অ্যালুমিনিয়াম', y: 70, alpha: 2.4e-5 },
    { name: 'পিতল', y: 100, alpha: 1.9e-5 },
    { name: 'লোহা', y: 190, alpha: 1.1e-5 },
  ];
  const thDts = [10, 20, 40, 50, 80]; // C
  const thAreasMm2 = [2, 4, 5, 10]; // mm^2
  thMetals.forEach((mt) => {
    thDts.forEach((dt) => {
      thAreasMm2.forEach((amm2) => {
        const stressMPa = Number((mt.y * 1000 * mt.alpha * dt).toFixed(2)); // GPa = 1000 MPa -> stress in MPa
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch7_matter',
            visualLessonId: 'thermodynamics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `দুই দৃঢ় অবলম্বনে আবদ্ধ ${toBnDigits(amm2)} mm² প্রস্থচ্ছেদের ${mt.name} দণ্ডের (Y = ${toBnDigits(mt.y)} GPa, α = ${fmtNum(mt.alpha * 1e5, 1)}×১০⁻⁵ K⁻¹) তাপমাত্রা ${toBnDigits(dt)} °C হ্রাস করলে দণ্ডে উৎপন্ন তাপীয় পীড়ন (Thermal Stress) কত MPa হবে?`,
            correct: `${fmtNum(stressMPa, 2)} MPa`,
            distractors: distinctNums(
              stressMPa,
              [
                Number((stressMPa * 2).toFixed(2)),
                Number((stressMPa / 2).toFixed(2)),
                Number((stressMPa * 10).toFixed(2)),
                stressMPa + 12,
              ],
              (x) => `${fmtNum(x, 2)} MPa`,
              8
            ),
            explanation: `তাপীয় পীড়ন σ = Y·α·Δθ = (${toBnDigits(mt.y)}×১০⁹) × (${fmtNum(mt.alpha * 1e5, 1)}×১০⁻⁵) × ${toBnDigits(dt)} Pa = ${fmtNum(stressMPa, 2)} MPa।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৭ · তাপীয় পীড়ন ও স্থিতিস্থাপকতা',
          })
        );
      });
    });
  });

  // 2. Periodic Motion (SHM): Pendulum Time Lost/Gained per Day, KE/PE at x, Spring Combo (80 + 100 + 100 = 280 MCQs)
  const penDLPct = [0.2, 0.4, 0.5, 1.0, 1.5, 2.0, 3.0, 4.0]; // % increase in length -> T increases -> clock loses time
  const penRefPeriods = [
    { name: '১ দিন (৮৬,৪০০ সেকেন্ড)', sec: 86400 },
    { name: '১২ ঘণ্টা (৪৩,২০০ সেকেন্ড)', sec: 43200 },
    { name: '১০ ঘণ্টা (৩৬,০০০ সেকেন্ড)', sec: 36000 },
    { name: '৬ ঘণ্টা (২১,৬০০ সেকেন্ড)', sec: 21600 },
    { name: '১ ঘণ্টা (৩,৬০০ সেকেন্ড)', sec: 3600 },
  ];
  penDLPct.forEach((pct) => {
    penRefPeriods.forEach((pr) => {
      const lostSec = Number((0.5 * (pct / 100) * pr.sec).toFixed(1));
      const pctT = Number((0.5 * pct).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `একটি সেকেন্ড দোলকের কার্যকর দৈর্ঘ্য ${fmtNum(pct, 1)}% বৃদ্ধি করা হলে দোলকটি ${pr.name}-এ কত সেকেন্ড ধীরে চলবে (সময় হারাবে)?`,
          correct: `${fmtNum(lostSec, 1)} s`,
          distractors: distinctNums(
            lostSec,
            [
              Number((lostSec * 2).toFixed(1)),
              Number((lostSec / 2).toFixed(1)),
              Number((lostSec + 30).toFixed(1)),
              lostSec + 15,
            ],
            (x) => `${fmtNum(x, 1)} s`,
            12
          ),
          explanation: `ΔT/T ≈ ½(ΔL/L) = ${fmtNum(pctT, 2)}% ⇒ হারানো সময় = ${fmtNum(pctT, 2)}% × ${toBnDigits(pr.sec)} s = ${fmtNum(lostSec, 1)} s।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · সরল দোলকের ত্রুটি ও সময় ক্ষয়',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch8_periodic_motion',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `${pr.name}-এর সময় পরিমাপক একটি সরল দোলকের স্থানে অভিকর্ষজ ত্বরণ g-${fmtNum(pct, 1)}% হ্রাস পেলে দোলনকালের শতকরা পরিবর্তন কত?`,
          correct: `${fmtNum(pctT, 2)}% বৃদ্ধি`,
          distractors: [
            `${fmtNum(pctT, 2)}% হ্রাস`,
            `${fmtNum(pct, 2)}% বৃদ্ধি`,
            `${fmtNum(pct * 2, 2)}% বৃদ্ধি`,
          ],
          explanation: `T ∝ 1/√g ⇒ ΔT/T = −½(Δg/g); g কমলে দোলনকাল ${fmtNum(pctT, 2)}% বৃদ্ধি পায়।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · g পরিবর্তনে দোলনকাল',
        })
      );
    });
  });

  const shmAmps = [5, 10, 12, 15, 20]; // cm
  const shmOmegas = [2, 4, 5, 10]; // rad/s
  const shmXFrac = [0, 0.2, 0.5, 0.6, 0.8]; // x / A
  shmAmps.forEach((A) => {
    shmOmegas.forEach((w) => {
      shmXFrac.forEach((f) => {
        const xCm = Number((A * f).toFixed(1));
        const speedCms = Number((w * Math.sqrt(A * A - xCm * xCm)).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch8_periodic_motion',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `সরল ছন্দিত স্পন্দনশীল একটি কণার বিস্তার ${toBnDigits(A)} cm ও কৌণিক কম্পাঙ্ক ${toBnDigits(w)} rad/s হলে সাম্যাবস্থান থেকে ${fmtNum(xCm, 1)} cm দূরত্বে কণাটির বেগ কত cm/s?`,
            correct: `${fmtNum(speedCms, 2)} cm/s`,
            distractors: distinctNums(
              speedCms,
              [w * A, w * xCm, Number((speedCms / 2).toFixed(2)), speedCms + 6],
              (val) => `${fmtNum(val, 2)} cm/s`,
              4
            ),
            explanation: `v = ω√(A² − x²) = ${toBnDigits(w)} × √(${toBnDigits(A)}² − ${fmtNum(xCm, 1)}²) = ${fmtNum(speedCms, 2)} cm/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · সরল ছন্দিত স্পন্দনে বেগ',
          })
        );
      });
    });
  });

  const spK1 = [100, 200, 300, 400, 600]; // N/m
  const spK2 = [100, 200, 300, 600, 1200]; // N/m
  const spMasses = [1, 2, 4, 5]; // kg
  spK1.forEach((k1) => {
    spK2.forEach((k2) => {
      spMasses.forEach((m) => {
        const kSeries = Number(((k1 * k2) / (k1 + k2)).toFixed(2));
        const omegaS = Number(Math.sqrt(kSeries / m).toFixed(2));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch8_periodic_motion',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `${toBnDigits(k1)} N/m এবং ${toBnDigits(k2)} N/m বলধ্রুবকের দুটি স্প্রিংকে শ্রেণি (Series) সমবায়ে যুক্ত করে ${toBnDigits(m)} kg ভর ঝুলালে কৌণিক কম্পাঙ্ক ω কত rad/s হবে?`,
            correct: `${fmtNum(omegaS, 2)} rad/s`,
            distractors: distinctNums(
              omegaS,
              [
                Number(Math.sqrt((k1 + k2) / m).toFixed(2)),
                Number((omegaS * 2).toFixed(2)),
                Number((omegaS / 2).toFixed(2)),
                omegaS + 3,
              ],
              (x) => `${fmtNum(x, 2)} rad/s`,
              2
            ),
            explanation: `শ্রেণি সমবায়ে k_s = k₁k₂/(k₁+k₂) = ${fmtNum(kSeries, 2)} N/m ⇒ ω = √(k_s / m) = ${fmtNum(omegaS, 2)} rad/s।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৮ · স্প্রিংয়ের শ্রেণি সমবায়',
          })
        );
      });
    });
  });

  // 3. Organ Pipes, Doppler Effect, Beats & Sound Intensity Level (120 + 80 + 90 + 60 = 350 MCQs)
  const pipeLengthsCm = [20, 25, 40, 50, 80]; // cm -> L m
  const pipeSpeeds = [320, 330, 340, 350]; // m/s
  const harmonics = [1, 2, 3]; // harmonic index
  pipeLengthsCm.forEach((lcm) => {
    const L = lcm / 100;
    pipeSpeeds.forEach((v) => {
      harmonics.forEach((n) => {
        const fOpen = Number(((n * v) / (2 * L)).toFixed(1));
        const closedHarm = 2 * n - 1; // 1st, 3rd, 5th
        const fClosed = Number(((closedHarm * v) / (4 * L)).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch9_waves',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `শব্দের বেগ ${toBnDigits(v)} m/s হলে ${toBnDigits(lcm)} cm দীর্ঘ একটি দুই মুখ খোলা (Open) অর্গান নলের ${toBnDigits(n)}-তম হারমোনিক কম্পাঙ্ক কত Hz?`,
            correct: `${fmtNum(fOpen, 1)} Hz`,
            distractors: distinctNums(
              fOpen,
              [Number((fOpen / 2).toFixed(1)), Number((fOpen * 2).toFixed(1)), fClosed, fOpen + 40],
              (x) => `${fmtNum(x, 1)} Hz`,
              35
            ),
            explanation: `খোলা নলের n-তম হারমোনিক f_n = nv / (২L) = (${toBnDigits(n)} × ${toBnDigits(v)}) / (২ × ${fmtNum(L, 2)}) = ${fmtNum(fOpen, 1)} Hz।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · খোলা অর্গান নল',
          })
        );
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch9_waves',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'dental',
            question: `শব্দের বেগ ${toBnDigits(v)} m/s হলে ${toBnDigits(lcm)} cm দীর্ঘ একটি এক মুখ বন্ধ (Closed) অর্গান নলের ${toBnDigits(closedHarm)}-তম হারমোনিক (অনুনাদ) কম্পাঙ্ক কত Hz?`,
            correct: `${fmtNum(fClosed, 1)} Hz`,
            distractors: distinctNums(
              fClosed,
              [fOpen, Number((fClosed * 2).toFixed(1)), Number((fClosed / 2).toFixed(1)), fClosed + 50],
              (x) => `${fmtNum(x, 1)} Hz`,
              30
            ),
            explanation: `বন্ধ নলে কেবল বিজোড় হারমোনিক সৃষ্টি হয়: f = ${toBnDigits(closedHarm)}v / (৪L) = ${fmtNum(fClosed, 1)} Hz।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বন্ধ অর্গান নল',
          })
        );
      });
    });
  });

  const dopF = [300, 400, 500, 600, 660]; // Hz
  const dopVs = [10, 20, 30, 40]; // source speed m/s approaching stationary observer (v_sound = 340 m/s)
  const dopVo = [0, 10, 15, 20]; // observer moving towards source
  dopF.forEach((f) => {
    dopVs.forEach((vs) => {
      dopVo.forEach((vo) => {
        const fApp = Number((f * ((340 + vo) / (340 - vs))).toFixed(1));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch9_waves',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `একটি শব্দ উৎস ${toBnDigits(f)} Hz কম্পাঙ্কের শব্দ সৃষ্টি করে ${toBnDigits(vs)} m/s বেগে ও শ্রোতা ${toBnDigits(vo)} m/s বেগে পরস্পরের দিকে অগ্রসর হলে শ্রোতার নিকট আপাত কম্পাঙ্ক কত Hz? (শব্দের বেগ ৩৪০ m/s)`,
            correct: `${fmtNum(fApp, 1)} Hz`,
            distractors: distinctNums(
              fApp,
              [
                Number((f * ((340 - vo) / (340 + vs))).toFixed(1)),
                f,
                Number((fApp * 1.15).toFixed(1)),
                fApp - 25,
              ],
              (x) => `${fmtNum(x, 1)} Hz`,
              15
            ),
            explanation: `ডপলার সূত্রানুসারে পরস্পর নিকটবর্তী হলে f' = f(v + v_o)/(v − v_s) = ${toBnDigits(f)}×(৩৪০+${toBnDigits(vo)})/(৩৪০−${toBnDigits(vs)}) = ${fmtNum(fApp, 1)} Hz।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ডপলার ক্রিয়া',
          })
        );
      });
    });
  });

  const beatF1 = [256, 300, 384, 440, 480, 512]; // Hz
  const beatNs = [3, 4, 5, 6, 8]; // beats/s
  const beatActions = [
    { act: 'অজানা সুরশলাকার বাহুতে মোম লাগালে বিট সংখ্যা কমে যায়', sign: 1, reason: 'মোম লাগালে কম্পাঙ্ক কমে, বিট কমায় পূর্বে f_B বেশি ছিল' },
    { act: 'অজানা সুরশলাকার বাহু একটু ঘষে দিলে বিট সংখ্যা কমে যায়', sign: -1, reason: 'ঘষে দিলে ভর কমে কম্পাঙ্ক বাড়ে, বিট কমায় পূর্বে f_B কম ছিল' },
    { act: 'অজানা সুরশলাকার বাহুতে মোম লাগালে বিট সংখ্যা বেড়ে যায়', sign: -1, reason: 'মোম লাগালে কম্পাঙ্ক কমে, বিট বাড়ায় পূর্বে f_B কম ছিল' },
  ];
  beatF1.forEach((f1) => {
    beatNs.forEach((n) => {
      beatActions.forEach((ba) => {
        const f2 = f1 + ba.sign * n;
        const opp = f1 - ba.sign * n;
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch9_waves',
            visualLessonId: 'circuits_optics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(f1)} Hz কম্পাঙ্কের একটি সুরশলাকা A-কে অজানা কম্পাঙ্কের সুরশলাকা B-এর সাথে শব্দায়িত করলে প্রতি সেকেন্ডে ${toBnDigits(n)}টি বিট উৎপন্ন হয়। ${ba.act}। B-এর মূল কম্পাঙ্ক কত Hz?`,
            correct: `${toBnDigits(f2)} Hz`,
            distractors: [
              `${toBnDigits(opp)} Hz`,
              `${toBnDigits(f1)} Hz`,
              `${toBnDigits(f1 + 2 * n)} Hz`,
            ],
            explanation: `${ba.reason} ⇒ f_B = ${toBnDigits(f1)} ${ba.sign > 0 ? '+' : '−'} ${toBnDigits(n)} = ${toBnDigits(f2)} Hz।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · বিট ও সুরশলাকা নির্ণয়',
          })
        );
      });
    });
  });

  const intMults = [10, 20, 50, 100, 1000, 10000]; // times intensity increase
  const baseDBs = [40, 50, 60, 70, 80]; // initial dB
  intMults.forEach((mult) => {
    const dbInc = Number((10 * Math.log10(mult)).toFixed(2));
    baseDBs.forEach((db0) => {
      const dbNew = Number((db0 + dbInc).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'dental',
          question: `একটি শব্দের প্রাথমিক তীব্রতা লেভেল ${toBnDigits(db0)} dB। শব্দের তীব্রতা ${toBnDigits(mult)} গুণ বৃদ্ধি করলে নতুন তীব্রতা লেভেল কত ডেসিবেল (dB) হবে?`,
          correct: `${fmtNum(dbNew, 2)} dB`,
          distractors: distinctNums(
            dbNew,
            [
              Number((db0 * Math.log10(mult)).toFixed(2)),
              Number((db0 + mult).toFixed(2)),
              db0 + 5,
              dbNew + 10,
            ],
            (x) => `${fmtNum(x, 2)} dB`,
            5
          ),
          explanation: `Δβ = ১০ log₁₀(${toBnDigits(mult)}) = ${fmtNum(dbInc, 2)} dB ⇒ নতুন লেভেল = ${toBnDigits(db0)} + ${fmtNum(dbInc, 2)} = ${fmtNum(dbNew, 2)} dB।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · শব্দের তীব্রতা লেভেল (dB)',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch9_waves',
          visualLessonId: 'circuits_optics',
          hscLevel: '11',
          difficulty: 'board',
          question: `যদি কোনো শব্দের তীব্রতা লেভেল ${toBnDigits(db0)} dB থেকে বেড়ে ${fmtNum(dbNew, 2)} dB হয়, তবে শব্দের তীব্রতা পূর্বের কত গুণ হয়েছে?`,
          correct: `${toBnDigits(mult)} গুণ`,
          distractors: distinctNums(
            mult,
            [mult * 2, Math.max(2, mult / 2), Math.round(dbInc), mult + 15],
            (x) => `${toBnDigits(Math.round(x))} গুণ`,
            5
          ),
          explanation: `I₂/I₁ = ১০^(Δβ/১০) = ১০^(${fmtNum(dbInc / 10, 2)}) = ${toBnDigits(mult)} গুণ।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ৯ · ওয়েবার-ফেকনার সূত্র',
        })
      );
    });
  });

  // 4. Ideal Gas Mixture Gamma, Dew Point Relative Humidity & Molecular KE (75 + 60 + 40 = 175 MCQs)
  const mixN1 = [1, 2, 3, 4, 5]; // monoatomic Cv1 = 1.5 R
  const mixN2 = [1, 2, 3, 4, 5]; // diatomic Cv2 = 2.5 R
  const mixTypes = [
    { name: 'He (একপারমাণবিক) ও N₂ (দ্বিপারমাণবিক)', f1: 3, f2: 5 },
    { name: 'Ar (একপারমাণবিক) ও CO₂ (রৈখিক ত্রিপারমাণবিক)', f1: 3, f2: 5 },
    { name: 'He (একপারমাণবিক) ও CH₄ (বহুপারমাণবিক, f=৬)', f1: 3, f2: 6 },
  ];
  mixN1.forEach((n1) => {
    mixN2.forEach((n2) => {
      mixTypes.forEach((mt) => {
        const cv1 = mt.f1 / 2;
        const cv2 = mt.f2 / 2;
        const cvMix = (n1 * cv1 + n2 * cv2) / (n1 + n2);
        const gammaMix = Number((1 + 1 / cvMix).toFixed(3));
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch10_ideal_gas',
            visualLessonId: 'thermodynamics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(n1)} মোল ${mt.name.split(' ও ')[0]} এবং ${toBnDigits(n2)} মোল ${mt.name.split(' ও ')[1]} গ্যাসের মিশ্রণের কার্যকর মোলার আপেক্ষিক তাপদ্বয়ের অনুপাত (γ_mix) কত?`,
            correct: fmtNum(gammaMix, 3),
            distractors: distinctNums(gammaMix, [1.67, 1.4, 1.33, gammaMix + 0.15], (x) => fmtNum(x, 3), 0.08),
            explanation: `C_v(mix) = (n₁C_v1 + n₂C_v2)/(n₁+n₂) = ${fmtNum(cvMix, 2)}R ⇒ γ_mix = ১ + R/C_v(mix) = ${fmtNum(gammaMix, 3)}।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · গ্যাস মিশ্রণের অ্যাডায়াবেটিক ধ্রুবক',
          })
        );
      });
    });
  });

  const svpDew = [9.2, 11.4, 13.6, 15.0, 17.5, 19.8]; // mmHg
  const svpAir = [20.0, 24.0, 25.0, 30.0, 35.0]; // mmHg
  svpDew.forEach((f) => {
    svpAir.forEach((F) => {
      const rh = Number(((f / F) * 100).toFixed(2));
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'medical',
          question: `কোনো স্থানের শিশিরাঙ্কে সম্পৃক্ত জলীয় বাষ্পচাপ ${fmtNum(f, 1)} mmHg এবং বায়ুর তাপমাত্রায় সম্পৃক্ত জলীয় বাষ্পচাপ ${fmtNum(F, 1)} mmHg হলে ঐ স্থানের আপেক্ষিক আর্দ্রতা (RH) কত%?`,
          correct: `${fmtNum(rh, 2)}%`,
          distractors: distinctNums(
            rh,
            [
              Number((100 - rh).toFixed(2)),
              Number(((f / F) * 50).toFixed(2)),
              rh + 12,
              Math.max(10, rh - 10),
            ],
            (x) => `${fmtNum(x, 2)}%`,
            6
          ),
          explanation: `আপেক্ষিক আর্দ্রতা R = (f / F) × ১০০% = (${fmtNum(f, 1)} / ${fmtNum(F, 1)}) × ১০০% = ${fmtNum(rh, 2)}%।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · আপেক্ষিক আর্দ্রতা ও হাইগ্রোমিতি',
        })
      );
      list.push(
        buildMcq({
          id: nextId(),
          subjectId: 'phys_1',
          chapterId: 'phys1_ch10_ideal_gas',
          visualLessonId: 'thermodynamics',
          hscLevel: '11',
          difficulty: 'board',
          question: `বায়ুর তাপমাত্রায় সম্পৃক্ত বাষ্পচাপ ${fmtNum(F, 1)} mmHg ও শিশিরাঙ্কে বাষ্পচাপ ${fmtNum(f, 1)} mmHg হলে বায়ুর সম্পৃক্ত বাষ্পচাপ ঘাটতি (Saturation Deficit) কত mmHg?`,
          correct: `${fmtNum(F - f, 1)} mmHg`,
          distractors: distinctNums(
            Number((F - f).toFixed(1)),
            [f, F, Number((F + f).toFixed(1)), F - f + 4],
            (x) => `${fmtNum(x, 1)} mmHg`,
            2.5
          ),
          explanation: `বাষ্পচাপ ঘাটতি = F − f = ${fmtNum(F, 1)} − ${fmtNum(f, 1)} = ${fmtNum(F - f, 1)} mmHg।`,
          reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · বাষ্পচাপ ঘাটতি',
        })
      );
    });
  });

  const molTemps = [200, 300, 400, 500, 600]; // K -> k_B = 1.38e-23 J/K
  const molSpeedTypes = [
    { name: 'সবচেয়ে সম্ভাব্য বেগ v_p ও গড় বেগ v_avg-এর অনুপাত', val: '১ : ১.১২৮ (√২ : √(৮/π))' },
    { name: 'গড় বেগ v_avg ও বর্গমূল গড় বর্গবেগ c_rms-এর অনুপাত', val: '১ : ১.০৮৫ (√(৮/π) : √৩)' },
    { name: 'সবচেয়ে সম্ভাব্য বেগ v_p ও c_rms-এর অনুপাত', val: '১ : ১.২২৫ (√২ : √৩)' },
    { name: 'একটি অণুর গড় রৈখিক চলন গতিশক্তি (³/₂ k_B T)', val: 'তাপমাত্রার সমানুপাতিক ও গ্যাসের প্রকৃতি নিরপেক্ষ' },
  ];
  molTemps.forEach((T) => {
    molSpeedTypes.forEach((st, idx) => {
      const keE21 = Number((1.5 * 1.38 * 1e-23 * T * 1e21).toFixed(2));
      if (idx === 0) {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch10_ideal_gas',
            visualLessonId: 'thermodynamics',
            hscLevel: '11',
            difficulty: 'medical',
            question: `${toBnDigits(T)} K তাপমাত্রায় যেকোনো আদর্শ গ্যাসের একটি অণুর গড় চলন গতিশক্তি কত × ১০⁻²¹ J? (k_B = ১.৩৮×১০⁻²³ J/K)`,
            correct: `${fmtNum(keE21, 2)} × ১০⁻²¹ J`,
            distractors: distinctNums(
              keE21,
              [Number((1.38 * 0.01 * T).toFixed(2)), Number((keE21 * 2).toFixed(2)), Number((keE21 / 2).toFixed(2)), keE21 + 3],
              (x) => `${fmtNum(x, 2)} × ১০⁻²¹ J`,
              1.5
            ),
            explanation: `E_k(molecule) = ³/₂ k_B T = ১.৫ × ১.৩৮×১০⁻²³ × ${toBnDigits(T)} = ${fmtNum(keE21, 2)} × ১০⁻²¹ J।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · বোল্টজম্যান ধ্রুবক ও অণুর গতিশক্তি',
          })
        );
      } else {
        list.push(
          buildMcq({
            id: nextId(),
            subjectId: 'phys_1',
            chapterId: 'phys1_ch10_ideal_gas',
            visualLessonId: 'thermodynamics',
            hscLevel: '11',
            difficulty: 'board',
            question: `${toBnDigits(T)} K তাপমাত্রায় আদর্শ গ্যাস অণুসমূহের ক্ষেত্রে '${st.name}' বিষয়ে কোনটি সঠিক?`,
            correct: st.val,
            distractors: molSpeedTypes.filter((_, j) => j !== idx).map((o) => o.val),
            explanation: `v_p : v_avg : c_rms = √২ : √(৮/π) : √৩ = ১ : ১.১২৮ : ১.২২৫; এবং গড় চলন গতিশক্তি কেবল তাপমাত্রার সমানুপাতিক।`,
            reference: 'পদার্থবিজ্ঞান ১ম পত্র · অধ্যায় ১০ · ম্যাক্সওয়েলের বেগ বণ্টন',
          })
        );
      }
    });
  });

  // 5. High-Yield Physics 1st Paper Conceptual, Dimensional & Vector Calculus Matrix (40 × 3 = 120 MCQs)
  const phys1Matrix: Array<{ t: string; ch: McqQuestion['chapterId']; ans: string; why: string }> = [
    { t: 'প্ল্যাঙ্কের ধ্রুবক (h) ও কৌণিক ভরবেগের (L) মাত্রা', ch: 'phys1_ch1_measurement', ans: '[ML²T⁻¹] (উভয়ের মাত্রা অভিন্ন)', why: 'h = E/ν এবং L = mvr উভয়েরই মাত্রা ML²T⁻¹' },
    { t: 'স্কেলার ক্ষেত্রের গ্রেডিয়েন্ট (∇φ)', ch: 'phys1_ch2_vector', ans: 'ভেক্টর রাশি; সর্বাধিক পরিবর্তনের হার নির্দেশ করে', why: 'ভেক্টর ডিফারেন্সিয়াল অপারেটর স্কেলারকে ভেক্টরে রূপান্তর করে' },
    { t: 'ভেক্টর ক্ষেত্রের ডাইভারজেন্স (∇·A⃗) শূন্য হলে', ch: 'phys1_ch2_vector', ans: 'ভেক্টর ক্ষেত্রটি সলিনয়ডাল (Solenoidal)', why: 'ফ্লাক্সের নিট উৎস বা সিঙ্ক না থাকলে ∇·A⃗ = ০ হয়' },
    { t: 'ভেক্টর ক্ষেত্রের কার্ল (∇×A⃗) শূন্য হলে', ch: 'phys1_ch2_vector', ans: 'ক্ষেত্ৰটি অঘূর্ণনশীল ও সংরক্ষণশীল', why: 'কোনো বিন্দুতে ঘূর্ণন প্রবণতা না থাকলে ∇×A⃗ = ০' },
    { t: 'পারসেক (Parsec) ও আলোকবর্ষের সম্পর্ক', ch: 'phys1_ch1_measurement', ans: '১ পারসেক = ৩.২৬ আলোকবর্ষ = ৩.০৮×১০¹⁶ m', why: 'মহাকাশীয় দূরত্বের বৃহত্তম ব্যবহারিক একক পারসেক' },
    { t: 'প্রাসের সর্বাধিক অনুভূমিক পাল্লা (R_max)', ch: 'phys1_ch3_dynamics', ans: 'θ = ৪৫° নিক্ষেপ কোণে R_max = v₀²/g', why: 'sin(২θ) = ১ হয় যখন θ = ৪৫°' },
    { t: 'দুটি ভিন্ন কোণে একই অনুভূমিক পাল্লার শর্ত', ch: 'phys1_ch3_dynamics', ans: 'কোণদ্বয় পরস্পরের পূরক (θ₁ + θ₂ = ৯০°)', why: 'sin(২θ) = sin(১৮০° − ২θ)' },
    { t: 'বলের ঘাত (Impulse, J = F·Δt)', ch: 'phys1_ch4_newtonian', ans: 'ভরবেগের পরিবর্তনের সমান (Δp); মাত্রা [MLT⁻¹]', why: 'অত্যন্ত ক্ষুদ্র সময়ে বৃহৎ বলের ক্রিয়া' },
    { t: 'কৌণিক ভরবেগের সংরক্ষণ সূত্র প্রযোজ্য যখন', ch: 'phys1_ch4_newtonian', ans: 'বাহ্যিক নিট টর্ক শূন্য (τ_ext = ০)', why: 'dL/dt = τ_ext = ০ হলে L = Iω ধ্রুবক থাকে' },
    { t: 'সমান্তরাল অক্ষ উপপাদ্য (Parallel Axis Theorem)', ch: 'phys1_ch4_newtonian', ans: 'I = I_cm + Md²', why: 'ভরকেন্দ্রগামী অক্ষের সমান্তরাল d দূরত্বের অক্ষে জড়তার ভ্রামক' },
    { t: 'লম্ব অক্ষ উপপাদ্য (Perpendicular Axis Theorem)', ch: 'phys1_ch4_newtonian', ans: 'I_z = I_x + I_y (কেবল সমতলীয় পাতের জন্য)', why: 'পাতলা সমতল চাকতি বা আয়তাকার পাতের ক্ষেত্রে প্রযোজ্য' },
    { t: 'সংরক্ষণশীল বলের দ্বারা বদ্ধ পথে কৃতকাজ', ch: 'phys1_ch5_work_energy', ans: 'সর্বদা শূন্য (∮ F⃗·dr⃗ = ০)', why: 'মহাকর্ষীয় ও স্থিরতড়িৎ বল সংরক্ষণশীল, ঘর্ষণ অসংরক্ষণশীল' },
    { t: 'ক্ষমতার (Power) মাত্রা ও ১ হর্সপাওয়ার (HP)', ch: 'phys1_ch5_work_energy', ans: '[ML²T⁻³] ও ১ HP = ৭৪৬ Watt', why: 'একক সময়ে কৃত কাজই ক্ষমতা' },
    { t: 'মুক্তিবেগ (v_e) ও কক্ষীয় বেগের (v_o) অনুপাত', ch: 'phys1_ch6_gravitation', ans: 'v_e = √২ · v_o (প্রায় ১.৪১৪ গুণ)', why: 'পৃথিবীতে v_e = ১১.২ km/s এবং v_o ≈ ৭.৯২ km/s' },
    { t: 'ভূ-স্থির (Geostationary) উপগ্রহের পর্যায়কাল ও উচ্চতা', ch: 'phys1_ch6_gravitation', ans: '২৪ ঘণ্টা ও ভূপৃষ্ঠ হতে ~৩৫,৮৬০ km উচ্চতায়', why: 'নিরক্ষীয় তলে পশ্চিম থেকে পূর্বে ঘোরে' },
    { t: 'পৃথিবীর কেন্দ্রে অভিকর্ষজ ত্বরণ (g) ও বস্তুর ওজন', ch: 'phys1_ch6_gravitation', ans: 'শূন্য (কিন্তু ভর অপরিবর্তিত)', why: 'g_center = g(১ − R/R) = ০' },
    { t: 'অসম্পূর্ণ স্থিতিস্থাপকতায় পয়সনের অনুপাতের (σ) সীমা', ch: 'phys1_ch7_matter', ans: 'তাত্ত্বিকভাবে −১ < σ < ০.৫ (বাস্তবে ০ থেকে ০.৫)', why: 'আয়তন প্রসারণের সীমা থেকেই এ তাত্ত্বিক মান আসে' },
    { t: 'সর্বাপেক্ষা বেশি স্থিতিস্থাপক পদার্থ (ইয়ং-এর গুণাঙ্ক)', ch: 'phys1_ch7_matter', ans: 'ইস্পাত (রবার নয়, কারণ ইস্পাতে Y ≈ ২×১০¹¹ Pa)', why: 'একই বিকৃতিতে ইস্পাতে অনেক বেশি পীড়ন লাগে' },
    { t: 'তরলের অভ্যন্তরে একই উচ্চতায় পৃষ্ঠশক্তি ও পৃষ্ঠটান', ch: 'phys1_ch7_matter', ans: 'সংখ্যাগতভাবে সমান (একক J/m² ≡ N/m)', why: 'পৃষ্ঠের ক্ষেত্রফল একক পরিমাণ বাড়াতে কৃত কাজই পৃষ্ঠটান' },
    { t: 'পানির সাথে কাচের স্পর্শ কোণ (Angle of Contact)', ch: 'phys1_ch7_matter', ans: 'সূক্ষ্মকোণ (প্রায় ০°–৮°, বিশুদ্ধ পানিতে ০°)', why: 'আসঞ্জন বল সংশক্তি বলের চেয়ে বেশি হওয়ায় পানি কাচ ভিজায়' },
    { t: 'পারদের সাথে কাচের স্পর্শ কোণ', ch: 'phys1_ch7_matter', ans: 'স্থূলকোণ (প্রায় ১৩৯°–১৪০°)', why: 'সংশক্তি বল বেশি হওয়ায় পারদ কাচে লেগে থাকে না' },
    { t: 'তরলের সংকট বেগ ও রেনল্ড সংখ্যা (Re)', ch: 'phys1_ch7_matter', ans: 'Re < ২০০০ ধারারেখ ও Re > ৩০০০ অশান্ত প্রবাহ', why: 'অসবর্ন রেনল্ডস প্রবাহের প্রকৃতি নির্ণয়ের মাত্রাহীন রাশি দেন' },
    { t: 'সান্দ্রতা গুণাঙ্কের (η) মাত্রা ও SI একক', ch: 'phys1_ch7_matter', ans: '[ML⁻¹T⁻¹] ও Pa·s (বা N·s/m²; CGS পয়েজ)', why: '১ Pa·s = ১০ Poise' },
    { t: 'গ্যাসের সান্দ্রতা তাপমাত্রা বৃদ্ধির সাথে', ch: 'phys1_ch7_matter', ans: 'বৃদ্ধি পায় (η ∝ √T), তরলের ক্ষেত্রে কমে', why: 'গ্যাসে অণুর ভরবেগ বিনিময় বাড়ে, তরলে আন্তঃআণবিক আকর্ষণ কমে' },
    { t: 'সেকেন্ড দোলকের দোলনকাল ও কম্পাঙ্ক', ch: 'phys1_ch8_periodic_motion', ans: 'দোলনকাল ২ s ও কম্পাঙ্ক ০.৫ Hz', why: 'প্রতি অর্ধ-দোলনে ১ সেকেন্ড সময় নেয়, আদর্শ দৈর্ঘ্য ~০.৯৯৩ m' },
    { t: 'সরল দোলন গতিতে সাম্যাবস্থায় বেগ ও ত্বরণ', ch: 'phys1_ch8_periodic_motion', ans: 'বেগ সর্বোচ্চ (ωA) ও ত্বরণ শূন্য', why: 'প্রান্তবিন্দুতে ঠিক উল্টো: বেগ শূন্য ও ত্বরণ সর্বোচ্চ (ω²A)' },
    { t: 'SHM-এ স্পন্দনশীল কণার ত্বরণ ও সরণের দশা পার্থক্য', ch: 'phys1_ch8_periodic_motion', ans: 'π রেডিয়ান (১৮০°)', why: 'a = −ω²x সমীকরণের ঋণাত্মক চিহ্ন বিপরীত দশা নির্দেশ করে' },
    { t: 'অনুপ্রস্থ ও অনুদৈর্ঘ্য তরঙ্গের পার্থক্যকারী ধর্ম', ch: 'phys1_ch9_waves', ans: 'সমবর্তন (Polarization) — কেবল অনুপ্রস্থ তরঙ্গে ঘটে', why: 'শব্দ বা অনুদৈর্ঘ্য তরঙ্গ সমবর্তিত হয় না' },
    { t: 'শব্দের বেগের ল্যাপ্লাস সংশোধন (রুদ্ধতাপীয় প্রক্রিয়া)', ch: 'phys1_ch9_waves', ans: 'v = √(γP/ρ) (নিউটনের √(P/ρ) নয়)', why: 'বায়ুর সংকোচন-প্রসারণ এত দ্রুত ঘটে যে তাপ আদান-প্রদান হয় না' },
    { t: 'একই তাপমাত্রায় জলীয় বাষ্পযুক্ত বাতাসে শব্দের বেগ', ch: 'phys1_ch9_waves', ans: 'শুষ্ক বাতাসের চেয়ে বেশি', why: 'আর্দ্র বায়ুর ঘনত্ব শুষ্ক বায়ুর চেয়ে কম (v ∝ ১/√ρ)' },
    { t: 'ডপলার ক্রিয়া কোন ক্ষেত্রে প্রযোজ্য নয় (শূন্য)', ch: 'phys1_ch9_waves', ans: 'উৎস ও শ্রোতার বেগ সংযোগরেখার সাথে লম্ব হলে', why: 'অনুপ্রস্থ ডপলার প্রভাব কেবল আপেক্ষিকতাবাদে আলোর ক্ষেত্রে দেখা যায়' },
    { t: 'স্থির তরঙ্গে পরপর দুটি নিস্পন্দ (Node) বিন্দুর দূরত্ব', ch: 'phys1_ch9_waves', ans: 'λ / ২ এবং একটি নিস্পন্দ ও সুস্পন্দের দূরত্ব λ / ৪', why: 'স্থির তরঙ্গে শক্তি সঞ্চালিত হয় না' },
    { t: 'সর্বজনীন গ্যাস ধ্রুবক R-এর SI মান ও মাত্রা', ch: 'phys1_ch10_ideal_gas', ans: '৮.৩১৪ J·mol⁻¹·K⁻¹; মাত্রা [ML²T⁻²θ⁻¹N⁻¹]', why: 'PV/nT থেকে প্রাপ্ত প্রতি মোলের কাজ-তাপমাত্রা অনুপাত' },
    { t: 'আদর্শ গ্যাসের ক্ষেত্রে অভ্যন্তরীণ শক্তি (U) কেবল নির্ভর করে', ch: 'phys1_ch10_ideal_gas', ans: 'পরম তাপমাত্রার (T) ওপর', why: 'আদর্শ গ্যাসের অণুগুলোর মধ্যে আন্তঃআণবিক স্থিতিশক্তি শূন্য' },
    { t: 'গ্যাসের গড় মুক্ত পথ (Mean Free Path, λ) সম্পর্ক', ch: 'phys1_ch10_ideal_gas', ans: 'λ ∝ ১/P (বা λ = ১/(√২ π n d²))', why: 'চাপ বা অণুর ঘনত্ব বাড়লে গড় মুক্ত পথ কমে' },
    { t: 'শিশিরাঙ্ক ও বায়ুর তাপমাত্রা সমান হয়ে গেলে আপেক্ষিক আর্দ্রতা', ch: 'phys1_ch10_ideal_gas', ans: '১০০% (বায়ু সম্পূর্ণ সম্পৃক্ত)', why: 'f = F হওয়ায় শিশির জমা শুরু হয়' },
    { t: 'আয়তন গুণাঙ্ক (K), ইয়ং-এর গুণাঙ্ক (Y) ও পয়সনের অনুপাত (σ)', ch: 'phys1_ch7_matter', ans: 'Y = ৩K(১ − ২σ)', why: 'স্থিতিস্থাপক ধ্রুবকসমূহের মৌলিক আন্তঃসম্পর্ক' },
    { t: 'রাস্তার ব্যাংকিং কোণ (θ) সূত্র', ch: 'phys1_ch4_newtonian', ans: 'tanθ = v² / (rg)', why: 'কেন্দ্রমুখী বলের অনুভূমিক উপাংশ সরবরাহের শর্ত' },
    { t: 'বার্নৌলির উপপাদ্য নিচের কোনটির সংরক্ষণ নীতির রূপ', ch: 'phys1_ch7_matter', ans: 'শক্তির সংরক্ষণশীলতা (প্রতি একক আয়তনে)', why: 'P + ½ρv² + ρgh = ধ্রুবক' },
    { t: 'ঘড়ির সেকেন্ডের কাঁটার কৌণিক বেগ (ω)', ch: 'phys1_ch4_newtonian', ans: 'π / ৩০ rad/s', why: '৬০ সেকেন্ডে ২π কোণ ঘুরে: ২π/৬০ = π/৩০ rad/s' },
  ];
  phys1Matrix.forEach((pm, idx) => {
    const d1 = phys1Matrix[(idx + 7) % phys1Matrix.length];
    const d2 = phys1Matrix[(idx + 15) % phys1Matrix.length];
    const d3 = phys1Matrix[(idx + 23) % phys1Matrix.length];
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'medical',
        question: `পদার্থবিজ্ঞান ১ম পত্রের '${pm.t}' বিষয়ে সঠিক সিদ্ধান্ত কোনটি?`,
        correct: pm.ans,
        distractors: [d1.ans, d2.ans, d3.ans],
        explanation: `${pm.t}: ${pm.ans} — কারণ ${pm.why}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · মৌলিক ধারণা ও সূত্র',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'dental',
        question: `'${pm.ans}' বৈশিষ্ট্য বা সমীকরণটি নিচের কোন ভৌত ধারণার সাথে সরাসরি জড়িত?`,
        correct: pm.t,
        distractors: [d1.t, d2.t, d3.t],
        explanation: `${pm.t} ⇒ ${pm.ans} (${pm.why})।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · সূত্র ও রাশি ম্যাচিং',
      })
    );
    list.push(
      buildMcq({
        id: nextId(),
        subjectId: 'phys_1',
        chapterId: pm.ch,
        visualLessonId: 'circuits_optics',
        hscLevel: '11',
        difficulty: 'board',
        question: `ভৌত বিজ্ঞানে '${pm.t}' সম্পর্কিত সিদ্ধান্তের মূল কারণ বা ব্যাখ্যা কোনটি?`,
        correct: pm.why,
        distractors: [d1.why, d2.why, d3.why],
        explanation: `${pm.t} → ${pm.ans}; কারণ ${pm.why}।`,
        reference: 'পদার্থবিজ্ঞান ১ম পত্র · অনুধাবন প্রশ্ন',
      })
    );
  });

  return list;
}
