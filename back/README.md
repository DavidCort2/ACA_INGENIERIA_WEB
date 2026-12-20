# Backend de inventario

API de inventario basada en FastAPI, PostgreSQL, SQLAlchemy y Alembic. El esquema conserva las cuatro entidades del SQL entregado; `usuarios.session_version` permite invalidar inmediatamente los tokens al cerrar sesión. Se usa `pg8000`, un driver PostgreSQL escrito en Python.

## Requisitos

- Python 3.11 o posterior
- Docker Desktop con Docker Compose

## Preparación local

Desde esta carpeta:

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Edite `.env` y establezca un `POSTGRES_PASSWORD` y un `JWT_SECRET_KEY` aleatorios. La clave JWT debe tener al menos 32 caracteres. No comparta ni suba `.env` al repositorio.

Inicie PostgreSQL y aplique la migración inicial:

```powershell
docker compose up -d db
alembic upgrade head
```

La migración crea las tablas, los tres roles y las cinco categorías iniciales. No crea cuentas ni contraseñas predeterminadas. Cree el primer administrador de forma interactiva:

```powershell
python -m app.server.cli create-admin
```

El comando solicita la contraseña sin mostrarla y almacena únicamente su hash Argon2id.

Inicie la API:

```powershell
uvicorn app.server.main:app --reload
```

Documentación interactiva: <http://127.0.0.1:8000/docs>

## API y Swagger

Todas las rutas de negocio requieren autenticación Bearer, excepto el estado de salud y la documentación pública. El login recibe JSON con `correo` y `password`.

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
