import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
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
  Alert
} from '@mui/material'
import { useApp } from '../contexts/AppContext'

const AddLabour = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const { labours, addLabour, updateLabour } = useApp()
  const isEdit = !!id
  
  // 先确保 labours 是唯一的，再匹配（支持字符串和数字比较）
  const uniqueLabours = [...new Map(labours.map(l => [l['Labour ID'], l])).values()]
  console.log('AddLabour: uniqueLabours', uniqueLabours.map(l => ({ id: l['Labour ID'], name: l['Full Name'] })))
  console.log('AddLabour: Looking for id', id, 'type:', typeof id)
  
  const existingLabour = uniqueLabours.find(l => String(l['Labour ID']) === String(id))
  console.log('AddLabour: existingLabour found?', !!existingLabour, existingLabour)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dataLoaded, setDataLoaded] = useState(false)

  const { register, handleSubmit, reset, formState: { errors }, setValue } = useForm({
    defaultValues: {
      'Full Name': '',
      'Mobile Number': '',
      'Alternative Number': '',
      'Aadhaar Number': '',
      'Address': '',
      'Date of Birth': '',
      'Joining Date': '',
      'Department': '',
      'Skill': '',
      'Current Site': '',
      'Daily Wage': '',
      'Monthly Salary': '',
      'OT Rate': '',
      'Bank Name': '',
      'Account Number': '',
      'IFSC': '',
      'UPI ID': '',
      'Emergency Contact': '',
      'Status': 'Active',
      'Notes': ''
    }
  })

  useEffect(() => {
    // 每次组件挂载或数据变化时都重新加载
    if (isEdit && existingLabour) {
      console.log('AddLabour: Setting form values from existingLabour:', existingLabour)
      // 先重置表单
      reset()
      // 然后显式设置所有值
      Object.keys(existingLabour).forEach(key => {
        if (existingLabour[key] !== null && existingLabour[key] !== undefined) {
          setValue(key, existingLabour[key])
        }
      })
      // 确保 Status 有默认值
      if (!existingLabour.Status) {
        setValue('Status', 'Active')
      }
      setDataLoaded(true)
    } else if (!isEdit) {
      // For new labour, reset to empty form with default status
      reset()
      setValue('Status', 'Active')
      setDataLoaded(true)
    }
  }, [isEdit, existingLabour, reset, setValue])

  const onSubmit = async (data) => {
    setLoading(true)
    setError(null)
    try {
      console.log('Submitting data:', data)
      if (isEdit) {
        await updateLabour(id, data)
      } else {
        await addLabour(data)
      }
      navigate('/labour')
    } catch (error) {
      console.error('Error saving labour:', error)
      setError(error.response?.data?.error || error.message || 'Error saving labour. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h5" fontWeight="bold" gutterBottom>
        {isEdit ? '✏️ Edit Labour' : '➕ Add Labour'}
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper sx={{ p: 2 }}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Typography variant="subtitle1" gutterBottom sx={{ mt: 2 }}>
            Personal Information
          </Typography>

          <TextField
            fullWidth
            label="Full Name"
            margin="normal"
            {...register('Full Name', { required: 'Required' })}
            error={!!errors['Full Name']}
            helperText={errors['Full Name']?.message}
          />

          <TextField
            fullWidth
            label="Mobile Number"
            margin="normal"
            {...register('Mobile Number')}
          />

          <TextField
            fullWidth
            label="Alternative Number"
            margin="normal"
            {...register('Alternative Number')}
          />

          <TextField
            fullWidth
            label="Aadhaar Number"
            margin="normal"
            {...register('Aadhaar Number')}
          />

          <TextField
            fullWidth
            label="Address"
            margin="normal"
            multiline
            rows={3}
            {...register('Address')}
          />

          <TextField
            fullWidth
            label="Date of Birth"
            type="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            {...register('Date of Birth')}
          />

          <TextField
            fullWidth
            label="Joining Date"
            type="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            {...register('Joining Date')}
          />

          <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
            Work Details
          </Typography>

          <TextField
            fullWidth
            label="Department"
            margin="normal"
            {...register('Department')}
          />

          <TextField
            fullWidth
            label="Skill"
            margin="normal"
            {...register('Skill')}
          />

          <TextField
            fullWidth
            label="Current Site"
            margin="normal"
            {...register('Current Site')}
          />

          <TextField
            fullWidth
            label="Daily Wage"
            type="number"
            margin="normal"
            {...register('Daily Wage')}
          />

          <TextField
            fullWidth
            label="Monthly Salary"
            type="number"
            margin="normal"
            {...register('Monthly Salary')}
          />

          <TextField
            fullWidth
            label="OT Rate (per hour)"
            type="number"
            margin="normal"
            {...register('OT Rate')}
          />

          <Typography variant="subtitle1" gutterBottom sx={{ mt: 3 }}>
            Bank Details
          </Typography>

          <TextField
            fullWidth
            label="Bank Name"
            margin="normal"
            {...register('Bank Name')}
          />

          <TextField
            fullWidth
            label="Account Number"
            margin="normal"
            {...register('Account Number')}
          />

          <TextField
            fullWidth
            label="IFSC Code"
            margin="normal"
            {...register('IFSC')}
          />

          <TextField
            fullWidth
            label="UPI ID"
            margin="normal"
            {...register('UPI ID')}
          />

          <TextField
            fullWidth
            label="Emergency Contact"
            margin="normal"
            {...register('Emergency Contact')}
          />

          <FormControl fullWidth margin="normal">
            <InputLabel>Status</InputLabel>
            <Select
              label="Status"
              {...register('Status')}
            >
              <MenuItem value="Active">Active</MenuItem>
              <MenuItem value="Inactive">Inactive</MenuItem>
            </Select>
          </FormControl>

          <TextField
            fullWidth
            label="Notes"
            margin="normal"
            multiline
            rows={3}
            {...register('Notes')}
          />

          <Button
            fullWidth
            type="submit"
            variant="contained"
            size="large"
            sx={{ mt: 3, mb: 2 }}
            disabled={loading}
          >
            {loading ? (
              <>
                <CircularProgress size={24} sx={{ color: 'white', mr: 1 }} />
                Saving...
              </>
            ) : (isEdit ? 'Update Labour' : 'Add Labour')}
          </Button>
          <Button
            fullWidth
            onClick={() => navigate('/labour')}
            disabled={loading}
          >
            Cancel
          </Button>
        </form>
      </Paper>
    </Box>
  )
}

export default AddLabour
