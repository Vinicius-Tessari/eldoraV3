from __future__ import annotations
import random
import uuid
from dataclasses import dataclass, field
from typing import Any
from classes.classes import RACAS, criar_raca
from vocacoes.vocacao import VOCACOES, criar_vocacao
from entities.inimigo import Inimigo
from entities.jogador import Jogador
from sistema.combate import Combate
from desafios.desafio_base import DesafioBau
from .serializers import serialize_bau, serialize_combate, serialize_jogador, serialize_log_entry

def _norm_key(s: str) -> str:
    return s.strip().lower()

@dataclass
class GameSession:
    session_id: str
    jogador: Jogador
    estado: str = 'explorando'
    combate: Combate | None = None
    bau: DesafioBau | None = None
    logs: list[dict[str, Any]] = field(default_factory=list)

class GameManager:

    def __init__(self):
        self._sessions: dict[str, GameSession] = {}

    def _append_logs(self, session: GameSession, entries: list[dict[str, Any]]):
        for e in entries:
            session.logs.append(serialize_log_entry(e))

    def create_game(self, nome: str, raca: str, vocacao: str) -> GameSession:
        nome = nome.strip() or 'Herói'
        jogador = Jogador(nome)
        rk = _norm_key(raca)
        vk = _norm_key(vocacao)
        if rk not in RACAS:
            rk = 'humano'
        if vk not in VOCACOES:
            vk = 'guerreiro'
        r = criar_raca(rk)
        r.aplicar_modificadores(jogador)
        jogador.raca = r.nome
        v = criar_vocacao(vk)
        v.aplicar_modificadores(jogador)
        jogador.vocacao = v.nome
        jogador.adicionar_item('Poção de Cura')
        jogador.adicionar_item('Poção de Cura')
        sid = str(uuid.uuid4())
        session = GameSession(session_id=sid, jogador=jogador)
        self._append_logs(session, [{'tipo': 'sistema', 'mensagem': f'Bem-vindo a Eldoria, {jogador.nome}!'}])
        self._sessions[sid] = session
        return session

    def get(self, session_id: str) -> GameSession | None:
        return self._sessions.get(session_id)

    def delete_session(self, session_id: str) -> bool:
        return self._sessions.pop(session_id, None) is not None

    def snapshot(self, session: GameSession) -> dict[str, Any]:
        combate_data = serialize_combate(session.combate) if session.combate else None
        bau_data = serialize_bau(session.bau) if session.bau else None
        return {'session_id': session.session_id, 'jogador': serialize_jogador(session.jogador), 'estado': session.estado, 'combate': combate_data, 'bau': bau_data, 'logs': list(session.logs)}

    def explorar(self, session: GameSession) -> dict[str, Any]:
        if session.estado == 'game_over':
            return {'erro': 'Fim de jogo. Inicie um novo jogo.'}
        if session.estado == 'combate':
            return {'erro': 'Você já está em combate.'}
        if session.estado == 'bau':
            return {'erro': 'Há um baú pendente.'}
        if random.random() >= 0.8:
            msg = 'Você explora a região, mas não encontra nada de importante.'
            self._append_logs(session, [{'tipo': 'sistema', 'mensagem': msg}])
            return {'ok': True, 'mensagem': msg, 'estado': self.snapshot(session)}
        inimigo = Inimigo.criar_aleatorio(session.jogador.nivel)
        combate = Combate(session.jogador, inimigo)
        ini = combate.iniciar_combate()
        session.combate = combate
        session.estado = 'combate'
        self._append_logs(session, [{'tipo': 'sistema', 'mensagem': f'Um {inimigo.nome} apareceu!'}])
        self._append_logs(session, ini.get('logs', []))
        return {'ok': True, 'mensagem': 'Inimigo encontrado!', 'estado': self.snapshot(session)}

    def procurar_bau(self, session: GameSession) -> dict[str, Any]:
        if session.estado == 'game_over':
            return {'erro': 'Fim de jogo.'}
        if session.estado == 'combate':
            return {'erro': 'Você está em combate.'}
        if session.estado == 'bau':
            return {'erro': 'Já existe um baú ativo.'}
        if random.random() >= 0.6:
            msg = 'Você vasculha os arredores, mas não encontra baús.'
            self._append_logs(session, [{'tipo': 'sistema', 'mensagem': msg}])
            return {'ok': True, 'mensagem': msg, 'estado': self.snapshot(session)}
        bau = DesafioBau.criar_por_nivel(session.jogador.nivel)
        session.bau = bau
        session.estado = 'bau'
        self._append_logs(session, [{'tipo': 'sistema', 'mensagem': f'Você encontrou: {bau.nome}!'}])
        return {'ok': True, 'mensagem': 'Baú encontrado!', 'estado': self.snapshot(session)}

    def rolar_bau(self, session: GameSession) -> dict[str, Any]:
        if session.estado != 'bau' or session.bau is None:
            return {'erro': 'Não há baú ativo.'}
        r = session.bau.rolar_tentativa(session.jogador)
        self._append_logs(session, r.get('logs', []))
        terminou = session.bau.aberto or session.bau.tentativas_restantes <= 0
        if terminou:
            session.estado = 'explorando'
            session.bau = None
        estado = self.snapshot(session)
        return {'ok': True, 'rolagem': r.get('rolagem'), 'sucesso': r.get('sucesso'), 'tentativas_restantes': r.get('tentativas_restantes'), 'recompensa': r.get('recompensa'), 'xp_ganho': r.get('xp_ganho'), 'progressao': r.get('progressao'), 'resultado': r.get('resultado'), 'estado': estado}

    def combate_acao(self, session: GameSession, acao: str) -> dict[str, Any]:
        if session.estado != 'combate' or session.combate is None:
            return {'erro': 'Não há combate ativo.'}
        c = session.combate
        res = c.executar_acao_jogador(acao)
        self._append_logs(session, res.get('logs', []))
        if res.get('erro'):
            return {'erro': res['erro'], 'estado': self.snapshot(session)}
        if c.resultado == 'vitoria':
            exp = c.inimigo.exp_concedida
            prog = session.jogador.ganhar_experiencia(exp)
            self._append_logs(session, [{'tipo': 'xp', 'mensagem': f'+{exp} XP', 'valor': exp}, {'tipo': 'sistema', 'mensagem': f'Inimigo derrotado! {session.jogador.nome} venceu o combate.'}])
            if prog.get('niveis_subidos'):
                self._append_logs(session, [{'tipo': 'xp', 'mensagem': f'Subiu para o nível {session.jogador.nivel}!', 'valor': session.jogador.nivel}])
            session.combate = None
            session.estado = 'explorando'
        elif c.resultado == 'derrota':
            session.estado = 'game_over'
            self._append_logs(session, [{'tipo': 'erro', 'mensagem': f'{session.jogador.nome} foi derrotado...'}])
            session.combate = None
        elif c.resultado == 'fuga':
            self._append_logs(session, [{'tipo': 'sistema', 'mensagem': 'Você fugiu do combate.'}])
            session.combate = None
            session.estado = 'explorando'
        return {'ok': True, 'combate': serialize_combate(c), 'estado': self.snapshot(session)}

    def descansar(self, session: GameSession) -> dict[str, Any]:
        if session.estado == 'game_over':
            return {'erro': 'Fim de jogo.'}
        if session.estado == 'combate':
            return {'erro': 'Não é possível descansar durante o combate.'}
        if session.estado == 'bau':
            return {'erro': 'Termine o baú antes de descansar.'}
        cura_alvo = int(session.jogador.vida_maxima * 0.2)
        cura_real = session.jogador.curar(cura_alvo)
        self._append_logs(session, [{'tipo': 'cura', 'mensagem': f'Descanso recupera {cura_real} pontos de vida.', 'valor': cura_real}])
        return {'ok': True, 'cura': cura_real, 'estado': self.snapshot(session)}

    def usar_inventario(self, session: GameSession, indice: int) -> dict[str, Any]:
        if session.estado == 'game_over':
            return {'erro': 'Fim de jogo.'}
        if session.estado == 'combate':
            return {'erro': 'Use a ação de combate para poções durante o combate.'}
        uso = session.jogador.usar_item(indice)
        if not uso.get('ok'):
            self._append_logs(session, [{'tipo': 'erro', 'mensagem': uso.get('motivo', 'Uso inválido.')}])
            return {'ok': False, 'uso': uso, 'estado': self.snapshot(session)}
        self._append_logs(session, [{'tipo': 'cura', 'mensagem': f"Usou {uso['item']} e recuperou {uso['cura']} de vida.", 'valor': uso['cura']}])
        return {'ok': True, 'uso': uso, 'estado': self.snapshot(session)}
game_manager = GameManager()
