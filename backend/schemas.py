from __future__ import annotations
from typing import Any, Literal
from pydantic import BaseModel, Field

class NewGameBody(BaseModel):
    nome: str = Field(..., min_length=1, max_length=80)
    raca: str
    vocacao: str

class CombatActionBody(BaseModel):
    acao: Literal['atacar', 'usar_pocao', 'fugir']

class InventarioUsarBody(BaseModel):
    indice: int = Field(..., ge=0)

class GenericOk(BaseModel):
    ok: bool = True
    mensagem: str | None = None

class GameSnapshot(BaseModel):
    session_id: str
    jogador: dict[str, Any]
    estado: Literal['explorando', 'combate', 'bau', 'game_over']
    combate: dict[str, Any] | None = None
    bau: dict[str, Any] | None = None
    logs: list[dict[str, Any]]

class HealthResponse(BaseModel):
    status: str = 'ok'
    service: str = 'eldoria-api'
