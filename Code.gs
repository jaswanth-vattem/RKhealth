function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ status: 'RK Health Apps Script backend ready' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const data = payload.data || {};

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('RKHealth');
    if (!sheet) {
      SpreadsheetApp.getActiveSpreadsheet().insertSheet('RKHealth');
    }

    const activeSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('RKHealth');
    const headers = ['timestamp', 'appointments', 'medications', 'summaries'];
    if (activeSheet.getLastRow() === 0) {
      activeSheet.appendRow(headers);
    }

    activeSheet.appendRow([
      new Date().toISOString(),
      JSON.stringify(data.appointments || []),
      JSON.stringify(data.medications || []),
      JSON.stringify(data.summaries || [])
    ]);

    return ContentService.createTextOutput(JSON.stringify({ success: true })).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
