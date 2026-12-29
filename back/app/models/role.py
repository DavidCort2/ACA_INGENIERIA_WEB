from sqlalchemy import CheckConstraint, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base


class Role(Base):
    __tablename__ = "roles"
    __table_args__ = (
        CheckConstraint(
            "nombre IN ('ADMINISTRADOR', 'OPERADOR', 'CONSULTA')",
            name="rol_valido",
        ),
    )

    id_rol: Mapped[int] = mapped_column(Integer, primary_key=True)
    nombre: Mapped[str] = mapped_column(String(30), unique=True, nullable=False)
    usuarios: Mapped[list["User"]] = relationship(
        back_populates="rol",
        passive_deletes="all",
    )
