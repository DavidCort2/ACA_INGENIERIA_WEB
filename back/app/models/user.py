from sqlalchemy import (
    Boolean,
    CheckConstraint,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class User(Base):
    __tablename__ = "usuarios"
    __table_args__ = (
        CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        CheckConstraint(
            "correo ~ '^[^[:space:]@]+@[^[:space:]@]+$'",
            name="correo_valido",
        ),
        CheckConstraint("btrim(clave_hash) <> ''", name="hash_no_vacio"),
        Index("usuarios_correo_unico", text("lower(correo)"), unique=True),
    )

    id_usuario: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(100), nullable=False)
    correo: Mapped[str] = mapped_column(String(254), nullable=False)
    clave_hash: Mapped[str] = mapped_column(Text, nullable=False)
    activo: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        server_default=text("true"),
    )
    id_rol: Mapped[int] = mapped_column(
        ForeignKey("roles.id_rol", ondelete="RESTRICT"),
        nullable=False,
    )
    session_version: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        server_default=text("0"),
    )

    rol: Mapped["Role"] = relationship(back_populates="usuarios")
    equipos_registrados: Mapped[list["Equipment"]] = relationship(
        back_populates="usuario_registro",
        passive_deletes="all",
    )
