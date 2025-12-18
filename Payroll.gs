/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - PAYROLL MODULE                  ║
 * ║           Monthly Payroll Reports, Attendance Forms & Salary Management      ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Payroll = {
  MONTH_NAMES: ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"],

  /**
   * Generate and email monthly payroll report
   * Runs automatically on 1st of every month
   */
  generateMonthlyReport(targetMonth, targetYear) {
    // If no month/year specified, use previous month
    if (targetMonth === undefined || targetYear === undefined) {
      const now = new Date();
      targetMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
      targetYear = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
    }
    
    const monthName = this.MONTH_NAMES[targetMonth];
    console.log(`📊 Generating payroll report for ${monthName} ${targetYear}`);
    
    try {
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      const activeSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.EMPLOYEES);
      
      if (!activeSheet) {
        console.error("❌ Employees sheet not found");
        return false;
      }
      
      // Create report spreadsheet
      const reportName = `${monthName}_Employee_Salary_${targetYear}`;
      const reportSS = SpreadsheetApp.create(reportName);
      const reportSheet = reportSS.getActiveSheet();
      reportSheet.setName("Payroll Report");
      
      // Add company header
      reportSheet.appendRow(["", CONFIG.COMPANY.NAME]);
      reportSheet.appendRow(["", CONFIG.COMPANY.ADDRESS_LINE1]);
      reportSheet.appendRow(["", CONFIG.COMPANY.ADDRESS_LINE2]);
      reportSheet.appendRow([]);
      reportSheet.appendRow([]);
      
      reportSheet.getRange(1, 2, 3, 1).setFontWeight("bold").setFontSize(12);
      
      // Copy employee data
      const activeData = activeSheet.getDataRange().getValues();
      const headers = activeData[0];
      
      const headerRow = 6;
      reportSheet.getRange(headerRow, 1, 1, headers.length).setValues([headers]);
      reportSheet.getRange(headerRow, 1, 1, headers.length).setFontWeight("bold").setBackground("#cfe2f3");
      
      // Calculate totals
      let grossTotal = 0;
      let deductions = 0;
      let additions = 0;
      let additionsNotes = [];
      
      for (let i = 1; i < activeData.length; i++) {
        const row = activeData[i];
        if (!row[CONFIG.COLUMNS.NAME]) continue;
        
        reportSheet.appendRow(row);
        
        const salary = Utils.parseCurrency(row[CONFIG.COLUMNS.TOTAL_SALARY] || row[CONFIG.COLUMNS.CURRENT_SAL]);
        if (salary > 0) grossTotal += salary;
        
        const deduction = Utils.parseCurrency(row[CONFIG.COLUMNS.OTHER_DEDUCTIONS]);
        if (deduction > 0) deductions += deduction;
        
        const conveyance = Utils.parseCurrency(row[CONFIG.COLUMNS.CONVEYANCE]);
        if (conveyance > 0) {
          additions += conveyance;
          additionsNotes.push(`${row[CONFIG.COLUMNS.NAME]}: ₹${conveyance.toLocaleString('en-IN')}`);
        }
      }
      
      // Add summary
      const lastRow = reportSheet.getLastRow();
      reportSheet.appendRow([]);
      reportSheet.appendRow(["", "", "", "", "", "", "", "", "", "", "Gross Total", grossTotal.toFixed(2)]);
      reportSheet.appendRow(["", "", "", "", "", "", `₹${grossTotal.toLocaleString('en-IN')}`, "", "", "", "Deductions", deductions.toFixed(2)]);
      reportSheet.appendRow(["", "", "", "", "", "", "", "", "", "", "Additions", additions.toFixed(2), additionsNotes.join(", ")]);
      reportSheet.appendRow(["", "", "", "", "", "", "", "", "", "", "Total Payable For " + monthName, (grossTotal - deductions + additions).toFixed(2)]);
      
      // Format summary
      reportSheet.getRange(lastRow + 2, 11, 4, 2).setFontWeight("bold").setBackground("#fff2cc");
      
      // Auto-resize columns
      for (let i = 1; i <= headers.length; i++) {
        reportSheet.autoResizeColumn(i);
      }
      
      // Convert to PDF
      const reportFile = DriveApp.getFileById(reportSS.getId());
      const pdfBlob = reportFile.getAs('application/pdf');
      pdfBlob.setName(reportName + '.pdf');
      
      // Email the report
      const subject = `Monthly Payroll Report: ${monthName} ${targetYear}`;
      const emailBody = `Dear HR Team,

Please find attached the monthly payroll report for ${monthName} ${targetYear}.

SUMMARY:
• Active Employees: ${activeData.length - 1}
• Gross Total: ₹${grossTotal.toLocaleString('en-IN')}
• Deductions: ₹${deductions.toLocaleString('en-IN')}
• Additions: ₹${additions.toLocaleString('en-IN')}
• Total Payable: ₹${(grossTotal - deductions + additions).toLocaleString('en-IN')}

This report has been automatically generated by the HR Admin Oracle.

Best regards,
HR Automation System`;
      
      GmailApp.sendEmail(CONFIG.TEAM.HR_EMAIL, subject, emailBody, {
        attachments: [pdfBlob],
        name: "HR Automation System"
      });
      
      console.log(`✅ Payroll report emailed to ${CONFIG.TEAM.HR_EMAIL}`);
      
      // Log to history
      this.logReport(monthName, targetYear, grossTotal - deductions + additions, activeData.length - 1);
      
      return true;
    } catch (e) {
      console.error(`❌ Failed to generate payroll report: ${e.message}`);
      console.error(e.stack);
      return false;
    }
  },

  logReport(month, year, totalPayable, employeeCount) {
    try {
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      let logSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.PAYROLL_HISTORY);
      
      if (!logSheet) {
        logSheet = ss.insertSheet(CONFIG.DATABASE.TABS.PAYROLL_HISTORY);
        logSheet.appendRow(["Month", "Year", "Report Generated", "Total Payable", "Employee Count", "Status"]);
        logSheet.getRange(1, 1, 1, 6).setFontWeight("bold").setBackground("#d9ead3");
      }
      
      const timestamp = Utilities.formatDate(new Date(), CONFIG.TZ, 'yyyy-MM-dd HH:mm:ss');
      logSheet.appendRow([month, year, timestamp, totalPayable.toFixed(2), employeeCount, "Sent to " + CONFIG.TEAM.HR_EMAIL]);
      
    } catch (e) {
      console.error("Failed to log payroll report:", e.message);
    }
  },

  /**
   * Send monthly attendance form to all employees
   * Runs on 1st of every month at 8:00 AM
   */
  sendMonthlyFormToAll() {
    console.log("📧 SENDING MONTHLY ATTENDANCE FORM TO ALL EMPLOYEES\n");
    
    try {
      const { sheet, data } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
      
      const formId = CONFIG.FORMS.MONTHLY_ATTENDANCE_ID;
      if (!formId) {
        console.error("❌ Monthly form ID not configured");
        return false;
      }
      
      const form = FormApp.openById(formId);
      const formUrl = form.getPublishedUrl();
      
      const now = new Date();
      const currentMonth = now.getMonth();
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
      const lastYear = currentMonth === 0 ? now.getFullYear() - 1 : now.getFullYear();
      
      const lastMonthName = this.MONTH_NAMES[lastMonth];
      const currentMonthName = this.MONTH_NAMES[currentMonth];
      
      let emailsSent = 0;
      
      for (let i = 1; i < data.length; i++) {
        const row = data[i];
        const name = row[CONFIG.COLUMNS.NAME];
        const email = row[CONFIG.COLUMNS.EMAIL];
        
        if (!name || !email) continue;
        
        try {
          const subject = `Monthly Attendance & Expense Report - ${lastMonthName} ${lastYear}`;
          const html = Templates.monthlyFormEmail(name, formUrl, lastMonthName, lastYear, currentMonthName);
          
          GmailApp.sendEmail(email, subject, "", {
            htmlBody: html,
            name: "HR - UrbanMistrii"
          });
          
          emailsSent++;
          console.log(`✅ Sent to: ${name} (${email})`);
          Utilities.sleep(1000);
        } catch (e) {
          console.error(`❌ Failed to send to ${name}: ${e.message}`);
        }
      }
      
      console.log(`\n✅ Monthly form emails sent to ${emailsSent} employees`);
      return true;
    } catch (e) {
      console.error(`❌ Failed to send monthly forms: ${e.message}`);
      return false;
    }
  },

  /**
   * Process monthly attendance form submission
   * Auto-updates employee data in salary sheet
   */
  processFormSubmission(e) {
    console.log("\n📋 PROCESSING MONTHLY ATTENDANCE FORM SUBMISSION\n");
    
    try {
      const responses = e.response.getItemResponses();
      const email = e.response.getRespondentEmail();
      
      // Extract form data
      const formData = {};
      responses.forEach(response => {
        const question = response.getItem().getTitle();
        const answer = response.getResponse();
        formData[question] = answer;
      });
      
      console.log(`📧 Submission from: ${email}`);
      console.log(`👤 Employee: ${formData["Employee Name"]}`);
      
      const employee = Utils.findEmployeeByEmail(email);
      
      if (!employee) {
        console.warn(`⚠️ Employee not found: ${formData["Employee Name"]} (${email})`);
        return false;
      }
      
      const { row, data, sheet } = employee;
      
      // Update leave data
      const leavesCount = parseInt(formData["Number of Leaves Taken Last Month"]) || 0;
      const leaveDates = formData["Leave Dates (if any)"] || "";
      const currentMonthLeaves = parseInt(data[CONFIG.COLUMNS.OCT_LEAVES]) || 0;
      const totalLeaves = parseInt(data[CONFIG.COLUMNS.TOTAL_LEAVES]) || 0;
      const existingDates = String(data[CONFIG.COLUMNS.LEAVE_DATES] || "");
      
      // Update conveyance
      const conveyanceAmount = parseFloat(formData["Conveyance Expense Amount"]?.replace(/[₹,]/g, '') || "0") || 0;
      const currentConveyance = Utils.parseCurrency(data[CONFIG.COLUMNS.CONVEYANCE]) || 0;
      
      // Update sheet
      sheet.getRange(row, CONFIG.COLUMNS.OCT_LEAVES + 1).setValue(currentMonthLeaves + leavesCount);
      sheet.getRange(row, CONFIG.COLUMNS.TOTAL_LEAVES + 1).setValue(totalLeaves + leavesCount);
      
      const updatedDates = existingDates ? `${existingDates}, ${leaveDates}` : leaveDates;
      sheet.getRange(row, CONFIG.COLUMNS.LEAVE_DATES + 1).setValue(updatedDates);
      
      sheet.getRange(row, CONFIG.COLUMNS.CONVEYANCE + 1).setValue(currentConveyance + conveyanceAmount);
      
      console.log(`✅ Updated database for ${formData["Employee Name"]}:`);
      console.log(`   • Leaves added: ${leavesCount}`);
      console.log(`   • Conveyance added: ₹${conveyanceAmount.toLocaleString('en-IN')}`);
      
      return true;
    } catch (e) {
      console.error(`❌ Failed to process form submission: ${e.message}`);
      return false;
    }
  },

  /**
   * Create the monthly attendance form (run once during setup)
   */
  createAttendanceForm() {
    console.log("📝 CREATING MONTHLY ATTENDANCE & EXPENSE FORM\n");
    
    try {
      const form = FormApp.create("Monthly Attendance & Expense Report");
      
      form.setDescription(
        "Please submit your attendance and expense details for the previous month. " +
        "This form is sent automatically on the 1st of every month.\n\n" +
        "All fields are mandatory unless marked optional."
      );
      
      form.setCollectEmail(true);
      form.setLimitOneResponsePerUser(false);
      form.setConfirmationMessage(
        "Thank you! Your attendance and expense report has been submitted successfully."
      );
      
      // Add fields
      form.addTextItem().setTitle("Employee Name").setRequired(true);
      form.addTextItem().setTitle("Reporting Month").setRequired(true);
      form.addTextItem().setTitle("Number of Leaves Taken Last Month").setRequired(true);
      form.addParagraphTextItem().setTitle("Leave Dates (if any)").setRequired(false);
      form.addParagraphTextItem().setTitle("Reason for Leave (if any)").setRequired(false);
      form.addTextItem().setTitle("Conveyance Expense Amount").setRequired(true);
      form.addParagraphTextItem().setTitle("Conveyance Expense Details").setRequired(false);
      form.addTextItem().setTitle("Conveyance Proof Link").setRequired(false);
      form.addParagraphTextItem().setTitle("Additional Notes (Optional)").setRequired(false);
      
      const formId = form.getId();
      const formUrl = form.getPublishedUrl();
      
      console.log("✅ Form created successfully!");
      console.log(`\n📋 Form Details:`);
      console.log(`   • Form ID: ${formId}`);
      console.log(`   • Form URL: ${formUrl}`);
      console.log(`\n📝 Update CONFIG.FORMS.MONTHLY_ATTENDANCE_ID with the Form ID`);
      
      return { formId, formUrl };
    } catch (e) {
      console.error(`❌ Failed to create form: ${e.message}`);
      return null;
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          TRIGGER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function runMonthlyPayrollReport() {
  Payroll.generateMonthlyReport();
}

function sendMonthlyFormToAllEmployees() {
  Payroll.sendMonthlyFormToAll();
}

function processMonthlyFormSubmission(e) {
  Payroll.processFormSubmission(e);
}

function testPayrollReport() {
  console.log("\n🧪 TESTING PAYROLL REPORT GENERATION\n");
  
  const now = new Date();
  const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();
  
  console.log(`📊 Generating test report for ${Payroll.MONTH_NAMES[lastMonth]} ${year}`);
  console.log(`📧 Will be sent to: ${CONFIG.TEAM.HR_EMAIL}\n`);
  
  const success = Payroll.generateMonthlyReport(lastMonth, year);
  
  if (success) {
    console.log("\n✅ TEST SUCCESSFUL!");
  } else {
    console.log("\n❌ TEST FAILED");
  }
}

function createMonthlyAttendanceForm() {
  Payroll.createAttendanceForm();
}
