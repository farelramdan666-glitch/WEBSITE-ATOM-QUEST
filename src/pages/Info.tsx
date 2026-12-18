import { useState } from "react";
import { ArrowLeft, Check, Coins, Lock, Play, Settings, UserRound, Volume2, Target as TargetIcon, Circle } from "lucide-react";
import { AppShell, Button, ConfirmModal, Modal, ProgressBar, SectionCard } from "../components/ui";
import { Researcher } from "../components/art/Characters";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { cleanName, levelProgress, materiDone, REWARD } from "../core/gamification";
import { LENCANA } from "../data/lencana";
import { TUJUAN } from "../data/tujuan";
import { MATERI } from "../data/materi";
import type { Character } from "../core/types";
import { cn } from "../utils/cn";

export function PetunjukContent() {
  const icons = [
    { i: <ArrowLeft className="size-6" />, t: "Panah kembali", d: "Kembali ke halaman sebelumnya." },
    { i: <UserRound className="size-6" />, t: "Profil", d: "Lihat nama, lencana, dan progresmu." },
    { i: <Settings className="size-6" />, t: "Pengaturan", d: "Atur suara dan ukuran teks." },
    { i: <Volume2 className="size-6" />, t: "Suara", d: "Hidupkan atau matikan musik dan efek suara." },
    { i: <Lock className="size-6" />, t: "Gembok", d: "Materi atau kuis belum terbuka." },
    { i: <Play className="size-6" />, t: "Segitiga", d: "Sedang berjalan. Ayo lanjutkan!" },
    { i: <Check className="size-6" />, t: "Centang", d: "Sudah selesai." },
    { i: <Coins className="size-6" />, t: "Koin", d: "Mata uang untuk Pet Shop." },
  ];
  return (
    <div className="space-y-5">
      <SectionCard title="1. Arti tombol dan ikon">
        <div className="grid gap-3 sm:grid-cols-2">
          {icons.map((x) => (
            <div key={x.t} className="flex items-center gap-3 rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-3 text-[var(--min-text)]">
              <span className="min-icon-box size-11 shrink-0">{x.i}</span>
              <div>
                <p className="font-display font-bold">{x.t}</p>
                <p className="text-sm text-[var(--min-muted)]">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="2. Cara mendapat XP dan koin">
        <div className="scroll-thin overflow-x-auto">
          <table className="table-atom">
            <thead>
              <tr>
                <th>Aktivitas</th>
                <th>XP</th>
                <th>Koin</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Menyelesaikan 1 materi</td><td>{REWARD.materi.xp}</td><td>{REWARD.materi.coins}</td></tr>
              <tr><td>Cek pemahaman benar (per soal, sekali)</td><td>{REWARD.cek.xp}</td><td>{REWARD.cek.coins}</td></tr>
              <tr><td>Menyelesaikan 1 eksperimen (sekali)</td><td>{REWARD.lab.xp}</td><td>{REWARD.lab.coins}</td></tr>
              <tr><td>Lulus kuis per materi (percobaan pertama yang lulus)</td><td>{REWARD.kuis.xp}</td><td>{REWARD.kuis.coins}</td></tr>
              <tr><td>Lulus kuis akhir (percobaan pertama yang lulus)</td><td>{REWARD.kuisAkhir.xp}</td><td>{REWARD.kuisAkhir.coins}</td></tr>
              <tr><td>Menyelesaikan game (skor baru tertinggi = hadiah penuh)</td><td>20–50</td><td>10–30</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-sm">Level naik setiap XP mencapai 100, 250, 450, 700, dan seterusnya. Hadiah diberikan untuk belajar, bukan sekadar klik, jadi XP kuis tidak bisa diulang untuk "farming".</p>
      </SectionCard>

      <SectionCard title="3. Cara merawat pet">
        <ol className="prose-atom list-decimal pl-5">
          <li>Pilih telur pet saat awal. Telur menetas setelah Materi 1 selesai.</li>
          <li>Di menu Pet atau ikon pet melayang, ketuk Beri makan atau Main untuk menaikkan rasa kenyang dan senang.</li>
          <li>Beli makanan dan aksesori di Pet Shop memakai koin, lalu pasang di Inventori.</li>
          <li>Pet tumbuh saat kamu menyelesaikan 3 materi dan 6 materi.</li>
        </ol>
      </SectionCard>

      <SectionCard title="4. Cara membuka materi">
        <ol className="prose-atom list-decimal pl-5">
          <li>Pahami <strong>6 tujuan pembelajaran</strong> Fase E di menu Tujuan Pembelajaran.</li>
          <li>Materi dibuka berurutan (1–6). Selesaikan satu materi beserta cek pemahaman (minimal 2 dari 3 benar) untuk membuka materi berikutnya.</li>
          <li>Setelah semua 6 materi selesai, <strong>Evaluasi Akhir (10 soal)</strong> akan terbuka.</li>
        </ol>
      </SectionCard>

      <SectionCard title="5. Perangkat dan suara">
        <ul className="prose-atom">
          <li>Dapat dipakai di laptop/PC, tablet, dan HP dengan peramban modern (Chrome, Edge, Firefox, Safari).</li>
          <li>Progres tersimpan otomatis di peramban ini, jadi tetap ada saat kamu kembali, meski tanpa internet.</li>
          <li>Tombol speaker di navbar atau menu Pengaturan menghidupkan dan mematikan suara. Ukuran teks bisa diperbesar di Pengaturan.</li>
          <li>Gunakan Tab dan Enter untuk berpindah dan memilih jika memakai keyboard.</li>
        </ul>
      </SectionCard>
    </div>
  );
}

export function PetunjukPage() {
  return (
    <AppShell title="Petunjuk" dim>
      <PetunjukContent />
    </AppShell>
  );
}

export function TujuanContent({ onDoneAction }: { onDoneAction?: () => void }) {
  const d = useUser();
  const status = (m: number) => {
    const st = d.progress.materi[m];
    const lulus = d.progress.kuis[m]?.lulus;
    if (st === "selesai" && lulus) return 2;
    if (st === "selesai" || st === "berjalan") return 1;
    return 0;
  };
  const pts = TUJUAN.reduce((a, t) => a + status(t.materi), 0);
  const label = ["Belum", "Sedang", "Tercapai"];
  return (
    <div>
      <SectionCard title="Peta capaian" className="mb-4">
        <ProgressBar pct={(pts / (TUJUAN.length * 2)) * 100} label="Peta capaian" />
        <p className="mt-2 text-sm font-semibold">
          {TUJUAN.filter((t) => status(t.materi) === 2).length} dari {TUJUAN.length} tujuan tercapai. Tujuan tercapai jika materinya selesai dan kuis bab dinyatakan lulus (≥ 70).
        </p>
      </SectionCard>
      <p className="mb-3 font-display text-lg font-bold">Setelah menggunakan Atom Quest, kamu mampu:</p>
      <ol className="space-y-3">
        {TUJUAN.map((t) => {
          const s = status(t.materi);
          return (
            <li key={t.id} className="glass-soft flex items-center gap-4 p-4">
              <span className={cn("flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-navy", s === 2 ? "bg-mint" : s === 1 ? "bg-gold" : "bg-white")} aria-hidden>
                {s === 2 ? <Check className="size-6" /> : s === 1 ? <TargetIcon className="size-6" /> : <Circle className="size-6" />}
              </span>
              <div className="flex-1">
                <p className="font-semibold leading-relaxed">
                  {t.id}. {t.teks}
                </p>
                <p className="mt-1 text-sm">
                  Materi {t.materi}: {MATERI[t.materi - 1].judul}
                </p>
              </div>
              <span className="chip shrink-0">{label[s]}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-5 text-center">
        <Button
          variant="gold"
          onClick={() => {
            onDoneAction?.();
            go("/materi");
          }}
        >
          Ke menu materi
        </Button>
      </div>
    </div>
  );
}

export function TujuanPage() {
  return (
    <AppShell title="Tujuan Pembelajaran" dim>
      <TujuanContent />
    </AppShell>
  );
}

export function ProfilPage() {
  const d = useUser();
  const { account, update, resetAll, logoutStudent, notify, settings, setSettings, catatanGuru, gamifikasiOn } = useApp();
  const lp = levelProgress(d.stats.xp);
  const [edit, setEdit] = useState(false);
  const [name, setName] = useState(d.profile.name);
  const [ch, setCh] = useState<Character>(d.profile.character);
  const [reset, setReset] = useState(false);
  const [teamEdit, setTeamEdit] = useState(false);
  const [tim, setTim] = useState(settings.tim);
  const [dosen, setDosen] = useState(settings.dosen);
  const labDone = Object.values(d.progress.lab).filter(Boolean).length;

  const save = () => {
    const n = cleanName(name);
    if (!n) return notify("bad", "Nama tidak boleh kosong.");
    update((x) => ({ ...x, profile: { ...x.profile, name: n, character: ch } }));
    notify("ok", "Profil diperbarui!");
    setEdit(false);
  };

  return (
    <AppShell title="Profil" back="/home" dim>
      <div className="space-y-5">
        <SectionCard>
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-44 w-32 shrink-0 items-end justify-center overflow-hidden">
              <Researcher kind={d.profile.character} mood="happy" interactive className="h-full animate-breathe" />
            </div>
            <div className="w-full flex-1 space-y-2 text-center sm:text-left">
              <h2 className="font-display text-3xl font-bold">{d.profile.name}</h2>
              {account?.auth.email && (
                <p className="text-xs font-semibold text-[var(--text-muted)]">{account.auth.email}</p>
              )}
              {(d.profile.kodeKelas || d.profile.absen) && (
                <p className="text-xs font-bold text-[var(--accent)]">
                  Kelas: {d.profile.kodeKelas || "-"} · Absen: {d.profile.absen ?? "-"}
                </p>
              )}
              {gamifikasiOn && (
                <p className="font-semibold">Level {lp.level} · {d.stats.xp} XP total · 🪙 {d.stats.coins} koin</p>
              )}
              {catatanGuru && (
                <p className="rounded-2xl bg-[var(--bg-warn-soft)] px-3 py-2 text-sm font-semibold text-[var(--text-warn-soft)]">
                  <strong>Catatan Guru:</strong> {catatanGuru}
                </p>
              )}
              {gamifikasiOn && (
                <>
                  <ProgressBar pct={lp.pct} label="Progres level" />
                  <p className="text-sm">{lp.need - lp.cur} XP lagi menuju Level {lp.level + 1}</p>
                </>
              )}
              <div className="flex flex-wrap justify-center gap-2 pt-1 sm:justify-start">
                <Button size="sm" onClick={() => { setName(d.profile.name); setCh(d.profile.character); setEdit(true); }}>
                  Ganti nama/karakter
                </Button>
                <Button size="sm" variant="secondary" onClick={() => go("/kode-kelas?ganti=1")}>
                  Ganti kelas
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    await logoutStudent();
                    go("/");
                  }}
                >
                  Keluar akun
                </Button>
                <Button size="sm" variant="danger" onClick={() => setReset(true)}>
                  Reset progres
                </Button>
              </div>
            </div>
          </div>
        </SectionCard>

        {gamifikasiOn && (
          <SectionCard title="Lencana">
            <div className="grid gap-3 sm:grid-cols-2">
              {LENCANA.map((l) => {
                const got = d.badges.includes(l.id);
                return (
                  <div key={l.id} className={cn("flex items-center gap-3 rounded-2xl bg-[var(--surface-soft)] p-3 text-[var(--text-main)]", !got && "opacity-60")}>
                    <span className={cn("flex size-14 items-center justify-center rounded-full border-4 border-[var(--navy-ink)] text-3xl", got ? "bg-gold text-[#09206d]" : "bg-[var(--surface)] grayscale")} aria-hidden>
                      {got ? l.emoji : "🔒"}
                    </span>
                    <div>
                      <p className="font-display font-bold">
                        {l.nama} <span className="sr-only">{got ? "(diraih)" : "(belum diraih)"}</span>
                      </p>
                      <p className="text-sm">{l.syarat}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </SectionCard>
        )}

        <SectionCard title="Ringkasan progres">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/85 p-3 text-center shadow-xs">
              <p className="font-display text-3xl font-bold">{materiDone(d)}/6</p>
              <p className="text-sm font-bold">Materi selesai</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-3 text-center shadow-xs">
              <p className="font-display text-3xl font-bold">{labDone}/3</p>
              <p className="text-sm font-bold">Eksperimen selesai</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-3 text-center shadow-xs">
              <p className="font-display text-3xl font-bold">{Object.values(d.progress.kuis).filter((k) => k.lulus).length}/7</p>
              <p className="text-sm font-bold">Kuis lulus</p>
            </div>
          </div>
          <div className="scroll-thin mt-3 overflow-x-auto">
            <table className="table-atom">
              <thead>
                <tr>
                  <th>Kuis</th>
                  <th>Skor terbaik</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {[...MATERI.map((m) => String(m.id)), "akhir"].map((k) => (
                  <tr key={k}>
                    <td>{k === "akhir" ? "Kuis Akhir" : `Kuis Materi ${k}`}</td>
                    <td>{d.progress.kuis[k]?.best ?? "-"}</td>
                    <td>{d.progress.kuis[k]?.lulus ? "✓ Lulus" : d.progress.kuis[k]?.best != null ? "✗ Belum lulus" : "Belum dikerjakan"}</td>
                  </tr>
                ))}
                <tr><td>Game 1: Tebak Model Atom</td><td>{d.progress.game.g1 || "-"}</td><td></td></tr>
                <tr><td>Game 2: Susun Atom</td><td>{d.progress.game.g2 || "-"}</td><td></td></tr>
                <tr><td>Game 3: Isi Kulit</td><td>{d.progress.game.g3 || "-"}</td><td>Level {d.progress.g3Level}/6</td></tr>
              </tbody>
            </table>
          </div>
        </SectionCard>

        <SectionCard title="Tentang">
          <div className="prose-atom">
            <p>
              <strong>Atom Quest: Petualangan Struktur Atom</strong> adalah media pembelajaran interaktif Kimia kelas X (Fase E) berbasis web dengan pendekatan game-based learning, simulasi, dan virtual pet.
            </p>
            <p>
              <strong>Tim pengembang:</strong> Kelompok Multimedia Interaktif, S1 Teknologi Pendidikan, Universitas Negeri Surabaya (UNESA).
            </p>
            <p>
              <strong>Anggota:</strong> {settings.tim || <em>belum diisi</em>}
            </p>
            <p>
              <strong>Dosen pengampu:</strong> {settings.dosen || <em>belum diisi</em>}
            </p>
            <p>
              <strong>Referensi:</strong>
            </p>
            <ul>
              <li>Kemendikbudristek. Buku Kimia SMA/MA Kelas X (Kurikulum Merdeka, Fase E).</li>
              <li>Chang, R. &amp; Goldsby, K. A. Chemistry. McGraw-Hill Education.</li>
              <li>Silberberg, M. S. Chemistry: The Molecular Nature of Matter and Change. McGraw-Hill.</li>
              <li>IUPAC. Periodic Table of the Elements dan Standard Atomic Weights.</li>
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => { setTim(settings.tim); setDosen(settings.dosen); setTeamEdit(true); }}>
              Isi/ubah nama tim dan dosen
            </Button>
            <Button size="sm" variant="secondary" onClick={() => go("/pengembang")}>
              Halaman Pengembang Website
            </Button>
          </div>
        </SectionCard>
      </div>

      <Modal open={edit} onClose={() => setEdit(false)} title="Ganti nama / karakter" actions={<><Button variant="secondary" onClick={() => setEdit(false)}>Batal</Button><Button variant="gold" onClick={save}>Simpan</Button></>}>
        <label className="block font-display font-bold">
          Nama (maks. 20 karakter)
          <input className="input mt-1" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {(["boy", "girl"] as Character[]).map((c) => (
            <button key={c} aria-pressed={ch === c} onClick={() => setCh(c)} className={cn("panel flex flex-col items-center p-2", ch === c && "bg-gold ring-4 ring-gold/50")}>
              <Researcher kind={c} className="h-28" />
              <span className="font-display font-bold">{c === "boy" ? "Cowok" : "Cewek"}</span>
            </button>
          ))}
        </div>
      </Modal>

      <Modal
        open={teamEdit}
        onClose={() => setTeamEdit(false)}
        title="Tim pengembang"
        actions={
          <>
            <Button variant="secondary" onClick={() => setTeamEdit(false)}>Batal</Button>
            <Button variant="gold" onClick={() => { setSettings({ tim: tim.trim().slice(0, 400), dosen: dosen.trim().slice(0, 120) }); setTeamEdit(false); notify("ok", "Tersimpan di peramban ini."); }}>Simpan</Button>
          </>
        }
      >
        <label className="block font-display font-bold">
          Nama anggota (pisahkan dengan koma)
          <textarea className="mt-1 min-h-24 w-full rounded-2xl border-4 border-navy p-3 font-semibold" value={tim} onChange={(e) => setTim(e.target.value)} />
        </label>
        <label className="mt-3 block font-display font-bold">
          Dosen pengampu
          <input className="input mt-1" value={dosen} onChange={(e) => setDosen(e.target.value)} />
        </label>
      </Modal>

      <ConfirmModal open={reset} danger title="Reset progres?" text="Semua XP, koin, progres materi, kuis, dan pet akan dihapus. Kamu akan mulai dari awal. Tindakan ini tidak dapat dibatalkan." yes="Ya, reset" no="Batal" onNo={() => setReset(false)} onYes={() => { resetAll(); go("/kode-kelas"); }} />
    </AppShell>
  );
}
