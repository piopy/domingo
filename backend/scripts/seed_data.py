#!/usr/bin/env python3
"""
Script per popolare il database con i dati iniziali.
Può essere eseguito manualmente o chiamando l'endpoint POST /api/config/seed
"""

import sys
import os

# Aggiungi il path del backend al PYTHONPATH
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import SessionLocal, engine, Base
from app.models import (
    Language, LessonCategory, TheoryTopic,
    SUPPORTED_LANGUAGES, LESSON_CATEGORIES, THEORY_TOPICS
)


def seed_languages(db):
    """Popola la tabella languages"""
    if db.query(Language).count() > 0:
        print("⏭️  Lingue già presenti nel database, skip...")
        return 0
    
    count = 0
    for lang in SUPPORTED_LANGUAGES:
        db_lang = Language(
            code=lang["code"],
            name=lang["name"],
            native_name=lang["native_name"],
            is_active=True
        )
        db.add(db_lang)
        count += 1
    
    db.commit()
    print(f"✅ Create {count} lingue")
    return count


def seed_categories(db):
    """Popola la tabella lesson_categories"""
    if db.query(LessonCategory).count() > 0:
        print("⏭️  Categorie già presenti nel database, skip...")
        return 0
    
    # Icone per le categorie
    category_icons = {
        "Basi": "📚",
        "Saluti": "👋",
        "Famiglia": "👨‍👩‍👧‍👦",
        "Cibo e Bevande": "🍕",
        "Numeri": "🔢",
        "Colori": "🎨",
        "Animali": "🐾",
        "Viaggi": "✈️",
        "Lavoro": "💼",
        "Tempo": "⏰",
        "Casa": "🏠",
        "Abbigliamento": "👕",
        "Corpo Umano": "🦵",
        "Emozioni": "😊",
        "Verbi Comuni": "��",
        "Aggettivi": "📝",
        "Domande": "❓",
        "Frasi Utili": "💬"
    }
    
    count = 0
    for idx, cat in enumerate(LESSON_CATEGORIES):
        db_cat = LessonCategory(
            name=cat,
            description=f"Lezioni relative a {cat.lower()}",
            icon=category_icons.get(cat, "📖"),
            order=idx,
            is_active=True
        )
        db.add(db_cat)
        count += 1
    
    db.commit()
    print(f"✅ Create {count} categorie")
    return count


def seed_topics(db):
    """Popola la tabella theory_topics"""
    if db.query(TheoryTopic).count() > 0:
        print("⏭️  Topic teorici già presenti nel database, skip...")
        return 0
    
    # Icone per i topics
    topic_icons = {
        "Alfabeto e Pronuncia": "🔤",
        "Articoli": "📰",
        "Pronomi Personali": "👤",
        "Verbo Essere": "🔷",
        "Verbo Avere": "🔶",
        "Presente Indicativo": "⏱️",
        "Sostantivi e Genere": "📦",
        "Aggettivi": "📝",
        "Numeri Cardinali": "🔢",
        "Numeri Ordinali": "🥇",
        "Giorni e Mesi": "��",
        "Ore e Tempo": "🕐",
        "Preposizioni": "➡️",
        "Domande e Interrogativi": "❓",
        "Negazione": "🚫",
        "Passato Prossimo": "⏮️",
        "Futuro": "🔮",
        "Imperativo": "👆",
        "Condizionale": "🤔",
        "Comparativi e Superlativi": "⚖️"
    }
    
    count = 0
    for idx, topic in enumerate(THEORY_TOPICS):
        db_topic = TheoryTopic(
            topic=topic["topic"],
            description=topic.get("description"),
            icon=topic_icons.get(topic["topic"], "📚"),
            order=idx,
            is_active=True
        )
        db.add(db_topic)
        count += 1
    
    db.commit()
    print(f"✅ Creati {count} argomenti teorici")
    return count


def main():
    """Esegue il seeding completo del database"""
    print("�� Avvio seeding del database...\n")
    
    # Crea le tabelle se non esistono
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        languages = seed_languages(db)
        categories = seed_categories(db)
        topics = seed_topics(db)
        
        print(f"\n✅ Seeding completato!")
        print(f"   - Lingue: {languages}")
        print(f"   - Categorie: {categories}")
        print(f"   - Topic: {topics}")
        
    except Exception as e:
        print(f"❌ Errore durante il seeding: {e}")
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
