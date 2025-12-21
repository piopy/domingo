import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import { getLeaderboard } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const { t } = useTranslation()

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
          <h1>{t('leaderboard.title')}</h1>
          <p>{t('leaderboard.subtitle')}</p>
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
                    {entry.username === user?.username && ` (${t('common.you')})`}
                  </div>
                  <div className="leaderboard-level">
                    {t('common.level')} {entry.level} • 🔥 {entry.current_streak} {t('common.days')}
                  </div>
                </div>
                <div className="leaderboard-xp">
                  ⚡ {entry.xp_points}
                </div>
              </div>
            ))}

            {leaderboard.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                {t('leaderboard.noUsers')}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )
}

export default Leaderboard

