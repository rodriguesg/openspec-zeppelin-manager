variable "prefix" {
  description = "Prefix for resource names"
  type        = string
}

variable "subnet_ids" {
  description = "List of subnet IDs for the DB subnet group"
  type        = list(string)
}

variable "security_group_id" {
  description = "Security group ID for the RDS instance"
  type        = string
}

variable "db_name" {
  description = "Name of the initial database"
  type        = string
  default     = "gestao_oficina"
}

variable "db_username" {
  description = "Master username for RDS"
  type        = string
  default     = "pgadmin"
}
