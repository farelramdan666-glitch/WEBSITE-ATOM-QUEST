/* Inti: state, XP, toast, modal, animasi pet, kode kelas, router */
(function () {
  var KEY = "atomquest.v2", GKEY = "atomquest.guru.v2";

  function today() { return new Date().toISOString().slice(0, 10); }
  function blank() {
    return { v: 2, avatar: null, name: "", pet: null, petName: "", hatched: false, xp: 0, coins: 20, cp: {}, done: [], labBuilt: false,
      game: { a: 0, b: 0, c: 0 }, quiz: { best: null, attempts: 0, last: null }, badges: [], feeds: 0, happy: 80, food: 70, t: Date.now(),
      cfg: { kelas: "", kkm: 75, seq: true, n: 10, gam: true }, daily: { date: today(), concept: false, lab: false, game: false }, minimized: false };
  }
  function safeGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } }

  var S = safeGet(KEY);
  AQ.S = S = Object.assign(blank(), S || {});
  AQ.save = function () { safeSet(KEY, AQ.S); };
  AQ.reset = function () { try { localStorage.removeItem(KEY); } catch (e) {} AQ.S = blank(); S = AQ.S; };
  AQ.hasProfile = function () { return !!(S.name && S.pet && S.avatar); };
  AQ.guru = safeGet(GKEY) || { pin: null, salt: null, rec: null, imported: [], cfg: { kelas: "", kkm: 75, seq: true, n: 10, gam: true } };
  AQ.saveGuru = function () { safeSet(GKEY, AQ.guru); };

  /* ---------- util ---------- */
  AQ.$ = function (s, r) { return (r || document).querySelector(s); };
  AQ.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  AQ.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  AQ.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  AQ.ico = function (n, cls) { return '<svg class="i ' + (cls || "") + '"><use href="#i-' + n + '"/></svg>'; };
  AQ.level = function () { return Math.floor(S.xp / 100) + 1; };
  AQ.gam = function () { return S.cfg.gam !== false; };

  /* ---------- toast & modal ---------- */
  AQ.toast = function (msg, kind) {
    var box = AQ.$("#toasts"), t = document.createElement("div");
    t.className = "toast " + (kind || ""); t.innerHTML = msg; box.appendChild(t);
    setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 400); }, 2600);
  };
  AQ.modal = function (html, opts) {
    opts = opts || {};
    var m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.innerHTML = '<div class="box">' + html + "</div>";
    document.body.appendChild(m);
    function close() { m.remove(); document.removeEventListener("keydown", esc); if (opts.onClose) opts.onClose(); }
    function esc(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", esc);
    m.addEventListener("click", function (e) { if (e.target === m || e.target.closest("[data-close]")) close(); });
    var f = AQ.$("button, input", m); if (f) f.focus();
    return { el: m, close: close };
  };
  AQ.confirm = function (msg, yes, cb) {
    var m = AQ.modal("<h2>" + msg + '</h2><div class="row end"><button class="btn ghost" data-close>Batal</button><button class="btn" id="cfYes">' + (yes || "Ya") + "</button></div>");
    AQ.$("#cfYes", m.el).onclick = function () { m.close(); cb(); };
  };

  /* ---------- XP, koin, badge ---------- */
  AQ.addXP = function (n, why) {
    if (!AQ.gam()) return;
    var before = AQ.level(); S.xp += n; S.coins += Math.ceil(n / 5);
    AQ.toast("+" + n + " XP" + (why ? " · " + why : ""), "xp");
    if (AQ.level() > before) {
      AQ.pet.celebrate();
      AQ.modal('<div class="center"><h2>Naik level!</h2><p class="sub">Kamu sekarang Level ' + AQ.level() + '. Petmu makin besar.</p><button class="btn" data-close>Lanjut</button></div>');
    }
    AQ.save(); AQ.hud();
  };
  AQ.badge = function (id) {
    if (!AQ.gam() || S.badges.indexOf(id) >= 0) return;
    S.badges.push(id); var b = AQ.BADGES.filter(function (x) { return x.id === id; })[0];
    AQ.toast("Lencana baru: <b>" + b.name + "</b>", "badge"); AQ.save();
  };
  AQ.mission = function (k) {
    if (S.daily.date !== today()) S.daily = { date: today(), concept: false, lab: false, game: false };
    if (S.daily[k]) return; S.daily[k] = true; AQ.addXP({ concept: 10, lab: 20, game: 15 }[k], "misi harian");
  };
  AQ.hud = function () {
    var lv = AQ.level(), pct = S.xp % 100;
    AQ.$$("[data-hud=lv]").forEach(function (e) { e.textContent = "Lv " + lv; });
    AQ.$$("[data-hud=xpbar]").forEach(function (e) { e.style.width = pct + "%"; });
    AQ.$$("[data-hud=coins]").forEach(function (e) { e.textContent = S.coins; });
    AQ.$$("[data-hud=avatar]").forEach(function (e) { e.src = "img/characters/" + (S.avatar || "boy") + ".webp"; });
    document.body.classList.toggle("no-gam", !AQ.gam());
  };

  /* ---------- SVG atom ---------- */
  AQ.atomSVG = function (p, n, e) {
    var shells = AQ.bohr(e), size = 260, c = size / 2, svg = '<svg class="atom" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="Atom dengan ' + p + " proton, " + n + " neutron, " + e + ' elektron">';
    var R0 = 34, step = 24;
    shells.forEach(function (cnt, i) {
      var r = R0 + (i + 1) * step - (shells.length > 3 ? 4 * i : 0);
      svg += '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="#9bb8e8" stroke-width="1.5" stroke-dasharray="3 4"/>';
      svg += '<g class="orb" style="animation-duration:' + (7 + i * 4) + 's">';
      for (var k = 0; k < cnt; k++) {
        var a = (k / cnt) * Math.PI * 2;
        svg += '<circle cx="' + (c + r * Math.cos(a)).toFixed(1) + '" cy="' + (c + r * Math.sin(a)).toFixed(1) + '" r="5.5" fill="#0a6af0" stroke="#fff" stroke-width="1.5"/>';
      }
      svg += "</g>";
    });
    var total = Math.min(p + n, 40), pp = Math.round(total * p / (p + n || 1)), pts = [];
    for (var i = 0; i < total; i++) {
      var ang = i * 2.4, rad = 4.2 * Math.sqrt(i + 1) * (total > 20 ? 0.8 : 1);
      pts.push('<circle cx="' + (c + rad * Math.cos(ang)).toFixed(1) + '" cy="' + (c + rad * Math.sin(ang)).toFixed(1) + '" r="' + (total > 20 ? 4.5 : 6) + '" fill="' + (i % 2 === 0 && pp > 0 && i / 2 < pp ? "#f25555" : "#aab3c9") + '" stroke="#fff" stroke-width="1"/>');
    }
    return svg + pts.join("") + "</svg>";
  };

  /* ---------- Kode kelas ---------- */
  function chk(s) { var t = 0; for (var i = 0; i < s.length; i++) t += s.charCodeAt(i) * (i + 1); return (t % 1296).toString(36).toUpperCase().padStart(2, "0"); }
  AQ.makeCode = function (c) {
    var k = (c.kelas || "KELAS").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "KELAS";
    var base = "AQ1-" + k + "-" + c.kkm + "-" + (c.seq ? 1 : 0) + "-" + c.n + "-" + (c.gam ? 1 : 0);
    return base + "-" + chk(base);
  };
  AQ.parseCode = function (str) {
    var s = String(str || "").trim().toUpperCase(), a = s.split("-");
    if (a.length !== 7 || a[0] !== "AQ1") return null;
    if (chk(a.slice(0, 6).join("-")) !== a[6]) return null;
    var kkm = +a[2], n = +a[4];
    if (!(kkm >= 0 && kkm <= 100) || !(n >= 3 && n <= AQ.BANK.length)) return null;
    return { kelas: a[1], kkm: kkm, seq: a[3] === "1", n: n, gam: a[5] === "1" };
  };

  /* ---------- Hash PIN ---------- */
  AQ.hash = function (txt, salt) {
    var s = salt + ":" + txt;
    if (window.crypto && crypto.subtle) {
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)).then(function (b) {
        return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, "0"); }).join("");
      });
    }
    var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return Promise.resolve("f" + (h >>> 0).toString(16));
  };
  AQ.rand = function (n) { var c = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", o = ""; for (var i = 0; i < n; i++) o += c[Math.floor(Math.random() * c.length)]; return o; };

  /* ---------- Router ---------- */
  var routes = [];
  AQ.route = function (pattern, mode, fn) {
    var keys = [], re = new RegExp("^" + pattern.replace(/:(\w+)/g, function (_, k) { keys.push(k); return "([^/]+)"; }) + "$");
    routes.push({ re: re, keys: keys, mode: mode, fn: fn });
  };
  AQ.go = function (h) { if (location.hash === h) AQ.render(); else location.hash = h; };
  AQ.render = function () {
    var path = (location.hash || "#/start").slice(1) || "/start", view = AQ.$("#view");
    for (var i = 0; i < routes.length; i++) {
      var m = routes[i].re.exec(path); if (!m) continue;
      var r = routes[i], args = {}; r.keys.forEach(function (k, j) { args[k] = decodeURIComponent(m[j + 1]); });
      if (r.mode === "app" && !AQ.hasProfile()) { location.hash = "#/start"; return; }
      document.body.dataset.mode = r.mode; document.body.dataset.route = path.split("/")[1];
      if (AQ.cleanup) { AQ.cleanup(); AQ.cleanup = null; }
      view.innerHTML = ""; view.className = "view v-" + path.split("/")[1];
      r.fn(view, args);
      AQ.$$(".links a, .tab").forEach(function (a) { a.classList.toggle("on", a.getAttribute("href").split("/")[1] === path.split("/")[1]); });
      window.scrollTo(0, 0); AQ.hud(); AQ.pet.sync();
      var h = AQ.$("h1, h2", view); if (h) { h.setAttribute("tabindex", "-1"); }
      return;
    }
    location.hash = "#/start";
  };
  window.addEventListener("hashchange", AQ.render);
})();
