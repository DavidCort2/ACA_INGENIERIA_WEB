from pydantic import BaseModel, EmailStr, SecretStr


class LoginRequest(BaseModel):
    correo: EmailStr
    password: SecretStr


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
