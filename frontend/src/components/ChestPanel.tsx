import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { BauDTO, LogEntry } from "@/types/game";
import { DiceRoll } from "./DiceRoll";
import { EventLog } from "./EventLog";

function lastD20(logs: LogEntry[]): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (e.tipo === "sistema" && typeof e.valor === "number" && e.mensagem.includes("D20")) {
      return e.valor;
    }
  }
  return null;
}

export function ChestPanel({
  bau,
  logs,
  onRoll,
  busy,
  fx,
}: {
  bau: BauDTO;
  logs: LogEntry[];
  onRoll: () => void;
  busy: boolean;
  fx: "success" | "fail" | null;
}) {
  const roll = lastD20(logs);
  const prevTries = useRef(bau.tentativas_restantes);
  const [tryFlash, setTryFlash] = useState(false);

  useEffect(() => {
    if (bau.tentativas_restantes < prevTries.current) {
      setTryFlash(true);
      const id = window.setTimeout(() => setTryFlash(false), 450);
      prevTries.current = bau.tentativas_restantes;
      return () => window.clearTimeout(id);
    }
    prevTries.current = bau.tentativas_restantes;
  }, [bau.tentativas_restantes]);

  const canRoll = !busy && !bau.aberto && bau.tentativas_restantes > 0;
  const pulsing = canRoll;

  return (
    <div className="relative space-y-6">
      <motion.div
        className="parchment relative overflow-hidden p-6"
        animate={
          fx === "fail"
            ? { x: [0, -6, 6, -4, 4, 0] }
            : fx === "success"
              ? { scale: [1, 1.02, 1] }
              : {}
        }
        transition={{ duration: fx === "fail" ? 0.45 : 0.5 }}
      >
        <AnimatePresence>
          {fx === "success" ? (
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 chest-glow"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              exit={{ opacity: 0 }}
            />
          ) : null}
          {fx === "fail" ? (
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 chest-failed bg-red-950/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
            />
          ) : null}
        </AnimatePresence>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl text-eldar-gold">{bau.nome}</h3>
            <p className="mt-2 text-sm text-stone-400">{bau.descricao}</p>
          </div>
          <motion.div
            className={`relative flex h-20 w-24 items-center justify-center rounded-lg border-2 text-3xl ${
              bau.aberto
                ? "chest-open border-eldar-gold/60 bg-eldar-deep/90 text-eldar-gold"
                : "border-eldar-gold/40 bg-black/50 text-stone-500"
            }`}
            animate={
              pulsing
                ? { scale: [1, 1.04, 1], boxShadow: ["0 0 0 rgba(212,175,55,0)", "0 0 22px rgba(212,175,55,0.35)", "0 0 0 rgba(212,175,55,0)"] }
                : {}
            }
            transition={{ duration: 1.6, repeat: pulsing ? Infinity : 0, ease: "easeInOut" }}
            aria-hidden
          >
            {bau.aberto ? "📜" : "📦"}
          </motion.div>
        </div>

        <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
          <div className="rounded-lg border border-white/10 bg-black/30 p-3">
            <div className="text-xs text-stone-500">Dificuldade (CD)</div>
            <div className="text-lg text-eldar-arcane">{bau.dificuldade_dc}</div>
          </div>
          <motion.div
            className="rounded-lg border border-white/10 bg-black/30 p-3"
            animate={tryFlash ? { backgroundColor: "rgba(212,175,55,0.12)" } : {}}
            transition={{ duration: 0.25 }}
          >
            <div className="text-xs text-stone-500">Tentativas restantes</div>
            <motion.div
              key={bau.tentativas_restantes}
              className="text-lg"
              initial={{ scale: 1.2, color: "#fbbf24" }}
              animate={{ scale: 1, color: "#e7e5e4" }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
            >
              {bau.tentativas_restantes}
            </motion.div>
          </motion.div>
          <div className="rounded-lg border border-white/10 bg-black/30 p-3 md:col-span-2">
            <div className="text-xs text-stone-500">Recompensa</div>
            <div>
              {bau.recompensa_item} ·{" "}
              <span className="text-eldar-arcane">+{bau.recompensa_exp} XP</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center gap-6 md:flex-row md:justify-between">
          <div className="relative">
            <span className="rune-ring pointer-events-none absolute -inset-6 rounded-full opacity-40" />
            <DiceRoll
              sides={20}
              value={roll}
              label="Toque para rolar"
              rolling={busy}
              critical={roll === 20}
              failure={roll === 1}
              onClick={canRoll ? onRoll : undefined}
              disabled={!canRoll}
            />
          </div>

          <div className="flex flex-col items-center gap-3">
            <motion.button
              type="button"
              className="btn-gold"
              disabled={!canRoll}
              onClick={onRoll}
              whileHover={{ scale: canRoll ? 1.05 : 1 }}
              whileTap={{ scale: canRoll ? 0.97 : 1 }}
            >
              Rolar D20
            </motion.button>
            <p className="max-w-xs text-center text-xs text-stone-500">
              O dado é o foco principal — clique nele ou use o botão.
            </p>
          </div>
        </div>

        <AnimatePresence>
          {fx === "success" ? (
            <motion.div
              className="pointer-events-none absolute inset-0 z-20 flex items-start justify-center gap-1.5 pt-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-eldar-gold shadow-gold"
                  initial={{ y: 0, opacity: 0.95, scale: 1 }}
                  animate={{ y: -32 - (i % 4) * 8, opacity: 0, scale: 0.35, x: (i - 6) * 6 }}
                  transition={{ duration: 0.75 + (i % 3) * 0.06, ease: "easeOut" }}
                />
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </motion.div>

      <EventLog logs={logs} />
    </div>
  );
}
