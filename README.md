# Gestão de Oficina

Sistema completo de gestão para oficinas mecânicas. Backend em Python/FastAPI, frontend em React/TypeScript, infraestrutura na AWS via Terraform.

## Pré-requisitos
 
| Ferramenta | Versão mínima |
|---|---|
| Python | 3.12 |
| Node.js | 20 |
| Terraform | 1.6 |
| AWS CLI | 2.x |

---

## Execução local

### Backend

O backend usa SQLite automaticamente quando `TESTING=true`, sem precisar de AWS ou banco de dados.

```bash
cd backend

# Instalar dependências
pip install -r requirements.txt -r requirements-dev.txt

# Iniciar servidor de desenvolvimento
TESTING=true uvicorn app.main:app --reload --port 8000
```

API disponível em `http://localhost:8000`. Documentação interativa em `http://localhost:8000/docs`.

**Rodar testes:**

```bash
cd backend
TESTING=true pytest tests/ -v
```

### Frontend

O frontend precisa de um User Pool Cognito real para autenticar. Use as credenciais do ambiente de dev já provisionado ou crie um User Pool temporário no console.

```bash
cd frontend

# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env.local
# Editar .env.local com suas credenciais Cognito e URL da API

# Iniciar servidor de desenvolvimento
npm run dev
```

Frontend disponível em `http://localhost:5173`.

**Conteúdo do `.env.local`:**

```env
VITE_API_URL=http://localhost:8000
VITE_COGNITO_REGION=sa-east-1
VITE_COGNITO_USER_POOL_ID=sa-east-1_XXXXXXXXX
VITE_COGNITO_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## Deploy na AWS

### Visão geral da arquitetura

```
Internet → CloudFront → S3 (React)
Internet → API Gateway → Lambda (FastAPI) → RDS PostgreSQL
Lambda → SSM Parameter Store (credenciais)
Lambda → Cognito JWKS (validação de tokens)
```

Todos os recursos ficam dentro do Free Tier AWS por 12 meses (Lambda, API Gateway, CloudFront, S3, RDS t3.micro, Cognito até 50.000 MAU).

### Passo 1 — Bootstrap do state remoto Terraform

Execute uma única vez para criar o bucket S3 e a tabela DynamoDB que armazenarão o state do Terraform.

```bash
cd infra/terraform/bootstrap

terraform init
terraform apply
```

Isso cria:
- Bucket S3 `gestao-oficina-terraform-state` com versionamento
- Tabela DynamoDB `gestao-oficina-terraform-locks`

### Passo 2 — Criar placeholder do zip Lambda

O Terraform precisa que o arquivo zip exista antes do primeiro `apply` (o hash é calculado em tempo de plan).

```bash
mkdir -p backend/dist
cd backend/dist
echo "placeholder" > handler.py
zip lambda.zip handler.py
rm handler.py
cd ../..
```

### Passo 3 — Provisionar infraestrutura

```bash
cd infra/terraform

terraform init
terraform apply
```

Ao final, anote todos os outputs — você vai precisar deles nos passos seguintes:

```
api_url                    = "https://xxxx.execute-api.sa-east-1.amazonaws.com"
cloudfront_url             = "https://xxxx.cloudfront.net"
cloudfront_distribution_id = "EXXXXXXXXXX"
s3_bucket_name             = "gestao-oficina-dev-frontend-xxxx"
cognito_user_pool_id       = "sa-east-1_XXXXXXXXX"
cognito_client_id          = "xxxxxxxxxxxxxxxxxxxxxxxxxx"
lambda_function_name       = "gestao-oficina-dev-api"
db_endpoint                = "gestao-oficina-dev.xxxx.sa-east-1.rds.amazonaws.com"
```

O Terraform também popula automaticamente os parâmetros no SSM Parameter Store:
- `/gestao-oficina-dev/db-url`
- `/gestao-oficina-dev/db-password`
- `/gestao-oficina-dev/cognito-user-pool-id`
- `/gestao-oficina-dev/cognito-client-id`
- `/gestao-oficina-dev/cognito-jwks-uri`

### Passo 4 — Executar migrations do banco

Recupere a URL do banco do SSM e execute as migrations com Alembic:

```bash
DB_URL=$(aws ssm get-parameter \
  --name "/gestao-oficina-dev/db-url" \
  --with-decryption \
  --query "Parameter.Value" \
  --output text)

cd backend
DATABASE_URL="$DB_URL" alembic upgrade head
```

### Passo 5 — Criar usuário administrador

```bash
POOL_ID=$(terraform -chdir=infra/terraform output -raw cognito_user_pool_id)
CLIENT_ID=$(terraform -chdir=infra/terraform output -raw cognito_client_id)

# Criar usuário
aws cognito-idp admin-create-user \
  --user-pool-id "$POOL_ID" \
  --username "admin@suaoficina.com" \
  --temporary-password "Senha@123" \
  --user-attributes \
    Name=email,Value=admin@suaoficina.com \
    Name=email_verified,Value=true \
    Name="custom:perfil",Value=admin

# Definir senha permanente (evita o fluxo de troca de senha forçada)
aws cognito-idp admin-set-user-password \
  --user-pool-id "$POOL_ID" \
  --username "admin@suaoficina.com" \
  --password "SuaSenhaForte@2024" \
  --permanent
```

### Passo 6 — Deploy do backend (Lambda)

```bash
# Empacotar dependências + código
pip install -r backend/requirements.txt --target backend/dist/package
cp -r backend/app backend/dist/package/
cp backend/handler.py backend/dist/package/
cd backend/dist/package && zip -r ../lambda.zip . && cd ../../..

# Atualizar função Lambda
FUNCTION_NAME=$(terraform -chdir=infra/terraform output -raw lambda_function_name)
aws lambda update-function-code \
  --function-name "$FUNCTION_NAME" \
  --zip-file fileb://backend/dist/lambda.zip

# Aguardar atualização concluir
aws lambda wait function-updated --function-name "$FUNCTION_NAME"
```

### Passo 7 — Deploy do frontend (S3 + CloudFront)

```bash
CLOUDFRONT_URL=$(terraform -chdir=infra/terraform output -raw cloudfront_url)
BUCKET=$(terraform -chdir=infra/terraform output -raw s3_bucket_name)
DISTRIBUTION=$(terraform -chdir=infra/terraform output -raw cloudfront_distribution_id)
POOL_ID=$(terraform -chdir=infra/terraform output -raw cognito_user_pool_id)
CLIENT_ID=$(terraform -chdir=infra/terraform output -raw cognito_client_id)
API_URL=$(terraform -chdir=infra/terraform output -raw api_url)

# Build com variáveis de produção
cd frontend
VITE_API_URL="$API_URL" \
VITE_COGNITO_REGION="sa-east-1" \
VITE_COGNITO_USER_POOL_ID="$POOL_ID" \
VITE_COGNITO_CLIENT_ID="$CLIENT_ID" \
npm run build

# Sync para S3 (assets com cache longo, index.html sem cache)
aws s3 sync dist/ "s3://$BUCKET/" \
  --delete \
  --cache-control "public,max-age=31536000,immutable" \
  --exclude "index.html"

aws s3 cp dist/index.html "s3://$BUCKET/index.html" \
  --cache-control "no-cache,no-store,must-revalidate"

# Invalidar cache CloudFront
aws cloudfront create-invalidation \
  --distribution-id "$DISTRIBUTION" \
  --paths "/*"
```

O sistema estará disponível em `https://<cloudfront_url>`.

---

## CI/CD com GitHub Actions

O pipeline em `.github/workflows/deploy.yml` executa automaticamente a cada push em `main`:

1. **test** — pytest + eslint + build smoke test
2. **deploy-backend** — empacota e atualiza a função Lambda
3. **deploy-frontend** — build e sincroniza com S3 + invalida CloudFront

### Configurar secrets no repositório

Acesse **Settings → Secrets and variables → Actions** e adicione:

| Secret | Valor |
|---|---|
| `AWS_DEPLOY_ROLE_ARN` | ARN de um IAM Role com permissão de deploy (veja abaixo) |
| `LAMBDA_FUNCTION_NAME` | Output `lambda_function_name` do Terraform |
| `API_URL` | Output `api_url` do Terraform |
| `COGNITO_USER_POOL_ID` | Output `cognito_user_pool_id` do Terraform |
| `COGNITO_CLIENT_ID` | Output `cognito_client_id` do Terraform |
| `S3_BUCKET_NAME` | Output `s3_bucket_name` do Terraform |
| `CLOUDFRONT_DISTRIBUTION_ID` | Output `cloudfront_distribution_id` do Terraform |

### Criar IAM Role para o GitHub Actions (OIDC)

O pipeline usa OIDC — sem credenciais de longa duração. Crie um Identity Provider e uma Role no IAM:

```bash
# 1. Criar OIDC provider (uma vez por conta)
aws iam create-open-id-connect-provider \
  --url https://token.actions.githubusercontent.com \
  --client-id-list sts.amazonaws.com \
  --thumbprint-list 6938fd4d98bab03faadb97b34396831e3780aea1

# 2. Criar policy de deploy (salvar como deploy-policy.json)
cat > /tmp/deploy-policy.json << 'EOF'
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["lambda:UpdateFunctionCode", "lambda:GetFunction", "lambda:WaitForFunctionActive"],
      "Resource": "arn:aws:lambda:sa-east-1:*:function:gestao-oficina-*"
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:DeleteObject", "s3:GetObject", "s3:ListBucket"],
      "Resource": ["arn:aws:s3:::gestao-oficina-*", "arn:aws:s3:::gestao-oficina-*/*"]
    },
    {
      "Effect": "Allow",
      "Action": "cloudfront:CreateInvalidation",
      "Resource": "*"
    }
  ]
}
EOF

aws iam create-policy \
  --policy-name gestao-oficina-deploy \
  --policy-document file:///tmp/deploy-policy.json

# 3. Criar trust policy para o repositório (substitua org/repo)
ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
cat > /tmp/trust-policy.json << EOF
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": {
      "Federated": "arn:aws:iam::${ACCOUNT_ID}:oidc-provider/token.actions.githubusercontent.com"
    },
    "Action": "sts:AssumeRoleWithWebIdentity",
    "Condition": {
      "StringLike": {
        "token.actions.githubusercontent.com:sub": "repo:SEU_ORG/SEU_REPO:*"
      },
      "StringEquals": {
        "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
      }
    }
  }]
}
EOF

aws iam create-role \
  --role-name gestao-oficina-github-deploy \
  --assume-role-policy-document file:///tmp/trust-policy.json

aws iam attach-role-policy \
  --role-name gestao-oficina-github-deploy \
  --policy-arn "arn:aws:iam::${ACCOUNT_ID}:policy/gestao-oficina-deploy"
```

Use o ARN da role criada como valor do secret `AWS_DEPLOY_ROLE_ARN`.

---

## Estrutura do projeto

```
.
├── infra/
│   └── terraform/
│       ├── bootstrap/          # State backend (aplicar uma vez manualmente)
│       ├── modules/
│       │   ├── networking/     # VPC, subnets, security groups
│       │   ├── auth/           # Cognito User Pool + App Client
│       │   ├── database/       # RDS PostgreSQL + SSM parameters
│       │   ├── lambda/         # Lambda + API Gateway HTTP API
│       │   └── frontend/       # S3 + CloudFront
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
├── backend/
│   ├── app/
│   │   ├── core/               # config, database, auth (JWT/JWKS)
│   │   ├── models/             # SQLAlchemy models
│   │   └── routers/            # clientes, veiculos, orcamentos
│   ├── migrations/             # Alembic
│   ├── tests/
│   ├── handler.py              # Mangum entrypoint para Lambda
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── components/         # Layout, PrivateRoute
│       ├── hooks/              # useAuth
│       ├── lib/                # api.ts (Axios), cognito.ts
│       ├── pages/              # Login, Dashboard, Clientes, Veiculos, Orcamentos
│       └── types/              # Interfaces TypeScript
└── .github/
    └── workflows/
        └── deploy.yml
```
