from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from app.core.db_errors import is_integrity_violation
from app.core.exceptions import ConflictError, NotFoundError
from app.models.category import Category
from app.repositories.category_repository import CategoryRepository


class CategoryService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.categories = CategoryRepository(db)

    def list(self) -> list[Category]:
        return self.categories.list()

    def create(self, data: dict[str, object]) -> Category:
        category = Category(**data)
        self.categories.add(category)
        self._commit("El nombre de categoría ya existe.")
        self.db.refresh(category)
        return category

    def update(self, category_id: int, changes: dict[str, object]) -> Category:
        category = self._get(category_id)
        for field, value in changes.items():
            setattr(category, field, value)
        self._commit("El nombre de categoría ya existe.")
        self.db.refresh(category)
        return category

    def delete(self, category_id: int) -> None:
        category = self._get(category_id)
        self.categories.delete(category)
        self._commit("No se puede eliminar una categoría que tiene equipos.")

    def _get(self, category_id: int) -> Category:
        category = self.categories.get_by_id(category_id)
        if category is None:
            raise NotFoundError("Categoría no encontrada.")
        return category

    def _commit(self, conflict_message: str) -> None:
        try:
            self.db.commit()
        except DBAPIError as exc:
            self.db.rollback()
            if not is_integrity_violation(exc):
                raise
            raise ConflictError(conflict_message) from exc
