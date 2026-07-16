import React from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Paper,
  useTheme,
  Container,
  Avatar,
  Chip
} from '@mui/material'
import {
  Add,
  CheckCircle,
  AttachMoney,
  Description,
  ShoppingCart,
  AccountBalanceWallet,
  People,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material'
import {
  Line
} from 'react-chartjs-2'
import dayjs from 'dayjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  BarElement,
  Filler
} from 'chart.js'
import { useApp } from '../contexts/AppContext'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const StatCard = ({ title, value, icon, color, trend, trendValue, onClick }) => {
  const theme = useTheme()
  return (
    <Card 
      onClick={onClick}
      sx={{ 
        height: '100%', 
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        borderLeft: `4px solid ${color}`,
        cursor: 'pointer',
        transition: 'transform 0.2s, box-shadow 0.2s',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.15)'
        }
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight="500" sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {title}
            </Typography>
            <Typography variant="h3" fontWeight="700" sx={{ mt: 0.5, color: theme.palette.text.primary }}>
              {value}
            </Typography>
            {trend && (
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 1, gap: 0.5 }}>
                {trend === 'up' ? <TrendingUp sx={{ fontSize: 16, color: theme.palette.success.main }} /> : <TrendingDown sx={{ fontSize: 16, color: theme.palette.error.main }} />}
                <Typography variant="caption" fontWeight="600" color={trend === 'up' ? 'success.main' : 'error.main'}>
                  {trendValue}
                </Typography>
              </Box>
            )}
          </Box>
          <Avatar sx={{ background: `${color}20`, color: color }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  )
}

const QuickAction = ({ icon, label, onClick, color = 'primary' }) => (
  <Button
    fullWidth
    variant="contained"
    color={color}
    startIcon={icon}
    onClick={onClick}
    sx={{ 
      height: 80, 
      flexDirection: 'column',
      py: 2,
      '& .MuiButton-startIcon': {
        mr: 0,
        mb: 0.5
      }
    }}
  >
    {label}
  </Button>
)

const Dashboard = () => {
  const navigate = useNavigate()
  const theme = useTheme()
  const { labours, attendance, expenses, advances } = useApp()

  const getIndianDateString = (date = new Date()) => {
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) return null
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(parsedDate)
  }

  const normalizeDate = (value) => {
    if (!value) return null
    return getIndianDateString(value)
  }

  const today = getIndianDateString()
  const todayAttendance = attendance.filter(a => normalizeDate(a.Date) === today)
  const todayExpenses = expenses.filter(e => normalizeDate(e.Date) === today)

  const stats = {
    totalLabours: labours.length,
    presentToday: todayAttendance.filter(a => ['Present', 'Half Day', 'Overtime'].includes(a.Status)).length,
    absentToday: todayAttendance.filter(a => a.Status === 'Absent').length,
    halfDay: todayAttendance.filter(a => a.Status === 'Half Day').length,
    overtimeToday: todayAttendance.filter(a => a.Status === 'Overtime').length,
    todayExpenses: todayExpenses.reduce((sum, e) => {
      const amount = parseFloat(e.Amount || 0)
      return sum + (Number.isFinite(amount) ? amount : 0)
    }, 0),
    totalAdvance: advances.reduce((sum, a) => {
      const amount = parseFloat(a.Amount || 0)
      return sum + (Number.isFinite(amount) ? amount : 0)
    }, 0)
  }

  const attendanceChartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Present',
        data: [12, 19, 15, 17, 14, 8, 5],
        borderColor: theme.palette.primary.main,
        backgroundColor: (context) => {
          const chart = context.chart
          const { ctx, chartArea } = chart
          if (!chartArea) return null
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, `${theme.palette.primary.main}40`)
          gradient.addColorStop(1, `${theme.palette.primary.main}00`)
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3
      },
      {
        label: 'Absent',
        data: [1, 2, 3, 1, 2, 4, 3],
        borderColor: theme.palette.error.main,
        backgroundColor: (context) => {
          const chart = context.chart
          const { ctx, chartArea } = chart
          if (!chartArea) return null
          const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
          gradient.addColorStop(0, `${theme.palette.error.main}40`)
          gradient.addColorStop(1, `${theme.palette.error.main}00`)
          return gradient
        },
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 3
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          usePointStyle: true,
          padding: 20,
          font: { weight: '600' }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0,0,0,0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  return (
    <Box sx={{ 
      background: theme.palette.background.default
    }}>
      {/* Header */}
      <Box sx={{ 
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white',
        py: 4,
        px: 2,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        boxShadow: '0 10px 40px rgba(108,92,231,0.3)'
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Box>
              <Typography variant="caption" sx={{ opacity: 0.9, textTransform: 'uppercase', letterSpacing: 1, fontWeight: 500 }}>
                Welcome back
              </Typography>
              <Typography variant="h4" fontWeight="700">
                Suweet Furniture
              </Typography>
            </Box>
            <Avatar sx={{ width: 56, height: 56, bgcolor: 'rgba(255,255,255,0.2)' }}>
              <People sx={{ fontSize: 32 }} />
            </Avatar>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: -4 }}>
        {/* Stats Grid */}
        <Grid container spacing={2.5} sx={{ mb: 4 }}>
          <Grid item xs={6} sm={4} md={3}>
            <StatCard 
              title="Total Labour" 
              value={stats.totalLabours} 
              icon={<People />} 
              color={theme.palette.primary.main}
              onClick={() => navigate('/labour')}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={3}>
            <StatCard 
              title="Present Today" 
              value={stats.presentToday} 
              icon={<CheckCircle />} 
              color={theme.palette.secondary.main}
              onClick={() => navigate('/reports', { state: { filter: 'present' } })}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={3}>
            <StatCard 
              title="Absent Today" 
              value={stats.absentToday} 
              icon={<TrendingDown />} 
              color={theme.palette.error.main}
              onClick={() => navigate('/reports', { state: { filter: 'absent' } })}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={3}>
            <StatCard 
              title="Half Day" 
              value={stats.halfDay} 
              icon={<TrendingUp />} 
              color={theme.palette.warning.main}
              onClick={() => navigate('/reports', { state: { filter: 'halfday' } })}
            />
          </Grid>
          <Grid item xs={6} sm={4} md={3}>
            <StatCard 
              title="Overtime" 
              value={stats.overtimeToday} 
              icon={<TrendingUp />} 
              color={theme.palette.primary.main}
              onClick={() => navigate('/reports', { state: { filter: 'overtime' } })}
            />
          </Grid>
          <Grid item xs={6} sm={6}>
            <StatCard 
              title="Today's Expenses" 
              value={`₹${stats.todayExpenses.toLocaleString()}`} 
              icon={<ShoppingCart />} 
              color="#0984E3"
              onClick={() => navigate('/expenses')}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <StatCard 
              title="Total Advance" 
              value={`₹${stats.totalAdvance.toLocaleString()}`} 
              icon={<AccountBalanceWallet />} 
              color="#A29BFE"
              onClick={() => navigate('/advances')}
            />
          </Grid>
        </Grid>

        {/* Quick Actions */}
        <Typography variant="h6" fontWeight="700" gutterBottom sx={{ mb: 2, color: theme.palette.text.primary }}>
          Quick Actions
        </Typography>
        <Grid container spacing={2} sx={{ mb: 4 }}>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<Add />} 
              label="Add Labour" 
              onClick={() => navigate('/labour/add')} 
            />
          </Grid>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<CheckCircle />} 
              label="Attendance" 
              onClick={() => navigate('/attendance')} 
              color="secondary"
            />
          </Grid>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<AttachMoney />} 
              label="Payroll" 
              onClick={() => navigate('/payroll')} 
              color="error"
            />
          </Grid>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<Description />} 
              label="Reports" 
              onClick={() => navigate('/reports')} 
              color="info"
            />
          </Grid>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<ShoppingCart />} 
              label="Expense" 
              onClick={() => navigate('/expenses')} 
              color="warning"
            />
          </Grid>
          <Grid item xs={4} sm={3}>
            <QuickAction 
              icon={<AccountBalanceWallet />} 
              label="Advance" 
              onClick={() => navigate('/advances')} 
              color="success"
            />
          </Grid>
        </Grid>

        {/* Chart */}
        <Card sx={{ p: 2.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" fontWeight="700">
              Attendance Trend
            </Typography>
            <Chip label="This Week" size="small" color="primary" variant="outlined" />
          </Box>
          <Box sx={{ height: 300 }}>
            <Line data={attendanceChartData} options={chartOptions} />
          </Box>
        </Card>
      </Container>
    </Box>
  )
}

export default Dashboard
