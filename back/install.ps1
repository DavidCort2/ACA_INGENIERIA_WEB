$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$python = Join-Path $PSScriptRoot ".venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    py -3 -m venv .venv
    if ($LASTEXITCODE -ne 0) { throw "No se pudo crear el entorno virtual de Python." }
}

if (-not (Test-Path ".env")) {
    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $databasePassword = ([BitConverter]::ToString($bytes) -replace "-", "").ToLowerInvariant()

    $bytes = New-Object byte[] 32
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
    $jwtSecret = ([BitConverter]::ToString($bytes) -replace "-", "").ToLowerInvariant()

    $environment = Get-Content ".env.example" -Raw
    $environment = $environment.Replace("change-me-for-local-development", $databasePassword)
    $environment = $environment.Replace("replace-with-at-least-32-random-characters", $jwtSecret)
    [System.IO.File]::WriteAllText((Join-Path $PSScriptRoot ".env"), $environment)
}

& $python -m pip install -r requirements.txt
if ($LASTEXITCODE -ne 0) { throw "No se pudieron instalar las dependencias del backend." }

$databaseCheck = "from app.core.database import engine; connection = engine.connect(); connection.close()"
& $python -c $databaseCheck 2>$null
if ($LASTEXITCODE -ne 0) {
    docker compose up -d db
    if ($LASTEXITCODE -ne 0) { throw "No se pudo iniciar PostgreSQL con Docker Compose." }

    $databaseReady = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        & $python -c $databaseCheck 2>$null
        if ($LASTEXITCODE -eq 0) {
            $databaseReady = $true
            break
        }
        Start-Sleep -Seconds 2
    }
    if (-not $databaseReady) { throw "PostgreSQL no estuvo disponible después de iniciar Docker." }
}

& $python -m alembic upgrade head
if ($LASTEXITCODE -ne 0) { throw "No se pudieron aplicar las migraciones de la base de datos." }

& $python -m app.server.cli create-admin
if ($LASTEXITCODE -ne 0) { throw "No se pudo crear el administrador. Revisa el correo o vuelve a ejecutar el instalador." }

& $python -m uvicorn app.server.main:app --reload
if ($LASTEXITCODE -ne 0) { throw "El servidor de la API terminó con un error." }
