import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Typography, Box, Button, Grid, Card, CardContent } from '@mui/material';
import { Flight, Explore, CalendarMonth, Cloud, Login, PersonAdd, Luggage } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const HomePage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const features = [
    { icon: <Explore sx={{ fontSize: 48 }} />, title: 'Esplora', desc: 'Scopri nuove destinazioni in tutto il mondo' },
    { icon: <CalendarMonth sx={{ fontSize: 48 }} />, title: 'Pianifica', desc: 'Crea itinerari personalizzati per i tuoi viaggi' },
    { icon: <Cloud sx={{ fontSize: 48 }} />, title: 'Meteo', desc: 'Consulta le previsioni meteo delle tue destinazioni' },
    { icon: <Flight sx={{ fontSize: 48 }} />, title: 'Organizza', desc: 'Gestisci tappe, note e punti di interesse' },
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          background: 'linear-gradient(135deg, #0a1929 0%, #1e3a5f 50%, #2c5282 100%)',
          color: 'white',
          py: 12,
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 20% 50%, rgba(79, 195, 247, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 112, 67, 0.1) 0%, transparent 50%)',
            animation: 'pulse 8s ease-in-out infinite'
          },
          '@keyframes pulse': {
            '0%, 100%': { opacity: 1 },
            '50%': { opacity: 0.6 }
          }
        }}
      >
        <Container maxWidth="md" sx={{ position: 'relative', zIndex: 1 }}>
          <Box sx={{
            animation: 'float 3s ease-in-out infinite',
            '@keyframes float': {
              '0%, 100%': { transform: 'translateY(0px)' },
              '50%': { transform: 'translateY(-20px)' }
            }
          }}>
            <Luggage sx={{ fontSize: 80, mb: 2 }} />
          </Box>
          <Typography variant="h2" fontWeight="bold" gutterBottom sx={{
            animation: 'fadeInDown 1s ease-out',
            '@keyframes fadeInDown': {
              from: { opacity: 0, transform: 'translateY(-30px)' },
              to: { opacity: 1, transform: 'translateY(0)' }
            }
          }}>
            Sobolev
          </Typography>
          <Typography variant="h5" sx={{
            mb: 4,
            opacity: 0.9,
            animation: 'fadeInUp 1s ease-out 0.2s backwards',
            '@keyframes fadeInUp': {
              from: { opacity: 0, transform: 'translateY(30px)' },
              to: { opacity: 1, transform: 'translateY(0)' }
            }
          }}>
            Il tuo assistente di viaggio completo. Pianifica, esplora e vivi avventure indimenticabili.
          </Typography>
          <Box sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'center',
            flexWrap: 'wrap',
            animation: 'fadeIn 1s ease-out 0.4s backwards',
            '@keyframes fadeIn': {
              from: { opacity: 0 },
              to: { opacity: 1 }
            }
          }}>
            {isAuthenticated ? (
              <>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/dashboard')}
                  startIcon={<CalendarMonth />}
                  sx={{ boxShadow: '0 4px 14px 0 rgba(255, 112, 67, 0.39)' }}
                >
                  I Miei Viaggi
                </Button>
                <Button variant="outlined" color="inherit" size="large" onClick={() => navigate('/explore')} startIcon={<Explore />}>
                  Esplora
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="contained"
                  color="secondary"
                  size="large"
                  onClick={() => navigate('/register')}
                  startIcon={<PersonAdd />}
                  sx={{ boxShadow: '0 4px 14px 0 rgba(255, 112, 67, 0.39)' }}
                >
                  Registrati
                </Button>
                <Button variant="outlined" color="inherit" size="large" onClick={() => navigate('/login')} startIcon={<Login />}>
                  Accedi
                </Button>
              </>
            )}
          </Box>
        </Container>
      </Box>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" fontWeight="bold" textAlign="center" gutterBottom>
          Tutto ciò di cui hai bisogno
        </Typography>
        <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 6 }}>
          Sobolev ti offre tutti gli strumenti per pianificare il viaggio perfetto
        </Typography>
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card sx={{
                height: '100%',
                textAlign: 'center',
                borderRadius: 3,
                animation: `fadeInUp 0.6s ease-out ${index * 0.1}s backwards`,
                '@keyframes fadeInUp': {
                  from: { opacity: 0, transform: 'translateY(30px)' },
                  to: { opacity: 1, transform: 'translateY(0)' }
                }
              }}>
                <CardContent sx={{ py: 4 }}>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>{feature.icon}</Box>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    {feature.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {feature.desc}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* CTA Section */}
      {!isAuthenticated && (
        <Box sx={{
          background: 'linear-gradient(135deg, #1e3a5f 0%, #0a1929 100%)',
          py: 8,
          position: 'relative',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 50% 50%, rgba(79, 195, 247, 0.1) 0%, transparent 70%)'
          }
        }}>
          <Container maxWidth="md" sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <Typography variant="h4" fontWeight="bold" gutterBottom>
              Pronto a partire?
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
              Registrati gratuitamente e inizia a pianificare il tuo prossimo viaggio
            </Typography>
            <Button
              variant="contained"
              size="large"
              onClick={() => navigate('/register')}
              sx={{ boxShadow: '0 4px 14px 0 rgba(79, 195, 247, 0.39)' }}
            >
              Inizia Ora
            </Button>
          </Container>
        </Box>
      )}
    </Box>
  );
};

export default HomePage;
