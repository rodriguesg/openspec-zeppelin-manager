terraform {
  required_version = ">= 1.6"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "gestao-oficina"
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

module "networking" {
  source   = "./modules/networking"
  prefix   = local.prefix
  vpc_cidr = var.vpc_cidr
}

module "auth" {
  source = "./modules/auth"
  prefix = local.prefix
}

module "frontend" {
  source = "./modules/frontend"
  prefix = local.prefix
}

module "database" {
  source = "./modules/database"
  prefix = local.prefix

  subnet_ids        = module.networking.public_subnet_ids
  security_group_id = module.networking.rds_security_group_id
  db_name           = var.db_name
  db_username       = var.db_username
}

module "lambda" {
  source = "./modules/lambda"
  prefix = local.prefix

  cognito_user_pool_id = module.auth.user_pool_id
  cognito_client_id    = module.auth.client_id
  cloudfront_url       = module.frontend.cloudfront_url
  lambda_zip_path      = var.lambda_zip_path

  depends_on = [module.frontend]
}

locals {
  prefix = "${var.prefix}-${var.environment}"
}
