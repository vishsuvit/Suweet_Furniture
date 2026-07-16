import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Autocomplete,
  Card,
  Chip,
  CircularProgress
} from '@mui/material'
import { useApp } from '../contexts/AppContext'
import { cleanNumber } from '../services/api'
import dayjs from 'dayjs'

const AddExpense = () => {
  const navigate = useNavigate()
  const { labours, payroll, advances, expenses, attendance, saveExpense } = useApp()
  const [selectedLabour, setSelectedLabour] = useState(null)
  const [isSaving, setIsSaving] = useState(false)

  const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm({
    defaultValues: {
      Date: dayjs().format('YYYY-MM-DD')
    }
  })

  const paidAmount = watch('Amount', 0)

  // Calculate total amount owed to the selected labour
  const calculateBalance = () => {
    if (!selectedLabour) return { totalOwed: 0, totalPaid: 0, balance: 0 }

    let totalAttendance = 0
    let totalPaid = 0

    // Sum all attendance records for this labour
    attendance.forEach(a => {
      if (String(a['Labour ID']) === String(selectedLabour['Labour ID'])) {
        totalAttendance += cleanNumber(a['Amount'])
      }
    })

    // Sum all advances
    advances.forEach(a => {
      if (String(a['Labour ID']) === String(selectedLabour['Labour ID'])) {
        totalPaid += cleanNumber(a['Amount'])
      }
    })

    // Also check expenses that are for this labour (if any)
    expenses.forEach(e => {
      if (String(e['Labour ID']) === String(selectedLabour['Labour ID'])) {
        totalPaid += cleanNumber(e['Amount'])
      }
    })

    const balance = totalAttendance - totalPaid - cleanNumber(paidAmount || 0)

    return { totalOwed: totalAttendance, totalPaid, balance }
  }

  const { totalOwed, totalPaid, balance } = calculateBalance()

  const onSubmit = async (data) => {
    if (!selectedLabour) {
      alert('Please select a labour')
      return
    }
    setIsSaving(true)
    try {
      await saveExpense({
        'Labour ID': selectedLabour['Labour ID'],
        'Labour Name': selectedLabour['Full Name'],
        Category: 'Labour Payment',
        Description: `Payment to ${selectedLabour['Full Name']}`,
        ...data
      })
      navigate('/expenses')
    } catch (error) {
      console.error('Error saving expense:', error)
      alert('Error saving expense')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        💸 Pay Labour
      </Typography>

      <Paper sx={{ p: 2, mb: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <TextField
            fullWidth
            label="Date"
            type="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            {...register('Date', { required: 'Required' })}
            error={!!errors.Date}
            helperText={errors.Date?.message}
          />

          <FormControl fullWidth margin="normal">
            <Autocomplete
              options={labours.filter(l => l.Status !== 'Inactive')}
              getOptionLabel={(option) => option['Full Name'] || ''}
              value={selectedLabour}
              onChange={(_, newValue) => {
                setSelectedLabour(newValue)
                if (newValue) {
                  setValue('Labour ID', newValue['Labour ID'])
                }
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search Labour"
                  variant="outlined"
                  required
                  error={!!errors['Labour ID']}
                  helperText={errors['Labour ID']?.message || 'Type to search labour'}
                />
              )}
            />
          </FormControl>

          <TextField
            fullWidth
            label="Amount Paid"
            type="number"
            margin="normal"
            {...register('Amount', { required: 'Required', valueAsNumber: true })}
            error={!!errors.Amount}
            helperText={errors.Amount?.message}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Payment Method</InputLabel>
            <Select
              label="Payment Method"
              {...register('Payment Method')}
            >
              <MenuItem value="Cash">Cash</MenuItem>
              <MenuItem value="UPI">UPI</MenuItem>
              <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Remarks"
            margin="normal"
            multiline
            rows={2}
            {...register('Remarks')}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            sx={{ mt: 3, mb: 2 }}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <CircularProgress size={24} sx={{ color: 'white', mr: 1 }} />
                Saving...
              </>
            ) : 'Save Payment'}
          </Button>

          <Button
            fullWidth
            onClick={() => navigate('/')}
            disabled={isSaving}
          >
            Cancel
          </Button>
        </form>
      </Paper>

      {selectedLabour && (
        <Paper sx={{ p: 2 }}>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            {selectedLabour['Full Name']} - Balance Details
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body1">Total Owed:</Typography>
              <Typography variant="body1" fontWeight="bold" color="error">
                ₹{totalOwed.toFixed(2)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body1">Already Paid:</Typography>
              <Typography variant="body1" fontWeight="bold" color="primary">
                ₹{totalPaid.toFixed(2)}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="body1">Current Payment:</Typography>
              <Typography variant="body1" fontWeight="bold" color="secondary">
                ₹{(paidAmount || 0).toFixed(2)}
              </Typography>
            </Box>
            <Box sx={{ mt: 1, pt: 1, borderTop: 1, borderColor: 'divider' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography variant="body1" fontWeight="bold">Remaining Balance:</Typography>
                <Typography
                  variant="body1"
                  fontWeight="bold"
                  color={balance >= 0 ? 'warning.main' : 'success.main'}
                >
                  ₹{balance.toFixed(2)}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Paper>
      )}
    </Box>
  )
}

export default AddExpense
