(function () {
  'use strict';

  const STORAGE_KEY = 'sep2026_expedientes_petorca';
  const THEME_KEY = 'sep2026_theme';

  const fmtCLP = (n) => '$' + Number(n || 0).toLocaleString('es-CL');
  const fmtPct = (n, total) => ((n / total) * 100).toFixed(1) + '%';

  function fichaById(id) {
    return FICHAS.find((f) => f.id === Number(id));
  }

  /* ---------------- Theme ---------------- */

  function applyTheme(theme) {
    const root = document.documentElement;
    if (theme === 'light' || theme === 'dark') {
      root.setAttribute('data-theme', theme);
    } else {
      root.removeAttribute('data-theme');
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) applyTheme(saved);
    document.getElementById('themeToggle').addEventListener('click', () => {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const current = document.documentElement.getAttribute('data-theme') || (prefersDark ? 'dark' : 'light');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* ---------------- Tabs / views ---------------- */

  function initTabs() {
    const buttons = document.querySelectorAll('nav.tabs button');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => showView(btn.dataset.view));
    });
  }

  function showView(name) {
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.dataset.view === name));
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === name)));
    window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
  }

  /* ---------------- Toast ---------------- */

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  /* ---------------- Panel general ---------------- */

  function renderPanel() {
    document.getElementById('statTotal').textContent = fmtCLP(PROGRAMACION.total);

    const tbody = document.querySelector('#resumenTable tbody');
    tbody.innerHTML = '';
    FICHAS.forEach((f) => {
      const tr = document.createElement('tr');
      const pct = (f.monto / PROGRAMACION.total) * 100;
      tr.innerHTML = `
        <td>${f.id}</td>
        <td>${f.nombre}</td>
        <td>${f.subtitulo}</td>
        <td class="mono">${f.cuenta.split('–')[0].trim()}</td>
        <td class="num tabular">${fmtCLP(f.monto)}</td>
        <td><span class="mini-bar"><span style="width:${pct.toFixed(1)}%"></span></span>${pct.toFixed(1)}%</td>
        <td><span class="chip ${f.estado === 'reserva' ? 'warn' : 'ok'}">${f.estado === 'reserva' ? 'Con reserva' : 'Confirmada'}</span></td>
        <td><button class="row-link" data-goto-ficha="${f.id}">Ver ficha</button></td>
      `;
      tbody.appendChild(tr);
    });
    document.getElementById('resumenTotal').textContent = fmtCLP(PROGRAMACION.total);

    tbody.querySelectorAll('[data-goto-ficha]').forEach((btn) => {
      btn.addEventListener('click', () => gotoFicha(Number(btn.dataset.gotoFicha)));
    });

    const critList = document.getElementById('criticosList');
    critList.innerHTML = '';
    PUNTOS_CRITICOS.forEach((p) => {
      const div = document.createElement('div');
      div.className = 'crit-item';
      div.innerHTML = `
        <span class="crit-name">${p.glosa}</span>
        <span class="crit-amount tabular">${fmtCLP(p.monto)}</span>
        <span class="crit-foco">${p.foco}</span>
      `;
      critList.appendChild(div);
    });

    refreshExpedienteStat();
  }

  function gotoFicha(id) {
    showView('fichas');
    document.querySelectorAll('nav.tabs button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.view === 'fichas')));
    const details = document.getElementById('ficha-' + id);
    if (details) {
      details.open = true;
      details.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  /* ---------------- Fichas ---------------- */

  function renderReferenceLists() {
    const cadenaEl = document.getElementById('cadenaRef');
    cadenaEl.innerHTML = CADENA_GASTO.map((t) => `<li><span class="check-text">${t}</span></li>`).join('');
    const pertEl = document.getElementById('pertinenciaRef');
    pertEl.innerHTML = PERTINENCIA_SEP.map((t) => `<li><span class="check-text">${t}</span></li>`).join('');
  }

  function warningIcon() {
    return '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
  }

  function renderFichaCard(f) {
    const doc = document.createElement('details');
    doc.className = 'ficha';
    doc.id = 'ficha-' + f.id;

    let ejemplosHtml = '';
    if (f.ejemplos) {
      ejemplosHtml = `
        <div>
          <p class="subhead">Ejemplos de adquisición y su cuenta de imputación</p>
          <div class="table-wrap">
            <table class="data example-table">
              <thead><tr><th>Bien o equipamiento</th><th>Cuenta</th></tr></thead>
              <tbody>
                ${f.ejemplos.map((e) => `<tr><td>${e.bien}</td><td class="mono">${e.cuenta}</td></tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>`;
    }

    doc.innerHTML = `
      <summary>
        <span class="ficha-num">${f.id}</span>
        <span class="ficha-summary-main">
          <span class="ficha-title">${f.nombre}</span><br>
          <span class="ficha-cuenta">${f.cuenta}</span>
        </span>
        <span class="ficha-summary-meta">
          <span class="ficha-amount tabular">${fmtCLP(f.monto)}</span>
          <span class="chip ${f.estado === 'reserva' ? 'warn' : 'ok'}">${f.estado === 'reserva' ? 'Con reserva' : 'Confirmada'}</span>
        </span>
        <svg class="chevron" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
      </summary>
      <div class="ficha-body">
        <dl class="ficha-grid">
          <div><dt>Subtítulo</dt><dd class="mono">${f.subtitulo}</dd></div>
          <div><dt>Establecimientos</dt><dd>${f.establecimientos}</dd></div>
          <div><dt>Libro de rendición</dt><dd>${f.libro}</dd></div>
          <div><dt>Subvenciones habilitadas</dt><dd>${f.subvenciones}</dd></div>
          ${f.complementarias ? `<div style="grid-column:1/-1"><dt>Cuentas complementarias</dt><dd>${f.complementarias}</dd></div>` : ''}
          <div style="grid-column:1/-1"><dt>Documentos habilitados</dt><dd class="doc-tags">${f.documentos.map((d) => `<span class="doc-tag">${d}</span>`).join('')}</dd></div>
        </dl>

        <div>
          <p class="subhead">Alcance de la cuenta</p>
          <p class="prose">${f.alcance}</p>
        </div>

        <div>
          <p class="subhead">Condición de pertinencia SEP</p>
          <p class="prose">${f.pertinencia}</p>
        </div>

        ${ejemplosHtml}

        <div>
          <p class="subhead">Respaldo específico de esta cuenta</p>
          <ul class="check-list reference">${f.respaldo.map((t) => `<li><span class="check-text">${t}</span></li>`).join('')}</ul>
        </div>

        <div>
          <p class="subhead">Alertas y restricciones</p>
          <div class="alerts">
            ${f.alertas.map((a) => `<div class="alert">${warningIcon()}<span>${a}</span></div>`).join('')}
          </div>
        </div>
      </div>
    `;
    return doc;
  }

  function renderFichas(filter) {
    const list = document.getElementById('fichaList');
    list.innerHTML = '';
    const q = (filter || '').trim().toLowerCase();
    const filtered = FICHAS.filter((f) => {
      if (!q) return true;
      return (f.nombre + ' ' + f.cuenta + ' ' + f.alcance).toLowerCase().includes(q);
    });
    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state"><h3>Sin resultados</h3><p>Pruebe con otra palabra clave.</p></div>';
      return;
    }
    filtered.forEach((f) => list.appendChild(renderFichaCard(f)));
  }

  function initFichaSearch() {
    document.getElementById('fichaSearch').addEventListener('input', (e) => renderFichas(e.target.value));
  }

  /* ---------------- Normativa ---------------- */

  function renderNormativa() {
    const glossary = document.getElementById('docGlossary');
    glossary.innerHTML = DOCUMENTOS.map((d) => `<div class="doc-glossary-item"><span class="sigla mono">${d.sigla}</span><span>${d.nombre}</span></div>`).join('');

    const tbody = document.querySelector('#dictamenesTable tbody');
    tbody.innerHTML = DICTAMENES.map((d) => `<tr><td class="mono" style="white-space:nowrap">${d.id}</td><td>${d.materia}</td><td>${d.fichas}</td></tr>`).join('');

    const normList = document.getElementById('normativoList');
    normList.innerHTML = MARCO_NORMATIVO.map((n) => `<li>${n}</li>`).join('');
  }

  /* ---------------- Expedientes: storage ---------------- */

  function loadExpedientes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('No se pudo leer expedientes guardados', e);
      return [];
    }
  }

  function saveExpedientes(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function expedienteProgress(exp) {
    const f = fichaById(exp.fichaId);
    if (!f) return { done: 0, total: 0, pct: 0 };
    const total = CADENA_GASTO.length + PERTINENCIA_SEP.length + f.respaldo.length;
    let done = 0;
    ['cadena', 'pertinencia', 'respaldo'].forEach((g) => {
      const checks = exp.checks[g] || {};
      done += Object.values(checks).filter(Boolean).length;
    });
    return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function refreshExpedienteStat() {
    const list = loadExpedientes();
    document.getElementById('statExpedientes').textContent = list.length;
    const note = document.getElementById('statExpedientesNote');
    if (!list.length) {
      note.textContent = 'Ninguno creado todavía';
    } else {
      const complete = list.filter((e) => expedienteProgress(e).pct === 100).length;
      note.textContent = complete + ' de ' + list.length + ' con checklist completo';
    }
  }

  /* ---------------- Expedientes: list & form ---------------- */

  let currentExpedienteId = null;

  function populateGlosaSelect() {
    const sel = document.getElementById('f_glosa');
    sel.innerHTML = FICHAS.map((f) => `<option value="${f.id}">Ficha ${f.id} · ${f.nombre} (${f.cuenta.split('–')[0].trim()})</option>`).join('');
  }

  function todayISO() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  function openForm(editId) {
    const form = document.getElementById('expedienteForm');
    const list = loadExpedientes();
    document.getElementById('expedienteDetail').style.display = 'none';
    if (editId) {
      const exp = list.find((e) => e.id === editId);
      if (!exp) return;
      document.getElementById('formTitle').textContent = 'Editar datos del expediente';
      document.getElementById('f_establecimiento').value = exp.meta.establecimiento || '';
      document.getElementById('f_glosa').value = exp.fichaId;
      document.getElementById('f_orden').value = exp.meta.orden || '';
      document.getElementById('f_accion').value = exp.meta.accion || '';
      document.getElementById('f_documento').value = exp.meta.documento || '';
      document.getElementById('f_proveedor').value = exp.meta.proveedor || '';
      document.getElementById('f_monto').value = exp.meta.monto || '';
      document.getElementById('f_verifica').value = exp.meta.verifica || '';
      document.getElementById('f_fecha').value = exp.meta.fecha || todayISO();
      form.dataset.editId = editId;
    } else {
      document.getElementById('formTitle').textContent = 'Nuevo expediente';
      document.getElementById('fichaExpedienteForm').reset();
      document.getElementById('f_fecha').value = todayISO();
      delete form.dataset.editId;
    }
    form.classList.add('open');
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function closeForm() {
    document.getElementById('expedienteForm').classList.remove('open');
  }

  function initEmptyChecks(fichaId) {
    return { cadena: {}, pertinencia: {}, respaldo: {} };
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    const form = document.getElementById('expedienteForm');
    const editId = form.dataset.editId ? Number(form.dataset.editId) : null;
    const list = loadExpedientes();

    const meta = {
      establecimiento: document.getElementById('f_establecimiento').value.trim(),
      orden: document.getElementById('f_orden').value.trim(),
      accion: document.getElementById('f_accion').value.trim(),
      documento: document.getElementById('f_documento').value.trim(),
      proveedor: document.getElementById('f_proveedor').value.trim(),
      monto: document.getElementById('f_monto').value,
      verifica: document.getElementById('f_verifica').value.trim(),
      fecha: document.getElementById('f_fecha').value,
    };
    const fichaId = Number(document.getElementById('f_glosa').value);

    if (editId) {
      const exp = list.find((e) => e.id === editId);
      exp.meta = meta;
      if (exp.fichaId !== fichaId) {
        exp.fichaId = fichaId;
        exp.checks = initEmptyChecks(fichaId);
        toast('Glosa cambiada: el checklist se reinició.');
      } else {
        toast('Expediente actualizado.');
      }
    } else {
      const exp = {
        id: Date.now(),
        meta,
        fichaId,
        checks: initEmptyChecks(fichaId),
        createdAt: new Date().toISOString(),
      };
      list.push(exp);
      currentExpedienteId = exp.id;
      toast('Expediente creado.');
    }
    saveExpedientes(list);
    closeForm();
    renderExpedienteGrid();
    refreshExpedienteStat();
    if (editId) openDetail(editId);
  }

  function renderExpedienteGrid() {
    const list = loadExpedientes().sort((a, b) => b.id - a.id);
    const grid = document.getElementById('expedienteGrid');
    const empty = document.getElementById('expedienteEmpty');
    grid.innerHTML = '';
    empty.style.display = list.length ? 'none' : 'block';

    list.forEach((exp) => {
      const f = fichaById(exp.fichaId);
      const prog = expedienteProgress(exp);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'expediente-card';
      card.innerHTML = `
        <span class="progress-ring" style="--pct:${prog.pct}"><span>${prog.pct}%</span></span>
        <span class="expediente-card-info">
          <span class="est">${exp.meta.establecimiento || 'Sin establecimiento'}</span>
          <span class="glosa">Ficha ${f ? f.id : '?'} · ${f ? f.nombre : 'Glosa desconocida'}</span>
          <span class="meta-line">${exp.meta.fecha || ''} ${exp.meta.orden ? '· OC ' + exp.meta.orden : ''}</span>
        </span>
      `;
      card.addEventListener('click', () => openDetail(exp.id));
      grid.appendChild(card);
    });
  }

  /* ---------------- Expediente detail ---------------- */

  function buildDetailGroup(title, items, groupKey, exp) {
    const checks = exp.checks[groupKey] || {};
    const doneCount = items.reduce((acc, _, i) => acc + (checks[i] ? 1 : 0), 0);
    const rows = items.map((text, i) => {
      const checked = !!checks[i];
      return `
        <li class="${checked ? 'checked' : ''}" data-group="${groupKey}" data-idx="${i}">
          <input type="checkbox" ${checked ? 'checked' : ''} aria-label="${text.replace(/"/g, '&quot;')}">
          <span class="check-text">${text}</span>
        </li>`;
    }).join('');
    return `
      <div>
        <div class="group-title">
          <p class="subhead" style="margin:0">${title}</p>
          <span class="count">${doneCount}/${items.length}</span>
        </div>
        <ul class="check-list interactive">${rows}</ul>
      </div>`;
  }

  function openDetail(id) {
    currentExpedienteId = id;
    const list = loadExpedientes();
    const exp = list.find((e) => e.id === id);
    if (!exp) return;
    const f = fichaById(exp.fichaId);
    document.getElementById('expedienteForm').classList.remove('open');

    const detail = document.getElementById('expedienteDetail');
    const prog = expedienteProgress(exp);

    detail.innerHTML = `
      <div class="detail-head">
        <div>
          <h2>${exp.meta.establecimiento || 'Expediente'}</h2>
          <p class="panel-note" style="margin-top:0.2rem">Ficha ${f.id} · ${f.nombre} — ${f.cuenta}</p>
        </div>
        <div class="detail-progress">
          <div>
            <div class="detail-progress-bar"><span style="width:${prog.pct}%"></span></div>
            <span class="mono" style="font-size:0.78rem;color:var(--ink-soft)">${prog.done}/${prog.total} documentos (${prog.pct}%)</span>
          </div>
        </div>
      </div>

      <dl class="ficha-grid" style="margin-bottom:1.2rem;">
        <div><dt>N.º Orden de Compra</dt><dd>${exp.meta.orden || '—'}</dd></div>
        <div><dt>Acción PME 2026</dt><dd>${exp.meta.accion || '—'}</dd></div>
        <div><dt>N.º Documento tributario</dt><dd>${exp.meta.documento || '—'}</dd></div>
        <div><dt>Proveedor</dt><dd>${exp.meta.proveedor || '—'}</dd></div>
        <div><dt>Monto del gasto</dt><dd class="mono">${exp.meta.monto ? fmtCLP(exp.meta.monto) : '—'}</dd></div>
        <div><dt>Verifica</dt><dd>${exp.meta.verifica || '—'}</dd></div>
        <div><dt>Fecha</dt><dd>${exp.meta.fecha || '—'}</dd></div>
      </dl>

      <div style="display:grid;gap:1.3rem;">
        ${buildDetailGroup('Cadena del gasto', CADENA_GASTO, 'cadena', exp)}
        ${buildDetailGroup('Requisitos de pertinencia SEP', PERTINENCIA_SEP, 'pertinencia', exp)}
        ${buildDetailGroup('Respaldo específico · ' + f.cuenta, f.respaldo, 'respaldo', exp)}
      </div>

      ${f.alertas.length ? `
      <div style="margin-top:1.3rem;">
        <p class="subhead">Alertas de esta glosa</p>
        <div class="alerts">${f.alertas.map((a) => `<div class="alert">${warningIcon()}<span>${a}</span></div>`).join('')}</div>
      </div>` : ''}

      <div class="expediente-actions" style="margin-top:1.4rem;">
        <button class="btn small" id="btnEditExp">Editar datos</button>
        <button class="btn small" id="btnPrintExp">Imprimir / PDF</button>
        <button class="btn small" id="btnDuplicateExp">Duplicar como nuevo</button>
        <button class="btn small danger" id="btnDeleteExp">Eliminar expediente</button>
        <button class="btn small" id="btnCloseDetail" style="margin-left:auto">Cerrar</button>
      </div>
    `;
    detail.style.display = 'block';
    document.getElementById('expedienteGrid').parentElement.style.display = 'none';
    document.getElementById('expedienteListWrap').style.display = 'none';

    detail.querySelectorAll('.check-list.interactive li').forEach((li) => {
      const cb = li.querySelector('input[type="checkbox"]');
      const toggle = () => {
        const group = li.dataset.group;
        const idx = li.dataset.idx;
        const l2 = loadExpedientes();
        const e2 = l2.find((x) => x.id === id);
        e2.checks[group][idx] = !e2.checks[group][idx];
        saveExpedientes(l2);
        openDetail(id);
        refreshExpedienteStat();
      };
      cb.addEventListener('click', (ev) => { ev.stopPropagation(); toggle(); });
      li.addEventListener('click', (ev) => { if (ev.target !== cb) toggle(); });
    });

    detail.querySelector('#btnEditExp').addEventListener('click', () => {
      document.getElementById('expedienteListWrap').style.display = '';
      openForm(id);
    });
    detail.querySelector('#btnPrintExp').addEventListener('click', () => window.print());
    detail.querySelector('#btnDuplicateExp').addEventListener('click', () => {
      const l3 = loadExpedientes();
      const src = l3.find((x) => x.id === id);
      const copy = JSON.parse(JSON.stringify(src));
      copy.id = Date.now();
      copy.createdAt = new Date().toISOString();
      copy.checks = initEmptyChecks(copy.fichaId);
      l3.push(copy);
      saveExpedientes(l3);
      toast('Expediente duplicado. Checklist reiniciado.');
      openDetail(copy.id);
      renderExpedienteGrid();
      refreshExpedienteStat();
    });
    detail.querySelector('#btnDeleteExp').addEventListener('click', () => {
      if (!confirm('¿Eliminar este expediente? Esta acción no se puede deshacer.')) return;
      const l4 = loadExpedientes().filter((x) => x.id !== id);
      saveExpedientes(l4);
      closeDetail();
      renderExpedienteGrid();
      refreshExpedienteStat();
      toast('Expediente eliminado.');
    });
    detail.querySelector('#btnCloseDetail').addEventListener('click', closeDetail);
  }

  function closeDetail() {
    document.getElementById('expedienteDetail').style.display = 'none';
    document.getElementById('expedienteListWrap').style.display = '';
    currentExpedienteId = null;
  }

  /* ---------------- Export / Import ---------------- */

  function exportData() {
    const data = loadExpedientes();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `expedientes-sep-2026-petorca-${todayISO()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast('Copia exportada.');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const incoming = JSON.parse(reader.result);
        if (!Array.isArray(incoming)) throw new Error('Formato inválido');
        const current = loadExpedientes();
        const existingIds = new Set(current.map((e) => e.id));
        incoming.forEach((exp) => {
          if (existingIds.has(exp.id)) exp.id = Date.now() + Math.floor(Math.random() * 1000);
          current.push(exp);
        });
        saveExpedientes(current);
        renderExpedienteGrid();
        refreshExpedienteStat();
        toast(`Se importaron ${incoming.length} expediente(s).`);
      } catch (err) {
        toast('No se pudo leer el archivo importado.');
        console.error(err);
      }
    };
    reader.readAsText(file);
  }

  /* ---------------- Init ---------------- */

  function init() {
    initTheme();
    initTabs();
    populateGlosaSelect();
    renderReferenceLists();
    renderPanel();
    renderFichas('');
    initFichaSearch();
    renderNormativa();
    renderExpedienteGrid();

    document.getElementById('btnNewExpediente').addEventListener('click', () => {
      document.getElementById('expedienteListWrap').style.display = '';
      document.getElementById('expedienteDetail').style.display = 'none';
      openForm(null);
    });
    document.getElementById('btnCancelForm').addEventListener('click', closeForm);
    document.getElementById('fichaExpedienteForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('btnExport').addEventListener('click', exportData);
    document.getElementById('btnImport').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', (e) => {
      if (e.target.files[0]) importData(e.target.files[0]);
      e.target.value = '';
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
