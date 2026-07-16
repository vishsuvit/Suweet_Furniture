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
  CircularProgress
} from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import { cleanNumber } from '../services/api'
import dayjs from 'dayjs'

const Advances = () => {
  const navigate = useNavigate()
  const { labours, advances, deleteAdvance, updateAdvance } = useApp()
  const [openEdit, setOpenEdit] = useState(false)
  const [openDelete, setOpenDelete] = useState(false)
  const [selectedAdvance, setSelectedAdvance] = useState(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const [editForm, setEditForm] = useState({
    Date: '',
    LabourID: '',
    Amount: '',
    Reason: '',
    PaymentMethod: '',
    Remarks: ''
  })

  const handleEditClick = (advance) => {
    setSelectedAdvance(advance)
    setEditForm({
      Date: advance.Date || dayjs().format('YYYY-MM-DD'),
      LabourID: advance['Labour ID'] || '',
      Amount: advance.Amount || '',
      Reason: advance.Reason || '',
      PaymentMethod: advance['Payment Method'] || '',
      Remarks: advance.Remarks || ''
    })
    setOpenEdit(true)
  }

  const handleDeleteClick = (advance) => {
    setSelectedAdvance(advance)
    setOpenDelete(true)
  }

  const handleEditSubmit = async () => {
    if (!selectedAdvance) return
    setIsSaving(true)
    try {
      const labour = labours.find(l => String(l['Labour ID']) === String(editForm.LabourID))
      await updateAdvance(selectedAdvance['Advance ID'], {
        Date: editForm.Date,
        'Labour ID': editForm.LabourID,
        'Labour Name': labour?.['Full Name'] || '',
        Amount: cleanNumber(editForm.Amount),
        Reason: editForm.Reason,
        'Payment Method': editForm.PaymentMethod,
        Remarks: editForm.Remarks
      })
      setOpenEdit(false)
    } catch (error) {
      console.error('Error updating advance:', error)
      alert('Error updating advance')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedAdvance) return
    setIsDeleting(true)
    try {
      await deleteAdvance(selectedAdvance['Advance ID'])
      setOpenDelete(false)
    } catch (error) {
      console.error('Error deleting advance:', error)
      alert('Error deleting advance')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold">
          💵 Advances
        </Typography>
        <IconButton
          color="primary"
          onClick={() => navigate('/advance/add')}
          sx={{
            backgroundColor: 'primary.main',
            color: 'white',
            '&:hover': { backgroundColor: 'primary.dark' }
          }}
        >
          <Add />
        </IconButton>
      </Box>

      {advances.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No advances recorded yet
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => navigate('/advance/add')}
            sx={{ mt: 2 }}
          >
            Add First Advance
          </Button>
        </Box>
      ) : (
        <Grid container spacing={2}>
          {advances.slice().sort((a, b) => new Date(b.Date) - new Date(a.Date)).map((advance) => (
            <Grid item xs={12} sm={6} md={4} key={advance['Advance ID']}>
              <Card>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight="bold">
                    {advance['Labour Name'] || 'Advance'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {advance.Date}
                  </Typography>
                  <Typography variant="h6" color="primary" sx={{ mt: 1 }}>
                    ₹{cleanNumber(advance.Amount).toLocaleString()}
                  </Typography>
                  {advance.Reason && (
                    <Typography variant="body2" color="text.secondary">
                      Reason: {advance.Reason}
                    </Typography>
                  )}
                  {advance['Payment Method'] && (
                    <Typography variant="body2" color="text.secondary">
                      Payment: {advance['Payment Method']}
                    </Typography>
                  )}
                  {advance.Remarks && (
                    <Typography variant="body2" color="text.secondary">
                      {advance.Remarks}
                    </Typography>
                  )}
                </CardContent>
                <CardActions>
                  <Button
                    startIcon={<Edit />}
                    size="small"
                    onClick={() => handleEditClick(advance)}
                  >
                    Edit
                  </Button>
                  <Button
                    startIcon={<Delete />}
                    size="small"
                    color="error"
                    onClick={() => handleDeleteClick(advance)}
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
        <DialogTitle>Edit Advance</DialogTitle>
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
            <InputLabel>Labour</InputLabel>
            <Select
              label="Labour"
              value={editForm.LabourID}
              onChange={(e) => setEditForm({ ...editForm, LabourID: e.target.value })}
            >
              {labours.filter(l => l.Status !== 'Inactive').map((labour) => (
                <MenuItem key={labour['Labour ID']} value={labour['Labour ID']}>
                  {labour['Full Name']}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            fullWidth
            label="Amount"
            type="number"
            margin="normal"
            value={editForm.Amount}
            onChange={(e) => setEditForm({ ...editForm, Amount: e.target.value })}
          />
          <TextField
            fullWidth
            label="Reason"
            multiline
            rows={3}
            margin="normal"
            value={editForm.Reason}
            onChange={(e) => setEditForm({ ...editForm, Reason: e.target.value })}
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
        <DialogTitle>Delete Advance</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this advance?</Typography>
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

export default Advances
