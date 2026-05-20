import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { StatusBar } from "./StatusBar";

export function CombatantCard({
  name,
  subtitle,
  currentHp,
  maxHp,
  side,
  attacking,
  hit,
  healing,
  critical,
  children,
}: {
  name: string;
  subtitle?: string;
  currentHp: number;
  maxHp: number;
  side: "player" | "enemy";
  attacking?: boolean;
  hit?: boolean;
  healing?: boolean;
  critical?: boolean;
  children?: ReactNode;
}) {
  const isPlayer = side === "player";
  const cardClass = isPlayer ? "combat-card combat-card-player" : "combat-card combat-card-enemy";
  const glyph = isPlayer ? "⚔" : "☠";

  return (
    <motion.div
      className={`relative ${cardClass} magical-border rounded-xl border border-eldar-gold/25 bg-black/35 p-4 ${hit ? "hit-shake" : ""}`}
      animate={{
        x: attacking ? (isPlayer ? 14 : -14) : 0,
        scale: attacking ? 1.03 : critical ? 1.04 : 1,
      }}
      transition={{ type: "spring", stiffness: 520, damping: 28 }}
    >
      {hit ? <span className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-red-500/30" /> : null}
      {healing ? (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-xl bg-eldar-heal/15"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{ duration: 0.9 }}
        />
      ) : null}
      {critical && !isPlayer ? (
        <motion.span
          className="pointer-events-none absolute -inset-1 rounded-xl bg-eldar-gold/10"
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 0.6, repeat: 2 }}
        />
      ) : null}

      <div className="rune-ring pointer-events-none absolute -inset-2 rounded-2xl opacity-40" />

      <div className="relative flex items-start gap-3">
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border text-2xl ${
            isPlayer
              ? "border-eldar-gold/40 bg-eldar-deep/80 text-eldar-gold"
              : "border-red-900/50 bg-red-950/40 text-red-300"
          }`}
          aria-hidden
        >
          {glyph}
        </div>
        <div className="min-w-0 flex-1">
          <h3
            className={`font-display text-lg ${isPlayer ? "text-eldar-gold" : "text-red-300"}`}
          >
            {name}
          </h3>
          {subtitle ? <p className="text-xs text-stone-500">{subtitle}</p> : null}
          <div className="mt-3">
            <StatusBar label="Vida" current={currentHp} max={maxHp} />
          </div>
        </div>
      </div>

      <div className="relative mt-4 min-h-[2.5rem]">{children}</div>
    </motion.div>
  );
}
