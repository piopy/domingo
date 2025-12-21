import { useState, useEffect } from 'react'

function ExerciseComponent({ exercise, onSubmit, showResult, result, onContinue, loading }) {
  const [userAnswer, setUserAnswer] = useState('')
  const [selectedOption, setSelectedOption] = useState(null)
  const [matchingState, setMatchingState] = useState({ left: null, right: null, matched: [] })
  const [shuffledRightItems, setShuffledRightItems] = useState([])
  const [sentenceWords, setSentenceWords] = useState([])
  const [availableWords, setAvailableWords] = useState([])

  useEffect(() => {
    // Reset state when exercise changes
    setUserAnswer('')
    setSelectedOption(null)
    setMatchingState({ left: null, right: null, matched: [] })
    
    // Initialize matching exercise with shuffled right items
    if (exercise.type === 'matching' && exercise.options) {
      const rightItems = exercise.options.map(p => p.right)
      setShuffledRightItems([...rightItems].sort(() => Math.random() - 0.5))
    }
    
    // Initialize word order exercise
    if (exercise.type === 'sentence_order' && exercise.options) {
      setAvailableWords([...exercise.options].sort(() => Math.random() - 0.5))
      setSentenceWords([])
    }
  }, [exercise])

  const getCorrectAnswer = () => {
    // Usa SEMPRE la correct_answer dall'esercizio, mai la risposta dell'utente
    if (exercise.type === 'matching') {
      return 'matching_pairs'
    }
    // correct_answer deve SEMPRE venire dall'esercizio generato dal backend
    return exercise.correct_answer || ''
  }

  const handleSubmit = () => {
    let answer = userAnswer

    if (exercise.type === 'multiple_choice' || exercise.type === 'comprehension') {
      answer = selectedOption
    } else if (exercise.type === 'sentence_order') {
      answer = sentenceWords.join(' ')
    } else if (exercise.type === 'matching') {
      answer = matchingState.matched.length === exercise.options.length 
        ? 'completed' 
        : 'incomplete'
    }

    onSubmit(answer, getCorrectAnswer())
  }

  const handleWordClick = (word, index) => {
    if (loading || showResult) return
    
    setSentenceWords([...sentenceWords, word])
    setAvailableWords(availableWords.filter((_, i) => i !== index))
  }

  const handleRemoveWord = (index) => {
    if (loading || showResult) return
    
    const word = sentenceWords[index]
    setAvailableWords([...availableWords, word])
    setSentenceWords(sentenceWords.filter((_, i) => i !== index))
  }

  const handleMatchingClick = (side, item, index) => {
    if (loading || showResult) return
    if (matchingState.matched.some(m => m.left === item || m.right === item)) return

    if (side === 'left') {
      setMatchingState({ ...matchingState, left: { item, index } })
    } else {
      setMatchingState({ ...matchingState, right: { item, index } })
    }

    // Check if we have a complete pair
    const newState = { ...matchingState, [side]: { item, index } }
    if (newState.left && newState.right) {
      // Find matching pair
      const pairs = exercise.options
      const isMatch = pairs.some(p => 
        p.left === newState.left.item && p.right === newState.right.item
      )
      
      if (isMatch) {
        setMatchingState({
          left: null,
          right: null,
          matched: [...matchingState.matched, { 
            left: newState.left.item, 
            right: newState.right.item 
          }]
        })
      } else {
        // Wrong match, reset selection
        setTimeout(() => {
          setMatchingState({ left: null, right: null, matched: matchingState.matched })
        }, 500)
      }
    }
  }

  const renderExercise = () => {
    switch (exercise.type) {
      case 'translation':
      case 'translation_reverse':
      case 'fill_blank':
        return (
          <>
            <input
              type="text"
              className="exercise-input"
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Scrivi la tua risposta..."
              disabled={loading || showResult}
              onKeyPress={(e) => e.key === 'Enter' && !showResult && handleSubmit()}
            />
            {exercise.hint && (
              <p className="exercise-hint">💡 Suggerimento: {exercise.hint}</p>
            )}
          </>
        )

      case 'multiple_choice':
      case 'comprehension':
        return (
          <>
            {exercise.context && (
              <div className="exercise-context">
                {exercise.context}
              </div>
            )}
            <div className="exercise-options">
              {exercise.options?.map((option, index) => (
                <div
                  key={index}
                  className={`exercise-option ${selectedOption === option ? 'selected' : ''} ${
                    showResult 
                      ? option === result?.correct_answer 
                        ? 'correct' 
                        : selectedOption === option && !result?.is_correct 
                          ? 'incorrect' 
                          : ''
                      : ''
                  }`}
                  onClick={() => !showResult && !loading && setSelectedOption(option)}
                >
                  {String.fromCharCode(65 + index)}. {option}
                </div>
              ))}
            </div>
          </>
        )

      case 'matching':
        const leftItems = exercise.options?.map(p => p.left) || []
        const rightItems = shuffledRightItems.length > 0 ? shuffledRightItems : (exercise.options?.map(p => p.right) || [])
        
        return (
          <div className="matching-container">
            <div className="matching-column">
              {leftItems.map((item, index) => (
                <div
                  key={`left-${index}`}
                  className={`matching-item ${
                    matchingState.matched.some(m => m.left === item) ? 'matched' :
                    matchingState.left?.item === item ? 'selected' : ''
                  }`}
                  onClick={() => handleMatchingClick('left', item, index)}
                >
                  {item}
                </div>
              ))}
            </div>
            <div className="matching-column">
              {rightItems.map((item, index) => (
                <div
                  key={`right-${index}`}
                  className={`matching-item ${
                    matchingState.matched.some(m => m.right === item) ? 'matched' :
                    matchingState.right?.item === item ? 'selected' : ''
                  }`}
                  onClick={() => handleMatchingClick('right', item, index)}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        )

      case 'sentence_order':
        return (
          <>
            <div className="sentence-area">
              {sentenceWords.length === 0 ? (
                <span style={{ color: 'var(--text-secondary)' }}>
                  Clicca le parole per formare la frase...
                </span>
              ) : (
                sentenceWords.map((word, index) => (
                  <span
                    key={index}
                    className="sentence-word"
                    onClick={() => handleRemoveWord(index)}
                  >
                    {word}
                  </span>
                ))
              )}
            </div>
            <div className="word-bank">
              {availableWords.map((word, index) => (
                <span
                  key={index}
                  className="word-token"
                  onClick={() => handleWordClick(word, index)}
                >
                  {word}
                </span>
              ))}
            </div>
            {exercise.hint && (
              <p className="exercise-hint">💡 {exercise.hint}</p>
            )}
          </>
        )

      default:
        return (
          <input
            type="text"
            className="exercise-input"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Scrivi la tua risposta..."
            disabled={loading || showResult}
          />
        )
    }
  }

  const canSubmit = () => {
    if (loading) return false
    
    switch (exercise.type) {
      case 'translation':
      case 'translation_reverse':
      case 'fill_blank':
        return userAnswer.trim().length > 0
      case 'multiple_choice':
      case 'comprehension':
        return selectedOption !== null
      case 'matching':
        return matchingState.matched.length === (exercise.options?.length || 0)
      case 'sentence_order':
        return sentenceWords.length > 0 && availableWords.length === 0
      default:
        return userAnswer.trim().length > 0
    }
  }

  const getExerciseTypeLabel = () => {
    const labels = {
      'translation': '📝 Traduzione',
      'translation_reverse': '🔄 Traduzione Inversa',
      'fill_blank': '✏️ Completa la Frase',
      'multiple_choice': '🔘 Scelta Multipla',
      'matching': '🔗 Abbinamento',
      'comprehension': '📖 Comprensione del Testo',
      'sentence_order': '🔀 Riordina la Frase'
    }
    return labels[exercise.type] || exercise.type
  }

  return (
    <div className="card exercise-card">
      <div className="exercise-type">{getExerciseTypeLabel()}</div>
      <h2 className="exercise-question">{exercise.question}</h2>

      {renderExercise()}

      {showResult && result && (
        <div className={`exercise-result ${result.is_correct ? 'correct' : 'incorrect'}`}>
          <div className={`result-title ${result.is_correct ? 'correct' : 'incorrect'}`}>
            {result.is_correct ? '🎉 Corretto!' : '😔 Non corretto'}
          </div>
          <p className="result-explanation">{result.explanation}</p>
          {result.is_correct && result.xp_earned > 0 && (
            <div className="result-xp">+{result.xp_earned} XP</div>
          )}
        </div>
      )}

      <div style={{ marginTop: '24px' }}>
        {!showResult ? (
          <button
            className="btn btn-primary btn-block"
            onClick={handleSubmit}
            disabled={!canSubmit()}
          >
            {loading ? 'Verificando...' : 'Verifica'}
          </button>
        ) : (
          <button
            className="btn btn-secondary btn-block"
            onClick={onContinue}
            disabled={loading}
          >
            Continua
          </button>
        )}
      </div>
    </div>
  )
}

export default ExerciseComponent
