import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import { CHILD_REGISTER, GROWTH_TREND, TODAY, samCases } from '../data/mock.js';
import {
  AreaChart, BreadthBar, Drawer, Empty, GaugeRow, Icon, KV, NoteStrip, PageHead,
  Panel, Seg, StatCard, SymTag, Th, Timeline, useSort,
} from '../components/ui.jsx';

const NUT_TONE = { Normal: 'green', MAM: 'amber', SAM: 'red' };

export default function ChildHealth({ nav, toast }) {
  const [filter, setFilter] = useState('All');
  const [open, setOpen] = useState(null);

  const rows = useMemo(
    () => (filter === 'All' ? CHILD_REGISTER : CHILD_REGISTER.filter((c) => c.nutrition === filter)),
    [filter]
  );
  const { sorted, sort, toggle } = useSort(rows, 'ageMonths', 'asc');

  const normal = CHILD_REGISTER.filter((c) => c.nutrition === 'Normal').length;
  const mam = CHILD_REGISTER.filter((c) => c.nutrition === 'MAM').length;
  const sam = samCases.length;

  const weighedSeries = GROWTH_TREND.map((g) => ({ date: g.month + '-01', value: g.weighed }));
  const vitA = CHILD_REGISTER.filter((c) => c.vitA).length;
  const dewormEligible = CHILD_REGISTER.filter((c) => c.deworm !== null);
  const dewormed = dewormEligible.filter((c) => c.deworm).length;
  const imciCases = CHILD_REGISTER.filter((c) => c.imci).length;

  return (
    <div className="page">
      <PageHead
        title="Newborn & child health"
        sub="IMCI, growth monitoring, nutrition assessment and micronutrient supplementation"
      >
        <Seg options={['All', 'Normal', 'MAM', 'SAM']} value={filter} onChange={setFilter} />
        <button className="btn btn-primary" onClick={() => toast({ title: 'Growth session opened', desc: 'Weighing scale and MUAC tape ready' })}>
          <Icon name="plus" size={15} /> Record growth
        </button>
      </PageHead>

      <div className="grid rsp-4" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Under-5 children" value={CHILD_REGISTER.length} icon="child" tone="accent"
          sub={<span className="dim">{CHILD_REGISTER.filter((c) => c.ageMonths < 12).length} infants under 1 year</span>} />
        <StatCard label="Severe acute malnutrition" value={sam} icon="alert" tone="down"
          sub={<span className="dim">Refer to Upazila nutrition unit</span>} />
        <StatCard label="Moderate malnutrition" value={mam} icon="activity" tone="warn"
          sub={<span className="dim">Counselling & fortnightly review</span>} />
        <StatCard label="IMCI cases this month" value={imciCases} icon="consult" tone="up"
          sub={<span className="dim">Classified and managed at clinic</span>} />
      </div>

      <div className="grid rsp-2" style={{ gridTemplateColumns: '1.5fr 1fr', marginBottom: 14, alignItems: 'start' }}>
        <Panel title="Growth monitoring coverage" sub="Children weighed per month, last 12 months">
          <AreaChart data={weighedSeries} height={190} tone="accent"
            refValue={weighedSeries.reduce((s, d) => s + d.value, 0) / weighedSeries.length} />
          <div className="divider" />
          <div className="row" style={{ gap: 22, flexWrap: 'wrap' }}>
            <div>
              <div className="faint" style={{ fontSize: 10.5, textTransform: 'uppercase', letterSpacing: 0.6 }}>Nutrition status</div>
              <div style={{ width: 220, marginTop: 8 }}>
                <BreadthBar up={normal} flat={mam} down={sam} />
              </div>
              <div className="legend" style={{ marginTop: 8 }}>
                <span><i style={{ background: 'var(--up)' }} /> Normal {normal}</span>
                <span><i style={{ background: 'var(--flat)', opacity: 0.5 }} /> MAM {mam}</span>
                <span><i style={{ background: 'var(--down)' }} /> SAM {sam}</span>
              </div>
            </div>
            <div className="spacer" />
            <div style={{ minWidth: 240, flex: 1 }}>
              <GaugeRow label="Vitamin A coverage" value={vitA} max={CHILD_REGISTER.length} tone="up"
                display={FMT.rate((vitA / CHILD_REGISTER.length) * 100)} />
              <GaugeRow label="Deworming (12–59 mo)" value={dewormed} max={dewormEligible.length || 1} tone="warn"
                display={FMT.rate((dewormed / (dewormEligible.length || 1)) * 100)} />
              <GaugeRow label="Weighed in last 60 days"
                value={CHILD_REGISTER.filter((c) => FMT.daysFrom(c.lastGrowth, TODAY) > -60).length}
                max={CHILD_REGISTER.length} tone="accent"
                display={FMT.rate((CHILD_REGISTER.filter((c) => FMT.daysFrom(c.lastGrowth, TODAY) > -60).length / CHILD_REGISTER.length) * 100)} />
            </div>
          </div>
        </Panel>

        <div className="grid" style={{ gap: 14 }}>
          <Panel title="IMCI classification guide" sub="National standard, under-5">
            {[
              { c: 'Danger signs present', a: 'Refer urgently', tone: 'red' },
              { c: 'Fast breathing / chest indrawing', a: 'Pneumonia — amoxicillin, review day 2', tone: 'amber' },
              { c: 'Diarrhoea, no dehydration', a: 'ORS + zinc 10 days, home care', tone: 'green' },
              { c: 'Some dehydration', a: 'ORS plan B at clinic, reassess', tone: 'amber' },
              { c: 'MUAC < 11.5 cm or oedema', a: 'SAM — refer to nutrition unit', tone: 'red' },
            ].map((r) => (
              <div key={r.c} className="row" style={{ padding: '7px 0', borderBottom: '1px solid var(--border-soft)', alignItems: 'flex-start' }}>
                <span className={'badge ' + r.tone} style={{ marginTop: 1 }}><i className="badge-dot" /></span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 500 }}>{r.c}</div>
                  <div className="faint" style={{ fontSize: 11.5 }}>{r.a}</div>
                </div>
              </div>
            ))}
          </Panel>

          <NoteStrip tone="risk" icon="alert">
            {sam} child{sam === 1 ? '' : 'ren'} with SAM must be referred this week. Record the referral so the
            case appears in the Upazila nutrition follow-up list.
          </NoteStrip>
        </div>
      </div>

      <Panel title="Under-five register" sub={`${sorted.length} children`} bodyless>
        {sorted.length === 0 ? <Empty icon="child">No children match this filter</Empty> : (
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <Th label="Child" sortKey="name" sort={sort} toggle={toggle} align="l" />
                  <Th label="Guardian" sortKey="guardian" sort={sort} toggle={toggle} align="l" />
                  <Th label="Village" sortKey="village" sort={sort} toggle={toggle} align="l" />
                  <Th label="Age" sortKey="ageMonths" sort={sort} toggle={toggle} />
                  <Th label="Sex" sortKey="sex" sort={sort} toggle={toggle} />
                  <Th label="Weight" sortKey="weight" sort={sort} toggle={toggle} />
                  <Th label="Height" sortKey="height" sort={sort} toggle={toggle} />
                  <Th label="MUAC" sortKey="muac" sort={sort} toggle={toggle} />
                  <Th label="Vit A" />
                  <Th label="Deworm" />
                  <Th label="Last weighed" sortKey="lastGrowth" sort={sort} toggle={toggle} />
                  <Th label="Status" align="l" />
                </tr>
              </thead>
              <tbody>
                {sorted.map((c) => (
                  <tr key={c.reg} onClick={() => setOpen(c)}>
                    <td className="l">
                      <div className="sym-cell">
                        <SymTag text={c.name} />
                        <div style={{ minWidth: 0 }}>
                          <div className="tk trunc">{c.name}</div>
                          <div className="ds mono">{c.reg}</div>
                        </div>
                      </div>
                    </td>
                    <td className="l dim trunc">{c.guardian || '—'}</td>
                    <td className="l dim">{c.village}</td>
                    <td className="num">{FMT.age(c.ageMonths)}</td>
                    <td className="num">{c.sex}</td>
                    <td className="num">{FMT.n(c.weight, 1)}</td>
                    <td className="num faint">{FMT.n(c.height, 1)}</td>
                    <td className={'num ' + (c.muac < 11.5 ? 'down' : c.muac < 12.5 ? 'warnc' : 'up')}>{FMT.n(c.muac, 1)}</td>
                    <td className="num">{c.vitA ? <Icon name="check" size={14} className="up" /> : <span className="faint">—</span>}</td>
                    <td className="num">
                      {c.deworm === null ? <span className="faint">n/a</span>
                        : c.deworm ? <Icon name="check" size={14} className="up" /> : <span className="down">Due</span>}
                    </td>
                    <td className="num faint">{FMT.dateShort(c.lastGrowth)}</td>
                    <td className="l">
                      <span className={'badge ' + NUT_TONE[c.nutrition]}><i className="badge-dot" />{c.nutrition}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {open && (
        <Drawer
          title={open.name}
          sub={`${open.reg} · ${FMT.ageLong(open.ageMonths)} · ${open.village}`}
          onClose={() => setOpen(null)}
          foot={
            <>
              <button className="btn btn-primary btn-block"
                onClick={() => { setOpen(null); toast({ title: 'Growth recorded', desc: `${open.name} · weight plotted on growth chart` }); }}>
                <Icon name="check" size={15} /> Record measurement
              </button>
              {open.nutrition === 'SAM' && (
                <button className="btn btn-no" onClick={() => { setOpen(null); nav('referrals'); }}>
                  Refer
                </button>
              )}
            </>
          }
        >
          {open.nutrition !== 'Normal' && (
            <div style={{ marginBottom: 14 }}>
              <NoteStrip tone={open.nutrition === 'SAM' ? 'risk' : 'warn'} icon="alert">
                {open.nutrition === 'SAM'
                  ? 'Severe acute malnutrition — refer to the Upazila nutrition unit today and register for follow-up.'
                  : 'Moderate acute malnutrition — nutrition counselling with the mother and review in two weeks.'}
              </NoteStrip>
            </div>
          )}

          <div className="panel" style={{ marginBottom: 16 }}>
            <div className="kv-grid">
              <KV k="Guardian" v={open.guardian || '—'} />
              <KV k="Sex" v={open.sex === 'M' ? 'Male' : 'Female'} />
              <KV k="Weight" v={FMT.weight(open.weight)} />
              <KV k="Height / length" v={FMT.n(open.height, 1) + ' cm'} />
              <KV k="MUAC" v={<span className={open.muac < 11.5 ? 'down' : 'up'}>{FMT.n(open.muac, 1)} cm</span>} />
              <KV k="Nutrition status" v={open.nutrition} />
              <KV k="Vitamin A" v={open.vitA ? <span className="up">Given</span> : <span className="warnc">Due</span>} />
              <KV k="Deworming" v={open.deworm === null ? 'Not eligible' : open.deworm ? <span className="up">Given</span> : <span className="down">Due</span>} />
              <KV k="Last weighed" v={FMT.date(open.lastGrowth)} />
              <KV k="IMCI classification" v={open.imci || 'None'} />
            </div>
          </div>

          <div className="faint" style={{ fontSize: 10, fontWeight: 600, letterSpacing: 1.2, textTransform: 'uppercase' }}>
            Child health package
          </div>
          <Timeline rows={[
            { title: 'Newborn care & cord care', sub: 'Chlorhexidine applied, first 24 hours', state: 'done' },
            { title: 'Routine immunization', sub: 'Tracked in the EPI register', state: open.ageMonths > 2 ? 'done' : 'active' },
            { title: 'Growth monitoring', sub: `Last plotted ${FMT.date(open.lastGrowth)}`, state: 'done' },
            { title: 'Vitamin A supplementation', sub: open.vitA ? 'Given this round' : 'Due in the next campaign', state: open.vitA ? 'done' : 'active' },
            { title: 'Deworming', sub: open.deworm ? 'Given' : open.deworm === null ? 'From 12 months' : 'Due' },
          ]} />
        </Drawer>
      )}
    </div>
  );
}
