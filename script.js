/* AceTech Embalagens — FR-094 RAT Impressora | Desenvolvido por Henrique Pereira Lima */
const STORAGE_KEY = 'acetech_rat_fr094_standalone_v1';
const DARK_KEY = 'acetech_rat_dark_v1';
const INTRO_KEY = 'acetech_rat_intro_seen_v1';

if (typeof window !== 'undefined' && window.pdfjsLib && window.pdfjsLib.GlobalWorkerOptions) {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const MOTIVO_CODES = [
  { code: '1', label: '1 - Acerto de máquina' },
  { code: '2', label: '2 - Acerto de cor' },
  { code: '3', label: '3 - Troca de anilox' },
  { code: '4', label: '4 - Troca de dupla face' },
  { code: '5', label: '5 - Troca de tinta' },
  { code: '6', label: '6 - Aguardando aprovação' },
  { code: '7', label: '7 - Troca de padrão de cor' },
  { code: '8', label: '8 - Reacerto de cor' },
  { code: '9', label: '9 - Outros' },
];

const DRYING_OPTIONS = [
  '1s','2s','3s','4s','5s','6s','7s','8s','9s','10s','11s','12s','13s','14s','15s',
  '16s','17s','18s','19s','20s','21s','22s','23s','24s','25s','26s','27s','28s','29s','30s',
  '31s','32s','33s','34s','35s','36s','37s','38s','39s','40s','41s','42s','43s','44s','45s',
  '46s','47s','48s','49s','50s','51s','52s','53s','54s','55s','56s','57s','58s','59s',
  '1 min','1 min 05s','1 min 10s','1 min 15s','1 min 20s','1 min 25s','1 min 30s',
  '1 min 35s','1 min 40s','1 min 45s','1 min 50s','1 min 55s','2 min','2 min 30s','3 min','4 min'
];

function createEmptyStation(n) {
  return {
    numero: n, cor: '', lote: '', viscosidade: '', secagem: '',
    aniloxCodigo: '', aniloxLinhas: '', aniloxBcm: '',
    fitaDuplaFace: '', clicheEspessura: '', clicheLinhas: ''
  };
}

function createInitialData() {
  const iso = new Date().toISOString().slice(0, 10).split('-');
  return {
    cliente: '',
    data: `${iso[2]}/${iso[1]}/${iso[0]}`,
    produto: '',
    op: '',
    condicoes: { hora: '', umidadeRelativa: '', temperatura: '' },
    processo: {
      estruturaEmbalagem: '', velMaquina: '', impressoraNo: '',
      adesivo: '', gramatura: '', substrato: '', tipoImpressao: ''
    },
    stations: Array.from({ length: 10 }, (_, i) => createEmptyStation(i + 1)),
    temperaturas: { entreCores: '', final: '', calandra: '', bobina: '', verso: '' },
    tempoAcerto: Array.from({ length: 4 }, () => ({ inicio: '', termino: '', codMotivo: '' })),
    observacoes: ['', '', '', '']
  };
}

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function normalizeRatData(raw) {
  const base = createInitialData();
  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    cliente: String(raw.cliente || ''),
    data: String(raw.data || base.data),
    produto: String(raw.produto || ''),
    op: String(raw.op || ''),
    condicoes: { ...base.condicoes, ...(raw.condicoes || {}) },
    processo: { ...base.processo, ...(raw.processo || {}) },
    stations: Array.from({ length: 10 }, (_, i) => ({
      ...createEmptyStation(i + 1),
      ...(Array.isArray(raw.stations) && raw.stations[i] ? raw.stations[i] : {}),
      numero: i + 1
    })),
    temperaturas: { ...base.temperaturas, ...(raw.temperaturas || {}) },
    tempoAcerto: Array.from({ length: 4 }, (_, i) => ({
      inicio: '', termino: '', codMotivo: '',
      ...(Array.isArray(raw.tempoAcerto) && raw.tempoAcerto[i] ? raw.tempoAcerto[i] : {})
    })),
    observacoes: Array.from({ length: 4 }, (_, i) =>
      Array.isArray(raw.observacoes) ? String(raw.observacoes[i] || '') : ''
    )
  };
}

let ratData = createInitialData();
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) ratData = normalizeRatData(JSON.parse(saved));
} catch (_) {}

let isEditing = true;
let activeStation = 1;
let importSummary = null;
let changeLog = [];
let undoStack = [];

/* Intro Canvas */
(function initIntro() {
  const overlay = document.getElementById('intro-overlay');
  if (!overlay) return;
  try {
    if (sessionStorage.getItem(INTRO_KEY) === 'true') {
      overlay.style.display = 'none';
      return;
    }
  } catch (_) {}
  const canvas = document.getElementById('intro-canvas');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;
  let w = window.innerWidth, h = window.innerHeight;
  const resize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
  resize();
  window.addEventListener('resize', resize);
  const colors = ['rgba(0,180,230,0.58)', 'rgba(230,0,126,0.58)', 'rgba(255,214,0,0.55)', 'rgba(20,24,36,0.82)'];
  const blobs = Array.from({ length: 8 }, (_, i) => ({ r: Math.min(w, h) * 0.2, c: colors[i % 4], a: i * 0.9 }));
  let t = 0;
  function loop() {
    if (overlay.style.display === 'none') return;
    t += 0.015;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(4,4,7,0.24)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'screen';
    blobs.forEach((b, i) => {
      const bx = w / 2 + Math.cos(t * (i % 2 ? 1 : -1) + b.a) * w * 0.16;
      const by = h / 2 + Math.sin(t * 1.2 + b.a) * h * 0.14;
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, b.r);
      g.addColorStop(0, b.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(bx, by, b.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(loop);
  }
  loop();
})();

function enterApp() {
  try { sessionStorage.setItem(INTRO_KEY, 'true'); } catch (_) {}
  const el = document.getElementById('intro-overlay');
  if (el) el.style.display = 'none';
}

function showIntro() {
  try { sessionStorage.removeItem(INTRO_KEY); } catch (_) {}
  const el = document.getElementById('intro-overlay');
  if (el) el.style.display = 'flex';
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ratData)); } catch (_) {}
  updateToolbarSummary();
}

function pushHistory(section, description, prevSnapshot) {
  undoStack.unshift(cloneData(prevSnapshot));
  if (undoStack.length > 25) undoStack.pop();
  changeLog.unshift({
    time: new Date().toLocaleTimeString('pt-BR'),
    section,
    description
  });
  if (changeLog.length > 50) changeLog.pop();
  renderHistory();
}

function updateToolbarSummary() {
  const parts = [ratData.processo.impressoraNo, ratData.op ? 'OP ' + ratData.op : '', ratData.data].filter(Boolean);
  document.getElementById('toolbar-summary').textContent = parts.length ? parts.join(' · ') : 'RAT Impressora · FR-094 Rev.00';
}

function toggleEditMode() {
  isEditing = !isEditing;
  const btn = document.getElementById('edit-toggle-btn');
  const badge = document.getElementById('panel-edit-badge');
  btn.textContent = isEditing ? 'Concluir Alterações' : 'Fazer Alterações';
  badge.textContent = isEditing ? 'Edição Ativa' : 'Bloqueado';
  badge.classList.toggle('active', isEditing);
  document.getElementById('readonly-notice').style.display = isEditing ? 'none' : 'block';
  renderAll();
}

function updateHeaderField(key, val) { if (!isEditing) return; ratData[key] = val; saveState(); }
function updateCondField(key, val) { if (!isEditing) return; ratData.condicoes[key] = val; saveState(); }
function updateProcField(key, val) { if (!isEditing) return; ratData.processo[key] = val; saveState(); }
function toggleTipoImpressao(tipo) {
  if (!isEditing) return;
  const prev = cloneData(ratData);
  ratData.processo.tipoImpressao = ratData.processo.tipoImpressao === tipo ? '' : tipo;
  pushHistory('Processo', 'Tipo de impressão: ' + (ratData.processo.tipoImpressao || 'não marcado'), prev);
  renderSheetInputs();
  saveState();
}

function updateStationField(idx, field, val) {
  if (!isEditing) return;
  ratData.stations[idx][field] = val;
  saveState();
  if (field === 'cor' || field === 'lote') renderStationSelector();
}

function selectStation(n) {
  activeStation = n;
  renderStationsTable();
  renderStationSelector();
  renderQuickStationForm();
}

function clearActiveStation() {
  if (!isEditing) return;
  const prev = cloneData(ratData);
  ratData.stations[activeStation - 1] = createEmptyStation(activeStation);
  pushHistory('Estação ' + String(activeStation).padStart(2, '0'), 'Estação limpa.', prev);
  renderAll();
}

function markTempoNow(type, rowIdx) {
  if (!isEditing) return;
  const prev = cloneData(ratData);
  const now = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  ratData.tempoAcerto[rowIdx][type] = now;
  pushHistory('Tempo de Acerto', (type === 'inicio' ? 'Início' : 'Término') + ' linha ' + (rowIdx + 1) + ' às ' + now, prev);
  renderBottomRows();
  renderTempoQuickList();
  saveState();
}

function renderSheetInputs() {
  document.getElementById('f-cliente').value = ratData.cliente || '';
  document.getElementById('f-data').value = ratData.data || '';
  document.getElementById('f-produto').value = ratData.produto || '';
  document.getElementById('f-op').value = ratData.op || '';
  document.getElementById('f-hora').value = ratData.condicoes.hora || '';
  document.getElementById('f-umidade').value = ratData.condicoes.umidadeRelativa || '';
  document.getElementById('f-temp-amb').value = ratData.condicoes.temperatura || '';
  document.getElementById('f-estrutura').value = ratData.processo.estruturaEmbalagem || '';
  document.getElementById('f-vel').value = ratData.processo.velMaquina || '';
  document.getElementById('f-impressora').value = ratData.processo.impressoraNo || '';
  document.getElementById('f-adesivo').value = ratData.processo.adesivo || '';
  document.getElementById('f-gramatura').value = ratData.processo.gramatura || '';
  document.getElementById('f-substrato').value = ratData.processo.substrato || '';

  const chkInt = document.getElementById('chk-interno');
  const chkExt = document.getElementById('chk-externo');
  chkInt.textContent = ratData.processo.tipoImpressao === 'INTERNO' ? 'X' : '';
  chkExt.textContent = ratData.processo.tipoImpressao === 'EXTERNO' ? 'X' : '';
  chkInt.classList.toggle('checked', ratData.processo.tipoImpressao === 'INTERNO');
  chkExt.classList.toggle('checked', ratData.processo.tipoImpressao === 'EXTERNO');
  chkInt.disabled = !isEditing;
  chkExt.disabled = !isEditing;

  document.querySelectorAll('.rat-table input').forEach((el) => { el.readOnly = !isEditing; });
}

function renderStationsTable() {
  const ro = isEditing ? '' : 'readonly';
  document.getElementById('station-rows').innerHTML = ratData.stations.map((st, idx) => `
    <tr class="${activeStation === st.numero ? 'active-row' : ''}" onclick="selectStation(${st.numero})">
      <td class="cell-center mono" style="font-weight:700;">${st.numero}</td>
      <td><input ${ro} value="${esc(st.cor)}" oninput="updateStationField(${idx},'cor',this.value)" /></td>
      <td><input ${ro} class="mono" value="${esc(st.lote)}" oninput="updateStationField(${idx},'lote',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.viscosidade)}" oninput="updateStationField(${idx},'viscosidade',this.value)" /></td>
      <td><input ${ro} list="drying-options-list" class="mono cell-center" value="${esc(st.secagem)}" oninput="updateStationField(${idx},'secagem',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.aniloxCodigo)}" oninput="updateStationField(${idx},'aniloxCodigo',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.aniloxLinhas)}" oninput="updateStationField(${idx},'aniloxLinhas',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.aniloxBcm)}" oninput="updateStationField(${idx},'aniloxBcm',this.value)" /></td>
      <td><input ${ro} value="${esc(st.fitaDuplaFace)}" oninput="updateStationField(${idx},'fitaDuplaFace',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.clicheEspessura)}" oninput="updateStationField(${idx},'clicheEspessura',this.value)" /></td>
      <td><input ${ro} class="mono cell-center" value="${esc(st.clicheLinhas)}" oninput="updateStationField(${idx},'clicheLinhas',this.value)" /></td>
    </tr>
  `).join('');
}

function renderBottomRows() {
  const ro = isEditing ? '' : 'readonly';
  const temps = [
    ['entreCores', 'ENTRE CORES'], ['final', 'FINAL'], ['calandra', 'CALANDRA'],
    ['bobina', 'BOBINA'], ['verso', 'VERSO']
  ];
  let html = `<tr class="th-row"><th colspan="2">TEMPERATURAS (°C)</th><th colspan="7">CONTROLE DO TEMPO DE ACERTO</th><th colspan="2">CÓDIGOS/MOTIVOS</th></tr>`;
  temps.forEach(([key, label], i) => {
    const tempoCells = i === 0
      ? `<td colspan="2" class="tempo-sub">INÍCIO</td><td colspan="3" class="tempo-sub">TÉRMINO</td><td colspan="2" class="tempo-sub">CÓD MOTIVO</td>`
      : `<td colspan="2"><input ${ro} class="mono cell-center" value="${esc(ratData.tempoAcerto[i - 1].inicio)}" oninput="ratData.tempoAcerto[${i - 1}].inicio=this.value;saveState()" /></td>
         <td colspan="3"><input ${ro} class="mono cell-center" value="${esc(ratData.tempoAcerto[i - 1].termino)}" oninput="ratData.tempoAcerto[${i - 1}].termino=this.value;saveState()" /></td>
         <td colspan="2"><input ${ro} list="motivo-codes-list" class="mono cell-center" value="${esc(ratData.tempoAcerto[i - 1].codMotivo)}" oninput="ratData.tempoAcerto[${i - 1}].codMotivo=this.value;saveState()" /></td>`;
    html += `<tr>
      <td colspan="2" style="padding:0;"><div class="temp-split"><div class="temp-label">${label}</div><div><input ${ro} class="mono cell-center" value="${esc(ratData.temperaturas[key])}" oninput="ratData.temperaturas['${key}']=this.value;saveState()" /></div></div></td>
      ${tempoCells}
      <td colspan="2" class="motivo-cell">${MOTIVO_CODES[i].label}</td>
    </tr>`;
  });
  for (let j = 0; j < 4; j++) {
    html += `<tr>
      <td colspan="9"><div class="field-inline">${j === 0 ? '<span>Observações:</span>' : ''}<input ${ro} value="${esc(ratData.observacoes[j] || '')}" oninput="ratData.observacoes[${j}]=this.value;saveState()" /></div></td>
      <td colspan="2" class="motivo-cell">${MOTIVO_CODES[5 + j].label}</td>
    </tr>`;
  }
  document.getElementById('bottom-rows').innerHTML = html;
}

function renderStationSelector() {
  document.getElementById('station-selector').innerHTML = ratData.stations.map((s) =>
    `<button type="button" class="st-btn ${s.numero === activeStation ? 'active' : ''}" onclick="selectStation(${s.numero})">${String(s.numero).padStart(2, '0')}</button>`
  ).join('');
}

function renderQuickStationForm() {
  const idx = activeStation - 1;
  const st = ratData.stations[idx];
  const dis = isEditing ? '' : 'disabled';
  const dryOpts = '<option value="">Selecionar</option>' + DRYING_OPTIONS.map((o) => `<option value="${o}" ${st.secagem === o ? 'selected' : ''}>${o}</option>`).join('');
  document.getElementById('station-quick-form').innerHTML = `
    <div><label>Cor</label><input ${dis} value="${esc(st.cor)}" oninput="updateStationField(${idx},'cor',this.value);renderStationsTable()" /></div>
    <div><label>Lote</label><input ${dis} class="mono" value="${esc(st.lote)}" oninput="updateStationField(${idx},'lote',this.value);renderStationsTable()" /></div>
    <div><label>Viscosidade</label><input ${dis} class="mono" value="${esc(st.viscosidade)}" oninput="updateStationField(${idx},'viscosidade',this.value);renderStationsTable()" /></div>
    <div><label>Secagem</label><select ${dis} onchange="updateStationField(${idx},'secagem',this.value);renderStationsTable()">${dryOpts}</select></div>
    <div><label>Anilox Código</label><input ${dis} class="mono" value="${esc(st.aniloxCodigo)}" oninput="updateStationField(${idx},'aniloxCodigo',this.value);renderStationsTable()" /></div>
    <div><label>Anilox Linhas / BCM</label><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;"><input ${dis} placeholder="Linhas" value="${esc(st.aniloxLinhas)}" oninput="updateStationField(${idx},'aniloxLinhas',this.value);renderStationsTable()" /><input ${dis} placeholder="BCM" value="${esc(st.aniloxBcm)}" oninput="updateStationField(${idx},'aniloxBcm',this.value);renderStationsTable()" /></div></div>
    <div style="grid-column:span 2;"><label>Fita Dupla Face</label><input ${dis} value="${esc(st.fitaDuplaFace)}" oninput="updateStationField(${idx},'fitaDuplaFace',this.value);renderStationsTable()" /></div>
    <div><label>Clichê Espessura</label><input ${dis} class="mono" value="${esc(st.clicheEspessura)}" oninput="updateStationField(${idx},'clicheEspessura',this.value);renderStationsTable()" /></div>
    <div><label>Clichê Linhas</label><input ${dis} class="mono" value="${esc(st.clicheLinhas)}" oninput="updateStationField(${idx},'clicheLinhas',this.value);renderStationsTable()" /></div>
  `;
}

function renderTempoQuickList() {
  const dis = isEditing ? '' : 'disabled';
  document.getElementById('tempo-quick-list').innerHTML = ratData.tempoAcerto.map((row, idx) => {
    const opts = '<option value="">Cód.</option>' + MOTIVO_CODES.map((m) => `<option value="${m.code}" ${row.codMotivo === m.code ? 'selected' : ''}>${m.code}</option>`).join('');
    return `<div class="tempo-quick-row">
      <button type="button" ${dis} onclick="markTempoNow('inicio',${idx})">${row.inicio ? 'Início: ' + row.inicio : 'Marcar Início #' + (idx + 1)}</button>
      <button type="button" ${dis} onclick="markTempoNow('termino',${idx})">${row.termino ? 'Fim: ' + row.termino : 'Marcar Fim #' + (idx + 1)}</button>
      <select ${dis} onchange="ratData.tempoAcerto[${idx}].codMotivo=this.value;renderBottomRows();saveState()">${opts}</select>
    </div>`;
  }).join('');
}

function renderImportSummary() {
  const box = document.getElementById('import-summary-box');
  if (!importSummary) {
    box.className = 'summary-box';
    box.textContent = 'Nenhum arquivo importado nesta sessão. Importe o arquivo do Controle de Processo e Inspeção ou preencha diretamente ao lado.';
    return;
  }
  box.className = 'summary-box loaded';
  box.innerHTML = `
    <div><strong>Dados Processados:</strong> ${esc(importSummary.fileName)} (${importSummary.importedAt})</div>
    <div style="margin-top:4px;">OP: <strong>${esc(importSummary.op || '—')}</strong> · Data: <strong>${esc(importSummary.data || '—')}</strong></div>
    <div>Cliente: <strong>${esc(importSummary.cliente || '—')}</strong></div>
    <div>Produto: <strong>${esc(importSummary.produto || '—')}</strong></div>
    <div>Impressora: <strong>${esc(importSummary.maquina || '—')}</strong></div>
    ${importSummary.previews.length ? `<table class="summary-mini-table"><thead><tr><th>Est.</th><th>Cor</th><th>Lote</th><th>Visc/Sec</th></tr></thead><tbody>${importSummary.previews.map((p) => `<tr><td>0${p.n}</td><td>${esc(p.cor)}</td><td>${esc(p.lote)}</td><td>${esc(p.visc)} / ${esc(p.sec)}</td></tr>`).join('')}</tbody></table>` : ''}
  `;
}

function renderHistory() {
  document.getElementById('hist-count').textContent = String(changeLog.length);
  document.getElementById('undo-btn').disabled = undoStack.length === 0;
  const el = document.getElementById('history-list');
  if (!changeLog.length) {
    el.innerHTML = '<div style="padding:16px;text-align:center;color:#64748b;font-size:11px;">Nenhuma alteração registrada ainda.</div>';
    return;
  }
  el.innerHTML = changeLog.map((c) => `<div class="history-item"><div class="history-item-head"><strong>${esc(c.section)}</strong><span>${c.time}</span></div><div>${esc(c.description)}</div></div>`).join('');
}

function renderAll() {
  renderSheetInputs();
  renderStationsTable();
  renderBottomRows();
  renderStationSelector();
  renderQuickStationForm();
  renderTempoQuickList();
  renderImportSummary();
  renderHistory();
  saveState();
}

function switchPanelTab(tab) {
  ['import', 'edit', 'history'].forEach((t) => {
    document.getElementById('tab-' + t).style.display = t === tab ? 'block' : 'none';
    document.getElementById('tab-btn-' + t).classList.toggle('active', t === tab);
  });
}

function triggerImportFile() { document.getElementById('import-file-input').click(); }

function splitObservations(obsRaw) {
  if (Array.isArray(obsRaw)) {
    return [String(obsRaw[0] || ''), String(obsRaw[1] || ''), String(obsRaw[2] || ''), String(obsRaw[3] || '')];
  }
  const text = String(obsRaw || '').trim();
  if (!text) return ['', '', '', ''];
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length >= 1 && lines.length <= 4) {
    return [lines[0] || '', lines[1] || '', lines[2] || '', lines[3] || ''];
  }
  const words = text.split(/\s+/);
  const out = ['', '', '', ''];
  let idx = 0;
  for (const w of words) {
    if ((out[idx] + ' ' + w).trim().length > 110 && idx < 3) idx++;
    out[idx] = (out[idx] + ' ' + w).trim();
  }
  return out;
}

function formatDateBr(raw) {
  const trimmed = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parts = trimmed.split('-');
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return trimmed;
}

function applyImportedObject(obj, fileName) {
  const prev = cloneData(ratData);
  let next;
  let previews = [];

  if (obj && obj.condicoes && obj.temperaturas && Array.isArray(obj.tempoAcerto)) {
    next = normalizeRatData(obj);
    next.observacoes = splitObservations(obj.observacoes);
    previews = next.stations
      .filter((s) => s.cor || s.lote || s.viscosidade || s.secagem || s.aniloxCodigo || s.fitaDuplaFace)
      .map((s) => ({ n: s.numero, cor: s.cor || '—', lote: s.lote || '—', visc: s.viscosidade || '—', sec: s.secagem || '—' }));
  } else {
    next = createInitialData();
    next.cliente = String(obj.cliente || '').trim();
    next.produto = String(obj.produto || '').trim();
    next.op = String(obj.op || '').trim();
    if (obj.data) next.data = formatDateBr(obj.data) || next.data;
    next.processo.impressoraNo = String(obj.maquina || obj.impressoraNo || '').trim();
    next.processo.estruturaEmbalagem = String(obj.estrutura || obj.estruturaEmbalagem || '').trim();
    next.processo.substrato = String(obj.substrato || '').trim();
    next.processo.velMaquina = String(obj.velocidade || obj.velMaquina || '').trim();
    next.processo.adesivo = String(obj.adesivo || '').trim();
    next.processo.gramatura = String(obj.gramatura || '').trim();
    const tipo = String(obj.impressaoTipo || obj.tipoImpressao || '').toUpperCase();
    next.processo.tipoImpressao = tipo.includes('INT') ? 'INTERNO' : (tipo.includes('EXT') ? 'EXTERNO' : '');

    if (obj.bobHoras && typeof obj.bobHoras === 'object') {
      const firstHour = Object.values(obj.bobHoras).find((v) => typeof v === 'string' && v.trim());
      if (firstHour) next.condicoes.hora = String(firstHour).trim();
    }

    (obj.stations || []).forEach((s, i) => {
      const n = Number(s.n || s.numero || i + 1);
      if (n < 1 || n > 10) return;
      const inks = Array.isArray(s.inks) ? s.inks : [];
      const cor = String(s.cor || '').trim() || inks.map((x) => String(x.name || '').trim()).filter(Boolean).join(' / ');
      const lote = String(s.lote || '').trim() || inks.map((x) => {
        const nm = String(x.name || '').trim();
        const lt = String(x.lot || '').trim();
        if (!lt) return '';
        return inks.length > 1 && nm ? `${nm}: ${lt}` : lt;
      }).filter(Boolean).join(' | ');
      const anParts = String(s.aniloxCodigo || s.anilox || '').split(/[\/|;]+/).map((p) => p.trim()).filter(Boolean);
      next.stations[n - 1] = {
        numero: n,
        cor,
        lote,
        viscosidade: String(s.viscosidade || s.visc || '').trim(),
        secagem: String(s.secagem || s.sec || '').trim(),
        aniloxCodigo: String(s.aniloxCodigo || anParts[0] || '').trim(),
        aniloxLinhas: String(s.aniloxLinhas || anParts[1] || '').trim(),
        aniloxBcm: String(s.aniloxBcm || anParts[2] || '').trim(),
        fitaDuplaFace: String(s.fitaDuplaFace || s.duplaFace || '').trim(),
        clicheEspessura: String(s.clicheEspessura || '').trim(),
        clicheLinhas: String(s.clicheLinhas || '').trim()
      };
      const st = next.stations[n - 1];
      if (st.cor || st.lote || st.viscosidade || st.secagem || st.aniloxCodigo || st.fitaDuplaFace) {
        previews.push({ n, cor: st.cor || '—', lote: st.lote || '—', visc: st.viscosidade || '—', sec: st.secagem || '—' });
      }
    });

    const notes = [
      obj.obs ? String(obj.obs).trim() : '',
      obj.turno ? `Turno: ${obj.turno}` : '',
      obj.colorista ? `Colorista: ${obj.colorista}` : ''
    ].filter(Boolean).join(' | ');
    next.observacoes = splitObservations(notes);
  }

  ratData = next;
  activeStation = 1;
  importSummary = {
    fileName,
    importedAt: new Date().toLocaleTimeString('pt-BR'),
    cliente: next.cliente,
    produto: next.produto,
    op: next.op,
    data: next.data,
    maquina: next.processo.impressoraNo,
    previews
  };
  pushHistory('Importação', `Arquivo "${fileName}" carregado (${previews.length} estações).`, prev);
  renderAll();
}

function parseLinesToImportedObj(lines) {
  const fullText = lines.join('\n');
  const extractField = (patterns) => {
    for (const pat of patterns) {
      const m = fullText.match(pat);
      if (m && m[1]) {
        const cleaned = m[1].replace(/\|/g, ' ').trim();
        if (cleaned && !/^[_]+$/.test(cleaned)) return cleaned;
      }
    }
    return '';
  };

  const maqCheck = /\[X\]\s*COMEXI GRANDES FORMATOS/i.test(fullText)
    ? 'Comexi 01 Grandes Formatos'
    : (/\[X\]\s*COMEXI 02 IMP/i.test(fullText) ? 'Comexi 02 Imp' : '');

  let impressaoTipo = '';
  if (/\[X\]\s*Interna/i.test(fullText) || /\bINTERN[AO]\b/i.test(extractField([/TIPO DE[^\n]+/i]))) {
    impressaoTipo = 'INTERNO';
  } else if (/\[X\]\s*Externa/i.test(fullText)) {
    impressaoTipo = 'EXTERNO';
  }

  const rawStations = [];
  for (const line of lines) {
    const cells = line.split('|').map((c) => c.trim()).filter(Boolean);
    if (cells.length < 2) continue;
    const numMatch = cells[0].match(/^0?([1-9]|10)$/);
    if (!numMatch) continue;
    const stNum = Number(numMatch[1]);
    const joined = cells.join(' ');
    if (/Caneta|Trena|Espessímetro|Leitor de barras|Fita 3M|Dorso unha/i.test(joined)) continue;

    let st = rawStations.find((s) => s.n === stNum);
    if (!st) { st = { n: stNum }; rawStations.push(st); }

    if (cells.some((c) => /\(\s*[A-Za-z0-9\-]+\s*\)/.test(c))) {
      st.cor = st.cor || (cells[1] || '');
      const chips = [...joined.matchAll(/([A-Za-zÀ-ÿ0-9\-\s]+?)\s*\(([A-Za-z0-9\-]{4,})\)/g)];
      if (chips.length) st.inks = chips.map((m) => ({ name: m[1].trim(), lot: m[2].trim() }));
      const secM = joined.match(/\b(\d+\s*s|\d+\s*min(?:\s*\d+s)?)\b/i);
      if (secM) st.sec = st.sec || secM[1];
      if (cells.length >= 6 && !st.visc) {
        const pv = cells[cells.length - 2];
        if (pv && !/s$|min$/i.test(pv) && pv.length <= 12) st.visc = pv;
      }
    } else if (cells.length >= 3) {
      st.cor = st.cor || (cells[1] || '');
      if (cells[2] && !st.anilox) st.anilox = cells[2];
      if (cells[3] && !st.duplaFace) st.duplaFace = cells[3];
      if (cells.length >= 6 && !st.visc && cells[cells.length - 2]) st.visc = cells[cells.length - 2];
      if (/\d+\s*(s|min)/i.test(cells[cells.length - 1])) st.sec = cells[cells.length - 1];
    }
  }

  return {
    cliente: extractField([/CLIENTE\s*[:\-|]\s*([^\n|]+)/i]),
    produto: extractField([/PRODUTO\s*[:\-|]\s*([^\n|]+)/i]),
    op: extractField([/(?:^|\||\s)OP\s*[:\-|]\s*([A-Za-z0-9\-\/_.]+)/i]),
    data: extractField([/DATA\s*[:\-|]\s*(\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})/i]),
    turno: extractField([/TURNO\s*[:\-|]\s*([^\n|]+)/i]),
    maquina: maqCheck || extractField([/(?:MÁQUINA|MAQUINA|IMPRESSORA(?:\s*N[º°])?)\s*[:\-|]\s*([^\n|]+)/i]),
    impressaoTipo,
    estrutura: extractField([/ESTRUTURA(?:\s*EMBALAGEM)?\s*[:\-|]\s*([^\n|]+)/i]),
    velocidade: extractField([/VEL\.?\s*MÁQUINA[^\n:]*[:\-|]\s*([^\n|]+)/i]),
    adesivo: extractField([/ADESIVO\s*[:\-|]\s*([^\n|]+)/i]),
    gramatura: extractField([/GRAMATURA[^\n:]*[:\-|]\s*([^\n|]+)/i]),
    substrato: extractField([/SUBSTRATO\s*[:\-|]\s*([^\n|]+)/i]),
    obs: extractField([/Observa[çc][õo]es\s*[:\-|]\s*([^\n]+)/i]),
    stations: rawStations
  };
}

function parseHtmlToImportedObj(htmlText) {
  const doc = new DOMParser().parseFromString(htmlText, 'text/html');
  const getVal = (id) => {
    const el = doc.getElementById(id);
    if (!el) return '';
    return String(el.value || el.getAttribute('value') || el.textContent || '').trim();
  };

  const cliente = getVal('cliente');
  const produto = getVal('produto');
  const op = getVal('op');
  if (cliente || produto || op) {
    const bodyText = doc.body ? doc.body.textContent || '' : '';
    const rawStations = [];
    doc.querySelectorAll('#main-rows tr').forEach((tr, idx) => {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 7) return;
      const corIn = tds[1] && tds[1].querySelector('input');
      const chips = Array.from((tds[3] && tds[3].querySelectorAll('.chip')) || []).map((c) => {
        const m = (c.textContent || '').match(/^(.+?)\s*\(([^)]+)\)/);
        return m ? { name: m[1].trim(), lot: m[2].trim() } : { name: (c.textContent || '').trim(), lot: '' };
      });
      const viscIn = tds[5] && tds[5].querySelector('input');
      const secSel = tds[6] && tds[6].querySelector('select');
      rawStations.push({
        n: idx + 1,
        cor: corIn ? (corIn.value || corIn.getAttribute('value') || '') : '',
        inks: chips,
        visc: viscIn ? (viscIn.value || viscIn.getAttribute('value') || '') : '',
        sec: secSel ? secSel.value : (tds[6] ? tds[6].textContent.trim() : '')
      });
    });
    doc.querySelectorAll('#verso-process-rows tr').forEach((tr, idx) => {
      const tds = tr.querySelectorAll('td');
      if (tds.length < 4) return;
      const anIn = tds[2] && tds[2].querySelector('input');
      const dfIn = tds[3] && tds[3].querySelector('input');
      if (!rawStations[idx]) rawStations[idx] = { n: idx + 1 };
      rawStations[idx].anilox = anIn ? (anIn.value || anIn.getAttribute('value') || '') : '';
      rawStations[idx].duplaFace = dfIn ? (dfIn.value || dfIn.getAttribute('value') || '') : '';
    });
    return {
      cliente,
      produto,
      op,
      data: getVal('data'),
      maquina: getVal('maquina'),
      turno: getVal('turno'),
      obs: getVal('obs'),
      impressaoTipo: /\[X\]\s*Interna/i.test(bodyText) ? 'INTERNO' : (/\[X\]\s*Externa/i.test(bodyText) ? 'EXTERNO' : ''),
      stations: rawStations
    };
  }
  const lines = (doc.body ? doc.body.innerText || '' : '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  return parseLinesToImportedObj(lines);
}

async function handleFileImport(file) {
  const errBox = document.getElementById('import-error-box');
  errBox.style.display = 'none';
  try {
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'json') {
      applyImportedObject(JSON.parse(await file.text()), file.name);
      return;
    }
    if (ext === 'pdf') {
      if (!window.pdfjsLib) throw new Error('Leitor de PDF indisponível.');
      const buf = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      const allLines = [];
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        const items = content.items
          .filter((it) => 'str' in it && 'transform' in it)
          .map((it) => ({ text: String(it.str).trim(), x: Number(it.transform[4]), y: Number(it.transform[5]) }))
          .filter((it) => it.text.length > 0);
        const rows = [];
        for (const item of items) {
          let row = rows.find((r) => Math.abs(r.y - item.y) <= 4.5);
          if (!row) { row = { y: item.y, items: [] }; rows.push(row); }
          row.items.push({ x: item.x, text: item.text });
        }
        rows.sort((a, b) => b.y - a.y);
        for (const row of rows) {
          row.items.sort((a, b) => a.x - b.x);
          allLines.push(row.items.map((i) => i.text).join(' | '));
        }
      }
      applyImportedObject(parseLinesToImportedObj(allLines), file.name);
      return;
    }
    if (ext === 'html' || ext === 'htm') {
      applyImportedObject(parseHtmlToImportedObj(await file.text()), file.name);
      return;
    }
    const rawText = await file.text();
    const lines = rawText.split(/\r?\n/).map((line) => line.replace(/[;,]+/g, ' | ').trim()).filter(Boolean);
    applyImportedObject(parseLinesToImportedObj(lines), file.name);
  } catch (e) {
    errBox.textContent = 'Erro ao processar arquivo: ' + (e && e.message ? e.message : 'formato inválido');
    errBox.style.display = 'block';
  }
}

document.getElementById('import-file-input').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  if (f) handleFileImport(f);
  e.target.value = '';
});

(function initDropZone() {
  const dz = document.getElementById('drop-zone');
  if (!dz) return;
  dz.addEventListener('dragover', (e) => {
    e.preventDefault();
    dz.classList.add('dragging');
  });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragging'));
  dz.addEventListener('drop', (e) => {
    e.preventDefault();
    dz.classList.remove('dragging');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) handleFileImport(f);
  });
})();

function loadSampleImport() {
  applyImportedObject({
    cliente: 'ALIMENTOS BRASIL S.A.',
    data: new Date().toISOString().slice(0, 10),
    produto: 'EMBALAGEM FLEXÍVEL CAFÉ 500G',
    op: 'OP-48291',
    turno: '1º Turno',
    maquina: 'Comexi 01 Grandes Formatos',
    impressaoTipo: 'INTERNO',
    estrutura: 'BOPP TRANSP 20 + BOPP METAL 20',
    substrato: 'BOPP TRANSPARENTE 20µm',
    velocidade: '240',
    adesivo: 'PU BI-COMPONENTE',
    gramatura: '2,2',
    obs: 'Padrão de cor aprovado conforme cartela.',
    bobHoras: { novo: '07:45' },
    stations: [
      { n: 1, cor: 'AMARELO', lote: '75914-26', visc: '18s', sec: '12s', anilox: 'AN-101 / 360 / 4.2', duplaFace: '3M E1115' },
      { n: 2, cor: 'CYAN', lote: '76259-26', visc: '18s', sec: '12s', anilox: 'AN-102 / 360 / 4.0', duplaFace: '3M E1115' },
      { n: 3, cor: 'MAGENTA', lote: '75792-26', visc: '19s', sec: '14s', anilox: 'AN-103 / 340 / 4.4', duplaFace: '3M E1115' },
      { n: 4, cor: 'PRETO', lote: '74200-26', visc: '19s', sec: '15s', anilox: 'AN-104 / 320 / 4.8', duplaFace: '3M E1120' }
    ]
  }, 'Controle_Processo_OP-48291.json');
}

function undoLastChange() {
  if (!undoStack.length) return;
  ratData = undoStack.shift();
  changeLog.unshift({ time: new Date().toLocaleTimeString('pt-BR'), section: 'Desfazer', description: 'Alteração revertida.' });
  renderAll();
}

function buildRatFileName() {
  const clean = (s) => String(s || '').trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\s+/g, '_');
  const parts = ['RAT_FR-094', clean(ratData.cliente), clean(ratData.op), clean(ratData.data)].filter(Boolean);
  return parts.length > 1 ? parts.join('_') : 'RAT_FR-094_AceTech_Impressora';
}

function exportBackupJson() {
  const blob = new Blob([JSON.stringify(ratData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${buildRatFileName()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportRatPdf() {
  if (!window.jspdf || !window.jspdf.jsPDF) { printRatSheet(); return; }
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const left = 10, totalW = 277;
  let y = 8;
  doc.setDrawColor(15, 23, 42);
  doc.setTextColor(15, 23, 42);
  doc.setLineWidth(0.3);

  const cellText = (text, x, cy, w, h, opts = {}) => {
    const baseSize = opts.size || 7.5;
    const padX = opts.padX || 1.5;
    const availW = Math.max(4, w - padX * 2);
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');

    let raw = String(text == null ? '' : text);
    let size = baseSize;
    doc.setFontSize(size);
    while (size > 5.0 && doc.getTextWidth(raw) > availW) {
      size = Number((size - 0.3).toFixed(1));
      doc.setFontSize(size);
    }
    if (doc.getTextWidth(raw) > availW) {
      while (raw.length > 1 && doc.getTextWidth(raw + '…') > availW) {
        raw = raw.slice(0, -1);
      }
      raw = raw.length > 0 ? raw + '…' : '';
    }

    const baselineY = cy + h / 2 + size * 0.12;
    const align = opts.align || 'left';
    const tx = align === 'center' ? x + w / 2 : (align === 'right' ? x + w - padX : x + padX);
    doc.text(raw, tx, baselineY, { align });
  };

  doc.rect(left, y, 52, 14);
  doc.rect(left + 52, y, totalW - 102, 14);
  doc.rect(left + totalW - 50, y, 50, 14);
  doc.setFillColor(185, 28, 28);
  doc.triangle(left + 5, y + 9.5, left + 10.5, y + 4.5, left + 15.5, y + 9.5, 'F');
  doc.setFillColor(255, 255, 255);
  doc.triangle(left + 8.5, y + 9.5, left + 11.2, y + 6.7, left + 13.8, y + 9.5, 'F');
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('ACETECH', left + 18, y + 7.8);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(5.5);
  doc.text('EMBALAGENS', left + 22, y + 10.5);
  cellText('RELATÓRIO DE ACOMPANHAMENTO TÉCNICO/OPERACIONAL', left + 52, y, totalW - 102, 14, { align: 'center', bold: true, size: 12 });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8);
  doc.text('FR - 094', left + totalW - 25, y + 5.5, { align: 'center' });
  doc.text('Rev.00', left + totalW - 25, y + 10.5, { align: 'center' });
  y += 14;

  doc.rect(left, y, 185, 6); doc.rect(left + 185, y, totalW - 185, 6);
  cellText('CLIENTE: ' + ratData.cliente, left, y, 185, 6, { bold: true, size: 8 });
  cellText('DATA: ' + ratData.data, left + 185, y, totalW - 185, 6, { bold: true, size: 8 });
  y += 6;

  doc.rect(left, y, 185, 6); doc.rect(left + 185, y, totalW - 185, 6);
  cellText('PRODUTO: ' + ratData.produto, left, y, 185, 6, { bold: true, size: 8 });
  cellText('OP: ' + ratData.op, left + 185, y, totalW - 185, 6, { bold: true, size: 8 });
  y += 6;

  doc.setFillColor(241, 245, 249); doc.rect(left, y, totalW, 5.5, 'FD');
  cellText('CONDIÇÕES AMBIENTAIS', left, y, totalW, 5.5, { align: 'center', bold: true, size: 8 });
  y += 5.5;

  doc.rect(left, y, 75, 6); doc.rect(left + 75, y, 101, 6); doc.rect(left + 176, y, totalW - 176, 6);
  cellText('HORA: ' + ratData.condicoes.hora, left, y, 75, 6, { bold: true, size: 8 });
  cellText('UMIDADE RELATIVA (%): ' + ratData.condicoes.umidadeRelativa, left + 75, y, 101, 6, { bold: true, size: 8 });
  cellText('TEMPERATURA (°C): ' + ratData.condicoes.temperatura, left + 176, y, totalW - 176, 6, { bold: true, size: 8 });
  y += 6;

  doc.setFillColor(241, 245, 249); doc.rect(left, y, totalW, 5.5, 'FD');
  cellText('PROCESSO', left, y, totalW, 5.5, { align: 'center', bold: true, size: 8 });
  y += 5.5;

  doc.rect(left, y, 160, 6); doc.rect(left + 160, y, totalW - 160, 6);
  cellText('ESTRUTURA EMBALAGEM: ' + ratData.processo.estruturaEmbalagem, left, y, 160, 6, { bold: true, size: 8 });
  cellText('VEL. MÁQUINA (M/MIN): ' + ratData.processo.velMaquina, left + 160, y, totalW - 160, 6, { bold: true, size: 8 });
  y += 6;

  doc.rect(left, y, 95, 6); doc.rect(left + 95, y, 91, 6); doc.rect(left + 186, y, totalW - 186, 6);
  cellText('IMPRESSORA Nº: ' + ratData.processo.impressoraNo, left, y, 95, 6, { bold: true, size: 8 });
  cellText('ADESIVO: ' + ratData.processo.adesivo, left + 95, y, 91, 6, { bold: true, size: 8 });
  cellText('GRAMATURA (g/m²): ' + ratData.processo.gramatura, left + 186, y, totalW - 186, 6, { bold: true, size: 8 });
  y += 6;

  const cols = [14, 36, 32, 28, 22, 20, 20, 19, 36, 25, 25];
  let cx = left;
  const wSub = cols[0] + cols[1] + cols[2] + cols[3];
  doc.rect(cx, y, wSub, 6); cellText('SUBSTRATO: ' + ratData.processo.substrato, cx, y, wSub, 6, { bold: true, size: 8 }); cx += wSub;
  doc.rect(cx, y, cols[4], 6); cellText('TIPO DE', cx, y, cols[4], 6, { align: 'center', bold: true, size: 7.5 }); cx += cols[4];
  doc.rect(cx, y, cols[5], 6); cellText(ratData.processo.tipoImpressao === 'INTERNO' ? 'X' : '', cx, y, cols[5], 6, { align: 'center', bold: true, size: 9 }); cx += cols[5];
  doc.rect(cx, y, cols[6] + cols[7], 6); cellText('INTERNO', cx, y, cols[6] + cols[7], 6, { align: 'center', bold: true, size: 7.5 }); cx += cols[6] + cols[7];
  doc.rect(cx, y, cols[8], 6); cellText(ratData.processo.tipoImpressao === 'EXTERNO' ? 'X' : '', cx, y, cols[8], 6, { align: 'center', bold: true, size: 9 }); cx += cols[8];
  doc.rect(cx, y, cols[9] + cols[10], 6); cellText('EXTERNO', cx, y, cols[9] + cols[10], 6, { align: 'center', bold: true, size: 7.5 });
  y += 6;

  cx = left;
  [['Nº', cols[0]], ['COR', cols[1]], ['LOTE', cols[2]], ['VISCOSIDADE', cols[3]], ['SECAGEM', cols[4]]].forEach(([lbl, w]) => {
    doc.setFillColor(226, 232, 240); doc.rect(cx, y, w, 10, 'FD');
    cellText(lbl, cx, y, w, 10, { align: 'center', bold: true, size: 7.5 }); cx += w;
  });
  const wAn = cols[5] + cols[6] + cols[7];
  doc.setFillColor(226, 232, 240); doc.rect(cx, y, wAn, 5, 'FD'); cellText('ANILOX', cx, y, wAn, 5, { align: 'center', bold: true, size: 7.5 });
  doc.rect(cx, y + 5, cols[5], 5, 'FD'); cellText('Código', cx, y + 5, cols[5], 5, { align: 'center', bold: true, size: 7 });
  doc.rect(cx + cols[5], y + 5, cols[6], 5, 'FD'); cellText('Linhas', cx + cols[5], y + 5, cols[6], 5, { align: 'center', bold: true, size: 7 });
  doc.rect(cx + cols[5] + cols[6], y + 5, cols[7], 5, 'FD'); cellText('BCM', cx + cols[5] + cols[6], y + 5, cols[7], 5, { align: 'center', bold: true, size: 7 });
  cx += wAn;
  doc.setFillColor(226, 232, 240); doc.rect(cx, y, cols[8], 10, 'FD'); cellText('FITA DUPLA FACE', cx, y, cols[8], 10, { align: 'center', bold: true, size: 7.5 }); cx += cols[8];
  const wCl = cols[9] + cols[10];
  doc.setFillColor(226, 232, 240); doc.rect(cx, y, wCl, 5, 'FD'); cellText('CLICHÊ', cx, y, wCl, 5, { align: 'center', bold: true, size: 7.5 });
  doc.rect(cx, y + 5, cols[9], 5, 'FD'); cellText('Espessura', cx, y + 5, cols[9], 5, { align: 'center', bold: true, size: 7 });
  doc.rect(cx + cols[9], y + 5, cols[10], 5, 'FD'); cellText('Linhas', cx + cols[9], y + 5, cols[10], 5, { align: 'center', bold: true, size: 7 });
  y += 10;

  ratData.stations.forEach((st) => {
    const vals = [st.numero, st.cor, st.lote, st.viscosidade, st.secagem, st.aniloxCodigo, st.aniloxLinhas, st.aniloxBcm, st.fitaDuplaFace, st.clicheEspessura, st.clicheLinhas];
    let rx = left;
    vals.forEach((v, ci) => {
      doc.rect(rx, y, cols[ci], 6);
      cellText(v, rx, y, cols[ci], 6, { align: ci === 0 ? 'center' : 'left', bold: ci === 0, size: 7.3 });
      rx += cols[ci];
    });
    y += 6;
  });

  const wTemp = cols[0] + cols[1], wTempo = totalW - wTemp - (cols[9] + cols[10]), wMot = cols[9] + cols[10];
  doc.setFillColor(226, 232, 240);
  doc.rect(left, y, wTemp, 5.6, 'FD'); cellText('TEMPERATURAS (°C)', left, y, wTemp, 5.6, { align: 'center', bold: true, size: 7.5 });
  doc.rect(left + wTemp, y, wTempo, 5.6, 'FD'); cellText('CONTROLE DO TEMPO DE ACERTO', left + wTemp, y, wTempo, 5.6, { align: 'center', bold: true, size: 7.5 });
  doc.rect(left + wTemp + wTempo, y, wMot, 5.6, 'FD'); cellText('CÓDIGOS/MOTIVOS', left + wTemp + wTempo, y, wMot, 5.6, { align: 'center', bold: true, size: 7.5 });
  y += 5.6;

  const tList = [['ENTRE CORES', ratData.temperaturas.entreCores], ['FINAL', ratData.temperaturas.final], ['CALANDRA', ratData.temperaturas.calandra], ['BOBINA', ratData.temperaturas.bobina], ['VERSO', ratData.temperaturas.verso]];
  for (let i = 0; i < 5; i++) {
    const ry = y + i * 5.6;
    doc.rect(left, ry, 34, 5.6); doc.rect(left + 34, ry, wTemp - 34, 5.6);
    cellText(tList[i][0], left, ry, 34, 5.6, { align: 'center', bold: true, size: 7 });
    cellText(tList[i][1], left + 34, ry, wTemp - 34, 5.6, { align: 'center', size: 7.5 });
    const tx = left + wTemp;
    doc.rect(tx, ry, 59, 5.6); doc.rect(tx + 59, ry, 59, 5.6); doc.rect(tx + 118, ry, wTempo - 118, 5.6);
    if (i === 0) {
      cellText('INÍCIO', tx, ry, 59, 5.6, { align: 'center', bold: true, size: 7.3 });
      cellText('TÉRMINO', tx + 59, ry, 59, 5.6, { align: 'center', bold: true, size: 7.3 });
      cellText('CÓD MOTIVO', tx + 118, ry, wTempo - 118, 5.6, { align: 'center', bold: true, size: 7.3 });
    } else {
      const tm = ratData.tempoAcerto[i - 1];
      cellText(tm.inicio, tx, ry, 59, 5.6, { align: 'center', size: 7.5 });
      cellText(tm.termino, tx + 59, ry, 59, 5.6, { align: 'center', size: 7.5 });
      cellText(tm.codMotivo, tx + 118, ry, wTempo - 118, 5.6, { align: 'center', size: 7.5 });
    }
    doc.rect(left + wTemp + wTempo, ry, wMot, 5.6);
    cellText(MOTIVO_CODES[i].label, left + wTemp + wTempo, ry, wMot, 5.6, { size: 7 });
  }
  y += 5 * 5.6;
  for (let j = 0; j < 4; j++) {
    const ry = y + j * 5.6;
    doc.rect(left, ry, wTemp + wTempo, 5.6);
    cellText((j === 0 ? 'Observações: ' : '') + (ratData.observacoes[j] || ''), left, ry, wTemp + wTempo, 5.6, { bold: j === 0, size: 7.5 });
    doc.rect(left + wTemp + wTempo, ry, wMot, 5.6);
    cellText(MOTIVO_CODES[5 + j].label, left + wTemp + wTempo, ry, wMot, 5.6, { size: 7 });
  }
  y += 4 * 5.6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text('AceTech Embalagens · FR-094 Rev.00 · Desenvolvido por Henrique Pereira Lima', left, y + 4);
  doc.save(`${buildRatFileName()}.pdf`);
}

function printRatSheet() {
  const prevTitle = document.title;
  document.title = buildRatFileName();
  const cleanup = () => { document.title = prevTitle; };
  window.addEventListener('afterprint', cleanup, { once: true });
  window.print();
  window.setTimeout(cleanup, 10000);
}
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const dark = document.body.classList.contains('dark');
  document.getElementById('theme-btn').textContent = dark ? 'Modo Claro' : 'Modo Noturno';
  try { localStorage.setItem(DARK_KEY, String(dark)); } catch (_) {}
}
function requestClearAll() { document.getElementById('confirm-clear-bar').style.display = 'flex'; }
function cancelClearAll() { document.getElementById('confirm-clear-bar').style.display = 'none'; }
function confirmClearAll() {
  const prev = cloneData(ratData);
  ratData = createInitialData();
  importSummary = null;
  cancelClearAll();
  pushHistory('Relatório', 'Todos os campos foram limpos.', prev);
  renderAll();
}
function esc(v) { return String(v || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* Init datalists & theme */
document.getElementById('drying-options-list').innerHTML = DRYING_OPTIONS.map((o) => `<option value="${o}">`).join('');
document.getElementById('motivo-codes-list').innerHTML = MOTIVO_CODES.map((m) => `<option value="${m.code}">${m.label}</option>`).join('');
if (localStorage.getItem(DARK_KEY) === 'true') toggleDarkMode();
renderAll();
