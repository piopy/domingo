import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getLessons, generateLessons } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const [lessons, setLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { user, fetchUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadLessons()
  }, [])

  const loadLessons = async () => {
    try {
      let data = await getLessons()
      
      // If no lessons exist, generate them
      if (data.length === 0) {
        await generateLessons()
        data = await getLessons()
      }
      
      setLessons(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Errore nel caricamento delle lezioni')
    } finally {
      setLoading(false)
    }
  }

  const handleLessonClick = (lessonId) => {
    navigate(`/lesson/${lessonId}`)
  }

  // Group lessons by category
  const groupedLessons = lessons.reduce((acc, lesson) => {
    const category = lesson.category || 'Altro'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(lesson)
    return acc
  }, {})

  const getLevelColor = (level) => {
    switch (level) {
      case 1: return '#58CC02'
      case 2: return '#1CB0F6'
      case 3: return '#FF9600'
      default: return '#58CC02'
    }
  }

  return (
    <>
      <Navbar />
      <div className="dashboard container">
        <div className="dashboard-header">
          <h1>Ciao, {user?.username}! 👋</h1>
          <p>
            Stai imparando <strong>{user?.target_language}</strong> da <strong>{user?.native_language}</strong>
          </p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          Object.entries(groupedLessons).map(([category, categoryLessons]) => (
            <div key={category} style={{ marginBottom: '40px' }}>
              <h2 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                {category}
              </h2>
              <div className="lessons-grid">
                {categoryLessons.map(lesson => (
                  <div
                    key={lesson.id}
                    className={`card lesson-card ${lesson.is_completed ? 'completed' : ''}`}
                    onClick={() => handleLessonClick(lesson.id)}
                  >
                    <span 
                      className="lesson-level"
                      style={{ background: getLevelColor(lesson.level) }}
                    >
                      Livello {lesson.level}
                    </span>
                    <h3 className="lesson-title">{lesson.title}</h3>
                    <p className="lesson-category">{lesson.description}</p>
                    <div className="lesson-xp">
                      ⚡ {lesson.xp_reward} XP
                      {lesson.user_score && (
                        <span style={{ marginLeft: '16px', color: 'var(--text-secondary)' }}>
                          Punteggio: {lesson.user_score}%
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </>
  )
}

export default Dashboard
