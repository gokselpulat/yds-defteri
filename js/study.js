/* Çalışma: İngilizce → Türkçe anlam, cevap sonrası anlam/zıt/konsept + yıldız */
(function () {
  'use strict';
  const A = window.App;
  const $ = A.$, esc = A.esc;

  A.studySetup = { count: 20, filter: 'mix' };

  A.speak = function (text) {
    if (!('speechSynthesis' in window) || !A.db.meta.sound) return;
    try {
      const u = new SpeechSynthesisUtterance(String(text).replace(/\(.*?\)/g, ''));
      u.lang = 'en-US'; u.rate = .92;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) { /* yok say */ }
  };

  A.buildQueue = function (count, filter) {
    const words = A.activeWords();
    const due = words.filter(w => A.isDue(w.id)).sort((a, b) => (A.db.srs[a.id].due || 0) - (A.db.srs[b.id].due || 0));
    const fresh = words.filter(w => A.isNew(w.id));
    const hard = words.filter(w => { const s = A.db.srs[w.id]; return s && s.st && s.st <= 2; });
    const sh = a => {
      const x = a.slice();
      for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; }
      return x;
    };
    let q;
    if (filter === 'due') q = sh(due);
    else if (filter === 'new') q = sh(fresh);
    else if (filter === 'hard') q = sh(hard.concat(due.filter(w => !hard.includes(w))));
    else {
      // her turda hem tekrar hem yeni kartlardan rastgele başla
      const d = sh(due), f = sh(fresh);
      const take = (count && count !== 'all') ? Math.min(count, d.length + f.length) : d.length + f.length;
      const dN = d.length >= take ? take : Math.max(0, Math.min(d.length, Math.round(take * 0.6)));
      q = sh(d.slice(0, dN).concat(f.slice(0, Math.max(0, take - dN))));
    }
    if (count && count !== 'all') q = q.slice(0, count);
    return q.map(w => w.id);
  };

  A.startSession = function (opts) {
    const o = Object.assign({}, A.studySetup, opts || {});
    const ids = A.buildQueue(o.count, o.filter);
    if (!ids.length) { A.toast('Bu filtrede çalışılacak kart yok'); return; }
    A.beginSession(ids);
  };

  A.startSessionWith = function (ids) { A.beginSession(ids.slice()); };

  A.beginSession = function (ids) {
    A.session = { ids: ids, i: 0, checked: false, hint: 0, ok: 0, total: 0, started: Date.now(), results: [] };
    A.showView('study');
    A.renderStudy();
  };

  A.renderStudy = function () {
    const view = $('#view-study');
    if (!A.session) { view.innerHTML = setupHTML(); bindSetup(); return; }
    if (A.session.i >= A.session.ids.length) { view.innerHTML = doneHTML(); bindDone(); return; }

    const s = A.session;
    const id = s.ids[s.i];
    const w = A.db.words.find(x => x.id === id);
    if (!w) { s.i++; A.renderStudy(); return; }

    const pct = Math.round((s.i / s.ids.length) * 100);

    view.innerHTML =
      '<div class="study-top">' +
        '<button class="btn ghost sm" id="quitBtn">← Bitir</button>' +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        '<span class="tiny muted">' + (s.i + 1) + '/' + s.ids.length + '</span>' +
      '</div>' +
      '<div class="word-card card">' +
        '<div class="cat"><span class="badge">' + esc(w.kat || 'kelime') + '</span></div>' +
        '<div class="big">' + esc(w.w) + '</div>' +
        '<div class="q-dir">İngilizce → Türkçe · anlamını yaz</div>' +
        '<div style="margin-top:6px"><button class="speak" id="speakBtn" aria-label="Oku">' + icoSound() + '</button></div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="answer-line"><label>Anlamı</label>' +
          '<input id="in_meaning" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Türkçe anlamını yaz…"></div>' +
        '<div class="hint-box" id="hintBox">' + (s.hint ? hintHTML(w, s.hint) : '') + '</div>' +
        '<div class="btn-row" style="margin-top:14px">' +
          '<button class="btn ghost" id="hintBtn">' + icoBulb() + ' İpucu' + (s.hint ? ' (' + s.hint + '/2)' : '') + '</button>' +
          '<button class="btn" id="checkBtn">Kontrol et</button>' +
        '</div>' +
        '<div id="fbSlot"></div>' +
      '</div>';

    $('#quitBtn').addEventListener('click', () => { A.session = null; A.renderStudy(); A.renderToday(); });
    $('#speakBtn').addEventListener('click', () => A.speak(w.w));
    $('#hintBtn').addEventListener('click', () => {
      s.hint = Math.min(2, (s.hint || 0) + 1);
      const box = $('#hintBox'); if (box) box.innerHTML = hintHTML(w, s.hint);
      const hb = $('#hintBtn'); if (hb) hb.innerHTML = icoBulb() + ' İpucu (' + s.hint + '/2)';
      A.toast(s.hint >= 2 ? 'Anlamın ilk kısmı açıldı' : 'İlk harfler gösterildi');
    });
    $('#checkBtn').addEventListener('click', () => checkCard(w));
    $('#in_meaning').addEventListener('keydown', e => { if (e.key === 'Enter') checkCard(w); });

    const inp = $('#in_meaning'); if (inp) inp.focus({ preventScroll: true });
  };

  function hintHTML(w, level) {
    return '<div class="hint-head">İpucu ' + level + '/2</div>' +
      '<div class="hint-line"><span>Anlam</span><em>' + esc(A.hintFor(w.anlam || '', level)) + '</em></div>' +
      '<div class="hint-note">İpucu kullanınca yıldızı biraz düşük ver — kelime daha sık karşına çıksın.</div>';
  }

  function checkCard(w) {
    const s = A.session;
    if (s.checked) return;
    s.checked = true;
    const view = $('#view-study');
    const val = ($('#in_meaning').value || '').trim();
    const m = A.matchField(val, w.anlam);
    const ok = val && m.total && m.ratio >= 0.34;
    const line = $('#in_meaning').closest('.answer-line');
    if (line) line.classList.add(ok ? 'ok' : 'no');
    s.total++; if (ok) s.ok++;

    const slot = $('#fbSlot');
    slot.innerHTML =
      '<div class="reveal">' +
        '<div class="result-line ' + (ok ? '' : 'part') + '"><span class="dot"></span>' +
          (ok ? 'Doğru — aynen devam' : 'Cevabı bir kez oku, sonra yıldız ver') + '</div>' +
        '<dl class="kv">' +
          '<dt>Anlam</dt><dd>' + esc(w.anlam || '—') + '</dd>' +
          '<dt>Zıt anlam</dt><dd>' + esc(w.zit || '—') + '</dd>' +
          '<dt>Eş anlam</dt><dd>' + esc(w.es || '—') + '</dd>' +
          '<dt>Konsept</dt><dd>' + esc(w.kat || '—') + '</dd>' +
        '</dl>' +
        (w.cumle ? '<div class="example-sent" style="margin:12px 0">' + A.highlight(w.cumle, w.w) + '</div>' : '') +
        memHTML(w) +
        '<div class="eyebrow" style="margin-bottom:8px">Bu kelime ne kadar zordu?</div>' +
        '<div class="stars" id="stars">' + [1, 2, 3, 4, 5].map(n =>
          '<button class="star' + (n === (ok ? 4 : 2) ? ' sel' : '') + '" data-n="' + n + '"><b>' + n + '</b><span>' + A.rateLabel(n) + '</span></button>').join('') +
        '</div>' +
        '<div class="tiny muted" style="margin-top:10px">1 = bu oturumda tekrar · 3 = 3 gün sonra · 5 = 3 hafta sonra</div>' +
      '</div>';

    $('#checkBtn').disabled = true;
    $('#checkBtn').textContent = 'Aşağıdan yıldız ver ↓';
    $('#in_meaning').disabled = true;
    A.$$('#stars .star').forEach(b => b.addEventListener('click', () => rateAndNext(w, +b.dataset.n)));
    slot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function memHTML(w) {
    const all = window.YDS_HINTS || {};
    const lines = all[String(w.w || '').toLowerCase().trim()] || [];
    const body = lines.length ? lines.map(l => '<li>' + esc(l) + '</li>').join('')
      : '<li>Kelimeyi yüksek sesle 3 kez söyle, her seferinde anlamını içinden geçir.</li>';
    return '<div class="mem-box">' +
        '<div class="mem-head">Nasıl aklımda tutarım?</div>' +
        '<ul class="mem-list">' + body + '</ul>' +
        '<div class="mem-note">Kök + karşıt çift + kalıp: üçünü bir arada kurunca kelime tek kanaldan değil üç kanaldan bağlanıyor. Yıldızı buna göre ver.</div>' +
      '</div>';
  }

  function rateAndNext(w, n) {
    const s = A.session;
    A.rate(w.id, n);
    A.logStudy('word');
    s.results.push({ id: w.id, star: n });
    s.checked = false; s.hint = 0; s.i++;
    A.renderStudy();
    if (n <= 2) A.toast('Not edildi — sık tekrar edeceğiz');
  }

  function setupHTML() {
    const c = A.counts();
    const st = A.studySetup;
    return '<div class="section-head" style="margin-top:0"><div><h1>Çalış</h1>' +
        '<div class="tiny muted">' + c.due + ' tekrar · ' + c.fresh + ' yeni kart hazır</div></div></div>' +
      '<div class="card">' +
        '<div class="study-mode-note"><span class="badge">İngilizce → Türkçe</span>' +
          '<p>Kartta kelimeyi görürsün, Türkçe anlamını yazarsın. Kontrol ettikten sonra anlamı, zıt anlamı, konsepti ve o kelimeye özel hafıza ipucunu görür, 1–5 yıldız verirsin. Her tur rastgele bir kelimeden başlar.</p></div>' +
        '<span class="eyebrow">Kaç kart</span>' +
        '<div class="segmented" id="countSeg" style="margin:8px 0 18px">' +
          seg(10, '10', st.count) + seg(20, '20', st.count) + seg(30, '30', st.count) + seg('all', 'Hepsi', st.count) +
        '</div>' +
        '<span class="eyebrow">Hangi kartlar</span>' +
        '<div class="segmented" id="filterSeg" style="margin:8px 0 18px">' +
          seg('mix', 'Tekrar + yeni', st.filter) + seg('due', 'Sadece tekrar', st.filter) + seg('new', 'Sadece yeni', st.filter) + seg('hard', 'Zorlandıklarım', st.filter) +
        '</div>' +
        '<button class="btn wide" id="startBtn" style="margin-top:4px">Başla</button>' +
      '</div>' +
      '<div class="callout tip"><span class="eyebrow">Yıldız mantığı</span>1–2 yıldız verdiğin kelime sık, 4–5 yıldız verdiğin seyrek karşına çıkar. Yani kendi aralıklı tekrar sistemini kurmuş oluyorsun.</div>';
  }

  function seg(v, label, cur) { return '<button data-v="' + v + '" class="' + (cur === v ? 'on' : '') + '">' + label + '</button>'; }

  function bindSetup() {
    A.$$('#countSeg button').forEach(b => b.addEventListener('click', () => {
      const v = b.dataset.v; A.studySetup.count = v === 'all' ? 'all' : +v; A.renderStudy();
    }));
    A.$$('#filterSeg button').forEach(b => b.addEventListener('click', () => { A.studySetup.filter = b.dataset.v; A.renderStudy(); }));
    $('#startBtn').addEventListener('click', () => A.startSession());
  }

  function doneHTML() {
    const s = A.session || { ids: [], ok: 0, total: 0, started: Date.now() };
    const mins = Math.max(1, Math.round((Date.now() - s.started) / 60000));
    const pct = s.total ? Math.round((s.ok / s.total) * 100) : 0;
    return '<div class="card" style="text-align:center;padding:32px 20px">' +
        '<div class="eyebrow">Tur bitti</div>' +
        '<h1 style="margin:6px 0 4px">' + s.ids.length + ' kart · ' + mins + ' dakika</h1>' +
        '<div class="muted" style="font-size:var(--text-sm)">Anlam doğruluğu %' + pct + '</div>' +
      '</div>' +
      '<div class="stats" style="margin-bottom:16px">' +
        '<div class="stat"><b>' + (A.logToday().words) + '</b><span>bugünkü kelime</span></div>' +
        '<div class="stat"><b>' + A.db.meta.streak + '</b><span>günlük seri</span></div>' +
        '<div class="stat"><b>' + A.counts().due + '</b><span>tekrar bekleyen</span></div>' +
      '</div>' +
      '<div class="btn-row">' +
        '<button class="btn" id="againBtn">Yeni tur</button>' +
        '<button class="btn ghost" id="homeBtn">Bugüne dön</button>' +
        '<button class="btn ghost" id="topicsBtn">Konulara geç</button>' +
      '</div>';
  }

  function bindDone() {
    $('#againBtn').addEventListener('click', () => { A.session = null; A.renderStudy(); });
    $('#homeBtn').addEventListener('click', () => { A.session = null; A.showView('today'); });
    $('#topicsBtn').addEventListener('click', () => { A.session = null; A.showView('topics'); });
  }

  function icoSound() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>'; }
  function icoBulb() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11Z"/></svg>'; }
})();
