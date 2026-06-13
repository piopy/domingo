from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, Integer
from typing import List
from app.database import get_db
from app.auth import get_current_user
from app.models import User, Lesson, UserProgress, ExerciseHistory
from app.schemas import ProgressResponse, LeaderboardEntry
from app.gamification import live_streak

router = APIRouter(prefix="/api/progress", tags=["Progress"])


@router.get("/", response_model=ProgressResponse)
def get_progress(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Statistiche di progresso dell'utente."""

    # Lezioni totali disponibili per la coppia lingue (fix B12)
    if current_user.native_language and current_user.target_language:
        total_lessons = db.query(Lesson).filter(
            Lesson.native_language == current_user.native_language,
            Lesson.target_language == current_user.target_language,
        ).count()
    else:
        total_lessons = 0

    completed_lessons = db.query(UserProgress).filter(
        UserProgress.user_id == current_user.id,
        UserProgress.completed == True,
    ).count()

    exercise_stats = db.query(
        func.count(ExerciseHistory.id).label("total"),
        func.sum(func.cast(ExerciseHistory.is_correct, Integer)).label("correct"),
    ).filter(
        ExerciseHistory.user_id == current_user.id
    ).first()

    exercises_completed = exercise_stats.total or 0
    correct_answers = exercise_stats.correct or 0
    accuracy = (correct_answers / exercises_completed * 100) if exercises_completed > 0 else 0

    # Streak "vivo": se inattivo da >1 giorno, mostrato come 0 (fix B5)
    streak = live_streak(current_user)

    return {
        "total_lessons": total_lessons,
        "completed_lessons": completed_lessons,
        "total_xp": current_user.xp_points,
        "current_level": current_user.level,
        "current_streak": streak,
        "longest_streak": current_user.longest_streak,
        "exercises_completed": exercises_completed,
        "accuracy_percentage": round(accuracy, 1),
    }


@router.get("/leaderboard", response_model=List[LeaderboardEntry])
def get_leaderboard(
    limit: int = 10,
    db: Session = Depends(get_db),
):
    """Classifica globale per XP."""
    users = db.query(User).order_by(User.xp_points.desc()).limit(limit).all()
    return [
        {
            "username": user.username,
            "xp_points": user.xp_points,
            "level": user.level,
            "current_streak": live_streak(user),
        }
        for user in users
    ]


@router.get("/history")
def get_exercise_history(
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Storico degli esercizi recenti."""
    history = db.query(ExerciseHistory).filter(
        ExerciseHistory.user_id == current_user.id
    ).order_by(ExerciseHistory.created_at.desc()).limit(limit).all()

    return [
        {
            "id": h.id,
            "exercise_type": h.exercise_type,
            "question": h.question,
            "user_answer": h.user_answer,
            "correct_answer": h.correct_answer,
            "is_correct": h.is_correct,
            "xp_earned": h.xp_earned,
            "created_at": h.created_at,
        }
        for h in history
    ]


@router.get("/seen-questions")
def get_seen_questions(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Restituisce tutte le domande già risposte dall'utente (per evitarle)."""
    questions = db.query(ExerciseHistory.question).filter(
        ExerciseHistory.user_id == current_user.id
    ).all()
    return [q[0] for q in questions]
