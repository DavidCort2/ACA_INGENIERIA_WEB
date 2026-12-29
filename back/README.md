# Backend de inventario

API de inventario basada en FastAPI, PostgreSQL, SQLAlchemy y Alembic. El esquema conserva las cuatro entidades del SQL entregado; `usuarios.session_version` permite invalidar inmediatamente los tokens al cerrar sesión. Se usa `pg8000`, un driver PostgreSQL escrito en Python.

## Requisitos

- Python 3.11 o posterior
- Docker Desktop con Docker Compose

## Instalación local en Windows

Desde la raíz del repositorio:

```powershell
.\back\install.ps1
```

El instalador configura el entorno, genera `.env` local con secretos aleatorios si no existe, usa PostgreSQL local o inicia Docker cuando hace falta, aplica las migraciones, solicita nombre/correo/contraseña para crear un administrador y arranca la API. La contraseña se solicita dos veces sin mostrarse y se guarda únicamente su hash Argon2id. No se incluyen cuentas ni contraseñas predeterminadas.

Para iniciar la API después de la instalación, desde `back` ejecuta:

```powershell
docker compose up -d db
.\.venv\Scripts\python.exe -m uvicorn app.server.main:app --reload
```

Si usas PostgreSQL local, omite el comando de Docker. En el frontend, configura la URL completa de la API (`http://127.0.0.1:8000/api/v1`) en el `NEXT_PUBLIC_API_URL` de `.env.local`; hay una plantilla en `.env.local.example`.

Documentación interactiva: <http://127.0.0.1:8000/docs>

## API y Swagger

Todas las rutas de negocio requieren autenticación Bearer, excepto el estado de salud y la documentación pública. El login recibe JSON con `correo` y `password`.
El frontend local corre en `http://localhost:3000`; las dos variantes locales de esa URL están permitidas por CORS.

- Swagger UI: <http://127.0.0.1:8000/docs>
- OpenAPI para importar en Postman: <http://127.0.0.1:8000/openapi.json>
- Instrucciones de pruebas en [docs/PRUEBAS_Y_POSTMAN.md](./docs/PRUEBAS_Y_POSTMAN.md)
- Capas y decisiones de arquitectura en [docs/ARQUITECTURA.md](./docs/ARQUITECTURA.md)

- `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- `GET /api/v1/equipos?q=texto`, `GET /api/v1/equipos/{id}`
- `POST /api/v1/equipos`, `PATCH /api/v1/equipos/{id}`, `DELETE /api/v1/equipos/{id}`
- `GET /api/v1/categorias`, `POST /api/v1/categorias`, `PATCH /api/v1/categorias/{id}`, `DELETE /api/v1/categorias/{id}`
- `GET /api/v1/roles`
- `GET /api/v1/usuarios`, `POST /api/v1/usuarios`, `GET /api/v1/usuarios/{id}`, `PATCH /api/v1/usuarios/{id}`

Consulta puede leer equipos y categorías. Operador puede leer y modificar equipos. Administrador puede además eliminar equipos y administrar categorías y usuarios. La baja de cuentas es lógica; no se borran usuarios.

## Migraciones y pruebas

```powershell
.\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "descripcion"
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe -m pytest -v
```

La API devuelve `400` para validaciones, `401` para sesiones inválidas, `403` para permisos insuficientes, `404` para recursos inexistentes y `409` para conflictos de unicidad o integridad.
