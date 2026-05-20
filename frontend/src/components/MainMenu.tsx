import { motion } from "framer-motion";

export function MainMenu({
  onNew,
  onContinue,
  canContinue,
}: {
  onNew: () => void;
  onContinue: () => void;
  canContinue: boolean;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center text-center">
      <p className="mb-2 font-display text-xs uppercase tracking-[0.35em] text-eldar-arcane">
        Runas antigas sussurram...
      </p>
      <h1 className="font-display text-5xl text-eldar-gold md:text-6xl">Eldoria RPG</h1>
      <p className="mt-4 max-w-xl text-lg text-stone-400">
        Uma jornada sombria por ruínas, florestas amaldiçoadas e baús traiçoeiros.
      </p>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <motion.button
          type="button"
          className="btn-gold px-10 py-3 text-base"
          onClick={onNew}
          whileHover={{ scale: 1.05, boxShadow: "0 0 22px rgba(212,175,55,0.4)" }}
          whileTap={{ scale: 0.97 }}
        >
          Novo jogo
        </motion.button>
        {canContinue ? (
          <motion.button
            type="button"
            className="btn-gold px-10 py-3 text-base"
            onClick={onContinue}
            whileHover={{ scale: 1.05, boxShadow: "0 0 22px rgba(56,189,248,0.35)" }}
            whileTap={{ scale: 0.97 }}
          >
            Continuar
          </motion.button>
        ) : null}
      </div>
    </div>
  );
}
