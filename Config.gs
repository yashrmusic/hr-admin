/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - CONFIGURATION                   ║
 * ║           Centralized Configuration for HR Automation Ecosystem               ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 * 
 * This is the SINGLE source of truth for all configuration.
 * All other modules import from here.
 */

const CONFIG = {
  // ═══════════════════ MASTER DATABASE ═══════════════════
  DATABASE: {
    SHEET_ID: "1b6JIPZo2G0YgB-Ee2WVL7PP-GP5h4HpLcev5NBEtMmE",
    TABS: {
      EMPLOYEES: "Employees",
      DEPARTED: "Departed Employees",
      ONBOARDING_LOG: "Onboarding Activity Log",
      OFFBOARDING_LOG: "Offboarding Activity Log",
      PAYROLL_HISTORY: "Payroll History",
      LEAVE_RECORDS: "Leave Records"
    }
  },

  // ═══════════════════ EMAIL & CONTACTS ═══════════════════
  TEAM: {
    HR_EMAIL: "hr@urbanmistrii.com",
    RITIKA_EMAIL: "ritika@urbanmistrii.com",
    FORWARD_LIST: ["ritika@urbanmistrii.com", "ritika.rakhianii@gmail.com", "hr@urbanmistrii.com"]
  },

  // ═══════════════════ TIMEZONE ═══════════════════
  TZ: "Asia/Kolkata",

  // ═══════════════════ GOOGLE FORMS ═══════════════════
  FORMS: {
    ONBOARDING: "https://docs.google.com/forms/d/1jHJS8RJTJqXNwQMJpZq3nhj31gFW3FF2_yyF0QvlX7o/viewform",
    OFFBOARDING: "https://docs.google.com/forms/d/10INvmCPJWB4YvLa5jk5oCAnTWqP3X_Pg_MkK1Vi3Bao/viewform",
    EXIT_SURVEY: "https://docs.google.com/forms/d/1bcI91eWnO1lq1Dn7eveS85OLsXL3SIm91lBbea5K9I0/viewform",
    MONTHLY_ATTENDANCE_ID: "1sFoC-e83AN7j2VXklmCC4Pah2B6-uvCCWNJTVLH3Sqg"
  },

  // ═══════════════════ GMAIL LABELS ═══════════════════
  LABELS: {
    // Onboarding
    ONBOARD_SENT: "Onboarding: Form Sent",
    ONBOARD_PROCESSED: "Onboarding: Processed",
    ONBOARD_WELCOMED: "Onboarding: Welcomed",
    ONBOARD_STOP: "Onboarding: STOP",
    ONBOARD_ESCALATED: "Onboarding: Escalated",
    // Offboarding
    OFFBOARD_PROCESSED: "Offboarding: Processed",
    OFFBOARD_ESCALATED: "Offboarding: Escalated",
    OFFBOARD_STOP: "Offboarding: STOP",
    // Leave
    LEAVE_PROCESSED: "Leave-Processed-By-AI"
  },

  // ═══════════════════ AI SETTINGS ═══════════════════
  AI: {
    GEMINI_MODEL: "gemini-1.5-flash",
    GEMINI_API_KEY: "YOUR_GEMINI_API_KEY_HERE" // Get from https://makersuite.google.com/app/apikey
  },

  // ═══════════════════ DRIVE FOLDERS ═══════════════════
  FOLDERS: {
    ROOT: "UrbanMistrii HR System",
    ATTACHMENTS: "Email_Attachments_Source"
  },

  // ═══════════════════ COMPANY INFO ═══════════════════
  COMPANY: {
    NAME: "URBANMISTRII STUDIO",
    ADDRESS_LINE1: "199 ANUPAM APARTMENT",
    ADDRESS_LINE2: "SAKET NEW DELHI"
  },

  // ═══════════════════ POLICIES ═══════════════════
  POLICIES: {
    LEAVE_ADVANCE_DAYS: 14, // Must apply 14 days in advance
    PAYROLL_DAY: 1,         // 1st of every month
    SCAN_DAYS: 3,
    DUPLICATE_CHECK_HOURS: 48
  },

  // ═══════════════════ KEYWORD DETECTION ═══════════════════
  KEYWORDS: {
    SENSITIVE: ["harassment", "legal", "lawsuit", "unfair", "mental health", "toxic", "suicide", "court"],
    ONBOARDING: ["signup", "new hire", "onboard", "joining", "new employee", "internship", "join team", "start work", "welcome"],
    OFFBOARDING: ["resign", "resignation", "leaving", "last day", "exit", "offboard", "quitting", "notice period"],
    WORKLOG: ["work log", "worklog", "logbook", "log book", "internship file", "timesheet", "tracker", "jury submission", "report", "folder", "drive link"],
    SUBMISSION_ACTIONS: ["attach", "link", "submit", "here is", "find attached", "completed", "filled", "sharing", "sent"],
    DOCUMENT_REQUESTS: ["certificate", "relieving letter", "experience letter", "recommendation", "transcript", "payslip", "salary slip"],
    LEAVE: ["leave", "request leave", "apply for leave", "leave application", "taking leave", "won't be coming", "not available", "sick", "ill", "fever", "wedding", "personal"]
  },

  // ═══════════════════ COLUMN MAPPINGS ═══════════════════
  COLUMNS: {
    JOINING_DATE: 0,    // A
    NAME: 1,            // B
    EMAIL: 2,           // C (also used as REMARKS in some contexts)
    LEAVES_TILL_OCT: 3, // D
    OCT_LEAVES: 4,      // E
    TOTAL_LEAVES: 5,    // F
    LEAVE_DATES: 6,     // G
    CURRENT_SAL: 7,     // H
    PER_DAY: 8,         // I
    OTHER_DEDUCTIONS: 9,// J
    TOTAL_MINUS_DED: 10,// K
    CONVEYANCE: 11,     // L
    TOTAL_SALARY: 12,   // M
    DAYS_WITH_UM: 13,   // N
    POSITION: 14,       // O
    PHONE: 15,          // P
    RESUME_LINK: 16,    // Q
    AADHAR_LINK: 17,    // R
    PHOTO_LINK: 18      // S
  },

  // ═══════════════════ HEADERS ═══════════════════
  HEADERS: {
    EMPLOYEES: [
      "Joining Date", "Employee name", "Email", "Leaves till October", 
      "October Leaves", "Total Leaves", "Leave Dates", "Current Sal", 
      "Per Day", "Deductions", "Total Sal- Deductions", "Conveyance", 
      "Total Salary", "Days with UM", "POSITION", "Phone", "Resume Link", 
      "Aadhar Link", "Photo Link"
    ],
    DEPARTED: [
      "Employee Name", "Email", "Position", "Joining Date", "Last Working Day",
      "Duration with UM", "Final Salary", "Exit Reason", "Offboard Date", 
      "Projects Worked On", "Notes"
    ]
  },

  // ═══════════════════ FEATURE FLAGS ═══════════════════
  FEATURES: {
    TEST_MODE: false,
    AI_ENABLED: true,
    AUTO_FORWARD_LEAVE: true,
    AUTO_PAYROLL_REPORT: true
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          SECURE API KEY MANAGEMENT
// ═══════════════════════════════════════════════════════════════════════════════

const SecureConfig = {
  setup() {
    const props = PropertiesService.getScriptProperties();
    
    if (props.getProperty('HR_CONFIG_INITIALIZED')) {
      Logger.log('⚠️ Already configured. Delete keys manually in Project Settings if you need to reset.');
      return;
    }

    props.setProperties({
      'GEMINI_API_KEY': 'YOUR_GEMINI_API_KEY_HERE',
      'HR_CONFIG_INITIALIZED': 'true'
    });

    Logger.log('✅ HR Admin Oracle configured!');
    Logger.log('⚠️ IMPORTANT: Now delete the API keys from this code file!');
  },

  get(keyName) {
    const props = PropertiesService.getScriptProperties();
    const key = props.getProperty(keyName);
    if (!key) {
      throw new Error(`❌ Missing API key: ${keyName}. Run SecureConfig.setup() first!`);
    }
    return key;
  },

  isTestMode() {
    return CONFIG.FEATURES.TEST_MODE;
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          SHARED UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

const Utils = {
  email: s => (s.match(/[\w.-]+@[\w.-]+\.\w+/) || [""])[0].toLowerCase(),
  
  searchDate: days => Utilities.formatDate(new Date(Date.now() - days * 864e5), CONFIG.TZ, "yyyy/MM/dd"),
  
  niceDate: d => new Date(d).toLocaleString("en-IN", { timeZone: CONFIG.TZ, dateStyle: "full", timeStyle: "short" }),
  
  formatDate: (date) => {
    if (!date) return "N/A";
    const d = new Date(date);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  },
  
  getDayOfWeek: (date) => {
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    return days[new Date(date).getDay()];
  },
  
  label: name => GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name),
  
  hasLabel: (t, n) => t && t.getLabels ? t.getLabels().some(l => l.getName() === n) : false,
  
  getSheet: (tabName) => {
    const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
    let sheet = ss.getSheetByName(tabName);
    if (!sheet) {
      sheet = ss.getSheetByName("Sheet1") || ss.getSheets()[0];
    }
    return { ss, sheet, data: sheet.getDataRange().getValues() };
  },
  
  getFolderByName: (name, parent) => {
    const location = parent ? parent : DriveApp;
    const folders = location.getFoldersByName(name);
    return folders.hasNext() ? folders.next() : null;
  },
  
  employeeExists: (email) => {
    const { data } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][CONFIG.COLUMNS.EMAIL]).toLowerCase().trim() === email.toLowerCase().trim()) {
        return true;
      }
    }
    return false;
  },
  
  findEmployeeByEmail: (email) => {
    const { data, sheet } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][CONFIG.COLUMNS.EMAIL]).toLowerCase().trim() === email.toLowerCase().trim()) {
        return { row: i + 1, data: data[i], sheet };
      }
    }
    return null;
  },
  
  parseCurrency: (value) => {
    if (!value) return 0;
    const str = String(value).replace(/[₹,]/g, '').trim();
    const num = parseFloat(str);
    return isNaN(num) ? 0 : num;
  },
  
  calculateDuration: (startDate, endDate) => {
    if (!startDate || !endDate) return "N/A";
    
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    const diffMs = end - start;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    const years = Math.floor(diffDays / 365);
    const months = Math.floor((diffDays % 365) / 30);
    const days = Math.floor((diffDays % 365) % 30);
    
    const parts = [];
    if (years > 0) parts.push(`${years} Year${years > 1 ? 's' : ''}`);
    if (months > 0) parts.push(`${months} Month${months > 1 ? 's' : ''}`);
    if (days > 0) parts.push(`${days} Day${days > 1 ? 's' : ''}`);
    
    return parts.length > 0 ? parts.join(' & ') : "Less than 1 day";
  }
};

/**
 * RUN THIS ONCE to initialize secure configuration
 */
function setupSecureConfig() {
  Logger.log('═══════════════════════════════════════');
  Logger.log('   HR ADMIN ORACLE v1.0 - SECURE SETUP');
  Logger.log('═══════════════════════════════════════');
  
  try {
    SecureConfig.setup();
    Logger.log('');
    Logger.log('✅ Configuration complete!');
    Logger.log('');
    Logger.log('⚠️ NEXT STEPS:');
    Logger.log('1. Delete the API keys from SecureConfig.setup() function');
    Logger.log('2. Save this script');
    Logger.log('3. Run: setupHRSystem()');
    Logger.log('');
  } catch (e) {
    Logger.log('❌ Setup failed: ' + e.message);
  }
}
