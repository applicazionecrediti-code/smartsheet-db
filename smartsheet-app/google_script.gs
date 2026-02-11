
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return ContentService.createTextOutput("[]").setMimeType(ContentService.MimeType.JSON);
  
  var headers = data.shift();
  var json = data.map(function(row) {
    var obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i]; });
    return obj;
  });
  
  return ContentService.createTextOutput(JSON.stringify(json))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var params = JSON.parse(e.postData.contents);
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  
  // Crea intestazioni se il foglio è vuoto
  if (sheet.getLastRow() == 0) {
    sheet.appendRow(['id', 'requestDate', 'type', 'creditNature', 'amount', 'email', 'phone', 'introducer', 'notes', 'createdAt']);
  }

  if (params.action == 'add') {
    var r = params.record;
    sheet.appendRow([r.id, r.requestDate, r.type, r.creditNature, r.amount, r.email, r.phone, r.introducer, r.notes, r.createdAt]);
  } else if (params.action == 'delete') {
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][0] == params.id) { 
        sheet.deleteRow(i + 1); 
        break; 
      }
    }
  }
  
  return ContentService.createTextOutput(JSON.stringify({status: "ok"}))
    .setMimeType(ContentService.MimeType.JSON);
}

// Funzione opzionale per gestire le richieste OPTIONS se necessario dal browser
function doOptions(e) {
  return ContentService.createTextOutput("")
    .setMimeType(ContentService.MimeType.TEXT);
}
