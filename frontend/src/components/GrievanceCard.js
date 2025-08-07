import React, { useState } from 'react';
import API from '../services/api';
import { 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  Box, 
  Avatar,
  Divider,
  FormControl,
  Select,
  MenuItem,
  Button,
  Alert,
  CircularProgress,
  IconButton
} from '@mui/material';
import { 
  Assignment as AssignmentIcon,
  Schedule as ScheduleIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Edit as EditIcon,
  AttachFile as AttachFileIcon,
  Download as DownloadIcon,
  Image as ImageIcon,
  PictureAsPdf as PdfIcon,
  Description as DescriptionIcon
} from '@mui/icons-material';

function GrievanceCard({ grievance, onStatusUpdate }) {
  const [status, setStatus] = useState(grievance.status || 'Pending');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [user, setUser] = useState(null);

  React.useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const canUpdateStatus = user && ['admin', 'dean', 'hod'].includes(user.role);

  const handleStatusChange = async (newStatus) => {
    if (!canUpdateStatus) return;
    
    setLoading(true);
    setError('');
    setSuccess('');
    
    try {
      await API.put(`/grievances/${grievance._id}/status`, { status: newStatus });
      setStatus(newStatus);
      setSuccess('Status updated successfully!');
      if (onStatusUpdate) {
        onStatusUpdate();
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
      setTimeout(() => setError(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadAttachment = async (filename) => {
    try {
      const response = await API.get(`/grievances/attachments/${grievance._id}/${filename}`, {
        responseType: 'blob'
      });
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Find the original filename
      const attachment = grievance.attachments.find(att => att.filename === filename);
      link.setAttribute('download', attachment ? attachment.originalName : filename);
      
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
      setError('Failed to download attachment');
      setTimeout(() => setError(''), 5000);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'resolved':
        return { color: '#4caf50', bgcolor: '#e8f5e8', gradient: 'linear-gradient(135deg, #4caf50 0%, #388e3c 100%)' };
      case 'in progress':
        return { color: '#2196f3', bgcolor: '#e3f2fd', gradient: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)' };
      case 'pending':
        return { color: '#ff9800', bgcolor: '#fff3e0', gradient: 'linear-gradient(135deg, #ff9800 0%, #f57c00 100%)' };
      default:
        return { color: '#757575', bgcolor: '#f5f5f5', gradient: 'linear-gradient(135deg, #757575 0%, #616161 100%)' };
    }
  };

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'student':
        return { color: '#9c27b0', bgcolor: '#f3e5f5', gradient: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)' };
      case 'faculty':
        return { color: '#3f51b5', bgcolor: '#e8eaf6', gradient: 'linear-gradient(135deg, #3f51b5 0%, #303f9f 100%)' };
      case 'staff':
        return { color: '#ff5722', bgcolor: '#fbe9e7', gradient: 'linear-gradient(135deg, #ff5722 0%, #e64a19 100%)' };
      case 'network':
        return { color: '#00bcd4', bgcolor: '#e0f2f1', gradient: 'linear-gradient(135deg, #00bcd4 0%, #0097a7 100%)' };
      case 'security':
        return { color: '#f44336', bgcolor: '#ffebee', gradient: 'linear-gradient(135deg, #f44336 0%, #d32f2f 100%)' };
      default:
        return { color: '#757575', bgcolor: '#f5f5f5', gradient: 'linear-gradient(135deg, #757575 0%, #616161 100%)' };
    }
  };

  const getFileIcon = (mimetype) => {
    if (mimetype.startsWith('image/')) return <ImageIcon />;
    if (mimetype === 'application/pdf') return <PdfIcon />;
    return <DescriptionIcon />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const statusColors = getStatusColor(status);
  const categoryColors = getCategoryColor(grievance.category);

  return (
    <Card 
      elevation={4}
      sx={{
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
        border: '1px solid rgba(102, 126, 234, 0.1)',
        borderRadius: 3,
        overflow: 'hidden',
        position: 'relative',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 40px rgba(102, 126, 234, 0.15)',
          transition: 'all 0.3s ease'
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: categoryColors.gradient,
        }
      }}
    >
      <CardContent sx={{ p: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
            {success}
          </Alert>
        )}

        <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 3 }}>
          <Avatar 
            sx={{ 
              mr: 3, 
              background: categoryColors.gradient,
              width: 56,
              height: 56,
              boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
            }}
          >
            <AssignmentIcon />
          </Avatar>
          
          <Box sx={{ flex: 1 }}>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 'bold', 
                color: '#2c3e50',
                mb: 2,
                textShadow: '0 1px 2px rgba(0,0,0,0.1)'
              }}
            >
              {grievance.title}
            </Typography>
            
            <Typography 
              variant="body1" 
              color="text.secondary" 
              sx={{ 
                mb: 3,
                lineHeight: 1.7,
                fontSize: '1rem'
              }}
            >
              {grievance.description}
            </Typography>
          </Box>
        </Box>

        <Divider sx={{ my: 3, borderColor: 'rgba(102, 126, 234, 0.2)' }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <Chip 
              label={grievance.category?.charAt(0).toUpperCase() + grievance.category?.slice(1) || 'Unknown'} 
              size="medium"
              sx={{
                background: categoryColors.gradient,
                color: 'white',
                fontWeight: 'bold',
                fontSize: '0.9rem',
                px: 2,
                py: 1,
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                '&:hover': {
                  transform: 'translateY(-1px)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                }
              }}
            />
            
            {canUpdateStatus ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <FormControl size="small" sx={{ minWidth: 140 }}>
                  <Select
                    value={status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    disabled={loading}
                    sx={{
                      height: 40,
                      background: statusColors.gradient,
                      color: 'white',
                      fontWeight: 'bold',
                      borderRadius: 2,
                      '& .MuiSelect-select': {
                        py: 1,
                        px: 2,
                        fontSize: '0.9rem',
                        fontWeight: 'bold',
                      },
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    }}
                  >
                    <MenuItem value="Pending">⏳ Pending</MenuItem>
                    <MenuItem value="In Progress">🔄 In Progress</MenuItem>
                    <MenuItem value="Resolved">✅ Resolved</MenuItem>
                  </Select>
                </FormControl>
                {loading && <CircularProgress size={20} sx={{ color: statusColors.color }} />}
              </Box>
            ) : (
              <Chip 
                label={status} 
                size="medium"
                icon={
                  status?.toLowerCase() === 'resolved' ? <CheckCircleIcon /> :
                  status?.toLowerCase() === 'in progress' ? <ScheduleIcon /> :
                  <ErrorIcon />
                }
                sx={{
                  background: statusColors.gradient,
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '0.9rem',
                  px: 2,
                  py: 1,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                  '&:hover': {
                    transform: 'translateY(-1px)',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                  }
                }}
              />
            )}
          </Box>

          {grievance.createdAt && (
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              📅 {new Date(grievance.createdAt).toLocaleDateString()}
            </Typography>
          )}
        </Box>

        {/* Attachments Section */}
        {grievance.attachments && grievance.attachments.length > 0 && (
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(102, 126, 234, 0.1)' }}>
            <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 'bold', color: '#2c3e50' }}>
              📎 Attachments ({grievance.attachments.length})
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {grievance.attachments.map((attachment, index) => (
                <Chip
                  key={index}
                  icon={getFileIcon(attachment.mimetype)}
                  label={`${attachment.originalName} (${formatFileSize(attachment.size)})`}
                  onClick={() => handleDownloadAttachment(attachment.filename)}
                  deleteIcon={<DownloadIcon />}
                  onDelete={() => handleDownloadAttachment(attachment.filename)}
                  sx={{
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    color: '#667eea',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor: 'rgba(102, 126, 234, 0.2)',
                      transform: 'translateY(-1px)',
                    },
                    '& .MuiChip-deleteIcon': {
                      color: '#667eea',
                      '&:hover': {
                        color: '#5a6fd8',
                      }
                    }
                  }}
                />
              ))}
            </Box>
          </Box>
        )}

        {grievance.submittedBy && (
          <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid rgba(102, 126, 234, 0.1)' }}>
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
              👤 Submitted by: {grievance.submittedBy.name || grievance.submittedBy}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default GrievanceCard;
