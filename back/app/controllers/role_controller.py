from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.role import Role
from app.models.user import User
from app.schemas.role_schema import RoleRead
from app.services.role_service import RoleService

router = APIRouter()


@router.get(
    "",
    response_model=list[RoleRead],
    summary="Listar roles",
    description="Devuelve los roles disponibles para asignar a una cuenta autenticada.",
)
def list_roles(
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Role]:
    return RoleService(db).list()
