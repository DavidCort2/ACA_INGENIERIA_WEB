from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from app.core.db_errors import is_integrity_violation
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import hash_password
from app.models.role import Role
from app.models.user import User
from app.repositories.role_repository import RoleRepository
from app.repositories.user_repository import UserRepository


class UserService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)
        self.roles = RoleRepository(db)

    def list(self) -> list[User]:
        return self.users.list()

    def get(self, user_id: int) -> User:
        user = self.users.get_by_id(user_id)
        if user is None:
            raise NotFoundError("Usuario no encontrado.")
        return user

    def create(
        self,
        name: str,
        email: str,
        password: str,
        role_id: int,
    ) -> User:
        if self.roles.get_by_id(role_id) is None:
            raise NotFoundError("Rol no encontrado.")
        if self.users.email_exists(email):
            raise ConflictError("El correo ya está registrado.")
        user = User(
            nombre=name,
            correo=email.lower(),
            clave_hash=hash_password(password),
            id_rol=role_id,
            activo=True,
        )
        self.users.add(user)
        self._commit("El correo ya está registrado.")
        return self.get(user.id_usuario)

    def update(self, user_id: int, changes: dict[str, object]) -> User:
        user = self.get(user_id)
        if "correo" in changes and self.users.email_exists(
            str(changes["correo"]), excluding_user_id=user_id
        ):
            raise ConflictError("El correo ya está registrado.")

        new_role: Role | None = None
        if "id_rol" in changes:
            new_role = self.roles.get_by_id(int(changes["id_rol"]))
            if new_role is None:
                raise NotFoundError("Rol no encontrado.")

        will_remain_admin = (
            user.rol.nombre == "ADMINISTRADOR"
            and user.activo
            and (
                ("id_rol" not in changes or new_role is not None)
                and ("activo" not in changes or bool(changes["activo"]))
                and (new_role is None or new_role.nombre == "ADMINISTRADOR")
            )
        )
        is_removing_admin = (
            user.rol.nombre == "ADMINISTRADOR"
            and user.activo
            and not will_remain_admin
        )
        if is_removing_admin:
            active_admins = self.users.active_administrators_for_update()
            if len(active_admins) <= 1:
                raise ConflictError(
                    "No se puede desactivar ni cambiar el rol del último administrador activo."
                )

        for field, value in changes.items():
            setattr(user, field, value)
        if new_role is not None:
            user.rol = new_role
        if changes.get("activo") is False:
            user.session_version += 1
        self._commit("No se pudieron guardar los cambios del usuario.")
        return self.get(user_id)

    def _commit(self, conflict_message: str) -> None:
        try:
            self.db.commit()
        except DBAPIError as exc:
            self.db.rollback()
            if not is_integrity_violation(exc):
                raise
            raise ConflictError(conflict_message) from exc

    def create_first_admin(self, name: str, email: str, password: str) -> User:
        admin_role = self.roles.get_by_name("ADMINISTRADOR")
        if admin_role is None:
            raise RuntimeError("Ejecute primero las migraciones de Alembic.")
        if self.users.email_exists(email):
            raise ConflictError("El correo ya está registrado.")
        user = User(
            nombre=name,
            correo=email.strip().lower(),
            clave_hash=hash_password(password),
            id_rol=admin_role.id_rol,
            activo=True,
        )
        self.users.add(user)
        self._commit("El correo ya está registrado.")
        return self.get(user.id_usuario)
