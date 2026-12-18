/* Pet pendamping: animasi, perawatan, widget melayang */
(function () {
  var S = function () { return AQ.S; };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function tick() {
    var s = S(), h = (Date.now() - s.t) / 3600000;
    if (h > 0.02) { s.happy = clamp(s.happy - 3 * h); s.food = clamp(s.food - 4 * h); s.t = Date.now(); }
  }

  var P = AQ.pet = {
    scale: function () { return 0.85 + Math.min(AQ.level() - 1, 5) * 0.03; },
    img: function () { return AQ.petImg(S().pet, S().hatched); },
    mood: function () {
      var s = S(); if (!s.hatched) return "egg";
      if (s.food < 25) return "lapar"; if (s.happy < 30) return "sedih"; return s.happy > 70 ? "senang" : "biasa";
    },
    say: function () {
      var s = S(), m = P.mood(), nm = s.petName || AQ.petById(s.pet).name;
      if (m === "egg") return "Ketuk telurku 3 kali, ya!";
      if (m === "lapar") return nm + " lapar. Beri makan, yuk!";
      if (m === "sedih") return "Ajak " + nm + " main sebentar, yuk.";
      var left = AQ.MATERI.length - s.done.length;
      return left ? "Ayo lanjut, " + s.name + "! Tinggal " + left + " materi lagi." : "Hebat, semua materi selesai! Saatnya kuis akhir.";
    },
    /* efek */
    emote: function (el, kind, n) {
      if (!el || reduce) return;
      var r = el.getBoundingClientRect(), sym = { heart: "♥", star: "★", zzz: "Z", food: "●" }[kind] || "♥";
      for (var i = 0; i < (n || 3); i++) {
        var e = document.createElement("span"); e.className = "emote " + kind; e.textContent = sym;
        e.style.left = (r.left + r.width / 2 + Math.random() * 60 - 30) + "px"; e.style.top = (r.top + r.height * 0.2) + "px";
        e.style.animationDelay = (i * 0.12) + "s"; document.body.appendChild(e);
        setTimeout(function (x) { x.remove(); }.bind(null, e), 1500);
      }
    },
    anim: function (el, cls) {
      if (!el || reduce) return; el.classList.remove("jump", "shake"); void el.offsetWidth; el.classList.add(cls);
      setTimeout(function () { el.classList.remove(cls); }, 600);
    },
    targets: function () { return AQ.$$(".pet-live:not([hidden])").filter(function (e) { return e.offsetParent !== null; }); },
    react: function (kind) {
      P.targets().forEach(function (el) {
        if (kind === "correct") { P.anim(el, "jump"); P.emote(el, "heart", 2); }
        else if (kind === "wrong") { P.anim(el, "shake"); }
        else { P.anim(el, "jump"); P.emote(el, "star", 5); }
      });
    },
    celebrate: function () { P.react("celebrate"); },

    /* perawatan */
    feed: function () {
      var s = S(); if (!s.hatched) return AQ.toast("Telurnya belum menetas.");
      if (s.coins < 5) return AQ.toast("Koin kurang. Belajar dulu untuk dapat koin.");
      s.coins -= 5; s.food = clamp(s.food + 25); s.happy = clamp(s.happy + 5); s.feeds++;
      if (s.feeds >= 3) AQ.badge("buddy");
      AQ.save(); AQ.hud(); P.sync(); P.targets().forEach(function (el) { P.anim(el, "jump"); P.emote(el, "food", 3); });
    },
    play: function () {
      var s = S(); if (!s.hatched) return AQ.toast("Telurnya belum menetas.");
      s.happy = clamp(s.happy + 12); s.food = clamp(s.food - 5); AQ.save(); P.sync();
      P.targets().forEach(function (el) { P.anim(el, "jump"); P.emote(el, "heart", 3); });
    },
    tap: function (el) {
      var s = S();
      if (!s.hatched) { P.hatchTap(el); return; }
      P.anim(el, "jump"); P.emote(el, "heart", 3); s.happy = clamp(s.happy + 1); AQ.save();
    },
    hatchTap: function (el) {
      var s = S(); s.taps = (s.taps || 0) + 1; AQ.save();
      P.anim(el, "shake"); el.classList.add("crack" + Math.min(s.taps, 3));
      if (s.taps >= 3) {
        el.classList.add("flash");
        setTimeout(function () {
          s.hatched = true; s.t = Date.now(); AQ.save();
          AQ.addXP(20, "telur menetas"); P.sync(); AQ.render();
          setTimeout(function () { P.targets().forEach(function (e) { P.anim(e, "jump"); P.emote(e, "star", 6); }); }, 200);
        }, 500);
      }
    },

    /* widget melayang */
    sync: function () {
      tick(); var s = S(), dock = AQ.$("#petDock"); if (!dock) return;
      var img = AQ.$("#dockPet"); img.src = P.img(); img.style.transform = "scale(" + P.scale() + ")";
      AQ.$("#barHappy").style.width = s.happy + "%"; AQ.$("#barFood").style.width = s.food + "%";
      AQ.$("#petTitle").textContent = (s.petName || AQ.petById(s.pet).name);
      AQ.$("#petKind").textContent = (s.pet ? AQ.petById(s.pet).label : "") + " · " + (s.hatched ? "Lv " + AQ.level() : "Telur");
      AQ.$("#petMood").textContent = P.say();
      AQ.$("#petBtn").classList.toggle("alert", P.mood() === "lapar" || P.mood() === "sedih");
      AQ.$$("[data-petimg]").forEach(function (e) { e.src = P.img(); });
    },
    init: function () {
      var panel = AQ.$("#petPanel"), btn = AQ.$("#petBtn");
      btn.addEventListener("click", function () { panel.hidden = !panel.hidden; btn.setAttribute("aria-expanded", String(!panel.hidden)); P.sync(); });
      AQ.$("#feedBtn").onclick = P.feed; AQ.$("#playBtn").onclick = P.play;
      AQ.$("#petRename").onclick = function () {
        var m = AQ.modal('<h2>Nama pet</h2><input id="pn" class="field" maxlength="12" value="' + AQ.esc(S().petName || AQ.petById(S().pet).name) + '"><div class="row end"><button class="btn" id="pnOk">Simpan</button></div>');
        AQ.$("#pnOk", m.el).onclick = function () { var v = AQ.$("#pn", m.el).value.trim(); if (v) { S().petName = v.slice(0, 12); AQ.save(); P.sync(); } m.close(); };
      };
      setInterval(function () { tick(); P.sync(); }, 60000);
    }
  };
})();
