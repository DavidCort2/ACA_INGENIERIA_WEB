from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


class AppException(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        self.status_code = status_code
        self.detail = detail
        super().__init__(detail)


class BadRequestError(AppException):
    def __init__(self, detail: str) -> None:
        super().__init__(400, detail)


class UnauthorizedError(AppException):
    def __init__(self, detail: str = "Autenticación inválida.") -> None:
        super().__init__(401, detail)


class ForbiddenError(AppException):
    def __init__(self, detail: str = "No tiene permiso para esta acción.") -> None:
        super().__init__(403, detail)


class NotFoundError(AppException):
    def __init__(self, detail: str = "Recurso no encontrado.") -> None:
        super().__init__(404, detail)


class ConflictError(AppException):
    def __init__(self, detail: str) -> None:
        super().__init__(409, detail)


async def app_exception_handler(
    _request: Request,
    exc: AppException,
) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={"detail": exc.detail},
    )


async def request_validation_exception_handler(
    _request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    errors = [
        {
            "loc": list(error["loc"]),
            "msg": error["msg"],
            "type": error["type"],
        }
        for error in exc.errors()
    ]
    return JSONResponse(status_code=400, content={"detail": errors})
