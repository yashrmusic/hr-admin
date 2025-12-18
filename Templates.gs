/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - EMAIL TEMPLATES                 ║
 * ║           Beautiful, Professional Email Templates for HR Communications      ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Templates = {
  // ═══════════════════ STYLE DEFINITIONS ═══════════════════
  style: {
    container: `font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #e0e0e0; color: #333333;`,
    header: `background-color: #1a1a1a; padding: 30px 40px; text-align: left; border-bottom: 4px solid #e74c3c;`,
    logo: `color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: 2px; margin: 0; text-transform: uppercase;`,
    body: `padding: 40px; line-height: 1.6; font-size: 15px;`,
    h1: `color: #1a1a1a; font-size: 20px; font-weight: 700; margin-bottom: 20px; letter-spacing: -0.5px;`,
    p: `margin-bottom: 20px; color: #555;`,
    box: `background-color: #f8f9fa; border-left: 4px solid #1a1a1a; padding: 20px; margin: 25px 0;`,
    boxSuccess: `background-color: #d4edda; border-left: 4px solid #28a745; padding: 20px; margin: 25px 0;`,
    boxWarning: `background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 20px; margin: 25px 0;`,
    boxDanger: `background-color: #f8d7da; border-left: 4px solid #dc3545; padding: 20px; margin: 25px 0;`,
    btn: `display: inline-block; background-color: #e74c3c; color: #ffffff !important; padding: 14px 30px; text-decoration: none; font-weight: 600; border-radius: 2px; letter-spacing: 0.5px; margin-top: 10px;`,
    btnDark: `display: inline-block; background-color: #1a1a1a; color: #ffffff !important; padding: 14px 30px; text-decoration: none; font-weight: 600; border-radius: 2px; letter-spacing: 0.5px; margin-top: 10px;`,
    footer: `background-color: #f4f4f4; padding: 20px 40px; text-align: center; font-size: 12px; color: #888; border-top: 1px solid #e0e0e0;`
  },

  // ═══════════════════ BASE WRAPPER ═══════════════════
  wrap(content) {
    return `
      <div style="${this.style.container}">
        <div style="${this.style.header}">
          <h1 style="${this.style.logo}">URBANMISTRII</h1>
        </div>
        ${content}
        <div style="${this.style.footer}">
          &copy; ${new Date().getFullYear()} Urban Mistrii Studios | HR Team
        </div>
      </div>
    `;
  },

  // ═══════════════════ ONBOARDING TEMPLATES ═══════════════════
  
  welcomeEmail(name, formLink) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Welcome to Urban Mistrii!</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        <p style="${this.style.p}">We're thrilled to have you join our team of innovative architects and designers.</p>

        <div style="${this.style.box}">
          <strong>Action Required: Complete Your Profile</strong><br><br>
          To get you started, we need some essential information from you. Please complete the onboarding form below:
          <br><br>
          <a href="${formLink}" style="${this.style.btn}">COMPLETE ONBOARDING FORM</a>
        </div>

        <div style="${this.style.box}">
          <strong>What You'll Need:</strong><br><br>
          &bull; Personal details (name, contact, joining date)<br>
          &bull; Bank account information for salary setup<br>
          &bull; Documents: Resume/CV, Aadhar Card, Recent Photograph<br>
          &bull; Google Sign-In (for secure document upload)<br><br>
          <strong>Timeline:</strong> Please complete within <strong>24-48 hours</strong>
        </div>

        <p style="${this.style.p}">Once we receive your information, you'll get:</p>
        <p style="${this.style.p}">
          &bull; Company HR policies and guidelines<br>
          &bull; Team-specific handbooks<br>
          &bull; Access to internal resources
        </p>

        <p style="${this.style.p}">Looking forward to working with you!</p>
        <p style="${this.style.p}">Warm regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  handbooksEmail(name, type) {
    const title = type === "policy" ? "Company Policies & Guidelines" : "Drafting Handbook (Confidential)";
    const content = type === "policy" ? `
      <strong>Attached Documents:</strong><br><br>
      &bull; HR Policies & Procedures<br>
      &bull; Leave Policy Guidelines<br>
      &bull; Office Etiquette & Culture<br><br>
      Please review these carefully as they govern your employment with UrbanMistrii.
    ` : `
      <strong>Confidential Resource:</strong><br><br>
      This drafting handbook is proprietary to UrbanMistrii. Please do not share it with external parties.
    `;

    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">${title}</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        <p style="${this.style.p}">Thank you for completing your onboarding profile!</p>

        <div style="${this.style.box}">${content}</div>

        <p style="${this.style.p}">If you have any questions about the ${type === "policy" ? "policies" : "handbook"}, feel free to reach out to HR.</p>
        <p style="${this.style.p}">Best regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  // ═══════════════════ OFFBOARDING TEMPLATES ═══════════════════

  worklogReceivedEmail(name, offboardFormUrl) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Work Log / Logbook Received</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        <p style="${this.style.p}">Thank you for your submission. <strong>Step 1 is now complete!</strong></p>
        <p style="${this.style.p}">If you requested certificates, they will be processed <strong>after</strong> you finish the next step.</p>
        
        <div style="${this.style.box}">
          <strong>STEP 2: Offboarding Form (Mandatory)</strong><br><br>
          To initiate your No Dues and Certificate generation, please fill this form now:
          <br><br>
          <a href="${offboardFormUrl}" style="${this.style.btn}">FILL OFFBOARDING FORM</a>
        </div>
        
        <p style="${this.style.p}">Once submitted, you'll receive the final Exit Survey link.</p>
        <p style="${this.style.p}">Best regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  exitSurveyEmail(name, exitSurveyUrl) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Step 2 Complete</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        
        <div style="${this.style.box}">
          <strong>STEP 3: Confidential Exit Survey</strong><br><br>
          Your feedback helps us improve and grow. Please take a moment to share your thoughts:
          <br><br>
          <a href="${exitSurveyUrl}" style="${this.style.btn}">TAKE EXIT SURVEY</a>
        </div>
        
        <p style="${this.style.p}">Best regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  documentRequestAck(name, docType) {
    const typeName = docType ? docType.replace(/_/g, " ").toLowerCase() : "document";
    
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Request Received: ${typeName}</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        <p style="${this.style.p}">We have logged your request for the <strong>${typeName}</strong>.</p>
        
        <div style="${this.style.boxWarning}">
          <strong>Note:</strong> Documents are usually released only after the full offboarding process 
          (Worklog → Form → Exit Survey) is complete.
        </div>
        
        <p style="${this.style.p}">Best regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  generalInquiryAck(name) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Inquiry Received</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        <p style="${this.style.p}">We have received your message. Our HR team will review it shortly and get back to you.</p>
        
        <p style="${this.style.p}">Best regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  // ═══════════════════ LEAVE TEMPLATES ═══════════════════

  leavePolicyReply(name, leaveDetails, meetsPolicy) {
    const policyBox = meetsPolicy ? `
      <div style="${this.style.boxSuccess}">
        <strong style="color: #28a745;">POLICY MET</strong><br><br>
        Your leave request has been forwarded to the management for approval.
      </div>
    ` : `
      <div style="${this.style.boxWarning}">
        <strong style="color: #856404;">POLICY NOTICE</strong><br><br>
        As per company policy, leave requests must be submitted at least <strong>14 days in advance</strong>. 
        Your request does not meet this requirement.
      </div>
      
      <p style="${this.style.p}">
        <strong>If this is an emergency</strong>, please inform Principal Architect <strong>Ritika</strong> 
        personally at <a href="mailto:${CONFIG.TEAM.RITIKA_EMAIL}" style="color: #e74c3c; text-decoration: none;">${CONFIG.TEAM.RITIKA_EMAIL}</a> 
        for approval.
      </p>
    `;

    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Leave Request - Policy Notice</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        
        <p style="${this.style.p}">
          Thank you for your leave request for <strong>${leaveDetails.days} day(s)</strong> 
          from <strong>${Utils.formatDate(leaveDetails.startDate)}</strong> to <strong>${Utils.formatDate(leaveDetails.endDate)}</strong>.
        </p>
        
        ${policyBox}
        
        <p style="${this.style.p}">
          Your request has been forwarded to the management team and recorded in our system.
        </p>
        
        <p style="${this.style.p}">Warm regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  leaveForwardCard(name, email, leaveDetails, originalBody, meetsPolicy, daysInAdvance) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Leave Request: ${name}</h2>
        
        <div style="${this.style.box}">
          <strong>Employee Information</strong><br><br>
          <strong>Name:</strong> ${name}<br>
          <strong>Email:</strong> <a href="mailto:${email}" style="color: #e74c3c; text-decoration: none;">${email}</a>
        </div>
        
        <div style="${this.style.box}">
          <strong>Leave Information</strong><br><br>
          <strong>Start Date:</strong> ${Utils.formatDate(leaveDetails.startDate)} (${Utils.getDayOfWeek(leaveDetails.startDate)})<br>
          <strong>End Date:</strong> ${Utils.formatDate(leaveDetails.endDate)} (${Utils.getDayOfWeek(leaveDetails.endDate)})<br>
          <strong>Total Days:</strong> ${leaveDetails.days} day${leaveDetails.days > 1 ? 's' : ''}<br>
          <strong>Reason:</strong> ${leaveDetails.reason}
        </div>
        
        <div style="${meetsPolicy ? this.style.boxSuccess : this.style.boxDanger}">
          <strong style="color: ${meetsPolicy ? '#28a745' : '#c62828'};">
            ${meetsPolicy ? 'POLICY COMPLIANT' : 'POLICY VIOLATION'}
          </strong><br><br>
          Applied <strong>${daysInAdvance} days</strong> in advance (Company policy requires <strong>14 days</strong>)
          ${!meetsPolicy ? `<br><br><span style="color: #c62828;"><strong>Note:</strong> Employee has been instructed to contact you personally if this is an emergency.</span>` : ''}
        </div>
        
        <div style="${this.style.box}">
          <strong>Original Leave Request:</strong><br><br>
          <div style="color: #333; font-size: 14px; line-height: 1.6; background-color: #ffffff; padding: 15px; border: 1px solid #e0e0e0; font-family: monospace; white-space: pre-wrap;">
${originalBody.substring(0, 600)}${originalBody.length > 600 ? '...' : ''}
          </div>
        </div>
        
        <div style="${this.style.boxWarning}">
          <strong>ACTION REQUIRED</strong><br><br>
          Please review and <strong>approve</strong> or <strong>reject</strong> this leave request.<br>
          Leave has been recorded in the HR database for payroll calculation.
        </div>
        
        <p style="${this.style.p}">Best regards,<br><strong>HR Automation System</strong></p>
      </div>
    `);
  },

  // ═══════════════════ PAYROLL TEMPLATES ═══════════════════

  monthlyFormEmail(name, formUrl, reportMonth, reportYear, currentMonth) {
    return this.wrap(`
      <div style="${this.style.body}">
        <h2 style="${this.style.h1}">Monthly Attendance & Expense Report - ${reportMonth} ${reportYear}</h2>
        
        <p style="${this.style.p}">Dear ${name},</p>
        
        <p style="${this.style.p}">
          It's the start of <strong>${currentMonth}</strong>! Please submit your attendance and expense details for 
          <strong>${reportMonth} ${reportYear}</strong>. This helps us process your payroll accurately and on time.
        </p>
        
        <div style="${this.style.box}">
          <strong>What You Need to Submit:</strong><br><br>
          &bull; Your name and reporting month<br>
          &bull; Number of leaves taken (with dates & reason)<br>
          &bull; Conveyance/Travel expenses (if any)<br>
          &bull; Share link to proof (upload to Drive first)
        </div>
        
        <div style="${this.style.box}">
          <a href="${formUrl}" style="${this.style.btn}">SUBMIT YOUR REPORT</a>
        </div>
        
        <div style="${this.style.boxWarning}">
          <strong>Important Notes:</strong><br><br>
          &bull; <strong>Deadline:</strong> Submit within 3 days<br>
          &bull; Upload proof to Google Drive, share link in form<br>
          &bull; Data will be used for payroll calculation<br>
          &bull; Contact HR if you face any issues
        </div>
        
        <p style="${this.style.p}">
          Need help? Contact us at 
          <a href="mailto:${CONFIG.TEAM.HR_EMAIL}" style="color: #e74c3c; text-decoration: none; font-weight: 600;">${CONFIG.TEAM.HR_EMAIL}</a>
        </p>
        
        <p style="${this.style.p}">Warm regards,<br><strong>Human Resources Team</strong></p>
      </div>
    `);
  },

  // ═══════════════════ EXPERIENCE LETTER ═══════════════════

  experienceLetterPdf(name, position) {
    return `
      <body style="font-family: Georgia, serif; padding: 60px; line-height: 1.8; max-width: 700px; margin: 0 auto;">
        <div style="text-align: center; margin-bottom: 40px;">
          <h1 style="font-size: 28px; letter-spacing: 3px; margin: 0; color: #1a1a1a;">URBANMISTRII</h1>
          <p style="color: #666; margin: 5px 0;">Architecture & Design Studio</p>
        </div>
        
        <p style="text-align: right; color: #666;">Date: ${new Date().toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
        
        <br><br>
        
        <p><strong>To Whom It May Concern,</strong></p>
        
        <p>This is to certify that <strong>${name}</strong> has worked with <strong>Urbanmistrii Studios</strong> 
        in the capacity of <strong>${position}</strong>.</p>
        
        <p>During their tenure with us, we found them to be sincere, dedicated, and hardworking. 
        They demonstrated excellent professional skills and contributed positively to our team.</p>
        
        <p>We wish them all the best in their future endeavors.</p>
        
        <br><br><br>
        
        <p>
          Sincerely,<br><br><br>
          <strong>Human Resources Team</strong><br>
          Urbanmistrii Studios<br>
          ${CONFIG.COMPANY.ADDRESS_LINE1}<br>
          ${CONFIG.COMPANY.ADDRESS_LINE2}
        </p>
      </body>
    `;
  }
};
