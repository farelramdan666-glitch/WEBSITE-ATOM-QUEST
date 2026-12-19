import { useEffect, useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import type { Soal } from "../core/types";
import { shuffle } from "../core/gamification";
import { sfx } from "../core/audio";
import { useApp } from "../core/store";
import { Button } from "./ui";
import { cn } from "../utils/cn";

const SUPMAP: Record<string, string> = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9", "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" };
export function normalize(s: string) {
  return s
    .toLowerCase()
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUPMAP[c])
    .replace(/[\s,\-–−_^[\]()]/g, "");
}

const BENAR = ["Tepat!", "Benar!", "Mantap!", "Keren!"];
const SALAH = ["Belum tepat.", "Hampir benar.", "Cek pembahasannya:"];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

export function QuestionView({
  soal,
  onResult,
  onNext,
  nextLabel = "Lanjut",
  expired,
  index,
  total,
  hideCounter = false,
}: {
  soal: Soal;
  onResult: (correct: boolean, userAnswer?: string, keyAnswer?: string, expiredNow?: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
  expired?: boolean;
  index?: number;
  total?: number;
  hideCounter?: boolean;
}) {
  const { triggerPetReact } = useApp();
  const [answered, setAnswered] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [picked, setPicked] = useState<number | boolean | null>(null);
  const [text, setText] = useState("");
  const [match, setMatch] = useState<Record<number, string>>({});
  const [msg, setMsg] = useState("");
  const reported = useRef(false);

  // Acak urutan opsi PG sambil menyimpan indeks asli agar kunci tetap akurat (Poin 10)
  const pgOptions = useMemo(() => {
    if (soal.tipe !== "pg") return [];
    return shuffle(soal.opsi.map((label, origIdx) => ({ label, origIdx })));
  }, [soal]);

  const rights = useMemo(() => (soal.tipe === "jodoh" ? shuffle(soal.pasangan.map((p) => p[1])) : []), [soal]);

  const getKeyText = () => {
    if (soal.tipe === "pg") return soal.opsi[soal.kunci];
    if (soal.tipe === "bs") return soal.kunci ? "Benar" : "Salah";
    if (soal.tipe === "isian") return soal.kunci[0];
    return soal.pasangan.map(([l, r]) => `${l} → ${r}`).join("; ");
  };

  const finish = (ok: boolean, userAns = "", expiredNow = false) => {
    if (reported.current) return;
    reported.current = true;
    setAnswered(true);
    setCorrect(ok);
    setMsg(expiredNow ? "Waktu habis." : ok ? pick(BENAR) : pick(SALAH));
    sfx(ok ? "quiz_correct" : "quiz_wrong");
    triggerPetReact(ok ? "correct" : "wrong");
    onResult(ok, expiredNow ? "(Waktu habis)" : userAns, getKeyText(), expiredNow);
  };

  useEffect(() => {
    if (expired && !reported.current) finish(false, "", true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expired]);

  const optClass = (i: number | boolean) => {
    const isKey = soal.tipe === "pg" ? soal.kunci === i : soal.tipe === "bs" ? soal.kunci === i : false;
    return cn(
      "min-opt",
      answered && isKey && "is-correct",
      answered && picked === i && !isKey && "animate-shake is-wrong",
      answered && !isKey && picked !== i && "is-dimmed"
    );
  };

  return (
    <div className="space-y-4">
      {!hideCounter && index !== undefined && total !== undefined && (
        <p className="font-display text-xs font-bold uppercase tracking-wider text-[var(--min-link)]">
          Soal {index + 1} / {total}
        </p>
      )}
      <p className="text-[1.08rem] font-bold leading-relaxed text-[var(--min-text)] sm:text-lg">{soal.tanya}</p>

      {soal.tipe === "pg" && (
        <div className="grid gap-3" role="group" aria-label="Pilihan jawaban">
          {pgOptions.map((o, viewIdx) => (
            <button
              key={o.origIdx}
              type="button"
              disabled={answered}
              className={optClass(o.origIdx)}
              onClick={() => {
                setPicked(o.origIdx);
                finish(o.origIdx === soal.kunci, o.label);
              }}
            >
              <span className="min-opt-badge">{String.fromCharCode(65 + viewIdx)}</span>
              <span className="flex-1 text-[0.98rem] leading-snug">{o.label}</span>
              {answered && soal.kunci === o.origIdx && <Check className="size-5 shrink-0" aria-label="Benar" />}
              {answered && picked === o.origIdx && soal.kunci !== o.origIdx && <X className="size-5 shrink-0" aria-label="Salah" />}
            </button>
          ))}
        </div>
      )}

      {soal.tipe === "bs" && (
        <div className="grid grid-cols-2 gap-3">
          {[true, false].map((v) => (
            <button
              key={String(v)}
              type="button"
              disabled={answered}
              className={optClass(v)}
              onClick={() => {
                setPicked(v);
                finish(v === soal.kunci, v ? "Benar" : "Salah");
              }}
            >
              <span className="flex-1 text-center font-display text-lg font-bold">{v ? "Benar" : "Salah"}</span>
              {answered && soal.kunci === v && <Check className="size-5 shrink-0" aria-label="Benar" />}
              {answered && picked === v && soal.kunci !== v && <X className="size-5 shrink-0" aria-label="Salah" />}
            </button>
          ))}
        </div>
      )}

      {soal.tipe === "isian" && (
        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (!answered && text.trim()) finish(soal.kunci.map(normalize).includes(normalize(text)), text.trim());
          }}
        >
          <input
            className="min-input flex-1"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={answered}
            placeholder={soal.petunjuk ?? "Ketik jawabanmu..."}
            aria-label="Jawaban isian"
            maxLength={40}
          />
          <Button type="submit" variant="gold" silent disabled={answered || !text.trim()}>
            Periksa
          </Button>
        </form>
      )}

      {soal.tipe === "jodoh" && (
        <div className="space-y-2.5">
          {soal.pasangan.map(([l, r], i) => {
            const ok = answered && match[i] === r;
            return (
              <div key={l} className="grid items-center gap-2.5 sm:grid-cols-2">
                <div className="rounded-2xl border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface-alt)] px-4 py-2.5 font-display font-bold text-[var(--min-text)] shadow-[0_2px_0_var(--min-card-edge)]">
                  {l}
                </div>
                <div className="flex items-center gap-2">
                  <select
                    className={cn(
                      "min-input",
                      answered &&
                        (ok
                          ? "!border-[var(--success)] !bg-[var(--bg-success-soft)] !text-[var(--text-success-soft)]"
                          : "!border-[var(--danger)] !bg-[#c92a2a] !text-white")
                    )}
                    value={match[i] ?? ""}
                    disabled={answered}
                    aria-label={`Pasangan untuk ${l}`}
                    onChange={(e) => {
                      sfx("ui_click");
                      setMatch({ ...match, [i]: e.target.value });
                    }}
                  >
                    <option value="">Pilih pasangan...</option>
                    {rights.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  {answered && (ok ? <Check className="size-5 shrink-0 text-[var(--success)]" aria-label="Benar" /> : <X className="size-5 shrink-0 text-[var(--danger)]" aria-label="Salah" />)}
                </div>
              </div>
            );
          })}
          {!answered && (
            <Button
              variant="gold"
              disabled={Object.keys(match).length < soal.pasangan.length || Object.values(match).some((v) => !v)}
              onClick={() =>
                finish(
                  soal.pasangan.every((p, i) => match[i] === p[1]),
                  soal.pasangan.map(([l], i) => `${l} → ${match[i] ?? "-"}`).join("; ")
                )
              }
            >
              Periksa
            </Button>
          )}
        </div>
      )}

      {answered && (
        <div
          className={cn(
            "animate-pop rounded-2xl border-[1.5px] p-4 shadow-[0_3px_0_var(--min-card-edge)]",
            correct
              ? "border-[var(--success)] bg-[var(--bg-success-soft)] text-[var(--text-success-soft)]"
              : "border-[var(--danger)] bg-[var(--bg-danger-soft)] text-[var(--text-danger-soft)]"
          )}
          role="status"
        >
          <p className="flex items-center gap-2 font-display text-base font-bold">
            {correct ? <Check className="size-5 shrink-0" aria-hidden /> : <X className="size-5 shrink-0" aria-hidden />}
            <span>{msg}</span>
          </p>
          <p className="mt-1 text-sm leading-relaxed">
            {soal.bahas}
            {!correct && soal.tipe === "isian" && (
              <>
                {" "}
                <strong>Kunci: {soal.kunci[0]}</strong>
              </>
            )}
          </p>
          <div className="mt-3">
            <Button type="button" variant="primary" size="sm" onClick={onNext}>
              {nextLabel}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
