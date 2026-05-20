import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import type { RacaOption, VocacaoOption } from "@/types/game";
import { fetchRacas, fetchVocacoes } from "@/api/client";

function ModGrid({ m }: { m: Record<string, number> }) {
  const keys = ["poder", "defesa", "vida_maxima", "esquiva"] as const;
  const labels: Record<string, string> = {
    poder: "Poder",
    defesa: "Defesa",
    vida_maxima: "Vida",
    esquiva: "Esquiva",
  };
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
      {keys.map((k) => (
        <div key={k} className="rounded bg-black/30 px-2 py-1 text-center">
          <div className="text-stone-500">{labels[k]}</div>
          <div className="text-eldar-gold">{(m[k] ?? 0) >= 0 ? "+" : ""}{m[k] ?? 0}</div>
        </div>
      ))}
    </div>
  );
}

export function CharacterCreation({
  onStart,
  busy,
}: {
  onStart: (payload: { nome: string; raca: string; vocacao: string }) => void;
  busy: boolean;
}) {
  const [nome, setNome] = useState("");
  const [racas, setRacas] = useState<RacaOption[]>([]);
  const [vocacoes, setVocacoes] = useState<VocacaoOption[]>([]);
  const [raca, setRaca] = useState<string | null>(null);
  const [vocacao, setVocacao] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [r, v] = await Promise.all([fetchRacas(), fetchVocacoes()]);
        if (!cancelled) {
          setRacas(r as RacaOption[]);
          setVocacoes(v as VocacaoOption[]);
          if (r.length) setRaca(r[0].id);
          if (v.length) setVocacao(v[0].id);
        }
      } catch {
        /* App mostrará toast via pai se necessário */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header className="text-center">
        <h1 className="font-display text-4xl text-eldar-gold">Forje seu destino</h1>
        <p className="mt-2 text-stone-400">Escolha nome, raça e vocação antes de entrar em Eldoria.</p>
      </header>

      <div className="parchment p-6">
        <label className="block text-sm text-stone-400">Nome do herói</label>
        <input
          className="mt-2 w-full rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-lg outline-none ring-eldar-gold/30 focus:ring"
          placeholder="Ex.: Aragorn"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </div>

      <section>
        <h2 className="font-display text-xl text-eldar-gold">Raça</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {racas.map((rc) => (
            <button
              key={rc.id}
              type="button"
              disabled={busy}
              onClick={() => setRaca(rc.id)}
              className={`rounded-xl border p-4 text-left transition ${
                raca === rc.id
                  ? "border-eldar-gold shadow-gold"
                  : "border-white/10 hover:border-eldar-gold/40"
              }`}
            >
              <div className="font-display text-lg text-amber-100">{rc.nome}</div>
              <ModGrid m={rc.modificadores} />
            </button>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl text-eldar-gold">Vocação</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {vocacoes.map((vc) => (
            <button
              key={vc.id}
              type="button"
              disabled={busy}
              onClick={() => setVocacao(vc.id)}
              className={`rounded-xl border p-4 text-left transition ${
                vocacao === vc.id
                  ? "border-eldar-gold shadow-gold"
                  : "border-white/10 hover:border-eldar-gold/40"
              }`}
            >
              <div className="font-display text-lg text-amber-100">{vc.nome}</div>
              <ModGrid m={vc.modificadores} />
            </button>
          ))}
        </div>
      </section>

      <div className="flex justify-center">
        <motion.button
          type="button"
          disabled={busy || !nome.trim() || !raca || !vocacao}
          className="btn-gold px-10 py-3 text-base"
          onClick={() => onStart({ nome: nome.trim(), raca: raca!, vocacao: vocacao! })}
          whileHover={
            busy || !nome.trim() || !raca || !vocacao
              ? undefined
              : { scale: 1.05, boxShadow: "0 0 24px rgba(212,175,55,0.45)" }
          }
          whileTap={busy ? undefined : { scale: 0.97 }}
        >
          Iniciar jornada
        </motion.button>
      </div>
    </div>
  );
}
