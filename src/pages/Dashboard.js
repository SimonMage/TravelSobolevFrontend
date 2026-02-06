import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container, Grid, Paper, Typography, Box, Button, Card, CardContent, CardActions,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  CircularProgress, Alert, Chip, Tooltip
} from '@mui/material';
import {
  Add, Delete, Flight, Download, CalendarMonth, LocationOn, Visibility
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { tripsAPI } from '../services/api';
import ItalianDateField from '../components/ItalianDateField';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [newTrip, setNewTrip] = useState({ name: '', startDate: '', endDate: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await tripsAPI.getAll();
      setTrips(response.data || []);
    } catch (err) {
      console.error('Fetch trips error:', err);
      const errorMsg = err.response?.status === 401
        ? 'Sessione scaduta. Effettua di nuovo il login.'
        : err.response?.data?.message || 'Errore nel caricamento dei viaggi';
      setError(errorMsg);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTrip = async () => {
    if (!newTrip.name || !newTrip.startDate || !newTrip.endDate) {
      setError('Compila tutti i campi');
      return;
    }

    if (new Date(newTrip.startDate) > new Date(newTrip.endDate)) {
      setError('La data di inizio deve essere precedente alla data di fine');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await tripsAPI.create(newTrip);
      setOpenDialog(false);
      setNewTrip({ name: '', startDate: '', endDate: '' });
      fetchTrips();
    } catch (err) {
      console.error('Create trip error:', err);
      const errorMsg = err.response?.data?.message || 'Errore nella creazione del viaggio';
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteTrip = async (tripName) => {
    if (window.confirm('Sei sicuro di voler eliminare questo viaggio?')) {
      try {
        setError('');
        await tripsAPI.delete(tripName);
        fetchTrips();
      } catch (err) {
        console.error('Delete trip error:', err);
        const errorMsg = err.response?.data?.message || 'Errore nell\'eliminazione del viaggio';
        setError(errorMsg);
      }
    }
  };

  const handleExportCSV = async (tripName) => {
    try {
      setError('');
      const response = await tripsAPI.exportCSV(tripName);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${tripName}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export CSV error:', err);
      const errorMsg = err.response?.data?.message || 'Errore nell\'esportazione del viaggio';
      setError(errorMsg);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      day: '2-digit', month: 'short', year: 'numeric'
    });
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Ciao, {user?.username || 'Viaggiatore'}! 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Gestisci i tuoi viaggi e pianifica nuove avventure
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpenDialog(true)}
          size="large"
        >
          Nuovo Viaggio
        </Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
          <CircularProgress size={60} />
        </Box>
      ) : trips.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 3 }}>
          <Flight sx={{ fontSize: 80, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h5" gutterBottom>Nessun viaggio ancora</Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            Inizia a pianificare il tuo prossimo viaggio!
          </Typography>
          <Button variant="contained" startIcon={<Add />} onClick={() => setOpenDialog(true)}>
            Crea il tuo primo viaggio
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {trips.map((trip, index) => (
            <Grid item xs={12} sm={6} md={4} key={trip.id}>
              <Card sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: 3,
                animation: `fadeInUp 0.5s ease-out ${index * 0.1}s backwards`,
                '@keyframes fadeInUp': {
                  from: { opacity: 0, transform: 'translateY(30px)' },
                  to: { opacity: 1, transform: 'translateY(0)' }
                }
              }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {trip.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <CalendarMonth sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                    </Typography>
                  </Box>
                  {trip.stops && trip.stops.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Chip
                        icon={<LocationOn />}
                        label={`${trip.stops.length} tappe`}
                        size="small"
                        variant="outlined"
                        color="primary"
                      />
                    </Box>
                  )}
                </CardContent>
                <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                  <Box>
                    <Tooltip title="Visualizza">
                      <IconButton onClick={() => navigate(`/trips/${encodeURIComponent(trip.name)}`)} color="primary">
                        <Visibility />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Esporta CSV">
                      <IconButton onClick={() => handleExportCSV(trip.name)} color="success">
                        <Download />
                      </IconButton>
                    </Tooltip>
                  </Box>
                  <Tooltip title="Elimina">
                    <IconButton onClick={() => handleDeleteTrip(trip.name)} color="error">
                      <Delete />
                    </IconButton>
                  </Tooltip>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Dialog per nuovo viaggio */}
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="sm"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>Crea Nuovo Viaggio</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nome del viaggio"
            fullWidth
            value={newTrip.name}
            onChange={(e) => setNewTrip({ ...newTrip, name: e.target.value })}
            sx={{ mb: 2 }}
          />
          <ItalianDateField
            label="Data inizio"
            value={newTrip.startDate}
            onChange={(e) => setNewTrip({ ...newTrip, startDate: e.target.value })}
          />
          <ItalianDateField
            label="Data fine"
            value={newTrip.endDate}
            onChange={(e) => setNewTrip({ ...newTrip, endDate: e.target.value })}
            min={newTrip.startDate}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Annulla</Button>
          <Button onClick={handleCreateTrip} variant="contained" disabled={saving}>
            {saving ? <CircularProgress size={24} /> : 'Crea'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Dashboard;
