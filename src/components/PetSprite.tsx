import { useState } from "react";
import { AccessoryOverlay, EGG_SRC, PET_SRC } from "./art/Pets";
import type { PetType } from "../core/types";
import { cn } from "../utils/cn";
import "../styles/pet.css";

/** 5 ekspresi sprite sheet HD (kolom 1..5): sad, cheer, celebrate, confident, love */
export type PetExpression = "sad" | "cheer" | "celebrate" | "confident" | "love";

/** Kompatibel dengan pose lama (idle/senang/mikir/makan/tidur) + 5 ekspresi baru */
export type PetPose = PetExpression | "idle" | "senang" | "mikir" | "makan" | "tidur";

const STAGE_FOLDER: Record<1 | 2 | 3, string> = {
  1: "bayi",
  2: "remaja",
  3: "dewasa",
};

export function toExpression(pose: PetPose, tired = false): PetExpression {
  if (pose === "sad" || pose === "cheer" || pose === "celebrate" || pose === "confident" || pose === "love") {
    return pose;
  }
  if (pose === "senang") return "celebrate";
  if (pose === "mikir") return "confident";
  if (pose === "makan") return "love";
  if (pose === "tidur") return "sad";
  return tired ? "sad" : "cheer";
}

export function petHdSrc(type: PetType, stage: 0 | 1 | 2 | 3, pose: PetPose, tired = false): string {
  if (stage === 0) return EGG_SRC[type];
  const expr = toExpression(pose, tired);
  return `/aset-asli/pet-hd/${STAGE_FOLDER[stage]}/${type}-${expr}.png`;
}

/** Map ekspresi ke kelas animasi gerak ringan CSS */
function animPoseKey(pose: PetPose): string {
  if (pose === "celebrate" || pose === "senang") return "senang";
  if (pose === "love" || pose === "makan") return "makan";
  if (pose === "confident" || pose === "mikir") return "mikir";
  if (pose === "tidur") return "tidur";
  return "idle";
}

const NAMA: Record<PetType, string> = { fox: "rubah", bunny: "kelinci", cat: "kucing", penguin: "pinguin" };
const SCALE = [1, 0.9, 0.96, 1.02];

export function PetSprite({
  type,
  stage,
  pose = "cheer",
  equipped = [],
  motion = true,
  tired = false,
  className,
  label,
}: {
  type: PetType;
  stage: 0 | 1 | 2 | 3;
  pose?: PetPose;
  equipped?: string[];
  /** false = tanpa gerak spontan (mis. "Pet diam") */
  motion?: boolean;
  tired?: boolean;
  className?: string;
  label?: string;
}) {
  const [fallback, setFallback] = useState(false);
  const alt = label ?? `Pet ${NAMA[type]}`;
  const egg = stage === 0;
  const src = fallback ? (egg ? EGG_SRC[type] : PET_SRC[type]) : petHdSrc(type, stage, pose, tired);

  return (
    <div
      className={cn("pet-sprite", className)}
      data-pose={egg ? "idle" : animPoseKey(pose)}
      data-motion={motion ? "on" : "off"}
      data-tired={!egg && tired ? "true" : "false"}
      data-egg={egg ? "true" : "false"}
      role="img"
      aria-label={egg ? `${alt} (telur)` : alt}
    >
      <div className="pet-sprite-body" style={egg ? undefined : { scale: SCALE[stage] }}>
        <img
          src={src}
          alt=""
          draggable={false}
          onError={() => setFallback(true)}
          className="pet-sprite-img"
          style={egg ? { animation: "none" } : undefined}
        />
        {!egg && <AccessoryOverlay equipped={equipped} />}
      </div>
      {!egg && pose === "tidur" && (
        <span className="pet-sprite-badge" aria-hidden>
          💤
        </span>
      )}
    </div>
  );
}
