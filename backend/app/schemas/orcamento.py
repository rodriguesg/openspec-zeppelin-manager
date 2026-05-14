from datetime import datetime
from decimal import Decimal
from typing import Annotated
from pydantic import BaseModel, PlainSerializer

from app.models.orcamento import StatusOrcamento, TipoItem

DecimalOut = Annotated[Decimal, PlainSerializer(float, return_type=float, when_used="json")]


class ItemOrcamentoCreate(BaseModel):
    tipo: TipoItem
    descricao: str
    quantidade: Decimal = Decimal("1")
    valor_unitario: Decimal


class ItemOrcamentoOut(BaseModel):
    id: str
    tipo: TipoItem
    descricao: str
    quantidade: DecimalOut
    valor_unitario: DecimalOut
    subtotal: DecimalOut

    model_config = {"from_attributes": True}


class HistoricoStatusOut(BaseModel):
    id: str
    status_anterior: str | None
    novo_status: str
    usuario_email: str | None
    observacao: str | None
    forma_pagamento: str | None
    criado_em: datetime

    model_config = {"from_attributes": True}


class OrcamentoCreate(BaseModel):
    cliente_id: str
    veiculo_id: str
    observacoes: str | None = None
    itens: list[ItemOrcamentoCreate]


class OrcamentoUpdate(BaseModel):
    observacoes: str | None = None
    itens: list[ItemOrcamentoCreate] | None = None


class TransicaoStatus(BaseModel):
    novo_status: StatusOrcamento
    observacao: str | None = None
    forma_pagamento: str | None = None


class OrcamentoResumido(BaseModel):
    id: str
    numero: str
    status: str
    criado_em: datetime

    model_config = {"from_attributes": True}


class OrcamentoOut(BaseModel):
    id: str
    numero: str
    cliente_id: str
    veiculo_id: str
    status: str
    observacoes: str | None
    criado_em: datetime
    atualizado_em: datetime
    itens: list[ItemOrcamentoOut] = []
    historico: list[HistoricoStatusOut] = []
    total_servicos: DecimalOut = Decimal("0")
    total_pecas: DecimalOut = Decimal("0")
    total: DecimalOut = Decimal("0")

    model_config = {"from_attributes": True}
