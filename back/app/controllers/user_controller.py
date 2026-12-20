from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import require_roles
from app.models.user import User
from app.schemas.user_schema import UserCreate, UserRead, UserUpdate
from app.services.user_service import UserService

router = APIRouter(
    dependencies=[Depends(require_roles("ADMINISTRADOR"))],
)


@router.get(
    "",
    response_model=list[UserRead],
    summary="Listar usuarios",
    description="Disponible únicamente para Administrador. No expone contraseñas ni sus hashes.",
)
def list_users(db: Session = Depends(get_db)) -> list[UserRead]:
    return UserService(db).list()


@router.post(
    "",
    response_model=UserRead,
    status_code=status.HTTP_201_CREATED,
    summary="Crear usuario",
    description="Disponible únicamente para Administrador. La contraseña se almacena como hash Argon2id.",
)
def create_user(data: UserCreate, db: Session = Depends(get_db)) -> UserRead:
    return UserService(db).create(
        name=data.nombre,
        email=str(data.correo),
        password=data.password.get_secret_value(),
        role_id=data.id_rol,
    )


@router.get(
    "/{user_id}",
    response_model=UserRead,
    summary="Consultar usuario",
    description="Disponible únicamente para Administrador.",
)
def get_user(user_id: int, db: Session = Depends(get_db)) -> UserRead:
    return UserService(db).get(user_id)


@router.patch(
    "/{user_id}",
    response_model=UserRead,
    summary="Editar usuario",
    description=(
        "Disponible únicamente para Administrador. Permite cambiar nombre, correo, "
        "rol o estado activo. No se pueden eliminar cuentas ni desactivar el último administrador."
    ),
)
def update_user(
    user_id: int,
    data: UserUpdate,
    db: Session = Depends(get_db),
) -> UserRead:
    changes = data.model_dump(exclude_unset=True)
    return UserService(db).update(user_id, changes)
