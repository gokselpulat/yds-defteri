/* Kelimeler: kart modu (tek kart, rastgele geçiş), liste, arama, ekleme, düzenleme */
(function () {
  'use strict';
  const A = window.App;
  const $ = A.$, esc = A.esc;

  A.wordMode = A.wordMode || 'card';
  A.cardId = A.cardId || null;

  A.activeWords = function () { return A.db.words.filter(w => !w.del); };

  A.categories = function () {
    const set = new Map();
    A.activeWords().forEach(w => {
      if (!w.kat) return;
      set.set(w.kat, (set.get(w.kat) || 0) + 1);
    });
    return Array.from(set.entries()).sort((a, b) => b[1] - a[1]);
  };

  A.wordList = function () {
    const q = A.norm(A.wordQuery);
    let list = A.activeWords();
    if (q) {
      list = list.filter(w => A.norm(w.w + ' ' + (w.anlam || '') + ' ' + (w.es || '') + ' ' + (w.zit || '')).includes(q));
    }
    if (A.wordCat !== 'all') list = list.filter(w => w.kat === A.wordCat);
    const f = A.wordFilter;
    if (f === 'due') list = list.filter(w => A.isDue(w.id));
    if (f === 'new') list = list.filter(w => A.isNew(w.id));
    if (f === 'hard') list = list.filter(w => { const s = A.db.srs[w.id]; return s && s.st && s.st <= 2; });
    if (f === 'learned') list = list.filter(w => { const s = A.db.srs[w.id]; return s && s.st >= 4; });
    if (A.wordSort === 'az') list = list.slice().sort((a, b) => (a.w || '').localeCompare(b.w || '', 'tr'));
    if (A.wordSort === 'yeni') list = list.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return list;
  };

  function starBadge(id) {
    const s = A.db.srs[id];
    if (!s || !s.st) return '<span class="badge">yeni</span>';
    let cls = s.st <= 2 ? 'k1' : s.st >= 4 ? 'k5' : '';
    return '<span class="badge ' + cls + '">' + '★'.repeat(s.st) + '</span>';
  }

  A.renderWords = function () {
    const view = $('#view-words');
    const total = A.activeWords().length;
    const list = A.wordList();

    view.innerHTML =
      '<div class="section-head" style="margin-top:0">' +
        '<div><h1>Kelimeler</h1><div class="tiny muted">' + total + ' kelime · ' + list.length + ' sonuç</div></div>' +
        '<button class="btn sm" id="addWordBtn">+ Ekle</button>' +
      '</div>' +
      '<div class="mode-toggle">' +
        '<button data-m="card" class="' + (A.wordMode === 'card' ? 'on' : '') + '">Kart</button>' +
        '<button data-m="list" class="' + (A.wordMode === 'list' ? 'on' : '') + '">Liste</button>' +
      '</div>' +
      '<div class="toolbar">' +
        '<label class="search">' + icoSearch() +
          '<input id="wordSearch" type="search" placeholder="Kelime, anlam, eş/zıt anlam ara…" value="' + esc(A.wordQuery) + '" autocomplete="off">' +
        '</label>' +
        '<select class="filter" id="wordCat"><option value="all">Tüm kategoriler</option>' +
          A.categories().map(c => '<option value="' + esc(c[0]) + '"' + (A.wordCat === c[0] ? ' selected' : '') + '>' + esc(c[0]) + ' (' + c[1] + ')</option>').join('') +
        '</select>' +
        (A.wordMode === 'list' ?
        '<select class="filter" id="wordFilter">' +
          opt('all', 'Tümü', A.wordFilter) + opt('due', 'Tekrarı gelenler', A.wordFilter) +
          opt('new', 'Hiç çalışmadıklarım', A.wordFilter) + opt('hard', 'Zorlandıklarım (1-2★)', A.wordFilter) +
          opt('learned', 'Öğrendiklerim (4-5★)', A.wordFilter) +
        '</select>' +
        '<select class="filter" id="wordSort">' +
          opt('kitap', 'Kitap sırası', A.wordSort || 'kitap') + opt('az', 'A-Z', A.wordSort) + opt('yeni', 'Son eklenen', A.wordSort) +
        '</select>' : '') +
      '</div>' +
      (A.wordMode === 'card' ? cardHTML(list) :
        (list.length ? '<div class="wlist">' + list.slice(0, A.wordPage).map(rowHTML).join('') + '</div>' : emptyHTML()) +
        (list.length > A.wordPage ? '<div style="text-align:center;margin-top:16px"><button class="btn ghost" id="moreWords">Daha fazla göster (' + (list.length - A.wordPage) + ')</button></div>' : ''));

    bind(list);
  };

  function bind(list) {
    const view = $('#view-words');
    const s = $('#wordSearch');
    let t;
    s.addEventListener('input', e => {
      clearTimeout(t);
      const v = e.target.value;
      t = setTimeout(() => {
        A.wordQuery = v; A.wordPage = 60; A.cardId = null; A.renderWords();
        const el = $('#wordSearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 220);
    });
    const cat = $('#wordCat');
    if (cat) cat.addEventListener('change', e => { A.wordCat = e.target.value; A.wordPage = 60; A.cardId = null; A.renderWords(); });
    const f = $('#wordFilter');
    if (f) f.addEventListener('change', e => { A.wordFilter = e.target.value; A.wordPage = 60; A.renderWords(); });
    const so = $('#wordSort');
    if (so) so.addEventListener('change', e => { A.wordSort = e.target.value; A.renderWords(); });
    $('#addWordBtn').addEventListener('click', () => A.openWordForm(null));
    const more = $('#moreWords');
    if (more) more.addEventListener('click', () => { A.wordPage += 80; A.renderWords(); });
    A.$$('.mode-toggle button', view).forEach(b => b.addEventListener('click', () => {
      A.wordMode = b.dataset.m; A.cardId = null; A.renderWords();
    }));

    if (A.wordMode === 'list') {
      A.$$('.wrow', view).forEach(r => r.addEventListener('click', () => A.openWordDetail(r.dataset.id)));
    } else {
      const card = $('#flashCard');
      if (card) card.addEventListener('click', () => nextCard(list));
      const nx = $('#nextWord');
      if (nx) nx.addEventListener('click', e => { e.stopPropagation(); nextCard(list); });
      const sp = $('#cardSpeak');
      if (sp) sp.addEventListener('click', e => { e.stopPropagation(); A.speak(card ? card.dataset.w : ''); });
      const det = $('#cardDetail');
      if (det) det.addEventListener('click', e => { e.stopPropagation(); A.openWordDetail(det.dataset.id); });
    }
  }

  function nextCard(list) {
    if (!list.length) return;
    const pool = list.filter(w => w.id !== A.cardId);
    const w = pool.length ? pool[Math.floor(Math.random() * pool.length)] : list[0];
    A.cardId = w.id;
    A.renderWords();
  }

  function cardHTML(list) {
    if (!list.length) return emptyHTML();
    let w = list.find(x => x.id === A.cardId);
    if (!w) { w = list[Math.floor(Math.random() * list.length)]; A.cardId = w.id; }
    const s = A.db.srs[w.id] || {};
    return '<div class="flashcard" id="flashCard" data-w="' + esc(w.w) + '" role="button" tabindex="0" aria-label="Sonraki kelime">' +
        '<div class="fc-top"><span class="badge">' + esc(w.kat || 'kelime') + '</span>' +
          '<span class="fc-count">' + list.length + ' kelime</span></div>' +
        '<div class="fc-word">' + esc(w.w) + '</div>' +
        '<div class="fc-mean">' + esc(w.anlam || '—') + '</div>' +
        '<div class="fc-rows">' +
          '<div><span>Zıt anlam</span><b>' + esc(w.zit || '—') + '</b></div>' +
          '<div><span>Eş anlam</span><b>' + esc(w.es || '—') + '</b></div>' +
        '</div>' +
        (w.cumle ? '<div class="fc-ex">' + A.highlight(w.cumle, w.w) + '</div>' : '') +
        '<div class="fc-foot">' +
          '<button class="icon-btn" id="cardSpeak" aria-label="Oku">' + icoSound() + '</button>' +
          '<span class="fc-state">' + (s.st ? '★'.repeat(s.st) + ' · ' + A.fmtDue(s.due) : 'yeni') + '</span>' +
          '<button class="btn ghost sm" id="cardDetail" data-id="' + w.id + '">Detay</button>' +
          '<button class="btn sm" id="nextWord">Sonraki →</button>' +
        '</div>' +
        '<div class="fc-hint">Karta dokun: rastgele sonraki kelime</div>' +
      '</div>';
  }

  function opt(v, label, cur) { return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + label + '</option>'; }

  function rowHTML(w) {
    const due = A.isDue(w.id);
    return '<button class="wrow" data-id="' + w.id + '">' +
      '<span class="txt"><span class="w">' + esc(w.w) + '</span><div class="a">' + esc(w.anlam || '—') + '</div></span>' +
      '<span class="meta">' + (due ? '<span class="badge due">tekrar</span>' : '') + starBadge(w.id) + '</span>' +
    '</button>';
  }

  function emptyHTML() {
    return '<div class="empty">Bu filtrede kelime yok.<br>Yeni kelime eklemek için <b>+ Ekle</b> düğmesini kullan.</div>';
  }

  A.openWordDetail = function (id) {
    const w = A.db.words.find(x => x.id === id);
    if (!w) return;
    const s = A.db.srs[id] || {};
    const body =
      '<div class="modal-head"><div><div class="eyebrow">' + esc(w.kat || 'Kelime') + '</div><h2>' + esc(w.w) + '</h2></div>' +
        '<button class="close" data-close aria-label="Kapat">✕</button></div>' +
      '<dl class="kv">' +
        '<dt>Anlam</dt><dd>' + esc(w.anlam || '—') + '</dd>' +
        '<dt>Eş anlam</dt><dd>' + esc(w.es || '—') + '</dd>' +
        '<dt>Zıt anlam</dt><dd>' + esc(w.zit || '—') + '</dd>' +
      '</dl>' +
      (w.cumle ? '<div class="example-sent" style="margin:12px 0">' + highlight(w.cumle, w.w) + '</div>' : '') +
      '<div class="tiny muted" style="margin:8px 0 16px">Durum: ' + (s.st ? '★'.repeat(s.st) + ' · sonraki tekrar: ' + A.fmtDue(s.due) : 'henüz çalışılmadı') + '</div>' +
      '<div class="btn-row">' +
        '<button class="btn" id="studyOne">Bu kelimeyi çalış</button>' +
        '<button class="btn ghost" id="editWord">Düzenle</button>' +
        '<button class="btn ghost" id="delWord" style="color:var(--accent)">Sil</button>' +
      '</div>';
    const m = A.modal(body);
    $('#studyOne', m).addEventListener('click', () => { A.closeModal(); A.startSessionWith([id]); });
    $('#editWord', m).addEventListener('click', () => { A.closeModal(); A.openWordForm(id); });
    $('#delWord', m).addEventListener('click', () => {
      if (!confirm('“' + w.w + '” silinsin mi? (Diğer cihazlarda da silinir.)')) return;
      w.del = true; w.ts = Date.now();
      A.save(); A.closeModal(); A.renderWords(); A.toast('Silindi');
    });
  };

  function highlight(sentence, word) {
    const safe = esc(sentence);
    if (!word) return safe;
    const base = word.replace(/^(to|a|an|the)\s+/i, '').split(/\s+/)[0];
    if (!base || base.length < 3) return safe;
    const stem = base.length > 4 ? base.slice(0, base.length - 1) : base;
    const re = new RegExp('(' + stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z]*)', 'ig');
    return safe.replace(re, '<b>$1</b>');
  }
  A.highlight = highlight;

  A.openWordForm = function (id) {
    const w = id ? A.db.words.find(x => x.id === id) : null;
    const cats = A.categories().map(c => c[0]);
    const body =
      '<div class="modal-head"><div><div class="eyebrow">' + (w ? 'Düzenle' : 'Yeni kelime') + '</div><h2>' + (w ? esc(w.w) : 'Kelime ekle') + '</h2></div>' +
        '<button class="close" data-close aria-label="Kapat">✕</button></div>' +
      '<form id="wordForm">' +
        '<label class="field"><span>Kelime / ifade</span><input name="w" required value="' + esc(w ? w.w : '') + '" placeholder="ör. abandon ya da fire up"></label>' +
        '<label class="field"><span>Türkçe anlamı</span><textarea name="anlam" placeholder="Terk etmek, vazgeçmek">' + esc(w ? w.anlam : '') + '</textarea></label>' +
        '<label class="field"><span>Eş anlamlıları (virgülle)</span><input name="es" value="' + esc(w ? w.es : '') + '" placeholder="forsake, relinquish"></label>' +
        '<label class="field"><span>Zıt anlamlıları (virgülle)</span><input name="zit" value="' + esc(w ? w.zit : '') + '" placeholder="retain, keep"></label>' +
        '<label class="field"><span>Örnek cümle</span><textarea name="cumle" placeholder="The researchers had to abandon the experiment.">' + esc(w ? w.cumle : '') + '</textarea></label>' +
        '<label class="field"><span>Konsept / kategori</span><input name="kat" list="catList" value="' + esc(w ? w.kat : '') + '" placeholder="Verb (Fiil)">' +
          '<datalist id="catList">' + cats.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist></label>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn wide" type="submit">' + (w ? 'Kaydet' : 'Ekle') + '</button></div>' +
      '</form>';
    const m = A.modal(body);
    $('#wordForm', m).addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const data = {
        w: f.get('w').trim(), anlam: f.get('anlam').trim(), es: f.get('es').trim(),
        zit: f.get('zit').trim(), cumle: f.get('cumle').trim(), kat: f.get('kat').trim(), ts: Date.now()
      };
      if (!data.w) return;
      if (w) Object.assign(w, data);
      else A.db.words.push(Object.assign({ id: A.uid() }, data));
      A.save(); A.closeModal(); A.renderWords(); A.toast(w ? 'Güncellendi' : 'Kelime eklendi');
    });
  };

  function icoSearch() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
  }
  function icoSound() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg>'; }
})();
