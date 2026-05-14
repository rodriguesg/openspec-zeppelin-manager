"""initial schema

Revision ID: 0001
Revises:
Create Date: 2026-05-14
"""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "clientes",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("nome", sa.String(200), nullable=False),
        sa.Column("telefone", sa.String(20), nullable=False),
        sa.Column("email", sa.String(200)),
        sa.Column("cpf_cnpj", sa.String(20), unique=True),
        sa.Column("endereco", sa.Text()),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("atualizado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
    )

    op.create_table(
        "veiculos",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("cliente_id", sa.String(36), sa.ForeignKey("clientes.id"), nullable=False),
        sa.Column("placa", sa.String(10), nullable=False, unique=True),
        sa.Column("marca", sa.String(100), nullable=False),
        sa.Column("modelo", sa.String(100), nullable=False),
        sa.Column("ano", sa.Integer(), nullable=False),
        sa.Column("cor", sa.String(50)),
        sa.Column("combustivel", sa.String(30)),
        sa.Column("observacoes", sa.Text()),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("atualizado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
    )
    op.create_index("ix_veiculos_cliente_id", "veiculos", ["cliente_id"])

    op.create_table(
        "orcamentos",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("numero", sa.String(12), nullable=False, unique=True),
        sa.Column("cliente_id", sa.String(36), sa.ForeignKey("clientes.id"), nullable=False),
        sa.Column("veiculo_id", sa.String(36), sa.ForeignKey("veiculos.id"), nullable=False),
        sa.Column("status", sa.String(30), nullable=False, server_default="em_aprovacao"),
        sa.Column("observacoes", sa.Text()),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column("atualizado_em", sa.DateTime(timezone=True), server_default=sa.func.now(), onupdate=sa.func.now()),
    )
    op.create_index("ix_orcamentos_cliente_id", "orcamentos", ["cliente_id"])
    op.create_index("ix_orcamentos_veiculo_id", "orcamentos", ["veiculo_id"])
    op.create_index("ix_orcamentos_status", "orcamentos", ["status"])

    op.create_table(
        "itens_orcamento",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("orcamento_id", sa.String(36), sa.ForeignKey("orcamentos.id"), nullable=False),
        sa.Column("tipo", sa.String(10), nullable=False),
        sa.Column("descricao", sa.String(300), nullable=False),
        sa.Column("quantidade", sa.Numeric(10, 2), nullable=False, server_default="1"),
        sa.Column("valor_unitario", sa.Numeric(12, 2), nullable=False),
    )
    op.create_index("ix_itens_orcamento_id", "itens_orcamento", ["orcamento_id"])

    op.create_table(
        "historico_status",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("orcamento_id", sa.String(36), sa.ForeignKey("orcamentos.id"), nullable=False),
        sa.Column("status_anterior", sa.String(30)),
        sa.Column("novo_status", sa.String(30), nullable=False),
        sa.Column("usuario_email", sa.String(200)),
        sa.Column("observacao", sa.Text()),
        sa.Column("forma_pagamento", sa.String(50)),
        sa.Column("criado_em", sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_index("ix_historico_orcamento_id", "historico_status", ["orcamento_id"])


def downgrade() -> None:
    op.drop_table("historico_status")
    op.drop_table("itens_orcamento")
    op.drop_table("orcamentos")
    op.drop_table("veiculos")
    op.drop_table("clientes")
