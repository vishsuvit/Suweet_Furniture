import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Box, BottomNavigation, BottomNavigationAction, Paper, useTheme } from '@mui/material'
import {
  Home,
  People,
  CalendarToday,
  AttachMoney,
  Description
} from '@mui/icons-material'

const BottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()

  const getValue = () => {
    if (location.pathname.includes('/labour')) return 1
    if (location.pathname.includes('/attendance')) return 2
    if (location.pathname.includes('/payroll')) return 3
    if (location.pathname.includes('/reports')) return 4
    return 0
  }

  return (
    <Paper
      elevation={8}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: theme.zIndex.drawer + 1,
        borderTopLeftRadius: { xs: 20, sm: 24 },
        borderTopRightRadius: { xs: 20, sm: 24 },
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '1px',
          background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.05), transparent)'
        }
      }}
    >
      <BottomNavigation
        showLabels
        value={getValue()}
        onChange={(event, newValue) => {
          switch (newValue) {
            case 0:
              navigate('/')
              break
            case 1:
              navigate('/labour')
              break
            case 2:
              navigate('/attendance')
              break
            case 3:
              navigate('/payroll')
              break
            case 4:
              navigate('/reports')
              break
          }
        }}
        sx={{
          height: { xs: 72, sm: 76 },
          px: { xs: 0.5, sm: 2 },
          pb: { xs: 0.5, sm: 0.5 },
          pt: { xs: 0.5, sm: 0.5 },
          bgcolor: 'background.paper',
          '& .MuiBottomNavigationAction-root': {
            minWidth: 'auto',
            flex: 1,
            py: 1,
            px: 0.5,
            transition: 'all 0.2s ease',
            '&.Mui-selected': {
              color: theme.palette.primary.main,
              '& .MuiBottomNavigationAction-label': {
                fontWeight: 700,
                fontSize: '0.75rem'
              },
              '& .MuiSvgIcon-root': {
                transform: 'scale(1.15)'
              }
            },
            '& .MuiSvgIcon-root': {
              fontSize: { xs: '1.75rem', sm: '2rem' },
              transition: 'transform 0.2s ease'
            },
            '& .MuiBottomNavigationAction-label': {
              mt: 0.5,
              fontSize: { xs: '0.7rem', sm: '0.75rem' },
              lineHeight: 1.2
            }
          }
        }}
      >
        <BottomNavigationAction label="Home" icon={<Home />} />
        <BottomNavigationAction label="Labour" icon={<People />} />
        <BottomNavigationAction label="Attendance" icon={<CalendarToday />} />
        <BottomNavigationAction label="Payroll" icon={<AttachMoney />} />
        <BottomNavigationAction label="Reports" icon={<Description />} />
      </BottomNavigation>
      
      {/* Safe area padding for newer iPhones */}
      <Box sx={{
        height: {
          xs: 'env(safe-area-inset-bottom, 0px)',
          sm: 'env(safe-area-inset-bottom, 0px)'
        }
      }} />
    </Paper>
  )
}

export default BottomNav
