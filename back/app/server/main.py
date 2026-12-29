from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.router import api_router
from app.core.config import get_settings
from app.core.exceptions import (
    AppException,
    app_exception_handler,
    request_validation_exception_handler,
)
from fastapi.exceptions import RequestValidationError

settings = get_settings()

app = FastAPI(
    title=settings.app_name,
    version="1.0.0",
    description=(
        "API REST del inventario tecnológico. Las operaciones protegidas "
        "requieren un JWT Bearer obtenido en `POST /api/v1/auth/login`. "
        "Consulta puede leer; Operador también puede crear y editar equipos; "
        "Administrador puede eliminar equipos y administrar categorías y usuarios. "
        "Los errores de negocio se responden como 400, 401, 403, 404 o 409."
    ),
    openapi_tags=[
        {"name": "Autenticación", "description": "Inicio, consulta e invalidación de sesión."},
        {"name": "Equipos", "description": "Búsqueda y CRUD de equipos tecnológicos."},
        {"name": "Categorías", "description": "Consulta de categorías y administración por Administrador."},
        {"name": "Roles", "description": "Perfiles disponibles para asignar a usuarios."},
        {"name": "Usuarios", "description": "Administración de cuentas exclusiva de Administrador."},
        {"name": "Estado", "description": "Comprobación de disponibilidad del servicio."},
    ],
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_exception_handler(AppException, app_exception_handler)
app.add_exception_handler(
    RequestValidationError,
    request_validation_exception_handler,
)
app.include_router(api_router, prefix="/api/v1")


@app.get("/health", tags=["Estado"])
def health() -> dict[str, str]:
    return {"status": "ok"}
