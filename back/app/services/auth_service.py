from sqlalchemy.orm import Session

from app.core.exceptions import UnauthorizedError
from app.core.security import create_access_token, verify_password
from app.repositories.user_repository import UserRepository


class AuthService:
    def __init__(self, db: Session) -> None:
        self.db = db
        self.users = UserRepository(db)

    def login(self, email: str, password: str) -> str:
        user = self.users.get_by_email(email)
        if (
            user is None
            or not user.activo
            or not verify_password(password, user.clave_hash)
        ):
            raise UnauthorizedError("Correo o contraseña incorrectos.")
        return create_access_token(user.id_usuario, user.session_version)

    def logout(self, user_id: int) -> None:
        user = self.users.get_by_id(user_id)
        if user is None:
            raise UnauthorizedError()
        user.session_version += 1
        self.db.commit()
