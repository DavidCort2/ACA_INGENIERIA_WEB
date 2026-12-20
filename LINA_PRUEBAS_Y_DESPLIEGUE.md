# Pruebas y despliegue — Lina

## Estado del proyecto

- Backend: FastAPI, en `back/`; PostgreSQL 16 local con Docker Compose; migraciones Alembic.
- Documentación HTTP en Swagger/OpenAPI: `/docs` y `/openapi.json`.
- No hay todavía pipeline CI/CD, imagen de API, configuración AWS, hosting frontend ni dominio configurados. Define esos pasos con el equipo antes de planificar un despliegue productivo.
- Comandos y guía de Postman: [back/docs/PRUEBAS_Y_POSTMAN.md](./back/docs/PRUEBAS_Y_POSTMAN.md).

## Preparación local en Windows/PowerShell

Desde la raíz del repositorio:

```powershell
cd C:\proyectos\ACA_INGENIERIA_WEB\back
```

Si `.venv` aún no existe y Python 3.12 está instalado:

```powershell
py -3.12 -m venv .venv
```

Instala dependencias:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
```

Revisa `.env` local y cambia contraseñas/clave JWT de ejemplo antes de usarlo fuera de pruebas locales. No lo compartas ni lo agregues a Git.

Inicia la base y aplica migraciones:

```powershell
docker compose up -d db
.\.venv\Scripts\python.exe -m alembic upgrade head
```

La primera vez, crea el administrador interactivamente:

```powershell
.\.venv\Scripts\python.exe -m app.server.cli create-admin
```

No vuelvas a ejecutarlo si ya existe esa cuenta. Arranca la API en otra terminal y deja esa ventana abierta:

```powershell
cd C:\proyectos\ACA_INGENIERIA_WEB\back
.\.venv\Scripts\python.exe -m uvicorn app.server.main:app --reload
```

Verifica `http://127.0.0.1:8000/health`, Swagger en `/docs` y OpenAPI en `/openapi.json`.

## Suite automatizada

Desde `back/`:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

La suite automatizada cubre actualmente:

- hash/verificación Argon2id y validación de tokens JWT;
- validación de cuerpos y campos `PATCH`;
- respuestas de autenticación y permisos de roles;
- existencia y descripción de rutas en OpenAPI/Swagger.

Las pruebas unitarias/API actuales no preparan una base aislada ni comprueban persistencia de CRUD de punta a punta. Para ese flujo, usa el plan manual de Postman abajo y documenta cualquier regresión con una prueba automatizada antes de liberar.

## Pruebas manuales en Postman

1. Importa `http://127.0.0.1:8000/openapi.json` en Postman.
2. Crea environment con `base_url` (`http://127.0.0.1:8000`) y `token`.
3. Login: `POST {{base_url}}/api/v1/auth/login` con JSON `{"correo":"...","password":"..."}`.
4. Guarda `access_token` como `token` y establece Bearer Token `{{token}}` para peticiones protegidas.
5. Prueba `/auth/me`, listado y búsqueda por código/nombre, detalle, alta, edición y baja de equipos.
6. Prueba categorías: duplicado y borrado con equipos asociados deben dar `409`.
7. Prueba roles: Consulta no puede escribir (`403`); Operador puede crear/editar equipos pero no eliminarlos (`403`); Administrador puede administrar.
8. Prueba usuarios: alta, lectura, cambio de rol y desactivación; verifica que no se exponga `clave_hash` y que no se pueda desactivar al último administrador.
9. Logout (`POST /api/v1/auth/logout`) debe devolver `204`; usar de nuevo el token debe dar `401`.

Los códigos más importantes son `200`, `201`, `204`, `400`, `401`, `403`, `404` y `409`. Ejemplos completos de cuerpos y orden de prueba en [la guía Postman](./back/docs/PRUEBAS_Y_POSTMAN.md).

Después de pruebas con datos temporales, elimina equipos/categorías de prueba de forma controlada. Nunca limpies una base compartida o productiva como parte de una prueba.

## Criterios previos a una liberación

1. Suite automática completa aprobada en una versión de Python acordada (se probó con Python 3.12).
2. Migración revisada y aplicada a una base de pruebas restaurable.
3. Pruebas Postman de login, permisos, CRUD, duplicados, categorías relacionadas, desactivación y logout.
4. Confirmar CORS: el backend actual no lo configura; añadir únicamente los orígenes frontend autorizados antes de probar desde navegador o producción.
5. Confirmar que no se versionan `.env`, contraseñas, JWT, tokens ni datos reales.
6. Smoke test del frontend y API usando la URL del ambiente de pruebas.

## Despliegue: decisiones que faltan

El proyecto aún no define dónde se desplegará FastAPI ni frontend. David y el equipo deben confirmar AWS, región, RDS PostgreSQL, red privada y secretos antes de automatizar el despliegue.

Al diseñar el pipeline, separar al menos:

1. **Build/validación:** instalar dependencias, ejecutar `pytest`, construir artefacto/imagen y escanear configuración/secretos.
2. **Migración:** ejecutar Alembic una sola vez con credenciales del ambiente antes de cambiar tráfico.
3. **Release:** desplegar la API y frontend al ambiente aprobado; configurar URL de API y CORS sin exponer secretos.
4. **Verificación:** health check, login controlado y lectura básica; observar logs/errores.
5. **Rollback:** revertir artefacto/configuración de aplicación según procedimiento. No revertir migraciones destructivas automáticamente; preparar backup y estrategia de compatibilidad hacia atrás.

No publiques `.env`, claves de AWS o credenciales de DB en GitHub Actions, Postman compartido, imágenes ni artefactos. Usa el gestor de secretos aprobado por el equipo.
