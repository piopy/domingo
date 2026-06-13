from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone
from app.database import get_db
from app.auth import get_current_user
from app.models import User, ChatConversation, ChatMessage
from app.services.ai_service import ai_service
from app.gamification import register_activity

router = APIRouter(prefix="/api/chat", tags=["Chat with Teacher"])


class MessageRequest(BaseModel):
    content: str


class ConversationCreate(BaseModel):
    title: Optional[str] = None


# ============== CONVERSAZIONI ==============

@router.get("/conversations")
def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutte le conversazioni dell'utente"""
    conversations = db.query(ChatConversation).filter(
        ChatConversation.user_id == current_user.id
    ).order_by(ChatConversation.updated_at.desc()).all()
    
    return [
        {
            "id": conv.id,
            "title": conv.title or f"Chat del {conv.created_at.strftime('%d/%m/%Y')}",
            "target_language": conv.target_language,
            "native_language": conv.native_language,
            "created_at": conv.created_at.isoformat(),
            "updated_at": conv.updated_at.isoformat(),
            "message_count": len(conv.messages)
        }
        for conv in conversations
    ]


@router.post("/conversations")
def create_conversation(
    data: ConversationCreate = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Crea una nuova conversazione"""
    if not current_user.native_language or not current_user.target_language:
        raise HTTPException(status_code=400, detail="Seleziona prima le tue lingue")
    
    title = data.title if data and data.title else None
    
    conversation = ChatConversation(
        user_id=current_user.id,
        target_language=current_user.target_language,
        native_language=current_user.native_language,
        title=title
    )
    db.add(conversation)
    db.commit()
    db.refresh(conversation)
    
    return {
        "id": conversation.id,
        "title": conversation.title or f"Chat del {conversation.created_at.strftime('%d/%m/%Y')}",
        "target_language": conversation.target_language,
        "native_language": conversation.native_language,
        "created_at": conversation.created_at.isoformat()
    }


@router.delete("/conversations/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Elimina una conversazione"""
    conversation = db.query(ChatConversation).filter(
        ChatConversation.id == conversation_id,
        ChatConversation.user_id == current_user.id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversazione non trovata")
    
    db.delete(conversation)
    db.commit()
    
    return {"message": "Conversazione eliminata"}


# ============== MESSAGGI ==============

@router.get("/conversations/{conversation_id}/messages")
def get_messages(
    conversation_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Ottiene tutti i messaggi di una conversazione"""
    conversation = db.query(ChatConversation).filter(
        ChatConversation.id == conversation_id,
        ChatConversation.user_id == current_user.id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversazione non trovata")
    
    messages = db.query(ChatMessage).filter(
        ChatMessage.conversation_id == conversation_id
    ).order_by(ChatMessage.created_at.asc()).all()
    
    return [
        {
            "id": msg.id,
            "role": msg.role,
            "content": msg.content,
            "created_at": msg.created_at.isoformat()
        }
        for msg in messages
    ]


@router.post("/conversations/{conversation_id}/messages")
def send_message(
    conversation_id: int,
    message: MessageRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Invia un messaggio e ricevi la risposta del professore"""
    conversation = db.query(ChatConversation).filter(
        ChatConversation.id == conversation_id,
        ChatConversation.user_id == current_user.id
    ).first()
    
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversazione non trovata")
    
    # Salva il messaggio dell'utente
    user_message = ChatMessage(
        conversation_id=conversation_id,
        role="user",
        content=message.content
    )
    db.add(user_message)
    
    # Ottieni lo storico dei messaggi per il contesto
    history = db.query(ChatMessage).filter(
        ChatMessage.conversation_id == conversation_id
    ).order_by(ChatMessage.created_at.asc()).all()
    
    messages_history = [
        {"role": msg.role, "content": msg.content}
        for msg in history
    ]
    # Aggiungi il nuovo messaggio allo storico
    messages_history.append({"role": "user", "content": message.content})
    
    try:
        # Genera risposta AI
        response_content = ai_service.chat_with_teacher(
            messages=messages_history,
            target_language=conversation.target_language,
            native_language=conversation.native_language
        )
        
        # Salva la risposta del professore
        assistant_message = ChatMessage(
            conversation_id=conversation_id,
            role="assistant",
            content=response_content
        )
        db.add(assistant_message)
        
        # Aggiorna timestamp conversazione e registra attività
        conversation.updated_at = datetime.now(timezone.utc)
        register_activity(db, current_user)
        
        # Se è il primo messaggio, usa come titolo
        if not conversation.title and len(history) == 0:
            # Prendi le prime parole del messaggio dell'utente come titolo
            title = message.content[:50]
            if len(message.content) > 50:
                title += "..."
            conversation.title = title
        
        db.commit()
        
        return {
            "user_message": {
                "id": user_message.id,
                "role": "user",
                "content": message.content,
                "created_at": user_message.created_at.isoformat()
            },
            "assistant_message": {
                "id": assistant_message.id,
                "role": "assistant",
                "content": response_content,
                "created_at": assistant_message.created_at.isoformat()
            }
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Errore nella generazione della risposta: {str(e)}")
