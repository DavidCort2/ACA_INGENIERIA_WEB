from collections.abc import Callable

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import decode_access_token
from app.models.user import User
from app.repositories.user_repository import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None:
        raise UnauthorizedError("Se requiere autenticación.")

    payload = decode_access_token(credentials.credentials)
    try:
        user_id = int(payload["sub"])
    except ValueError as exc:
        raise UnauthorizedError() from exc

    user = UserRepository(db).get_by_id(user_id)
    if (
        user is None
        or not user.activo
        or user.session_version != payload["ver"]
    ):
        raise UnauthorizedError("La sesión expiró o fue cerrada.")
    return user


def require_roles(*allowed_roles: str) -> Callable:
    def check_role(user: User = Depends(get_current_user)) -> User:
        if user.rol.nombre not in allowed_roles:
            raise ForbiddenError()
        return user

    return check_role
