import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as apiRegister, login as apiLogin, getMe } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Register() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [adminCode, setAdminCode] = useState('')
  const [showAdminField, setShowAdminField] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError(t('register.passwordMismatch'))
      return
    }

    if (password.length < 6) {
      setError(t('register.passwordTooShort'))
      return
    }

    setLoading(true)

    try {
      await apiRegister(email, username, password, adminCode || null)
      const tokenData = await apiLogin(email, password)
      const userData = await getMe()
      login(tokenData.access_token, userData)
      navigate('/select-language')
    } catch (err) {
      setError(err.response?.data?.detail || t('register.error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card card">
        <div className="auth-logo">
          <h1>{t('register.title')}</h1>
          <p>{t('register.subtitle')}</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>{t('register.email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('register.emailPlaceholder')}
              required
            />
          </div>

          <div className="form-group">
            <label>{t('register.username')}</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('register.usernamePlaceholder')}
              required
            />
          </div>

          <div className="form-group">
            <label>{t('register.password')}</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('register.passwordPlaceholder')}
              required
            />
          </div>

          <div className="form-group">
            <label>{t('register.confirmPassword')}</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={t('register.confirmPasswordPlaceholder')}
              required
            />
          </div>

          {/* Campo nascosto per codice admin */}
          {showAdminField && (
            <div className="form-group">
              <label>{t('register.adminCode')}</label>
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder={t('register.adminCodePlaceholder')}
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? t('register.submitting') : t('register.submit')}
          </button>
        </form>

        <div className="auth-link">
          {t('register.hasAccount')} <Link to="/login">{t('register.login')}</Link>
        </div>
        
        {/* Link discreto per mostrare campo admin */}
        <div 
          style={{ 
            fontSize: '12px', 
            color: 'var(--text-secondary)', 
            cursor: 'pointer',
            marginTop: '20px',
            opacity: 0.5,
            textAlign: 'center'
          }}
          onClick={() => setShowAdminField(!showAdminField)}
        >
          {showAdminField ? t('register.hideAdvanced') : '🔧'}
        </div>
      </div>
    </div>
  )
}

export default Register
