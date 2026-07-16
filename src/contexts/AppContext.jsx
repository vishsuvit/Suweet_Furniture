import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

// Helper to deduplicate array by key
const deduplicateArrayByKey = (arr, key) => {
  const map = new Map()
  arr.forEach(item => {
    if (item && item[key] !== undefined) {
      map.set(String(item[key]), item)
    }
  })
  return Array.from(map.values())
}

// Helper to load from localStorage safely
const loadFromStorage = (key, defaultValue = null) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : defaultValue
  } catch (error) {
    console.error(`Error loading ${key} from storage:`, error)
    return defaultValue
  }
}

// Helper to save to localStorage
const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error)
  }
}

const AppContext = createContext()

export const AppProvider = ({ children }) => {
  // Authentication state
  const [user, setUser] = useState(() => loadFromStorage('suweet_attendance_user', null))
  
  // Initial state
  const [labours, setLabours] = useState(() => deduplicateArrayByKey(loadFromStorage('suweet_attendance_labours', []), 'Labour ID'))
  const [attendance, setAttendance] = useState(() => loadFromStorage('suweet_attendance_attendance', []))
  const [payroll, setPayroll] = useState(() => loadFromStorage('suweet_attendance_payroll', []))
  const [expenses, setExpenses] = useState(() => deduplicateArrayByKey(loadFromStorage('suweet_attendance_expenses', []), 'Expense ID'))
  const [advances, setAdvances] = useState(() => deduplicateArrayByKey(loadFromStorage('suweet_attendance_advances', []), 'Advance ID'))
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [deletedLabourIds, setDeletedLabourIds] = useState(() => loadFromStorage('suweet_attendance_deleted_labour_ids', []))
  const [deletedExpenseIds, setDeletedExpenseIds] = useState(() => loadFromStorage('suweet_attendance_deleted_expense_ids', []))
  const [deletedAdvanceIds, setDeletedAdvanceIds] = useState(() => loadFromStorage('suweet_attendance_deleted_advance_ids', []))
  // Notification state
  const [notification, setNotification] = useState(null)

  // Persist user to localStorage
  useEffect(() => saveToStorage('suweet_attendance_user', user), [user])

  // Authentication functions
  const login = useCallback(async (loginId, password) => {
    const result = await api.login(loginId, password)
    if (result.success && result.user) {
      setUser(result.user)
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setUser(null)
  }, [])

  // Persist state to localStorage
  useEffect(() => saveToStorage('suweet_attendance_labours', labours), [labours])
  useEffect(() => saveToStorage('suweet_attendance_attendance', attendance), [attendance])
  useEffect(() => saveToStorage('suweet_attendance_payroll', payroll), [payroll])
  useEffect(() => saveToStorage('suweet_attendance_expenses', expenses), [expenses])
  useEffect(() => saveToStorage('suweet_attendance_advances', advances), [advances])
  useEffect(() => saveToStorage('suweet_attendance_deleted_labour_ids', deletedLabourIds), [deletedLabourIds])
  useEffect(() => saveToStorage('suweet_attendance_deleted_expense_ids', deletedExpenseIds), [deletedExpenseIds])
  useEffect(() => saveToStorage('suweet_attendance_deleted_advance_ids', deletedAdvanceIds), [deletedAdvanceIds])

  // Notification helper
  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => setNotification(null), 3000)
  }, [])

  // Load data once on mount
  const loadAllData = useCallback(async () => {
    try {
      const results = await Promise.allSettled([
        api.getLabours(),
        api.getAttendance(),
        api.getPayroll(),
        api.getExpenses(),
        api.getAdvances(),
        api.getSites()
      ])

      // Process results - always use API data, even if empty
      if (results[0].status === 'fulfilled') {
        const apiLabours = deduplicateArrayByKey(results[0].value?.data || [], 'Labour ID')
        const filteredApiLabours = apiLabours.filter(l => !deletedLabourIds.includes(String(l['Labour ID'])))
        setLabours(filteredApiLabours)
      }

      if (results[1].status === 'fulfilled') {
        const apiAttendance = results[1].value?.data || []
        setAttendance(apiAttendance)
      }

      if (results[2].status === 'fulfilled') {
        setPayroll(deduplicateArrayByKey(results[2].value?.data || [], 'Payroll ID'))
      }

      if (results[3].status === 'fulfilled') {
        const apiExpenses = deduplicateArrayByKey(results[3].value?.data || [], 'Expense ID')
        const filteredApiExpenses = apiExpenses.filter(e => !deletedExpenseIds.includes(String(e['Expense ID'])))
        setExpenses(filteredApiExpenses)
      }

      if (results[4].status === 'fulfilled') {
        const apiAdvances = deduplicateArrayByKey(results[4].value?.data || [], 'Advance ID')
        const filteredApiAdvances = apiAdvances.filter(a => !deletedAdvanceIds.includes(String(a['Advance ID'])))
        setAdvances(filteredApiAdvances)
      }

      if (results[5].status === 'fulfilled') {
        setSites(results[5].value?.data || [])
      }
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }, [deletedLabourIds, deletedExpenseIds, deletedAdvanceIds])

  // Initial load
  useEffect(() => {
    loadAllData()
    // Poll every 60s for updates
    const interval = setInterval(loadAllData, 60000)
    return () => clearInterval(interval)
  }, [loadAllData])

  // Labour Functions
  const addLabour = useCallback(async (labourData) => {
    try {
      await api.createLabour(labourData)
      showNotification('Labour created successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error adding labour:', error)
      showNotification('Error creating labour', 'error')
    }
  }, [showNotification, loadAllData])

  const updateLabour = useCallback(async (labourId, labourData) => {
    try {
      await api.updateLabour(labourId, labourData)
      showNotification('Labour updated successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error updating labour:', error)
      showNotification('Error updating labour', 'error')
    }
  }, [showNotification, loadAllData])

  const deleteLabour = useCallback(async (labourId) => {
    try {
      await api.deleteLabour(labourId)
      showNotification('Labour deleted successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error deleting labour:', error)
      showNotification('Error deleting labour', 'error')
    }
  }, [showNotification, loadAllData])

  // Attendance Functions
  const saveAttendanceForLabour = useCallback(async (labourId, date, attendanceRecord) => {
    try {
      await api.saveAttendance({ records: [{ ...attendanceRecord, Date: date }] })
      showNotification('Attendance marked successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error saving attendance:', error)
      showNotification('Error marking attendance', 'error')
    }
  }, [showNotification, loadAllData])

  const saveBulkAttendance = useCallback(async (records) => {
    try {
      await api.saveAttendance({ records })
      showNotification('Attendance saved successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error saving bulk attendance:', error)
      showNotification('Error saving attendance', 'error')
    }
  }, [showNotification, loadAllData])

  // Expense Functions
  const saveExpense = useCallback(async (expenseData) => {
    try {
      await api.saveExpense(expenseData)
      showNotification('Expense saved successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error saving expense:', error)
      showNotification('Error saving expense', 'error')
    }
  }, [showNotification, loadAllData])

  const updateExpense = useCallback(async (expenseId, expenseData) => {
    try {
      await api.updateExpense(expenseId, expenseData)
      showNotification('Expense updated successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error updating expense:', error)
      showNotification('Error updating expense', 'error')
    }
  }, [showNotification, loadAllData])

  const deleteExpense = useCallback(async (expenseId) => {
    try {
      await api.deleteExpense(expenseId)
      showNotification('Expense deleted successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error deleting expense:', error)
      showNotification('Error deleting expense', 'error')
    }
  }, [showNotification, loadAllData])

  // Advance Functions
  const saveAdvance = useCallback(async (advanceData) => {
    try {
      await api.saveAdvance(advanceData)
      showNotification('Advance saved successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error saving advance:', error)
      showNotification('Error saving advance', 'error')
    }
  }, [showNotification, loadAllData])

  const updateAdvance = useCallback(async (advanceId, advanceData) => {
    try {
      await api.updateAdvance(advanceId, advanceData)
      showNotification('Advance updated successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error updating advance:', error)
      showNotification('Error updating advance', 'error')
    }
  }, [showNotification, loadAllData])

  const deleteAdvance = useCallback(async (advanceId) => {
    try {
      await api.deleteAdvance(advanceId)
      showNotification('Advance deleted successfully!', 'success')
      await loadAllData()
    } catch (error) {
      console.error('Error deleting advance:', error)
      showNotification('Error deleting advance', 'error')
    }
  }, [showNotification, loadAllData])

  const value = {
    user,
    login,
    logout,
    labours,
    setLabours,
    attendance,
    setAttendance,
    payroll,
    setPayroll,
    expenses,
    setExpenses,
    advances,
    setAdvances,
    sites,
    setSites,
    loading,
    loadAllData,
    addLabour,
    updateLabour,
    deleteLabour,
    saveAttendanceForLabour,
    saveBulkAttendance,
    saveExpense,
    updateExpense,
    deleteExpense,
    saveAdvance,
    updateAdvance,
    deleteAdvance,
    notification,
    showNotification
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
