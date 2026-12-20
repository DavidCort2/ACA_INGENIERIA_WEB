from sqlalchemy import CheckConstraint, Index, Integer, String, text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Category(Base):
    __tablename__ = "categorias"
    __table_args__ = (
        CheckConstraint("btrim(nombre) <> ''", name="nombre_no_vacio"),
        Index(
            "categorias_nombre_unico",
            text("lower(btrim(nombre))"),
            unique=True,
        ),
    )

    id_categoria: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(50), nullable=False)
    descripcion: Mapped[str | None] = mapped_column(String(150))

    equipos: Mapped[list["Equipment"]] = relationship(
        back_populates="categoria",
        passive_deletes="all",
    )
