## Why

Oficinas mecânicas no Brasil ainda dependem de processos manuais, planilhas e anotações em papel para gerenciar clientes, veículos e orçamentos. Isso gera perda de informações, demora no atendimento e falta de visibilidade do status dos serviços. Um sistema moderno, focado na usabilidade para o mecânico, elimina esse gargalo e profissionaliza a operação.

## What Changes

- Criação de um novo sistema web completo de gestão de oficinas (greenfield)
- Frontend em React com design moderno, responsivo e simples de operar
- Backend em Python com APIs REST hospedadas na AWS
- Autenticação e controle de acesso via AWS Cognito
- Módulo de cadastro e gestão de clientes
- Módulo de cadastro e gestão de veículos (vinculados a clientes)
- Módulo de criação e gestão de orçamentos com fluxo de status
- Fluxo de status de orçamento: Em Aprovação → Aprovado → Em Execução → Executado → Pagamento Recebido
- Toda infraestrutura provisionada na AWS (ECS/Lambda, RDS/DynamoDB, S3, CloudFront, Cognito)

## Capabilities

### New Capabilities

- `autenticacao`: Login e controle de acesso com AWS Cognito, suporte a múltiplos usuários da oficina
- `gestao-clientes`: Cadastro, busca, edição e histórico de clientes (nome, telefone, e-mail, endereço)
- `gestao-veiculos`: Cadastro de veículos vinculados a clientes (placa, modelo, marca, ano, cor, observações)
- `gestao-orcamentos`: Criação e gestão de orçamentos com itens de peças e mão de obra
- `fluxo-status-orcamento`: Controle do ciclo de vida do orçamento com transições de status e histórico
- `dashboard`: Visão geral da oficina com orçamentos ativos, pendências e indicadores básicos

### Modified Capabilities

## Impact

- Sistema totalmente novo — sem código legado afetado
- Infraestrutura AWS: API Gateway, Lambda ou ECS (Python), RDS PostgreSQL, S3, CloudFront, AWS Cognito
- Frontend React com biblioteca de componentes moderna (ex: shadcn/ui ou Ant Design)
- Autenticação via JWT gerenciado pelo Cognito
- Pipeline CI/CD via GitHub Actions + AWS CodeDeploy ou CDK para provisionamento
