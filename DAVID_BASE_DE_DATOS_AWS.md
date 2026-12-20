# Base de datos y AWS — David

## Estado actual y alcance

- El esquema de inventario actual se administra con PostgreSQL 16, SQLAlchemy y Alembic.
- `back/docker-compose.yml` levanta **solo PostgreSQL local**; no despliega la API ni ningún recurso de AWS.
- La migración inicial es `back/migrations/versions/0001_initial_schema.py`. Esa migración y los modelos de `back/app/models/` son la fuente de verdad para el backend.
- La base tiene las tablas `roles`, `usuarios`, `categorias` y `equipos`; `usuarios.session_version` se agregó para revocar JWT al cerrar sesión o desactivar cuentas.
- Aún no están definidos ni creados cuenta AWS, región, ambiente, VPC, instancia RDS, ni método de despliegue. Esta guía propone una dirección; no afirma que exista infraestructura.

## Propuesta para acordar

Para un backend desplegado en AWS, usar **Amazon RDS for PostgreSQL 16** como servicio administrado suele ser más adecuado que mantener PostgreSQL en un contenedor de aplicación. Antes de aprovisionar, confirmar con el equipo:

1. Cuenta/organización AWS y región.
2. Ambientes necesarios (mínimo pruebas y producción) y quién paga/autoriza recursos.
3. Motor/versión y clase de RDS compatibles con PostgreSQL 16.
4. Dónde correrá FastAPI (por ejemplo ECS/Fargate, App Runner u otra opción que decida el equipo).
5. Dominio, TLS, método de secretos y responsables de operación.

No crees recursos ni costos de AWS sin aprobación del responsable del proyecto.

## Esquema y reglas de integridad

| Tabla | Propósito y reglas |
|---|---|
| `roles` | Roles fijos `ADMINISTRADOR`, `OPERADOR`, `CONSULTA`. La migración los inserta. |
| `usuarios` | Correo único sin distinguir mayúsculas; hash Argon2id; estado `activo`; FK a rol. No borrar: equipos guardan su autor. |
| `categorias` | Nombre único sin distinguir mayúsculas ni espacios extremos; no eliminar si hay equipos relacionados. |
| `equipos` | Código único sin distinguir mayúsculas ni espacios extremos; estados `DISPONIBLE`, `EN_USO`, `INACTIVO`; FK obligatoria a categoría y usuario autor. |

La migración inserta tres roles y cinco categorías. No inserta usuarios ni contraseña predeterminada. El primer administrador se crea con `python -m app.server.cli create-admin` en un entorno conectado a la base correcta.

Las claves externas usan `RESTRICT`: no se eliminan roles/usuarios/categorías que tengan relaciones protegidas. La cuenta se desactiva conservando sus registros.

## Migraciones

Desde PowerShell, en `back/`:

```powershell
.\.venv\Scripts\python.exe -m alembic current
.\.venv\Scripts\python.exe -m alembic history
.\.venv\Scripts\python.exe -m alembic upgrade head
```

Para añadir cambios al esquema:

```powershell
.\.venv\Scripts\python.exe -m alembic revision --autogenerate -m "descripcion"
```

Revisa y prueba cada migración generada antes de desplegar. Ejecuta las migraciones **una vez por release** como paso de operación/CI, no simultáneamente al arrancar cada réplica del backend.

Antes de conectar una base no vacía, inspecciona el esquema y crea un respaldo. No ejecutes la migración inicial sobre tablas creadas manualmente por el SQL anterior: puede fallar por objetos duplicados. Para una base existente se necesita un plan de baseline/validación acordado, no marcarla como actual sin comprobar estructura y datos.

## Variables de conexión

La aplicación lee estas variables de `back/.env` local o del entorno del proceso:

- `DATABASE_URL`
- `JWT_SECRET_KEY` (mínimo 32 caracteres aleatorios)
- `ACCESS_TOKEN_EXPIRE_MINUTES`

La forma de la URL usada por el driver es:

```text
postgresql+pg8000://USUARIO:CONTRASEÑA@HOST:5432/NOMBRE_DB
```

Los caracteres especiales de usuario/contraseña deben codificarse para URL o construirse con un gestor de secretos. No pegues credenciales AWS, contraseñas ni URLs reales en este documento, en Git, tickets públicos o logs.

## Controles mínimos recomendados en AWS

- RDS en subredes privadas y sin acceso público.
- Security Group de RDS que admita `5432` solo desde el Security Group de la aplicación o una vía administrativa aprobada.
- Cifrado en reposo, backups automáticos con retención aprobada y prueba periódica de restauración.
- Credenciales de base y `JWT_SECRET_KEY` en AWS Secrets Manager/Parameter Store según lo que acuerde el equipo; nunca en la imagen, código, frontend o repositorio.
- DNS privado entre aplicación y RDS; conexión cifrada en tránsito de acuerdo con la configuración del driver/RDS.
- Separación de bases/secretos por ambiente, monitoreo de conexiones y política de rotación.
- Definir explícitamente acceso administrativo, migraciones, recuperación, ventanas de mantenimiento y eliminación protegida antes de producción.

La política de red, TLS y el mecanismo de secretos deben verificarse en el ambiente real; Compose local no valida esos controles.

## Coordinación

- Entregar a Laura solo la URL base pública del backend y el contrato OpenAPI; nunca `DATABASE_URL`.
- Entregar a Lina el resultado de migración, ambiente y procedimiento aprobado de backup/restore.
- La aplicación web nunca debe conectarse directamente a PostgreSQL: solo llama a la API FastAPI.
