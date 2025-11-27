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

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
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

export const register = async (email, username, password) => {
  const response = await api.post('/auth/register', { email, username, password })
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

// Lessons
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

// Exercises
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

export const submitAnswer = async (exerciseType, question, userAnswer, correctAnswer, lessonId = null) => {
  const response = await api.post('/exercises/submit', {
    exercise_type: exerciseType,
    question,
    user_answer: userAnswer,
    correct_answer: correctAnswer,
    lesson_id: lessonId
  })
  return response.data
}

export const completeLesson = async (lessonId, score) => {
  const response = await api.post(`/exercises/complete-lesson/${lessonId}?score=${score}`)
  return response.data
}

// Progress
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

// Theory Lessons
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

export const generateTheoryLesson = async (topic, level = 1) => {
  const response = await api.post(`/theory/generate/${encodeURIComponent(topic)}?level=${level}`)
  return response.data
}

export const generateAllTheoryLessons = async () => {
  const response = await api.post('/theory/generate-all')
  return response.data
}

export default api
