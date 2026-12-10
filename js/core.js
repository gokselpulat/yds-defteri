/* YDS Defteri — çekirdek: durum, kayıt, senkron, yardımcılar */
(function () {
  'use strict';

  const KEY = 'yds.defter.v1';
  const DAY = 86400000;

  const App = window.App = {
    db: null,
    storageOk: true,
    cloud: { busy: false, lastSync: 0, status: 'off', error: '' },
    view: 'today',
    wordPage: 60,
    wordQuery: '',
    wordFilter: 'all',
    wordCat: 'all',
    session: null,
    topicId: null,
    topicTab: 'konu',
  };

  /* ---------------- utilities ---------------- */
  const $ = App.$ = (sel, root) => (root || document).querySelector(sel);
  const $$ = App.$$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  App.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  };

  const trMap = { 'ı': 'i', 'İ': 'i', 'ş': 's', 'Ş': 's', 'ğ': 'g', 'Ğ': 'g', 'ü': 'u', 'Ü': 'u', 'ö': 'o', 'Ö': 'o', 'ç': 'c', 'Ç': 'c', 'â': 'a', 'î': 'i', 'û': 'u' };
  App.norm = function (s) {
    return String(s || '').toLocaleLowerCase('tr')
      .replace(/[ışğüöçâîûİŞĞÜÖÇ]/g, c => trMap[c] || c)
      .replace(/[.,;:!?"'’()\[\]\/\\-]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  };

  App.uid = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  App.dayKey = (d) => {
    const x = d ? new Date(d) : new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  };
  App.today = () => App.dayKey();
  App.yesterday = () => App.dayKey(Date.now() - DAY);
  App.now = () => Date.now();

  App.fmtDue = function (ts) {
    if (!ts) return 'yeni';
    const diff = ts - Date.now();
    if (diff <= 0) return 'şimdi';
    const h = Math.round(diff / 3600000);
    if (h < 24) return h + ' sa';
    const d = Math.round(diff / DAY);
    if (d < 30) return d + ' gün';
    return Math.round(d / 30) + ' ay';
  };

  /* ---------------- storage ---------------- */
  function freshDB() {
    return {
      v: 1,
      words: [],
      srs: {},
      questions: [],
      qstat: {},
      log: {},
      meta: {
        dailyGoal: 15, newPerDay: 20, mode: 'mix', sound: true,
        streak: 0, best: 0, lastDay: '', ts: 1,
        cloudUrl: '', room: '', autoSync: true, theme: 'auto'
      }
    };
  }

  let mem = null;

  App.load = function () {
    let raw = null;
    try {
      raw = localStorage.getItem(KEY);
      localStorage.setItem(KEY + '.t', '1');
      localStorage.removeItem(KEY + '.t');
    } catch (e) {
      App.storageOk = false;
    }
    let db = null;
    if (raw) { try { db = JSON.parse(raw); } catch (e) { db = null; } }
    if (!db) db = mem || freshDB();

    // eksik alanları tamamla
    const f = freshDB();
    for (const k in f) if (!(k in db)) db[k] = f[k];
    db.meta = Object.assign({}, f.meta, db.meta || {});

    if (!db.seeded) {
      const existing = new Set(db.words.map(w => (w.w || '').toLowerCase()));
      (window.SEED_WORDS || []).forEach(s => {
        if (!existing.has((s.w || '').toLowerCase())) db.words.push(Object.assign({}, s));
      });
      db.seeded = true;
    }

    if (!db.qSeeded) {
      const have = new Set(db.questions.map(q => q.id));
      (window.YDS_TOPICS || []).forEach(t => (t.questions || []).forEach(q => {
        if (!have.has(q.id)) db.questions.push(Object.assign({ ts: 1 }, q, { topicId: t.id, demo: true }));
      }));
      db.qSeeded = true;
    }
    App.db = db;
    App.save(true);
    return db;
  };

  let saveTimer = null;
  App.save = function (immediate) {
    mem = App.db;
    const doIt = () => {
      try { localStorage.setItem(KEY, JSON.stringify(App.db)); }
      catch (e) { App.storageOk = false; }
      if (App.db.meta.autoSync && App.db.meta.cloudUrl) scheduleSync(4000);
    };
    if (immediate) { clearTimeout(saveTimer); doIt(); return; }
    clearTimeout(saveTimer);
    saveTimer = setTimeout(doIt, 350);
  };

  App.touch = function (obj) { obj.ts = Date.now(); return obj; };

  /* ---------------- SRS ---------------- */
  const BASE = [null, 5 * 60000, DAY, 3 * DAY, 7 * DAY, 21 * DAY];
  const LABELS = [null, 'Çok zor', 'Zor', 'Orta', 'Kolay', 'Çok kolay'];

  App.rateLabel = (n) => LABELS[n];
  App.srsOf = function (id) {
    return App.db.srs[id] || (App.db.srs[id] = { st: 0, due: 0, reps: 0, lapses: 0, ts: 1 });
  };
  App.rate = function (id, star) {
    const now = Date.now();
    const s = App.srsOf(id);
    if (star <= 2) { s.lapses = (s.lapses || 0) + 1; s.reps = 0; }
    else { s.reps = (s.reps || 0) + 1; if (!s.lapses) s.lapses = 0; }
    let mult = 1;
    if (star >= 3) mult = Math.min(2.4, 1 + 0.35 * Math.max(0, s.reps - 1));
    s.st = star;
    s.due = now + Math.round(BASE[star] * mult);
    s.last = now;
    s.ts = now;
    App.save();
    return s;
  };
  App.isDue = (id) => {
    const s = App.db.srs[id];
    return !!(s && s.st && s.due <= Date.now());
  };
  App.isNew = (id) => !App.db.srs[id] || !App.db.srs[id].st;

  App.counts = function () {
    const db = App.db;
    let due = 0, fresh = 0, hard = 0, learned = 0;
    const seen = new Set();
    db.words.forEach(w => {
      seen.add(w.id);
      const s = db.srs[w.id];
      if (!s || !s.st) { fresh++; return; }
      if (s.due <= Date.now()) due++;
      if (s.st <= 2) hard++;
      if (s.st >= 4) learned++;
    });
    return { total: db.words.length, due, fresh, hard, learned };
  };

  /* ---------------- günlük hedef / seri ---------------- */
  App.logToday = () => (App.db.log[App.today()] || { words: 0, correct: 0, wrong: 0 });

  App.logStudy = function (kind, ok) {
    const d = App.today();
    const l = App.db.log[d] || (App.db.log[d] = { words: 0, correct: 0, wrong: 0 });
    if (kind === 'word') l.words++;
    if (kind === 'correct') l.correct++;
    if (kind === 'wrong') l.wrong++;
    const m = App.db.meta;
    if (m.lastDay !== d) {
      m.streak = (m.lastDay === App.yesterday() || m.lastDay === App.today()) ? (m.streak || 0) + 1 : 1;
      m.lastDay = d;
      m.best = Math.max(m.best || 0, m.streak);
    }
    m.ts = Date.now();
    App.save();
  };

  /* ---------------- toast & modal ---------------- */
  let toastTimer;
  App.toast = function (msg) {
    let t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  };

  App.modal = function (html, opts) {
    App.closeModal();
    const back = document.createElement('div');
    back.className = 'modal-backdrop';
    back.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    back.addEventListener('click', e => { if (e.target === back) App.closeModal(); });
    document.body.appendChild(back);
    document.body.style.overflow = 'hidden';
    const closer = back.querySelector('[data-close]');
    if (closer) closer.addEventListener('click', App.closeModal);
    if (opts && opts.after) opts.after(back.querySelector('.modal'));
    return back.querySelector('.modal');
  };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('.modal-backdrop')) App.closeModal(); });

  App.closeModal = function () {
    const b = $('.modal-backdrop');
    if (b) b.remove();
    document.body.style.overflow = '';
  };

  /* ---------------- dosya ---------------- */
  App.download = function (name, text) {
    const blob = new Blob([text], { type: 'application/json;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };

  App.exportData = function () {
    const payload = Object.assign({}, App.db, { exportedAt: new Date().toISOString() });
    return JSON.stringify(payload);
  };

  /* ---------------- birleştirme (çok cihaz) ---------------- */
  function mergeById(a, b, tsField) {
    const map = new Map();
    (a || []).forEach(x => map.set(x.id, x));
    (b || []).forEach(x => {
      const cur = map.get(x.id);
      if (!cur) { map.set(x.id, x); return; }
      if ((x[tsField] || 0) >= (cur[tsField] || 0)) map.set(x.id, x);
    });
    return Array.from(map.values());
  }
  function mergeMap(a, b) {
    const out = Object.assign({}, a || {});
    Object.keys(b || {}).forEach(k => {
      const x = b[k], c = out[k];
      if (!c) { out[k] = x; return; }
      if ((x.ts || 0) >= (c.ts || 0)) out[k] = x;
      else if (typeof c === 'object' && typeof x === 'object') {
        // sayaçları kaybetmemek için birleştir
        out[k] = Object.assign({}, c, x, {
          correct: Math.max(c.correct || 0, x.correct || 0),
          wrong: Math.max(c.wrong || 0, x.wrong || 0),
          ts: Math.max(c.ts || 0, x.ts || 0)
        });
      }
    });
    return out;
  }

  App.merge = function (local, remote) {
    if (!remote || !remote.words) return local;
    const out = Object.assign({}, local);
    out.words = mergeById(local.words, remote.words, 'ts');
    out.questions = mergeById(local.questions, remote.questions, 'ts');
    out.srs = mergeMap(local.srs, remote.srs);
    out.qstat = mergeMap(local.qstat, remote.qstat);
    const log = Object.assign({}, local.log || {});
    Object.keys(remote.log || {}).forEach(d => {
      const a = log[d] || { words: 0, correct: 0, wrong: 0 }, b = remote.log[d];
      log[d] = {
        words: Math.max(a.words || 0, b.words || 0),
        correct: Math.max(a.correct || 0, b.correct || 0),
        wrong: Math.max(a.wrong || 0, b.wrong || 0)
      };
    });
    out.log = log;
    const lm = local.meta || {}, rm = remote.meta || {};
    const meta = Object.assign({}, lm, rm);
    meta.cloudUrl = lm.cloudUrl || rm.cloudUrl;
    meta.room = lm.room || rm.room;
    meta.streak = Math.max(lm.streak || 0, rm.streak || 0);
    meta.best = Math.max(lm.best || 0, rm.best || 0);
    meta.lastDay = lm.lastDay > rm.lastDay ? lm.lastDay : rm.lastDay;
    meta.ts = Date.now();
    out.meta = meta;
    out.seeded = true;
    return out;
  };

  /* ---------------- bulut senkron (Firebase Realtime DB REST) ---------------- */
  function cloudURL() {
    const m = App.db.meta;
    if (!m.cloudUrl) return '';
    const base = m.cloudUrl.trim().replace(/\/+$/, '');
    const room = (m.room || 'oda').replace(/[^a-zA-Z0-9_-]/g, '') || 'oda';
    return base + '/yds/' + room + '.json';
  }
  App.cloudURL = cloudURL;

  App.pull = async function () {
    const url = cloudURL();
    if (!url) throw new Error('Bulut adresi yok');
    const r = await fetch(url, { method: 'GET', cache: 'no-store' });
    if (!r.ok) throw new Error('Sunucu ' + r.status);
    const txt = await r.text();
    if (!txt) return null;
    try { return JSON.parse(txt); } catch (e) { return null; }
  };

  App.push = async function (data) {
    const url = cloudURL();
    if (!url) throw new Error('Bulut adresi yok');
    const body = JSON.stringify(data || App.db);
    const r = await fetch(url, { method: 'PUT', body, headers: { 'Content-Type': 'application/json' } });
    if (!r.ok) throw new Error('Sunucu ' + r.status + ' (kuralları kontrol et)');
    return true;
  };

  App.syncNow = async function (silent) {
    if (!App.db.meta.cloudUrl) {
      if (!silent) App.toast('Önce bulut adresini gir');
      return false;
    }
    if (App.cloud.busy) return false;
    App.cloud.busy = true; App.cloud.status = 'busy'; renderSyncChip();
    try {
      const remote = await App.pull();
      let merged = App.db;
      if (remote && remote.words) merged = App.merge(App.db, remote);
      // yerel hâlâ daha yeniyse birleşik hâli yaz
      App.db = merged;
      App.save(true);
      await App.push(merged);
      App.cloud.status = 'ok'; App.cloud.lastSync = Date.now(); App.cloud.error = '';
      if (!silent) App.toast('Senkron tamam');
      return true;
    } catch (e) {
      App.cloud.status = 'err'; App.cloud.error = e.message || 'hata';
      if (!silent) App.toast('Senkron hatası: ' + App.cloud.error);
      return false;
    } finally {
      App.cloud.busy = false;
      renderSyncChip();
      if (App.view === 'settings' && typeof App.renderSettings === 'function') App.renderSettings();
    }
  };

  let syncTimer = null;
  function scheduleSync(delay) {
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => { if (navigator.onLine !== false) App.syncNow(true); }, delay || 4000);
  }
  App.scheduleSync = scheduleSync;

  function renderSyncChip() {
    const c = $('#syncChip');
    if (!c) return;
    if (!App.db.meta.cloudUrl) { c.className = 'chip off'; c.textContent = 'yerel'; return; }
    if (App.cloud.status === 'busy') { c.className = 'chip'; c.textContent = 'senkron…'; return; }
    if (App.cloud.status === 'err') { c.className = 'chip off'; c.textContent = 'senkron yok'; c.title = App.cloud.error; return; }
    if (App.cloud.status === 'ok') { c.className = 'chip live'; c.textContent = 'bulut açık'; return; }
    c.className = 'chip off'; c.textContent = 'bulut?';
  }
  App.renderSyncChip = renderSyncChip;

  App.renderTop = function () {
    const s = $('#streakChip');
    if (s) s.textContent = 'seri ' + (App.db.meta.streak || 0);
    renderSyncChip();
  };

  /* ---------------- tema ---------------- */
  App.applyTheme = function () {
    const pref = App.db.meta.theme || 'auto';
    let t = pref;
    if (pref === 'auto') t = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = t === 'dark' ? '#131110' : '#f4efe4';
  };
  App.setTheme = function (v) { App.db.meta.theme = v; App.save(); App.applyTheme(); };

  /* ---------------- benzerlik ---------------- */
  App.tokens = s => String(s || '').split(/[,;\/]/).map(x => App.norm(x)).filter(Boolean);

  App.matchField = function (user, correct) {
    const u = App.norm(user);
    if (!u) return { hit: 0, total: 0, ratio: 0 };
    const ans = App.norm(correct);
    const uToks = App.tokens(user);
    if (!uToks.length) return { hit: 0, total: 0, ratio: 0 };
    let hit = 0;
    uToks.forEach(t => {
      const clean = t.replace(/\(.*?\)/g, '').trim();
      if (!clean) return;
      const stem = clean.length > 5 ? clean.slice(0, Math.max(4, clean.length - 2)) : clean;
      if (ans.includes(clean) || (clean.length > 3 && ans.includes(stem))) hit++;
    });
    return { hit, total: uToks.length, ratio: hit / uToks.length };
  };

  App.hintFor = function (text, level) {
    return String(text || '').split(',').map(part => {
      const p = part.trim();
      if (!p) return '';
      if (level <= 1) return p[0] + '·'.repeat(Math.min(12, Math.max(2, p.length - 1)));
      if (level === 2) return p.slice(0, Math.max(2, Math.ceil(p.length / 3))) + '…';
      return p;
    }).filter(Boolean).join(', ');
  };

  /* ---------------- soru istatistiği ---------------- */
  App.qstatOf = function (id) {
    return App.db.qstat[id] || (App.db.qstat[id] = { seen: 0, correct: 0, wrong: 0, ts: 1 });
  };
})();
