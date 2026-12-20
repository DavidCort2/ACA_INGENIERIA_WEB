from __future__ import annotations

from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models.role import Role
from app.models.user import User


class UserRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def list(self) -> list[User]:
        statement = (
            select(User)
            .options(joinedload(User.rol))
            .order_by(User.id_usuario)
        )
        return list(self.db.scalars(statement).unique().all())

    def get_by_id(self, user_id: int) -> User | None:
        statement = (
            select(User)
            .options(joinedload(User.rol))
            .where(User.id_usuario == user_id)
        )
        return self.db.scalars(statement).unique().first()

    def get_by_email(self, email: str) -> User | None:
        statement = (
            select(User)
            .options(joinedload(User.rol))
            .where(func.lower(User.correo) == email.strip().lower())
        )
        return self.db.scalars(statement).unique().first()

    def email_exists(self, email: str, excluding_user_id: int | None = None) -> bool:
        statement = select(User.id_usuario).where(
            func.lower(User.correo) == email.strip().lower()
        )
        if excluding_user_id is not None:
            statement = statement.where(User.id_usuario != excluding_user_id)
        return self.db.scalar(statement) is not None

    def active_administrators_for_update(self) -> list[User]:
        statement = (
            select(User)
            .join(Role)
            .where(User.activo.is_(True), Role.nombre == "ADMINISTRADOR")
            .with_for_update(of=User)
        )
        return list(self.db.scalars(statement).unique().all())

    def add(self, user: User) -> User:
        self.db.add(user)
        return user
