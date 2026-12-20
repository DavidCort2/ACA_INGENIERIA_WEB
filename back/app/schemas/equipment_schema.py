from enum import StrEnum

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    field_validator,
    model_validator,
)

from app.schemas.category_schema import CategoryRead


class EquipmentState(StrEnum):
    DISPONIBLE = "DISPONIBLE"
    EN_USO = "EN_USO"
    INACTIVO = "INACTIVO"


class EquipmentCreate(BaseModel):
    codigo: str = Field(min_length=1, max_length=20)
    nombre: str = Field(min_length=1, max_length=100)
    marca: str | None = Field(default=None, max_length=50)
    serial: str | None = Field(default=None, max_length=100)
    ubicacion: str | None = Field(default=None, max_length=100)
    estado: EquipmentState = EquipmentState.DISPONIBLE
    id_categoria: int

    @field_validator("codigo", "nombre")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("El campo no puede estar vacío.")
        return value


class EquipmentUpdate(BaseModel):
    codigo: str | None = Field(default=None, min_length=1, max_length=20)
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    marca: str | None = Field(default=None, max_length=50)
    serial: str | None = Field(default=None, max_length=100)
    ubicacion: str | None = Field(default=None, max_length=100)
    estado: EquipmentState | None = None
    id_categoria: int | None = None

    @field_validator("codigo", "nombre")
    @classmethod
    def strip_required_text(cls, value: str | None) -> str:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        value = value.strip()
        if not value:
            raise ValueError("El campo no puede estar vacío.")
        return value

    @field_validator("estado")
    @classmethod
    def state_not_null(cls, value: EquipmentState | None) -> EquipmentState:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        return value

    @field_validator("id_categoria")
    @classmethod
    def category_not_null(cls, value: int | None) -> int:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        return value

    @model_validator(mode="after")
    def require_changes(self) -> "EquipmentUpdate":
        if not self.model_fields_set:
            raise ValueError("Debe enviar al menos un campo para actualizar.")
        return self


class EquipmentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_equipo: int
    codigo: str
    nombre: str
    marca: str | None
    serial: str | None
    ubicacion: str | None
    estado: EquipmentState
    id_categoria: int
    id_usuario_registro: int
    categoria: CategoryRead
