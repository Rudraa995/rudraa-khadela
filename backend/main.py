import os
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt
from jwt import PyJWKClient

JWKS_URL = os.getenv("JWKS_URL", "http://localhost:3000/api/auth/jwks")
JWT_ISSUER = os.getenv("JWT_ISSUER", "http://localhost:3000")
JWT_AUDIENCE = os.getenv("JWT_AUDIENCE", "http://localhost:3000")
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")

app = FastAPI(title="FastAPI backend (JWT via Better Auth JWKS)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

jwks_client = PyJWKClient(JWKS_URL, cache_keys=True)
bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    if creds is None or not creds.credentials:
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = creds.credentials
    try:
        signing_key = jwks_client.get_signing_key_from_jwt(token)
        payload = jwt.decode(
            token,
            signing_key.key,
            algorithms=["EdDSA", "Ed25519", "ES256", "ES384", "ES512", "RS256", "PS256"],
            audience=JWT_AUDIENCE,
            issuer=JWT_ISSUER,
            options={"verify_aud": True, "verify_iss": True},
        )
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Token verification failed: {e}")
    return payload


@app.get("/api/health")
def health():
    return {"status": "ok", "jwks_url": JWKS_URL}


@app.get("/api/me")
def me(user=Depends(get_current_user)):
    return {
        "message": "Hello from FastAPI — JWT verified successfully",
        "user": user,
    }