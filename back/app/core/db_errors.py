from sqlalchemy.exc import DBAPIError


def is_integrity_violation(error: DBAPIError) -> bool:
    sqlstate = getattr(error.orig, "sqlstate", None)
    if sqlstate is None and error.orig.args:
        detail = error.orig.args[0]
        if isinstance(detail, dict):
            sqlstate = detail.get("C")
    return isinstance(sqlstate, str) and sqlstate.startswith("23")
