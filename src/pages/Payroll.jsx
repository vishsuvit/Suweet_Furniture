import React, { useState, useEffect } from 'react'
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  Card,
  CardContent,
  List,
  Chip,
  CircularProgress,
  Alert,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material'
import { Autocomplete } from '@mui/material'
import {
  Download,
  PictureAsPdf,
  TableChart,
  Refresh
} from '@mui/icons-material'
import { useApp } from '../contexts/AppContext'
import api, { cleanNumber } from '../services/api'
import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import dayjs from 'dayjs'

const Payroll = () => {
  const { labours, attendance, payroll, expenses, advances, loadAllData, loading } = useApp()
  const [selectedMonth, setSelectedMonth] = useState(dayjs().format('YYYY-MM'))
  const [selectedLabour, setSelectedLabour] = useState('')
  const [saveMessage, setSaveMessage] = useState(null)
  const [downloadAnchorEl, setDownloadAnchorEl] = useState(null)
  const [downloading, setDownloading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const handleGeneratePayroll = async () => {
    setGenerating(true)
    try {
      await api.generatePayroll({ Month: selectedMonth })
      await loadAllData()
      setSaveMessage({ type: 'success', text: 'Payroll generated successfully!' })
    } catch (error) {
      console.error('Error generating payroll:', error)
      setSaveMessage({ type: 'error', text: 'Error generating payroll' })
    } finally {
      setGenerating(false)
      setTimeout(() => setSaveMessage(null), 3000)
    }
  }

  const [year, month] = selectedMonth.split('-')

  // Get attendance for the selected month
  const monthAttendance = attendance.filter(a => {
    if (!a.Date) return false
    const [y, m] = a.Date.split('-')
    return y === year && m === month
  })

  const getLabourPayroll = (labour) => {
    return payroll.find(p =>
      String(p['Labour ID']) === String(labour['Labour ID']) &&
      p['Month'] === selectedMonth
    )
  }

  // Calculate total advances for a labour
  const getLabourAdvances = (labour) => {
    const filteredAdvances = advances.filter(a => {
      if (!a['Labour ID']) return false
      if (String(a['Labour ID']) !== String(labour['Labour ID'])) return false
      if (!a.Date) return false
      const [y, m] = a.Date.split('-')
      return y === year && m === month
    })
    const total = filteredAdvances.reduce((sum, a) => sum + cleanNumber(a.Amount), 0)
    return total
  }

  // Calculate total expenses (payments) for a labour
  const getLabourExpenses = (labour) => {
    const filteredExpenses = expenses.filter(e => {
      if (!e['Labour ID']) return false
      if (String(e['Labour ID']) !== String(labour['Labour ID'])) return false
      if (!e.Date) return false
      const [y, m] = e.Date.split('-')
      return y === year && m === month
    })
    const total = filteredExpenses.reduce((sum, e) => sum + cleanNumber(e.Amount), 0)
    return total
  }

  const calculateLabourTotal = (labour) => {
    const labourAttendance = monthAttendance.filter(a => String(a['Labour ID']) === String(labour['Labour ID']))
    const total = labourAttendance.reduce((sum, a) => {
      const amount = cleanNumber(a.Amount)
      return sum + amount
    }, 0)
    return total
  }

  // Generate PDF
  const generatePDF = () => {
    setDownloading(true)
    try {
      const doc = new jsPDF({ orientation: 'landscape' }) // Use landscape mode
      doc.setFontSize(18)
      doc.text('Suweet Furniture', 14, 22)
      doc.setFontSize(14)
      let reportTitle = `Consolidated Payment Report - ${selectedMonth}`
      if (selectedLabour) {
        const labour = displayLabours[0]
        if (labour) {
          reportTitle += ` - ${labour['Full Name']}`
        }
      }
      doc.text(reportTitle, 14, 32)
      doc.setFontSize(10)
      doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 40)

      const round = (v) => Math.round(cleanNumber(v || 0))
      // Use ASCII "Rs." in PDF to avoid font glyph issues with the ₹ symbol
      const fmt = (v) => `Rs. ${round(v).toLocaleString('en-IN')}`

      const tableData = displayLabours.map(labour => {
        const totalAmount = calculateLabourTotal(labour)
        const existingPayroll = getLabourPayroll(labour)
        const totalAdvances = getLabourAdvances(labour)
        const totalExpenses = getLabourExpenses(labour)
        
        return [
          labour['Full Name'] || '',
          fmt(totalAmount),
          fmt(existingPayroll?.['Bonus'] || 0),
          fmt(existingPayroll?.['Allowance'] || 0),
          fmt(existingPayroll?.['Deduction'] || 0),
          fmt(totalAdvances),
          fmt(totalExpenses),
          fmt((existingPayroll?.['Net Salary'] || totalAmount) - totalAdvances - totalExpenses),
          existingPayroll?.['Payment Status'] || 'Not Generated'
        ]
      })

      autoTable(doc, {
        head: [['Labour', 'Attendance Amount', 'Bonus', 'Allowance', 'Deduction', 'Advances', 'Payments', 'Balance', 'Status']],
        body: tableData,
        startY: 52,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
          0: { cellWidth: 40 }, // Labour
          1: { cellWidth: 30 }, // Attendance Amount
          2: { cellWidth: 20 }, // Bonus
          3: { cellWidth: 22 }, // Allowance
          4: { cellWidth: 22 }, // Deduction
          5: { cellWidth: 22 }, // Advances
          6: { cellWidth: 22 }, // Payments
          7: { cellWidth: 25 }, // Balance
          8: { cellWidth: 25 }  // Status
        }
      })

      // If a single labour is selected, append date-wise Advances and Expenses tables
      if (selectedLabour && displayLabours.length === 1) {
        const labour = displayLabours[0]
        const afterY = doc.lastAutoTable ? (doc.lastAutoTable.finalY + 10) : 52

        const labourAdvances = advances
          .filter(a => String(a['Labour ID']) === String(labour['Labour ID']) && a.Date && a.Date.startsWith(selectedMonth))
          .map(a => ({ Date: a.Date, Amount: fmt(a.Amount), Remarks: a.Remarks || '' }))

        if (labourAdvances.length > 0) {
          doc.setFontSize(12)
          doc.text('Advances (date-wise)', 14, afterY)
          autoTable(doc, {
            head: [['Date', 'Amount', 'Remarks']],
            body: labourAdvances.map(a => [a.Date, a.Amount, a.Remarks]),
            startY: afterY + 6,
            theme: 'grid',
            styles: { fontSize: 9, cellPadding: 3 }
          })
        }

        const nextAfterY = doc.lastAutoTable ? (doc.lastAutoTable.finalY + 10) : afterY + 30
        const labourExpenses = expenses
          .filter(e => String(e['Labour ID']) === String(labour['Labour ID']) && e.Date && e.Date.startsWith(selectedMonth))
          .map(e => ({ Date: e.Date, Amount: fmt(e.Amount), Remarks: e.Remarks || '' }))

        if (labourExpenses.length > 0) {
          doc.setFontSize(12)
          doc.text('Expenses (date-wise)', 14, nextAfterY)
          autoTable(doc, {
            head: [['Date', 'Amount', 'Remarks']],
            body: labourExpenses.map(e => [e.Date, e.Amount, e.Remarks]),
            startY: nextAfterY + 6,
            theme: 'grid',
            styles: { fontSize: 9, cellPadding: 3 }
          })
        }
      }

      let fileName = `Consolidated_Payment_Report_${selectedMonth}`
      if (selectedLabour) {
        const labour = displayLabours[0]
        if (labour) {
          fileName += `_${labour['Full Name'].replace(/\s+/g, '_')}`
        }
      }
      fileName += '.pdf'
      doc.save(fileName)
      setDownloadAnchorEl(null)
    } finally {
      setDownloading(false)
    }
  }

  // Generate Excel
  const generateExcel = () => {
    setDownloading(true)
    try {
      const tableData = displayLabours.map(labour => {
        const totalAmount = calculateLabourTotal(labour)
        const existingPayroll = getLabourPayroll(labour)
        const totalAdvances = getLabourAdvances(labour)
        const totalExpenses = getLabourExpenses(labour)
        const round = (v) => Math.round(cleanNumber(v || 0))
        const fmt = (v) => `₹${round(v).toLocaleString('en-IN')}`
        
        return {
          'Labour': labour['Full Name'] || '',
          'Attendance Amount': fmt(totalAmount),
          'Bonus': fmt(existingPayroll?.['Bonus'] || 0),
          'Allowance': fmt(existingPayroll?.['Allowance'] || 0),
          'Deduction': fmt(existingPayroll?.['Deduction'] || 0),
          'Advances': fmt(totalAdvances),
          'Payments': fmt(totalExpenses),
          'Balance': fmt((existingPayroll?.['Net Salary'] || totalAmount) - totalAdvances - totalExpenses),
          'Status': existingPayroll?.['Payment Status'] || 'Not Generated'
        }
      })

      const ws = XLSX.utils.json_to_sheet(tableData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Report')
      // If a single labour is selected, add separate sheets for Advances and Expenses (date-wise)
      if (selectedLabour && displayLabours.length === 1) {
        const labour = displayLabours[0]
        const labourAdvances = advances
          .filter(a => String(a['Labour ID']) === String(labour['Labour ID']) && a.Date && a.Date.startsWith(selectedMonth))
          .map(a => ({ Date: a.Date, Amount: `₹${Math.round(cleanNumber(a.Amount)).toLocaleString('en-IN')}`, Remarks: a.Remarks || '' }))
        if (labourAdvances.length > 0) {
          const wsAdv = XLSX.utils.json_to_sheet(labourAdvances)
          XLSX.utils.book_append_sheet(wb, wsAdv, 'Advances')
        }

        const labourExpenses = expenses
          .filter(e => String(e['Labour ID']) === String(labour['Labour ID']) && e.Date && e.Date.startsWith(selectedMonth))
          .map(e => ({ Date: e.Date, Amount: `₹${Math.round(cleanNumber(e.Amount)).toLocaleString('en-IN')}`, Remarks: e.Remarks || '' }))
        if (labourExpenses.length > 0) {
          const wsExp = XLSX.utils.json_to_sheet(labourExpenses)
          XLSX.utils.book_append_sheet(wb, wsExp, 'Expenses')
        }
      }

      let excelFileName = `Consolidated_Payment_Report_${selectedMonth}`
      if (selectedLabour) {
        const labour = displayLabours[0]
        if (labour) {
          excelFileName += `_${labour['Full Name'].replace(/\s+/g, '_')}`
        }
      }
      excelFileName += '.xlsx'
      XLSX.writeFile(wb, excelFileName)
      setDownloadAnchorEl(null)
    } finally {
      setDownloading(false)
    }
  }

  // 先确保工人列表是唯一的
  const uniqueLabours = [...new Map(labours.map(l => [l['Labour ID'], l])).values()]
  const activeLabours = uniqueLabours.filter(l => l.Status !== 'Inactive')
  
  // 应用劳动力筛选
  const displayLabours = selectedLabour 
    ? activeLabours.filter(l => String(l['Labour ID']) === String(selectedLabour)) 
    : activeLabours

  // Calculate grand totals
  const grandTotals = displayLabours.reduce((acc, labour) => {
    const totalAmount = calculateLabourTotal(labour)
    const existingPayroll = getLabourPayroll(labour)
    const totalAdvances = getLabourAdvances(labour)
    const totalExpenses = getLabourExpenses(labour)
    
    acc.totalAttendance += totalAmount
    acc.totalBonus += cleanNumber(existingPayroll?.['Bonus'])
    acc.totalAllowance += cleanNumber(existingPayroll?.['Allowance'])
    acc.totalDeduction += cleanNumber(existingPayroll?.['Deduction'])
    acc.totalAdvances += totalAdvances
    acc.totalExpenses += totalExpenses
    acc.totalBalance += (cleanNumber(existingPayroll?.['Net Salary']) || totalAmount) - totalAdvances - totalExpenses
    
    return acc
  }, {
    totalAttendance: 0,
    totalBonus: 0,
    totalAllowance: 0,
    totalDeduction: 0,
    totalAdvances: 0,
    totalExpenses: 0,
    totalBalance: 0
  })

  return (
    <Box sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5" fontWeight="bold">
          💰 Consolidated Payment Report
        </Typography>
        <Button
          variant="contained"
          startIcon={downloading ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <Download />}
          onClick={(e) => setDownloadAnchorEl(e.currentTarget)}
          disabled={downloading}
        >
          {downloading ? 'Downloading...' : 'Download'}
        </Button>
      </Box>

      {/* Download Menu */}
      <Menu
        open={Boolean(downloadAnchorEl)}
        anchorEl={downloadAnchorEl}
        onClose={() => setDownloadAnchorEl(null)}
      >
        <MenuItem onClick={generatePDF} disabled={downloading}>
          <PictureAsPdf sx={{ mr: 1 }} />
          Download PDF
        </MenuItem>
        <MenuItem onClick={generateExcel} disabled={downloading}>
          <TableChart sx={{ mr: 1 }} />
          Download Excel
        </MenuItem>
      </Menu>

      {saveMessage && <Alert severity={saveMessage.type} sx={{ mb: 2 }}>{saveMessage.text}</Alert>}

      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          fullWidth
          type="month"
          label="Select Month"
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ mb: 2 }}
        />
        <FormControl fullWidth sx={{ mb: 2 }}>
          <Autocomplete
            options={activeLabours}
            getOptionLabel={(option) => option['Full Name'] || ''}
            value={activeLabours.find(l => String(l['Labour ID']) === String(selectedLabour)) || null}
            onChange={(_, newValue) => setSelectedLabour(newValue ? newValue['Labour ID'] : '')}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Search Labour"
                variant="outlined"
              />
            )}
          />
        </FormControl>
        <Button
          fullWidth
          variant="contained"
          color="error"
          startIcon={generating ? <CircularProgress size={20} sx={{ color: 'white' }} /> : <Refresh />}
          onClick={handleGeneratePayroll}
          disabled={generating}
        >
          {generating ? 'Generating Payroll...' : 'Generate Payroll'}
        </Button>
      </Paper>

      {/* Loading indicator */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Report table */}
      {!loading && displayLabours.length > 0 && (
        <TableContainer component={Paper}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 'bold' }}>Labour</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Attendance Amount</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Bonus</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Allowance</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Deduction</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Advances</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Payments</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Balance</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayLabours.map((labour) => {
                const totalAmount = calculateLabourTotal(labour)
                const existingPayroll = getLabourPayroll(labour)
                const totalAdvances = getLabourAdvances(labour)
                const totalExpenses = getLabourExpenses(labour)
                const balance = (existingPayroll?.['Net Salary'] || totalAmount) - totalAdvances - totalExpenses

                return (
                  <TableRow key={labour['Labour ID']}>
                    <TableCell>{labour['Full Name']}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(totalAmount)).toLocaleString('en-IN')}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(existingPayroll?.['Bonus'] || 0)).toLocaleString('en-IN')}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(existingPayroll?.['Allowance'] || 0)).toLocaleString('en-IN')}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(existingPayroll?.['Deduction'] || 0)).toLocaleString('en-IN')}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(totalAdvances)).toLocaleString('en-IN')}</TableCell>
                    <TableCell>₹{Math.round(cleanNumber(totalExpenses)).toLocaleString('en-IN')}</TableCell>
                    <TableCell sx={{ fontWeight: 'bold', color: 'success.main' }}>
                      ₹{Math.round(cleanNumber(balance)).toLocaleString('en-IN')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={existingPayroll?.['Payment Status'] || 'Not Generated'}
                        color={
                          existingPayroll?.['Payment Status'] === 'Paid' ? 'success' :
                          existingPayroll?.['Payment Status'] === 'Unpaid' ? 'warning' : 'default'
                        }
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
              {/* Grand totals */}
              <TableRow sx={{ bgcolor: '#f5f5f5' }}>
                <TableCell sx={{ fontWeight: 'bold' }}>Grand Total</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalAttendance)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalBonus)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalAllowance)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalDeduction)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalAdvances)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold' }}>₹{Math.round(cleanNumber(grandTotals.totalExpenses)).toLocaleString('en-IN')}</TableCell>
                <TableCell sx={{ fontWeight: 'bold', color: 'success.main' }}>
                  ₹{Math.round(cleanNumber(grandTotals.totalBalance)).toLocaleString('en-IN')}
                </TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {!loading && displayLabours.length === 0 && (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            {selectedLabour ? 'No data found for selected labour.' : 'No active labour found.'}
          </Typography>
        </Card>
      )}
    </Box>
  )
}

export default Payroll
