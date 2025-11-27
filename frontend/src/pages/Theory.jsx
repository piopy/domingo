import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getTheoryLessons, getTheoryTopics, generateTheoryLesson } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Theory() {
  const [lessons, setLessons] = useState([])
  const [topics, setTopics] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(null)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [lessonsData, topicsData] = await Promise.all([
        getTheoryLessons(),
        getTheoryTopics()
      ])
      setLessons(lessonsData)
      setTopics(topicsData)
    } catch (err) {
      setError('Errore nel caricamento')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateLesson = async (topic) => {
    setGenerating(topic)
    setError('')
    
    try {
      const result = await generateTheoryLesson(topic, 1)
      if (result.lesson_id) {
        navigate(`/theory/${result.lesson_id}`)
      }
    } catch (err) {
      setError('Errore nella generazione della lezione')
    } finally {
      setGenerating(null)
    }
  }

  const handleLessonClick = (lessonId) => {
    navigate(`/theory/${lessonId}`)
  }

  // Trova quali topic hanno già lezioni generate
  const generatedTopics = new Set(lessons.map(l => l.topic))

  const getTopicIcon = (topic) => {
    const icons = {
      'Alfabeto e Pronuncia': '🔤',
      'Articoli': '📝',
      'Pronomi Personali': '👤',
      'Verbo Essere': '✨',
      'Verbo Avere': '🤲',
      'Presente Indicativo': '⏰',
      'Sostantivi e Genere': '📦',
      'Aggettivi': '🎨',
      'Numeri Cardinali': '🔢',
      'Numeri Ordinali': '🥇',
      'Giorni e Mesi': '📅',
      'Ore e Tempo': '🕐',
      'Preposizioni': '➡️',
      'Domande e Interrogativi': '❓',
      'Negazione': '🚫',
      'Passato Prossimo': '⏮️',
      'Futuro': '🔮',
      'Imperativo': '👆',
      'Condizionale': '🤔',
      'Comparativi e Superlativi': '⚖️'
    }
    return icons[topic] || '📚'
  }

  return (
    <>
      <Navbar />
      <div className="container" style={{ padding: '40px 0' }}>
        <div className="dashboard-header">
          <h1>📖 Lezioni di Teoria</h1>
          <p>
            Impara la grammatica e la teoria di <strong>{user?.target_language}</strong>
          </p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <>
            {/* Lezioni già generate */}
            {lessons.length > 0 && (
              <div style={{ marginBottom: '40px' }}>
                <h2 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                  📚 Le tue lezioni
                </h2>
                <div className="lessons-grid">
                  {lessons.map(lesson => (
                    <div
                      key={lesson.id}
                      className={`card lesson-card ${lesson.is_completed ? 'completed' : ''}`}
                      onClick={() => handleLessonClick(lesson.id)}
                    >
                      <span className="lesson-level" style={{ background: 'var(--secondary)' }}>
                        {getTopicIcon(lesson.topic)} Teoria
                      </span>
                      <h3 className="lesson-title">{lesson.title}</h3>
                      <p className="lesson-category">{lesson.topic}</p>
                      <div className="lesson-xp">
                        ⚡ {lesson.xp_reward} XP
                        {lesson.is_completed && (
                          <span style={{ marginLeft: '12px', color: 'var(--success)' }}>
                            ✓ Completata
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Argomenti da generare */}
            <div>
              <h2 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                ✨ Genera nuove lezioni
              </h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
                Clicca su un argomento per generare una lezione personalizzata con l'AI
              </p>
              <div className="lessons-grid">
                {topics.map((topicInfo, index) => {
                  const isGenerated = generatedTopics.has(topicInfo.topic)
                  const isGenerating = generating === topicInfo.topic
                  
                  return (
                    <div
                      key={index}
                      className={`card lesson-card ${isGenerated ? 'completed' : ''}`}
                      onClick={() => !isGenerated && !isGenerating && handleGenerateLesson(topicInfo.topic)}
                      style={{ 
                        cursor: isGenerated ? 'default' : 'pointer',
                        opacity: isGenerating ? 0.7 : 1
                      }}
                    >
                      <div style={{ fontSize: '32px', marginBottom: '12px' }}>
                        {getTopicIcon(topicInfo.topic)}
                      </div>
                      <h3 className="lesson-title">{topicInfo.topic}</h3>
                      <p className="lesson-category">{topicInfo.description}</p>
                      
                      {isGenerating ? (
                        <div style={{ marginTop: '16px' }}>
                          <div className="loading-spinner" style={{ width: '24px', height: '24px', margin: '0 auto' }}></div>
                          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '8px' }}>
                            Generazione in corso...
                          </p>
                        </div>
                      ) : isGenerated ? (
                        <div style={{ marginTop: '16px', color: 'var(--success)' }}>
                          ✓ Già generata
                        </div>
                      ) : (
                        <button 
                          className="btn btn-secondary" 
                          style={{ marginTop: '16px', padding: '8px 16px', fontSize: '14px' }}
                        >
                          🤖 Genera con AI
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  )
}

export default Theory
