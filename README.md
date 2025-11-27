# 🇦🇱 ALingo - Impara le Lingue Giocando

ALingo è un clone di Duolingo che permette di imparare qualsiasi lingua, con un focus particolare sull'albanese. L'app utilizza l'intelligenza artificiale per generare esercizi personalizzati e valutare le risposte.

## ✨ Caratteristiche

- 🌍 **Supporto multi-lingua**: Scegli qualsiasi combinazione di lingua madre e lingua target
- 🤖 **Esercizi generati con AI**: Usa OpenAI/Gemini/Claude per creare esercizi unici
- 📚 **Vari tipi di esercizi**:
  - Traduzione (bidirezionale)
  - Completamento frasi
  - Scelta multipla
  - Abbinamento parole
  - Comprensione del testo
  - Riordino frasi
- 🏆 **Sistema di gamification**: XP, livelli, streak giornalieri
- 📊 **Tracciamento progressi**: Statistiche dettagliate e classifica
- 🎨 **Design Duolingo-like**: Interfaccia colorata e divertente

## 🛠️ Tecnologie

- **Frontend**: React + Vite
- **Backend**: Python + FastAPI
- **Database**: MySQL
- **AI**: OpenAI SDK (compatibile con Gemini/Claude)

## 📋 Prerequisiti

- Python 3.10+
- Node.js 18+
- MySQL 8.0+
- API Key per Gemini/OpenAI/Claude

## 🚀 Installazione

### 1. Clona il repository

```bash
cd c:\Users\anton\Desktop\alingo
```

### 2. Configura il Database MySQL

Crea un database MySQL:

```sh
docker run --name alingo-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=alingo -p 3306:3306  mysql:8.0 
```

### 3. Configura il Backend

```bash
cd backend

# Crea un ambiente virtuale
python -m venv venv

# Attiva l'ambiente virtuale (Windows)
.\venv\Scripts\activate

# Installa le dipendenze
pip install -r requirements.txt
```

Crea il file `.env` nella cartella `backend`:

```env
# Database
DATABASE_URL=mysql+pymysql://root:LA_TUA_PASSWORD@localhost:3306/alingo

# JWT (cambia questa chiave in produzione!)
SECRET_KEY=una-chiave-segreta-molto-lunga-e-casuale
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# OpenAI/Gemini API
OPENAI_API_KEY=la-tua-api-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
OPENAI_MODEL=gemini-1.5-flash
```

#### Configurazione per diversi provider AI:

**Per Gemini (default):**
```env
OPENAI_API_KEY=la-tua-gemini-api-key
OPENAI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/
OPENAI_MODEL=gemini-1.5-flash
```

**Per OpenAI:**
```env
OPENAI_API_KEY=sk-xxx
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL=gpt-4o-mini
```

**Per Claude (via Anthropic-compatible endpoint):**
```env
OPENAI_API_KEY=la-tua-api-key
OPENAI_BASE_URL=https://api.anthropic.com/v1
OPENAI_MODEL=claude-3-haiku-20240307
```

### 4. Configura il Frontend

```bash
cd frontend

# Installa le dipendenze
npm install
```

## ▶️ Avvio dell'Applicazione

### Avvia il Backend

```bash
cd backend

# Attiva l'ambiente virtuale (se non già attivo)
.\venv\Scripts\activate

# Avvia il server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Il backend sarà disponibile su: http://localhost:8000

Documentazione API: http://localhost:8000/docs

### Avvia il Frontend

In un nuovo terminale:

```bash
cd frontend

# Avvia il server di sviluppo
npm run dev
```

Il frontend sarà disponibile su: http://localhost:3000

## 📱 Come Usare l'App

1. **Registrati** con email, username e password
2. **Seleziona le lingue**: scegli la tua lingua madre e quella che vuoi imparare
3. **Inizia una lezione**: clicca su una lezione dalla dashboard
4. **Completa gli esercizi**: rispondi alle domande generate dall'AI
5. **Guadagna XP**: accumula punti e sali di livello
6. **Mantieni lo streak**: studia ogni giorno per aumentare il tuo streak

## 📁 Struttura del Progetto

```
alingo/
├── backend/
│   ├── main.py              # Entry point FastAPI
│   ├── requirements.txt     # Dipendenze Python
│   ├── .env                 # Configurazione (da creare)
│   └── app/
│       ├── auth.py          # Autenticazione JWT
│       ├── config.py        # Configurazione app
│       ├── database.py      # Connessione DB
│       ├── models.py        # Modelli SQLAlchemy
│       ├── schemas.py       # Schemi Pydantic
│       ├── routers/         # API endpoints
│       │   ├── auth.py
│       │   ├── exercises.py
│       │   ├── lessons.py
│       │   └── progress.py
│       └── services/
│           └── ai_service.py  # Integrazione OpenAI
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── context/         # Context React
│       ├── components/      # Componenti riutilizzabili
│       ├── pages/           # Pagine dell'app
│       ├── services/        # API client
│       └── styles/          # CSS
└── README.md
```

## 🔧 Troubleshooting

### Errore di connessione al database
- Verifica che MySQL sia in esecuzione
- Controlla le credenziali nel file `.env`
- Assicurati che il database `alingo` esista

### Errore API AI
- Verifica che l'API key sia corretta
- Controlla che il `OPENAI_BASE_URL` corrisponda al provider scelto
- Verifica i limiti di rate del tuo piano API

### Errore CORS
- Assicurati che il backend sia in esecuzione su porta 8000
- Verifica che il frontend sia in esecuzione su porta 3000

## 🤝 Contribuire

Sentiti libero di aprire issue e pull request per migliorare ALingo!

## 📄 Licenza

Questo progetto è a scopo educativo.

---

**Buono studio con ALingo! 🇦🇱📚**
