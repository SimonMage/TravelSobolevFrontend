/**
 * Componente di navigazione principale dell'applicazione
 * Fornisce menu di navigazione responsive con supporto mobile drawer
 * Gestisce autenticazione e menu utente
 */
import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar, Toolbar, Typography, Button, IconButton, Menu, MenuItem, Box,
  Avatar, Drawer, List, ListItem, ListItemIcon, ListItemText, useMediaQuery, useTheme
} from '@mui/material';
import {
  Menu as MenuIcon, Dashboard, Explore, Person, Logout, Login, PersonAdd, Luggage
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

/**
 * Navbar - Barra di navigazione principale
 * Adattativa per desktop e mobile con drawer laterale
 */
const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = useState(null); // Anchor per menu utente
  const [drawerOpen, setDrawerOpen] = useState(false); // Stato drawer mobile

  /**
   * Gestisce il logout dell'utente
   */
  const handleLogout = () => {
    logout();
    navigate('/');
    setAnchorEl(null);
  };

  /**
   * Elementi del menu basati sullo stato di autenticazione
   * Gli utenti autenticati vedono Dashboard, Esplora e Profilo
   * Gli ospiti vedono solo Esplora
   */
  const menuItems = isAuthenticated
    ? [
        { text: 'Dashboard', icon: <Dashboard />, path: '/dashboard' },
        { text: 'Esplora', icon: <Explore />, path: '/explore' },
        { text: 'Profilo', icon: <Person />, path: '/profile' },
      ]
    : [
        { text: 'Esplora', icon: <Explore />, path: '/explore' },
      ];

  /**
   * Verifica se il percorso corrente è attivo
   * @param {string} path - Percorso da verificare
   * @returns {boolean} True se il percorso corrisponde alla location corrente
   */
  const isActive = (path) => location.pathname === path;

  return (
    <>
      <AppBar position="sticky" elevation={2} sx={{
        bgcolor: 'background.paper',
        borderBottom: '1px solid rgba(79, 195, 247, 0.2)',
        backdropFilter: 'blur(10px)'
      }}>
        <Toolbar>
          {isMobile && (
            <IconButton edge="start" onClick={() => setDrawerOpen(true)} sx={{ mr: 1, color: 'text.primary' }}>
              <MenuIcon />
            </IconButton>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigate('/')}>
            <Luggage sx={{ color: 'primary.main', mr: 1, fontSize: 32 }} />
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ letterSpacing: '0.5px' }}>
              Sobolev
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {menuItems.map((item) => (
                <Button
                  key={item.path}
                  startIcon={item.icon}
                  onClick={() => navigate(item.path)}
                  sx={{
                    color: isActive(item.path) ? 'primary.main' : 'text.secondary',
                    fontWeight: isActive(item.path) ? 'bold' : 'normal',
                  }}
                >
                  {item.text}
                </Button>
              ))}
            </Box>
          )}

          {isAuthenticated ? (
            <>
              <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ ml: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 36, height: 36 }}>
                  {user?.username?.charAt(0)?.toUpperCase() || 'U'}
                </Avatar>
              </IconButton>
              <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
                <MenuItem disabled>
                  <Typography variant="body2" fontWeight="bold">{user?.username}</Typography>
                </MenuItem>
                <MenuItem onClick={() => { navigate('/profile'); setAnchorEl(null); }}>
                  <ListItemIcon><Person fontSize="small" /></ListItemIcon>
                  Profilo
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
                  Esci
                </MenuItem>
              </Menu>
            </>
          ) : (
            <Box sx={{ display: 'flex', gap: 1, ml: 2 }}>
              <Button startIcon={<Login />} onClick={() => navigate('/login')}>
                Accedi
              </Button>
              <Button variant="contained" startIcon={<PersonAdd />} onClick={() => navigate('/register')}>
                Registrati
              </Button>
            </Box>
          )}
        </Toolbar>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 250, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', px: 2, mb: 2 }}>
            <Luggage sx={{ color: 'primary.main', mr: 1, fontSize: 32 }} />
            <Typography variant="h6" fontWeight="bold" color="primary" sx={{ letterSpacing: '0.5px' }}>
              Sobolev
            </Typography>
          </Box>
          <List>
            {menuItems.map((item) => (
              <ListItem
                component="button"
                key={item.path}
                onClick={() => { navigate(item.path); setDrawerOpen(false); }}
                selected={isActive(item.path)}
                sx={{ cursor: 'pointer', border: 'none', background: 'transparent', width: '100%', textAlign: 'left' }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.text} />
              </ListItem>
            ))}
            {isAuthenticated && (
              <ListItem
                component="button"
                onClick={handleLogout}
                sx={{ cursor: 'pointer', border: 'none', background: 'transparent', width: '100%', textAlign: 'left' }}
              >
                <ListItemIcon><Logout /></ListItemIcon>
                <ListItemText primary="Esci" />
              </ListItem>
            )}
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default Navbar;
