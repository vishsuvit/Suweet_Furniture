import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Box, Snackbar, Alert } from '@mui/material'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Labour from './pages/Labour'
import Attendance from './pages/Attendance'
import Payroll from './pages/Payroll'
import Reports from './pages/Reports'
import LabourProfile from './pages/LabourProfile'
import AddLabour from './pages/AddLabour'
import AddExpense from './pages/AddExpense'
import AddAdvance from './pages/AddAdvance'
import Expenses from './pages/Expenses'
import Advances from './pages/Advances'
import { useApp } from './contexts/AppContext'

function App() {
  const { user, notification } = useApp()

  // If not logged in, show login page
  if (!user) {
    return (
      <Box>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        {notification && (
          <Snackbar
            open={true}
            autoHideDuration={3000}
            anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
          >
            <Alert severity={notification.type} sx={{ width: '100%' }}>
              {notification.message}
            </Alert>
          </Snackbar>
        )}
      </Box>
    )
  }

  // If logged in, show main app
  return (
    <Box sx={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      bgcolor: 'background.default'
    }}>
      {/* Header */}
      <Header />
      
      {/* Main Content Area - Scrollable */}
      <Box sx={{
        flex: 1,
        overflowY: 'auto',
        paddingBottom: '84px', // Space for bottom nav
        WebkitOverflowScrolling: 'touch' // Smooth scrolling on iOS
      }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/labour" element={<Labour />} />
          <Route path="/labour/:id" element={<LabourProfile />} />
          <Route path="/labour/add" element={<AddLabour />} />
          <Route path="/labour/edit/:id" element={<AddLabour />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/expense/add" element={<AddExpense />} />
          <Route path="/advances" element={<Advances />} />
          <Route path="/advance/add" element={<AddAdvance />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
      
      {/* Fixed Bottom Navigation */}
      <BottomNav />

      {/* Notification Snackbar */}
      {notification && (
        <Snackbar
          open={true}
          autoHideDuration={3000}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert severity={notification.type} sx={{ width: '100%' }}>
            {notification.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  )
}

export default App
