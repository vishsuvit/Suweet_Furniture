import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Card,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Menu,
  Popover,
  Divider,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import { FilterAlt, PictureAsPdf, TableChart, Download, Delete } from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import apiService from '../services/api'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import dayjs from 'dayjs'

const Reports = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { labours, attendance, payroll, expenses, advances, deleteExpense, deleteAdvance } = useApp()
  const [dateFrom, setDateFrom] = useState(dayjs().format('YYYY-MM-DD'))
  const [dateTo, setDateTo] = useState(dayjs().format('YYYY-MM-DD'))
  const [reportType, setReportType] = useState('attendance')
  const [statusFilter, setStatusFilter] = useState('all')
  const [previewData, setPreviewData] = useState([])
  const [previewHeaders, setPreviewHeaders] = useState([])
  const [loading, setLoading] = useState(false)
  const [filterAnchorEl, setFilterAnchorEl] = useState(null)
  const [downloadAnchorEl, setDownloadAnchorEl] = useState(null)
  const [appliedFilters, setAppliedFilters] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  // Handle incoming filter from dashboard
  useEffect(() => {
    if (location.state?.filter) {
      const filter = location.state.filter
      setStatusFilter(filter)
      setAppliedFilters(true)
    }
  }, [location.state])

  const cleanNumber = (value) => {
    if (typeof value === 'number' && !isNaN(value)) {
      return value
    }
    if (typeof value === 'string') {
      const cleaned = value.replace(/[^\d.-]/g, '')
      const parsed = parseFloat(cleaned)
      return !isNaN(parsed) ? parsed : 0
    }
    return 0
  }

  const generatePDF = (data, title, headers) => {
    const doc = new jsPDF({ orientation: 'landscape' })
    doc.setFontSize(18)
    doc.text('Suweet Furniture', 14, 22)
    doc.setFontSize(14)
    doc.text(title, 14, 32)
    doc.setFontSize(10)
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 40)
    doc.text(`Date Range: ${dateFrom} to ${dateTo}`, 14, 46)

    autoTable(doc, {
      head: [headers],
      body: data,
      startY: 52,
      theme: 'grid',
      styles: { fontSize: 9, cellPadding: 3 }
    })

    doc.save(`${title.replace(/\s+/g, '_')}.pdf`)
  }

  const generateExcel = (data, title, headers) => {
    const jsonData = data.map(row => {
      const obj = {}
      headers.forEach((h, i) => {
        obj[h] = row[i]
      })
      return obj
    })

    const ws = XLSX.utils.json_to_sheet(jsonData)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Report')
    XLSX.writeFile(wb, `${title.replace(/\s+/g, '_')}.xlsx`)
  }

  const generateAttendanceReport = () => {
    let filtered = attendance.filter(a => {
      if (!a.Date) return false
      
      if (appliedFilters) {
        if (dateFrom && a.Date < dateFrom) return false
        if (dateTo && a.Date > dateTo) return false
      }
      
      if (statusFilter !== 'all') {
        if (statusFilter === 'present') {
          return !['Absent'].includes(a.Status)
        } else if (statusFilter === 'absent') {
          return a.Status === 'Absent'
        } else if (statusFilter === 'overtime') {
          return a.Status === 'Overtime'
        } else if (statusFilter === 'halfday') {
          return a.Status === 'Half Day'
        }
      }
      return true
    })

    const data = filtered.map(a => {
      const amount = cleanNumber(a.Amount)
      const otHours = cleanNumber(a['OT Hours'])
      return [
        a.Date,
        a['Labour Name'] || '',
        a.Site || '',
        a.Status || 'Absent',
        a.Status === 'Overtime' ? otHours : '-',
        amount > 0 ? `Rs. ${Math.round(amount)}` : '-',
        a['Attendance ID'] || ''
      ]
    })

    const headers = ['Date', 'Labour', 'Site', 'Status', 'OT Hours', 'Amount', 'ID']
    return { data, headers }
  }

  const generatePayrollReport = () => {
    const filtered = payroll.filter(p => {
      if (!p['Month']) return false
      const [year, month] = p['Month'].split('-')
      const payrollDate = `${year}-${month}-01`
      if (appliedFilters) {
        if (dateFrom && payrollDate < dateFrom) return false
        if (dateTo && payrollDate > dateTo) return false
      }
      return true
    })

    const data = filtered.map(p => {
      const totalAmount = cleanNumber(p['Total Amount'])
      const bonus = cleanNumber(p['Bonus'])
      const advance = cleanNumber(p['Advance'])
      const netSalary = cleanNumber(p['Net Salary'])
      return [
        p['Month'],
        p['Labour Name'] || '',
        `Rs. ${Math.round(totalAmount)}`,
        `Rs. ${Math.round(bonus)}`,
        `Rs. ${Math.round(advance)}`,
        `Rs. ${Math.round(netSalary)}`,
        p['Payment Status'] || 'Pending',
        p['Payroll ID'] || ''
      ]
    })

    const headers = ['Month', 'Labour', 'Total Amount', 'Bonus', 'Advance', 'Net Salary', 'Status', 'ID']
    return { data, headers }
  }

  const generateExpenseReport = () => {
    const filtered = expenses.filter(e => {
      if (!e.Date) return false
      if (appliedFilters) {
        if (dateFrom && e.Date < dateFrom) return false
        if (dateTo && e.Date > dateTo) return false
      }
      return true
    })

    const data = filtered.map(e => {
      const amount = cleanNumber(e.Amount)
      return [
        e.Date,
        e.Category || '',
        e.Description || '',
        `Rs. ${Math.round(amount)}`,
        e['Payment Method'] || '',
        e.Site || '',
        e['Expense ID'] || ''
      ]
    })

    const headers = ['Date', 'Category', 'Description', 'Amount', 'Payment Method', 'Site', 'ID']
    return { data, headers }
  }

  const generateAdvanceReport = () => {
    const filtered = advances.filter(a => {
      if (!a.Date) return false
      if (appliedFilters) {
        if (dateFrom && a.Date < dateFrom) return false
        if (dateTo && a.Date > dateTo) return false
      }
      return true
    })

    const data = filtered.map(a => {
      const amount = cleanNumber(a.Amount)
      return [
        a.Date,
        a['Labour Name'] || '',
        `Rs. ${Math.round(amount)}`,
        a.Reason || '',
        a['Payment Method'] || '',
        a['Advance ID'] || ''
      ]
    })

    const headers = ['Date', 'Labour', 'Amount', 'Reason', 'Payment Method', 'ID']
    return { data, headers }
  }

  const getReportData = () => {
    switch (reportType) {
      case 'attendance':
        return generateAttendanceReport()
      case 'payroll':
        return generatePayrollReport()
      case 'expense':
        return generateExpenseReport()
      case 'advance':
        return generateAdvanceReport()
      default:
        return { data: [], headers: [] }
    }
  }

  const updatePreview = () => {
    setLoading(true)
    try {
      const report = getReportData()
      setPreviewData(report.data)
      setPreviewHeaders(report.headers)
    } catch (error) {
      console.error('Error generating preview:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    updatePreview()
  }, [reportType, dateFrom, dateTo, statusFilter, labours, attendance, payroll, expenses, advances, appliedFilters])

  const getFilterLabel = () => {
    if (statusFilter === 'all') return 'All'
    if (statusFilter === 'present') return 'Present'
    if (statusFilter === 'absent') return 'Absent'
    if (statusFilter === 'overtime') return 'Overtime'
    if (statusFilter === 'halfday') return 'Half Day'
    return 'All'
  }

  const getReportTitle = () => {
    const baseTitles = {
      attendance: 'Attendance Report',
      payroll: 'Payroll Report',
      expense: 'Expense Report',
      advance: 'Advance Report'
    }
    let title = baseTitles[reportType]
    
    if (reportType === 'attendance' && statusFilter !== 'all') {
      title += ` - ${getFilterLabel()}`
    }
    return title
  }

  const handleFilterClick = (event) => {
    setFilterAnchorEl(event.currentTarget)
  }

  const handleFilterClose = () => {
    setFilterAnchorEl(null)
  }

  const handleApplyFilters = () => {
    setAppliedFilters(true)
    handleFilterClose()
  }

  const handleDownloadClick = (event) => {
    setDownloadAnchorEl(event.currentTarget)
  }

  const handleDownloadClose = () => {
    setDownloadAnchorEl(null)
  }

  const onDownloadPDF = () => {
    setDownloading(true)
    try {
      const report = getReportData()
      if (report.data.length === 0) return
      // Remove the last ID column for PDF
      const pdfHeaders = report.headers.slice(0, -1)
      const pdfData = report.data.map(row => row.slice(0, -1))
      generatePDF(pdfData, getReportTitle(), pdfHeaders)
      handleDownloadClose()
    } finally {
      setDownloading(false)
    }
  }

  const onDownloadExcel = () => {
    setDownloading(true)
    try {
      const report = getReportData()
      if (report.data.length === 0) return
      // Remove the last ID column for Excel
      const excelHeaders = report.headers.slice(0, -1)
      const excelData = report.data.map(row => row.slice(0, -1))
      generateExcel(excelData, getReportTitle(), excelHeaders)
      handleDownloadClose()
    } finally {
      setDownloading(false)
    }
  }

  const handleDeleteClick = (item, type) => {
    setItemToDelete({ item, type })
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return
    setDeleting(true)
    try {
      if (itemToDelete.type === 'expense') {
        await deleteExpense(itemToDelete.item[itemToDelete.item.length - 1]) // Last element is ID
      } else if (itemToDelete.type === 'advance') {
        await deleteAdvance(itemToDelete.item[itemToDelete.item.length - 1]) // Last element is ID
      }
    } catch (error) {
      console.error('Error deleting item:', error)
    } finally {
      setDeleteDialogOpen(false)
      setItemToDelete(null)
      setDeleting(false)
    }
  }

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          📄 Reports
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton color="primary" onClick={handleFilterClick}>
            <FilterAlt />
          </IconButton>
          <IconButton 
            color="secondary" 
            onClick={handleDownloadClick}
            disabled={previewData.length === 0 || downloading}
          >
            {downloading ? <CircularProgress size={20} /> : <Download />}
          </IconButton>
        </Box>
      </Box>

      {/* Filter Popover */}
      <Popover
        open={Boolean(filterAnchorEl)}
        anchorEl={filterAnchorEl}
        onClose={handleFilterClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        PaperProps={{ sx: { p: 2, minWidth: 300 } }}
      >
        <Typography variant="subtitle1" fontWeight="bold" mb={2}>
          Filter Options
        </Typography>

        <FormControl fullWidth margin="normal">
          <InputLabel>Report Type</InputLabel>
          <Select
            value={reportType}
            label="Report Type"
            onChange={(e) => setReportType(e.target.value)}
          >
            <MenuItem value="attendance">Attendance Report</MenuItem>
            <MenuItem value="payroll">Payroll Report</MenuItem>
            <MenuItem value="expense">Expense Report</MenuItem>
            <MenuItem value="advance">Advance Report</MenuItem>
          </Select>
        </FormControl>

        <TextField
          fullWidth
          type="date"
          label="From Date"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          InputLabelProps={{ shrink: true }}
          margin="normal"
        />

        <TextField
          fullWidth
          type="date"
          label="To Date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          InputLabelProps={{ shrink: true }}
          margin="normal"
        />

        {reportType === 'attendance' && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" fontWeight="bold" mb={1}>
              Attendance Status
            </Typography>
            <ToggleButtonGroup
              value={statusFilter}
              exclusive
              onChange={(e, newStatus) => {
                if (newStatus !== null) {
                  setStatusFilter(newStatus)
                }
              }}
              size="small"
              fullWidth
            >
              <ToggleButton value="all">All</ToggleButton>
              <ToggleButton value="present">Present</ToggleButton>
              <ToggleButton value="halfday">Half Day</ToggleButton>
              <ToggleButton value="overtime">Overtime</ToggleButton>
              <ToggleButton value="absent">Absent</ToggleButton>
            </ToggleButtonGroup>
          </>
        )}

        <Button
          fullWidth
          variant="contained"
          color="secondary"
          onClick={handleApplyFilters}
          sx={{ mt: 2 }}
        >
          Apply Filters
        </Button>
      </Popover>

      {/* Download Menu */}
      <Menu
        open={Boolean(downloadAnchorEl)}
        anchorEl={downloadAnchorEl}
        onClose={handleDownloadClose}
      >
        <MenuItem onClick={onDownloadPDF} disabled={downloading}>
          {downloading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : <PictureAsPdf sx={{ mr: 1 }} />}
          {downloading ? 'Downloading...' : 'Download PDF'}
        </MenuItem>
        <MenuItem onClick={onDownloadExcel} disabled={downloading}>
          {downloading ? <CircularProgress size={20} sx={{ mr: 1 }} /> : <TableChart sx={{ mr: 1 }} />}
          {downloading ? 'Downloading...' : 'Download Excel'}
        </MenuItem>
      </Menu>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
          {appliedFilters && (
            <>
              <Chip label={`From: ${dateFrom}`} size="small" variant="outlined" />
              <Chip label={`To: ${dateTo}`} size="small" variant="outlined" />
              {reportType === 'attendance' && statusFilter !== 'all' && (
                <Chip label={getFilterLabel()} size="small" color="primary" />
              )}
            </>
          )}
          {!appliedFilters && (
            <Typography variant="body2" color="text.secondary">
              Showing all data (click filter to apply date range)
            </Typography>
          )}
        </Box>
      </Paper>

      <Typography variant="subtitle1" fontWeight="bold" gutterBottom>
        Preview: {getReportTitle()}
      </Typography>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {!loading && previewData.length === 0 && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            No data available for the selected date range.
          </Typography>
        </Card>
      )}

      {!loading && previewData.length > 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                {previewHeaders.slice(0, -1).map((header, index) => (
                  <TableCell key={index} sx={{ fontWeight: 'bold' }}>
                    {header}
                  </TableCell>
                ))}
                {(reportType === 'expense' || reportType === 'advance') && (
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                )}
              </TableRow>
            </TableHead>
            <TableBody>
              {previewData.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.slice(0, -1).map((cell, cellIndex) => (
                    <TableCell key={cellIndex}>
                      {cell}
                    </TableCell>
                  ))}
                  {(reportType === 'expense' || reportType === 'advance') && (
                    <TableCell>
                      <IconButton
                        color="error"
                        size="small"
                        onClick={() => handleDeleteClick(row, reportType)}
                      >
                        <Delete />
                      </IconButton>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
      >
        <DialogTitle>Delete Item</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this item? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} disabled={deleting}>Cancel</Button>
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
    </Box>
  )
}

export default Reports