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
  CircularProgress,
  Autocomplete
} from '@mui/material'
import { useApp } from '../contexts/AppContext'
import dayjs from 'dayjs'

const AddAdvance = () => {
  const navigate = useNavigate()
  const { labours, saveAdvance } = useApp()
  const [isSaving, setIsSaving] = useState(false)

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      Date: dayjs().format('YYYY-MM-DD')
    }
  })

  const [selectedLabour, setSelectedLabour] = useState(null)

  const onSubmit = async (data) => {
    setIsSaving(true)
    try {
      const labour = labours.find(l => l['Labour ID'] === data['Labour ID'])
      await saveAdvance({
        'Labour Name': labour?.['Full Name'],
        ...data
      })
      navigate('/advances')
    } catch (error) {
      console.error('Error saving advance:', error)
      alert('Error saving advance')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        💵 Add Advance
      </Typography>

      <Paper sx={{ p: 2 }}>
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
                if (newValue) setValue('Labour ID', newValue['Labour ID'])
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Search Labour"
                  variant="outlined"
                  required
                  error={!!errors['Labour ID']}
                  helperText={errors['Labour ID']?.message}
                />
              )}
            />
          </FormControl>

          <TextField
            fullWidth
            label="Amount"
            type="number"
            margin="normal"
            {...register('Amount', { required: 'Required', valueAsNumber: true })}
            error={!!errors.Amount}
            helperText={errors.Amount?.message}
          />

          <TextField
            fullWidth
            label="Reason"
            margin="normal"
            multiline
            rows={3}
            {...register('Reason')}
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
            ) : 'Add Advance'}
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
    </Box>
  )
}

export default AddAdvance
