import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Container, Box, TextField, Button, Typography, Paper, Alert, InputAdornment, IconButton } from '@mui/material';
import { Visibility, VisibilityOff, Email, Lock, Chat } from '@mui/icons-material';
import { auth } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    if (!email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    
    setLoading(true);
    try {
      const { data } = await auth.login({ email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      navigate('/chat');
    } catch (err) {
      const errorMsg = err.response?.data?.error;
      if (errorMsg === 'Invalid credentials') {
        setError('Incorrect email or password. Please try again.');
      } else {
        setError(errorMsg || 'Login failed. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', display: 'flex', alignItems: 'center', py: 2 }}>
      <Container maxWidth="xs">
        <Paper elevation={8} sx={{ p: 3, borderRadius: 2, background: 'rgba(255,255,255,0.95)' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Chat sx={{ fontSize: 40, color: '#667eea', mb: 1 }} />
            <Typography variant="h5" sx={{ fontWeight: 700, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', mb: 0.5 }}>
              Welcome Back
            </Typography>
            <Typography variant="body2" color="text.secondary">Sign in to continue</Typography>
          </Box>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: 1, fontSize: '0.875rem' }}>{error}</Alert>}
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              margin="normal"
              required
              size="small"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Email fontSize="small" color="action" /></InputAdornment>
              }}
              sx={{ mb: 1.5, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
            />
            <TextField
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              margin="normal"
              required
              size="small"
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock fontSize="small" color="action" /></InputAdornment>,
                endAdornment: <InputAdornment position="end"><IconButton size="small" onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}</IconButton></InputAdornment>
              }}
              sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 1 } }}
            />
            <Button type="submit" fullWidth variant="contained" disabled={loading} sx={{ py: 1, borderRadius: 1, fontSize: '0.95rem', fontWeight: 600, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', '&:hover': { background: 'linear-gradient(135deg, #5568d3 0%, #6a3f8f 100%)' } }}>
              {loading ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>
          <Box sx={{ mt: 2, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account? <Link to="/register" style={{ color: '#667eea', fontWeight: 600, textDecoration: 'none' }}>Create Account</Link>
            </Typography>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
