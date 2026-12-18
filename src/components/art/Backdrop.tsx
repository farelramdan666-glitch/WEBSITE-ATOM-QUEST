import { MinimalAtomicBg } from "./MinimalAtomicBg";

export function Backdrop({ className }: { dim?: boolean; variant?: "default" | "lab"; className?: string }) {
  return <MinimalAtomicBg variant="home" className={className} />;
}
