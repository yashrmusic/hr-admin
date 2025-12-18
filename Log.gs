/**
 * ╔═══════════════════════════════════════════════════════════════════════════════╗
 * ║           URBANMISTRII HR ADMIN ORACLE v1.0 - LOGGING MODULE                  ║
 * ║           Activity Logging & Audit Trail                                      ║
 * ╚═══════════════════════════════════════════════════════════════════════════════╝
 */

const Log = {
  _cache: [],

  /**
   * Add a log entry (batched for performance)
   */
  add(module, action, email, details, extra) {
    this._cache.push({
      timestamp: new Date(),
      module,
      action,
      email: email || "",
      details: (details || "").substring(0, 100),
      extra: (extra || "").substring(0, 200)
    });
  },

  /**
   * Flush all cached logs to the spreadsheet
   */
  flush() {
    if (this._cache.length === 0) return;
    
    try {
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      
      // Group logs by module
      const modules = {};
      this._cache.forEach(entry => {
        const logTab = this._getLogSheetName(entry.module);
        if (!modules[logTab]) modules[logTab] = [];
        modules[logTab].push(entry);
      });
      
      // Write to each log sheet
      for (const [tabName, entries] of Object.entries(modules)) {
        let sheet = ss.getSheetByName(tabName);
        
        if (!sheet) {
          sheet = ss.insertSheet(tabName);
          sheet.appendRow(["Timestamp", "Action", "Email", "Details", "Extra"]);
          sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#fff2cc");
          sheet.setFrozenRows(1);
        }
        
        const rows = entries.map(e => [
          e.timestamp.toLocaleString("en-IN", { timeZone: CONFIG.TZ }),
          e.action,
          e.email,
          e.details,
          e.extra
        ]);
        
        if (rows.length > 0) {
          sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, 5).setValues(rows);
        }
      }
      
      console.log(`📝 Flushed ${this._cache.length} log entries`);
      this._cache = [];
    } catch (e) {
      console.error("Log flush failed:", e.message);
    }
  },

  _getLogSheetName(module) {
    switch (module) {
      case "ONBOARDING": return CONFIG.DATABASE.TABS.ONBOARDING_LOG;
      case "OFFBOARDING": return CONFIG.DATABASE.TABS.OFFBOARDING_LOG;
      case "LEAVE": return CONFIG.DATABASE.TABS.LEAVE_RECORDS;
      default: return "HR Activity Log";
    }
  },

  /**
   * Get recent log entries for a specific module
   */
  getRecent(module, count = 20) {
    try {
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      const tabName = this._getLogSheetName(module);
      const sheet = ss.getSheetByName(tabName);
      
      if (!sheet) return [];
      
      const data = sheet.getDataRange().getValues();
      const entries = data.slice(1).slice(-count).reverse();
      
      return entries.map(row => ({
        timestamp: row[0],
        action: row[1],
        email: row[2],
        details: row[3],
        extra: row[4]
      }));
    } catch (e) {
      console.error("Failed to get recent logs:", e.message);
      return [];
    }
  },

  /**
   * Search logs by email
   */
  searchByEmail(email) {
    const results = [];
    const tabs = [
      CONFIG.DATABASE.TABS.ONBOARDING_LOG,
      CONFIG.DATABASE.TABS.OFFBOARDING_LOG,
      CONFIG.DATABASE.TABS.LEAVE_RECORDS
    ];
    
    try {
      const ss = SpreadsheetApp.openById(CONFIG.DATABASE.SHEET_ID);
      
      for (const tabName of tabs) {
        const sheet = ss.getSheetByName(tabName);
        if (!sheet) continue;
        
        const data = sheet.getDataRange().getValues();
        for (let i = 1; i < data.length; i++) {
          if (String(data[i][2]).toLowerCase().includes(email.toLowerCase())) {
            results.push({
              module: tabName,
              timestamp: data[i][0],
              action: data[i][1],
              email: data[i][2],
              details: data[i][3],
              extra: data[i][4]
            });
          }
        }
      }
      
      return results;
    } catch (e) {
      console.error("Log search failed:", e.message);
      return [];
    }
  }
};
