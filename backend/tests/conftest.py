"""
Fixtures condivise per i test.
Usa SQLite in-memory + mock dell'AI service.
"""
import os

# DEVE stare prima di qualsiasi import dell'app: pydantic_settings legge os.environ
# al momento dell'istanziazione di Settings().
os.environ["DATABASE_URL"] = "sqlite:///./test_domingo.db"
os.environ["SECRET_KEY"] = "test-secret-key-for-testing-only-not-for-production"
os.environ["ADMIN_SECRET_CODE"] = "TEST_ADMIN_CODE"
os.environ["OPENAI_API_KEY"] = "test-key"
os.environ["CORS_ORIGINS"] = "http://localhost:3000"

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from unittest.mock import MagicMock

# Importa il modulo database PRIMA di main per poter patchare l'engine
import app.database as _db_module

# Crea l'engine SQLite di test e sovrascrivi quello del modulo
TEST_DB_URL = "sqlite:///./test_domingo.db"
test_engine = create_engine(TEST_DB_URL, connect_args={"check_same_thread": False})
_db_module.engine = test_engine

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
_db_module.SessionLocal = TestingSessionLocal

from app.database import Base, get_db
import main as app_main  # noqa: E402 — importato DOPO aver patchato l'engine


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_db():
    Base.metadata.create_all(bind=test_engine)
    yield
    Base.metadata.drop_all(bind=test_engine)


def _make_mock_ai():
    mock_ai = MagicMock()
    mock_ai.generate_exercises_batch.return_value = [
        {
            "type": "translation",
            "question": "Traduci: Ciao",
            "correct_answer": "Hello",
            "hint": "saluto",
        }
    ]
    mock_ai.generate_exercise.return_value = {
        "type": "translation",
        "question": "Traduci: Buongiorno",
        "correct_answer": "Good morning",
        "hint": "saluto mattutino",
    }
    mock_ai.evaluate_answer.return_value = {
        "is_correct": True,
        "explanation": "Corretto!",
        "suggestion": "",
    }
    mock_ai.chat_with_teacher.return_value = "Ciao studente!"
    return mock_ai


@pytest.fixture
def client(monkeypatch):
    mock_ai = _make_mock_ai()

    import app.routers.exercises as ex_router
    import app.routers.theory as th_router
    import app.routers.chat as ch_router
    monkeypatch.setattr(ex_router, "ai_service", mock_ai)
    monkeypatch.setattr(th_router, "ai_service", mock_ai)
    monkeypatch.setattr(ch_router, "ai_service", mock_ai)

    app_main.app.dependency_overrides[get_db] = override_get_db
    with TestClient(app_main.app) as c:
        yield c
    app_main.app.dependency_overrides.clear()


@pytest.fixture
def auth_headers(client):
    """Registra un utente di test e restituisce gli header di autenticazione."""
    client.post("/api/auth/register", json={
        "email": "test@example.com",
        "username": "testuser",
        "password": "testpassword123",
    })
    resp = client.post("/api/auth/login", data={
        "username": "test@example.com",
        "password": "testpassword123",
    })
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture
def auth_headers_with_languages(client, auth_headers):
    """Utente autenticato con lingue configurate."""
    client.put("/api/auth/me", json={
        "native_language": "Italiano",
        "target_language": "Inglese",
    }, headers=auth_headers)
    return auth_headers
