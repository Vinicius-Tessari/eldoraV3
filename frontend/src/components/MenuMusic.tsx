import { useEffect, useRef } from "react";

/** Servido pelo FastAPI: GET /media/tema-menu.mp3 (proxy /media no Vite em dev). */
const TEMA_MENU_SRC = "/media/tema-menu.mp3";

/**
 * Música ambiente em loop. Navegadores podem bloquear autoplay até haver interação;
 * após o primeiro clique/tecla, a reprodução é tentada de novo.
 */
export function MenuMusic() {
  const ref = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    el.loop = true;
    el.volume = 0.35;

    const tryPlay = () => {
      void el.play().catch(() => {});
    };

    tryPlay();

    const onInteract = () => {
      tryPlay();
    };

    document.addEventListener("pointerdown", onInteract);
    document.addEventListener("keydown", onInteract);

    return () => {
      document.removeEventListener("pointerdown", onInteract);
      document.removeEventListener("keydown", onInteract);
    };
  }, []);

  return <audio ref={ref} src={TEMA_MENU_SRC} preload="auto" playsInline loop />;
}
