import { useState, type ReactNode } from "react";
import { FlaskConical } from "lucide-react";
import { AppShell, Button, SectionCard } from "../components/ui";
import { BriefingCard } from "../components/BriefingCard";
import { QuestionView } from "../components/QuestionView";
import type { Soal } from "../core/types";
import { go } from "../core/router";
import { useApp, useUser } from "../core/store";
import { emitPetEvent } from "../core/petBus";
import { setBgmTrack, sfx } from "../core/audio";
import { REWARD } from "../core/gamification";
import { cn } from "../utils/cn";

const STEPS = ["Tujuan", "Alat & Bahan", "Langkah", "Percobaan", "Hasil", "Pertanyaan", "Kesimpulan"];

export function ExperimentShell({
  id,
  title,
  tujuan,
  alat,
  langkah,
  columns,
  rows,
  minRows,
  pertanyaan,
  kesimpulan,
  children,
}: {
  id: "e1" | "e2" | "e3";
  title: string;
  tujuan: string[];
  alat: string[];
  langkah: string[];
  columns: string[];
  rows: string[][];
  minRows: number;
  pertanyaan: Soal[];
  kesimpulan: string[];
  children: ReactNode;
}) {
  const d = useUser();
  const { update, reward, markMission } = useApp();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [qi, setQi] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [qDone, setQDone] = useState(false);
  const [finished, setFinished] = useState(false);
  const already = d.progress.lab[id];
  const enough = rows.length >= minRows;

  const go2 = (n: number) => {
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const complete = () => {
    markMission("lab");
    emitPetEvent("lab_ok");
    sfx("lab_complete");
    if (!already) {
      update((x) => ({ ...x, progress: { ...x.progress, lab: { ...x.progress.lab, [id]: true } } }));
      reward(REWARD.lab.xp, REWARD.lab.coins, "Eksperimen selesai!");
    }
    setFinished(true);
  };

  if (!ready) {
    return (
      <AppShell title={title} back="/lab" dim wide>
        <BriefingCard
          badge="Laboratorium Virtual"
          icon={<FlaskConical className="size-8" aria-hidden />}
          title={title}
          points={[
            tujuan[0] ?? "Lakukan eksperimen virtual sesuai panduan langkah.",
            `Catat minimal ${minRows} data pengamatan pada tabel hasil.`,
            `Jawab ${pertanyaan.length} pertanyaan analisis untuk menyelesaikan eksperimen.`,
          ]}
          startLabel="Mulai"
          onBack={() => go("/lab")}
          onStart={() => {
            setBgmTrack("lab");
            setReady(true);
          }}
        />
      </AppShell>
    );
  }

  return (
    <AppShell title={title} back="/lab" dim wide>
      <nav aria-label="Alur eksperimen" className="scroll-thin mb-4 flex gap-2 overflow-x-auto pb-1.5">
        {STEPS.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => i <= step && go2(i)}
            disabled={i > step}
            aria-current={i === step ? "step" : undefined}
            className={cn(
              "min-chip-btn shrink-0",
              i === step && "is-active",
              i < step && "!border-[var(--success)] !bg-[var(--bg-success-soft)] !text-[var(--text-success-soft)]",
              i > step && "cursor-not-allowed opacity-55"
            )}
          >
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full text-[11px] font-bold",
                i === step
                  ? "bg-[#09206d] text-white"
                  : i < step
                    ? "bg-[var(--success)] text-white"
                    : "bg-[var(--min-surface-alt)] text-[var(--min-muted)]"
              )}
            >
              {i < step ? "✓" : i + 1}
            </span>
            <span>{s}</span>
          </button>
        ))}
      </nav>

      {step === 0 && (
        <SectionCard title="Tujuan percobaan">
          <ul className="prose-atom">
            {tujuan.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Button variant="gold" onClick={() => go2(1)}>
            Lanjut
          </Button>
        </SectionCard>
      )}
      {step === 1 && (
        <SectionCard title="Alat dan bahan (virtual)">
          <ul className="prose-atom">
            {alat.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <Button variant="gold" onClick={() => go2(2)}>
            Lanjut
          </Button>
        </SectionCard>
      )}
      {step === 2 && (
        <SectionCard title="Langkah kerja">
          <ol className="prose-atom list-decimal pl-5">
            {langkah.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <Button variant="gold" onClick={() => go2(3)}>
            Mulai percobaan
          </Button>
        </SectionCard>
      )}
      {step === 3 && (
        <div className="space-y-4">
          <SectionCard title="Percobaan">{children}</SectionCard>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="rounded-2xl border-[1.5px] border-[var(--min-border)] bg-[var(--min-surface)] px-4 py-1.5 font-display text-sm font-bold text-[var(--min-text)] shadow-[0_2px_0_var(--min-card-edge)]" role="status">
              Data: {Math.min(rows.length, minRows)}/{minRows} {enough && "✓"}
            </p>
            <Button variant="gold" size="lg" disabled={!enough} onClick={() => go2(4)}>
              {enough ? "Lihat tabel hasil" : `Butuh ${minRows - rows.length} data lagi`}
            </Button>
          </div>
        </div>
      )}
      {step === 4 && (
        <SectionCard title="Tabel hasil pengamatan (terisi otomatis)">
          <div className="scroll-thin overflow-x-auto">
            <table className="table-atom">
              <thead>
                <tr>
                  <th>No</th>
                  {columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    {r.map((c, j) => (
                      <td key={j}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => go2(3)}>
              Tambah data
            </Button>
            <Button variant="gold" onClick={() => go2(5)}>
              Jawab pertanyaan
            </Button>
          </div>
        </SectionCard>
      )}
      {step === 5 && (
        <SectionCard title="Pertanyaan">
          {!qDone ? (
            <QuestionView
              key={qi}
              soal={pertanyaan[qi]}
              index={qi}
              total={pertanyaan.length}
              onResult={(ok) => !ok && setWrong((w) => w + 1)}
              nextLabel={qi === pertanyaan.length - 1 ? "Selesai menjawab" : "Pertanyaan berikutnya"}
              onNext={() => (qi === pertanyaan.length - 1 ? setQDone(true) : setQi(qi + 1))}
            />
          ) : wrong === 0 ? (
            <div className="space-y-3 text-center">
              <p className="text-6xl">🎉</p>
              <p className="font-display text-2xl font-bold">Semua jawaban benar!</p>
              <Button variant="gold" size="lg" onClick={() => go2(6)}>
                Lihat kesimpulan
              </Button>
            </div>
          ) : (
            <div className="space-y-3 text-center">
              <p className="text-6xl">🔁</p>
              <p className="font-display text-xl font-bold">Ada {wrong} jawaban yang belum tepat.</p>
              <p>Ulangi percobaan sambil mengamati data, lalu jawab lagi. Kamu pasti bisa!</p>
              <div className="flex flex-wrap justify-center gap-3">
                <Button variant="secondary" onClick={() => { setQi(0); setWrong(0); setQDone(false); go2(3); }}>
                  Kembali ke percobaan
                </Button>
                <Button onClick={() => { setQi(0); setWrong(0); setQDone(false); }}>Jawab ulang</Button>
              </div>
            </div>
          )}
        </SectionCard>
      )}
      {step === 6 && (
        <SectionCard title="Kesimpulan">
          <ul className="prose-atom">
            {kesimpulan.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          {!finished ? (
            <Button variant="gold" size="lg" onClick={complete}>
              {already ? "Selesai" : `Selesaikan (+${REWARD.lab.xp} XP)`}
            </Button>
          ) : (
            <div className="space-y-3">
              <p className="animate-pop rounded-2xl border-[1.5px] border-[var(--success)] bg-[var(--bg-success-soft)] p-3 font-display font-bold text-[var(--text-success-soft)] shadow-[0_2px_0_var(--min-card-edge)]">
                🔬 Eksperimen selesai!
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="gold" onClick={() => go("/lab")}>
                  Eksperimen lain
                </Button>
                <Button variant="secondary" onClick={() => go("/home")}>
                  Kembali ke Home
                </Button>
              </div>
            </div>
          )}
        </SectionCard>
      )}
    </AppShell>
  );
}
