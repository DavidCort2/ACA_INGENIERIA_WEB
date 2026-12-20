"""Create inventory and access tables.

Revision ID: 0001_initial_schema
Revises:
"""
from alembic import op
import sqlalchemy as sa

revision = "0001_initial_schema"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "roles",
        sa.Column("id_rol", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("nombre", sa.String(length=30), nullable=False),
        sa.CheckConstraint(
            "nombre IN ('ADMINISTRADOR', 'OPERADOR', 'CONSULTA')",
            name="rol_valido",
        ),
        sa.PrimaryKeyConstraint("id_rol", name="pk_roles"),
        sa.UniqueConstraint("nombre", name="uq_roles_nombre"),
    )
    op.create_table(
        "usuarios",
        sa.Column("id_usuario", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("nombre", sa.String(length=100), nullable=False),
        sa.Column("correo", sa.String(length=254), nullable=False),
        sa.Column("clave_hash", sa.Text(), nullable=False),
        sa.Column("activo", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("id_rol", sa.Integer(), nullable=False),
        sa.Column(
            "session_version",
            sa.Integer(),
            server_default=sa.text("0"),
            nullable=False,
        ),
        sa.CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        sa.CheckConstraint(
            "correo ~ '^[^[:space:]@]+@[^[:space:]@]+$'",
            name="correo_valido",
        ),
        sa.CheckConstraint("btrim(clave_hash) <> ''", name="hash_no_vacio"),
        sa.ForeignKeyConstraint(
            ["id_rol"],
            ["roles.id_rol"],
            name="fk_usuarios_id_rol_roles",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id_usuario", name="pk_usuarios"),
    )
    op.create_index(
        "usuarios_correo_unico",
        "usuarios",
        [sa.text("lower(correo)")],
        unique=True,
    )
    op.create_table(
        "categorias",
        sa.Column("id_categoria", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("nombre", sa.String(length=50), nullable=False),
        sa.Column("descripcion", sa.String(length=150), nullable=True),
        sa.CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        sa.PrimaryKeyConstraint("id_categoria", name="pk_categorias"),
    )
    op.create_index(
        "categorias_nombre_unico",
        "categorias",
        [sa.text("lower(btrim(nombre))")],
        unique=True,
    )
    op.create_table(
        "equipos",
        sa.Column("id_equipo", sa.Integer(), autoincrement=True, nullable=False),
        sa.Column("codigo", sa.String(length=20), nullable=False),
        sa.Column("nombre", sa.String(length=100), nullable=False),
        sa.Column("marca", sa.String(length=50), nullable=True),
        sa.Column("serial", sa.String(length=100), nullable=True),
        sa.Column("ubicacion", sa.String(length=100), nullable=True),
        sa.Column(
            "estado",
            sa.String(length=20),
            server_default=sa.text("'DISPONIBLE'"),
            nullable=False,
        ),
        sa.Column("id_categoria", sa.Integer(), nullable=False),
        sa.Column("id_usuario_registro", sa.Integer(), nullable=False),
        sa.CheckConstraint("btrim(codigo) <> ''", name="codigo_no_vacio"),
        sa.CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        sa.CheckConstraint(
            "estado IN ('DISPONIBLE', 'EN_USO', 'INACTIVO')",
            name="estado_valido",
        ),
        sa.ForeignKeyConstraint(
            ["id_categoria"],
            ["categorias.id_categoria"],
            name="fk_equipos_id_categoria_categorias",
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["id_usuario_registro"],
            ["usuarios.id_usuario"],
            name="fk_equipos_id_usuario_registro_usuarios",
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id_equipo", name="pk_equipos"),
    )
    op.create_index(
        "equipos_codigo_unico",
        "equipos",
        [sa.text("lower(btrim(codigo))")],
        unique=True,
    )
    op.create_index("equipos_categoria_idx", "equipos", ["id_categoria"])
    op.create_index("equipos_autor_idx", "equipos", ["id_usuario_registro"])

    op.bulk_insert(
        sa.table("roles", sa.column("nombre", sa.String())),
        [
            {"nombre": "ADMINISTRADOR"},
            {"nombre": "OPERADOR"},
            {"nombre": "CONSULTA"},
        ],
    )
    op.bulk_insert(
        sa.table(
            "categorias",
            sa.column("nombre", sa.String()),
            sa.column("descripcion", sa.String()),
        ),
        [
            {"nombre": "Computadores", "descripcion": "Equipos portátiles y de escritorio"},
            {"nombre": "Monitores", "descripcion": "Pantallas externas"},
            {"nombre": "Impresoras", "descripcion": "Impresoras y equipos multifuncionales"},
            {"nombre": "Redes", "descripcion": "Enrutadores, conmutadores y puntos de acceso"},
            {"nombre": "Periféricos", "descripcion": "Teclados, ratones y otros accesorios"},
        ],
    )


def downgrade() -> None:
    op.drop_index("equipos_autor_idx", table_name="equipos")
    op.drop_index("equipos_categoria_idx", table_name="equipos")
    op.drop_index("equipos_codigo_unico", table_name="equipos")
    op.drop_table("equipos")
    op.drop_index("categorias_nombre_unico", table_name="categorias")
    op.drop_table("categorias")
    op.drop_index("usuarios_correo_unico", table_name="usuarios")
    op.drop_table("usuarios")
    op.drop_table("roles")
