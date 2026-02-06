import React, { useState, useEffect, useCallback } from 'react';
import {
  Container, Typography, Box, TextField, Grid, Card, CardContent,
  Chip, CircularProgress, Alert, InputAdornment, Paper, Dialog, DialogTitle,
  DialogContent, IconButton, List, ListItem, ListItemText, Divider
} from '@mui/material';
import { Search, LocationOn, WbSunny, Thermostat, Water, Close, History, Delete, Favorite, FavoriteBorder } from '@mui/icons-material';
import { citiesAPI, tagsAPI, weatherAPI, poiAPI, searchHistoryAPI, userPoisAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ExplorePage = () => {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [cities, setCities] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedCity, setSelectedCity] = useState(null);
  const [cityWeather, setCityWeather] = useState(null);
  const [cityPoi, setCityPoi] = useState([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);
  const [openPoiDialog, setOpenPoiDialog] = useState(false);
  const [selectedPoiList, setSelectedPoiList] = useState([]);
  const [poiDialogTitle, setPoiDialogTitle] = useState('');
  const [userPois, setUserPois] = useState([]);
  const [savingPoi, setSavingPoi] = useState(null);

  const fetchTags = async () => {
    try {
      const response = await tagsAPI.getAll();
      setTags(response.data || []);
    } catch (err) {
      console.error('Error fetching tags:', err);
      // Non mostrare errore all'utente per i tag, è opzionale
    }
  };

  const fetchSearchHistory = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await searchHistoryAPI.get();
      setSearchHistory(response.data || []);
    } catch (err) {
      console.error('Error fetching search history:', err);
    }
  };

  const fetchUserPois = async () => {
    if (!isAuthenticated) return;
    try {
      const response = await userPoisAPI.getAll();
      setUserPois(response.data || []);
    } catch (err) {
      console.error('Error fetching user POIs:', err);
    }
  };

  const clearSearchHistory = async () => {
    try {
      await searchHistoryAPI.clear();
      setSearchHistory([]);
    } catch (err) {
      console.error('Error clearing search history:', err);
    }
  };

  const searchCities = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await citiesAPI.search(searchQuery);
      setCities(response.data || []);
    } catch (err) {
      console.error('Search error:', err);
      const errorMsg = err.response?.data?.message || 'Errore nella ricerca delle città';
      setError(errorMsg);
      setCities([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    fetchTags();
    fetchSearchHistory();
    fetchUserPois();
    // fetchSearchHistory è stabile e non causa re-render infiniti
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const timer = setTimeout(() => searchCities(), 300);
      return () => clearTimeout(timer);
    } else if (searchQuery.length === 0 && !selectedTag) {
      setCities([]);
    }
  }, [searchQuery, searchCities, selectedTag]);

  const handleTagClick = async (tag) => {
    try {
      setSelectedTag(tag);
      setLoading(true);
      setError('');
      const response = await citiesAPI.filterByTags([tag.name]);
      setCities(response.data || []);
    } catch (err) {
      console.error('Tag filter error:', err);
      const errorMsg = err.response?.data?.message || 'Errore nel caricamento delle città per questo tag';
      setError(errorMsg);
      setCities([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCityClick = async (city) => {
    setSelectedCity(city);
    if (isAuthenticated) {
      try {
        setLoadingDetails(true);
        const cityName = city.name;
        const regionName = city.regionName || city.region?.name;
        const [weatherRes, poiRes] = await Promise.all([
          weatherAPI.getByCity(cityName, regionName).catch((err) => {
            console.error('Weather fetch error:', err);
            return null;
          }),
          poiAPI.getByCity(cityName, regionName).catch((err) => {
            console.error('POI fetch error:', err);
            return null;
          })
        ]);
        setCityWeather(weatherRes?.data || null);
        setCityPoi(poiRes?.data || []);
        fetchSearchHistory(); // Aggiorna la history dopo la ricerca
      } catch (err) {
        console.error('Error loading city details:', err);
      } finally {
        setLoadingDetails(false);
      }
    }
  };

  const handleOpenPoiDialog = (poiList, cityName) => {
    setSelectedPoiList(poiList);
    setPoiDialogTitle(cityName);
    setOpenPoiDialog(true);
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
    } finally {
      setSavingPoi(null);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        🌍 Esplora Destinazioni
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Cerca città o filtra per categoria per scoprire nuove destinazioni
      </Typography>

      {/* Search Bar */}
      <TextField
        fullWidth
        placeholder="Cerca una città..."
        value={searchQuery}
        onChange={(e) => { setSearchQuery(e.target.value); setSelectedTag(null); }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <Search />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 3 }}
      />

      {/* Search History */}
      {isAuthenticated && searchHistory.length > 0 && (
        <Paper sx={{ p: 2, mb: 3, borderRadius: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2" fontWeight="bold" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <History /> Ricerche Recenti
            </Typography>
            <IconButton size="small" onClick={clearSearchHistory} color="error">
              <Delete fontSize="small" />
            </IconButton>
          </Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {searchHistory.slice(0, 10).map((item, index) => (
              <Chip
                key={`history-${item.id || index}`}
                label={item.query || item.cityName || item}
                size="small"
                variant="outlined"
                onClick={() => {
                  if (item.query) setSearchQuery(item.query);
                  else if (item.cityName) setSearchQuery(item.cityName);
                }}
                sx={{ cursor: 'pointer' }}
              />
            ))}
          </Box>
        </Paper>
      )}

      {/* Tags */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
          Filtra per categoria:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          {tags.map((tag) => (
            <Chip
              key={tag.id}
              label={tag.name}
              onClick={() => handleTagClick(tag)}
              color={selectedTag?.id === tag.id ? 'primary' : 'default'}
              variant={selectedTag?.id === tag.id ? 'filled' : 'outlined'}
              sx={{ cursor: 'pointer' }}
            />
          ))}
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {/* Cities Grid */}
          <Grid item xs={12} md={selectedCity ? 6 : 12}>
            <Grid container spacing={2}>
              {cities.map((city, index) => (
                <Grid item xs={12} sm={6} md={selectedCity ? 6 : 4} key={city.id}>
                  <Card
                    sx={{
                      cursor: 'pointer',
                      borderRadius: 3,
                      border: selectedCity?.id === city.id ? '2px solid' : 'none',
                      borderColor: 'primary.main',
                      transition: 'all 0.2s',
                      animation: `fadeInScale 0.4s ease-out ${index * 0.05}s backwards`,
                      '@keyframes fadeInScale': {
                        from: { opacity: 0, transform: 'scale(0.95)' },
                        to: { opacity: 1, transform: 'scale(1)' }
                      }
                    }}
                    onClick={() => handleCityClick(city)}
                  >
                    <CardContent>
                      <Typography variant="h6" fontWeight="bold" gutterBottom>
                        {city.name}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 1 }}>
                        <LocationOn fontSize="small" color="primary" />
                        <Typography variant="body2" color="text.secondary">
                          {[city.region?.name, city.region?.country?.name].filter(Boolean).join(' • ')}
                        </Typography>
                      </Box>
                      {city.tags && city.tags.length > 0 && (
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {city.tags.slice(0, 3).map((tag, index) => (
                            <Chip
                              key={`city-${city.id}-tag-${tag.id || index}`}
                              label={typeof tag === 'string' ? tag : tag.name}
                              size="small"
                              variant="outlined"
                              color="primary"
                            />
                          ))}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
            {cities.length === 0 && !loading && (
              <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                <Typography color="text.secondary">
                  {searchQuery || selectedTag ? 'Nessuna città trovata' : 'Cerca una città o seleziona una categoria'}
                </Typography>
              </Paper>
            )}
          </Grid>

          {/* City Details Panel */}
          {selectedCity && (
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 100 }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  {selectedCity.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
                  <LocationOn fontSize="small" color="primary" />
                  <Typography variant="body1" color="text.secondary">
                    {[selectedCity.region?.name, selectedCity.region?.country?.name].filter(Boolean).join(' • ')}
                  </Typography>
                </Box>

                {!isAuthenticated && (
                  <Alert severity="info" sx={{ mt: 2 }}>
                    Effettua il login per vedere meteo e punti di interesse
                  </Alert>
                )}

                {loadingDetails && <CircularProgress sx={{ mt: 2 }} />}

                {isAuthenticated && cityWeather && (
                  <Box sx={{
                    mt: 3,
                    p: 2,
                    background: 'linear-gradient(135deg, rgba(79, 195, 247, 0.1) 0%, rgba(79, 195, 247, 0.2) 100%)',
                    borderRadius: 2,
                    border: '1px solid rgba(79, 195, 247, 0.3)'
                  }}>
                    <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }} color="primary">
                      <WbSunny /> Meteo Attuale
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Thermostat /> {cityWeather.temperature}°C
                      </Typography>
                      <Typography sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Water /> Umidità: {cityWeather.humidity}%
                      </Typography>
                      <Typography>{cityWeather.description}</Typography>
                    </Box>
                  </Box>
                )}

                {isAuthenticated && userPois.length > 0 && (
                  <Box sx={{ mt: 3 }}>
                    {/* POI Preferiti Salvati */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="h6" gutterBottom sx={{ color: '#ff6b35', fontWeight: 'bold' }}>⭐ Punti di Interesse Preferiti</Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {userPois.slice(0, 5).map((poi, index) => {
                          return (
                            <Chip
                              key={`explore-user-poi-${poi.id || index}`}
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
                            onClick={() => handleOpenPoiDialog(userPois, 'Preferiti')}
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                )}

                {isAuthenticated && cityPoi.length > 0 && (
                  <Box sx={{ mt: 3 }}>
                    {/* POI della Città - escludo quelli già nei preferiti */}
                    <Typography variant="h6" gutterBottom color="primary">📍 Punti di Interesse</Typography>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                      {cityPoi.filter(poi => !isPoiSaved(poi)).slice(0, 8).map((poi, index) => {
                        const poiKey = `${poi.name}-${poi.latitude}-${poi.longitude}`;
                        const isSaving = savingPoi === poiKey;
                        return (
                          <Chip
                            key={`explore-${selectedCity.id}-poi-${poi.id || poi.externalId || index}`}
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
                      {cityPoi.filter(poi => !isPoiSaved(poi)).length > 8 && (
                        <Chip
                          label={`+${cityPoi.filter(poi => !isPoiSaved(poi)).length - 8} altri`}
                          sx={{ cursor: 'pointer' }}
                          variant="filled"
                          color="secondary"
                          size="small"
                          onClick={() => handleOpenPoiDialog(cityPoi.filter(poi => !isPoiSaved(poi)), selectedCity.name)}
                        />
                      )}
                    </Box>
                  </Box>
                )}
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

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
          {selectedPoiList.length === 0 ? (
            <Typography color="text.secondary" textAlign="center">
              Nessun punto di interesse disponibile
            </Typography>
          ) : (
            <List>
              {selectedPoiList.map((poi, index) => {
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
                    {index < selectedPoiList.length - 1 && <Divider />}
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

export default ExplorePage;
