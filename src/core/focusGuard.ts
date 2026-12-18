import { useEffect, useState, useSyncExternalStore } from "react";

/**
 * Penjaga mode fokus untuk aktivitas Kuis, Game, dan Laboratorium (Poin 9).
 * Mencegat navigasi tombol Kembali browser, muat ulang/tutup tab, dan klik menu/navbar.
 */
interface GuardState {
  active: boolean;
  lockedPath: string;
}

let state: GuardState = { active: false, lockedPath: "" };
let pendingAction: (() => void) | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => fn());
}

function getHashPath(): string {
  const h = window.location.hash.replace(/^#/, "");
  return h || "/";
}

export function setFocusGuard(active: boolean) {
  state = { active, lockedPath: active ? getHashPath() : "" };
  if (!active) pendingAction = null;
  emit();
}

export function isFocusGuardActive(): boolean {
  return state.active;
}

/** Reaktif: true selama kuis berwaktu berjalan (dipakai pet pendamping agar diam). */
export function useFocusGuardActive(): boolean {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => state.active,
    () => false
  );
}

export function interceptGo(targetPath: string, performGo: (p: string) => void): boolean {
  if (!state.active || targetPath === state.lockedPath) return false;
  pendingAction = () => {
    setFocusGuard(false);
    performGo(targetPath);
  };
  emit();
  return true;
}

export function interceptHashChange(): boolean {
  if (!state.active || !state.lockedPath) return false;
  const targetPath = getHashPath();
  if (targetPath === state.lockedPath) return false;
  // Kembalikan URL ke rute terkunci tanpa memicu render ulang
  const lockedUrl = window.location.pathname + window.location.search + "#" + state.lockedPath;
  window.history.replaceState(null, "", lockedUrl);
  pendingAction = () => {
    setFocusGuard(false);
    window.location.hash = "#" + targetPath;
  };
  emit();
  return true;
}

export function confirmLeaveFocus() {
  const act = pendingAction;
  setFocusGuard(false);
  act?.();
}

export function cancelLeaveFocus() {
  pendingAction = null;
  emit();
}

export function useFocusExitPrompt() {
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const sync = () => setShowModal(Boolean(state.active && pendingAction));
    listeners.add(sync);
    sync();

    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!state.active) return;
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => {
      listeners.delete(sync);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  return {
    open: showModal,
    stay: cancelLeaveFocus,
    leave: confirmLeaveFocus,
  };
}
