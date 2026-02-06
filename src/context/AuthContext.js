/**
 * Context per la gestione dell'autenticazione dell'utente
 * Fornisce stato e metodi per login, register, logout e gestione utente
 */
import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';

const AuthContext = createContext(null);

/**
 * Hook personalizzato per accedere al context di autenticazione
 * @throws {Error} Se usato fuori da AuthProvider
 * @returns {Object} Context di autenticazione con stato e metodi
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

/**
 * Provider per il context di autenticazione
 * Gestisce lo stato dell'autenticazione e la persistenza in localStorage
 * @param {Object} props - Props del componente
 * @param {React.ReactNode} props.children - Componenti figli
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // Dati utente corrente
  const [token, setToken] = useState(localStorage.getItem('token')); // Token JWT
  const [loading, setLoading] = useState(true); // Stato caricamento iniziale

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');

      if (storedToken) {
        // Se abbiamo un utente salvato, usalo senza chiamare l'API
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
          } catch (e) {
            // JSON non valido, rimuovi tutto
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
          }
        } else {
          // Prova a recuperare il profilo solo se non abbiamo l'utente salvato
          try {
            const response = await userAPI.getProfile();
            setUser(response.data);
            setToken(storedToken);
            localStorage.setItem('user', JSON.stringify(response.data));
          } catch (error) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
          }
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  /**
   * Effettua il login dell'utente
   * @param {string} username - Nome utente
   * @param {string} password - Password
   * @returns {Promise<Object>} Oggetto con success e eventuale errore
   */
  const login = async (username, password) => {
    try {
      const loginData = { username, password };
      const response = await authAPI.login(loginData);
      const { token: newToken, username: returnedUsername } = response.data;
      const userData = { username: returnedUsername };
      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));
      setToken(newToken);
      setUser(userData);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || error.response?.data?.error || 'Login fallito' };
    }
  };

  /**
   * Registra un nuovo utente
   * @param {string} username - Nome utente
   * @param {string} email - Email
   * @param {string} password - Password
   * @returns {Promise<Object>} Oggetto con success e eventuale errore
   */
  const register = async (username, email, password) => {
    try {
      const response = await authAPI.register({ username, email, password });
      const { token: newToken, username: returnedUsername } = response.data;
      if (newToken) {
        const userData = { username: returnedUsername, email };
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(userData));
        setToken(newToken);
        setUser(userData);
      }
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Registrazione fallita' };
    }
  };

  /**
   * Effettua il logout dell'utente
   * Rimuove token e dati utente da localStorage e stato
   */
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  /**
   * Aggiorna i dati dell'utente corrente nello stato
   * @param {Object} updatedUser - Nuovi dati utente
   */
  const updateUser = (updatedUser) => setUser(updatedUser);

  return (
    <AuthContext.Provider value={{ user, token, loading, isAuthenticated: !!token, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
