# UrbanMistrii HR Admin Oracle v1.0

> **AI-Powered HR Automation Suite for Employee Lifecycle Management**

## 🎯 Overview

The HR Admin Oracle is a comprehensive Google Apps Script automation system that handles the complete employee lifecycle from onboarding to offboarding, including leave management and payroll processing.

## ✨ Features

### 🟢 Onboarding Module
- Auto-detects new hire requests from Gmail
- Sends personalized welcome emails with onboarding forms
- Processes form submissions and adds to employee database
- Automatically sends HR policies and handbooks
- Prevents duplicate processing

### 🔴 Offboarding Module
- Detects worklog/logbook submissions
- Three-step exit workflow (Worklog → Form → Exit Survey)
- Automatic Experience Letter PDF generation
- Moves employees from Active to Departed sheet
- Complete audit trail

### 🔵 Leave Management
- Monitors Gmail for leave requests
- 14-day advance policy enforcement
- Auto-replies to employees with policy notice
- Forwards to management with beautiful cards
- Records leaves in payroll database

### 💰 Payroll Module
- Monthly salary report generation (PDF)
- Attendance & expense form automation
- Conveyance tracking
- Leave deduction calculation
- Historical payroll logging

## 📁 Project Structure

```
hr-admin-oracle/
├── Config.gs          # Centralized configuration
├── Templates.gs       # Beautiful email templates
├── AI.gs              # Intent detection & name extraction
├── Onboarding.gs      # New employee workflow
├── Offboarding.gs     # Exit workflow
├── Leave.gs           # Leave request processing
├── Payroll.gs         # Salary reports & forms
├── Log.gs             # Activity logging
├── Setup.gs           # Installation & testing
├── appsscript.json    # Manifest file
└── README.md          # This file
```

## 🚀 Quick Start

### 1. Initial Setup
```javascript
// Run in Apps Script Editor
setupHRSystem()
```

### 2. Configure API Keys (Optional - for AI features)
```javascript
setupSecureConfig()
```

### 3. Install Automation Triggers
```javascript
installAllTriggers()
```

### 4. Verify Installation
```javascript
testAllFeatures()
```

## ⚙️ Configuration

Edit `Config.gs` to customize:

```javascript
CONFIG = {
  DATABASE: {
    SHEET_ID: "your-sheet-id-here"
  },
  TEAM: {
    HR_EMAIL: "hr@yourcompany.com",
    RITIKA_EMAIL: "manager@yourcompany.com"
  },
  FORMS: {
    ONBOARDING: "https://forms.google.com/...",
    OFFBOARDING: "https://forms.google.com/...",
    EXIT_SURVEY: "https://forms.google.com/..."
  }
}
```

## 📊 Database Schema

### Employees Sheet (Active)
| Column | Field | Description |
|--------|-------|-------------|
| A | Joining Date | Employee start date |
| B | Name | Full name |
| C | Email | Work email |
| D | Leaves Till Oct | Cumulative leaves |
| E | Oct Leaves | Current month leaves |
| F | Total Leaves | All-time leaves |
| G | Leave Dates | List of leave dates |
| H | Current Sal | Base salary |
| I | Per Day | Daily rate |
| J | Deductions | Other deductions |
| K | Total - Ded | Net salary |
| L | Conveyance | Travel allowance |
| M | Total Salary | Final payable |
| N | Days with UM | Tenure |
| O | Position | Job title |
| P-S | Documents | Resume, Aadhar, Photo links |

### Departed Employees Sheet
| Column | Field |
|--------|-------|
| A | Employee Name |
| B | Email |
| C | Position |
| D | Joining Date |
| E | Last Working Day |
| F | Duration with UM |
| G | Final Salary |
| H | Exit Reason |
| I | Offboard Date |
| J | Projects Worked On |
| K | Notes |

## 🔄 Automation Triggers

| Function | Frequency | Purpose |
|----------|-----------|---------|
| `monitorOnboardingEmails` | Every 5 min | Scan for new hire requests |
| `processOffboardingInbox` | Every 10 min | Process exit requests |
| `monitorLeaveRequests` | Every 10 min | Process leave requests |
| `runMonthlyPayrollReport` | 1st of month, 9 AM | Generate salary report |
| `sendMonthlyFormToAllEmployees` | 1st of month, 8 AM | Send attendance forms |

## 🧪 Testing

```javascript
// Run all tests
testAllFeatures()

// Test email templates
testSendEmails()

// Check system status
getSystemStatus()
```

## 🔒 Security

- API keys stored securely via `PropertiesService`
- No credentials in code files
- Gmail labels prevent reprocessing
- Duplicate detection prevents spam

## 📝 Manual Operations

```javascript
// Send welcome email manually
manualSendWelcomeEmail("email@example.com", "John Doe")

// Generate payroll report for specific month
manualGeneratePayrollReport(10, 2025) // October 2025

// Audit and fix missing steps
AUDIT_ONBOARDING()
AUDIT_OFFBOARDING()
```

## 🐛 Troubleshooting

### Emails not sending?
1. Check Gmail sending quota
2. Verify correct email in CONFIG
3. Run `testSendEmails()` to test

### Forms not processing?
1. Ensure form linked to sheet
2. Check trigger is installed
3. Review form field names match code

### AI not working?
1. Run `setupSecureConfig()` with valid API key
2. Verify Gemini API is enabled
3. Check API quota

## 📞 Support

For issues, check:
1. Execution log in Apps Script
2. Activity log sheets in database
3. Gmail labels for processing status

---

**Built with ❤️ for UrbanMistrii Studios**
