from typing import Optional
from functools import lru_cache

import httpx
from jose import jwt, JWTError
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.config import settings

security = HTTPBearer()


@lru_cache(maxsize=1)
def _get_jwks() -> dict:
    jwks_url = (
        f"https://cognito-idp.{settings.aws_region}.amazonaws.com"
        f"/{settings.cognito_pool_id}/.well-known/jwks.json"
    )
    response = httpx.get(jwks_url, timeout=5)
    response.raise_for_status()
    return response.json()


def _decode_token(token: str) -> dict:
    try:
        jwks = _get_jwks()
        header = jwt.get_unverified_header(token)
        key = next((k for k in jwks["keys"] if k["kid"] == header["kid"]), None)
        if not key:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Chave JWT não encontrada")
        payload = jwt.decode(
            token,
            key,
            algorithms=["RS256"],
            audience=settings.cognito_client,
        )
        return payload
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token inválido")


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    if not settings.cognito_pool_id:
        return {"email": "dev@local.dev", "custom:perfil": "admin"}
    return _decode_token(credentials.credentials)


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    perfil = user.get("custom:perfil", "mecanico")
    if perfil != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Acesso não permitido")
    return user
