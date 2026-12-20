from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    SecretStr,
    field_validator,
    model_validator,
)

from app.schemas.role_schema import RoleRead


class UserCreate(BaseModel):
    nombre: str = Field(min_length=1, max_length=100)
    correo: EmailStr
    password: SecretStr = Field(min_length=8, max_length=128)
    id_rol: int

    @field_validator("nombre")
    @classmethod
    def strip_name(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("El nombre no puede estar vacío.")
        return value

    @field_validator("correo")
    @classmethod
    def normalize_email(cls, value: EmailStr) -> str:
        return str(value).strip().lower()


class UserUpdate(BaseModel):
    nombre: str | None = Field(default=None, min_length=1, max_length=100)
    correo: EmailStr | None = None
    id_rol: int | None = None
    activo: bool | None = None

    @field_validator("correo")
    @classmethod
    def email_not_null(cls, value: EmailStr | None) -> str:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        return str(value).strip().lower()

    @field_validator("id_rol")
    @classmethod
    def role_not_null(cls, value: int | None) -> int:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        return value

    @field_validator("activo")
    @classmethod
    def active_not_null(cls, value: bool | None) -> bool:
        if value is None:
            raise ValueError("El campo no puede ser nulo.")
        return value

    @field_validator("nombre")
    @classmethod
    def strip_name(cls, value: str | None) -> str | None:
        if value is None:
            raise ValueError("El nombre no puede ser nulo.")
        value = value.strip()
        if not value:
            raise ValueError("El nombre no puede estar vacío.")
        return value

    @field_validator("correo")
    @classmethod
    def normalize_email(cls, value: EmailStr | None) -> str | None:
        if value is None:
            raise ValueError("El correo no puede ser nulo.")
        return str(value).strip().lower()

    @model_validator(mode="after")
    def require_changes(self) -> "UserUpdate":
        if not self.model_fields_set:
            raise ValueError("Debe enviar al menos un campo para actualizar.")
        return self


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_usuario: int
    nombre: str
    correo: str
    activo: bool
    id_rol: int
    rol: RoleRead
