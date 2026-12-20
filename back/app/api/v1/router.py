from fastapi import APIRouter

from app.controllers.auth_controller import router as auth_router
from app.controllers.category_controller import router as category_router
from app.controllers.equipment_controller import router as equipment_router
from app.controllers.role_controller import router as role_router
from app.controllers.user_controller import router as user_router

api_router = APIRouter()
api_router.include_router(auth_router, prefix="/auth", tags=["Autenticación"])
api_router.include_router(equipment_router, prefix="/equipos", tags=["Equipos"])
api_router.include_router(category_router, prefix="/categorias", tags=["Categorías"])
api_router.include_router(role_router, prefix="/roles", tags=["Roles"])
api_router.include_router(user_router, prefix="/usuarios", tags=["Usuarios"])
