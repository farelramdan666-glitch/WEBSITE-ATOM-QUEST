/* Inisialisasi aplikasi */
(function () {
  var $ = AQ.$;
  AQ.pet.init();
  var btn = $("#avBtn"), menu = $("#avMenu");
  function closeMenu() { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); }
  btn.onclick = function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden)); };
  document.addEventListener("click", closeMenu);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  menu.addEventListener("click", function (e) {
    var a = e.target.closest("[data-act]"), l = e.target.closest("a"); closeMenu(); if (!a) return;
    if (a.dataset.act === "petunjuk") AQ.modal('<h2>Petunjuk</h2><ol class="guide"><li>Baca materi satu per satu, lalu jawab cek pemahaman.</li><li>Coba Atom Builder di Laboratorium.</li><li>Main game untuk melatih hitungan.</li><li>Rawat petmu: beri makan dan ajak main.</li><li>Setelah 6 materi selesai, kerjakan kuis akhir.</li></ol><button class="btn" data-close>Mengerti</button>');
    if (a.dataset.act === "tujuan") AQ.modal('<h2>Tujuan Pembelajaran</h2><ul class="guide"><li>Menjelaskan partikel penyusun atom dan perkembangan model atom.</li><li>Menentukan jumlah proton, neutron, dan elektron dari nomor atom dan nomor massa.</li><li>Membedakan isotop, isobar, dan isoton.</li><li>Menuliskan konfigurasi elektron model Bohr dan kuantum.</li></ul><button class="btn" data-close>Tutup</button>');
    if (a.dataset.act === "keluar") AQ.confirm("Keluar ke layar awal? Progresmu tetap tersimpan.", "Keluar", function () { AQ.go("#/start"); });
  });
  AQ.render();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
