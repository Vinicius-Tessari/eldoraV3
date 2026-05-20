$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root
Write-Host "Diretorio: $Root" -ForegroundColor Cyan
if (-not (Test-Path ".\.venv\Scripts\Activate.ps1")) {
    Write-Host "Criando venv na raiz do projeto..." -ForegroundColor Yellow
    python -m venv .venv
}
& ".\.venv\Scripts\Activate.ps1"
pip install -r requirements.txt
Write-Host "Iniciando API em http://127.0.0.1:8000 ..." -ForegroundColor Green
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
