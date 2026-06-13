from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text, Boolean, Date
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.database import Base


def _utcnow():
    return datetime.now(timezone.utc)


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
    is_admin = Column(Boolean, default=False)  # Flag admin
    created_at = Column(DateTime, default=_utcnow)
    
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
    created_at = Column(DateTime, default=_utcnow)
    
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


class Exercise(Base):
    """Esercizi generati dall'AI, persistiti lato server per evitare che il client
    conosca la risposta corretta (fix B1/B2)."""
    __tablename__ = "exercises"

    id = Column(Integer, primary_key=True, index=True)
    type = Column(String(50), nullable=False)
    native_language = Column(String(50), nullable=False)
    target_language = Column(String(50), nullable=False)
    category = Column(String(100), nullable=True)
    difficulty = Column(Integer, default=1)
    question = Column(Text, nullable=False)
    options = Column(Text, nullable=True)       # JSON array di stringhe o dict
    context = Column(Text, nullable=True)        # per tipo comprehension
    correct_answer = Column(Text, nullable=False)
    hint = Column(Text, nullable=True)
    answered_by = Column(Text, nullable=True)    # JSON: [user_id, ...] già valutati (anti-replay)
    created_at = Column(DateTime, default=_utcnow)


class ExerciseHistory(Base):
    __tablename__ = "exercise_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    exercise_id = Column(Integer, ForeignKey("exercises.id"), nullable=True)
    lesson_id = Column(Integer, nullable=True)
    exercise_type = Column(String(50), nullable=False)  # translation, fill_blank, multiple_choice, etc.
    question = Column(Text, nullable=False)
    user_answer = Column(Text, nullable=False)
    correct_answer = Column(Text, nullable=False)
    is_correct = Column(Boolean, nullable=False)
    xp_earned = Column(Integer, default=0)
    created_at = Column(DateTime, default=_utcnow)

    # Relationships
    user = relationship("User", back_populates="exercise_history")


class TheoryLesson(Base):
    """Lezioni teoriche generate dall'AI sulla grammatica e teoria della lingua"""
    __tablename__ = "theory_lessons"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    topic = Column(String(100), nullable=False)  # es: "Alfabeto", "Verbi", "Pronomi"
    content = Column(Text, nullable=False)  # Contenuto in markdown
    examples = Column(Text, nullable=True)  # Esempi in JSON
    level = Column(Integer, default=1)
    order = Column(Integer, default=0)
    native_language = Column(String(50), nullable=False)
    target_language = Column(String(50), nullable=False)
    xp_reward = Column(Integer, default=5)
    created_at = Column(DateTime, default=_utcnow)


class TheoryProgress(Base):
    """Traccia quali lezioni teoriche l'utente ha letto"""
    __tablename__ = "theory_progress"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    theory_lesson_id = Column(Integer, ForeignKey("theory_lessons.id"), nullable=False)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)


# ============== CHAT CON PROFESSORE AI ==============

class ChatConversation(Base):
    """Conversazione con il professore AI"""
    __tablename__ = "chat_conversations"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    target_language = Column(String(50), nullable=False)
    native_language = Column(String(50), nullable=False)
    title = Column(String(200), nullable=True)  # Titolo opzionale per identificare la chat
    created_at = Column(DateTime, default=_utcnow)
    updated_at = Column(DateTime, default=_utcnow, onupdate=_utcnow)
    
    # Relationships
    messages = relationship("ChatMessage", back_populates="conversation", cascade="all, delete-orphan")


class ChatMessage(Base):
    """Singolo messaggio in una conversazione"""
    __tablename__ = "chat_messages"
    
    id = Column(Integer, primary_key=True, index=True)
    conversation_id = Column(Integer, ForeignKey("chat_conversations.id"), nullable=False)
    role = Column(String(20), nullable=False)  # 'user' o 'assistant'
    content = Column(Text, nullable=False)
    created_at = Column(DateTime, default=_utcnow)
    
    # Relationships
    conversation = relationship("ChatConversation", back_populates="messages")


# ============== TABELLE DI CONFIGURAZIONE DINAMICA ==============

class Language(Base):
    """Lingue supportate dall'applicazione"""
    __tablename__ = "languages"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    native_name = Column(String(100), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=_utcnow)


class LessonCategory(Base):
    """Categorie delle lezioni pratiche"""
    __tablename__ = "lesson_categories"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String(50), nullable=True)  # Emoji o nome icona
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=_utcnow)


class TheoryTopic(Base):
    """Argomenti teorici per le lezioni di grammatica"""
    __tablename__ = "theory_topics"
    
    id = Column(Integer, primary_key=True, index=True)
    topic = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    icon = Column(String(50), nullable=True)  # Emoji o nome icona
    order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=_utcnow)


# ============== DATI DI FALLBACK (per retrocompatibilità) ==============

# Lista delle lingue supportate (fallback se DB vuoto)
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

# Categorie lezioni (fallback se DB vuoto)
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

# Argomenti per lezioni teoriche (fallback se DB vuoto)
THEORY_TOPICS = [
    {"topic": "Alfabeto e Pronuncia", "description": "Le basi della pronuncia e l'alfabeto"},
    {"topic": "Articoli", "description": "Articoli determinativi e indeterminativi"},
    {"topic": "Pronomi Personali", "description": "Io, tu, lui, lei, noi, voi, loro"},
    {"topic": "Verbo Essere", "description": "Coniugazione e uso del verbo essere"},
    {"topic": "Verbo Avere", "description": "Coniugazione e uso del verbo avere"},
    {"topic": "Presente Indicativo", "description": "Come formare il presente dei verbi"},
    {"topic": "Sostantivi e Genere", "description": "Maschile, femminile e plurale"},
    {"topic": "Aggettivi", "description": "Accordo e posizione degli aggettivi"},
    {"topic": "Numeri Cardinali", "description": "Contare da 1 a 100"},
    {"topic": "Numeri Ordinali", "description": "Primo, secondo, terzo..."},
    {"topic": "Giorni e Mesi", "description": "Giorni della settimana e mesi dell'anno"},
    {"topic": "Ore e Tempo", "description": "Come dire l'ora e parlare del tempo"},
    {"topic": "Preposizioni", "description": "Di, a, da, in, con, su, per, tra, fra"},
    {"topic": "Domande e Interrogativi", "description": "Chi, cosa, dove, quando, perché, come"},
    {"topic": "Negazione", "description": "Come formare frasi negative"},
    {"topic": "Passato Prossimo", "description": "Parlare del passato recente"},
    {"topic": "Futuro", "description": "Parlare del futuro"},
    {"topic": "Imperativo", "description": "Dare ordini e istruzioni"},
    {"topic": "Condizionale", "description": "Esprimere desideri e possibilità"},
    {"topic": "Comparativi e Superlativi", "description": "Confrontare cose e persone"},
]
