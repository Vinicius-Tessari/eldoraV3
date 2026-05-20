# API Eldoria

## Você está em `backend\`?

Use **`main:app`**, não `backend.main:app`:

```powershell
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Ou execute:

```powershell
.\run-api.ps1
```

| Onde você está | Comando uvicorn |
|----------------|-----------------|
| `eldoriav3\` (raiz) | `uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000` |
| `eldoriav3\backend\` | `uvicorn main:app --reload --host 127.0.0.1 --port 8000` |

`backend.main:app` na pasta `backend\` gera: **`ModuleNotFoundError: No module named 'backend'`**.

## Dependências

```powershell
pip install -r requirements.txt
```

(arquivo local aponta para `../requirements.txt`)

## Preferível: raiz do projeto

```powershell
cd ..
pip install -r requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Atalho na raiz: `..\scripts\run-api.ps1`
