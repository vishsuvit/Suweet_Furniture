-- Create tables for the attendance app

-- Labour Master Table
CREATE TABLE IF NOT EXISTS labour_master (
    "Labour ID" TEXT PRIMARY KEY,
    "Photo URL" TEXT,
    "Full Name" TEXT NOT NULL,
    "Mobile Number" TEXT,
    "Alternative Number" TEXT,
    "Aadhaar Number" TEXT,
    "Address" TEXT,
    "Date of Birth" DATE,
    "Joining Date" DATE,
    "Department" TEXT,
    "Skill" TEXT,
    "Current Site" TEXT,
    "Daily Wage" NUMERIC,
    "Monthly Salary" NUMERIC,
    "OT Rate" NUMERIC,
    "Bank Name" TEXT,
    "Account Number" TEXT,
    "IFSC" TEXT,
    "UPI ID" TEXT,
    "Emergency Contact" TEXT,
    "Status" TEXT DEFAULT 'Active',
    "Notes" TEXT,
    "Created Date" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "Updated Date" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Attendance Table
CREATE TABLE IF NOT EXISTS attendance (
    "Attendance ID" TEXT PRIMARY KEY,
    "Date" DATE NOT NULL,
    "Labour ID" TEXT REFERENCES labour_master("Labour ID"),
    "Labour Name" TEXT,
    "Site" TEXT,
    "Status" TEXT NOT NULL,
    "OT Hours" NUMERIC DEFAULT 1,
    "Amount" NUMERIC DEFAULT 0,
    "Timestamp" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE("Labour ID", "Date")
);

-- Payroll Table
CREATE TABLE IF NOT EXISTS payroll (
    "Payroll ID" TEXT PRIMARY KEY,
    "Month" TEXT NOT NULL,
    "Labour ID" TEXT REFERENCES labour_master("Labour ID"),
    "Labour Name" TEXT,
    "Total Amount" NUMERIC,
    "Bonus" NUMERIC DEFAULT 0,
    "Allowance" NUMERIC DEFAULT 0,
    "Advance" NUMERIC DEFAULT 0,
    "Deduction" NUMERIC DEFAULT 0,
    "Gross Salary" NUMERIC,
    "Net Salary" NUMERIC,
    "Payment Status" TEXT DEFAULT 'Unpaid',
    "Paid Date" DATE,
    "Remarks" TEXT
);

-- Expenses Table
CREATE TABLE IF NOT EXISTS expenses (
    "Expense ID" TEXT PRIMARY KEY,
    "Date" DATE NOT NULL,
    "Labour ID" TEXT REFERENCES labour_master("Labour ID"),
    "Labour Name" TEXT,
    "Category" TEXT,
    "Description" TEXT,
    "Amount" NUMERIC,
    "Payment Method" TEXT,
    "Site" TEXT,
    "Remarks" TEXT
);

-- Advances Table
CREATE TABLE IF NOT EXISTS advance (
    "Advance ID" TEXT PRIMARY KEY,
    "Date" DATE NOT NULL,
    "Labour ID" TEXT REFERENCES labour_master("Labour ID"),
    "Labour Name" TEXT,
    "Amount" NUMERIC,
    "Reason" TEXT,
    "Payment Method" TEXT,
    "Balance" NUMERIC,
    "Remarks" TEXT
);

-- Sites Table
CREATE TABLE IF NOT EXISTS sites (
    "Site ID" TEXT PRIMARY KEY,
    "Site Name" TEXT,
    "Address" TEXT,
    "Client Name" TEXT,
    "Client Number" TEXT,
    "Status" TEXT DEFAULT 'Active',
    "Remarks" TEXT
);

-- Settings Table
CREATE TABLE IF NOT EXISTS settings (
    id SERIAL PRIMARY KEY,
    "Company Name" TEXT,
    "Company Address" TEXT,
    "Phone" TEXT,
    "GST Number" TEXT,
    "Logo URL" TEXT,
    "Theme" TEXT
);

-- Users Table for Login
CREATE TABLE IF NOT EXISTS users (
    "Login ID" TEXT PRIMARY KEY,
    "Password" TEXT NOT NULL,
    "Full Name" TEXT,
    "Role" TEXT DEFAULT 'admin'
);

-- Activity Log Table
CREATE TABLE IF NOT EXISTS activity_log (
    id SERIAL PRIMARY KEY,
    "Date" DATE NOT NULL,
    "Time" TIME NOT NULL,
    "Action" TEXT,
    "Description" TEXT
);
