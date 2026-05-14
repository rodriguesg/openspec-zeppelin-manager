## ADDED Requirements

### Requirement: Cadastro de cliente
O sistema SHALL permitir cadastrar clientes com os dados necessários para identificação e contato.

#### Scenario: Cadastro com dados obrigatórios
- **WHEN** o usuário preenche nome completo e telefone e confirma o cadastro
- **THEN** o sistema SHALL salvar o cliente e redirecionar para a página de detalhes do cliente recém-criado

#### Scenario: Cadastro com CPF/CNPJ duplicado
- **WHEN** o usuário tenta cadastrar um cliente com CPF ou CNPJ já existente no sistema
- **THEN** o sistema SHALL exibir mensagem "CPF/CNPJ já cadastrado" e oferecer link para o cliente existente

#### Scenario: Campos obrigatórios ausentes
- **WHEN** o usuário tenta confirmar o cadastro sem preencher nome ou telefone
- **THEN** o sistema SHALL destacar os campos obrigatórios vazios e impedir o envio

### Requirement: Listagem de clientes
O sistema SHALL exibir lista paginada de clientes com busca e filtros.

#### Scenario: Listagem padrão
- **WHEN** o usuário acessa a seção de clientes
- **THEN** o sistema SHALL exibir lista com nome, telefone e quantidade de veículos cadastrados, ordenada por nome

#### Scenario: Busca por nome ou telefone
- **WHEN** o usuário digita no campo de busca
- **THEN** o sistema SHALL filtrar em tempo real exibindo apenas clientes cujo nome ou telefone contenham o texto digitado

#### Scenario: Lista vazia
- **WHEN** nenhum cliente está cadastrado ou a busca não retorna resultados
- **THEN** o sistema SHALL exibir mensagem amigável "Nenhum cliente encontrado" com botão de novo cadastro

### Requirement: Edição de cliente
O sistema SHALL permitir editar os dados de um cliente cadastrado.

#### Scenario: Edição bem-sucedida
- **WHEN** o usuário altera dados do cliente e confirma
- **THEN** o sistema SHALL salvar as alterações e exibir mensagem de confirmação "Cliente atualizado com sucesso"

#### Scenario: Cancelamento de edição
- **WHEN** o usuário cancela a edição sem salvar
- **THEN** o sistema SHALL descartar as alterações e retornar aos dados originais do cliente

### Requirement: Visualização de detalhes do cliente
O sistema SHALL exibir página de detalhes do cliente com histórico de veículos e orçamentos.

#### Scenario: Acesso aos detalhes
- **WHEN** o usuário clica em um cliente na lista
- **THEN** o sistema SHALL exibir todos os dados do cliente, lista de veículos vinculados e histórico de orçamentos

#### Scenario: Acesso a orçamento pelo cliente
- **WHEN** o usuário clica em um orçamento na lista de histórico do cliente
- **THEN** o sistema SHALL navegar para a página de detalhes desse orçamento

### Requirement: Exclusão de cliente
O sistema SHALL permitir excluir clientes que não possuam orçamentos ativos.

#### Scenario: Exclusão de cliente sem orçamentos ativos
- **WHEN** o usuário solicita exclusão de um cliente sem orçamentos em andamento e confirma
- **THEN** o sistema SHALL remover o cliente e exibir confirmação "Cliente removido com sucesso"

#### Scenario: Tentativa de excluir cliente com orçamentos ativos
- **WHEN** o usuário tenta excluir um cliente com orçamentos nos status Em Aprovação, Aprovado ou Em Execução
- **THEN** o sistema SHALL impedir a exclusão e exibir mensagem explicando que existem orçamentos em aberto
