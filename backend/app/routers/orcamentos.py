import uuid
from datetime import datetime, timezone
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.orcamento import (
    Orcamento, ItemOrcamento, HistoricoStatus,
    StatusOrcamento, TRANSICOES_VALIDAS, STATUS_EDITAVEIS
)
from app.schemas.orcamento import (
    OrcamentoCreate, OrcamentoUpdate, OrcamentoOut, TransicaoStatus
)

router = APIRouter(dependencies=[Depends(get_current_user)])


async def _proxima_sequencia(db: AsyncSession) -> str:
    total = await db.scalar(select(func.count(Orcamento.id))) or 0
    return f"ORC-{(total + 1):06d}"


def _calcular_totais(orcamento: Orcamento) -> dict:
    total_servicos = sum(i.subtotal for i in orcamento.itens if i.tipo == "servico")
    total_pecas = sum(i.subtotal for i in orcamento.itens if i.tipo == "peca")
    return {
        "total_servicos": total_servicos,
        "total_pecas": total_pecas,
        "total": total_servicos + total_pecas,
    }


def _to_out(orcamento: Orcamento) -> dict:
    data = OrcamentoOut.model_validate(orcamento).model_dump()
    data.update(_calcular_totais(orcamento))
    return data


@router.post("", response_model=OrcamentoOut, status_code=status.HTTP_201_CREATED)
async def criar_orcamento(
    body: OrcamentoCreate,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    if not body.itens:
        raise HTTPException(status_code=422, detail="Adicione pelo menos um item ao orçamento")

    numero = await _proxima_sequencia(db)
    orc = Orcamento(
        id=str(uuid.uuid4()),
        numero=numero,
        cliente_id=body.cliente_id,
        veiculo_id=body.veiculo_id,
        observacoes=body.observacoes,
        status=StatusOrcamento.em_aprovacao,
    )
    db.add(orc)

    for item_data in body.itens:
        item = ItemOrcamento(id=str(uuid.uuid4()), orcamento_id=orc.id, **item_data.model_dump())
        db.add(item)

    historico = HistoricoStatus(
        id=str(uuid.uuid4()),
        orcamento_id=orc.id,
        status_anterior=None,
        novo_status=StatusOrcamento.em_aprovacao,
        usuario_email=user.get("email"),
    )
    db.add(historico)

    await db.commit()
    await db.refresh(orc)
    return _to_out(orc)


@router.get("", response_model=dict)
async def listar_orcamentos(
    status_filtro: str | None = Query(None, alias="status"),
    cliente_id: str | None = Query(None),
    q: str | None = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(20, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    stmt = select(Orcamento)
    if status_filtro:
        stmt = stmt.where(Orcamento.status == status_filtro)
    if cliente_id:
        stmt = stmt.where(Orcamento.cliente_id == cliente_id)

    total = await db.scalar(select(func.count()).select_from(stmt.subquery()))
    orcamentos = (await db.scalars(stmt.order_by(Orcamento.criado_em.desc()).offset((page - 1) * per_page).limit(per_page))).all()
    return {"total": total, "page": page, "items": [_to_out(o) for o in orcamentos]}


@router.get("/{orcamento_id}", response_model=OrcamentoOut)
async def detalhe_orcamento(orcamento_id: str, db: AsyncSession = Depends(get_db)):
    orc = await db.get(Orcamento, orcamento_id)
    if not orc:
        raise HTTPException(status_code=404, detail="Orçamento não encontrado")
    return _to_out(orc)


@router.put("/{orcamento_id}", response_model=OrcamentoOut)
async def atualizar_orcamento(
    orcamento_id: str,
    body: OrcamentoUpdate,
    db: AsyncSession = Depends(get_db),
):
    orc = await db.get(Orcamento, orcamento_id)
    if not orc:
        raise HTTPException(status_code=404, detail="Orçamento não encontrado")

    status_atual = StatusOrcamento(orc.status)
    if status_atual not in STATUS_EDITAVEIS:
        raise HTTPException(status_code=409, detail=f"Orçamento com status '{orc.status}' não pode ser editado")

    if body.observacoes is not None:
        orc.observacoes = body.observacoes

    if body.itens is not None:
        for item in orc.itens:
            await db.delete(item)
        for item_data in body.itens:
            db.add(ItemOrcamento(id=str(uuid.uuid4()), orcamento_id=orc.id, **item_data.model_dump()))

    await db.commit()
    await db.refresh(orc)
    return _to_out(orc)


@router.post("/{orcamento_id}/transicao", response_model=OrcamentoOut)
async def transicao_status(
    orcamento_id: str,
    body: TransicaoStatus,
    db: AsyncSession = Depends(get_db),
    user: dict = Depends(get_current_user),
):
    orc = await db.get(Orcamento, orcamento_id)
    if not orc:
        raise HTTPException(status_code=404, detail="Orçamento não encontrado")

    status_atual = StatusOrcamento(orc.status)
    if body.novo_status not in TRANSICOES_VALIDAS.get(status_atual, []):
        raise HTTPException(
            status_code=409,
            detail=f"Transição de '{status_atual}' para '{body.novo_status}' não é permitida"
        )

    historico = HistoricoStatus(
        id=str(uuid.uuid4()),
        orcamento_id=orc.id,
        status_anterior=orc.status,
        novo_status=body.novo_status,
        usuario_email=user.get("email"),
        observacao=body.observacao,
        forma_pagamento=body.forma_pagamento,
    )
    db.add(historico)
    orc.status = body.novo_status

    await db.commit()
    await db.refresh(orc)
    return _to_out(orc)
