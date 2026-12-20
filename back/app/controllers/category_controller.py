from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.schemas.category_schema import CategoryCreate, CategoryRead, CategoryUpdate
from app.services.category_service import CategoryService

router = APIRouter()


@router.get(
    "",
    response_model=list[CategoryRead],
    summary="Listar categorías",
    description="Disponible para todos los perfiles autenticados.",
)
def list_categories(
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[CategoryRead]:
    return CategoryService(db).list()


@router.post(
    "",
    response_model=CategoryRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("ADMINISTRADOR"))],
    summary="Crear categoría",
    description="Disponible únicamente para Administrador. El nombre es único sin distinguir mayúsculas ni espacios extremos.",
)
def create_category(
    data: CategoryCreate,
    db: Session = Depends(get_db),
) -> CategoryRead:
    return CategoryService(db).create(data.model_dump())


@router.patch(
    "/{category_id}",
    response_model=CategoryRead,
    dependencies=[Depends(require_roles("ADMINISTRADOR"))],
    summary="Editar categoría",
    description="Disponible únicamente para Administrador.",
)
def update_category(
    category_id: int,
    data: CategoryUpdate,
    db: Session = Depends(get_db),
) -> CategoryRead:
    return CategoryService(db).update(
        category_id,
        data.model_dump(exclude_unset=True),
    )


@router.delete(
    "/{category_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_roles("ADMINISTRADOR"))],
    summary="Eliminar categoría",
    description="Disponible únicamente para Administrador. No se puede eliminar si hay equipos asociados.",
)
def delete_category(category_id: int, db: Session = Depends(get_db)) -> Response:
    CategoryService(db).delete(category_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
