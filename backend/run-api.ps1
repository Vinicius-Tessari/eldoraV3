$BackendDir = $PSScriptRoot
Set-Location $BackendDir

if (-not (Test-Path ".\.venv\Scripts\Activate.ps1")) {
    if (Test-Path "..\.venv\Scripts\Activate.ps1") {
        Write-Host "Usando venv da raiz do projeto..." -ForegroundColor Cyan
        & "..\.venv\Scripts\Activate.ps1"
    } else {
        Write-Host "Criando .venv em backend\ ..." -ForegroundColor Yellow
        python -m venv .venv
        & ".\.venv\Scripts\Activate.ps1"
        pip install -r requirements.txt
    }
} else {
    & ".\.venv\Scripts\Activate.ps1"
}

Write-Host "API: http://127.0.0.1:8000 (pasta backend)" -ForegroundColor Green
Write-Host "Comando: uvicorn main:app (nao use backend.main:app aqui)" -ForegroundColor DarkGray
uvicorn main:app --reload --host 127.0.0.1 --port 8000
