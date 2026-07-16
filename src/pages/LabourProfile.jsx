import React from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  Button,
  List,
  ListItem,
  ListItemText
} from '@mui/material'
import { useApp } from '../contexts/AppContext'

const LabourProfile = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { labours, attendance, payroll, advances } = useApp()

  const labour = labours.find(l => l['Labour ID'] === id)

  if (!labour) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography>Labour not found</Typography>
        <Button onClick={() => navigate('/labour')}>Back</Button>
      </Box>
    )
  }

  const labourAttendance = attendance.filter(a => a['Labour ID'] === id)
  const labourPayroll = payroll.filter(p => p['Labour ID'] === id)
  const labourAdvances = advances.filter(a => a['Labour ID'] === id)

  return (
    <Box sx={{ p: 2 }}>
      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ textAlign: 'center' }}>
          <Avatar
            src={labour['Photo URL']}
            sx={{ width: 120, height: 120, mx: 'auto', mb: 2 }}
          >
            {(labour['Full Name'] || 'L').charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="h5" fontWeight="bold">
            {labour['Full Name']}
          </Typography>
          <Chip
            label={labour['Status'] || 'Active'}
            color={labour['Status'] === 'Inactive' ? 'default' : 'success'}
            sx={{ mt: 1 }}
          />
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Personal Details
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Mobile Number" secondary={labour['Mobile Number']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Aadhaar Number" secondary={labour['Aadhaar Number']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Address" secondary={labour['Address']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Joining Date" secondary={labour['Joining Date']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Skill" secondary={labour['Skill']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Department" secondary={labour['Department']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Current Site" secondary={labour['Current Site']} />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Salary Details
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Daily Wage" secondary={`₹${labour['Daily Wage'] || 0}`} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Monthly Salary" secondary={`₹${labour['Monthly Salary'] || 0}`} />
            </ListItem>
            <ListItem>
              <ListItemText primary="OT Rate" secondary={`₹${labour['OT Rate'] || 0}/hr`} />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Bank Details
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText primary="Bank Name" secondary={labour['Bank Name']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="Account Number" secondary={labour['Account Number']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="IFSC" secondary={labour['IFSC']} />
            </ListItem>
            <ListItem>
              <ListItemText primary="UPI ID" secondary={labour['UPI ID']} />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Attendance History
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {labourAttendance.length} records
          </Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Salary History
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {labourPayroll.length} records
          </Typography>
        </CardContent>
      </Card>

      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Advance History
          </Typography>
          <Typography variant="body2" color="textSecondary">
            {labourAdvances.length} records
          </Typography>
        </CardContent>
      </Card>

      <Button
        fullWidth
        variant="contained"
        onClick={() => navigate(`/labour/edit/${id}`)}
        sx={{ mb: 2 }}
      >
        Edit Labour
      </Button>
      <Button fullWidth onClick={() => navigate('/labour')}>
        Back
      </Button>
    </Box>
  )
}

export default LabourProfile
