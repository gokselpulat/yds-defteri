/* Çıkmış YDS soruları: liste, çözüm akışı, gerekçeli geri bildirim */
(function () {
  'use strict';
  var A = window.App, $ = A.$, esc = A.esc;
  var ALL = function () { return window.YDS_EXAMS || []; };
  var LET = 'ABCDE';

  A.examAll = ALL;
  A.examStat = function (id) {
    if (!A.db.examstat) A.db.examstat = {};
    if (!A.db.examstat[id]) A.db.examstat[id] = { seen: 0, correct: 0, wrong: 0 };
    return A.db.examstat[id];
  };
  A.examByTopic = function (tid) { return ALL().filter(function (q) { return q.topic === tid; }); };
  A.examWrong = function () {
    var st = A.db.examstat || {};
    return ALL().filter(function (q) { var s = st[q.id]; return s && s.wrong > 0; });
  };
  A.examCount = function (tid) { return A.examByTopic(tid).length; };

  var TOPICNAME = {};
  function tname(id) {
    if (!TOPICNAME[id]) {
      var t = (window.YDS_TOPICS || []).filter(function (x) { return x.id === id; })[0];
      TOPICNAME[id] = t ? t.name : id;
    }
    return TOPICNAME[id];
  }
  var EXAMS = [];
  (function () {
    var seen = {};
    ALL().forEach(function (q) { if (!seen[q.exam]) { seen[q.exam] = 1; EXAMS.push(q.exam); } });
  })();

  function prev(s) { return String(s || '').replace(/----/g, '____').slice(0, 120) + '…'; }
  function badge(q) {
    var st = (A.db.examstat || {})[q.id];
    if (!st || !st.seen) return '<span class="ex-badge">yeni</span>';
    if (st.wrong > 0) return '<span class="ex-badge no">yanlış</span>';
    return '<span class="ex-badge ok">doğru</span>';
  }

  /* ------------- merkez ------------- */
  A.openExams = function (filter) {
    A.exq = null;
    A.exFilter = filter || 'all';
    A.showView('exams');
  };

  A.renderExams = function () {
    var v = $('#view-exams');
    if (!v) return;
    if (A.exq) { v.innerHTML = quizHTML(); bindQuiz(); return; }

    var all = ALL();
    var wrong = A.examWrong().length;
    var solved = all.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return s && s.seen > 0; }).length;
    var good = all.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return s && s.correct > 0 && s.wrong === 0; }).length;

    var list = all;
    if (A.exFilter === 'wrong') list = all.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return s && s.wrong > 0; });
    if (A.exFilter === 'new') list = all.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return !s || !s.seen; });

    var groups = EXAMS.map(function (ex) {
      var qs = list.filter(function (q) { return q.exam === ex; });
      if (!qs.length) return '';
      return '<div class="card" style="margin-bottom:12px">' +
        '<div class="ex-head"><b>' + esc(ex) + '</b>' +
          '<span class="tiny muted">' + qs.length + ' soru</span>' +
          '<button class="btn ghost sm" data-solve="' + esc(ex) + '">Bu sınavı çöz</button></div>' +
        qs.map(function (q) {
          return '<button class="ex-row" data-id="' + esc(q.id) + '">' +
            '<span class="ex-no">' + q.no + '</span>' +
            '<span class="ex-txt"><b>' + esc(prev(q.stem)) + '</b><small>' + esc(tname(q.topic)) + '</small></span>' +
            badge(q) + '</button>';
        }).join('') +
      '</div>';
    }).join('');

    v.innerHTML =
      '<div class="study-top" style="margin-bottom:10px"><button class="btn ghost sm" id="backTopics">← Konular</button>' +
        '<span class="badge">çıkmış sorular</span></div>' +
      '<h1 style="margin-bottom:6px">Çıkmış YDS Soruları</h1>' +
      '<p class="tiny muted" style="margin-bottom:14px">' + EXAMS.length + ' sınav · ' + all.length + ' soru. Cevaplar ÖSYM kitapçıklarındaki resmî anahtarlarla aynı. Her soruda çözüm yolu, kalıp kutusu ve diğer dört şıkkın neden yanlış olduğu yazılı.</p>' +
      '<div class="ex-stats">' +
        '<div><b>' + solved + '</b><span>çözülen</span></div>' +
        '<div><b>' + good + '</b><span>doğru</span></div>' +
        '<div><b>' + wrong + '</b><span>hatırlatmada</span></div>' +
      '</div>' +
      '<div class="chips">' +
        ['all|Tümü', 'new|Çözülmemiş', 'wrong|Yanlışlarım'].map(function (x) {
          var k = x.split('|')[0];
          return '<button class="chip' + (A.exFilter === k ? ' on' : '') + '" data-filter="' + k + '">' + x.split('|')[1] + '</button>';
        }).join('') +
      '</div>' +
      (list.length ? groups : '<div class="empty">Bu filtrede soru yok. Filtreyi değiştir ya da yeni soru çözmeye başla.</div>');

    $('#backTopics').addEventListener('click', function () { A.showView('topics'); });
    A.$$('[data-filter]', v).forEach(function (b) {
      b.addEventListener('click', function () { A.exFilter = b.dataset.filter; A.renderExams(); });
    });
    A.$$('.ex-row', v).forEach(function (b) {
      b.addEventListener('click', function () {
        var ids = list.map(function (q) { return q.id; });
        A.startExam(ids, ids.indexOf(b.dataset.id));
      });
    });
    A.$$('[data-solve]', v).forEach(function (b) {
      b.addEventListener('click', function () {
        var ids = list.filter(function (q) { return q.exam === b.dataset.solve; }).map(function (q) { return q.id; });
        A.startExam(ids, 0);
      });
    });
  };

  /* ------------- çözüm ------------- */
  A.startExam = function (ids, i, back) {
    if (!ids || !ids.length) return;
    A.exq = { ids: ids, i: i || 0, picked: null, back: back || null };
    A.showView('exams');
    window.scrollTo({ top: 0 });
  };

  function leave() {
    var back = A.exq && A.exq.back;
    A.exq = null;
    if (back && back.tid) { A.topicId = back.tid; A.topicTab = 'cikmis'; A.showView('topic'); return; }
    A.renderExams();
  }

  function qById(id) { return ALL().filter(function (q) { return q.id === id; })[0]; }

  function quizHTML() {
    var q = qById(A.exq.ids[A.exq.i]);
    if (!q) return '<div class="empty">Soru bulunamadı.</div>';
    var total = A.exq.ids.length, i = A.exq.i;
    var pct = Math.round((i / total) * 100);
    return '<div class="study-top">' +
        '<button class="btn ghost sm" id="quitQuiz">← Çık</button>' +
        '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
        '<span class="tiny muted">' + (i + 1) + '/' + total + '</span>' +
      '</div>' +
      '<div class="ex-meta"><span class="pill">' + esc(q.exam) + ' · ' + q.no + '. soru</span>' +
        '<span class="pill">' + esc(tname(q.topic)) + '</span></div>' +
      '<div class="card">' +
        '<div class="qstem">' + esc(q.stem).replace(/\n/g, '<br>').replace(/_{3,}/g, '<span class="blank"></span>') + '</div>' +
        '<div class="opts" id="opts">' + q.opts.map(function (o, idx) {
          return '<button class="opt" data-i="' + idx + '"><span class="letter">' + LET[idx] + '</span><span>' + esc(o) + '</span></button>';
        }).join('') + '</div>' +
        '<div id="qfb"></div>' +
      '</div>';
  }

  function bindQuiz() {
    if (!A.exq) return;
    var q = qById(A.exq.ids[A.exq.i]);
    if (!q) return;
    var quit = $('#quitQuiz');
    if (quit) quit.addEventListener('click', function () { leave(); });
    A.$$('#opts .opt').forEach(function (b) {
      b.addEventListener('click', function () { answer(q, +b.dataset.i); });
    });
  }

  function answer(q, pick) {
    if (A.exq.picked != null) return;
    A.exq.picked = pick;
    var ok = pick === q.answer;
    var st = A.examStat(q.id);
    st.seen = (st.seen || 0) + 1;
    st.ts = Date.now();
    if (ok) st.correct = (st.correct || 0) + 1; else st.wrong = (st.wrong || 0) + 1;
    A.logStudy(ok ? 'correct' : 'wrong');
    A.save();

    A.$$('#opts .opt').forEach(function (b, idx) {
      b.disabled = true;
      if (idx === q.answer) b.classList.add('correct');
      else if (idx === pick) b.classList.add('wrong');
      else b.classList.add('dim');
    });

    var why = q.why || {};
    var fb = $('#qfb');
    fb.innerHTML =
      '<div class="feedback">' +
        '<div class="fb-head ' + (ok ? 'ok' : 'no') + '">' +
          (ok ? '✓ Tebrikler, doğru.' : '✕ Yanlış — doğru cevap: ' + LET[q.answer] + ') ' + esc(q.opts[q.answer])) +
          (!ok ? '<span class="reminder-flag">hatırlatma listesine eklendi</span>' : '') +
        '</div>' +
        '<div class="fb-block"><h4>Nasıl çözülür</h4><p>' + esc(q.cozum) + '</p></div>' +
        (q.kalip && q.kalip.length ? '<div class="fb-block"><h4>Kelime / kalıp kutusu</h4>' +
          q.kalip.map(function (k) { return '<p>• <b>' + esc(k[0]) + '</b> = ' + esc(k[1]) + '</p>'; }).join('') +
        '</div>' : '') +
        '<div class="fb-block"><h4>Diğer şıklar neden yanlış?</h4>' +
          q.opts.map(function (o, idx) {
            if (idx === q.answer) return '';
            var r = why[LET[idx]];
            return '<div class="fb-wrong-item"><b>' + LET[idx] + ')</b> ' + esc(o) + ' — ' + esc(r || 'bu seçenek cümlenin anlam ve yapısına oturmuyor.') + '</div>';
          }).join('') +
        '</div>' +
        '<div class="btn-row" style="margin-top:16px">' +
          '<button class="btn" id="nextQ">' + (A.exq.i + 1 >= A.exq.ids.length ? 'Bitir' : 'Sıradaki soru →') + '</button>' +
        '</div>' +
      '</div>';

    $('#nextQ').addEventListener('click', function () {
      A.exq.i++; A.exq.picked = null;
      if (A.exq.i >= A.exq.ids.length) { leave(); return; }
      A.renderExams();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ------------- konu sekmesi ------------- */
  A.examTopicHTML = function (tid) {
    var qs = A.examByTopic(tid);
    if (!qs.length) return '<div class="empty">Bu tipte henüz çıkmış soru eklenmedi.</div>';
    var wrong = qs.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return s && s.wrong > 0; }).length;
    return '<div class="card tight" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">' +
        '<div><b style="font-size:var(--text-sm)">' + qs.length + ' çıkmış soru</b>' +
          '<div class="tiny muted">' + (wrong ? wrong + ' tanesi hatırlatma listesinde' : 'gerçek sınav soruları, resmî cevaplar') + '</div></div>' +
        '<div class="btn-row"><button class="btn sm" id="solveAll">Hepsini çöz</button>' +
        (wrong ? '<button class="btn ghost sm" id="solveWrong">Sadece yanlışlar</button>' : '') + '</div>' +
      '</div>' +
      '<div class="wlist">' + qs.map(function (q) {
        return '<div class="wrow" style="cursor:default">' +
          '<span class="txt"><span class="w">' + esc(q.exam) + ' · ' + q.no + '. soru</span>' +
          '<div class="a">' + esc(prev(q.stem)) + '</div></span>' +
          '<span class="meta">' + badge(q) + ' <button class="btn ghost sm" data-solve1="' + esc(q.id) + '">Çöz</button></span></div>';
      }).join('') + '</div>';
  };

  A.bindExamTopic = function (tid) {
    var qs = A.examByTopic(tid);
    var ids = qs.map(function (q) { return q.id; });
    var all = $('#solveAll');
    if (all) all.addEventListener('click', function () { A.startExam(ids, 0, { tid: tid }); });
    var wr = $('#solveWrong');
    if (wr) wr.addEventListener('click', function () {
      var w = qs.filter(function (q) { var s = (A.db.examstat || {})[q.id]; return s && s.wrong > 0; });
      A.startExam(w.map(function (q) { return q.id; }), 0, { tid: tid });
    });
    A.$$('[data-solve1]').forEach(function (b) {
      b.addEventListener('click', function () { A.startExam([b.dataset.solve1], 0, { tid: tid }); });
    });
  };
})();
