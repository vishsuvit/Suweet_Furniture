# Suweet Furniture Attendance App

A complete attendance, payroll, and expense management system built for Suweet Furniture.

## Features

- 📱 Mobile-first PWA (Progressive Web App)
- 👷 Labour Management
- 📅 Attendance Tracking
- 💰 Payroll Generation
- 💸 Expense Management
- 💵 Advance Tracking
- 📄 Reports (PDF & Excel)
- 📊 Dashboard with Charts
- 🔄 Google Sheets Backend
- 🌙 Material Design UI

## Technology Stack

- Frontend: React + Vite + Material UI
- Backend: Google Apps Script
- Database: Google Sheets
- Charts: Chart.js + react-chartjs-2
- PDF Export: jsPDF + AutoTable
- Excel Export: SheetJS (xlsx)
- PWA: vite-plugin-pwa

## Getting Started

### Prerequisites

- Node.js (v16 or later)
- npm or yarn
- Google Account (for Google Sheets & Apps Script)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up Google Sheets Backend:

   a. Create a new Google Sheet
   b. Add these sheets (tabs):
      - Labour_Master
      - Attendance
      - Payroll
      - Advance
      - Expenses
      - Sites
      - Settings
      - Activity_Log

   c. Open Extensions > Apps Script
   d. Copy the code from `google-apps-script/Code.js`
   e. Paste into the Apps Script editor
   f. Save and deploy as Web App
   g. Copy the Web App URL

3. Configure frontend:

   a. Open `src/services/api.js`
   b. Replace `YOUR_GOOGLE_APPS_SCRIPT_URL_HERE` with your deployed Web App URL

4. Start development server:
```bash
npm run dev
```

### Building for Production

```bash
npm run build
```

### Deploy as PWA

The app is already configured as a PWA. After building, you can deploy it to any static hosting service (Vercel, Netlify, GitHub Pages, etc.).

## Usage

1. **Dashboard**: Overview of key metrics and quick actions
2. **Labour**: Add, edit, view labour details
3. **Attendance**: Mark daily attendance with OT tracking
4. **Payroll**: Generate monthly payroll
5. **Reports**: Generate detailed reports in PDF/Excel
6. **Settings**: Company info and preferences

## Google Sheet Structure

### Labour_Master
- Labour ID
- Photo URL
- Full Name
- Mobile Number
- Alternative Number
- Aadhaar Number
- Address
- Date of Birth
- Joining Date
- Department
- Skill
- Current Site
- Daily Wage
- Monthly Salary
- OT Rate
- Bank Name
- Account Number
- IFSC
- UPI ID
- Emergency Contact
- Status
- Notes
- Created Date
- Updated Date

### Attendance
- Attendance ID
- Date
- Labour ID
- Labour Name
- Site
- Present
- Absent
- Half Day
- Leave
- Holiday
- OT Hours
- Remarks
- Timestamp

### Payroll
- Payroll ID
- Month
- Labour ID
- Labour Name
- Working Days
- Half Days
- Leaves
- OT Hours
- Bonus
- Allowance
- Advance
- Deduction
- Gross Salary
- Net Salary
- Payment Status
- Paid Date
- Remarks

### Expenses
- Expense ID
- Date
- Category
- Description
- Amount
- Payment Method
- Site
- Remarks

### Advance
- Advance ID
- Date
- Labour ID
- Labour Name
- Amount
- Reason
- Payment Method
- Balance
- Remarks

### Sites
- Site ID
- Site Name
- Address
- Client Name
- Client Number
- Status
- Remarks

### Settings
- Company Name
- Company Address
- Phone
- GST Number
- Logo URL
- Theme

## License

This project is for internal use at Suweet Furniture.
