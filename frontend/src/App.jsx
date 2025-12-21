import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Register from './pages/Register'
import LanguageSelect from './pages/LanguageSelect'
import Dashboard from './pages/Dashboard'
import Lesson from './pages/Lesson'
import Practice from './pages/Practice'
import Profile from './pages/Profile'
import Leaderboard from './pages/Leaderboard'
import Theory from './pages/Theory'
import TheoryLesson from './pages/TheoryLesson'
import Chat from './pages/Chat'
import Admin from './pages/Admin'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/select-language" element={
            <ProtectedRoute>
              <LanguageSelect />
            </ProtectedRoute>
          } />
          <Route path="/dashboard" element={
            <ProtectedRoute requireLanguage>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/lesson/:lessonId" element={
            <ProtectedRoute requireLanguage>
              <Lesson />
            </ProtectedRoute>
          } />
          <Route path="/practice" element={
            <ProtectedRoute requireLanguage>
              <Practice />
            </ProtectedRoute>
          } />
          <Route path="/theory" element={
            <ProtectedRoute requireLanguage>
              <Theory />
            </ProtectedRoute>
          } />
          <Route path="/theory/:lessonId" element={
            <ProtectedRoute requireLanguage>
              <TheoryLesson />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute requireLanguage>
              <Chat />
            </ProtectedRoute>
          } />
          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="/leaderboard" element={
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <ProtectedRoute>
              <Admin />
            </ProtectedRoute>
          } />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
