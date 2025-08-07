import React, { useEffect, useState } from 'react';
import API from '../services/api';
import GrievanceCard from '../components/GrievanceCard';
import { 
  Container, 
  Typography, 
  Box, 
  Grid, 
  Card, 
  CardContent, 
  CircularProgress,
  Alert,
  Button,
  Chip,
  Avatar
} from '@mui/material';
import { 
  Dashboard as DashboardIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Pending as PendingIcon,
  Add as AddIcon,
  AdminPanelSettings as AdminIcon,
  School as SchoolIcon,
  Person as PersonIcon,
  Logout as LogoutIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const updateUser = () => {
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };
    updateUser();
    window.addEventListener('storage', updateUser);
    return () => window.removeEventListener('storage', updateUser);
  }, []);

  useEffect(() => {
    fetchGrievances();
  }, []);

  const fetchGrievances = async () => {
    try {
      setLoading(true);
      const res = await API.get('/grievances');
      setGrievances(res.data);
    } catch (err) {
      setError('Failed to fetch grievances. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  const getStatusCount = (status) => {
    return grievances.filter(g => g.status === status).length;
  };

  const getCategoryCount = (category) => {
    return grievances.filter(g => g.category === category).length;
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'admin':
      case 'dean':
        return <AdminIcon />;
      case 'hod':
        return <SchoolIcon />;
      default:
        return <PersonIcon />;
    }
  };

  const getRoleDescription = (role) => {
    switch (role) {
      case 'admin':
      case 'dean':
        return 'You can view all grievances from any user';
      case 'hod':
        return 'You can view student and faculty grievances only';
      case 'student':
      case 'faculty':
      case 'staff':
      default:
        return 'You can view and submit your own grievances';
    }
  };

  const getAccessibleCategories = (role) => {
    switch (role) {
      case 'admin':
      case 'dean':
        return ['student', 'faculty', 'staff', 'network', 'security'];
      case 'hod':
        return ['student', 'faculty'];
      default:
        return [role];
    }
  };

  // Filter grievances for display
  let displayedGrievances = grievances;
  if (selectedCategory !== 'all') {
    displayedGrievances = grievances.filter(g => g.category === selectedCategory);
  }

  const stats = [
    {
      title: 'Total Grievances',
      value: grievances.length,
      icon: <AssignmentIcon sx={{ fontSize: 40, color: '#667eea' }} />,
      color: '#667eea',
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    },
    {
      title: 'Pending',
      value: getStatusCount('Pending'),
      icon: <PendingIcon sx={{ fontSize: 40, color: '#ff9800' }} />,
      color: '#ff9800',
      gradient: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)'
    },
    {
      title: 'Resolved',
      value: getStatusCount('Resolved'),
      icon: <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50' }} />,
      color: '#4caf50',
      gradient: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)'
    },
    {
      title: 'In Progress',
      value: getStatusCount('In Progress'),
      icon: <DashboardIcon sx={{ fontSize: 40, color: '#2196f3' }} />,
      color: '#2196f3',
      gradient: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)'
    }
  ];

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} sx={{ color: '#667eea' }} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Avatar sx={{ 
            mr: 2, 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            width: 64,
            height: 64,
            boxShadow: '0 4px 20px rgba(102, 126, 234, 0.3)'
          }}>
            {getRoleIcon(user?.role)}
          </Avatar>
          <Box>
            <Typography variant="h3" sx={{ 
              fontWeight: 'bold', 
              color: '#2c3e50',
              textShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
              Welcome, {user?.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ fontSize: '1.1rem' }}>
              {getRoleDescription(user?.role)}
            </Typography>
          </Box>
        </Box>
        {/* Admin/dean/hod logout button always visible for admin, dean, or hod */}
        {(user?.role === 'admin' || user?.role === 'dean' || user?.role === 'hod') && (
          <Button
            variant="outlined"
            color="error"
            startIcon={<LogoutIcon />}
            onClick={handleLogout}
            sx={{ fontWeight: 'bold', borderRadius: 3 }}
          >
            Logout
          </Button>
        )}
      </Box>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => navigate('/submit')}
        sx={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: 3,
          px: 4,
          py: 1.5,
          fontWeight: 'bold',
          fontSize: '1.1rem',
          textTransform: 'none',
          boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
          '&:hover': {
            background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
            transform: 'translateY(-2px)',
            boxShadow: '0 12px 35px rgba(102, 126, 234, 0.4)',
          }
        }}
      >
        Submit New Grievance
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              elevation={4}
              sx={{
                height: '100%',
                background: stat.gradient,
                color: 'white',
                borderRadius: 3,
                overflow: 'hidden',
                position: 'relative',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
                  transition: 'all 0.3s ease'
                },
              }}
            >
              <CardContent sx={{ textAlign: 'center', py: 4, position: 'relative', zIndex: 1 }}>
                <Box sx={{ mb: 2 }}>
                  {stat.icon}
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 'bold', mb: 1, textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>
                  {stat.value}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 500, opacity: 0.9 }}>
                  {stat.title}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Category Breakdown */}
      <Card elevation={4} sx={{ 
        mb: 4, 
        borderRadius: 3,
        background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
        border: '1px solid rgba(102, 126, 234, 0.1)'
      }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5" sx={{ mb: 3, fontWeight: 'bold', color: '#2c3e50' }}>
            Grievances by Category
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <Chip
              key="all"
              label="All Grievances"
              variant={selectedCategory === 'all' ? 'outlined' : 'filled'}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                px: 2,
                py: 1,
                border: selectedCategory === 'all' ? '2px solid #667eea' : undefined,
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                }
              }}
              onClick={() => setSelectedCategory('all')}
            />
            {getAccessibleCategories(user?.role).map((category) => (
              <Chip
                key={category}
                label={`${category.charAt(0).toUpperCase() + category.slice(1)}: ${getCategoryCount(category)}`}
                variant={selectedCategory === category ? 'outlined' : 'filled'}
                sx={{
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  px: 2,
                  py: 1,
                  border: selectedCategory === category ? '2px solid #667eea' : undefined,
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)',
                  }
                }}
                onClick={() => setSelectedCategory(category)}
              />
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Grievances List */}
      <Box>
        <Typography variant="h4" sx={{ 
          mb: 3, 
          fontWeight: 'bold', 
          color: '#2c3e50',
          textShadow: '0 2px 4px rgba(0,0,0,0.1)'
        }}>
          Recent Grievances
        </Typography>
        {displayedGrievances.length === 0 ? (
          <Card elevation={4} sx={{ 
            p: 6, 
            textAlign: 'center', 
            borderRadius: 3,
            background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
            border: '1px solid rgba(102, 126, 234, 0.1)'
          }}>
            <Typography variant="h5" color="text.secondary" sx={{ mb: 2, fontWeight: 'bold' }}>
              No grievances found
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              Start by submitting your first grievance
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/submit')}
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 2,
                px: 3,
                py: 1.5,
                fontWeight: 'bold',
                textTransform: 'none',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                  transform: 'translateY(-2px)',
                }
              }}
            >
              Submit First Grievance
            </Button>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {displayedGrievances.map((grievance) => (
              <Grid item xs={12} key={grievance._id}>
                <GrievanceCard 
                  grievance={grievance} 
                  onStatusUpdate={fetchGrievances}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Box>
    </Container>
  );
}

export default Dashboard;
