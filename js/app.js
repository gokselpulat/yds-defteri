/* Uygulama kabuğu: gezinme, bugün ekranı, ayarlar, kurulum rehberi */
(function () {
  'use strict';
  const A = window.App;
  const $ = A.$, esc = A.esc;

  // Ana ekrana kurulum isteği (Chrome / Edge / Samsung Internet)
  window.addEventListener('beforeinstallprompt', ev => {
    ev.preventDefault();
    A.installPrompt = ev;
    if (A.view === 'settings') A.renderSettings();
  });
  window.addEventListener('appinstalled', () => { A.installPrompt = null; A.toast('Ana ekrana kuruldu'); });

  const VIEWS = {
    today: () => A.renderToday(),
    words: () => A.renderWords(),
    study: () => A.renderStudy(),
    topics: () => A.renderTopics(),
    topic: () => A.renderTopic(),
    exams: () => A.renderExams(),
    settings: () => A.renderSettings()
  };

  A.showView = function (name) {
    A.view = name;
    A.$$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + name));
    A.$$('.tabbar button').forEach(b => {
      const target = b.dataset.view;
      const on = target === name || ((name === 'topic' || name === 'exams') && target === 'topics');
      b.classList.toggle('on', on);
    });
    if (VIEWS[name]) VIEWS[name]();
    A.renderTop();
  };

  /* ---------------- BUGÜN ---------------- */
  A.renderToday = function () {
    const view = $('#view-today');
    const c = A.counts();
    const log = A.logToday();
    const goal = A.db.meta.dailyGoal || 15;
    const pct = Math.min(100, Math.round((log.words / goal) * 100));
    const wrongQ = A.wrongQuestions();
    const exW = A.examWrong ? A.examWrong().length : 0;
    const hardWords = A.activeWords().filter(w => { const s = A.db.srs[w.id]; return s && s.st && s.st <= 2; });
    const h = new Date().getHours();
    const selam = h < 6 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
    const dateStr = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

    const doneQ = (log.correct || 0) + (log.wrong || 0);
    const tasks = [
      { ok: log.words >= 10, t: '10 kelime tekrarı', s: log.words + '/10' },
      { ok: doneQ >= 5, t: '5 soru çöz', s: doneQ + '/5' },
      { ok: log.words >= goal, t: 'Günlük hedef (' + goal + ')', s: log.words + '/' + goal }
    ];

    view.innerHTML =
      '<div class="card">' +
        '<div class="hero">' +
          '<div><div class="eyebrow">' + dateStr + '</div>' +
            '<h1>' + selam + '. Bugün 15 dakika yeter.</h1>' +
            '<p class="lead">' + (c.due ? c.due + ' kelime tekrar bekliyor.' : 'Tekrar bekleyen yok — yeni kelimelere geçebilirsin.') + '</p>' +
          '</div>' +
          ring(pct, log.words, goal) +
        '</div>' +
        '<div class="btn-row" style="margin-top:18px">' +
          '<button class="btn" id="goStudy">Çalışmaya başla</button>' +
          '<button class="btn ghost" id="goAdd">+ Kelime ekle</button>' +
        '</div>' +
      '</div>' +

      '<div class="stats" style="margin-bottom:16px">' +
        '<div class="stat"><b>' + c.total + '</b><span>toplam kelime</span></div>' +
        '<div class="stat"><b>' + c.due + '</b><span>tekrar bekleyen</span></div>' +
        '<div class="stat"><b>' + c.learned + '</b><span>öğrenilen</span></div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="eyebrow" style="margin-bottom:10px">Bugünün planı</div>' +
        tasks.map(t => '<div class="set-row" style="padding:9px 0">' +
          '<div class="lbl" style="display:flex;align-items:center;gap:10px">' +
            '<span style="width:18px;height:18px;border-radius:50%;border:1.5px solid ' + (t.ok ? 'var(--good)' : 'var(--line-strong)') + ';background:' + (t.ok ? 'var(--good)' : 'transparent') + ';display:grid;place-items:center;flex:none"></span>' +
            '<b style="' + (t.ok ? 'opacity:.55' : '') + '">' + t.t + '</b></div>' +
          '<span class="tiny muted">' + t.s + '</span></div>').join('') +
      '</div>' +

      (hardWords.length || wrongQ.length || exW ?
      '<div class="card">' +
        '<div class="eyebrow">Hatırlatma listesi</div>' +
        '<h2 style="margin:4px 0 8px">' + (hardWords.length + wrongQ.length + exW) + ' madde seni bekliyor</h2>' +
        '<p class="tiny muted" style="margin-bottom:12px">' + hardWords.length + ' zor kelime · ' + wrongQ.length + ' kendi sorun · ' + exW + ' çıkmış soru</p>' +
        '<div class="btn-row">' +
          (hardWords.length ? '<button class="btn sm" id="hardStudy">Zor kelimeleri çalış</button>' : '') +
          (wrongQ.length ? '<button class="btn ghost sm" id="wrongQs">Yanlış soruları gör</button>' : '') +
          (exW ? '<button class="btn ghost sm" id="wrongEx">Çıkmış yanlışları (' + exW + ')</button>' : '') +
        '</div>' +
      '</div>' : '') +

      '<div class="quick">' +
        '<a href="#" data-nav="topics"><div class="tile">' + icoBook() + '<b>Konular</b><span>10 soru tipi + dil bilgisi, taktikleriyle</span></div></a>' +
        '<a href="#" data-nav="words"><div class="tile">' + icoList() + '<b>Kelimeler</b><span>' + c.total + ' kelime, ara ve düzenle</span></div></a>' +
        '<a href="#" data-nav="settings"><div class="tile">' + icoCloud() + '<b>Senkron</b><span>' + (A.db.meta.cloudUrl ? 'açık — cihazlar aynı veriyi kullanıyor' : 'kur: PC ve telefon aynı olsun') + '</span></div></a>' +
        '<a href="#" id="guideTile"><div class="tile">' + icoHelp() + '<b>Nasıl kullanılır</b><span>adım adım kurulum ve çalışma düzeni</span></div></a>' +
      '</div>' +

      (!A.db.meta.cloudUrl ? '<div class="callout warn" style="margin-top:16px"><span class="eyebrow">Önemli</span>Şu an veriler yalnızca bu cihazda. Telefon ve PC’de aynı veriyi görmek için <b>Ayarlar → Bulut senkron</b> bölümündeki 5 adımı bir kez yapman yeterli.</div>' : '');

    $('#goStudy').addEventListener('click', () => { A.session = null; A.showView('study'); });
    $('#goAdd').addEventListener('click', () => A.openWordForm(null));
    const hs = $('#hardStudy');
    if (hs) hs.addEventListener('click', () => {
      A.studySetup.filter = 'hard';
      A.startSession({ filter: 'hard', count: 20, mode: 'w2m' });
    });
    const we = $('#wrongEx');
    if (we) we.addEventListener('click', () => A.openExams('wrong'));
    const wq = $('#wrongQs');
    if (wq) wq.addEventListener('click', () => {
      const first = A.wrongQuestions()[0];
      if (first) A.openTopic(first.topic);
    });
    A.$$('[data-nav]', view).forEach(a => a.addEventListener('click', e => { e.preventDefault(); A.showView(a.dataset.nav); }));
    const gt = $('#guideTile');
    if (gt) gt.addEventListener('click', e => { e.preventDefault(); A.openGuide(); });
  };

  function ring(pct, val, goal) {
    const r = 38, c = 2 * Math.PI * r;
    const off = c - (c * pct) / 100;
    return '<div class="ring"><svg viewBox="0 0 92 92">' +
      '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--surface-3)" stroke-width="7"/>' +
      '<circle cx="46" cy="46" r="' + r + '" fill="none" stroke="var(--accent)" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"/>' +
      '</svg><div class="val">' + val + '<small>/ ' + goal + '</small></div></div>';
  }

  /* ---------------- AYARLAR ---------------- */
  function offlineCard() {
    const swOk = 'serviceWorker' in navigator;
    const ready = swOk && (A.swReady || !!navigator.serviceWorker.controller);
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const fileMode = location.protocol === 'file:';
    return '<div class="card">' +
      '<div class="eyebrow" style="margin-bottom:8px">Çevrimdışı ve kurulum</div>' +
      '<h2 style="margin-bottom:6px">' + (fileMode ? 'Tek dosya sürümü' : ready ? 'İnternetsiz çalışmaya hazır' : 'Çevrimdışı hazırlanıyor') + '</h2>' +
      '<p class="tiny muted">Bir kez çevrimiçi açtıktan sonra bu cihaz uygulamayı önbelleğe alır; uçakta, metroda, internet kesildiğinde de kelime ve sorular açılır. Cevapların ve yıldızların cihazda saklanır, internet gelince buluta gider.</p>' +
      '<div class="btn-row">' +
        '<button class="btn sm" id="installBtn">' + (standalone ? 'Kurulu' : 'Ana ekrana kur') + '</button>' +
        '<button class="btn ghost sm" id="swUpdate">Güncellemeyi denetle</button>' +
        '<a class="btn ghost sm" href="yds-defteri-tek-dosya.html" download>Tek dosya sürümünü indir</a>' +
      '</div>' +
      '<div class="tiny" style="margin-top:8px">Durum: ' + (fileMode ? 'dosyadan açıldı (internet gerekmez)' : ready ? 'önbellek tamam' : 'ilk açılışta tamamlanır') + (standalone ? ' · uygulama olarak açık' : '') + '</div>' +
      '<hr class="sep">' +
      '<details><summary class="tiny" style="cursor:pointer;font-weight:800">Telefona ve bilgisayara kurma adımları</summary>' +
        '<ol class="tiny" style="padding-left:1.1rem;line-height:1.8;margin-top:8px">' +
          '<li><b>Android (Samsung Internet):</b> sayfayı aç → alttaki ≡ menüsü → <b>Sayfayı ekle</b> → <b>Ana ekrana ekle</b>. Simge ana ekrana düşer, tam ekran açılır.</li>' +
          '<li><b>Android (Chrome):</b> sağ üstteki ⋮ → <b>Uygulamayı yükle</b> / <b>Ana ekrana ekle</b>.</li>' +
          '<li><b>iPhone / iPad (Safari):</b> alttaki <b>Paylaş</b> → <b>Ana Ekrana Ekle</b>.</li>' +
          '<li><b>Windows / Mac (Chrome, Edge):</b> adres çubuğunun sağındaki <b>yükle</b> simgesi → Yükle. Masaüstünde ayrı pencere olur.</li>' +
          '<li><b>İnternetsiz kullanım:</b> uygulamayı bir kez aç, “önbellek tamam” yazısını gör; sonrasında internet olmadan da açılır.</li>' +
        '</ol>' +
      '</details>' +
    '</div>';
  }

  A.renderSettings = function () {
    const view = $('#view-settings');
    const m = A.db.meta;
    const c = A.counts();
    const st = A.cloud;

    view.innerHTML =
      '<div class="section-head" style="margin-top:0"><div><h1>Ayarlar</h1>' +
        '<div class="tiny muted">' + c.total + ' kelime · ' + A.db.questions.filter(q => !q.del).length + ' soru · ' + (A.storageOk ? 'bu cihazda kayıtlı' : 'kayıt kapalı') + '</div></div></div>' +

      '<div class="card">' +
        '<div class="eyebrow" style="margin-bottom:6px">Bulut senkron</div>' +
        '<h2 style="margin-bottom:6px">' + (m.cloudUrl ? 'Bağlı' : 'Henüz kurulmadı') + '</h2>' +
        '<p class="tiny muted">Aynı adresi ve oda kodunu iki cihaza da girdiğinde, PC’de eklediğin kelime telefonda da görünür. Veriler Google Firebase üzerinde, senin kendi projende durur.</p>' +
        '<label class="field"><span>Veritabanı adresi (https://…firebaseio.com)</span>' +
          '<input id="cloudUrl" value="' + esc(m.cloudUrl || '') + '" placeholder="https://yds-defter-default-rtdb.firebaseio.com" autocapitalize="off" spellcheck="false"></label>' +
        '<label class="field"><span>Oda kodu (iki cihazda aynı olacak, kendin uydur)</span>' +
          '<input id="room" value="' + esc(m.room || '') + '" placeholder="ornek-9f3k2" autocapitalize="off" spellcheck="false"></label>' +
        '<div class="btn-row">' +
          '<button class="btn" id="syncNowBtn">' + (st.busy ? 'Senkronize ediliyor…' : 'Bağlan ve senkronize et') + '</button>' +
          '<button class="btn ghost" id="syncOff">Bağlantıyı kes</button>' +
        '</div>' +
        '<div class="tiny" style="margin-top:10px;color:' + (st.status === 'err' ? 'var(--accent)' : 'var(--muted)') + '">' +
          (st.status === 'err' ? 'Hata: ' + esc(st.error) : st.status === 'ok' ? 'Son senkron: ' + new Date(st.lastSync).toLocaleTimeString('tr-TR') : 'Durum: bekliyor') + '</div>' +
        '<hr class="sep">' +
        '<details><summary class="tiny" style="cursor:pointer;font-weight:800">Firebase’i 2 dakikada kurma adımları</summary>' +
          '<ol class="tiny" style="padding-left:1.1rem;line-height:1.7;margin-top:8px">' +
            '<li><b>console.firebase.google.com</b> adresine gir, Google hesabınla oturum aç.</li>' +
            '<li>“Proje oluştur” → bir isim ver (ör. yds-defter) → Analytics’i kapat → Oluştur.</li>' +
            '<li>Sol menüden <b>Build → Realtime Database → Create Database</b>.</li>' +
            '<li>Konum seç, “<b>Start in test mode</b>” ile başlat.</li>' +
            '<li>Üstte çıkan adresi kopyala: <code>https://…-default-rtdb.firebaseio.com</code>. Bu adresi yukarıdaki kutuya yapıştır.</li>' +
            '<li>Oda kodu olarak kendine bir kelime yaz (ör. <code>peder-yds</code>) ve iki cihazda da aynısını kullan.</li>' +
            '<li>Test modu 30 gün sonra kapanır: <b>Rules</b> sekmesine <code>{"rules":{".read":true,".write":true}}</code> yazıp Publish’e bas. Bir daha kapanmaz.</li>' +
          '</ol>' +
        '</details>' +
      '</div>' +

      '<div class="card">' +
        '<div class="eyebrow" style="margin-bottom:8px">Çalışma</div>' +
        '<div class="set-row"><div class="lbl"><b>Günlük kelime hedefi</b><span>halka bu sayıya göre dolar</span></div>' +
          '<input class="num" type="number" id="goalInput" min="5" max="200" value="' + (m.dailyGoal || 15) + '"></div>' +
        '<div class="set-row"><div class="lbl"><b>Kelimeyi sesli oku</b><span>kartta hoparlör düğmesi</span></div>' +
          '<button class="switch ' + (m.sound ? 'on' : '') + '" id="soundSw"><i></i></button></div>' +
        '<div class="set-row"><div class="lbl"><b>Görünüm</b><span>açık / koyu</span></div>' +
          '<div class="segmented" style="width:190px">' +
            ['auto', 'light', 'dark'].map(v => '<button data-theme="' + v + '" class="' + (m.theme === v ? 'on' : '') + '">' + ({ auto: 'Otomatik', light: 'Açık', dark: 'Koyu' }[v]) + '</button>').join('') +
          '</div></div>' +
      '</div>' +

      '<div class="card">' +
        '<div class="eyebrow" style="margin-bottom:8px">Yedek ve veri</div>' +
        '<p class="tiny muted">Ayda bir yedek indir; telefon değiştirirken veya bir şey ters giderse geri yükle.</p>' +
        '<div class="btn-row">' +
          '<button class="btn ghost sm" id="backupBtn">Yedek indir (.json)</button>' +
          '<button class="btn ghost sm" id="restoreBtn">Yedekten yükle</button>' +
          '<button class="btn ghost sm" id="importQB">Soru dosyası yükle</button>' +
        '</div>' +
        '<input type="file" id="restoreFile" accept="application/json,.json" hidden>' +
        '<input type="file" id="qbFile" accept="application/json,.json" hidden>' +
        '<hr class="sep">' +
        '<button class="btn ghost sm" id="guideBtn">Nasıl kullanılır? (adım adım rehber)</button>' +
        '<button class="btn ghost sm" id="resetBtn" style="color:var(--accent)">Her şeyi sıfırla</button>' +
      '</div>' +

      offlineCard() +

      '<div class="card tight"><div class="tiny muted">YDS Defteri · kişisel çalışma aracı · reklamsız, takip yok. Veriler senin cihazında ve (kurduysan) senin Firebase projende tutulur.</div></div>';

    $('#cloudUrl').addEventListener('change', e => { A.db.meta.cloudUrl = e.target.value.trim(); A.save(true); });
    $('#room').addEventListener('change', e => { A.db.meta.room = e.target.value.trim(); A.save(true); });
    $('#syncNowBtn').addEventListener('click', async () => {
      A.db.meta.cloudUrl = $('#cloudUrl').value.trim();
      A.db.meta.room = $('#room').value.trim() || 'oda';
      A.save(true);
      if (!A.db.meta.cloudUrl) { A.toast('Önce adresi gir'); return; }
      await A.syncNow(false);
      A.renderSettings();
    });
    $('#syncOff').addEventListener('click', () => {
      A.db.meta.cloudUrl = ''; A.save(true); A.cloud.status = 'off'; A.renderSyncChip(); A.renderSettings(); A.toast('Bulut bağlantısı kesildi');
    });
    $('#goalInput').addEventListener('change', e => { A.db.meta.dailyGoal = Math.max(5, Math.min(200, +e.target.value || 15)); A.save(); });
    $('#soundSw').addEventListener('click', e => { A.db.meta.sound = !A.db.meta.sound; A.save(); e.currentTarget.classList.toggle('on', A.db.meta.sound); });
    A.$$('[data-theme]', view).forEach(b => b.addEventListener('click', () => { A.setTheme(b.dataset.theme); A.renderSettings(); }));

    $('#backupBtn').addEventListener('click', () => {
      A.download('yds-defter-yedek-' + A.today() + '.json', A.exportData());
      A.toast('Yedek indirildi');
    });
    $('#restoreBtn').addEventListener('click', () => $('#restoreFile').click());
    $('#restoreFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const data = JSON.parse(ev.target.result);
          if (!data.words) throw new Error('geçersiz');
          if (!confirm('Yedekteki ' + data.words.length + ' kelime mevcut veriyle birleştirilsin mi?')) return;
          A.db = A.merge(A.db, data);
          A.save(true); A.renderToday(); A.renderSettings(); A.toast('Yedek yüklendi');
        } catch (err) { A.toast('Dosya okunamadı'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });
    $('#importQB').addEventListener('click', () => $('#qbFile').click());
    $('#qbFile').addEventListener('change', e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = ev => {
        try {
          const list = JSON.parse(ev.target.result);
          const arr = Array.isArray(list) ? list : list.questions || [];
          let n = 0;
          arr.forEach(q => {
            if (!q.stem || !q.opts || !q.topicId) return;
            A.db.questions.push(Object.assign({ id: 'q' + A.uid(), ts: Date.now(), wrongs: [], key: { items: [] } }, q));
            n++;
          });
          A.save(true); A.renderTopics(); A.toast(n + ' soru yüklendi');
        } catch (err) { A.toast('Dosya okunamadı'); }
      };
      r.readAsText(f);
      e.target.value = '';
    });
    $('#guideBtn').addEventListener('click', () => A.openGuide());
    const inst = $('#installBtn');
    if (inst) inst.addEventListener('click', async () => {
      if (!A.installPrompt) { A.toast('Tarayıcı menüsünden “Ana ekrana ekle” yap'); return; }
      A.installPrompt.prompt();
      const res = await A.installPrompt.userChoice;
      if (res && res.outcome === 'accepted') A.toast('Kurulum başladı');
      A.installPrompt = null;
    });
    const upd = $('#swUpdate');
    if (upd) upd.addEventListener('click', async () => {
      if (!('serviceWorker' in navigator)) { A.toast('Bu tarayıcı çevrimdışı kaydı desteklemiyor'); return; }
      A.toast('Güncelleme denetleniyor…');
      try {
        const reg = A.swReg || await navigator.serviceWorker.getRegistration();
        if (!reg) { location.reload(); return; }
        await reg.update();
        if (reg.waiting) reg.waiting.postMessage('skip-waiting');
        setTimeout(() => location.reload(), 900);
      } catch (e) { A.toast('Güncelleme alınamadı, interneti kontrol et'); }
    });
    $('#resetBtn').addEventListener('click', () => {
      if (!confirm('Tüm kelime, soru ve tekrar geçmişi silinecek. Emin misin?')) return;
      localStorage.removeItem('yds.defter.v1');
      location.reload();
    });
  };

  /* ---------------- REHBER ---------------- */
  A.openGuide = function () {
    const body =
      '<div class="modal-head"><div><div class="eyebrow">Baştan sona</div><h2>Nasıl kullanılır</h2></div>' +
        '<button class="close" data-close>✕</button></div>' +
      '<div class="lesson">' +
        '<h3>1 · Telefona kurulum (Samsung Internet)</h3>' +
        '<div class="guide-step"><div class="n">1</div><p>Bu sayfanın bağlantısını telefonda <b>Samsung Internet</b> ile aç.</p></div>' +
        '<div class="guide-step"><div class="n">2</div><p>Sağ alttaki <b>üç çizgi (≡)</b> menüsüne dokun → <b>Sayfayı ekle</b> → <b>Ana ekrana ekle</b>.</p></div>' +
        '<div class="guide-step"><div class="n">3</div><p>Artık ana ekranda bir simge var; her açtığında uygulama gibi tam ekran açılır, internetsiz de çalışır.</p></div>' +
        '<h3>2 · Bilgisayara kurulum</h3>' +
        '<div class="guide-step"><div class="n">1</div><p>Chrome/Edge’de aynı bağlantıyı aç. Yer imlerine ekle (Ctrl+D).</p></div>' +
        '<div class="guide-step"><div class="n">2</div><p>İstersen adres çubuğundaki <b>yükle</b> simgesiyle masaüstü uygulaması olarak da kurabilirsin.</p></div>' +
        '<h3>3 · Verilerin ortak olması (5 dakika, bir kez)</h3>' +
        '<div class="guide-step"><div class="n">1</div><p>Ayarlar → Bulut senkron bölümünü aç, içindeki 7 adımı uygula (Firebase).</p></div>' +
        '<div class="guide-step"><div class="n">2</div><p>Çıkan adresi ve oda kodunu <b>telefonda da</b> aynı yere yaz. İki cihaz artık aynı defteri kullanır.</p></div>' +
        '<div class="guide-step"><div class="n">3</div><p>PC’de kelime eklediğinde birkaç saniye içinde telefona geçer; telefonda çalıştığın yıldızlar da PC’ye gelir.</p></div>' +
        '<h3>4 · Günlük düzen (15 dakika)</h3>' +
        '<ul>' +
          '<li><b>5 dk:</b> Bugün ekranı → <b>Çalışmaya başla</b> (20 kart, karışık). Bilmediğinde İpucu’yu kullan, uydurma.</li>' +
          '<li><b>5 dk:</b> Konular → bir başlık seç → Konu ve Taktik sekmelerini oku, 5-10 soru çöz.</li>' +
          '<li><b>5 dk:</b> Yeni kelime ekle (Modadil kitabından, okuduğun metinden). Kelimeyi cümlesiyle ekle.</li>' +
        '</ul>' +
        '<div class="callout"><span class="eyebrow">Yıldız mantığı</span>1–2 yıldız = sık tekrar (5 dakika / 1 gün). 3 = 3 gün. 4 = 1 hafta. 5 = 3 hafta. Dürüst oy ver; her şeye 5 verirsen sistem seni terk eder.</div>' +
        '<h3>5 · Soru ekleme</h3>' +
        '<p>Konular → başlık → Sorular sekmesi → <b>+ Soru</b>. Soru metninde boşluk için <code>______</code> yaz, doğru şıkkı işaretle, kalıp kutusuna kelimeleri, açıklama kutusuna yapıyı, alttaki beş kutuya da her yanlış şıkkın gerekçesini yaz. Yanlış yaptığın soru otomatik olarak hatırlatma listesine düşer.</p>' +
        '<h3>6 · Yedek</h3>' +
        '<p>Ayarlar → <b>Yedek indir</b>. Ayda bir yap; telefon değiştirirsen bu dosyayı yükle, her şey geri gelir.</p>' +
      '</div>';
    A.modal(body);
  };

  /* ---------------- başlat ---------------- */
  function bindNav() {
    A.$$('.tabbar button').forEach(b => b.addEventListener('click', () => {
      if (b.dataset.view === 'study') A.session = null;
      if (b.dataset.view === 'topics') { A.quiz = null; A.topicsMode = 'hub'; }
      A.showView(b.dataset.view);
      window.scrollTo({ top: 0 });
    }));
    $('#themeBtn').addEventListener('click', () => {
      const order = ['auto', 'light', 'dark'];
      const cur = A.db.meta.theme || 'auto';
      const next = order[(order.indexOf(cur) + 1) % 3];
      A.setTheme(next);
      A.toast('Tema: ' + ({ auto: 'otomatik', light: 'açık', dark: 'koyu' }[next]));
    });
    $('#streakChip').addEventListener('click', () => A.showView('today'));
  }

  function init() {
    A.load();
    A.applyTheme();
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if ((A.db.meta.theme || 'auto') === 'auto') A.applyTheme();
    });
    bindNav();
    A.renderSyncChip();
    A.showView('today');
    if (!A.storageOk) {
      A.modal('<div class="modal-head"><div><h2>Kayıt kapalı görünüyor</h2></div><button class="close" data-close>✕</button></div>' +
        '<p>Bu sayfa uygulama içinde gömülü açıldığı için tarayıcı yerel kayda izin vermiyor olabilir. Bağlantıyı <b>yeni sekmede</b> aç (ya da ana ekrana ekle); verilerin kalıcı olur.</p>');
    }
    // arka plandan dönünce senkron
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && A.db.meta.cloudUrl) A.syncNow(true);
    });
    if (A.db.meta.cloudUrl) A.syncNow(true);
    try {
      const localHost = ['localhost', '127.0.0.1'].indexOf(location.hostname) >= 0;
      if ('serviceWorker' in navigator && window.isSecureContext && (location.protocol === 'https:' || localHost)) {
        navigator.serviceWorker.register('sw.js').then(reg => {
          A.swReg = reg;
          navigator.serviceWorker.ready.then(() => {
            A.swReady = true;
            if (A.view === 'settings') A.renderSettings();
          });
          reg.update().catch(() => {});
        }).catch(() => {});
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  function icoBook() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5v14a2 2 0 0 1 2-2h12V3H6a2 2 0 0 0-2 2Z"/><path d="M18 21H6a2 2 0 0 1-2-2"/></svg>'; }
  function icoList() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>'; }
  function icoCloud() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5-1A4 4 0 0 1 18 18H7Z"/></svg>'; }
  function icoHelp() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7v.5"/><path d="M12 17h.01"/></svg>'; }
})();
