/**
 * Google Apps Script Web App template
 *
 * Usage:
 * - Set Script Properties: SPREADSHEET_ID, DRIVE_FOLDER_ID, APPS_SCRIPT_TOKEN
 * - Deploy as "Web app" (Execute as: Me, Who has access: Anyone)
 * - The frontend should POST JSON with shape { payload: {...}, files?: [{name,mime,b64}], _token }
 *
 * Notes:
 * - Apps Script doPost cannot reliably access arbitrary request headers, so the token is expected
 *   in the JSON body as `_token`.
 */

function doOptions(e) {
  // Respond to preflight — Apps Script must allow the POST method and Content-Type header
  var output = ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
  // Allow POST and the Content-Type header so browsers can complete the CORS preflight
  output.setHeaders({
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  return output;
}

function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const SPREADSHEET_ID = props.getProperty('SPREADSHEET_ID');
    const DRIVE_FOLDER_ID = props.getProperty('DRIVE_FOLDER_ID');
    const APPS_SCRIPT_TOKEN = props.getProperty('APPS_SCRIPT_TOKEN');

    if (!SPREADSHEET_ID || !DRIVE_FOLDER_ID) {
      return jsonError('Server misconfiguration: missing SPREADSHEET_ID or DRIVE_FOLDER_ID');
    }

    const raw = e.postData && e.postData.contents ? e.postData.contents : null;
    if (!raw) return jsonError('Empty request body');

    const body = JSON.parse(raw);
    const token = body._token || (body.payload && body.payload._token);
    if (APPS_SCRIPT_TOKEN && token !== APPS_SCRIPT_TOKEN) return jsonStatus(401, 'Invalid token');

    const payload = body.payload || {};
    const files = body.files || [];

    const orderId = payload.orderId || Utilities.getUuid();
    const serviceType = payload.serviceType || 'unknown';
    Logger.log('submission: orderId=%s, serviceType=%s', orderId, serviceType);
    const sheetName = mapServiceTypeToSheet(serviceType);

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

    // Upload files to Drive folder
    const folder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
    const fileUrls = [];
    files.forEach(function(f) {
      try {
        const blob = Utilities.newBlob(Utilities.base64Decode(f.b64), f.mime, orderId + '-' + f.name);
        const file = folder.createFile(blob);
        fileUrls.push(file.getUrl());
      } catch (err) {
        // ignore individual file errors but log
        console.error('file upload error', err);
      }
    });

    // Prepare row data — simple flat schema, extend as needed
    const row = [
      orderId,
      serviceType,
      payload.sourceRoute || '',
      payload.submittedAt || new Date().toISOString(),
      payload.customer && payload.customer.name ? payload.customer.name : '',
      payload.customer && payload.customer.email ? payload.customer.email : '',
      payload.customer && payload.customer.phone ? payload.customer.phone : '',
      payload.customer && payload.customer.notes ? payload.customer.notes : '',
      payload.price || '',
      fileUrls.join(','),
    ];

    sheet.appendRow(row);

    const sheetUrl = ss.getUrl();
    return jsonOk({ ok: true, rowLink: sheetUrl, fileUrls });
  } catch (err) {
    return jsonError(err.message || String(err));
  }
}

function mapServiceTypeToSheet(serviceType) {
  if (!serviceType) return 'Submissions';
  if (serviceType.indexOf('fixed-price') === 0) return 'Service Requests';
  if (serviceType === 'quote-upload') return 'Quote Uploads';
  if (serviceType === 'instant-quote') return 'Instant Quotes';
  return 'Submissions';
}

function jsonOk(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function jsonError(msg) {
  return ContentService.createTextOutput(JSON.stringify({ ok: false, message: msg })).setMimeType(ContentService.MimeType.JSON);
}

function jsonStatus(code, msg) {
  return ContentService.createTextOutput(JSON.stringify({ ok: false, code: code, message: msg })).setMimeType(ContentService.MimeType.JSON);
}
