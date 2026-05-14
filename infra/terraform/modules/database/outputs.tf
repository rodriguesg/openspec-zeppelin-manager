output "db_endpoint" {
  value = aws_db_instance.main.address
}

output "db_port" {
  value = aws_db_instance.main.port
}

output "db_name" {
  value = aws_db_instance.main.db_name
}

output "db_url_ssm_parameter" {
  value = aws_ssm_parameter.db_url.name
}

output "db_password_ssm_parameter" {
  value = aws_ssm_parameter.db_password.name
}
