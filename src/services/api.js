/**
 * Servizio centralizzato per le chiamate API al backend
 * Gestisce autenticazione JWT, interceptor e tutte le chiamate REST
 */
import axios from 'axios';

/** URL base del backend */
const API_BASE_URL = 'http://localhost:8080/api';

/**
 * Istanza configurata di Axios per le chiamate API
 * Include headers predefiniti e interceptor per autenticazione
 */
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Interceptor per le richieste
 * Aggiunge automaticamente il token JWT nell'header Authorization
 */
api.interceptors.request.use(
  (config) => {

    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Interceptor per le risposte
 * Gestisce automaticamente gli errori 401 (non autenticato)
 * e reindirizza alla pagina di login quando necessario
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {

    // Gestione errore 401 - non autenticato
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      // Solo redirect se non siamo già in una pagina pubblica
      if (!['/login', '/register', '/', '/explore'].includes(currentPath)) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

/**
 * API per autenticazione
 * @namespace authAPI
 */
export const authAPI = {
  /** Registra un nuovo utente */
  register: (userData) => api.post('/auth/register', userData),
  /** Effettua il login con username e password */
  login: (credentials) => api.post('/auth/login', credentials),
};

/**
 * API per gestione profilo utente
 * @namespace userAPI
 */
export const userAPI = {
  /** Recupera il profilo dell'utente corrente */
  getProfile: () => api.get('/users/me'),
  /** Aggiorna il profilo dell'utente corrente */
  updateProfile: (data) => api.put('/users/me/profile', data),
};

/**
 * API per gestione città
 * @namespace citiesAPI
 */
export const citiesAPI = {
  /** Cerca città per nome */
  search: (query) => api.get(`/cities/search?query=${encodeURIComponent(query)}`),
  /** Recupera una città per nome e opzionalmente regione */
  getByName: (cityName, regionName = null) => {
    const url = `/cities/${encodeURIComponent(cityName)}`;
    return regionName ? api.get(`${url}?region=${encodeURIComponent(regionName)}`) : api.get(url);
  },
  /** Filtra città per tag */
  filterByTags: (tags) => api.get(`/cities/filter?tags=${tags.join('&tags=')}`),
  /** Recupera tutte le città, opzionalmente filtrate per regione */
  getAll: (regionName = null) => {
    return regionName ? api.get(`/cities?regionName=${encodeURIComponent(regionName)}`) : api.get('/cities');
  },
};

/**
 * API per gestione paesi
 * @namespace countriesAPI
 */
export const countriesAPI = {
  /** Recupera tutti i paesi */
  getAll: () => api.get('/countries'),
  /** Recupera un paese per nome */
  getByName: (countryName) => api.get(`/countries/${encodeURIComponent(countryName)}`),
};

/**
 * API per gestione regioni
 * @namespace regionsAPI
 */
export const regionsAPI = {
  /** Recupera tutte le regioni, opzionalmente filtrate per paese */
  getAll: (countryName = null) => {
    return countryName ? api.get(`/regions?countryName=${encodeURIComponent(countryName)}`) : api.get('/regions');
  },
  /** Recupera una regione per nome e opzionalmente paese */
  getByName: (regionName, countryName = null) => {
    const url = `/regions/${encodeURIComponent(regionName)}`;
    return countryName ? api.get(`${url}?country=${encodeURIComponent(countryName)}`) : api.get(url);
  },
};

/**
 * API per gestione tag
 * @namespace tagsAPI
 */
export const tagsAPI = {
  /** Recupera tutti i tag disponibili */
  getAll: () => api.get('/tags'),
};

/**
 * API per gestione meteo
 * @namespace weatherAPI
 */
export const weatherAPI = {
  /** Recupera il meteo per una città */
  getByCity: (cityName, regionName = null) => {
    const url = `/cities/${encodeURIComponent(cityName)}/weather`;
    return regionName ? api.get(`${url}?region=${encodeURIComponent(regionName)}`) : api.get(url);
  },
};

/**
 * API per gestione Punti di Interesse (POI)
 * @namespace poiAPI
 */
export const poiAPI = {
  /** Recupera i POI di una città */
  getByCity: (cityName, regionName = null) => {
    const url = `/cities/${encodeURIComponent(cityName)}/pois`;
    return regionName ? api.get(`${url}?region=${encodeURIComponent(regionName)}`) : api.get(url);
  },
};

/**
 * API per gestione POI personalizzati dell'utente
 * @namespace userPoisAPI
 */
export const userPoisAPI = {
  /** Crea un nuovo POI personalizzato */
  create: (poiData) => api.post('/pois', poiData),
  /** Recupera tutti i POI personalizzati dell'utente */
  getAll: () => api.get('/pois'),
  /** Recupera un POI personalizzato specifico */
  getById: (poiId) => api.get(`/pois/${poiId}`),
  /** Elimina un POI personalizzato specifico */
  delete: (poiId) => api.delete(`/pois/${poiId}`),
  /** Elimina tutti i POI personalizzati dell'utente */
  deleteAll: () => api.delete('/pois'),
};

/**
 * API per gestione viaggi
 * @namespace tripsAPI
 */
export const tripsAPI = {
  /** Recupera tutti i viaggi dell'utente */
  getAll: () => api.get('/trips'),
  /** Crea un nuovo viaggio */
  create: (tripData) => api.post('/trips', tripData),
  /** Recupera un viaggio per nome */
  getByName: (tripName) => api.get(`/trips/${encodeURIComponent(tripName)}`),
  /** Aggiorna un viaggio */
  update: (tripName, tripData) => api.put(`/trips/${encodeURIComponent(tripName)}`, tripData),
  /** Elimina un viaggio */
  delete: (tripName) => api.delete(`/trips/${encodeURIComponent(tripName)}`),
  /** Esporta un viaggio in formato CSV */
  exportCSV: (tripName) => api.get(`/trips/${encodeURIComponent(tripName)}/export`, { responseType: 'blob' }),
  /** Aggiunge una tappa a un viaggio */
  addStop: (tripName, stopData) => api.post(`/trips/${encodeURIComponent(tripName)}/stops`, stopData),
  /** Aggiorna una tappa di un viaggio */
  updateStop: (tripName, stopName, stopData) => api.put(`/trips/${encodeURIComponent(tripName)}/stops/${encodeURIComponent(stopName)}`, stopData),
  /** Elimina una tappa da un viaggio */
  deleteStop: (tripName, stopName) => api.delete(`/trips/${encodeURIComponent(tripName)}/stops/${encodeURIComponent(stopName)}`),
  /** Aggiunge un POI a una tappa */
  addPoiToStop: (tripName, stopName, poiData) => api.post(`/trips/${encodeURIComponent(tripName)}/stops/${encodeURIComponent(stopName)}/pois`, poiData),
  /** Rimuove un POI da una tappa */
  removePoiFromStop: (tripName, stopName, poiExternalId) => api.delete(`/trips/${encodeURIComponent(tripName)}/stops/${encodeURIComponent(stopName)}/pois/${encodeURIComponent(poiExternalId)}`),
};

/**
 * API per gestione storico ricerche
 * @namespace searchHistoryAPI
 */
export const searchHistoryAPI = {
  /** Recupera lo storico delle ricerche dell'utente */
  get: () => api.get('/search-history'),
  /** Cancella lo storico delle ricerche */
  clear: () => api.delete('/search-history'),
};

export default api;
