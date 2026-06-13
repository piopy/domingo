from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base
from app.routers import auth, lessons, exercises, progress, theory, configuration, admin, chat
from app.config import settings

# Create database tables
Base.metadata.create_all(bind=engine)

# Seed automatico all'avvio (idempotente: salta se già presenti)
from scripts.seed_data import main as seed_database
seed_database()


app = FastAPI(
    title="Domingo API",
    description="API per l'app di apprendimento linguistico Domingo",
    version="1.0.0"
)

# CORS middleware — origin letti dall'env (CORS_ORIGINS, separati da virgola)
_cors_origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(lessons.router)
app.include_router(exercises.router)
app.include_router(progress.router)
app.include_router(theory.router)
app.include_router(configuration.router)
app.include_router(admin.router)
app.include_router(chat.router)


@app.get("/")
def root():
    return {
        "message": "Benvenuto in Domingo API!",
        "docs": "/docs",
        "version": "1.0.0"
    }


@app.get("/health")
def health_check():
    return {"status": "healthy"}
