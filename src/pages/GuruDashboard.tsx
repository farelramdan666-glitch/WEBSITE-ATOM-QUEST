import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Archive,
  BarChart3,
  BookMarked,
  Check,
  ClipboardList,
  Copy,
  Download,
  FileSpreadsheet,
  Home as HomeIcon,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";
import { MinimalAtomicBg } from "../components/art/MinimalAtomicBg";
import { Mascot } from "../components/art/Mascot";
import { Button, MuteButton, ThemeToggleButton } from "../components/ui";
import { sfx } from "../core/audio";
import { go } from "../core/router";
import { useApp } from "../core/store";
import { BANK } from "../data/soal";
import { MATERI } from "../data/materi";
import { GoogleLogoSvg } from "./Intro";
import { isFirebaseConfigured } from "../firebase/client";
import { generateClassCode } from "../firebase/classCode";
import {
  approvePengajuanGuru,
  createKelas,
  DEFAULT_PENGATURAN,
  fetchAllGuru,
  fetchAllPengajuanGuru,
  fetchBankSoal,
  fetchCatatanSiswa,
  fetchGuruKelas,
  fetchMyPengajuanGuru,
  fetchPercobaanSiswa,
  fetchSiswaByKelas,
  grantRemedialAttempt,
  rejectPengajuanGuru,
  removeSiswaFromKelas,
  saveCatatanGuru,
  setGuruActive,
  submitPengajuanGuru,
  toggleArsipKelas,
  updateKelasPengaturan,
  upsertSoalDoc,
  type GuruDoc,
  type KelasDoc,
  type PengajuanGuruDoc,
  type PengaturanKelas,
  type PercobaanDoc,
  type SiswaDoc,
  type SoalDoc,
} from "../firebase/firestore";
import { cn } from "../utils/cn";

export function GuruLoginPage() {
  const { guru, pendingGuruAuth, guruRejectedMsg, clearGuruRejectedMsg, loginTeacherWithGoogle, logoutAll, notify } = useApp();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [pengajuan, setPengajuan] = useState<PengajuanGuruDoc | null>(null);
  const [loadingPengajuan, setLoadingPengajuan] = useState(false);
  const [nama, setNama] = useState("");
  const [sekolah, setSekolah] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [busyLogout, setBusyLogout] = useState(false);

  useEffect(() => {
    if (guru) go("/guru");
  }, [guru]);

  useEffect(() => {
    if (guruRejectedMsg) {
      setErr(guruRejectedMsg);
    }
  }, [guruRejectedMsg]);

  useEffect(() => {
    if (!pendingGuruAuth) {
      setPengajuan(null);
      return;
    }
    setNama(pendingGuruAuth.displayName || "");
    setLoadingPengajuan(true);
    fetchMyPengajuanGuru(pendingGuruAuth.email)
      .then((doc) => setPengajuan(doc))
      .catch(() => setPengajuan(null))
      .finally(() => setLoadingPengajuan(false));
  }, [pendingGuruAuth]);

  const handleLogin = async () => {
    if (busy) return;
    clearGuruRejectedMsg();
    setErr("");
    setBusy(true);
    try {
      const status = await loginTeacherWithGoogle();
      if (status === "redirect") return;
      if (status === "ok") {
        notify("ok", "Login guru berhasil.");
        go("/guru");
      }
    } catch (error: unknown) {
      const msg = (error as Error)?.message || "Gagal login dengan Google.";
      setErr(msg);
      notify("bad", msg);
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitPengajuan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingGuruAuth || submitting) return;
    setErr("");
    setSubmitting(true);
    try {
      const saved = await submitPengajuanGuru({
        email: pendingGuruAuth.email,
        uid: pendingGuruAuth.uid,
        nama,
        sekolah,
      });
      setPengajuan(saved);
      notify("ok", "Pengajuan guru berhasil dikirim.");
    } catch (error: unknown) {
      const msg = (error as Error)?.message || "Gagal mengirim pengajuan.";
      setErr(msg);
      notify("bad", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col text-[var(--min-text)]">
      <MinimalAtomicBg variant="home" />
      <header className="sticky top-0 z-20 border-b border-[var(--min-border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex min-h-[64px] w-full max-w-[1600px] items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8 xl:px-10">
          <button
            type="button"
            onClick={() => {
              sfx("nav_switch");
              go("/");
            }}
            className="min-btn min-btn-secondary !min-h-[40px] !px-3.5 !text-sm"
          >
            ← Beranda
          </button>
          <span className="font-display text-base font-bold text-[var(--min-text)] sm:text-lg">Portal Guru</span>
          <div className="flex items-center gap-2">
            <ThemeToggleButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <MuteButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
          </div>
        </div>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="min-card animate-page w-full max-w-lg space-y-5 p-6 sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center rounded-full border border-[var(--min-border)] bg-[var(--min-surface-alt)] px-3 py-1 font-display text-xs font-bold text-[var(--min-link)]">
              Mode Guru · Kelola Kelas
            </span>
            <span className="text-xs font-semibold text-[var(--min-muted)]">Terpisah dari kode siswa</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-1.5">
              <Mascot className="size-full" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-2xl font-bold text-[var(--min-text)] sm:text-3xl">
                {pendingGuruAuth ? "Pengajuan Akses Guru" : "Masuk sebagai Guru"}
              </h1>
              <p className="mt-0.5 text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                {pendingGuruAuth
                  ? pendingGuruAuth.email
                  : "Kelola kelas, kode akses, pengaturan KKM, dan rekap progres siswa."}
              </p>
            </div>
          </div>

          {!isFirebaseConfigured && (
            <div role="alert" className="rounded-xl bg-[var(--bg-warn-soft)] p-3.5 text-xs font-bold text-[var(--text-warn-soft)] sm:text-sm">
              Firebase belum dikonfigurasi. Lengkapi berkas <code>.env</code> untuk mengaktifkan login Google.
            </div>
          )}

          {err && (
            <div role="alert" className="rounded-xl bg-[var(--bg-danger-soft)] p-3.5 text-xs font-bold text-[var(--text-danger-soft)] sm:text-sm">
              {err}
            </div>
          )}

          {!pendingGuruAuth ? (
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx("ui_click");
                  void handleLogin();
                }}
                disabled={busy || !isFirebaseConfigured}
                className="min-btn min-btn-secondary !min-h-[52px] w-full !justify-center !text-base disabled:opacity-50"
              >
                <GoogleLogoSvg className="size-5 shrink-0" />
                <span>{busy ? "Memeriksa akun..." : "Masuk dengan Google"}</span>
              </button>
              <p className="text-center text-xs font-semibold text-[var(--min-muted)]">
                Akun guru yang belum terdaftar akan diarahkan ke formulir pengajuan akses.
              </p>
            </div>
          ) : loadingPengajuan ? (
            <p className="py-4 text-center text-sm font-semibold text-[var(--min-muted)]">Memeriksa status pengajuan...</p>
          ) : pengajuan?.status === "menunggu" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[var(--min-border)] bg-[var(--min-surface-alt)] p-4 text-sm">
                <p className="font-display text-base font-bold text-[var(--min-text)]">Menunggu Persetujuan</p>
                <p className="mt-1 text-xs font-semibold leading-relaxed text-[var(--min-muted)] sm:text-sm">
                  Pengajuan atas nama <strong>{pengajuan.nama}</strong> ({pengajuan.sekolah}) sedang menunggu persetujuan admin.
                </p>
              </div>
              <button
                type="button"
                disabled={busyLogout}
                onClick={async () => {
                  if (busyLogout) return;
                  setBusyLogout(true);
                  sfx("ui_click");
                  try {
                    await logoutAll();
                    go("/");
                  } finally {
                    setBusyLogout(false);
                  }
                }}
                className="min-btn min-btn-secondary !min-h-[48px] w-full !justify-center"
              >
                <LogOut className="size-4" /> {busyLogout ? "Keluar..." : "Keluar"}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmitPengajuan} className="space-y-4">
              {pengajuan?.status === "ditolak" && (
                <div role="alert" className="rounded-xl bg-[var(--bg-danger-soft)] p-3 text-xs font-bold text-[var(--text-danger-soft)]">
                  Pengajuan sebelumnya ditolak. Silakan perbarui data lalu ajukan kembali.
                </div>
              )}
              <label className="block space-y-1.5">
                <span className="font-display text-sm font-bold text-[var(--min-text)]">Nama Lengkap</span>
                <input
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  maxLength={80}
                  placeholder="Nama guru"
                  className="min-input !min-h-[48px]"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="font-display text-sm font-bold text-[var(--min-text)]">Sekolah</span>
                <input
                  required
                  value={sekolah}
                  onChange={(e) => setSekolah(e.target.value)}
                  maxLength={100}
                  placeholder="Nama sekolah (SMA / MA)"
                  className="min-input !min-h-[48px]"
                />
              </label>
              <div className="flex gap-2.5 pt-1">
                <button type="submit" disabled={submitting || busyLogout} className="min-btn min-btn-primary !min-h-[48px] flex-1 !justify-center">
                  {submitting ? "Mengirim..." : "Ajukan Akses Guru"}
                </button>
                <button
                  type="button"
                  disabled={submitting || busyLogout}
                  onClick={async () => {
                    if (busyLogout) return;
                    setBusyLogout(true);
                    sfx("ui_click");
                    try {
                      await logoutAll();
                      go("/");
                    } finally {
                      setBusyLogout(false);
                    }
                  }}
                  className="min-btn min-btn-secondary !min-h-[48px] shrink-0"
                >
                  {busyLogout ? "..." : "Keluar"}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

type GuruTab = "beranda" | "kelas" | "nilai" | "progres" | "detail" | "analisis" | "soal" | "pengaturan" | "remedial" | "kelola_guru";

const MENUS: { id: GuruTab; label: string; icon: typeof HomeIcon; adminOnly?: boolean }[] = [
  { id: "beranda", label: "Beranda", icon: HomeIcon },
  { id: "kelas", label: "Kelas", icon: Users },
  { id: "nilai", label: "Nilai", icon: FileSpreadsheet },
  { id: "progres", label: "Progres", icon: ClipboardList },
  { id: "detail", label: "Detail Siswa", icon: UserCheck },
  { id: "analisis", label: "Analisis Soal", icon: BarChart3 },
  { id: "soal", label: "Bank Soal", icon: BookMarked },
  { id: "pengaturan", label: "Pengaturan", icon: Settings },
  { id: "remedial", label: "Remedial", icon: RotateCcw },
  { id: "kelola_guru", label: "Kelola Guru", icon: ShieldAlert, adminOnly: true },
];

export function GuruDashboardPage() {
  const { guru, logoutAll, notify } = useApp();
  const activeGuru = guru;
  const activeGuruUid = activeGuru?.uid ?? null;
  const isAdmin = activeGuru?.role === "admin";
  const [tab, setTab] = useState<GuruTab>("beranda");
  const [kelasList, setKelasList] = useState<KelasDoc[]>([]);
  const [selectedKode, setSelectedKode] = useState<string>("");
  const [siswaList, setSiswaList] = useState<SiswaDoc[]>([]);
  const [allPercobaan, setAllPercobaan] = useState<Record<string, PercobaanDoc[]>>({});
  const [bankSoal, setBankSoal] = useState<SoalDoc[]>([]);
  const [loading, setLoading] = useState(false);

  // Khusus Admin: Kelola Pengajuan & Daftar Guru
  const [pengajuanList, setPengajuanList] = useState<PengajuanGuruDoc[]>([]);
  const [guruList, setGuruList] = useState<GuruDoc[]>([]);
  const [adminBusy, setAdminBusy] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [pList, gList] = await Promise.all([fetchAllPengajuanGuru(), fetchAllGuru()]);
      setPengajuanList(pList);
      setGuruList(gList);
    } catch {
      // abaikan jika belum ada data / offline
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAdminData();
  }, [isAdmin, loadAdminData]);

  // Form buat kelas
  const [newNamaKelas, setNewNamaKelas] = useState("");
  const [newKodeKelas, setNewKodeKelas] = useState("");
  const [newKkm, setNewKkm] = useState(70);

  // Nilai filter & sort
  const [nilaiSort, setNilaiSort] = useState<"absen" | "nama" | "akhir" | "rata">("absen");

  // Detail siswa & catatan
  const [detailUid, setDetailUid] = useState("");
  const [catatanText, setCatatanText] = useState("");

  // Pengaturan kelas
  const [editSet, setEditSet] = useState<PengaturanKelas>(DEFAULT_PENGATURAN);

  // Bank soal form
  const [soalFilter, setSoalFilter] = useState<number>(0);
  const [editingSoal, setEditingSoal] = useState<SoalDoc | null>(null);

  const selectedKelas = useMemo(() => kelasList.find((k) => k.kodeKelas === selectedKode) || null, [kelasList, selectedKode]);

  const loadKelas = useCallback(async () => {
    if (!activeGuruUid) return;
    setLoading(true);
    try {
      const list = await fetchGuruKelas(activeGuruUid);
      setKelasList(list);
      if (list.length) {
        setSelectedKode((prev) => {
          if (prev && list.some((k) => k.kodeKelas === prev)) return prev;
          const firstActive = list.find((k) => !k.arsip) || list[0];
          setEditSet(firstActive.pengaturan);
          return firstActive.kodeKelas;
        });
      }
      const remoteSoal = await fetchBankSoal();
      if (remoteSoal.length > 0) setBankSoal(remoteSoal);
      else {
        setBankSoal(
          BANK.map((b) => ({
            id: b.id,
            materi: b.materi,
            tipe: b.tipe,
            pertanyaan: b.tanya,
            opsi: b.tipe === "pg" ? b.opsi : undefined,
            kunci: b.tipe === "jodoh" ? b.pasangan : b.kunci,
            pasangan: b.tipe === "jodoh" ? b.pasangan : undefined,
            petunjuk: b.tipe === "isian" ? b.petunjuk : undefined,
            pembahasan: b.bahas,
            aktif: true,
          }))
        );
      }
    } catch (e: unknown) {
      notify("bad", (e as Error)?.message || "Gagal memuat data kelas.");
    } finally {
      setLoading(false);
    }
  }, [activeGuruUid, notify]);

  const loadKelasDetail = useCallback(async (kode: string) => {
    if (!kode) {
      setSiswaList([]);
      setAllPercobaan({});
      return;
    }
    setLoading(true);
    try {
      const list = await fetchSiswaByKelas(kode);
      setSiswaList(list);
      const percMap: Record<string, PercobaanDoc[]> = {};
      await Promise.all(
        list.map(async (s) => {
          percMap[s.uid] = await fetchPercobaanSiswa(kode, s.uid).catch(() => []);
        })
      );
      setAllPercobaan(percMap);
      setDetailUid((prev) => {
        if (!list.length) return "";
        return list.some((s) => s.uid === prev) ? prev : list[0].uid;
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKelas();
  }, [loadKelas]);

  useEffect(() => {
    if (selectedKelas) setEditSet(selectedKelas.pengaturan);
    loadKelasDetail(selectedKode);
  }, [selectedKode, selectedKelas, loadKelasDetail]);

  useEffect(() => {
    if (!selectedKode || !detailUid) {
      setCatatanText("");
      return;
    }
    fetchCatatanSiswa(selectedKode, detailUid)
      .then((c) => setCatatanText(c?.teks || ""))
      .catch(() => setCatatanText(""));
  }, [selectedKode, detailUid]);

  const kkm = selectedKelas?.pengaturan.kkm ?? 70;

  const avgStudentScore = (s: SiswaDoc) => {
    const vals = Object.values(s.progres?.kuis || {})
      .map((k) => k.best)
      .filter((v): v is number => v != null);
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
  };

  const summary = useMemo(() => {
    const count = siswaList.length;
    const finals = siswaList.map((s) => s.progres?.kuis?.akhir?.best).filter((v): v is number => v != null);
    const allAvgs = siswaList.map(avgStudentScore).filter((v) => v > 0);
    const avg = finals.length
      ? Math.round(finals.reduce((a, b) => a + b, 0) / finals.length)
      : allAvgs.length
        ? Math.round(allAvgs.reduce((a, b) => a + b, 0) / allAvgs.length)
        : 0;
    const passed = siswaList.filter((s) => {
      const f = s.progres?.kuis?.akhir?.best;
      if (f != null) return f >= kkm;
      return avgStudentScore(s) >= kkm;
    }).length;
    const needHelp = siswaList.filter((s) => {
      const vals = Object.values(s.progres?.kuis || {})
        .map((k) => k.best)
        .filter((v): v is number => v != null);
      return vals.some((v) => v < kkm) || (s.progres?.kuis?.akhir?.best != null && s.progres.kuis.akhir.best < kkm);
    });
    return {
      count,
      avg,
      ketuntasan: count ? Math.round((passed / count) * 100) : 0,
      needHelp,
    };
  }, [siswaList, kkm]);

  const sortedSiswa = useMemo(() => {
    const arr = [...siswaList];
    if (nilaiSort === "absen") arr.sort((a, b) => a.absen - b.absen);
    else if (nilaiSort === "nama") arr.sort((a, b) => a.nama.localeCompare(b.nama));
    else if (nilaiSort === "akhir") arr.sort((a, b) => (b.progres?.kuis?.akhir?.best ?? -1) - (a.progres?.kuis?.akhir?.best ?? -1));
    else arr.sort((a, b) => avgStudentScore(b) - avgStudentScore(a));
    return arr;
  }, [siswaList, nilaiSort]);

  const soalAnalysis = useMemo(() => {
    const stats: Record<string, { soalId: string; materi: number; total: number; benar: number }> = {};
    Object.values(allPercobaan)
      .flat()
      .forEach((p) => {
        (p.jawaban || []).forEach((j) => {
          if (!stats[j.soalId]) stats[j.soalId] = { soalId: j.soalId, materi: j.materi, total: 0, benar: 0 };
          stats[j.soalId].total += 1;
          if (j.benar) stats[j.soalId].benar += 1;
        });
      });
    return Object.values(stats)
      .map((s) => {
        const meta = bankSoal.find((b) => b.id === s.soalId);
        return {
          ...s,
          persen: s.total ? Math.round((s.benar / s.total) * 100) : 0,
          pertanyaan: meta?.pertanyaan || s.soalId,
        };
      })
      .sort((a, b) => a.persen - b.persen);
  }, [allPercobaan, bankSoal]);

  const exportCsv = () => {
    const headers = ["Absen", "Nama", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Evaluasi Akhir", "Rata-rata", "Status"];
    const rows = sortedSiswa.map((s) => {
      const k = s.progres?.kuis || {};
      const akhir = k.akhir?.best ?? "";
      const avg = avgStudentScore(s);
      const status = (typeof akhir === "number" ? akhir >= kkm : avg >= kkm) ? "Tuntas" : "Belum Tuntas";
      return [
        s.absen,
        `"${s.nama.replace(/"/g, '""')}"`,
        k["1"]?.best ?? "",
        k["2"]?.best ?? "",
        k["3"]?.best ?? "",
        k["4"]?.best ?? "",
        k["5"]?.best ?? "",
        k["6"]?.best ?? "",
        akhir,
        avg,
        status,
      ].join(",");
    });
    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nilai-atom-quest-${selectedKode || "kelas"}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeGuru) return null;

  return (
    <div className="guru-shell relative min-h-screen text-[var(--min-text)]">
      <MinimalAtomicBg variant="home" />
      <div className="relative z-10 flex min-h-screen flex-col md:flex-row">
        {/* Sidebar Guru */}
        <aside className="flex w-full shrink-0 flex-col border-b border-[var(--min-border)] bg-[var(--nav-bg)] p-4 backdrop-blur-md md:w-64 md:border-b-0 md:border-r">
          <div className="mb-4 flex items-center justify-between gap-2 md:block">
            <div>
              <h1 className="font-display text-xl font-bold text-[var(--min-text)]">ATOM QUEST</h1>
              <p className="truncate text-xs font-semibold text-[var(--min-muted)]">Mode Guru · {activeGuru.email}</p>
            </div>
            <div className="mt-2 flex items-center gap-1.5">
              <ThemeToggleButton className="!size-9 !min-h-0 !min-w-0" />
              <MuteButton className="!size-9 !min-h-0 !min-w-0" />
              <button
                type="button"
                onClick={async () => {
                  await logoutAll();
                  go("/");
                }}
                className="min-btn min-btn-secondary !min-h-[36px] !px-2.5 !py-1 !text-xs md:hidden"
              >
                <LogOut className="size-3.5" /> Keluar
              </button>
            </div>
          </div>

          {kelasList.length > 0 && (
            <label className="mb-4 block text-xs font-bold text-[var(--min-muted)]">
              Kelas Aktif
              <select
                value={selectedKode}
                onChange={(e) => setSelectedKode(e.target.value)}
                className="min-input mt-1 !min-h-[40px] px-2.5 py-1.5 text-sm font-bold"
              >
                {kelasList.map((k) => (
                  <option key={k.kodeKelas} value={k.kodeKelas}>
                    {k.nama} ({k.kodeKelas}){k.arsip ? " [Arsip]" : ""}
                  </option>
                ))}
              </select>
            </label>
          )}

          <nav className="scroll-thin flex gap-1 overflow-x-auto md:flex-1 md:flex-col md:overflow-visible" aria-label="Menu guru">
            {MENUS.filter((m) => !m.adminOnly || isAdmin).map((m) => {
              const Icon = m.icon;
              const active = tab === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTab(m.id)}
                  className={cn(
                    "flex shrink-0 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-bold transition-colors",
                    active ? "bg-[var(--min-primary)] text-white" : "text-[var(--min-muted)] hover:bg-[var(--min-surface-alt)] hover:text-[var(--min-text)]"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 hidden items-center justify-between border-t border-[var(--min-border)] pt-3 md:flex">
            <Mascot className="size-11" />
            <button
              type="button"
              onClick={async () => {
                await logoutAll();
                go("/");
              }}
              className="min-btn min-btn-secondary !min-h-[38px] !px-3 !py-1.5 !text-xs"
            >
              <LogOut className="size-4" /> Keluar
            </button>
          </div>
        </aside>

        {/* Konten Utama */}
        <main className="flex-1 overflow-x-hidden p-4 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold">{MENUS.find((m) => m.id === tab)?.label}</h2>
              {selectedKelas && (
                <p className="text-xs font-semibold text-slate-600">
                  Kelas: <strong>{selectedKelas.nama}</strong> · Kode: <code>{selectedKelas.kodeKelas}</code> · KKM: {kkm}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                loadKelas();
                if (selectedKode) loadKelasDetail(selectedKode);
                if (isAdmin) loadAdminData();
              }}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold hover:bg-slate-50"
            >
              <RefreshCw className={cn("size-3.5", loading && "animate-spin")} /> Muat ulang
            </button>
          </div>

          {/* 1. BERANDA */}
          {tab === "beranda" && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Jumlah Siswa", val: summary.count, sub: selectedKelas ? selectedKelas.nama : "Belum pilih kelas" },
                  { label: "Rata-rata Nilai", val: summary.avg, sub: "Berdasarkan skor terbaik" },
                  { label: "Ketuntasan", val: `${summary.ketuntasan}%`, sub: `Target KKM ≥ ${kkm}` },
                  { label: "Perlu Bantuan", val: summary.needHelp.length, sub: "Siswa di bawah KKM" },
                ].map((c) => (
                  <div key={c.label} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{c.label}</p>
                    <p className="mt-1 font-display text-3xl font-bold text-navy">{c.val}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{c.sub}</p>
                  </div>
                ))}
              </div>

              {selectedKelas?.pengaturan.pengumuman && (
                <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm">
                  <strong className="font-display">Pengumuman Aktif:</strong> {selectedKelas.pengaturan.pengumuman}
                </div>
              )}

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-3 font-display text-lg font-bold">Siswa yang Perlu Bantuan (&lt; KKM {kkm})</h3>
                {summary.needHelp.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada siswa di bawah KKM pada kelas ini.</p>
                ) : (
                  <div className="scroll-thin overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Absen</th>
                          <th className="py-2 pr-3">Nama</th>
                          <th className="py-2 pr-3">Rata-rata</th>
                          <th className="py-2">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.needHelp.map((s) => (
                          <tr key={s.uid} className="border-b border-slate-100">
                            <td className="py-2 pr-3 font-bold">{s.absen}</td>
                            <td className="py-2 pr-3 font-semibold">{s.nama}</td>
                            <td className="py-2 pr-3 font-bold text-red-600">{avgStudentScore(s)}</td>
                            <td className="py-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setDetailUid(s.uid);
                                  setTab("detail");
                                }}
                                className="text-xs font-bold text-royal hover:underline"
                              >
                                Lihat detail →
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 2. KELAS */}
          {tab === "kelas" && (
            <div className="space-y-5">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    const created = await createKelas(activeGuru.uid, newNamaKelas, newKodeKelas, newKkm);
                    setKelasList((k) => [...k, created]);
                    setSelectedKode(created.kodeKelas);
                    setNewNamaKelas("");
                    setNewKodeKelas("");
                    setNewKkm(70);
                    notify("ok", `Kelas ${created.nama} (${created.kodeKelas}) dibuat!`);
                  } catch (err: unknown) {
                    notify("bad", (err as Error)?.message || "Gagal membuat kelas.");
                  }
                }}
                className="min-card p-5"
              >
                <h3 className="mb-1 font-display text-lg font-bold">Buat Kelas Baru</h3>
                <p className="mb-3 text-xs font-semibold text-[var(--min-muted)]">
                  Kode dibuat otomatis jika dikosongkan.
                </p>
                <div className="grid gap-3 sm:grid-cols-5">
                  <input
                    required
                    placeholder="Nama Kelas (cth: X IPA 1)"
                    value={newNamaKelas}
                    onChange={(e) => setNewNamaKelas(e.target.value)}
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold sm:col-span-2"
                  />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    aria-label="KKM"
                    title="KKM (default 70)"
                    value={newKkm}
                    onChange={(e) => setNewKkm(+e.target.value || 70)}
                    placeholder="KKM (70)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
                  />
                  <div className="flex gap-1.5">
                    <input
                      placeholder="Kode (opsional)"
                      value={newKodeKelas}
                      onChange={(e) => setNewKodeKelas(e.target.value.toUpperCase())}
                      maxLength={16}
                      className="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold uppercase"
                    />
                    <button
                      type="button"
                      onClick={() => setNewKodeKelas(generateClassCode(kelasList.map((k) => k.kodeKelas)))}
                      className="min-btn min-btn-secondary !min-h-[38px] shrink-0 !px-2.5 !py-1.5 !text-xs"
                      title="Buat kode acak"
                    >
                      Acak
                    </button>
                  </div>
                  <Button type="submit" size="sm" variant="primary">
                    <Plus className="size-4" /> Buat
                  </Button>
                </div>
              </form>

              <div className="grid gap-3 md:grid-cols-2">
                {kelasList.map((k) => (
                  <div key={k.kodeKelas} className={cn("rounded-2xl border bg-white p-4 shadow-xs", k.kodeKelas === selectedKode ? "border-royal ring-2 ring-royal/20" : "border-slate-200")}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-lg font-bold">{k.nama}</h4>
                        <p className="text-xs text-slate-500">
                          Kode: <code className="rounded bg-ice px-1.5 py-0.5 font-bold text-navy">{k.kodeKelas}</code> · {k.arsip ? "Diarsipkan" : "Aktif"}
                        </p>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(k.kodeKelas);
                            notify("ok", `Kode ${k.kodeKelas} disalin!`);
                          }}
                          className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                          title="Salin kode kelas"
                        >
                          <Copy className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await toggleArsipKelas(k.kodeKelas, !k.arsip);
                            setKelasList((list) => list.map((x) => (x.kodeKelas === k.kodeKelas ? { ...x, arsip: !k.arsip } : x)));
                          }}
                          className="rounded-lg border border-slate-200 p-2 hover:bg-slate-50"
                          title={k.arsip ? "Aktifkan kembali" : "Arsipkan kelas"}
                        >
                          <Archive className="size-4" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-between text-xs">
                      <button type="button" onClick={() => setSelectedKode(k.kodeKelas)} className="font-bold text-royal hover:underline">
                        Pilih kelas ini →
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {selectedKelas && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <h3 className="mb-3 font-display text-lg font-bold">Daftar Siswa — {selectedKelas.nama} ({siswaList.length})</h3>
                  {siswaList.length === 0 ? (
                    <p className="text-sm text-slate-500">Belum ada siswa yang bergabung ke kode kelas ini.</p>
                  ) : (
                    <div className="scroll-thin overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                          <tr>
                            <th className="py-2 pr-3">Absen</th>
                            <th className="py-2 pr-3">Nama</th>
                            <th className="py-2 pr-3">XP / Koin</th>
                            <th className="py-2">Keluarkan</th>
                          </tr>
                        </thead>
                        <tbody>
                          {siswaList.map((s) => (
                            <tr key={s.uid} className="border-b border-slate-100">
                              <td className="py-2 pr-3 font-bold">{s.absen}</td>
                              <td className="py-2 pr-3 font-semibold">{s.nama}</td>
                              <td className="py-2 pr-3">{s.xp} XP · {s.koin} koin</td>
                              <td className="py-2">
                                <div className="flex flex-wrap gap-1.5">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await removeSiswaFromKelas(selectedKelas.kodeKelas, s.uid, s.absen);
                                      setSiswaList((list) => list.filter((x) => x.uid !== s.uid));
                                      notify("info", `Pilihan awal ${s.nama} direset. Siswa dapat memilih kelas & absen ulang saat masuk.`);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-amber-700 hover:bg-amber-50"
                                    title="Reset kelas & absen agar siswa bisa mengulang pilihan awal"
                                  >
                                    <RotateCcw className="size-3.5" /> Reset pilihan awal
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await removeSiswaFromKelas(selectedKelas.kodeKelas, s.uid, s.absen);
                                      setSiswaList((list) => list.filter((x) => x.uid !== s.uid));
                                      notify("info", `${s.nama} dikeluarkan dari kelas.`);
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-red-600 hover:bg-red-50"
                                  >
                                    <Trash2 className="size-3.5" /> Keluarkan
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* 3. NILAI */}
          {tab === "nilai" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-bold">Urutkan:</span>
                  <select value={nilaiSort} onChange={(e) => setNilaiSort(e.target.value as typeof nilaiSort)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-semibold">
                    <option value="absen">Nomor Absen</option>
                    <option value="nama">Nama A-Z</option>
                    <option value="akhir">Evaluasi Akhir Tertinggi</option>
                    <option value="rata">Rata-rata Tertinggi</option>
                  </select>
                </div>
                <Button size="sm" variant="gold" onClick={exportCsv}>
                  <Download className="size-4" /> Unduh CSV (Excel)
                </Button>
              </div>
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="p-2.5">Absen</th>
                      <th className="p-2.5">Nama</th>
                      <th className="p-2.5">Q1</th>
                      <th className="p-2.5">Q2</th>
                      <th className="p-2.5">Q3</th>
                      <th className="p-2.5">Q4</th>
                      <th className="p-2.5">Q5</th>
                      <th className="p-2.5">Q6</th>
                      <th className="p-2.5">Akhir</th>
                      <th className="p-2.5">Rata²</th>
                      <th className="p-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedSiswa.map((s) => {
                      const k = s.progres?.kuis || {};
                      const avg = avgStudentScore(s);
                      const akhir = k.akhir?.best;
                      const tuntas = typeof akhir === "number" ? akhir >= kkm : avg >= kkm;
                      return (
                        <tr key={s.uid} className="border-b border-slate-100 hover:bg-ice/40">
                          <td className="p-2.5 font-bold">{s.absen}</td>
                          <td className="p-2.5 font-semibold">{s.nama}</td>
                          {["1", "2", "3", "4", "5", "6"].map((q) => (
                            <td key={q} className="p-2.5">{k[q]?.best ?? "-"}</td>
                          ))}
                          <td className="p-2.5 font-bold">{akhir ?? "-"}</td>
                          <td className="p-2.5 font-bold">{avg || "-"}</td>
                          <td className="p-2.5">
                            <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold", tuntas ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700")}>
                              {tuntas ? "Tuntas" : "Belum"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {sortedSiswa.length === 0 && (
                      <tr>
                        <td colSpan={11} className="p-4 text-center text-slate-500">Belum ada data nilai siswa.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. PROGRES */}
          {tab === "progres" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="scroll-thin overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th className="p-2.5">Absen</th>
                      <th className="p-2.5">Nama</th>
                      <th className="p-2.5">Materi Selesai</th>
                      <th className="p-2.5">Lab Selesai</th>
                      <th className="p-2.5">XP</th>
                      <th className="p-2.5">Terakhir Aktif</th>
                    </tr>
                  </thead>
                  <tbody>
                    {siswaList.map((s) => {
                      const matCount = Object.values(s.progres?.materi || {}).filter((st) => st === "selesai").length;
                      const labCount = Object.values(s.progres?.lab || {}).filter(Boolean).length;
                      return (
                        <tr key={s.uid} className="border-b border-slate-100">
                          <td className="p-2.5 font-bold">{s.absen}</td>
                          <td className="p-2.5 font-semibold">{s.nama}</td>
                          <td className="p-2.5">{matCount}/6 bab</td>
                          <td className="p-2.5">{labCount}/3 lab</td>
                          <td className="p-2.5 font-bold">{s.xp} XP</td>
                          <td className="p-2.5 text-xs text-slate-500">{s.terakhirAktif ? new Date(s.terakhirAktif).toLocaleString("id-ID") : "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. DETAIL SISWA */}
          {tab === "detail" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <label className="text-sm font-bold">
                  Pilih Siswa:
                  <select value={detailUid} onChange={(e) => setDetailUid(e.target.value)} className="ml-2 rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-semibold">
                    {siswaList.map((s) => (
                      <option key={s.uid} value={s.uid}>
                        #{s.absen} — {s.nama}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {detailUid && (
                <div className="grid gap-4 lg:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="mb-3 font-display text-lg font-bold">Riwayat Percobaan Kuis</h3>
                    {(allPercobaan[detailUid] || []).length === 0 ? (
                      <p className="text-sm text-slate-500">Belum ada riwayat percobaan kuis.</p>
                    ) : (
                      <div className="space-y-3">
                        {(allPercobaan[detailUid] || []).map((p) => (
                          <div key={p.id} className="rounded-xl border border-slate-200 p-3 text-sm">
                            <div className="flex items-center justify-between font-bold">
                              <span>{p.kuisId === "akhir" ? "Evaluasi Akhir" : `Kuis Materi ${p.kuisId}`}</span>
                              <span className={p.lulus ? "text-emerald-700" : "text-red-600"}>Skor {p.skor} ({p.lulus ? "Lulus" : "Belum"})</span>
                            </div>
                            <p className="text-xs text-slate-500">{new Date(p.waktu).toLocaleString("id-ID")}</p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {(p.jawaban || []).map((j, idx) => (
                                <span key={idx} className={cn("rounded-md px-2 py-0.5 text-xs font-bold", j.benar ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700")}>
                                  {j.soalId}: {j.benar ? "✓" : "✗"}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                    <h3 className="mb-3 font-display text-lg font-bold">Catatan Umpan Balik Guru</h3>
                    <textarea
                      rows={5}
                      value={catatanText}
                      onChange={(e) => setCatatanText(e.target.value)}
                      placeholder="Tulis pesan atau saran belajar untuk siswa ini..."
                      className="w-full rounded-xl border border-slate-300 p-3 text-sm font-semibold"
                    />
                    <div className="mt-3 text-right">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={async () => {
                          if (!selectedKode) return;
                          await saveCatatanGuru(selectedKode, detailUid, activeGuru.uid, catatanText);
                          notify("ok", "Catatan umpan balik disimpan!");
                        }}
                      >
                        Simpan Catatan
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 6. ANALISIS SOAL */}
          {tab === "analisis" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="mb-3 font-display text-lg font-bold">Persentase Benar Tiap Soal (Diurutkan dari Tersulit)</h3>
              {soalAnalysis.length === 0 ? (
                <p className="text-sm text-slate-500">Belum ada data percobaan kuis siswa di kelas ini.</p>
              ) : (
                <div className="space-y-3">
                  {soalAnalysis.map((s) => (
                    <div key={s.soalId} className="rounded-xl border border-slate-200 p-3">
                      <div className="flex items-center justify-between gap-3 text-sm font-bold">
                        <span>
                          [{s.soalId} · Materi {s.materi}] {s.pertanyaan}
                        </span>
                        <span className={s.persen < 60 ? "text-red-600" : "text-emerald-700"}>
                          {s.persen}% ({s.benar}/{s.total})
                        </span>
                      </div>
                      <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div className={cn("h-full rounded-full", s.persen < 60 ? "bg-softred" : "bg-mint")} style={{ width: `${s.persen}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. BANK SOAL */}
          {tab === "soal" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-bold">Filter Materi:</span>
                  <select value={soalFilter} onChange={(e) => setSoalFilter(+e.target.value)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm font-semibold">
                    <option value={0}>Semua Materi (1–6)</option>
                    {MATERI.map((m) => (
                      <option key={m.id} value={m.id}>
                        Materi {m.id}: {m.judul}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() =>
                    setEditingSoal({
                      id: `custom-${Date.now()}`,
                      materi: soalFilter || 1,
                      tipe: "pg",
                      pertanyaan: "",
                      opsi: ["", "", "", ""],
                      kunci: 0,
                      pembahasan: "",
                      aktif: true,
                    })
                  }
                >
                  <Plus className="size-4" /> Tambah Soal PG
                </Button>
              </div>

              {editingSoal && (
                <div className="rounded-2xl border-2 border-royal bg-white p-5 shadow-sm">
                  <h3 className="mb-3 font-display text-lg font-bold">Edit / Tambah Soal ({editingSoal.id})</h3>
                  <div className="space-y-3 text-sm">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="font-bold">
                        Materi
                        <select
                          value={editingSoal.materi}
                          onChange={(e) => setEditingSoal({ ...editingSoal, materi: +e.target.value })}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                        >
                          {MATERI.map((m) => (
                            <option key={m.id} value={m.id}>Materi {m.id}: {m.judul}</option>
                          ))}
                        </select>
                      </label>
                      <label className="font-bold">
                        Status
                        <select
                          value={editingSoal.aktif ? "1" : "0"}
                          onChange={(e) => setEditingSoal({ ...editingSoal, aktif: e.target.value === "1" })}
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                        >
                          <option value="1">Aktif</option>
                          <option value="0">Nonaktif</option>
                        </select>
                      </label>
                    </div>
                    <label className="block font-bold">
                      Pertanyaan
                      <textarea
                        rows={2}
                        value={editingSoal.pertanyaan}
                        onChange={(e) => setEditingSoal({ ...editingSoal, pertanyaan: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-300 p-2.5"
                      />
                    </label>
                    {editingSoal.tipe === "pg" && editingSoal.opsi && (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {editingSoal.opsi.map((op, i) => (
                          <label key={i} className="font-bold">
                            Opsi {String.fromCharCode(65 + i)}
                            <input
                              value={op}
                              onChange={(e) => {
                                const next = [...(editingSoal.opsi || [])];
                                next[i] = e.target.value;
                                setEditingSoal({ ...editingSoal, opsi: next });
                              }}
                              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-1.5"
                            />
                          </label>
                        ))}
                        <label className="font-bold">
                          Kunci Jawaban
                          <select
                            value={Number(editingSoal.kunci)}
                            onChange={(e) => setEditingSoal({ ...editingSoal, kunci: +e.target.value })}
                            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2"
                          >
                            <option value={0}>A</option>
                            <option value={1}>B</option>
                            <option value={2}>C</option>
                            <option value={3}>D</option>
                          </select>
                        </label>
                      </div>
                    )}
                    <label className="block font-bold">
                      Pembahasan
                      <textarea
                        rows={2}
                        value={editingSoal.pembahasan}
                        onChange={(e) => setEditingSoal({ ...editingSoal, pembahasan: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-slate-300 p-2.5"
                      />
                    </label>
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setEditingSoal(null)}>Batal</Button>
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={async () => {
                          await upsertSoalDoc(editingSoal);
                          setBankSoal((list) => {
                            const exists = list.some((x) => x.id === editingSoal.id);
                            return exists ? list.map((x) => (x.id === editingSoal.id ? editingSoal : x)) : [editingSoal, ...list];
                          });
                          setEditingSoal(null);
                          notify("ok", "Soal disimpan ke Firestore!");
                        }}
                      >
                        Simpan Soal
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2.5">
                {bankSoal
                  .filter((s) => !soalFilter || s.materi === soalFilter)
                  .map((s) => (
                    <div key={s.id} className={cn("rounded-2xl border border-slate-200 bg-white p-4 shadow-xs", !s.aktif && "opacity-55")}>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex-1">
                          <span className="chip mr-2 text-xs">Materi {s.materi} · {s.tipe.toUpperCase()}</span>
                          <span className="font-bold">{s.pertanyaan}</span>
                          <p className="mt-1 text-xs text-slate-600">Pembahasan: {s.pembahasan}</p>
                        </div>
                        <div className="flex gap-2">
                          <button type="button" onClick={() => setEditingSoal(s)} className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold hover:bg-slate-50">
                            Ubah
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const next = { ...s, aktif: !s.aktif };
                              await upsertSoalDoc(next);
                              setBankSoal((list) => list.map((x) => (x.id === s.id ? next : x)));
                            }}
                            className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-bold hover:bg-slate-50"
                          >
                            {s.aktif ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* 8. PENGATURAN */}
          {tab === "pengaturan" && selectedKelas && (
            <div className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="mb-4 font-display text-lg font-bold">Pengaturan Kelas — {selectedKelas.nama}</h3>
              <div className="space-y-4 text-sm">
                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="font-bold">
                    KKM (default 70)
                    <input type="number" min={1} max={100} value={editSet.kkm} onChange={(e) => setEditSet({ ...editSet, kkm: +e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
                  </label>
                  <label className="font-bold">
                    Batas Percobaan (0 = bebas)
                    <input type="number" min={0} max={20} value={editSet.batasPercobaan} onChange={(e) => setEditSet({ ...editSet, batasPercobaan: +e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
                  </label>
                  <label className="font-bold">
                    Timer Soal (detik, 0 = mati)
                    <input type="number" min={0} max={300} value={editSet.timerDetik} onChange={(e) => setEditSet({ ...editSet, timerDetik: +e.target.value })} className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2" />
                  </label>
                </div>

                <div>
                  <p className="mb-1.5 font-bold">Buka / Kunci Materi:</p>
                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5, 6].map((m) => {
                      const on = editSet.materiTerbuka.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            setEditSet({
                              ...editSet,
                              materiTerbuka: on ? editSet.materiTerbuka.filter((x) => x !== m) : [...editSet.materiTerbuka, m].sort(),
                            })
                          }
                          className={cn("rounded-xl border px-3 py-1.5 font-bold", on ? "border-royal bg-ice text-navy" : "border-slate-200 bg-slate-50 text-slate-400")}
                        >
                          {on ? "✓ " : "🔒 "}Materi {m}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="mb-1.5 font-bold">Buka / Kunci Kuis:</p>
                  <div className="flex flex-wrap gap-2">
                    {["1", "2", "3", "4", "5", "6", "akhir"].map((q) => {
                      const on = editSet.kuisTerbuka.includes(q);
                      return (
                        <button
                          key={q}
                          type="button"
                          onClick={() =>
                            setEditSet({
                              ...editSet,
                              kuisTerbuka: on ? editSet.kuisTerbuka.filter((x) => x !== q) : [...editSet.kuisTerbuka, q],
                            })
                          }
                          className={cn("rounded-xl border px-3 py-1.5 font-bold", on ? "border-royal bg-ice text-navy" : "border-slate-200 bg-slate-50 text-slate-400")}
                        >
                          {on ? "✓ " : "🔒 "}{q === "akhir" ? "Evaluasi Akhir" : `Q${q}`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 font-bold">
                  <input
                    type="checkbox"
                    className="size-5 accent-royal"
                    checked={editSet.gamifikasiAktif !== false}
                    onChange={(e) => setEditSet({ ...editSet, gamifikasiAktif: e.target.checked })}
                  />
                  <span>
                    Aktifkan Gamifikasi (XP, Koin, Pet Melayang, Misi, &amp; Lencana)
                  </span>
                </label>

                <label className="block font-bold">
                  Pengumuman Kelas
                  <textarea
                    rows={3}
                    value={editSet.pengumuman}
                    onChange={(e) => setEditSet({ ...editSet, pengumuman: e.target.value })}
                    placeholder="Contoh: Kerjakan Materi 1–3 dan Kuis Q1 sebelum Jumat."
                    className="mt-1 w-full rounded-xl border border-slate-300 p-3"
                  />
                </label>

                <Button
                  variant="gold"
                  onClick={async () => {
                    await updateKelasPengaturan(selectedKelas.kodeKelas, editSet);
                    setKelasList((list) => list.map((k) => (k.kodeKelas === selectedKelas.kodeKelas ? { ...k, pengaturan: editSet } : k)));
                    notify("ok", "Pengaturan kelas diperbarui!");
                  }}
                >
                  <Check className="size-4" /> Simpan Pengaturan
                </Button>
              </div>
            </div>
          )}

          {/* 9. REMEDIAL */}
          {tab === "remedial" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-bold">
                <ShieldAlert className="size-5 text-amber-500" /> Siswa di Bawah KKM (&lt; {kkm}) & Percobaan Tambahan
              </h3>
              {summary.needHelp.length === 0 ? (
                <p className="text-sm text-slate-500">Semua siswa sudah memenuhi KKM atau belum ada nilai di bawah KKM.</p>
              ) : (
                <div className="space-y-3">
                  {summary.needHelp.map((s) => {
                    const lowQuizzes = Object.entries(s.progres?.kuis || {}).filter(([, rec]) => rec.best != null && rec.best < kkm);
                    return (
                      <div key={s.uid} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                        <div>
                          <p className="font-display font-bold">#{s.absen} · {s.nama}</p>
                          <p className="text-xs text-slate-600">
                            Kuis di bawah KKM: {lowQuizzes.map(([id, rec]) => `${id === "akhir" ? "Evaluasi Akhir" : `Q${id}`} (${rec.best})`).join(", ") || "Belum tuntas"}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {lowQuizzes.map(([qId]) => {
                            const extra = s.percobaanTambahan?.[qId] ?? 0;
                            return (
                              <Button
                                key={qId}
                                size="sm"
                                variant="secondary"
                                onClick={async () => {
                                  if (!selectedKelas) return;
                                  await grantRemedialAttempt(selectedKelas.kodeKelas, s.uid, qId, extra);
                                  setSiswaList((list) =>
                                    list.map((x) =>
                                      x.uid === s.uid ? { ...x, percobaanTambahan: { ...(x.percobaanTambahan || {}), [qId]: extra + 1 } } : x
                                    )
                                  );
                                  notify("ok", `Tambahan +1 percobaan ${qId === "akhir" ? "Akhir" : "Q" + qId} dibuka untuk ${s.nama}.`);
                                }}
                              >
                                +1 Percobaan {qId === "akhir" ? "Akhir" : `Q${qId}`} (Ekstra: {extra})
                              </Button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          {/* 10. KELOLA GURU (KHUSUS ADMIN) */}
          {tab === "kelola_guru" && isAdmin && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-3 font-display text-lg font-bold">Pengajuan Guru ({pengajuanList.length})</h3>
                {pengajuanList.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada pengajuan guru.</p>
                ) : (
                  <div className="scroll-thin overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Nama</th>
                          <th className="py-2 pr-3">Sekolah</th>
                          <th className="py-2 pr-3">Email</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pengajuanList.map((p) => (
                          <tr key={p.email} className="border-b border-slate-100">
                            <td className="py-2 pr-3 font-semibold">{p.nama}</td>
                            <td className="py-2 pr-3">{p.sekolah}</td>
                            <td className="py-2 pr-3 text-xs font-semibold text-slate-600">{p.email}</td>
                            <td className="py-2 pr-3">
                              <span
                                className={cn(
                                  "rounded-full px-2.5 py-0.5 text-xs font-bold",
                                  p.status === "disetujui"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : p.status === "ditolak"
                                      ? "bg-red-100 text-red-700"
                                      : "bg-amber-100 text-amber-800"
                                )}
                              >
                                {p.status}
                              </span>
                            </td>
                            <td className="py-2">
                              <div className="flex flex-wrap gap-1.5">
                                {p.status !== "disetujui" && (
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    disabled={adminBusy === p.email}
                                    onClick={async () => {
                                      setAdminBusy(p.email);
                                      try {
                                        await approvePengajuanGuru(p);
                                        await loadAdminData();
                                        notify("ok", `${p.nama} disetujui sebagai guru.`);
                                      } catch (err: unknown) {
                                        notify("bad", (err as Error)?.message || "Gagal menyetujui pengajuan.");
                                      } finally {
                                        setAdminBusy(null);
                                      }
                                    }}
                                  >
                                    <Check className="size-3.5" /> Setujui
                                  </Button>
                                )}
                                {p.status !== "ditolak" && (
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    disabled={adminBusy === p.email}
                                    onClick={async () => {
                                      setAdminBusy(p.email);
                                      try {
                                        await rejectPengajuanGuru(p.email);
                                        await loadAdminData();
                                        notify("info", `Pengajuan ${p.nama} ditolak.`);
                                      } catch (err: unknown) {
                                        notify("bad", (err as Error)?.message || "Gagal menolak pengajuan.");
                                      } finally {
                                        setAdminBusy(null);
                                      }
                                    }}
                                  >
                                    Tolak
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <h3 className="mb-3 font-display text-lg font-bold">Daftar Guru Terdaftar ({guruList.length})</h3>
                {guruList.length === 0 ? (
                  <p className="text-sm text-slate-500">Belum ada guru terdaftar.</p>
                ) : (
                  <div className="scroll-thin overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="py-2 pr-3">Nama</th>
                          <th className="py-2 pr-3">Sekolah</th>
                          <th className="py-2 pr-3">Email</th>
                          <th className="py-2 pr-3">Status</th>
                          <th className="py-2">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {guruList.map((g) => (
                          <tr key={g.email} className="border-b border-slate-100">
                            <td className="py-2 pr-3 font-semibold">{g.nama || "-"}</td>
                            <td className="py-2 pr-3">{g.sekolah || "-"}</td>
                            <td className="py-2 pr-3 text-xs font-semibold text-slate-600">{g.email}</td>
                            <td className="py-2 pr-3">
                              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", g.active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700")}>
                                {g.active ? "Aktif" : "Nonaktif"}
                              </span>
                            </td>
                            <td className="py-2">
                              <Button
                                size="sm"
                                variant="secondary"
                                disabled={adminBusy === g.email}
                                onClick={async () => {
                                  setAdminBusy(g.email);
                                  try {
                                    await setGuruActive(g.email, !g.active);
                                    await loadAdminData();
                                    notify("ok", g.active ? `${g.email} dinonaktifkan.` : `${g.email} diaktifkan kembali.`);
                                  } catch (err: unknown) {
                                    notify("bad", (err as Error)?.message || "Gagal mengubah status guru.");
                                  } finally {
                                    setAdminBusy(null);
                                  }
                                }}
                              >
                                {g.active ? "Nonaktifkan" : "Aktifkan"}
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
