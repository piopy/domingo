from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models import (
    Language, LessonCategory, TheoryTopic,
    SUPPORTED_LANGUAGES, LESSON_CATEGORIES, THEORY_TOPICS
)
from app.schemas import (
    LanguageCreate, LanguageUpdate, LanguageResponse,
    LessonCategoryCreate, LessonCategoryUpdate, LessonCategoryResponse,
    TheoryTopicCreate, TheoryTopicUpdate, TheoryTopicResponse
)

router = APIRouter(prefix="/api/config", tags=["Configuration"])


# ============== LANGUAGES ==============

@router.get("/languages", response_model=List[LanguageResponse])
def get_languages(db: Session = Depends(get_db)):
    """Ottiene tutte le lingue dal database"""
    languages = db.query(Language).filter(Language.is_active == True).all()
    
    # Se non ci sono lingue nel DB, restituisci i fallback
    if not languages:
        return [
            LanguageResponse(
                id=idx,
                code=lang["code"],
                name=lang["name"],
                native_name=lang["native_name"],
                is_active=True,
                created_at=None
            ) for idx, lang in enumerate(SUPPORTED_LANGUAGES)
        ]
    
    return languages


@router.get("/languages/all", response_model=List[LanguageResponse])
def get_all_languages(db: Session = Depends(get_db)):
    """Ottiene tutte le lingue (anche disattivate) - per admin"""
    return db.query(Language).order_by(Language.name).all()


@router.post("/languages", response_model=LanguageResponse)
def create_language(language: LanguageCreate, db: Session = Depends(get_db)):
    """Crea una nuova lingua"""
    # Verifica che il codice non esista già
    existing = db.query(Language).filter(Language.code == language.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Codice lingua già esistente")
    
    db_language = Language(**language.model_dump())
    db.add(db_language)
    db.commit()
    db.refresh(db_language)
    return db_language


@router.put("/languages/{language_id}", response_model=LanguageResponse)
def update_language(
    language_id: int,
    language: LanguageUpdate,
    db: Session = Depends(get_db)
):
    """Aggiorna una lingua esistente"""
    db_language = db.query(Language).filter(Language.id == language_id).first()
    if not db_language:
        raise HTTPException(status_code=404, detail="Lingua non trovata")
    
    update_data = language.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_language, key, value)
    
    db.commit()
    db.refresh(db_language)
    return db_language


@router.delete("/languages/{language_id}")
def delete_language(language_id: int, db: Session = Depends(get_db)):
    """Elimina una lingua (soft delete - disattiva)"""
    db_language = db.query(Language).filter(Language.id == language_id).first()
    if not db_language:
        raise HTTPException(status_code=404, detail="Lingua non trovata")
    
    db_language.is_active = False
    db.commit()
    return {"message": "Lingua disattivata con successo"}


# ============== LESSON CATEGORIES ==============

@router.get("/categories", response_model=List[LessonCategoryResponse])
def get_categories(db: Session = Depends(get_db)):
    """Ottiene tutte le categorie delle lezioni"""
    categories = db.query(LessonCategory).filter(
        LessonCategory.is_active == True
    ).order_by(LessonCategory.order).all()
    
    # Se non ci sono categorie nel DB, restituisci i fallback
    if not categories:
        return [
            LessonCategoryResponse(
                id=idx,
                name=cat,
                description=None,
                icon=None,
                order=idx,
                is_active=True,
                created_at=None
            ) for idx, cat in enumerate(LESSON_CATEGORIES)
        ]
    
    return categories


@router.get("/categories/all", response_model=List[LessonCategoryResponse])
def get_all_categories(db: Session = Depends(get_db)):
    """Ottiene tutte le categorie (anche disattivate) - per admin"""
    return db.query(LessonCategory).order_by(LessonCategory.order).all()


@router.post("/categories", response_model=LessonCategoryResponse)
def create_category(category: LessonCategoryCreate, db: Session = Depends(get_db)):
    """Crea una nuova categoria"""
    db_category = LessonCategory(**category.model_dump())
    db.add(db_category)
    db.commit()
    db.refresh(db_category)
    return db_category


@router.put("/categories/{category_id}", response_model=LessonCategoryResponse)
def update_category(
    category_id: int,
    category: LessonCategoryUpdate,
    db: Session = Depends(get_db)
):
    """Aggiorna una categoria esistente"""
    db_category = db.query(LessonCategory).filter(LessonCategory.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Categoria non trovata")
    
    update_data = category.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_category, key, value)
    
    db.commit()
    db.refresh(db_category)
    return db_category


@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db)):
    """Elimina una categoria (soft delete - disattiva)"""
    db_category = db.query(LessonCategory).filter(LessonCategory.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Categoria non trovata")
    
    db_category.is_active = False
    db.commit()
    return {"message": "Categoria disattivata con successo"}


# ============== THEORY TOPICS ==============

@router.get("/topics", response_model=List[TheoryTopicResponse])
def get_topics(db: Session = Depends(get_db)):
    """Ottiene tutti gli argomenti teorici"""
    topics = db.query(TheoryTopic).filter(
        TheoryTopic.is_active == True
    ).order_by(TheoryTopic.order).all()
    
    # Se non ci sono topics nel DB, restituisci i fallback
    if not topics:
        return [
            TheoryTopicResponse(
                id=idx,
                topic=t["topic"],
                description=t.get("description"),
                icon=None,
                order=idx,
                is_active=True,
                created_at=None
            ) for idx, t in enumerate(THEORY_TOPICS)
        ]
    
    return topics


@router.get("/topics/all", response_model=List[TheoryTopicResponse])
def get_all_topics(db: Session = Depends(get_db)):
    """Ottiene tutti gli argomenti (anche disattivati) - per admin"""
    return db.query(TheoryTopic).order_by(TheoryTopic.order).all()


@router.post("/topics", response_model=TheoryTopicResponse)
def create_topic(topic: TheoryTopicCreate, db: Session = Depends(get_db)):
    """Crea un nuovo argomento teorico"""
    db_topic = TheoryTopic(**topic.model_dump())
    db.add(db_topic)
    db.commit()
    db.refresh(db_topic)
    return db_topic


@router.put("/topics/{topic_id}", response_model=TheoryTopicResponse)
def update_topic(
    topic_id: int,
    topic: TheoryTopicUpdate,
    db: Session = Depends(get_db)
):
    """Aggiorna un argomento teorico esistente"""
    db_topic = db.query(TheoryTopic).filter(TheoryTopic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Argomento non trovato")
    
    update_data = topic.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_topic, key, value)
    
    db.commit()
    db.refresh(db_topic)
    return db_topic


@router.delete("/topics/{topic_id}")
def delete_topic(topic_id: int, db: Session = Depends(get_db)):
    """Elimina un argomento (soft delete - disattiva)"""
    db_topic = db.query(TheoryTopic).filter(TheoryTopic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Argomento non trovato")
    
    db_topic.is_active = False
    db.commit()
    return {"message": "Argomento disattivato con successo"}


# ============== SEEDING ==============

@router.post("/seed")
def seed_database(db: Session = Depends(get_db)):
    """Popola il database con i dati iniziali (solo se vuoto)"""
    result = {"languages": 0, "categories": 0, "topics": 0}
    
    # Seed Languages
    if db.query(Language).count() == 0:
        for lang in SUPPORTED_LANGUAGES:
            db_lang = Language(
                code=lang["code"],
                name=lang["name"],
                native_name=lang["native_name"],
                is_active=True
            )
            db.add(db_lang)
            result["languages"] += 1
    
    # Seed Categories
    if db.query(LessonCategory).count() == 0:
        for idx, cat in enumerate(LESSON_CATEGORIES):
            db_cat = LessonCategory(
                name=cat,
                order=idx,
                is_active=True
            )
            db.add(db_cat)
            result["categories"] += 1
    
    # Seed Topics
    if db.query(TheoryTopic).count() == 0:
        for idx, topic in enumerate(THEORY_TOPICS):
            db_topic = TheoryTopic(
                topic=topic["topic"],
                description=topic.get("description"),
                order=idx,
                is_active=True
            )
            db.add(db_topic)
            result["topics"] += 1
    
    db.commit()
    
    return {
        "message": "Database popolato con successo",
        "created": result
    }
