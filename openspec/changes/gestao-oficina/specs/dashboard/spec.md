## ADDED Requirements

### Requirement: Visão geral dos orçamentos ativos
O sistema SHALL exibir no dashboard um resumo dos orçamentos em andamento agrupados por status.

#### Scenario: Contadores por status
- **WHEN** o usuário acessa o dashboard
- **THEN** o sistema SHALL exibir cartões com a contagem de orçamentos em cada status: Em Aprovação, Aprovado, Em Execução, Executado aguardando pagamento

#### Scenario: Acesso rápido por status
- **WHEN** o usuário clica no cartão de um status no dashboard
- **THEN** o sistema SHALL navegar para a lista de orçamentos já filtrada por aquele status

### Requirement: Lista de orçamentos recentes
O sistema SHALL exibir no dashboard os orçamentos mais recentes ou com maior urgência.

#### Scenario: Orçamentos recentes
- **WHEN** o usuário visualiza o dashboard
- **THEN** o sistema SHALL exibir os últimos 10 orçamentos criados ou atualizados, com número, cliente, veículo, status e valor

#### Scenario: Destaque para pendências
- **WHEN** existem orçamentos com status "Em Aprovação" há mais de 2 dias
- **THEN** o sistema SHALL destacá-los visualmente na lista com indicador de "Aguardando resposta"

### Requirement: Indicadores financeiros básicos
O sistema SHALL exibir indicadores de faturamento do período corrente no dashboard.

#### Scenario: Total recebido no mês
- **WHEN** o usuário acessa o dashboard
- **THEN** o sistema SHALL exibir o valor total de orçamentos com status "Pagamento Recebido" no mês corrente

#### Scenario: Total em aberto
- **WHEN** o usuário acessa o dashboard
- **THEN** o sistema SHALL exibir o valor total dos orçamentos em andamento (Em Aprovação, Aprovado, Em Execução, Executado)

### Requirement: Ações rápidas no dashboard
O sistema SHALL oferecer atalhos para as ações mais frequentes diretamente no dashboard.

#### Scenario: Novo orçamento pelo dashboard
- **WHEN** o usuário clica no botão de ação rápida "Novo Orçamento"
- **THEN** o sistema SHALL navegar diretamente para o formulário de criação de orçamento

#### Scenario: Busca rápida de cliente ou veículo
- **WHEN** o usuário digita no campo de busca rápida do dashboard
- **THEN** o sistema SHALL sugerir clientes e veículos correspondentes ao texto digitado

### Requirement: Dados atualizados em tempo real
O sistema SHALL exibir dados atualizados sem necessidade de recarregar a página manualmente.

#### Scenario: Atualização automática dos contadores
- **WHEN** o dashboard está aberto e um orçamento tem seu status alterado por outro usuário
- **THEN** o sistema SHALL atualizar os contadores e a lista em até 60 segundos sem interação do usuário
