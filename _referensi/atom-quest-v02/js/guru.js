/* Mode Guru: PIN, kode kelas, rekap hasil siswa */
(function () {
  var $ = AQ.$, G = function () { return AQ.guru; }, esc = AQ.esc, authed = false;

  AQ.route("/guru-masuk", "guru", function (v) {
    var g = G(), setup = !g.pin;
    v.innerHTML = '<div class="guru-box card"><img class="logo-s" src="img/atom/atom-logo.webp" alt=""><h1>' + (setup ? "Buat PIN Guru" : "Masuk Guru") + '</h1><p class="sub">' + (setup ? "PIN 4–8 angka. Ini hanya pembatas akses di perangkat ini, bukan keamanan penuh." : "Masukkan PIN gurumu.") + '</p>' +
      '<label class="sr" for="pin">PIN</label><input id="pin" class="field" type="password" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="PIN"><p id="pm" class="sub err" aria-live="polite"></p><div class="row center"><a class="btn ghost" href="#/start">Kembali</a><button class="btn" id="ok">' + (setup ? "Simpan" : "Masuk") + "</button></div>" +
      (setup ? "" : '<p class="sub"><a href="#" id="forgot">Lupa PIN? Pakai kode pemulihan</a></p>') + "</div>";
    $("#pin").focus();
    function go() {
      var pin = $("#pin").value.trim(), msg = $("#pm");
      if (!/^\d{4,8}$/.test(pin)) { msg.textContent = "PIN harus 4–8 angka."; return; }
      if (setup) {
        var salt = AQ.rand(8), rec = AQ.rand(10);
        Promise.all([AQ.hash(pin, salt), AQ.hash(rec, salt)]).then(function (h) {
          g.salt = salt; g.pin = h[0]; g.rec = h[1]; AQ.saveGuru(); authed = true;
          var m = AQ.modal('<h2>Simpan kode pemulihan</h2><p>Kalau lupa PIN, kode ini satu-satunya cara reset. Catat sekarang:</p><p class="code">' + rec + '</p><button class="btn" id="okr">Sudah saya catat</button>', { onClose: function () { AQ.go("#/guru"); } });
          $("#okr", m.el).onclick = m.close;
        });
      } else AQ.hash(pin, g.salt).then(function (h) { if (h === g.pin) { authed = true; AQ.go("#/guru"); } else msg.textContent = "PIN salah."; });
    }
    $("#ok").onclick = go; $("#pin").onkeydown = function (e) { if (e.key === "Enter") go(); };
    var f = $("#forgot"); if (f) f.onclick = function (e) {
      e.preventDefault();
      var m = AQ.modal('<h2>Reset PIN</h2><input id="rc" class="field" placeholder="Kode pemulihan" autocomplete="off"><p id="rm" class="sub err"></p><div class="row end"><button class="btn ghost" data-close>Batal</button><button class="btn" id="rok">Reset</button></div>');
      $("#rok", m.el).onclick = function () { AQ.hash($("#rc", m.el).value.trim().toUpperCase(), g.salt).then(function (h) { if (h === g.rec) { g.pin = null; AQ.saveGuru(); m.close(); AQ.go("#/guru-masuk"); AQ.render(); } else $("#rm", m.el).textContent = "Kode salah."; }); };
    };
  });

  function csv(rows) { return rows.map(function (r) { return r.map(function (c) { c = String(c == null ? "" : c); return /[",\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\n"); }
  function download(name, text, type) { var b = new Blob([text], { type: type }), a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }

  AQ.route("/guru", "guru", function (v) {
    if (!authed) return AQ.go("#/guru-masuk");
    var g = G(), tab = "kode";
    function head() {
      return '<header class="gh"><div class="gh-in"><a class="brand" href="#/guru"><img src="img/atom/atom-logo.webp" alt=""><span>Atom Quest · Guru</span></a><nav class="gtabs"><button data-t="kode" class="' + (tab === "kode" ? "on" : "") + '">Kode Kelas</button><button data-t="rekap" class="' + (tab === "rekap" ? "on" : "") + '">Rekap Nilai</button><button data-t="soal" class="' + (tab === "soal" ? "on" : "") + '">Bank Soal</button></nav><span class="grow"></span><a class="btn ghost sm" href="#/start" id="gx">Keluar</a></div></header>';
    }
    function kode() {
      var c = g.cfg, code = AQ.makeCode(c);
      return '<div class="card"><h2>Pengaturan kelas</h2><div class="form"><label>Nama kelas<input id="gk" class="field" maxlength="8" value="' + esc(c.kelas) + '" placeholder="mis. X1"></label><label>KKM<input id="gm" class="field" type="number" min="0" max="100" value="' + c.kkm + '"></label>' +
        '<label>Jumlah soal kuis akhir<input id="gn" class="field" type="number" min="3" max="' + AQ.BANK.length + '" value="' + c.n + '"></label><label class="chk"><input id="gs" type="checkbox" ' + (c.seq ? "checked" : "") + '> Materi berurutan (terkunci sampai materi sebelumnya selesai)</label><label class="chk"><input id="gg" type="checkbox" ' + (c.gam ? "checked" : "") + '> Aktifkan gamifikasi (XP, pet, lencana)</label></div></div>' +
        '<div class="card center"><h2>Kode Kelas</h2><p class="code" id="gcode">' + code + '</p><p class="sub">Bagikan kode ini ke siswa. Mereka memasukkannya di menu Profil.</p><button class="btn" id="gcopy">Salin kode</button></div>';
    }
    function rekap() {
      var rows = g.imported;
      var body = rows.length ? '<div class="tw"><table><thead><tr><th>Nama</th><th>Kelas</th><th>Materi</th><th>XP</th><th>Nilai kuis</th><th>Status</th></tr></thead><tbody>' + rows.map(function (r) {
        var n = r.kuis ? r.kuis.nilai : null, ok = n !== null && n >= g.cfg.kkm;
        return "<tr><td>" + esc(r.nama) + "</td><td>" + esc(r.kelas) + "</td><td>" + (r.materi || []).length + "/6</td><td>" + (r.xp || 0) + "</td><td>" + (n === null ? "–" : n) + '</td><td><span class="badge ' + (n === null ? "lockd" : ok ? "okb" : "nob") + '">' + (n === null ? "Belum kuis" : ok ? "Tuntas" : "Remedial") + "</span></td></tr>";
      }).join("") + "</tbody></table></div>" : '<p class="sub">Belum ada data. Minta siswa mengunduh hasilnya dari Profil atau Kuis, lalu impor berkasnya di sini.</p>';
      var withQ = rows.filter(function (r) { return r.kuis; }), avg = withQ.length ? Math.round(withQ.reduce(function (a, r) { return a + r.kuis.nilai; }, 0) / withQ.length) : null;
      var ana = "";
      if (withQ.length) {
        ana = '<div class="card"><h2>Analisis butir soal</h2><div class="tw"><table><thead><tr><th>Soal</th><th>Dijawab benar</th></tr></thead><tbody>' + AQ.BANK.map(function (b) {
          var t = 0, ok = 0; withQ.forEach(function (r) { if (r.kuis.jawaban && b.id in r.kuis.jawaban) { t++; ok += r.kuis.jawaban[b.id]; } });
          if (!t) return ""; var p = Math.round(ok * 100 / t); return "<tr><td>" + b.q + '</td><td><div class="bar ' + (p < 50 ? "r" : "") + '"><i style="width:' + p + '%"></i></div>' + p + "% (" + ok + "/" + t + ")</td></tr>";
        }).join("") + "</tbody></table></div></div>";
      }
      return '<div class="card"><h2>Rekap hasil siswa</h2><div class="row"><label class="btn ghost" for="gf">Impor berkas hasil (.json)</label><input id="gf" type="file" accept="application/json,.json" multiple hidden><button class="btn ghost" id="gcsv" ' + (rows.length ? "" : "disabled") + '>Unduh CSV</button><button class="btn ghost danger" id="gclr" ' + (rows.length ? "" : "disabled") + ">Kosongkan</button></div>" +
        (avg !== null ? '<p class="sub">' + rows.length + " siswa · rata-rata nilai kuis " + avg + " · KKM " + g.cfg.kkm + "</p>" : "") + '<p id="gmsg" class="sub" aria-live="polite"></p>' + body + "</div>" + ana;
    }
    function soal() {
      return '<div class="card"><h2>Bank soal dan kunci</h2><p class="sub">Soal kuis akhir diambil acak dari ' + AQ.BANK.length + " soal ini.</p>" + AQ.BANK.map(function (b, i) { return '<div class="rev"><b>' + (i + 1) + ". " + b.q + "</b><br>Kunci: " + esc(b.o[0]) + "<br><small>" + b.e + "</small></div>"; }).join("") + "</div>";
    }
    function draw() {
      v.innerHTML = head() + '<main class="gwrap"><h1 class="ptitle">' + { kode: "Kode Kelas", rekap: "Rekap Nilai", soal: "Bank Soal" }[tab] + "</h1>" + (tab === "kode" ? kode() : tab === "rekap" ? rekap() : soal()) + "</main>";
      AQ.$$(".gtabs button", v).forEach(function (b) { b.onclick = function () { tab = b.dataset.t; draw(); }; });
      $("#gx").onclick = function () { authed = false; };
      if (tab === "kode") {
        function up() { g.cfg = { kelas: $("#gk").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8), kkm: Math.max(0, Math.min(100, +$("#gm").value || 0)), n: Math.max(3, Math.min(AQ.BANK.length, +$("#gn").value || 10)), seq: $("#gs").checked, gam: $("#gg").checked }; AQ.saveGuru(); $("#gcode").textContent = AQ.makeCode(g.cfg); }
        ["gk", "gm", "gn", "gs", "gg"].forEach(function (id) { $("#" + id).oninput = up; $("#" + id).onchange = up; });
        $("#gcopy").onclick = function () { var t = $("#gcode").textContent; if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { AQ.toast("Kode disalin"); }, function () { AQ.toast(t); }); else AQ.toast(t); };
      }
      if (tab === "rekap") {
        $("#gf").onchange = function (e) {
          var files = Array.prototype.slice.call(e.target.files), ok = 0, bad = 0, left = files.length;
          files.forEach(function (f) {
            var r = new FileReader(); r.onload = function () {
              try {
                var d = JSON.parse(r.result); if (d.app !== "atomquest" || !d.nama) throw 0;
                var i = g.imported.findIndex(function (x) { return x.nama === d.nama && x.kelas === d.kelas; }); if (i >= 0) g.imported[i] = d; else g.imported.push(d); ok++;
              } catch (x) { bad++; }
              if (--left === 0) { AQ.saveGuru(); draw(); $("#gmsg").textContent = ok + " berkas diimpor" + (bad ? ", " + bad + " berkas tidak valid" : "") + "."; }
            }; r.readAsText(f);
          });
        };
        var cs = $("#gcsv"); if (cs) cs.onclick = function () { download("rekap_atomquest.csv", csv([["Nama", "Kelas", "Materi selesai", "XP", "Nilai kuis", "Status"]].concat(g.imported.map(function (r) { var n = r.kuis ? r.kuis.nilai : ""; return [r.nama, r.kelas, (r.materi || []).length, r.xp, n, n === "" ? "Belum kuis" : n >= g.cfg.kkm ? "Tuntas" : "Remedial"]; }))), "text/csv"); };
        var cl = $("#gclr"); if (cl) cl.onclick = function () { AQ.confirm("Kosongkan semua data rekap?", "Kosongkan", function () { g.imported = []; AQ.saveGuru(); draw(); }); };
      }
    }
    draw();
  });
})();
