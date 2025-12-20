from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "mysql+pymysql://root:password@localhost:3306/domingo"
    
    # JWT
    SECRET_KEY: str = "your-super-secret-key-change-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # OpenAI (compatible with Gemini/Claude)
    OPENAI_API_KEY: str = ""
    OPENAI_BASE_URL: str = "https://generativelanguage.googleapis.com/v1beta/openai/"
    OPENAI_MODEL: str = "gemini-1.5-flash"
    
    # Codice segreto per registrare admin
    ADMIN_SECRET_CODE: str = "DOMINGO_ADMIN_2024"
    
    # class Config:             # Non legge più da .env ma dagli envs dati da compose
    #     env_file = ".env"


settings = Settings()
