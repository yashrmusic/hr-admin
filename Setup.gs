/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - SETUP & TRIGGERS                ║
 * ║           Installation, Configuration & Automated Trigger Management         ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

// ═══════════════════════════════════════════════════════════════════════════════
//                          MASTER SETUP FUNCTION
// ═══════════════════════════════════════════════════════════════════════════════

function setupHRSystem() {
  console.log("══════════════════════════════════════════════════════════════");
  console.log("   🚀 URBANMISTRII HR ADMIN ORACLE v1.0 - INITIAL SETUP");
  console.log("══════════════════════════════════════════════════════════════\n");

  const props = PropertiesService.getScriptProperties();
  
  try {
    // 1. Create Root Folder
    console.log("1️⃣ Setting up Google Drive folders...");
    let rootFolder = Utils.getFolderByName(CONFIG.FOLDERS.ROOT);
    if (!rootFolder) {
      rootFolder = DriveApp.createFolder(CONFIG.FOLDERS.ROOT);
      console.log(`   ✅ Created: ${CONFIG.FOLDERS.ROOT}`);
    } else {
      console.log(`   ✅ Found: ${CONFIG.FOLDERS.ROOT}`);
    }

    // 2. Create Attachments Folder
    let attFolder = Utils.getFolderByName(CONFIG.FOLDERS.ATTACHMENTS, rootFolder);
    if (!attFolder) {
      attFolder = rootFolder.createFolder(CONFIG.FOLDERS.ATTACHMENTS);
      console.log(`   ✅ Created: ${CONFIG.FOLDERS.ATTACHMENTS}`);
      console.log(`   ⚠️ Upload HR policies and handbooks to this folder`);
    } else {
      console.log(`   ✅ Found: ${CONFIG.FOLDERS.ATTACHMENTS}`);
    }
    props.setProperty("ATT_FOLDER_ID", attFolder.getId());

    // 3. Connect to Master Sheet
    console.log("\n2️⃣ Connecting to master database...");
    const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
    
    // Ensure Employees sheet exists
    let empSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.EMPLOYEES);
    if (!empSheet) {
      empSheet = ss.insertSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
      empSheet.appendRow(CONFIG.HEADERS.EMPLOYEES);
      empSheet.getRange(1, 1, 1, CONFIG.HEADERS.EMPLOYEES.length).setFontWeight("bold").setBackground("#d9ead3");
      empSheet.setFrozenRows(1);
      console.log(`   ✅ Created: ${CONFIG.DATABASE.TABS.EMPLOYEES}`);
    } else {
      console.log(`   ✅ Found: ${CONFIG.DATABASE.TABS.EMPLOYEES}`);
    }

    // Ensure Departed sheet exists
    let deptSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.DEPARTED);
    if (!deptSheet) {
      deptSheet = ss.insertSheet(CONFIG.DATABASE.TABS.DEPARTED);
      deptSheet.appendRow(CONFIG.HEADERS.DEPARTED);
      deptSheet.getRange(1, 1, 1, CONFIG.HEADERS.DEPARTED.length).setFontWeight("bold").setBackground("#f4cccc");
      deptSheet.setFrozenRows(1);
      console.log(`   ✅ Created: ${CONFIG.DATABASE.TABS.DEPARTED}`);
    } else {
      console.log(`   ✅ Found: ${CONFIG.DATABASE.TABS.DEPARTED}`);
    }

    // Ensure Log sheets exist
    const logSheets = [
      { name: CONFIG.DATABASE.TABS.ONBOARDING_LOG, color: "#fff2cc" },
      { name: CONFIG.DATABASE.TABS.OFFBOARDING_LOG, color: "#f4cccc" },
      { name: CONFIG.DATABASE.TABS.LEAVE_RECORDS, color: "#cfe2f3" },
      { name: CONFIG.DATABASE.TABS.PAYROLL_HISTORY, color: "#d9ead3" }
    ];

    for (const log of logSheets) {
      let sheet = ss.getSheetByName(log.name);
      if (!sheet) {
        sheet = ss.insertSheet(log.name);
        sheet.appendRow(["Timestamp", "Action", "Email", "Details", "Extra"]);
        sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground(log.color);
        sheet.setFrozenRows(1);
        console.log(`   ✅ Created: ${log.name}`);
      } else {
        console.log(`   ✅ Found: ${log.name}`);
      }
    }

    // 4. Create Gmail Labels
    console.log("\n3️⃣ Creating Gmail labels...");
    Object.values(CONFIG.LABELS).forEach(labelName => {
      Utils.label(labelName);
    });
    console.log("   ✅ All Gmail labels created");

    // 5. Summary
    console.log("\n══════════════════════════════════════════════════════════════");
    console.log("   🎉 HR ADMIN ORACLE SETUP COMPLETE!");
    console.log("══════════════════════════════════════════════════════════════");
    console.log("\n📋 NEXT STEPS:");
    console.log("   1. Run setupSecureConfig() with your API keys (if using AI)");
    console.log("   2. Upload HR handbooks to the attachment folder");
    console.log("   3. Run installAllTriggers() to activate automation");
    console.log("   4. Run testAllFeatures() to verify everything works");
    console.log("\n🔗 Master Database: " + ss.getUrl());
    
    return true;
  } catch (e) {
    console.error(`❌ Setup failed: ${e.message}`);
    console.error(e.stack);
    return false;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//                          TRIGGER INSTALLATION
// ═══════════════════════════════════════════════════════════════════════════════

function installAllTriggers() {
  console.log("══════════════════════════════════════════════════════════════");
  console.log("   🔧 INSTALLING HR ADMIN ORACLE TRIGGERS");
  console.log("══════════════════════════════════════════════════════════════\n");

  // Clear existing HR triggers
  const triggerFunctions = [
    'monitorOnboardingEmails',
    'processOffboardingInbox',
    'monitorLeaveRequests',
    'runMonthlyPayrollReport',
    'sendMonthlyFormToAllEmployees',
    'processOnboardingFormSubmission',
    'processOffboardingFormSubmission',
    'processMonthlyFormSubmission'
  ];

  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(t => {
    if (triggerFunctions.includes(t.getHandlerFunction())) {
      ScriptApp.deleteTrigger(t);
    }
  });
  console.log("🧹 Cleared old triggers\n");

  // 1. Onboarding Monitor (Every 5 minutes)
  ScriptApp.newTrigger('monitorOnboardingEmails')
    .timeBased()
    .everyMinutes(5)
    .create();
  console.log("✅ Onboarding monitor: Every 5 minutes");

  // 2. Offboarding Monitor (Every 10 minutes)
  ScriptApp.newTrigger('processOffboardingInbox')
    .timeBased()
    .everyMinutes(10)
    .create();
  console.log("✅ Offboarding monitor: Every 10 minutes");

  // 3. Leave Monitor (Every 10 minutes)
  ScriptApp.newTrigger('monitorLeaveRequests')
    .timeBased()
    .everyMinutes(10)
    .create();
  console.log("✅ Leave monitor: Every 10 minutes");

  // 4. Monthly Payroll Report (1st of every month at 9:00 AM)
  ScriptApp.newTrigger('runMonthlyPayrollReport')
    .timeBased()
    .onMonthDay(CONFIG.POLICIES.PAYROLL_DAY)
    .atHour(9)
    .create();
  console.log("✅ Payroll report: 1st of every month at 9:00 AM");

  // 5. Monthly Attendance Form (1st of every month at 8:00 AM)
  ScriptApp.newTrigger('sendMonthlyFormToAllEmployees')
    .timeBased()
    .onMonthDay(1)
    .atHour(8)
    .create();
  console.log("✅ Monthly form email: 1st of every month at 8:00 AM");

  // 6. Form Submission Handlers (On Form Submit)
  try {
    ScriptApp.newTrigger('processOnboardingFormSubmission')
      .forSpreadsheet(CONFIG.DATABASE.SHEET_ID)
      .onFormSubmit()
      .create();
    console.log("✅ Onboarding form handler: On submit");
  } catch (e) {
    console.log("⚠️ Onboarding form trigger skipped (link form to sheet first)");
  }

  try {
    ScriptApp.newTrigger('processOffboardingFormSubmission')
      .forSpreadsheet(CONFIG.DATABASE.SHEET_ID)
      .onFormSubmit()
      .create();
    console.log("✅ Offboarding form handler: On submit");
  } catch (e) {
    console.log("⚠️ Offboarding form trigger skipped (link form to sheet first)");
  }

  console.log("\n══════════════════════════════════════════════════════════════");
  console.log("   🚀 HR ADMIN ORACLE IS NOW LIVE!");
  console.log("══════════════════════════════════════════════════════════════");
  console.log("\n📊 ACTIVE AUTOMATIONS:");
  console.log("   • Onboarding: Email scanning & form processing");
  console.log("   • Offboarding: Exit workflow & certificate generation");
  console.log("   • Leave: Request processing & policy enforcement");
  console.log("   • Payroll: Monthly reports & attendance tracking");
}

function removeTriggers() {
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(t => ScriptApp.deleteTrigger(t));
  console.log("✅ All triggers removed");
}

// ═══════════════════════════════════════════════════════════════════════════════
//                          COMPREHENSIVE TESTING
// ═══════════════════════════════════════════════════════════════════════════════

function testAllFeatures() {
  console.log("══════════════════════════════════════════════════════════════");
  console.log("   🧪 COMPREHENSIVE FEATURE TEST - HR ADMIN ORACLE v1.0");
  console.log("══════════════════════════════════════════════════════════════\n");

  const testEmail = CONFIG.TEAM.HR_EMAIL;
  const testName = "Test Employee";
  let passed = 0;
  let failed = 0;

  // Test 1: Configuration
  console.log("Test 1: Configuration & Database");
  try {
    const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
    const sheet = ss.getSheetByName(CONFIG.DATABASE.TABS.EMPLOYEES);
    if (ss && sheet) {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error("Sheet not found");
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 2: Template Rendering
  console.log("\nTest 2: Email Templates");
  try {
    const html = Templates.welcomeEmail(testName, CONFIG.FORMS.ONBOARDING);
    if (html.includes(testName) && html.includes("URBANMISTRII")) {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error("Template rendering failed");
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 3: AI Intent Detection
  console.log("\nTest 3: AI Intent Detection");
  try {
    const result = AI.detectIntent("I want to join your company as an intern", "New employee signup");
    if (result.type === "ONBOARDING_REQUEST") {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error(`Expected ONBOARDING_REQUEST, got ${result.type}`);
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 4: Leave Detection
  console.log("\nTest 4: Leave Intent Detection");
  try {
    const result = AI.detectIntent("I won't be coming to office tomorrow due to fever", "Leave request");
    if (result.type === "LEAVE_REQUEST") {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error(`Expected LEAVE_REQUEST, got ${result.type}`);
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 5: Worklog Detection
  console.log("\nTest 5: Worklog Submission Detection");
  try {
    const result = AI.detectIntent("Please find attached my worklog and internship file", "Logbook submission");
    if (result.type === "SUBMISSION_WORKLOG") {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error(`Expected SUBMISSION_WORKLOG, got ${result.type}`);
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 6: Name Extraction
  console.log("\nTest 6: Name Extraction");
  try {
    const name = AI.extractName("", "John Doe <john.doe@email.com>");
    if (name === "John") {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error(`Expected "John", got "${name}"`);
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 7: Leave Date Parsing
  console.log("\nTest 7: Leave Date Parsing");
  try {
    const details = AI.parseLeaveDetails("I need leave on 27th Nov and 28th November", "Leave request");
    if (details.days >= 1) {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error("Date parsing failed");
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 8: Logging
  console.log("\nTest 8: Logging System");
  try {
    Log.add("TEST", "TEST_ACTION", testEmail, "Test details", "Extra info");
    Log.flush();
    console.log("✅ PASSED");
    passed++;
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 9: Gmail Labels
  console.log("\nTest 9: Gmail Label Creation");
  try {
    const label = Utils.label("HR Test Label");
    if (label) {
      console.log("✅ PASSED");
      passed++;
      // Clean up
      label.deleteLabel();
    } else {
      throw new Error("Label creation failed");
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Test 10: PDF Generation
  console.log("\nTest 10: Experience Letter PDF Generation");
  try {
    const pdf = Offboarding.createExperienceLetter(testName, "Test Position");
    if (pdf && pdf.getName().includes("Experience_Letter")) {
      console.log("✅ PASSED");
      passed++;
    } else {
      throw new Error("PDF generation failed");
    }
  } catch (e) {
    console.log("❌ FAILED: " + e.message);
    failed++;
  }

  // Summary
  console.log("\n══════════════════════════════════════════════════════════════");
  console.log(`   📊 TEST RESULTS: ${passed}/${passed + failed} PASSED`);
  console.log("══════════════════════════════════════════════════════════════");

  if (failed === 0) {
    console.log("\n🎉 ALL TESTS PASSED! System is ready for production.");
  } else {
    console.log(`\n⚠️ ${failed} test(s) failed. Review logs above.`);
  }
}

function testSendEmails() {
  console.log("══════════════════════════════════════════════════════════════");
  console.log("   📧 TEST EMAIL DELIVERY - SENDING TO HR");
  console.log("══════════════════════════════════════════════════════════════\n");

  const testEmail = CONFIG.TEAM.HR_EMAIL;
  const testName = "Test Employee";

  try {
    // 1. Welcome Email
    console.log("1. Sending Welcome Email...");
    GmailApp.sendEmail(testEmail, "[TEST] Welcome to UrbanMistrii!", "", {
      htmlBody: Templates.welcomeEmail(testName, CONFIG.FORMS.ONBOARDING),
      name: "HR Team, Urbanmistrii"
    });
    console.log("   ✅ Sent");

    // 2. Worklog Received
    console.log("2. Sending Worklog Received Email...");
    GmailApp.sendEmail(testEmail, "[TEST] Worklog Received", "", {
      htmlBody: Templates.worklogReceivedEmail(testName, CONFIG.FORMS.OFFBOARDING),
      name: "HR Team"
    });
    console.log("   ✅ Sent");

    // 3. Exit Survey
    console.log("3. Sending Exit Survey Email...");
    GmailApp.sendEmail(testEmail, "[TEST] Exit Survey", "", {
      htmlBody: Templates.exitSurveyEmail(testName, CONFIG.FORMS.EXIT_SURVEY),
      name: "HR Team"
    });
    console.log("   ✅ Sent");

    // 4. Experience Letter
    console.log("4. Sending Experience Letter PDF...");
    const pdf = Offboarding.createExperienceLetter(testName, "Software Engineer");
    GmailApp.sendEmail(testEmail, "[TEST] Experience Letter", "Test PDF attached", {
      attachments: [pdf],
      name: "HR Team"
    });
    console.log("   ✅ Sent");

    console.log(`\n✅ All test emails sent to: ${testEmail}`);
    console.log("📋 Check inbox for 4 test emails with [TEST] prefix");

  } catch (e) {
    console.error(`❌ Email test failed: ${e.message}`);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
//                          SYSTEM STATUS & UTILITIES
// ═══════════════════════════════════════════════════════════════════════════════

function getSystemStatus() {
  console.log("══════════════════════════════════════════════════════════════");
  console.log("   📊 HR ADMIN ORACLE v1.0 - SYSTEM STATUS");
  console.log("══════════════════════════════════════════════════════════════");

  try {
    const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
    
    // Employees count
    const empSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.EMPLOYEES);
    const empCount = empSheet ? Math.max(0, empSheet.getLastRow() - 1) : 0;
    
    // Departed count
    const deptSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.DEPARTED);
    const deptCount = deptSheet ? Math.max(0, deptSheet.getLastRow() - 1) : 0;
    
    // Active triggers
    const triggers = ScriptApp.getProjectTriggers();
    const hrTriggers = triggers.filter(t => 
      t.getHandlerFunction().includes('monitor') || 
      t.getHandlerFunction().includes('Monthly') ||
      t.getHandlerFunction().includes('process')
    );

    console.log(`\n📈 DATABASE:`);
    console.log(`   • Active Employees: ${empCount}`);
    console.log(`   • Departed Employees: ${deptCount}`);
    
    console.log(`\n⚡ AUTOMATION:`);
    console.log(`   • Active Triggers: ${hrTriggers.length}`);
    hrTriggers.forEach(t => {
      console.log(`      - ${t.getHandlerFunction()}`);
    });

    console.log(`\n🔗 FORMS:`);
    console.log(`   • Onboarding: ${CONFIG.FORMS.ONBOARDING}`);
    console.log(`   • Offboarding: ${CONFIG.FORMS.OFFBOARDING}`);
    console.log(`   • Exit Survey: ${CONFIG.FORMS.EXIT_SURVEY}`);

    console.log(`\n📧 TEAM:`);
    console.log(`   • HR Email: ${CONFIG.TEAM.HR_EMAIL}`);
    console.log(`   • Forward List: ${CONFIG.TEAM.FORWARD_LIST.join(", ")}`);

  } catch (e) {
    console.error(`❌ Status check failed: ${e.message}`);
  }
}

// Manual operations
function manualSendWelcomeEmail(email, name) {
  if (!email || !name) {
    console.error("❌ Usage: manualSendWelcomeEmail('employee@email.com', 'Employee Name')");
    return;
  }
  
  GmailApp.sendEmail(email, `Welcome to UrbanMistrii, ${name}! (Action Required)`, "", {
    htmlBody: Templates.welcomeEmail(name, CONFIG.FORMS.ONBOARDING),
    name: "HR Team, Urbanmistrii"
  });
  
  console.log(`✅ Welcome email sent to ${name} (${email})`);
  Log.add("ONBOARDING", "MANUAL_SEND", email, `Sent to ${name}`, "");
  Log.flush();
}

function manualGeneratePayrollReport(month, year) {
  if (!month || !year) {
    console.log("Month: 1=Jan, 2=Feb, ... 12=Dec");
    console.error("❌ Usage: manualGeneratePayrollReport(10, 2025) // For October 2025");
    return;
  }
  
  Payroll.generateMonthlyReport(month - 1, year);
}
