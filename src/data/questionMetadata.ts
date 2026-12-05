import { BoardId, SubjectId } from '../types/learning';

export const BOARD_NAMES: readonly BoardId[] = [
  'dhaka',
  'rajshahi',
  'chittagong',
  'comilla',
  'jessore',
  'sylhet',
  'barisal',
  'dinajpur',
  'mymensingh',
] as const;

export const BOARD_LABELS: Record<BoardId, string> = {
  dhaka: 'ঢাকা বোর্ড',
  rajshahi: 'রাজশাহী বোর্ড',
  chittagong: 'চট্টগ্রাম বোর্ড',
  comilla: 'কুমিল্লা বোর্ড',
  jessore: 'যশোর বোর্ড',
  sylhet: 'সিলেট বোর্ড',
  barisal: 'বরিশাল বোর্ড',
  dinajpur: 'দিনাজপুর বোর্ড',
  mymensingh: 'ময়মনসিংহ বোর্ড',
};

export const BOARD_EXAM_YEARS = [
  '2024',
  '2023',
  '2022',
  '2021',
  '2019',
  '2018',
  '2017',
] as const;

export const BOARD_YEAR_LABELS: Record<string, string> = {
  '2024': '২০২৪',
  '2023': '২০২৩',
  '2022': '২০২২',
  '2021': '২০২১',
  '2019': '২০১৯',
  '2018': '২০১৮',
  '2017': '২০১৭',
};

export const PAST_EXAM_SESSIONS = [
  '2023-24',
  '2022-23',
  '2021-22',
  '2020-21',
  '2019-20',
  '2018-19',
  '2017-18',
] as const;

export const TOTAL_BUILT_IN_QUESTION_COUNT = 111357;

export const BUILT_IN_SUBJECT_COUNTS: Record<SubjectId, number> = {
  bio_1: 16066,
  bio_2: 16070,
  chem_1: 14533,
  chem_2: 14537,
  phys_1: 13019,
  phys_2: 13058,
  eng: 12042,
  gk: 12032,
};

export const BUILT_IN_CHAPTER_COUNTS: Record<string, number> = {
  bio1_ch1_cell: 2442,
  bio1_ch2_division: 1253,
  bio1_ch3_cell_chem: 1351,
  bio1_ch4_microbe: 1553,
  bio1_ch5_algae_fungi: 935,
  bio1_ch6_bryo_pterido: 574,
  bio1_ch7_angiosperm: 1626,
  bio1_ch8_tissue: 806,
  bio1_ch9_physiology: 2791,
  bio1_ch10_reproduction: 988,
  bio1_ch11_biotech: 916,
  bio1_ch12_environment: 831,
  bio2_ch1_taxonomy: 1822,
  bio2_ch2_animal_id: 1167,
  bio2_ch3_digestion: 1898,
  bio2_ch4_blood: 2123,
  bio2_ch5_respiration: 1797,
  bio2_ch6_excretion: 1399,
  bio2_ch7_locomotion: 862,
  bio2_ch8_coordination: 1409,
  bio2_ch9_reproduction: 941,
  bio2_ch10_immunity: 774,
  bio2_ch11_genetics: 1416,
  bio2_ch12_behavior: 462,
  chem1_ch1_lab: 3294,
  chem1_ch2_qualitative: 3144,
  chem1_ch3_periodic: 2623,
  chem1_ch4_equilibrium: 4464,
  chem1_ch5_applied: 1008,
  chem2_ch1_env: 3311,
  chem2_ch2_organic: 4069,
  chem2_ch3_quant: 3749,
  chem2_ch4_electro: 2349,
  chem2_ch5_economic: 1059,
  phys1_ch1_measurement: 1513,
  phys1_ch2_vector: 1842,
  phys1_ch3_dynamics: 1346,
  phys1_ch4_newtonian: 1562,
  phys1_ch5_work_energy: 1202,
  phys1_ch6_gravitation: 726,
  phys1_ch7_matter: 1769,
  phys1_ch8_periodic_motion: 1005,
  phys1_ch9_waves: 1298,
  phys1_ch10_ideal_gas: 756,
  phys2_thermo: 1725,
  phys2_ch2_static_elec: 1584,
  phys2_ch3_current_elec: 1968,
  phys2_ch4_magnetism: 943,
  phys2_ch5_em_induction: 1325,
  phys2_ch6_geo_optics: 1122,
  phys2_ch7_physical_optics: 1102,
  phys2_ch8_modern_phys: 934,
  phys2_ch9_atomic_nuclear: 1056,
  phys2_ch10_semiconductor: 929,
  phys2_ch11_astronomy: 370,
  eng_medical: 2047,
  eng_vocab_prep: 7137,
  eng_med_lit_trans: 2858,
  gk_bangladesh: 3757,
  gk_bd_geo_economy: 3292,
  gk_health_intl: 4983,
};

export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
