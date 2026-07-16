import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Container,
  TextField,
  Button,
  Card,
  CardContent,
  Avatar,
  Checkbox,
  FormControlLabel,
  Chip,
  useTheme,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { Autocomplete } from '@mui/material'
import {
  CalendarToday,
  CheckCircle,
  Cancel,
  MoreTime,
  SelectAll,
  AccessTime,
  Edit,
  Lock
} from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import dayjs from 'dayjs'

const Attendance = () => {
  const theme = useTheme()
  const { 
    labours, 
    attendance, 
    loading, 
    saveAttendanceForLabour: saveAttendanceCtx, 
    saveBulkAttendance: saveBulkAttendanceCtx,
    showNotification
  } = useApp()
  
  const getIndianDateString = (value = new Date()) => {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date(value))
  }

  const [selectedDate, setSelectedDate] = useState(getIndianDateString())
  const [selectedLabours, setSelectedLabours] = useState([])
  const [attendanceData, setAttendanceData] = useState({})
  const [savingLabours, setSavingLabours] = useState({})
  const [bulkStatus, setBulkStatus] = useState('Present')

  const normalizeDate = (value) => {
    if (!value) return null
    return getIndianDateString(value)
  }
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingLabour, setEditingLabour] = useState(null)
  const [editStatus, setEditStatus] = useState('Absent')
  const [editOTHours, setEditOTHours] = useState(1)
  const [isSavingBulk, setIsSavingBulk] = useState(false)
  const [saveMessage, setSaveMessage] = useState(null)
  const [labourSearch, setLabourSearch] = useState(null)

  useEffect(() => {
    const initialData = {}
    const uniqueLabours = [...new Map(labours.map(l => [l['Labour ID'], l])).values()]
    const activeLabours = uniqueLabours.filter(l => l.Status !== 'Inactive')
    activeLabours.forEach(labour => {
      const existing = attendance.find(a => 
        String(a['Labour ID']) === String(labour['Labour ID']) && normalizeDate(a.Date) === selectedDate
      )
      initialData[labour['Labour ID']] = {
        ...existing,
        'Labour ID': labour['Labour ID'],
        'Labour Name': labour['Full Name'],
        Site: labour['Current Site'] || '',
        Status: existing?.Status || 'Absent',
        'OT Hours': existing?.['OT Hours'] || 1,
        'Attendance ID': existing?.['Attendance ID'] || null,
        Date: normalizeDate(existing?.Date) || selectedDate
      }
    })
    setAttendanceData(initialData)
  }, [labours, attendance, selectedDate])

  // 确保工人列表是唯一的
  const uniqueLabours = [...new Map(labours.map(l => [l['Labour ID'], l])).values()]
  const activeLabours = uniqueLabours.filter(l => l.Status !== 'Inactive')
  const filteredLabours = labourSearch ? activeLabours.filter(l => String(l['Labour ID']) === String(labourSearch['Labour ID'])) : activeLabours

  const calculateAmount = (labour, status, otHours = 1) => {
    const dailyWage = parseFloat(labour?.['Daily Wage'] || 0)
    if (status === 'Present') return dailyWage
    if (status === 'Half Day') return dailyWage / 2
    if (status === 'Overtime') {
      const otRate = parseFloat(labour?.['OT Rate'] || 0)
      let otAmount
      if (otRate > 0) otAmount = otHours * otRate
      else otAmount = otHours * (dailyWage / 8) * 1.5
      return dailyWage + otAmount
    }
    return 0
  }

  const showMessage = (type, text) => {
    setSaveMessage({ type, text })
    setTimeout(() => setSaveMessage(null), 3000)
  }

  const persistAttendance = async (labourId, status, otHours = null, allowOverride = false) => {
    const labour = labours.find(l => l['Labour ID'] === labourId)
    const currentRecord = attendanceData[labourId] || {}
    if (savingLabours[labourId]) return
    if (!allowOverride && Boolean(currentRecord['Attendance ID'])) return

    const resolvedOTHours = otHours ?? currentRecord['OT Hours'] ?? 1
    const newRecord = {
      ...currentRecord,
      'Labour ID': labourId,
      'Labour Name': labour?.['Full Name'],
      Site: labour?.['Current Site'],
      Status: status,
      'OT Hours': resolvedOTHours,
      Amount: calculateAmount(labour, status, resolvedOTHours),
      Date: selectedDate,
      'Attendance ID': currentRecord['Attendance ID'] || Date.now() + '_' + Math.random().toString(36).substr(2, 9)
    }

    setAttendanceData(prev => ({
      ...prev,
      [labourId]: newRecord
    }))

    setSavingLabours(prev => ({ ...prev, [labourId]: true }))
    try {
      await saveAttendanceCtx(labourId, selectedDate, newRecord)
      showMessage('success', `Attendance saved for ${labour?.['Full Name']}!`)
    } catch (error) {
      console.error('Error saving attendance:', error)
      showMessage('error', 'Error saving attendance. Please try again.')
    } finally {
      setSavingLabours(prev => ({ ...prev, [labourId]: false }))
    }
  }

  const handleAttendanceChange = async (labourId, status) => {
    await persistAttendance(labourId, status)
  }

  const handleOTHoursChange = async (labourId, value) => {
    const num = Math.max(1, parseInt(value) || 1)
    const currentRecord = attendanceData[labourId] || {}
    await persistAttendance(labourId, currentRecord.Status || 'Present', num, true)
  }

  const toggleLabourSelection = (labourId) => {
    setSelectedLabours(prev => 
      prev.includes(labourId) 
        ? prev.filter(id => id !== labourId)
        : [...prev, labourId]
    )
  }

  const selectAll = () => {
    const allIds = activeLabours.map(l => l['Labour ID'])
    setSelectedLabours(allIds)
  }

  const clearSelection = () => {
    setSelectedLabours([])
  }

  const applyBulkAttendance = async () => {
    if (selectedLabours.length === 0) return
    
    setIsSavingBulk(true)
    const newAttendanceData = { ...attendanceData }
    const records = selectedLabours.map(labourId => {
      const labour = labours.find(l => l['Labour ID'] === labourId)
      const newRecord = {
        ...newAttendanceData[labourId],
        'Labour ID': labourId,
        'Labour Name': labour?.['Full Name'],
        Site: labour?.['Current Site'],
        Status: bulkStatus,
        Amount: calculateAmount(labour, bulkStatus, newAttendanceData[labourId]?.['OT Hours'] || 1),
        Date: selectedDate,
        'Attendance ID': newAttendanceData[labourId]?.['Attendance ID'] || Date.now() + '_' + Math.random().toString(36).substr(2, 9)
      }
      newAttendanceData[labourId] = newRecord
      return newRecord
    })

    setAttendanceData(newAttendanceData)
    
    try {
      await saveBulkAttendanceCtx(records)
      showMessage('success', 'Bulk attendance saved!')
    } catch (error) {
      console.error('Error saving bulk attendance:', error)
      showMessage('error', 'Error saving attendance. Please try again.')
    } finally {
      setIsSavingBulk(false)
    }
  }

  const openEditDialog = (labour) => {
    setEditingLabour(labour)
    const current = attendanceData[labour['Labour ID']] || {}
    setEditStatus(current.Status || 'Absent')
    setEditOTHours(current['OT Hours'] || 1)
    setEditDialogOpen(true)
  }

  const saveEdit = async () => {
    if (!editingLabour) return
    await persistAttendance(editingLabour['Labour ID'], editStatus, editStatus === 'Overtime' ? editOTHours : 1, true)
    setEditDialogOpen(false)
  }

  const allSelected = activeLabours.length > 0 && 
    activeLabours.every(l => selectedLabours.includes(l['Labour ID']))

  return (
    <Box sx={{ pb: 4 }}>
      <Box sx={{ 
        background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
        color: 'white',
        py: 3,
        px: 2,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        boxShadow: '0 8px 32px rgba(0,184,148,0.25)',
        mb: 3
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
              <CalendarToday />
            </Avatar>
            <Typography variant="h4" fontWeight="700">
              Attendance
            </Typography>
          </Box>
          
          <TextField
            fullWidth
            type="date"
            label="Select Date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true, style: { color: 'white' } }}
            sx={{
              bgcolor: 'rgba(255,255,255,0.15)',
              borderRadius: 3,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { border: 0 },
                color: 'white'
              }
            }}
          />
        </Container>
      </Box>

      <Container maxWidth="lg">
        {saveMessage && (
          <Alert severity={saveMessage.type} sx={{ mb: 2 }}>
            {saveMessage.text}
          </Alert>
        )}

        {loading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        )}

        <Paper sx={{ p: 2, mb: 3 }}>
          <Typography variant="body2" color="text.secondary">
            💡 Attendance is locked once marked! Click <Edit fontSize="small" /> to edit.
          </Typography>
        </Paper>

        {activeLabours.length > 0 && (
          <Card sx={{ mb: 3, p: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
              <Autocomplete
                options={activeLabours}
                getOptionLabel={(option) => option['Full Name'] || ''}
                value={labourSearch}
                onChange={(_, newValue) => setLabourSearch(newValue)}
                sx={{ minWidth: 240 }}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Search Labour"
                    variant="outlined"
                    size="small"
                  />
                )}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={allSelected}
                    onChange={allSelected ? clearSelection : selectAll}
                    color="secondary"
                  />
                }
                label="Select All"
              />
              <Typography sx={{ flex: 1 }}>
                {selectedLabours.length} of {activeLabours.length} selected
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                <FormControl sx={{ minWidth: 150 }}>
                  <InputLabel>Bulk Mark As</InputLabel>
                  <Select
                    value={bulkStatus}
                    label="Bulk Mark As"
                    onChange={(e) => setBulkStatus(e.target.value)}
                  >
                    <MenuItem value="Present">Present</MenuItem>
                    <MenuItem value="Half Day">Half Day</MenuItem>
                    <MenuItem value="Overtime">Overtime</MenuItem>
                    <MenuItem value="Absent">Absent</MenuItem>
                  </Select>
                </FormControl>
                
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={applyBulkAttendance}
                  disabled={selectedLabours.length === 0 || isSavingBulk}
                  startIcon={isSavingBulk ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <SelectAll />}
                >
                  {isSavingBulk ? 'Saving...' : 'Apply to Selected'}
                </Button>
              </Box>
            </Box>
          </Card>
        )}

        {filteredLabours.length === 0 ? (
          <Card sx={{ p: 6, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary">
              No active labour found. Add labour first!
            </Typography>
          </Card>
        ) : (
          filteredLabours.map((labour) => {
            const current = attendanceData[labour['Labour ID']] || {}
            const isSelected = selectedLabours.includes(labour['Labour ID'])
            const status = current.Status || 'Absent'
            const isPresent = status === 'Present'
            const isHalfDay = status === 'Half Day'
            const isOvertime = status === 'Overtime'
            const isAbsent = status === 'Absent'
            const isLockedForDay = Boolean(current['Attendance ID'])
            const isDisabled = savingLabours[labour['Labour ID']] || isLockedForDay

            return (
              <Card 
                key={labour['Labour ID']} 
                id={`labour-${labour['Labour ID']}`} 
                sx={{ 
                  mb: 2, 
                  opacity: isSelected ? 1 : 0.8, 
                  transition: 'box-shadow 0.2s'
                }}
              >
                <CardContent sx={{ p: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={isSelected}
                          onChange={() => toggleLabourSelection(labour['Labour ID'])}
                          color="secondary"
                          disabled={isLockedForDay}
                        />
                      }
                      label=""
                    />
                    
                    <Avatar
                      src={labour['Photo URL']}
                      sx={{
                        width: 56,
                        height: 56,
                        bgcolor: `${theme.palette.secondary.main}20`,
                        color: theme.palette.secondary.main,
                        fontWeight: 700
                      }}
                    >
                      {(labour['Full Name'] || 'L').charAt(0).toUpperCase()}
                    </Avatar>
                    
                    <Box sx={{ flex: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography variant="h6" fontWeight="600">
                          {labour['Full Name']}
                        </Typography>
                        <IconButton 
                          size="small" 
                          sx={{ p: 0.5 }}
                          onClick={() => openEditDialog(labour)}
                        >
                          <Edit fontSize="small" color="primary" />
                        </IconButton>
                        {isLockedForDay && (
                          <Chip 
                            size="small" 
                            icon={<Lock fontSize="small" />}
                            label="Locked" 
                            color="default"
                            variant="outlined"
                          />
                        )}
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5, flexWrap: 'wrap' }}>
                        <Chip
                          size="small"
                          label={labour['Current Site'] || 'No Site'}
                          variant="outlined"
                        />
                        {isPresent && (
                          <Chip
                            size="small"
                            label="Present"
                            color="secondary"
                          />
                        )}
                        {isHalfDay && (
                          <Chip
                            size="small"
                            label="Half Day"
                            color="info"
                          />
                        )}
                        {isOvertime && (
                          <Chip
                            size="small"
                            label="Overtime"
                            color="primary"
                          />
                        )}
                        {isAbsent && (
                          <Chip
                            size="small"
                            label="Absent"
                            color="error"
                          />
                        )}
                        <Chip
                          size="small"
                          label={`₹${Math.round(calculateAmount(labour, current.Status || 'Absent', current['OT Hours'] || 1)).toLocaleString('en-IN')}`}
                          sx={{
                            bgcolor: theme.palette.success.light,
                            color: theme.palette.success.contrastText,
                            fontWeight: 'bold'
                          }}
                        />
                      </Box>
                    </Box>
                    
                    {savingLabours[labour['Labour ID']] && (
                      <CircularProgress size={24} />
                    )}
                  </Box>

                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Button
                      variant={isPresent ? 'contained' : 'outlined'}
                      color="secondary"
                      startIcon={isLockedForDay ? <Lock /> : <CheckCircle />}
                      onClick={() => handleAttendanceChange(labour['Labour ID'], 'Present')}
                      disabled={isDisabled}
                      fullWidth
                      sx={{ flex: 1, minWidth: 100 }}
                    >
                      Present
                    </Button>

                    <Button
                      variant={isHalfDay ? 'contained' : 'outlined'}
                      color="info"
                      startIcon={isLockedForDay ? <Lock /> : <AccessTime />}
                      onClick={() => handleAttendanceChange(labour['Labour ID'], 'Half Day')}
                      disabled={isDisabled}
                      fullWidth
                      sx={{ flex: 1, minWidth: 100 }}
                    >
                      Half Day
                    </Button>

                    <Button
                      variant={isOvertime ? 'contained' : 'outlined'}
                      color="primary"
                      startIcon={isLockedForDay ? <Lock /> : <MoreTime />}
                      onClick={() => handleAttendanceChange(labour['Labour ID'], 'Overtime')}
                      disabled={isDisabled}
                      fullWidth
                      sx={{ flex: 1, minWidth: 100 }}
                    >
                      Overtime
                    </Button>

                    <Button
                      variant={isAbsent ? 'contained' : 'outlined'}
                      color="error"
                      startIcon={isLockedForDay ? <Lock /> : <Cancel />}
                      onClick={() => handleAttendanceChange(labour['Labour ID'], 'Absent')}
                      disabled={isDisabled}
                      fullWidth
                      sx={{ flex: 1, minWidth: 100 }}
                    >
                      Absent
                    </Button>
                  </Box>

                  {isOvertime && (
                    <Box sx={{
                      mt: 2,
                      background: `${theme.palette.primary.main}10`,
                      borderRadius: 2,
                      p: 2
                    }}>
                      <TextField
                        label="OT Hours"
                        type="number"
                        size="small"
                        value={current['OT Hours'] || 1}
                        onChange={(e) => handleOTHoursChange(labour['Labour ID'], e.target.value)}
                        InputProps={{ inputProps: { min: 1 } }}
                        disabled={isDisabled}
                        sx={{ width: '100%', maxWidth: 200 }}
                      />
                    </Box>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
      </Container>

      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Attendance</DialogTitle>
        <DialogContent>
          {editingLabour && (
            <Box sx={{ pt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography variant="h6">{editingLabour['Full Name']}</Typography>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={editStatus}
                  label="Status"
                  onChange={(e) => setEditStatus(e.target.value)}
                >
                  <MenuItem value="Present">Present</MenuItem>
                  <MenuItem value="Half Day">Half Day</MenuItem>
                  <MenuItem value="Overtime">Overtime</MenuItem>
                  <MenuItem value="Absent">Absent</MenuItem>
                </Select>
              </FormControl>
              {editStatus === 'Overtime' && (
                <TextField
                  label="OT Hours"
                  type="number"
                  value={editOTHours}
                  onChange={(e) => setEditOTHours(Math.max(1, parseInt(e.target.value) || 1))}
                  InputProps={{ inputProps: { min: 1 } }}
                />
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={saveEdit} variant="contained" color="primary">Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Attendance