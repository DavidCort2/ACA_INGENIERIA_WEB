from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.role import Role


class RoleService:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[Role]:
        statement = select(Role).order_by(Role.id_rol)
        return list(self.db.scalars(statement).all())
