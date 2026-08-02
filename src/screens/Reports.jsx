import React, { useMemo, useState } from 'react';
import FMT from '../data/fmt.js';
import {
  DHIS_INDICATORS, SUBMISSION_LOG, REPORT_MONTHS, CLINIC, NATIONAL, STAFF, TODAY,
} from '../data/mock.js';
import {
  Delta, Empty, GaugeRow, Icon, Modal, NoteStrip, PageHead, Panel, Seg, Select,
  StatCard, StatusBadge,
} from '../components/ui.jsx';

export default function Reports({ nav, toast }) {
  const [view, setView] = useState('Indicators');
  const [month, setMonth] = useState(REPORT_MONTHS[0]);
  const [group, setGroup] = useState('All');
  const [submit, setSubmit] = useState(false);

  const groups = ['All', ...Array.from(new Set(DHIS_INDICATORS.map((d) => d.group)))];
  const rows = group === 'All' ? DHIS_INDICATORS : DHIS_INDICATORS.filter((d) => d.group === group);

  const withTarget = DHIS_INDICATORS.filter((d) => d.target != null);
  const metTarget = withTarget.filter((d) => d.value >= d.target).length;
  const improved = DHIS_INDICATORS.filter((d) => d.value > d.prev).length;
  const current = SUBMISSION_LOG.find((s) => s.month === month);

  function print() {
    document.body.classList.add('printing-doc');
    window.print();
    setTimeout(() => document.body.classList.remove('printing-doc'), 300);
  }

  return (
    <div className="page">
      <PageHead
        title="Reporting & digital health"
        sub={`Daily service reporting, monthly DHIS-2 return and MIS central database sync`}
      >
        <Seg options={['Indicators', 'Monthly return', 'Submissions']} value={view} onChange={setView} />
        <Select value={month} onChange={setMonth} options={REPORT_MONTHS.map((m) => ({ value: m, label: FMT.month(m + '-01') }))} />
        {view === 'Monthly return'
          ? <button className="btn" onClick={print}><Icon name="print" size={15} /> Print</button>
          : null}
        <button className="btn btn-primary" onClick={() => setSubmit(true)}>
          <Icon name="send" size={15} /> Submit to DHIS-2
        </button>
      </PageHead>

      <div className="grid rsp-4 doc-print-hide" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 14 }}>
        <StatCard label="Reporting period" value={FMT.month(month + '-01').split(' ')[0]} icon="calendar" tone="accent"
          sub={<span className="dim">{FMT.month(month + '-01')}</span>} />
        <StatCard label="Indicators reported" value={DHIS_INDICATORS.length} icon="report" tone="accent"
          sub={<span className="dim">{improved} improved on last month</span>} />
        <StatCard label="Targets met" value={`${metTarget}/${withTarget.length}`} icon="check"
          tone={metTarget / withTarget.length >= 0.7 ? 'up' : 'warn'}
          sub={<span className="dim">Against monthly clinic targets</span>} />
        <StatCard label="Submission status" value={current?.status || 'Not started'} icon="digital"
          tone={current?.status === 'Accepted' ? 'up' : current?.status === 'Returned' ? 'down' : 'warn'}
          sub={<span className="dim">{current ? `${current.channel} · ${FMT.date(current.submitted)}` : 'Awaiting data entry'}</span>} />
      </div>

      {view === 'Indicators' && (
        <>
          <div className="row doc-print-hide" style={{ marginBottom: 14, flexWrap: 'wrap' }}>
            <Seg options={groups} value={group} onChange={setGroup} />
            <span className="spacer" />
            <span className="faint" style={{ fontSize: 12 }}>{rows.length} indicators</span>
          </div>

          <div className="grid rsp-2" style={{ gridTemplateColumns: '1fr 340px', alignItems: 'start' }}>
            <Panel title="DHIS-2 indicator set" sub={FMT.month(month + '-01')} bodyless>
              {rows.length === 0 ? <Empty icon="report">No indicators in this group</Empty> : (
                <div className="dt-wrap">
                  <table className="dt">
                    <thead>
                      <tr>
                        <th style={{ paddingLeft: 16 }}>Indicator</th>
                        <th className="l">Group</th>
                        <th>Value</th>
                        <th>Previous</th>
                        <th>Change</th>
                        <th>Target</th>
                        <th className="l" style={{ paddingRight: 16 }}>Result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((d) => {
                        const pct = d.prev ? ((d.value - d.prev) / d.prev) * 100 : 0;
                        const met = d.target != null ? d.value >= d.target : null;
                        return (
                          <tr key={d.code} onClick={() => toast({ title: d.name, desc: `${d.code} · ${FMT.n(d.value, 0)} ${d.unit}` })}>
                            <td className="l">
                              <div className="sym-cell">
                                <span className="sym-tag" style={{ width: 26, height: 26, fontSize: 8.5 }}>{d.code.split('-')[0]}</span>
                                <div style={{ minWidth: 0 }}>
                                  <div className="tk trunc">{d.name}</div>
                                  <div className="ds mono">{d.code} · {d.unit}</div>
                                </div>
                              </div>
                            </td>
                            <td className="l dim">{d.group}</td>
                            <td className="num" style={{ fontWeight: 600 }}>{FMT.n(d.value, d.unit === '%' ? 1 : 0)}</td>
                            <td className="num faint">{FMT.n(d.prev, d.unit === '%' ? 1 : 0)}</td>
                            <td><Delta pct={pct} size={12} /></td>
                            <td className="num faint">{d.target == null ? '—' : FMT.n(d.target, d.unit === '%' ? 1 : 0)}</td>
                            <td className="l" style={{ paddingRight: 16 }}>
                              {met == null
                                ? <span className="faint">No target</span>
                                : <span className={'badge ' + (met ? 'green' : 'amber')}>
                                    <i className="badge-dot" />{met ? 'Met' : 'Below target'}
                                  </span>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Panel>

            <div className="grid" style={{ gap: 14 }}>
              <Panel title="Performance against target">
                {withTarget.slice(0, 8).map((d) => {
                  const pct = (d.value / d.target) * 100;
                  return (
                    <GaugeRow key={d.code} label={d.name} value={d.value} max={d.target}
                      tone={pct >= 100 ? 'up' : pct >= 80 ? 'warn' : 'down'} display={FMT.rate(pct)} />
                  );
                })}
              </Panel>

              <Panel title="Digital reporting chain" bodyless>
                <div className="kv-grid" style={{ gridTemplateColumns: '1fr' }}>
                  <KVLine k="Patient registration" v="Online, real time" />
                  <KVLine k="Electronic patient record" v="Offline-first, synced nightly" />
                  <KVLine k="Daily service report" v="Auto-generated from encounters" />
                  <KVLine k="Monthly return" v={NATIONAL.reporting} />
                  <KVLine k="Central database" v="MIS, DGHS" />
                  <KVLine k="Statistics monitoring" v="Upazila & district dashboards" />
                </div>
              </Panel>
            </div>
          </div>
        </>
      )}

      {view === 'Submissions' && (
        <Panel title="Submission history" sub="Monthly returns sent from this clinic" bodyless>
          <div className="dt-wrap">
            <table className="dt">
              <thead>
                <tr>
                  <th style={{ paddingLeft: 16 }}>Report</th>
                  <th className="l">Period</th>
                  <th className="l">Channel</th>
                  <th>Submitted</th>
                  <th className="l">Submitted by</th>
                  <th className="l" style={{ paddingRight: 16 }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {SUBMISSION_LOG.map((s) => (
                  <tr key={s.id} onClick={() => { setMonth(s.month); setView('Monthly return'); }}>
                    <td className="l mono" style={{ paddingLeft: 16, fontSize: 12 }}>{s.id}</td>
                    <td className="l">{FMT.month(s.month + '-01')}</td>
                    <td className="l dim">{s.channel}</td>
                    <td className="num faint">{FMT.date(s.submitted)}</td>
                    <td className="l dim">{s.by}</td>
                    <td className="l" style={{ paddingRight: 16 }}><StatusBadge status={s.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="panel-body" style={{ borderTop: '1px solid var(--border-soft)' }}>
            <NoteStrip tone="warn" icon="alert">
              The February 2026 return was returned by the Upazila with a query on the family planning figures.
              Correct the entry and resubmit before the next review meeting.
            </NoteStrip>
          </div>
        </Panel>
      )}

      {view === 'Monthly return' && <MonthlyReturn month={month} />}

      {submit && (
        <Modal
          title="Submit monthly return"
          icon="send" iconTone="info"
          onClose={() => setSubmit(false)}
          foot={
            <>
              <button className="btn btn-ghost btn-block" onClick={() => setSubmit(false)}>Cancel</button>
              <button className="btn btn-primary btn-block"
                onClick={() => { setSubmit(false); toast({ title: 'Return submitted', desc: `${FMT.month(month + '-01')} sent to DHIS-2` }); }}>
                <Icon name="send" size={15} /> Confirm submission
              </button>
            </>
          }
        >
          <p className="dim" style={{ fontSize: 13, marginBottom: 14 }}>
            Once submitted, figures are locked at the clinic level. Corrections require an amendment request
            through the Upazila Health Complex.
          </p>
          <div className="order-value-box">
            <div className="ov-row"><span className="k">Clinic</span><span className="v" style={{ fontSize: 12 }}>{CLINIC.code}</span></div>
            <div className="ov-row"><span className="k">Period</span><span className="v">{FMT.month(month + '-01')}</span></div>
            <div className="ov-row"><span className="k">Indicators</span><span className="v">{DHIS_INDICATORS.length}</span></div>
            <div className="ov-row"><span className="k">Channel</span><span className="v">DHIS-2</span></div>
            <div className="ov-row total"><span className="k">Submitted by</span>
              <span className="v" style={{ fontSize: 12.5 }}>{STAFF[0].name} ({STAFF[0].role})</span></div>
          </div>
          <NoteStrip tone="warn" icon="alert">
            Verify that the family planning and immunization figures reconcile with the paper registers before
            confirming.
          </NoteStrip>
        </Modal>
      )}
    </div>
  );
}

function KVLine({ k, v }) {
  return (
    <div className="kv">
      <span className="k">{k}</span>
      <span className="v" style={{ fontFamily: 'var(--font)', fontSize: 12 }}>{v}</span>
    </div>
  );
}

/* ------------------------------------------------------------------------- */
/* Printable monthly return (DESIGN-SYSTEM §11) — a fixed light "paper"       */
/* surface with hardcoded print colours that ignore the app theme.           */
/* ------------------------------------------------------------------------- */
function MonthlyReturn({ month }) {
  const grouped = useMemo(() => {
    const g = {};
    DHIS_INDICATORS.forEach((d) => { (g[d.group] ||= []).push(d); });
    return g;
  }, []);

  return (
    <div className="doc-paper">
      <div className="doc-head">
        <div>
          <div className="doc-org">Government of the People&rsquo;s Republic of Bangladesh</div>
          <div className="doc-org-sub">Directorate General of Health Services · {NATIONAL.authority}</div>
          <div className="doc-org-sub" style={{ marginTop: 6, fontWeight: 600, color: '#1a2230' }}>
            {CLINIC.name} ({CLINIC.code})
          </div>
          <div className="doc-org-sub">
            {CLINIC.ward}, {CLINIC.union} · {CLINIC.upazila}, {CLINIC.district}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="doc-doctype">Monthly Service Return</div>
          <div className="doc-meta">Reporting period<br /><b>{FMT.month(month + '-01')}</b></div>
          <div className="doc-meta">Generated {FMT.date(TODAY)}</div>
        </div>
      </div>

      <div className="doc-sec-title">Facility profile</div>
      <div className="doc-kv">
        <div className="r"><span className="k">Population served</span><span className="v">{FMT.int(CLINIC.populationServed)}</span></div>
        <div className="r"><span className="k">Households</span><span className="v">{FMT.int(CLINIC.households)}</span></div>
        <div className="r"><span className="k">Management model</span><span className="v">{NATIONAL.model}</span></div>
        <div className="r"><span className="k">EPI centre</span><span className="v">Yes</span></div>
        <div className="r"><span className="k">Normal delivery service</span><span className="v">Yes</span></div>
        <div className="r"><span className="k">Essential medicines</span><span className="v">{NATIONAL.essentialMedicines} categories, free</span></div>
      </div>

      {Object.entries(grouped).map(([g, items]) => (
        <React.Fragment key={g}>
          <div className="doc-sec-title">{g}</div>
          <table className="doc-table">
            <thead>
              <tr>
                <th>Indicator</th>
                <th>Code</th>
                <th>Unit</th>
                <th>Previous</th>
                <th>This period</th>
                <th>Target</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d.code}>
                  <td>{d.name}</td>
                  <td className="num">{d.code}</td>
                  <td>{d.unit}</td>
                  <td className="num">{FMT.n(d.prev, d.unit === '%' ? 1 : 0)}</td>
                  <td className="num"><b>{FMT.n(d.value, d.unit === '%' ? 1 : 0)}</b></td>
                  <td className="num">{d.target == null ? '—' : FMT.n(d.target, d.unit === '%' ? 1 : 0)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Group total (countable indicators)</td>
                <td colSpan={3} />
                <td className="num">
                  {FMT.int(items.filter((i) => i.unit !== '%').reduce((s, i) => s + i.value, 0))}
                </td>
                <td />
              </tr>
            </tfoot>
          </table>
        </React.Fragment>
      ))}

      <div className="doc-sec-title">Workforce present during the period</div>
      <table className="doc-table">
        <thead>
          <tr><th>Name</th><th>Designation</th><th>Availability</th><th>Contact</th></tr>
        </thead>
        <tbody>
          {STAFF.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.roleLong}</td>
              <td>{s.days}</td>
              <td className="num">{s.phone}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="doc-sign">
        <div className="s">Community Health Care Provider</div>
        <div className="s">Community Group Chairperson</div>
        <div className="s">Upazila Health &amp; Family Planning Officer</div>
      </div>

      <div className="doc-note">
        This return is generated from the Community Clinic Management System and mirrors the figures transmitted
        to {NATIONAL.reporting}. Figures are compiled from the electronic patient record and the clinic&rsquo;s
        service registers. Any discrepancy between this document and the central database should be reported to
        the Upazila Health Complex within seven days of submission.
      </div>
    </div>
  );
}
