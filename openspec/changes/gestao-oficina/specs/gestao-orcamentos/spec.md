## ADDED Requirements

### Requirement: Criação de orçamento
O sistema SHALL permitir criar orçamentos vinculando cliente, veículo, itens de serviço e peças.

#### Scenario: Criação com dados obrigatórios
- **WHEN** o usuário seleciona cliente, veículo e adiciona pelo menos um item ao orçamento e confirma
- **THEN** o sistema SHALL salvar o orçamento com status inicial "Em Aprovação" e exibir o orçamento criado

#### Scenario: Seleção de veículo filtrada por cliente
- **WHEN** o usuário seleciona um cliente no formulário de orçamento
- **THEN** o sistema SHALL exibir apenas os veículos cadastrados para esse cliente no campo de veículo

#### Scenario: Orçamento sem itens
- **WHEN** o usuário tenta confirmar um orçamento sem nenhum item adicionado
- **THEN** o sistema SHALL exibir mensagem "Adicione pelo menos um item ao orçamento" e impedir o envio

### Requirement: Itens do orçamento
O sistema SHALL permitir adicionar itens de mão de obra e peças ao orçamento com valores individuais.

#### Scenario: Adição de item de mão de obra
- **WHEN** o usuário adiciona um item do tipo "Serviço" com descrição e valor unitário
- **THEN** o sistema SHALL incluir o item na lista e recalcular o total do orçamento

#### Scenario: Adição de item de peça
- **WHEN** o usuário adiciona um item do tipo "Peça" com descrição, quantidade e valor unitário
- **THEN** o sistema SHALL incluir o item, calcular o subtotal (quantidade × valor) e atualizar o total

#### Scenario: Remoção de item
- **WHEN** o usuário remove um item da lista
- **THEN** o sistema SHALL excluir o item e recalcular o total automaticamente

#### Scenario: Cálculo de total
- **WHEN** o usuário visualiza o orçamento
- **THEN** o sistema SHALL exibir o subtotal de serviços, subtotal de peças e o valor total combinado

### Requirement: Listagem de orçamentos
O sistema SHALL exibir lista de orçamentos com filtros por status, cliente e período.

#### Scenario: Listagem padrão
- **WHEN** o usuário acessa a seção de orçamentos
- **THEN** o sistema SHALL exibir lista com número do orçamento, cliente, veículo, data, status e valor total, ordenada por data decrescente

#### Scenario: Filtro por status
- **WHEN** o usuário seleciona um status no filtro
- **THEN** o sistema SHALL exibir apenas os orçamentos com aquele status

#### Scenario: Filtro por cliente
- **WHEN** o usuário busca por nome de cliente no campo de busca
- **THEN** o sistema SHALL filtrar os orçamentos exibindo apenas os do cliente buscado

### Requirement: Visualização de orçamento
O sistema SHALL exibir a página de detalhes de um orçamento com todas as informações e histórico de status.

#### Scenario: Acesso aos detalhes
- **WHEN** o usuário clica em um orçamento na lista
- **THEN** o sistema SHALL exibir número, data, cliente, veículo, lista de itens, total, status atual e histórico de alterações de status

#### Scenario: Versão para impressão/compartilhamento
- **WHEN** o usuário clica em "Imprimir" ou "Exportar PDF"
- **THEN** o sistema SHALL gerar uma versão formatada do orçamento adequada para envio ao cliente

### Requirement: Edição de orçamento
O sistema SHALL permitir editar orçamentos enquanto ainda estiverem em status editável.

#### Scenario: Edição de orçamento em aprovação
- **WHEN** o usuário edita um orçamento com status "Em Aprovação"
- **THEN** o sistema SHALL permitir alterar itens, valores e observações

#### Scenario: Edição de orçamento em execução ou posterior
- **WHEN** o usuário tenta editar um orçamento com status "Em Execução", "Executado" ou "Pagamento Recebido"
- **THEN** o sistema SHALL bloquear a edição e exibir mensagem explicativa

### Requirement: Número automático de orçamento
O sistema SHALL gerar automaticamente um número sequencial único para cada orçamento.

#### Scenario: Geração do número
- **WHEN** um novo orçamento é criado
- **THEN** o sistema SHALL atribuir automaticamente um número sequencial no formato ORC-XXXXXX (ex: ORC-000001)
