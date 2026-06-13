import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/Navbar'
import { getConversations, createConversation, getMessages, sendMessage, deleteConversation } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n/useTranslation'

function Chat() {
  const [conversations, setConversations] = useState([])
  const [activeConversation, setActiveConversation] = useState(null)
  const [messages, setMessages] = useState([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const { user } = useAuth()
  const { t } = useTranslation()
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
      setError(t('chat.errorLoadingConversations'))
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
      setError(t('chat.errorCreatingConversation'))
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
      setError(t('chat.errorLoadingMessages'))
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteConversation = async (convId, e) => {
    e.stopPropagation()
    setConfirmDeleteId(convId)
  }

  const confirmDelete = async () => {
    const convId = confirmDeleteId
    setConfirmDeleteId(null)
    try {
      await deleteConversation(convId)
      setConversations(conversations.filter(c => c.id !== convId))
      if (activeConversation?.id === convId) {
        setActiveConversation(null)
        setMessages([])
      }
    } catch (err) {
      setError(t('chat.errorDeletingConversation'))
    }
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!inputMessage.trim() || sending) return

    if (!activeConversation) {
      try {
        const newConv = await createConversation()
        setConversations([newConv, ...conversations])
        setActiveConversation(newConv)
        await sendMessageToConversation(newConv.id, inputMessage)
      } catch (err) {
        setError(t('chat.errorCreatingConversation'))
      }
    } else {
      await sendMessageToConversation(activeConversation.id, inputMessage)
    }
  }

  const sendMessageToConversation = async (convId, content) => {
    setSending(true)
    setInputMessage('')
    inputRef.current?.focus()

    const tempUserMsg = { id: Date.now(), role: 'user', content, created_at: new Date().toISOString() }
    setMessages(prev => [...prev, tempUserMsg])

    try {
      const response = await sendMessage(convId, content)

      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== tempUserMsg.id)
        return [...filtered, response.user_message, response.assistant_message]
      })

      if (response.user_message && conversations.length > 0) {
        setConversations(prev =>
          prev.map(c =>
            c.id === convId
              ? { ...c, updated_at: new Date().toISOString(), message_count: (c.message_count || 0) + 2 }
              : c
          )
        )
      }
    } catch (err) {
      setMessages(prev => prev.filter(m => m.id !== tempUserMsg.id))
      setError(t('chat.errorSendingMessage'))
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
          {/* Dialogo di conferma eliminazione (sostituisce confirm()) */}
          {confirmDeleteId && (
            <div className="modal-overlay" onClick={() => setConfirmDeleteId(null)}>
              <div className="modal-dialog" onClick={e => e.stopPropagation()}>
                <p>{t('chat.confirmDelete')}</p>
                <div className="modal-actions">
                  <button className="btn btn-danger btn-sm" onClick={confirmDelete}>
                    {t('common.continue')}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setConfirmDeleteId(null)}>
                    {t('common.cancel')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Sidebar conversazioni */}
          <div className={`chat-sidebar ${activeConversation ? 'hidden-mobile' : ''}`}>
            <div className="chat-sidebar-header">
              <h2>{t('navbar.chat')}</h2>
              <button className="btn btn-primary btn-sm" onClick={handleNewConversation}>
                {t('chat.newConversation')}
              </button>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading && conversations.length === 0 ? (
              <div className="loading">
                <div className="loading-spinner"></div>
              </div>
            ) : conversations.length === 0 ? (
              <div className="chat-empty">
                <p>{t('chat.noConversations')}</p>
                <p className="text-secondary">{t('chat.startChat')}</p>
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
                        {conv.message_count} {t('chat.messages')}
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
                    <div className="chat-header-title">🎓 {t('chat.teacherTitle', { language: user?.target_language })}</div>
                    <div className="chat-header-subtitle">{t('chat.teacherSubtitle')}</div>
                  </div>
                </div>

                <div className="chat-messages">
                  {messages.length === 0 && !loading && (
                    <div className="chat-welcome">
                      <div className="chat-welcome-icon">🎓</div>
                      <h3>{t('chat.welcomeTitle')}</h3>
                      <p>{t('chat.welcomeSubtitle', { language: user?.target_language })}</p>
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
                    placeholder={t('chat.inputPlaceholder')}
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
                <h3>{t('chat.selectConversation')}</h3>
                <p>{t('chat.orStartNew')}</p>
                <button className="btn btn-primary" onClick={handleNewConversation}>
                  {t('chat.newConversation')}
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
