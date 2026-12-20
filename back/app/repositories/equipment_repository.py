from sqlalchemy import or_, select
from sqlalchemy.orm import Session, joinedload

from app.models.equipment import Equipment


class EquipmentRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self, query: str | None = None) -> list[Equipment]:
        statement = select(Equipment).options(joinedload(Equipment.categoria))
        if query:
            pattern = f"%{query}%"
            statement = statement.where(
                or_(
                    Equipment.codigo.ilike(pattern),
                    Equipment.nombre.ilike(pattern),
                )
            )
        return list(
            self.db.scalars(statement.order_by(Equipment.id_equipo)).unique().all()
        )

    def get_by_id(self, equipment_id: int) -> Equipment | None:
        statement = (
            select(Equipment)
            .options(joinedload(Equipment.categoria))
            .where(Equipment.id_equipo == equipment_id)
        )
        return self.db.scalars(statement).unique().first()

    def add(self, equipment: Equipment) -> Equipment:
        self.db.add(equipment)
        return equipment

    def delete(self, equipment: Equipment) -> None:
        self.db.delete(equipment)
