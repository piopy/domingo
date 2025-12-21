import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const { t } = useTranslation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to="/dashboard" className="navbar-logo">Domingo</Link>
        
        {user && (
          <>
            <div className="navbar-stats">
              <div className="stat-item xp-stat">
                <span className="stat-icon">⚡</span>
                <span className="stat-value">{user.xp_points} XP</span>
              </div>
              <div className="stat-item streak-stat">
                <span className="stat-icon">🔥</span>
                <span className="stat-value">{user.current_streak}</span>
              </div>
              <div className="stat-item level-stat">
                <span className="stat-icon">👑</span>
                <span className="stat-value">{t('navbar.lv')} {user.level}</span>
              </div>
            </div>

            <div className="navbar-links">
              <Link 
                to="/dashboard" 
                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
              >
                {t('navbar.learn')}
              </Link>
              <Link 
                to="/theory" 
                className={`nav-link ${location.pathname.startsWith('/theory') ? 'active' : ''}`}
              >
                {t('navbar.theory')}
              </Link>
              <Link 
                to="/practice" 
                className={`nav-link ${location.pathname === '/practice' ? 'active' : ''}`}
              >
                {t('navbar.practice')}
              </Link>
              <Link 
                to="/chat" 
                className={`nav-link ${location.pathname === '/chat' ? 'active' : ''}`}
              >
                {t('navbar.chat')}
              </Link>
              <Link 
                to="/leaderboard" 
                className={`nav-link ${location.pathname === '/leaderboard' ? 'active' : ''}`}
              >
                {t('navbar.leaderboard')}
              </Link>
              <Link 
                to="/profile" 
                className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                {t('navbar.profile')}
              </Link>
              {user.is_admin && (
                <Link 
                  to="/admin" 
                  className={`nav-link admin-link ${location.pathname === '/admin' ? 'active' : ''}`}
                >
                  {t('navbar.admin')}
                </Link>
              )}
              <button onClick={handleLogout} className="nav-link" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                {t('navbar.logout')}
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
