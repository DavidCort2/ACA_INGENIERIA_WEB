import asyncio

import httpx

from app.server.main import app


def test_invalid_login_returns_400_without_echoing_password() -> None:
    password = "must-not-appear-in-response"

    async def send_invalid_login() -> httpx.Response:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport,
            base_url="http://test",
        ) as client:
            return await client.post(
                "/api/v1/auth/login",
                json={"correo": "not-an-email", "password": password},
            )

    response = asyncio.run(send_invalid_login())

    assert response.status_code == 400
    assert password not in response.text
    assert "input" not in response.text
