import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { getProgress, getLanguages, updateLanguages, generateLessons } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useTranslation } from '../i18n'

function Profile() {
  const [progress, setProgress] = useState(null)
  const [languages, setLanguages] = useState([])
  const [loading, setLoading] = useState(true)
  const [changingLanguage, setChangingLanguage] = useState(false)
  const [newNative, setNewNative] = useState('')
  const [newTarget, setNewTarget] = useState('')
  const { user, updateUser, logout } = useAuth()
  const navigate = useNavigate()
  const { t } = useTranslation()

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [progressData, languagesData] = await Promise.all([
        getProgress(),
        getLanguages()
      ])
      setProgress(progressData)
      setLanguages(languagesData)
      setNewNative(user?.native_language || '')
      setNewTarget(user?.target_language || '')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLanguageChange = async () => {
    if (!newNative || !newTarget || newNative === newTarget) {
      return
    }

    setLoading(true)
    try {
      const userData = await updateLanguages(newNative, newTarget)
      updateUser(userData)
      await generateLessons()
      setChangingLanguage(false)
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const getLanguageName = (code) => {
    const lang = languages.find(l => l.code === code)
    return lang ? lang.name : code
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="loading">
          <div className="loading-spinner"></div>
        </div>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <div className="profile-page container">
        <div className="profile-header">
          <div className="profile-avatar">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <h1>{user?.username}</h1>
          <p style={{ color: 'var(--text-secondary)' }}>{user?.email}</p>
          <p style={{ marginTop: '8px' }}>
            {t('profile.learning')} <strong>{getLanguageName(user?.target_language)}</strong> {t('profile.from')}{' '}
            <strong>{getLanguageName(user?.native_language)}</strong>
          </p>
        </div>

        <div className="profile-stats">
          <div className="card profile-stat">
            <div className="profile-stat-value" style={{ color: 'var(--xp-gold)' }}>
              {user?.xp_points || 0}
            </div>
            <div className="profile-stat-label">{t('profile.totalXP')}</div>
          </div>
          <div className="card profile-stat">
            <div className="profile-stat-value" style={{ color: 'var(--streak-orange)' }}>
              {user?.current_streak || 0}
            </div>
            <div className="profile-stat-label">{t('profile.currentStreak')}</div>
          </div>
          <div className="card profile-stat">
            <div className="profile-stat-value" style={{ color: 'var(--secondary)' }}>
              {user?.level || 1}
            </div>
            <div className="profile-stat-label">{t('profile.level')}</div>
          </div>
          <div className="card profile-stat">
            <div className="profile-stat-value" style={{ color: 'var(--primary)' }}>
              {progress?.accuracy_percentage || 0}%
            </div>
            <div className="profile-stat-label">{t('profile.accuracy')}</div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>{t('profile.detailedStats')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>{t('profile.lessonsCompleted')}:</span>
              <strong style={{ marginLeft: '8px' }}>
                {progress?.completed_lessons || 0}/{progress?.total_lessons || 0}
              </strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>{t('profile.exercisesDone')}:</span>
              <strong style={{ marginLeft: '8px' }}>{progress?.exercises_completed || 0}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-secondary)' }}>{t('profile.streakRecord')}:</span>
              <strong style={{ marginLeft: '8px' }}>{user?.longest_streak || 0} {t('common.days')}</strong>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: '24px' }}>
          <h3 style={{ marginBottom: '16px' }}>{t('profile.changeLanguages')}</h3>
          
          {!changingLanguage ? (
            <button 
              className="btn btn-outline"
              onClick={() => setChangingLanguage(true)}
            >
              {t('profile.changeLanguageBtn')}
            </button>
          ) : (
            <>
              <div className="form-group">
                <label>{t('profile.nativeLanguage')}</label>
                <select 
                  value={newNative} 
                  onChange={(e) => setNewNative(e.target.value)}
                >
                  {languages.map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.native_name})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>{t('profile.targetLanguage')}</label>
                <select 
                  value={newTarget} 
                  onChange={(e) => setNewTarget(e.target.value)}
                >
                  {languages.filter(l => l.code !== newNative).map(lang => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name} ({lang.native_name})
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button 
                  className="btn btn-primary"
                  onClick={handleLanguageChange}
                  disabled={loading}
                >
                  {t('common.save')}
                </button>
                <button 
                  className="btn btn-outline"
                  onClick={() => setChangingLanguage(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            </>
          )}
        </div>

        <button className="btn btn-danger btn-block" onClick={handleLogout}>
          {t('profile.logout')}
        </button>
      </div>
    </>
  )
}

export default Profile

