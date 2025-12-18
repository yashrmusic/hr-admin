/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - OFFBOARDING MODULE              ║
 * ║           Employee Exit & Offboarding Automation                              ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Offboarding = {
  /**
   * Main monitor - scans inbox for offboarding/exit requests
   * Runs every 10 minutes via trigger
   */
  monitor() {
    console.log("═══ OFFBOARDING: Scanning for exit requests ═══");

    const query = `to:me -label:${CONFIG.LABELS.OFFBOARD_STOP} -label:${CONFIG.LABELS.OFFBOARD_PROCESSED} -from:${CONFIG.TEAM.HR_EMAIL}`;
    const threads = GmailApp.search(query, 0, 20);
    
    if (threads.length === 0) { 
      console.log("✅ Inbox Clean."); 
      return; 
    }

    // Ensure labels exist
    Object.values(CONFIG.LABELS).forEach(l => { 
      try { GmailApp.createLabel(l); } catch(e){} 
    });
    
    const processedCache = this.getProcessedIDs();

    console.log(`📨 Scanning ${threads.length} threads...`);

    for (const thread of threads) {
      try {
        const msgs = thread.getMessages();
        const lastMsg = msgs[msgs.length - 1];
        const msgId = lastMsg.getId();
        const sender = lastMsg.getFrom();

        // Deduplication
        if (sender.includes("urbanmistrii.com")) continue;
        if (processedCache[msgId]) continue;

        // Memory window
        const context = AI.getContextWindow(msgs, 3);
        const analysis = AI.detectIntent(context, lastMsg.getSubject());
        const name = AI.extractName("", lastMsg.getFrom());
        
        console.log(`👤 User: ${name} | Intent: ${analysis.type}`);

        // Execute
        switch (analysis.type) {
          case "SUBMISSION_WORKLOG":
            this.handleWorklogSubmission(thread, sender, name);
            break;
          case "REQUEST_DOCUMENT":
            this.handleDocRequest(thread, sender, name, analysis.data);
            break;
          case "ESCALATE_SENSITIVE":
            this.escalate(thread, sender, name, "Sensitive Content Detected");
            break;
          case "GENERAL_QUESTION":
            this.handleGeneralInquiry(thread, sender, name);
            break;
        }

        // Mark processed
        if (["SUBMISSION_WORKLOG", "REQUEST_DOCUMENT", "ESCALATE_SENSITIVE", "GENERAL_QUESTION"].includes(analysis.type)) {
          this.markProcessed(msgId);
        }
        
        if (analysis.type === "UNKNOWN") {
          Log.add("OFFBOARDING", "UNKNOWN_INTENT", Utils.email(sender), "No action taken", "");
        }
      } catch (e) { 
        console.error(`❌ Error processing thread: ${e.message}`); 
      }
    }

    Log.flush();
  },

  handleWorklogSubmission(thread, sender, name) {
    const email = Utils.email(sender);
    console.log(`📄 Worklog received from ${name} (${email})`);
    
    thread.reply("", { 
      htmlBody: Templates.worklogReceivedEmail(name, CONFIG.FORMS.OFFBOARDING), 
      name: "HR Team, Urbanmistrii" 
    });
    
    thread.addLabel(Utils.label(CONFIG.LABELS.OFFBOARD_PROCESSED));
    thread.moveToArchive();
    
    Log.add("OFFBOARDING", "WORKLOG_RECEIVED", email, "Sent Step 2", CONFIG.FORMS.OFFBOARDING);
  },

  handleDocRequest(thread, sender, name, docType) {
    const email = Utils.email(sender);
    
    thread.reply("", { 
      htmlBody: Templates.documentRequestAck(name, docType), 
      name: "HR Team" 
    });
    
    thread.addLabel(Utils.label(CONFIG.LABELS.OFFBOARD_PROCESSED));
    thread.moveToArchive();
    
    Log.add("OFFBOARDING", "DOC_REQUEST", email, `Ack: ${docType}`, "");
  },

  handleGeneralInquiry(thread, sender, name) {
    thread.reply("", { 
      htmlBody: Templates.generalInquiryAck(name), 
      name: "HR Team" 
    });
    
    thread.addLabel(Utils.label(CONFIG.LABELS.OFFBOARD_PROCESSED));
    thread.moveToArchive();
  },

  escalate(thread, sender, name, reason) {
    GmailApp.sendEmail(CONFIG.TEAM.HR_EMAIL, `🚨 HR ALERT: ${name}`, `Reason: ${reason}\nCheck thread.`);
    thread.addLabel(Utils.label(CONFIG.LABELS.OFFBOARD_ESCALATED));
  },

  /**
   * Process offboarding/exit form submission
   */
  processFormSubmission(e) {
    if (!e) return;
    
    const r = e.namedValues;
    const email = r["Email Address"] ? r["Email Address"][0] : r["Email"] ? r["Email"][0] : "";
    const name = r["What is your name?"] ? r["What is your name?"][0] : "Employee";

    const isOffboarding = Object.keys(r).some(k => k.toLowerCase().includes("latest position"));
    const isExitSurvey = Object.keys(r).some(k => k.toLowerCase().includes("reason for quitting"));

    const { sheet, data } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
    let rowIdx = -1, pos = "";
    
    for (let i = 1; i < data.length; i++) {
      if ((data[i][CONFIG.COLUMNS.EMAIL] && String(data[i][CONFIG.COLUMNS.EMAIL]).toLowerCase() === email.toLowerCase()) || 
          (data[i][CONFIG.COLUMNS.NAME] && String(data[i][CONFIG.COLUMNS.NAME]).toLowerCase() === name.toLowerCase())) {
        rowIdx = i;
        pos = data[i][CONFIG.COLUMNS.POSITION] || "Architect";
        break;
      }
    }

    // STEP 2: Offboarding Form
    if (isOffboarding) {
      console.log(`✅ Offboarding Form received from ${name}. Generating Experience Letter.`);
      
      // Generate PDF
      const pdfBlob = this.createExperienceLetter(name, pos);
      GmailApp.sendEmail(email, "Your Experience Letter – Urbanmistrii", 
        "Please find attached your experience letter.", 
        { attachments: [pdfBlob], name: "HR Team" }
      );
      
      Log.add("OFFBOARDING", "PDF_SENT", email, "Experience Letter", pos);
      
      // Send Exit Survey
      GmailApp.sendEmail(email, "Step 3: Exit Survey (Final Step)", "", { 
        htmlBody: Templates.exitSurveyEmail(name, CONFIG.FORMS.EXIT_SURVEY), 
        name: "HR Team" 
      });
      
      Log.add("OFFBOARDING", "EXIT_SURVEY_SENT", email, "Step 3", CONFIG.FORMS.EXIT_SURVEY);
    }
    
    // STEP 3: Exit Survey
    else if (isExitSurvey) {
      console.log(`✅ Exit Survey received from ${name}.`);
      
      // Get exit details from form
      const getVal = (keywords) => {
        if (!Array.isArray(keywords)) keywords = [keywords];
        for (const keyword of keywords) {
          const foundKey = Object.keys(r).find(k => k.toLowerCase().includes(keyword.toLowerCase()));
          if (foundKey) return r[foundKey][0];
        }
        return "";
      };
      
      const offboardData = {
        lastWorkingDay: getVal(["last working day", "last day"]),
        exitReason: getVal(["reason for quitting", "reason for leaving", "reason"]),
        projects: getVal(["projects"]),
        notes: `Enjoyed: ${getVal(["enjoyed most"])}. Disliked: ${getVal(["disliked most"])}`
      };
      
      // Move to departed sheet
      this.moveEmployeeToDeparted(email, offboardData);
      
      Log.add("OFFBOARDING", "EXIT_COMPLETE", email, "Moved to departed", offboardData.exitReason);
    }

    Log.flush();
  },

  createExperienceLetter(name, position) {
    const html = Templates.experienceLetterPdf(name, position);
    return Utilities.newBlob(html, "text/html", "Exp.html")
      .getAs("application/pdf")
      .setName(`${name}_Experience_Letter.pdf`);
  },

  moveEmployeeToDeparted(email, offboardData) {
    if (!email) {
      console.error("❌ Email required to move employee");
      return false;
    }
    
    try {
      console.log(`🔄 Moving ${email} to Departed Employees sheet`);
      
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      const activeSheet = ss.getSheetByName(CONFIG.DATABASE.TABS.EMPLOYEES);
      const departedSheet = this.getDepartedSheet(ss);
      
      if (!activeSheet) {
        console.error("❌ Active employees sheet not found");
        return false;
      }
      
      const activeData = activeSheet.getDataRange().getValues();
      let employeeRow = null;
      let rowIndex = -1;
      
      for (let i = 1; i < activeData.length; i++) {
        const rowEmail = String(activeData[i][CONFIG.COLUMNS.EMAIL]).toLowerCase().trim();
        if (rowEmail === email.toLowerCase().trim()) {
          employeeRow = activeData[i];
          rowIndex = i + 1;
          break;
        }
      }
      
      if (!employeeRow) {
        console.warn(`⚠️ Employee ${email} not found in active sheet`);
        return false;
      }
      
      const joiningDate = employeeRow[CONFIG.COLUMNS.JOINING_DATE];
      const lastDay = offboardData?.lastWorkingDay || new Date();
      const duration = Utils.calculateDuration(joiningDate, lastDay);
      
      const departedData = [
        employeeRow[CONFIG.COLUMNS.NAME],
        email,
        employeeRow[CONFIG.COLUMNS.POSITION],
        joiningDate,
        lastDay,
        duration,
        employeeRow[CONFIG.COLUMNS.TOTAL_SALARY] || employeeRow[CONFIG.COLUMNS.CURRENT_SAL],
        offboardData?.exitReason || "N/A",
        new Date(),
        offboardData?.projects || "See work log",
        offboardData?.notes || ""
      ];
      
      departedSheet.appendRow(departedData);
      console.log(`✅ Added ${employeeRow[CONFIG.COLUMNS.NAME]} to Departed Employees`);
      
      activeSheet.deleteRow(rowIndex);
      console.log(`✅ Removed from Active Employees`);
      
      return true;
    } catch (e) {
      console.error(`❌ Failed to move employee: ${e.message}`);
      return false;
    }
  },

  getDepartedSheet(ss) {
    let sheet = ss.getSheetByName(CONFIG.DATABASE.TABS.DEPARTED);
    
    if (!sheet) {
      sheet = ss.insertSheet(CONFIG.DATABASE.TABS.DEPARTED);
      sheet.appendRow(CONFIG.HEADERS.DEPARTED);
      sheet.getRange(1, 1, 1, CONFIG.HEADERS.DEPARTED.length).setFontWeight("bold").setBackground("#f4cccc");
      sheet.setFrozenRows(1);
      console.log("✅ Created Departed Employees sheet");
    }
    
    return sheet;
  },

  getProcessedIDs() {
    const props = PropertiesService.getScriptProperties();
    const raw = props.getProperty("OFFBOARD_PROCESSED_IDS");
    return raw ? JSON.parse(raw) : {};
  },

  markProcessed(msgId) {
    const props = PropertiesService.getScriptProperties();
    const cache = this.getProcessedIDs();
    cache[msgId] = new Date().getTime();
    
    // Clean old entries (>48 hours)
    const now = new Date().getTime();
    for (const id in cache) { 
      if (now - cache[id] > 172800000) delete cache[id]; 
    }
    
    props.setProperty("OFFBOARD_PROCESSED_IDS", JSON.stringify(cache));
  },

  /**
   * Audit and fix: ensure all Step 2 candidates got Step 3
   */
  auditAndFix() {
    console.log("═══ OFFBOARDING AUDIT & FIX ═══");
    
    const query = `to:me after:${Utils.searchDate(15)} -label:${CONFIG.LABELS.OFFBOARD_STOP}`;
    const threads = GmailApp.search(query, 0, 200);
    const step3Sent = {};
    const step2Candidates = [];

    for (const thread of threads) {
      const msgs = thread.getMessages();
      for (const msg of msgs) {
        const subj = (msg.getSubject() || "").toLowerCase();
        const body = (msg.getPlainBody() || "").toLowerCase();
        
        if (subj.includes("exit survey") && (body.includes("step 3") || body.includes("exit survey"))) {
          const email = Utils.email(msg.getTo() || msg.getFrom());
          if (email && !email.endsWith("urbanmistrii.com")) step3Sent[email] = true;
        }
      }
    }

    for (const thread of threads) {
      const msgs = thread.getMessages();
      let candidateEmails = {};
      let gotStep2 = false;
      let gotStep3Emails = {};

      for (const msg of msgs) {
        const subj = (msg.getSubject() || "").toLowerCase();
        const body = (msg.getPlainBody() || "").toLowerCase();
        
        // Collect candidate emails
        [msg.getTo(), msg.getFrom(), msg.getPlainBody()].forEach(field => {
          if (field) {
            const matches = field.match(/[\w.-]+@[\w.-]+\.[a-z]{2,}/gi);
            if (matches) {
              matches.forEach(email => {
                email = email.toLowerCase();
                if (!email.endsWith("urbanmistrii.com") && !email.includes("hr@")) {
                  candidateEmails[email] = true;
                }
              });
            }
          }
        });

        // Check for Step 2
        if (body.includes(CONFIG.FORMS.OFFBOARDING.toLowerCase()) || 
            body.includes("offboarding form") || 
            subj.includes("work log") || 
            subj.includes("step 2")) {
          gotStep2 = true;
        }

        // Check for Step 3
        if (subj.includes("exit survey")) {
          [msg.getTo(), msg.getFrom()].forEach(field => {
            if (field) {
              const matches = field.match(/[\w.-]+@[\w.-]+\.[a-z]{2,}/gi);
              if (matches) {
                matches.forEach(email => { gotStep3Emails[email.toLowerCase()] = true; });
              }
            }
          });
        }
      }

      Object.keys(candidateEmails).forEach(candidate => {
        const alreadyStep3 = gotStep3Emails[candidate] || step3Sent[candidate];
        if (gotStep2 && !alreadyStep3) {
          step2Candidates.push({ email: candidate, thread: thread });
          console.log(`🔍 Candidate eligible for Step 3: ${candidate}`);
        }
      });
    }

    // Send missing Step 3
    for (const c of step2Candidates) {
      try {
        if (!c.email || c.email.endsWith("urbanmistrii.com")) continue;
        const name = c.email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, l => l.toUpperCase());
        
        GmailApp.sendEmail(c.email, "Step 3: Exit Survey (Final Step)", "", { 
          htmlBody: Templates.exitSurveyEmail(name, CONFIG.FORMS.EXIT_SURVEY), 
          name: "HR Team" 
        });
        
        Log.add("OFFBOARDING", "AUTO_STEP3", c.email, "Sent missing Step 3", "");
        console.log(`✅ Step 3 sent to: ${c.email}`);
      } catch (e) {
        Log.add("OFFBOARDING", "AUTO_STEP3_FAIL", c.email, "Failed", e.message);
      }
    }

    Log.flush();
    console.log(`✅ Audit complete. Step 3 sent to ${step2Candidates.length} candidate(s)`);
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          TRIGGER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function processOffboardingInbox() {
  Offboarding.monitor();
}

function processOffboardingFormSubmission(e) {
  Offboarding.processFormSubmission(e);
}

function AUDIT_OFFBOARDING() {
  Offboarding.auditAndFix();
}

function TEST_EXPERIENCE_LETTER() {
  const pdfBlob = Offboarding.createExperienceLetter("Test Employee", "Software Engineer");
  GmailApp.sendEmail(CONFIG.TEAM.HR_EMAIL, "[TEST] Experience Letter PDF", "Test PDF attached", { 
    attachments: [pdfBlob], 
    name: "Offboarding AI Test" 
  });
  console.log("✅ Test PDF sent to HR");
}
