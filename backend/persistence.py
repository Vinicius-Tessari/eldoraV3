from __future__ import annotations
from typing import Protocol

class GameSessionRepository(Protocol):

    def save(self, session_id: str, payload: dict) -> None:
        ...

    def load(self, session_id: str) -> dict | None:
        ...

    def delete(self, session_id: str) -> None:
        ...
