/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - LEAVE MANAGEMENT                ║
 * ║           Automated Leave Request Processing & Policy Enforcement            ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Leave = {
  /**
   * Main monitor - scans inbox for leave requests
   * Runs every 10 minutes via trigger
   */
  monitor() {
    console.log("═══ LEAVE: Scanning for leave requests ═══");

    try {
      const label = Utils.label(CONFIG.LABELS.LEAVE_PROCESSED);
      
      // Search for leave-related emails
      const keywords = CONFIG.KEYWORDS.LEAVE.join(" OR ");
      const query = CONFIG.FEATURES.TEST_MODE 
        ? `in:inbox subject:(${keywords})` 
        : `is:unread in:inbox -in:trash subject:(${keywords})`;
      
      const threads = GmailApp.search(query, 0, 50);
      
      if (threads.length === 0) {
        console.log("📭 No new leave requests");
        return;
      }
      
      console.log(`📬 Found ${threads.length} potential leave request(s)`);
      
      for (const thread of threads) {
        // Skip already processed
        if (Utils.hasLabel(thread, CONFIG.LABELS.LEAVE_PROCESSED)) continue;
        
        try {
          this.processThread(thread);
          Utilities.sleep(1000);
        } catch (e) {
          console.error(`Thread error: ${e.message}`);
        }
      }

      Log.flush();
    } catch (e) {
      console.error(`Leave monitor error: ${e.message}`);
    }
  },

  processThread(thread) {
    const messages = thread.getMessages();
    const myEmail = Session.getActiveUser().getEmail();
    
    // Scan messages for leave request (skip our own replies)
    let leaveMessage = null;
    let targetMessage = null;

    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const sender = msg.getFrom();
      
      // Ignore our own emails
      if (sender.includes(myEmail) || sender.includes(CONFIG.TEAM.HR_EMAIL)) continue;

      const subject = msg.getSubject() || "";
      const body = msg.getPlainBody() || "";
      const fullText = (subject + " " + body).toLowerCase();

      // Check for leave intent
      const leavePattern = /(won'?t|not|can'?t|unable|cannot).*(coming|attend|available|join|work|office)|taking leave|leave on|day off|half day|sick|ill|fever|wedding|function|marriage|cousin.*wedding|personal work|emergency/i;

      if (leavePattern.test(fullText)) {
        leaveMessage = {
          subject: subject,
          body: body,
          sender: sender,
          fullText: fullText,
          date: msg.getDate()
        };
        targetMessage = msg;
        break;
      }
    }

    if (!leaveMessage) return;

    console.log(`👤 Leave request from: ${leaveMessage.sender}`);

    // Extract details
    const email = Utils.email(leaveMessage.sender);
    const name = AI.extractName(leaveMessage.body, leaveMessage.sender);
    const leaveDetails = AI.parseLeaveDetails(leaveMessage.fullText, leaveMessage.subject);

    if (!leaveDetails.startDate) {
      console.log("⚠️ Could not parse leave dates, skipping");
      return;
    }

    // Check policy (14 days advance)
    const daysInAdvance = Math.floor((leaveDetails.startDate - leaveMessage.date) / (1000 * 60 * 60 * 24));
    const meetsPolicy = daysInAdvance >= CONFIG.POLICIES.LEAVE_ADVANCE_DAYS;

    console.log(`📅 Leave: ${Utils.formatDate(leaveDetails.startDate)} to ${Utils.formatDate(leaveDetails.endDate)}`);
    console.log(`⏰ Applied ${daysInAdvance} days in advance (Policy: ${CONFIG.POLICIES.LEAVE_ADVANCE_DAYS} days)`);
    console.log(`${meetsPolicy ? '✅' : '⚠️'} Policy ${meetsPolicy ? 'met' : 'NOT met'}`);

    // 1. Reply to employee with policy notice
    this.sendPolicyReply(email, name, leaveDetails, meetsPolicy);

    // 2. Forward to management
    this.forwardToManagement(thread, targetMessage, name, email, leaveDetails, meetsPolicy, daysInAdvance);

    // 3. Record in database
    this.recordInDatabase(email, name, leaveDetails);

    // Mark as processed
    thread.addLabel(Utils.label(CONFIG.LABELS.LEAVE_PROCESSED));
    
    Log.add("LEAVE", "PROCESSED", email, `${leaveDetails.days} day(s)`, leaveDetails.reason);
    console.log(`✅ Processed leave request for ${name}`);
  },

  sendPolicyReply(email, name, leaveDetails, meetsPolicy) {
    const subject = "Re: Leave Request - Policy Notice";
    const html = Templates.leavePolicyReply(name, leaveDetails, meetsPolicy);

    GmailApp.sendEmail(email, subject, "", {
      htmlBody: html,
      name: "HR - UrbanMistrii"
    });

    console.log(`📧 Policy reply sent to ${email}`);
  },

  forwardToManagement(thread, message, name, email, leaveDetails, meetsPolicy, daysInAdvance) {
    const subject = `Leave Request: ${name} (${leaveDetails.days} day${leaveDetails.days > 1 ? 's' : ''})`;
    const html = Templates.leaveForwardCard(name, email, leaveDetails, message.getPlainBody(), meetsPolicy, daysInAdvance);

    CONFIG.TEAM.FORWARD_LIST.forEach(forwardEmail => {
      try {
        GmailApp.sendEmail(forwardEmail, subject, "", {
          htmlBody: html,
          name: "HR Automation - UrbanMistrii",
          replyTo: email
        });
      } catch (e) {
        console.error(`Forward error to ${forwardEmail}: ${e.message}`);
      }
    });

    console.log(`✅ Forwarded to management`);
  },

  recordInDatabase(email, name, leaveDetails) {
    try {
      const employee = Utils.findEmployeeByEmail(email);
      
      if (!employee) {
        console.warn(`⚠️ Employee not found in database: ${name} (${email})`);
        return false;
      }

      const { row, data, sheet } = employee;

      // Get current values
      let currentMonthLeaves = parseInt(data[CONFIG.COLUMNS.OCT_LEAVES]) || 0;
      let totalLeaves = parseInt(data[CONFIG.COLUMNS.TOTAL_LEAVES]) || 0;
      let leaveDates = String(data[CONFIG.COLUMNS.LEAVE_DATES] || "");

      // Update values
      currentMonthLeaves += leaveDetails.days;
      totalLeaves += leaveDetails.days;
      
      const newDates = leaveDetails.dates.join(", ");
      leaveDates = leaveDates ? `${leaveDates}, ${newDates}` : newDates;

      // Write to sheet
      sheet.getRange(row, CONFIG.COLUMNS.OCT_LEAVES + 1).setValue(currentMonthLeaves);
      sheet.getRange(row, CONFIG.COLUMNS.TOTAL_LEAVES + 1).setValue(totalLeaves);
      sheet.getRange(row, CONFIG.COLUMNS.LEAVE_DATES + 1).setValue(leaveDates);

      console.log(`✅ Database updated for ${name}:`);
      console.log(`   • Current month leaves: ${currentMonthLeaves}`);
      console.log(`   • Total leaves: ${totalLeaves}`);

      return true;
    } catch (e) {
      console.error(`❌ Failed to record leave: ${e.message}`);
      return false;
    }
  },

  /**
   * Get leave statistics for an employee
   */
  getMonthlyLeaves(name) {
    const { data } = Utils.getSheet(CONFIG.DATABASE.TABS.EMPLOYEES);
    const now = new Date();
    let total = 0;

    for (let i = 1; i < data.length; i++) {
      const rowName = String(data[i][CONFIG.COLUMNS.NAME]).toLowerCase();
      if (rowName.includes(name.toLowerCase())) {
        total = parseInt(data[i][CONFIG.COLUMNS.OCT_LEAVES]) || 0;
        break;
      }
    }

    return total;
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
//                          TRIGGER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function monitorLeaveRequests() {
  Leave.monitor();
}

function testLeaveSystem() {
  console.log("\n🧪 TESTING LEAVE MANAGEMENT SYSTEM\n");
  console.log("📋 This will process any pending leave requests");
  console.log(`⚠️ Emails will be sent to: ${CONFIG.TEAM.FORWARD_LIST.join(", ")}\n`);
  
  Leave.monitor();
  
  console.log("\n✅ TEST COMPLETE");
}
