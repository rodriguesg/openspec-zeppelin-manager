import uuid
from decimal import Decimal
from datetime import datetime
from enum import Enum
from sqlalchemy import String, Text, DateTime, ForeignKey, Numeric, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class StatusOrcamento(str, Enum):
    em_aprovacao = "em_aprovacao"
    aprovado = "aprovado"
    em_execucao = "em_execucao"
    executado = "executado"
    pagamento_recebido = "pagamento_recebido"
    rejeitado = "rejeitado"
    cancelado = "cancelado"


class TipoItem(str, Enum):
    servico = "servico"
    peca = "peca"


TRANSICOES_VALIDAS: dict[StatusOrcamento, list[StatusOrcamento]] = {
    StatusOrcamento.em_aprovacao: [StatusOrcamento.aprovado, StatusOrcamento.rejeitado, StatusOrcamento.cancelado],
    StatusOrcamento.aprovado: [StatusOrcamento.em_execucao, StatusOrcamento.cancelado],
    StatusOrcamento.em_execucao: [StatusOrcamento.executado, StatusOrcamento.cancelado],
    StatusOrcamento.executado: [StatusOrcamento.pagamento_recebido],
    StatusOrcamento.pagamento_recebido: [],
    StatusOrcamento.rejeitado: [],
    StatusOrcamento.cancelado: [],
}

STATUS_EDITAVEIS = {StatusOrcamento.em_aprovacao, StatusOrcamento.aprovado}


class Orcamento(Base):
    __tablename__ = "orcamentos"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    numero: Mapped[str] = mapped_column(String(12), nullable=False, unique=True)
    cliente_id: Mapped[str] = mapped_column(String(36), ForeignKey("clientes.id"), nullable=False)
    veiculo_id: Mapped[str] = mapped_column(String(36), ForeignKey("veiculos.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default=StatusOrcamento.em_aprovacao)
    observacoes: Mapped[str | None] = mapped_column(Text())
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    atualizado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    cliente: Mapped["Cliente"] = relationship("Cliente", back_populates="orcamentos")
    veiculo: Mapped["Veiculo"] = relationship("Veiculo", back_populates="orcamentos")
    itens: Mapped[list["ItemOrcamento"]] = relationship("ItemOrcamento", back_populates="orcamento", lazy="selectin", cascade="all, delete-orphan")
    historico: Mapped[list["HistoricoStatus"]] = relationship("HistoricoStatus", back_populates="orcamento", lazy="selectin", order_by="HistoricoStatus.criado_em")


class ItemOrcamento(Base):
    __tablename__ = "itens_orcamento"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    orcamento_id: Mapped[str] = mapped_column(String(36), ForeignKey("orcamentos.id"), nullable=False)
    tipo: Mapped[str] = mapped_column(String(10), nullable=False)
    descricao: Mapped[str] = mapped_column(String(300), nullable=False)
    quantidade: Mapped[Decimal] = mapped_column(Numeric(10, 2), nullable=False, default=Decimal("1"))
    valor_unitario: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)

    orcamento: Mapped["Orcamento"] = relationship("Orcamento", back_populates="itens")

    @property
    def subtotal(self) -> Decimal:
        return self.quantidade * self.valor_unitario


class HistoricoStatus(Base):
    __tablename__ = "historico_status"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    orcamento_id: Mapped[str] = mapped_column(String(36), ForeignKey("orcamentos.id"), nullable=False)
    status_anterior: Mapped[str | None] = mapped_column(String(30))
    novo_status: Mapped[str] = mapped_column(String(30), nullable=False)
    usuario_email: Mapped[str | None] = mapped_column(String(200))
    observacao: Mapped[str | None] = mapped_column(Text())
    forma_pagamento: Mapped[str | None] = mapped_column(String(50))
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())

    orcamento: Mapped["Orcamento"] = relationship("Orcamento", back_populates="historico")
