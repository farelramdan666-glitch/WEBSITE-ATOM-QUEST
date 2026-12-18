import { useEffect, useState } from "react";
import { interceptGo, interceptHashChange } from "./focusGuard";

export function currentPath(): string {
  const h = window.location.hash.replace(/^#/, "");
  return h || "/";
}

function applyHash(path: string) {
  if (currentPath() === path) return;
  window.location.hash = "#" + path;
  window.scrollTo({ top: 0 });
}

export function go(path: string) {
  if (currentPath() === path) return;
  if (interceptGo(path, applyHash)) return;
  applyHash(path);
}

export function replace(path: string) {
  const url = window.location.pathname + window.location.search + "#" + path;
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function useRoute(): string {
  const [path, setPath] = useState(currentPath());
  useEffect(() => {
    const on = () => {
      if (interceptHashChange()) return;
      setPath(currentPath());
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return path;
}
