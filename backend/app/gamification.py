"""
Logica centralizzata per XP, livello e streak.
Tutti i punti che modificano XP o attività devono passare da qui.
"""
from datetime import date, datetime, timezone
from sqlalchemy.orm import Session
from sqlalchemy import update


def compute_level(xp: int) -> int:
    return (xp // 100) + 1


def award_xp(db: Session, user_id: int, amount: int) -> dict:
    """Assegna XP in modo atomico e ricalcola il livello. Ritorna {'xp': int, 'level': int}."""
    from app.models import User
    db.execute(
        update(User)
        .where(User.id == user_id)
        .values(xp_points=User.xp_points + amount)
    )
    db.flush()
    user = db.get(User, user_id)
    new_level = compute_level(user.xp_points)
    if new_level != user.level:
        user.level = new_level
    db.flush()
    return {"xp": user.xp_points, "level": user.level}


def register_activity(db: Session, user) -> dict:
    """
    Registra un'attività per oggi e aggiorna lo streak.
    Chiama questa funzione da submit esercizio, completamento teoria, invio chat.
    Ritorna {'streak': int, 'longest': int, 'is_new_day': bool}.
    """
    today = date.today()
    if user.last_activity_date == today:
        return {
            "streak": user.current_streak,
            "longest": user.longest_streak,
            "is_new_day": False,
        }

    if user.last_activity_date is not None:
        days_diff = (today - user.last_activity_date).days
        if days_diff == 1:
            user.current_streak += 1
        else:
            user.current_streak = 1
    else:
        user.current_streak = 1

    if user.current_streak > user.longest_streak:
        user.longest_streak = user.current_streak

    user.last_activity_date = today
    db.flush()
    return {
        "streak": user.current_streak,
        "longest": user.longest_streak,
        "is_new_day": True,
    }


def live_streak(user) -> int:
    """
    Restituisce lo streak 'vivo': se l'utente non ha attività da più di 1 giorno
    ritorna 0, senza scrivere sul DB (usato in lettura).
    """
    if user.last_activity_date is None:
        return 0
    today = date.today()
    days_diff = (today - user.last_activity_date).days
    if days_diff > 1:
        return 0
    return user.current_streak
