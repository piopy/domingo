from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.auth import get_current_user
from app.models import User, Lesson, UserProgress, ExerciseHistory
from app.schemas import ExerciseGenerate, ExerciseBatchGenerate, ExerciseResponse, ExerciseSubmit, ExerciseResult
from app.services.ai_service import ai_service
from datetime import date, datetime

router = APIRouter(prefix="/api/exercises", tags=["Exercises"])


@router.post("/generate", response_model=ExerciseResponse)
def generate_exercise(
    data: ExerciseGenerate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera un nuovo esercizio usando l'AI"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    topic = data.topic
    if data.lesson_id:
        lesson = db.query(Lesson).filter(Lesson.id == data.lesson_id).first()
        if lesson:
            topic = lesson.category
    
    try:
        exercise = ai_service.generate_exercise(
            exercise_type=data.exercise_type,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            difficulty=data.difficulty,
            topic=topic
        )
        
        response = {
            "type": exercise.get("type", data.exercise_type),
            "question": exercise.get("question", ""),
            "options": exercise.get("options"),
            "hint": exercise.get("hint"),
            "context": exercise.get("context"),
            "correct_answer": exercise.get("correct_answer", "")  # Includi la risposta corretta
        }
        
        # Per sentence_order, aggiungi words come options
        if exercise.get("words"):
            response["options"] = exercise.get("words")
        
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-batch", response_model=List[ExerciseResponse])
def generate_exercise_batch(
    data: ExerciseBatchGenerate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Genera esercizi in batch.
    
    Supporta:
    - Lezioni: passa lesson_id per usare categoria/livello della lezione
    - Pratica: passa exercise_type per un tipo specifico + exclude_questions per evitare ripetizioni
    """
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    topic = data.topic
    difficulty = data.difficulty
    exercise_types = None
    
    if data.lesson_id:
        lesson = db.query(Lesson).filter(Lesson.id == data.lesson_id).first()
        if lesson:
            topic = lesson.category
            difficulty = lesson.level
    
    # Se è specificato un tipo singolo, usa solo quello (per pratica)
    if data.exercise_type:
        exercise_types = [data.exercise_type]
    
    try:
        exercises = ai_service.generate_exercises_batch(
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            difficulty=difficulty,
            topic=topic,
            count=data.count,
            exercise_types=exercise_types,
            exclude_questions=data.exclude_questions
        )
        
        # Formatta ogni esercizio per la risposta
        response = []
        for exercise in exercises:
            ex_response = {
                "type": exercise.get("type", "translation"),
                "question": exercise.get("question", ""),
                "options": exercise.get("options"),
                "hint": exercise.get("hint"),
                "context": exercise.get("context"),
                "correct_answer": exercise.get("correct_answer", "")
            }
            
            # Per sentence_order, aggiungi words come options
            if exercise.get("words"):
                ex_response["options"] = exercise.get("words")
            
            response.append(ex_response)
        
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit", response_model=ExerciseResult)
def submit_answer(
    data: ExerciseSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Invia una risposta e ottiene la valutazione"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(
            status_code=400,
            detail="Devi prima selezionare le tue lingue"
        )
    
    try:
        # Valuta la risposta con AI
        evaluation = ai_service.evaluate_answer(
            question=data.question,
            user_answer=data.user_answer,
            correct_answer=data.correct_answer,
            exercise_type=data.exercise_type,
            native_language=current_user.native_language,
            target_language=current_user.target_language
        )
        
        is_correct = evaluation.get("is_correct", False)
        xp_earned = 10 if is_correct else 0
        
        # Salva nella history
        history = ExerciseHistory(
            user_id=current_user.id,
            lesson_id=data.lesson_id,
            exercise_type=data.exercise_type,
            question=data.question,
            user_answer=data.user_answer,
            correct_answer=data.correct_answer,
            is_correct=is_correct,
            xp_earned=xp_earned
        )
        db.add(history)
        
        # Aggiorna XP utente
        if is_correct:
            current_user.xp_points += xp_earned
            
            # Aggiorna livello (ogni 100 XP = 1 livello)
            new_level = (current_user.xp_points // 100) + 1
            if new_level > current_user.level:
                current_user.level = new_level
        
        # Aggiorna streak
        today = date.today()
        if current_user.last_activity_date != today:
            if current_user.last_activity_date:
                days_diff = (today - current_user.last_activity_date).days
                if days_diff == 1:
                    current_user.current_streak += 1
                elif days_diff > 1:
                    current_user.current_streak = 1
            else:
                current_user.current_streak = 1
            
            if current_user.current_streak > current_user.longest_streak:
                current_user.longest_streak = current_user.current_streak
            
            current_user.last_activity_date = today
        
        db.commit()
        
        explanation = evaluation.get("explanation", "")
        if evaluation.get("suggestion"):
            explanation += f" {evaluation.get('suggestion')}"
        
        return {
            "is_correct": is_correct,
            "correct_answer": data.correct_answer,
            "explanation": explanation,
            "xp_earned": xp_earned
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/complete-lesson/{lesson_id}")
def complete_lesson(
    lesson_id: int,
    score: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Segna una lezione come completata"""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")
    
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.lesson_id == lesson_id
    ).first()
    
    if progress:
        progress.attempts += 1
        if score > progress.score:
            progress.score = score
        if score >= 70 and not progress.completed:
            progress.completed = True
            progress.completed_at = datetime.utcnow()
            current_user.xp_points += lesson.xp_reward
    else:
        progress = UserProgress(
            user_id=current_user.id,
            lesson_id=lesson_id,
            completed=score >= 70,
            score=score,
            attempts=1,
            completed_at=datetime.utcnow() if score >= 70 else None
        )
        db.add(progress)
        if score >= 70:
            current_user.xp_points += lesson.xp_reward
    
    db.commit()
    
    return {
        "completed": progress.completed,
        "score": progress.score,
        "xp_earned": lesson.xp_reward if progress.completed else 0
    }


@router.get("/types")
def get_exercise_types():
    """Ottiene i tipi di esercizi disponibili"""
    return [
        {"id": "translation", "name": "Traduzione", "description": "Traduci dalla tua lingua a quella target"},
        {"id": "translation_reverse", "name": "Traduzione Inversa", "description": "Traduci dalla lingua target alla tua"},
        {"id": "fill_blank", "name": "Completa la Frase", "description": "Inserisci la parola mancante"},
        {"id": "multiple_choice", "name": "Scelta Multipla", "description": "Scegli la risposta corretta"},
        {"id": "matching", "name": "Abbinamento", "description": "Abbina le parole con le traduzioni"},
        {"id": "comprehension", "name": "Comprensione del Testo", "description": "Leggi il testo e rispondi alle domande"},
        {"id": "sentence_order", "name": "Riordina la Frase", "description": "Metti le parole nel ordine corretto"}
    ]
