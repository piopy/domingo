import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getLanguages, updateLanguages, generateLessons } from '../services/api'
import { useAuth } from '../context/AuthContext'

function LanguageSelect() {
  const [languages, setLanguages] = useState([])
  const [nativeLanguage, setNativeLanguage] = useState('')
  const [targetLanguage, setTargetLanguage] = useState('')
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { updateUser } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadLanguages()
  }, [])

  const loadLanguages = async () => {
    try {
      const data = await getLanguages()
      setLanguages(data)
    } catch (err) {
      setError('Errore nel caricamento delle lingue')
    }
  }

  const handleNativeSelect = (code) => {
    setNativeLanguage(code)
    setStep(2)
  }

  const handleTargetSelect = async (code) => {
    if (code === nativeLanguage) {
      setError('Seleziona una lingua diversa da quella madre')
      return
    }
    
    setTargetLanguage(code)
    setLoading(true)
    setError('')

    try {
      const userData = await updateLanguages(nativeLanguage, code)
      updateUser(userData)
      
      // Generate lessons for this language pair
      await generateLessons()
      
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Errore nel salvataggio')
      setLoading(false)
    }
  }

  const getLanguageName = (code) => {
    const lang = languages.find(l => l.code === code)
    return lang ? lang.name : code
  }

  return (
    <div className="language-select">
      <div className="language-card card">
        <div className="language-header">
          <h1>🌍 {step === 1 ? 'Qual è la tua lingua?' : 'Quale vuoi imparare?'}</h1>
          <p>
            {step === 1 
              ? 'Seleziona la tua lingua madre' 
              : `Ottimo! Parli ${getLanguageName(nativeLanguage)}. Quale lingua vuoi imparare?`}
          </p>
        </div>

        {error && <div className="error-message">{error}</div>}

        {step === 2 && (
          <button 
            className="btn btn-outline" 
            onClick={() => setStep(1)}
            style={{ marginBottom: '20px' }}
          >
            ← Cambia lingua madre
          </button>
        )}

        <div className="language-grid">
          {languages
            .filter(lang => step === 1 || lang.code !== nativeLanguage)
            .map(lang => (
              <div
                key={lang.code}
                className={`language-option ${
                  (step === 1 && nativeLanguage === lang.code) || 
                  (step === 2 && targetLanguage === lang.code) 
                    ? 'selected' 
                    : ''
                }`}
                onClick={() => step === 1 ? handleNativeSelect(lang.code) : handleTargetSelect(lang.code)}
              >
                <div className="language-name">{lang.name}</div>
                <div className="language-native">{lang.native_name}</div>
              </div>
            ))}
        </div>

        {loading && (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        )}
      </div>
    </div>
  )
}

export default LanguageSelect
