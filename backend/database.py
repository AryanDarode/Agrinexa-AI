
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.engine import URL

load_dotenv()

# Use Neon connection string when deployed.
DATABASE_URL = os.getenv("DATABASE_URL")

# Local PostgreSQL fallback for development.
if not DATABASE_URL:
    POSTGRES_PASSWORD = os.getenv("POSTGRES_PASSWORD")

    if not POSTGRES_PASSWORD:
        raise RuntimeError(
            "Set DATABASE_URL or POSTGRES_PASSWORD in environment."
        )

    DATABASE_URL = URL.create(
        drivername="postgresql+psycopg2",
        username="postgres",
        password=POSTGRES_PASSWORD,
        host="localhost",
        port=5433,
        database="agrinexa"
    )

# Explicitly use psycopg2 for PostgreSQL connections.
if isinstance(DATABASE_URL, str) and DATABASE_URL.startswith("postgresql://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgresql://",
        "postgresql+psycopg2://",
        1
    )

engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
