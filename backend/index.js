require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  },
  options: '-c timezone=Asia/Kolkata'
});

pool.on('connect', (client) => {
  client.query("SET TIME ZONE 'Asia/Kolkata'")
    .catch((err) => console.error('Failed to set database timezone:', err));
});

// Helper to sanitize data: convert empty strings to null
const sanitizeData = (data) => {
  if (typeof data === 'object' && data !== null) {
    const sanitized = {};
    for (const key in data) {
      const value = data[key];
      if (value === '' || value === undefined) {
        sanitized[key] = null;
      } else {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
  return data;
};

// Helper function to execute queries
const query = async (text, params = []) => {
  // Sanitize params: convert empty strings to null
  const sanitizedParams = params.map(p => p === '' ? null : p);
  const start = Date.now();
  try {
    const res = await pool.query(text, sanitizedParams);
    const duration = Date.now() - start;
    console.log('Executed query', { text, duration, rows: res.rowCount });
    return res;
  } catch (err) {
    console.error('Error executing query', err);
    throw err;
  }
};

// Test endpoint
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'Test successful!' });
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { loginId, password } = req.body;
    if (!loginId || !password) {
      return res.status(400).json({ success: false, error: 'Login ID and password are required' });
    }

    const result = await query('SELECT * FROM users WHERE "Login ID" = $1 AND "Password" = $2', [loginId, password]);
    
    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid login credentials' });
    }

    const user = result.rows[0];
    // Exclude password from response
    delete user.Password;
    
    res.json({ success: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// LABOURS
// ----------------------

// Get all labours
app.get('/api/getLabours', async (req, res) => {
  try {
    const result = await query('SELECT * FROM labour_master');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Create labour
app.post('/api/createLabour', async (req, res) => {
  try {
    const data = req.body;
    const labourId = data['Labour ID'] || Date.now().toString();
    const params = [
      labourId,
      data['Photo URL'],
      data['Full Name'],
      data['Mobile Number'],
      data['Alternative Number'],
      data['Aadhaar Number'],
      data['Address'],
      data['Date of Birth'],
      data['Joining Date'],
      data['Department'],
      data['Skill'],
      data['Current Site'],
      data['Daily Wage'],
      data['Monthly Salary'],
      data['OT Rate'],
      data['Bank Name'],
      data['Account Number'],
      data['IFSC'],
      data['UPI ID'],
      data['Emergency Contact'],
      data['Status'] || 'Active',
      data['Notes']
    ];
    await query(
      `INSERT INTO labour_master (
        "Labour ID", "Photo URL", "Full Name", "Mobile Number", 
        "Alternative Number", "Aadhaar Number", "Address", "Date of Birth",
        "Joining Date", "Department", "Skill", "Current Site", "Daily Wage",
        "Monthly Salary", "OT Rate", "Bank Name", "Account Number",
        "IFSC", "UPI ID", "Emergency Contact", "Status", "Notes"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22)`,
      params
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Update labour
app.post('/api/updateLabour', async (req, res) => {
  try {
    const data = req.body;
    const labourId = data.id || data['Labour ID'];
    const current = await query('SELECT * FROM labour_master WHERE "Labour ID" = $1', [labourId]);
    if (current.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Labour not found' });
    }
    const existing = current.rows[0];
    const updates = { ...existing, ...data };
    delete updates['Updated Date'];
    const params = [
      updates['Photo URL'],
      updates['Full Name'],
      updates['Mobile Number'],
      updates['Alternative Number'],
      updates['Aadhaar Number'],
      updates['Address'],
      updates['Date of Birth'],
      updates['Joining Date'],
      updates['Department'],
      updates['Skill'],
      updates['Current Site'],
      updates['Daily Wage'],
      updates['Monthly Salary'],
      updates['OT Rate'],
      updates['Bank Name'],
      updates['Account Number'],
      updates['IFSC'],
      updates['UPI ID'],
      updates['Emergency Contact'],
      updates['Status'],
      updates['Notes'],
      labourId
    ];
    await query(
      `UPDATE labour_master SET 
        "Photo URL" = $1, "Full Name" = $2, "Mobile Number" = $3, 
        "Alternative Number" = $4, "Aadhaar Number" = $5, "Address" = $6, 
        "Date of Birth" = $7, "Joining Date" = $8, "Department" = $9, 
        "Skill" = $10, "Current Site" = $11, "Daily Wage" = $12, 
        "Monthly Salary" = $13, "OT Rate" = $14, "Bank Name" = $15, 
        "Account Number" = $16, "IFSC" = $17, "UPI ID" = $18, 
        "Emergency Contact" = $19, "Status" = $20, "Notes" = $21,
        "Updated Date" = CURRENT_TIMESTAMP
      WHERE "Labour ID" = $22`,
      params
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Delete labour
app.post('/api/deleteLabour', async (req, res) => {
  try {
    const { id } = req.body;
    await query('DELETE FROM labour_master WHERE "Labour ID" = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// ATTENDANCE
// ----------------------

app.get('/api/getAttendance', async (req, res) => {
  try {
    const result = await query('SELECT "Attendance ID", "Date", "Labour ID", "Labour Name", "Site", "Status", "OT Hours", "Amount", "Timestamp" FROM attendance ORDER BY "Date" DESC');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/saveAttendance', async (req, res) => {
  try {
    let records = req.body.records;
    if (typeof records === 'string') {
      records = JSON.parse(records);
    }
    if (!Array.isArray(records)) {
      records = [records];
    }
    for (const record of records) {
      const attendanceId = record['Attendance ID'] || Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      const existing = await query(
        'SELECT * FROM attendance WHERE "Labour ID" = $1 AND "Date" = $2',
        [record['Labour ID'], record['Date']]
      );
      if (existing.rows.length > 0) {
        const updates = { ...existing.rows[0], ...record };
        await query(
          `UPDATE attendance SET 
            "Labour Name" = $1, "Site" = $2, "Status" = $3, 
            "OT Hours" = $4, "Amount" = $5, "Timestamp" = CURRENT_TIMESTAMP
          WHERE "Labour ID" = $6 AND "Date" = $7`,
          [
            updates['Labour Name'],
            updates['Site'],
            updates['Status'],
            updates['OT Hours'],
            updates['Amount'],
            updates['Labour ID'],
            updates['Date']
          ]
        );
      } else {
        await query(
          `INSERT INTO attendance (
            "Attendance ID", "Date", "Labour ID", "Labour Name", "Site", 
            "Status", "OT Hours", "Amount"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            attendanceId,
            record['Date'],
            record['Labour ID'],
            record['Labour Name'],
            record['Site'],
            record['Status'],
            record['OT Hours'],
            record['Amount']
          ]
        );
      }
      console.log(`Saved attendance for Labour ${record['Labour ID']} on ${record['Date']} with ID ${attendanceId}`);
    }
    res.json({ success: true, message: `Saved ${records.length} records` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// PAYROLL
// ----------------------

app.get('/api/getPayroll', async (req, res) => {
  try {
    const result = await query('SELECT * FROM payroll');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/generatePayroll', async (req, res) => {
  try {
    const data = req.body;
    const monthValue = data.Month || new Date().getMonth() + 1;
    let month, year;
    if (typeof monthValue === 'string' && monthValue.includes('-')) {
      [year, month] = monthValue.split('-').map(Number);
    } else {
      month = parseInt(monthValue);
      year = new Date().getFullYear();
    }

    const labours = await query('SELECT * FROM labour_master WHERE "Status" != $1', ['Inactive']);
    const attendanceData = await query('SELECT * FROM attendance');

    for (const labour of labours.rows) {
      const labourAttendance = attendanceData.rows.filter(a => {
        if (!a['Date'] || !a['Labour ID']) return false;
        if (String(a['Labour ID']) !== String(labour['Labour ID'])) return false;
        const date = new Date(a['Date']);
        return date.getMonth() + 1 === parseInt(month) && date.getFullYear() === year;
      });

      const totalAmount = labourAttendance.reduce((sum, a) => {
        return sum + (parseFloat(a['Amount']) || 0);
      }, 0);

      const payrollId = Date.now() + '_' + labour['Labour ID'];
      const bonus = parseFloat(data.Bonus) || 0;
      const allowance = parseFloat(data.Allowance) || 0;
      const advance = parseFloat(data.Advance) || 0;
      const deduction = parseFloat(data.Deduction) || 0;
      const grossSalary = totalAmount + bonus + allowance;
      const netSalary = grossSalary - advance - deduction;

      const existing = await query('SELECT * FROM payroll WHERE "Payroll ID" = $1', [payrollId]);
      if (existing.rows.length > 0) {
        await query(
          `UPDATE payroll SET 
            "Total Amount" = $1, "Bonus" = $2, "Allowance" = $3, "Advance" = $4,
            "Deduction" = $5, "Gross Salary" = $6, "Net Salary" = $7, "Remarks" = $8
          WHERE "Payroll ID" = $9`,
          [
            totalAmount, bonus, allowance, advance, deduction,
            grossSalary, netSalary, data.Remarks || '', payrollId
          ]
        );
      } else {
        await query(
          `INSERT INTO payroll (
            "Payroll ID", "Month", "Labour ID", "Labour Name", "Total Amount", 
            "Bonus", "Allowance", "Advance", "Deduction", "Gross Salary", 
            "Net Salary", "Payment Status", "Remarks"
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
          [
            payrollId,
            `${year}-${String(month).padStart(2, '0')}`,
            labour['Labour ID'],
            labour['Full Name'],
            totalAmount,
            bonus,
            allowance,
            advance,
            deduction,
            grossSalary,
            netSalary,
            'Unpaid',
            data.Remarks || ''
          ]
        );
      }
    }

    res.json({ success: true, message: 'Payroll generated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// EXPENSES
// ----------------------

app.get('/api/getExpenses', async (req, res) => {
  try {
    const result = await query('SELECT "Expense ID", "Date", "Labour ID", "Labour Name", "Category", "Description", "Amount", "Payment Method", "Site", "Remarks" FROM expenses ORDER BY "Date" DESC');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/saveExpense', async (req, res) => {
  try {
    const data = req.body;
    const expenseId = data['Expense ID'] || Date.now().toString();
    await query(
      `INSERT INTO expenses (
        "Expense ID", "Date", "Labour ID", "Labour Name", "Category",
        "Description", "Amount", "Payment Method", "Site", "Remarks"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      ON CONFLICT ("Expense ID") DO UPDATE SET
        "Date" = EXCLUDED."Date", "Labour ID" = EXCLUDED."Labour ID",
        "Labour Name" = EXCLUDED."Labour Name", "Category" = EXCLUDED."Category",
        "Description" = EXCLUDED."Description", "Amount" = EXCLUDED."Amount",
        "Payment Method" = EXCLUDED."Payment Method", "Site" = EXCLUDED."Site",
        "Remarks" = EXCLUDED."Remarks"`,
      [
        expenseId,
        data['Date'],
        data['Labour ID'],
        data['Labour Name'],
        data['Category'],
        data['Description'],
        data['Amount'],
        data['Payment Method'],
        data['Site'],
        data['Remarks']
      ]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/updateExpense', async (req, res) => {
  try {
    const data = req.body;
    const expenseId = data.id || data['Expense ID'];
    const current = await query('SELECT * FROM expenses WHERE "Expense ID" = $1', [expenseId]);
    if (current.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Expense not found' });
    }
    const updates = { ...current.rows[0], ...data };
    await query(
      `UPDATE expenses SET 
        "Date" = $1, "Labour ID" = $2, "Labour Name" = $3, 
        "Category" = $4, "Description" = $5, "Amount" = $6, 
        "Payment Method" = $7, "Site" = $8, "Remarks" = $9
      WHERE "Expense ID" = $10`,
      [
        updates['Date'],
        updates['Labour ID'],
        updates['Labour Name'],
        updates['Category'],
        updates['Description'],
        updates['Amount'],
        updates['Payment Method'],
        updates['Site'],
        updates['Remarks'],
        expenseId
      ]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/deleteExpense', async (req, res) => {
  try {
    const { id } = req.body;
    await query('DELETE FROM expenses WHERE "Expense ID" = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// ADVANCES
// ----------------------

app.get('/api/getAdvances', async (req, res) => {
  try {
    const result = await query('SELECT * FROM advance');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/saveAdvance', async (req, res) => {
  try {
    const data = req.body;
    const advanceId = data['Advance ID'] || Date.now().toString();
    await query(
      `INSERT INTO advance (
        "Advance ID", "Date", "Labour ID", "Labour Name", "Amount",
        "Reason", "Payment Method", "Balance", "Remarks"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT ("Advance ID") DO UPDATE SET
        "Date" = EXCLUDED."Date", "Labour ID" = EXCLUDED."Labour ID",
        "Labour Name" = EXCLUDED."Labour Name", "Amount" = EXCLUDED."Amount",
        "Reason" = EXCLUDED."Reason", "Payment Method" = EXCLUDED."Payment Method",
        "Balance" = EXCLUDED."Balance", "Remarks" = EXCLUDED."Remarks"`,
      [
        advanceId,
        data['Date'],
        data['Labour ID'],
        data['Labour Name'],
        data['Amount'],
        data['Reason'],
        data['Payment Method'],
        data['Balance'],
        data['Remarks']
      ]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/updateAdvance', async (req, res) => {
  try {
    const data = req.body;
    const advanceId = data.id || data['Advance ID'];
    const current = await query('SELECT * FROM advance WHERE "Advance ID" = $1', [advanceId]);
    if (current.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Advance not found' });
    }
    const updates = { ...current.rows[0], ...data };
    await query(
      `UPDATE advance SET 
        "Date" = $1, "Labour ID" = $2, "Labour Name" = $3, 
        "Amount" = $4, "Reason" = $5, "Payment Method" = $6, 
        "Balance" = $7, "Remarks" = $8
      WHERE "Advance ID" = $9`,
      [
        updates['Date'],
        updates['Labour ID'],
        updates['Labour Name'],
        updates['Amount'],
        updates['Reason'],
        updates['Payment Method'],
        updates['Balance'],
        updates['Remarks'],
        advanceId
      ]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/deleteAdvance', async (req, res) => {
  try {
    const { id } = req.body;
    await query('DELETE FROM advance WHERE "Advance ID" = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// SITES
// ----------------------

app.get('/api/getSites', async (req, res) => {
  try {
    const result = await query('SELECT * FROM sites');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// SETTINGS
// ----------------------

app.get('/api/getSettings', async (req, res) => {
  try {
    const result = await query('SELECT * FROM settings LIMIT 1');
    const data = result.rows.length > 0 ? result.rows[0] : {};
    delete data.id;
    res.json({ success: true, data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/saveSettings', async (req, res) => {
  try {
    const data = req.body;
    delete data.action;
    await query('DELETE FROM settings');
    if (Object.keys(data).length > 0) {
      const keys = Object.keys(data);
      const values = keys.map(k => data[k]);
      const placeholders = keys.map((_, i) => `$${i + 1}`);
      const queryText = `INSERT INTO settings (${keys.map(k => `"${k}"`).join(', ')}) VALUES (${placeholders.join(', ')})`;
      await query(queryText, values);
    }
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// ----------------------
// DASHBOARD
// ----------------------

app.get('/api/getDashboardData', async (req, res) => {
  try {
    const labours = await query('SELECT * FROM labour_master');
    const attendance = await query('SELECT * FROM attendance');
    const expenses = await query('SELECT * FROM expenses');
    const advances = await query('SELECT * FROM advance');
    res.json({
      success: true,
      data: {
        labours: labours.rows,
        attendance: attendance.rows,
        expenses: expenses.rows,
        advances: advances.rows
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
