import json
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from typing import Optional, List
from app.database import get_db
from app.auth import get_current_user
from app.models import User, Lesson, UserProgress, ExerciseHistory, Exercise
from app.schemas import ExerciseGenerate, ExerciseBatchGenerate, ExerciseResponse, ExerciseSubmit, ExerciseResult
from app.services.ai_service import ai_service
from app.gamification import award_xp, register_activity
from datetime import datetime, timezone

router = APIRouter(prefix="/api/exercises", tags=["Exercises"])


def _save_exercise(db: Session, raw: dict, user: User, lesson=None) -> Exercise:
    """Persiste un esercizio grezzo AI nel DB e restituisce il record."""
    options_raw = raw.get("options") or raw.get("pairs") or raw.get("words")
    ex = Exercise(
        type=raw.get("type", "translation"),
        native_language=user.native_language,
        target_language=user.target_language,
        category=lesson.category if lesson else raw.get("category"),
        difficulty=lesson.level if lesson else raw.get("difficulty", 1),
        question=raw.get("question", ""),
        options=json.dumps(options_raw) if options_raw is not None else None,
        context=raw.get("context"),
        correct_answer=raw.get("correct_answer", ""),
        hint=raw.get("hint"),
        answered_by=json.dumps([]),
    )
    db.add(ex)
    db.flush()
    return ex


def _raw_to_response(raw: dict, exercise_id: int) -> dict:
    """Converte un esercizio grezzo nel payload da mandare al client (senza correct_answer)."""
    options_raw = raw.get("options") or raw.get("pairs") or raw.get("words")
    return {
        "exercise_id": exercise_id,
        "type": raw.get("type", "translation"),
        "question": raw.get("question", ""),
        "options": options_raw,
        "hint": raw.get("hint"),
        "context": raw.get("context"),
    }


@router.post("/generate", response_model=ExerciseResponse)
def generate_exercise(
    data: ExerciseGenerate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Genera un nuovo esercizio usando l'AI e lo salva server-side."""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Devi prima selezionare le tue lingue")

    lesson = None
    topic = data.topic
    if data.lesson_id:
        lesson = db.query(Lesson).filter(Lesson.id == data.lesson_id).first()
        if lesson:
            topic = lesson.category

    try:
        raw = ai_service.generate_exercise(
            exercise_type=data.exercise_type,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            difficulty=data.difficulty,
            topic=topic,
        )
        ex = _save_exercise(db, raw, current_user, lesson)
        db.commit()
        return _raw_to_response(raw, ex.id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate-batch", response_model=List[ExerciseResponse])
def generate_exercise_batch(
    data: ExerciseBatchGenerate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Genera esercizi in batch, li salva server-side e restituisce gli id."""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Devi prima selezionare le tue lingue")

    topic = data.topic
    difficulty = data.difficulty
    exercise_types = None
    lesson = None

    if data.lesson_id:
        lesson = db.query(Lesson).filter(Lesson.id == data.lesson_id).first()
        if lesson:
            topic = lesson.category
            difficulty = lesson.level

    if data.exercise_type:
        exercise_types = [data.exercise_type]

    try:
        raws = ai_service.generate_exercises_batch(
            native_language=current_user.native_language,
            target_language=current_user.target_language,
            difficulty=difficulty,
            topic=topic,
            count=data.count,
            exercise_types=exercise_types,
            exclude_questions=data.exclude_questions,
        )

        responses = []
        for raw in raws:
            ex = _save_exercise(db, raw, current_user, lesson)
            responses.append(_raw_to_response(raw, ex.id))

        db.commit()
        return responses
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/submit", response_model=ExerciseResult)
def submit_answer(
    data: ExerciseSubmit,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Invia una risposta: il backend recupera la risposta corretta dal DB (fix B2)."""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Devi prima selezionare le tue lingue")

    # Recupera esercizio dal DB (la risposta corretta NON viene dal client)
    exercise = db.query(Exercise).filter(Exercise.id == data.exercise_id).first()
    if not exercise:
        raise HTTPException(status_code=404, detail="Esercizio non trovato")

    # Anti-replay: un esercizio già valutato non assegna XP una seconda volta
    already_answered = current_user.id in json.loads(exercise.answered_by or "[]")

    try:
        evaluation = ai_service.evaluate_answer(
            question=exercise.question,
            user_answer=data.user_answer,
            correct_answer=exercise.correct_answer,
            exercise_type=exercise.type,
            native_language=current_user.native_language,
            target_language=current_user.target_language,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    is_correct = evaluation.get("is_correct", False)
    xp_earned = 0

    if is_correct and not already_answered:
        result = award_xp(db, current_user.id, 10)
        xp_earned = 10
        # Marca come già risposto
        answered = json.loads(exercise.answered_by or "[]")
        answered.append(current_user.id)
        exercise.answered_by = json.dumps(answered)

    register_activity(db, current_user)

    # Salva nella history
    history = ExerciseHistory(
        user_id=current_user.id,
        exercise_id=exercise.id,
        lesson_id=data.lesson_id,
        exercise_type=exercise.type,
        question=exercise.question,
        user_answer=data.user_answer,
        correct_answer=exercise.correct_answer,
        is_correct=is_correct,
        xp_earned=xp_earned,
    )
    db.add(history)
    db.commit()

    # Rileggi il livello aggiornato
    db.refresh(current_user)

    explanation = evaluation.get("explanation", "")
    if evaluation.get("suggestion"):
        explanation += f" {evaluation.get('suggestion')}"

    return {
        "is_correct": is_correct,
        "correct_answer": exercise.correct_answer,   # rivelata solo nel risultato
        "explanation": explanation,
        "xp_earned": xp_earned,
    }


class CompleteLessonBody(BaseModel):
    score: int = Field(..., ge=0, le=100)


@router.post("/complete-lesson/{lesson_id}")
def complete_lesson(
    lesson_id: int,
    body: CompleteLessonBody,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Segna una lezione come completata (fix B13: score validato nel body)."""
    lesson = db.query(Lesson).filter(Lesson.id == lesson_id).first()
    if not lesson:
        raise HTTPException(status_code=404, detail="Lezione non trovata")

    score = body.score
    progress = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.lesson_id == lesson_id,
    ).first()

    if progress:
        progress.attempts += 1
        if score > progress.score:
            progress.score = score
        if score >= 70 and not progress.completed:
            progress.completed = True
            progress.completed_at = datetime.now(timezone.utc)
            award_xp(db, current_user.id, lesson.xp_reward)
    else:
        progress = UserProgress(
            user_id=current_user.id,
            lesson_id=lesson_id,
            completed=score >= 70,
            score=score,
            attempts=1,
            completed_at=datetime.now(timezone.utc) if score >= 70 else None,
        )
        db.add(progress)
        if score >= 70:
            award_xp(db, current_user.id, lesson.xp_reward)

    db.commit()

    return {
        "completed": progress.completed,
        "score": progress.score,
        "xp_earned": lesson.xp_reward if progress.completed else 0,
    }


@router.get("/types")
def get_exercise_types():
    """Tipi di esercizi disponibili."""
    return [
        {"id": "translation", "name": "Traduzione", "description": "Traduci dalla tua lingua a quella target"},
        {"id": "translation_reverse", "name": "Traduzione Inversa", "description": "Traduci dalla lingua target alla tua"},
        {"id": "fill_blank", "name": "Completa la Frase", "description": "Inserisci la parola mancante"},
        {"id": "multiple_choice", "name": "Scelta Multipla", "description": "Scegli la risposta corretta"},
        {"id": "matching", "name": "Abbinamento", "description": "Abbina le parole con le traduzioni"},
        {"id": "comprehension", "name": "Comprensione del Testo", "description": "Leggi il testo e rispondi alle domande"},
        {"id": "sentence_order", "name": "Riordina la Frase", "description": "Metti le parole nel ordine corretto"},
    ]
