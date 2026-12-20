import jwt
import pytest

from app.core.exceptions import UnauthorizedError
from app.core.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hash_uses_argon2id_and_verifies_password() -> None:
    password_hash = hash_password("correct horse battery staple")

    assert password_hash.startswith("$argon2id$")
    assert verify_password("correct horse battery staple", password_hash)
    assert not verify_password("wrong password", password_hash)


def test_access_token_contains_user_and_session_version() -> None:
    token = create_access_token(user_id=17, session_version=3)

    payload = decode_access_token(token)

    assert payload["sub"] == "17"
    assert payload["ver"] == 3


def test_invalid_access_token_is_rejected() -> None:
    with pytest.raises(UnauthorizedError):
        decode_access_token("not-a-valid-token")
