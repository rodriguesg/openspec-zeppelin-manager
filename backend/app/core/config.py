import os
import boto3
from functools import lru_cache
from pydantic_settings import BaseSettings


def _get_ssm(name: str, default: str = "") -> str:
    if os.getenv("TESTING"):
        return default
    try:
        client = boto3.client("ssm", region_name=os.getenv("AWS_REGION", "sa-east-1"))
        response = client.get_parameter(Name=name, WithDecryption=True)
        return response["Parameter"]["Value"]
    except Exception:
        return default


class Settings(BaseSettings):
    env: str = os.getenv("APP_ENV", "dev")
    app_prefix: str = os.getenv("APP_PREFIX", "gestao-oficina-dev")
    cloudfront_url: str = os.getenv("CLOUDFRONT_URL", "http://localhost:5173")
    cognito_pool_id: str = os.getenv("COGNITO_POOL_ID", "")
    cognito_client: str = os.getenv("COGNITO_CLIENT", "")
    aws_region: str = os.getenv("AWS_REGION", "sa-east-1")

    database_url: str = ""
    testing: bool = bool(os.getenv("TESTING"))

    def model_post_init(self, __context):
        if not self.testing and not self.database_url:
            url = _get_ssm(f"/{self.app_prefix}/db-url")
            object.__setattr__(self, "database_url", url)

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
