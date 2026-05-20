import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useMemo, useState } from "react";
import { CharacterCreation } from "@/components/CharacterCreation";
import { GameDashboard } from "@/components/GameDashboard";
import { GameOverScreen } from "@/components/GameOverScreen";
import { Layout } from "@/components/Layout";
import { MainMenu } from "@/components/MainMenu";
import type { GameSnapshot } from "@/types/game";
import { getGame, newGame } from "@/api/client";

type Screen = "menu" | "create" | "play" | "gameover";

const SESSION_KEY = "eldoria_session_id";

const screenMotion = {
  initial: { opacity: 0, y: 12, scale: 0.985 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.98 },
  transition: { duration: 0.38, ease: "easeOut" },
};

export default function App() {
  const [screen, setScreen] = useState<Screen>("menu");
  const [sessionId, setSessionId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY));
  const [snapshot, setSnapshot] = useState<GameSnapshot | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busyBoot, setBusyBoot] = useState(false);

  const canContinue = useMemo(() => Boolean(sessionId), [sessionId]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4200);
  }, []);

  async function handleContinue() {
    if (!sessionId) return;
    setBusyBoot(true);
    try {
      const g = await getGame(sessionId);
      setSnapshot(g);
      if (g.estado === "game_over") setScreen("gameover");
      else setScreen("play");
    } catch (e) {
      localStorage.removeItem(SESSION_KEY);
      setSessionId(null);
      showToast(e instanceof Error ? e.message : "Sessão inválida.");
      setScreen("menu");
    } finally {
      setBusyBoot(false);
    }
  }

  async function handleCreated(payload: { nome: string; raca: string; vocacao: string }) {
    setBusyBoot(true);
    try {
      const g = await newGame(payload);
      localStorage.setItem(SESSION_KEY, g.session_id);
      setSessionId(g.session_id);
      setSnapshot(g);
      setScreen("play");
      showToast("Bem-vindo a Eldoria!");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao criar jogo.");
    } finally {
      setBusyBoot(false);
    }
  }

  function handleNewFromMenu() {
    setScreen("create");
  }

  function handleGameOver(g: GameSnapshot) {
    setSnapshot(g);
    setScreen("gameover");
  }

  function handleSessionCleared() {
    setSessionId(null);
    setSnapshot(null);
    setScreen("menu");
  }

  function handleNewAfterGameOver() {
    localStorage.removeItem(SESSION_KEY);
    setSessionId(null);
    setSnapshot(null);
    setScreen("create");
  }

  return (
    <Layout>
      {toast ? (
        <motion.div
          className="fixed left-1/2 top-4 z-[60] -translate-x-1/2 rounded-lg border border-eldar-gold/40 bg-black/85 px-5 py-3 text-sm text-stone-100 shadow-gold"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          {toast}
        </motion.div>
      ) : null}

      {busyBoot ? (
        <div className="pointer-events-none fixed inset-0 z-40 bg-black/20" aria-busy="true" />
      ) : null}

      <AnimatePresence mode="wait">
        {screen === "menu" ? (
          <motion.div key="menu" {...screenMotion}>
            <MainMenu
              onNew={handleNewFromMenu}
              onContinue={() => void handleContinue()}
              canContinue={canContinue}
            />
          </motion.div>
        ) : null}

        {screen === "create" ? (
          <motion.div key="create" {...screenMotion}>
            <CharacterCreation onStart={(p) => void handleCreated(p)} busy={busyBoot} />
          </motion.div>
        ) : null}

        {screen === "play" && sessionId && snapshot ? (
          <motion.div key="play" {...screenMotion}>
            <GameDashboard
              sessionId={sessionId}
              initial={snapshot}
              onGameOver={handleGameOver}
              onToast={showToast}
              onSessionCleared={handleSessionCleared}
            />
          </motion.div>
        ) : null}

        {screen === "gameover" && snapshot ? (
          <motion.div key="gameover" {...screenMotion}>
            <GameOverScreen jogador={snapshot.jogador} onNew={handleNewAfterGameOver} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Layout>
  );
}
