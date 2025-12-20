from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.auth import get_current_admin_user, get_password_hash
from app.models import (
    User, Language, LessonCategory, TheoryTopic,
    SUPPORTED_LANGUAGES, LESSON_CATEGORIES, THEORY_TOPICS
)
from app.schemas import (
    AdminUserCreate, AdminUserUpdate, AdminUserResponse,
    LanguageCreate, LanguageUpdate, LanguageResponse,
    LessonCategoryCreate, LessonCategoryUpdate, LessonCategoryResponse,
    TheoryTopicCreate, TheoryTopicUpdate, TheoryTopicResponse
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])


# ============== USER MANAGEMENT ==============

@router.get("/users", response_model=List[AdminUserResponse])
def get_all_users(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene la lista di tutti gli utenti (solo admin)"""
    return db.query(User).order_by(User.created_at.desc()).all()


@router.get("/users/{user_id}", response_model=AdminUserResponse)
def get_user(
    user_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene un utente specifico (solo admin)"""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Utente non trovato")
    return user


@router.post("/users", response_model=AdminUserResponse)
def create_user(
    user_data: AdminUserCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Crea un nuovo utente (solo admin)"""
    # Verifica email univoca
    if db.query(User).filter(User.email == user_data.email).first():
        raise HTTPException(status_code=400, detail="Email già registrata")
    
    # Verifica username univoco
    if db.query(User).filter(User.username == user_data.username).first():
        raise HTTPException(status_code=400, detail="Username già in uso")
    
    hashed_password = get_password_hash(user_data.password)
    db_user = User(
        email=user_data.email,
        username=user_data.username,
        hashed_password=hashed_password,
        is_admin=user_data.is_admin
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


@router.put("/users/{user_id}", response_model=AdminUserResponse)
def update_user(
    user_id: int,
    user_data: AdminUserUpdate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Aggiorna un utente (solo admin)"""
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Utente non trovato")
    
    update_data = user_data.model_dump(exclude_unset=True)
    
    # Gestisci la password separatamente
    if "password" in update_data and update_data["password"]:
        update_data["hashed_password"] = get_password_hash(update_data.pop("password"))
    elif "password" in update_data:
        del update_data["password"]
    
    for key, value in update_data.items():
        setattr(db_user, key, value)
    
    db.commit()
    db.refresh(db_user)
    return db_user


@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Elimina un utente (solo admin)"""
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Non puoi eliminare te stesso")
    
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Utente non trovato")
    
    db.delete(db_user)
    db.commit()
    return {"message": "Utente eliminato con successo"}


@router.post("/users/{user_id}/toggle-admin")
def toggle_admin(
    user_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Promuove/demoziona un utente a/da admin (solo admin)"""
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Non puoi modificare il tuo stato admin")
    
    db_user = db.query(User).filter(User.id == user_id).first()
    if not db_user:
        raise HTTPException(status_code=404, detail="Utente non trovato")
    
    db_user.is_admin = not db_user.is_admin
    db.commit()
    
    status = "amministratore" if db_user.is_admin else "utente normale"
    return {"message": f"Utente ora è {status}", "is_admin": db_user.is_admin}


# ============== LANGUAGES ==============

@router.get("/languages", response_model=List[LanguageResponse])
def get_all_languages(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutte le lingue (anche disattivate)"""
    return db.query(Language).order_by(Language.name).all()


@router.post("/languages", response_model=LanguageResponse)
def create_language(
    language: LanguageCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Crea una nuova lingua"""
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
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Aggiorna una lingua"""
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
def delete_language(
    language_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Disattiva una lingua"""
    db_language = db.query(Language).filter(Language.id == language_id).first()
    if not db_language:
        raise HTTPException(status_code=404, detail="Lingua non trovata")
    
    db_language.is_active = False
    db.commit()
    return {"message": "Lingua disattivata con successo"}


# ============== LESSON CATEGORIES ==============

@router.get("/categories", response_model=List[LessonCategoryResponse])
def get_all_categories(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutte le categorie (anche disattivate)"""
    return db.query(LessonCategory).order_by(LessonCategory.order).all()


@router.post("/categories", response_model=LessonCategoryResponse)
def create_category(
    category: LessonCategoryCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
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
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Aggiorna una categoria"""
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
def delete_category(
    category_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Disattiva una categoria"""
    db_category = db.query(LessonCategory).filter(LessonCategory.id == category_id).first()
    if not db_category:
        raise HTTPException(status_code=404, detail="Categoria non trovata")
    
    db_category.is_active = False
    db.commit()
    return {"message": "Categoria disattivata con successo"}


# ============== THEORY TOPICS ==============

@router.get("/topics", response_model=List[TheoryTopicResponse])
def get_all_topics(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutti gli argomenti teorici (anche disattivati)"""
    return db.query(TheoryTopic).order_by(TheoryTopic.order).all()


@router.post("/topics", response_model=TheoryTopicResponse)
def create_topic(
    topic: TheoryTopicCreate,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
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
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Aggiorna un argomento teorico"""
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
def delete_topic(
    topic_id: int,
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Disattiva un argomento teorico"""
    db_topic = db.query(TheoryTopic).filter(TheoryTopic.id == topic_id).first()
    if not db_topic:
        raise HTTPException(status_code=404, detail="Argomento non trovato")
    
    db_topic.is_active = False
    db.commit()
    return {"message": "Argomento disattivato con successo"}


# ============== SEEDING ==============

@router.post("/seed")
def seed_database(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Popola il database con i dati iniziali (solo admin)"""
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


# ============== STATS ==============

@router.get("/stats")
def get_admin_stats(
    admin: User = Depends(get_current_admin_user),
    db: Session = Depends(get_db)
):
    """Ottiene statistiche generali (solo admin)"""
    return {
        "total_users": db.query(User).count(),
        "admin_users": db.query(User).filter(User.is_admin == True).count(),
        "active_languages": db.query(Language).filter(Language.is_active == True).count(),
        "total_languages": db.query(Language).count(),
        "active_categories": db.query(LessonCategory).filter(LessonCategory.is_active == True).count(),
        "total_categories": db.query(LessonCategory).count(),
        "active_topics": db.query(TheoryTopic).filter(TheoryTopic.is_active == True).count(),
        "total_topics": db.query(TheoryTopic).count(),
    }
