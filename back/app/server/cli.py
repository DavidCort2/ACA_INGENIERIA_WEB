import argparse
import getpass
import sys

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy.exc import IntegrityError

from app.core.database import SessionLocal
from app.core.exceptions import ConflictError
from app.services.user_service import UserService

email_adapter = TypeAdapter(EmailStr)


def create_admin() -> int:
    name = input("Nombre del administrador: ").strip()
    if not name or len(name) > 100:
        print("El nombre debe tener entre 1 y 100 caracteres.", file=sys.stderr)
        return 1

    raw_email = input("Correo: ").strip()
    try:
        email = str(email_adapter.validate_python(raw_email)).lower()
    except ValidationError:
        print("Ingrese un correo válido.", file=sys.stderr)
        return 1

    password = getpass.getpass("Contraseña (mínimo 8 caracteres): ")
    confirmation = getpass.getpass("Repita la contraseña: ")
    if len(password) < 8:
        print("La contraseña debe tener al menos 8 caracteres.", file=sys.stderr)
        return 1
    if password != confirmation:
        print("Las contraseñas no coinciden.", file=sys.stderr)
        return 1

    db = SessionLocal()
    try:
        UserService(db).create_first_admin(name, email, password)
    except ConflictError as exc:
        print(str(exc), file=sys.stderr)
        return 1
    except IntegrityError:
        db.rollback()
        print("No se pudo crear el administrador por un conflicto de datos.", file=sys.stderr)
        return 1
    finally:
        db.close()

    print("Administrador creado correctamente.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Herramientas del backend.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("create-admin", help="Crear el primer administrador.")
    args = parser.parse_args()

    if args.command == "create-admin":
        return create_admin()
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
