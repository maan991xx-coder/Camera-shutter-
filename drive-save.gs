/**
 * Bellavista HDR — حفظ الصور في Google Drive
 * انسخ هذا الكود في https://script.google.com (مشروع جديد) ثم:
 * Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone > Deploy
 * وانسخ رابط الـ Web app (ينتهي بـ /exec) وحطه في الموقع مع الرمز.
 */
const FOLDER_ID = 'PUT_FOLDER_ID_HERE';   // رقم مجلد Drive
const KEY = 'PUT_SECRET_KEY_HERE';        // رمز سري، نفس اللي تحطه في الموقع

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.key !== KEY) return out({ ok: false, error: 'الرمز غلط' });
    const folder = DriveApp.getFolderById(FOLDER_ID);
    if (d.ping) return out({ ok: true, folder: folder.getName() });
    const name = String(d.name || 'bellavista.jpg').replace(/[\\/]/g, '_');
    const blob = Utilities.newBlob(Utilities.base64Decode(d.data), d.mime || 'image/jpeg', name);
    const f = folder.createFile(blob);
    return out({ ok: true, id: f.getId() });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function doGet() { return out({ ok: true, hello: 'Bellavista HDR' }); }

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
