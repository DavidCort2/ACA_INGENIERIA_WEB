# Arquitectura del backend

## Decisión sobre la documentación

La referencia principal se mantiene en documentación general (`README.md` y esta guía) para evitar duplicar instrucciones que se vuelven inconsistentes. Swagger/OpenAPI documenta automáticamente los contratos HTTP. Las pruebas y su flujo manual están en [PRUEBAS_Y_POSTMAN.md](./PRUEBAS_Y_POSTMAN.md).

En cada módulo se deben agregar docstrings breves solo cuando una regla o decisión no sea evidente. No hace falta un README dentro de cada carpeta ni repetir allí la misma descripción de capas.

## Capas y responsabilidades

```text
app/
  api/v1/       Ensambla los routers versionados.
  controllers/  Define rutas HTTP, parámetros, estados y respuestas.
  schemas/      Valida entradas y limita los campos que se exponen.
  services/     Aplica reglas de negocio, permisos indirectos e integridad.
  repositories/ Encapsula consultas SQLAlchemy.
  models/       Define tablas, relaciones y restricciones.
  core/         Configuración, base de datos, seguridad, dependencias y errores.
  server/       Aplicación ASGI y comandos administrativos.
migrations/     Versiones de esquema administradas por Alembic.
tests/          Pruebas automáticas de seguridad, validación y autorización.
```

## Flujo de una petición

1. FastAPI valida ruta, query y cuerpo usando los esquemas Pydantic.
2. Las dependencias verifican el token Bearer, la cuenta activa y el rol.
3. El controlador delega la operación al servicio.
4. El servicio aplica las reglas y usa repositorios/modelos para acceder a PostgreSQL.
5. El esquema de respuesta evita exponer `clave_hash` y otros datos internos.

La base de datos mantiene las cuatro entidades del SQL funcional: `roles`, `usuarios`, `categorias` y `equipos`. `usuarios.session_version` se usa para revocar los JWT de una cuenta en logout o desactivación; es un campo técnico adicional al SQL recibido.

## Permisos

| Acción | CONSULTA | OPERADOR | ADMINISTRADOR |
|---|---:|---:|---:|
| Consultar equipos y categorías | Sí | Sí | Sí |
| Crear y editar equipos | No | Sí | Sí |
| Eliminar equipos | No | No | Sí |
| Administrar categorías y usuarios | No | No | Sí |

Los usuarios se desactivan en vez de borrarse para conservar la autoría de los equipos. El último administrador activo no puede desactivarse ni cambiar de rol.

## Decisiones de seguridad

- Hash de contraseñas Argon2id.
- JWT firmado y revocable mediante `session_version`.
- Contraseñas y hashes excluidos de las respuestas.
- `.env` local ignorado por Git; compartir únicamente `.env.example`.
- No se crea una cuenta con contraseña predeterminada. El primer administrador se crea con `python -m app.server.cli create-admin`.
