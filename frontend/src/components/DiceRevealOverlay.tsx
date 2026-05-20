import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { DiceRoll } from "./DiceRoll";

const SPIN_MS = 1000;
const HOLD_MS = 1200;

/**
 * Tela cheia: giro do dado e só depois chama onDone (para aplicar o novo estado do jogo).
 */
export function DiceRevealOverlay({
  roll,
  title,
  onDone,
  d20CritLabels = true,
}: {
  roll: number;
  title: string;
  onDone: () => void;
  /** Se false, não exibe CRÍTICO!/FALHA! (ex.: iniciativa = D20 + esquiva). */
  d20CritLabels?: boolean;
}) {
  const [spinning, setSpinning] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setSpinning(false), SPIN_MS);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (spinning) return;
    const t = window.setTimeout(onDone, HOLD_MS);
    return () => window.clearTimeout(t);
  }, [spinning, onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center gap-6 bg-black/80 px-4 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      <p className="text-center font-display text-sm uppercase tracking-[0.35em] text-eldar-gold">
        {title}
      </p>
      <DiceRoll
        sides={20}
        value={roll}
        rolling={spinning}
        cornerText={d20CritLabels ? undefined : "Total"}
        critical={d20CritLabels && roll === 20 && !spinning}
        failure={d20CritLabels && roll === 1 && !spinning}
      />
      {!spinning ? (
        <motion.p
          className="text-center text-sm text-stone-400"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Resultado: <span className="font-display text-lg text-eldar-gold">{roll}</span>
        </motion.p>
      ) : null}
    </motion.div>
  );
}
