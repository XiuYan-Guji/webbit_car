/**
 * 車款選擇網頁 — Google Apps Script
 *
 * 試算表有兩個欄位：A 欄「日期時間」、B 欄「車款編號」(1-4)
 */

const SHEET_NAME = '車款紀錄';

// 打開網頁應用程式網址時，顯示 index.html
function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('選一台車去兜風')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// 網頁按下「就選這台！」時呼叫：自動寫入日期時間＋車款編號
function saveCar(car) {
  car = Number(car);
  if (![1, 2, 3, 4].includes(car)) {
    throw new Error('車款編號必須是 1-4');
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // 多人同時按，避免寫到同一列
  try {
    const sheet = getSheet_();
    sheet.appendRow([new Date(), car]);
    return car;
  } finally {
    lock.releaseLock();
  }
}

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['日期時間', '車款編號']);
    sheet.getRange('A:A').setNumberFormat('yyyy/MM/dd HH:mm:ss');
    sheet.setFrozenRows(1);
  }
  return sheet;
}
