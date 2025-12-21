import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ExerciseComponent from '../components/ExerciseComponent'
import { getLesson, generateExerciseBatch, submitAnswer, completeLesson } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Lesson() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { fetchUser } = useAuth()
  const { t } = useTranslation()
  
  const [lesson, setLesson] = useState(null)
  const [exercises, setExercises] = useState([])  // Tutti gli esercizi caricati in batch
  const [currentExercise, setCurrentExercise] = useState(null)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [totalExercises] = useState(5)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const [lessonComplete, setLessonComplete] = useState(false)
  const [totalXP, setTotalXP] = useState(0)

  useEffect(() => {
    loadLesson()
  }, [lessonId])

  const loadLesson = async () => {
    try {
      const data = await getLesson(lessonId)
      setLesson(data)
      
      // Carica tutti gli esercizi in batch
      const allExercises = await generateExerciseBatch(
        parseInt(lessonId), 
        totalExercises, 
        data.level || 1
      )
      setExercises(allExercises)
      
      // Imposta il primo esercizio
      if (allExercises.length > 0) {
        setCurrentExercise(allExercises[0])
      }
    } catch (err) {
      setError(t('lesson.errorLoading'))
    } finally {
      setLoading(false)
    }
  }

  const loadNextExercise = () => {
    const nextIndex = exerciseIndex + 1
    if (nextIndex >= exercises.length) {
      return false  // Non ci sono più esercizi
    }
    
    setShowResult(false)
    setResult(null)
    setCurrentExercise(exercises[nextIndex])
    setExerciseIndex(nextIndex)
    return true
  }

  const handleSubmitAnswer = async (userAnswer, correctAnswer) => {
    setLoading(true)
    
    try {
      const resultData = await submitAnswer(
        currentExercise.type,
        currentExercise.question,
        userAnswer,
        correctAnswer,
        parseInt(lessonId)
      )
      
      setResult(resultData)
      setShowResult(true)
      
      if (resultData.is_correct) {
        setCorrectAnswers(prev => prev + 1)
        setTotalXP(prev => prev + resultData.xp_earned)
      }
      
      await fetchUser()
    } catch (err) {
      setError(t('lesson.errorSubmitting'))
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = async () => {
    // Proviamo a caricare il prossimo esercizio
    const hasNext = loadNextExercise()
    
    if (!hasNext) {
      // Non ci sono più esercizi, termina la lezione
      await finishLesson()
    }
  }

  const finishLesson = async () => {
    const score = Math.round((correctAnswers / totalExercises) * 100)
    
    try {
      await completeLesson(parseInt(lessonId), score)
      await fetchUser()
    } catch (err) {
      console.error('Error completing lesson:', err)
    }
    
    setLessonComplete(true)
  }

  if (lessonComplete) {
    const score = Math.round((correctAnswers / totalExercises) * 100)
    
    return (
      <>
        <Navbar />
        <div className="lesson-complete">
          <div className="complete-icon">🎉</div>
          <h1 className="complete-title">{t('lesson.completed')}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>
            {lesson?.title}
          </p>
          
          <div className="complete-stats">
            <div className="complete-stat">
              <div className="complete-stat-value" style={{ color: 'var(--xp-gold)' }}>
                +{totalXP + (score >= 70 ? (lesson?.xp_reward || 0) : 0)}
              </div>
              <div className="complete-stat-label">{t('lesson.xpEarned')}</div>
            </div>
            <div className="complete-stat">
              <div className="complete-stat-value" style={{ color: score >= 70 ? 'var(--success)' : 'var(--danger)' }}>
                {score}%
              </div>
              <div className="complete-stat-label">{t('lesson.score')}</div>
            </div>
            <div className="complete-stat">
              <div className="complete-stat-value" style={{ color: 'var(--secondary)' }}>
                {correctAnswers}/{totalExercises}
              </div>
              <div className="complete-stat-label">{t('lesson.correctAnswers')}</div>
            </div>
          </div>

          <div style={{ marginTop: '40px' }}>
            <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
              {t('lesson.backToLessons')}
            </button>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="exercise-container">
        <div className="exercise-progress">
          <div 
            className="exercise-progress-bar"
            style={{ width: `${((exerciseIndex) / totalExercises) * 100}%` }}
          />
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading && !currentExercise ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : currentExercise && (
          <ExerciseComponent
            exercise={currentExercise}
            onSubmit={handleSubmitAnswer}
            showResult={showResult}
            result={result}
            onContinue={handleContinue}
            loading={loading}
          />
        )}
      </div>
    </>
  )
}

export default Lesson

