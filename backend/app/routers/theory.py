from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session, sessionmaker
from typing import List, Optional
from datetime import datetime, timezone
import json
import logging
from app.database import get_db, SessionLocal
from app.auth import get_current_user
from app.models import User, TheoryLesson, TheoryProgress, TheoryTopic, THEORY_TOPICS
from app.services.ai_service import ai_service
from app.gamification import award_xp, register_activity

logger = logging.getLogger(__name__)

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
    
    # Una sola query per tutti i progressi (fix B10: evita N+1)
    lesson_ids = [l.id for l in lessons]
    progress_map = {}
    if lesson_ids:
        progresses = db.query(TheoryProgress).filter(
            TheoryProgress.user_id == current_user.id,
            TheoryProgress.theory_lesson_id.in_(lesson_ids),
        ).all()
        progress_map = {p.theory_lesson_id: p for p in progresses}

    result = []
    for lesson in lessons:
        progress = progress_map.get(lesson.id)
        result.append({
            "id": lesson.id,
            "title": lesson.title,
            "topic": lesson.topic,
            "level": lesson.level,
            "order": lesson.order,
            "xp_reward": lesson.xp_reward,
            "is_completed": progress.completed if progress else False,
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
            completed_at=datetime.now(timezone.utc),
        )
        db.add(progress)
        xp_earned = lesson.xp_reward
        award_xp(db, current_user.id, xp_earned)
    elif not progress.completed:
        progress.completed = True
        progress.completed_at = datetime.now(timezone.utc)
        xp_earned = lesson.xp_reward
        award_xp(db, current_user.id, xp_earned)

    register_activity(db, current_user)
    db.commit()
    
    return {
        "completed": True,
        "xp_earned": xp_earned
    }


class RegenerateLessonRequest(BaseModel):
    feedback: Optional[str] = None


@router.post("/lessons/{lesson_id}/regenerate")
def regenerate_theory_lesson(
    lesson_id: int,
    body: RegenerateLessonRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Rigenera una lezione teorica aggiornando il record esistente (stesso ID)"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")
    
    lesson = db.query(TheoryLesson).filter(TheoryLesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")
    
    # Resetta i progressi
    db.query(TheoryProgress).filter(
        TheoryProgress.theory_lesson_id == lesson_id
    ).delete()
    
    try:
        lesson_data = ai_service.generate_theory_lesson(
            topic=lesson.topic,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            level=lesson.level,
            feedback=body.feedback,
        )
        
        full_content = f"{lesson_data.get('introduction', '')}\n\n"
        full_content += lesson_data.get('content', '')
        
        if lesson_data.get('tips'):
            full_content += f"\n\n## 💡 Consigli\n{lesson_data.get('tips')}"
        
        if lesson_data.get('common_mistakes'):
            full_content += f"\n\n## ⚠️ Errori Comuni\n{lesson_data.get('common_mistakes')}"
        
        # Aggiorna il record esistente — stesso ID
        lesson.title = lesson_data.get('title', lesson.topic)
        lesson.content = full_content
        lesson.examples = json.dumps(lesson_data.get('examples', []))
        lesson.xp_reward = 5 * lesson.level
        
        db.commit()
        db.refresh(lesson)
        
        return {
            "message": "Lezione rigenerata con successo",
            "lesson_id": lesson.id
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate/{topic}")
def generate_theory_lesson(
    topic: str,
    level: int = 1,
    force: bool = False,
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
        if not force:
            return {"message": "Lezione già esistente", "lesson_id": existing.id}
        # Rigenera forzatamente
        db.query(TheoryProgress).filter(
            TheoryProgress.theory_lesson_id == existing.id
        ).delete()
        db.delete(existing)
        db.commit()
    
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


def _build_lesson_content(lesson_data: dict) -> str:
    content = f"{lesson_data.get('introduction', '')}\n\n"
    content += lesson_data.get('content', '')
    if lesson_data.get('tips'):
        content += f"\n\n## 💡 Consigli\n{lesson_data.get('tips')}"
    if lesson_data.get('common_mistakes'):
        content += f"\n\n## ⚠️ Errori Comuni\n{lesson_data.get('common_mistakes')}"
    return content


def _generate_all_background(native_language: str, target_language: str) -> None:
    """Genera tutte le lezioni teoriche base in background con una sessione DB dedicata."""
    db: Session = SessionLocal()
    try:
        # Rileggi i topics con la sessione del task
        topics_raw = db.query(TheoryTopic).filter(TheoryTopic.is_active == True).order_by(TheoryTopic.order).all()
        topics = [{"topic": t.topic, "description": t.description, "icon": t.icon} for t in topics_raw] or THEORY_TOPICS

        for idx, topic_info in enumerate(topics[:10]):
            # Salta se già esistente (altra richiesta concorrente potrebbe averlo creato)
            already = db.query(TheoryLesson).filter(
                TheoryLesson.topic == topic_info["topic"],
                TheoryLesson.native_language == native_language,
                TheoryLesson.target_language == target_language,
                TheoryLesson.level == 1,
            ).first()
            if already:
                continue
            try:
                lesson_data = ai_service.generate_theory_lesson(
                    topic=topic_info["topic"],
                    native_language=native_language,
                    target_language=target_language,
                    level=1,
                )
                new_lesson = TheoryLesson(
                    title=lesson_data.get("title", topic_info["topic"]),
                    topic=topic_info["topic"],
                    content=_build_lesson_content(lesson_data),
                    examples=json.dumps(lesson_data.get("examples", [])),
                    level=1,
                    order=idx,
                    native_language=native_language,
                    target_language=target_language,
                    xp_reward=5,
                )
                db.add(new_lesson)
                db.commit()
                logger.info("Theory lesson generated: %s (%s→%s)", topic_info["topic"], native_language, target_language)
            except Exception as exc:
                logger.warning("Theory lesson generation failed for %s: %s", topic_info["topic"], exc)
                db.rollback()
    finally:
        db.close()


@router.post("/generate-all", status_code=202)
def generate_all_theory_lessons(
    background_tasks: BackgroundTasks,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Avvia in background la generazione di tutte le lezioni teoriche base per l'utente.

    Ritorna 202 Accepted immediatamente; la generazione avviene in background.
    """
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")

    existing = db.query(TheoryLesson).filter(
        TheoryLesson.native_language == current_user.native_language,
        TheoryLesson.target_language == current_user.target_language,
    ).count()

    if existing > 0:
        return {"message": f"Esistono già {existing} lezioni", "started": False}

    background_tasks.add_task(
        _generate_all_background,
        current_user.native_language,
        current_user.target_language,
    )
    return {"message": "Generazione avviata in background", "started": True}
