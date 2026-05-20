<div align="center">

# ⚔️ Eldoria RPG

**Aventura por turnos com dados, raças, vocações e desafios em masmorras.**

Interface web (React) · API (FastAPI) · Modo terminal (Python puro)

<br/>

| Stack | Versão sugerida |
|-------|-----------------|
| Python | 3.10+ |
| Node.js | 18+ |

</div>

---

## 📖 Sobre o jogo

Você cria um herói escolhendo **nome**, **raça** e **vocação**, depois explora o mundo em busca de inimigos e baús. O combate usa **D20** (ataque, fuga, iniciativa) e **D6** (dano). Ao vencer, ganha **XP** e sobe de nível — atributos crescem e inimigos mais perigosos aparecem.

> 💀 Se a vida chegar a zero, é **game over**. Use poções, descanse e fuja quando precisar.

---

## 🗺️ Como o projeto está organizado

```mermaid
flowchart LR
  subgraph cliente["Cliente"]
    WEB["Frontend React\n:5173"]
    TERM["Terminal\nmain.py"]
  end
  subgraph servidor["Servidor"]
    API["FastAPI\n:8000"]
    CORE["Regras do jogo\nentities · sistema · classes"]
  end
  WEB -->|"/api · /media"| API
  TERM --> CORE
  API --> CORE
```

| Pasta | Conteúdo |
|-------|----------|
| `main.py` | Jogo completo no terminal |
| `backend/` | API REST e sessões de jogo |
| `frontend/` | Interface visual (Vite + React) |
| `entities/` | Jogador, inimigos, entidades |
| `sistema/` | Combate, progressão, dados |
| `classes/` · `vocacoes/` | Raças e vocações |
| `desafios/` | Baús e outros desafios |

---

## 🚀 Executar (modo web — recomendado)

São **dois processos**: API + frontend. Deixe os dois rodando ao mesmo tempo.

### 1️⃣ Backend (API)

> ⚠️ **Importante:** execute tudo na **raiz** `eldoriav3\`, **não** dentro de `backend\`.
>
> - `requirements.txt` principal fica na raiz.
> - Na **raiz**: `uvicorn backend.main:app`
> - Dentro de **`backend\`**: `uvicorn main:app` (não use `backend.main` — dá `No module named 'backend'`)

Se estiver em `...\eldoriav3\backend>`, pode subir com `cd ..` **ou** rodar `uvicorn main:app` aí mesmo.

**Opção A — comandos manuais (raiz do projeto):**

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

**Opção B — script (a partir da raiz):**

```powershell
.\scripts\run-api.ps1
```

Confirme que a API respondeu: [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health) → `{"status":"ok"}`

<details>
<summary>🎵 Trilha do menu (opcional)</summary>

Coloque o arquivo `tema-menu.mp3` em `backend/`. O frontend toca essa música no menu via `/media/tema-menu.mp3`. Sem o arquivo, o jogo funciona normalmente — só não haverá áudio.
</details>

### 2️⃣ Frontend

Em **outro terminal**:

```powershell
cd frontend
npm install
npm run dev
```

Abra no navegador: **http://localhost:5173**

O Vite já encaminha `/api` e `/media` para a API na porta `8000`.

---

## 🖥️ Executar (modo terminal)

Apenas Python, sem navegador:

```powershell
python main.py
```

No menu: **1** = Novo jogo · **2** = Sair

---

## 🎮 Como jogar

### Criação do personagem

1. Escolha o **nome** do herói.
2. Escolha uma **raça** (modifica Poder, Defesa, Vida e Esquiva).
3. Escolha uma **vocação** (bônus adicionais na mesma base).
4. Você começa com **2× Poção de Cura** no inventário.

#### Raças disponíveis

| ID | Raça |
|----|------|
| `humano` | Humano |
| `elfo` | Elfo |
| `anao` | Anão |
| `halfling` | Halfling |
| `draconato` | Draconato |
| `meio-elfo` | Meio-Elfo |
| `meio-orc` | Meio-Orc |
| `gnomo` | Gnomo |

#### Vocações disponíveis

| ID | Vocação |
|----|---------|
| `guerreiro` | Guerreiro |
| `arqueiro` | Arqueiro |
| `paladino` | Paladino |
| `ladino` | Ladino |
| `mago` | Mago |
| `barbaro` | Bárbaro |
| `clerigo` | Clérigo |

---

### Ações na exploração

| Ação | Terminal | Web | Efeito |
|------|:--------:|:---:|--------|
| **Explorar** | `1` | Botão *Explorar* | ~80% de chance de combate |
| **Procurar baú** | `2` | Botão *Procurar baú* | ~60% de encontrar um baú |
| **Ver status** | `3` | Card do herói | Poder, defesa, XP, nível… |
| **Inventário** | `4` | Botão *Inventário* | Usar poções fora de combate (web) |
| **Descansar** | `5` | Botão *Descansar* | Recupera **20%** da vida máxima |
| **Sair** | `6` | Encerrar sessão | Volta ao menu / encerra |

---

### Combate (por turnos)

No início, rola-se **iniciativa**: `D20 + Esquiva` (quem tiver mais alto age primeiro).

No **seu turno**:

| Ação | Descrição |
|------|-----------|
| **Atacar** | `D20 + Poder` vs `Defesa do inimigo + 10` |
| **Usar poção** | Cura conforme o tipo (só consome turno se a poção for válida) |
| **Fugir** | `D20 + Esquiva ≥ 15` → escapa sem turno do inimigo; se falhar, o inimigo ataca |

**Regras de ataque**

| Rolagem D20 | Resultado |
|-------------|-----------|
| **20** | Crítico — dano dobrado |
| **1** | Falha crítica — sem dano |
| Outro valor | Acerta se `D20 + Poder ≥ Defesa + 10`; dano = `max(1, Poder + D6 − Defesa)` |

Vitória concede **XP** do inimigo. Derrota encerra a partida.

**Categorias de inimigos** (escala com seu nível):

| Categoria | Exemplos |
|-----------|----------|
| Fraco | Goblin, Lobo, Esqueleto… |
| Médio | Orc, Harpia, Troll… |
| Difícil | Cavaleiro Negro, Necromante |
| BOSS | Dragão Vermelho, Lich Rei |

---

### Baús

Ao encontrar um baú, você tem **3 tentativas**. Em cada uma, role o **D20** e compare com a dificuldade:

| Baú | Meta no D20 | Recompensa | XP |
|-----|-------------|------------|-----|
| Baú Simples | ≥ 5 | Poção Pequena (+5 HP) | 20 |
| Baú Reforçado | ≥ 10 | Poção de Cura (+10 HP) | 50 |
| Baú Élfico | ≥ 15 | Poção Grande (+20 HP) | 100 |

---

### Progressão de nível

- XP para o próximo nível: `100 × 1,4^(nível − 1)` (aproximadamente +40% por nível).
- Ao subir de nível, **Poder, Defesa, Vida máxima e Esquiva** aumentam em **50%** (arredondado para baixo) e a vida é restaurada.
- Nível máximo de segurança: **20**.

---

## 🧪 Testes

Com o ambiente Python ativo, na raiz do projeto:

```powershell
pip install -r requirements.txt
python -m pytest backend/tests -q
```

---

## 🛠️ Comandos úteis

| Objetivo | Comando |
|----------|---------|
| API em produção local | `uvicorn backend.main:app --host 0.0.0.0 --port 8000` |
| Build do frontend | `cd frontend` → `npm run build` |
| Preview do build | `cd frontend` → `npm run preview` |
| Documentação interativa da API | [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) |

---

## ❓ Problemas comuns

| Sintoma | Solução |
|---------|---------|
| `requirements.txt` não encontrado | Você está em `backend\` — use `cd ..` ou `pip install -r backend\requirements.txt` (só instala; o uvicorn ainda precisa da raiz) |
| `No module named 'backend'` | Na pasta `backend\`, use `uvicorn main:app ...` (sem o prefixo `backend.`). Na raiz, use `uvicorn backend.main:app ...` |
| Frontend sem dados | Verifique se a API está em `http://127.0.0.1:8000` |
| `ModuleNotFoundError` (outros) | Execute `uvicorn` e `pytest` na **raiz** do projeto |
| Erro ao criar jogo | Use IDs exatos de raça/vocação (ex.: `humano`, `guerreiro`) |
| Sem música no menu | Adicione `backend/tema-menu.mp3` (opcional) |

---

<div align="center">

**Boa sorte, aventureiro — que seus críticos sejam muitos e seus goblins, poucos.**

*Eldoria RPG*

</div>
