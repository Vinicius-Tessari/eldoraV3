from __future__ import annotations
from typing import Any
from entities.inimigo import Inimigo
from entities.jogador import Jogador
from sistema.combate import Combate
from desafios.desafio_base import DesafioBau

def serialize_jogador(j: Jogador) -> dict[str, Any]:
    return {'nome': j.nome, 'nivel': j.nivel, 'experiencia': j.experiencia, 'xp_proximo_nivel': j.xp_proximo_nivel, 'vida_atual': j.vida_atual, 'vida_maxima': j.vida_maxima, 'poder': j.poder, 'defesa': j.defesa, 'esquiva': j.esquiva, 'raca': j.raca, 'vocacao': j.vocacao, 'inventario': list(j.inventario)}

def serialize_inimigo(i: Inimigo) -> dict[str, Any]:
    categorias = {1: 'Fraco', 2: 'Médio', 3: 'Difícil', 4: 'BOSS'}
    return {'nome': i.nome, 'id_categoria': i.id_categoria, 'categoria': categorias.get(i.id_categoria, 'Desconhecido'), 'vida_atual': i.vida_atual, 'vida_maxima': i.vida_maxima, 'poder': i.poder, 'defesa': i.defesa, 'esquiva': i.esquiva, 'exp_concedida': i.exp_concedida}

def serialize_combate(c: Combate) -> dict[str, Any]:
    return {'turno': c.turno, 'turno_jogador': c.turno_jogador, 'resultado': c.resultado, 'em_andamento': c.em_andamento, 'jogador': serialize_jogador(c.jogador), 'inimigo': serialize_inimigo(c.inimigo)}

def serialize_bau(b: DesafioBau) -> dict[str, Any]:
    return {'nome': b.nome, 'descricao': b.descricao, 'id_dificuldade': b.id_dificuldade, 'dificuldade_dc': b.dificuldade, 'recompensa_item': b.recompensa, 'recompensa_exp': b.recompensa_exp, 'tentativas_restantes': b.tentativas_restantes, 'aberto': b.aberto}

def serialize_log_entry(entry: dict[str, Any]) -> dict[str, Any]:
    out = {'tipo': entry.get('tipo', 'sistema'), 'mensagem': entry.get('mensagem', '')}
    if entry.get('valor') is not None:
        out['valor'] = entry['valor']
    return out
