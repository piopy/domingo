/**
 * Traduzioni dell'interfaccia utente
 * La chiave di primo livello è il codice lingua (es: 'it', 'en', 'es')
 */
const translations = {
  it: {
    // Common
    common: {
      loading: 'Caricamento...',
      error: 'Errore',
      save: 'Salva',
      cancel: 'Annulla',
      continue: 'Continua',
      back: 'Indietro',
      level: 'Livello',
      days: 'giorni',
      you: 'Tu',
    },
    
    // Navbar
    navbar: {
      learn: 'Impara',
      theory: 'Teoria',
      practice: 'Pratica',
      chat: 'Chat',
      leaderboard: 'Classifica',
      profile: 'Profilo',
      logout: 'Esci',
      admin: 'Admin',
      lv: 'Liv.',
    },
    
    // Login
    login: {
      title: 'Domingo',
      subtitle: 'Impara le lingue giocando',
      email: 'Email',
      emailPlaceholder: 'La tua email',
      password: 'Password',
      passwordPlaceholder: 'La tua password',
      submit: 'Accedi',
      submitting: 'Accesso...',
      noAccount: 'Non hai un account?',
      register: 'Registrati',
      error: 'Errore durante il login',
    },
    
    // Register
    register: {
      title: 'Domingo',
      subtitle: 'Inizia la tua avventura linguistica',
      email: 'Email',
      emailPlaceholder: 'La tua email',
      username: 'Username',
      usernamePlaceholder: 'Scegli un username',
      password: 'Password',
      passwordPlaceholder: 'Crea una password',
      confirmPassword: 'Conferma Password',
      confirmPasswordPlaceholder: 'Ripeti la password',
      adminCode: '🔐 Codice Admin',
      adminCodePlaceholder: 'Inserisci il codice admin',
      submit: 'Registrati',
      submitting: 'Registrazione...',
      hasAccount: 'Hai già un account?',
      login: 'Accedi',
      error: 'Errore durante la registrazione',
      passwordMismatch: 'Le password non coincidono',
      passwordTooShort: 'La password deve essere almeno 6 caratteri',
      hideAdvanced: 'Nascondi opzioni avanzate',
    },
    
    // Language Select
    languageSelect: {
      whatIsYourLanguage: 'Qual è la tua lingua?',
      whatToLearn: 'Quale vuoi imparare?',
      selectNative: 'Seleziona la tua lingua madre',
      youSpeak: 'Ottimo! Parli {language}. Quale lingua vuoi imparare?',
      changeNative: '← Cambia lingua madre',
      errorLoading: 'Errore nel caricamento delle lingue',
      errorDifferent: 'Seleziona una lingua diversa da quella madre',
      errorSaving: 'Errore nel salvataggio',
    },
    
    // Dashboard
    dashboard: {
      hello: 'Ciao, {username}! 👋',
      learning: 'Stai imparando',
      from: 'da',
      level: 'Livello',
      newCategories: '🆕 Nuove Categorie Disponibili',
      clickToGenerate: 'Clicca su una categoria per generare le lezioni',
      generating: 'Generazione in corso...',
      creatingLessons: 'Stiamo creando le lezioni per {category}',
      add: '+ Aggiungi',
      clickToUnlock: 'Clicca per sbloccare questa categoria',
      levelsAvailable: '3 livelli disponibili',
      score: 'Punteggio',
      errorLoading: 'Errore nel caricamento delle lezioni',
      errorGenerating: 'Errore nella generazione delle lezioni',
    },
    
    // Profile
    profile: {
      learning: 'Imparo',
      from: 'da',
      totalXP: 'XP Totali',
      currentStreak: 'Streak Attuale 🔥',
      level: 'Livello',
      accuracy: 'Precisione',
      detailedStats: '📊 Statistiche Dettagliate',
      lessonsCompleted: 'Lezioni Completate',
      exercisesDone: 'Esercizi Fatti',
      streakRecord: 'Streak Record',
      changeLanguages: '🌍 Cambia Lingue',
      changeLanguageBtn: 'Cambia combinazione lingue',
      nativeLanguage: 'Lingua Madre',
      targetLanguage: 'Lingua da Imparare',
      logout: 'Esci dall\'Account',
    },
    
    // Leaderboard
    leaderboard: {
      title: '🏆 Classifica',
      subtitle: 'I migliori studenti di Domingo',
      noUsers: 'Nessun utente in classifica ancora. Inizia a studiare per essere il primo!',
    },
    
    // Practice
    practice: {
      title: '🏋️ Pratica Libera',
      subtitle: 'Scegli un tipo di esercizio per allenarti',
      backToSelection: '← Torna alla selezione',
      errorLoading: 'Errore nel caricamento',
      errorGenerating: 'Errore nella generazione dell\'esercizio',
      errorSubmitting: 'Errore nell\'invio della risposta',
      errorLoadingNext: 'Errore nel caricamento del prossimo esercizio',
    },
    
    // Lesson
    lesson: {
      completed: 'Lezione Completata!',
      xpEarned: 'XP Guadagnati',
      score: 'Punteggio',
      correctAnswers: 'Risposte Corrette',
      backToLessons: 'Torna alle Lezioni',
      errorLoading: 'Errore nel caricamento della lezione',
      errorSubmitting: 'Errore nell\'invio della risposta',
    },
    
    // Exercise Types
    exerciseTypes: {
      translation: '📝 Traduzione',
      translation_reverse: '🔄 Traduzione Inversa',
      fill_blank: '✏️ Completa la Frase',
      multiple_choice: '🔘 Scelta Multipla',
      matching: '🔗 Abbinamento',
      comprehension: '📖 Comprensione del Testo',
      sentence_order: '🔀 Riordina la Frase',
    },
    
    // Exercise Component
    exercise: {
      placeholder: 'Scrivi la tua risposta...',
      hint: '💡 Suggerimento',
      clickWords: 'Clicca le parole per formare la frase...',
      verify: 'Verifica',
      verifying: 'Verificando...',
      correct: '🎉 Corretto!',
      incorrect: '😔 Non corretto',
    },
    chat: {
      inputPlaceholder: 'Scrivi un messaggio...',
      send: 'Invia',
      thinking: 'Sta scrivendo...',
      newConversation: '+ Nuova',
      noConversations: 'Nessuna conversazione',
      startChat: 'Inizia una chat con il tuo professore!',
      messages: 'messaggi',
      confirmDelete: 'Eliminare questa conversazione?',
      teacherTitle: 'Professore di {language}',
      teacherSubtitle: 'Pratica la conversazione!',
      welcomeTitle: 'Ciao! Sono il tuo professore.',
      welcomeSubtitle: 'Scrivi qualcosa per iniziare a praticare {language}!',
      selectConversation: 'Seleziona una conversazione',
      orStartNew: 'Oppure inizia una nuova chat con il tuo professore',
      errorLoadingConversations: 'Errore nel caricamento delle conversazioni',
      errorCreatingConversation: 'Errore nella creazione della conversazione',
      errorLoadingMessages: 'Errore nel caricamento dei messaggi',
      errorDeletingConversation: "Errore nell'eliminazione",
      errorSendingMessage: "Errore nell'invio del messaggio",
    },
    categories: {
      'Basi': 'Basi',
      'Saluti': 'Saluti',
      'Famiglia': 'Famiglia',
      'Viaggi': 'Viaggi',
      'Cibo': 'Cibo',
      'Lavoro': 'Lavoro',
      'Tempo libero': 'Tempo libero',
      'Sport': 'Sport',
      'Arte': 'Arte',
      'Scienza': 'Scienza'
    }
  },
  
  en: {
    // Common
    common: {
      loading: 'Loading...',
      error: 'Error',
      save: 'Save',
      cancel: 'Cancel',
      continue: 'Continue',
      back: 'Back',
      level: 'Level',
      days: 'days',
      you: 'You',
    },
    
    // Navbar
    navbar: {
      learn: 'Learn',
      theory: 'Theory',
      practice: 'Practice',
      chat: 'Chat',
      leaderboard: 'Leaderboard',
      profile: 'Profile',
      logout: 'Logout',
      admin: 'Admin',
      lv: 'Lv.',
    },
    
    // Login
    login: {
      title: 'Domingo',
      subtitle: 'Learn languages by playing',
      email: 'Email',
      emailPlaceholder: 'Your email',
      password: 'Password',
      passwordPlaceholder: 'Your password',
      submit: 'Login',
      submitting: 'Logging in...',
      noAccount: "Don't have an account?",
      register: 'Sign up',
      error: 'Error during login',
    },
    
    // Register
    register: {
      title: 'Domingo',
      subtitle: 'Start your language adventure',
      email: 'Email',
      emailPlaceholder: 'Your email',
      username: 'Username',
      usernamePlaceholder: 'Choose a username',
      password: 'Password',
      passwordPlaceholder: 'Create a password',
      confirmPassword: 'Confirm Password',
      confirmPasswordPlaceholder: 'Repeat your password',
      adminCode: '🔐 Admin Code',
      adminCodePlaceholder: 'Enter admin code',
      submit: 'Sign up',
      submitting: 'Signing up...',
      hasAccount: 'Already have an account?',
      login: 'Login',
      error: 'Error during registration',
      passwordMismatch: 'Passwords do not match',
      passwordTooShort: 'Password must be at least 6 characters',
      hideAdvanced: 'Hide advanced options',
    },
    
    // Language Select
    languageSelect: {
      whatIsYourLanguage: 'What is your language?',
      whatToLearn: 'Which do you want to learn?',
      selectNative: 'Select your native language',
      youSpeak: 'Great! You speak {language}. Which language do you want to learn?',
      changeNative: '← Change native language',
      errorLoading: 'Error loading languages',
      errorDifferent: 'Select a different language from your native one',
      errorSaving: 'Error saving',
    },
    
    // Dashboard
    dashboard: {
      hello: 'Hello, {username}! 👋',
      learning: 'You are learning',
      from: 'from',
      level: 'Level',
      newCategories: '🆕 New Categories Available',
      clickToGenerate: 'Click on a category to generate lessons',
      generating: 'Generating...',
      creatingLessons: 'We are creating lessons for {category}',
      add: '+ Add',
      clickToUnlock: 'Click to unlock this category',
      levelsAvailable: '3 levels available',
      score: 'Score',
      errorLoading: 'Error loading lessons',
      errorGenerating: 'Error generating lessons',
    },
    
    // Profile
    profile: {
      learning: "I'm learning",
      from: 'from',
      totalXP: 'Total XP',
      currentStreak: 'Current Streak 🔥',
      level: 'Level',
      accuracy: 'Accuracy',
      detailedStats: '📊 Detailed Statistics',
      lessonsCompleted: 'Lessons Completed',
      exercisesDone: 'Exercises Done',
      streakRecord: 'Streak Record',
      changeLanguages: '🌍 Change Languages',
      changeLanguageBtn: 'Change language combination',
      nativeLanguage: 'Native Language',
      targetLanguage: 'Language to Learn',
      logout: 'Logout',
    },
    
    // Leaderboard
    leaderboard: {
      title: '🏆 Leaderboard',
      subtitle: 'The best Domingo students',
      noUsers: 'No users on the leaderboard yet. Start studying to be the first!',
    },
    
    // Practice
    practice: {
      title: '🏋️ Free Practice',
      subtitle: 'Choose an exercise type to practice',
      backToSelection: '← Back to selection',
      errorLoading: 'Loading error',
      errorGenerating: 'Error generating exercise',
      errorSubmitting: 'Error submitting answer',
      errorLoadingNext: 'Error loading next exercise',
    },
    
    // Lesson
    lesson: {
      completed: 'Lesson Completed!',
      xpEarned: 'XP Earned',
      score: 'Score',
      correctAnswers: 'Correct Answers',
      backToLessons: 'Back to Lessons',
      errorLoading: 'Error loading lesson',
      errorSubmitting: 'Error submitting answer',
    },
    
    // Exercise Types
    exerciseTypes: {
      translation: '📝 Translation',
      translation_reverse: '🔄 Reverse Translation',
      fill_blank: '✏️ Fill in the Blank',
      multiple_choice: '🔘 Multiple Choice',
      matching: '🔗 Matching',
      comprehension: '📖 Reading Comprehension',
      sentence_order: '🔀 Reorder Sentence',
    },
    
    // Exercise Component
    exercise: {
      placeholder: 'Write your answer...',
      hint: '💡 Hint',
      clickWords: 'Click the words to form the sentence...',
      verify: 'Check',
      verifying: 'Checking...',
      correct: '🎉 Correct!',
      incorrect: '😔 Incorrect',
    },
    chat: {
      inputPlaceholder: 'Type a message...',
      send: 'Send',
      thinking: 'Typing...',
      newConversation: '+ New',
      noConversations: 'No conversations',
      startChat: 'Start a chat with your teacher!',
      messages: 'messages',
      confirmDelete: 'Delete this conversation?',
      teacherTitle: '{language} Teacher',
      teacherSubtitle: 'Practice your conversation!',
      welcomeTitle: 'Hi! I am your teacher.',
      welcomeSubtitle: 'Write something to start practicing {language}!',
      selectConversation: 'Select a conversation',
      orStartNew: 'Or start a new chat with your teacher',
      errorLoadingConversations: 'Error loading conversations',
      errorCreatingConversation: 'Error creating conversation',
      errorLoadingMessages: 'Error loading messages',
      errorDeletingConversation: 'Error deleting conversation',
      errorSendingMessage: 'Error sending message',
    },
    categories: {
      'Basi': 'Basics',
      'Saluti': 'Greetings',
      'Famiglia': 'Family',
      'Viaggi': 'Travel',
      'Cibo': 'Food',
      'Lavoro': 'Work',
      'Tempo libero': 'Free Time',
      'Sport': 'Sport',
      'Arte': 'Art',
      'Scienza': 'Science'
    }
  },
  
  es: {
    // Common
    common: {
      loading: 'Cargando...',
      error: 'Error',
      save: 'Guardar',
      cancel: 'Cancelar',
      continue: 'Continuar',
      back: 'Atrás',
      level: 'Nivel',
      days: 'días',
      you: 'Tú',
    },
    
    // Navbar
    navbar: {
      learn: 'Aprender',
      theory: 'Teoría',
      practice: 'Práctica',
      chat: 'Chat',
      leaderboard: 'Clasificación',
      profile: 'Perfil',
      logout: 'Salir',
      admin: 'Admin',
      lv: 'Niv.',
    },
    
    // Login
    login: {
      title: 'Domingo',
      subtitle: 'Aprende idiomas jugando',
      email: 'Email',
      emailPlaceholder: 'Tu email',
      password: 'Contraseña',
      passwordPlaceholder: 'Tu contraseña',
      submit: 'Iniciar sesión',
      submitting: 'Iniciando...',
      noAccount: '¿No tienes una cuenta?',
      register: 'Regístrate',
      error: 'Error al iniciar sesión',
    },
    
    // Register
    register: {
      title: 'Domingo',
      subtitle: 'Comienza tu aventura lingüística',
      email: 'Email',
      emailPlaceholder: 'Tu email',
      username: 'Usuario',
      usernamePlaceholder: 'Elige un nombre de usuario',
      password: 'Contraseña',
      passwordPlaceholder: 'Crea una contraseña',
      confirmPassword: 'Confirmar Contraseña',
      confirmPasswordPlaceholder: 'Repite la contraseña',
      adminCode: '🔐 Código Admin',
      adminCodePlaceholder: 'Introduce el código admin',
      submit: 'Regístrate',
      submitting: 'Registrando...',
      hasAccount: '¿Ya tienes una cuenta?',
      login: 'Iniciar sesión',
      error: 'Error durante el registro',
      passwordMismatch: 'Las contraseñas no coinciden',
      passwordTooShort: 'La contraseña debe tener al menos 6 caracteres',
      hideAdvanced: 'Ocultar opciones avanzadas',
    },
    
    // Language Select
    languageSelect: {
      whatIsYourLanguage: '¿Cuál es tu idioma?',
      whatToLearn: '¿Cuál quieres aprender?',
      selectNative: 'Selecciona tu idioma nativo',
      youSpeak: '¡Genial! Hablas {language}. ¿Qué idioma quieres aprender?',
      changeNative: '← Cambiar idioma nativo',
      errorLoading: 'Error al cargar los idiomas',
      errorDifferent: 'Selecciona un idioma diferente al nativo',
      errorSaving: 'Error al guardar',
    },
    
    // Dashboard
    dashboard: {
      hello: '¡Hola, {username}! 👋',
      learning: 'Estás aprendiendo',
      from: 'desde',
      level: 'Nivel',
      newCategories: '🆕 Nuevas Categorías Disponibles',
      clickToGenerate: 'Haz clic en una categoría para generar las lecciones',
      generating: 'Generando...',
      creatingLessons: 'Estamos creando las lecciones para {category}',
      add: '+ Añadir',
      clickToUnlock: 'Haz clic para desbloquear esta categoría',
      levelsAvailable: '3 niveles disponibles',
      score: 'Puntuación',
      errorLoading: 'Error al cargar las lecciones',
      errorGenerating: 'Error al generar las lecciones',
    },
    
    // Profile
    profile: {
      learning: 'Estoy aprendiendo',
      from: 'desde',
      totalXP: 'XP Total',
      currentStreak: 'Racha Actual 🔥',
      level: 'Nivel',
      accuracy: 'Precisión',
      detailedStats: '📊 Estadísticas Detalladas',
      lessonsCompleted: 'Lecciones Completadas',
      exercisesDone: 'Ejercicios Realizados',
      streakRecord: 'Récord de Racha',
      changeLanguages: '🌍 Cambiar Idiomas',
      changeLanguageBtn: 'Cambiar combinación de idiomas',
      nativeLanguage: 'Idioma Nativo',
      targetLanguage: 'Idioma a Aprender',
      logout: 'Cerrar Sesión',
    },
    
    // Leaderboard
    leaderboard: {
      title: '🏆 Clasificación',
      subtitle: 'Los mejores estudiantes de Domingo',
      noUsers: 'Aún no hay usuarios en la clasificación. ¡Empieza a estudiar para ser el primero!',
    },
    
    // Practice
    practice: {
      title: '🏋️ Práctica Libre',
      subtitle: 'Elige un tipo de ejercicio para practicar',
      backToSelection: '← Volver a la selección',
      errorLoading: 'Error al cargar',
      errorGenerating: 'Error al generar el ejercicio',
      errorSubmitting: 'Error al enviar la respuesta',
      errorLoadingNext: 'Error al cargar el siguiente ejercicio',
    },
    
    // Lesson
    lesson: {
      completed: '¡Lección Completada!',
      xpEarned: 'XP Ganados',
      score: 'Puntuación',
      correctAnswers: 'Respuestas Correctas',
      backToLessons: 'Volver a las Lecciones',
      errorLoading: 'Error al cargar la lección',
      errorSubmitting: 'Error al enviar la respuesta',
    },
    
    // Exercise Types
    exerciseTypes: {
      translation: '📝 Traducción',
      translation_reverse: '🔄 Traducción Inversa',
      fill_blank: '✏️ Completa la Frase',
      multiple_choice: '🔘 Opción Múltiple',
      matching: '🔗 Emparejamiento',
      comprehension: '📖 Comprensión Lectora',
      sentence_order: '🔀 Ordenar Frase',
    },
    
    // Exercise Component
    exercise: {
      placeholder: 'Escribe tu respuesta...',
      hint: '💡 Pista',
      clickWords: 'Haz clic en las palabras para formar la frase...',
      verify: 'Verificar',
      verifying: 'Verificando...',
      correct: '🎉 ¡Correcto!',
      incorrect: '😔 Incorrecto',
    },
    chat: {
      inputPlaceholder: 'Escribe un mensaje...',
      send: 'Enviar',
      thinking: 'Escribiendo...',
      newConversation: '+ Nueva',
      noConversations: 'Sin conversaciones',
      startChat: '¡Empieza un chat con tu profesor!',
      messages: 'mensajes',
      confirmDelete: '¿Eliminar esta conversación?',
      teacherTitle: 'Profesor de {language}',
      teacherSubtitle: '¡Practica la conversación!',
      welcomeTitle: '¡Hola! Soy tu profesor.',
      welcomeSubtitle: '¡Escribe algo para empezar a practicar {language}!',
      selectConversation: 'Selecciona una conversación',
      orStartNew: 'O empieza un nuevo chat con tu profesor',
      errorLoadingConversations: 'Error al cargar las conversaciones',
      errorCreatingConversation: 'Error al crear la conversación',
      errorLoadingMessages: 'Error al cargar los mensajes',
      errorDeletingConversation: 'Error al eliminar',
      errorSendingMessage: 'Error al enviar el mensaje',
    },
    categories: {
      'Basi': 'Conceptos Básicos',
      'Saluti': 'Saludos',
      'Famiglia': 'Familia',
      'Viaggi': 'Viajes',
      'Cibo': 'Comida',
      'Lavoro': 'Trabajo',
      'Tempo libero': 'Tiempo Libre',
      'Sport': 'Deporte',
      'Arte': 'Arte',
      'Scienza': 'Ciencia'
    }
  },
  
  fr: {
    // Common
    common: {
      loading: 'Chargement...',
      error: 'Erreur',
      save: 'Enregistrer',
      cancel: 'Annuler',
      continue: 'Continuer',
      back: 'Retour',
      level: 'Niveau',
      days: 'jours',
      you: 'Toi',
    },
    
    // Navbar
    navbar: {
      learn: 'Apprendre',
      theory: 'Théorie',
      practice: 'Pratique',
      chat: 'Chat',
      leaderboard: 'Classement',
      profile: 'Profil',
      logout: 'Déconnexion',
      admin: 'Admin',
      lv: 'Niv.',
    },
    
    // Login
    login: {
      title: 'Domingo',
      subtitle: 'Apprends les langues en jouant',
      email: 'Email',
      emailPlaceholder: 'Ton email',
      password: 'Mot de passe',
      passwordPlaceholder: 'Ton mot de passe',
      submit: 'Connexion',
      submitting: 'Connexion...',
      noAccount: "Tu n'as pas de compte ?",
      register: 'Inscris-toi',
      error: 'Erreur lors de la connexion',
    },
    
    // Register
    register: {
      title: 'Domingo',
      subtitle: 'Commence ton aventure linguistique',
      email: 'Email',
      emailPlaceholder: 'Ton email',
      username: "Nom d'utilisateur",
      usernamePlaceholder: "Choisis un nom d'utilisateur",
      password: 'Mot de passe',
      passwordPlaceholder: 'Crée un mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      confirmPasswordPlaceholder: 'Répète le mot de passe',
      adminCode: '🔐 Code Admin',
      adminCodePlaceholder: 'Entre le code admin',
      submit: "S'inscrire",
      submitting: 'Inscription...',
      hasAccount: 'Tu as déjà un compte ?',
      login: 'Connexion',
      error: "Erreur lors de l'inscription",
      passwordMismatch: 'Les mots de passe ne correspondent pas',
      passwordTooShort: 'Le mot de passe doit contenir au moins 6 caractères',
      hideAdvanced: 'Masquer les options avancées',
    },
    
    // Language Select
    languageSelect: {
      whatIsYourLanguage: 'Quelle est ta langue ?',
      whatToLearn: 'Laquelle veux-tu apprendre ?',
      selectNative: 'Sélectionne ta langue maternelle',
      youSpeak: 'Super ! Tu parles {language}. Quelle langue veux-tu apprendre ?',
      changeNative: '← Changer de langue maternelle',
      errorLoading: 'Erreur lors du chargement des langues',
      errorDifferent: 'Sélectionne une langue différente de ta langue maternelle',
      errorSaving: 'Erreur lors de la sauvegarde',
    },
    
    // Dashboard
    dashboard: {
      hello: 'Salut, {username} ! 👋',
      learning: 'Tu apprends',
      from: 'depuis',
      level: 'Niveau',
      newCategories: '🆕 Nouvelles Catégories Disponibles',
      clickToGenerate: 'Clique sur une catégorie pour générer les leçons',
      generating: 'Génération en cours...',
      creatingLessons: 'Nous créons les leçons pour {category}',
      add: '+ Ajouter',
      clickToUnlock: 'Clique pour débloquer cette catégorie',
      levelsAvailable: '3 niveaux disponibles',
      score: 'Score',
      errorLoading: 'Erreur lors du chargement des leçons',
      errorGenerating: 'Erreur lors de la génération des leçons',
    },
    
    // Profile
    profile: {
      learning: "J'apprends",
      from: 'depuis',
      totalXP: 'XP Total',
      currentStreak: 'Série Actuelle 🔥',
      level: 'Niveau',
      accuracy: 'Précision',
      detailedStats: '📊 Statistiques Détaillées',
      lessonsCompleted: 'Leçons Terminées',
      exercisesDone: 'Exercices Faits',
      streakRecord: 'Record de Série',
      changeLanguages: '🌍 Changer de Langues',
      changeLanguageBtn: 'Changer la combinaison de langues',
      nativeLanguage: 'Langue Maternelle',
      targetLanguage: 'Langue à Apprendre',
      logout: 'Déconnexion',
    },
    
    // Leaderboard
    leaderboard: {
      title: '🏆 Classement',
      subtitle: 'Les meilleurs étudiants de Domingo',
      noUsers: "Aucun utilisateur au classement pour l'instant. Commence à étudier pour être le premier !",
    },
    
    // Practice
    practice: {
      title: '🏋️ Pratique Libre',
      subtitle: "Choisis un type d'exercice pour t'entraîner",
      backToSelection: '← Retour à la sélection',
      errorLoading: 'Erreur de chargement',
      errorGenerating: "Erreur lors de la génération de l'exercice",
      errorSubmitting: "Erreur lors de l'envoi de la réponse",
      errorLoadingNext: "Erreur lors du chargement de l'exercice suivant",
    },
    
    // Lesson
    lesson: {
      completed: 'Leçon Terminée !',
      xpEarned: 'XP Gagnés',
      score: 'Score',
      correctAnswers: 'Réponses Correctes',
      backToLessons: 'Retour aux Leçons',
      errorLoading: 'Erreur lors du chargement de la leçon',
      errorSubmitting: "Erreur lors de l'envoi de la réponse",
    },
    
    // Exercise Types
    exerciseTypes: {
      translation: '📝 Traduction',
      translation_reverse: '🔄 Traduction Inverse',
      fill_blank: '✏️ Complète la Phrase',
      multiple_choice: '🔘 Choix Multiple',
      matching: '🔗 Association',
      comprehension: '📖 Compréhension de Texte',
      sentence_order: '🔀 Réordonne la Phrase',
    },
    
    // Exercise Component
    exercise: {
      placeholder: 'Écris ta réponse...',
      hint: '💡 Indice',
      clickWords: 'Clique sur les mots pour former la phrase...',
      verify: 'Vérifier',
      verifying: 'Vérification...',
      correct: '🎉 Correct !',
      incorrect: '😔 Incorrect',
    },
    chat: {
      inputPlaceholder: 'Écrivez un message...',
      send: 'Envoyer',
      thinking: "En train d'écrire...",
      newConversation: '+ Nouveau',
      noConversations: 'Aucune conversation',
      startChat: 'Commence un chat avec ton professeur !',
      messages: 'messages',
      confirmDelete: 'Supprimer cette conversation ?',
      teacherTitle: 'Professeur de {language}',
      teacherSubtitle: 'Pratique la conversation !',
      welcomeTitle: 'Salut ! Je suis ton professeur.',
      welcomeSubtitle: 'Écris quelque chose pour commencer à pratiquer {language} !',
      selectConversation: 'Sélectionne une conversation',
      orStartNew: 'Ou commence un nouveau chat avec ton professeur',
      errorLoadingConversations: 'Erreur lors du chargement des conversations',
      errorCreatingConversation: 'Erreur lors de la création de la conversation',
      errorLoadingMessages: 'Erreur lors du chargement des messages',
      errorDeletingConversation: 'Erreur lors de la suppression',
      errorSendingMessage: "Erreur lors de l'envoi du message",
    },
    categories: {
      'Basi': 'Bases',
      'Saluti': 'Salutations',
      'Famiglia': 'Famille',
      'Viaggi': 'Voyages',
      'Cibo': 'Nourriture',
      'Lavoro': 'Travail',
      'Tempo libero': 'Temps Libre',
      'Sport': 'Sport',
      'Arte': 'Art',
      'Scienza': 'Science'
    }
  },
  
  de: {
    // Common
    common: {
      loading: 'Laden...',
      error: 'Fehler',
      save: 'Speichern',
      cancel: 'Abbrechen',
      continue: 'Weiter',
      back: 'Zurück',
      level: 'Level',
      days: 'Tage',
      you: 'Du',
    },
    
    // Navbar
    navbar: {
      learn: 'Lernen',
      theory: 'Theorie',
      practice: 'Übung',
      chat: 'Chat',
      leaderboard: 'Rangliste',
      profile: 'Profil',
      logout: 'Abmelden',
      admin: 'Admin',
      lv: 'Lv.',
    },
    
    // Login
    login: {
      title: 'Domingo',
      subtitle: 'Lerne Sprachen spielend',
      email: 'E-Mail',
      emailPlaceholder: 'Deine E-Mail',
      password: 'Passwort',
      passwordPlaceholder: 'Dein Passwort',
      submit: 'Anmelden',
      submitting: 'Anmelden...',
      noAccount: 'Kein Konto?',
      register: 'Registrieren',
      error: 'Fehler beim Anmelden',
    },
    
    // Register
    register: {
      title: 'Domingo',
      subtitle: 'Starte dein Sprachabenteuer',
      email: 'E-Mail',
      emailPlaceholder: 'Deine E-Mail',
      username: 'Benutzername',
      usernamePlaceholder: 'Wähle einen Benutzernamen',
      password: 'Passwort',
      passwordPlaceholder: 'Erstelle ein Passwort',
      confirmPassword: 'Passwort bestätigen',
      confirmPasswordPlaceholder: 'Passwort wiederholen',
      adminCode: '🔐 Admin-Code',
      adminCodePlaceholder: 'Admin-Code eingeben',
      submit: 'Registrieren',
      submitting: 'Registrieren...',
      hasAccount: 'Schon ein Konto?',
      login: 'Anmelden',
      error: 'Fehler bei der Registrierung',
      passwordMismatch: 'Passwörter stimmen nicht überein',
      passwordTooShort: 'Passwort muss mindestens 6 Zeichen haben',
      hideAdvanced: 'Erweiterte Optionen ausblenden',
    },
    
    // Language Select
    languageSelect: {
      whatIsYourLanguage: 'Was ist deine Sprache?',
      whatToLearn: 'Welche möchtest du lernen?',
      selectNative: 'Wähle deine Muttersprache',
      youSpeak: 'Super! Du sprichst {language}. Welche Sprache möchtest du lernen?',
      changeNative: '← Muttersprache ändern',
      errorLoading: 'Fehler beim Laden der Sprachen',
      errorDifferent: 'Wähle eine andere Sprache als deine Muttersprache',
      errorSaving: 'Fehler beim Speichern',
    },
    
    // Dashboard
    dashboard: {
      hello: 'Hallo, {username}! 👋',
      learning: 'Du lernst',
      from: 'von',
      level: 'Level',
      newCategories: '🆕 Neue Kategorien Verfügbar',
      clickToGenerate: 'Klicke auf eine Kategorie, um Lektionen zu generieren',
      generating: 'Wird generiert...',
      creatingLessons: 'Wir erstellen die Lektionen für {category}',
      add: '+ Hinzufügen',
      clickToUnlock: 'Klicke, um diese Kategorie freizuschalten',
      levelsAvailable: '3 Level verfügbar',
      score: 'Punktzahl',
      errorLoading: 'Fehler beim Laden der Lektionen',
      errorGenerating: 'Fehler beim Generieren der Lektionen',
    },
    
    // Profile
    profile: {
      learning: 'Ich lerne',
      from: 'von',
      totalXP: 'Gesamt-XP',
      currentStreak: 'Aktuelle Serie 🔥',
      level: 'Level',
      accuracy: 'Genauigkeit',
      detailedStats: '📊 Detaillierte Statistiken',
      lessonsCompleted: 'Abgeschlossene Lektionen',
      exercisesDone: 'Erledigte Übungen',
      streakRecord: 'Serien-Rekord',
      changeLanguages: '🌍 Sprachen Ändern',
      changeLanguageBtn: 'Sprachkombination ändern',
      nativeLanguage: 'Muttersprache',
      targetLanguage: 'Zu lernende Sprache',
      logout: 'Abmelden',
    },
    
    // Leaderboard
    leaderboard: {
      title: '🏆 Rangliste',
      subtitle: 'Die besten Domingo-Schüler',
      noUsers: 'Noch keine Benutzer in der Rangliste. Fang an zu lernen, um der Erste zu sein!',
    },
    
    // Practice
    practice: {
      title: '🏋️ Freies Üben',
      subtitle: 'Wähle eine Übungsart zum Trainieren',
      backToSelection: '← Zurück zur Auswahl',
      errorLoading: 'Ladefehler',
      errorGenerating: 'Fehler beim Generieren der Übung',
      errorSubmitting: 'Fehler beim Senden der Antwort',
      errorLoadingNext: 'Fehler beim Laden der nächsten Übung',
    },
    
    // Lesson
    lesson: {
      completed: 'Lektion Abgeschlossen!',
      xpEarned: 'Verdiente XP',
      score: 'Punktzahl',
      correctAnswers: 'Richtige Antworten',
      backToLessons: 'Zurück zu den Lektionen',
      errorLoading: 'Fehler beim Laden der Lektion',
      errorSubmitting: 'Fehler beim Senden der Antwort',
    },
    
    // Exercise Types
    exerciseTypes: {
      translation: '📝 Übersetzung',
      translation_reverse: '🔄 Umgekehrte Übersetzung',
      fill_blank: '✏️ Lückentext',
      multiple_choice: '🔘 Multiple Choice',
      matching: '🔗 Zuordnung',
      comprehension: '📖 Leseverständnis',
      sentence_order: '🔀 Satz Ordnen',
    },
    
    // Exercise Component
    exercise: {
      placeholder: 'Schreibe deine Antwort...',
      hint: '💡 Hinweis',
      clickWords: 'Klicke auf die Wörter, um den Satz zu bilden...',
      verify: 'Prüfen',
      verifying: 'Prüfen...',
      correct: '🎉 Richtig!',
      incorrect: '😔 Falsch',
    },
    chat: {
      inputPlaceholder: 'Schreibe eine Nachricht...',
      send: 'Senden',
      thinking: 'Schreibt...',
      newConversation: '+ Neu',
      noConversations: 'Keine Gespräche',
      startChat: 'Starte einen Chat mit deinem Lehrer!',
      messages: 'Nachrichten',
      confirmDelete: 'Dieses Gespräch löschen?',
      teacherTitle: '{language}-Lehrer',
      teacherSubtitle: 'Übe die Konversation!',
      welcomeTitle: 'Hallo! Ich bin dein Lehrer.',
      welcomeSubtitle: 'Schreibe etwas, um {language} zu üben!',
      selectConversation: 'Wähle ein Gespräch',
      orStartNew: 'Oder starte einen neuen Chat mit deinem Lehrer',
      errorLoadingConversations: 'Fehler beim Laden der Gespräche',
      errorCreatingConversation: 'Fehler beim Erstellen des Gesprächs',
      errorLoadingMessages: 'Fehler beim Laden der Nachrichten',
      errorDeletingConversation: 'Fehler beim Löschen',
      errorSendingMessage: 'Fehler beim Senden der Nachricht',
    },
    categories: {
      'Basi': 'Grundlagen',
      'Saluti': 'Begrüßungen',
      'Famiglia': 'Familie',
      'Viaggi': 'Reisen',
      'Cibo': 'Essen',
      'Lavoro': 'Arbeit',
      'Tempo libero': 'Freizeit',
      'Sport': 'Sport',
      'Arte': 'Kunst',
      'Scienza': 'Wissenschaft'
    }
  },
}

export default translations
