import { useState } from "react";
import { Atom } from "lucide-react";
import { AppShell, SectionCard, Notasi } from "../components/ui";
import { BriefingCard } from "../components/BriefingCard";
import { PeriodicTable } from "../components/PeriodicTable";
import { BohrDiagram } from "../components/BohrDiagram";
import { setBgmTrack } from "../core/audio";
import { go } from "../core/router";
import { configShort, configText, getUnsur, massNumberDefault, shells, valence } from "../data/unsur";

export function PeriodikLab() {
  const [ready, setReady] = useState(false);
  const [z, setZ] = useState(6);
  const u = getUnsur(z);
  const a = massNumberDefault(z);

  if (!ready) {
    return (
      <AppShell title="Tabel Periodik" back="/lab" wide dim>
        <BriefingCard
          badge="Laboratorium Virtual"
          icon={<Atom className="size-8" aria-hidden />}
          title="Tabel Periodik Interaktif"
          points={[
            "Eksplorasi 118 unsur kimia lengkap sesuai standar IUPAC.",
            "Klik unsur mana saja untuk melihat konfigurasi elektron, notasi isotop, dan model Bohr.",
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
    <AppShell title="Tabel Periodik" back="/lab" wide dim>
      <div className="space-y-4">
        <p className="min-card px-4 py-3 text-sm font-semibold text-[var(--min-muted)]">
          Pilih unsur untuk melihat data, konfigurasi elektron, dan model Bohr.
        </p>
        <PeriodicTable selected={z} onSelect={setZ} />
        <SectionCard>
          <div className="grid items-center gap-4 md:grid-cols-[auto_1fr_auto]">
            <div className="min-card flex size-36 flex-col items-center justify-center bg-[var(--min-surface-alt)]">
              <span className="font-display text-sm font-bold">{z}</span>
              <span className="font-display text-6xl font-bold leading-none">{u.sym}</span>
              <span className="font-display text-sm font-bold">{u.nama}</span>
            </div>
            <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.95rem]">
              <dt className="font-bold">Nomor atom (Z)</dt>
              <dd>{z}</dd>
              <dt className="font-bold">Massa atom relatif</dt>
              <dd>{u.massa}</dd>
              <dt className="font-bold">Notasi isotop umum</dt>
              <dd>
                <Notasi a={a} z={z} sym={u.sym} />
              </dd>
              <dt className="font-bold">Proton, neutron, elektron</dt>
              <dd>
                {z}, {a - z}, {z}
              </dd>
              <dt className="font-bold">Konfigurasi elektron</dt>
              <dd className="font-display">{configText(z)}</dd>
              <dt className="font-bold">Singkat</dt>
              <dd className="font-display">{configShort(z)}</dd>
              <dt className="font-bold">Per kulit</dt>
              <dd>{shells(z).join(" ")}</dd>
              <dt className="font-bold">Elektron valensi</dt>
              <dd>{valence(z)}</dd>
              <dt className="font-bold">Golongan, periode</dt>
              <dd>
                {u.golongan}, {u.period}
              </dd>
              <dt className="font-bold">Kategori</dt>
              <dd>{u.kat}</dd>
            </dl>
            <div className="mx-auto">
              <BohrDiagram config={shells(z)} z={z} size={220} />
            </div>
          </div>
        </SectionCard>
      </div>
    </AppShell>
  );
}
