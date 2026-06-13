import axios from 'axios'

const API_BASE_URL = '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors — non redirigere su endpoint di autenticazione stessi (fix F6)
const AUTH_ENDPOINTS = ['/auth/login', '/auth/register']

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || ''
    const isAuthEndpoint = AUTH_ENDPOINTS.some(ep => url.includes(ep))
    if (error.response?.status === 401 && !isAuthEndpoint) {
      localStorage.removeItem('token')
      // Emette un evento custom invece di window.location.href per non perdere lo stato React
      window.dispatchEvent(new CustomEvent('auth:logout'))
    }
    return Promise.reject(error)
  }
)

// Auth
export const login = async (email, password) => {
  const formData = new FormData()
  formData.append('username', email)
  formData.append('password', password)
  const response = await api.post('/auth/login', formData, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
  })
  return response.data
}

export const register = async (email, username, password, adminCode = null) => {
  const payload = { email, username, password }
  if (adminCode) {
    payload.admin_code = adminCode
  }
  const response = await api.post('/auth/register', payload)
  return response.data
}

export const getMe = async () => {
  const response = await api.get('/auth/me')
  return response.data
}

export const updateLanguages = async (nativeLanguage, targetLanguage) => {
  const response = await api.put('/auth/me', {
    native_language: nativeLanguage,
    target_language: targetLanguage
  })
  return response.data
}

// ============== CONFIGURATION API (Public) ==============

// Languages (from config)
export const getConfigLanguages = async () => {
  const response = await api.get('/config/languages')
  return response.data
}

// Categories (from config)
export const getConfigCategories = async () => {
  const response = await api.get('/config/categories')
  return response.data
}

// Theory Topics (from config)
export const getConfigTopics = async () => {
  const response = await api.get('/config/topics')
  return response.data
}

// ============== ADMIN API ==============

// Admin Stats
export const getAdminStats = async () => {
  const response = await api.get('/admin/stats')
  return response.data
}

// Admin - Users
export const getAdminUsers = async () => {
  const response = await api.get('/admin/users')
  return response.data
}

export const getAdminUser = async (userId) => {
  const response = await api.get(`/admin/users/${userId}`)
  return response.data
}

export const createAdminUser = async (userData) => {
  const response = await api.post('/admin/users', userData)
  return response.data
}

export const updateAdminUser = async (userId, userData) => {
  const response = await api.put(`/admin/users/${userId}`, userData)
  return response.data
}

export const deleteAdminUser = async (userId) => {
  const response = await api.delete(`/admin/users/${userId}`)
  return response.data
}

export const toggleAdminStatus = async (userId) => {
  const response = await api.post(`/admin/users/${userId}/toggle-admin`)
  return response.data
}

// Admin - Languages
export const getAdminLanguages = async () => {
  const response = await api.get('/admin/languages')
  return response.data
}

export const createAdminLanguage = async (languageData) => {
  const response = await api.post('/admin/languages', languageData)
  return response.data
}

export const updateAdminLanguage = async (languageId, languageData) => {
  const response = await api.put(`/admin/languages/${languageId}`, languageData)
  return response.data
}

export const deleteAdminLanguage = async (languageId) => {
  const response = await api.delete(`/admin/languages/${languageId}`)
  return response.data
}

// Admin - Categories
export const getAdminCategories = async () => {
  const response = await api.get('/admin/categories')
  return response.data
}

export const createAdminCategory = async (categoryData) => {
  const response = await api.post('/admin/categories', categoryData)
  return response.data
}

export const updateAdminCategory = async (categoryId, categoryData) => {
  const response = await api.put(`/admin/categories/${categoryId}`, categoryData)
  return response.data
}

export const deleteAdminCategory = async (categoryId) => {
  const response = await api.delete(`/admin/categories/${categoryId}`)
  return response.data
}

// Admin - Topics
export const getAdminTopics = async () => {
  const response = await api.get('/admin/topics')
  return response.data
}

export const createAdminTopic = async (topicData) => {
  const response = await api.post('/admin/topics', topicData)
  return response.data
}

export const updateAdminTopic = async (topicId, topicData) => {
  const response = await api.put(`/admin/topics/${topicId}`, topicData)
  return response.data
}

export const deleteAdminTopic = async (topicId) => {
  const response = await api.delete(`/admin/topics/${topicId}`)
  return response.data
}

// Admin - Seed Database
export const seedDatabase = async () => {
  const response = await api.post('/admin/seed')
  return response.data
}

// ============== LESSONS API ==============

export const getLanguages = async () => {
  const response = await api.get('/lessons/languages')
  return response.data
}

export const getCategories = async () => {
  const response = await api.get('/lessons/categories')
  return response.data
}

export const getLessons = async () => {
  const response = await api.get('/lessons/')
  return response.data
}

export const getLesson = async (lessonId) => {
  const response = await api.get(`/lessons/${lessonId}`)
  return response.data
}

export const generateLessons = async () => {
  const response = await api.post('/lessons/generate')
  return response.data
}

export const getMissingCategories = async () => {
  const response = await api.get('/lessons/missing-categories')
  return response.data
}

export const generateLessonsForCategory = async (categoryName) => {
  const response = await api.post(`/lessons/generate-category/${encodeURIComponent(categoryName)}`)
  return response.data
}

// ============== EXERCISES API ==============

export const getExerciseTypes = async () => {
  const response = await api.get('/exercises/types')
  return response.data
}

export const generateExercise = async (exerciseType, lessonId = null, difficulty = 1, topic = null) => {
  const response = await api.post('/exercises/generate', {
    exercise_type: exerciseType,
    lesson_id: lessonId,
    difficulty,
    topic
  })
  return response.data
}

export const submitAnswer = async (exerciseId, userAnswer, lessonId = null) => {
  const response = await api.post('/exercises/submit', {
    exercise_id: exerciseId,
    user_answer: userAnswer,
    lesson_id: lessonId,
  })
  return response.data
}

export const completeLesson = async (lessonId, score) => {
  const response = await api.post(`/exercises/complete-lesson/${lessonId}`, { score })
  return response.data
}

export const generateExerciseBatch = async (lessonId, count = 5, difficulty = 1, topic = null, exerciseType = null, excludeQuestions = null) => {
  const payload = {
    lesson_id: lessonId,
    count,
    difficulty,
    topic
  }
  
  if (exerciseType) {
    payload.exercise_type = exerciseType
  }
  
  if (excludeQuestions && excludeQuestions.length > 0) {
    payload.exclude_questions = excludeQuestions
  }
  
  const response = await api.post('/exercises/generate-batch', payload)
  return response.data
}

export const getSeenQuestions = async () => {
  const response = await api.get('/progress/seen-questions')
  return response.data
}

// ============== PROGRESS API ==============

export const getProgress = async () => {
  const response = await api.get('/progress/')
  return response.data
}

export const getLeaderboard = async (limit = 10) => {
  const response = await api.get(`/progress/leaderboard?limit=${limit}`)
  return response.data
}

export const getExerciseHistory = async (limit = 20) => {
  const response = await api.get(`/progress/history?limit=${limit}`)
  return response.data
}

// ============== THEORY LESSONS API ==============

export const getTheoryTopics = async () => {
  const response = await api.get('/theory/topics')
  return response.data
}

export const getTheoryLessons = async () => {
  const response = await api.get('/theory/lessons')
  return response.data
}

export const getTheoryLesson = async (lessonId) => {
  const response = await api.get(`/theory/lessons/${lessonId}`)
  return response.data
}

export const completeTheoryLesson = async (lessonId) => {
  const response = await api.post(`/theory/lessons/${lessonId}/complete`)
  return response.data
}

export const generateTheoryLesson = async (topic, level = 1, force = false) => {
  const response = await api.post(`/theory/generate/${encodeURIComponent(topic)}?level=${level}&force=${force}`)
  return response.data
}

export const regenerateTheoryLesson = async (lessonId, feedback = null) => {
  const response = await api.post(`/theory/lessons/${lessonId}/regenerate`, { feedback })
  return response.data
}

export const generateAllTheoryLessons = async () => {
  const response = await api.post('/theory/generate-all')
  return response.data
}

// ============== CHAT API ==============

export const getConversations = async () => {
  const response = await api.get('/chat/conversations')
  return response.data
}

export const createConversation = async (title = null) => {
  const response = await api.post('/chat/conversations', { title })
  return response.data
}

export const deleteConversation = async (conversationId) => {
  const response = await api.delete(`/chat/conversations/${conversationId}`)
  return response.data
}

export const getMessages = async (conversationId) => {
  const response = await api.get(`/chat/conversations/${conversationId}/messages`)
  return response.data
}

export const sendMessage = async (conversationId, content) => {
  const response = await api.post(`/chat/conversations/${conversationId}/messages`, { content })
  return response.data
}

export default api
