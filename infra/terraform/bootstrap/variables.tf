variable "aws_region" {
  description = "AWS region"
  type        = string
  default     = "sa-east-1"
}

variable "prefix" {
  description = "Prefix for all resource names"
  type        = string
  default     = "gestao-oficina"
}
