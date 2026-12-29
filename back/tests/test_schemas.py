import pytest
from pydantic import ValidationError

from app.schemas.category_schema import CategoryCreate, CategoryUpdate
from app.schemas.equipment_schema import (
    EquipmentCreate,
    EquipmentState,
    EquipmentUpdate,
)
from app.schemas.user_schema import UserUpdate


def test_category_name_is_trimmed() -> None:
    category = CategoryCreate(nombre="  Monitores  ")

    assert category.nombre == "Monitores"


def test_equipment_code_and_name_are_trimmed_and_state_defaults() -> None:
    equipment = EquipmentCreate(
        codigo="  EQ-01 ",
        nombre="  Monitor  ",
        id_categoria=1,
    )

    assert equipment.codigo == "EQ-01"
    assert equipment.nombre == "Monitor"
    assert equipment.estado == EquipmentState.DISPONIBLE


@pytest.mark.parametrize(
    "schema",
    [CategoryUpdate, EquipmentUpdate, UserUpdate],
)
def test_empty_patch_is_rejected(schema: type) -> None:
    with pytest.raises(ValidationError):
        schema()


@pytest.mark.parametrize(
    "schema, field",
    [
        (EquipmentUpdate, "id_categoria"),
        (EquipmentUpdate, "estado"),
        (UserUpdate, "activo"),
        (UserUpdate, "id_rol"),
        (UserUpdate, "correo"),
    ],
)
def test_non_nullable_patch_fields_reject_null(schema: type, field: str) -> None:
    with pytest.raises(ValidationError):
        schema(**{field: None})
