import { useAuth } from '../context/AuthContext'
import translations from './translations'

/**
 * Hook per accedere alle traduzioni nella lingua madre dell'utente.
 * Fallback su italiano se la lingua non è disponibile.
 * 
 * Uso:
 *   const { t } = useTranslation()
 *   t('login.email')  // => "Email" o "E-Mail" a seconda della lingua
 * 
 * Supporta anche interpolazione:
 *   t('dashboard.hello', { username: 'Mario' })  // => "Ciao, Mario! 👋"
 */
export function useTranslation() {
  const { user } = useAuth()
  
  // Estrai il codice lingua dall'utente, fallback 'it'
  const langCode = user?.native_language?.toLowerCase() || 'it'
  
  // Prendi le traduzioni per la lingua, fallback italiano
  const currentTranslations = translations[langCode] || translations.it
  
  /**
   * Funzione per ottenere una traduzione.
   * @param {string} key - Chiave della traduzione (es. 'login.email')
   * @param {object} params - Parametri per l'interpolazione (es. { username: 'Mario' })
   * @returns {string} - La stringa tradotta
   */
  const t = (key, params = {}) => {
    // Naviga nell'oggetto delle traduzioni
    const keys = key.split('.')
    let value = currentTranslations
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k]
      } else {
        // Fallback: cerca in italiano
        value = translations.it
        for (const fallbackKey of keys) {
          if (value && typeof value === 'object' && fallbackKey in value) {
            value = value[fallbackKey]
          } else {
            // Non trovato neanche in italiano, ritorna la chiave
            return key
          }
        }
        break
      }
    }
    
    // Se il valore non è una stringa, ritorna la chiave
    if (typeof value !== 'string') {
      return key
    }
    
    // Interpolazione dei parametri
    let result = value
    for (const [paramKey, paramValue] of Object.entries(params)) {
      result = result.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), paramValue)
    }
    
    return result
  }

  /**
   * Ritorna il codice lingua corrente
   */
  const currentLang = langCode

  return { t, currentLang }
}

export default useTranslation
