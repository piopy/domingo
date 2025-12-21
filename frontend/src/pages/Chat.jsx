import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/Navbar'
import { getConversations, createConversation, getMessages, sendMessage, deleteConversation } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Chat() {
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    loadConversations()
  }, [])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const loadConversations = async () => {
    try {
      const data = await getConversations()
      setConversations(data)
    } catch (err) {
      setError('Errore nel caricamento delle conversazioni')
    } finally {
      setLoading(false)
    }
  }

  const handleNewConversation = async () => {
    try {
      const newConv = await createConversation()
      setConversations([newConv, ...conversations])
      setActiveConversation(newConv)
      setMessages([])
      setTimeout(() => inputRef.current?.focus(), 100)
    } catch (err) {
      setError('Errore nella creazione della conversazione')
    }
  }

  const handleSelectConversation = async (conv) => {
    setActiveConversation(conv)
    setLoading(true)
    try {
      const msgs = await getMessages(conv.id)
      setMessages(msgs)
      setTimeout(() => inputRef.current?.focus(), 100)
    } catch (err) {
      setError('Errore nel caricamento dei messaggi')
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation()
    if (!confirm('Eliminare questa conversazione?')) return
    
    try {
      await deleteConversation(convId)
      setConversations(conversations.filter(c => c.id !== convId))
      if (activeConversation?.id === convId) {
        setActiveConversation(null)
        setMessages([])
      }
    } catch (err) {
      setError('Errore nell\'eliminazione')
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputMessage.trim() || sending) return

    if (!activeConversation) {
      // Crea una nuova conversazione se non c'è
      try {
        const newConv = await createConversation()
        setConversations([newConv, ...conversations])
        setActiveConversation(newConv)
        await sendMessageToConversation(newConv.id, inputMessage)
      } catch (err) {
        setError('Errore nella creazione della conversazione')
      }
    } else {
      await sendMessageToConversation(activeConversation.id, inputMessage)
    }
  }

  const sendMessageToConversation = async (convId, content) => {
    setSending(true)
    setInputMessage('')
    inputRef.current?.focus()
    
    // Aggiungi messaggio utente temporaneo
    const tempUserMsg = { id: Date.now(), role: 'user', content, created_at: new Date().toISOString() }
    setMessages(prev => [...prev, tempUserMsg])
    
    try {
      const response = await sendMessage(convId, content)
      
      // Sostituisci con messaggi reali
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempUserMsg.id)
        return [...filtered, response.user_message, response.assistant_message]
      })
      
      // Aggiorna titolo conversazione se cambiato
      if (response.user_message) {
        loadConversations()
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id))
      setError('Errore nell\'invio del messaggio')
    } finally {
      setSending(false)
    }
  }

  const handleBackToList = () => {
    setActiveConversation(null)
    setMessages([])
  }

  return (
    <>
      <Navbar />
      <div className="chat-page container">
        <div className="chat-layout">
          {/* Sidebar conversazioni - visibile solo su desktop o quando non c'è chat attiva */}
          <div className={`chat-sidebar ${activeConversation ? 'hidden-mobile' : ''}`}>
            <div className="chat-sidebar-header">
              <h2>Chat</h2>
              <button className="btn btn-primary btn-sm" onClick={handleNewConversation}>
                + Nuova
              </button>
            </div>
            
            {error && <div className="error-message">{error}</div>}
            
            {loading && conversations.length === 0 ? (
              <div className="loading">
                <div className="loading-spinner"></div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="chat-empty">
                <p>Nessuna conversazione</p>
                <p className="text-secondary">Inizia una chat con il tuo professore!</p>
              </div>
            ) : (
              <div className="conversation-list">
                {conversations.map(conv => (
                  <div 
                    key={conv.id}
                    className={`conversation-item ${activeConversation?.id === conv.id ? 'active' : ''}`}
                    onClick={() => handleSelectConversation(conv)}
                  >
                    <div className="conversation-info">
                      <div className="conversation-title">{conv.title}</div>
                      <div className="conversation-meta">
                        {conv.message_count} messaggi
                      </div>
                    </div>
                    <button 
                      className="conversation-delete"
                      onClick={(e) => handleDeleteConversation(conv.id, e)}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Area chat */}
          <div className={`chat-main ${!activeConversation ? 'hidden-mobile' : ''}`}>
            {activeConversation ? (
              <>
                <div className="chat-header">
                  <button className="btn-back" onClick={handleBackToList}>
                    ← 
                  </button>
                  <div className="chat-header-info">
                    <div className="chat-header-title">🎓 Professore di {user?.target_language}</div>
                    <div className="chat-header-subtitle">Pratica la conversazione!</div>
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.length === 0 && !loading && (
                    <div className="chat-welcome">
                      <div className="chat-welcome-icon">🎓</div>
                      <h3>Ciao! Sono il tuo professore.</h3>
                      <p>Scrivi qualcosa per iniziare a praticare {user?.target_language}!</p>
                    </div>
                  )}
                  
                  {messages.map(msg => (
                    <div key={msg.id} className={`chat-message ${msg.role}`}>
                      <div className="message-avatar">
                        {msg.role === 'user' ? '👤' : '🎓'}
                      </div>
                      <div className="message-bubble">
                        <div className="message-content">{msg.content}</div>
                      </div>
                    </div>
                  ))}
                  
                  {sending && (
                    <div className="chat-message assistant">
                      <div className="message-avatar">🎓</div>
                      <div className="message-bubble typing">
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                        <span className="typing-dot"></span>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </div>

                <form className="chat-input-area" onSubmit={handleSendMessage}>
                  <input
                    ref={inputRef}
                    type="text"
                    className="chat-input"
                    placeholder="Scrivi un messaggio..."
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    disabled={sending}
                  />
                  <button 
                    type="submit" 
                    className="btn btn-primary chat-send"
                    disabled={!inputMessage.trim() || sending}
                  >
                    ➤
                  </button>
                </form>
              </>
            ) : (
              <div className="chat-placeholder">
                <div className="chat-placeholder-icon">💬</div>
                <h3>Seleziona una conversazione</h3>
                <p>Oppure inizia una nuova chat con il tuo professore</p>
                <button className="btn btn-primary" onClick={handleNewConversation}>
                  Nuova Conversazione
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default Chat
