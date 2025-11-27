import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { getLeaderboard } from '../services/api'
import { useAuth } from '../context/AuthContext'

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = async () => {
    try {
      const data = await getLeaderboard(20)
      setLeaderboard(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getRankClass = (index) => {
    if (index === 0) return 'gold'
    if (index === 1) return 'silver'
    if (index === 2) return 'bronze'
    return ''
  }

  const getRankEmoji = (index) => {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return index + 1
  }

  return (
    <>
      <Navbar />
      <div className="leaderboard container">
        <div className="dashboard-header">
          <h1>🏆 Classifica</h1>
          <p>I migliori studenti di Domingo</p>
        </div>

        {loading ? (
          <div className="loading">
            <div className="loading-spinner"></div>
          </div>
        ) : (
          <div className="card">
            {leaderboard.map((entry, index) => (
              <div 
                key={index} 
                className={`leaderboard-item ${index < 3 ? 'top-3' : ''}`}
                style={{ 
                  background: entry.username === user?.username 
                    ? 'rgba(28, 176, 246, 0.1)' 
                    : undefined,
                  border: entry.username === user?.username 
                    ? '2px solid var(--secondary)' 
                    : undefined
                }}
              >
                <div className={`leaderboard-rank ${getRankClass(index)}`}>
                  {getRankEmoji(index)}
                </div>
                <div className="leaderboard-info">
                  <div className="leaderboard-name">
                    {entry.username}
                    {entry.username === user?.username && ' (Tu)'}
                  </div>
                  <div className="leaderboard-level">
                    Livello {entry.level} • 🔥 {entry.current_streak} giorni
                  </div>
                </div>
                <div className="leaderboard-xp">
                  ⚡ {entry.xp_points}
                </div>
              </div>
            ))}

            {leaderboard.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                Nessun utente in classifica ancora. Inizia a studiare per essere il primo!
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default Leaderboard
