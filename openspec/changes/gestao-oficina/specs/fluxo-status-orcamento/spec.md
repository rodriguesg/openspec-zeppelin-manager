## ADDED Requirements

### Requirement: Estados do orçamento
O sistema SHALL gerenciar o ciclo de vida dos orçamentos por meio de estados bem definidos e transições controladas.

#### Scenario: Estado inicial
- **WHEN** um novo orçamento é criado
- **THEN** o sistema SHALL definir automaticamente o status como "Em Aprovação"

#### Scenario: Exibição do status atual
- **WHEN** o usuário visualiza um orçamento
- **THEN** o sistema SHALL exibir o status atual com destaque visual (cor e ícone distintos por status)

### Requirement: Transições de status válidas
O sistema SHALL permitir apenas transições de status na sequência definida pelo fluxo de trabalho.

#### Scenario: Aprovação do orçamento
- **WHEN** o usuário clica em "Aprovar" em um orçamento com status "Em Aprovação"
- **THEN** o sistema SHALL alterar o status para "Aprovado" e registrar data e usuário da aprovação

#### Scenario: Início da execução
- **WHEN** o usuário clica em "Iniciar Execução" em um orçamento "Aprovado"
- **THEN** o sistema SHALL alterar o status para "Em Execução" e registrar data e usuário

#### Scenario: Conclusão da execução
- **WHEN** o usuário clica em "Marcar como Executado" em um orçamento "Em Execução"
- **THEN** o sistema SHALL alterar o status para "Executado" e registrar data e usuário

#### Scenario: Registro de pagamento
- **WHEN** o usuário clica em "Confirmar Pagamento" em um orçamento "Executado"
- **THEN** o sistema SHALL alterar o status para "Pagamento Recebido" e registrar data, usuário e forma de pagamento

#### Scenario: Rejeição do orçamento
- **WHEN** o usuário clica em "Rejeitar" em um orçamento "Em Aprovação"
- **THEN** o sistema SHALL alterar o status para "Rejeitado" e opcionalmente registrar o motivo da rejeição

#### Scenario: Transição inválida bloqueada
- **WHEN** o usuário tenta realizar uma transição não permitida (ex: de "Pagamento Recebido" para qualquer outro status)
- **THEN** o sistema SHALL impedir a ação e exibir mensagem "Esta transição de status não é permitida"

### Requirement: Histórico de status
O sistema SHALL manter registro completo de todas as alterações de status de um orçamento.

#### Scenario: Registro automático de mudança
- **WHEN** o status de um orçamento é alterado
- **THEN** o sistema SHALL registrar automaticamente: status anterior, novo status, data/hora e usuário responsável

#### Scenario: Visualização do histórico
- **WHEN** o usuário acessa os detalhes de um orçamento
- **THEN** o sistema SHALL exibir o histórico completo de alterações de status em ordem cronológica

### Requirement: Confirmação antes de transições críticas
O sistema SHALL solicitar confirmação do usuário antes de aplicar transições irreversíveis.

#### Scenario: Confirmação de aprovação
- **WHEN** o usuário clica em "Aprovar" um orçamento
- **THEN** o sistema SHALL exibir diálogo de confirmação com o valor total antes de aplicar a transição

#### Scenario: Confirmação de pagamento
- **WHEN** o usuário clica em "Confirmar Pagamento"
- **THEN** o sistema SHALL exibir diálogo solicitando a forma de pagamento (dinheiro, cartão, PIX, etc.) e confirmação

### Requirement: Indicadores visuais de status
O sistema SHALL usar cores e ícones distintos para cada status na interface.

#### Scenario: Paleta de cores por status
- **WHEN** o status de um orçamento é exibido em qualquer tela (lista, detalhes, dashboard)
- **THEN** o sistema SHALL aplicar: amarelo/laranja para "Em Aprovação", azul para "Aprovado", roxo para "Em Execução", verde para "Executado", verde escuro para "Pagamento Recebido", vermelho para "Rejeitado"

### Requirement: Cancelamento de orçamento
O sistema SHALL permitir cancelar orçamentos que ainda não foram finalizados.

#### Scenario: Cancelamento de orçamento em aberto
- **WHEN** o usuário cancela um orçamento com status "Em Aprovação" ou "Aprovado"
- **THEN** o sistema SHALL mover o orçamento para o status "Cancelado" e solicitar o motivo do cancelamento

#### Scenario: Cancelamento de orçamento em execução
- **WHEN** o usuário tenta cancelar um orçamento com status "Em Execução"
- **THEN** o sistema SHALL exibir aviso de que o serviço já está em andamento e exigir confirmação explícita antes de cancelar
