import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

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
                <span className="stat-value">Liv. {user.level}</span>
              </div>
            </div>

            <div className="navbar-links">
              <Link 
                to="/dashboard" 
                className={`nav-link ${location.pathname === '/dashboard' ? 'active' : ''}`}
              >
                Impara
              </Link>
              <Link 
                to="/theory" 
                className={`nav-link ${location.pathname.startsWith('/theory') ? 'active' : ''}`}
              >
                Teoria
              </Link>
              <Link 
                to="/practice" 
                className={`nav-link ${location.pathname === '/practice' ? 'active' : ''}`}
              >
                Pratica
              </Link>
              <Link 
                to="/leaderboard" 
                className={`nav-link ${location.pathname === '/leaderboard' ? 'active' : ''}`}
              >
                Classifica
              </Link>
              <Link 
                to="/profile" 
                className={`nav-link ${location.pathname === '/profile' ? 'active' : ''}`}
              >
                Profilo
              </Link>
              {user.is_admin && (
                <Link 
                  to="/admin" 
                  className={`nav-link admin-link ${location.pathname === '/admin' ? 'active' : ''}`}
                >
                  🔐 Admin
                </Link>
              )}
              <button onClick={handleLogout} className="nav-link" style={{ border: 'none', background: 'none', cursor: 'pointer' }}>
                Esci
              </button>
            </div>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
