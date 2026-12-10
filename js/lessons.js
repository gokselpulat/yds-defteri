/* Konular: konu listesi, taktik, soru bankası (konu / karma testler) ve soru çözme akışı */
(function () {
  'use strict';
  const A = window.App;
  const $ = A.$, esc = A.esc;
  const LET = 'ABCDE';

  const TOPICS = () => window.YDS_TOPICS || [];
  const BANK = () => window.YDS_BANK || [];
  const topicById = id => TOPICS().find(t => t.id === id);

  A.qPage = A.qPage || 25;
  A.topicsMode = A.topicsMode || 'hub';
  A.KARMA_SIZE = 25;

  /* ---------------- banka yardımcıları ---------------- */
  A.bankAll = BANK;

  A.bankOf = function (tid) {
    const all = BANK();
    if (tid === 'grammar') return all.filter(q => q.topic === 'grammar' || /^g-/.test(q.topic));
    if (tid === 'karma') return all;
    return all.filter(q => q.topic === tid);
  };
  A.bankCount = tid => A.bankOf(tid).length;
  A.bankStat = id => A.db.qstat[id] || (A.db.qstat[id] = { seen: 0, correct: 0, wrong: 0, ts: 1 });
  A.bankWrong = tid => A.bankOf(tid).filter(q => { const s = A.db.qstat[q.id]; return s && s.wrong > 0; });

  A.wrongQuestions = function () {
    return BANK().filter(q => {
      const st = A.db.qstat[q.id];
      return st && (st.wrong || 0) > 0;
    });
  };

  A.questionsOf = function (tid) {
    return A.db.questions.filter(q => q.topicId === tid && !q.del);
  };

  /* ana başlıklar: kelime ayrı sekmede, dil bilgisi alt başlıkları ana başlığa bağlı */
  const mainTopics = () => TOPICS().filter(t => t.group === 'main' && t.id !== 'kelime');

  /* ---------------- Konular: mod seçimi ---------------- */
  A.renderTopics = function () {
    const view = $('#view-topics');
    if (A.topicsMode === 'konu') return renderKonuList(view);
    if (A.topicsMode === 'karma') return renderKarmaList(view);
    view.innerHTML = hubHTML();
    bindHub(view);
  };

  function hubHTML() {
    const total = BANK().length;
    return '<div class="section-head" style="margin-top:0"><div><h1>Konular</h1>' +
        '<div class="tiny muted">' + mainTopics().length + ' başlık · ' + total + ' soru · ' + BANK().filter(q => q.official).length + ' resmî çıkmış soru</div></div></div>' +
      '<div class="mode-choice" style="margin-bottom:16px">' +
        '<button class="mode-card" id="goKonu">' +
          '<span class="mc-ic">' + icoList() + '</span>' +
          '<b>Konu konu git</b>' +
          '<small>Başlık listesini aç · istediğin konunun sorularını çöz</small>' +
        '</button>' +
        '<button class="mode-card" id="goKarma">' +
          '<span class="mc-ic">' + icoShuffle() + '</span>' +
          '<b>Karma testler</b>' +
          '<small>Tüm havuzdan 25 soruluk testler · her açılışta karışık</small>' +
        '</button>' +
      '</div>' +
      planCard() +
      '<div class="callout"><span class="eyebrow">Nasıl çalışılır</span>' +
        'Önce "Konu konu git" ile bir başlığın <b>Taktik</b> sekmesini oku, sonra aynı başlığın sorularını çöz. ' +
        'Sonra "Karma testler" ile konular arası geçişi çalış — sınavda sorular böyle karışık geliyor.</div>';
  }

  function bindHub(view) {
    $('#goKonu', view).addEventListener('click', () => { A.topicsMode = 'konu'; A.renderTopics(); window.scrollTo({ top: 0 }); });
    $('#goKarma', view).addEventListener('click', () => { A.topicsMode = 'karma'; A.renderTopics(); window.scrollTo({ top: 0 }); });
    const planBtn = $('#planToggle', view);
    if (planBtn) planBtn.addEventListener('click', () => {
      const box = $('#planBody');
      box.hidden = !box.hidden;
      planBtn.textContent = box.hidden ? 'Planı aç' : 'Planı kapat';
    });
  }

  function renderKonuList(view) {
    const list = mainTopics();
    view.innerHTML =
      '<div class="study-top" style="margin-bottom:12px"><button class="btn ghost sm" id="backHub">← Konular</button>' +
        '<span class="tiny muted">konu konu git</span></div>' +
      '<h1 style="margin-bottom:6px">Hangi başlık?</h1>' +
      '<p class="tiny muted" style="margin-bottom:14px">Başlığa dokun: Konu anlatımı, Taktik ve o başlığın soruları açılır.</p>' +
      '<div class="topic-grid">' + list.map(cardHTML).join('') + '</div>';
    $('#backHub').addEventListener('click', () => { A.topicsMode = 'hub'; A.renderTopics(); });
    A.$$('.topic-card', view).forEach(b => b.addEventListener('click', () => A.openTopic(b.dataset.id)));
  }

  function cardHTML(t) {
    const list = A.bankOf(t.id);
    const official = list.filter(q => q.official).length;
    return '<button class="topic-card" data-id="' + t.id + '">' +
      '<span class="num">' + esc(t.no) + '</span>' +
      '<span><b>' + esc(t.name) + '</b><small>' + esc(t.tag) + '</small></span>' +
      '<span class="count">' + list.length + ' soru' + (official ? ' · ' + official + ' çıkmış' : '') + '</span>' +
    '</button>';
  }

  /* ---------------- Karma testler ---------------- */
  function renderKarmaList(view) {
    const total = BANK().length;
    const n = Math.ceil(total / A.KARMA_SIZE);
    const cards = [];
    for (let i = 1; i <= n; i++) {
      const solved = karmaSolved(i);
      cards.push('<button class="test-card" data-test="' + i + '">' +
        '<span class="tc-n">' + i + '</span>' +
        '<span class="tc-t"><b>Test ' + i + '</b><small>' + A.KARMA_SIZE + ' soru · karışık' +
          (solved ? ' · ' + solved + ' çözüldü' : '') + '</small></span>' +
        '<span class="tc-go">›</span></button>');
    }
    view.innerHTML =
      '<div class="study-top" style="margin-bottom:12px"><button class="btn ghost sm" id="backHub">← Konular</button>' +
        '<span class="tiny muted">' + total + ' soru · ' + n + ' test</span></div>' +
      '<h1 style="margin-bottom:6px">Karma testler</h1>' +
      '<p class="tiny muted" style="margin-bottom:14px">Her test ' + A.KARMA_SIZE + ' soru; tüm başlıklardan rastgele gelir. Teste her dokunuşunda sorular yeniden karışır.</p>' +
      '<div class="card tight" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><b style="font-size:var(--text-sm)">Sınav provası</b><div class="tiny muted">40 dakika tut, 25 soruyu karışık çöz.</div></div>' +
        '<button class="btn sm" id="randomTest">Rastgele test</button></div>' +
      '<div class="test-list">' + cards.join('') + '</div>';
    $('#backHub').addEventListener('click', () => { A.topicsMode = 'hub'; A.renderTopics(); });
    $('#randomTest').addEventListener('click', () => startQuiz('karma', { limit: A.KARMA_SIZE }));
    A.$$('.test-card', view).forEach(b => b.addEventListener('click', () => {
      A.quizNo = +b.dataset.test;
      startQuiz('karma', { limit: A.KARMA_SIZE });
    }));
  }

  function karmaSolved(i) {
    const m = A.db.meta.karmaDone || {};
    return m[i] || 0;
  }

  function planCard() {
    return '<div class="card">' +
      '<div class="eyebrow">Hedef 75 puan</div>' +
      '<h2 style="margin:4px 0 6px">60 doğru = 75 puan</h2>' +
      '<p class="tiny muted" style="margin-bottom:10px">80 sorunun her biri 1,25 puan; yanlış doğruyu götürmüyor. Aşağıdaki dağılım 75’ü zorlanmadan tutturacak gerçekçi bir tablo.</p>' +
      '<div id="planBody" hidden>' +
        '<table class="pattern-table">' +
          '<tr><td>Kelime (1–6)</td><td>5 / 6</td></tr>' +
          '<tr><td>Dil bilgisi (7–16)</td><td>8 / 10</td></tr>' +
          '<tr><td>Cloze (17–26)</td><td>7 / 10</td></tr>' +
          '<tr><td>Cümle tamamlama (27–36)</td><td>8 / 10</td></tr>' +
          '<tr><td>Çeviri (37–42)</td><td>5 / 6</td></tr>' +
          '<tr><td>Okuma (43–62)</td><td>14 / 20</td></tr>' +
          '<tr><td>Diyalog (63–67)</td><td>4 / 5</td></tr>' +
          '<tr><td>Yakın anlam (68–71)</td><td>3 / 4</td></tr>' +
          '<tr><td>Paragraf tamamlama (72–75)</td><td>3 / 4</td></tr>' +
          '<tr><td>Akıcılığı bozan (76–80)</td><td>3 / 5</td></tr>' +
          '<tr><td><b>Toplam</b></td><td><b>60 / 80 → 75 puan</b></td></tr>' +
        '</table>' +
        '<p class="tiny muted">Sıralama önemli: okuma 14 doğruyla en büyük payı verir, ama en hızlı puan artışı kelime + dil bilgisi + cloze üçlüsünde olur.</p>' +
      '</div>' +
      '<button class="btn ghost sm" id="planToggle">Planı aç</button>' +
    '</div>';
  }

  /* ---------------- konu detay ---------------- */
  A.openTopic = function (id, tab) {
    A.topicId = id;
    A.topicTab = tab || 'sorular';
    A.quiz = null;
    A.qPage = 25;
    A.showView('topic');
    A.renderTopic();
    window.scrollTo({ top: 0 });
  };

  A.renderTopic = function () {
    const t = topicById(A.topicId);
    const view = $('#view-topic');
    if (A.quiz) { renderQuiz(); return; }
    if (!t) { view.innerHTML = '<div class="empty">Konu bulunamadı.</div>'; return; }

    const list = A.bankOf(t.id);
    const official = list.filter(q => q.official).length;
    const tabs = [['konu', 'Konu'], ['taktik', 'Taktik'], ['sorular', 'Sorular (' + list.length + ')']];

    let body = '';
    if (A.topicTab === 'konu') body = konuHTML(t);
    else if (A.topicTab === 'taktik') body = taktikHTML(t);
    else body = sorularHTML(t);

    view.innerHTML =
      '<div class="study-top" style="margin-bottom:12px">' +
        '<button class="btn ghost sm" id="backList">← Konu listesi</button>' +
        '<span class="badge">' + esc(t.no) + ' · ' + esc(t.tag) + '</span>' +
      '</div>' +
      '<h1 style="margin-bottom:6px">' + esc(t.name) + '</h1>' +
      '<p class="tiny muted" style="margin-bottom:10px">' + list.length + ' soru · ' + official + ' resmî çıkmış soru · ' + (list.length - official) + ' benzer soru</p>' +
      '<div class="tabs">' + tabs.map(([k, l]) => '<button data-tab="' + k + '" class="' + (A.topicTab === k ? 'on' : '') + '">' + l + '</button>').join('') + '</div>' +
      '<div id="topicBody">' + body + '</div>';

    $('#backList').addEventListener('click', () => { A.quiz = null; A.topicsMode = 'konu'; A.showView('topics'); });
    A.$$('.tabs button', view).forEach(b => b.addEventListener('click', () => { A.quiz = null; A.topicTab = b.dataset.tab; A.renderTopic(); }));
    bindTopicBody(t);
  };

  function konuHTML(t) {
    return '<div class="lesson">' +
      '<p style="font-size:1.06rem;color:var(--ink)">' + esc(t.lead) + '</p>' +
      t.body.map(p => '<p>' + esc(p) + '</p>').join('') +
      (t.patterns ? '<h3>Ezberlenecek kalıplar</h3><table class="pattern-table">' +
        t.patterns.map(p => '<tr><td>' + esc(p.k) + '</td><td>' + esc(p.v) + '</td></tr>').join('') + '</table>' : '') +
      (t.example ? '<div class="callout"><span class="eyebrow">Örnek</span><div class="example-sent" style="margin:8px 0">' + esc(t.example.en).replace(/\n/g, '<br>') + '</div>' +
        '<p class="tiny" style="margin:0"><b>Çeviri:</b> ' + esc(t.example.tr) + '</p>' +
        '<p class="tiny muted" style="margin:8px 0 0">' + esc(t.example.note) + '</p></div>' : '') +
      '<div class="callout tip"><span class="eyebrow">Sıradaki adım</span>Taktik sekmesine geç, sonra sorulara geç.</div>' +
    '</div>';
  }

  function taktikHTML(t) {
    return '<div class="lesson">' +
      (t.steps ? '<h3>Adım adım çözüm</h3><ol>' + t.steps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : '') +
      (t.tactics ? '<h3>Taktikler</h3><ul>' + t.tactics.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' : '') +
      (t.traps ? '<div class="callout warn"><span class="eyebrow">Tuzaklar</span><ul style="margin:0;padding-left:1.1rem">' + t.traps.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' : '') +
      '<div class="callout tip"><span class="eyebrow">Çalışma önerisi</span>Bu tipin sorularını konu konu çöz; yanlışların <b>Hatırlatma</b> listesinde birikir.</div>' +
    '</div>';
  }

  function sorularHTML(t) {
    const list = A.bankOf(t.id);
    if (!list.length) return '<div class="empty">Bu başlıkta henüz soru yok.</div>';

    const shown = list.slice(0, A.qPage);
    return '<div class="card tight" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">' +
        '<div><b style="font-size:var(--text-sm)">' + list.length + ' soru</b>' +
          '<div class="tiny muted">' + list.filter(q => q.official).length + ' resmî · ' + list.filter(q => !q.official).length + ' benzer</div></div>' +
        '<div class="btn-row"><button class="btn sm" id="startAll">Hepsini çöz</button>' +
          '<button class="btn ghost sm" id="start25">25 soru</button></div>' +
      '</div>' +
      '<div class="qlist">' + shown.map((q, i) => qRow(q, i)).join('') + '</div>' +
      (list.length > shown.length ? '<div style="text-align:center;margin-top:14px"><button class="btn ghost" id="moreQ">Daha fazla göster (' + (list.length - shown.length) + ')</button></div>' : '');
  }

  function qRow(q, i) {
    const st = A.db.qstat[q.id];
    const mark = st && st.seen ? (st.wrong > 0 ? '<span class="badge k1">yanlış</span>' : '<span class="badge k5">doğru</span>') : '';
    return '<button class="qrow" data-open="' + esc(q.id) + '">' +
      '<span class="qn">' + (i + 1) + '</span>' +
      '<span class="qtx"><b>' + esc(stripStem(q.stem)).slice(0, 110) + '…</b>' +
        '<small class="src-note">(' + esc(q.src) + ')</small></span>' +
      '<span class="qmeta">' + (q.official ? '<span class="badge off">çıkmış</span>' : '') + mark + '</span>' +
    '</button>';
  }

  function stripStem(s) {
    return String(s || '').split('\n').filter(Boolean)[0].replace(/_{2,}/g, '___');
  }

  function bindTopicBody(t) {
    const sa = $('#startAll');
    if (sa) sa.addEventListener('click', () => startQuiz(t.id, {}));
    const s25 = $('#start25');
    if (s25) s25.addEventListener('click', () => startQuiz(t.id, { limit: 25 }));
    const mq = $('#moreQ');
    if (mq) mq.addEventListener('click', () => { A.qPage += 40; A.renderTopic(); });
    A.$$('[data-open]', $('#view-topic')).forEach(b => b.addEventListener('click', () => {
      const id = b.dataset.open;
      const list = A.bankOf(t.id);
      startQuiz(t.id, { ids: list.map(q => q.id), start: list.findIndex(q => q.id === id) });
    }));
  }

  /* ---------------- test ---------------- */
  function startQuiz(tid, opts) {
    const o = opts || {};
    let list = A.bankOf(tid);
    if (o.ids) {
      const map = new Map(list.map(q => [q.id, q]));
      list = o.ids.map(id => map.get(id)).filter(Boolean);
    } else {
      list = shuffled(list);
      if (o.limit) list = list.slice(0, o.limit);
    }
    if (!list.length) { A.toast('Soru yok'); return; }
    const start = o.start || 0;
    const title = tid === 'karma'
      ? (A.quizNo ? 'Karma test ' + A.quizNo : 'Karma test')
      : (topicById(tid) || {}).name;
    A.quiz = { tid: tid, ids: list.map(q => q.id), i: start, picked: null, correct: 0, wrong: 0, title: title, hintOpen: false };
    A.topicTab = 'sorular';
    if (tid !== 'karma') A.topicId = tid;
    A.showView('topic');
    window.scrollTo({ top: 0 });
  }
  A.startQuiz = startQuiz;

  const qById = id => BANK().find(q => q.id === id);

  function renderQuiz() {
    const view = $('#view-topic');
    const q = qById(A.quiz.ids[A.quiz.i]);
    if (!q) { finishQuiz(); return; }
    const total = A.quiz.ids.length, i = A.quiz.i;
    const pct = Math.round((i / total) * 100);

    view.innerHTML =
      '<div class="study-top">' +
        '<button class="btn ghost sm" id="quitQuiz">← Çık</button>' +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        '<span class="tiny muted">' + (i + 1) + '/' + total + '</span>' +
      '</div>' +
      '<div class="ex-meta"><span class="pill">' + esc(A.quiz.title) + '</span>' +
        (q.official ? '<span class="pill src-pill">resmî çıkmış</span>' : '') +
        '<button class="hint-toggle" id="qHintBtn" aria-expanded="false">İpucu</button></div>' +
      '<div class="q-hint" id="qHint" hidden>' + hintHTML(q) + '</div>' +
      '<div class="card">' +
        '<div class="qstem">' + esc(q.stem).replace(/\n/g, '<br>').replace(/_{2,}/g, '<span class="blank"></span>') + '</div>' +
        '<div class="tiny muted src-note" style="margin:-4px 0 12px">(' + esc(q.src) + ')</div>' +
        '<div class="opts" id="opts">' + q.opts.map((o, idx) =>
          '<button class="opt" data-i="' + idx + '"><span class="letter">' + LET[idx] + '</span><span>' + esc(o) + '</span></button>').join('') +
        '</div>' +
        '<div id="qfb"></div>' +
      '</div>';

    $('#quitQuiz').addEventListener('click', () => { A.quiz = null; A.renderTopic(); });
    const hb = $('#qHintBtn');
    hb.addEventListener('click', () => {
      const box = $('#qHint');
      const open = box.hidden;
      box.hidden = !open;
      hb.classList.toggle('on', open);
      hb.setAttribute('aria-expanded', String(open));
      hb.textContent = open ? 'İpucu kapat' : 'İpucu';
    });
    A.$$('#opts .opt').forEach(b => b.addEventListener('click', () => answer(q, +b.dataset.i)));
  }

  /* ---------------- soru ipuçları ---------------- */
  const QHINT = {
    kelime: ['Boşluğun önüne ve arkasına bak: isim mi fiil mi sıfat mı istiyor? Önce türü belirle, sonra o türdeki şıkları ele.', 'Kalıba bak: "be ---- to", "---- in", "a ---- of" gibi yapılar doğru şıkkı genelde tek başına seçer.', 'Emin değilsen cümlenin tamamını şıkkı yerleştirip içinden oku; kulağa oturmayan şık genelde yanlıştır.'],
    grammar: ['Önce zamanını belirle: cümledeki zaman zarfları (since, by the time, already) ve diğer fiillerin zamanı seni yönlendirir.', 'Özne-fiil uyumu ve edilgen/etken çatıyı kontrol et; iki ipucu yanlış şıkları yarıya indirir.', 'Bağlaç varsa (although, because, so that) iki yan cümle arasındaki anlam ilişkisini kur.'],
    cloze: ['Paragrafı baştan sona bir kez hızlı oku, boşlukları atla; konuyu anlamadan şık seçme.', 'Boşluğun bulunduğu cümleyi bir önceki ve bir sonraki cümleyle birlikte oku: bağ genelde orada kurulur.', 'Şıkları tür ve anlam olarak ele: aynı anlamı veren iki şık varsa ikisi de yanlış olabilir.'],
    tamamlama: ['Cümleyi boşluktan sonra da oku; tamamlanan kısım baştaki yargıyla çelişmemeli.', 'Yapı ipucu ara: "because", "although", "so ... that" gibi bağlaçlar ikinci yarıyı belirler.', 'Zaman ve özne uyumunu kontrol et; çoğu yanlış şık buradan elenir.'],
    ceviri: ['Önce cümledeki kritik yapıyı bul: edilgen, koşul, "olmasına rağmen", derecelendirme.', 'Şıklarda anlamı değiştiren tek kelimeyi ara: "değil", "hiçbir", "yalnızca", "henüz" gibi.', 'İki şık birbirine çok yakınsa cümlenin öznesine ve zamanına bak; fark oradadır.'],
    okuma: ['Soru kökünü önce oku, sonra paragrafta anahtar kelimenin geçtiği cümleyi bul; tüm paragrafı tekrar tekrar okuma.', 'Şıklar genelde paragraftaki bir cümlenin çarpıtılmış hâlidir: "always", "never", "all" gibi abartılar genelde yanlış.', 'Ana fikir sorulduğunda ilk ve son cümleye, ayrıca "but/however" sonrasına bak.'],
    diyalog: ['Konuşmanın tonunu belirle: kibar rica mı, itiraz mı, öneri mi?', 'Boşluktan önceki ve sonraki repliği birlikte oku; cevap genelde bir önceki cümlenin sorusuna yanıt verir.', '"I\'d rather", "Why don\'t we", "That\'s exactly what I mean" gibi kalıplar doğru şıkkı işaret eder.'],
    restatement: ['Cümledeki yapıyı sadeleştir: edilgeni etkene, olumsuzu karşıtına çevir.', 'Şıklarda anlamı ters çeviren kelimelere dikkat: "unless", "only if", "not all".', 'İki şık aynı anlamdaysa ikisi de yanlıştır; doğru şık cümlenin tamamını kapsar.'],
    'paragraf-tamamlama': ['Paragrafın akışını kur: önceki cümle neyi anlatıyor, sonraki cümle neyi bekliyor?', 'Boşluktan sonraki cümlede "this", "such", "these" varsa boşlukta o ismi/olayı anlatan bir cümle olmalı.', 'Konu dışına çıkan, çok genel ya da çok iddialı şıkları ele.'],
    akicilik: ['Paragrafın konusunu tek cümleyle söyle; bu cümleye hizmet etmeyen şık konu dışıdır.', 'Cümleler arası bağlaçlara bak: "however", "therefore", "for example" zincirini bozan cümle genelde cevaptır.', 'Konu değişimi, zamir uyumsuzluğu ve zaman kayması en güvenilir üç ipucudur.']
  };
  const GHINT = {
    'g-tenses': 'Zaman uyumu: cümledeki "since / by the time / already / yesterday" gibi ifadeler zamanı belirler.',
    'g-passive': 'Edilgen mi etken mi? Özne işi yapıyorsa etken, işe maruz kalıyorsa edilgen (be + V3).',
    'g-modals': 'Modal sonrası fiil yalın hâlde gelir; "modal + have + V3" geçmişe yönelik tahmin/pişmanlık verir.',
    'g-conditionals': 'Koşul tipini belirle: tip 2 (were / would), tip 3 (had V3 / would have V3), karışık koşul.',
    'g-nounclause': 'Boşlukta isim cümlesi mi geliyor? "that / whether / what" seçimi cümlenin eksik öğesine göre yapılır.',
    'g-relative': 'Virgüllü (non-defining) yapıda "that" kullanılmaz; "which / who" tercih edilir.',
    'g-gerund': 'Fiil + gerund/infinitive listesini hatırla: "avoid doing", "decide to do", "be used to doing".',
    'g-connectors': 'Bağlacın anlam yönünü belirle: zıtlık (although), sebep (because), sonuç (therefore).',
    'g-prepositions': 'Edatı isimle birlikte ezberle: "depend on", "regardless of", "in terms of".',
    'g-adjadv': 'Sıfat ismi, zarf fiili/sıfatı niteler; karşılaştırmada "than / the ... of the two" ipucu verir.',
    'g-quant': 'Sayılabilir/sayılamaz ayrımı: "many/few" vs "much/little"; "amount of" sayılamazla kullanılır.',
    'g-inversion': 'Devrik yapıda yardımcı fiil öznenin önüne geçer: "Not only did he ...", "Hardly had I ...".'
  };

  function hintHTML(q) {
    const base = QHINT[q.topic] || QHINT.grammar;
    const extra = GHINT[q.topic];
    const lines = (extra ? [extra] : []).concat(base).slice(0, 4);
    return '<div class="q-hint-head">' + icoBulb() + ' Bu soruya nasıl yaklaşılır</div>' +
      '<ul class="q-hint-list">' + lines.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>';
  }

  function answer(q, pick) {
    if (A.quiz.picked != null) return;
    A.quiz.picked = pick;
    const ok = pick === q.answer;
    const st = A.bankStat(q.id);
    st.seen = (st.seen || 0) + 1; st.ts = Date.now();
    if (ok) { st.correct = (st.correct || 0) + 1; A.quiz.correct++; }
    else { st.wrong = (st.wrong || 0) + 1; A.quiz.wrong++; }
    A.logStudy(ok ? 'correct' : 'wrong');
    A.save();

    A.$$('#opts .opt').forEach((b, idx) => {
      b.disabled = true;
      if (idx === q.answer) b.classList.add('correct');
      else if (idx === pick) b.classList.add('wrong');
      else b.classList.add('dim');
    });

    const fb = $('#qfb');
    fb.innerHTML =
      '<div class="feedback">' +
        '<div class="fb-head ' + (ok ? 'ok' : 'no') + '">' + (ok ? '✓ Doğru.' : '✕ Yanlış — doğru cevap: ' + LET[q.answer] + ') ' + esc(q.opts[q.answer])) +
          (!ok ? '<span class="reminder-flag">hatırlatma listesine eklendi</span>' : '') + '</div>' +
        '<div class="fb-block"><h4>Çözüm</h4><p>' + esc(q.cozum) + '</p></div>' +
        (q.kalip && q.kalip.length ? '<div class="fb-block"><h4>Kelime / kalıp</h4>' +
          q.kalip.map(k => '<p>• <b>' + esc(k[0]) + '</b> = ' + esc(k[1]) + '</p>').join('') + '</div>' : '') +
        (q.why && Object.keys(q.why).length ? '<div class="fb-block"><h4>Diğer şıklar neden yanlış?</h4>' +
          Object.keys(q.why).sort().map(k => '<div class="fb-wrong-item"><b>' + k + ')</b> ' + esc(q.why[k]) + '</div>').join('') + '</div>' : '') +
        '<div class="btn-row" style="margin-top:16px"><button class="btn" id="nextQ">' +
          (A.quiz.i + 1 >= A.quiz.ids.length ? 'Testi bitir' : 'Sıradaki soru →') + '</button></div>' +
      '</div>';

    $('#nextQ').addEventListener('click', () => {
      A.quiz.i++; A.quiz.picked = null;
      if (A.quiz.i >= A.quiz.ids.length) { finishQuiz(); return; }
      renderQuiz();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function finishQuiz() {
    const qz = A.quiz;
    A.quiz = null;
    if (qz.tid === 'karma' && A.quizNo) {
      A.db.meta.karmaDone = A.db.meta.karmaDone || {};
      A.db.meta.karmaDone[A.quizNo] = (qz.correct + qz.wrong);
      A.save();
    }
    const view = $('#view-topic');
    const done = qz.correct + qz.wrong;
    const pct = done ? Math.round((qz.correct / done) * 100) : 0;
    view.innerHTML =
      '<div class="study-top" style="margin-bottom:12px"><button class="btn ghost sm" id="backTopics">← Konular</button></div>' +
      '<div class="card" style="text-align:center;padding:32px 20px">' +
        '<div class="eyebrow">Tur bitti</div>' +
        '<h1 style="margin:6px 0">' + esc(qz.title) + '</h1>' +
        '<p class="muted" style="font-size:var(--text-sm)">' + done + ' soru · doğruluk %' + pct + '</p>' +
        '<div class="btn-row" style="justify-content:center">' +
          '<button class="btn" id="again">Tekrar çöz</button>' +
          '<button class="btn ghost" id="onlyWrong">Sadece yanlışlar</button>' +
          '<button class="btn ghost" id="backTopics2">Konulara dön</button>' +
        '</div>' +
      '</div>';
    $('#backTopics').addEventListener('click', () => A.showView('topics'));
    $('#backTopics2').addEventListener('click', () => A.showView('topics'));
    $('#again').addEventListener('click', () => startQuiz(qz.tid, qz.tid === 'karma' ? { limit: A.KARMA_SIZE } : {}));
    $('#onlyWrong').addEventListener('click', () => {
      const ids = qz.ids.filter(id => { const s = A.db.qstat[id]; return s && s.wrong > 0; });
      if (!ids.length) { A.toast('Yanlış işaretli soru yok'); return; }
      startQuiz(qz.tid, { ids: ids });
    });
  }

  /* ---------------- soru formu (kullanıcı eklemek isterse) ---------------- */
  A.openQuestionForm = function (tid, qid) {
    const q = qid ? A.db.questions.find(x => x.id === qid) : null;
    const opts = q ? q.opts.slice() : ['', '', '', '', ''];
    const keyItems = q && q.key && q.key.items ? q.key.items.join('\n') : '';
    const body =
      '<div class="modal-head"><div><div class="eyebrow">Soru</div><h2>' + (q ? 'Soruyu düzenle' : 'Yeni soru') + '</h2></div>' +
        '<button class="close" data-close aria-label="Kapat">✕</button></div>' +
      '<form id="qForm">' +
        '<label class="field"><span>Soru metni (boşluk için ______ kullan)</span>' +
          '<textarea name="stem" rows="4" required>' + esc(q ? q.stem : '') + '</textarea></label>' +
        '<span class="eyebrow">Seçenekler · doğru olanı işaretle</span>' +
        opts.map((o, i) =>
          '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px">' +
            '<input type="radio" name="ans" value="' + i + '"' + ((q ? q.answer : 0) === i ? ' checked' : '') + ' style="flex:none;width:18px;height:18px;accent-color:var(--accent)">' +
            '<span style="font-weight:900;width:14px">' + LET[i] + '</span>' +
            '<input name="o' + i + '" value="' + esc(o) + '" style="flex:1;background:var(--surface-2);border:1px solid var(--line-strong);border-radius:10px;padding:10px">' +
          '</div>').join('') +
        '<label class="field" style="margin-top:14px"><span>Kelime / kalıp kutusu (her satır bir madde)</span>' +
          '<textarea name="key" rows="3">' + esc(keyItems) + '</textarea></label>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn wide" type="submit">' + (q ? 'Kaydet' : 'Soruyu ekle') + '</button></div>' +
      '</form>';
    const m = A.modal(body);
    $('#qForm', m).addEventListener('submit', e => {
      e.preventDefault();
      const f = new FormData(e.target);
      const data = {
        topicId: tid,
        stem: String(f.get('stem') || '').trim(),
        opts: [0, 1, 2, 3, 4].map(i => String(f.get('o' + i) || '').trim()),
        answer: +(f.get('ans') || 0),
        key: { title: '', items: String(f.get('key') || '').split('\n').map(s => s.trim()).filter(Boolean) },
        ts: Date.now()
      };
      if (!data.stem) return;
      if (q) Object.assign(q, data); else A.db.questions.push(Object.assign({ id: 'q' + A.uid() }, data));
      A.save(); A.closeModal(); A.renderTopic(); A.toast(q ? 'Soru güncellendi' : 'Soru eklendi');
    });
  };

  /* ---------------- ikonlar ---------------- */
  function icoList() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>'; }
  function icoShuffle() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h4v4M20 4l-6 6M8 20H4v-4M4 20l6-6M20 20h-4v-4M16 16l4 4M4 4h4v4M8 8 4 4"/></svg>'; }
  function icoBulb() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11Z"/></svg>'; }

  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
})();
