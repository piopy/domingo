import secrets
import sys

from pydantic_settings import BaseSettings

_INSECURE_DEFAULTS = {
    "your-super-secret-key-change-in-production",
    "DOMINGO_ADMIN_2024",
    "CHANGE_ME_generate_with_secrets_token_urlsafe_48",
    "CHANGE_ME_admin_secret",
}


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "mysql+pymysql://root:password@localhost:3306/domingo"

    # JWT — obbligatorio, senza default
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440

    # OpenAI (compatibile con Gemini/Claude via base_url)
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://generativelanguage.googleapis.com/v1beta/openai/"
    OPENAI_MODEL: str = "gemini-1.5-flash"

    # Codice segreto per registrare admin — obbligatorio, senza default
    ADMIN_SECRET_CODE: str

    # CORS: lista di origin consentiti, separati da virgola
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"


def _get_settings() -> Settings:
    s = Settings()

    insecure = []
    if s.SECRET_KEY in _INSECURE_DEFAULTS:
        insecure.append("SECRET_KEY")
    if s.ADMIN_SECRET_CODE in _INSECURE_DEFAULTS:
        insecure.append("ADMIN_SECRET_CODE")

    if insecure:
        print(
            f"[DOMINGO] ERRORE: Le seguenti variabili d'ambiente usano valori insicuri di default: "
            f"{', '.join(insecure)}. "
            f"Imposta valori sicuri nell'env file (es. SECRET_KEY={secrets.token_urlsafe(48)}).",
            file=sys.stderr,
        )
        sys.exit(1)

    return s


settings = _get_settings()
