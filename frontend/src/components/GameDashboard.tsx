import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GameSnapshot } from "@/types/game";
import {
  combateAcao,
  descansar,
  explorar,
  procurarBau,
  resetSession,
  rolarBau,
  usarItem,
} from "@/api/client";
import {
  extractChestD20FromLogs,
  extractFleeD20,
  extractPlayerAttackD20,
  extractPlayerInitiativeTotal,
} from "@/utils/diceFromLogs";
import { ChestPanel } from "./ChestPanel";
import { CombatPanel } from "./CombatPanel";
import { DiceRevealOverlay } from "./DiceRevealOverlay";
import { EventLog } from "./EventLog";
import { HeroCard } from "./HeroCard";
import { InventoryPanel } from "./InventoryPanel";

const SESSION_KEY = "eldoria_session_id";

const fadeSection = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: "easeOut" } },
};

export function GameDashboard({
  sessionId,
  initial,
  onGameOver,
  onToast,
  onSessionCleared,
}: {
  sessionId: string;
  initial: GameSnapshot;
  onGameOver: (snap: GameSnapshot) => void;
  onToast: (msg: string) => void;
  onSessionCleared: () => void;
}) {
  const [snap, setSnap] = useState<GameSnapshot>(initial);
  const [busy, setBusy] = useState(false);
  const [invOpen, setInvOpen] = useState(false);
  const [combatKey, setCombatKey] = useState(() => (initial.estado === "combate" ? 1 : 0));
  const prevEstado = useRef(snap.estado);
  const [chestFx, setChestFx] = useState<"success" | "fail" | null>(null);
  const [chestReward, setChestReward] = useState<{ item: string; xp: number } | null>(null);
  const [heroPulse, setHeroPulse] = useState<"explore" | "rest" | "chest" | null>(null);
  const [revealUI, setRevealUI] = useState<{
    roll: number;
    title: string;
    nonce: number;
    d20CritLabels: boolean;
  } | null>(null);
  const revealResolveRef = useRef<(() => void) | null>(null);
  const revealNonceRef = useRef(0);

  const logs = snap.logs ?? [];

  const finishDiceReveal = useCallback(() => {
    const done = revealResolveRef.current;
    revealResolveRef.current = null;
    setRevealUI(null);
    done?.();
  }, []);

  function waitDiceReveal(
    roll: number,
    title: string,
    d20CritLabels: boolean = true
  ): Promise<void> {
    return new Promise<void>((resolve) => {
      revealNonceRef.current += 1;
      revealResolveRef.current = resolve;
      setRevealUI({ roll, title, nonce: revealNonceRef.current, d20CritLabels });
    });
  }

  useEffect(() => {
    if (prevEstado.current !== "combate" && snap.estado === "combate") {
      setCombatKey((k) => k + 1);
    }
    prevEstado.current = snap.estado;
  }, [snap.estado]);

  useEffect(() => {
    if (snap.estado !== "bau") {
      setChestFx(null);
    }
  }, [snap.estado]);

  function flashHero(kind: "explore" | "rest" | "chest") {
    setHeroPulse(kind);
    window.setTimeout(() => setHeroPulse(null), 650);
  }

  async function safe(action: () => Promise<void>) {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function actExplorar() {
    flashHero("explore");
    setBusy(true);
    try {
      const r = await explorar(sessionId);
      if (r.estado.estado === "combate" && r.estado.jogador?.nome) {
        const ini = extractPlayerInitiativeTotal(r.estado.logs ?? [], r.estado.jogador.nome);
        if (ini !== null) {
          await waitDiceReveal(ini, "Iniciativa (D20 + esquiva)", false);
        }
      }
      setSnap(r.estado);
      onToast(r.mensagem ?? "Exploração concluída.");
      if (r.estado.estado === "game_over") onGameOver(r.estado);
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function actBauSearch() {
    flashHero("chest");
    await safe(async () => {
      const r = await procurarBau(sessionId);
      setSnap(r.estado);
      onToast(r.mensagem ?? "Busca por baús concluída.");
    });
  }

  async function actDescansar() {
    flashHero("rest");
    await safe(async () => {
      const r = await descansar(sessionId);
      setSnap(r.estado);
      onToast(`Recuperou ${r.cura} pontos de vida.`);
    });
  }

  async function actCombat(a: "atacar" | "usar_pocao" | "fugir") {
    setBusy(true);
    try {
      const r = await combateAcao(sessionId, a);
      let roll: number | null = null;
      if (a === "atacar") {
        roll = extractPlayerAttackD20(r.estado.logs, r.estado.jogador.nome);
      } else if (a === "fugir") {
        roll = extractFleeD20(r.estado.logs);
      }
      if (roll !== null) {
        const title = a === "fugir" ? "Teste de fuga (D20)" : "Sua rolagem (D20)";
        await waitDiceReveal(roll, title);
      }
      setSnap(r.estado);
      if (r.estado.estado === "game_over") onGameOver(r.estado);
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function actRollChest() {
    setBusy(true);
    try {
      const r = await rolarBau(sessionId);
      const roll =
        typeof r.rolagem === "number" && r.rolagem !== null
          ? r.rolagem
          : extractChestD20FromLogs(r.estado.logs);
      if (roll !== null && r.resultado !== "ja_aberto" && r.resultado !== "sem_tentativas") {
        await waitDiceReveal(roll, "Tentativa no baú (D20)");
      }
      setSnap(r.estado);
      if (r.resultado === "falha") {
        setChestFx("fail");
        onToast("Falha na tentativa.");
        window.setTimeout(() => setChestFx(null), 700);
      } else if (r.resultado === "sucesso") {
        setChestFx("success");
        setChestReward({
          item: r.recompensa ?? "Recompensa",
          xp: r.xp_ganho ?? 0,
        });
        onToast("Baú aberto! Recompensa coletada.");
        window.setTimeout(() => setChestFx(null), 900);
      }
    } catch (e) {
      onToast(e instanceof Error ? e.message : "Erro desconhecido");
    } finally {
      setBusy(false);
    }
  }

  async function actUseItem(idx: number) {
    await safe(async () => {
      const r = await usarItem(sessionId, idx);
      setSnap(r.estado);
      if (r.ok) onToast("Item usado.");
      else onToast("Não foi possível usar este item.");
      if (r.estado.estado === "game_over") onGameOver(r.estado);
    });
  }

  async function actReset() {
    await safe(async () => {
      await resetSession(sessionId);
      localStorage.removeItem(SESSION_KEY);
      onSessionCleared();
      onToast("Sessão encerrada.");
    });
  }

  return (
    <div className="space-y-8">
      <motion.div initial="hidden" animate="visible" variants={fadeSection}>
        <HeroCard j={snap.jogador} pulse={heroPulse} />
      </motion.div>

      <AnimatePresence mode="wait">
        {snap.estado === "combate" && snap.combate ? (
          <motion.div
            key={`combat-${combatKey}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35 }}
          >
            <CombatPanel
              combate={snap.combate}
              logs={logs}
              onAction={actCombat}
              busy={busy || !!revealUI}
              entranceKey={combatKey}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {snap.estado === "bau" && snap.bau ? (
          <motion.div
            key="chest"
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
          >
            <ChestPanel
              bau={snap.bau}
              logs={logs}
              onRoll={actRollChest}
              busy={busy || !!revealUI}
              fx={chestFx}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {snap.estado === "explorando" ? (
          <motion.div
            key="actions"
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, y: -8 }}
            variants={fadeSection}
            className="parchment space-y-4 p-6"
          >
            <h3 className="font-display text-lg text-eldar-gold">Ações</h3>
            <div className="flex flex-wrap gap-3">
              <motion.button
                type="button"
                className="btn-gold"
                disabled={busy || !!revealUI}
                onClick={() => void actExplorar()}
                whileHover={busy ? undefined : { scale: 1.05, boxShadow: "0 0 18px rgba(212,175,55,0.35)" }}
                whileTap={busy ? undefined : { scale: 0.97 }}
              >
                Explorar
              </motion.button>
              <motion.button
                type="button"
                className="btn-gold"
                disabled={busy || !!revealUI}
                onClick={() => void actBauSearch()}
                whileHover={busy ? undefined : { scale: 1.05, boxShadow: "0 0 20px rgba(212,175,55,0.45)" }}
                whileTap={busy ? undefined : { scale: 0.97 }}
              >
                Procurar baú
              </motion.button>
              <motion.button
                type="button"
                className="btn-gold"
                disabled={busy || !!revealUI}
                onClick={() => void actDescansar()}
                whileHover={busy ? undefined : { scale: 1.05, boxShadow: "0 0 18px rgba(34,197,94,0.35)" }}
                whileTap={busy ? undefined : { scale: 0.97 }}
              >
                Descansar
              </motion.button>
              <motion.button
                type="button"
                className="btn-gold"
                disabled={busy || !!revealUI}
                onClick={() => setInvOpen(true)}
                whileHover={busy ? undefined : { scale: 1.04 }}
                whileTap={busy ? undefined : { scale: 0.97 }}
              >
                Ver inventário
              </motion.button>
              <motion.button
                type="button"
                className="btn-danger"
                disabled={busy || !!revealUI}
                onClick={() => void actReset()}
                whileHover={busy ? undefined : { scale: 1.03 }}
                whileTap={busy ? undefined : { scale: 0.97 }}
              >
                Novo jogo
              </motion.button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {snap.estado !== "combate" && snap.estado !== "bau" ? (
        <motion.div initial="hidden" animate="visible" variants={fadeSection}>
          <EventLog logs={logs} />
        </motion.div>
      ) : null}

      <InventoryPanel
        open={invOpen}
        onClose={() => setInvOpen(false)}
        jogador={snap.jogador}
        busy={busy || !!revealUI}
        onUse={(i) => void actUseItem(i)}
      />

      <AnimatePresence>
        {revealUI ? (
          <DiceRevealOverlay
            key={revealUI.nonce}
            roll={revealUI.roll}
            title={revealUI.title}
            d20CritLabels={revealUI.d20CritLabels}
            onDone={finishDiceReveal}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {chestReward ? (
          <motion.div
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="parchment magical-border max-w-md p-8 text-center chest-success"
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 280, damping: 26 }}
            >
              <p className="font-display text-sm uppercase tracking-[0.25em] text-eldar-gold">Tesouro</p>
              <h3 className="mt-3 font-display text-2xl text-amber-100">Baú aberto!</h3>
              <p className="mt-4 text-stone-300">
                Item: <span className="text-eldar-gold">{chestReward.item}</span>
              </p>
              <p className="mt-2 text-eldar-arcane">+{chestReward.xp} XP</p>
              <motion.button
                type="button"
                className="btn-gold mt-8 px-8"
                onClick={() => setChestReward(null)}
                whileHover={{ scale: 1.05, boxShadow: "0 0 22px rgba(212,175,55,0.45)" }}
                whileTap={{ scale: 0.97 }}
              >
                Continuar jornada
              </motion.button>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
