import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getTheoryLesson, completeTheoryLesson, regenerateTheoryLesson } from '../services/api'
import { useAuth } from '../context/AuthContext'

function TheoryLesson() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { fetchUser } = useAuth()
  
  const [lesson, setLesson] = useState(null)
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [completed, setCompleted] = useState(false)
  const [xpEarned, setXpEarned] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    loadLesson()
  }, [lessonId])

  const loadLesson = async () => {
    try {
      const data = await getTheoryLesson(lessonId)
      setLesson(data)
      setCompleted(data.is_completed)
    } catch (err) {
      setError('Errore nel caricamento della lezione')
    } finally {
      setLoading(false)
    }
  }

  const handleRegenerateClick = () => {
    setShowFeedback(true)
    setFeedback('')
  }

  const handleCancelFeedback = () => {
    setShowFeedback(false)
    setFeedback('')
  }

  const handleConfirmRegenerate = async () => {
    setRegenerating(true)
    setError('')
    setShowFeedback(false)
    try {
      const result = await regenerateTheoryLesson(lessonId, feedback || null)
      await loadLesson()
      setCompleted(false)
      setXpEarned(0)
    } catch (err) {
      setError('Errore nella rigenerazione della lezione')
    } finally {
      setRegenerating(false)
    }
  }

  const handleComplete = async () => {
    setCompleting(true)
    try {
      const result = await completeTheoryLesson(lessonId)
      setCompleted(true)
      setXpEarned(result.xp_earned)
      await fetchUser()
    } catch (err) {
      setError('Errore nel completamento')
    } finally {
      setCompleting(false)
    }
  }

  // Simple markdown-like rendering
  const renderContent = (content) => {
    if (!content) return null
    
    const lines = content.split('\n')
    const elements = []
    let inTable = false
    let tableRows = []
    
    lines.forEach((line, index) => {
      // Headers
      if (line.startsWith('## ')) {
        if (inTable) {
          elements.push(renderTable(tableRows, elements.length))
          tableRows = []
          inTable = false
        }
        elements.push(
          <h2 key={index} style={{ marginTop: '24px', marginBottom: '12px', color: 'var(--primary)' }}>
            {line.replace('## ', '')}
          </h2>
        )
      }
      // Tables
      else if (line.includes('|')) {
        inTable = true
        tableRows.push(line)
      }
      // List items
      else if (line.startsWith('- ')) {
        if (inTable) {
          elements.push(renderTable(tableRows, elements.length))
          tableRows = []
          inTable = false
        }
        elements.push(
          <li key={index} style={{ marginLeft: '20px', marginBottom: '8px' }}>
            {renderInlineFormatting(line.replace('- ', ''))}
          </li>
        )
      }
      // Regular paragraphs
      else if (line.trim()) {
        if (inTable) {
          elements.push(renderTable(tableRows, elements.length))
          tableRows = []
          inTable = false
        }
        elements.push(
          <p key={index} style={{ marginBottom: '12px', lineHeight: '1.6' }}>
            {renderInlineFormatting(line)}
          </p>
        )
      }
    })
    
    if (inTable && tableRows.length > 0) {
      elements.push(renderTable(tableRows, elements.length))
    }
    
    return elements
  }

  const renderInlineFormatting = (text) => {
    // Bold text
    const parts = text.split(/\*\*(.*?)\*\*/g)
    return parts.map((part, i) => 
      i % 2 === 1 
        ? <strong key={i} style={{ color: 'var(--secondary)' }}>{part}</strong> 
        : part
    )
  }

  const renderTable = (rows, key) => {
    if (rows.length < 2) return null
    
    const parseRow = (row) => 
      row.split('|').filter(cell => cell.trim()).map(cell => cell.trim())
    
    const headers = parseRow(rows[0])
    const dataRows = rows.slice(2).map(parseRow) // Skip separator row
    
    return (
      <div key={key} style={{ overflowX: 'auto', marginBottom: '20px' }}>
        <table style={{ 
          width: '100%', 
          borderCollapse: 'collapse',
          background: 'var(--background)',
          borderRadius: '8px'
        }}>
          <thead>
            <tr>
              {headers.map((header, i) => (
                <th key={i} style={{
                  padding: '12px',
                  textAlign: 'left',
                  borderBottom: '2px solid var(--border-color)',
                  color: 'var(--primary)'
                }}>
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} style={{
                    padding: '10px 12px',
                    borderBottom: '1px solid var(--border-color)'
                  }}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">
          <div className="loading-spinner"></div>
        </div>
      </>
    )
  }

  if (error || !lesson) {
    return (
      <>
        <Navbar />
        <div className="container" style={{ padding: '40px' }}>
          <div className="error-message">{error || 'Lezione non trovata'}</div>
          <button className="btn btn-secondary" onClick={() => navigate('/theory')}>
            Torna alle lezioni
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="container" style={{ maxWidth: '800px', padding: '40px 20px' }}>
        <button 
          className="btn btn-outline" 
          onClick={() => navigate('/theory')}
          style={{ marginBottom: '24px' }}
        >
          ← Torna alle lezioni
        </button>

        <div className="card" style={{ padding: '32px' }}>
          <div style={{ marginBottom: '24px' }}>
            <span className="lesson-level" style={{ background: 'var(--secondary)' }}>
              📖 Lezione Teorica
            </span>
          </div>

          <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>{lesson.title}</h1>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
            {lesson.topic} • ⚡ {lesson.xp_reward} XP
          </p>

          <div className="theory-content">
            {renderContent(lesson.content)}
          </div>

          {/* Examples section */}
          {lesson.examples && lesson.examples.length > 0 && (
            <div style={{ marginTop: '32px' }}>
              <h2 style={{ color: 'var(--primary)', marginBottom: '16px' }}>
                📝 Esempi Pratici
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {lesson.examples.map((example, index) => (
                  <div 
                    key={index}
                    style={{
                      background: 'var(--background)',
                      padding: '16px',
                      borderRadius: '12px',
                      borderLeft: '4px solid var(--secondary)'
                    }}
                  >
                    <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '4px' }}>
                      {example.target}
                    </div>
                    <div style={{ color: 'var(--text-secondary)' }}>
                      {example.native}
                    </div>
                    {example.notes && (
                      <div style={{ 
                        color: 'var(--secondary)', 
                        fontSize: '14px', 
                        marginTop: '8px',
                        fontStyle: 'italic'
                      }}>
                        💡 {example.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Regenerate section */}
          <div style={{ marginTop: '32px', textAlign: 'center' }}>
            {!showFeedback ? (
              <button
                className="btn btn-outline"
                onClick={handleRegenerateClick}
                disabled={regenerating}
                style={{ color: 'var(--secondary)', borderColor: 'var(--secondary)' }}
              >
                {regenerating ? 'Rigenerazione...' : '🔄 Rigenera lezione'}
              </button>
            ) : (
              <div style={{
                background: 'var(--background)',
                padding: '20px',
                borderRadius: '12px',
                textAlign: 'left'
              }}>
                <label style={{ fontWeight: '700', display: 'block', marginBottom: '8px' }}>
                  Cosa vorresti di diverso?
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Es. Spiegazione più semplice, più esempi, più dettagli sulle eccezioni..."
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)',
                    background: 'var(--card-bg, rgba(255,255,255,0.05))',
                    color: 'var(--text)',
                    fontSize: '14px',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    marginBottom: '12px'
                  }}
                />
                <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                  <button
                    className="btn btn-primary"
                    onClick={handleConfirmRegenerate}
                    disabled={regenerating}
                  >
                    {regenerating ? 'Rigenerazione...' : 'Conferma rigenerazione'}
                  </button>
                  <button
                    className="btn btn-outline"
                    onClick={handleCancelFeedback}
                    disabled={regenerating}
                  >
                    Annulla
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Completion section */}
          <div style={{ marginTop: '40px', textAlign: 'center' }}>
            {completed ? (
              <div style={{ 
                background: 'rgba(88, 204, 2, 0.1)', 
                padding: '24px', 
                borderRadius: '12px',
                border: '2px solid var(--success)'
              }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🎉</div>
                <h3 style={{ color: 'var(--success)', marginBottom: '8px' }}>
                  Lezione Completata!
                </h3>
                {xpEarned > 0 && (
                  <p style={{ color: 'var(--xp-gold)', fontWeight: '700', fontSize: '20px' }}>
                    +{xpEarned} XP
                  </p>
                )}
              </div>
            ) : (
              <>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '16px' }}>
                  Hai finito di leggere la lezione?
                </p>
                <button 
                  className="btn btn-primary btn-block"
                  onClick={handleComplete}
                  disabled={completing}
                >
                  {completing ? 'Completamento...' : `✓ Segna come completata (+${lesson.xp_reward} XP)`}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default TheoryLesson
