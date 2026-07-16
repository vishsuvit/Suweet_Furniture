import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  Avatar,
  Chip,
  Fab,
  TextField,
  InputAdornment,
  IconButton,
  Container,
  useTheme,
  Card,
  CardContent,
  Badge,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  CircularProgress
} from '@mui/material'
import {
  Add,
  Search,
  Edit,
  MoreVert,
  People,
  Phone,
  Delete,
  PersonOff,
  Person
} from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import api from '../services/api'

const Labour = () => {
  const navigate = useNavigate()
  const { labours, updateLabour, deleteLabour } = useApp()
  const theme = useTheme()
  const [search, setSearch] = useState('')
  const [anchorEl, setAnchorEl] = useState(null)
  const [selectedLabour, setSelectedLabour] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const filteredLabours = labours.filter(l => {
    const name = (l['Full Name'] || '').toLowerCase()
    const mobile = (l['Mobile Number'] || '')
    return name.includes(search.toLowerCase()) || mobile.includes(search)
  })

  const handleMenuOpen = (event, labour) => {
    event.stopPropagation()
    setSelectedLabour(labour)
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    // 只有当对话框没有打开时才清空 selectedLabour
    if (!deleteDialogOpen) {
      setSelectedLabour(null)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedLabour) return
    setDeleting(true)
    try {
      console.log("Labour.jsx: Deleting labour", selectedLabour['Labour ID'])
      await deleteLabour(selectedLabour['Labour ID'])
      setDeleteDialogOpen(false)
      // 清空所有状态
      setAnchorEl(null)
      setSelectedLabour(null)
    } catch (error) {
      console.error('Error deleting labour:', error)
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleStatus = async () => {
    if (!selectedLabour) return
    try {
      const newStatus = selectedLabour.Status === 'Inactive' ? 'Active' : 'Inactive'
      const updatedLabour = {
        ...selectedLabour,
        Status: newStatus
      }
      await updateLabour(selectedLabour['Labour ID'], updatedLabour)
      handleMenuClose()
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ 
        background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
        color: 'white',
        py: 3,
        px: 2,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 28,
        boxShadow: '0 8px 32px rgba(108,92,231,0.25)',
        mb: 3
      }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <Avatar sx={{ bgcolor: 'rgba(255,255,255,0.2)' }}>
              <People />
            </Avatar>
            <Typography variant="h4" fontWeight="700">
              Labour
            </Typography>
          </Box>
          
          {/* Search Bar */}
          <TextField
            fullWidth
            placeholder="Search labour by name or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{
              bgcolor: 'rgba(255,255,255,0.15)',
              borderRadius: 3,
              '& .MuiOutlinedInput-root': {
                '& fieldset': { border: 0 },
                color: 'white',
                '& input::placeholder': { color: 'rgba(255,255,255,0.7)' }
              },
              '& .MuiSvgIcon-root': { color: 'rgba(255,255,255,0.7)' }
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              )
            }}
            variant="outlined"
            size="small"
          />
        </Container>
      </Box>

      <Container maxWidth="lg">
        <List sx={{ px: 0 }}>
          {filteredLabours.map((labour, index) => (
            <Card key={labour['Labour ID'] || index} sx={{ mb: 2 }}>
              <ListItem
                disablePadding
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={(e) => handleMenuOpen(e, labour)}
                  >
                    <MoreVert />
                  </IconButton>
                }
              >
                <ListItemButton 
                  onClick={() => navigate(`/labour/${labour['Labour ID']}`)}
                  sx={{ borderRadius: 2 }}
                >
                  <ListItemAvatar>
                    <Badge
                      overlap="circular"
                      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                      variant="dot"
                      sx={{
                        '& .MuiBadge-badge': {
                          bgcolor: labour.Status !== 'Inactive' ? theme.palette.secondary.main : theme.palette.grey[400]
                        }
                      }}
                    >
                      <Avatar
                        src={labour['Photo URL']}
                        alt={labour['Full Name']}
                        sx={{
                          width: 56,
                          height: 56,
                          bgcolor: `${theme.palette.primary.main}20`,
                          color: theme.palette.primary.main,
                          fontWeight: 700
                        }}
                      >
                        {(labour['Full Name'] || 'L').charAt(0).toUpperCase()}
                      </Avatar>
                    </Badge>
                  </ListItemAvatar>
                  <Box sx={{ flex: 1, ml: 2 }}>
                    <Typography variant="h6" fontWeight="600">
                      {labour['Full Name']}
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
                        <Phone sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" color="text.secondary">
                          {labour['Mobile Number']}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip
                          size="small"
                          label={labour.Status || 'Active'}
                          color={labour.Status === 'Inactive' ? 'default' : 'secondary'}
                          variant="outlined"
                          sx={{ fontWeight: 600 }}
                        />
                        {labour['Current Site'] && (
                          <Chip
                            size="small"
                            label={labour['Current Site']}
                            variant="outlined"
                          />
                        )}
                        {labour.Skill && (
                          <Chip
                            size="small"
                            label={labour.Skill}
                            variant="outlined"
                          />
                        )}
                      </Box>
                    </Box>
                  </Box>
                </ListItemButton>
              </ListItem>
            </Card>
          ))}
        </List>

        {filteredLabours.length === 0 && (
          <Card sx={{ p: 6, textAlign: 'center' }}>
            <People sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              {search ? 'No labour found for your search' : 'No labour yet. Add your first labour!'}
            </Typography>
          </Card>
        )}
      </Container>

      {/* Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            navigate(`/labour/edit/${selectedLabour['Labour ID']}`)
            handleMenuClose()
          }}
        >
          <Edit sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem onClick={handleToggleStatus}>
          {selectedLabour?.Status === 'Inactive' ? (
            <><Person sx={{ mr: 1 }} /> Activate</>
          ) : (
            <><PersonOff sx={{ mr: 1 }} /> Deactivate</>
          )}
        </MenuItem>
        <MenuItem
          onClick={() => {
            // 不要先清空 selectedLabour，只关闭菜单
            setAnchorEl(null)
            // 延迟打开对话框，让状态更新完成
            setTimeout(() => setDeleteDialogOpen(true), 100)
          }}
          sx={{ color: theme.palette.error.main }}
        >
          <Delete sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Delete Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => {
          setDeleteDialogOpen(false)
          setAnchorEl(null)
          setSelectedLabour(null)
        }}
      >
        <DialogTitle>Delete Labour</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete {selectedLabour?.['Full Name']}? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => {
            setDeleteDialogOpen(false)
            setAnchorEl(null)
            setSelectedLabour(null)
          }}>Cancel</Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error"
            disabled={deleting}
          >
            {deleting ? (
              <>
                <CircularProgress size={20} sx={{ mr: 1 }} />
                Deleting...
              </>
            ) : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* FAB */}
      <Fab
        color="primary"
        aria-label="add"
        sx={{ position: 'fixed', bottom: 96, right: 24, boxShadow: '0 8px 32px rgba(108,92,231,0.4)' }}
        onClick={() => navigate('/labour/add')}
      >
        <Add />
      </Fab>
    </Box>
  )
}

export default Labour
