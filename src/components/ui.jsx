import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import FMT from '../data/fmt.js';

/* ============================================================ §8 icon system
   One flat map of SVG `d` strings, one renderer. 24×24 viewBox, strokeWidth
   1.7, round caps/joins, colour always inherits via currentColor.
   Multi-subpath icons are one space-separated string, split on ' M'.
   ========================================================================== */
export const IconPaths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v5h-7z M14 12h7v9h-7z M3 14h7v7H3z',
  clinic:    'M3 21h18 M5 21V9l7-5 7 5v12 M10 12h4 M12 10v4',
  patients:  'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M22 20v-2a4 4 0 0 0-3-3.9',
  consult:   'M6 3v6a4 4 0 0 0 8 0V3 M4 3h3 M13 3h3 M10 13v2a5 5 0 0 0 10 0v-2 M20 9a2 2 0 1 1-.01 0',
  maternal:  'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z',
  child:     'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M9 10h.01 M15 10h.01 M9 15c.8.8 1.9 1.2 3 1.2s2.2-.4 3-1.2',
  vaccine:   'M19 3l2 2 M17.5 4.5l2 2 M14 8l2 2-7 7H7v-2z M11.5 10.5l-1-1 M9.5 12.5l-1-1',
  family:    'M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9.5 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8 M19 8v6 M16 11h6',
  medicine:  'M4.9 19.1a5 5 0 0 1 0-7.1l7.1-7.1a5 5 0 0 1 7.1 7.1l-7.1 7.1a5 5 0 0 1-7.1 0z M8.5 8.5l7 7',
  referral:  'M14 3h7v7 M21 3l-9 9 M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5',
  education: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z',
  staff:     'M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2 M9 2h6v4H9z M12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M8.5 18a3.5 3.5 0 0 1 7 0',
  report:    'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M9 17v-3 M12 17v-6 M15 17v-4',
  store:     'M21 8l-9-5-9 5v8l9 5 9-5z M3 8l9 5 9-5 M12 13v8',
  search:    'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z M21 21l-4.3-4.3',
  bell:      'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9 M13.7 21a2 2 0 0 1-3.4 0',
  settings:  'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6 M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.4-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.4 1z',
  logout:    'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4 M16 17l5-5-5-5 M21 12H9',
  menu:      'M3 6h18 M3 12h18 M3 18h18',
  plus:      'M12 5v14 M5 12h14',
  check:     'M5 12l5 5L20 6',
  chevdown:  'M6 9l6 6 6-6',
  chevright: 'M9 6l6 6-6 6',
  chevleft:  'M15 6l-6 6 6 6',
  arrowup:   'M12 19V5 M5 12l7-7 7 7',
  arrowdown: 'M12 5v14 M19 12l-7 7-7-7',
  arrowleft: 'M19 12H5 M12 19l-7-7 7-7',
  arrowright:'M5 12h14 M12 5l7 7-7 7',
  close:     'M18 6L6 18 M6 6l12 12',
  print:     'M6 9V2h12v7 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v8H6z',
  download:  'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  send:      'M22 2L11 13 M22 2l-7 20-4-9-9-4z',
  calendar:  'M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
  alert:     'M12 9v4 M12 17h.01 M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  info:      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 16v-4 M12 8h.01',
  phone:     'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z',
  pin:       'M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  filter:    'M22 3H2l8 9.5V19l4 2v-8.5z',
  edit:      'M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4z',
  dot:       'M12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3',
  user:      'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2 M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8',
  shield:    'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  activity:  'M22 12h-4l-3 9L9 3l-3 9H2',
  heart:     'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1L12 21l7.7-7.6 1.1-1a5.5 5.5 0 0 0 0-7.8z',
  drop:      'M12 22a7 7 0 0 0 7-7c0-5-7-13-7-13S5 10 5 15a7 7 0 0 0 7 7z',
  truck:     'M1 4h15v12H1z M16 8h4l3 3v5h-7z M5.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4 M18.5 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
  file:      'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6',
  sun:       'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10 M12 1v2 M12 21v2 M4.2 4.2l1.4 1.4 M18.4 18.4l1.4 1.4 M1 12h2 M21 12h2 M4.2 19.8l1.4-1.4 M18.4 5.6l1.4-1.4',
  moon:      'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z',
  thermo:    'M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z',
  clock:     'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 7v5l3 2',
  refresh:   'M21 12a9 9 0 1 1-2.6-6.4 M21 3v6h-6',
  trash:     'M3 6h18 M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2 M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6',
  external:  'M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6 M15 3h6v6 M10 14L21 3',
  digital:   'M5 12.5a10 10 0 0 1 14 0 M8.5 16a5 5 0 0 1 7 0 M2 9a15 15 0 0 1 20 0 M12 20h.01',
  bandage:   'M9.9 4.2L4.2 9.9a4 4 0 0 0 0 5.7l4.2 4.2a4 4 0 0 0 5.7 0l5.7-5.7a4 4 0 0 0 0-5.7l-4.2-4.2a4 4 0 0 0-5.7 0z M10 10h.01 M14 14h.01 M14 10h.01 M10 14h.01',
  stethoscope:'M6 3v6a4 4 0 0 0 8 0V3 M4 3h3 M13 3h3 M10 13v2a5 5 0 0 0 10 0v-2 M20 9a2 2 0 1 1-.01 0',
  delivery:  'M12 22a6 6 0 0 0 6-6c0-4-6-11-6-11S6 12 6 16a6 6 0 0 0 6 6z M12 18a2 2 0 0 0 2-2',
  lock:      'M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4',
  eye:       'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6',
  sort:      'M8 6h13 M8 12h9 M8 18h5 M3 8l3-3 3 3',
  water:     'M12 22a7 7 0 0 0 7-7c0-5-7-13-7-13S5 10 5 15a7 7 0 0 0 7 7z',
};

export function Icon({ name, size = 18, style, className }) {
  const d = IconPaths[name] || IconPaths.dot;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"
      style={style} className={className} aria-hidden="true">
      {d.split(' M').map((seg, i) => <path key={i} d={(i ? 'M' : '') + seg} />)}
    </svg>
  );
}

/* ================================================================ status map
   Domain status → one of the five badge tones. One lookup table, never
   scattered conditionals (DESIGN-SYSTEM §6).
   ========================================================================== */
export const STATUS_STYLE = {
  // OPD queue
  Waiting: 'amber', 'In Consultation': 'blue', Completed: 'green', Referred: 'blue',
  // triage / urgency
  Routine: 'grey', Priority: 'amber', Urgent: 'red', Emergency: 'red',
  // clinical risk
  Normal: 'green', High: 'red', MAM: 'amber', SAM: 'red',
  // referral lifecycle
  Pending: 'amber', 'In transit': 'blue', 'Not attended': 'red',
  // reporting
  Draft: 'amber', Accepted: 'green', Returned: 'red', Submitted: 'blue',
  // sessions / campaigns
  Planned: 'blue', Upcoming: 'blue', Active: 'amber',
  // workforce
  'On duty': 'green', 'Field visit': 'blue', 'Off site': 'grey',
  // stock
  Adequate: 'green', Low: 'amber', Critical: 'red', 'Out of stock': 'red',
  // outcomes
  Treated: 'green', Counselled: 'blue', Discharged: 'green', Exclusive: 'green', Mixed: 'amber',
};

export function StatusBadge({ status, dot = true }) {
  if (!status) return <span className="faint">—</span>;
  const tone = STATUS_STYLE[status] || 'grey';
  return (
    <span className={'badge ' + tone}>
      {dot && <i className="badge-dot" />}
      {status}
    </span>
  );
}

/* ------------------------------------------------------------------- SymTag */
const TAG_TONES = ['var(--accent)', 'var(--up)', 'var(--warn)', 'var(--down)', '#7C5CE0', '#0E9BA8'];
export function SymTag({ text, size = 30 }) {
  const initials = (text || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  let h = 0;
  for (let i = 0; i < (text || '').length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  const c = TAG_TONES[h % TAG_TONES.length];
  return (
    <span className="sym-tag" style={{
      width: size, height: size, fontSize: size * 0.37,
      background: `color-mix(in srgb, ${c} 14%, transparent)`, color: c,
    }}>
      {initials}
    </span>
  );
}

/* -------------------------------------------------------------------- Delta */
export function Delta({ pct, abs, showAbs, size }) {
  const cls = pct > 0 ? 'up' : pct < 0 ? 'down' : 'flat';
  return (
    <span className={'delta ' + cls} style={{ fontSize: size || 13 }}>
      {pct !== 0 && <Icon name={pct > 0 ? 'arrowup' : 'arrowdown'} size={(size || 13) - 1} />}
      <span>{FMT.pct(pct)}</span>
      {showAbs && abs != null && <span className="faint" style={{ marginLeft: 4 }}>({FMT.sign(abs, 0)})</span>}
    </span>
  );
}

/* ---------------------------------------------------------------- Sparkline */
export function Sparkline({ data, w = 76, h = 26, up }) {
  const path = useMemo(() => {
    if (!data?.length) return '';
    const min = Math.min(...data), max = Math.max(...data), rng = (max - min) || 1;
    return data
      .map((v, i) => `${i ? 'L' : 'M'}${((i / (data.length - 1)) * w).toFixed(1)},${(h - ((v - min) / rng) * h).toFixed(1)}`)
      .join(' ');
  }, [data, w, h]);

  return (
    <svg className="spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      <path d={path} fill="none" stroke={up ? 'var(--up)' : 'var(--down)'} strokeWidth={1.4} />
    </svg>
  );
}

/* ---------------------------------------------------------------- AreaChart
   Width from a ResizeObserver on the wrapper; height is a prop. Gradient
   fill, gridlines at max/mid/min, dashed reference line, hover crosshair.
   ========================================================================== */
export function AreaChart({ data, height = 210, tone = 'accent', refValue, valueLabel = '' }) {
  const wrapRef = useRef(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState(null);
  const gid = useRef('g' + Math.random().toString(36).slice(2, 8)).current;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(220, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pad = { l: 40, r: 14, t: 14, b: 22 };
  const iw = Math.max(10, w - pad.l - pad.r);
  const ih = Math.max(10, height - pad.t - pad.b);
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals, refValue ?? Infinity);
  const max = Math.max(...vals, refValue ?? -Infinity);
  const rng = max - min || 1;
  const x = (i) => pad.l + (i / Math.max(1, data.length - 1)) * iw;
  const y = (v) => pad.t + ih - ((v - min) / rng) * ih;
  const stroke = tone === 'up' ? 'var(--up)' : tone === 'down' ? 'var(--down)' : 'var(--accent)';

  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(d.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(data.length - 1).toFixed(1)},${(pad.t + ih).toFixed(1)} L${x(0).toFixed(1)},${(pad.t + ih).toFixed(1)} Z`;

  function move(e) {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const i = Math.round(((px - pad.l) / iw) * (data.length - 1));
    setHover(i >= 0 && i < data.length ? i : null);
  }

  const chipW = 108;
  const hx = hover != null ? x(hover) : 0;
  const chipX = Math.min(Math.max(hx - chipW / 2, pad.l), pad.l + iw - chipW);

  return (
    <div className="chart-wrap" ref={wrapRef}>
      <svg width={w} height={height} onMouseMove={move} onMouseLeave={() => setHover(null)}
        style={{ display: 'block' }}>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={stroke} stopOpacity={0.28} />
            <stop offset="100%" stopColor={stroke} stopOpacity={0} />
          </linearGradient>
        </defs>

        {[max, (max + min) / 2, min].map((v, i) => (
          <g key={i}>
            <line x1={pad.l} x2={pad.l + iw} y1={y(v)} y2={y(v)} stroke="var(--border-soft)" strokeWidth={1} />
            <text x={pad.l - 8} y={y(v) + 3.5} textAnchor="end"
              fontSize={10} fontFamily="var(--mono)" fill="var(--text-faint)">
              {Math.round(v)}
            </text>
          </g>
        ))}

        {refValue != null && (
          <line x1={pad.l} x2={pad.l + iw} y1={y(refValue)} y2={y(refValue)}
            stroke="var(--text-faint)" strokeDasharray="4 4" strokeWidth={1} opacity={0.6} />
        )}

        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth={1.8} strokeLinejoin="round" />

        {data.length > 1 && [0, Math.floor(data.length / 2), data.length - 1].map((i) => (
          <text key={i} x={x(i)} y={height - 5} textAnchor={i === 0 ? 'start' : i === data.length - 1 ? 'end' : 'middle'}
            fontSize={10} fontFamily="var(--mono)" fill="var(--text-faint)">
            {FMT.dateShort(data[i].date)}
          </text>
        ))}

        {hover != null && (
          <g>
            <line x1={hx} x2={hx} y1={pad.t} y2={pad.t + ih}
              stroke="var(--text-faint)" strokeDasharray="3 3" strokeWidth={1} />
            <circle cx={hx} cy={y(data[hover].value)} r={4.5} fill={stroke} stroke="var(--panel)" strokeWidth={2} />
            <rect x={chipX} y={pad.t - 2} width={chipW} height={22} rx={6}
              fill="var(--panel)" stroke="var(--border)" />
            <text x={chipX + chipW / 2} y={pad.t + 13} textAnchor="middle"
              fontSize={11} fontFamily="var(--mono)" fill="var(--text)">
              {FMT.dateShort(data[hover].date)} · {data[hover].value}{valueLabel}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}

/* ---------------------------------------------------------------- primitives */
export function Panel({ title, sub, actions, children, bodyless, className = '', style }) {
  return (
    <section className={'panel ' + className} style={style}>
      {(title || actions) && (
        <div className="panel-head">
          <div style={{ minWidth: 0 }}>
            {title && <h3>{title}</h3>}
            {sub && <div className="faint" style={{ fontSize: 11.5, marginTop: 1 }}>{sub}</div>}
          </div>
          <div className="spacer" />
          {actions}
        </div>
      )}
      {bodyless ? children : <div className="panel-body">{children}</div>}
    </section>
  );
}

export function PageHead({ title, sub, children }) {
  return (
    <div className="page-head">
      <div style={{ minWidth: 0 }}>
        <div className="page-title">{title}</div>
        {sub && <div className="page-sub">{sub}</div>}
      </div>
      <div className="spacer" />
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, icon, tone = 'accent', onClick }) {
  const color = tone === 'up' ? 'var(--up)' : tone === 'down' ? 'var(--down)'
    : tone === 'warn' ? 'var(--warn)' : 'var(--accent)';
  const bg = tone === 'up' ? 'var(--up-bg)' : tone === 'down' ? 'var(--down-bg)'
    : tone === 'warn' ? 'var(--warn-bg)' : 'var(--accent-soft)';
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="stat-card" onClick={onClick}
      style={onClick ? { textAlign: 'left', width: '100%', cursor: 'pointer' } : undefined}>
      <div className="lbl-row">
        <span className="lbl">{label}</span>
        {icon && <span className="stat-ic" style={{ background: bg, color }}><Icon name={icon} size={15} /></span>}
      </div>
      <div className="big">{value}</div>
      {sub && <div className="sub">{sub}</div>}
    </Tag>
  );
}

export function Seg({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        return (
          <button key={v} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>{l}</button>
        );
      })}
    </div>
  );
}

export function Tabs({ options, value, onChange }) {
  return (
    <div className="tabs">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        return (
          <button key={v} className={'tab' + (v === value ? ' active' : '')} onClick={() => onChange(v)}>{l}</button>
        );
      })}
    </div>
  );
}

export function Select({ value, onChange, options, style }) {
  return (
    <div className="rf-input" style={{ padding: '7px 11px', minWidth: 140, ...style }}>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={{ fontSize: 13 }}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
      <Icon name="chevdown" size={14} className="faint" />
    </div>
  );
}

export function Field({ label, req, hint, error, children, className = '' }) {
  return (
    <div className={'rf ' + className}>
      {label && <label>{label}{req && <span className="req"> *</span>}</label>}
      {children}
      {error ? <div className="rf-err">{error}</div> : hint ? <div className="rf-hint">{hint}</div> : null}
    </div>
  );
}

export function TextInput({ value, onChange, placeholder, type = 'text', numeric, unit, bad, icon }) {
  return (
    <div className={'rf-input' + (numeric ? ' num-in' : '') + (bad ? ' bad' : '')}>
      {icon && <Icon name={icon} size={15} className="faint" />}
      <input type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)} />
      {unit && <span className="faint" style={{ fontSize: 12 }}>{unit}</span>}
    </div>
  );
}

export function SelectInput({ value, onChange, options, bad }) {
  return (
    <div className={'rf-input' + (bad ? ' bad' : '')}>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => {
          const v = typeof o === 'string' ? o : o.value;
          const l = typeof o === 'string' ? o : o.label;
          return <option key={v} value={v}>{l}</option>;
        })}
      </select>
      <Icon name="chevdown" size={15} className="faint" />
    </div>
  );
}

export function TextArea({ value, onChange, placeholder, rows = 3 }) {
  return (
    <div className="rf-input">
      <textarea value={value} rows={rows} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function Check({ on, onChange, children }) {
  return (
    <button className="check-row" onClick={() => onChange(!on)} type="button">
      <span className={'check-box' + (on ? ' on' : '')}>{on && <Icon name="check" size={12} />}</span>
      <span>{children}</span>
    </button>
  );
}

export function PillRow({ options, value, onChange, multi }) {
  const arr = multi ? value : [value];
  return (
    <div className="pill-row">
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? o : o.label;
        const on = arr.includes(v);
        return (
          <button key={v} type="button" className={'pill-opt' + (on ? ' on' : '')}
            onClick={() => onChange(multi ? (on ? value.filter((z) => z !== v) : [...value, v]) : v)}>
            {l}
          </button>
        );
      })}
    </div>
  );
}

export function KV({ k, v, cls }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className={'v ' + (cls || '')}>{v}</span>
    </div>
  );
}

export function Empty({ children = 'Nothing to show', icon = 'file' }) {
  return (
    <div className="empty">
      <Icon name={icon} size={26} style={{ opacity: 0.5, marginBottom: 8 }} />
      <div>{children}</div>
    </div>
  );
}

export function NoteStrip({ tone = 'info', icon = 'info', children }) {
  return (
    <div className={'note-strip ' + tone}>
      <Icon name={icon} size={15} />
      <div>{children}</div>
    </div>
  );
}

export function GaugeRow({ label, value, max, display, tone = 'accent' }) {
  const pct = max ? Math.min(100, (value / max) * 100) : 0;
  const color = tone === 'up' ? 'var(--up)' : tone === 'down' ? 'var(--down)'
    : tone === 'warn' ? 'var(--warn)' : tone === 'flat' ? 'var(--flat)' : 'var(--accent)';
  return (
    <div className="gauge-row">
      <span className="gl trunc">{label}</span>
      <span className="gb"><i className="gf" style={{ width: pct + '%', background: color }} /></span>
      <span className="gv">{display ?? FMT.rate(pct)}</span>
    </div>
  );
}

export function BreadthBar({ up, flat, down }) {
  const t = up + flat + down || 1;
  return (
    <div className="breadth">
      <div className="seg-up" style={{ width: (up / t) * 100 + '%' }} />
      <div className="seg-fl" style={{ width: (flat / t) * 100 + '%' }} />
      <div className="seg-dn" style={{ width: (down / t) * 100 + '%' }} />
    </div>
  );
}

export function Stepper({ steps, current }) {
  return (
    <div className="stepper">
      {steps.map((s, i) => (
        <React.Fragment key={s}>
          <div className={'step' + (i === current ? ' on' : i < current ? ' done' : '')}>
            <span className="step-num">{i < current ? <Icon name="check" size={13} /> : i + 1}</span>
            <span className="step-label">{s}</span>
          </div>
          {i < steps.length - 1 && <span className={'step-line' + (i < current ? ' done' : '')} />}
        </React.Fragment>
      ))}
    </div>
  );
}

export function Timeline({ rows }) {
  return (
    <div className="timeline">
      {rows.map((r, i) => (
        <div key={i} className={'tl-row ' + (r.state || '')}>
          <div className="tl-dot"><span className="d" /><span className="ln" /></div>
          <div className="tl-body">
            <div className="t">{r.title}</div>
            <div className="s">{r.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ modal & drawer */
export function Modal({ title, icon, iconTone = 'info', onClose, children, foot, wide }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true">
        <div className="modal-head">
          {icon && <span className={'err-icon ' + iconTone} style={{ width: 34, height: 34, borderRadius: 10 }}>
            <Icon name={icon} size={18} />
          </span>}
          <h3>{title}</h3>
          <div className="spacer" />
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={17} /></button>
        </div>
        <div className="modal-body">{children}</div>
        {foot && <div className="modal-foot">{foot}</div>}
      </div>
    </div>
  );
}

export function Drawer({ title, sub, onClose, children, foot }) {
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose?.();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="drawer-head">
          <div style={{ minWidth: 0 }}>
            <h3 style={{ fontSize: 16, fontWeight: 600 }} className="trunc">{title}</h3>
            {sub && <div className="faint" style={{ fontSize: 12 }}>{sub}</div>}
          </div>
          <div className="spacer" />
          <button className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={17} /></button>
        </div>
        <div className="drawer-body">{children}</div>
        {foot && <div className="drawer-foot">{foot}</div>}
      </aside>
    </>
  );
}

/* --------------------------------------------------------------- toast host */
export function ToastHost({ toasts }) {
  return (
    <div className="toast-wrap">
      {toasts.map((t) => (
        <div key={t.id} className={'toast ' + (t.tone === 'err' ? 'err' : t.tone === 'warn' ? 'warn' : '')}>
          <span className={'t-ic ' + (t.tone === 'err' ? 'no' : t.tone === 'warn' ? 'wn' : 'ok')}>
            <Icon name={t.tone === 'err' ? 'close' : t.tone === 'warn' ? 'alert' : 'check'} size={16} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="t-tt">{t.title}</div>
            {t.desc && <div className="t-ds">{t.desc}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------ sortable table */
export function useSort(rows, initialKey, initialDir = 'asc') {
  const [sort, setSort] = useState({ key: initialKey, dir: initialDir });
  const sorted = useMemo(() => {
    if (!sort.key) return rows;
    const c = [...rows];
    c.sort((a, b) => {
      const x = a[sort.key], y = b[sort.key];
      if (x == null) return 1;
      if (y == null) return -1;
      const r = typeof x === 'number' ? x - y : String(x).localeCompare(String(y));
      return sort.dir === 'asc' ? r : -r;
    });
    return c;
  }, [rows, sort]);
  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));
  return { sorted, sort, toggle };
}

export function Th({ label, sortKey, sort, toggle, align = 'r', width }) {
  // Guard on sortKey: without it an unsorted header would match sort?.key
  // when both are undefined and then read .dir off nothing.
  const on = Boolean(sortKey) && sort?.key === sortKey;
  return (
    <th className={(align === 'l' ? 'l ' : '') + (sortKey ? 'sortable' : '')} style={{ width }}
      onClick={sortKey ? () => toggle(sortKey) : undefined}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        {label}
        {on && <Icon name={sort.dir === 'asc' ? 'arrowup' : 'arrowdown'} size={10} />}
      </span>
    </th>
  );
}
