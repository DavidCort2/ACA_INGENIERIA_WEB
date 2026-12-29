from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.auth_schema import LoginRequest, TokenResponse
from app.schemas.user_schema import UserRead
from app.services.auth_service import AuthService
from app.services.user_service import UserService

router = APIRouter()


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Iniciar sesión",
    description=(
        "Valida una cuenta activa y devuelve un JWT Bearer. "
        "El cuerpo usa JSON con `correo` y `password`."
    ),
)
def login(data: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    token = AuthService(db).login(
        str(data.correo),
        data.password.get_secret_value(),
    )
    return TokenResponse(access_token=token)


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Cerrar sesión",
    description="Invalida los tokens actuales de la cuenta autenticada.",
)
def logout(
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    AuthService(db).logout(current_user.id_usuario)
    response.status_code = status.HTTP_204_NO_CONTENT


@router.get(
    "/me",
    response_model=UserRead,
    summary="Consultar sesión actual",
    description="Devuelve el perfil autenticado sin incluir credenciales ni hash.",
)
def me(current_user: User = Depends(get_current_user)) -> UserRead:
    return UserRead.model_validate(current_user)
