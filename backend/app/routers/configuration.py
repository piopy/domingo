"""
Endpoint di configurazione PUBBLICI (sola lettura).
Le mutazioni (POST/PUT/DELETE/seed) sono gestite esclusivamente
da /api/admin/* con autenticazione admin.
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import (
    Language, LessonCategory, TheoryTopic,
    SUPPORTED_LANGUAGES, LESSON_CATEGORIES, THEORY_TOPICS,
)
from app.schemas import LanguageResponse, LessonCategoryResponse, TheoryTopicResponse

router = APIRouter(prefix="/api/config", tags=["Configuration"])


# ============== LANGUAGES (lettura pubblica) ==============

@router.get("/languages", response_model=List[LanguageResponse])
def get_languages(db: Session = Depends(get_db)):
    """Lingue attive — usato dal frontend in fase di registrazione."""
    languages = db.query(Language).filter(Language.is_active == True).all()
    if not languages:
        return [
            LanguageResponse(
                id=idx,
                code=lang["code"],
                name=lang["name"],
                native_name=lang["native_name"],
                is_active=True,
                created_at=None,
            )
            for idx, lang in enumerate(SUPPORTED_LANGUAGES)
        ]
    return languages


@router.get("/languages/all", response_model=List[LanguageResponse])
def get_all_languages(db: Session = Depends(get_db)):
    """Tutte le lingue (anche disattivate) — per admin, lettura."""
    return db.query(Language).order_by(Language.name).all()


# ============== CATEGORIES (lettura pubblica) ==============

@router.get("/categories", response_model=List[LessonCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Categorie attive."""
    categories = db.query(LessonCategory).filter(
        LessonCategory.is_active == True
    ).order_by(LessonCategory.order).all()
    if not categories:
        return [
            LessonCategoryResponse(
                id=idx,
                name=cat,
                description=None,
                icon=None,
                order=idx,
                is_active=True,
                created_at=None,
            )
            for idx, cat in enumerate(LESSON_CATEGORIES)
        ]
    return categories


@router.get("/categories/all", response_model=List[LessonCategoryResponse])
def get_all_categories(db: Session = Depends(get_db)):
    """Tutte le categorie (anche disattivate) — lettura."""
    return db.query(LessonCategory).order_by(LessonCategory.order).all()


# ============== TOPICS (lettura pubblica) ==============

@router.get("/topics", response_model=List[TheoryTopicResponse])
def get_topics(db: Session = Depends(get_db)):
    """Argomenti teorici attivi."""
    topics = db.query(TheoryTopic).filter(
        TheoryTopic.is_active == True
    ).order_by(TheoryTopic.order).all()
    if not topics:
        return [
            TheoryTopicResponse(
                id=idx,
                topic=t["topic"],
                description=t.get("description"),
                icon=None,
                order=idx,
                is_active=True,
                created_at=None,
            )
            for idx, t in enumerate(THEORY_TOPICS)
        ]
    return topics


@router.get("/topics/all", response_model=List[TheoryTopicResponse])
def get_all_topics(db: Session = Depends(get_db)):
    """Tutti gli argomenti (anche disattivati) — lettura."""
    return db.query(TheoryTopic).order_by(TheoryTopic.order).all()
