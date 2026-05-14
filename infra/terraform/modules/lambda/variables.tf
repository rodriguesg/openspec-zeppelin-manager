variable "prefix" {
  description = "Prefix for resource names"
  type        = string
}

variable "lambda_zip_path" {
  description = "Path to the Lambda deployment zip file"
  type        = string
  default     = "../../backend/dist/lambda.zip"
}

variable "cognito_user_pool_id" {
  description = "Cognito User Pool ID"
  type        = string
}

variable "cognito_client_id" {
  description = "Cognito App Client ID"
  type        = string
}

variable "cloudfront_url" {
  description = "CloudFront distribution URL (used for CORS)"
  type        = string
  default     = "https://placeholder.cloudfront.net"
}
