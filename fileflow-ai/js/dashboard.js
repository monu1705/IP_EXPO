/* ════════════════════════════════════════════════════════
   dashboard.js — Full Dashboard Logic
   ════════════════════════════════════════════════════════ */
'use strict';

/* ── State ───────────────────────────────────────────────── */
let currentView = 'grid';
let searchQuery = '';
let catFilter   = '';
let trash       = [];
let pendingAction = null;
let currentPreviewFile = null;

/* ══════════════════════════════════════════════════════════
   INIT
   ══════════════════════════════════════════════════════════ */
function init_dashboard() {
  const user = Store.get('user', {});
  greetUser(user);
  loadSidebarInfo(user);
  loadOverview();
  initDashTabs();
  initGlobalSearch();
  initUpload();
  bindTopbarBtns();
  loadUserMenu(user);
  loadSettings(user);
  listenConfidenceSlider();
  handleHashNav();
}

/* ── Greeting ────────────────────────────────────────────── */
function greetUser(user) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const el = document.getElementById('greeting-time');
  const nl = document.getElementById('greeting-name');
  if (el) el.textContent = greet;
  if (nl) nl.textContent = `Welcome back, ${user.name?.split(' ')[0] || 'there'}!`;
}

/* ── Sidebar storage bar ─────────────────────────────────── */
function loadSidebarInfo(user) {
  const used  = user.storage_used  || 2.4;
  const total = user.storage_total || 50;
  const pct   = Math.round((used / total) * 100);
  const bar   = document.getElementById('storage-bar');
  const pctEl = document.getElementById('storage-pct');
  const label = document.getElementById('storage-label');
  if (bar)   setTimeout(() => bar.style.width = pct + '%', 400);
  if (pctEl) pctEl.textContent = pct + '%';
  if (label) label.textContent = `${used} GB of ${total} GB used`;
}

/* ── Load user menu ──────────────────────────────────────── */
function loadUserMenu(user) {
  const name  = document.getElementById('dd-name');
  const email = document.getElementById('dd-email');
  if (name)  name.textContent  = user.name  || 'User';
  if (email) email.textContent = user.email || '';
}

/* ── Tab switching ───────────────────────────────────────── */
function initDashTabs() {
  document.querySelectorAll('.dash-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const panel = tab.dataset.panel;
      switchPanel(panel);
    });
  });

  // Sidebar nav items
  document.querySelectorAll('.sidebar-nav-item[href*="#"]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const hash = link.getAttribute('href').split('#')[1];
      switchPanel(hash);
    });
  });
}

window.switchPanel = function(panel) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.toggle('active', t.dataset.panel === panel));
  document.querySelectorAll('.dash-panel').forEach(p => p.classList.toggle('active', p.id === `panel-${panel}`));
  // Lazy-load panel data
  if (panel === 'overview')   loadOverview();
  if (panel === 'files')      loadFilesPanel();
  if (panel === 'ai-scan')    loadAiPanel();
  if (panel === 'duplicates') loadDupesPanel();
  if (panel === 'analytics')  loadAnalyticsPanel();
  if (panel === 'starred')    loadStarredPanel();
  if (panel === 'trash')      loadTrashPanel();
};

/* ── Handle URL hash ─────────────────────────────────────── */
function handleHashNav() {
  const hash = location.hash.replace('#','');
  const panels = ['files','upload','ai-scan','duplicates','analytics','starred','trash','settings'];
  if (panels.includes(hash)) switchPanel(hash);
}

/* ══════════════════════════════════════════════════════════
   OVERVIEW PANEL
   ══════════════════════════════════════════════════════════ */
function loadOverview() {
  const files   = Store.get('files', []);
  const dupes   = files.filter(f => f.duplicate);
  const starred = files.filter(f => f.starred);
  const user    = Store.get('user', {});

  // Stat cards with animated counters
  setStatAnimated('st-total',   files.length);
  setStatAnimated('st-dupes',   dupes.length);
  setStatAnimated('st-starred', starred.length);

  const usedGB = (files.reduce((s,f) => s + (f.size||0), 0) / 1e9).toFixed(1);
  const stEl = document.getElementById('st-storage');
  if (stEl) { stEl.textContent = '0 GB'; setTimeout(() => animateText(stEl, usedGB + ' GB'), 100); }

  // Badge
  const fb = document.getElementById('files-badge');
  if (fb) fb.textContent = files.length;
  const db = document.getElementById('dupes-badge');
  if (db) { db.textContent = dupes.length; db.style.display = dupes.length ? '' : 'none'; }

  // Recent files table
  renderRecentTable(files.slice(0, 6));

  // Activity feed
  renderActivityFeed(Store.get('activity', []));
}

function setStatAnimated(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let cur = 0;
  const step = Math.ceil(target / 20);
  const tick = () => { cur = Math.min(cur + step, target); el.textContent = cur; if (cur < target) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}

function animateText(el, final) {
  let cur = 0, target = parseFloat(final);
  const step = target / 20;
  const tick = () => {
    cur = Math.min(cur + step, target);
    el.textContent = cur.toFixed(1) + ' GB';
    if (cur < target) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function renderRecentTable(files) {
  const tbody = document.getElementById('recent-tbody');
  if (!tbody) return;
  tbody.innerHTML = files.map(f => `
    <tr>
      <td>
        <div class="flex items-center gap-3">
          <span style="font-size:1.25rem">${FileUtils.icon(f.type)}</span>
          <span class="fw-500">${f.name}</span>
          ${f.starred ? '<span title="Starred">⭐</span>' : ''}
        </div>
      </td>
      <td><span class="chip chip-secondary" style="font-size:.7rem">${f.category}</span></td>
      <td class="text-muted">${FileUtils.formatSize(f.size)}</td>
      <td class="text-muted">${FileUtils.timeAgo(f.modified)}</td>
      <td>
        <div class="flex gap-2">
          <button class="btn btn-ghost btn-icon-sm" onclick="openPreview('${f.id}')" data-tooltip="Preview">👁</button>
          <button class="btn btn-ghost btn-icon-sm" onclick="toggleStar('${f.id}')" data-tooltip="${f.starred?'Unstar':'Star'}">${f.starred?'★':'☆'}</button>
          <button class="btn btn-ghost btn-icon-sm" onclick="deleteFile('${f.id}')" data-tooltip="Delete">🗑</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderActivityFeed(items) {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;
  if (!items.length) { feed.innerHTML = '<p class="text-muted body-md" style="padding:var(--sp-6) 0">No activity yet.</p>'; return; }
  feed.innerHTML = items.slice(0,8).map(a => `
    <div class="activity-item">
      <div class="activity-icon">${a.icon}</div>
      <div class="activity-text">
        <p class="activity-filename">${a.file}</p>
        <p class="activity-time">${FileUtils.timeAgo(a.time)}</p>
      </div>
      <span class="chip chip-surface" style="font-size:.65rem">${a.type}</span>
    </div>
  `).join('');
}

/* ══════════════════════════════════════════════════════════
   FILES PANEL
   ══════════════════════════════════════════════════════════ */
function loadFilesPanel() {
  renderFiles();

  document.getElementById('cat-filter')?.addEventListener('change', e => {
    catFilter = e.target.value; renderFiles();
  });

  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentView = btn.dataset.view;
      renderFiles();
    });
  });

  document.getElementById('btn-upload-files')?.addEventListener('click', () => switchPanel('upload'));
}

function renderFiles(query) {
  const container = document.getElementById('files-container');
  const emptyEl   = document.getElementById('files-empty');
  if (!container) return;

  let files = Store.get('files', []);
  if (query || searchQuery) files = Search.filter(files, query || searchQuery);
  if (catFilter) files = files.filter(f => f.category === catFilter);

  container.className = `files-${currentView === 'list' ? 'grid list-view' : 'grid'}`;

  if (!files.length) {
    container.innerHTML = '';
    emptyEl?.classList.remove('hidden');
    return;
  }
  emptyEl?.classList.add('hidden');

  container.innerHTML = files.map(f => buildFileCard(f)).join('');
  container.querySelectorAll('.file-item').forEach(card => {
    card.addEventListener('click', e => {
      if (!e.target.closest('button') && !e.target.closest('input')) openPreview(card.dataset.id);
    });
  });
}

function buildFileCard(f) {
  return `
    <div class="file-item ${f.duplicate ? 'dupe-highlight' : ''}" data-id="${f.id}">
      <input type="checkbox" class="file-checkbox" onclick="event.stopPropagation()">
      <div class="file-item-thumb" style="background:${FileUtils.color(f.type)}18">
        <span style="font-size:2rem">${FileUtils.icon(f.type)}</span>
        ${f.duplicate ? '<div class="dupe-badge">⚠ Duplicate</div>' : ''}
      </div>
      <div class="file-item-name">${f.name}</div>
      <div class="file-item-meta">
        <span class="chip chip-surface" style="font-size:.65rem;padding:2px 7px">${f.category}</span>
        <span>${FileUtils.formatSize(f.size)}</span>
      </div>
      <div class="file-actions">
        <button class="btn btn-ghost btn-icon-sm" onclick="event.stopPropagation();openPreview('${f.id}')" data-tooltip="Preview">👁</button>
        <button class="btn btn-ghost btn-icon-sm" onclick="event.stopPropagation();toggleStar('${f.id}')" data-tooltip="${f.starred?'Unstar':'Star'}">${f.starred?'★':'☆'}</button>
        <button class="btn btn-ghost btn-icon-sm" onclick="event.stopPropagation();deleteFile('${f.id}')" data-tooltip="Delete">🗑</button>
      </div>
    </div>`;
}

/* ══════════════════════════════════════════════════════════
   GLOBAL SEARCH
   ══════════════════════════════════════════════════════════ */
function initGlobalSearch() {
  const input = document.getElementById('global-search');
  if (!input) return;
  const handler = Search.debounce(e => {
    searchQuery = e.target.value;
    if (document.getElementById('panel-files')?.classList.contains('active')) renderFiles(searchQuery);
    if (searchQuery) { switchPanel('files'); renderFiles(searchQuery); }
  }, 300);
  input.addEventListener('input', handler);
}

/* ══════════════════════════════════════════════════════════
   UPLOAD PANEL
   ══════════════════════════════════════════════════════════ */
let uploadQueue = [];

function initUpload() {
  const zone    = document.getElementById('main-drop-zone');
  const fileInp = document.getElementById('file-input');
  const startBtn= document.getElementById('btn-start-upload');
  const clearBtn= document.getElementById('clear-queue');

  initDropZone(zone, addToQueue);

  fileInp?.addEventListener('change', () => { addToQueue([...fileInp.files]); fileInp.value=''; });
  startBtn?.addEventListener('click', processUploadQueue);
  clearBtn?.addEventListener('click', () => { uploadQueue = []; renderQueue(); });

  document.getElementById('btn-upload-top')?.addEventListener('click', () => switchPanel('upload'));
  document.getElementById('btn-quick-upload')?.addEventListener('click', () => switchPanel('upload'));
}

function addToQueue(files) {
  files.forEach(f => {
    uploadQueue.push({ file: f, id: 'q' + Date.now() + Math.random().toString(36).slice(2) });
  });
  renderQueue();
  Toast.info(`${files.length} file(s) added to queue`);
}

function renderQueue() {
  const list   = document.getElementById('upload-queue-list');
  const startBtn = document.getElementById('btn-start-upload');
  if (!list) return;
  if (!uploadQueue.length) {
    list.innerHTML = '<p class="text-muted body-md" style="text-align:center;padding:var(--sp-8)">No files queued yet.</p>';
    if (startBtn) startBtn.disabled = true;
    return;
  }
  if (startBtn) startBtn.disabled = false;
  list.innerHTML = uploadQueue.map(q => `
    <div class="queue-item" id="qi-${q.id}">
      <span class="queue-item-icon">${FileUtils.icon(FileUtils.ext(q.file.name))}</span>
      <span class="queue-item-name">${q.file.name}</span>
      <span class="queue-item-size">${FileUtils.formatSize(q.file.size)}</span>
      <button class="queue-remove" onclick="removeFromQueue('${q.id}')">✕</button>
    </div>
  `).join('');
}

window.removeFromQueue = id => {
  uploadQueue = uploadQueue.filter(q => q.id !== id);
  renderQueue();
};

async function processUploadQueue() {
  if (!uploadQueue.length) return;
  const section = document.getElementById('upload-progress-section');
  const progList = document.getElementById('upload-progress-list');
  section?.classList.remove('hidden');
  progList.innerHTML = '';

  const toProcess = [...uploadQueue];
  uploadQueue = [];
  renderQueue();

  for (const q of toProcess) {
    const div = document.createElement('div');
    div.className = 'upload-item';
    div.innerHTML = `
      <div class="upload-item-header">
        <div class="flex items-center gap-2"><span>${FileUtils.icon(FileUtils.ext(q.file.name))}</span><span class="fw-500">${q.file.name}</span></div>
        <span class="upload-status scanning" id="us-${q.id}">Uploading…</span>
      </div>
      <div class="progress-track"><div class="progress-bar" id="up-${q.id}" style="width:0"></div></div>`;
    progList.appendChild(div);

    // Simulate upload progress
    await simulateProgress(`up-${q.id}`, 100);
    document.getElementById(`us-${q.id}`).textContent = 'AI Scanning…';
    document.getElementById(`us-${q.id}`).className = 'upload-status scanning';
    await simulateProgress(`up-${q.id}`, 100, true);

    // Save to store
    const newFile = {
      id: 'f' + Date.now(),
      name: q.file.name,
      type: FileUtils.ext(q.file.name),
      size: q.file.size,
      category: AI.classify(q.file.name),
      tags: [],
      uploaded: new Date().toISOString(),
      modified: new Date().toISOString(),
      starred: false,
      ai_score: +AI.confidence(),
      duplicate: false
    };
    Store.push('files', newFile); // add to front

    Store.push('activity', {
      id: 'a' + Date.now(), type: 'upload',
      file: q.file.name, time: new Date().toISOString(), icon: '📤'
    });

    document.getElementById(`us-${q.id}`).textContent = '✓ Done';
    document.getElementById(`us-${q.id}`).className = 'upload-status done';
    Toast.success(`${q.file.name} uploaded and classified!`);
  }
  loadOverview();
}

function simulateProgress(barId, target, reset = false) {
  return new Promise(resolve => {
    const bar = document.getElementById(barId);
    if (!bar) { resolve(); return; }
    if (reset) bar.style.width = '0';
    let cur = reset ? 0 : parseFloat(bar.style.width || 0);
    const step = (target - cur) / 18;
    const tick = () => {
      cur = Math.min(cur + step + Math.random()*3, target);
      bar.style.width = cur + '%';
      if (cur < target) setTimeout(tick, 80);
      else resolve();
    };
    tick();
  });
}

/* ══════════════════════════════════════════════════════════
   AI SCANNER PANEL
   ══════════════════════════════════════════════════════════ */
function loadAiPanel() {
  const files = Store.get('files', []);
  renderAiTable(files);
  renderAiSummary(files);
  renderAiInsights(files);

  document.getElementById('btn-run-ai')?.addEventListener('click', runAiScan);
  document.getElementById('btn-ai-scan')?.addEventListener('click', () => switchPanel('ai-scan'));
}

function renderAiSummary(files) {
  const classified = files.filter(f => f.ai_score > 0).length;
  const avgScore   = files.length ? (files.reduce((s,f) => s + (f.ai_score||0), 0) / files.length * 100).toFixed(0) : 0;
  setEl('ai-classified', classified);
  setEl('ai-accuracy', avgScore + '%');
  setEl('ai-tagged', files.filter(f => f.tags?.length).length);
  setEl('ai-dupes-found', files.filter(f => f.duplicate).length);

  // Category bars
  const cats = {};
  files.forEach(f => { cats[f.category] = (cats[f.category]||0) + 1; });
  const max = Math.max(...Object.values(cats), 1);
  document.getElementById('ai-categories').innerHTML = Object.entries(cats).map(([cat, cnt]) => `
    <div class="ai-cat-row">
      <div class="ai-cat-label"><span>${cat}</span><span class="text-secondary fw-600">${cnt}</span></div>
      <div class="ai-progress-bar"><div class="ai-progress-fill" style="width:${(cnt/max)*100}%"></div></div>
    </div>
  `).join('');
}

function renderAiInsights(files) {
  const insightsEl = document.getElementById('ai-insights-list');
  if (!insightsEl) return;
  const dupes = files.filter(f => f.duplicate);
  const large = files.filter(f => f.size > 50e6);
  const lowConf = files.filter(f => f.ai_score < 0.85);
  const insights = [];
  if (dupes.length) insights.push({ icon:'⚠️', text:`${dupes.length} duplicate file(s) found`, sub:'Review and clean up to save space' });
  if (large.length) insights.push({ icon:'💾', text:`${large.length} large file(s) detected (>50 MB)`, sub:'Consider archiving or compressing them' });
  if (lowConf.length) insights.push({ icon:'🤔', text:`${lowConf.length} file(s) need manual review`, sub:'AI confidence is below 85%' });
  insights.push({ icon:'✅', text:`${files.length - lowConf.length} files classified with high confidence`, sub:'Looking great!' });
  insightsEl.innerHTML = insights.map(i => `
    <div class="ai-insight">
      <span class="ai-insight-icon">${i.icon}</span>
      <div class="ai-insight-text"><p>${i.text}</p><span>${i.sub}</span></div>
    </div>`).join('');
}

function renderAiTable(files) {
  const tbody = document.getElementById('ai-results-tbody');
  if (!tbody) return;
  tbody.innerHTML = files.map(f => {
    const pct  = Math.round((f.ai_score||0) * 100);
    const col  = pct >= 90 ? '#059669' : pct >= 80 ? '#d97706' : '#dc2626';
    return `<tr>
      <td><div class="flex items-center gap-2"><span>${FileUtils.icon(f.type)}</span><span class="fw-500">${f.name}</span></div></td>
      <td><span class="chip chip-secondary" style="font-size:.7rem">${f.category}</span></td>
      <td>
        <div class="flex items-center gap-2">
          <span class="confidence-bar" style="width:${pct}px;background:${col};max-width:80px"></span>
          <span style="color:${col};font-weight:600;font-size:.8125rem">${pct}%</span>
        </div>
      </td>
      <td>${(f.tags||[]).map(t=>`<span class="chip chip-surface" style="font-size:.65rem">${t}</span>`).join(' ')}</td>
      <td>${f.duplicate ? '<span class="chip chip-error">Duplicate</span>' : '<span class="chip chip-success">✓ OK</span>'}</td>
    </tr>`;
  }).join('');
  setEl('scan-status-chip', `${files.length} files scanned`);
  document.getElementById('scan-status-chip')?.classList.replace('chip-tertiary','chip-secondary');
}

async function runAiScan() {
  const files = Store.get('files', []);
  if (!files.length) { Toast.warning('No files to scan!'); return; }

  const wrap = document.getElementById('ai-scan-progress-wrap');
  const bar  = document.getElementById('ai-progress-bar');
  const lbl  = document.getElementById('ai-progress-label');
  const pct  = document.getElementById('ai-pct');
  const btn  = document.getElementById('btn-run-ai');

  wrap?.classList.remove('hidden');
  btn.disabled = true; btn.textContent = '⏳ Scanning…';

  await AI.scan(files, (progress, filename) => {
    if (bar) bar.style.width = progress + '%';
    if (pct) pct.textContent = progress + '%';
    if (lbl) lbl.textContent = `Processing: ${filename}`;
  });

  // Find duplicates
  const dupeIds = AI.findDuplicates(files);
  const updated = files.map(f => ({ ...f, duplicate: dupeIds.includes(f.id) }));
  Store.set('files', updated);

  Store.push('activity', { id:'a'+Date.now(), type:'ai_scan', file:`${files.length} files`, time:new Date().toISOString(), icon:'🤖' });

  btn.disabled = false; btn.textContent = '🤖 Run Full Scan';
  wrap?.classList.add('hidden');
  if (bar) bar.style.width = '0';

  Toast.success(`AI scan complete! ${dupeIds.length/2 | 0} duplicates found.`);
  renderAiTable(updated);
  renderAiSummary(updated);
  renderAiInsights(updated);
}

/* ══════════════════════════════════════════════════════════
   DUPLICATES PANEL
   ══════════════════════════════════════════════════════════ */
function loadDupesPanel() {
  const files = Store.get('files', []);
  const dupes = files.filter(f => f.duplicate);
  setEl('dupes-count', dupes.length);
  const space = FileUtils.formatSize(dupes.reduce((s,f) => s + f.size, 0));
  setEl('dupes-space', space);
  setEl('dupes-cleaned', Store.get('dupes_cleaned', 0));

  const listEl = document.getElementById('dupes-list');
  const emptyEl= document.getElementById('dupes-empty');

  if (!dupes.length) {
    listEl.innerHTML = '';
    emptyEl?.classList.remove('hidden');
    return;
  }
  emptyEl?.classList.add('hidden');

  // Pair duplicates greedily
  const pairs = [];
  const seen = new Set();
  dupes.forEach(f => {
    if (seen.has(f.id)) return;
    const match = dupes.find(g => g.id !== f.id && !seen.has(g.id) && Math.abs(g.size - f.size) < 50000);
    if (match) { pairs.push([f, match]); seen.add(f.id); seen.add(match.id); }
  });

  listEl.innerHTML = pairs.map(([a, b]) => `
    <div class="dupe-pair">
      <div class="dupe-pair-header">
        <h3 class="headline-sm">Duplicate Pair</h3>
        <button class="btn btn-danger btn-sm" onclick="deleteDupePair('${a.id}','${b.id}')">Delete Copy</button>
      </div>
      <div class="dupe-similarity">
        <span class="similarity-badge">⚠ ${Math.round(85 + Math.random()*14)}% Similar</span>
      </div>
      <div class="dupe-pair-files">
        <div class="dupe-file">
          <span style="font-size:1.75rem">${FileUtils.icon(a.type)}</span>
          <p class="dupe-file-name">${a.name}</p>
          <p class="dupe-file-meta">${FileUtils.formatSize(a.size)} · ${FileUtils.formatDate(a.uploaded)}</p>
          <span class="chip chip-success" style="align-self:flex-start">✓ Keep</span>
        </div>
        <div class="dupe-vs">vs</div>
        <div class="dupe-file">
          <span style="font-size:1.75rem">${FileUtils.icon(b.type)}</span>
          <p class="dupe-file-name">${b.name}</p>
          <p class="dupe-file-meta">${FileUtils.formatSize(b.size)} · ${FileUtils.formatDate(b.uploaded)}</p>
          <span class="chip chip-error" style="align-self:flex-start">⚠ Copy</span>
        </div>
      </div>
    </div>`).join('');

  document.getElementById('btn-delete-dupes')?.addEventListener('click', () => {
    showConfirm('Delete All Duplicates?', `This will permanently delete ${dupes.length} duplicate files. This cannot be undone.`, () => {
      const files = Store.get('files', []);
      Store.set('files', files.filter(f => !f.duplicate));
      Store.set('dupes_cleaned', (Store.get('dupes_cleaned',0)) + dupes.length);
      Toast.success(`${dupes.length} duplicate files deleted!`);
      loadDupesPanel();
    });
  });

  document.getElementById('btn-rescan-dupes')?.addEventListener('click', () => {
    const files = Store.get('files', []);
    const dupeIds = AI.findDuplicates(files);
    Store.set('files', files.map(f => ({ ...f, duplicate: dupeIds.includes(f.id) })));
    Toast.info('Rescan complete');
    loadDupesPanel();
  });
}

window.deleteDupePair = function(aId, bId) {
  const files = Store.get('files', []);
  Store.set('files', files.filter(f => f.id !== bId)); // keep aId
  trash.push(files.find(f => f.id === bId));
  Toast.success('Duplicate removed');
  loadDupesPanel();
};

/* ══════════════════════════════════════════════════════════
   ANALYTICS PANEL
   ══════════════════════════════════════════════════════════ */
function loadAnalyticsPanel() {
  const files = Store.get('files', []);
  if (!files.length) return;

  // Category breakdown
  const cats = {};
  files.forEach(f => { cats[f.category] = (cats[f.category]||0) + 1; });
  const total = files.length;
  const barsEl = document.getElementById('category-bars');
  if (barsEl) barsEl.innerHTML = Object.entries(cats)
    .sort((a,b) => b[1]-a[1])
    .map(([cat,cnt]) => `
      <div class="cat-bar-row">
        <div class="cat-bar-header"><span>${cat}</span><span class="text-secondary fw-600">${cnt} files</span></div>
        <div class="progress-track"><div class="progress-bar" style="width:${(cnt/total)*100}%;transition:width 1s ease"></div></div>
      </div>`).join('');

  // Donut chart (canvas)
  drawDonutChart('storage-chart', cats, 'storage-legend');

  // File type donut
  const types = {};
  files.forEach(f => { const t = f.type||'other'; types[t] = (types[t]||0) + 1; });
  drawDonutChart('types-chart', types, 'types-legend');

  // Storage used
  const usedGB = (files.reduce((s,f) => s + (f.size||0), 0) / 1e9).toFixed(2);
  setEl('chart-used', usedGB);

  // Timeline sparkline
  drawTimeline('timeline-chart');
}

function drawDonutChart(canvasId, data, legendId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const size = canvas.width;
  const cx = size/2, cy = size/2, r = size/2 - 10, innerR = r * 0.58;

  const colors = ['#3f637f','#6f5a5a','#5f5e5e','#8ba3b7','#a89090','#7d9dad','#b0a0a0','#5a7a92'];
  const entries = Object.entries(data);
  const total = entries.reduce((s,[,v]) => s+v, 0);
  if (!total) return;

  ctx.clearRect(0, 0, size, size);
  let angle = -Math.PI/2;

  entries.forEach(([key, val], i) => {
    const slice = (val/total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    // Gap
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r+2, angle, angle+slice);
    ctx.closePath();
    ctx.strokeStyle = '#f9f9f9';
    ctx.lineWidth = 2;
    ctx.stroke();

    angle += slice;
  });

  // Hollow center
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI*2);
  ctx.fillStyle = '#fff';
  ctx.fill();

  // Legend
  const legendEl = document.getElementById(legendId);
  if (legendEl) {
    legendEl.innerHTML = entries.map(([key,val], i) => `
      <div class="legend-item">
        <span class="legend-dot" style="background:${colors[i%colors.length]}"></span>
        <span>${key} (${Math.round(val/total*100)}%)</span>
      </div>`).join('');
  }
}

function drawTimeline(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const months = ['Oct','Nov','Dec','Jan','Feb','Mar'];
  const points = [0.8, 1.1, 1.4, 1.7, 2.1, 2.4];
  const maxV = Math.max(...points);
  const pad = 30;

  ctx.clearRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(173,179,180,.2)';
  ctx.lineWidth = 1;
  [0,.5,1].forEach(t => {
    const y = pad + (1-t) * (h - 2*pad);
    ctx.beginPath(); ctx.moveTo(pad, y); ctx.lineTo(w-pad, y); ctx.stroke();
  });

  // Area fill
  const stepX = (w - 2*pad) / (points.length - 1);
  ctx.beginPath();
  ctx.moveTo(pad, pad + (1 - points[0]/maxV) * (h - 2*pad));
  points.forEach((v, i) => ctx.lineTo(pad + i*stepX, pad + (1 - v/maxV) * (h - 2*pad)));
  ctx.lineTo(pad + (points.length-1)*stepX, h-pad);
  ctx.lineTo(pad, h-pad);
  ctx.closePath();
  ctx.fillStyle = 'rgba(63,99,127,.12)';
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.strokeStyle = '#3f637f';
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  points.forEach((v, i) => {
    const x = pad + i*stepX, y = pad + (1 - v/maxV) * (h - 2*pad);
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Dots & labels
  points.forEach((v, i) => {
    const x = pad + i*stepX, y = pad + (1 - v/maxV) * (h - 2*pad);
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI*2);
    ctx.fillStyle = '#3f637f'; ctx.fill();
    ctx.fillStyle = 'rgba(90,96,97,.7)';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(months[i], x, h-6);
  });
}

/* ══════════════════════════════════════════════════════════
   STARRED PANEL
   ══════════════════════════════════════════════════════════ */
function loadStarredPanel() {
  const files   = Store.get('files', []).filter(f => f.starred);
  const grid    = document.getElementById('starred-grid');
  const emptyEl = document.getElementById('starred-empty');
  if (!grid) return;
  if (!files.length) { grid.innerHTML=''; emptyEl?.classList.remove('hidden'); return; }
  emptyEl?.classList.add('hidden');
  grid.innerHTML = files.map(f => buildFileCard(f)).join('');
}

/* ══════════════════════════════════════════════════════════
   TRASH PANEL
   ══════════════════════════════════════════════════════════ */
function loadTrashPanel() {
  const listEl  = document.getElementById('trash-list');
  const emptyEl = document.getElementById('trash-empty');
  if (!listEl) return;
  const trashItems = Store.get('trash', []);

  if (!trashItems.length) {
    listEl.innerHTML = '';
    emptyEl?.classList.remove('hidden');
    return;
  }
  emptyEl?.classList.add('hidden');
  listEl.innerHTML = trashItems.map(f => `
    <div class="activity-item" style="background:var(--s-lowest);border-radius:var(--r-md);margin-bottom:var(--sp-2);padding:var(--sp-4)">
      <span style="font-size:1.5rem">${FileUtils.icon(f.type)}</span>
      <div style="flex:1"><p class="fw-500">${f.name}</p><p class="label-sm text-muted">${FileUtils.formatSize(f.size)} · Deleted recently</p></div>
      <button class="btn btn-ghost btn-sm" onclick="restoreFile('${f.id}')">↩ Restore</button>
      <button class="btn btn-danger btn-sm" onclick="permanentDelete('${f.id}')">🗑 Purge</button>
    </div>`).join('');

  document.getElementById('btn-empty-trash')?.addEventListener('click', () => {
    showConfirm('Empty Trash?', 'All files in trash will be permanently deleted.', () => {
      Store.set('trash', []);
      loadTrashPanel();
      Toast.success('Trash emptied');
    });
  });
}

window.restoreFile = function(id) {
  const trashItems = Store.get('trash', []);
  const file = trashItems.find(f => f.id === id);
  if (!file) return;
  Store.set('trash', trashItems.filter(f => f.id !== id));
  Store.push('files', file);
  Toast.success(`${file.name} restored`);
  loadTrashPanel();
};

window.permanentDelete = function(id) {
  Store.set('trash', Store.get('trash', []).filter(f => f.id !== id));
  Toast.info('File permanently deleted');
  loadTrashPanel();
};

/* ══════════════════════════════════════════════════════════
   SETTINGS PANEL
   ══════════════════════════════════════════════════════════ */
function loadSettings(user) {
  setInputVal('set-name',  user.name  || '');
  setInputVal('set-email', user.email || '');
  setEl('settings-name-display', user.name || '');
  setEl('settings-plan-display', (user.plan || 'Free') + ' Plan');
  setEl('settings-av', (user.name||'U').split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase());
}

window.saveProfile = function() {
  const name  = document.getElementById('set-name')?.value.trim();
  const email = document.getElementById('set-email')?.value.trim();
  const user  = Store.get('user', {});
  Store.set('user', { ...user, name, email });
  setEl('settings-name-display', name);
  Toast.success('Profile saved!');
};

window.savePreferences = function() {
  const prefs = {
    auto_classify: document.getElementById('pref-auto-classify')?.checked,
    dupes: document.getElementById('pref-dupes')?.checked,
    confidence: document.getElementById('pref-confidence')?.value
  };
  Store.set('prefs', prefs);
  Toast.success('Preferences saved!');
};

function listenConfidenceSlider() {
  const slider = document.getElementById('pref-confidence');
  const valEl  = document.getElementById('conf-val');
  slider?.addEventListener('input', () => { if(valEl) valEl.textContent = slider.value + '%'; });
}

window.confirmAction = function(action) {
  if (action === 'clear-files') {
    showConfirm('Clear All Files?', 'This will permanently delete ALL files from your account (demo only).', () => {
      Store.set('files', []); Store.set('activity', []);
      Toast.success('All files cleared');
      loadOverview();
    });
  }
  if (action === 'reset-demo') {
    showConfirm('Reset Demo Data?', 'This will restore the original sample files.', () => {
      Store.del('seeded'); Store.set('trash', []);
      Store.seed();
      Toast.success('Demo data restored!');
      loadOverview();
    });
  }
};

/* ══════════════════════════════════════════════════════════
   FILE ACTIONS
   ══════════════════════════════════════════════════════════ */
window.openPreview = function(id) {
  const files = Store.get('files', []);
  const f = files.find(x => x.id === id);
  if (!f) return;
  currentPreviewFile = f;

  setEl('preview-filename', f.name);
  setEl('preview-meta', `${FileUtils.formatSize(f.size)} · ${f.category} · ${FileUtils.formatDate(f.uploaded)}`);

  const content = document.getElementById('preview-content');
  if (content) {
    content.innerHTML = '';
    content.className = 'preview-content';
    if (['jpg','jpeg','png','gif','svg','webp'].includes(f.type)) {
      content.innerHTML = `<span style="font-size:5rem">${FileUtils.icon(f.type)}</span><p style="margin-top:16px;color:var(--on-s-var);font-size:.875rem">Image preview not available in demo</p>`;
    } else {
      content.innerHTML = `<span style="font-size:5rem">${FileUtils.icon(f.type)}</span>`;
    }
    content.classList.add('has-content');
    content.style.flexDirection = 'column';
    content.style.gap = '8px';

    // Metadata below icon
    const meta = document.createElement('div');
    meta.style.cssText = 'margin-top:16px;width:100%;text-align:left';
    meta.innerHTML = `
      <p class="label-sm text-muted">AI Classification</p>
      <div class="flex gap-2" style="margin-top:6px;flex-wrap:wrap">
        <span class="chip chip-secondary">${f.category}</span>
        <span class="chip chip-tertiary">Confidence: ${Math.round(f.ai_score*100)}%</span>
        ${f.duplicate ? '<span class="chip chip-error">⚠ Duplicate</span>' : ''}
        ${f.starred   ? '<span class="chip chip-warning">⭐ Starred</span>'   : ''}
        ${(f.tags||[]).map(t => `<span class="chip chip-surface">${t}</span>`).join('')}
      </div>`;
    content.appendChild(meta);
  }

  const starBtn = document.getElementById('preview-star');
  if (starBtn) starBtn.textContent = f.starred ? '★ Unstar' : '☆ Star';

  Modal.open('preview-modal');
};

document.getElementById('preview-star')?.addEventListener('click', () => {
  if (!currentPreviewFile) return;
  toggleStar(currentPreviewFile.id);
  currentPreviewFile.starred = !currentPreviewFile.starred;
  document.getElementById('preview-star').textContent = currentPreviewFile.starred ? '★ Unstar' : '☆ Star';
});

document.getElementById('preview-download')?.addEventListener('click', () => {
  if (!currentPreviewFile) return;
  Toast.info(`Downloading ${currentPreviewFile.name}… (demo mode)`);
});

document.getElementById('preview-delete')?.addEventListener('click', () => {
  if (!currentPreviewFile) return;
  Modal.close('preview-modal');
  deleteFile(currentPreviewFile.id);
});

window.toggleStar = function(id) {
  const files = Store.get('files', []);
  Store.set('files', files.map(f => f.id === id ? {...f, starred: !f.starred} : f));
  const f = files.find(x => x.id === id);
  Toast.info(f?.starred ? 'Unstarred' : 'Starred ⭐');
  renderFiles();
};

window.deleteFile = function(id) {
  const files = Store.get('files', []);
  const f = files.find(x => x.id === id);
  if (!f) return;
  showConfirm('Delete File?', `"${f.name}" will be moved to trash.`, () => {
    Store.set('files', files.filter(x => x.id !== id));
    Store.push('trash', { ...f, deleted: new Date().toISOString() });
    Toast.success('File moved to trash');
    loadOverview();
    renderFiles();
  });
};

/* ══════════════════════════════════════════════════════════
   CONFIRM MODAL helper
   ══════════════════════════════════════════════════════════ */
function showConfirm(title, body, onOk) {
  setEl('confirm-title', title);
  setEl('confirm-body', body);
  pendingAction = onOk;
  Modal.open('confirm-modal');
}
document.getElementById('confirm-ok')?.addEventListener('click', () => {
  pendingAction?.();
  pendingAction = null;
  Modal.close('confirm-modal');
});

/* ══════════════════════════════════════════════════════════
   TOPBAR BUTTONS
   ══════════════════════════════════════════════════════════ */
function bindTopbarBtns() {
  document.getElementById('btn-ai-scan')?.addEventListener('click', () => switchPanel('ai-scan'));
  document.getElementById('btn-upload-top')?.addEventListener('click', () => switchPanel('upload'));
}

/* ── Tiny helpers ────────────────────────────────────────── */
function setEl(id, text)      { const el = document.getElementById(id); if (el) el.textContent = text; }
function setInputVal(id, val) { const el = document.getElementById(id); if (el) el.value = val; }
