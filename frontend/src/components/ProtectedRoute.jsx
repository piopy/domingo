import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function ProtectedRoute({ children, requireLanguage = false }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="loading">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (requireLanguage && (!user.native_language || !user.target_language)) {
    return <Navigate to="/select-language" replace />
  }

  return children
}

export default ProtectedRoute
