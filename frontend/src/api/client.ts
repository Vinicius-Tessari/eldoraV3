import type { GameSnapshot } from "@/types/game";

const API_BASE = "/api";

async function parseError(res: Response): Promise<string> {
  try {
    const j = await res.json();
    if (typeof j?.detail === "string") return j.detail;
    if (Array.isArray(j?.detail)) return j.detail.map((e: { msg?: string }) => e.msg ?? "").join(" ");
    return res.statusText;
  } catch {
    return res.statusText || "Erro na API";
  }
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(await parseError(res));
  return res.json() as Promise<T>;
}

export function health() {
  return apiGet<{ status: string }>("/health");
}

export function fetchRacas() {
  return apiGet<Array<{ id: string; nome: string; modificadores: Record<string, number> }>>(
    "/racas"
  );
}

export function fetchVocacoes() {
  return apiGet<Array<{ id: string; nome: string; modificadores: Record<string, number> }>>(
    "/vocacoes"
  );
}

export function newGame(payload: { nome: string; raca: string; vocacao: string }) {
  return apiPost<GameSnapshot>("/game/new", payload);
}

export function getGame(sessionId: string) {
  return apiGet<GameSnapshot>(`/game/${sessionId}`);
}

export function explorar(sessionId: string) {
  return apiPost<{ ok: boolean; mensagem?: string; estado: GameSnapshot }>(
    `/game/${sessionId}/explorar`
  );
}

export function procurarBau(sessionId: string) {
  return apiPost<{ ok: boolean; mensagem?: string; estado: GameSnapshot }>(
    `/game/${sessionId}/procurar-bau`
  );
}

export function rolarBau(sessionId: string) {
  return apiPost<{
    ok: boolean;
    rolagem: number | null;
    sucesso?: boolean;
    tentativas_restantes?: number;
    recompensa?: string | null;
    xp_ganho?: number;
    resultado?: string;
    estado: GameSnapshot;
  }>(`/game/${sessionId}/bau/rolar`);
}

export function combateAcao(sessionId: string, acao: "atacar" | "usar_pocao" | "fugir") {
  return apiPost<{ ok: boolean; estado: GameSnapshot }>(`/game/${sessionId}/combate/acao`, {
    acao,
  });
}

export function descansar(sessionId: string) {
  return apiPost<{ ok: boolean; cura: number; estado: GameSnapshot }>(
    `/game/${sessionId}/descansar`
  );
}

export function usarItem(sessionId: string, indice: number) {
  return apiPost<{ ok: boolean; estado: GameSnapshot }>(`/game/${sessionId}/inventario/usar`, {
    indice,
  });
}

export function resetSession(sessionId: string) {
  return apiPost<{ ok: boolean }>(`/game/${sessionId}/reset`);
}
