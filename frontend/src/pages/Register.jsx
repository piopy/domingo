import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register as apiRegister, login as apiLogin, getMe } from '../services/api'
import { useAuth } from '../context/AuthContext'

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

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Le password non coincidono')
      return
    }

    if (password.length < 6) {
      setError('La password deve essere almeno 6 caratteri')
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
      setError(err.response?.data?.detail || 'Errore durante la registrazione')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card card">
        <div className="auth-logo">
          <h1>Domingo</h1>
          <p>Inizia la tua avventura linguistica</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="La tua email"
              required
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Scegli un username"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Crea una password"
              required
            />
          </div>

          <div className="form-group">
            <label>Conferma Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ripeti la password"
              required
            />
          </div>

          {/* Campo nascosto per codice admin */}
          {showAdminField && (
            <div className="form-group">
              <label>🔐 Codice Admin</label>
              <input
                type="password"
                value={adminCode}
                onChange={(e) => setAdminCode(e.target.value)}
                placeholder="Inserisci il codice admin"
              />
            </div>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Registrazione...' : 'Registrati'}
          </button>
        </form>

        <div className="auth-link">
          Hai già un account? <Link to="/login">Accedi</Link>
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
          {showAdminField ? 'Nascondi opzioni avanzate' : '🔧'}
        </div>
      </div>
    </div>
  )
}

export default Register
