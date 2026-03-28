import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Box, TextField, Button, Typography, Paper, Alert } from '@mui/material';
import { auth } from '../api';

export default function Register() {
  const [formData, setFormData] = useState({ email: '', name: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email.endsWith('@smail.com')) {
      setError('Only @smail.com emails are allowed');
      return;
    }
    try {
      const { data } = await auth.register(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/chat');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Paper elevation={3} sx={{ p: 4, width: '100%', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
          <Typography variant="h4" align="center" sx={{ mb: 3, color: 'white', fontWeight: 'bold' }}>
            SChat Register
          </Typography>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            <TextField
              fullWidth
              label="Email (@smail.com)"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              required
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            <TextField
              fullWidth
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              margin="normal"
              required
              sx={{ bgcolor: 'white', borderRadius: 1 }}
            />
            <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2, bgcolor: '#ff5722', '&:hover': { bgcolor: '#e64a19' } }}>
              Register
            </Button>
            <Typography align="center" sx={{ color: 'white' }}>
              Already have an account? <Link to="/login" style={{ color: '#ffeb3b' }}>Login</Link>
            </Typography>
          </form>
        </Paper>
      </Box>
    </Container>
  );
}
