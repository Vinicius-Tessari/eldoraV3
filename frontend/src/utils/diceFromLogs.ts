import type { LogEntry } from "@/types/game";

/** Último D20 do ataque do jogador (valor na linha de ataque). */
export function extractPlayerAttackD20(logs: LogEntry[], playerName: string): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (e.tipo === "ataque" && e.mensagem.startsWith(playerName) && typeof e.valor === "number") {
      return e.valor;
    }
  }
  return null;
}

/** D20 do teste de fuga (campo valor do log de sistema). */
export function extractFleeD20(logs: LogEntry[]): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (
      e.tipo === "sistema" &&
      e.mensagem.includes("Teste de fuga") &&
      typeof e.valor === "number"
    ) {
      return e.valor;
    }
  }
  return null;
}

/** D20 da tentativa no baú (fallback se a API não enviar `rolagem`). */
export function extractChestD20FromLogs(logs: LogEntry[]): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (
      e.tipo === "sistema" &&
      e.mensagem.includes("Tentativa no baú") &&
      typeof e.valor === "number"
    ) {
      return e.valor;
    }
  }
  return null;
}

/**
 * Total de iniciativa do jogador no log (D20 + Esquiva), após encontrar inimigo.
 */
export function extractPlayerInitiativeTotal(logs: LogEntry[], playerName: string): number | null {
  for (let i = logs.length - 1; i >= 0; i--) {
    const e = logs[i];
    if (
      e.tipo === "sistema" &&
      e.mensagem.includes("Iniciativa") &&
      e.mensagem.includes(playerName) &&
      typeof e.valor === "number"
    ) {
      return e.valor;
    }
  }
  return null;
}
