from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.orm import DeclarativeBase

from app.core.config import settings


def _build_engine():
    url = settings.database_url
    if settings.testing or not url:
        url = "sqlite+aiosqlite:///./test.db"
    return create_async_engine(url, echo=settings.env == "dev", pool_pre_ping=True)


engine = _build_engine()
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncSession:
    async with AsyncSessionLocal() as session:
        yield session
