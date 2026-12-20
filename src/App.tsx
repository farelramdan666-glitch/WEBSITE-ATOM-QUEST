import { useEffect, useRef, type ReactNode } from "react";
import { Lock } from "lucide-react";
import { AppProvider, useApp } from "./core/store";
import { go, replace, useRoute } from "./core/router";
import { bgmTrackForRoute, isBgmPlaying, setBgmRouteAllowed, setBgmTrack, subscribeAudioState, tryAutoplayBgm, unlockAudio } from "./core/audio";
import { AtomLogo } from "./components/art/AtomLogo";
import { AppShell, Button, CelebrationLayer, ConfirmModal, SectionCard, ToastLayer } from "./components/ui";
import { WebShell } from "./components/WebShell";
import { useFocusExitPrompt } from "./core/focusGuard";
import {
  KarakterPage,
  KelasCodePage,
  NamaPetPage,
  PublicHomePage,
  stageToRoute,
} from "./pages/Intro";
import { PengembangPage } from "./pages/PengembangPage";
import { HomePage } from "./pages/Home";
import { PetunjukPage, ProfilPage, TujuanPage } from "./pages/Info";
import { MateriDetail, MateriMenu } from "./pages/Materi";
import { GameMenu, LabMenu } from "./pages/Lab";
import { PeriodikLab } from "./labs/PeriodikLab";
import { RutherfordExperiment } from "./labs/Rutherford";
import { BuilderExperiment } from "./labs/AtomBuilder";
import { FlameExperiment } from "./labs/FlameTest";
import { KuisMenu, KuisRun } from "./pages/Kuis";
import { Game1 } from "./games/Game1";
import { Game2 } from "./games/Game2";
import { Game3 } from "./games/Game3";
import { PetPage } from "./pages/PetPage";
import { GuruDashboardPage, GuruLoginPage } from "./pages/GuruDashboard";
import { GayaPage } from "./pages/GayaPage";
import { materiDone } from "./core/gamification";
import type { AccessStage } from "./core/types";

function LockedView({ title, back, message, actionLabel }: { title: string; back: string; message: string; actionLabel: string }) {
  return (
    <AppShell title={title} back={back}>
      <SectionCard className="mx-auto max-w-lg text-center">
        <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full bg-ice text-royal">
          <Lock className="size-8" aria-hidden />
        </div>
        <h2 className="font-display text-2xl font-bold text-navy">{title} Masih Terkunci</h2>
        <p className="mt-2 text-base font-semibold text-[#3a4f95]">{message}</p>
        <div className="mt-5 flex justify-center gap-3">
          <Button variant="gold" onClick={() => go(back)}>
            {actionLabel}
          </Button>
        </div>
      </SectionCard>
    </AppShell>
  );
}

const STAGE_BLOCK_MSG: Record<AccessStage, string> = {
  anonim: "Masuk dengan Google dulu untuk mengakses fitur belajar.",
  login: "Masukkan kode kelas dan nomor absen dulu, ya.",
  kelas_terverifikasi: "Pilih karakter peneliti dulu, ya.",
  karakter_dipilih: "Isi nama panggilan dan pilih pet dulu, ya.",
  siap: "",
};

const ONBOARD_ROUTES = ["kode-kelas", "karakter", "nama-pet"];
const LEARN_ROUTES = ["home", "profil", "petunjuk", "tujuan", "materi", "lab", "kuis", "game", "pet"];

function Router() {
  const fullPath = useRoute();
  const basePath = fullPath.split("?")[0];

  const { data, accessStage, openClassResume, settings, guru, pendingGuruAuth, authReady, kelasConfig, notify } = useApp();
  const seg = basePath.split("/").filter(Boolean);
  const head = seg[0] ?? "";
  const lastRedirectRef = useRef<{ from: string; to: string; at: number } | null>(null);

  // Penjaga rute terpusat berdasarkan state machine: anonim -> login -> kelas_terverifikasi -> karakter_dipilih -> siap
  let redirect: string | null = null;
  let redirectReason = "";

  if (head === "guru") {
    if (seg[1] === "masuk") {
      if (guru) redirect = "/guru";
    } else if (authReady && !guru) {
      redirect = pendingGuruAuth ? "/guru/masuk" : data ? "/home" : "/guru/masuk";
    }
  } else if (head === "pengembang" || head === "gaya") {
    // Halaman Pengembang & galeri gaya boleh diakses kapan saja (publik maupun sudah login)
  } else if (authReady) {
    // Tahan tampilan "Pilih Sesi Belajarmu" di /kode-kelas selama openClassResume aktif (cegah auto-skip ke /home)
    if (openClassResume) {
      if (head !== "kode-kelas") {
        redirect = "/kode-kelas";
      }
    } else if (LEARN_ROUTES.includes(head)) {
      if (accessStage !== "siap") {
        redirect = stageToRoute(accessStage);
        redirectReason = STAGE_BLOCK_MSG[accessStage];
      }
    } else if (ONBOARD_ROUTES.includes(head)) {
      if (accessStage === "anonim") {
        redirect = "/";
        redirectReason = STAGE_BLOCK_MSG.anonim;
      } else if (accessStage === "siap") {
        // Onboarding terkunci setelah selesai: tidak bisa dibuka ulang untuk mengubah kelas/absen/karakter/pet
        redirect = "/home";
      } else if (head === "kode-kelas") {
        // Boleh mundur ke /kode-kelas selama onboarding belum selesai (stage !== "siap")
      } else if (head === "karakter") {
        // Boleh diakses di kelas_terverifikasi atau mundur dari karakter_dipilih; cegah loncat dari login
        if (accessStage === "login") {
          redirect = stageToRoute(accessStage);
          redirectReason = STAGE_BLOCK_MSG.login;
        }
      } else if (head === "nama-pet") {
        if (accessStage !== "karakter_dipilih") {
          redirect = stageToRoute(accessStage);
          if (accessStage === "login" || accessStage === "kelas_terverifikasi") {
            redirectReason = STAGE_BLOCK_MSG[accessStage];
          }
        }
      }
    } else if (head === "") {
      // Pengguna yang sudah menyelesaikan seluruh langkah langsung masuk beranda pembelajaran
      if (accessStage === "siap") {
        redirect = "/home";
      }
    } else {
      // Rute tidak dikenal -> arahkan sesuai stage
      redirect = stageToRoute(accessStage);
    }
  }

  useEffect(() => {
    if (!redirect) return;
    const now = Date.now();
    const prev = lastRedirectRef.current;
    if (prev && prev.from === basePath && prev.to === redirect && now - prev.at < 300) return;
    lastRedirectRef.current = { from: basePath, to: redirect, at: now };
    if (redirectReason) notify("info", redirectReason);
    replace(redirect);
  }, [basePath, redirect, redirectReason, notify]);

  const basePathRef = useRef(basePath);
  basePathRef.current = basePath;
  const musicOnRef = useRef(settings.music);
  musicOnRef.current = settings.music;

  // Pemetaan BGM lintas semua rute (termasuk halaman pembuka /#/ dengan Quantum Lab.mp3).
  // Sesi Lab/Game/Kuis beralih saat menekan "Mulai" di BriefingCard.
  useEffect(() => {
    setBgmRouteAllowed(true);
    const t = bgmTrackForRoute(basePath);
    if (t === "main" || t === "materi" || t === "pet") {
      setBgmTrack(t);
    }
  }, [basePath]);

  // Coba putar BGM langsung saat web pertama kali dibuka (/#/) bila diizinkan browser,
  // dan pertahankan listener gestur (capture) sampai playback benar-benar terkonfirmasi berjalan.
  useEffect(() => {
    setBgmRouteAllowed(true);
    const getStartTrack = (p: string) => {
      const rt = bgmTrackForRoute(p);
      return rt === "lab" || rt === "game" || rt === "quiz" ? "main" : rt;
    };

    if (musicOnRef.current) {
      tryAutoplayBgm(getStartTrack(basePathRef.current));
    }

    let listenersAttached = true;
    const events = ["pointerdown", "pointerup", "click", "touchend", "keydown"] as const;

    const detach = () => {
      if (!listenersAttached) return;
      listenersAttached = false;
      for (const ev of events) {
        window.removeEventListener(ev, onGesture, true);
      }
    };

    const onGesture = () => {
      if (!musicOnRef.current) return;
      if (isBgmPlaying()) {
        detach();
        return;
      }
      unlockAudio(true, getStartTrack(basePathRef.current));
    };

    const onPageShow = () => {
      if (musicOnRef.current && !isBgmPlaying()) {
        tryAutoplayBgm(getStartTrack(basePathRef.current));
      }
    };

    const unsubAudio = subscribeAudioState(() => {
      if (isBgmPlaying()) detach();
    });

    for (const ev of events) {
      window.addEventListener(ev, onGesture, { capture: true, passive: true });
    }
    window.addEventListener("pageshow", onPageShow);

    return () => {
      detach();
      unsubAudio();
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  // Tunggu status auth Firebase selesai sebelum menggambar halaman (hindari kilatan layar login)
  if (!authReady) {
    return (
      <div className="brand-backdrop flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
        <AtomLogo size={140} speed={2} />
        <p className="font-display text-lg font-bold text-navy">Memeriksa sesi akun...</p>
      </div>
    );
  }

  if (redirect) return null;

  if (head === "guru") {
    return seg[1] === "masuk" || !guru ? <GuruLoginPage /> : <GuruDashboardPage />;
  }
  if (head === "gaya") {
    return <GayaPage />;
  }
  if (head === "pengembang") {
    return <PengembangPage />;
  }
  if (head === "") {
    return <PublicHomePage />;
  }
  if (head === "kode-kelas") {
    return <KelasCodePage />;
  }
  if (head === "karakter") {
    return <KarakterPage />;
  }
  if (head === "nama-pet") {
    return <NamaPetPage />;
  }

  if (!data || accessStage !== "siap") return <PublicHomePage />;

  let page: ReactNode;
  switch (head) {
    case "home":
      page = <HomePage />;
      break;
    case "profil":
      page = <ProfilPage />;
      break;
    case "petunjuk":
      page = <PetunjukPage />;
      break;
    case "tujuan":
      page = <TujuanPage />;
      break;
    case "materi": {
      if (seg[1]) {
        const id = +seg[1];
        const closedByTeacher = kelasConfig.materiTerbuka && !kelasConfig.materiTerbuka.includes(id);
        if (!(id >= 1 && id <= 6)) {
          page = <MateriMenu />;
        } else if (closedByTeacher) {
          page = <LockedView title={`Materi ${id}`} back="/materi" message={`Materi ${id} sedang dikunci oleh gurumu saat ini.`} actionLabel="Kembali ke Daftar Materi" />;
        } else if (data.progress.materi[id] === "terkunci") {
          page = <LockedView title={`Materi ${id}`} back="/materi" message={`Selesaikan Materi ${id - 1} dulu untuk membuka Materi ${id}.`} actionLabel="Buka Daftar Materi" />;
        } else {
          page = <MateriDetail key={seg[1]} id={id} />;
        }
      } else {
        page = <MateriMenu />;
      }
      break;
    }
    case "lab":
      page =
        seg[1] === "periodik" ? <PeriodikLab /> : seg[1] === "e1" ? <RutherfordExperiment /> : seg[1] === "e2" ? <BuilderExperiment /> : seg[1] === "e3" ? <FlameExperiment /> : <LabMenu />;
      break;
    case "kuis": {
      if (seg[1]) {
        const openList = kelasConfig.kuisTerbuka;
        const closedByTeacher = openList && !openList.includes(seg[1]);
        if (seg[1] === "akhir") {
          if (closedByTeacher) {
            page = <LockedView title="Evaluasi Akhir" back="/kuis" message="Evaluasi Akhir sedang dikunci oleh gurumu saat ini." actionLabel="Kembali ke Menu Kuis" />;
          } else if (materiDone(data) < 6) {
            page = <LockedView title="Evaluasi Akhir" back="/kuis" message="Selesaikan semua 6 materi terlebih dahulu untuk membuka Evaluasi Akhir." actionLabel="Kembali ke Menu Kuis" />;
          } else {
            page = <KuisRun key="akhir" id="akhir" />;
          }
        } else {
          const id = +seg[1];
          if (!(id >= 1 && id <= 6)) {
            page = <KuisMenu />;
          } else if (closedByTeacher) {
            page = <LockedView title={`Kuis Materi ${id}`} back="/kuis" message={`Kuis Materi ${id} sedang dikunci oleh gurumu saat ini.`} actionLabel="Kembali ke Menu Kuis" />;
          } else if (data.progress.materi[id] !== "selesai") {
            page = <LockedView title={`Kuis Materi ${id}`} back="/kuis" message={`Selesaikan Materi ${id} dulu untuk membuka Kuis Materi ${id}.`} actionLabel="Kembali ke Menu Kuis" />;
          } else {
            page = <KuisRun key={seg[1]} id={seg[1]} />;
          }
        }
      } else {
        page = <KuisMenu />;
      }
      break;
    }
    case "game":
      page = seg[1] === "1" ? <Game1 /> : seg[1] === "2" ? <Game2 /> : seg[1] === "3" ? <Game3 /> : <GameMenu />;
      break;
    case "pet":
      page = <PetPage key={seg[1] ?? "pet"} />;
      break;
    default:
      page = <HomePage />;
  }
  return <WebShell>{page}</WebShell>;
}

function FocusExitDialog() {
  const { open, stay, leave } = useFocusExitPrompt();
  return (
    <ConfirmModal
      open={open}
      danger
      title="Keluar dari kuis?"
      text="Apakah kamu yakin ingin keluar dari kuis ini? Jika keluar sekarang, seluruh progres kuis akan direset dan kamu harus mengulanginya dari awal."
      yes="Keluar"
      no="Tetap Belajar"
      onNo={stay}
      onYes={leave}
    />
  );
}

export default function App() {
  return (
    <AppProvider>
      <Router />
      <ToastLayer />
      <CelebrationLayer />
      <FocusExitDialog />
    </AppProvider>
  );
}
