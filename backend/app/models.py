from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    username = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    native_language = Column(String(50), nullable=True)  # Lingua madre
    target_language = Column(String(50), nullable=True)  # Lingua da imparare
    xp_points = Column(Integer, default=0)
    level = Column(Integer, default=1)
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    last_activity_date = Column(Date, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    progress = relationship("UserProgress", back_populates="user")
    exercise_history = relationship("ExerciseHistory", back_populates="user")


class Lesson(Base):
    __tablename__ = "lessons"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    level = Column(Integer, default=1)  # Livello di difficoltà
    order = Column(Integer, default=0)  # Ordine nella lista
    category = Column(String(100), nullable=True)  # es: "Basi", "Famiglia", "Cibo"
    native_language = Column(String(50), nullable=False)
    target_language = Column(String(50), nullable=False)
    xp_reward = Column(Integer, default=10)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    progress = relationship("UserProgress", back_populates="lesson")


class UserProgress(Base):
    __tablename__ = "user_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lesson_id = Column(Integer, ForeignKey("lessons.id"), nullable=False)
    completed = Column(Boolean, default=False)
    score = Column(Integer, default=0)  # Punteggio percentuale
    completed_at = Column(DateTime, nullable=True)
    attempts = Column(Integer, default=0)
    
    # Relationships
    user = relationship("User", back_populates="progress")
    lesson = relationship("Lesson", back_populates="progress")


class ExerciseHistory(Base):
    __tablename__ = "exercise_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    lesson_id = Column(Integer, nullable=True)
    exercise_type = Column(String(50), nullable=False)  # translation, fill_blank, multiple_choice, etc.
    question = Column(Text, nullable=False)
    user_answer = Column(Text, nullable=False)
    correct_answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, nullable=False)
    xp_earned = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    user = relationship("User", back_populates="exercise_history")


# Lista delle lingue supportate
SUPPORTED_LANGUAGES = [
    {"code": "sq", "name": "Albanese", "native_name": "Shqip"},
    {"code": "it", "name": "Italiano", "native_name": "Italiano"},
    {"code": "en", "name": "Inglese", "native_name": "English"},
    {"code": "es", "name": "Spagnolo", "native_name": "Español"},
    {"code": "fr", "name": "Francese", "native_name": "Français"},
    {"code": "de", "name": "Tedesco", "native_name": "Deutsch"},
    {"code": "pt", "name": "Portoghese", "native_name": "Português"},
    {"code": "ro", "name": "Rumeno", "native_name": "Română"},
    {"code": "el", "name": "Greco", "native_name": "Ελληνικά"},
    {"code": "hr", "name": "Croato", "native_name": "Hrvatski"},
    {"code": "sr", "name": "Serbo", "native_name": "Српски"},
    {"code": "mk", "name": "Macedone", "native_name": "Македонски"},
    {"code": "tr", "name": "Turco", "native_name": "Türkçe"},
    {"code": "ar", "name": "Arabo", "native_name": "العربية"},
    {"code": "zh", "name": "Cinese", "native_name": "中文"},
    {"code": "ja", "name": "Giapponese", "native_name": "日本語"},
    {"code": "ko", "name": "Coreano", "native_name": "한국어"},
    {"code": "ru", "name": "Russo", "native_name": "Русский"},
    {"code": "uk", "name": "Ucraino", "native_name": "Українська"},
    {"code": "pl", "name": "Polacco", "native_name": "Polski"},
]

# Categorie lezioni
LESSON_CATEGORIES = [
    "Basi",
    "Saluti",
    "Famiglia",
    "Cibo e Bevande",
    "Numeri",
    "Colori",
    "Animali",
    "Viaggi",
    "Lavoro",
    "Tempo",
    "Casa",
    "Abbigliamento",
    "Corpo Umano",
    "Emozioni",
    "Verbi Comuni",
    "Aggettivi",
    "Domande",
    "Frasi Utili"
]
