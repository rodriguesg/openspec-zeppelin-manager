## Context

Sistema greenfield de gestão de oficinas mecânicas, voltado ao mercado brasileiro. O público-alvo são mecânicos e donos de oficinas que precisam gerenciar clientes, veículos e orçamentos de forma simples e eficiente. Toda a infraestrutura será hospedada na AWS com foco em maximizar o uso do Free Tier, utilizando Terraform como ferramenta de IaC para fins de aprendizado.

## Goals / Non-Goals

**Goals:**
- Entregar uma aplicação web completa (SPA + API REST) com autenticação, CRUD de clientes, veículos e orçamentos, e fluxo de status de orçamento
- Interface moderna, responsiva e simples o suficiente para uso por mecânicos sem treinamento técnico avançado
- Toda infraestrutura provisionada na AWS usando Terraform (HCL), organizado em módulos reutilizáveis
- Custo próximo de zero durante os 12 meses do AWS Free Tier e mínimo após esse período
- Suporte a múltiplos usuários por oficina com controle de acesso via Cognito

**Non-Goals:**
- App mobile nativo (o design responsivo já cobre uso via celular)
- Integração com sistemas de nota fiscal eletrônica (NF-e) nesta versão
- Multi-tenancy entre oficinas diferentes (escopo: uma oficina por deployment)
- Módulo financeiro completo (contas a pagar/receber, DRE)
- Integração com fornecedores de peças ou tabela FIPE automatizada
- Arquitetura de rede com subnets privadas e NAT Gateway (custo não justificado para este porte)

## Decisions

### 1. Frontend: React + shadcn/ui + Tailwind CSS

**Decisão**: Usar React com shadcn/ui (baseado em Radix UI) e Tailwind CSS.

**Rationale**: shadcn/ui oferece componentes acessíveis, customizáveis e com visual moderno sem overhead de uma biblioteca pesada. Tailwind acelera o desenvolvimento e mantém consistência visual. React é o padrão de mercado com ecossistema maduro.

**Alternativas consideradas**:
- Ant Design: completo, mas visual mais "corporativo" e pesado
- Material UI: bem conhecido, mas fortemente opinado e difícil de customizar

### 2. Backend: Python + FastAPI + AWS Lambda (serverless)

**Decisão**: Backend Python com FastAPI, deployado via AWS Lambda + API Gateway HTTP API.

**Rationale**: FastAPI oferece tipagem, validação automática (Pydantic), geração de OpenAPI spec e alta performance. Lambda elimina necessidade de gerenciar servidores, escala automaticamente e tem custo baixo para cargas variáveis típicas de oficinas. Free Tier inclui 1M requisições/mês e 400K GB-s de compute — mais do que suficiente.

**Alternativas consideradas**:
- ECS Fargate: mais controle, mas complexidade operacional maior e sem free tier relevante
- Django REST Framework: maduro, mas mais pesado e verboso para APIs simples

### 3. Banco de dados: RDS PostgreSQL t3.micro

**Decisão**: RDS PostgreSQL em instância `db.t3.micro`, Single-AZ, em subnet pública com `publicly_accessible = true`.

**Rationale**: RDS t3.micro está no Free Tier da AWS (750h/mês por 12 meses, 20 GB de armazenamento). PostgreSQL é robusto e natural para o modelo relacional do domínio (clientes → veículos → orçamentos). A exposição pública é necessária para que Lambda fora da VPC acesse o banco sem NAT Gateway — a segurança é garantida por senha forte, SSL obrigatório e credenciais gerenciadas via SSM Parameter Store.

**Alternativas consideradas**:
- Aurora Serverless v2: não está no Free Tier (~$50–100/mês mínimo) — eliminado
- RDS em subnet privada + NAT Gateway: NAT custa ~$32/mês — eliminado
- DynamoDB: grátis, mas consultas relacionais complexas são trabalhosas para este domínio

**Trade-off de segurança**: RDS publicly accessible abre a porta 5432 para a internet. Para produção real, o correto seria subnet privada + NAT (ou VPC endpoints). Para fins de estudo, a proteção via senha forte + SSL + SSM é suficiente e evita o custo do NAT.

### 4. Autenticação: AWS Cognito

**Decisão**: AWS Cognito User Pools com JWT.

**Rationale**: Cognito gerencia registro, login, MFA e recuperação de senha sem código customizado. Integra nativamente com API Gateway para autorização. Free Tier inclui 50.000 MAUs permanentemente. Lambda fora da VPC consegue acessar o endpoint JWKS público do Cognito para validação de tokens sem necessidade de NAT.

**Alternativas consideradas**:
- Auth0: excelente, mas custo adicional e dependência de terceiro
- Implementação própria com JWT: maior controle, mas risco de segurança e manutenção

### 5. Infraestrutura como Código: Terraform

**Decisão**: Terraform com HCL, organizado em módulos independentes por responsabilidade.

**Rationale**: Terraform é a ferramenta de IaC mais demandada pelo mercado (DevOps, SRE, Cloud Engineer). HCL força o entendimento explícito de cada recurso provisionado — `terraform plan` mostra um diff declarativo antes de qualquer mudança. Funciona com AWS, GCP e Azure, tornando o aprendizado transferível. O gerenciamento explícito do `tfstate` (local → S3 backend + DynamoDB lock) é uma habilidade fundamental da área.

**Alternativas consideradas**:
- AWS CDK (Python): first-class da AWS, mas gera CloudFormation por baixo (esconde o que está sendo criado) e o aprendizado não é transferível para outras clouds
- CloudFormation puro: base do CDK, mas muito verboso e sem tipagem

**Estrutura de módulos**:
```
infra/terraform/
├── bootstrap/          # State backend (executado uma vez, manualmente)
│   ├── main.tf         # S3 bucket + DynamoDB table para o tfstate
│   └── variables.tf
│
├── main.tf             # Root module, chama os módulos abaixo
├── variables.tf
├── outputs.tf
├── backend.tf          # Configura S3 + DynamoDB como backend do state
│
└── modules/
    ├── networking/     # VPC, subnets públicas, internet gateway, security groups
    ├── auth/           # Cognito User Pool + App Client
    ├── database/       # RDS PostgreSQL t3.micro, subnet group, parameter group
    ├── lambda/         # Função Lambda, IAM role, API Gateway HTTP API
    └── frontend/       # S3 bucket, bucket policy, CloudFront distribution
```

### 6. Networking: VPC minimalista sem NAT

**Decisão**: VPC com subnets públicas apenas. Lambda deployado **fora da VPC** (sem attachment). RDS na subnet pública com `publicly_accessible = true`.

**Rationale**: Lambda dentro de uma VPC (mesmo em subnet pública) não consegue acessar a internet via Internet Gateway — é uma limitação específica do serviço. Para acessar internet (ex: endpoint JWKS do Cognito), Lambda em VPC precisaria de NAT Gateway (~$32/mês) ou VPC Interface Endpoints (~$7/endpoint/mês). Lambda fora da VPC roda na infraestrutura gerenciada da AWS, tem acesso à internet nativamente e consegue conectar ao RDS via endpoint público. Resultado: custo zero de networking.

```
Internet
    │
    ├──▶ CloudFront ──▶ S3 (frontend estático)
    │
    └──▶ API Gateway ──▶ Lambda (fora da VPC, gerenciado pela AWS)
                              │                    │
                              ▼                    ▼
                         RDS PostgreSQL      Cognito JWKS
                         (VPC, subnet        (endpoint HTTPS
                          pública,            público, sem
                          porta 5432          custo de rede)
                          aberta*)
                              ▲
                          SSM Parameter
                          Store (credenciais)

* Protegido por: senha forte + SSL obrigatório
```

**Alternativas consideradas**:
- Lambda em VPC + NAT Gateway: arquitetura mais segura, mas ~$32/mês — eliminado
- Lambda em VPC + VPC Interface Endpoints: elimina NAT, mas ~$7/endpoint/mês — eliminado

### 7. Gerenciamento de segredos: SSM Parameter Store

**Decisão**: AWS Systems Manager Parameter Store (tier Standard) com parâmetros do tipo `SecureString` (criptografados via KMS).

**Rationale**: SSM Parameter Store Standard é completamente gratuito. Fornece a mesma funcionalidade necessária para este projeto: armazenar e recuperar credenciais criptografadas (senha do banco, configurações sensíveis). O Secrets Manager ($0.40/segredo/mês) oferece rotação automática, mas isso é desnecessário para o escopo atual.

**Parâmetros a armazenar**:
- `/gestao-oficina/db-password`
- `/gestao-oficina/db-url`
- `/gestao-oficina/cognito-user-pool-id`
- `/gestao-oficina/cognito-client-id`

**Alternativas consideradas**:
- AWS Secrets Manager: $0.40/segredo/mês + custo por API call — eliminado
- Variáveis de ambiente em texto claro: inseguro — eliminado

### 8. Hosting do Frontend: S3 + CloudFront

**Decisão**: Build estático do React hospedado no S3 com distribuição CloudFront.

**Rationale**: Custo próximo de zero, alta disponibilidade, CDN global sem configuração. CloudFront oferece 1 TB de transferência/mês permanentemente no free tier. React SPA é ideal para hosting estático. Usando o domínio padrão do CloudFront (*.cloudfront.net), evita-se o custo do Route 53 ($0.50/mês/zona) durante o desenvolvimento.

### 9. Terraform state backend: S3 + DynamoDB

**Decisão**: State remoto no S3, locking via DynamoDB.

**Rationale**: O "problema do galinha e ovo" — o backend precisa existir antes de o Terraform gerenciar tudo. Solução: pasta `bootstrap/` com configuração mínima aplicada manualmente uma vez (`terraform apply` local, sem backend remoto). Depois, o restante da infra usa o backend S3 + DynamoDB. DynamoDB está no free tier permanentemente. S3 está no free tier por 12 meses.

### 10. Modelo de dados principal

```
Clientes (1) ──▶ (N) Veículos
Clientes (1) ──▶ (N) Orçamentos
Veículos  (1) ──▶ (N) Orçamentos
Orçamentos (1) ──▶ (N) ItensOrcamento
Orçamentos (1) ──▶ (N) HistoricoStatus
```

## Estimativa de Custo

| Serviço | Free Tier | Após 12 meses |
|---------|-----------|---------------|
| Lambda | 1M req/mês (sempre) | ~$0 nesta escala |
| API Gateway HTTP | 1M chamadas/mês (12 meses) | ~$1/M chamadas |
| RDS t3.micro | 750h/mês (12 meses) | ~$15–25/mês |
| Cognito | 50K MAU (sempre) | ~$0 nesta escala |
| S3 (frontend) | 5 GB (12 meses) | negligível |
| CloudFront | 1 TB/mês (sempre) | ~$0 nesta escala |
| SSM Parameter Store | Grátis (sempre) | Grátis |
| DynamoDB (TF lock) | 25 GB + 200M req (sempre) | Grátis |
| NAT Gateway | **Eliminado** | **Eliminado** |
| Aurora Serverless v2 | **Eliminado** | **Eliminado** |
| Secrets Manager | **Eliminado** | **Eliminado** |

**Total estimado**: ~$0/mês nos primeiros 12 meses. ~$15–25/mês após (somente RDS).

## Risks / Trade-offs

| Risco | Mitigação |
|-------|-----------|
| RDS publicly accessible expõe porta 5432 | Senha forte (32+ chars) + SSL obrigatório (`sslmode=require`) + credenciais no SSM; aceitável para estudo |
| Cold start do Lambda pode causar latência (~500ms) | Para primeiras versões, latência aceitável; Lambda SnapStart pode ser adicionado se necessário |
| RDS t3.micro tem recursos limitados (1 vCPU, 1 GB RAM) | Suficiente para carga de uma oficina; migrar para t3.small se necessário (~$30/mês) |
| Terraform state local antes do bootstrap pode ser perdido | Bootstrap é simples (2 recursos); se perdido, recriar manualmente é trivial |
| Interface responsiva pode não ser perfeita em dispositivos móveis | Testar em dispositivos Android comuns no Brasil (Samsung com Chrome) |
| Sem CI/CD configurado, deploys manuais são propensos a erro | Configurar GitHub Actions desde o início |

## Migration Plan

1. Executar `terraform apply` no diretório `bootstrap/` para criar S3 bucket e DynamoDB table do state
2. Provisionar infraestrutura base com módulos Terraform (VPC, Cognito, RDS, Lambda, CloudFront)
3. Popular SSM Parameter Store com credenciais do banco e IDs do Cognito
4. Criar tabelas do banco de dados com migrations (Alembic) via script de bootstrap
5. Fazer deploy do código Lambda via Terraform (arquivo zip) ou GitHub Actions
6. Fazer build e deploy do frontend no S3 e invalidar cache do CloudFront
7. Rollback: `terraform destroy` + restaurar snapshot do RDS (criado automaticamente a cada 7 dias)

## Open Questions

- Qual região AWS? (sa-east-1 São Paulo é o mais natural para baixa latência no Brasil)
- O sistema precisa de suporte a múltiplas filiais/unidades da mesma oficina?
- Relatórios e exportação de dados são prioridade para v1?
- Haverá integração futura com WhatsApp para notificar clientes sobre status do orçamento?
- Após os 12 meses do free tier, migrar para subnet privada + NAT para produção real?
