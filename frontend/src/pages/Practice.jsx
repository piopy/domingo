import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ExerciseComponent from '../components/ExerciseComponent'
import { getExerciseTypes, generateExerciseBatch, submitAnswer } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

const BATCH_SIZE = 5  // Quanti esercizi generare per batch

function Practice() {
  const [exerciseTypes, setExerciseTypes] = useState([])
  const [selectedType, setSelectedType] = useState(null)
  const [exercises, setExercises] = useState([])  // Buffer di esercizi
  const [exerciseIndex, setExerciseIndex] = useState(0)  // Indice nel buffer
  const [usedQuestions, setUsedQuestions] = useState([])  // Domande già usate (per esclusioni)
  const [currentExercise, setCurrentExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const { fetchUser } = useAuth()
  const { t } = useTranslation()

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
  }, [])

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

  // Carica un batch di esercizi
  const loadExerciseBatch = async (typeId, excludeQuestions = []) => {
    const batch = await generateExerciseBatch(
      null,  // no lesson_id
      BATCH_SIZE,
      1,  // difficulty
      null,  // topic
      typeId,  // exercise_type specifico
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
    setUsedQuestions([])  // Reset domande usate
    setExerciseIndex(0)

    try {
      const batch = await loadExerciseBatch(typeId, [])
      // Fix F2: batch vuoto → messaggio di errore
      if (!batch || batch.length === 0) {
        setError(t('practice.errorGenerating'))
        setLoading(false)
        return
      }
      setExercises(batch)
      setCurrentExercise(batch[0])
      setUsedQuestions([batch[0].question])
    } catch (err) {
      setError(t('practice.errorGenerating'))
    } finally {
      setLoading(false)
    }
  }

  // Firma aggiornata: exerciseId + userAnswer (fix B1/B2)
  const handleSubmitAnswer = async (exerciseId, userAnswer) => {
    setLoading(true)
    try {
      const resultData = await submitAnswer(exerciseId, userAnswer, null)
      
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
    
    // Controlla se abbiamo ancora esercizi nel buffer
    if (nextIndex < exercises.length) {
      // Usa il prossimo esercizio dal buffer
      setExerciseIndex(nextIndex)
      setCurrentExercise(exercises[nextIndex])
      setUsedQuestions(prev => [...prev, exercises[nextIndex].question])
      setShowResult(false)
      setResult(null)
    } else {
      // Buffer esaurito, carica un nuovo batch
      setLoading(true)
      setShowResult(false)
      setResult(null)
      
      try {
        const batch = await loadExerciseBatch(selectedType, usedQuestions)
        
        if (batch.length > 0) {
          setExercises(batch)
          setExerciseIndex(0)
          setCurrentExercise(batch[0])
          setUsedQuestions(prev => [...prev, batch[0].question])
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
  }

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

