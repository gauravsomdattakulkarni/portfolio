const FOLDER_ID = '1y9-4bemzYZRg1qED1249kFBHdFYaf8vf';
const DOCUMENT_NAMES = {resume:'GauravSomdattaKulkarni_Resume.pdf',cover:'GauravSomdattaKulkarni_CoverLetter.pdf'};
const HEADERS = ['Timestamp','First Name','Last Name','Mobile','Message','Submission ID'];

function setup_() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('Open Apps Script from the contact spreadsheet.');
  const sheet = book.getSheetByName('Sheet1');
  if (!sheet) throw new Error('Sheet1 not found.');
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  if (sheet.getRange(1,1,1,6).getDisplayValues()[0].join('|') !== HEADERS.join('|')) throw new Error('Unexpected contact sheet headers.');
  PropertiesService.getScriptProperties().setProperty('CONTACT_SHEET_ID',book.getId());
  sheet.setFrozenRows(1);
  sheet.getRange(1,1,1,6).setFontWeight('bold').setBackground('#e3f4ec');
  sheet.getRange('D:D').setNumberFormat('@');
  DriveApp.getFolderById(FOLDER_ID).getName();
}

function doGet(e) {
  if (e.parameter.action === 'documents') {
    const callback = String(e.parameter.callback || '');
    if (!/^[a-zA-Z_$][a-zA-Z0-9_$]{0,100}$/.test(callback)) return ContentService.createTextOutput('Invalid callback');
    const folder = DriveApp.getFolderById(FOLDER_ID);
    const result = {};
    for (const key in DOCUMENT_NAMES) {
      const files = folder.getFilesByName(DOCUMENT_NAMES[key]);
      let latest = null;
      while (files.hasNext()) {
        const file = files.next();
        if (file.getMimeType() === MimeType.PDF && (!latest || file.getLastUpdated() > latest.getLastUpdated())) latest = file;
      }
      result[key] = latest ? {name:latest.getName(),url:latest.getUrl()} : null;
    }
    return ContentService.createTextOutput(callback + '(' + JSON.stringify(result) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return HtmlService.createHtmlOutputFromFile('Contact').setTitle('Contact Gaurav Kulkarni').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function submitContact(data) {
  const id = String(data.id || '');
  const first = String(data.firstName || '').trim();
  const last = String(data.lastName || '').trim();
  const mobile = String(data.mobile || '').trim();
  const message = String(data.message || '').trim();
  if (data.website || !/^[a-z0-9-]{16,80}$/i.test(id)) throw new Error('Invalid submission.');
  if (!first || first.length > 80 || !last || last.length > 80 || !/^\+?[0-9 ()-]{7,20}$/.test(mobile) || mobile.replace(/\D/g,'').length < 7 || mobile.replace(/\D/g,'').length > 15 || message.length < 3 || message.length > 2000) throw new Error('Please enter valid contact details.');
  const sheetId = PropertiesService.getScriptProperties().getProperty('CONTACT_SHEET_ID');
  if (!sheetId) throw new Error('Contact service is not configured.');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById(sheetId).getSheetByName('Sheet1');
    if (sheet.getLastRow() > 1 && sheet.getRange(2,6,sheet.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findNext()) return {ok:true};
    const cache = CacheService.getScriptCache();
    const key = 'contact_' + mobile.replace(/\D/g,'');
    if (cache.get(key)) throw new Error('Please wait a minute before sending another message.');
    const plain = value => "'" + value;
    sheet.appendRow([new Date(),plain(first),plain(last),plain(mobile),plain(message),id]);
    SpreadsheetApp.flush();
    cache.put(key,'1',60);
    return {ok:true};
  } finally {
    lock.releaseLock();
  }
}
