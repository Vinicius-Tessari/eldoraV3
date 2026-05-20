export type GameEstado = "explorando" | "combate" | "bau" | "game_over";

export interface LogEntry {
  tipo: string;
  mensagem: string;
  valor?: number;
}

export interface JogadorDTO {
  nome: string;
  nivel: number;
  experiencia: number;
  xp_proximo_nivel: number;
  vida_atual: number;
  vida_maxima: number;
  poder: number;
  defesa: number;
  esquiva: number;
  raca: string | null;
  vocacao: string | null;
  inventario: string[];
}

export interface InimigoDTO {
  nome: string;
  id_categoria: number;
  categoria: string;
  vida_atual: number;
  vida_maxima: number;
  poder: number;
  defesa: number;
  esquiva: number;
  exp_concedida: number;
}

export interface CombateDTO {
  turno: number;
  turno_jogador: boolean;
  resultado: string;
  em_andamento: boolean;
  jogador: JogadorDTO;
  inimigo: InimigoDTO;
}

export interface BauDTO {
  nome: string;
  descricao: string;
  id_dificuldade: number;
  dificuldade_dc: number;
  recompensa_item: string;
  recompensa_exp: number;
  tentativas_restantes: number;
  aberto: boolean;
}

export interface GameSnapshot {
  session_id: string;
  jogador: JogadorDTO;
  estado: GameEstado;
  combate: CombateDTO | null;
  bau: BauDTO | null;
  logs: LogEntry[];
}

export interface RacaOption {
  id: string;
  nome: string;
  modificadores: Record<string, number>;
}

export interface VocacaoOption {
  id: string;
  nome: string;
  modificadores: Record<string, number>;
}
