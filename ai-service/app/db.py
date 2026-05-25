from contextlib import contextmanager
from typing import Iterator

import psycopg
from psycopg.rows import dict_row

from app.config import settings


@contextmanager
def get_connection() -> Iterator[psycopg.Connection]:
    with psycopg.connect(
        settings.database_url,
        row_factory=dict_row,
        connect_timeout=3,
    ) as connection:
        yield connection


def check_database() -> dict:
    try:
        with get_connection() as connection:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1 AS ok")
                database_ok = cursor.fetchone()["ok"] == 1

                cursor.execute(
                    """
                    SELECT EXISTS (
                        SELECT 1
                        FROM pg_extension
                        WHERE extname = 'vector'
                    ) AS enabled
                    """
                )
                vector_enabled = cursor.fetchone()["enabled"]

        return {
            "ok": database_ok,
            "pgvector_enabled": vector_enabled,
        }
    except psycopg.Error as exc:
        return {
            "ok": False,
            "pgvector_enabled": False,
            "error": str(exc),
        }
