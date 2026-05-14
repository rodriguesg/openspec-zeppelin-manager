import uuid
import re
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.auth import get_current_user
from app.models.veiculo import Veiculo
from app.models.orcamento import Orcamento, StatusOrcamento
from app.schemas.veiculo import VeiculoCreate, VeiculoUpdate, VeiculoOut

router = APIRouter(dependencies=[Depends(get_current_user)])

STATUSES_ATIVOS = [StatusOrcamento.em_aprovacao, StatusOrcamento.aprovado, StatusOrcamento.em_execucao]


def _normalizar_placa(placa: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", placa.upper())


@router.post("", response_model=VeiculoOut, status_code=status.HTTP_201_CREATED)
async def criar_veiculo(body: VeiculoCreate, db: AsyncSession = Depends(get_db)):
    placa = _normalizar_placa(body.placa)
    existing = await db.scalar(select(Veiculo).where(Veiculo.placa == placa))
    if existing:
        raise HTTPException(status_code=409, detail=f"Placa já cadastrada. ID: {existing.id}")
    veiculo = Veiculo(id=str(uuid.uuid4()), **{**body.model_dump(), "placa": placa})
    db.add(veiculo)
    await db.commit()
    await db.refresh(veiculo)
    return veiculo


@router.get("", response_model=list[VeiculoOut])
async def buscar_por_placa(placa: str = Query(...), db: AsyncSession = Depends(get_db)):
    normalizada = _normalizar_placa(placa)
    veiculo = await db.scalar(select(Veiculo).where(Veiculo.placa == normalizada))
    if not veiculo:
        raise HTTPException(status_code=404, detail="Veículo não encontrado")
    return [veiculo]


@router.get("/{veiculo_id}", response_model=VeiculoOut)
async def detalhe_veiculo(veiculo_id: str, db: AsyncSession = Depends(get_db)):
    veiculo = await db.get(Veiculo, veiculo_id)
    if not veiculo:
        raise HTTPException(status_code=404, detail="Veículo não encontrado")
    return veiculo


@router.put("/{veiculo_id}", response_model=VeiculoOut)
async def atualizar_veiculo(veiculo_id: str, body: VeiculoUpdate, db: AsyncSession = Depends(get_db)):
    veiculo = await db.get(Veiculo, veiculo_id)
    if not veiculo:
        raise HTTPException(status_code=404, detail="Veículo não encontrado")
    for k, v in body.model_dump(exclude_none=True).items():
        setattr(veiculo, k, v)
    await db.commit()
    await db.refresh(veiculo)
    return veiculo


@router.delete("/{veiculo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def excluir_veiculo(veiculo_id: str, db: AsyncSession = Depends(get_db)):
    veiculo = await db.get(Veiculo, veiculo_id)
    if not veiculo:
        raise HTTPException(status_code=404, detail="Veículo não encontrado")
    ativos = await db.scalar(
        select(func.count(Orcamento.id))
        .where(Orcamento.veiculo_id == veiculo_id)
        .where(Orcamento.status.in_([s.value for s in STATUSES_ATIVOS]))
    )
    if ativos:
        raise HTTPException(status_code=409, detail=f"Veículo possui {ativos} orçamento(s) em aberto")
    await db.delete(veiculo)
    await db.commit()


@router.get("/cliente/{cliente_id}", response_model=list[VeiculoOut])
async def veiculos_por_cliente(cliente_id: str, db: AsyncSession = Depends(get_db)):
    result = await db.scalars(select(Veiculo).where(Veiculo.cliente_id == cliente_id).order_by(Veiculo.modelo))
    return result.all()
