"""Test per la logica di gamification: XP, livello, streak."""
from datetime import date, timedelta
from unittest.mock import MagicMock
from app.gamification import compute_level, register_activity, live_streak, award_xp


def test_compute_level():
    assert compute_level(0) == 1
    assert compute_level(99) == 1
    assert compute_level(100) == 2
    assert compute_level(199) == 2
    assert compute_level(200) == 3


def _make_user(xp=0, streak=0, longest=0, last=None, level=1):
    u = MagicMock()
    u.xp_points = xp
    u.level = level
    u.current_streak = streak
    u.longest_streak = longest
    u.last_activity_date = last
    return u


def _make_db():
    from app.models import User
    db = MagicMock()
    db.get.return_value = _make_user(xp=10, level=1)
    db.execute.return_value = None
    db.flush.return_value = None
    return db


def test_streak_first_activity():
    user = _make_user()
    db = MagicMock()
    result = register_activity(db, user)
    assert result["streak"] == 1
    assert result["is_new_day"] is True


def test_streak_consecutive_day():
    yesterday = date.today() - timedelta(days=1)
    user = _make_user(streak=3, longest=3, last=yesterday)
    db = MagicMock()
    result = register_activity(db, user)
    assert result["streak"] == 4
    assert result["longest"] == 4


def test_streak_same_day():
    today = date.today()
    user = _make_user(streak=2, longest=2, last=today)
    db = MagicMock()
    result = register_activity(db, user)
    assert result["is_new_day"] is False
    assert result["streak"] == 2


def test_streak_broken():
    two_days_ago = date.today() - timedelta(days=2)
    user = _make_user(streak=5, longest=5, last=two_days_ago)
    db = MagicMock()
    result = register_activity(db, user)
    assert result["streak"] == 1


def test_live_streak_returns_zero_if_stale():
    two_days_ago = date.today() - timedelta(days=2)
    user = _make_user(streak=10, last=two_days_ago)
    assert live_streak(user) == 0


def test_live_streak_ok_if_today():
    user = _make_user(streak=5, last=date.today())
    assert live_streak(user) == 5


def test_live_streak_ok_if_yesterday():
    user = _make_user(streak=3, last=date.today() - timedelta(days=1))
    assert live_streak(user) == 3
