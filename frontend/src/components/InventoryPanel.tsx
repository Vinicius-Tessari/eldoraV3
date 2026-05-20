import type { JogadorDTO } from "@/types/game";

const POCAO_INFO: Record<string, string> = {
  "poção pequena": "Cura 5 PV",
  "poção de cura": "Cura 10 PV",
  "poção grande": "Cura 20 PV",
};

function hint(nome: string) {
  const k = nome.toLowerCase();
  for (const key of Object.keys(POCAO_INFO)) {
    if (k.includes(key)) return POCAO_INFO[key];
  }
  return "Efeito desconhecido";
}

export function InventoryPanel({
  open,
  onClose,
  jogador,
  onUse,
  busy,
}: {
  open: boolean;
  onClose: () => void;
  jogador: JogadorDTO;
  onUse: (index: number) => void;
  busy: boolean;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="parchment max-h-[80vh] w-full max-w-lg overflow-hidden p-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-xl text-eldar-gold">Inventário</h3>
          <button type="button" className="btn-gold px-3 py-1 text-xs" onClick={onClose}>
            Fechar
          </button>
        </div>
        <ul className="mt-4 max-h-[55vh] space-y-2 overflow-y-auto">
          {jogador.inventario.length === 0 ? (
            <li className="text-stone-500">Sem itens.</li>
          ) : (
            jogador.inventario.map((item, idx) => (
              <li
                key={`${item}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-black/30 px-3 py-2"
              >
                <div>
                  <div className="font-medium">{item}</div>
                  <div className="text-xs text-stone-500">{hint(item)}</div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-gold px-3 py-1 text-xs"
                  onClick={() => onUse(idx)}
                >
                  Usar
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
