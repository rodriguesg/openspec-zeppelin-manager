## ADDED Requirements

### Requirement: Login com e-mail e senha
O sistema SHALL permitir que usuários da oficina façam login com e-mail e senha gerenciados pelo AWS Cognito.

#### Scenario: Login com credenciais válidas
- **WHEN** o usuário informa e-mail e senha corretos e clica em "Entrar"
- **THEN** o sistema autentica via Cognito, armazena o JWT no cliente e redireciona para o dashboard

#### Scenario: Login com credenciais inválidas
- **WHEN** o usuário informa e-mail ou senha incorretos
- **THEN** o sistema SHALL exibir mensagem de erro "E-mail ou senha inválidos" sem revelar qual campo está errado

#### Scenario: Sessão expirada
- **WHEN** o token JWT do usuário expirar durante o uso da aplicação
- **THEN** o sistema SHALL redirecionar automaticamente para a tela de login e exibir mensagem "Sessão expirada, faça login novamente"

### Requirement: Logout
O sistema SHALL permitir que o usuário encerre sua sessão de forma segura.

#### Scenario: Logout pelo menu
- **WHEN** o usuário clica em "Sair" no menu de usuário
- **THEN** o sistema SHALL invalidar o token localmente, limpar dados de sessão e redirecionar para a tela de login

### Requirement: Recuperação de senha
O sistema SHALL oferecer fluxo de recuperação de senha via e-mail gerenciado pelo Cognito.

#### Scenario: Solicitação de recuperação
- **WHEN** o usuário clica em "Esqueci minha senha" e informa o e-mail cadastrado
- **THEN** o sistema SHALL enviar um código de verificação para o e-mail e exibir tela para inserção do código e nova senha

#### Scenario: Redefinição bem-sucedida
- **WHEN** o usuário insere o código correto e uma nova senha válida
- **THEN** o sistema SHALL atualizar a senha no Cognito e redirecionar para o login com mensagem de confirmação

### Requirement: Proteção de rotas
Todas as rotas da aplicação, exceto a tela de login, SHALL exigir autenticação válida.

#### Scenario: Acesso não autenticado
- **WHEN** um usuário não autenticado tenta acessar qualquer rota protegida
- **THEN** o sistema SHALL redirecionar imediatamente para a tela de login

#### Scenario: Acesso com token válido
- **WHEN** um usuário autenticado acessa qualquer rota protegida
- **THEN** o sistema SHALL exibir o conteúdo da rota normalmente com o header de navegação

### Requirement: Controle de acesso por perfil
O sistema SHALL suportar pelo menos dois perfis: Administrador e Mecânico.

#### Scenario: Administrador acessa configurações
- **WHEN** um usuário com perfil Administrador acessa a área de configurações
- **THEN** o sistema SHALL exibir opções de gerenciamento de usuários e configurações da oficina

#### Scenario: Mecânico tenta acessar configurações
- **WHEN** um usuário com perfil Mecânico tenta acessar a área de configurações restrita
- **THEN** o sistema SHALL exibir mensagem "Acesso não permitido" e manter o usuário na tela atual
