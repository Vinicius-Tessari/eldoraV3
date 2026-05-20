from __future__ import annotations
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from classes.classes import RACAS
from vocacoes.vocacao import VOCACOES
from entities.inimigo import Inimigo
from desafios.desafio_base import DesafioBau
from backend.game_manager import game_manager
from backend.schemas import CombatActionBody, HealthResponse, InventarioUsarBody, NewGameBody
app = FastAPI(title='Eldoria RPG API', version='1.0.0')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
BACKEND_DIR = Path(__file__).resolve().parent
TEMA_MENU_MP3 = BACKEND_DIR / 'tema-menu.mp3'

@app.get('/media/tema-menu.mp3')
def serve_tema_menu():
    if not TEMA_MENU_MP3.is_file():
        raise HTTPException(status_code=404, detail='Coloque o arquivo tema-menu.mp3 na pasta backend/.')
    return FileResponse(TEMA_MENU_MP3, media_type='audio/mpeg', filename='tema-menu.mp3')

@app.get('/api/health', response_model=HealthResponse)
def health():
    return HealthResponse()

@app.get('/api/racas')
def list_racas():
    out = []
    for key, cls in RACAS.items():
        inst = cls()
        out.append({'id': key, 'nome': inst.nome, 'modificadores': dict(inst.modificadores)})
    return out

@app.get('/api/vocacoes')
def list_vocacoes():
    out = []
    for key, cls in VOCACOES.items():
        inst = cls()
        out.append({'id': key, 'nome': inst.nome, 'modificadores': dict(inst.modificadores)})
    return out

@app.get('/api/inimigos')
def list_inimigos():
    labels = {1: 'Fraco', 2: 'Médio', 3: 'Difícil', 4: 'BOSS'}
    resultado: dict = {}
    for cid, lista in Inimigo.TIPOS.items():
        nome_cat = labels.get(cid, str(cid))
        resultado[nome_cat] = []
        for entry in lista:
            resultado[nome_cat].append({'nome': entry['nome'], 'poder': entry['poder'], 'defesa': entry['defesa'], 'vida_maxima': entry['vida_maxima'], 'esquiva': entry['esquiva'], 'exp': entry['exp']})
    return resultado

@app.get('/api/baus')
def list_baus():
    out = []
    for bid, dados in DesafioBau.DIFICULDADES.items():
        out.append({'id': bid, 'nome': dados['nome'], 'descricao': dados['descricao'], 'dificuldade': dados['dificuldade'], 'recompensa': dados['recompensa'], 'recompensa_exp': dados['recompensa_exp']})
    return {'catalogo': out}

@app.post('/api/game/new')
def new_game(body: NewGameBody):
    session = game_manager.create_game(body.nome, body.raca, body.vocacao)
    return game_manager.snapshot(session)

@app.get('/api/game/{session_id}')
def get_game(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    return game_manager.snapshot(session)

@app.post('/api/game/{session_id}/explorar')
def explorar(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.explorar(session)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/procurar-bau')
def procurar_bau(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.procurar_bau(session)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/bau/rolar')
def rolar_bau(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.rolar_bau(session)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/combate/acao')
def combate_acao(session_id: str, body: CombatActionBody):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.combate_acao(session, body.acao)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/descansar')
def descansar(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.descansar(session)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/inventario/usar')
def inventario_usar(session_id: str, body: InventarioUsarBody):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    r = game_manager.usar_inventario(session, body.indice)
    if r.get('erro'):
        raise HTTPException(status_code=400, detail=r['erro'])
    return r

@app.post('/api/game/{session_id}/reset')
def reset_game(session_id: str):
    session = game_manager.get(session_id)
    if not session:
        raise HTTPException(status_code=404, detail='Sessão não encontrada.')
    game_manager.delete_session(session_id)
    return {'ok': True, 'mensagem': 'Sessão encerrada. Crie um novo jogo.'}
