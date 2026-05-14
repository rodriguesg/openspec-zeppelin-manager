resource "aws_ssm_parameter" "cognito_user_pool_id" {
  name  = "/${var.prefix}/cognito-user-pool-id"
  type  = "String"
  value = aws_cognito_user_pool.main.id
}

resource "aws_ssm_parameter" "cognito_client_id" {
  name  = "/${var.prefix}/cognito-client-id"
  type  = "String"
  value = aws_cognito_user_pool_client.spa.id
}

resource "aws_ssm_parameter" "cognito_jwks_uri" {
  name  = "/${var.prefix}/cognito-jwks-uri"
  type  = "String"
  value = "https://cognito-idp.${data.aws_region.current.name}.amazonaws.com/${aws_cognito_user_pool.main.id}/.well-known/jwks.json"
}
