import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

const MIN_SPIN_MS = 750;

export type DiceRollProps = {
  sides: 20 | 6;
  value: number | null;
  label?: string;
  /** Se definido, substitui o texto do canto (ex.: "Total" em vez de "D20"). */
  cornerText?: string;
  /** @deprecated use `rolling` — mantido para compatibilidade */
  animate?: boolean;
  rolling?: boolean;
  critical?: boolean;
  failure?: boolean;
  onClick?: () => void;
  disabled?: boolean;
};

export function DiceRoll({
  sides,
  value,
  label,
  cornerText,
  animate,
  rolling,
  critical,
  failure,
  onClick,
  disabled,
}: DiceRollProps) {
  const reduceMotion = useReducedMotion();
  const propRolling = Boolean(rolling ?? animate);
  const [display, setDisplay] = useState<number>(value ?? 1);
  const [effectiveRolling, setEffectiveRolling] = useState(false);
  const spinStartRef = useRef<number | null>(null);
  const clickable = Boolean(onClick) && !disabled;

  useEffect(() => {
    if (reduceMotion) {
      setEffectiveRolling(false);
      if (value !== null) setDisplay(value);
      return;
    }

    if (propRolling) {
      spinStartRef.current = Date.now();
      setEffectiveRolling(true);
      return;
    }

    const start = spinStartRef.current;
    if (start === null) {
      setEffectiveRolling(false);
      if (value !== null) setDisplay(value);
      return;
    }

    const elapsed = Date.now() - start;
    const remain = Math.max(0, MIN_SPIN_MS - elapsed);
    const t = window.setTimeout(() => {
      setEffectiveRolling(false);
      spinStartRef.current = null;
      if (value !== null) setDisplay(value);
    }, remain);
    return () => window.clearTimeout(t);
  }, [propRolling, reduceMotion, value]);

  useEffect(() => {
    if (reduceMotion || !effectiveRolling) return;
    const id = window.setInterval(() => {
      setDisplay(Math.floor(Math.random() * sides) + 1);
    }, 48);
    return () => window.clearInterval(id);
  }, [effectiveRolling, sides, reduceMotion]);

  useEffect(() => {
    if (!effectiveRolling && value !== null) setDisplay(value);
  }, [effectiveRolling, value]);

  const handleClick = useCallback(() => {
    if (!clickable) return;
    onClick?.();
  }, [clickable, onClick]);

  const showCritLabel = critical && value === 20 && sides === 20 && !effectiveRolling;
  const showFailLabel = failure && value === 1 && sides === 20 && !effectiveRolling;

  const diceFace = (
    <motion.div
      className={`relative flex h-28 w-28 items-center justify-center rounded-xl border-2 bg-gradient-to-br from-[#1a1025] to-black shadow-lg ${
        showCritLabel
          ? "dice-critical border-eldar-gold shadow-[0_0_28px_rgba(212,175,55,0.65)]"
          : showFailLabel
            ? "dice-failure border-red-600 shadow-[0_0_22px_rgba(185,28,28,0.55)]"
            : "border-eldar-gold/55 shadow-[0_0_18px_rgba(212,175,55,0.25)]"
      } ${disabled ? "opacity-45" : ""} ${clickable && !effectiveRolling ? "cursor-pointer" : ""}`}
      style={{ transformStyle: "preserve-3d" }}
      animate={
        reduceMotion
          ? { rotateX: 0, rotateY: 0, scale: 1, filter: "blur(0px)" }
          : effectiveRolling
            ? {
                rotateX: [0, 360, 720, 1080],
                rotateY: [0, 300, 600, 900],
                scale: [1, 1.1, 1.04, 1.08],
                filter: ["blur(0px)", "blur(1.5px)", "blur(0.5px)", "blur(0px)"],
              }
            : showCritLabel
              ? { scale: [1, 1.12, 1], rotateZ: [0, -2, 2, 0] }
              : showFailLabel
                ? { x: [0, -3, 3, -2, 2, 0], rotateZ: [0, -4, 4, 0] }
                : { rotateX: 0, rotateY: 0, scale: 1, filter: "blur(0px)" }
      }
      transition={
        effectiveRolling
          ? { duration: 1.15, ease: "easeInOut", repeat: Infinity, repeatType: "loop" }
          : showCritLabel
            ? { duration: 0.55, repeat: 1 }
            : { duration: 0.45 }
      }
      whileHover={
        clickable && !effectiveRolling && !reduceMotion
          ? { rotateX: 8, rotateY: -10, scale: 1.06, y: -4 }
          : undefined
      }
      whileTap={clickable && !effectiveRolling ? { scale: 0.94 } : undefined}
      onClick={handleClick}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-label={clickable ? "Rolar dado e atacar" : undefined}
      onKeyDown={(e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          handleClick();
        }
      }}
    >
      <span className="rune-ring pointer-events-none absolute -inset-3 rounded-2xl opacity-50" />
      {effectiveRolling ? (
        <motion.span
          className="pointer-events-none absolute inset-0 rounded-xl bg-eldar-gold/10"
          animate={{ opacity: [0.2, 0.55, 0.2] }}
          transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
      {!effectiveRolling && (showCritLabel || showFailLabel) ? (
        <motion.span
          className={`pointer-events-none absolute inset-0 rounded-xl ${
            showCritLabel ? "gold-shine" : "bg-red-600/20"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.85, 0.35] }}
          transition={{ duration: 0.6 }}
        />
      ) : null}

      <span className="relative font-display text-5xl text-eldar-gold drop-shadow-md">{display}</span>
      <span className="absolute bottom-1 right-2 text-[10px] font-medium text-stone-500">
        {cornerText ?? `D${sides}`}
      </span>
    </motion.div>
  );

  return (
    <div
      className="flex flex-col items-center gap-2"
      style={{ perspective: reduceMotion ? undefined : 900 }}
    >
      {label ? (
        <span className="max-w-[11rem] text-center text-xs uppercase leading-snug tracking-wider text-stone-400">
          {label}
        </span>
      ) : null}
      <div className="relative flex flex-col items-center">
        {diceFace}
        {showCritLabel ? (
          <motion.span
            className="mt-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-eldar-gold"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            CRÍTICO!
          </motion.span>
        ) : null}
        {showFailLabel ? (
          <motion.span
            className="mt-2 font-display text-xs font-bold uppercase tracking-[0.2em] text-red-400"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
          >
            FALHA!
          </motion.span>
        ) : null}
      </div>
    </div>
  );
}
