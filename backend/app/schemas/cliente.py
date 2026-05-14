from datetime import datetime
from pydantic import BaseModel, EmailStr


class ClienteBase(BaseModel):
    nome: str
    telefone: str
    email: str | None = None
    cpf_cnpj: str | None = None
    endereco: str | None = None


class ClienteCreate(ClienteBase):
    pass


class ClienteUpdate(BaseModel):
    nome: str | None = None
    telefone: str | None = None
    email: str | None = None
    cpf_cnpj: str | None = None
    endereco: str | None = None


class ClienteOut(ClienteBase):
    id: str
    criado_em: datetime

    model_config = {"from_attributes": True}


class ClienteDetalhe(ClienteOut):
    veiculos: list["VeiculoResumido"] = []
    orcamentos: list["OrcamentoResumido"] = []


from app.schemas.veiculo import VeiculoResumido
from app.schemas.orcamento import OrcamentoResumido

ClienteDetalhe.model_rebuild()
