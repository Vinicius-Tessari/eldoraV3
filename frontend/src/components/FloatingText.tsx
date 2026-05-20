import { motion } from "framer-motion";

export type FloatingTextType = "damage" | "heal" | "critical" | "miss" | "xp";

const styles: Record<
  FloatingTextType,
  { className: string; shadow: string }
> = {
  damage: {
    className: "text-red-400 drop-shadow-[0_0_8px_rgba(185,28,28,0.9)]",
    shadow: "floating-damage",
  },
  heal: {
    className: "text-eldar-heal drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]",
    shadow: "floating-heal",
  },
  critical: {
    className: "text-eldar-gold drop-shadow-[0_0_12px_rgba(212,175,55,0.95)]",
    shadow: "floating-critical",
  },
  miss: {
    className: "text-stone-400 line-through decoration-red-500/80",
    shadow: "floating-miss",
  },
  xp: {
    className: "text-eldar-arcane drop-shadow-[0_0_8px_rgba(56,189,248,0.7)]",
    shadow: "",
  },
};

export function FloatingText({
  text,
  type,
}: {
  text: string;
  type: FloatingTextType;
}) {
  const s = styles[type];
  return (
    <motion.span
      className={`pointer-events-none absolute left-1/2 top-0 z-20 -translate-x-1/2 font-display text-lg font-bold ${s.className} ${s.shadow}`}
      initial={{ opacity: 0, y: 8, scale: 0.85 }}
      animate={{ opacity: 1, y: -36, scale: 1 }}
      exit={{ opacity: 0, y: -52, scale: 0.9 }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
    >
      {text}
    </motion.span>
  );
}
