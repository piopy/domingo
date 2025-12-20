import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import {
  getAdminStats,
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  deleteAdminUser,
  toggleAdminStatus,
  getAdminLanguages,
  createAdminLanguage,
  updateAdminLanguage,
  deleteAdminLanguage,
  getAdminCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  getAdminTopics,
  createAdminTopic,
  updateAdminTopic,
  deleteAdminTopic,
  seedDatabase
} from '../services/api'

export default function Admin() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  
  // Stats
  const [stats, setStats] = useState(null)
  
  // Data
  const [users, setUsers] = useState([])
  const [languages, setLanguages] = useState([])
  const [categories, setCategories] = useState([])
  const [topics, setTopics] = useState([])
  
  // Forms
  const [showUserForm, setShowUserForm] = useState(false)
  const [showLanguageForm, setShowLanguageForm] = useState(false)
  const [showCategoryForm, setShowCategoryForm] = useState(false)
  const [showTopicForm, setShowTopicForm] = useState(false)
  
  // Edit states
  const [editingUser, setEditingUser] = useState(null)
  const [editingLanguage, setEditingLanguage] = useState(null)
  const [editingCategory, setEditingCategory] = useState(null)
  const [editingTopic, setEditingTopic] = useState(null)

  // Form data
  const [userForm, setUserForm] = useState({ email: '', username: '', password: '', is_admin: false })
  const [languageForm, setLanguageForm] = useState({ code: '', name: '', icon: '🌍', is_active: true, order: 0 })
  const [categoryForm, setCategoryForm] = useState({ name: '', description: '', icon: '📚', is_active: true, order: 0 })
  const [topicForm, setTopicForm] = useState({ topic: '', description: '', icon: '📖', is_active: true, order: 0 })

  useEffect(() => {
    if (!user?.is_admin) {
      navigate('/dashboard')
      return
    }
    loadStats()
  }, [user, navigate])

  useEffect(() => {
    if (activeTab === 'users') loadUsers()
    if (activeTab === 'languages') loadLanguages()
    if (activeTab === 'categories') loadCategories()
    if (activeTab === 'topics') loadTopics()
  }, [activeTab])

  const showMessage = (msg, isError = false) => {
    if (isError) {
      setError(msg)
      setSuccess(null)
    } else {
      setSuccess(msg)
      setError(null)
    }
    setTimeout(() => { setError(null); setSuccess(null) }, 3000)
  }

  // Load functions
  const loadStats = async () => {
    try {
      const data = await getAdminStats()
      setStats(data)
    } catch (err) {
      showMessage('Errore nel caricamento delle statistiche', true)
    }
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const data = await getAdminUsers()
      setUsers(data)
    } catch (err) {
      showMessage('Errore nel caricamento degli utenti', true)
    } finally {
      setLoading(false)
    }
  }

  const loadLanguages = async () => {
    setLoading(true)
    try {
      const data = await getAdminLanguages()
      setLanguages(data)
    } catch (err) {
      showMessage('Errore nel caricamento delle lingue', true)
    } finally {
      setLoading(false)
    }
  }

  const loadCategories = async () => {
    setLoading(true)
    try {
      const data = await getAdminCategories()
      setCategories(data)
    } catch (err) {
      showMessage('Errore nel caricamento delle categorie', true)
    } finally {
      setLoading(false)
    }
  }

  const loadTopics = async () => {
    setLoading(true)
    try {
      const data = await getAdminTopics()
      setTopics(data)
    } catch (err) {
      showMessage('Errore nel caricamento dei topics', true)
    } finally {
      setLoading(false)
    }
  }

  // User CRUD
  const handleUserSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingUser) {
        await updateAdminUser(editingUser.id, userForm)
        showMessage('Utente aggiornato con successo')
      } else {
        await createAdminUser(userForm)
        showMessage('Utente creato con successo')
      }
      loadUsers()
      resetUserForm()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante il salvataggio', true)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('Sei sicuro di voler eliminare questo utente?')) return
    try {
      await deleteAdminUser(userId)
      showMessage('Utente eliminato con successo')
      loadUsers()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante l\'eliminazione', true)
    }
  }

  const handleToggleAdmin = async (userId) => {
    try {
      await toggleAdminStatus(userId)
      showMessage('Stato admin aggiornato')
      loadUsers()
    } catch (err) {
      showMessage('Errore durante l\'aggiornamento', true)
    }
  }

  const editUser = (u) => {
    setEditingUser(u)
    setUserForm({ email: u.email, username: u.username, password: '', is_admin: u.is_admin })
    setShowUserForm(true)
  }

  const resetUserForm = () => {
    setEditingUser(null)
    setUserForm({ email: '', username: '', password: '', is_admin: false })
    setShowUserForm(false)
  }

  // Language CRUD
  const handleLanguageSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingLanguage) {
        await updateAdminLanguage(editingLanguage.id, languageForm)
        showMessage('Lingua aggiornata con successo')
      } else {
        await createAdminLanguage(languageForm)
        showMessage('Lingua creata con successo')
      }
      loadLanguages()
      resetLanguageForm()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante il salvataggio', true)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteLanguage = async (langId) => {
    if (!confirm('Sei sicuro di voler eliminare questa lingua?')) return
    try {
      await deleteAdminLanguage(langId)
      showMessage('Lingua eliminata con successo')
      loadLanguages()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante l\'eliminazione', true)
    }
  }

  const editLanguage = (lang) => {
    setEditingLanguage(lang)
    setLanguageForm({ code: lang.code, name: lang.name, icon: lang.icon, is_active: lang.is_active, order: lang.order })
    setShowLanguageForm(true)
  }

  const resetLanguageForm = () => {
    setEditingLanguage(null)
    setLanguageForm({ code: '', name: '', icon: '🌍', is_active: true, order: 0 })
    setShowLanguageForm(false)
  }

  // Category CRUD
  const handleCategorySubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingCategory) {
        await updateAdminCategory(editingCategory.id, categoryForm)
        showMessage('Categoria aggiornata con successo')
      } else {
        await createAdminCategory(categoryForm)
        showMessage('Categoria creata con successo')
      }
      loadCategories()
      resetCategoryForm()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante il salvataggio', true)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteCategory = async (catId) => {
    if (!confirm('Sei sicuro di voler eliminare questa categoria?')) return
    try {
      await deleteAdminCategory(catId)
      showMessage('Categoria eliminata con successo')
      loadCategories()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante l\'eliminazione', true)
    }
  }

  const editCategory = (cat) => {
    setEditingCategory(cat)
    setCategoryForm({ name: cat.name, description: cat.description || '', icon: cat.icon || '📚', is_active: cat.is_active, order: cat.order })
    setShowCategoryForm(true)
  }

  const resetCategoryForm = () => {
    setEditingCategory(null)
    setCategoryForm({ name: '', description: '', icon: '📚', is_active: true, order: 0 })
    setShowCategoryForm(false)
  }

  // Topic CRUD
  const handleTopicSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingTopic) {
        await updateAdminTopic(editingTopic.id, topicForm)
        showMessage('Topic aggiornato con successo')
      } else {
        await createAdminTopic(topicForm)
        showMessage('Topic creato con successo')
      }
      loadTopics()
      resetTopicForm()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante il salvataggio', true)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteTopic = async (topicId) => {
    if (!confirm('Sei sicuro di voler eliminare questo topic?')) return
    try {
      await deleteAdminTopic(topicId)
      showMessage('Topic eliminato con successo')
      loadTopics()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante l\'eliminazione', true)
    }
  }

  const editTopic = (top) => {
    setEditingTopic(top)
    setTopicForm({ topic: top.topic, description: top.description || '', icon: top.icon || '📖', is_active: top.is_active, order: top.order })
    setShowTopicForm(true)
  }

  const resetTopicForm = () => {
    setEditingTopic(null)
    setTopicForm({ topic: '', description: '', icon: '📖', is_active: true, order: 0 })
    setShowTopicForm(false)
  }

  // Seed database
  const handleSeedDatabase = async () => {
    if (!confirm('Sei sicuro di voler popolare il database con i dati di default?')) return
    setLoading(true)
    try {
      await seedDatabase()
      showMessage('Database popolato con successo!')
      loadStats()
    } catch (err) {
      showMessage(err.response?.data?.detail || 'Errore durante il seed', true)
    } finally {
      setLoading(false)
    }
  }

  if (!user?.is_admin) {
    return <div className="admin-loading">Accesso non autorizzato</div>
  }

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>🔐 Console Admin</h1>
        <p>Gestisci utenti, lingue, categorie e topics</p>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {success && <div className="admin-alert admin-alert-success">{success}</div>}

      <div className="admin-tabs">
        <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
          📊 Dashboard
        </button>
        <button className={activeTab === 'users' ? 'active' : ''} onClick={() => setActiveTab('users')}>
          👥 Utenti
        </button>
        <button className={activeTab === 'languages' ? 'active' : ''} onClick={() => setActiveTab('languages')}>
          🌍 Lingue
        </button>
        <button className={activeTab === 'categories' ? 'active' : ''} onClick={() => setActiveTab('categories')}>
          📚 Categorie
        </button>
        <button className={activeTab === 'topics' ? 'active' : ''} onClick={() => setActiveTab('topics')}>
          📖 Topics
        </button>
      </div>

      <div className="admin-content">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="admin-dashboard">
            <h2>Statistiche Generali</h2>
            {stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">👥</span>
                  <span className="stat-value">{stats.total_users}</span>
                  <span className="stat-label">Utenti Totali</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🔐</span>
                  <span className="stat-value">{stats.admin_users}</span>
                  <span className="stat-label">Admin</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🌍</span>
                  <span className="stat-value">{stats.total_languages}</span>
                  <span className="stat-label">Lingue</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">📚</span>
                  <span className="stat-value">{stats.total_categories}</span>
                  <span className="stat-label">Categorie</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">📖</span>
                  <span className="stat-value">{stats.total_topics}</span>
                  <span className="stat-label">Topics</span>
                </div>
              </div>
            ) : (
              <p>Caricamento statistiche...</p>
            )}
            
            <div className="admin-actions">
              <h3>Azioni Rapide</h3>
              <button onClick={handleSeedDatabase} disabled={loading} className="btn-seed">
                🌱 Popola Database con Dati Default
              </button>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Gestione Utenti</h2>
              <button onClick={() => setShowUserForm(true)} className="btn-add">+ Nuovo Utente</button>
            </div>

            {showUserForm && (
              <div className="admin-modal">
                <div className="modal-content">
                  <h3>{editingUser ? 'Modifica Utente' : 'Nuovo Utente'}</h3>
                  <form onSubmit={handleUserSubmit}>
                    <div className="form-group">
                      <label>Email</label>
                      <input type="email" value={userForm.email} onChange={(e) => setUserForm({...userForm, email: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Username</label>
                      <input type="text" value={userForm.username} onChange={(e) => setUserForm({...userForm, username: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Password {editingUser && '(lascia vuoto per mantenere)'}</label>
                      <input type="password" value={userForm.password} onChange={(e) => setUserForm({...userForm, password: e.target.value})} {...(!editingUser && { required: true })} />
                    </div>
                    <div className="form-group checkbox">
                      <label>
                        <input type="checkbox" checked={userForm.is_admin} onChange={(e) => setUserForm({...userForm, is_admin: e.target.checked})} />
                        Amministratore
                      </label>
                    </div>
                    <div className="modal-actions">
                      <button type="button" onClick={resetUserForm}>Annulla</button>
                      <button type="submit" disabled={loading}>{loading ? 'Salvataggio...' : 'Salva'}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loading ? <p>Caricamento...</p> : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Admin</th>
                    <th>XP</th>
                    <th>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.is_admin ? '✅' : '❌'}</td>
                      <td>{u.xp}</td>
                      <td className="actions">
                        <button onClick={() => editUser(u)} title="Modifica">✏️</button>
                        <button onClick={() => handleToggleAdmin(u.id)} title="Toggle Admin">🔐</button>
                        <button onClick={() => handleDeleteUser(u.id)} title="Elimina" className="btn-danger">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Languages Tab */}
        {activeTab === 'languages' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Gestione Lingue</h2>
              <button onClick={() => setShowLanguageForm(true)} className="btn-add">+ Nuova Lingua</button>
            </div>

            {showLanguageForm && (
              <div className="admin-modal">
                <div className="modal-content">
                  <h3>{editingLanguage ? 'Modifica Lingua' : 'Nuova Lingua'}</h3>
                  <form onSubmit={handleLanguageSubmit}>
                    <div className="form-group">
                      <label>Codice (es. en, it, de)</label>
                      <input type="text" value={languageForm.code} onChange={(e) => setLanguageForm({...languageForm, code: e.target.value})} required maxLength={5} />
                    </div>
                    <div className="form-group">
                      <label>Nome</label>
                      <input type="text" value={languageForm.name} onChange={(e) => setLanguageForm({...languageForm, name: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Icona (emoji)</label>
                      <input type="text" value={languageForm.icon} onChange={(e) => setLanguageForm({...languageForm, icon: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Ordine</label>
                      <input type="number" value={languageForm.order} onChange={(e) => setLanguageForm({...languageForm, order: parseInt(e.target.value)})} />
                    </div>
                    <div className="form-group checkbox">
                      <label>
                        <input type="checkbox" checked={languageForm.is_active} onChange={(e) => setLanguageForm({...languageForm, is_active: e.target.checked})} />
                        Attiva
                      </label>
                    </div>
                    <div className="modal-actions">
                      <button type="button" onClick={resetLanguageForm}>Annulla</button>
                      <button type="submit" disabled={loading}>{loading ? 'Salvataggio...' : 'Salva'}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loading ? <p>Caricamento...</p> : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Icona</th>
                    <th>Codice</th>
                    <th>Nome</th>
                    <th>Ordine</th>
                    <th>Attiva</th>
                    <th>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {languages.map(lang => (
                    <tr key={lang.id}>
                      <td>{lang.icon}</td>
                      <td>{lang.code}</td>
                      <td>{lang.name}</td>
                      <td>{lang.order}</td>
                      <td>{lang.is_active ? '✅' : '❌'}</td>
                      <td className="actions">
                        <button onClick={() => editLanguage(lang)} title="Modifica">✏️</button>
                        <button onClick={() => handleDeleteLanguage(lang.id)} title="Elimina" className="btn-danger">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Gestione Categorie Lezioni</h2>
              <button onClick={() => setShowCategoryForm(true)} className="btn-add">+ Nuova Categoria</button>
            </div>

            {showCategoryForm && (
              <div className="admin-modal">
                <div className="modal-content">
                  <h3>{editingCategory ? 'Modifica Categoria' : 'Nuova Categoria'}</h3>
                  <form onSubmit={handleCategorySubmit}>
                    <div className="form-group">
                      <label>Nome</label>
                      <input type="text" value={categoryForm.name} onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Descrizione</label>
                      <textarea value={categoryForm.description} onChange={(e) => setCategoryForm({...categoryForm, description: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Icona (emoji)</label>
                      <input type="text" value={categoryForm.icon} onChange={(e) => setCategoryForm({...categoryForm, icon: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Ordine</label>
                      <input type="number" value={categoryForm.order} onChange={(e) => setCategoryForm({...categoryForm, order: parseInt(e.target.value)})} />
                    </div>
                    <div className="form-group checkbox">
                      <label>
                        <input type="checkbox" checked={categoryForm.is_active} onChange={(e) => setCategoryForm({...categoryForm, is_active: e.target.checked})} />
                        Attiva
                      </label>
                    </div>
                    <div className="modal-actions">
                      <button type="button" onClick={resetCategoryForm}>Annulla</button>
                      <button type="submit" disabled={loading}>{loading ? 'Salvataggio...' : 'Salva'}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loading ? <p>Caricamento...</p> : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Icona</th>
                    <th>Nome</th>
                    <th>Ordine</th>
                    <th>Attiva</th>
                    <th>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map(cat => (
                    <tr key={cat.id}>
                      <td>{cat.icon}</td>
                      <td>{cat.name}</td>
                      <td>{cat.order}</td>
                      <td>{cat.is_active ? '✅' : '❌'}</td>
                      <td className="actions">
                        <button onClick={() => editCategory(cat)} title="Modifica">✏️</button>
                        <button onClick={() => handleDeleteCategory(cat.id)} title="Elimina" className="btn-danger">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Topics Tab */}
        {activeTab === 'topics' && (
          <div className="admin-section">
            <div className="section-header">
              <h2>Gestione Topics Teoria</h2>
              <button onClick={() => setShowTopicForm(true)} className="btn-add">+ Nuovo Topic</button>
            </div>

            {showTopicForm && (
              <div className="admin-modal">
                <div className="modal-content">
                  <h3>{editingTopic ? 'Modifica Topic' : 'Nuovo Topic'}</h3>
                  <form onSubmit={handleTopicSubmit}>
                    <div className="form-group">
                      <label>Nome Topic</label>
                      <input type="text" value={topicForm.topic} onChange={(e) => setTopicForm({...topicForm, topic: e.target.value})} required />
                    </div>
                    <div className="form-group">
                      <label>Descrizione</label>
                      <textarea value={topicForm.description} onChange={(e) => setTopicForm({...topicForm, description: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Icona (emoji)</label>
                      <input type="text" value={topicForm.icon} onChange={(e) => setTopicForm({...topicForm, icon: e.target.value})} />
                    </div>
                    <div className="form-group">
                      <label>Ordine</label>
                      <input type="number" value={topicForm.order} onChange={(e) => setTopicForm({...topicForm, order: parseInt(e.target.value)})} />
                    </div>
                    <div className="form-group checkbox">
                      <label>
                        <input type="checkbox" checked={topicForm.is_active} onChange={(e) => setTopicForm({...topicForm, is_active: e.target.checked})} />
                        Attivo
                      </label>
                    </div>
                    <div className="modal-actions">
                      <button type="button" onClick={resetTopicForm}>Annulla</button>
                      <button type="submit" disabled={loading}>{loading ? 'Salvataggio...' : 'Salva'}</button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {loading ? <p>Caricamento...</p> : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Icona</th>
                    <th>Topic</th>
                    <th>Ordine</th>
                    <th>Attivo</th>
                    <th>Azioni</th>
                  </tr>
                </thead>
                <tbody>
                  {topics.map(top => (
                    <tr key={top.id}>
                      <td>{top.icon}</td>
                      <td>{top.topic}</td>
                      <td>{top.order}</td>
                      <td>{top.is_active ? '✅' : '❌'}</td>
                      <td className="actions">
                        <button onClick={() => editTopic(top)} title="Modifica">✏️</button>
                        <button onClick={() => handleDeleteTopic(top.id)} title="Elimina" className="btn-danger">🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
