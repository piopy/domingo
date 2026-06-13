import { useState, useEffect, useRef } from 'react'
import Navbar from '../components/Navbar'
import ExerciseComponent from '../components/ExerciseComponent'
import { getExerciseTypes, generateExerciseBatch, submitAnswer, getSeenQuestions } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

const BATCH_SIZE = 5
const CORRECT_FOR_UP = 3
const WRONG_FOR_DOWN = 1

function Practice() {
  const [exerciseTypes, setExerciseTypes] = useState([])
  const [selectedType, setSelectedType] = useState(null)
  const [exercises, setExercises] = useState([])
  const [exerciseIndex, setExerciseIndex] = useState(0)
  const [usedQuestions, setUsedQuestions] = useState([])
  const [currentExercise, setCurrentExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const [difficulty, setDifficulty] = useState(1)
  const [correctStreak, setCorrectStreak] = useState(0)
  const [wrongStreak, setWrongStreak] = useState(0)
  const { fetchUser } = useAuth()
  const { t } = useTranslation()
  const seenRef = useRef(new Set())

  const exerciseIcons = {
    'translation': '📝',
    'translation_reverse': '🔄',
    'fill_blank': '✏️',
    'multiple_choice': '🔘',
    'matching': '🔗',
    'comprehension': '📖',
    'sentence_order': '🔀'
  }

  useEffect(() => {
    loadExerciseTypes()
    loadSeenQuestions()
  }, [])

  const loadSeenQuestions = async () => {
    try {
      const questions = await getSeenQuestions()
      for (const q of questions) {
        seenRef.current.add(q)
      }
    } catch (err) {
      // non bloccante
    }
  }

  const loadExerciseTypes = async () => {
    try {
      const data = await getExerciseTypes()
      setExerciseTypes(data)
    } catch (err) {
      setError(t('practice.errorLoading'))
    } finally {
      setLoading(false)
    }
  }

  const loadExerciseBatch = async (typeId, excludeQuestions = [], diff = 1) => {
    const batch = await generateExerciseBatch(
      null,
      BATCH_SIZE,
      diff,
      null,
      typeId,
      excludeQuestions
    )
    return batch
  }

  const handleTypeSelect = async (typeId) => {
    setSelectedType(typeId)
    setLoading(true)
    setShowResult(false)
    setResult(null)
    setError('')
    setExerciseIndex(0)
    setDifficulty(1)
    setCorrectStreak(0)
    setWrongStreak(0)

    const exclude = Array.from(seenRef.current)

    try {
      const batch = await loadExerciseBatch(typeId, exclude, 1)
      if (!batch || batch.length === 0) {
        setError(t('practice.errorGenerating'))
        setLoading(false)
        return
      }
      setExercises(batch)
      setCurrentExercise(batch[0])
      const newSeen = [...exclude, batch[0].question]
      setUsedQuestions(newSeen)
      for (const q of newSeen) seenRef.current.add(q)
    } catch (err) {
      setError(t('practice.errorGenerating'))
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async (exerciseId, userAnswer) => {
    setLoading(true)
    try {
      const resultData = await submitAnswer(exerciseId, userAnswer, null)

      if (resultData.is_correct) {
        const newCorrectStreak = correctStreak + 1
        setCorrectStreak(newCorrectStreak)
        setWrongStreak(0)
        if (newCorrectStreak >= CORRECT_FOR_UP && difficulty < 3) {
          setDifficulty(d => Math.min(d + 1, 3))
          setCorrectStreak(0)
        }
      } else {
        const newWrongStreak = wrongStreak + 1
        setWrongStreak(newWrongStreak)
        setCorrectStreak(0)
        if (newWrongStreak >= WRONG_FOR_DOWN && difficulty > 1) {
          setDifficulty(d => Math.max(d - 1, 1))
          setWrongStreak(0)
        }
      }

      setResult(resultData)
      setShowResult(true)
      await fetchUser()
    } catch (err) {
      setError(t('practice.errorSubmitting'))
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = async () => {
    const nextIndex = exerciseIndex + 1

    if (nextIndex < exercises.length) {
      setExerciseIndex(nextIndex)
      setCurrentExercise(exercises[nextIndex])
      setUsedQuestions(prev => {
        const next = [...prev, exercises[nextIndex].question]
        seenRef.current.add(exercises[nextIndex].question)
        return next
      })
      setShowResult(false)
      setResult(null)
    } else {
      setLoading(true)
      setShowResult(false)
      setResult(null)

      try {
        const batch = await loadExerciseBatch(selectedType, Array.from(seenRef.current), difficulty)

        if (batch.length > 0) {
          setExercises(batch)
          setExerciseIndex(0)
          setCurrentExercise(batch[0])
          setUsedQuestions(prev => {
            const next = [...prev, batch[0].question]
            seenRef.current.add(batch[0].question)
            return next
          })
        }
      } catch (err) {
        setError(t('practice.errorLoadingNext'))
      } finally {
        setLoading(false)
      }
    }
  }

  const handleBack = () => {
    setSelectedType(null)
    setCurrentExercise(null)
    setExercises([])
    setExerciseIndex(0)
    setUsedQuestions([])
    setShowResult(false)
    setResult(null)
    setDifficulty(1)
    setCorrectStreak(0)
    setWrongStreak(0)
  }

  const difficultyLabel = ['', 'Facile', 'Medio', 'Difficile']

  return (
    <>
      <Navbar />
      <div className="practice-page container">
        {!selectedType ? (
          <>
            <div className="dashboard-header">
              <h1>{t('practice.title')}</h1>
              <p>{t('practice.subtitle')}</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {loading ? (
              <div className="loading">
                <div className="loading-spinner"></div>
              </div>
            ) : (
              <div className="exercise-types-grid">
                {exerciseTypes.map(type => (
                  <div
                    key={type.id}
                    className="card exercise-type-card"
                    onClick={() => handleTypeSelect(type.id)}
                  >
                    <div className="exercise-type-icon">
                      {exerciseIcons[type.id] || '📚'}
                    </div>
                    <div className="exercise-type-name">{type.name}</div>
                    <div className="exercise-type-desc">{type.description}</div>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="exercise-container">
            <button 
              className="btn btn-outline" 
              onClick={handleBack}
              style={{ marginBottom: '24px' }}
            >
              {t('practice.backToSelection')}
            </button>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
              padding: '8px 16px',
              background: 'var(--card-bg, rgba(255,255,255,0.05))',
              borderRadius: '8px',
              fontSize: '14px'
            }}>
              <span>Difficoltà: <strong>{difficultyLabel[difficulty]}</strong></span>
              <span>Serie corrette: <strong>{correctStreak}</strong></span>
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
        )}
      </div>
    </>
  )
}

export default Practice
