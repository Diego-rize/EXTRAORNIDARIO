import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  CardMedia,
  Chip,
  IconButton,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Rating
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  LocationOn as LocationIcon,
  AccessTime as TimeIcon,
  AttachMoney as PriceIcon
} from '@mui/icons-material';
import axios from 'axios';

const Tours = () => {
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTour, setEditingTour] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    price: '',
    maxCapacity: '',
    location: {
      city: '',
      country: ''
    },
    category: '',
    difficulty: '',
    included: [],
    notIncluded: [],
    requirements: []
  });

  const categories = ['Adventure', 'Cultural', 'Relaxation', 'Educational', 'Food', 'Nature'];
  const difficulties = ['Easy', 'Moderate', 'Difficult', 'Expert'];

  const categoryLabels = {
    'Adventure': 'Aventura',
    'Cultural': 'Cultural',
    'Relaxation': 'Relajación',
    'Educational': 'Educativo',
    'Food': 'Gastronomía',
    'Nature': 'Naturaleza'
  };

  const difficultyLabels = {
    'Easy': 'Fácil',
    'Moderate': 'Moderado',
    'Difficult': 'Difícil',
    'Expert': 'Experto'
  };

  useEffect(() => {
    fetchTours();
  }, [page, search, category, difficulty]);

  const fetchTours = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/tours?page=${page}&search=${search}&category=${category}&difficulty=${difficulty}`);
      setTours(response.data.tours);
      setTotal(response.data.total);
    } catch (err) {
      console.error('Error fetching tours:', err);
      setError('Error al cargar los tours');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    // Validación del lado del cliente
    if (!formData.name || !formData.description || !formData.duration || 
        !formData.price || !formData.maxCapacity || !formData.category || 
        !formData.difficulty || !formData.location.city || !formData.location.country) {
      setError('Por favor completa todos los campos requeridos');
      return;
    }

    if (formData.duration <= 0 || formData.price <= 0 || formData.maxCapacity <= 0) {
      setError('Los valores numéricos deben ser mayores a 0');
      return;
    }

    try {
      if (editingTour) {
        await axios.put(`/tours/${editingTour._id}`, formData);
      } else {
        await axios.post('/tours', formData);
      }
      setDialogOpen(false);
      setEditingTour(null);
      resetForm();
      fetchTours();
      setError(''); // Limpiar errores anteriores
    } catch (err) {
      console.error('Error saving tour:', err);
      const errorMessage = err.response?.data?.message || 'Error al guardar el tour';
      setError(errorMessage);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este tour?')) {
      try {
        await axios.delete(`/tours/${id}`);
        fetchTours();
      } catch (err) {
        console.error('Error deleting tour:', err);
        setError('Error al eliminar el tour');
      }
    }
  };

  const handleEdit = (tour) => {
    setEditingTour(tour);
    setFormData({
      name: tour.name,
      description: tour.description,
      duration: tour.duration,
      price: tour.price,
      maxCapacity: tour.maxCapacity,
      location: tour.location,
      category: tour.category,
      difficulty: tour.difficulty,
      included: tour.included || [],
      notIncluded: tour.notIncluded || [],
      requirements: tour.requirements || []
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      duration: '',
      price: '',
      maxCapacity: '',
      location: {
        city: '',
        country: ''
      },
      category: '',
      difficulty: '',
      included: [],
      notIncluded: [],
      requirements: []
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'Easy': return 'success';
      case 'Moderate': return 'warning';
      case 'Difficult': return 'error';
      case 'Expert': return 'error';
      default: return 'default';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'Adventure': return 'error';
      case 'Cultural': return 'primary';
      case 'Relaxation': return 'success';
      case 'Educational': return 'info';
      case 'Food': return 'warning';
      case 'Nature': return 'success';
      default: return 'default';
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Tours</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingTour(null);
            resetForm();
            setDialogOpen(true);
          }}
        >
          Agregar Tour
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              placeholder="Buscar tours..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Categoría</InputLabel>
              <Select
                value={category}
                label="Categoría"
                onChange={(e) => setCategory(e.target.value)}
              >
                <MenuItem value="">Todas las Categorías</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>{categoryLabels[cat]}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Dificultad</InputLabel>
              <Select
                value={difficulty}
                label="Dificultad"
                onChange={(e) => setDifficulty(e.target.value)}
              >
                <MenuItem value="">Todas las Dificultades</MenuItem>
                {difficulties.map((diff) => (
                  <MenuItem key={diff} value={diff}>{difficultyLabels[diff]}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {tours.map((tour) => (
            <Grid item xs={12} sm={6} md={4} key={tour._id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={tour.images?.[0]?.url || 'https://via.placeholder.com/300x200?text=Tour+Image'}
                  alt={tour.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h6" component="h2">
                    {tour.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {tour.description.substring(0, 100)}...
                  </Typography>
                  
                                     <Box sx={{ mb: 2 }}>
                     <Chip
                       label={categoryLabels[tour.category] || tour.category}
                       color={getCategoryColor(tour.category)}
                       size="small"
                       sx={{ mr: 1 }}
                     />
                     <Chip
                       label={difficultyLabels[tour.difficulty] || tour.difficulty}
                       color={getDifficultyColor(tour.difficulty)}
                       size="small"
                     />
                   </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <LocationIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {tour.location.city}, {tour.location.country}
                    </Typography>
                  </Box>

                                     <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                     <TimeIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                     <Typography variant="body2" color="text.secondary">
                       {tour.duration} horas
                     </Typography>
                   </Box>

                   <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                     <PriceIcon sx={{ fontSize: 16, mr: 0.5, color: 'text.secondary' }} />
                     <Typography variant="body2" color="text.secondary">
                       ${tour.price} USD
                     </Typography>
                   </Box>

                  {tour.rating && (
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Rating value={tour.rating.average} readOnly size="small" />
                      <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                        ({tour.rating.count})
                      </Typography>
                    </Box>
                  )}
                </CardContent>
                <CardActions>
                  <IconButton onClick={() => handleEdit(tour)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(tour._id)}>
                    <DeleteIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingTour ? 'Editar Tour' : 'Agregar Nuevo Tour'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
            <TextField
              name="name"
              label="Nombre del Tour"
              value={formData.name}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              name="duration"
              label="Duración (horas)"
              type="number"
              value={formData.duration}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              name="price"
              label="Precio"
              type="number"
              value={formData.price}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              name="maxCapacity"
              label="Capacidad Máxima"
              type="number"
              value={formData.maxCapacity}
              onChange={handleChange}
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Categoría</InputLabel>
              <Select
                name="category"
                value={formData.category}
                label="Categoría"
                onChange={handleChange}
              >
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>{categoryLabels[cat]}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Dificultad</InputLabel>
              <Select
                name="difficulty"
                value={formData.difficulty}
                label="Dificultad"
                onChange={handleChange}
              >
                {difficulties.map((diff) => (
                  <MenuItem key={diff} value={diff}>{difficultyLabels[diff]}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              name="location.city"
              label="Ciudad"
              value={formData.location.city}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              name="location.country"
              label="País"
              value={formData.location.country}
              onChange={handleChange}
              fullWidth
              required
            />
            <TextField
              name="description"
              label="Descripción"
              multiline
              rows={4}
              value={formData.description}
              onChange={handleChange}
              fullWidth
              required
              sx={{ gridColumn: '1 / -1' }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingTour ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Tours;
