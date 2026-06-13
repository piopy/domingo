from pydantic import BaseModel, EmailStr
from typing import Optional, List, Union, Dict, Any
from datetime import datetime, date


# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    admin_code: Optional[str] = None  # Codice opzionale per diventare admin


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class TokenData(BaseModel):
    email: Optional[str] = None


# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    username: str
    native_language: Optional[str] = None
    target_language: Optional[str] = None


class UserResponse(UserBase):
    id: int
    xp_points: int
    level: int
    current_streak: int
    longest_streak: int
    last_activity_date: Optional[date] = None
    is_admin: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    native_language: Optional[str] = None
    target_language: Optional[str] = None


# Admin User Schemas
class AdminUserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str
    is_admin: bool = False


class AdminUserUpdate(BaseModel):
    email: Optional[EmailStr] = None
    username: Optional[str] = None
    password: Optional[str] = None
    native_language: Optional[str] = None
    target_language: Optional[str] = None
    xp_points: Optional[int] = None
    level: Optional[int] = None
    is_admin: Optional[bool] = None


class AdminUserResponse(BaseModel):
    id: int
    email: str
    username: str
    native_language: Optional[str]
    target_language: Optional[str]
    xp_points: int
    level: int
    current_streak: int
    longest_streak: int
    last_activity_date: Optional[date]
    is_admin: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Language Schemas
class LanguageSchema(BaseModel):
    code: str
    name: str
    native_name: str


class LanguageCreate(BaseModel):
    code: str
    name: str
    native_name: str
    is_active: bool = True


class LanguageUpdate(BaseModel):
    code: Optional[str] = None
    name: Optional[str] = None
    native_name: Optional[str] = None
    is_active: Optional[bool] = None


class LanguageResponse(BaseModel):
    id: int
    code: str
    name: str
    native_name: str
    is_active: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# LessonCategory Schemas
class LessonCategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None
    icon: Optional[str] = None
    order: int = 0
    is_active: bool = True


class LessonCategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    order: Optional[int] = None
    is_active: Optional[bool] = None


class LessonCategoryResponse(BaseModel):
    id: int
    name: str
    description: Optional[str]
    icon: Optional[str]
    order: int
    is_active: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# TheoryTopic Schemas
class TheoryTopicCreate(BaseModel):
    topic: str
    description: Optional[str] = None
    icon: Optional[str] = None
    order: int = 0
    is_active: bool = True


class TheoryTopicUpdate(BaseModel):
    topic: Optional[str] = None
    description: Optional[str] = None
    icon: Optional[str] = None
    order: Optional[int] = None
    is_active: Optional[bool] = None


class TheoryTopicResponse(BaseModel):
    id: int
    topic: str
    description: Optional[str]
    icon: Optional[str]
    order: int
    is_active: bool
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Lesson Schemas
class LessonBase(BaseModel):
    title: str
    description: Optional[str] = None
    level: int = 1
    category: Optional[str] = None
    xp_reward: int = 10


class LessonResponse(LessonBase):
    id: int
    order: int
    native_language: str
    target_language: str
    created_at: datetime
    is_completed: Optional[bool] = False
    user_score: Optional[int] = None

    class Config:
        from_attributes = True


# Exercise Schemas
class ExerciseBase(BaseModel):
    type: str  # translation, fill_blank, multiple_choice, matching, comprehension
    question: str
    options: Optional[List[str]] = None  # Per multiple choice
    correct_answer: str
    hint: Optional[str] = None
    context: Optional[str] = None  # Per comprensione del testo


class ExerciseGenerate(BaseModel):
    lesson_id: Optional[int] = None
    exercise_type: str
    difficulty: int = 1
    topic: Optional[str] = None


class ExerciseBatchGenerate(BaseModel):
    lesson_id: Optional[int] = None
    count: int = 5
    difficulty: int = 1
    topic: Optional[str] = None
    exercise_type: Optional[str] = None  # Per pratica con tipo specifico
    exclude_questions: Optional[List[str]] = None  # Domande già usate da evitare


class ExerciseResponse(BaseModel):
    exercise_id: int
    type: str
    question: str
    options: Optional[List[Union[str, Dict[str, Any]]]] = None
    hint: Optional[str] = None
    context: Optional[str] = None  # Testo per comprensione
    # correct_answer è deliberatamente ASSENTE: rimane sul server (fix B1)


class ExerciseSubmit(BaseModel):
    exercise_id: int          # riferimento all'esercizio salvato server-side (fix B2)
    user_answer: str
    lesson_id: Optional[int] = None


class ExerciseResult(BaseModel):
    is_correct: bool
    correct_answer: str
    explanation: str
    xp_earned: int


# Progress Schemas
class ProgressResponse(BaseModel):
    total_lessons: int
    completed_lessons: int
    total_xp: int
    current_level: int
    current_streak: int
    longest_streak: int
    exercises_completed: int
    accuracy_percentage: float


class LeaderboardEntry(BaseModel):
    username: str
    xp_points: int
    level: int
    current_streak: int


# Streak Schemas
class StreakUpdate(BaseModel):
    streak_maintained: bool
    current_streak: int
    longest_streak: int
    xp_bonus: int
