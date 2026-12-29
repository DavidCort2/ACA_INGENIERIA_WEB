from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from app.core.db_errors import is_integrity_violation
from app.core.exceptions import BadRequestError, ConflictError, NotFoundError
from app.models.equipment import Equipment
from app.repositories.category_repository import CategoryRepository
from app.repositories.equipment_repository import EquipmentRepository


class EquipmentService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.equipment = EquipmentRepository(db)
        self.categories = CategoryRepository(db)

    def list(self, query: str | None = None) -> list[Equipment]:
        return self.equipment.list(query)

    def get(self, equipment_id: int) -> Equipment:
        equipment = self.equipment.get_by_id(equipment_id)
        if equipment is None:
            raise NotFoundError("Equipo no encontrado.")
        return equipment

    def create(self, data: dict[str, object], author_id: int) -> Equipment:
        if self.categories.get_by_id(int(data["id_categoria"])) is None:
            raise BadRequestError("La categoría indicada no existe.")
        equipment = Equipment(**data, id_usuario_registro=author_id)
        self.equipment.add(equipment)
        self._commit("El código ya existe o la categoría ya no está disponible.")
        return self.get(equipment.id_equipo)

    def update(self, equipment_id: int, changes: dict[str, object]) -> Equipment:
        equipment = self.get(equipment_id)
        if "id_categoria" in changes:
            if self.categories.get_by_id(int(changes["id_categoria"])) is None:
                raise BadRequestError("La categoría indicada no existe.")
        for field, value in changes.items():
            setattr(equipment, field, value)
        self._commit("El código ya existe o la categoría ya no está disponible.")
        return self.get(equipment_id)

    def delete(self, equipment_id: int) -> None:
        equipment = self.get(equipment_id)
        self.equipment.delete(equipment)
        self._commit("No se pudo eliminar el equipo.")

    def _commit(self, conflict_message: str) -> None:
        try:
            self.db.commit()
        except DBAPIError as exc:
            self.db.rollback()
            if not is_integrity_violation(exc):
                raise
            raise ConflictError(conflict_message) from exc
