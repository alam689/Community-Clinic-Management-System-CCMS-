// ---------------------------------------------------------------------------
// CCMS demo data layer. No UI imports (DESIGN-SYSTEM §13).
// Everything is deterministic so screenshots, tables and charts are stable
// across reloads — a seeded PRNG stands in for the MIS / DHIS-2 backend.
// ---------------------------------------------------------------------------

export const TODAY = '2026-08-02';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rnd = mulberry32(20260802);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const between = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const chance = (p) => rnd() < p;

// Formats from local date parts, not toISOString() — toISOString() converts to
// UTC first, which silently shifts every date by a day east of Greenwich.
function shiftDate(iso, days) {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + days);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export const dateShift = shiftDate;

// --------------------------------------------------------------- the clinic
export const CLINIC = {
  name: 'Char Baria Community Clinic',
  code: 'CC-BAR-0417',
  ward: 'Ward 4',
  union: 'Char Baria Union',
  upazila: 'Barishal Sadar',
  district: 'Barishal',
  division: 'Barishal',
  established: '2011-03-14',
  trust: 'Community Clinic Health Support Trust',
  operatingSince: '2024-12-15',
  populationServed: 8420,
  households: 1876,
  catchmentVillages: ['Char Baria', 'Uttar Char', 'Dakshin Para', 'Majher Char', 'Notun Bazar'],
  referralChain: [
    { level: 'Union', name: 'Char Baria UH&FWC', distanceKm: 3.2 },
    { level: 'Upazila', name: 'Barishal Sadar Upazila Health Complex', distanceKm: 11.5 },
    { level: 'District', name: 'Barishal General Hospital', distanceKm: 18.0 },
    { level: 'Tertiary', name: 'Sher-e-Bangla Medical College Hospital', distanceKm: 21.4 },
  ],
  facilities: {
    epiCenter: true,
    normalDelivery: true,
    digitalReporting: true,
    solarPower: true,
    vaccineFridge: 'ILR-2 (WHO PQS)',
  },
};

// ---------------------------------------------------------------- workforce
export const STAFF = [
  {
    id: 'CHCP-0417', name: 'Rezaul Karim', role: 'CHCP', roleLong: 'Community Health Care Provider',
    days: 'Every working day', phone: '01712-004417', status: 'On duty', joined: '2016-06-01',
    duties: ['Clinical consultation', 'Treatment & dispensing', 'DHIS-2 reporting', 'Clinic management'],
  },
  {
    id: 'HA-0417', name: 'Shirin Akter', role: 'HA', roleLong: 'Health Assistant',
    days: 'Sun · Wed', phone: '01813-114417', status: 'On duty', joined: '2018-01-15',
    duties: ['Immunization (EPI)', 'Disease surveillance', 'Outreach sessions', 'Vaccine cold chain'],
  },
  {
    id: 'FWA-0417', name: 'Nasima Begum', role: 'FWA', roleLong: 'Family Welfare Assistant',
    days: 'Mon · Thu', phone: '01911-224417', status: 'Field visit', joined: '2019-09-03',
    duties: ['Family planning counselling', 'Maternal health', 'Household visits', 'Contraceptive supply'],
  },
  {
    id: 'CG-0417', name: 'Abdul Mannan', role: 'CG Chair', roleLong: 'Community Group Chairperson',
    days: 'Monthly meeting', phone: '01722-334417', status: 'Off site', joined: '2021-02-10',
    duties: ['Community mobilisation', 'Clinic oversight', 'Local resource support'],
  },
];

// ------------------------------------------------------------ patient registry
const MALE_NAMES = ['Abdul Karim', 'Rafiqul Islam', 'Jashim Uddin', 'Sohel Rana', 'Nazmul Hoque', 'Anwar Hossain',
  'Mizanur Rahman', 'Belal Hossain', 'Kamal Mia', 'Shafiqul Alam', 'Ariful Islam', 'Delwar Hossain',
  'Sabbir Ahmed', 'Rubel Mia', 'Motaleb Sarder', 'Ibrahim Khalil', 'Nurul Amin', 'Jahangir Alam'];
const FEMALE_NAMES = ['Rahima Khatun', 'Salma Begum', 'Ayesha Siddika', 'Rokeya Begum', 'Shahnaz Parvin',
  'Morjina Akter', 'Taslima Begum', 'Fatema Khatun', 'Nasrin Sultana', 'Momena Bibi', 'Jharna Akter',
  'Rehana Parvin', 'Sufia Khatun', 'Hasina Begum', 'Sathi Akter', 'Marium Begum', 'Lipi Akter', 'Rina Begum'];
const CHILD_NAMES = ['Tanvir', 'Sadia', 'Riyad', 'Mim', 'Arafat', 'Nusrat', 'Sami', 'Jannat', 'Rakib', 'Tisha',
  'Hasan', 'Maisha', 'Sifat', 'Anika', 'Fahim', 'Labiba'];
const VILLAGES = CLINIC.catchmentVillages;
const BLOOD = ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'];

function phone() {
  return '01' + pick(['3', '5', '6', '7', '8', '9']) + between(10, 99) + '-' + between(100000, 999999);
}

export const PATIENTS = Array.from({ length: 86 }, (_, i) => {
  const kind = rnd();
  let sex, ageMonths, name;
  if (kind < 0.26) {                       // under-five
    sex = chance(0.5) ? 'M' : 'F';
    ageMonths = between(0, 59);
    name = pick(CHILD_NAMES) + ' ' + pick(['Hossain', 'Islam', 'Akter', 'Rahman', 'Begum']);
  } else if (kind < 0.62) {                // women of reproductive age
    sex = 'F';
    ageMonths = between(15, 45) * 12;
    name = pick(FEMALE_NAMES);
  } else {
    sex = chance(0.55) ? 'M' : 'F';
    ageMonths = between(6, 78) * 12;
    name = sex === 'M' ? pick(MALE_NAMES) : pick(FEMALE_NAMES);
  }

  const flags = [];
  if (sex === 'F' && ageMonths >= 180 && ageMonths <= 540 && chance(0.22)) flags.push('ANC');
  if (ageMonths < 60) flags.push('U5');
  if (ageMonths < 24 && chance(0.85)) flags.push('EPI');
  if (sex === 'F' && ageMonths >= 216 && ageMonths <= 540 && chance(0.3)) flags.push('FP');
  if (ageMonths > 480 && chance(0.35)) flags.push('NCD');

  return {
    reg: 'CC0417-' + String(1000 + i),
    hid: String(between(1000000000, 9999999999)),
    name,
    sex,
    ageMonths,
    phone: phone(),
    village: pick(VILLAGES),
    ward: CLINIC.ward,
    guardian: ageMonths < 180 ? pick(FEMALE_NAMES) : null,
    blood: chance(0.72) ? pick(BLOOD) : null,
    registered: shiftDate(TODAY, -between(20, 1400)),
    lastVisit: shiftDate(TODAY, -between(0, 210)),
    visits: between(1, 22),
    flags,
  };
}).sort((a, b) => (a.lastVisit < b.lastVisit ? 1 : -1));

export const patientByReg = (reg) => PATIENTS.find((p) => p.reg === reg) || null;

// ------------------------------------------------------------------- OPD queue
const COMPLAINTS = ['Fever', 'Cough & cold', 'Diarrhoea', 'Skin infection', 'Minor injury', 'Headache',
  'Abdominal pain', 'Anaemia (suspected)', 'Worm infestation', 'Eye infection', 'Ear discharge',
  'Body ache', 'Dysentery', 'Scabies', 'Hypertension follow-up'];
// A completed encounter resolves as treated or counselled; "Referred" is a
// status of its own, so it must not also appear here or the two disagree.
const OUTCOMES = ['Treated', 'Treated', 'Treated', 'Counselled'];

export const QUEUE = Array.from({ length: 14 }, (_, i) => {
  const p = PATIENTS[between(0, PATIENTS.length - 1)];
  const status = i < 1 ? 'In Consultation' : i < 5 ? 'Waiting' : chance(0.14) ? 'Referred' : 'Completed';
  return {
    token: 'T' + String(i + 1).padStart(2, '0'),
    reg: p.reg,
    name: p.name,
    sex: p.sex,
    ageMonths: p.ageMonths,
    village: p.village,
    arrived: `${String(8 + Math.floor(i / 3)).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`,
    complaint: pick(COMPLAINTS),
    triage: chance(0.1) ? 'Urgent' : chance(0.25) ? 'Priority' : 'Routine',
    status,
    temp: 36.4 + Math.round(rnd() * 30) / 10,
    outcome: status === 'Completed' ? pick(OUTCOMES) : status === 'Referred' ? 'Referred' : null,
  };
}).sort((a, b) => (a.token > b.token ? 1 : -1));

export const TOP_DIAGNOSES = [
  { name: 'Acute respiratory infection', code: 'ARI', count: 148, prev: 132 },
  { name: 'Fever (undiagnosed)', code: 'FEV', count: 121, prev: 128 },
  { name: 'Diarrhoeal disease', code: 'DIA', count: 96, prev: 74 },
  { name: 'Skin diseases', code: 'SKN', count: 61, prev: 58 },
  { name: 'Peptic ulcer / gastritis', code: 'GAS', count: 54, prev: 55 },
  { name: 'Anaemia', code: 'ANM', count: 43, prev: 39 },
  { name: 'Worm infestation', code: 'WRM', count: 38, prev: 46 },
  { name: 'Hypertension', code: 'HTN', count: 31, prev: 24 },
  { name: 'Minor injury / wound', code: 'INJ', count: 27, prev: 29 },
  { name: 'Eye & ear infection', code: 'EYE', count: 22, prev: 20 },
];

// Daily attendance for the last 30 days (dashboard area chart).
export const ATTENDANCE_SERIES = Array.from({ length: 30 }, (_, i) => {
  const day = shiftDate(TODAY, -(29 - i));
  const dow = new Date(day + 'T00:00:00').getDay();
  const base = dow === 5 ? 18 : dow === 6 ? 34 : 52;     // Friday is a short day
  return { date: day, value: Math.max(8, base + between(-9, 14)) };
});

export const SERVICE_MIX = [
  { key: 'General OPD', value: 612, tone: 'accent' },
  { key: 'Maternal (ANC/PNC)', value: 184, tone: 'up' },
  { key: 'Child health & IMCI', value: 233, tone: 'warn' },
  { key: 'Immunization (EPI)', value: 297, tone: 'info' },
  { key: 'Family planning', value: 141, tone: 'flat' },
];

// -------------------------------------------------------------- maternal care
export const ANC_REGISTER = Array.from({ length: 18 }, (_, i) => {
  const p = PATIENTS.filter((x) => x.flags.includes('ANC'))[i % Math.max(1, PATIENTS.filter((x) => x.flags.includes('ANC')).length)]
    || PATIENTS[i];
  const ga = between(6, 39);
  const visitsDone = ga < 12 ? 1 : ga < 20 ? between(1, 2) : ga < 30 ? between(2, 3) : between(2, 4);
  const risks = [];
  if (chance(0.18)) risks.push('Severe anaemia');
  if (chance(0.12)) risks.push('High BP');
  if (chance(0.1)) risks.push('Age > 35');
  if (chance(0.08)) risks.push('Short stature');
  if (chance(0.07)) risks.push('Previous C-section');
  return {
    id: 'ANC-' + String(2400 + i),
    reg: p.reg,
    name: p.name,
    ageMonths: p.ageMonths,
    village: p.village,
    phone: p.phone,
    lmp: shiftDate(TODAY, -(ga * 7)),
    edd: shiftDate(TODAY, (40 - ga) * 7),
    ga,
    gravida: between(1, 5),
    visitsDone,
    nextVisit: shiftDate(TODAY, between(-6, 26)),
    hb: Math.round((9 + rnd() * 4) * 10) / 10,
    bpSys: between(96, 152),
    bpDia: between(60, 98),
    weight: Math.round((44 + rnd() * 18) * 10) / 10,
    tt: between(2, 5),
    ifaGiven: chance(0.88),
    risk: risks.length ? 'High' : 'Normal',
    risks,
    plan: chance(0.55) ? 'CC (NVD)' : chance(0.5) ? 'UH&FWC' : 'Upazila Health Complex',
  };
});

export const PNC_REGISTER = Array.from({ length: 9 }, (_, i) => {
  const p = PATIENTS.filter((x) => x.sex === 'F')[i * 3];
  const dd = between(1, 40);
  return {
    id: 'PNC-' + String(1200 + i),
    reg: p.reg,
    name: p.name,
    village: p.village,
    deliveryDate: shiftDate(TODAY, -dd),
    daysPost: dd,
    place: pick(['CC (NVD)', 'CC (NVD)', 'UH&FWC', 'Upazila Health Complex', 'Home']),
    mode: chance(0.78) ? 'Normal vaginal' : 'Caesarean',
    babySex: chance(0.5) ? 'M' : 'F',
    babyWeight: Math.round((2.1 + rnd() * 1.5) * 100) / 100,
    visitsDone: dd < 2 ? 1 : dd < 7 ? 2 : dd < 30 ? 3 : 4,
    breastfeeding: chance(0.86) ? 'Exclusive' : 'Mixed',
    complication: chance(0.14) ? pick(['Fever', 'Excess bleeding', 'Perineal infection']) : null,
  };
});

export const DELIVERIES = [
  { id: 'NVD-0091', mother: 'Sathi Akter', date: shiftDate(TODAY, -3), outcome: 'Live birth', sex: 'F', weight: 2.9, attendant: 'CHCP + trained TBA', status: 'Discharged' },
  { id: 'NVD-0090', mother: 'Lipi Akter', date: shiftDate(TODAY, -11), outcome: 'Live birth', sex: 'M', weight: 3.2, attendant: 'CHCP', status: 'Discharged' },
  { id: 'NVD-0089', mother: 'Morjina Akter', date: shiftDate(TODAY, -19), outcome: 'Live birth', sex: 'M', weight: 2.4, attendant: 'CHCP', status: 'Referred (LBW)' },
  { id: 'NVD-0088', mother: 'Rina Begum', date: shiftDate(TODAY, -27), outcome: 'Live birth', sex: 'F', weight: 3.0, attendant: 'CHCP + HA', status: 'Discharged' },
];

// ---------------------------------------------------------------- child health
export const CHILD_REGISTER = PATIENTS.filter((p) => p.ageMonths < 60)
  .slice(0, 22)
  .map((p, i) => {
    // Roughly mirrors national under-five prevalence: a few SAM, more MAM.
    const status = i % 9 === 0 ? 'SAM' : i % 5 === 0 ? 'MAM' : 'Normal';
    return {
      reg: p.reg,
      name: p.name,
      sex: p.sex,
      ageMonths: p.ageMonths,
      village: p.village,
      guardian: p.guardian,
      weight: Math.round((2.8 + p.ageMonths * 0.17 + rnd() * 1.4) * 10) / 10,
      height: Math.round((49 + p.ageMonths * 1.05 + rnd() * 4) * 10) / 10,
      muac: Math.round((10.5 + rnd() * 4.5) * 10) / 10,
      nutrition: status,
      vitA: chance(0.82),
      deworm: p.ageMonths >= 12 ? chance(0.76) : null,
      imci: chance(0.35) ? pick(['Pneumonia', 'No pneumonia: cough/cold', 'Some dehydration', 'Ear infection', 'Fever - malaria unlikely']) : null,
      lastGrowth: shiftDate(TODAY, -between(2, 70)),
    };
  });

export const GROWTH_TREND = Array.from({ length: 12 }, (_, i) => ({
  month: shiftDate(TODAY, -(11 - i) * 30).slice(0, 7),
  weighed: between(120, 190),
  sam: between(1, 7),
  mam: between(6, 19),
}));

// ---------------------------------------------------------------------- EPI
export const ANTIGENS = [
  { code: 'BCG', label: 'BCG', due: 'At birth' },
  { code: 'PENTA1', label: 'Penta-1', due: '6 weeks' },
  { code: 'PENTA2', label: 'Penta-2', due: '10 weeks' },
  { code: 'PENTA3', label: 'Penta-3', due: '14 weeks' },
  { code: 'PCV1', label: 'PCV-1', due: '6 weeks' },
  { code: 'PCV2', label: 'PCV-2', due: '10 weeks' },
  { code: 'PCV3', label: 'PCV-3', due: '14 weeks' },
  { code: 'IPV', label: 'IPV', due: '14 weeks' },
  { code: 'MR1', label: 'MR-1', due: '9 months' },
  { code: 'MR2', label: 'MR-2', due: '15 months' },
];

const DUE_AGE = { BCG: 0, PENTA1: 1.5, PENTA2: 2.5, PENTA3: 3.5, PCV1: 1.5, PCV2: 2.5, PCV3: 3.5, IPV: 3.5, MR1: 9, MR2: 15 };

export const EPI_REGISTER = PATIENTS.filter((p) => p.ageMonths < 24)
  .slice(0, 16)
  .map((p) => {
    const doses = {};
    ANTIGENS.forEach((a) => {
      const dueAt = DUE_AGE[a.code];
      if (p.ageMonths < dueAt) doses[a.code] = 'na';
      else if (chance(0.86)) doses[a.code] = 'done';
      else if (p.ageMonths - dueAt > 1.5) doses[a.code] = 'late';
      else doses[a.code] = 'due';
    });
    return {
      reg: p.reg,
      name: p.name,
      sex: p.sex,
      ageMonths: p.ageMonths,
      village: p.village,
      guardian: p.guardian,
      card: 'EPI-' + String(between(10000, 99999)),
      doses,
      nextDue: shiftDate(TODAY, between(-14, 30)),
    };
  });

export const EPI_SESSIONS = [
  { date: shiftDate(TODAY, 1), site: 'Community Clinic (fixed)', target: 26, type: 'Routine EPI', staff: 'Shirin Akter (HA)' },
  { date: shiftDate(TODAY, 4), site: 'Uttar Char outreach', target: 18, type: 'Outreach', staff: 'Shirin Akter (HA)' },
  { date: shiftDate(TODAY, 8), site: 'Community Clinic (fixed)', target: 24, type: 'Routine EPI', staff: 'Shirin Akter (HA)' },
  { date: shiftDate(TODAY, 11), site: 'Majher Char outreach', target: 15, type: 'Outreach', staff: 'Shirin Akter (HA)' },
  { date: shiftDate(TODAY, 15), site: 'Notun Bazar school', target: 40, type: 'Td campaign', staff: 'HA + FWA' },
];

export const VACCINE_STOCK = [
  { name: 'BCG', vials: 12, doses: 240, temp: 'OK', vvm: 'Stage 1', expiry: '2027-01-31' },
  { name: 'Pentavalent', vials: 18, doses: 180, temp: 'OK', vvm: 'Stage 1', expiry: '2026-11-30' },
  { name: 'PCV', vials: 15, doses: 60, temp: 'OK', vvm: 'Stage 2', expiry: '2026-10-15' },
  { name: 'bOPV', vials: 22, doses: 440, temp: 'OK', vvm: 'Stage 1', expiry: '2027-03-31' },
  { name: 'IPV', vials: 6, doses: 30, temp: 'OK', vvm: 'Stage 1', expiry: '2026-12-31' },
  { name: 'MR', vials: 9, doses: 90, temp: 'OK', vvm: 'Stage 2', expiry: '2026-09-30' },
  { name: 'Td', vials: 14, doses: 140, temp: 'OK', vvm: 'Stage 1', expiry: '2027-06-30' },
];

export const COLD_CHAIN = Array.from({ length: 14 }, (_, i) => ({
  date: shiftDate(TODAY, -(13 - i)),
  am: Math.round((3 + rnd() * 3) * 10) / 10,
  pm: Math.round((3 + rnd() * 3.4) * 10) / 10,
}));

export const EPI_COVERAGE = [
  { antigen: 'BCG', target: 172, given: 168 },
  { antigen: 'Penta-3', target: 172, given: 159 },
  { antigen: 'PCV-3', target: 172, given: 156 },
  { antigen: 'IPV', target: 172, given: 151 },
  { antigen: 'MR-1', target: 168, given: 154 },
  { antigen: 'MR-2', target: 165, given: 141 },
];

// ------------------------------------------------------------ family planning
export const FP_METHODS = [
  { code: 'OP', name: 'Oral pill (Shukhi)', users: 214, stock: 640, unit: 'cycles', reorder: 300, color: 'accent' },
  { code: 'CN', name: 'Condom', users: 98, stock: 1420, unit: 'pieces', reorder: 800, color: 'info' },
  { code: 'IJ', name: 'Injectable (3-monthly)', users: 132, stock: 86, unit: 'vials', reorder: 120, color: 'warn' },
  { code: 'IU', name: 'IUD (referral)', users: 21, stock: null, unit: '—', reorder: null, color: 'flat' },
  { code: 'IM', name: 'Implant (referral)', users: 17, stock: null, unit: '—', reorder: null, color: 'flat' },
  { code: 'PM', name: 'Permanent method (referral)', users: 9, stock: null, unit: '—', reorder: null, color: 'flat' },
];

export const FP_CLIENTS = PATIENTS.filter((p) => p.flags.includes('FP'))
  .slice(0, 14)
  .map((p, i) => ({
    reg: p.reg,
    name: p.name,
    ageMonths: p.ageMonths,
    village: p.village,
    phone: p.phone,
    method: FP_METHODS[i % 4].name,
    methodCode: FP_METHODS[i % 4].code,
    since: shiftDate(TODAY, -between(60, 900)),
    children: between(0, 4),
    nextSupply: shiftDate(TODAY, between(-8, 40)),
    counselled: chance(0.9),
  }));

export const FP_TREND = Array.from({ length: 12 }, (_, i) => ({
  month: shiftDate(TODAY, -(11 - i) * 30).slice(0, 7),
  newAcceptors: between(6, 22),
  dropouts: between(1, 9),
}));

// -------------------------------------------------------------- medicine store
export const MEDICINES = [
  { code: 'EDL-01', name: 'Tab. Paracetamol 500 mg', unit: 'tablet', group: 'Analgesic', onHand: 4200, reorder: 1500, monthlyUse: 2100, batch: 'PC-2411', expiry: '2027-04-30', received: shiftDate(TODAY, -12) },
  { code: 'EDL-02', name: 'ORS sachet (WHO formula)', unit: 'sachet', group: 'Rehydration', onHand: 260, reorder: 400, monthlyUse: 380, batch: 'OR-2503', expiry: '2027-08-31', received: shiftDate(TODAY, -26) },
  { code: 'EDL-03', name: 'Tab. Zinc 20 mg (dispersible)', unit: 'tablet', group: 'Child health', onHand: 980, reorder: 600, monthlyUse: 520, batch: 'ZN-2502', expiry: '2027-02-28', received: shiftDate(TODAY, -26) },
  { code: 'EDL-04', name: 'Tab. Iron + Folic Acid', unit: 'tablet', group: 'Maternal', onHand: 3100, reorder: 1200, monthlyUse: 1450, batch: 'IF-2501', expiry: '2027-06-30', received: shiftDate(TODAY, -12) },
  { code: 'EDL-05', name: 'Tab. Calcium Carbonate 500 mg', unit: 'tablet', group: 'Maternal', onHand: 1750, reorder: 900, monthlyUse: 860, batch: 'CA-2412', expiry: '2027-05-31', received: shiftDate(TODAY, -12) },
  { code: 'EDL-06', name: 'Cap. Amoxicillin 250 mg', unit: 'capsule', group: 'Antibiotic', onHand: 720, reorder: 500, monthlyUse: 470, batch: 'AM-2504', expiry: '2026-12-31', received: shiftDate(TODAY, -40) },
  { code: 'EDL-07', name: 'Tab. Cotrimoxazole 480 mg', unit: 'tablet', group: 'Antibiotic', onHand: 640, reorder: 400, monthlyUse: 300, batch: 'CT-2501', expiry: '2027-01-31', received: shiftDate(TODAY, -40) },
  { code: 'EDL-08', name: 'Tab. Metronidazole 400 mg', unit: 'tablet', group: 'Antibiotic', onHand: 410, reorder: 350, monthlyUse: 290, batch: 'MT-2503', expiry: '2026-10-31', received: shiftDate(TODAY, -40) },
  { code: 'EDL-09', name: 'Tab. Antacid (Al/Mg)', unit: 'tablet', group: 'GI', onHand: 1980, reorder: 800, monthlyUse: 740, batch: 'AN-2412', expiry: '2027-03-31', received: shiftDate(TODAY, -12) },
  { code: 'EDL-10', name: 'Cap. Omeprazole 20 mg', unit: 'capsule', group: 'GI', onHand: 520, reorder: 400, monthlyUse: 360, batch: 'OM-2502', expiry: '2027-07-31', received: shiftDate(TODAY, -12) },
  { code: 'EDL-11', name: 'Tab. Cetirizine 10 mg', unit: 'tablet', group: 'Antihistamine', onHand: 1120, reorder: 500, monthlyUse: 430, batch: 'CZ-2501', expiry: '2027-09-30', received: shiftDate(TODAY, -12) },
  { code: 'EDL-12', name: 'Tab. Albendazole 400 mg', unit: 'tablet', group: 'Anthelmintic', onHand: 190, reorder: 300, monthlyUse: 250, batch: 'AB-2411', expiry: '2026-09-30', received: shiftDate(TODAY, -55) },
  { code: 'EDL-13', name: 'Cap. Vitamin A 200,000 IU', unit: 'capsule', group: 'Micronutrient', onHand: 340, reorder: 200, monthlyUse: 120, batch: 'VA-2502', expiry: '2027-05-31', received: shiftDate(TODAY, -26) },
  { code: 'EDL-14', name: 'Tab. Vitamin B-Complex', unit: 'tablet', group: 'Micronutrient', onHand: 2260, reorder: 900, monthlyUse: 810, batch: 'VB-2501', expiry: '2027-04-30', received: shiftDate(TODAY, -12) },
  { code: 'EDL-15', name: 'Tab. Salbutamol 4 mg', unit: 'tablet', group: 'Respiratory', onHand: 480, reorder: 300, monthlyUse: 210, batch: 'SB-2503', expiry: '2027-02-28', received: shiftDate(TODAY, -26) },
  { code: 'EDL-16', name: 'Syrup Paracetamol 60 ml', unit: 'bottle', group: 'Child health', onHand: 96, reorder: 80, monthlyUse: 74, batch: 'SP-2504', expiry: '2026-11-30', received: shiftDate(TODAY, -26) },
  { code: 'EDL-17', name: 'Benzyl Benzoate Lotion 25%', unit: 'bottle', group: 'Dermatology', onHand: 42, reorder: 40, monthlyUse: 31, batch: 'BB-2501', expiry: '2027-01-31', received: shiftDate(TODAY, -55) },
  { code: 'EDL-18', name: 'Povidone Iodine 10% solution', unit: 'bottle', group: 'Antiseptic', onHand: 58, reorder: 30, monthlyUse: 22, batch: 'PI-2502', expiry: '2027-06-30', received: shiftDate(TODAY, -55) },
  { code: 'EDL-19', name: 'Whitfield Ointment', unit: 'tube', group: 'Dermatology', onHand: 27, reorder: 35, monthlyUse: 29, batch: 'WF-2412', expiry: '2026-12-31', received: shiftDate(TODAY, -55) },
  { code: 'EDL-20', name: 'Tetracycline Eye Ointment 1%', unit: 'tube', group: 'Ophthalmic', onHand: 64, reorder: 40, monthlyUse: 26, batch: 'TE-2501', expiry: '2027-03-31', received: shiftDate(TODAY, -26) },
  { code: 'EDL-21', name: 'Clotrimazole Cream 1%', unit: 'tube', group: 'Dermatology', onHand: 71, reorder: 40, monthlyUse: 33, batch: 'CL-2503', expiry: '2027-08-31', received: shiftDate(TODAY, -26) },
  { code: 'EDL-22', name: 'Chlorhexidine 7.1% (cord care)', unit: 'tube', group: 'Newborn care', onHand: 88, reorder: 50, monthlyUse: 18, batch: 'CH-2502', expiry: '2027-10-31', received: shiftDate(TODAY, -26) },
];

export const DISPENSE_LOG = Array.from({ length: 10 }, (_, i) => {
  const m = MEDICINES[between(0, MEDICINES.length - 1)];
  const p = PATIENTS[between(0, 20)];
  return {
    id: 'DSP-' + String(4820 - i),
    date: shiftDate(TODAY, -Math.floor(i / 3)),
    time: `${String(9 + (i % 7)).padStart(2, '0')}:${String((i * 13) % 60).padStart(2, '0')}`,
    reg: p.reg,
    patient: p.name,
    item: m.name,
    qty: between(4, 30),
    unit: m.unit,
    by: 'CHCP',
  };
});

// ------------------------------------------------------------------ referrals
export const REFERRALS = Array.from({ length: 16 }, (_, i) => {
  const p = PATIENTS[between(0, PATIENTS.length - 1)];
  const facility = pick(CLINIC.referralChain);
  const status = i < 3 ? 'Pending' : i < 6 ? 'In transit' : chance(0.2) ? 'Not attended' : 'Completed';
  return {
    id: 'REF-' + String(3140 - i),
    date: shiftDate(TODAY, -i),
    reg: p.reg,
    name: p.name,
    sex: p.sex,
    ageMonths: p.ageMonths,
    village: p.village,
    reason: pick(['Obstetric complication', 'Severe pneumonia', 'Severe dehydration', 'Severe acute malnutrition',
      'Suspected TB', 'Uncontrolled hypertension', 'Deep laceration', 'Prolonged fever', 'Anaemia in pregnancy']),
    urgency: chance(0.25) ? 'Emergency' : chance(0.4) ? 'Urgent' : 'Routine',
    to: facility.name,
    level: facility.level,
    distanceKm: facility.distanceKm,
    status,
    feedback: status === 'Completed' ? chance(0.6) : false,
  };
});

// ------------------------------------------------------- health education / IEC
export const EDU_SESSIONS = [
  { id: 'HE-0312', date: shiftDate(TODAY, 2), topic: 'Safe drinking water & sanitation', audience: 'Households', target: 45, village: 'Uttar Char', by: 'HA', status: 'Planned' },
  { id: 'HE-0311', date: shiftDate(TODAY, 5), topic: 'Adolescent health & menstrual hygiene', audience: 'Adolescent girls', target: 60, village: 'Notun Bazar', by: 'FWA', status: 'Planned' },
  { id: 'HE-0310', date: shiftDate(TODAY, -2), topic: 'Exclusive breastfeeding', audience: 'Mothers', target: 32, attended: 29, village: 'Char Baria', by: 'FWA', status: 'Completed' },
  { id: 'HE-0309', date: shiftDate(TODAY, -6), topic: 'Dengue prevention & mosquito control', audience: 'Community', target: 80, attended: 71, village: 'Char Baria', by: 'CHCP', status: 'Completed' },
  { id: 'HE-0308', date: shiftDate(TODAY, -13), topic: 'Non-communicable disease prevention', audience: 'Adults 35+', target: 50, attended: 38, village: 'Dakshin Para', by: 'CHCP', status: 'Completed' },
  { id: 'HE-0307', date: shiftDate(TODAY, -20), topic: 'Mental health awareness', audience: 'Community', target: 40, attended: 27, village: 'Majher Char', by: 'CHCP', status: 'Completed' },
];

export const CAMPAIGNS = [
  { name: 'Vitamin A Plus Campaign', window: 'Round 2 · Aug 2026', progress: 0, target: 690, done: 0, status: 'Upcoming' },
  { name: 'National Deworming Week', window: 'Jul 2026', progress: 94, target: 812, done: 763, status: 'Completed' },
  { name: 'Measles-Rubella catch-up', window: 'Jun 2026', progress: 88, target: 340, done: 299, status: 'Completed' },
  { name: 'Dengue awareness drive', window: 'Ongoing', progress: 62, target: 1876, done: 1163, status: 'Active' },
];

export const SURVEILLANCE = [
  { disease: 'Dengue', week: 3, prevWeek: 1, threshold: 5, trend: 'up' },
  { disease: 'Diarrhoea', week: 21, prevWeek: 14, threshold: 25, trend: 'up' },
  { disease: 'Measles (suspected)', week: 0, prevWeek: 1, threshold: 1, trend: 'down' },
  { disease: 'ARI', week: 34, prevWeek: 37, threshold: 60, trend: 'down' },
  { disease: 'Typhoid (suspected)', week: 2, prevWeek: 2, threshold: 5, trend: 'flat' },
];

// ------------------------------------------------------------------ reporting
export const REPORT_MONTHS = ['2026-07', '2026-06', '2026-05', '2026-04', '2026-03', '2026-02'];

export const DHIS_INDICATORS = [
  { group: 'Service delivery', code: 'CC-01', name: 'Total patients served', value: 1467, prev: 1392, target: 1400, unit: 'persons' },
  { group: 'Service delivery', code: 'CC-02', name: 'New registrations', value: 88, prev: 74, target: 80, unit: 'persons' },
  { group: 'Service delivery', code: 'CC-03', name: 'Referrals issued', value: 41, prev: 36, target: null, unit: 'cases' },
  { group: 'Maternal', code: 'MH-01', name: 'Pregnancy registrations', value: 24, prev: 21, target: 22, unit: 'women' },
  { group: 'Maternal', code: 'MH-02', name: 'ANC 4+ visits completed', value: 19, prev: 17, target: 20, unit: 'women' },
  { group: 'Maternal', code: 'MH-03', name: 'Normal deliveries at CC', value: 4, prev: 3, target: 4, unit: 'births' },
  { group: 'Maternal', code: 'MH-04', name: 'PNC within 48 hours', value: 17, prev: 15, target: 20, unit: 'women' },
  { group: 'Child', code: 'CH-01', name: 'Children weighed (growth monitoring)', value: 168, prev: 154, target: 175, unit: 'children' },
  { group: 'Child', code: 'CH-02', name: 'SAM cases identified & referred', value: 3, prev: 5, target: null, unit: 'children' },
  { group: 'Child', code: 'CH-03', name: 'IMCI cases managed', value: 96, prev: 88, target: null, unit: 'cases' },
  { group: 'Immunization', code: 'EP-01', name: 'Penta-3 doses administered', value: 27, prev: 25, target: 29, unit: 'doses' },
  { group: 'Immunization', code: 'EP-02', name: 'MR-1 doses administered', value: 24, prev: 26, target: 28, unit: 'doses' },
  { group: 'Immunization', code: 'EP-03', name: 'Sessions held', value: 9, prev: 8, target: 9, unit: 'sessions' },
  { group: 'Family planning', code: 'FP-01', name: 'New FP acceptors', value: 14, prev: 12, target: 15, unit: 'clients' },
  { group: 'Family planning', code: 'FP-02', name: 'Contraceptive prevalence (CPR)', value: 63.4, prev: 62.1, target: 65, unit: '%' },
  { group: 'Health education', code: 'HE-01', name: 'Awareness sessions held', value: 6, prev: 5, target: 6, unit: 'sessions' },
  { group: 'Health education', code: 'HE-02', name: 'Participants reached', value: 238, prev: 202, target: 240, unit: 'persons' },
];

export const SUBMISSION_LOG = [
  { id: 'RPT-2607', month: '2026-07', channel: 'DHIS-2', submitted: shiftDate(TODAY, -1), by: 'Rezaul Karim (CHCP)', status: 'Draft' },
  { id: 'RPT-2606', month: '2026-06', channel: 'DHIS-2', submitted: '2026-07-03', by: 'Rezaul Karim (CHCP)', status: 'Accepted' },
  { id: 'RPT-2605', month: '2026-05', channel: 'DHIS-2', submitted: '2026-06-02', by: 'Rezaul Karim (CHCP)', status: 'Accepted' },
  { id: 'RPT-2604', month: '2026-04', channel: 'DHIS-2', submitted: '2026-05-04', by: 'Rezaul Karim (CHCP)', status: 'Accepted' },
  { id: 'RPT-2603', month: '2026-03', channel: 'DHIS-2', submitted: '2026-04-02', by: 'Rezaul Karim (CHCP)', status: 'Accepted' },
  { id: 'RPT-2602', month: '2026-02', channel: 'MIS Central', submitted: '2026-03-05', by: 'Rezaul Karim (CHCP)', status: 'Returned' },
];

// ----------------------------------------------------------------- alert strip
export const ALERTS = [
  { label: 'Dengue', value: '3 cases · Ward 4', tone: 'down' },
  { label: 'EPI session', value: 'Tomorrow · 26 due', tone: 'up' },
  { label: 'ORS stock', value: '260 / 400 reorder', tone: 'down' },
  { label: 'Albendazole', value: 'Below reorder level', tone: 'down' },
  { label: 'ANC follow-up', value: '6 overdue this week', tone: 'warn' },
  { label: 'DHIS-2 July report', value: 'Due in 3 days', tone: 'warn' },
  { label: 'Vit-A campaign', value: 'Round 2 starts 12 Aug', tone: 'up' },
  { label: 'Cold chain', value: '+4.2°C · within range', tone: 'up' },
];

// ------------------------------------------------------------ national context
export const NATIONAL = {
  clinics: 14460,
  populationPerClinic: '6,000–12,000',
  model: 'Public–Private Partnership (PPP)',
  authority: 'Community Clinic Health Support Trust',
  since: '15 December 2024',
  essentialMedicines: 22,
  reporting: 'DHIS-2 / MIS Central Database',
};

export const SERVICE_CATALOG = [
  { icon: 'stethoscope', title: 'Primary healthcare', items: ['General outpatient consultation', 'Basic medical examination', 'Health, nutrition & family planning', 'Preventive and promotive care'] },
  { icon: 'bandage', title: 'Limited curative care', items: ['Fever, cold & cough', 'Diarrhoea', 'Skin diseases & minor infections', 'Minor injuries, wound care, first aid'] },
  { icon: 'maternal', title: 'Maternal healthcare', items: ['Pregnancy registration', 'ANC & PNC', 'High-risk pregnancy identification', 'IFA supplementation & referral'] },
  { icon: 'child', title: 'Newborn & child health', items: ['IMCI', 'Growth monitoring & nutrition', 'Breastfeeding counselling', 'Vitamin A & deworming'] },
  { icon: 'vaccine', title: 'Expanded Programme on Immunization', items: ['Routine childhood immunization', 'Maternal vaccination (Td)', 'Vaccine record management', 'Community vaccination awareness'] },
  { icon: 'family', title: 'Family planning', items: ['Counselling', 'Contraceptive distribution', 'Birth spacing education', 'Referral for permanent methods'] },
  { icon: 'education', title: 'Health education & counselling', items: ['Hygiene, nutrition, safe water', 'Sanitation & breastfeeding', 'Adolescent health', 'NCD prevention & mental health'] },
  { icon: 'referral', title: 'Referral services', items: ['Union Health & Family Welfare Centre', 'Upazila Health Complex', 'District Hospital', 'Medical College & specialised hospitals'] },
  { icon: 'delivery', title: 'Normal delivery services', items: ['Normal vaginal delivery (NVD)', 'Immediate newborn care', 'Post-delivery observation', 'Emergency referral'] },
  { icon: 'digital', title: 'Digital health services', items: ['Online mother & child registration', 'Electronic patient records', 'Daily service reporting', 'Monthly DHIS-2 submission'] },
  { icon: 'medicine', title: 'Free essential medicines', items: ['22 categories, free of cost', 'Government-approved Essential Drug List', 'Batch & expiry tracking', 'Monthly requisition'] },
  { icon: 'shield', title: 'Emergency & public health response', items: ['Disaster & epidemic response', 'Outbreak management', 'Dengue & measles surveillance', 'Health campaigns'] },
];

// ---------------------------------------------------------------- derived bits
export const lowStock = MEDICINES.filter((m) => m.onHand < m.reorder);
export const expiringSoon = MEDICINES.filter((m) => {
  const d = (new Date(m.expiry) - new Date(TODAY)) / 86400000;
  return d < 180;
});
export const overdueANC = ANC_REGISTER.filter((a) => a.nextVisit < TODAY);
export const highRiskANC = ANC_REGISTER.filter((a) => a.risk === 'High');
export const dueImmunization = EPI_REGISTER.filter((c) =>
  Object.values(c.doses).some((s) => s === 'due' || s === 'late')
);
export const samCases = CHILD_REGISTER.filter((c) => c.nutrition === 'SAM');
export const pendingReferrals = REFERRALS.filter((r) => r.status === 'Pending' || r.status === 'In transit');
export const waitingQueue = QUEUE.filter((q) => q.status === 'Waiting');
