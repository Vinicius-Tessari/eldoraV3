import { motion } from "framer-motion";
import type { JogadorDTO } from "@/types/game";

export function GameOverScreen({
  jogador,
  onNew,
}: {
  jogador: JogadorDTO;
  onNew: () => void;
}) {
  return (
    <motion.div
      className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="pointer-events-none fixed inset-0 z-0 bg-gradient-to-b from-black via-red-950/40 to-black"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      />
      <motion.div
        className="parchment relative z-10 max-w-xl p-10"
        initial={{ scale: 0.92, y: 24, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 22, delay: 0.15 }}
      >
        <motion.h2
          className="font-display text-3xl text-red-400"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.5 }}
        >
          Você caiu em Eldoria...
        </motion.h2>
        <motion.p
          className="mt-4 text-stone-400"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.45 }}
        >
          {jogador.nome}, nível {jogador.nivel}, tombou antes que o destino revelasse seu nome nas
          crônicas.
        </motion.p>
        <motion.p
          className="mt-2 text-sm text-stone-500"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.45 }}
        >
          A névoa cobre seu corpo. Talvez outro herói complete o que você começou.
        </motion.p>
        <motion.button
          type="button"
          className="btn-gold mt-8 px-8 py-3 shadow-[0_0_24px_rgba(185,28,28,0.35)]"
          onClick={onNew}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          whileHover={{ scale: 1.05, boxShadow: "0 0 28px rgba(212,175,55,0.45)" }}
          whileTap={{ scale: 0.97 }}
        >
          Novo jogo
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
