from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
import json
from app.database import get_db
from app.auth import get_current_user
from app.models import User, TheoryLesson, TheoryProgress, TheoryTopic, THEORY_TOPICS
from app.services.ai_service import ai_service

router = APIRouter(prefix="/api/theory", tags=["Theory Lessons"])


def get_topics_from_db(db: Session) -> List[dict]:
    """Ottiene i topics dal database o usa i fallback"""
    topics = db.query(TheoryTopic).filter(
        TheoryTopic.is_active == True
    ).order_by(TheoryTopic.order).all()
    
    if topics:
        return [
            {"topic": t.topic, "description": t.description, "icon": t.icon}
            for t in topics
        ]
    
    return THEORY_TOPICS


@router.get("/topics")
def get_theory_topics(db: Session = Depends(get_db)):
    """Ottiene la lista degli argomenti teorici disponibili"""
    return get_topics_from_db(db)


@router.get("/lessons")
def get_theory_lessons(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutte le lezioni teoriche per la combinazione lingue dell'utente"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")
    
    lessons = db.query(TheoryLesson).filter(
        TheoryLesson.native_language == current_user.native_language,
        TheoryLesson.target_language == current_user.target_language
    ).order_by(TheoryLesson.level, TheoryLesson.order).all()
    
    # Aggiungi info sul progresso
    result = []
    for lesson in lessons:
        progress = db.query(TheoryProgress).filter(
            TheoryProgress.user_id == current_user.id,
            TheoryProgress.theory_lesson_id == lesson.id
        ).first()
        
        result.append({
            "id": lesson.id,
            "title": lesson.title,
            "topic": lesson.topic,
            "level": lesson.level,
            "order": lesson.order,
            "xp_reward": lesson.xp_reward,
            "is_completed": progress.completed if progress else False
        })
    
    return result


@router.get("/lessons/{lesson_id}")
def get_theory_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene il contenuto completo di una lezione teorica"""
    lesson = db.query(TheoryLesson).filter(TheoryLesson.id == lesson_id).first()
    
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")
    
    progress = db.query(TheoryProgress).filter(
        TheoryProgress.user_id == current_user.id,
        TheoryProgress.theory_lesson_id == lesson.id
    ).first()
    
    # Parse examples from JSON
    examples = []
    if lesson.examples:
        try:
            examples = json.loads(lesson.examples)
        except:
            examples = []
    
    return {
        "id": lesson.id,
        "title": lesson.title,
        "topic": lesson.topic,
        "content": lesson.content,
        "examples": examples,
        "level": lesson.level,
        "xp_reward": lesson.xp_reward,
        "is_completed": progress.completed if progress else False
    }


@router.post("/lessons/{lesson_id}/complete")
def complete_theory_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Segna una lezione teorica come completata"""
    lesson = db.query(TheoryLesson).filter(TheoryLesson.id == lesson_id).first()
    
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")
    
    progress = db.query(TheoryProgress).filter(
        TheoryProgress.user_id == current_user.id,
        TheoryProgress.theory_lesson_id == lesson_id
    ).first()
    
    xp_earned = 0
    
    if not progress:
        progress = TheoryProgress(
            user_id=current_user.id,
            theory_lesson_id=lesson_id,
            completed=True,
            completed_at=datetime.utcnow()
        )
        db.add(progress)
        xp_earned = lesson.xp_reward
        current_user.xp_points += xp_earned
    elif not progress.completed:
        progress.completed = True
        progress.completed_at = datetime.utcnow()
        xp_earned = lesson.xp_reward
        current_user.xp_points += xp_earned
    
    db.commit()
    
    return {
        "completed": True,
        "xp_earned": xp_earned
    }


@router.post("/generate/{topic}")
def generate_theory_lesson(
    topic: str,
    level: int = 1,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera una nuova lezione teorica su un argomento specifico"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")
    
    # Controlla se esiste già
    existing = db.query(TheoryLesson).filter(
        TheoryLesson.topic == topic,
        TheoryLesson.native_language == current_user.native_language,
        TheoryLesson.target_language == current_user.target_language,
        TheoryLesson.level == level
    ).first()
    
    if existing:
        return {"message": "Lezione già esistente", "lesson_id": existing.id}
    
    try:
        # Genera con AI
        lesson_data = ai_service.generate_theory_lesson(
            topic=topic,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            level=level
        )
        
        # Costruisci il contenuto completo
        full_content = f"{lesson_data.get('introduction', '')}\n\n"
        full_content += lesson_data.get('content', '')
        
        if lesson_data.get('tips'):
            full_content += f"\n\n## 💡 Consigli\n{lesson_data.get('tips')}"
        
        if lesson_data.get('common_mistakes'):
            full_content += f"\n\n## ⚠️ Errori Comuni\n{lesson_data.get('common_mistakes')}"
        
        # Trova l'ordine dal database
        topics = get_topics_from_db(db)
        topic_order = next(
            (i for i, t in enumerate(topics) if t["topic"] == topic),
            0
        )
        
        # Salva nel database
        new_lesson = TheoryLesson(
            title=lesson_data.get('title', topic),
            topic=topic,
            content=full_content,
            examples=json.dumps(lesson_data.get('examples', [])),
            level=level,
            order=topic_order,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            xp_reward=5 * level
        )
        db.add(new_lesson)
        db.commit()
        db.refresh(new_lesson)
        
        return {
            "message": "Lezione generata con successo",
            "lesson_id": new_lesson.id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-all")
def generate_all_theory_lessons(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera tutte le lezioni teoriche di base per l'utente"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")
    
    # Controlla se esistono già
    existing = db.query(TheoryLesson).filter(
        TheoryLesson.native_language == current_user.native_language,
        TheoryLesson.target_language == current_user.target_language
    ).count()
    
    if existing > 0:
        return {"message": f"Esistono già {existing} lezioni", "created": 0}
    
    # Ottieni i topics dal database
    topics = get_topics_from_db(db)
    
    created = 0
    for idx, topic_info in enumerate(topics[:10]):  # Prime 10 lezioni base
        try:
            lesson_data = ai_service.generate_theory_lesson(
                topic=topic_info["topic"],
                native_language=current_user.native_language,
                target_language=current_user.target_language,
                level=1
            )
            
            full_content = f"{lesson_data.get('introduction', '')}\n\n"
            full_content += lesson_data.get('content', '')
            
            if lesson_data.get('tips'):
                full_content += f"\n\n## 💡 Consigli\n{lesson_data.get('tips')}"
            
            if lesson_data.get('common_mistakes'):
                full_content += f"\n\n## ⚠️ Errori Comuni\n{lesson_data.get('common_mistakes')}"
            
            new_lesson = TheoryLesson(
                title=lesson_data.get('title', topic_info["topic"]),
                topic=topic_info["topic"],
                content=full_content,
                examples=json.dumps(lesson_data.get('examples', [])),
                level=1,
                order=idx,
                native_language=current_user.native_language,
                target_language=current_user.target_language,
                xp_reward=5
            )
            db.add(new_lesson)
            created += 1
        except Exception as e:
            continue
    
    db.commit()
    return {"message": f"Create {created} lezioni teoriche", "created": created}
