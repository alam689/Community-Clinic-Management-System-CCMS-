// Centralised formatting (DESIGN-SYSTEM §9).
// Never call toFixed() inside a component — add a formatter here instead.
// null always renders as an em dash, never 0 or blank.

const EM = '—';

export const FMT = {
  n: (v, d = 2) =>
    v == null ? EM : Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }),
  int: (v) => (v == null ? EM : Number(v).toLocaleString('en-US')),
  pct: (v) => (v == null ? EM : (v > 0 ? '+' : '') + Number(v).toFixed(2) + '%'),
  rate: (v, d = 1) => (v == null ? EM : Number(v).toFixed(d) + '%'),
  sign: (v, d = 2) => (v == null ? EM : (v > 0 ? '+' : '') + Number(v).toFixed(d)),
  cur: (v) =>
    v == null ? EM : '৳ ' + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  big: (v) => {
    if (v == null) return EM;
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(2) + 'K';
    return String(v);
  },

  // ---- domain formatters -------------------------------------------------
  // Age is stored in months so infants stay precise and adults stay readable.
  age: (months) => {
    if (months == null) return EM;
    if (months < 1) return '< 1 mo';
    if (months < 24) return months + ' mo';
    return Math.floor(months / 12) + ' y';
  },
  ageLong: (months) => {
    if (months == null) return EM;
    if (months < 24) return `${months} month${months === 1 ? '' : 's'}`;
    const y = Math.floor(months / 12);
    const m = months % 12;
    return m ? `${y} y ${m} mo` : `${y} years`;
  },
  weight: (kg) => (kg == null ? EM : Number(kg).toFixed(1) + ' kg'),
  temp: (c) => (c == null ? EM : Number(c).toFixed(1) + '°C'),
  bp: (s, d) => (s == null || d == null ? EM : `${s}/${d}`),
  ga: (weeks) => (weeks == null ? EM : weeks + 'w GA'),
  date: (iso) => {
    if (!iso) return EM;
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  },
  dateShort: (iso) => {
    if (!iso) return EM;
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
  },
  month: (iso) => {
    if (!iso) return EM;
    const d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  },
  time: (hhmm) => hhmm || EM,
  // Days between an ISO date and the system "today" (see data/mock TODAY).
  daysFrom: (iso, todayIso) => {
    if (!iso) return null;
    const a = new Date(iso + 'T00:00:00');
    const b = new Date(todayIso + 'T00:00:00');
    return Math.round((a - b) / 86400000);
  },
  relDays: (n) => {
    if (n == null) return EM;
    if (n === 0) return 'today';
    if (n === 1) return 'tomorrow';
    if (n === -1) return 'yesterday';
    return n > 0 ? `in ${n} d` : `${Math.abs(n)} d ago`;
  },
};

export default FMT;
