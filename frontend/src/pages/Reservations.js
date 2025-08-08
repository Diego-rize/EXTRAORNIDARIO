import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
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
  Chip,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Cancel as CancelIcon
} from '@mui/icons-material';
import axios from 'axios';

const Reservations = () => {
  const [reservations, setReservations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingReservation, setEditingReservation] = useState(null);
  const [formData, setFormData] = useState({
    customer: '',
    tour: '',
    tourDate: '',
    numberOfPeople: '',
    paymentMethod: '',
    participants: []
  });

  const statusOptions = ['pending', 'confirmed', 'cancelled', 'completed'];
  const paymentMethods = ['credit_card', 'debit_card', 'cash', 'bank_transfer'];

  const statusLabels = {
    'pending': 'Pendiente',
    'confirmed': 'Confirmada',
    'cancelled': 'Cancelada',
    'completed': 'Completada'
  };

  const paymentMethodLabels = {
    'credit_card': 'Tarjeta de Crédito',
    'debit_card': 'Tarjeta de Débito',
    'cash': 'Efectivo',
    'bank_transfer': 'Transferencia Bancaria'
  };

  useEffect(() => {
    fetchReservations();
    fetchCustomers();
    fetchTours();
  }, [page, rowsPerPage, search, status]);

  const fetchReservations = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/reservations?page=${page + 1}&limit=${rowsPerPage}&search=${search}&status=${status}`);
      setReservations(response.data.reservations);
      setTotal(response.data.total);
    } catch (err) {
      console.error('Error fetching reservations:', err);
      setError('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomers = async () => {
    try {
      const response = await axios.get('/customers?limit=100');
      setCustomers(response.data.customers);
    } catch (err) {
      console.error('Error fetching customers:', err);
    }
  };

  const fetchTours = async () => {
    try {
      const response = await axios.get('/tours?limit=100');
      setTours(response.data.tours);
    } catch (err) {
      console.error('Error fetching tours:', err);
    }
  };

  const handleSubmit = async () => {
    // Validación del lado del cliente
    if (!formData.customer || !formData.tour || !formData.tourDate || 
        !formData.numberOfPeople || !formData.paymentMethod) {
      setError('Por favor completa todos los campos requeridos');
      return;
    }

    if (formData.numberOfPeople <= 0) {
      setError('El número de personas debe ser mayor a 0');
      return;
    }

    // Validar que la fecha no sea en el pasado
    const selectedDate = new Date(formData.tourDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (selectedDate < today) {
      setError('La fecha del tour no puede ser en el pasado');
      return;
    }

    try {
      if (editingReservation) {
        await axios.put(`/reservations/${editingReservation._id}`, formData);
      } else {
        await axios.post('/reservations', formData);
      }
      setDialogOpen(false);
      setEditingReservation(null);
      resetForm();
      fetchReservations();
      setError(''); // Limpiar errores anteriores
    } catch (err) {
      console.error('Error saving reservation:', err);
      const errorMessage = err.response?.data?.message || 'Error al guardar la reservación';
      setError(errorMessage);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta reservación?')) {
      try {
        await axios.delete(`/reservations/${id}`);
        fetchReservations();
      } catch (err) {
        console.error('Error deleting reservation:', err);
        setError('Error al eliminar la reservación');
      }
    }
  };

  const handleCancel = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres cancelar esta reservación?')) {
      try {
        await axios.patch(`/reservations/${id}/cancel`);
        fetchReservations();
      } catch (err) {
        console.error('Error cancelling reservation:', err);
        setError('Error al cancelar la reservación');
      }
    }
  };

  const handleEdit = (reservation) => {
    setEditingReservation(reservation);
    setFormData({
      customer: reservation.customer._id,
      tour: reservation.tour._id,
      tourDate: reservation.tourDate.split('T')[0],
      numberOfPeople: reservation.numberOfPeople,
      paymentMethod: reservation.paymentMethod,
      participants: reservation.participants || []
    });
    setDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      customer: '',
      tour: '',
      tourDate: '',
      numberOfPeople: '',
      paymentMethod: '',
      participants: []
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'success';
      case 'cancelled': return 'error';
      case 'completed': return 'info';
      default: return 'default';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  const formatCurrency = (amount, currency) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD'
    }).format(amount);
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Reservaciones</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingReservation(null);
            resetForm();
            setDialogOpen(true);
          }}
        >
          Agregar Reservación
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Buscar reservaciones..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Estado</InputLabel>
              <Select
                value={status}
                label="Estado"
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="">Todos los Estados</MenuItem>
                {statusOptions.map((status) => (
                  <MenuItem key={status} value={status}>{statusLabels[status]}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Cliente</TableCell>
                <TableCell>Tour</TableCell>
                <TableCell>Fecha</TableCell>
                <TableCell>Personas</TableCell>
                <TableCell>Precio Total</TableCell>
                <TableCell>Estado</TableCell>
                <TableCell>Pago</TableCell>
                <TableCell>Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    <CircularProgress />
                  </TableCell>
                </TableRow>
              ) : reservations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center">
                    No se encontraron reservaciones
                  </TableCell>
                </TableRow>
              ) : (
                reservations.map((reservation) => (
                  <TableRow key={reservation._id}>
                    <TableCell>
                      {reservation.customer?.firstName} {reservation.customer?.lastName}
                    </TableCell>
                    <TableCell>{reservation.tour?.name}</TableCell>
                    <TableCell>{formatDate(reservation.tourDate)}</TableCell>
                    <TableCell>{reservation.numberOfPeople}</TableCell>
                    <TableCell>
                      {formatCurrency(reservation.totalPrice, reservation.currency)}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={statusLabels[reservation.status] || reservation.status}
                        color={getStatusColor(reservation.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={reservation.paymentStatus === 'paid' ? 'Pagado' : 'Pendiente'}
                        color={reservation.paymentStatus === 'paid' ? 'success' : 'warning'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleEdit(reservation)}>
                        <EditIcon />
                      </IconButton>
                      {reservation.status !== 'cancelled' && (
                        <IconButton onClick={() => handleCancel(reservation._id)}>
                          <CancelIcon />
                        </IconButton>
                      )}
                      <IconButton onClick={() => handleDelete(reservation._id)}>
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={total}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingReservation ? 'Editar Reservación' : 'Agregar Nueva Reservación'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 1 }}>
            <FormControl fullWidth required>
              <InputLabel>Cliente</InputLabel>
              <Select
                name="customer"
                value={formData.customer}
                label="Cliente"
                onChange={handleChange}
              >
                {customers.map((customer) => (
                  <MenuItem key={customer._id} value={customer._id}>
                    {customer.firstName} {customer.lastName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Tour</InputLabel>
              <Select
                name="tour"
                value={formData.tour}
                label="Tour"
                onChange={handleChange}
              >
                {tours.map((tour) => (
                  <MenuItem key={tour._id} value={tour._id}>
                    {tour.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              name="tourDate"
              label="Fecha del Tour"
              type="date"
              value={formData.tourDate}
              onChange={handleChange}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              name="numberOfPeople"
              label="Número de Personas"
              type="number"
              value={formData.numberOfPeople}
              onChange={handleChange}
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Método de Pago</InputLabel>
              <Select
                name="paymentMethod"
                value={formData.paymentMethod}
                label="Método de Pago"
                onChange={handleChange}
              >
                {paymentMethods.map((method) => (
                  <MenuItem key={method} value={method}>
                    {paymentMethodLabels[method]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancelar</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingReservation ? 'Actualizar' : 'Crear'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Reservations;
