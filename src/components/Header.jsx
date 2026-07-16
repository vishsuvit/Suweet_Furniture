import React from 'react'
import { Box, Typography, IconButton, Avatar, Tooltip } from '@mui/material'
import LogoutIcon from '@mui/icons-material/Logout'
import FurnitureIcon from '@mui/icons-material/Chair'
import { useApp } from '../contexts/AppContext'

export default function Header() {
  const { logout, showNotification, user } = useApp()

  const handleLogout = () => {
    logout()
    showNotification('Logged out successfully', 'success')
  }

  return (
    <Box sx={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 2,
      paddingX: 3,
      background: 'linear-gradient(135deg, #6C5CE7 0%, #A29BFE 100%)',
      boxShadow: '0 4px 20px rgba(108, 92, 231, 0.3)'
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)', width: 40, height: 40 }}>
          <FurnitureIcon sx={{ color: 'white' }} />
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: 700, color: 'white' }}>
          Suweet Furniture
        </Typography>
      </Box>
      <Tooltip title="Logout">
        <IconButton 
          onClick={handleLogout} 
          sx={{ 
            color: 'white',
            '&:hover': {
              backgroundColor: 'rgba(255,255,255,0.2)'
            }
          }}
        >
          <LogoutIcon />
        </IconButton>
      </Tooltip>
    </Box>
  )
}
