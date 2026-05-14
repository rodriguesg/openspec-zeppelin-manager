from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base
from app.routers import clientes, veiculos, orcamentos, auth
import app.models  # noqa: F401 — registers all models


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.env != "prod":
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="Gestão de Oficina API",
    version="1.0.0",
    docs_url="/docs" if settings.env != "prod" else None,
    lifespan=lifespan,
)

_dev_origins = ["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173"]
_origins = _dev_origins if settings.env != "prod" else [settings.cloudfront_url]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(clientes.router, prefix="/clientes", tags=["clientes"])
app.include_router(veiculos.router, prefix="/veiculos", tags=["veiculos"])
app.include_router(orcamentos.router, prefix="/orcamentos", tags=["orcamentos"])


@app.get("/health")
async def health():
    return {"status": "ok"}
