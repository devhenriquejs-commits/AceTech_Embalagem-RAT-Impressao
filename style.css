/* AceTech Embalagens — FR-094 RAT Impressora | Desenvolvido por Henrique Pereira Lima */
* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Arial, Helvetica, sans-serif;
  background: #f1f5f9;
  color: #0f172a;
  font-size: 12px;
}
body.dark { background: #020617; color: #f8fafc; }
button { font-family: inherit; }

/* Intro */
.intro-overlay {
  position: fixed; inset: 0; z-index: 50; background: #040407;
  display: flex; align-items: center; justify-content: center; overflow: hidden;
}
.intro-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.intro-scrim {
  position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(circle at 50% 48%, rgba(4,4,8,0.48) 0%, rgba(2,2,4,0.93) 100%);
}
.intro-content { position: relative; z-index: 10; text-align: center; padding: 24px; color: #fff; max-width: 720px; }
.intro-emblem {
  width: 82px; height: 82px; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;
  border-radius: 16px; border: 1px solid rgba(252,211,77,0.4); background: rgba(0,0,0,0.55);
  box-shadow: 0 0 40px rgba(212,175,55,0.28);
}
.intro-title { margin: 0; font-size: 32px; font-weight: 800; letter-spacing: 0.08em; line-height: 1.25; }
.intro-title span { display: block; margin-top: 8px; color: #f4c95d; letter-spacing: 0.18em; }
.intro-divider {
  height: 2px; width: 190px; margin: 18px auto;
  background: linear-gradient(90deg, #00B4E6, #E6007E, #FFD600, #D4AF37);
}
.intro-subtitle { margin: 0; font-size: 13px; letter-spacing: 0.14em; text-transform: uppercase; color: #fef3c7; }
.intro-action { margin-top: 34px; min-height: 60px; display: flex; justify-content: center; align-items: center; }
.intro-enter-btn {
  display: inline-flex; align-items: center; justify-content: center;
  border: 2px solid #fcd34d; background: linear-gradient(180deg, #fcd34d, #f59e0b);
  color: #0f172a; font-weight: 800; font-size: 16px; letter-spacing: 0.2em;
  padding: 13px 46px; border-radius: 8px; cursor: pointer;
  box-shadow: 0 0 32px rgba(245,196,81,0.45);
}

/* Toolbar */
.toolbar {
  background: #ffffff; border-bottom: 1px solid #cbd5e1; padding: 10px 20px;
  display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
  position: sticky; top: 0; z-index: 20;
}
body.dark .toolbar { background: #0f172a; border-color: #1e293b; }
.brand-lockup { display: flex; align-items: center; gap: 10px; }
.brand-lockup strong { display: block; font-size: 13px; letter-spacing: 0.04em; }
.brand-lockup span { display: block; font-size: 10.5px; color: #64748b; }
body.dark .brand-lockup span { color: #94a3b8; }
.toolbar-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.btn {
  background: #0f172a; color: #ffffff; border: 1px solid #0f172a;
  padding: 6px 12px; border-radius: 5px; font-weight: 600; cursor: pointer; font-size: 11.5px; white-space: nowrap;
}
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn-blue { background: #1d4ed8; border-color: #1d4ed8; color: #ffffff; }
.btn-danger { background: #dc2626; border-color: #dc2626; color: #ffffff; }
.btn-outline { background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1; }
body.dark .btn-outline { background: #1e293b; color: #f8fafc; border-color: #334155; }
.confirm-bar {
  max-width: 1500px; margin: 12px auto 0; padding: 10px 16px;
  background: #fef2f2; border: 1px solid #fca5a5; border-radius: 6px; color: #7f1d1d;
  display: flex; justify-content: space-between; align-items: center; gap: 12px;
}
.confirm-bar-actions { display: flex; gap: 8px; }

/* Layout & Sheet */
.layout {
  max-width: 1500px; margin: 16px auto; padding: 0 16px;
  display: grid; grid-template-columns: 1fr 350px; gap: 16px; align-items: start;
}
.sheet {
  background: #ffffff; color: #0f172a; border: 1px solid #cbd5e1;
  padding: 16px 18px; box-shadow: 0 1px 2px rgba(15,23,42,0.05);
}
.rat-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 11px; }
.rat-table th, .rat-table td { border: 1px solid #0f172a; padding: 2px 4px; vertical-align: middle; }
.th-row th { background: #e2e8f0; color: #0f172a; text-align: center; font-size: 9.5px; font-weight: 700; padding: 4px 2px; }
.th-sub th { background: #f1f5f9; font-size: 9px; padding: 2px; }
.cell-center { text-align: center; }
.cell-rev { font-weight: 700; font-family: monospace; font-size: 11px; }
.sheet-logo { display: inline-flex; align-items: center; gap: 6px; text-align: left; }
.logo-name { font-weight: 800; font-size: 12px; letter-spacing: 0.06em; }
.logo-sub { font-size: 7px; letter-spacing: 0.24em; color: #475569; font-weight: 700; }
.rat-doc-title { margin: 0; font-size: 14px; font-weight: 800; letter-spacing: 0.02em; }
.banner-cell { background: #f1f5f9; text-align: center; font-weight: 700; font-size: 10.5px; padding: 4px; }
.meta-cell { padding: 3px 6px; }
.field-inline { display: flex; align-items: center; gap: 5px; }
.field-inline span { font-size: 10px; font-weight: 700; white-space: nowrap; }
.field-inline input, .rat-table td input {
  width: 100%; border: none; background: transparent; outline: none;
  color: #0f172a; font-size: 11px; padding: 2px 3px;
}
.field-inline input:focus, .rat-table td input:focus { background: #eff6ff; }
.label-center { text-align: center; font-size: 10px; font-weight: 700; }
.check-cell { padding: 0 !important; text-align: center; }
.check-btn {
  width: 100%; height: 24px; border: none; background: transparent;
  font-weight: 800; font-size: 12px; cursor: pointer; color: #0f172a;
}
.check-btn.checked { background: #0f172a; color: #ffffff; }
.active-row { background: #eff6ff; }
.mono { font-family: monospace; }
.temp-split { display: grid; grid-template-columns: 68% 32%; align-items: stretch; }
.temp-label {
  background: #f8fafc; font-size: 8.5px; font-weight: 700; text-align: center;
  border-right: 1px solid #0f172a; padding: 3px 4px; white-space: nowrap;
  display: flex; align-items: center; justify-content: center;
}
.tempo-sub { background: #f1f5f9; font-size: 9.5px; font-weight: 700; text-align: center; }
.motivo-cell { font-size: 9.5px; font-weight: 500; padding: 2px 5px !important; }
.credit-bar {
  display: flex; justify-content: space-between; font-size: 9.5px;
  color: #64748b; margin-top: 6px;
}

/* Panel */
.panel {
  background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px;
  padding: 14px; position: sticky; top: 62px; display: flex; flex-direction: column; gap: 12px;
}
body.dark .panel { background: #0f172a; border-color: #1e293b; color: #f8fafc; }
.panel-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; }
body.dark .panel-head { border-color: #1e293b; }
.panel-title { font-weight: 700; font-size: 13px; }
.panel-desc { margin: 2px 0 0; font-size: 11px; color: #64748b; }
.badge-btn {
  border: none; border-radius: 4px; padding: 4px 8px; font-size: 11px; font-weight: 700;
  cursor: pointer; background: #e2e8f0; color: #334155;
}
.badge-btn.active { background: #16a34a; color: #ffffff; }
.tab-bar { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; background: #f1f5f9; padding: 4px; border-radius: 5px; }
body.dark .tab-bar { background: #1e293b; }
.tab-btn {
  border: none; background: transparent; padding: 6px 4px; border-radius: 4px;
  font-size: 11.5px; font-weight: 600; cursor: pointer; color: #475569;
}
body.dark .tab-btn { color: #94a3b8; }
.tab-btn.active { background: #ffffff; color: #0f172a; box-shadow: 0 1px 2px rgba(0,0,0,0.08); }
body.dark .tab-btn.active { background: #334155; color: #ffffff; }
.drop-zone {
  border: 1px dashed #94a3b8; border-radius: 6px; padding: 14px; text-align: center; background: #f8fafc;
}
body.dark .drop-zone { border-color: #475569; background: #1e293b; }
.drop-title { font-weight: 700; font-size: 12px; }
.drop-sub { font-size: 11px; color: #64748b; margin: 4px 0 10px; }
.error-box { background: #fef2f2; border: 1px solid #fca5a5; color: #991b1b; padding: 8px; border-radius: 5px; font-size: 11px; margin-top: 8px; }
.summary-box {
  margin-top: 10px; padding: 10px; border-radius: 6px; border: 1px solid #cbd5e1;
  background: #f8fafc; font-size: 11px; color: #334155;
}
body.dark .summary-box { background: #1e293b; border-color: #334155; color: #e2e8f0; }
.summary-box.loaded { border-color: #86efac; background: #ecfdf5; color: #065f46; }
body.dark .summary-box.loaded { border-color: #166534; background: #052e16; color: #bbf7d0; }
.summary-mini-table { width: 100%; border-collapse: collapse; margin-top: 6px; background: #ffffff; color: #0f172a; font-size: 10.5px; }
.summary-mini-table th, .summary-mini-table td { border: 1px solid #cbd5e1; padding: 3px 5px; text-align: left; }
.section-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; }
.mini-label { font-size: 10.5px; font-weight: 700; text-transform: uppercase; color: #475569; }
body.dark .mini-label { color: #cbd5e1; }
.link-btn { background: none; border: none; color: inherit; text-decoration: underline; font-weight: 700; cursor: pointer; padding: 0; }
.link-danger { background: none; border: none; color: #dc2626; font-size: 11px; font-weight: 600; cursor: pointer; }
.st-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin-bottom: 10px; }
.st-btn { padding: 6px 0; border: 1px solid #cbd5e1; background: #f8fafc; font-weight: 700; cursor: pointer; border-radius: 4px; font-family: monospace; }
body.dark .st-btn { background: #1e293b; border-color: #334155; color: #f8fafc; }
.st-btn.active { background: #1d4ed8; color: #ffffff; border-color: #1d4ed8; }
.quick-form { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; border-top: 1px solid #e2e8f0; padding-top: 10px; }
body.dark .quick-form { border-color: #1e293b; }
.quick-form label { display: block; font-size: 10px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 2px; }
.quick-form input, .quick-form select {
  width: 100%; padding: 5px 6px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 11.5px;
}
body.dark .quick-form input, body.dark .quick-form select { background: #1e293b; border-color: #334155; color: #f8fafc; }
.tempo-section { border-top: 1px solid #e2e8f0; padding-top: 10px; margin-top: 10px; }
body.dark .tempo-section { border-color: #1e293b; }
.tempo-quick-list { display: flex; flex-direction: column; gap: 5px; }
.tempo-quick-row { display: grid; grid-template-columns: 1fr 1fr 56px; gap: 4px; }
.tempo-quick-row button, .tempo-quick-row select {
  padding: 5px 4px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 10.5px; background: #f8fafc; cursor: pointer;
}
body.dark .tempo-quick-row button, body.dark .tempo-quick-row select { background: #1e293b; border-color: #334155; color: #f8fafc; }
.notice-box { padding: 8px; border: 1px solid #fcd34d; background: #fffbeb; color: #92400e; border-radius: 4px; font-size: 11px; margin-bottom: 8px; }
.history-actions { display: flex; gap: 6px; margin-bottom: 8px; }
.history-list { max-height: 320px; overflow-y: auto; border: 1px solid #e2e8f0; border-radius: 5px; }
body.dark .history-list { border-color: #1e293b; }
.history-item { padding: 8px 10px; border-bottom: 1px solid #f1f5f9; font-size: 11px; }
body.dark .history-item { border-color: #1e293b; }
.history-item-head { display: flex; justify-content: space-between; font-size: 10px; color: #64748b; margin-bottom: 2px; }

@media (max-width: 1100px) { .layout { grid-template-columns: 1fr; } }

@media print {
  @page { size: 297mm 210mm; margin: 0; }
  html, body { width: 297mm !important; height: 210mm !important; margin: 0 !important; padding: 0 !important; background: #fff !important; overflow: hidden !important; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  .no-print { display: none !important; }
  .layout { display: block !important; width: 297mm !important; max-width: none !important; margin: 0 !important; padding: 0 !important; }
  .rat-sheet-container { width: 287mm !important; height: 200mm !important; margin: 5mm auto !important; padding: 3mm 4mm !important; border: none !important; box-shadow: none !important; }
  .active-row { background: transparent !important; }
  .check-btn.checked { background: transparent !important; color: #0f172a !important; }
}
