import React, { useState } from 'react';
import API from '../services/api';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  Card,
  CardContent,
  Grid
} from '@mui/material';
import { 
  LockOutlined,
  Person as PersonIcon,
  Security as SecurityIcon
} from '@mui/icons-material';

const Login = () => {
  const [showLoginOptions, setShowLoginOptions] = useState(false);
  const [loginType, setLoginType] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleLoginClick = () => {
    setShowLoginOptions(true);
  };

  const handleLoginTypeSelect = (type) => {
    setLoginType(type);
    setShowLoginOptions(false);
    setError('');
    setFormData({ email: '', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await API.post('/auth/login', formData);
      // Prevent users from logging in via admin portal
      if (loginType === 'admin' && !['admin', 'dean', 'hod'].includes(res.data.user.role)) {
        setError('Only admins can login through the admin portal.');
        setLoading(false);
        return;
      }
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToOptions = () => {
    setLoginType('');
    setFormData({ email: '', password: '' });
    setError('');
  };

  const renderLoginOptions = () => (
    <Dialog 
      open={showLoginOptions} 
      onClose={() => setShowLoginOptions(false)}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle sx={{ textAlign: 'center', pb: 1 }}>
        <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>
          Choose Login Type
        </Typography>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1, justifyContent: 'center' }}>
          <Grid item xs={12} sm={6} md={5} lg={4}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(102, 126, 234, 0.4)',
                }
              }}
              onClick={() => handleLoginTypeSelect('user')}
            >
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <PersonIcon sx={{ fontSize: 48, color: 'white', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                  User Login
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  For students, faculty, and staff members
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={5} lg={4}>
            <Card 
              sx={{ 
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                color: 'white',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 8px 25px rgba(245, 87, 108, 0.4)',
                }
              }}
              onClick={() => handleLoginTypeSelect('admin')}
            >
              <CardContent sx={{ textAlign: 'center', py: 3 }}>
                <SecurityIcon sx={{ fontSize: 48, color: 'white', mb: 2 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                  Admin Login
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  For administrators and department heads
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );

  const renderLoginForm = () => (
    <Container maxWidth="sm">
      <Box
        sx={{
          marginTop: 8,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Paper
          elevation={8}
          sx={{
            padding: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: '100%',
            background: loginType === 'admin' 
              ? 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
              : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: 3,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              backgroundColor: 'rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              padding: 2,
              marginBottom: 2,
              border: '1px solid rgba(255, 255, 255, 0.3)',
            }}
          >
            {loginType === 'admin' ? <SecurityIcon sx={{ fontSize: 40 }} /> : <LockOutlined sx={{ fontSize: 40 }} />}
          </Box>
          
          <Typography component="h1" variant="h4" sx={{ mb: 3, fontWeight: 'bold', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
            {loginType === 'admin' ? 'Admin Login' : 'User Login'}
          </Typography>
          
          <Typography variant="body1" sx={{ mb: 3, textAlign: 'center', opacity: 0.9 }}>
            {loginType === 'admin' 
              ? 'Sign in to access administrative features' 
              : 'Sign in to your College Grievance System account'
}
          </Typography>

          {error && (
            <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <TextField
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email Address"
              name="email"
              autoComplete="email"
              autoFocus
              value={formData.email}
              onChange={handleChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.4)',
                    borderWidth: 2,
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.6)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'white',
                    borderWidth: 2,
                  },
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 2,
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontWeight: 500,
                },
                '& .MuiInputBase-input': {
                  color: 'white',
                  fontWeight: 500,
                },
              }}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={formData.password}
              onChange={handleChange}
              sx={{
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.4)',
                    borderWidth: 2,
                  },
                  '&:hover fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.6)',
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: 'white',
                    borderWidth: 2,
                  },
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 2,
                },
                '& .MuiInputLabel-root': {
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontWeight: 500,
                },
                '& .MuiInputBase-input': {
                  color: 'white',
                  fontWeight: 500,
                },
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading}
              sx={{
                mt: 3,
                mb: 2,
                py: 1.5,
                backgroundColor: 'rgba(255, 255, 255, 0.2)',
                color: 'white',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                borderRadius: 2,
                fontWeight: 'bold',
                fontSize: '1.1rem',
                textTransform: 'none',
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.3)',
                  borderColor: 'rgba(255, 255, 255, 0.5)',
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                },
                '&:disabled': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  transform: 'none',
                }
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Sign In'}
            </Button>
            
            <Button
              fullWidth
              variant="text"
              onClick={handleBackToOptions}
              sx={{
                color: 'rgba(255, 255, 255, 0.8)',
                fontWeight: 500,
                textTransform: 'none',
                '&:hover': {
                  color: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: 2,
                }
              }}
            >
              Back to Login Options
            </Button>
            
            {loginType === 'user' && (
              <Button
                fullWidth
                variant="text"
                onClick={() => navigate('/register')}
                sx={{
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontWeight: 500,
                  textTransform: 'none',
                  '&:hover': {
                    color: 'white',
                    backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    borderRadius: 2,
                  }
                }}
              >
                Don't have an account? Sign Up
              </Button>
            )}
          </Box>
        </Paper>
      </Box>
    </Container>
  );

  return (
    <>
      {!loginType ? (
        <Container maxWidth="sm">
          <Box
            sx={{
              marginTop: 8,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <Paper
              elevation={8}
              sx={{
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                width: '100%',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                borderRadius: 3,
                boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  padding: 2,
                  marginBottom: 2,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              >
                <LockOutlined sx={{ fontSize: 40 }} />
              </Box>
              
              <Typography component="h1" variant="h4" sx={{ mb: 3, fontWeight: 'bold', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                Welcome to CGS
              </Typography>
              
              <Typography variant="body1" sx={{ mb: 3, textAlign: 'center', opacity: 0.9 }}>
                College Grievance System - Choose your login type
              </Typography>

              <Button
                fullWidth
                variant="contained"
                onClick={handleLoginClick}
                sx={{
                  mt: 3,
                  mb: 2,
                  py: 1.5,
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  color: 'white',
                  border: '2px solid rgba(255, 255, 255, 0.3)',
                  borderRadius: 2,
                  fontWeight: 'bold',
                  fontSize: '1.1rem',
                  textTransform: 'none',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.3)',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 8px 25px rgba(0,0,0,0.2)',
                  }
                }}
              >
                Login
              </Button>
            </Paper>
          </Box>
        </Container>
      ) : (
        renderLoginForm()
      )}
      
      {renderLoginOptions()}
    </>
  );
};

export default Login;
