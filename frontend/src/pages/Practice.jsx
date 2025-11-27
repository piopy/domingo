import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import ExerciseComponent from '../components/ExerciseComponent'
import { getExerciseTypes, generateExercise, submitAnswer } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Practice() {
  const [exerciseTypes, setExerciseTypes] = useState([])
  const [selectedType, setSelectedType] = useState(null)
  const [currentExercise, setCurrentExercise] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showResult, setShowResult] = useState(false)
  const [result, setResult] = useState(null)
  const { fetchUser } = useAuth()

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
      setError('Errore nel caricamento')
    } finally {
      setLoading(false)
    }
  }

  const handleTypeSelect = async (typeId) => {
    setSelectedType(typeId)
    setLoading(true)
    setShowResult(false)
    setResult(null)
    setError('')

    try {
      const exercise = await generateExercise(typeId, null, 1)
      setCurrentExercise(exercise)
    } catch (err) {
      setError('Errore nella generazione dell\'esercizio')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitAnswer = async (userAnswer, correctAnswer) => {
    setLoading(true)
    
    try {
      const resultData = await submitAnswer(
        currentExercise.type,
        currentExercise.question,
        userAnswer,
        correctAnswer,
        null
      )
      
      setResult(resultData)
      setShowResult(true)
      await fetchUser()
    } catch (err) {
      setError('Errore nell\'invio della risposta')
    } finally {
      setLoading(false)
    }
  }

  const handleContinue = async () => {
    await handleTypeSelect(selectedType)
  }

  const handleBack = () => {
    setSelectedType(null)
    setCurrentExercise(null)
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
              <h1>🏋️ Pratica Libera</h1>
              <p>Scegli un tipo di esercizio per allenarti</p>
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
              ← Torna alla selezione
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
