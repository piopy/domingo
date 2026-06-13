import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getLessons, generateLessons, getMissingCategories, generateLessonsForCategory } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Dashboard() {
  const [lessons, setLessons] = useState([])
  const [missingCategories, setMissingCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [generatingCategory, setGeneratingCategory] = useState(null)
  const [error, setError] = useState('')
  const { user, fetchUser } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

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
      
      // Carica anche le categorie mancanti
      const missingData = await getMissingCategories()
      setMissingCategories(missingData.missing_categories || [])
    } catch (err) {
      setError(err.response?.data?.detail || t('dashboard.errorLoading'))
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateCategory = async (categoryName) => {
    setGeneratingCategory(categoryName)
    try {
      await generateLessonsForCategory(categoryName)
      // Ricarica le lezioni e le categorie mancanti
      const data = await getLessons()
      setLessons(data)
      const missingData = await getMissingCategories()
      setMissingCategories(missingData.missing_categories || [])
    } catch (err) {
      setError(err.response?.data?.detail || t('dashboard.errorGenerating'))
    } finally {
      setGeneratingCategory(null)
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
          <h1>{t('dashboard.hello', { username: user?.username })}</h1>
          <p>
            {t('dashboard.learning')} <strong>{user?.target_language}</strong> {t('dashboard.from')} <strong>{user?.native_language}</strong>
          </p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <>
            {Object.entries(groupedLessons).map(([category, categoryLessons]) => (
              <div key={category} style={{ marginBottom: '40px' }}>
                <h2 style={{ marginBottom: '20px', color: 'var(--text-secondary)' }}>
                  {t(`categories.${category}`) !== `categories.${category}` ? t(`categories.${category}`) : category}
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
                        {t('dashboard.level')} {lesson.level}
                      </span>
                      <h3 className="lesson-title">{lesson.title}</h3>
                      <p className="lesson-category">{lesson.description}</p>
                      <div className="lesson-xp">
                        ⚡ {lesson.xp_reward} XP
                        {lesson.user_score != null && (
                          <span style={{ marginLeft: '16px', color: 'var(--text-secondary)' }}>
                            {t('dashboard.score')}: {lesson.user_score}%
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {/* Sezione categorie mancanti */}
            {missingCategories.length > 0 && (
              <div style={{ marginTop: '40px', marginBottom: '40px' }}>
                <h2 style={{ marginBottom: '10px', color: 'var(--text-secondary)' }}>
                  {t('dashboard.newCategories')}
                </h2>
                <p style={{ marginBottom: '20px', color: 'var(--text-tertiary)', fontSize: '14px' }}>
                  {t('dashboard.clickToGenerate')}
                </p>
                <div className="lessons-grid">
                  {missingCategories.map(category => (
                    <div
                      key={category}
                      className="card lesson-card"
                      onClick={() => generatingCategory !== category && handleGenerateCategory(category)}
                      style={{ 
                        cursor: generatingCategory === category ? 'wait' : 'pointer',
                        opacity: generatingCategory && generatingCategory !== category ? 0.5 : 1,
                        border: '2px dashed var(--primary)',
                        background: 'var(--bg-card)'
                      }}
                    >
                      {generatingCategory === category ? (
                        <>
                          <div className="loading-spinner" style={{ margin: '0 auto 16px' }}></div>
                          <h3 className="lesson-title">{t('dashboard.generating')}</h3>
                          <p className="lesson-category">{t('dashboard.creatingLessons', { category: t(`categories.${category}`) !== `categories.${category}` ? t(`categories.${category}`) : category })}</p>
                        </>
                      ) : (
                        <>
                          <span 
                            className="lesson-level"
                            style={{ background: 'var(--primary)' }}
                          >
                            {t('dashboard.add')}
                          </span>
                          <h3 className="lesson-title">
                            {t(`categories.${category}`) !== `categories.${category}` ? t(`categories.${category}`) : category}
                          </h3>
                          <p className="lesson-category">{t('dashboard.clickToUnlock')}</p>
                          <div className="lesson-xp">
                            ⚡ {t('dashboard.levelsAvailable')}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

export default Dashboard

