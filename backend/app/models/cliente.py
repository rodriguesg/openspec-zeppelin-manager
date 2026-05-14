import uuid
from datetime import datetime
from sqlalchemy import String, Text, DateTime, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class Cliente(Base):
    __tablename__ = "clientes"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    nome: Mapped[str] = mapped_column(String(200), nullable=False)
    telefone: Mapped[str] = mapped_column(String(20), nullable=False)
    email: Mapped[str | None] = mapped_column(String(200))
    cpf_cnpj: Mapped[str | None] = mapped_column(String(20), unique=True)
    endereco: Mapped[str | None] = mapped_column(Text())
    criado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    atualizado_em: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    veiculos: Mapped[list["Veiculo"]] = relationship("Veiculo", back_populates="cliente", lazy="selectin")
    orcamentos: Mapped[list["Orcamento"]] = relationship("Orcamento", back_populates="cliente", lazy="selectin")
