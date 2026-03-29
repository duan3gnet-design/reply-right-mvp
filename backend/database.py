import os

import psycopg2
import psycopg2.extras
from dotenv import load_dotenv

load_dotenv()

class Database:
    def __init__(self):
        self._conn = None

    def connect(self):
        self._conn = psycopg2.connect(
            dsn=os.getenv("DATABASE_URL"),
            cursor_factory=psycopg2.extras.RealDictCursor,
        )
        self._conn.autocommit = True

    def disconnect(self):
        if self._conn:
            self._conn.close()

    def fetch(self, query: str, *args):
        with self._conn.cursor() as cur:
            cur.execute(query, args)
            return cur.fetchall()

    def fetchrow(self, query: str, *args):
        with self._conn.cursor() as cur:
            cur.execute(query, args)
            return cur.fetchone()

    def execute(self, query: str, *args):
        with self._conn.cursor() as cur:
            cur.execute(query, args)
            return cur.rowcount


_db = Database()

def get_db() -> Database:
    return _db
