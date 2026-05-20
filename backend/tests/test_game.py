from __future__ import annotations
import sys
from pathlib import Path
from unittest.mock import patch
import pytest
from fastapi.testclient import TestClient
ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
from entities.jogador import Jogador
from entities.inimigo import Inimigo
from sistema.combate import Combate
from desafios.desafio_base import DesafioBau
from backend.main import app
client = TestClient(app)

def test_curar_retorna_real():
    e = Jogador('T')
    e.vida_maxima = 10
    e.vida_atual = 5
    assert e.curar(20) == 5
    assert e.vida_atual == 10

def test_usar_pocao_remove_e_curar():
    j = Jogador('P')
    j.vida_maxima = 20
    j.vida_atual = 5
    j.adicionar_item('Poção de Cura')
    r = j.usar_item(0)
    assert r['ok'] is True
    assert r['cura'] == 10
    assert 'Poção de Cura' not in j.inventario

def test_poção_invalida_não_remove():
    j = Jogador('P')
    j.adicionar_item('Espada')
    r = j.usar_item(0)
    assert r['ok'] is False
    assert len(j.inventario) == 1

def test_xp_multiplo_nivel():
    j = Jogador('X')
    j.ganhar_experiencia(500)
    assert j.nivel >= 2
    assert j.experiencia >= 0

def test_atacar_reduz_vida_inimigo(monkeypatch):
    j = Jogador('H')
    j.poder = 10
    j.defesa = 2
    ini = Inimigo(1, 0)
    ini.defesa = 0
    ini.vida_atual = 50

    def fake_d20():
        return 15

    def fake_d6():
        return 4
    with patch('sistema.combate.rolar_d20', fake_d20), patch('sistema.combate.rolar_d6', fake_d6):
        c = Combate(j, ini)
        c.turno_jogador = True
        c.em_andamento = True
        c.resultado = 'em_andamento'
        r = c.executar_acao_jogador('atacar')
    assert r.get('erro') is None
    assert ini.vida_atual < 50

def test_critico_dobra_dano(monkeypatch):
    j = Jogador('H')
    j.poder = 5
    ini = Inimigo(1, 0)
    ini.defesa = 0
    ini.vida_maxima = 200
    ini.vida_atual = 200
    calls = {'d6': 0}

    def d20_crit():
        return 20

    def d6_fixed():
        calls['d6'] += 1
        return 3
    with patch('sistema.combate.rolar_d20', d20_crit), patch('sistema.combate.rolar_d6', d6_fixed):
        c = Combate(j, ini)
        c.turno_jogador = True
        v_antes = ini.vida_atual
        logs = c._acao_atacar(j, ini)
    assert any((l.get('tipo') == 'critico' for l in logs))
    dano_base = max(1, j.poder + 3 - ini.defesa)
    esperado = dano_base * 2
    assert v_antes - ini.vida_atual == esperado

def test_fuga_estado():
    j = Jogador('H')
    j.esquiva = 10
    ini = Inimigo(1, 0)
    with patch('sistema.combate.rolar_d20', lambda: 10):
        c = Combate(j, ini)
        c.turno_jogador = True
        r = c.executar_acao_jogador('fugir')
    assert c.resultado == 'fuga'
    assert c.em_andamento is False

def test_bau_falha_reduz_tentativas(monkeypatch):
    j = Jogador('H')
    b = DesafioBau(DesafioBau.ID_FACIL)
    with patch('desafios.desafio_base.rolar_d20', lambda: 1):
        r = b.rolar_tentativa(j)
    assert r['resultado'] == 'falha'
    assert r['tentativas_restantes'] == 2

def test_bau_sucesso_entrega(monkeypatch):
    j = Jogador('H')
    b = DesafioBau(DesafioBau.ID_FACIL)
    with patch('desafios.desafio_base.rolar_d20', lambda: 20):
        r = b.rolar_tentativa(j)
    assert r['resultado'] == 'sucesso'
    assert r['recompensa'] == 'Poção Pequena'
    assert r['xp_ganho'] == 20
    assert any(('Poção Pequena' == x for x in j.inventario))

def test_api_health():
    r = client.get('/api/health')
    assert r.status_code == 200
    assert r.json()['status'] == 'ok'

def test_api_new_game():
    r = client.post('/api/game/new', json={'nome': 'Test', 'raca': 'humano', 'vocacao': 'guerreiro'})
    assert r.status_code == 200
    data = r.json()
    assert 'session_id' in data
    assert data['jogador']['nome'] == 'Test'
    assert data['estado'] == 'explorando'
