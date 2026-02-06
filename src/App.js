/**
 * Componente principale dell'applicazione Sobolev Travel
 * Gestisce il routing, il tema Material-UI e il provider di autenticazione
 */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import Dashboard from './pages/Dashboard';
import TripDetail from './pages/TripDetail';
import ExplorePage from './pages/ExplorePage';
import ProfilePage from './pages/ProfilePage';
import './App.css';

/**
 * Tema personalizzato Material-UI per l'applicazione
 * - Modalità scura
 * - Palette di colori blu/arancione
 * - Stili personalizzati per Button, Paper e Card
 */
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#4fc3f7',
      light: '#82d4f8',
      dark: '#0288d1'
    },
    secondary: {
      main: '#ff7043',
      light: '#ff9e80',
      dark: '#c63f17'
    },
    background: {
      default: '#0a1929',
      paper: '#1e2a38'
    },
    text: {
      primary: '#e0e0e0',
      secondary: '#b0bec5'
    }
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 8,
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 4px 12px rgba(79, 195, 247, 0.3)'
          }
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05))'
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          transition: 'all 0.3s ease-in-out',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
          }
        }
      }
    }
  }
});

/**
 * Componente per proteggere le rotte che richiedono autenticazione
 * Reindirizza l'utente alla pagina di login se non autenticato
 * @param {Object} props - Props del componente
 * @param {React.ReactNode} props.children - Contenuto da proteggere
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>Caricamento...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

/**
 * Componente per rotte pubbliche (login/register)
 * Reindirizza utenti già autenticati alla dashboard
 * @param {Object} props - Props del componente
 * @param {React.ReactNode} props.children - Contenuto della rotta pubblica
 */
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '100px' }}>Caricamento...</div>;
  }

  return isAuthenticated ? <Navigate to="/dashboard" /> : children;
};

/**
 * Contenuto principale dell'applicazione con routing
 * Definisce tutte le rotte dell'applicazione
 */
function AppContent() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/trips/:id" element={<ProtectedRoute><TripDetail /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

/**
 * Componente App principale
 * Configura i provider per tema, autenticazione e routing
 */
function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
