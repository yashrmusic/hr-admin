/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - AI ENGINE                       ║
 * ║           World-Class Intent Detection & Name Extraction                      ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const AI = {
  /**
   * World-class intent detection: robust, multi-layered, and foolproof.
   * Priority: Sensitive > Onboarding > Offboarding > Document > Leave > General > Unknown
   */
  detectIntent(contextBody, latestSubject) {
    if (!contextBody || typeof contextBody !== 'string') return { type: "UNKNOWN" };
    const text = contextBody.toLowerCase().trim();
    const subject = (latestSubject || "").toLowerCase();
    const combined = text + " " + subject;

    // 1. 🛑 SAFETY FIRST: Sensitive Topics
    if (CONFIG.KEYWORDS.SENSITIVE.some(w => combined.includes(w))) {
      return { type: "ESCALATE_SENSITIVE", reason: "Safety trigger detected." };
    }

    // 2. 🚫 NOISE FILTER
    const noiseWords = ["unsubscribe", "promotion", "advertisement", "newsletter", "marketing"];
    if (noiseWords.some(w => combined.includes(w))) return { type: "IGNORE_SPAM" };
    
    const politeWords = ["thank", "ok ", "noted", "noted.", "noted,", "received"];
    if (text.length < 50 && politeWords.some(w => combined.includes(w))) return { type: "IGNORE_POLITE" };

    // 3. 🟢 ONBOARDING REQUEST
    if (CONFIG.KEYWORDS.ONBOARDING.some(w => combined.includes(w))) {
      return { type: "ONBOARDING_REQUEST", reason: "Detected new hire/onboarding request." };
    }

    // 4. 🔴 OFFBOARDING: Worklog Submission
    const hasLogNoun = CONFIG.KEYWORDS.WORKLOG.some(w => combined.includes(w));
    const hasAction = CONFIG.KEYWORDS.SUBMISSION_ACTIONS.some(w => combined.includes(w));
    const worklogPattern = /submitted.*worklog|worklog.*submitted|logbook.*attached|attached.*logbook|submission.*worklog|worklog.*submission/;
    
    if ((hasLogNoun && hasAction) || worklogPattern.test(combined)) {
      return { type: "SUBMISSION_WORKLOG", reason: "Detected Worklog/Logbook submission." };
    }

    // 5. 🟡 DOCUMENT REQUEST
    const requestWords = ["request", "need", "provide", "kindly", "want", "issue", "require", "send me", "can i get", "please give"];
    if (requestWords.some(w => combined.includes(w))) {
      for (const docType of CONFIG.KEYWORDS.DOCUMENT_REQUESTS) {
        if (combined.includes(docType)) {
          return { type: "REQUEST_DOCUMENT", data: docType };
        }
      }
    }

    // 6. 🔵 LEAVE REQUEST
    const leavePattern = /(won'?t|not|can'?t|unable|cannot).*(coming|attend|available|join|work|office)|taking leave|leave on|day off|half day|sick|ill|fever|wedding|function|marriage|cousin.*wedding|personal work|emergency/i;
    if (leavePattern.test(combined) || CONFIG.KEYWORDS.LEAVE.some(w => combined.includes(w))) {
      return { type: "LEAVE_REQUEST", reason: "Detected leave request." };
    }

    // 7. ⚪ GENERAL QUERY
    const questionIndicators = ["?", "help", "status", "how do i", "what is the process", "clarify", "explain"];
    if (questionIndicators.some(w => combined.includes(w))) {
      return { type: "GENERAL_QUESTION" };
    }

    // 8. Fallback
    return { type: "UNKNOWN" };
  },

  /**
   * Extract employee name from email
   */
  extractName(body, sender) {
    // Try AI first if configured
    const apiKey = this._getApiKey();
    
    if (apiKey && apiKey !== "YOUR_GEMINI_API_KEY_HERE") {
      try {
        const result = this._extractNameWithAI(body, sender, apiKey);
        if (result) return result;
      } catch (e) {
        console.warn(`AI extraction failed: ${e.message}, using fallback`);
      }
    }
    
    return this._extractNameFallback(sender);
  },

  _getApiKey() {
    try {
      return SecureConfig.get('GEMINI_API_KEY');
    } catch (e) {
      return CONFIG.AI.GEMINI_API_KEY;
    }
  },

  _extractNameWithAI(body, sender, apiKey) {
    const prompt = `Extract the first name of the employee from this email.

Sender: ${sender}
Email Body: ${body.substring(0, 400)}

Return ONLY valid JSON in this exact format:
{"name": "FirstName"}`;

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${CONFIG.AI.GEMINI_MODEL}:generateContent?key=${apiKey}`;
    const payload = {
      contents: [{ parts: [{ text: prompt }] }]
    };
    
    const response = UrlFetchApp.fetch(url, {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    
    const json = JSON.parse(response.getContentText());
    
    if (json.candidates && json.candidates[0] && json.candidates[0].content) {
      const text = json.candidates[0].content.parts[0].text;
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      console.log(`✅ AI extracted name: ${parsed.name}`);
      return parsed.name;
    }
    
    return null;
  },

  _extractNameFallback(sender) {
    if (!sender) return "Employee";
    
    // Try "Name <email>" format
    const nameMatch = sender.match(/^([^<]+)</);
    if (nameMatch) {
      const name = nameMatch[1].replace(/["']/g, "").trim();
      return name.split(" ")[0] || "Employee";
    }
    
    // Extract from email
    const emailMatch = sender.match(/([^@]+)@/);
    if (emailMatch) {
      return emailMatch[1].split(/[._]/)[0].replace(/[^a-zA-Z]/g, "") || "Employee";
    }
    
    return "Employee";
  },

  /**
   * Check if this is a duplicate request (already responded recently)
   */
  isDuplicate(thread, email, hoursWindow) {
    if (!thread) return false;
    const msgs = thread.getMessages();
    if (msgs.length <= 1) return false;
    
    const now = new Date();
    const cutoffTime = now.getTime() - ((hoursWindow || CONFIG.POLICIES.DUPLICATE_CHECK_HOURS) * 3600000);
    
    for (let i = msgs.length - 1; i >= 0; i--) {
      const msg = msgs[i];
      if (msg.getFrom().includes(CONFIG.TEAM.HR_EMAIL)) {
        if (msg.getDate().getTime() > cutoffTime) {
          return true;
        }
      }
    }
    return false;
  },

  /**
   * Get memory window context (last N messages, excluding HR replies)
   */
  getContextWindow(msgs, count = 3) {
    let combinedContext = "";
    let scanCount = 0;
    
    for (let i = msgs.length - 1; i >= 0; i--) {
      const m = msgs[i];
      if (!m.getFrom().includes(CONFIG.TEAM.HR_EMAIL) && !m.getFrom().includes("urbanmistrii.com")) {
        let body = m.getPlainBody();
        if (typeof body !== 'string') body = '';
        combinedContext += " " + body;
        scanCount++;
        if (scanCount >= count) break;
      }
    }
    
    return combinedContext;
  },

  /**
   * Parse leave details from email text
   */
  parseLeaveDetails(text, subject) {
    const details = {
      startDate: null,
      endDate: null,
      days: 0,
      reason: "Personal reasons",
      dates: []
    };
    
    const combined = ((subject || "") + " " + text).toLowerCase();
    
    // Date patterns
    const datePatterns = [
      /(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/gi,
      /(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?/gi,
      /\d{1,2}[\/\-\.]\d{1,2}(?:[\/\-\.]\d{2,4})?/g
    ];
    
    const foundDates = [];
    
    datePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(combined)) !== null) {
        try {
          const dateStr = match[0];
          const parsed = this._parseDate(dateStr);
          if (parsed) foundDates.push(parsed);
        } catch (e) {}
      }
    });
    
    foundDates.sort((a, b) => a - b);
    
    if (foundDates.length > 0) {
      details.startDate = foundDates[0];
      details.endDate = foundDates[foundDates.length - 1];
      details.days = Math.ceil((details.endDate - details.startDate) / (1000 * 60 * 60 * 24)) + 1;
      details.dates = foundDates.map(d => Utils.formatDate(d));
    }
    
    // Extract reason
    if (/wedding|marriage|function|cousin/i.test(combined)) details.reason = "Wedding/Function";
    else if (/sick|fever|ill|unwell|health|hospital/i.test(combined)) details.reason = "Sick/Health";
    else if (/personal|family|emergency|urgent/i.test(combined)) details.reason = "Personal/Emergency";
    
    return details;
  },

  _parseDate(dateStr) {
    const monthMap = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
    };
    
    // Try "27th Nov" format
    let match = dateStr.match(/(\d{1,2})(?:st|nd|rd|th)?\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i);
    if (match) {
      const day = parseInt(match[1]);
      const month = monthMap[match[2].toLowerCase().substring(0, 3)];
      const year = new Date().getFullYear();
      return new Date(year, month, day);
    }
    
    // Try "Nov 27" format
    match = dateStr.match(/(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})/i);
    if (match) {
      const month = monthMap[match[1].toLowerCase().substring(0, 3)];
      const day = parseInt(match[2]);
      const year = new Date().getFullYear();
      return new Date(year, month, day);
    }
    
    // Try parsing with Date constructor
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
};
