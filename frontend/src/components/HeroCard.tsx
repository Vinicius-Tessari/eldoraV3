import { motion } from "framer-motion";
import type { JogadorDTO } from "@/types/game";
import { StatBadge } from "./StatBadge";
import { StatusBar } from "./StatusBar";
import { XpBar } from "./XpBar";

export function HeroCard({
  j,
  pulse,
}: {
  j: JogadorDTO;
  pulse?: "explore" | "rest" | "chest" | null;
}) {
  return (
    <motion.div
      className="parchment relative overflow-hidden p-6"
      animate={
        pulse === "rest"
          ? { boxShadow: ["0 0 0 rgba(34,197,94,0)", "0 0 28px rgba(34,197,94,0.35)", "0 0 0 rgba(34,197,94,0)"] }
          : pulse === "explore"
            ? { opacity: [1, 0.88, 1], filter: ["blur(0px)", "blur(1px)", "blur(0px)"] }
            : pulse === "chest"
              ? { boxShadow: ["0 0 0 rgba(212,175,55,0)", "0 0 26px rgba(212,175,55,0.4)", "0 0 0 rgba(212,175,55,0)"] }
              : {}
      }
      transition={{ duration: 0.65, ease: "easeOut" }}
    >
      {pulse === "explore" ? (
        <motion.span
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-stone-900/50 to-transparent"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.5, 0] }}
          transition={{ duration: 0.7 }}
        />
      ) : null}

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="font-display text-2xl tracking-wide text-eldar-gold">{j.nome}</h2>
          <p className="text-sm text-stone-400">
            Nível {j.nivel} · {j.raca ?? "?"} · {j.vocacao ?? "?"}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <StatBadge label="Poder" value={j.poder} />
          <StatBadge label="Defesa" value={j.defesa} />
          <StatBadge label="Esquiva" value={j.esquiva} />
          <StatBadge label="Itens" value={j.inventario.length} />
        </div>
      </div>
      <div className="mt-6 space-y-4">
        <StatusBar label="Vida" current={j.vida_atual} max={j.vida_maxima} />
        <XpBar current={j.experiencia} next={j.xp_proximo_nivel} />
      </div>
    </motion.div>
  );
}
