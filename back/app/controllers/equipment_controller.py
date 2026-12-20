from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user, require_roles
from app.models.user import User
from app.schemas.equipment_schema import (
    EquipmentCreate,
    EquipmentRead,
    EquipmentUpdate,
)
from app.services.equipment_service import EquipmentService

router = APIRouter()


@router.get(
    "",
    response_model=list[EquipmentRead],
    summary="Listar y buscar equipos",
    description=(
        "Disponible para todos los perfiles autenticados. El parámetro opcional "
        "`q` busca coincidencias parciales por código o nombre sin distinguir mayúsculas."
    ),
)
def list_equipment(
    q: str | None = Query(default=None, max_length=100),
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[EquipmentRead]:
    return EquipmentService(db).list(q)


@router.get(
    "/{equipment_id}",
    response_model=EquipmentRead,
    summary="Consultar equipo",
    description="Disponible para todos los perfiles autenticados.",
)
def get_equipment(
    equipment_id: int,
    _user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EquipmentRead:
    return EquipmentService(db).get(equipment_id)


@router.post(
    "",
    response_model=EquipmentRead,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("OPERADOR", "ADMINISTRADOR"))],
    summary="Registrar equipo",
    description=(
        "Disponible para Operador y Administrador. El autor se obtiene de la sesión; "
        "si se omite `estado`, el valor inicial es `DISPONIBLE`."
    ),
)
def create_equipment(
    data: EquipmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> EquipmentRead:
    return EquipmentService(db).create(
        data.model_dump(),
        author_id=current_user.id_usuario,
    )


@router.patch(
    "/{equipment_id}",
    response_model=EquipmentRead,
    dependencies=[Depends(require_roles("OPERADOR", "ADMINISTRADOR"))],
    summary="Editar equipo",
    description=(
        "Disponible para Operador y Administrador. Envía únicamente los campos "
        "que deseas cambiar; se conserva el autor original."
    ),
)
def update_equipment(
    equipment_id: int,
    data: EquipmentUpdate,
    db: Session = Depends(get_db),
) -> EquipmentRead:
    return EquipmentService(db).update(
        equipment_id,
        data.model_dump(exclude_unset=True),
    )


@router.delete(
    "/{equipment_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_roles("ADMINISTRADOR"))],
    summary="Eliminar equipo",
    description="Disponible únicamente para Administrador. La respuesta no tiene cuerpo.",
)
def delete_equipment(equipment_id: int, db: Session = Depends(get_db)) -> Response:
    EquipmentService(db).delete(equipment_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
