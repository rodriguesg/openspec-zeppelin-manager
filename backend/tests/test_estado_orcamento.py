import pytest
from app.models.orcamento import StatusOrcamento, TRANSICOES_VALIDAS, STATUS_EDITAVEIS


def test_transicoes_validas():
    assert StatusOrcamento.aprovado in TRANSICOES_VALIDAS[StatusOrcamento.em_aprovacao]
    assert StatusOrcamento.em_execucao in TRANSICOES_VALIDAS[StatusOrcamento.aprovado]
    assert StatusOrcamento.executado in TRANSICOES_VALIDAS[StatusOrcamento.em_execucao]
    assert StatusOrcamento.pagamento_recebido in TRANSICOES_VALIDAS[StatusOrcamento.executado]


def test_transicoes_invalidas():
    assert StatusOrcamento.em_aprovacao not in TRANSICOES_VALIDAS[StatusOrcamento.pagamento_recebido]
    assert StatusOrcamento.pagamento_recebido not in TRANSICOES_VALIDAS[StatusOrcamento.rejeitado]
    assert StatusOrcamento.em_execucao not in TRANSICOES_VALIDAS[StatusOrcamento.em_aprovacao]


def test_status_terminal_sem_transicoes():
    terminais = [StatusOrcamento.pagamento_recebido, StatusOrcamento.rejeitado, StatusOrcamento.cancelado]
    for s in terminais:
        assert TRANSICOES_VALIDAS[s] == [], f"{s} deveria ser terminal"


def test_cancelamento_permitido_em_abertos():
    abertos = [StatusOrcamento.em_aprovacao, StatusOrcamento.aprovado, StatusOrcamento.em_execucao]
    for s in abertos:
        assert StatusOrcamento.cancelado in TRANSICOES_VALIDAS[s], f"{s} deveria permitir cancelamento"


def test_status_editaveis():
    assert StatusOrcamento.em_aprovacao in STATUS_EDITAVEIS
    assert StatusOrcamento.aprovado in STATUS_EDITAVEIS
    assert StatusOrcamento.em_execucao not in STATUS_EDITAVEIS
    assert StatusOrcamento.pagamento_recebido not in STATUS_EDITAVEIS
