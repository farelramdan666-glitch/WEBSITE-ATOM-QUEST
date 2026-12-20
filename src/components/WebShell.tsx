import { useEffect, useRef, useState, type ReactNode } from "react";
import { Atom, BookOpen, CheckSquare, Coins, FlaskConical, Gamepad2, Home, PawPrint } from "lucide-react";
import { currentPath, go, useRoute } from "../core/router";
import { useApp, useUser } from "../core/store";
import { levelProgress } from "../core/gamification";
import { sfx } from "../core/audio";
import { cn } from "../utils/cn";
import { AvatarHead } from "./art/Characters";
import { MinimalAtomicBg, type MinimalBgVariant } from "./art/MinimalAtomicBg";
import { FloatingPet } from "./FloatingPet";
import { SlidingTabs } from "./SlidingTabs";
import { ConfirmModal, Modal, MuteButton, SettingsModal, ThemeToggleButton } from "./ui";
import { PetunjukContent, TujuanContent } from "../pages/Info";

export function WebShell({ children }: { children: ReactNode }) {
  const d = useUser();
  const { gamifikasiOn, account, logoutStudent } = useApp();
  const path = useRoute();
  const lp = levelProgress(d.stats.xp);

  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [petunjukOpen, setPetunjukOpen] = useState(false);
  const [tujuanOpen, setTujuanOpen] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [busyExit, setBusyExit] = useState(false);
  const exitLockRef = useRef(false);
  const friendlyProfileName =
    d.profile.name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ") || "Peneliti";

  const menuRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLElement>(null);

  // Micro-interaction pop ketika XP, Level, atau Koin berubah
  const prevStatsRef = useRef({ xp: d.stats.xp, coins: d.stats.coins, level: lp.level });
  const [xpPop, setXpPop] = useState(false);
  const [coinPop, setCoinPop] = useState(false);

  useEffect(() => {
    const prev = prevStatsRef.current;
    let t1: number | undefined;
    let t2: number | undefined;
    if (d.stats.xp !== prev.xp || lp.level !== prev.level) {
      setXpPop(true);
      t1 = window.setTimeout(() => setXpPop(false), 320);
    }
    if (d.stats.coins !== prev.coins) {
      setCoinPop(true);
      t2 = window.setTimeout(() => setCoinPop(false), 320);
    }
    prevStatsRef.current = { xp: d.stats.xp, coins: d.stats.coins, level: lp.level };
    return () => {
      if (t1) window.clearTimeout(t1);
      if (t2) window.clearTimeout(t2);
    };
  }, [d.stats.xp, d.stats.coins, lp.level]);

  // Scroll ke atas & fokus ke judul halaman tiap pindah rute (hindari breadcrumb tertutup header)
  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const t = window.setTimeout(() => {
      const h1 = viewRef.current?.querySelector<HTMLElement>("[data-page-title]");
      if (h1) h1.focus({ preventScroll: true });
      else viewRef.current?.focus({ preventScroll: true });
    }, 30);
    return () => window.clearTimeout(t);
  }, [path]);

  // Tutup dropdown avatar dengan Esc & klik di luar
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [menuOpen]);

  const isActive = (prefix: string) => (prefix === "/home" ? path === "/home" : path === prefix || path.startsWith(prefix + "/"));

  const navLinks = [
    { to: "/home", label: "Beranda" },
    { to: "/materi", label: "Materi" },
    { to: "/lab", label: "Laboratorium" },
    { to: "/game", label: "Game" },
    { to: "/kuis", label: "Kuis" },
    ...(gamifikasiOn ? [{ to: "/pet", label: "Pet" }] : []),
  ];

  const bottomTabs = [
    { to: "/home", label: "Beranda", icon: Home },
    { to: "/materi", label: "Materi", icon: BookOpen },
    { to: "/lab", label: "Lab", icon: FlaskConical },
    { to: "/game", label: "Game", icon: Gamepad2 },
    { to: "/kuis", label: "Kuis", icon: CheckSquare },
    ...(gamifikasiOn ? [{ to: "/pet", label: "Pet", icon: PawPrint }] : []),
  ];

  const navTo = (to: string) => {
    sfx("nav_switch");
    setMenuOpen(false);
    if (currentPath() !== to) go(to);
  };

  const bgVariant: MinimalBgVariant = path.startsWith("/materi")
    ? "materi"
    : path.startsWith("/lab")
      ? "lab"
      : path.startsWith("/game")
        ? "game"
        : path.startsWith("/kuis")
          ? "kuis"
          : path.startsWith("/pet")
            ? "pet"
            : "home";

  return (
    <div className="relative min-h-screen text-[var(--min-text)]">
      <MinimalAtomicBg variant={bgVariant} />
      {/* Navbar tetap */}
      <header className="sticky top-0 z-30 border-b border-[var(--min-border)] bg-[var(--nav-bg)] backdrop-blur-md">
        <div className="mx-auto flex min-h-[60px] w-full max-w-[1600px] items-center gap-2 px-3 py-1.5 min-[720px]:min-h-[68px] sm:px-6 lg:px-8 xl:gap-5 xl:px-10">
          <button
            type="button"
            onClick={() => navTo("/home")}
            className="flex min-h-[44px] shrink-0 cursor-pointer items-center gap-2 rounded-xl pr-1 text-left font-display text-lg font-bold text-[var(--min-text)] xl:gap-2.5 xl:pr-2 xl:text-[22px]"
          >
            <span className="min-icon-box size-9 p-1.5">
              <img src="/aset-asli/atom.png" alt="Logo Atom Quest" className="size-full object-contain" />
            </span>
            <span className="max-[719px]:hidden">Atom Quest</span>
          </button>

          <nav aria-label="Menu utama" className="hidden lg:flex">
            <SlidingTabs
              role="navigation"
              ariaLabel="Menu utama"
              items={navLinks.map((n) => ({ id: n.to, label: n.label }))}
              activeId={navLinks.find((n) => isActive(n.to))?.to ?? ""}
              onSelect={(to) => navTo(to)}
              itemClassName="!px-3 xl:!px-3.5 xl:!text-[15px]"
            />
          </nav>

          <div ref={menuRef} className="relative ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 xl:gap-2.5">
            <ThemeToggleButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />
            <MuteButton className="!size-[40px] !min-h-[40px] !min-w-[40px]" />

            {gamifikasiOn && (
              <>
                <div
                  className={cn(
                    "hidden items-center gap-2 rounded-full border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-2.5 py-1 text-xs font-bold text-[var(--min-text)] shadow-[0_2px_0_var(--min-card-edge)] transition-transform min-[720px]:inline-flex xl:px-3 xl:text-sm",
                    xpPop && "animate-stat-pop border-[var(--min-gold)]"
                  )}
                  title={`${d.stats.xp} XP`}
                >
                  <span className="font-display">Lv {lp.level}</span>
                  <span className="min-progress !h-2 w-14 xl:w-18" role="progressbar" aria-valuenow={Math.round(lp.pct)} aria-valuemin={0} aria-valuemax={100} aria-label="Progres XP">
                    <span className="min-progress-fill is-gold block" style={{ width: `${lp.pct}%` }} />
                  </span>
                </div>

                <div
                  className={cn(
                    "inline-flex min-h-[38px] items-center gap-1.5 rounded-full border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-3 py-1 font-display text-sm font-bold text-[var(--min-text)] shadow-[0_2px_0_var(--min-card-edge)] transition-transform",
                    coinPop && "animate-stat-pop border-[var(--min-gold)]"
                  )}
                  aria-label={`${d.stats.coins} koin`}
                >
                  <Coins className="size-4 text-[var(--accent-gold)]" aria-hidden />
                  <span>{d.stats.coins}</span>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => {
                sfx("click");
                setMenuOpen((o) => !o);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Menu profil"
              className="size-[42px] min-h-[44px] min-w-[44px] shrink-0 cursor-pointer overflow-hidden rounded-full border border-[var(--min-border-strong)] bg-[var(--min-surface-alt)] p-0 shadow-xs transition-transform hover:scale-105"
            >
              <AvatarHead kind={d.profile.character} className="size-full border-0 bg-transparent" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Menu akun"
                className="min-card animate-pop absolute right-0 top-[54px] z-40 grid min-w-[220px] p-1.5"
              >
                <div className="border-b border-[var(--min-border)] px-3.5 py-2 text-xs font-bold text-[var(--min-muted)]">
                  <p className="truncate text-[var(--min-text)]">
                    {friendlyProfileName}
                    {gamifikasiOn ? ` · Lv ${lp.level}` : ""}
                  </p>
                  {account?.auth.email && <p className="truncate font-semibold text-[var(--min-muted)]">{account.auth.email}</p>}
                </div>
                <button type="button" role="menuitem" onClick={() => navTo("/profil")} className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]">
                  Profil
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    sfx("ui_click");
                    setMenuOpen(false);
                    setSettingsOpen(true);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]"
                >
                  Pengaturan
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    sfx("ui_click");
                    setMenuOpen(false);
                    setPetunjukOpen(true);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]"
                >
                  Petunjuk
                </button>
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    sfx("ui_click");
                    setMenuOpen(false);
                    setTujuanOpen(true);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]"
                >
                  Tujuan Pembelajaran
                </button>
                <button type="button" role="menuitem" onClick={() => navTo("/pengembang")} className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--min-text)] hover:bg-[var(--min-surface-alt)]">
                  Pengembang Website
                </button>
                <div className="my-1 border-t border-[var(--min-border)]" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    sfx("ui_click");
                    setMenuOpen(false);
                    setExitOpen(true);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl px-3.5 py-2 text-left font-display text-[15px] font-semibold text-[var(--danger)] hover:bg-[var(--bg-danger-soft)]"
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Wadah konten scroll vertikal dengan ruang aman bawah untuk floating pet */}
      <main
        id="view"
        ref={viewRef}
        tabIndex={-1}
        className="relative z-10 mx-auto w-full max-w-[1600px] px-[14px] pt-4 pb-32 focus:outline-none min-[720px]:px-6 min-[720px]:pt-6 lg:px-8 lg:pb-20 xl:px-10"
      >
        {children}
      </main>

      {/* Pet melayang persisten */}
      <FloatingPet />

      {/* Tab bawah untuk HP & tablet (<1024px) dengan indikator meluncur */}
      <nav
        aria-label="Menu bawah"
        className="fixed inset-x-0 bottom-0 z-25 border-t border-[var(--min-border)] bg-[var(--nav-bg)] px-1.5 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-md lg:hidden"
      >
        <SlidingTabs
          role="navigation"
          ariaLabel="Menu bawah"
          fullWidth
          className="!border-0 !bg-transparent !p-0 !shadow-none"
          itemClassName="!min-h-[48px] !flex-col !gap-0.5 !px-0.5 !py-1 !text-[10px] sm:!text-[11px]"
          items={bottomTabs.map((t) => {
            const Icon = t.icon;
            return {
              id: t.to,
              ariaLabel: t.label,
              label: (
                <>
                  <Icon className="size-[18px] shrink-0 sm:size-5" aria-hidden />
                  <span className="truncate">{t.label}</span>
                </>
              ),
            };
          })}
          activeId={bottomTabs.find((t) => isActive(t.to))?.to ?? ""}
          onSelect={(to) => navTo(to)}
        />
      </nav>

      {/* Modal dari menu avatar */}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      <Modal open={petunjukOpen} onClose={() => setPetunjukOpen(false)} title="Petunjuk Penggunaan">
        <PetunjukContent />
      </Modal>

      <Modal open={tujuanOpen} onClose={() => setTujuanOpen(false)} title="Tujuan Pembelajaran">
        <TujuanContent onDoneAction={() => setTujuanOpen(false)} />
      </Modal>

      <ConfirmModal
        open={exitOpen}
        title="Keluar dari akun ini?"
        text="Sesi aktif di perangkat ini akan ditutup tanpa menghapus progres belajarmu. Kamu akan kembali ke beranda publik."
        yes={busyExit ? "Keluar..." : "Ya, keluar"}
        no="Batal"
        onNo={() => !busyExit && setExitOpen(false)}
        onYes={async () => {
          if (busyExit || exitLockRef.current) return;
          exitLockRef.current = true;
          setBusyExit(true);
          try {
            await logoutStudent();
            setExitOpen(false);
            go("/");
          } finally {
            setBusyExit(false);
            exitLockRef.current = false;
          }
        }}
      />
    </div>
  );
}

export function BrandChipBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 font-display font-bold text-navy">
      <Atom className="size-4 text-royal" aria-hidden /> Atom Quest
    </span>
  );
}
