import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, Card, CardContent, Typography, TextField, Button, CircularProgress, Alert, InputAdornment, Avatar } from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import LockIcon from '@mui/icons-material/Lock'
import FurnitureIcon from '@mui/icons-material/Chair'
import { useApp } from '../contexts/AppContext'

export default function Login() {
  const [loginId, setLoginId] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, showNotification } = useApp()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const success = await login(loginId, password)
      if (success) {
        showNotification('Login successful!', 'success')
        navigate('/')
      } else {
        setError('Invalid login credentials')
      }
    } catch (err) {
      setError('Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      padding: 3,
      background: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 50%, #00B894 100%)'
    }}>
      <Card sx={{ 
        maxWidth: 400, 
        width: '100%', 
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
      }}>
        <CardContent sx={{ padding: 4 }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 3 }}>
            <Avatar sx={{ 
              bgcolor: 'primary.main', 
              width: 72, 
              height: 72,
              marginBottom: 2,
              boxShadow: '0 4px 20px rgba(108, 92, 231, 0.4)'
            }}>
              <FurnitureIcon sx={{ fontSize: 40 }} />
            </Avatar>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
              Suweet Furniture
            </Typography>
          </Box>

          <form onSubmit={handleSubmit}>
            <TextField
              label="Login ID"
              variant="outlined"
              fullWidth
              margin="normal"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              required
              autoFocus
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <PersonIcon color="primary" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Password"
              type="password"
              variant="outlined"
              fullWidth
              margin="normal"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon color="primary" />
                  </InputAdornment>
                ),
              }}
            />

            {error && (
              <Alert severity="error" sx={{ marginTop: 2, borderRadius: 2 }}>
                {error}
              </Alert>
            )}

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{ 
                marginTop: 4, 
                height: 56, 
                borderRadius: 3,
                boxShadow: '0 4px 15px rgba(108, 92, 231, 0.4)'
              }}
            >
              {loading ? <CircularProgress size={24} color="inherit" /> : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </Box>
  )
}
