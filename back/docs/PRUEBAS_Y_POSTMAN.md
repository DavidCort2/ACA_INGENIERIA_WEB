# Pruebas de API y uso de Postman

## Pruebas automáticas

Con PostgreSQL iniciado y el entorno virtual instalado, desde `back/`:

```powershell
.\.venv\Scripts\python.exe -m pytest -v
```

Las pruebas cubren hash Argon2id, emisión y rechazo de tokens, validaciones de esquemas y PATCH, códigos HTTP para acceso y permisos, y que OpenAPI publique las rutas esperadas. Las pruebas automatizadas no requieren insertar ni borrar datos de la base.

Para comprobar la conexión y que la migración esté aplicada:

```powershell
docker compose up -d db
.\.venv\Scripts\python.exe -m alembic upgrade head
```

## Abrir Swagger

Inicia la API desde `back/`:

```powershell
.\.venv\Scripts\python.exe -m uvicorn app.server.main:app --reload
```

- Swagger UI: <http://127.0.0.1:8000/docs>
- OpenAPI JSON para importar en Postman: <http://127.0.0.1:8000/openapi.json>
- Salud del servidor: <http://127.0.0.1:8000/health>

En Swagger, pulsa **Authorize** y escribe `Bearer <token>` para probar las rutas protegidas. La API solo acepta Bearer JWT; no usa OAuth2 Password form.

## Importar en Postman

1. Mantén Uvicorn abierto.
2. En Postman elige **Import > Link** y pega `http://127.0.0.1:8000/openapi.json`. También puedes copiar la URL desde Swagger o guardar el JSON e importarlo como archivo.
3. Las rutas quedan organizadas según los tags de la API. Para enviar peticiones, usa la URL base `http://127.0.0.1:8000`.
4. Crea un environment con `base_url` = `http://127.0.0.1:8000` y `token` vacío.
5. Envía primero el login. En **Body > raw > JSON**:

   ```json
   {
     "correo": "el-correo-usado-al-crear-el-admin",
     "password": "la-contraseña-que-introdujiste"
   }
   ```

6. Copia `access_token` de la respuesta y guárdalo en el environment como `token`. Para las demás solicitudes, pestaña **Authorization > Bearer Token**, valor `{{token}}`. También puede configurarse una sola vez en una colección padre.
7. El token vence después del número de minutos configurado en `ACCESS_TOKEN_EXPIRE_MINUTES`. Si recibes `401`, vuelve a iniciar sesión y actualiza `token`.

No escribas contraseñas reales en colecciones compartidas ni las guardes en un environment sincronizado sin protección.

## Secuencia sugerida de pruebas

### 1. Sesión y roles

1. `GET {{base_url}}/health` → `200`.
2. `POST {{base_url}}/api/v1/auth/login` con credenciales correctas → `200`, respuesta con `access_token` y `token_type`.
3. `GET {{base_url}}/api/v1/auth/me` con Bearer token → `200`; confirma que no aparece `clave_hash`.
4. `GET {{base_url}}/api/v1/roles` → `200`; copia el `id_rol` correspondiente al perfil que quieras probar.
5. Sin token, `GET {{base_url}}/api/v1/equipos` → `401`.

### 2. Equipos

Las categorías iniciales se consultan con `GET /api/v1/categorias`. Para crear un equipo como administrador u operador:

```json
{
  "codigo": "EQ-POSTMAN-01",
  "nombre": "Equipo de prueba",
  "marca": "Demo",
  "serial": "SN-POSTMAN-01",
  "ubicacion": "Laboratorio",
  "id_categoria": 1
}
```

1. `POST {{base_url}}/api/v1/equipos` → `201`; si omites `estado`, debe ser `DISPONIBLE`.
2. `GET {{base_url}}/api/v1/equipos?q=postman` → `200`; la búsqueda no distingue mayúsculas.
3. `GET {{base_url}}/api/v1/equipos/{id_equipo}` → `200`.
4. `PATCH {{base_url}}/api/v1/equipos/{id_equipo}` con `{"ubicacion":"Sala 2"}` → `200`.
5. Eliminar → `204` solo como administrador. Como operador debe responder `403`.
6. Repetir el código, ignorando mayúsculas y espacios externos → `409`.

### 3. Categorías

Solo administrador. `POST /api/v1/categorias`:

```json
{
  "nombre": "Accesorios de prueba",
  "descripcion": "Categoría temporal para Postman"
}
```

Modificar con `PATCH /api/v1/categorias/{id_categoria}`. Eliminar una categoría asociada a equipos debe dar `409`; elimina o reclasifica primero los equipos de prueba.

### 4. Usuarios y autorización

Solo administrador. Consulta roles con `GET /api/v1/roles` y crea una cuenta con `POST /api/v1/usuarios`:

```json
{
  "nombre": "Operador de prueba",
  "correo": "operador.prueba@example.com",
  "password": "Cambiar-esta-clave-123",
  "id_rol": 2
}
```

Usa el `id_rol` devuelto por la API; no asumas que los IDs son siempre los mismos. Luego inicia sesión con esa cuenta y comprueba los permisos del operador. Para cambiar correo, nombre, rol o activar/desactivar, usa `PATCH /api/v1/usuarios/{id_usuario}`. Desactivar una cuenta invalida sus tokens.

### 5. Cierre de sesión

Envía `POST {{base_url}}/api/v1/auth/logout` con Bearer token → `204`. Reutilizar ese mismo token para consultar equipos debe dar `401`; vuelve a iniciar sesión para seguir probando.

## Códigos esperados

| Código | Significado |
|---:|---|
| 200 | Consulta o actualización correcta |
| 201 | Recurso creado |
| 204 | Eliminación o logout correctos, sin cuerpo |
| 400 | Cuerpo o parámetros inválidos |
| 401 | Falta token, credenciales incorrectas, cuenta inactiva o sesión vencida/revocada |
| 403 | El rol no permite la acción |
| 404 | Recurso inexistente |
| 409 | Código/correo/nombre duplicado o una relación impide eliminar |
