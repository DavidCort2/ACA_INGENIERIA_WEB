import asyncio
from types import SimpleNamespace

import httpx
import pytest

from app.core.dependencies import get_current_user
from app.server.main import app


async def send_request(
    method: str,
    path: str,
    *,
    role: str | None,
    body: dict[str, object] | None = None,
) -> httpx.Response:
    if role is not None:
        app.dependency_overrides[get_current_user] = lambda: SimpleNamespace(
            id_usuario=10,
            rol=SimpleNamespace(nombre=role),
        )

    try:
        async with httpx.AsyncClient(
            transport=httpx.ASGITransport(app=app),
            base_url="http://test",
        ) as client:
            headers = {"Authorization": "Bearer test-token"} if role else {}
            return await client.request(
                method,
                path,
                headers=headers,
                json=body,
            )
    finally:
        app.dependency_overrides.pop(get_current_user, None)


def test_equipment_list_requires_login() -> None:
    response = asyncio.run(
        send_request("GET", "/api/v1/equipos", role=None),
    )

    assert response.status_code == 401


@pytest.mark.parametrize(
    ("role", "method", "path", "body"),
    [
        (
            "CONSULTA",
            "POST",
            "/api/v1/equipos",
            {"codigo": "IT-1", "nombre": "Equipo", "id_categoria": 1},
        ),
        ("OPERADOR", "DELETE", "/api/v1/equipos/1", None),
        (
            "OPERADOR",
            "POST",
            "/api/v1/categorias",
            {"nombre": "Nueva categoría"},
        ),
        ("CONSULTA", "GET", "/api/v1/usuarios", None),
    ],
)
def test_role_restrictions_return_forbidden(
    role: str,
    method: str,
    path: str,
    body: dict[str, object] | None,
) -> None:
    response = asyncio.run(
        send_request(method, path, role=role, body=body),
    )

    assert response.status_code == 403


def test_openapi_documents_inventory_endpoints() -> None:
    response = asyncio.run(
        send_request("GET", "/openapi.json", role=None),
    )

    assert response.status_code == 200
    paths = response.json()["paths"]
    assert "/api/v1/auth/login" in paths
    assert "/api/v1/equipos" in paths
    assert "/api/v1/categorias" in paths
    assert "/api/v1/usuarios" in paths
    assert paths["/api/v1/auth/login"]["post"]["summary"] == "Iniciar sesión"
    assert paths["/api/v1/equipos"]["get"]["summary"] == "Listar y buscar equipos"
    assert paths["/api/v1/equipos"]["get"]["security"]
