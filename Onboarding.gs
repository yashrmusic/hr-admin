/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - ONBOARDING MODULE               ║
 * ║           New Employee Onboarding Automation                                  ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Onboarding = {
  /**
   * Main monitor - scans inbox for onboarding requests
   * Runs every 5 minutes via trigger
   */
  monitor() {
    console.log("═══ ONBOARDING: Scanning for new hire requests ═══");

    try {
      // Ensure labels exist
      Object.values(CONFIG.LABELS).forEach(n => Utils.label(n));

      // Build search query
      const keywordQuery = CONFIG.KEYWORDS.ONBOARDING.map(k => `subject:"${k}"`).join(" OR ");
      const query = `(${keywordQuery}) is:unread after:${Utils.searchDate(CONFIG.POLICIES.SCAN_DAYS)} -label:"${CONFIG.LABELS.ONBOARD_SENT}"`;

      const threads = GmailApp.search(query, 0, 20);
      const myEmail = Session.getActiveUser().getEmail();

      console.log(`📬 Found ${threads.length} potential onboarding thread(s)`);

      for (const thread of threads) {
        try {
          this.processThread(thread, myEmail);
          Utilities.sleep(500);
        } catch (e) {
          console.error(`Thread error: ${e.message}`);
          Log.add("ONBOARDING", "ERROR", "", thread.getFirstMessageSubject(), e.message);
        }
      }

      Log.flush();
    } catch (e) {
      console.error(`Fatal: ${e.message}`);
    }
  },

  processThread(thread, myEmail) {
    if (!thread) return;
    if (Utils.hasLabel(thread, CONFIG.LABELS.ONBOARD_STOP) || Utils.hasLabel(thread, CONFIG.LABELS.ONBOARD_SENT)) return;

    const msgs = thread.getMessages();
    if (!msgs || msgs.length === 0) return;
    
    const last = msgs[msgs.length - 1];
    const sender = last.getFrom() || "";
    const email = Utils.email(sender);
    const body = last.getPlainBody() || "";
    const subject = last.getSubject() || "";

    // Filter spam/auto-replies and internal emails
    if (/no-reply|noreply|notification|alert|donotreply/i.test(sender)) {
      thread.markRead();
      return;
    }
    if (sender.includes(myEmail) || sender.includes("urbanmistrii.com")) return;

    // Memory window analysis
    const context = AI.getContextWindow(msgs, 3);
    const analysis = AI.detectIntent(context, subject);
    
    console.log(`👤 Sender: ${email} | Intent: ${analysis.type}`);

    // Execute based on intent
    switch (analysis.type) {
      case "ONBOARDING_REQUEST":
        this.sendWelcomeForm(thread, email, sender);
        break;
      case "REQUEST_DOCUMENT":
        this.handleDocRequest(thread, email, analysis.data);
        break;
      case "ESCALATE_SENSITIVE":
        this.escalate(thread, email, "Sensitive Content Detected");
        break;
      case "GENERAL_QUESTION":
        this.handleGeneralInquiry(thread, email);
        break;
    }
  },

  sendWelcomeForm(thread, email, sender) {
    // Prevent duplicates
    if (AI.isDuplicate(thread, email)) {
      console.log(`↩️ SKIPPING: Already sent form to ${email} recently`);
      thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_SENT));
      thread.markRead();
      return;
    }

    // Check if already exists
    if (Utils.employeeExists(email)) {
      console.log(`ℹ️ Employee ${email} already exists in database`);
      thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_PROCESSED));
      thread.markRead();
      return;
    }

    console.log(`📥 New Onboarding Request: ${email}`);

    // Extract name
    const name = AI.extractName(thread.getMessages()[thread.getMessages().length - 1].getPlainBody(), sender);

    // Send welcome email
    GmailApp.sendEmail(email, `Welcome to UrbanMistrii, ${name}! (Action Required)`, "", {
      htmlBody: Templates.welcomeEmail(name, CONFIG.FORMS.ONBOARDING),
      name: "HR Team, Urbanmistrii"
    });

    thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_SENT));
    thread.markRead();

    console.log(`✅ Welcome email sent to ${name} (${email})`);
    Log.add("ONBOARDING", "FORM_SENT", email, `Welcome to ${name}`, CONFIG.FORMS.ONBOARDING);
  },

  handleDocRequest(thread, email, docType) {
    const name = AI.extractName("", thread.getMessages()[0].getFrom());
    
    thread.reply("", { 
      htmlBody: Templates.documentRequestAck(name, docType), 
      name: "HR Team" 
    });
    
    thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_PROCESSED));
    thread.moveToArchive();
    
    Log.add("ONBOARDING", "DOCUMENT_REQUEST", email, `Acknowledged: ${docType}`, "");
  },

  handleGeneralInquiry(thread, email) {
    const name = AI.extractName("", thread.getMessages()[0].getFrom());
    
    thread.reply("", { 
      htmlBody: Templates.generalInquiryAck(name), 
      name: "HR Team" 
    });
    
    thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_PROCESSED));
    thread.moveToArchive();
    
    Log.add("ONBOARDING", "GENERAL_QUESTION", email, "Inquiry acknowledged", "");
  },

  escalate(thread, email, reason) {
    GmailApp.sendEmail(CONFIG.TEAM.HR_EMAIL, `🚨 HR ALERT: Onboarding - ${email}`, `Reason: ${reason}\nCheck onboarding thread.`);
    thread.addLabel(Utils.label(CONFIG.LABELS.ONBOARD_ESCALATED));
    Log.add("ONBOARDING", "ESCALATED", email, reason, "");
  },

  /**
   * Process onboarding form submission
   * Called by form submit trigger
   */
  processFormSubmission(e) {
    if (!e) { 
      console.warn("⚠️ Submit the onboarding form to test this function."); 
      return; 
    }
    
    const responses = e.namedValues;
    const { ss, sheet } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
    
    console.log("═══ PROCESSING ONBOARDING FORM SUBMISSION ═══");
    
    // Adaptive value extraction
    const getVal = (keywords) => {
      if (!Array.isArray(keywords)) keywords = [keywords];
      for (const keyword of keywords) {
        const foundKey = Object.keys(responses).find(k => 
          k.toLowerCase().includes(keyword.toLowerCase())
        );
        if (foundKey) return responses[foundKey][0];
      }
      return "";
    };
    
    // Extract all form data
    const name = getVal(["Full Name", "name", "employee name"]);
    const email = getVal(["Email", "email address"]);
    const phone = getVal(["Phone", "mobile", "contact"]);
    const joinDate = getVal(["date of joining", "joining date", "start date"]);
    const team = getVal(["team", "department"]);
    const type = getVal(["full-time", "employment type", "intern"]);
    const salary = getVal(["monthly compensation", "salary", "ctc"]);
    
    const position = `${team} (${type.toLowerCase().includes("intern") ? "Intern" : "Full Time"})`;
    
    // File links
    const makeLink = (id) => id ? `https://drive.google.com/open?id=${id}` : "";
    const cv = makeLink(getVal(["CV", "resume"]));
    const aadhar = makeLink(getVal(["Aadhar", "id proof"]));
    const photo = makeLink(getVal(["photograph", "photo", "picture"]));
    
    console.log(`📝 New Employee: ${name} | Position: ${position} | Salary: ${salary}`);
    
    // Prepare row
    const rowData = new Array(CONFIG.HEADERS.EMPLOYEES.length).fill("");
    rowData[CONFIG.COLUMNS.JOINING_DATE] = joinDate;
    rowData[CONFIG.COLUMNS.NAME] = name;
    rowData[CONFIG.COLUMNS.EMAIL] = email;
    rowData[CONFIG.COLUMNS.LEAVES_TILL_OCT] = 0;
    rowData[CONFIG.COLUMNS.OCT_LEAVES] = 0;
    rowData[CONFIG.COLUMNS.TOTAL_LEAVES] = 0;
    rowData[CONFIG.COLUMNS.LEAVE_DATES] = "";
    rowData[CONFIG.COLUMNS.CURRENT_SAL] = salary;
    rowData[CONFIG.COLUMNS.PER_DAY] = "";
    rowData[CONFIG.COLUMNS.OTHER_DEDUCTIONS] = 0;
    rowData[CONFIG.COLUMNS.TOTAL_MINUS_DED] = "";
    rowData[CONFIG.COLUMNS.CONVEYANCE] = 0;
    rowData[CONFIG.COLUMNS.TOTAL_SALARY] = "";
    rowData[CONFIG.COLUMNS.DAYS_WITH_UM] = "";
    rowData[CONFIG.COLUMNS.POSITION] = position;
    rowData[CONFIG.COLUMNS.PHONE] = phone;
    rowData[CONFIG.COLUMNS.RESUME_LINK] = cv;
    rowData[CONFIG.COLUMNS.AADHAR_LINK] = aadhar;
    rowData[CONFIG.COLUMNS.PHOTO_LINK] = photo;
    
    sheet.appendRow(rowData);
    console.log(`✅ Added ${name} to master database`);
    
    // Send handbooks
    this.sendHandbooks(email, name);
    
    Log.add("ONBOARDING", "FORM_PROCESSED", email, `Added: ${name}`, position);
    Log.flush();
    
    console.log(`🎉 ONBOARDING COMPLETE for ${name}`);
  },

  sendHandbooks(email, name) {
    const props = PropertiesService.getScriptProperties();
    let attFolderId = props.getProperty("ATT_FOLDER_ID");
    
    if (!attFolderId) {
      const rootFolder = Utils.getFolderByName(CONFIG.FOLDERS.ROOT);
      if (rootFolder) {
        const attFolder = Utils.getFolderByName(CONFIG.FOLDERS.ATTACHMENTS, rootFolder);
        if (attFolder) {
          attFolderId = attFolder.getId();
          props.setProperty("ATT_FOLDER_ID", attFolderId);
        }
      }
    }
    
    if (!attFolderId) {
      console.warn("⚠️ Attachment folder not found. Run setupHRSystem() first.");
      Log.add("ONBOARDING", "WARNING", email, "Handbooks not sent", "Folder not configured");
      return;
    }
    
    try {
      const folder = DriveApp.getFolderById(attFolderId);
      const files = folder.getFiles();
      const attachments = { policy: [], drafting: [] };
      
      while (files.hasNext()) {
        const file = files.next();
        const fname = file.getName().toLowerCase();
        
        if (fname.includes("etiquette") || fname.includes("leave") || fname.includes("hr policy") || fname.includes("policy")) {
          attachments.policy.push(file);
        }
        if (fname.includes("drafting") || fname.includes("handbook")) {
          attachments.drafting.push(file);
        }
      }
      
      if (attachments.policy.length > 0) {
        GmailApp.sendEmail(email, "Onboarding Resources: Policies & Guidelines 📄", "", {
          htmlBody: Templates.handbooksEmail(name, "policy"),
          attachments: attachments.policy,
          name: "HR Team, Urbanmistrii"
        });
        console.log(`📧 Sent ${attachments.policy.length} policy document(s) to ${email}`);
      }
      
      Utilities.sleep(2000);
      
      if (attachments.drafting.length > 0) {
        GmailApp.sendEmail(email, "Confidential: UM Drafting Handbook 📐", "", {
          htmlBody: Templates.handbooksEmail(name, "drafting"),
          attachments: attachments.drafting,
          name: "HR Team, Urbanmistrii"
        });
        console.log(`📧 Sent ${attachments.drafting.length} drafting handbook(s) to ${email}`);
      }
      
    } catch (e) {
      console.error(`❌ Error sending handbooks to ${email}: ${e.message}`);
      Log.add("ONBOARDING", "ERROR", email, "Handbook delivery failed", e.message);
    }
  },

  /**
   * Audit and fix: ensure all pending requests got forms
   */
  auditAndFix() {
    console.log("═══ ONBOARDING AUDIT & FIX ═══");
    
    const query = `to:me after:${Utils.searchDate(15)} -label:"${CONFIG.LABELS.ONBOARD_SENT}"`;
    const threads = GmailApp.search(query, 0, 200);
    const formsSent = {};
    const pendingRequests = [];

    for (const thread of threads) {
      const msgs = thread.getMessages();
      for (const msg of msgs) {
        const body = (msg.getPlainBody() || "").toLowerCase();
        if (body.includes(CONFIG.FORMS.ONBOARDING.toLowerCase())) {
          const email = Utils.email(msg.getTo() || msg.getFrom());
          if (email && !email.endsWith("urbanmistrii.com")) formsSent[email] = true;
        }
      }
    }

    for (const thread of threads) {
      const msgs = thread.getMessages();
      let candidate = null;
      let hasOnboardingRequest = false;

      for (const msg of msgs) {
        const subj = (msg.getSubject() || "").toLowerCase();
        const body = (msg.getPlainBody() || "").toLowerCase();
        const from = msg.getFrom() || "";

        if (!candidate && !from.includes(CONFIG.TEAM.HR_EMAIL) && !from.includes("urbanmistrii.com")) {
          candidate = Utils.email(from);
        }

        if (CONFIG.KEYWORDS.ONBOARDING.some(k => subj.includes(k) || body.includes(k))) {
          hasOnboardingRequest = true;
        }
      }

      if (candidate && hasOnboardingRequest && !formsSent[candidate] && !Utils.employeeExists(candidate)) {
        pendingRequests.push({ email: candidate, thread: thread });
        console.log(`🔍 Found pending request: ${candidate}`);
      }
    }

    for (const req of pendingRequests) {
      try {
        if (!req.email || req.email.endsWith("urbanmistrii.com")) continue;
        const name = req.email.split("@")[0].replace(/\./g, " ").replace(/\b\w/g, l => l.toUpperCase());
        
        GmailApp.sendEmail(req.email, "Welcome to Urban Mistrii! (Action Required)", "", { 
          htmlBody: Templates.welcomeEmail(name, CONFIG.FORMS.ONBOARDING), 
          name: "HR Team" 
        });
        
        Log.add("ONBOARDING", "AUTO_FIX", req.email, "Sent missing form", "");
        console.log(`✅ Sent form to: ${req.email}`);
      } catch (e) {
        Log.add("ONBOARDING", "AUTO_FIX_FAIL", req.email, "Failed", e.message);
      }
    }

    Log.flush();
    console.log(`✅ Audit complete. Forms sent to ${pendingRequests.length} candidate(s)`);
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          TRIGGER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function monitorOnboardingEmails() {
  Onboarding.monitor();
}

function processOnboardingFormSubmission(e) {
  Onboarding.processFormSubmission(e);
}

function AUDIT_ONBOARDING() {
  Onboarding.auditAndFix();
}
