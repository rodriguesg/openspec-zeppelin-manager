import uuid
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, or_, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.cliente import Cliente
from app.models.orcamento import Orcamento, StatusOrcamento
from app.schemas.cliente import ClienteCreate, ClienteUpdate, ClienteOut, ClienteDetalhe

router = APIRouter(dependencies=[Depends(get_current_user)])

STATUSES_ATIVOS = [
    StatusOrcamento.em_aprovacao,
    StatusOrcamento.aprovado,
    StatusOrcamento.em_execucao,
]


@router.post("", response_model=ClienteOut, status_code=status.HTTP_201_CREATED)
async def criar_cliente(body: ClienteCreate, db: AsyncSession = Depends(get_db)):
    if body.cpf_cnpj:
        existing = await db.scalar(select(Cliente).where(Cliente.cpf_cnpj == body.cpf_cnpj))
        if existing:
            raise HTTPException(status_code=409, detail=f"CPF/CNPJ já cadastrado. ID: {existing.id}")
    cliente = Cliente(id=str(uuid.uuid4()), **body.model_dump())
    db.add(cliente)
    await db.commit()
    await db.refresh(cliente)
    return cliente


@router.get("", response_model=dict)
async def listar_clientes(
    q: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Cliente)
    if q:
        stmt = stmt.where(or_(Cliente.nome.ilike(f"%{q}%"), Cliente.telefone.ilike(f"%{q}%")))

    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    clientes = (await db.scalars(stmt.order_by(Cliente.nome).offset((page - 1) * per_page).limit(per_page))).all()
    return {"total": total, "page": page, "items": [ClienteOut.model_validate(c) for c in clientes]}


@router.get("/{cliente_id}", response_model=ClienteDetalhe)
async def detalhe_cliente(cliente_id: str, db: AsyncSession = Depends(get_db)):
    cliente = await db.get(Cliente, cliente_id)
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    return cliente


@router.put("/{cliente_id}", response_model=ClienteOut)
async def atualizar_cliente(cliente_id: str, body: ClienteUpdate, db: AsyncSession = Depends(get_db)):
    cliente = await db.get(Cliente, cliente_id)
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(cliente, k, v)
    await db.commit()
    await db.refresh(cliente)
    return cliente


@router.delete("/{cliente_id}", status_code=status.HTTP_204_NO_CONTENT)
async def excluir_cliente(cliente_id: str, db: AsyncSession = Depends(get_db)):
    cliente = await db.get(Cliente, cliente_id)
    if not cliente:
        raise HTTPException(status_code=404, detail="Cliente não encontrado")

    ativos = await db.scalar(
        select(func.count(Orcamento.id))
        .where(Orcamento.cliente_id == cliente_id)
        .where(Orcamento.status.in_([s.value for s in STATUSES_ATIVOS]))
    )
    if ativos:
        raise HTTPException(status_code=409, detail=f"Cliente possui {ativos} orçamento(s) em aberto")

    await db.delete(cliente)
    await db.commit()
