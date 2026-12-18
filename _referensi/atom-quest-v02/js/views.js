/* Layar siswa: brand (imersif) + web shell */
(function () {
  var $ = AQ.$, S = function () { return AQ.S; }, esc = AQ.esc;

  function unlocked(n) { var s = S(); return !s.cfg.seq || n === 1 || s.done.indexOf(n - 1) >= 0; }
  function nextMateri() { var s = S(); for (var i = 1; i <= 6; i++) if (s.done.indexOf(i) < 0 && unlocked(i)) return i; return null; }
  function nuc(A, Z, sym) { return '<span class="nuc"><span class="ss"><sup>' + A + "</sup><sub>" + Z + "</sub></span>" + sym + "</span>"; }
  function charge(c) { return c === 0 ? "" : '<sup class="ch">' + (Math.abs(c) > 1 ? Math.abs(c) : "") + (c > 0 ? "+" : "−") + "</sup>"; }

  /* ================= BRAND ================= */
  AQ.route("/start", "brand", function (v) {
    v.innerHTML = '<div class="brand-screen start"><img class="logo" src="img/atom/atom-logo.webp" alt=""><h1 class="title">ATOM QUEST</h1><p class="tag">Petualangan Struktur Atom</p>' +
      '<button class="btn xl" id="go">START</button><a class="guru-link" href="#/guru-masuk">Masuk sebagai Guru</a>' +
      '<img class="c1" src="img/characters/boy.webp" alt=""><img class="c2" src="img/characters/girl.webp" alt=""></div>';
    $("#go").onclick = function () { AQ.go(AQ.hasProfile() ? "#/beranda" : "#/karakter"); };
  });

  AQ.route("/karakter", "brand", function (v) {
    var pick = S().avatar;
    v.innerHTML = '<div class="brand-screen"><h2 class="stitle">Pilih Karakter</h2><p class="hint">Pilih petualang yang akan menemanimu</p><div class="choices">' +
      ["boy", "girl"].map(function (c) { return '<button class="choice cpick" data-c="' + c + '" aria-pressed="false"><img src="img/characters/' + c + '.webp" alt="' + (c === "boy" ? "Petualang laki-laki" : "Petualang perempuan") + '"></button>'; }).join("") +
      '</div><div class="row center"><a class="btn ghost" href="#/start">Kembali</a><button class="btn" id="ok" disabled>Pilih</button></div></div>';
    function mark() { AQ.$$(".choice", v).forEach(function (b) { var on = b.dataset.c === pick; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); $("#ok").disabled = !pick; }
    AQ.$$(".choice", v).forEach(function (b) { b.onclick = function () { pick = b.dataset.c; mark(); }; });
    $("#ok").onclick = function () { S().avatar = pick; AQ.save(); AQ.go("#/nama"); }; mark();
  });

  AQ.route("/nama", "brand", function (v) {
    if (!S().avatar) return AQ.go("#/karakter");
    v.innerHTML = '<div class="brand-screen name"><div class="bubble big" id="bb">Halo, petualang! Siapa namamu?</div><img class="who" src="img/characters/' + S().avatar + '.webp" alt="">' +
      '<label class="sr" for="nm">Nama</label><input id="nm" class="field" maxlength="16" placeholder="Tulis namamu" autocomplete="off" value="' + esc(S().name) + '">' +
      '<div class="row center"><a class="btn ghost" href="#/karakter">Kembali</a><button class="btn" id="ok">Lanjut</button></div></div>';
    var nm = $("#nm"); nm.focus();
    function go() { var n = nm.value.trim(); if (n.length < 2) { $("#bb").textContent = "Namanya minimal 2 huruf, ya."; return; } S().name = n; AQ.save(); AQ.go("#/pilih-pet"); }
    $("#ok").onclick = go; nm.onkeydown = function (e) { if (e.key === "Enter") go(); };
  });

  AQ.route("/pilih-pet", "brand", function (v) {
    var pick = S().pet;
    v.innerHTML = '<div class="brand-screen"><h2 class="stitle">Pilih Telur Pet</h2><p class="hint">Telurnya akan menetas jadi sahabat belajarmu</p><div class="choices eggs">' +
      AQ.PETS.map(function (p) { return '<button class="choice egg" data-p="' + p.id + '" aria-pressed="false"><img src="img/pets/' + p.egg + '.webp" alt="Telur ' + p.label + '"><span>' + p.label + "</span></button>"; }).join("") +
      '</div><div class="row center"><a class="btn ghost" href="#/nama">Kembali</a><button class="btn" id="ok" disabled>Mulai</button></div></div>';
    function mark() { AQ.$$(".choice", v).forEach(function (b) { var on = b.dataset.p === pick; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); $("#ok").disabled = !pick; }
    AQ.$$(".choice", v).forEach(function (b) { b.onclick = function () { pick = b.dataset.p; mark(); }; });
    $("#ok").onclick = function () { var s = S(); s.pet = pick; s.petName = AQ.petById(pick).name; s.hatched = false; s.taps = 0; s.t = Date.now(); AQ.save(); AQ.go("#/beranda"); }; mark();
  });

  /* ================= BERANDA ================= */
  AQ.route("/beranda", "app", function (v) {
    var s = S(), nx = nextMateri(), nm = nx ? AQ.MATERI[nx - 1] : null, d = s.done.length;
    var badges = AQ.BADGES.map(function (b) { var on = s.badges.indexOf(b.id) >= 0; return '<div class="bd ' + (on ? "" : "off") + '" title="' + esc(b.how) + '"><i>' + AQ.ico(on ? "star" : "lock") + "</i>" + b.name + "</div>"; }).join("");
    var daily = s.daily.date === new Date().toISOString().slice(0, 10) ? s.daily : { concept: false, lab: false, game: false };
    function ms(ok, t, sub, xp) { return '<div class="mission ' + (ok ? "ok" : "") + '"><span class="ck">' + (ok ? AQ.ico("check", "sm") : "") + "</span><div><b>" + t + "</b><span>" + sub + '</span></div><span class="xpt">+' + xp + " XP</span></div>"; }
    var nodes = AQ.MATERI.map(function (m) {
      var done = s.done.indexOf(m.id) >= 0, now = m.id === nx, lock = !unlocked(m.id);
      return '<a class="node ' + (done ? "done" : now ? "now" : lock ? "lock" : "") + '" href="#/materi/' + m.id + '"><span class="dot">' + (done ? AQ.ico("check") : lock ? AQ.ico("lock") : m.id) + "</span><small>" + m.short + "</small></a>";
    }).join("");
    v.innerHTML = '<div class="hero"><div class="hero-text"><span class="label">' + (s.hatched ? "Lanjutkan petualangan" : "Petmu menunggu") + "</span><h1>Hei, " + esc(s.name) + "!<br>" + (s.hatched ? "Siap jelajahi atom?" : "Ada telur untukmu!") + "</h1><p>" +
      (nm ? "Selanjutnya: <b>Materi " + nm.id + ": " + nm.title + "</b>. Selesaikan untuk membuka materi berikutnya." : "Semua materi selesai. Saatnya tantang dirimu di kuis akhir.") +
      '</p><a class="btn" href="' + (nm ? "#/materi/" + nm.id : "#/kuis") + '">' + (d ? "Lanjutkan Belajar" : "Mulai Belajar") + " " + AQ.ico("right") + '</a><a class="btn ghost" href="#peta" id="toPeta">Lihat peta materi</a></div>' +
      '<div class="scene"><div class="say" id="say"></div><div class="floor"></div><img class="char" src="img/characters/' + s.avatar + '.webp" alt="Karaktermu"><div class="pet-wrap" id="petWrap"><img class="pet pet-live ' + (s.hatched ? "" : "egg") + '" id="heroPet" data-petimg src="' + AQ.pet.img() + '" alt="Petmu, ketuk untuk menyapa" tabindex="0" role="button"></div></div></div>' +
      '<div class="grid"><div class="stack"><div class="card" id="peta"><h2>Peta Petualangan</h2><p class="sub">' + d + " dari 6 materi selesai</p><div class=\"path\" style=\"--f:" + (d / 5) + '">' + nodes + "</div></div>" +
      '<div class="feat"><a href="#/lab"><span class="ico">' + AQ.ico("flask") + "</span><h3>Laboratorium</h3><span class=\"badge\">Atom Builder</span></a><a href=\"#/game\"><span class=\"ico\">" + AQ.ico("game") + "</span><h3>Game</h3><span class=\"badge\">3 game</span></a>" +
      '<a href="#/kuis"><span class="ico">' + AQ.ico("quiz") + "</span><h3>Kuis</h3><span class=\"badge " + (s.done.length < 6 && s.cfg.seq ? "lockd" : "") + '">' + (s.done.length < 6 && s.cfg.seq ? "Terkunci" : "Siap") + "</span></a></div></div>" +
      '<aside class="stack gam-only"><div class="card"><h2>Misi hari ini</h2>' + ms(daily.concept, "Baca 1 konsep", "Materi mana saja", 10) + ms(daily.lab, "Coba Atom Builder", "Selesaikan 1 tantangan", 20) + ms(daily.game, "Main 1 game", "Selesaikan 1 ronde", 15) + "</div>" +
      '<div class="card"><h2>Lencana</h2><p class="sub">' + s.badges.length + " dari " + AQ.BADGES.length + ' terkumpul</p><div class="badges">' + badges + "</div></div></aside></div>";
    var pet = $("#heroPet"); function sayIt() { $("#say").textContent = AQ.pet.say(); } sayIt();
    pet.onclick = function () { AQ.pet.tap(pet); sayIt(); };
    pet.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pet.click(); } };
    $("#toPeta").onclick = function (e) { e.preventDefault(); $("#peta").scrollIntoView({ behavior: "smooth" }); };
    /* pet berjalan pelan */
    if (s.hatched && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      var wrap = $("#petWrap"), dir = 1;
      var iv = setInterval(function () { dir = -dir; wrap.style.setProperty("--dx", (dir > 0 ? 0 : -60) + "px"); pet.style.transform = dir > 0 ? "" : "scaleX(-1)"; wrap.classList.add("walk"); setTimeout(function () { wrap.classList.remove("walk"); }, 1600); }, 9000);
      AQ.cleanup = function () { clearInterval(iv); };
    }
  });

  /* ================= MATERI ================= */
  function vizHTML(z) {
    if (!z) return "";
    if (z.t === "atom") return AQ.atomSVG(z.p, z.n, z.e) + "<small>" + z.cap + "</small>";
    return '<div class="big">' + esc(z.v) + "</div><small>" + z.cap + "</small>";
  }
  AQ.route("/materi", "app", function (v) {
    var s = S();
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Materi</b></div><h1 class="ptitle">Materi</h1><div class="mgrid">' + AQ.MATERI.map(function (m) {
      var done = s.done.indexOf(m.id) >= 0, lock = !unlocked(m.id), c = s.cp[m.id] || 0;
      return '<a class="card mcard ' + (lock ? "lock" : "") + '" href="#/materi/' + m.id + '"><span class="num ' + (done ? "d" : "") + '">' + (done ? AQ.ico("check") : lock ? AQ.ico("lock") : m.id) + "</span><h3>" + m.title + "</h3><span class=\"badge " + (lock ? "lockd" : "") + '">' + (done ? "Selesai" : lock ? "Selesaikan materi sebelumnya" : c ? "Lanjut konsep " + (c + 1) : m.concepts.length + " konsep") + "</span></a>";
    }).join("") + "</div>";
  });

  AQ.route("/materi/:n", "app", function (v, a) {
    var n = +a.n, m = AQ.MATERI[n - 1], s = S();
    if (!m) return AQ.go("#/materi");
    if (!unlocked(n)) { AQ.toast("Selesaikan Materi " + (n - 1) + " dulu, ya."); return AQ.go("#/materi"); }
    var idx = Math.min(s.cp[n] || 0, m.concepts.length - 1), phase = "read", qi = 0, right = 0, qs = [];
    function side() {
      return '<aside class="card side"><h3>Daftar Materi</h3>' + AQ.MATERI.map(function (x) {
        var d = s.done.indexOf(x.id) >= 0, l = !unlocked(x.id);
        return '<a class="' + (x.id === n ? "now " : "") + (l ? "lock " : "") + (d ? "done" : "") + '" href="#/materi/' + x.id + '"><span class="n">' + (d ? AQ.ico("check", "sm") : l ? AQ.ico("lock", "sm") : x.id) + "</span>" + x.short + "</a>";
      }).join("") + "</aside>";
    }
    function draw() {
      var body = "";
      if (phase === "read") {
        var c = m.concepts[idx], last = idx === m.concepts.length - 1;
        body = '<span class="label">Konsep ' + (idx + 1) + " dari " + m.concepts.length + '</span><div class="steps">' + m.concepts.map(function (_, i) { return '<i class="' + (i < idx ? "d" : i === idx ? "c" : "") + '"></i>'; }).join("") + "</div>" +
          '<div class="read"><div><h2>' + c.h + "</h2><ul>" + c.b.map(function (t) { return "<li>" + AQ.ico("check") + "<span>" + t + "</span></li>"; }).join("") + '</ul></div><div class="viz">' + vizHTML(c.viz) + "</div></div>" +
          '<div class="pager"><button class="btn ghost" id="prev" ' + (idx ? "" : "disabled") + ">" + AQ.ico("left") + ' Sebelumnya</button><button class="btn" id="next">' + (last ? "Cek Pemahaman" : "Lanjut " + AQ.ico("right")) + "</button></div>";
      } else if (phase === "check") {
        var q = qs[qi];
        body = '<span class="label">Cek pemahaman ' + (qi + 1) + " dari " + qs.length + '</span><h2 class="qtext">' + q.q + '</h2><div class="opts">' + q.opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + o.t + "</button>"; }).join("") + '</div><div id="fb" class="fb" hidden></div>';
      } else {
        var ok = right >= 2, was = s.done.indexOf(n) >= 0;
        body = '<div class="center result"><h2>' + (ok ? "Materi selesai!" : "Hampir!") + "</h2><p class=\"sub\">Benar " + right + " dari " + qs.length + (ok ? (was ? "" : ". Materi berikutnya terbuka.") : ". Perlu minimal 2 benar. Baca ulang lalu coba lagi.") + '</p><div class="row center">' +
          (ok ? (n < 6 ? '<a class="btn" href="#/materi/' + (n + 1) + '">Materi ' + (n + 1) + " " + AQ.ico("right") + '</a>' : '<a class="btn" href="#/kuis">Ke Kuis Akhir</a>') + '<a class="btn ghost" href="#/beranda">Beranda</a>' : '<button class="btn ghost" id="reread">Baca ulang</button><button class="btn" id="retry">Coba lagi</button>') + "</div></div>";
      }
      v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <a href="#/materi">Materi</a> / <b>Materi ' + n + "</b></div><div class=\"m-layout\">" + side() + '<div class="card main"><h3 class="mtitle">' + m.title + "</h3>" + body + "</div></div>";
      bind();
    }
    function bind() {
      if (phase === "read") {
        var pv = $("#prev"), nx = $("#next");
        pv.onclick = function () { idx--; s.cp[n] = idx; AQ.save(); draw(); window.scrollTo(0, 0); };
        nx.onclick = function () {
          AQ.mission("concept");
          if (idx < m.concepts.length - 1) { idx++; s.cp[n] = idx; AQ.save(); draw(); window.scrollTo(0, 0); }
          else { qs = AQ.shuffle(m.check).map(function (c) { return { q: c.q, e: c.e, opts: AQ.shuffle(c.o.map(function (t, i) { return { t: t, ok: i === 0 }; })) }; }); qi = 0; right = 0; phase = "check"; draw(); }
        };
      } else if (phase === "check") {
        AQ.$$(".opt", v).forEach(function (b) {
          b.onclick = function () {
            var q = qs[qi], o = q.opts[+b.dataset.i], fb = $("#fb");
            AQ.$$(".opt", v).forEach(function (x, i) { x.disabled = true; if (q.opts[i].ok) x.classList.add("good"); });
            if (o.ok) { right++; AQ.pet.react("correct"); } else { b.classList.add("bad"); AQ.pet.react("wrong"); }
            fb.hidden = false; fb.className = "fb " + (o.ok ? "ok" : "no"); fb.innerHTML = "<b>" + (o.ok ? "Tepat!" : "Belum tepat.") + "</b> " + q.e + '<br><button class="btn" id="nq">' + (qi < qs.length - 1 ? "Lanjut" : "Lihat hasil") + "</button>";
            $("#nq").onclick = function () {
              if (qi < qs.length - 1) { qi++; draw(); }
              else {
                phase = "res";
                if (right >= 2 && s.done.indexOf(n) < 0) { s.done.push(n); s.cp[n] = 0; AQ.save(); if (n === 1) AQ.badge("explorer"); if (s.done.length === 6) AQ.toast("Semua materi selesai. Kuis akhir terbuka."); draw(); AQ.addXP(50, "Materi " + n + " selesai"); AQ.pet.celebrate(); return; }
                draw(); if (right >= 2) AQ.pet.celebrate();
              }
            };
          };
        });
      } else {
        var rr = $("#reread"), rt = $("#retry");
        if (rr) rr.onclick = function () { idx = 0; phase = "read"; draw(); };
        if (rt) rt.onclick = function () { qs = AQ.shuffle(m.check).map(function (c) { return { q: c.q, e: c.e, opts: AQ.shuffle(c.o.map(function (t, i) { return { t: t, ok: i === 0 }; })) }; }); qi = 0; right = 0; phase = "check"; draw(); };
      }
    }
    draw();
  });

  /* ================= LAB ================= */
  var CHAL = [
    { id: "na", t: "Bangun atom netral Natrium-23", p: 11, n: 12, e: 11 },
    { id: "mg", t: "Bangun ion Mg²⁺ dengan nomor massa 24", p: 12, n: 12, e: 10 },
    { id: "cl", t: "Bangun ion Cl⁻ dengan nomor massa 35", p: 17, n: 18, e: 18 },
    { id: "c14", t: "Bangun isotop Karbon-14 yang netral", p: 6, n: 8, e: 6 }
  ];
  AQ.route("/lab", "app", function (v) {
    var st = { p: 1, n: 0, e: 1 }, ci = 0, s = S(); s.labDone = s.labDone || [];
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Laboratorium</b></div><h1 class="ptitle">Atom Builder</h1><div class="lab"><div class="card"><div class="viz lab-viz" id="lviz"></div></div><div class="card"><div class="ctrls" id="ctrls"></div><div id="info" class="info"></div></div></div>' +
      '<div class="card chal gam-only"><h2>Tantangan</h2><p id="ct" class="sub"></p><div class="row"><button class="btn" id="chk">Periksa</button><button class="btn ghost" id="nxt">Tantangan lain</button></div><p id="cres" class="sub" aria-live="polite"></p></div>';
    function row(k, label, min, max) { return '<div class="ctrl"><span>' + label + '</span><button class="rb" data-k="' + k + '" data-d="-1" aria-label="Kurangi ' + label + '">−</button><b id="v' + k + '">' + st[k] + '</b><button class="rb" data-k="' + k + '" data-d="1" aria-label="Tambah ' + label + '">+</button></div>'; }
    $("#ctrls").innerHTML = row("p", "Proton", 1, 20) + row("n", "Neutron", 0, 26) + row("e", "Elektron", 0, 24);
    function upd() {
      var el = AQ.EL[st.p], A = st.p + st.n, ch = st.p - st.e;
      $("#vp").textContent = st.p; $("#vn").textContent = st.n; $("#ve").textContent = st.e;
      $("#lviz").innerHTML = AQ.atomSVG(st.p, st.n, st.e) + '<div class="sym">' + nuc(A, st.p, el.sym) + charge(ch) + "</div>";
      $("#info").innerHTML = "<h3>" + el.name + "</h3><dl><dt>Nomor atom (Z)</dt><dd>" + st.p + "</dd><dt>Nomor massa (A)</dt><dd>" + A + "</dd><dt>Jenis</dt><dd>" + (ch === 0 ? "Atom netral" : ch > 0 ? "Kation (" + ch + "+)" : "Anion (" + Math.abs(ch) + "−)") +
        "</dd><dt>Konfigurasi Bohr</dt><dd>" + AQ.bohr(st.e).join(", ") + "</dd><dt>Konfigurasi kuantum</dt><dd>" + (st.e ? AQ.quantum(st.e) : "–") + "</dd></dl>";
    }
    AQ.$$(".rb", v).forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.k, lim = { p: [1, 20], n: [0, 26], e: [0, 24] }[k];
        st[k] = Math.max(lim[0], Math.min(lim[1], st[k] + +b.dataset.d)); upd();
      };
    });
    function chal(keep) { $("#ct").textContent = "Misi: " + CHAL[ci].t + (s.labDone.indexOf(CHAL[ci].id) >= 0 ? " (sudah selesai)" : ""); if (!keep) $("#cres").textContent = ""; }
    $("#nxt").onclick = function () { ci = (ci + 1) % CHAL.length; chal(); };
    $("#chk").onclick = function () {
      var c = CHAL[ci], ok = st.p === c.p && st.n === c.n && st.e === c.e;
      $("#cres").textContent = ok ? "Benar! Atommu sudah sesuai." : "Belum sesuai. Cek lagi jumlah proton, neutron, dan elektron.";
      if (ok) { AQ.pet.react("correct"); if (s.labDone.indexOf(c.id) < 0) { s.labDone.push(c.id); s.labBuilt = true; AQ.save(); AQ.badge("scientist"); AQ.addXP(30, "tantangan lab"); } AQ.mission("lab"); chal(true); } else AQ.pet.react("wrong");
    };
    upd(); chal();
  });

  /* ================= GAME ================= */
  var MASS = [0, 1, 4, 7, 9, 11, 12, 14, 16, 19, 20, 23, 24, 27, 28, 31, 32, 35, 40, 39, 40];
  var POOL = [["C", 6, 12], ["C", 6, 13], ["C", 6, 14], ["N", 7, 14], ["N", 7, 15], ["O", 8, 16], ["O", 8, 17], ["O", 8, 18], ["F", 9, 19], ["Ne", 10, 20], ["Ne", 10, 22], ["Na", 11, 23], ["Mg", 12, 24], ["Mg", 12, 26], ["Al", 13, 27], ["Si", 14, 28], ["Si", 14, 30], ["P", 15, 31], ["S", 16, 32], ["Cl", 17, 35], ["Cl", 17, 37], ["Ar", 18, 40], ["K", 19, 39], ["K", 19, 40], ["Ca", 20, 40], ["B", 5, 11], ["Be", 4, 9], ["Li", 3, 7]];
  function rel(a, b) {
    if (a[1] === b[1] && a[2] !== b[2]) return 0; if (a[2] === b[2] && a[1] !== b[1]) return 1;
    if (a[2] - a[1] === b[2] - b[1] && a[1] !== b[1]) return 2; return 3;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  var GAMES = {
    a: { name: "Isotop Kilat", desc: "Tentukan hubungan dua nuklida", gen: function () {
      var want = Math.floor(Math.random() * 4), x, y, t = 0;
      do { x = pick(POOL); y = pick(POOL); t++; } while ((x === y || rel(x, y) !== want) && t < 300);
      var r = rel(x, y);
      return { q: 'Hubungan ' + nuc(x[2], x[1], x[0]) + " dan " + nuc(y[2], y[1], y[0]) + "?", o: ["Isotop", "Isobar", "Isoton", "Bukan ketiganya"], a: r, fixed: true,
        e: ["Z sama, A berbeda: isotop.", "A sama, Z berbeda: isobar.", "Neutron sama (A − Z): isoton.", "Tidak memenuhi syarat isotop, isobar, maupun isoton."][r] };
    } },
    b: { name: "Konfigurasi Kilat", desc: "Pilih konfigurasi Bohr yang benar", gen: function () {
      var z = 3 + Math.floor(Math.random() * 18), ok = AQ.bohr(z), key = ok.join(", "), set = {}, opts = [key]; set[key] = 1;
      var tries = 0; while (opts.length < 4 && tries++ < 80) {
        var c = ok.slice(); if (c.length < 2) c.push(0);
        var i = Math.floor(Math.random() * c.length), j = Math.random() < 0.5 ? i + 1 : i - 1; if (j < 0 || j >= c.length) continue;
        var d = Math.random() < 0.5 ? 1 : -1; c[i] += d; c[j] -= d; if (c.some(function (x, k) { return x < 0 || (x === 0 && k < c.length - 1); })) continue;
        while (c.length && c[c.length - 1] === 0) c.pop(); var k = c.join(", "); if (!set[k]) { set[k] = 1; opts.push(k); }
      }
      while (opts.length < 4) opts.push((z + opts.length) + "");
      return { q: "Konfigurasi elektron " + AQ.EL[z].name + " (Z = " + z + ")?", o: opts, a: 0, e: AQ.EL[z].sym + ": " + key + "." };
    } },
    c: { name: "Hitung Partikel", desc: "Hitung neutron atau elektron", gen: function () {
      var z = 3 + Math.floor(Math.random() * 18), A = MASS[z], ch = pick([0, 0, 1, -1, 2]), asks = Math.random() < 0.5 ? "n" : "e";
      if (z < 6 && ch === 2) ch = 1; var ans = asks === "n" ? A - z : z - ch, set = {}, opts = [ans]; set[ans] = 1;
      [1, -1, 2, -2, 3].forEach(function (d) { var x = ans + d; if (opts.length < 4 && x >= 0 && !set[x]) { set[x] = 1; opts.push(x); } });
      return { q: "Berapa " + (asks === "n" ? "neutron" : "elektron") + " pada " + nuc(A, z, AQ.EL[z].sym) + charge(ch) + "?", o: opts.map(String), a: 0, e: asks === "n" ? "n = A − Z = " + A + " − " + z + " = " + ans + "." : "e = Z − muatan = " + z + " − (" + ch + ") = " + ans + "." };
    } }
  };
  AQ.route("/game", "app", function (v) {
    var s = S();
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Game</b></div><h1 class="ptitle">Game</h1><div class="mgrid">' + Object.keys(GAMES).map(function (k, i) {
      return '<a class="card mcard" href="#/game/' + k + '"><span class="num">' + AQ.ico("game") + "</span><h3>Game " + (i + 1) + ": " + GAMES[k].name + "</h3><p class=\"sub\">" + GAMES[k].desc + '</p><span class="badge">Skor terbaik ' + (s.game[k] || 0) + "/8</span></a>";
    }).join("") + "</div>";
  });
  AQ.route("/game/:k", "app", function (v, a) {
    var g = GAMES[a.k], s = S(); if (!g) return AQ.go("#/game");
    var r = 0, score = 0, cur;
    function round() {
      cur = g.gen(); var opts = cur.o.map(function (t, i) { return { t: t, ok: i === cur.a }; }); if (!cur.fixed) opts = AQ.shuffle(opts);
      v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <a href="#/game">Game</a> / <b>' + g.name + '</b></div><div class="card gcard"><div class="gtop"><span class="label">Ronde ' + (r + 1) + " dari 8</span><span class=\"label\">Skor " + score + '</span></div><h2 class="qtext">' + cur.q + '</h2><div class="opts">' +
        opts.map(function (o, i) { return '<button class="opt" data-i="' + i + '">' + o.t + "</button>"; }).join("") + '</div><div id="fb" class="fb" hidden></div></div>';
      AQ.$$(".opt", v).forEach(function (b) {
        b.onclick = function () {
          var o = opts[+b.dataset.i]; AQ.$$(".opt", v).forEach(function (x, i) { x.disabled = true; if (opts[i].ok) x.classList.add("good"); });
          if (o.ok) { score++; AQ.pet.react("correct"); } else { b.classList.add("bad"); AQ.pet.react("wrong"); }
          var fb = $("#fb"); fb.hidden = false; fb.className = "fb " + (o.ok ? "ok" : "no"); fb.innerHTML = "<b>" + (o.ok ? "Benar!" : "Salah.") + "</b> " + cur.e + '<br><button class="btn" id="nx">' + (r < 7 ? "Lanjut" : "Selesai") + "</button>";
          $("#nx").onclick = function () { r++; if (r < 8) round(); else finish(); };
        };
      });
    }
    function finish() {
      var old = s.game[a.k] || 0, gain = Math.max(0, score - old) * 3; if (score > old) s.game[a.k] = score; AQ.save();
      v.innerHTML = '<div class="card center result"><h2>Skor ' + score + " / 8</h2><p class=\"sub\">" + (score >= 7 ? "Keren sekali!" : score >= 4 ? "Lumayan, coba lagi untuk skor lebih tinggi." : "Ayo baca materinya lagi, lalu coba lagi.") + '</p><div class="row center"><button class="btn" id="again">Main lagi</button><a class="btn ghost" href="#/game">Pilih game</a></div></div>';
      $("#again").onclick = function () { r = 0; score = 0; round(); };
      if (score >= 7) { AQ.badge("gamer"); AQ.pet.celebrate(); }
      AQ.mission("game"); if (gain) AQ.addXP(gain, "skor baru");
    }
    round();
  });

  /* ================= KUIS AKHIR ================= */
  AQ.route("/kuis", "app", function (v) {
    var s = S(), ok = !s.cfg.seq || s.done.length === 6;
    var q = s.quiz.last;
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Kuis</b></div><h1 class="ptitle">Kuis Akhir</h1><div class="card center"><p>' + s.cfg.n + " soal pilihan ganda. KKM <b>" + s.cfg.kkm + "</b>." + (s.cfg.kelas ? " Kelas " + esc(s.cfg.kelas) + "." : "") + "</p>" +
      (ok ? '<button class="btn" id="st">Mulai Kuis</button>' : '<p class="sub">Selesaikan 6 materi dulu (' + s.done.length + "/6).</p>") + (q ? '<p class="sub">Terakhir: ' + q.pct + " · terbaik: " + s.quiz.best + '</p><button class="btn ghost" id="ex">Unduh hasil untuk guru</button>' : "") + "</div>";
    if (ok) $("#st").onclick = start; if (q) $("#ex").onclick = AQ.exportResult;
    function start() {
      var items = AQ.shuffle(AQ.BANK).slice(0, s.cfg.n).map(function (b) { return { id: b.id, q: b.q, e: b.e, opts: AQ.shuffle(b.o.map(function (t, i) { return { t: t, ok: i === 0 }; })), pick: -1 }; });
      var i = 0;
      function draw() {
        var it = items[i];
        v.innerHTML = '<div class="card gcard"><div class="gtop"><span class="label">Soal ' + (i + 1) + " dari " + items.length + '</span></div><div class="steps">' + items.map(function (_, k) { return '<i class="' + (k < i ? "d" : k === i ? "c" : "") + '"></i>'; }).join("") + '</div><h2 class="qtext">' + it.q + '</h2><div class="opts">' + it.opts.map(function (o, k) { return '<button class="opt" data-i="' + k + '">' + o.t + "</button>"; }).join("") + "</div></div>";
        AQ.$$(".opt", v).forEach(function (b) { b.onclick = function () { it.pick = +b.dataset.i; b.classList.add("sel"); setTimeout(function () { i++; i < items.length ? draw() : done(); }, 220); }; });
      }
      function done() {
        var right = items.filter(function (it) { return it.opts[it.pick] && it.opts[it.pick].ok; }).length, pct = Math.round(right * 100 / items.length), pass = pct >= s.cfg.kkm, first = s.quiz.best === null || s.quiz.best < s.cfg.kkm;
        var ans = {}; items.forEach(function (it) { ans[it.id] = it.opts[it.pick] && it.opts[it.pick].ok ? 1 : 0; });
        s.quiz.attempts++; s.quiz.best = Math.max(s.quiz.best || 0, pct); s.quiz.last = { pct: pct, right: right, n: items.length, ans: ans, t: Date.now() }; AQ.save();
        v.innerHTML = '<div class="card center result"><h2>Nilai ' + pct + "</h2><p class=\"sub\">Benar " + right + " dari " + items.length + " · " + (pass ? "Lulus (KKM " + s.cfg.kkm + ")" : "Belum mencapai KKM " + s.cfg.kkm) + '</p><div class="row center"><button class="btn" id="ex">Unduh hasil untuk guru</button><button class="btn ghost" id="rv">Lihat pembahasan</button><a class="btn ghost" href="#/beranda">Beranda</a></div></div><div id="rev"></div>';
        $("#ex").onclick = AQ.exportResult;
        $("#rv").onclick = function () { $("#rev").innerHTML = items.map(function (it, n) { var good = it.opts[it.pick] && it.opts[it.pick].ok; return '<div class="card rev ' + (good ? "ok" : "no") + '"><b>' + (n + 1) + ". " + it.q + "</b><br>Jawabanmu: " + (it.opts[it.pick] ? it.opts[it.pick].t : "–") + "<br>Kunci: " + it.opts.filter(function (o) { return o.ok; })[0].t + "<br><small>" + it.e + "</small></div>"; }).join(""); };
        if (pass) { AQ.pet.celebrate(); if (first) { AQ.badge("master"); AQ.addXP(100, "lulus kuis akhir"); } }
      }
      draw();
    }
  });

  AQ.exportResult = function () {
    var s = S(), data = { app: "atomquest", v: 2, nama: s.name, kelas: s.cfg.kelas || "", kkm: s.cfg.kkm, materi: s.done.slice().sort(), xp: s.xp, level: AQ.level(), kuis: s.quiz.last ? { nilai: s.quiz.last.pct, benar: s.quiz.last.right, jumlah: s.quiz.last.n, jawaban: s.quiz.last.ans } : null, game: s.game, waktu: new Date().toISOString() };
    var b = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "hasil_atomquest_" + s.name.replace(/[^\w]+/g, "_") + ".json"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    AQ.toast("Berkas hasil diunduh. Kirim ke gurumu.");
  };

  /* ================= PET ================= */
  AQ.route("/pet", "app", function (v) {
    var s = S(), p = AQ.petById(s.pet);
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Pet</b></div><h1 class="ptitle">Pet Saya</h1><div class="grid2"><div class="card petcard"><div class="scene2"><div class="say" id="say"></div><div class="floor"></div><div class="pet-wrap"><img class="pet pet-live ' + (s.hatched ? "" : "egg") + '" id="bigPet" data-petimg src="' + AQ.pet.img() + '" alt="Petmu" tabindex="0" role="button" style="--sc:' + AQ.pet.scale() + '"></div></div></div>' +
      '<div class="card"><h2>' + esc(s.petName || p.name) + '</h2><p class="sub">' + p.label + " · " + (s.hatched ? "Level " + AQ.level() : "Masih telur") + '</p><div id="stats"></div><div class="row"><button class="btn" id="f">Beri makan (5 koin)</button><button class="btn ghost" id="pl">Main</button></div><p class="sub">Petmu tumbuh seiring levelmu naik. Pet Shop (aksesori) menyusul di versi berikutnya.</p></div></div>';
    function stats() { $("#stats").innerHTML = "<small>Senang</small><div class=\"bar\"><i style=\"width:" + Math.round(s.happy) + '%"></i></div><small>Kenyang</small><div class="bar g"><i style="width:' + Math.round(s.food) + '%"></i></div>'; $("#say").textContent = AQ.pet.say(); }
    var pet = $("#bigPet"); pet.onclick = function () { AQ.pet.tap(pet); stats(); }; pet.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pet.click(); } };
    $("#f").onclick = function () { AQ.pet.feed(); stats(); }; $("#pl").onclick = function () { AQ.pet.play(); stats(); }; stats();
  });

  /* ================= PROFIL ================= */
  AQ.route("/profil", "app", function (v) {
    var s = S();
    v.innerHTML = '<div class="crumb"><a href="#/beranda">Beranda</a> / <b>Profil</b></div><h1 class="ptitle">Profil</h1><div class="grid2"><div class="card center"><img class="pf" src="img/characters/' + s.avatar + '.webp" alt=""><h2>' + esc(s.name) + '</h2><p class="sub">Level ' + AQ.level() + " · " + s.xp + " XP · " + s.coins + " koin</p><p class=\"sub\">" + s.done.length + " dari 6 materi selesai" + (s.quiz.best !== null ? " · nilai kuis terbaik " + s.quiz.best : "") + '</p><div class="row center"><button class="btn ghost" id="ex">Unduh hasil untuk guru</button></div></div>' +
      '<div class="card"><h2>Kode Kelas</h2><p class="sub">' + (s.cfg.kelas ? "Aktif: kelas " + esc(s.cfg.kelas) + ", KKM " + s.cfg.kkm + "." : "Masukkan kode dari gurumu (opsional).") + '</p><div class="row"><input id="kc" class="field" placeholder="AQ1-XA-75-1-10-1-.." autocomplete="off"><button class="btn" id="kcb">Pakai</button></div><p id="kcm" class="sub" aria-live="polite"></p>' +
      '<hr><h2>Data</h2><button class="btn ghost danger" id="rs">Hapus data &amp; mulai ulang</button></div></div>';
    $("#ex").onclick = AQ.exportResult;
    $("#kcb").onclick = function () { var c = AQ.parseCode($("#kc").value); if (!c) { $("#kcm").textContent = "Kode tidak valid. Periksa lagi penulisannya."; return; } Object.assign(s.cfg, c); AQ.save(); AQ.hud(); $("#kcm").textContent = "Kode diterima: kelas " + c.kelas + ", KKM " + c.kkm + "."; };
    $("#rs").onclick = function () { AQ.confirm("Hapus semua progres dan mulai dari awal?", "Hapus", function () { AQ.reset(); AQ.go("#/start"); }); };
  });
})();
