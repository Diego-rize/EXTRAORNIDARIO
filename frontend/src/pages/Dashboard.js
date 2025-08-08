import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  People as PeopleIcon,
  Explore as ExploreIcon,
  BookOnline as BookOnlineIcon,
  AttachMoney as MoneyIcon
} from '@mui/icons-material';
import axios from 'axios';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeTours: 0,
    totalReservations: 0,
    totalRevenue: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const [customersRes, toursRes, reservationsRes] = await Promise.all([
        axios.get('/customers'),
        axios.get('/tours'),
        axios.get('/reservations')
      ]);

      const totalCustomers = customersRes.data.total || 0;
      const activeTours = toursRes.data.total || 0;
      const totalReservations = reservationsRes.data.total || 0;
      
      // Calculate total revenue from reservations
      const reservations = reservationsRes.data.reservations || [];
      const totalRevenue = reservations.reduce((sum, reservation) => {
        return sum + (reservation.totalPrice || 0);
      }, 0);

      setStats({
        totalCustomers,
        activeTours,
        totalReservations,
        totalRevenue
      });
    } catch (err) {
      console.error('Error fetching stats:', err);
      setError('Error al cargar las estadísticas');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total de Clientes',
      value: stats.totalCustomers,
      icon: <PeopleIcon sx={{ fontSize: 40 }} />,
      color: '#1976d2'
    },
    {
      title: 'Tours Activos',
      value: stats.activeTours,
      icon: <ExploreIcon sx={{ fontSize: 40 }} />,
      color: '#2e7d32'
    },
    {
      title: 'Total de Reservaciones',
      value: stats.totalReservations,
      icon: <BookOnlineIcon sx={{ fontSize: 40 }} />,
      color: '#ed6c02'
    },
    {
      title: 'Ingresos Totales',
      value: `$${stats.totalRevenue.toLocaleString()}`,
      icon: <MoneyIcon sx={{ fontSize: 40 }} />,
      color: '#9c27b0'
    }
  ];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="textSecondary" gutterBottom>
                      {card.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {card.value}
                    </Typography>
                  </Box>
                  <Box sx={{ color: card.color }}>
                    {card.icon}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box mt={4}>
        <Typography variant="h5" gutterBottom>
          Bienvenido al Sistema de Gestión de Reservaciones
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Gestiona tus clientes, tours y reservaciones desde este panel central.
        </Typography>
      </Box>
    </Box>
  );
};

export default Dashboard;
