import { useCallback, useRef } from "react";
import { sfx } from "./audio";
import { petStage } from "./gamification";
import { usePetActions } from "./petActions";
import { useApp, useUser } from "./store";
import { EGG_LINE, getPettingDialog, getTapDialog, getTickleDialog, HUNGRY_LINE } from "../data/petUcapan";
import type { PetExpression } from "../components/PetSprite";

export interface PetInteractResult {
  kind: "egg" | "hungry" | "tap" | "tickle" | "petting";
  pose: PetExpression;
  speech: string;
  emoji: string;
  delta?: string;
}

const LONG_PRESS_MS = 850;
const SPAM_WINDOW_MS = 1300;

/**
 * Interaksi langsung pet (dipakai bersama oleh PetPage, FloatingPet, dan Home):
 * - Lv 1 Telur: goyang saja
 * - Lapar (<30%): pose sad + minta makan
 * - Tap 1x: pantul + cheer/confident + dialog sapaan / fun fact / misi harian
 * - Spam tap (3-5x cepat): mode kegelian/salting -> pose love + dialog lucu
 * - Long press (~1 detik): elus pet -> pose love + hati + tambah Senang (+5, cooldown 15d)
 */
export function usePetInteract(onReact: (r: PetInteractResult) => void) {
  const d = useUser();
  const { dailyMission } = useApp();
  const { petElus } = usePetActions();
  const stage = petStage(d);

  const tapTimesRef = useRef<number[]>([]);
  const tapCountRef = useRef(0);
  const lastElusRef = useRef(0);
  const pressTimerRef = useRef<number | null>(null);
  const longPressedRef = useRef(false);

  const cancelLongPress = useCallback(() => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  }, []);

  const triggerLongPress = useCallback(() => {
    pressTimerRef.current = null;
    longPressedRef.current = true;
    if (stage === 0) {
      sfx("click");
      onReact({ kind: "egg", pose: "cheer", speech: EGG_LINE, emoji: "✨" });
      return;
    }
    const { deltaHappy, cooled } = petElus(lastElusRef.current);
    if (cooled) lastElusRef.current = Date.now();
    const count = tapCountRef.current++;
    onReact({
      kind: "petting",
      pose: "love",
      speech: getPettingDialog(stage, count),
      emoji: "❤️",
      delta: deltaHappy > 0 ? `+${deltaHappy} Senang` : "Nyaman ♥",
    });
  }, [onReact, petElus, stage]);

  const startPress = useCallback(() => {
    longPressedRef.current = false;
    cancelLongPress();
    if (stage === 0) return;
    pressTimerRef.current = window.setTimeout(triggerLongPress, LONG_PRESS_MS);
  }, [cancelLongPress, stage, triggerLongPress]);

  const handleTap = useCallback(() => {
    cancelLongPress();
    if (longPressedRef.current) {
      longPressedRef.current = false;
      return;
    }
    if (stage === 0) {
      sfx("click");
      onReact({ kind: "egg", pose: "cheer", speech: EGG_LINE, emoji: "✨" });
      return;
    }

    const now = Date.now();
    const count = tapCountRef.current++;

    // Kondisi lapar (Kenyang < 30%) -> pose sad + minta makan
    if (d.pet.hunger < 30) {
      sfx("click");
      onReact({ kind: "hungry", pose: "sad", speech: HUNGRY_LINE, emoji: "🍎" });
      return;
    }

    // Deteksi spam tap (3-5x cepat dalam SPAM_WINDOW_MS)
    const recent = [...tapTimesRef.current.filter((t) => now - t < SPAM_WINDOW_MS), now];
    tapTimesRef.current = recent;
    if (recent.length >= 3) {
      if (recent.length >= 5) tapTimesRef.current = [];
      sfx("correct");
      onReact({
        kind: "tickle",
        pose: "love",
        speech: getTickleDialog(stage, count),
        emoji: "💕",
      });
      return;
    }

    // Tap 1x biasa -> cheer / confident + sapaan / fun fact / misi harian
    sfx("pet_tap");
    const pose: PetExpression = count % 2 === 0 ? "cheer" : "confident";
    onReact({
      kind: "tap",
      pose,
      speech: getTapDialog(stage, dailyMission, count),
      emoji: pose === "cheer" ? "✨" : "⭐",
    });
  }, [cancelLongPress, d.pet.hunger, dailyMission, onReact, stage]);

  return { startPress, cancelLongPress, handleTap };
}
