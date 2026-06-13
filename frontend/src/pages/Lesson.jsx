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
  const [exercises, setExercises] = useState([])
  const [currentExercise, setCurrentExercise] = useState(null)
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const [lessonComplete, setLessonComplete] = useState(false)
  const [totalXP, setTotalXP] = useState(0)

  // Reset completo dello stato di sessione quando cambia la lezione (fix F3)
  useEffect(() => {
    setLesson(null)
    setExercises([])
    setCurrentExercise(null)
    setExerciseIndex(0)
    setCorrectAnswers(0)
    setError('')
    setShowResult(false)
    setResult(null)
    setLessonComplete(false)
    setTotalXP(0)
    setLoading(true)
    loadLesson()
  }, [lessonId])

  const loadLesson = async () => {
    try {
      const data = await getLesson(lessonId)
      setLesson(data)

      const allExercises = await generateExerciseBatch(
        parseInt(lessonId),
        5,
        data.level || 1,
      )

      // Fix F2: batch vuoto → messaggio di errore, non pagina bianca
      if (!allExercises || allExercises.length === 0) {
        setError(t('lesson.errorLoading'))
        return
      }

      setExercises(allExercises)
      setCurrentExercise(allExercises[0])
    } catch (err) {
      setError(t('lesson.errorLoading'))
    } finally {
      setLoading(false)
    }
  }

  const loadNextExercise = () => {
    const nextIndex = exerciseIndex + 1
    if (nextIndex >= exercises.length) return false

    setShowResult(false)
    setResult(null)
    setCurrentExercise(exercises[nextIndex])
    setExerciseIndex(nextIndex)
    return true
  }

  // Firma aggiornata: riceve exerciseId e userAnswer (fix B1/B2)
  const handleSubmitAnswer = async (exerciseId, userAnswer) => {
    setLoading(true)
    try {
      const resultData = await submitAnswer(exerciseId, userAnswer, parseInt(lessonId))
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
    const hasNext = loadNextExercise()
    if (!hasNext) {
      await finishLesson()
    }
  }

  const finishLesson = async () => {
    // Fix F1: denominatore = numero reale di esercizi, non costante 5
    const total = exercises.length
    const score = total > 0 ? Math.round((correctAnswers / total) * 100) : 0

    try {
      await completeLesson(parseInt(lessonId), score)
      await fetchUser()
    } catch (err) {
      console.error('Error completing lesson:', err)
    }

    setLessonComplete(true)
  }

  if (lessonComplete) {
    const total = exercises.length
    const score = total > 0 ? Math.round((correctAnswers / total) * 100) : 0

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
                {correctAnswers}/{total}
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

  // Fix F8: la barra avanza dopo la risposta (quando showResult=true, l'esercizio corrente è "done")
  const total = exercises.length || 1
  const progressPct = ((exerciseIndex + (showResult ? 1 : 0)) / total) * 100

  return (
    <>
      <Navbar />
      <div className="exercise-container">
        <div className="exercise-progress">
          <div
            className="exercise-progress-bar"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {error && (
          <div className="error-message">
            {error}
            <div style={{ marginTop: '16px' }}>
              <button className="btn btn-outline" onClick={() => navigate('/dashboard')}>
                {t('lesson.backToLessons')}
              </button>
            </div>
          </div>
        )}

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
