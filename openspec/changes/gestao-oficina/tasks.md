## 1. Infraestrutura AWS (Terraform)

- [x] 1.1 Criar estrutura de diretórios: `infra/terraform/bootstrap/` e `infra/terraform/modules/{networking,auth,database,lambda,frontend}/`
- [x] 1.2 Criar `bootstrap/main.tf` com S3 bucket (versionamento habilitado) e tabela DynamoDB (billing mode PAY_PER_REQUEST) para state remoto — aplicar manualmente uma vez com state local
- [x] 1.3 Criar `backend.tf` no root module configurando S3 + DynamoDB como backend do Terraform state
- [x] 1.4 Criar módulo `networking`: VPC (10.0.0.0/16), 2 subnets públicas em AZs distintas, Internet Gateway, route table pública, security group do RDS (ingress 5432 aberto para 0.0.0.0/0, egress liberado)
- [x] 1.5 Criar módulo `auth`: Cognito User Pool com atributo customizado `perfil` (admin/mecanico), política de senha forte, App Client sem secret (SPA)
- [x] 1.6 Criar módulo `database`: RDS PostgreSQL 15, instância `db.t3.micro`, `publicly_accessible = true`, `multi_az = false`, storage 20 GB gp2, SSL obrigatório via parameter group (`rds.force_ssl = 1`), DB subnet group usando subnets públicas do módulo networking
- [x] 1.7 Criar módulo `lambda`: IAM role com policies para SSM (GetParameter), CloudWatch Logs (CreateLogGroup, PutLogEvents) e VPC read (não anexar Lambda à VPC); placeholder de função Lambda (arquivo zip com handler mínimo)
- [x] 1.8 Criar módulo `lambda`: API Gateway HTTP API integrado com Lambda via proxy, CORS habilitado para domínio CloudFront, stage `$default` com auto-deploy
- [x] 1.9 Criar módulo `frontend`: S3 bucket (block public access habilitado), CloudFront distribution com Origin Access Control (OAC), política de bucket permitindo acesso apenas via CloudFront, cache behavior padrão com SPA fallback (403/404 → index.html)
- [x] 1.10 Criar `main.tf` root chamando todos os módulos com outputs encadeados (ex: subnet IDs do networking → database), `variables.tf` com região e prefixo de ambiente, `outputs.tf` expondo URL da API, domínio CloudFront, User Pool ID e Client ID
- [x] 1.11 Após primeiro `terraform apply`, popular SSM Parameter Store com parâmetros SecureString: `/gestao-oficina/db-url`, `/gestao-oficina/db-password`, `/gestao-oficina/cognito-user-pool-id`, `/gestao-oficina/cognito-client-id`
- [x] 1.12 Configurar GitHub Actions: job `test` (pytest + eslint) → job `deploy-backend` (zip Lambda + aws lambda update-function-code) → job `deploy-frontend` (npm run build + aws s3 sync + CloudFront invalidation)

## 2. Backend Python (FastAPI)

- [x] 2.1 Criar projeto FastAPI com estrutura de módulos (auth, clientes, veiculos, orcamentos)
- [x] 2.2 Configurar leitura de credenciais do banco via SSM Parameter Store no startup da aplicação (boto3 + cache em variável de módulo)
- [x] 2.3 Configurar conexão com RDS via SQLAlchemy + asyncpg com `sslmode=require` na connection string
- [x] 2.4 Configurar Alembic para migrations de banco de dados
- [x] 2.5 Criar migration inicial com tabelas: clientes, veiculos, orcamentos, itens_orcamento, historico_status
- [x] 2.6 Implementar middleware de autenticação JWT com validação via Cognito JWKS (buscar public keys do endpoint `/.well-known/jwks.json` com cache local)
- [x] 2.7 Implementar middleware de autorização por perfil (admin/mecanico) lendo claim customizado do token
- [x] 2.8 Configurar handler Lambda (Mangum) para servir o FastAPI
- [x] 2.9 Adicionar CORS para o domínio CloudFront (lido do SSM ou variável de ambiente)

## 3. API de Clientes

- [x] 3.1 Criar modelo Pydantic e SQLAlchemy para Cliente (nome, telefone, email, cpf_cnpj, endereco)
- [x] 3.2 Implementar endpoint POST /clientes — cadastro de cliente com validação de CPF/CNPJ único
- [x] 3.3 Implementar endpoint GET /clientes — listagem paginada com busca por nome/telefone
- [x] 3.4 Implementar endpoint GET /clientes/{id} — detalhes do cliente com veículos e orçamentos
- [x] 3.5 Implementar endpoint PUT /clientes/{id} — atualização de dados do cliente
- [x] 3.6 Implementar endpoint DELETE /clientes/{id} — exclusão com validação de orçamentos ativos

## 4. API de Veículos

- [x] 4.1 Criar modelo Pydantic e SQLAlchemy para Veículo (placa, marca, modelo, ano, cor, combustivel, obs)
- [x] 4.2 Implementar endpoint POST /veiculos — cadastro com validação de placa única e vinculação a cliente
- [x] 4.3 Implementar endpoint GET /veiculos — busca por placa
- [x] 4.4 Implementar endpoint GET /clientes/{id}/veiculos — listar veículos de um cliente
- [x] 4.5 Implementar endpoint GET /veiculos/{id} — detalhes do veículo com histórico de orçamentos
- [x] 4.6 Implementar endpoint PUT /veiculos/{id} — atualização de dados do veículo
- [x] 4.7 Implementar endpoint DELETE /veiculos/{id} — exclusão com validação de orçamentos ativos
- [x] 4.8 Implementar normalização de placa (maiúsculas, sem traço) na criação e busca

## 5. API de Orçamentos e Fluxo de Status

- [x] 5.1 Criar modelo Pydantic e SQLAlchemy para Orcamento com geração de número ORC-XXXXXX
- [x] 5.2 Criar modelo para ItemOrcamento (tipo: servico/peca, descricao, qtd, valor_unitario)
- [x] 5.3 Criar modelo para HistoricoStatus (status_anterior, novo_status, data, usuario, observacao)
- [x] 5.4 Implementar endpoint POST /orcamentos — criação com status inicial "Em Aprovação"
- [x] 5.5 Implementar endpoint GET /orcamentos — listagem com filtros por status, cliente, período
- [x] 5.6 Implementar endpoint GET /orcamentos/{id} — detalhes com itens e histórico de status
- [x] 5.7 Implementar endpoint PUT /orcamentos/{id} — edição de itens (apenas status editáveis)
- [x] 5.8 Implementar endpoint POST /orcamentos/{id}/transicao — mudança de status com validação de transições permitidas
- [x] 5.9 Implementar máquina de estados: Em Aprovação → Aprovado → Em Execução → Executado → Pagamento Recebido (+ Rejeitado e Cancelado)
- [x] 5.10 Registrar automaticamente entrada no histórico a cada mudança de status

## 6. Frontend React — Setup e Autenticação

- [x] 6.1 Criar projeto React com Vite, TypeScript, Tailwind CSS e shadcn/ui
- [x] 6.2 Configurar react-router-dom com rotas protegidas (PrivateRoute)
- [x] 6.3 Integrar AWS Amplify (ou amazon-cognito-identity-js) para autenticação Cognito
- [x] 6.4 Criar tela de Login com campos e-mail e senha, tratamento de erros
- [x] 6.5 Criar fluxo de recuperação de senha (solicitar código → inserir código + nova senha)
- [x] 6.6 Implementar interceptor Axios para incluir JWT em todas as requisições à API
- [x] 6.7 Implementar lógica de refresh de token e redirecionamento em caso de expiração
- [x] 6.8 Criar layout base da aplicação (sidebar de navegação, header com usuário logado e botão de sair)

## 7. Frontend — Módulo de Clientes

- [x] 7.1 Criar página de listagem de clientes com tabela paginada e campo de busca
- [x] 7.2 Criar formulário de cadastro/edição de cliente com validação de campos
- [x] 7.3 Criar página de detalhes do cliente com seções de veículos e histórico de orçamentos
- [x] 7.4 Implementar confirmação de exclusão de cliente com verificação de orçamentos ativos

## 8. Frontend — Módulo de Veículos

- [x] 8.1 Criar página de busca de veículo por placa
- [x] 8.2 Criar formulário de cadastro/edição de veículo com seleção de cliente e validação de placa
- [x] 8.3 Criar página de detalhes do veículo com histórico de orçamentos
- [x] 8.4 Implementar confirmação de exclusão com verificação de orçamentos ativos

## 9. Frontend — Módulo de Orçamentos

- [x] 9.1 Criar página de listagem de orçamentos com filtros por status, cliente e período
- [x] 9.2 Criar formulário de criação de orçamento com seleção de cliente, veículo e adição de itens
- [x] 9.3 Implementar cálculo automático de subtotais (peças, serviços) e total geral
- [x] 9.4 Criar página de detalhes do orçamento com itens, status atual e histórico
- [x] 9.5 Implementar botões de transição de status com diálogos de confirmação
- [x] 9.6 Implementar cores e ícones distintos por status em todas as telas
- [x] 9.7 Criar versão para impressão/exportação PDF do orçamento
- [x] 9.8 Bloquear edição de orçamentos em status não editáveis

## 10. Frontend — Dashboard

- [x] 10.1 Criar página de dashboard com cartões de contagem por status
- [x] 10.2 Implementar lista de orçamentos recentes com link direto para detalhes
- [x] 10.3 Exibir indicadores financeiros: total recebido no mês e total em aberto
- [x] 10.4 Implementar campo de busca rápida com sugestões de clientes e veículos
- [x] 10.5 Implementar atualização automática dos dados do dashboard a cada 60 segundos

## 11. Qualidade e Testes

- [x] 11.1 Escrever testes unitários para a máquina de estados do orçamento
- [x] 11.2 Escrever testes de integração para as APIs críticas (autenticação, criação de orçamento, transição de status)
- [ ] 11.3 Testar interface em dispositivos móveis Android (Chrome, Samsung Browser)
- [ ] 11.4 Revisar acessibilidade dos componentes principais (contrast, labels, keyboard navigation)
- [x] 11.5 Configurar variáveis de ambiente por ambiente (dev, staging, produção)
