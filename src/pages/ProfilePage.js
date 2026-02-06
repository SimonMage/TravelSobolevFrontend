import React, { useState, useEffect } from 'react';
import {
  Container, Paper, Typography, Box, TextField, Button, Alert, CircularProgress,
  FormControl, InputLabel, Select, MenuItem, Divider, Avatar
} from '@mui/material';
import { Person, Save } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';

const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    username: '',
    preferredUnits: 'metric'
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getProfile();
      if (response.data && response.data.profile) {
        setProfile({
          firstName: response.data.profile.firstName || '',
          lastName: response.data.profile.lastName || '',
          email: response.data.profile.email || '',
          username: response.data.profile.username || '',
          preferredUnits: response.data.profile.preferredUnits || 'metric',
        });
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError('Errore nel caricamento del profilo');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setError('');
      const profileData = {
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        username: profile.username,
        preferredUnits: profile.preferredUnits,
      };
      await userAPI.updateProfile(profileData);
      setSuccess('Profilo aggiornato con successo!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error saving profile:', err);
      const errorMsg = err.response?.data?.message || 'Errore nel salvataggio del profilo';
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom sx={{ mb: 3 }}>
        Il Mio Profilo
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Info Account */}
      <Paper sx={{
        mb: 4,
        p: 4,
        borderRadius: 3,
        animation: 'fadeInUp 0.5s ease-out',
        '@keyframes fadeInUp': {
          from: { opacity: 0, transform: 'translateY(30px)' },
          to: { opacity: 1, transform: 'translateY(0)' }
        }
      }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
              <Person sx={{ fontSize: 40 }} />
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight="bold">{user?.username}</Typography>
              <Typography variant="body2" color="text.secondary">{profile.email}</Typography>
            </Box>
          </Box>

          <Divider sx={{ my: 3 }} />

          <Typography variant="h6" gutterBottom>Informazioni Personali</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              label="Nome"
              value={profile.firstName}
              onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
              sx={{ flex: 1, minWidth: 200 }}
            />
            <TextField
              label="Cognome"
              value={profile.lastName}
              onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
              sx={{ flex: 1, minWidth: 200 }}
            />
          </Box>
          <TextField
            fullWidth
            label="Email"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            sx={{ mt: 2 }}
          />
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSaveProfile}
            disabled={saving}
            sx={{ mt: 3 }}
          >
            {saving ? <CircularProgress size={24} /> : 'Salva Profilo'}
          </Button>
        </Paper>

        {/* Preferenze */}
        <Paper sx={{
          p: 4,
          borderRadius: 3,
          animation: 'fadeInUp 0.5s ease-out 0.1s backwards',
          '@keyframes fadeInUp': {
            from: { opacity: 0, transform: 'translateY(30px)' },
            to: { opacity: 1, transform: 'translateY(0)' }
          }
        }}>
          <Typography variant="h6" gutterBottom>Preferenze</Typography>
          <FormControl fullWidth sx={{ mt: 2 }}>
            <InputLabel>Unità di Misura</InputLabel>
            <Select
              value={profile.preferredUnits}
              label="Unità di Misura"
              onChange={(e) => setProfile({ ...profile, preferredUnits: e.target.value })}
            >
              <MenuItem value="metric">Metrico (°C, km)</MenuItem>
              <MenuItem value="imperial">Imperiale (°F, mi)</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="contained"
            startIcon={<Save />}
            onClick={handleSaveProfile}
            disabled={saving}
            sx={{ mt: 3 }}
          >
            {saving ? <CircularProgress size={24} /> : 'Salva Preferenze'}
          </Button>
        </Paper>
    </Container>
  );
};

export default ProfilePage;
