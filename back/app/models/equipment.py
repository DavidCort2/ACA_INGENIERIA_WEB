from sqlalchemy import (
    CheckConstraint,
    ForeignKey,
    Index,
    Integer,
    String,
    text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Equipment(Base):
    __tablename__ = "equipos"
    __table_args__ = (
        CheckConstraint("btrim(codigo) <> ''", name="codigo_no_vacio"),
        CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        CheckConstraint(
            "estado IN ('DISPONIBLE', 'EN_USO', 'INACTIVO')",
            name="estado_valido",
        ),
        Index(
            "equipos_codigo_unico",
            text("lower(btrim(codigo))"),
            unique=True,
        ),
        Index("equipos_categoria_idx", "id_categoria"),
        Index("equipos_autor_idx", "id_usuario_registro"),
    )

    id_equipo: Mapped[int] = mapped_column(Integer, primary_key=True)
    codigo: Mapped[str] = mapped_column(String(20), nullable=False)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    marca: Mapped[str | None] = mapped_column(String(50))
    serial: Mapped[str | None] = mapped_column(String(100))
    ubicacion: Mapped[str | None] = mapped_column(String(100))
    estado: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="DISPONIBLE",
        server_default=text("'DISPONIBLE'"),
    )
    id_categoria: Mapped[int] = mapped_column(
        ForeignKey("categorias.id_categoria", ondelete="RESTRICT"),
        nullable=False,
    )
    id_usuario_registro: Mapped[int] = mapped_column(
        ForeignKey("usuarios.id_usuario", ondelete="RESTRICT"),
        nullable=False,
    )

    categoria: Mapped["Category"] = relationship(back_populates="equipos")
    usuario_registro: Mapped["User"] = relationship(
        back_populates="equipos_registrados"
    )
