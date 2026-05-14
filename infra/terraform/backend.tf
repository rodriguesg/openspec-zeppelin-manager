terraform {
  backend "s3" {
    bucket         = "gestao-oficina-terraform-state"
    key            = "gestao-oficina/terraform.tfstate"
    region         = "sa-east-1"
    dynamodb_table = "gestao-oficina-terraform-locks"
    encrypt        = true
  }
}
