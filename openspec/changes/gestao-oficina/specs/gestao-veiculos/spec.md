## ADDED Requirements

### Requirement: Cadastro de veículo vinculado a cliente
O sistema SHALL permitir cadastrar veículos vinculados a um cliente existente.

#### Scenario: Cadastro com dados obrigatórios
- **WHEN** o usuário informa placa, modelo, marca e ano e confirma o cadastro
- **THEN** o sistema SHALL salvar o veículo vinculado ao cliente selecionado e exibir confirmação

#### Scenario: Placa duplicada
- **WHEN** o usuário tenta cadastrar um veículo com placa já existente no sistema
- **THEN** o sistema SHALL exibir mensagem "Placa já cadastrada" e oferecer link para o veículo existente

#### Scenario: Cadastro a partir da ficha do cliente
- **WHEN** o usuário clica em "Adicionar veículo" na página de detalhes de um cliente
- **THEN** o sistema SHALL abrir o formulário de cadastro com o cliente já pré-selecionado

### Requirement: Dados do veículo
O sistema SHALL armazenar as informações essenciais de identificação e caracterização do veículo.

#### Scenario: Campos suportados
- **WHEN** o usuário preenche o formulário de cadastro de veículo
- **THEN** o sistema SHALL aceitar os campos: placa (obrigatório), marca (obrigatório), modelo (obrigatório), ano (obrigatório), cor, combustível e observações gerais

#### Scenario: Validação de placa
- **WHEN** o usuário insere uma placa no formato antigo (AAA-9999) ou Mercosul (AAA9A99)
- **THEN** o sistema SHALL aceitar ambos os formatos e normalizar para maiúsculas sem traço

### Requirement: Busca de veículo por placa
O sistema SHALL permitir buscar veículos pela placa diretamente.

#### Scenario: Busca com resultado encontrado
- **WHEN** o usuário digita uma placa no campo de busca global ou na seção de veículos
- **THEN** o sistema SHALL exibir o veículo correspondente com nome do proprietário e link para o perfil do cliente

#### Scenario: Busca sem resultado
- **WHEN** a placa digitada não existe no sistema
- **THEN** o sistema SHALL exibir "Veículo não encontrado" com botão de novo cadastro

### Requirement: Listagem de veículos por cliente
O sistema SHALL exibir os veículos de um cliente na sua página de detalhes.

#### Scenario: Visualização de veículos do cliente
- **WHEN** o usuário acessa a página de detalhes de um cliente
- **THEN** o sistema SHALL exibir todos os veículos vinculados com placa, modelo, marca e ano

#### Scenario: Acesso ao histórico do veículo
- **WHEN** o usuário clica em um veículo na lista do cliente
- **THEN** o sistema SHALL exibir os dados completos do veículo e o histórico de orçamentos associados

### Requirement: Edição de veículo
O sistema SHALL permitir editar os dados de um veículo cadastrado.

#### Scenario: Edição bem-sucedida
- **WHEN** o usuário altera dados do veículo e confirma
- **THEN** o sistema SHALL salvar as alterações e exibir mensagem "Veículo atualizado com sucesso"

### Requirement: Exclusão de veículo
O sistema SHALL permitir excluir veículos sem orçamentos ativos.

#### Scenario: Exclusão de veículo sem orçamentos ativos
- **WHEN** o usuário solicita exclusão de um veículo sem orçamentos em andamento e confirma
- **THEN** o sistema SHALL remover o veículo e exibir confirmação

#### Scenario: Tentativa de excluir veículo com orçamentos ativos
- **WHEN** o usuário tenta excluir um veículo que possui orçamentos com status Em Aprovação, Aprovado ou Em Execução
- **THEN** o sistema SHALL impedir a exclusão e informar o motivo
