import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  CircularProgress
} from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import { cleanNumber } from '../services/api'
import dayjs from 'dayjs'

const Expenses = () => {
  const navigate = useNavigate()
  const { labours, expenses, deleteExpense, updateExpense } = useApp()
  const [openEdit, setOpenEdit] = useState(false)
  const [openDelete, setOpenDelete] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [editForm, setEditForm] = useState({
    Date: '',
    LabourID: '',
    Amount: '',
    PaymentMethod: '',
    Remarks: ''
  })

  const handleEditClick = (expense) => {
    setSelectedExpense(expense)
    setEditForm({
      Date: expense.Date || dayjs().format('YYYY-MM-DD'),
      LabourID: expense['Labour ID'] || '',
      Amount: expense.Amount || '',
      PaymentMethod: expense['Payment Method'] || '',
      Remarks: expense.Remarks || ''
    })
    setOpenEdit(true)
  }

  const handleDeleteClick = (expense) => {
    setSelectedExpense(expense)
    setOpenDelete(true)
  }

  const handleEditSubmit = async () => {
    if (!selectedExpense) return
    setIsSaving(true)
    try {
      const labour = labours.find(l => String(l['Labour ID']) === String(editForm.LabourID))
      await updateExpense(selectedExpense['Expense ID'], {
        Date: editForm.Date,
        'Labour ID': editForm.LabourID,
        'Labour Name': labour?.['Full Name'] || '',
        Amount: cleanNumber(editForm.Amount),
        'Payment Method': editForm.PaymentMethod,
        Remarks: editForm.Remarks
      })
      setOpenEdit(false)
    } catch (error) {
      console.error('Error updating expense:', error)
      alert('Error updating expense')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedExpense) return
    setIsDeleting(true)
    try {
      await deleteExpense(selectedExpense['Expense ID'])
      setOpenDelete(false)
    } catch (error) {
      console.error('Error deleting expense:', error)
      alert('Error deleting expense')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">
          💸 Expenses
        </Typography>
        <IconButton
          color="primary"
          onClick={() => navigate('/expense/add')}
          sx={{
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': { backgroundColor: 'primary.dark' }
          }}
        >
          <Add />
        </IconButton>
      </Box>

      {expenses.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No expenses recorded yet
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/expense/add')}
            sx={{ mt: 2 }}
          >
            Add First Expense
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {expenses.slice().sort((a, b) => new Date(b.Date) - new Date(a.Date)).map((expense) => (
            <Grid item xs={12} sm={6} md={4} key={expense['Expense ID']}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {expense['Labour Name'] || expense.Description || 'Expense'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {expense.Date}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                    ₹{cleanNumber(expense.Amount).toLocaleString()}
                  </Typography>
                  {expense['Payment Method'] && (
                    <Typography variant="body2" color="text.secondary">
                      Payment: {expense['Payment Method']}
                    </Typography>
                  )}
                  {expense.Remarks && (
                    <Typography variant="body2" color="text.secondary">
                      {expense.Remarks}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    startIcon={<Edit />}
                    size="small"
                    onClick={() => handleEditClick(expense)}
                  >
                    Edit
                  </Button>
                  <Button
                    startIcon={<Delete />}
                    size="small"
                    color="error"
                    onClick={() => handleDeleteClick(expense)}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Edit Dialog */}
      <Dialog open={openEdit} onClose={() => setOpenEdit(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Expense</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="Date"
            type="date"
            margin="normal"
            InputLabelProps={{ shrink: true }}
            value={editForm.Date}
            onChange={(e) => setEditForm({ ...editForm, Date: e.target.value })}
          />
          <FormControl fullWidth margin="normal">
            <Autocomplete
              options={labours.filter(l => l.Status !== 'Inactive')}
              getOptionLabel={(option) => option['Full Name'] || ''}
              value={labours.find(l => String(l['Labour ID']) === String(editForm.LabourID)) || null}
              onChange={(_, newValue) => {
                setEditForm({ ...editForm, LabourID: newValue?.['Labour ID'] || '' })
              }}
              renderInput={(params) => (
                <TextField {...params} label="Labour" variant="outlined" />
              )}
            />
          </FormControl>
          <TextField
            fullWidth
            label="Amount"
            type="number"
            margin="normal"
            value={editForm.Amount}
            onChange={(e) => setEditForm({ ...editForm, Amount: e.target.value })}
          />
          <FormControl fullWidth margin="normal">
            <InputLabel>Payment Method</InputLabel>
            <Select
              label="Payment Method"
              value={editForm.PaymentMethod}
              onChange={(e) => setEditForm({ ...editForm, PaymentMethod: e.target.value })}
            >
              <MenuItem value="Cash">Cash</MenuItem>
              <MenuItem value="UPI">UPI</MenuItem>
              <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Remarks"
            multiline
            rows={2}
            margin="normal"
            value={editForm.Remarks}
            onChange={(e) => setEditForm({ ...editForm, Remarks: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEdit(false)}>Cancel</Button>
          <Button
            onClick={handleEditSubmit}
            variant="contained"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Saving...
              </>
            ) : (
              'Save'
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={openDelete} onClose={() => setOpenDelete(false)}>
        <DialogTitle>Delete Expense</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this expense?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDelete(false)}>Cancel</Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}

export default Expenses
