# CCMS — Community Clinic Management System

React frontend for a Bangladesh community clinic, built on the **Parket Terminal**
design system in [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) — dark rail, light canvas,
one indigo accent, monospace figures, `data-theme` on the root.

## Run

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5178. Any staff ID with a 4-digit PIN signs in
(demonstration build — there is no backend).

```bash
npm run build
```

## Structure

Mirrors the architecture in DESIGN-SYSTEM.md §13.

```
src/
  styles.css          tokens + every component class (single stylesheet)
  data/
    fmt.js            all number/date formatters — no toFixed() in components
    mock.js           seeded demo data layer, no UI imports
  components/ui.jsx   Icon, Delta, Sparkline, AreaChart, Panel, StatCard,
                      StatusBadge, SymTag, Modal, Drawer, Stepper, ToastHost…
  screens/            one file per feature area
  App.jsx             shell: NAV data, routing switch, theme, toasts
```

## Screens

| Route | Screen | Covers |
|---|---|---|
| `dashboard` | Clinic dashboard | Attendance trend, service mix, follow-up queues, surveillance, today's OPD queue |
| `clinic` | Clinic profile | All 12 service categories, facility record, referral chain, why community clinics matter |
| `patients` | Patient registry | Search, programme filters, sortable register, patient drawer |
| `register` | New registration | 4-step wizard with validation, consent gate, health ID issue |
| `opd` | Outpatient | Token queue, vitals with steppers, diagnosis, free medicine dispensing, confirm-before-save |
| `maternal` | Maternal health | ANC register, high-risk flags, PNC, normal delivery register |
| `child` | Child health | Growth monitoring, MUAC/nutrition status, IMCI guide, Vitamin A & deworming |
| `epi` | Immunization | Dose matrix vs national schedule, sessions, cold chain log, coverage |
| `fp` | Family planning | Method mix, client register, commodity stock, counselling flow |
| `medicines` | Medicine store | 22 essential medicines, reorder + expiry alerts, dispensing log, requisition |
| `referrals` | Referrals | Four-tier referral chain, register, outcome timeline |
| `education` | Health education | Awareness sessions, campaigns, disease surveillance & outbreak checklist |
| `staff` | Workforce | CHCP / HA / FWA register, weekly duty roster, community group |
| `reports` | Reports & DHIS-2 | Indicator set vs target, submission history, printable A4 monthly return |

## Design system notes

- **Domain mapping** (DESIGN-SYSTEM §16): `--up`/`--down` mean adequate/at-risk
  rather than market direction; the ticker strip is the public-health alert bar;
  `.sym-tag` is the patient avatar; `.ticket-side` is the sex/outcome selector.
- **No hardcoded hex in components** — everything is a token. The one exception is
  the printable monthly return, which uses fixed print colours by design (§11).
- **Theme** is a single `data-theme` attribute on the shell root; sidebar collapse
  is a single `--sidebar-w` override, reused by the 1100px breakpoint.
- Numbers are `.num`/`.mono` and right-aligned; `null` renders as an em dash.

## Data

`src/data/mock.js` is a seeded (deterministic) stand-in for the MIS / DHIS-2
backend, so every chart and table is stable across reloads. Swap it for API calls
without touching the screens — they only consume the exported collections.
