resource "aws_db_subnet_group" "main" {
  name       = "${var.prefix}-db-subnet-group"
  subnet_ids = var.subnet_ids

  tags = { Name = "${var.prefix}-db-subnet-group" }
}

resource "aws_db_parameter_group" "postgres" {
  name   = "${var.prefix}-postgres15"
  family = "postgres15"

  parameter {
    name  = "rds.force_ssl"
    value = "1"
  }

  tags = { Name = "${var.prefix}-pg-params" }
}

resource "random_password" "db_password" {
  length           = 32
  special          = true
  override_special = "!#$%&*()-_=+[]{}<>:?"
}

resource "aws_db_instance" "main" {
  identifier        = "${var.prefix}-postgres"
  engine            = "postgres"
  engine_version    = "15"
  instance_class    = "db.t3.micro"
  allocated_storage = 20
  storage_type      = "gp2"

  db_name  = var.db_name
  username = var.db_username
  password = random_password.db_password.result

  db_subnet_group_name   = aws_db_subnet_group.main.name
  vpc_security_group_ids = [var.security_group_id]
  parameter_group_name   = aws_db_parameter_group.postgres.name

  publicly_accessible = true
  multi_az            = false

  backup_retention_period = 7
  skip_final_snapshot     = false
  final_snapshot_identifier = "${var.prefix}-final-snapshot"

  deletion_protection = false

  tags = { Name = "${var.prefix}-postgres" }
}

resource "aws_ssm_parameter" "db_password" {
  name  = "/${var.prefix}/db-password"
  type  = "SecureString"
  value = random_password.db_password.result

  tags = { Name = "${var.prefix}-db-password" }
}

resource "aws_ssm_parameter" "db_url" {
  name  = "/${var.prefix}/db-url"
  type  = "SecureString"
  value = "postgresql+asyncpg://${var.db_username}:${random_password.db_password.result}@${aws_db_instance.main.address}:5432/${var.db_name}?ssl=require"

  tags = { Name = "${var.prefix}-db-url" }
}
