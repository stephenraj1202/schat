import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Box, TextField, Button, Typography, Paper, Alert, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff, Email, Person, Lock, Chat } from '@mui/icons-material';
import { auth } from '../api';

export default function Register() {
  const [formData, setFormData] = useState({ email: '', name: '', password: '' });
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.name || !formData.email || !formData.password) {
      setError('Please fill in all fields');
      return;
    }
    
    if (formData.name.length < 2) {
      setError('Name must be at least 2 characters long');
      return;
    }
    
    if (!formData.email.endsWith('@smail.com')) {
      setError('Only @smail.com emails are allowed. Please use your organization email.');
      return;
    }
    
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    try {
      const { data } = await auth.register(formData);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/chat');
    } catch (err) {
      const errorMsg = err.response?.data?.error;
      if (errorMsg === 'Email already exists') {
        setError('This email is already registered. Please login instead.');
      } else if (errorMsg?.includes('email')) {
        setError('Invalid email format. Please use a valid @smail.com email.');
      } else {
        setError(errorMsg || 'Registration failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', display: 'flex', alignItems: 'center', py: 2 }}>
      <Container maxWidth="xs">
        <Paper elevation={8} sx={{ p: 3, borderRadius: 2, background: 'rgba(255,255,255,0.95)' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Chat sx={{ fontSize: 40, color: '#f5576c', mb: 1 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', mb: 0.5 }}>
              Join SChat
            </Typography>
            <Typography variant="body2" color="text.secondary">Create your account</Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1, fontSize: '0.875rem' }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
              size="small"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Person fontSize="small" color="action" /></InputAdornment>
              }}
              sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
            />
            <TextField
              fullWidth
              label="Email (@smail.com)"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              margin="normal"
              required
              size="small"
              helperText="Use your @smail.com email"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Email fontSize="small" color="action" /></InputAdornment>
              }}
              sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              margin="normal"
              required
              size="small"
              helperText="Minimum 6 characters"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock fontSize="small" color="action" /></InputAdornment>,
                endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment>
              }}
              sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
            />
            <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ py: 1, borderRadius: 1, fontSize: '0.95rem', fontWeight: 600, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', '&:hover': { background: 'linear-gradient(135deg, #e082ea 0%, #e4465b 100%)' } }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Already have an account? <Link to="/login" style={{ color: '#f5576c', fontWeight: 600, textDecoration: 'none' }}>Sign In</Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
