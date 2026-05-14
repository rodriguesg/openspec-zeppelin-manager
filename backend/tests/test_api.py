import os
os.environ["TESTING"] = "true"

import pytest
import pytest_asyncio
from httpx import AsyncClient, ASGITransport
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker

from app.main import app
from app.core.database import Base, get_db
from app.core.auth import get_current_user

TEST_DB_URL = "sqlite+aiosqlite:///./test_integration.db"
engine = create_async_engine(TEST_DB_URL)
TestSession = async_sessionmaker(engine, expire_on_commit=False)


async def override_db():
    async with TestSession() as session:
        yield session


def override_auth():
    return {"email": "test@oficina.com", "custom:perfil": "admin"}


app.dependency_overrides[get_db] = override_db
app.dependency_overrides[get_current_user] = override_auth


@pytest_asyncio.fixture(autouse=True)
async def setup_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)


@pytest.fixture
def transport():
    return ASGITransport(app=app)


@pytest.mark.asyncio
async def test_health(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.get("/health")
    assert res.status_code == 200


@pytest.mark.asyncio
async def test_criar_cliente(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        res = await client.post("/clientes", json={"nome": "João Silva", "telefone": "11999990000"})
    assert res.status_code == 201
    assert res.json()["nome"] == "João Silva"


@pytest.mark.asyncio
async def test_cpf_duplicado(transport):
    payload = {"nome": "Maria", "telefone": "11999990001", "cpf_cnpj": "12345678900"}
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        await client.post("/clientes", json=payload)
        res = await client.post("/clientes", json={**payload, "nome": "Maria 2"})
    assert res.status_code == 409


@pytest.mark.asyncio
async def test_fluxo_orcamento(transport):
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        cliente = (await client.post("/clientes", json={"nome": "Pedro", "telefone": "11900001111"})).json()
        veiculo = (await client.post("/veiculos", json={
            "cliente_id": cliente["id"], "placa": "ABC1234", "marca": "VW", "modelo": "Gol", "ano": 2020
        })).json()
        orc = (await client.post("/orcamentos", json={
            "cliente_id": cliente["id"],
            "veiculo_id": veiculo["id"],
            "itens": [{"tipo": "servico", "descricao": "Troca de óleo", "quantidade": 1, "valor_unitario": 80}],
        })).json()
        assert orc["status"] == "em_aprovacao"
        assert orc["total"] == 80

        aprovado = (await client.post(f"/orcamentos/{orc['id']}/transicao", json={"novo_status": "aprovado"})).json()
        assert aprovado["status"] == "aprovado"

        res = await client.post(f"/orcamentos/{orc['id']}/transicao", json={"novo_status": "em_aprovacao"})
        assert res.status_code == 409
