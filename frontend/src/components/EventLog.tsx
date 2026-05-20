import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { LogEntry } from "@/types/game";

function iconFor(tipo: string) {
  switch (tipo) {
    case "ataque":
      return "⚔";
    case "dano":
      return "🩸";
    case "cura":
      return "✧";
    case "xp":
      return "✶";
    case "critico":
      return "☀";
    case "erro":
      return "⚠";
    case "sistema":
      return "❖";
    default:
      return "•";
  }
}

function rowClass(t: string) {
  switch (t) {
    case "dano":
      return "border-l-red-500/70 bg-red-950/15 text-red-200";
    case "cura":
      return "border-l-eldar-heal/80 bg-emerald-950/20 text-eldar-heal";
    case "xp":
      return "border-l-eldar-arcane/80 bg-sky-950/20 text-eldar-arcane";
    case "critico":
      return "border-l-eldar-gold bg-amber-950/25 text-amber-200";
    case "erro":
      return "border-l-red-600 bg-red-950/30 text-red-300";
    case "ataque":
      return "border-l-stone-400 bg-black/25 text-stone-200";
    case "sistema":
      return "border-l-eldar-gold/50 bg-black/20 text-stone-300";
    default:
      return "border-l-white/10 bg-black/15 text-stone-300";
  }
}

export function EventLog({ logs }: { logs: LogEntry[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [logs]);

  return (
    <div className="parchment magical-border relative max-h-64 overflow-hidden p-4 md:max-h-96">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] magical-pulse bg-[radial-gradient(circle_at_30%_20%,rgba(212,175,55,0.9),transparent_55%)]" />
      <h3 className="relative font-display text-sm uppercase tracking-wide text-eldar-gold">
        Crônicas
      </h3>
      <div
        ref={ref}
        className="relative mt-3 max-h-52 space-y-2 overflow-y-auto pr-1 font-mono text-xs md:max-h-72"
      >
        {logs.length === 0 ? (
          <p className="text-stone-500">Nenhum evento ainda...</p>
        ) : (
          <AnimatePresence initial={false}>
            {logs.map((l, i) => {
              const isLatest = i === logs.length - 1;
              return (
                <motion.div
                  key={`${i}-${l.mensagem}-${l.valor ?? ""}-${l.tipo}`}
                  layout
                  initial={{ opacity: 0, x: -12, scale: 0.98 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    scale: isLatest ? 1.02 : 1,
                    boxShadow: isLatest ? "0 0 0 1px rgba(212,175,55,0.25)" : "none",
                  }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={`rounded-md border-l-2 pl-2 pr-2 py-1.5 ${rowClass(l.tipo)}`}
                >
                  <span className="mr-1 opacity-80">{iconFor(l.tipo)}</span>
                  <span className="text-stone-500">[{l.tipo}] </span>
                  {l.mensagem}
                  {l.valor !== undefined ? ` (${l.valor})` : ""}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
