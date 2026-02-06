import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container, Paper, Typography, Box, Button, Grid, Card, CardContent,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  CircularProgress, Alert, Chip, Autocomplete, List, ListItem, ListItemText, Divider
} from '@mui/material';
import {
  ArrowBack, Add, Delete, Edit, LocationOn, CalendarMonth, Notes, Cloud, Place, Save, Close, Favorite, FavoriteBorder
} from '@mui/icons-material';
import { tripsAPI, citiesAPI, weatherAPI, poiAPI, userPoisAPI } from '../services/api';
import ItalianDateField from '../components/ItalianDateField';


const TripDetail = () => {
  const { id: tripName } = useParams(); // id è in realtà il nome del trip dall'URL
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [stops, setStops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openStopDialog, setOpenStopDialog] = useState(false);
  const [editingStop, setEditingStop] = useState(null);
  const [stopForm, setStopForm] = useState({ cityName: '', regionName: '', stopDate: '', notes: '' });
  const [cities, setCities] = useState([]);
  const [citySearch, setCitySearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedStopWeather, setSelectedStopWeather] = useState(null);
  const [selectedStopPoi, setSelectedStopPoi] = useState([]);
  const [selectedStopName, setSelectedStopName] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [openPoiDialog, setOpenPoiDialog] = useState(false);
  const [poiDialogTitle, setPoiDialogTitle] = useState('');
  const [poiDialogList, setPoiDialogList] = useState([]);
  const [userPois, setUserPois] = useState([]);
  const [savingPoi, setSavingPoi] = useState(null);

  const fetchTripData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const tripResponse = await tripsAPI.getByName(tripName);
      setTrip(tripResponse.data);
      setStops(tripResponse.data?.stops || []); // Gli stop sono inclusi nella risposta del trip
    } catch (err) {
      console.error('Error fetching trip data:', err);
      const errorMsg = err.response?.data?.message || 'Errore nel caricamento del viaggio';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [tripName]);

  const fetchUserPois = async () => {
    try {
      const response = await userPoisAPI.getAll();
      setUserPois(response.data || []);
    } catch (err) {
      console.error('Error fetching user POIs:', err);
    }
  };

  useEffect(() => {
    fetchTripData();
    fetchUserPois();
  }, [fetchTripData]);

  useEffect(() => {
    if (citySearch.length >= 2) {
      const timer = setTimeout(() => searchCities(citySearch), 300);
      return () => clearTimeout(timer);
    }
  }, [citySearch]);

  const searchCities = async (query) => {
    try {
      const response = await citiesAPI.search(query);
      setCities(response.data || []);
    } catch (err) {
      console.error('Error searching cities:', err);
    }
  };

  const handleOpenStopDialog = (stop = null) => {
    if (stop) {
      setEditingStop(stop);
      setStopForm({
        cityName: stop.cityName || '',
        regionName: stop.regionName || '',
        stopDate: stop.stopDate,
        notes: stop.notes || ''
      });
      // Pre-popola l'autocomplete con la città corrente
      if (stop.cityName) {
        setCities([{ name: stop.cityName, region: { name: stop.regionName } }]);
      }
    } else {
      setEditingStop(null);
      setStopForm({ cityName: '', regionName: '', stopDate: '', notes: '' });
      setCities([]);
    }
    setOpenStopDialog(true);
  };

  const handleSaveStop = async () => {
    if (!stopForm.cityName || !stopForm.stopDate) {
      setError('Inserisci almeno il nome della città e la data');
      return;
    }

    if (trip && (new Date(stopForm.stopDate) < new Date(trip.startDate) || new Date(stopForm.stopDate) > new Date(trip.endDate))) {
      setError('La data della tappa deve essere compresa tra le date del viaggio');
      return;
    }

    try {
      setSaving(true);
      setError('');
      if (editingStop) {
        // Update: usa stopName (es: "rome_2026-07-03")
        await tripsAPI.updateStop(tripName, editingStop.stopName, stopForm);
      } else {
        // Create: il backend genera automaticamente stopName
        await tripsAPI.addStop(tripName, stopForm);
      }
      setOpenStopDialog(false);
      fetchTripData();
    } catch (err) {
      console.error('Save stop error:', err);
      const errorMsg = err.response?.data?.message || 'Errore nel salvataggio della tappa';
      setError(errorMsg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStop = async (stopName) => {
    if (window.confirm('Eliminare questa tappa?')) {
      try {
        setError('');
        await tripsAPI.deleteStop(tripName, stopName);
        fetchTripData();
      } catch (err) {
        console.error('Delete stop error:', err);
        const errorMsg = err.response?.data?.message || 'Errore nell\'eliminazione della tappa';
        setError(errorMsg);
      }
    }
  };

  const loadStopDetails = async (stop) => {
    if (!stop.cityName) return;

    // Se clicco di nuovo sulla stessa tappa, chiudo i dettagli
    if (selectedStopName === stop.stopName) {
      setSelectedStopName(null);
      setSelectedStopWeather(null);
      setSelectedStopPoi([]);
      return;
    }

    try {
      setLoadingDetails(true);
      setSelectedStopName(stop.stopName);

      const cityName = stop.cityName;
      const regionName = stop.regionName || stop.region?.name;

      const [weatherRes, poiRes] = await Promise.all([
        weatherAPI.getByCity(cityName, regionName).catch((err) => {
          console.error('Weather fetch error for', cityName, ':', err);
          return null;
        }),
        poiAPI.getByCity(cityName, regionName).catch((err) => {
          console.error('POI fetch error for', cityName, ':', err);
          return null;
        })
      ]);

      setSelectedStopWeather(weatherRes?.data || null);
      setSelectedStopPoi(poiRes?.data || []);
    } catch (err) {
      console.error('Error loading stop details:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const isPoiSaved = (poi) => {
    if (!poi || !poi.name) return false;
    return userPois.some((savedPoi) => {
      // Confronto per nome (obbligatorio)
      if (savedPoi.name !== poi.name) return false;

      // Se entrambi hanno coordinate, confrontale
      if (savedPoi.latitude != null && savedPoi.longitude != null &&
          poi.latitude != null && poi.longitude != null) {
        return Math.abs(savedPoi.latitude - poi.latitude) < 0.0001 &&
               Math.abs(savedPoi.longitude - poi.longitude) < 0.0001;
      }

      // Se nessuno ha coordinate, confronta solo il nome
      if ((savedPoi.latitude == null || savedPoi.longitude == null) &&
          (poi.latitude == null || poi.longitude == null)) {
        return true;
      }

      return false;
    });
  };

  const getSavedPoiId = (poi) => {
    if (!poi || !poi.name) return null;
    const savedPoi = userPois.find((savedPoi) => {
      // Confronto per nome (obbligatorio)
      if (savedPoi.name !== poi.name) return false;

      // Se entrambi hanno coordinate, confrontale
      if (savedPoi.latitude != null && savedPoi.longitude != null &&
          poi.latitude != null && poi.longitude != null) {
        return Math.abs(savedPoi.latitude - poi.latitude) < 0.0001 &&
               Math.abs(savedPoi.longitude - poi.longitude) < 0.0001;
      }

      // Se nessuno ha coordinate, confronta solo il nome
      if ((savedPoi.latitude == null || savedPoi.longitude == null) &&
          (poi.latitude == null || poi.longitude == null)) {
        return true;
      }

      return false;
    });
    return savedPoi?.id;
  };

  const handleToggleSavePoi = async (poi, event) => {
    event.stopPropagation();
    const poiKey = `${poi.name}-${poi.latitude}-${poi.longitude}`;
    setSavingPoi(poiKey);

    try {
      if (isPoiSaved(poi)) {
        // Rimuovi dai preferiti
        const poiId = getSavedPoiId(poi);
        if (poiId) {
          await userPoisAPI.delete(poiId);
          await fetchUserPois();
        }
      } else {
        // Salva nei preferiti
        const poiData = {
          name: poi.name,
          description: poi.description || poi.type || 'Punto di interesse',
          latitude: poi.latitude,
          longitude: poi.longitude
        };
        await userPoisAPI.create(poiData);
        await fetchUserPois();
      }
    } catch (err) {
      console.error('Error toggling POI save:', err);
      const errorMsg = err.response?.data?.message || 'Errore nel salvataggio del POI';
      setError(errorMsg);
    } finally {
      setSavingPoi(null);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('it-IT', {
      weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress size={60} />
      </Box>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Button startIcon={<ArrowBack />} onClick={() => navigate('/dashboard')} sx={{ mb: 2 }}>
        Torna ai viaggi
      </Button>

      {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}

      <Paper sx={{ p: 4, mb: 4, borderRadius: 3 }}>
        <Typography variant="h4" fontWeight="bold" gutterBottom>{trip?.name}</Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip icon={<CalendarMonth />} label={`${formatDate(trip?.startDate)} - ${formatDate(trip?.endDate)}`} />
          <Chip icon={<LocationOn />} label={`${stops.length} tappe`} color="primary" />
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">Tappe del viaggio</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenStopDialog()}>
          Aggiungi Tappa
        </Button>
      </Box>

      {stops.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <LocationOn sx={{ fontSize: 60, color: 'text.secondary', mb: 2 }} />
          <Typography>Nessuna tappa ancora. Aggiungi la tua prima tappa!</Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {stops.map((stop, index) => (
            <Grid item xs={12} key={stop.stopName}>
              <Card sx={{
                borderRadius: 3,
                animation: `fadeInLeft 0.5s ease-out ${index * 0.1}s backwards`,
                '@keyframes fadeInLeft': {
                  from: { opacity: 0, transform: 'translateX(-30px)' },
                  to: { opacity: 1, transform: 'translateX(0)' }
                }
              }}>
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Chip label={`Tappa ${index + 1}`} size="small" color="primary" />
                        <Typography variant="h6" fontWeight="bold">
                          {stop.cityName || 'Città sconosciuta'}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarMonth fontSize="small" /> {formatDate(stop.stopDate)}
                      </Typography>
                      {stop.regionName && (
                        <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                          <Place fontSize="small" /> {stop.regionName}
                        </Typography>
                      )}
                      {stop.notes && (
                        <Typography variant="body2" sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Notes fontSize="small" /> {stop.notes}
                        </Typography>
                      )}
                    </Box>
                    <Box>
                      <IconButton onClick={() => loadStopDetails(stop)} color="info" title="Mostra meteo e POI">
                        <Cloud />
                      </IconButton>
                      <IconButton onClick={() => handleOpenStopDialog(stop)} color="primary">
                        <Edit />
                      </IconButton>
                      <IconButton onClick={() => handleDeleteStop(stop.stopName)} color="error">
                        <Delete />
                      </IconButton>
                    </Box>
                  </Box>

                  {/* POI Preferiti - sempre visibili */}
                  {userPois.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom sx={{ color: '#ff6b35' }}>
                        ⭐ Punti di Interesse Preferiti
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {userPois.slice(0, 5).map((poi, i) => {
                          return (
                            <Chip
                              key={`${stop.stopName}-userpoi-${poi.id}`}
                              label={poi.name}
                              size="small"
                              onClick={(e) => handleToggleSavePoi(poi, e)}
                              sx={{
                                cursor: 'pointer',
                                bgcolor: '#fff4e6',
                                border: '2px solid #ff6b35',
                                color: '#ff6b35',
                                fontWeight: 'bold',
                                '&:hover': {
                                  bgcolor: '#ffe0b2',
                                  transform: 'scale(1.05)'
                                },
                                transition: 'all 0.2s'
                              }}
                            />
                          );
                        })}
                        {userPois.length > 5 && (
                          <Chip
                            label={`+${userPois.length - 5} altri`}
                            size="small"
                            variant="filled"
                            sx={{
                              cursor: 'pointer',
                              bgcolor: '#ff6b35',
                              color: 'white',
                              fontWeight: 'bold',
                              '&:hover': {
                                bgcolor: '#ff5722'
                              }
                            }}
                            onClick={() => {
                              setPoiDialogTitle('Preferiti');
                              setPoiDialogList(userPois);
                              setOpenPoiDialog(true);
                            }}
                          />
                        )}
                      </Box>
                    </Box>
                  )}

                  {loadingDetails && selectedStopName === stop.stopName && <CircularProgress size={24} sx={{ mt: 2 }} />}

                  {selectedStopWeather && selectedStopName === stop.stopName && (
                    <Box sx={{
                      mt: 2,
                      p: 2,
                      bgcolor: 'rgba(79, 195, 247, 0.1)',
                      borderRadius: 2,
                      border: '1px solid rgba(79, 195, 247, 0.3)'
                    }}>
                      <Typography variant="subtitle2" fontWeight="bold" color="primary">🌤️ Meteo attuale</Typography>
                      <Typography variant="body2">
                        🌡️ {selectedStopWeather.temperature}°C | 💧 {selectedStopWeather.humidity}% | {selectedStopWeather.description}
                      </Typography>
                    </Box>
                  )}

                  {selectedStopPoi.length > 0 && selectedStopName === stop.stopName && (
                    <Box sx={{ mt: 2 }}>
                      {/* POI della Città - escludo quelli già nei preferiti */}
                      <Typography variant="subtitle2" fontWeight="bold" gutterBottom>📍 Punti di interesse</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {selectedStopPoi.filter(poi => !isPoiSaved(poi)).slice(0, 5).map((poi, i) => {
                          const poiKey = `${poi.name}-${poi.latitude}-${poi.longitude}`;
                          const isSaving = savingPoi === poiKey;
                          return (
                            <Chip
                              key={`${stop.stopName}-poi-${poi.id || poi.externalId || i}`}
                              label={poi.name}
                              size="small"
                              variant="outlined"
                              color="primary"
                              icon={isSaving ? <CircularProgress size={14} /> : <FavoriteBorder />}
                              onClick={(e) => handleToggleSavePoi(poi, e)}
                              sx={{
                                cursor: 'pointer'
                              }}
                            />
                          );
                        })}
                        {selectedStopPoi.filter(poi => !isPoiSaved(poi)).length > 5 && (
                          <Chip
                            label={`+${selectedStopPoi.filter(poi => !isPoiSaved(poi)).length - 5} altri`}
                            size="small"
                            variant="filled"
                            color="secondary"
                            onClick={() => {
                              setPoiDialogTitle(stop.cityName);
                              setPoiDialogList(selectedStopPoi.filter(poi => !isPoiSaved(poi)));
                              setOpenPoiDialog(true);
                            }}
                            sx={{ cursor: 'pointer' }}
                          />
                        )}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Dialog per aggiungere/modificare tappa */}
      <Dialog
        open={openStopDialog}
        onClose={() => setOpenStopDialog(false)}
        maxWidth="sm"
        fullWidth
        scroll="paper"
      >
        <DialogTitle>{editingStop ? 'Modifica Tappa' : 'Nuova Tappa'}</DialogTitle>
        <DialogContent>
          <Autocomplete
            options={cities}
            getOptionLabel={(option) => option.name ? `${option.name}${option.region?.name ? ', ' + option.region.name : ''}` : ''}
            onInputChange={(e, value) => setCitySearch(value)}
            onChange={(e, value) => setStopForm({
              ...stopForm,
              cityName: value?.name || '',
              regionName: value?.region?.name || value?.regionName || ''
            })}
            value={cities.find(c => c.name === stopForm.cityName) || null}
            isOptionEqualToValue={(option, value) => option.name === value?.name}
            renderInput={(params) => (
              <TextField {...params} label="Cerca città" margin="dense" fullWidth />
            )}
            sx={{ mb: 2 }}
          />
          <ItalianDateField
            label="Data visita"
            value={stopForm.stopDate}
            onChange={(e) => setStopForm({ ...stopForm, stopDate: e.target.value })}
            min={trip?.startDate}
            max={trip?.endDate}
            helperText="Formato: gg/mm/aaaa (la data deve essere tra le date del viaggio)"
          />
          <TextField
            margin="dense"
            label="Note"
            fullWidth
            multiline
            rows={3}
            value={stopForm.notes}
            onChange={(e) => setStopForm({ ...stopForm, notes: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenStopDialog(false)}>Annulla</Button>
          <Button onClick={handleSaveStop} variant="contained" disabled={saving} startIcon={<Save />}>
            {saving ? <CircularProgress size={24} /> : 'Salva'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog per tutti i POI */}
      <Dialog
        open={openPoiDialog}
        onClose={() => setOpenPoiDialog(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            backgroundImage: 'linear-gradient(rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.05))'
          }
        }}
      >
        <DialogTitle sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid rgba(79, 195, 247, 0.2)'
        }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            📍 Punti di Interesse - {poiDialogTitle}
          </Typography>
          <IconButton onClick={() => setOpenPoiDialog(false)} size="small">
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          {poiDialogList.length === 0 ? (
            <Typography color="text.secondary" textAlign="center">
              Nessun punto di interesse disponibile
            </Typography>
          ) : (
            <List>
              {poiDialogList.map((poi, index) => {
                const poiKey = `${poi.name}-${poi.latitude}-${poi.longitude}`;
                const isSaving = savingPoi === poiKey;
                const saved = isPoiSaved(poi);
                return (
                  <React.Fragment key={`dialog-poi-${poi.id || poi.externalId || index}`}>
                    <ListItem
                      sx={{
                        borderRadius: 2,
                        '&:hover': { bgcolor: 'rgba(79, 195, 247, 0.1)' },
                        transition: 'all 0.2s',
                        cursor: 'pointer'
                      }}
                      onClick={(e) => handleToggleSavePoi(poi, e)}
                      secondaryAction={
                        <IconButton edge="end" disabled={isSaving}>
                          {isSaving ? (
                            <CircularProgress size={20} />
                          ) : saved ? (
                            <Favorite sx={{ color: '#ff6b35' }} />
                          ) : (
                            <FavoriteBorder />
                          )}
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={poi.name}
                        secondary={poi.description || poi.type || 'Punto di interesse'}
                        primaryTypographyProps={{ fontWeight: 'bold' }}
                      />
                    </ListItem>
                    {index < poiDialogList.length - 1 && <Divider />}
                  </React.Fragment>
                );
              })}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default TripDetail;
