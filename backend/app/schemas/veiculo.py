from datetime import datetime
from pydantic import BaseModel, field_validator
import re


def _normalizar_placa(placa: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", placa.upper())


class VeiculoBase(BaseModel):
    placa: str
    marca: str
    modelo: str
    ano: int
    cor: str | None = None
    combustivel: str | None = None
    observacoes: str | None = None

    @field_validator("placa")
    @classmethod
    def normalizar_placa(cls, v: str) -> str:
        return _normalizar_placa(v)


class VeiculoCreate(VeiculoBase):
    cliente_id: str


class VeiculoUpdate(BaseModel):
    marca: str | None = None
    modelo: str | None = None
    ano: int | None = None
    cor: str | None = None
    combustivel: str | None = None
    observacoes: str | None = None


class VeiculoResumido(BaseModel):
    id: str
    placa: str
    marca: str
    modelo: str
    ano: int

    model_config = {"from_attributes": True}


class VeiculoOut(VeiculoBase):
    id: str
    cliente_id: str
    criado_em: datetime

    model_config = {"from_attributes": True}
