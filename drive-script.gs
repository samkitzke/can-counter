/**
 * Can counter → Google Drive
 * Saves each finished store as a Google Sheet in a "Can counter" folder,
 * and keeps one backup file of the app's data there.
 * Deploy: Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 */
const KEY = 'PASTE-YOUR-KEY-HERE';            // must match the key in the app (Menu > Google Drive)
const FOLDER = 'Can counter';
const BACKUP = 'Can counter backup.json';

function folder_() {
  const it = DriveApp.getFoldersByName(FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (x) { return out_({ ok: false, error: 'bad request' }); }
  if (!b || b.key !== KEY) return out_({ ok: false, error: 'wrong key' });
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    if (b.type === 'ping') { folder_(); return out_({ ok: true }); }
    if (b.type === 'visit') {
      const props = PropertiesService.getScriptProperties();
      const seen = props.getProperty('v_' + b.id);           // same store sent twice: don't make a second sheet
      if (seen) return out_({ ok: true, url: seen, duplicate: true });
      const rows = Utilities.parseCsv(b.csv).filter(r => r.length > 1)
        .map(r => r.map(c => /^\d+$/.test(c) ? Number(c) : c));
      const ss = SpreadsheetApp.create(String(b.name || 'Can counter visit'));
      const sh = ss.getSheets()[0];
      sh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
      sh.setFrozenRows(1);
      DriveApp.getFileById(ss.getId()).moveTo(folder_());
      props.setProperty('v_' + b.id, ss.getUrl());
      return out_({ ok: true, url: ss.getUrl() });
    }
    if (b.type === 'backup') {
      const f = folder_(), it = f.getFilesByName(BACKUP);
      if (it.hasNext()) it.next().setContent(b.data); else f.createFile(BACKUP, b.data, 'application/json');
      return out_({ ok: true });
    }
    if (b.type === 'getbackup') {
      const it = folder_().getFilesByName(BACKUP);
      return out_({ ok: true, data: it.hasNext() ? it.next().getBlob().getDataAsString() : null });
    }
    return out_({ ok: false, error: 'unknown request' });
  } finally { lock.releaseLock(); }
}
function doGet() { return out_({ ok: true, app: 'Can counter Drive script' }); }
