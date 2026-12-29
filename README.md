# ACA_INGENIERIA_WEB

## Desarrollo local

### Backend (primera vez)

Requisitos: Python 3.11 o posterior, Docker Desktop y Docker Compose. Desde la raíz del repositorio, abre una terminal de PowerShell:

```powershell
.\back\install.ps1
```

El instalador crea el entorno virtual, instala las dependencias, genera `back\.env` con secretos locales si no existe, inicia PostgreSQL (o usa uno local disponible), aplica las migraciones y solicita nombre, correo y contraseña del administrador. La contraseña se escribe dos veces sin mostrarse. Al terminar, arranca la API en `http://127.0.0.1:8000` y deja esa terminal abierta.

### Backend (siguientes veces)

Abre otra terminal en la raíz y ejecuta:

```powershell
Set-Location .\back
docker compose up -d db
.\.venv\Scripts\python.exe -m uvicorn app.server.main:app --reload
```

Si usas un PostgreSQL local en vez de Docker, omite `docker compose up -d db`.

### Frontend

En otra terminal, desde la raíz:

```powershell
if (-not (Test-Path .env.local)) { Copy-Item .env.local.example .env.local }
npm install
npm run dev
```

`.env.local` ya está creado en este entorno y apunta a `http://127.0.0.1:8000/api/v1`. Para otra dirección del backend, cambia `NEXT_PUBLIC_API_URL` en ese archivo y reinicia Next.js. El archivo local no se sube a Git; `.env.local.example` sí se comparte.

Abre <http://localhost:3000> e inicia sesión con el correo y contraseña que registraste en el instalador. La documentación interactiva de la API está en <http://127.0.0.1:8000/docs>.