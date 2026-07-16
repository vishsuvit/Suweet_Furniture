// Backend API URL (use environment variable for production, relative path for local dev)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

// Helper to clean and parse numbers
export const cleanNumber = (value) => {
  if (typeof value === 'number' && !isNaN(value)) return value
  if (typeof value === 'string') {
    const cleaned = value.replace(/[^\d.-]/g, '')
    const parsed = parseFloat(cleaned)
    return !isNaN(parsed) ? parsed : 0
  }
  return 0
}

// Helper to clean all numeric fields in data
const cleanNumericFields = (data) => {
  const numericFields = [
    'Daily Wage', 'Monthly Salary', 'OT Rate', 'Amount', 'OT Hours',
    'Total Amount', 'Bonus', 'Allowance', 'Advance', 'Deduction',
    'Gross Salary', 'Net Salary', 'Balance', 'Present', 'Absent', 'Overtime',
    'Advances', 'Payments'
  ]
  
  if (Array.isArray(data)) {
    return data.map(item => {
      const cleanedItem = { ...item }
      numericFields.forEach(field => {
        if (cleanedItem[field] !== undefined) {
          cleanedItem[field] = cleanNumber(cleanedItem[field])
        }
      })
      return cleanedItem
    })
  }
  return data
}

// Helper to handle fetch safely and parse response
const safeFetch = async (url, options = {}) => {
  const response = await fetch(url, options)
  const result = await response.json()
  return result
}

const apiService = {
  async login(loginId, password) {
    try {
      const result = await safeFetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loginId, password })
      })
      return result
    } catch (error) {
      return { success: false, error: 'Login failed' }
    }
  },
  async getLabours() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getLabours?t=${Date.now()}`)
      return { data: cleanNumericFields(result.data || []) }
    } catch (error) {
      return { data: [] }
    }
  },

  async createLabour(data) {
    return safeFetch(`${API_BASE_URL}/createLabour`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  },

  async updateLabour(id, data) {
    return safeFetch(`${API_BASE_URL}/updateLabour`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
  },

  async deleteLabour(id) {
    return safeFetch(`${API_BASE_URL}/deleteLabour`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
  },

  async getAttendance() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getAttendance?t=${Date.now()}`)
      return { data: cleanNumericFields(result.data || []) }
    } catch (error) {
      return { data: [] }
    }
  },

  async saveAttendance(data) {
    return safeFetch(`${API_BASE_URL}/saveAttendance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  },

  async getPayroll() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getPayroll?t=${Date.now()}`)
      return { data: cleanNumericFields(result.data || []) }
    } catch (error) {
      return { data: [] }
    }
  },

  async generatePayroll(data) {
    return safeFetch(`${API_BASE_URL}/generatePayroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  },

  async getExpenses() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getExpenses?t=${Date.now()}`)
      return { data: cleanNumericFields(result.data || []) }
    } catch (error) {
      return { data: [] }
    }
  },

  async saveExpense(data) {
    return safeFetch(`${API_BASE_URL}/saveExpense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  },

  async updateExpense(id, data) {
    return safeFetch(`${API_BASE_URL}/updateExpense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
  },

  async deleteExpense(id) {
    return safeFetch(`${API_BASE_URL}/deleteExpense`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
  },

  async getAdvances() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getAdvances?t=${Date.now()}`)
      return { data: cleanNumericFields(result.data || []) }
    } catch (error) {
      return { data: [] }
    }
  },

  async saveAdvance(data) {
    return safeFetch(`${API_BASE_URL}/saveAdvance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  },

  async updateAdvance(id, data) {
    return safeFetch(`${API_BASE_URL}/updateAdvance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...data })
    })
  },

  async deleteAdvance(id) {
    return safeFetch(`${API_BASE_URL}/deleteAdvance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
  },

  async getSites() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getSites?t=${Date.now()}`)
      return { data: result.data || [] }
    } catch (error) {
      return { data: [] }
    }
  },

  async getSettings() {
    try {
      const result = await safeFetch(`${API_BASE_URL}/getSettings?t=${Date.now()}`)
      return { data: result.data || {} }
    } catch (error) {
      return { data: {} }
    }
  },

  async saveSettings(data) {
    return safeFetch(`${API_BASE_URL}/saveSettings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
  }
}

export default apiService
