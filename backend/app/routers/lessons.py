from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.auth import get_current_user
from app.models import (
    User, Lesson, UserProgress, 
    Language, LessonCategory,
    SUPPORTED_LANGUAGES, LESSON_CATEGORIES
)
from app.schemas import LessonResponse, LanguageSchema

router = APIRouter(prefix="/api/lessons", tags=["Lessons"])


def get_languages_from_db(db: Session) -> List[dict]:
    """Ottiene le lingue dal database o usa i fallback"""
    languages = db.query(Language).filter(Language.is_active == True).all()
    
    if languages:
        return [
            {"code": l.code, "name": l.name, "native_name": l.native_name}
            for l in languages
        ]
    
    return SUPPORTED_LANGUAGES


def get_categories_from_db(db: Session) -> List[str]:
    """Ottiene le categorie dal database o usa i fallback"""
    categories = db.query(LessonCategory).filter(
        LessonCategory.is_active == True
    ).order_by(LessonCategory.order).all()
    
    if categories:
        return [c.name for c in categories]
    
    return LESSON_CATEGORIES


@router.get("/languages", response_model=List[LanguageSchema])
def get_languages(db: Session = Depends(get_db)):
    """Ottiene la lista delle lingue supportate"""
    return get_languages_from_db(db)


@router.get("/categories")
def get_categories(db: Session = Depends(get_db)):
    """Ottiene la lista delle categorie di lezioni"""
    return get_categories_from_db(db)


@router.get("/", response_model=List[LessonResponse])
def get_lessons(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutte le lezioni per l'utente corrente basate sulle sue lingue"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    lessons = db.query(Lesson).filter(
        Lesson.native_language == current_user.native_language,
        Lesson.target_language == current_user.target_language
    ).order_by(Lesson.level, Lesson.order).all()

    # Una sola query per tutti i progressi dell'utente (fix B10: evita N+1)
    lesson_ids = [l.id for l in lessons]
    progress_map = {}
    if lesson_ids:
        progresses = db.query(UserProgress).filter(
            UserProgress.user_id == current_user.id,
            UserProgress.lesson_id.in_(lesson_ids)
        ).all()
        progress_map = {p.lesson_id: p for p in progresses}

    result = []
    for lesson in lessons:
        progress = progress_map.get(lesson.id)
        result.append({
            "id": lesson.id,
            "title": lesson.title,
            "description": lesson.description,
            "level": lesson.level,
            "order": lesson.order,
            "category": lesson.category,
            "xp_reward": lesson.xp_reward,
            "native_language": lesson.native_language,
            "target_language": lesson.target_language,
            "created_at": lesson.created_at,
            "is_completed": progress.completed if progress else False,
            "user_score": progress.score if progress else None,
        })

    return result


@router.get("/missing-categories")
def get_missing_categories(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene le categorie per cui l'utente non ha ancora lezioni"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    # Ottieni tutte le categorie attive dal database
    all_categories = get_categories_from_db(db)
    
    # Ottieni le categorie per cui l'utente ha già lezioni
    existing_categories = db.query(Lesson.category).filter(
        Lesson.native_language == current_user.native_language,
        Lesson.target_language == current_user.target_language
    ).distinct().all()
    existing_category_names = {cat[0] for cat in existing_categories}
    
    # Trova le categorie mancanti
    missing = [cat for cat in all_categories if cat not in existing_category_names]
    
    return {"missing_categories": missing}


@router.get("/{lesson_id}", response_model=LessonResponse)
def get_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene una lezione specifica"""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")
    
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.lesson_id == lesson.id
    ).first()
    
    return {
        "id": lesson.id,
        "title": lesson.title,
        "description": lesson.description,
        "level": lesson.level,
        "order": lesson.order,
        "category": lesson.category,
        "xp_reward": lesson.xp_reward,
        "native_language": lesson.native_language,
        "target_language": lesson.target_language,
        "created_at": lesson.created_at,
        "is_completed": progress.completed if progress else False,
        "user_score": progress.score if progress else None
    }


@router.post("/generate")
def generate_lessons_for_user(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera lezioni per la combinazione di lingue dell'utente se non esistono"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    # Controlla se esistono già lezioni per questa combinazione
    existing = db.query(Lesson).filter(
        Lesson.native_language == current_user.native_language,
        Lesson.target_language == current_user.target_language
    ).first()
    
    if existing:
        return {"message": "Le lezioni esistono già", "created": 0}
    
    # Ottieni le categorie dal database
    categories = get_categories_from_db(db)
    
    # Crea lezioni per ogni categoria e livello
    created_count = 0
    for level in range(1, 4):  # 3 livelli
        for idx, category in enumerate(categories):
            lesson = Lesson(
                title=f"{category} - Livello {level}",
                description=f"Impara vocaboli e frasi relative a {category.lower()}",
                level=level,
                order=idx,
                category=category,
                native_language=current_user.native_language,
                target_language=current_user.target_language,
                xp_reward=10 * level
            )
            db.add(lesson)
            created_count += 1
    
    db.commit()
    return {"message": f"Create {created_count} lezioni", "created": created_count}


@router.post("/generate-category/{category_name}")
def generate_lessons_for_category(
    category_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera lezioni per una categoria specifica"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    # Verifica che la categoria esista e sia attiva
    all_categories = get_categories_from_db(db)
    if category_name not in all_categories:
        raise HTTPException(
            status_code=404,
            detail="Categoria non trovata"
        )
    
    # Controlla se esistono già lezioni per questa categoria e combinazione lingue
    existing = db.query(Lesson).filter(
        Lesson.native_language == current_user.native_language,
        Lesson.target_language == current_user.target_language,
        Lesson.category == category_name
    ).first()
    
    if existing:
        return {"message": "Le lezioni per questa categoria esistono già", "created": 0}
    
    # Calcola l'ordine basandosi sull'indice nella lista delle categorie
    category_order = all_categories.index(category_name)
    
    # Crea lezioni per ogni livello
    created_count = 0
    for level in range(1, 4):  # 3 livelli
        lesson = Lesson(
            title=f"{category_name} - Livello {level}",
            description=f"Impara vocaboli e frasi relative a {category_name.lower()}",
            level=level,
            order=category_order,
            category=category_name,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            xp_reward=10 * level
        )
        db.add(lesson)
        created_count += 1
    
    db.commit()
    return {"message": f"Create {created_count} lezioni per '{category_name}'", "created": created_count}
