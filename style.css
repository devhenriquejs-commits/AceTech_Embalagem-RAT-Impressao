/* AceTech Embalagens — FR-094 RAT Impressora | Desenvolvido por Henrique Pereira Lima */
const STORAGE_KEY = 'acetech_rat_fr094_standalone_v1';
const DARK_KEY = 'acetech_rat_dark_v1';
const INTRO_KEY = 'acetech_rat_intro_seen_v1';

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

let ratData = createInitialData();
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) ratData = { ...createInitialData(), ...JSON.parse(saved) };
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
  undoStack.unshift(JSON.parse(JSON.stringify(prevSnapshot)));
  if (undoStack.length > 25) undoStack.pop();
  changeLog.unshift({
    time: new Date().toLocaleTimeString('pt-BR'),
    section,
    description
  });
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
  const prev = ratData;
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
  const prev = ratData;
  ratData.stations[activeStation - 1] = createEmptyStation(activeStation);
  pushHistory('Estação ' + String(activeStation).padStart(2, '0'), 'Estação limpa.', prev);
  renderAll();
}

function markTempoNow(type, rowIdx) {
  if (!isEditing) return;
  const prev = ratData;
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

function applyImportedObject(obj, fileName) {
  const prev = ratData;
  const next = createInitialData();
  next.cliente = (obj.cliente || '').trim();
  next.produto = (obj.produto || '').trim();
  next.op = (obj.op || '').trim();
  if (obj.data) {
    next.data = /^\d{4}-\d{2}-\d{2}$/.test(obj.data) ? obj.data.split('-').reverse().join('/') : obj.data;
  }
  next.processo.impressoraNo = (obj.maquina || obj.impressoraNo || '').trim();
  next.processo.estruturaEmbalagem = (obj.estrutura || obj.estruturaEmbalagem || '').trim();
  next.processo.substrato = (obj.substrato || '').trim();
  next.processo.velMaquina = (obj.velocidade || obj.velMaquina || '').trim();
  next.processo.adesivo = (obj.adesivo || '').trim();
  next.processo.gramatura = (obj.gramatura || '').trim();
  const tipo = String(obj.impressaoTipo || obj.tipoImpressao || '').toUpperCase();
  next.processo.tipoImpressao = tipo.includes('INT') ? 'INTERNO' : (tipo.includes('EXT') ? 'EXTERNO' : '');

  const previews = [];
  (obj.stations || []).forEach((s, i) => {
    const n = Number(s.n || s.numero || i + 1);
    if (n < 1 || n > 10) return;
    const inks = Array.isArray(s.inks) ? s.inks : [];
    const cor = (s.cor || '').trim() || inks.map((x) => x.name).filter(Boolean).join(' / ');
    const lote = (s.lote || '').trim() || inks.map((x) => inks.length > 1 ? `${x.name}: ${x.lot}` : x.lot).filter(Boolean).join(' | ');
    const anParts = String(s.aniloxCodigo || s.anilox || '').split(/[\/|;]+/).map((p) => p.trim()).filter(Boolean);
    next.stations[n - 1] = {
      numero: n, cor, lote,
      viscosidade: (s.viscosidade || s.visc || '').trim(),
      secagem: (s.secagem || s.sec || '').trim(),
      aniloxCodigo: s.aniloxCodigo || anParts[0] || '',
      aniloxLinhas: s.aniloxLinhas || anParts[1] || '',
      aniloxBcm: s.aniloxBcm || anParts[2] || '',
      fitaDuplaFace: (s.fitaDuplaFace || s.duplaFace || '').trim(),
      clicheEspessura: (s.clicheEspessura || '').trim(),
      clicheLinhas: (s.clicheLinhas || '').trim()
    };
    if (cor || lote) previews.push({ n, cor: cor || '—', lote: lote || '—', visc: next.stations[n - 1].viscosidade || '—', sec: next.stations[n - 1].secagem || '—' });
  });
  if (obj.obs) next.observacoes[0] = String(obj.obs);
  ratData = next;
  importSummary = {
    fileName, importedAt: new Date().toLocaleTimeString('pt-BR'),
    cliente: next.cliente, produto: next.produto, op: next.op, data: next.data,
    maquina: next.processo.impressoraNo, previews
  };
  pushHistory('Importação', `Arquivo "${fileName}" carregado (${previews.length} estações).`, prev);
  renderAll();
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
    if (ext === 'pdf' && window.pdfjsLib) {
      const buf = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      let text = '';
      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        text += content.items.map((it) => it.str).join(' ') + '\n';
      }
      const getF = (re) => (text.match(re) || [])[1] || '';
      applyImportedObject({
        cliente: getF(/CLIENTE\s*[:\-]\s*([^\n]+)/i),
        produto: getF(/PRODUTO\s*[:\-]\s*([^\n]+)/i),
        op: getF(/\bOP\s*[:\-]\s*([A-Za-z0-9\-\/]+)/i),
        stations: []
      }, file.name);
      return;
    }
    const rawText = await file.text();
    const getF = (re) => (rawText.match(re) || [])[1] || '';
    applyImportedObject({
      cliente: getF(/CLIENTE\s*[:\-;,\t]\s*([^\n;]+)/i),
      produto: getF(/PRODUTO\s*[:\-;,\t]\s*([^\n;]+)/i),
      op: getF(/\bOP\s*[:\-;,\t]\s*([A-Za-z0-9\-\/]+)/i),
      stations: []
    }, file.name);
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

function loadSampleImport() {
  applyImportedObject({
    cliente: 'ALIMENTOS BRASIL S.A.',
    data: new Date().toISOString().slice(0, 10),
    produto: 'EMBALAGEM FLEXÍVEL CAFÉ 500G',
    op: 'OP-48291',
    maquina: 'Comexi 01 Grandes Formatos',
    impressaoTipo: 'INTERNO',
    estrutura: 'BOPP TRANSP 20 + BOPP METAL 20',
    substrato: 'BOPP TRANSPARENTE 20µm',
    velocidade: '240',
    adesivo: 'PU BI-COMPONENTE',
    gramatura: '2,2',
    obs: 'Padrão de cor aprovado conforme cartela.',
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

function exportBackupJson() {
  const blob = new Blob([JSON.stringify(ratData, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `RAT_FR-094_${ratData.op || 'Backup'}.json`;
  a.click();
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
    const size = opts.size || 7.5;
    const padX = opts.padX || 1.5;
    doc.setFont('helvetica', opts.bold ? 'bold' : 'normal');
    doc.setFontSize(size);
    const baselineY = cy + h / 2 + size * 0.12;
    const align = opts.align || 'left';
    const tx = align === 'center' ? x + w / 2 : (align === 'right' ? x + w - padX : x + padX);
    doc.text(String(text || ''), tx, baselineY, { align, maxWidth: Math.max(4, w - padX * 2) });
  };

  doc.rect(left, y, 52, 14);
  doc.rect(left + 52, y, totalW - 102, 14);
  doc.rect(left + totalW - 50, y, 50, 14);
  doc.setFillColor(185, 28, 28);
  doc.triangle(left + 5, y + 9.5, left + 10.5, y + 4.5, left + 15.5, y + 9.5, 'F');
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
  doc.save(`RAT_FR-094_${ratData.op || 'Impressora'}.pdf`);
}

function printRatSheet() { window.print(); }
function toggleDarkMode() {
  document.body.classList.toggle('dark');
  const dark = document.body.classList.contains('dark');
  document.getElementById('theme-btn').textContent = dark ? 'Modo Claro' : 'Modo Noturno';
  try { localStorage.setItem(DARK_KEY, String(dark)); } catch (_) {}
}
function requestClearAll() { document.getElementById('confirm-clear-bar').style.display = 'flex'; }
function cancelClearAll() { document.getElementById('confirm-clear-bar').style.display = 'none'; }
function confirmClearAll() {
  const prev = ratData;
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
