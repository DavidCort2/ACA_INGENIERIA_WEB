# Guía de integración del frontend — Laura

## Dirección de la API

En desarrollo local, el backend se ejecuta en `http://127.0.0.1:8000`.

- Swagger: `http://127.0.0.1:8000/docs`
- Especificación OpenAPI: `http://127.0.0.1:8000/openapi.json`
- Estado: `GET /health`

La API tiene prefijo `/api/v1`. Los esquemas y descripciones de cada operación se publican en Swagger; la documentación manual de pruebas está en [back/docs/PRUEBAS_Y_POSTMAN.md](./back/docs/PRUEBAS_Y_POSTMAN.md).

## Atención: CORS

El backend actual **todavía no configura CORS**. Si el frontend corre en otro origen (por ejemplo, Vite en `http://localhost:5173`), el navegador puede bloquear las peticiones aunque Postman funcione. Coordina con el responsable del backend para permitir explícitamente el origen local y el dominio del frontend publicado. No habilites `*` en producción.

## Inicio de sesión y autenticación

1. Envía `POST /api/v1/auth/login` con `Content-Type: application/json`:

   ```json
   {
     "correo": "correo-de-la-cuenta",
     "password": "contraseña"
   }
   ```

2. La respuesta `200` contiene:

   ```json
   {
     "access_token": "eyJ...",
     "token_type": "bearer"
   }
   ```

3. En las siguientes llamadas protegidas incluye:

   ```http
   Authorization: Bearer <access_token>
   ```

4. `GET /api/v1/auth/me` devuelve la cuenta y su rol, nunca `clave_hash`.
5. `POST /api/v1/auth/logout` devuelve `204` e invalida los tokens actuales de esa cuenta. El usuario deberá iniciar sesión otra vez. También se invalidan tokens al desactivar una cuenta.

El token dura los minutos indicados por `ACCESS_TOKEN_EXPIRE_MINUTES` (30 por defecto). No hay endpoint de refresh. Si llega `401`, elimina el token del estado del cliente y vuelve al login. No guardes contraseñas ni tokens en logs; acuerda con el equipo una estrategia de almacenamiento del token antes de producción.

## Endpoints disponibles

Todas las rutas de negocio necesitan sesión válida salvo login. Los IDs se obtienen de las respuestas; no los fijes en el frontend.

| Método | Ruta | Acceso | Resultado |
|---|---|---|---|
| `POST` | `/api/v1/auth/login` | Público | `200` token |
| `POST` | `/api/v1/auth/logout` | Sesión | `204` |
| `GET` | `/api/v1/auth/me` | Sesión | `200` usuario actual |
| `GET` | `/api/v1/roles` | Sesión | `200` roles para formularios |
| `GET` | `/api/v1/equipos?q={texto}` | Todos los roles | `200` lista; `q` es opcional |
| `GET` | `/api/v1/equipos/{id}` | Todos los roles | `200` detalle o `404` |
| `POST` | `/api/v1/equipos` | Operador, Administrador | `201` equipo creado |
| `PATCH` | `/api/v1/equipos/{id}` | Operador, Administrador | `200` equipo actualizado |
| `DELETE` | `/api/v1/equipos/{id}` | Administrador | `204` |
| `GET` | `/api/v1/categorias` | Todos los roles | `200` lista |
| `POST` | `/api/v1/categorias` | Administrador | `201` |
| `PATCH` | `/api/v1/categorias/{id}` | Administrador | `200` |
| `DELETE` | `/api/v1/categorias/{id}` | Administrador | `204`; `409` si tiene equipos |
| `GET` | `/api/v1/usuarios` | Administrador | `200` lista |
| `POST` | `/api/v1/usuarios` | Administrador | `201` |
| `GET` | `/api/v1/usuarios/{id}` | Administrador | `200` o `404` |
| `PATCH` | `/api/v1/usuarios/{id}` | Administrador | `200` |

## Ejemplos de cuerpos

Registrar un equipo (`POST /api/v1/equipos`):

```json
{
  "codigo": "EQ-014",
  "nombre": "Computador portátil",
  "marca": "Ejemplo",
  "serial": "SN-014",
  "ubicacion": "Laboratorio",
  "estado": "DISPONIBLE",
  "id_categoria": 1
}
```

`estado` acepta `DISPONIBLE`, `EN_USO` o `INACTIVO`; por defecto es `DISPONIBLE`. El servidor asigna el usuario autor desde el token: no envíes `id_usuario_registro`. La categoría se debe elegir desde `GET /api/v1/categorias`.

Editar un equipo (`PATCH /api/v1/equipos/{id}`) envía solo campos modificados:

```json
{
  "ubicacion": "Sala 2",
  "estado": "EN_USO"
}
```

Crear usuario (`POST /api/v1/usuarios`, solo Administrador):

```json
{
  "nombre": "Operador",
  "correo": "operador@example.com",
  "password": "contraseña-inicial",
  "id_rol": 2
}
```

Obtén `id_rol` de `GET /api/v1/roles`. La respuesta nunca incluye contraseña ni hash. `PATCH /api/v1/usuarios/{id}` admite `nombre`, `correo`, `id_rol` y `activo`; actualmente no existe ruta para cambiar contraseña.

## Roles y experiencia de usuario

| Rol | Mostrar/permitir |
|---|---|
| `CONSULTA` | Listar y ver detalles de equipos y categorías |
| `OPERADOR` | Lo anterior y crear/editar equipos |
| `ADMINISTRADOR` | Lo anterior, eliminar equipos y administrar categorías/usuarios |

Usa el rol de `/auth/me` para adaptar botones y navegación, pero el backend es quien autoriza. Espera `403` si el usuario intenta una acción sin permiso; no confíes en esconder el botón como control de acceso.

Trata `400` como error de entrada, `401` como sesión inválida, `403` como permiso insuficiente, `404` como recurso inexistente y `409` como duplicado o conflicto de integridad. Mantén los datos del formulario ante validaciones o duplicados para que se puedan corregir.

## Consideraciones para conectar el navegador

- CORS está pendiente de configuración en el backend; no diagnostiques un bloqueo CORS como error de credenciales.
- No codifiques `127.0.0.1` en componentes. Usa una variable de entorno del frontend para la URL base.
- No asumas IDs de roles/categorías; consulta sus endpoints.
- Después de logout o `401`, borra el token del estado de la aplicación.
- Mantén respuestas, estados de carga, listas vacías y errores visibles en la interfaz.
