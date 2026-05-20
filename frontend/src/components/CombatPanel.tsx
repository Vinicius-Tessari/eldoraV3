import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CombateDTO, LogEntry } from "@/types/game";
import { CombatantCard } from "./CombatantCard";
import { DiceRoll } from "./DiceRoll";
import { EventLog } from "./EventLog";
import { FloatingText, type FloatingTextType } from "./FloatingText";

function lastPlayerRoll(logs: LogEntry[], nomeJogador: string): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (
      e.tipo === "ataque" &&
      typeof e.valor === "number" &&
      e.mensagem.startsWith(nomeJogador)
    ) {
      return e.valor;
    }
  }
  return null;
}

type FloatState = { key: number; text: string; type: FloatingTextType } | null;

export function CombatPanel({
  combate,
  logs,
  onAction,
  busy,
  entranceKey,
}: {
  combate: CombateDTO;
  logs: LogEntry[];
  onAction: (a: "atacar" | "usar_pocao" | "fugir") => void;
  busy: boolean;
  entranceKey: number;
}) {
  const p = combate.jogador.nome;
  const eName = combate.inimigo.nome;

  const lastRoll = useMemo(() => lastPlayerRoll(logs, p), [logs, p]);

  const [banner, setBanner] = useState(true);
  const [playerAttacking, setPlayerAttacking] = useState(false);
  const [enemyAttacking, setEnemyAttacking] = useState(false);
  const [playerHit, setPlayerHit] = useState(false);
  const [enemyHit, setEnemyHit] = useState(false);
  const [healing, setHealing] = useState(false);
  const [criticalStrike, setCriticalStrike] = useState(false);
  const [fleeing, setFleeing] = useState(false);
  const [battleFlash, setBattleFlash] = useState(false);
  const [critOverlay, setCritOverlay] = useState(false);
  const [failOverlay, setFailOverlay] = useState(false);

  const [floatP, setFloatP] = useState<FloatState>(null);
  const [floatE, setFloatE] = useState<FloatState>(null);

  const logCursor = useRef(0);

  useEffect(() => {
    setBanner(true);
    const id = window.setTimeout(() => setBanner(false), 900);
    return () => window.clearTimeout(id);
  }, [entranceKey]);

  const prevEntranceKey = useRef<number | null>(null);
  useEffect(() => {
    if (prevEntranceKey.current === null || prevEntranceKey.current !== entranceKey) {
      prevEntranceKey.current = entranceKey;
      logCursor.current = logs.length;
    }
  }, [entranceKey, logs.length]);

  useEffect(() => {
    if (logs.length < logCursor.current) logCursor.current = 0;
  }, [logs.length]);

  useEffect(() => {
    if (busy) return;

    const newLogs = logs.slice(logCursor.current);
    logCursor.current = logs.length;

    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    for (const log of newLogs) {
      if (log.tipo === "ataque") {
        if (log.mensagem.startsWith(p)) {
          setPlayerAttacking(true);
          later(() => setPlayerAttacking(false), 400);
        } else if (log.mensagem.startsWith(eName)) {
          setEnemyAttacking(true);
          later(() => setEnemyAttacking(false), 400);
        }
      }

      if (log.tipo === "critico") {
        if (log.mensagem.includes("Acerto")) {
          setCriticalStrike(true);
          setCritOverlay(true);
          setEnemyHit(true);
          later(() => setCriticalStrike(false), 900);
          later(() => setCritOverlay(false), 850);
          later(() => setEnemyHit(false), 700);
        } else if (log.mensagem.includes("Falha")) {
          setFailOverlay(true);
          later(() => setFailOverlay(false), 800);
        }
      }

      if (log.tipo === "dano" && typeof log.valor === "number") {
        if (log.mensagem.includes(eName)) {
          setEnemyHit(true);
          setFloatE({ key: Date.now() + Math.random(), text: `-${log.valor}`, type: "damage" });
          later(() => setEnemyHit(false), 520);
          later(() => setFloatE(null), 1100);
        }
        if (log.mensagem.includes(p)) {
          setPlayerHit(true);
          setBattleFlash(true);
          setFloatP({ key: Date.now() + Math.random(), text: `-${log.valor}`, type: "damage" });
          later(() => setPlayerHit(false), 520);
          later(() => setBattleFlash(false), 220);
          later(() => setFloatP(null), 1100);
        }
      }

      if (log.tipo === "cura") {
        setHealing(true);
        const v = typeof log.valor === "number" ? log.valor : "";
        setFloatP({
          key: Date.now() + Math.random(),
          text: typeof v === "number" ? `+${v}` : "+",
          type: "heal",
        });
        later(() => setHealing(false), 800);
        later(() => setFloatP(null), 1100);
      }

      if (log.tipo === "sistema" && log.mensagem.includes("Fuga bem-sucedida")) {
        setFleeing(true);
        later(() => setFleeing(false), 1200);
      }

      if (log.tipo === "sistema" && log.mensagem.toLowerCase().includes("errou o ataque")) {
        setFloatE({
          key: Date.now() + Math.random(),
          text: "ERROU",
          type: "miss",
        });
        later(() => setFloatE(null), 900);
      }
    }

    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [logs, busy, p, eName]);

  const diceRolling = busy;

  return (
    <div className="relative space-y-6">
      <AnimatePresence>
        {banner ? (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[45] flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="combat-enter absolute inset-0 bg-gradient-to-br from-red-950/90 via-black/80 to-black/90" />
            <motion.div
              className="absolute inset-0 skew-y-3 bg-red-600/25"
              initial={{ x: "100%" }}
              animate={{ x: "-20%" }}
              transition={{ duration: 0.55, ease: "circOut" }}
            />
            <motion.span
              className="relative z-10 font-display text-3xl font-bold uppercase tracking-[0.35em] text-eldar-gold md:text-4xl"
              initial={{ scale: 0.85, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.45 }}
            >
              Combate iniciado
            </motion.span>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {critOverlay ? (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[40] gold-shine bg-eldar-gold/10"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.45 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {failOverlay ? (
          <motion.div
            className="pointer-events-none fixed inset-0 z-[40] bg-purple-950/30 red-flash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {battleFlash ? (
          <motion.div
            className="battle-flash pointer-events-none fixed inset-0 z-[35] bg-red-600/25"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {critOverlay ? (
          <motion.div
            className="pointer-events-none fixed left-1/2 top-24 z-[50] -translate-x-1/2 font-display text-2xl font-bold text-eldar-gold drop-shadow-[0_0_12px_rgba(212,175,55,0.9)]"
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.35 }}
          >
            CRÍTICO!
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {failOverlay ? (
          <motion.div
            className="pointer-events-none fixed left-1/2 top-24 z-[50] -translate-x-1/2 font-display text-2xl font-bold text-red-400"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            FALHA CRÍTICA!
          </motion.div>
        ) : null}
      </AnimatePresence>

      <motion.div
        className={`parchment relative p-6 ${enemyHit && criticalStrike ? "screen-shake" : ""}`}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <div className="flex flex-col gap-6 lg:flex-row lg:items-stretch lg:justify-between">
          <motion.div
            className="flex-1"
            initial={{ opacity: 0, x: -48 }}
            animate={{
              opacity: 1,
              x: fleeing ? -40 : 0,
              scale: fleeing ? 0.96 : 1,
            }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            <CombatantCard
              name={combate.jogador.nome}
              subtitle="Herói"
              currentHp={combate.jogador.vida_atual}
              maxHp={combate.jogador.vida_maxima}
              side="player"
              attacking={playerAttacking}
              hit={playerHit}
              healing={healing}
            >
              <AnimatePresence mode="wait">
                {floatP ? (
                  <FloatingText key={floatP.key} text={floatP.text} type={floatP.type} />
                ) : null}
              </AnimatePresence>
            </CombatantCard>
          </motion.div>

          <motion.div
            className="flex flex-col items-center justify-center gap-2 lg:w-44"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12, duration: 0.4 }}
          >
            <DiceRoll
              sides={20}
              value={lastRoll}
              label={
                combate.turno_jogador
                  ? busy
                    ? "Rolando o destino…"
                    : "Toque no dado para rolar e atacar"
                  : "Aguarde o turno do inimigo"
              }
              rolling={diceRolling}
              critical={lastRoll === 20}
              failure={lastRoll === 1}
              onClick={
                combate.turno_jogador && !busy ? () => onAction("atacar") : undefined
              }
              disabled={!combate.turno_jogador || busy}
            />
            <p className="text-center text-xs text-stone-500">
              Rodada {combate.turno}
              <br />
              {combate.turno_jogador ? "Sua vez — dado ou botão Atacar" : "Aguarde o inimigo..."}
            </p>
          </motion.div>

          <motion.div
            className="flex-1"
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            <CombatantCard
              name={combate.inimigo.nome}
              subtitle={combate.inimigo.categoria}
              currentHp={combate.inimigo.vida_atual}
              maxHp={combate.inimigo.vida_maxima}
              side="enemy"
              attacking={enemyAttacking}
              hit={enemyHit}
              critical={criticalStrike}
            >
              <AnimatePresence mode="wait">
                {floatE ? (
                  <FloatingText key={floatE.key} text={floatE.text} type={floatE.type} />
                ) : null}
              </AnimatePresence>
            </CombatantCard>
          </motion.div>
        </div>

        <AnimatePresence>
          {fleeing ? (
            <motion.div
              className="pointer-events-none absolute inset-0 z-10 rounded-xl bg-gradient-to-t from-stone-900/80 via-transparent to-stone-800/40 mist-drift"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
          ) : null}
        </AnimatePresence>

        <motion.div
          className="mt-6 flex flex-wrap gap-3"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <motion.button
            type="button"
            className="btn-gold"
            disabled={busy || !combate.turno_jogador}
            onClick={() => onAction("atacar")}
            whileHover={{ scale: busy ? 1 : 1.04 }}
            whileTap={{ scale: busy ? 1 : 0.97 }}
          >
            Atacar
          </motion.button>
          <motion.button
            type="button"
            className="btn-gold"
            disabled={busy || !combate.turno_jogador}
            onClick={() => onAction("usar_pocao")}
            whileHover={{ scale: busy ? 1 : 1.04 }}
            whileTap={{ scale: busy ? 1 : 0.97 }}
          >
            Usar Poção
          </motion.button>
          <motion.button
            type="button"
            className="btn-danger"
            disabled={busy || !combate.turno_jogador}
            onClick={() => onAction("fugir")}
            whileHover={{ scale: busy ? 1 : 1.03 }}
            whileTap={{ scale: busy ? 1 : 0.97 }}
          >
            Fugir
          </motion.button>
        </motion.div>
      </motion.div>

      <EventLog logs={logs} />
    </div>
  );
}
