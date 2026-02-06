# Sobolev Travel - Frontend

Applicazione React per la pianificazione e gestione di viaggi con integrazione meteo, punti di interesse e gestione tappe.

## 📋 Indice

- [Tecnologie](#tecnologie)
- [Struttura del Progetto](#struttura-del-progetto)
- [Installazione](#installazione)
- [Avvio dell'Applicazione](#avvio-dellapplicazione)
- [Funzionalità](#funzionalità)
- [Architettura](#architettura)
- [Componenti Principali](#componenti-principali)
- [API e Servizi](#api-e-servizi)

## 🚀 Tecnologie

- **React 19.2.4** - Libreria UI
- **React Router DOM 7.13.0** - Routing e navigazione
- **Material-UI (MUI) 7.3.7** - Framework UI con tema personalizzato
- **MUI Date Pickers 8.27.0** - Gestione date localizzate in italiano
- **Axios 1.13.4** - Client HTTP per chiamate API
- **date-fns 4.1.0** - Utility per gestione date
- **Framer Motion 12.31.0** - Animazioni fluide

## 📁 Struttura del Progetto

```
frontend/
├── public/                 # File statici
├── src/
│   ├── components/         # Componenti riutilizzabili
│   │   ├── ItalianDateField.js    # Campo data localizzato italiano
│   │   └── Navbar.js              # Barra di navigazione
│   ├── context/           # Context API
│   │   └── AuthContext.js         # Gestione autenticazione
│   ├── pages/             # Pagine dell'applicazione
│   │   ├── Dashboard.js           # Dashboard utente con viaggi
│   │   ├── ExplorePage.js         # Esplorazione città
│   │   ├── HomePage.js            # Homepage
│   │   ├── LoginPage.js           # Login
│   │   ├── ProfilePage.js         # Profilo utente
│   │   ├── RegisterPage.js        # Registrazione
│   │   └── TripDetail.js          # Dettaglio viaggio
│   ├── services/          # Servizi e API
│   │   └── api.js                 # Client API centralizzato
│   ├── utils/             # Utility
│   │   └── dateUtils.js           # Funzioni per gestione date
│   ├── App.css            # Stili globali con tema dark
│   ├── App.js             # Componente principale con routing
│   ├── index.css          # Stili base
│   └── index.js           # Entry point
├── package.json
└── README.md
```

## 🔧 Installazione

```bash
# Clona il repository e naviga nella directory frontend
cd frontend

# Installa le dipendenze
npm install
```

## ▶️ Avvio dell'Applicazione

### Modalità Sviluppo
```bash
npm start
```
L'applicazione sarà disponibile su `http://localhost:3000`

### Build di Produzione
```bash
npm run build
```
Crea una build ottimizzata nella cartella `build/`

### Avvio tramite File BAT (Windows)
```bash
start.bat
```

## ✨ Funzionalità

### Autenticazione
- ✅ Registrazione utente con email e password
- ✅ Login con JWT token
- ✅ Persistenza sessione in localStorage
- ✅ Rotte protette per utenti autenticati
- ✅ Logout con rimozione credenziali

### Gestione Viaggi
- ✅ Creazione viaggi con nome, date e descrizione
- ✅ Aggiunta tappe con città e date
- ✅ Visualizzazione dettaglio viaggio con tappe
- ✅ Modifica ed eliminazione viaggi
- ✅ Export viaggio in formato CSV

### Esplorazione Città
- ✅ Ricerca città per nome
- ✅ Filtro città per tag (mare, montagna, arte, etc.)
- ✅ Visualizzazione informazioni meteo
- ✅ Lista punti di interesse (POI)
- ✅ Storico ricerche utente

### Interfaccia
- ✅ Tema dark moderno
- ✅ Design responsive per mobile e desktop
- ✅ Animazioni fluide con Framer Motion
- ✅ Date localizzate in italiano (gg/mm/aaaa)
- ✅ Drawer menu per dispositivi mobili

## 🏗️ Architettura

### Pattern Utilizzati

#### Context API per Stato Globale
L'autenticazione è gestita tramite React Context per evitare prop drilling:
```javascript
import { useAuth } from './context/AuthContext';

const { isAuthenticated, user, login, logout } = useAuth();
```

#### Protected Routes
Le rotte protette verificano l'autenticazione prima di rendere il contenuto:
```javascript
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

#### Servizi API Centralizzati
Tutte le chiamate API sono organizzate in namespace per facilità di manutenzione:
```javascript
import { tripsAPI, citiesAPI, authAPI } from './services/api';

// Utilizzo
const trips = await tripsAPI.getAll();
const city = await citiesAPI.getByName('Roma');
```

#### Interceptor Axios
- **Request Interceptor**: Aggiunge automaticamente il token JWT
- **Response Interceptor**: Gestisce errori 401 e reindirizza al login

## 🧩 Componenti Principali

### Navbar
Barra di navigazione responsive con menu utente e drawer mobile.
- Logo e navigazione principale
- Avatar utente con menu dropdown
- Menu drawer per dispositivi mobili
- Pulsanti login/registrazione per ospiti

### ItalianDateField
Campo data personalizzato con formato italiano (gg/mm/aaaa).
- Localizzazione italiana completa
- Supporto input manuale e picker
- Validazione date min/max
- Conversione automatica ISO <-> formato italiano

### AuthContext
Provider per gestione autenticazione globale.
- Stato autenticazione persistente
- Metodi login, register, logout
- Recupero automatico profilo utente
- Gestione token JWT in localStorage

## 🌐 API e Servizi

### Namespace API Disponibili

#### `authAPI`
- `register(userData)` - Registrazione nuovo utente
- `login(credentials)` - Login con username/password

#### `userAPI`
- `getProfile()` - Profilo utente corrente
- `updateProfile(data)` - Aggiorna profilo

#### `citiesAPI`
- `search(query)` - Cerca città per nome
- `getByName(cityName, regionName?)` - Dettaglio città
- `filterByTags(tags)` - Filtra per tag
- `getAll(regionName?)` - Tutte le città

#### `countriesAPI`
- `getAll()` - Tutti i paesi
- `getByName(countryName)` - Dettaglio paese

#### `regionsAPI`
- `getAll(countryName?)` - Tutte le regioni
- `getByName(regionName, countryName?)` - Dettaglio regione

#### `tagsAPI`
- `getAll()` - Tutti i tag disponibili

#### `weatherAPI`
- `getByCity(cityName, regionName?)` - Meteo città

#### `poiAPI`
- `getByCity(cityName, regionName?)` - POI di una città

#### `tripsAPI`
- `getAll()` - Tutti i viaggi dell'utente
- `create(tripData)` - Crea viaggio
- `getByName(tripName)` - Dettaglio viaggio
- `update(tripName, tripData)` - Aggiorna viaggio
- `delete(tripName)` - Elimina viaggio
- `exportCSV(tripName)` - Export CSV
- `addStop(tripName, stopData)` - Aggiungi tappa
- `updateStop(tripName, stopName, stopData)` - Aggiorna tappa
- `deleteStop(tripName, stopName)` - Elimina tappa
- `addPoiToStop(tripName, stopName, poiData)` - Aggiungi POI a tappa
- `removePoiFromStop(tripName, stopName, poiId)` - Rimuovi POI

#### `searchHistoryAPI`
- `get()` - Storico ricerche
- `clear()` - Cancella storico

## 🔐 Autenticazione

L'applicazione usa JWT (JSON Web Token) per l'autenticazione:

1. **Login**: L'utente invia username e password
2. **Token**: Il backend risponde con un JWT token
3. **Storage**: Token salvato in localStorage
4. **Authorization**: Token incluso in tutte le richieste autenticate
5. **Logout**: Token rimosso da localStorage

## 🎨 Tema e Stili

### Palette Colori
- **Primary**: Blu (#4fc3f7) - Elementi principali
- **Secondary**: Arancione (#ff7043) - Accenti
- **Background**: Dark blue (#0a1929) - Sfondo principale
- **Paper**: Dark (#1e2a38) - Card e contenitori

### Customizzazioni Material-UI
- Bottoni con border-radius arrotondati e hover con elevazione
- Card con transizioni smooth
- Scrollbar personalizzata in stile moderno

## 📱 Responsive Design

L'applicazione è completamente responsive:
- **Desktop**: Menu orizzontale completo
- **Tablet/Mobile**: Drawer laterale con menu hamburger
- Breakpoint principale: `md` (960px)

## 🛠️ Utility

### dateUtils.js
Funzioni helper per gestione date:
- `formatDateToItalian(isoDate)` - ISO → gg/mm/aaaa
- `formatDateToISO(italianDate)` - gg/mm/aaaa → ISO
- `formatDateLong(dateString)` - Formato esteso italiano
- `formatDateShort(dateString)` - Formato breve italiano
- `isValidItalianDate(dateString)` - Validazione date
- `getTodayISO()` - Data corrente in formato ISO

## 📝 Note di Sviluppo

### Configurazione Backend
L'API base URL è configurata in `services/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

### CORS
Assicurarsi che il backend abbia CORS abilitato per `http://localhost:3000`

### Variabili d'Ambiente
Per configurazioni diverse tra sviluppo e produzione, creare un file `.env`:
```
REACT_APP_API_URL=http://localhost:8080/api
```

## 📄 Licenza

Progetto Sobolev Travel © 2026

---

**Sviluppato con ❤️ usando React e Material-UI**
