/**
 * 六帳本 Google Sheets 雲端資料庫
 * 部署前：在 Apps Script 專案設定 > 指令碼屬性新增 CLOUD_TOKEN，值設為自訂長密碼。
 * 執行 setupSixBooks() 一次建立資料表。
 * 部署為網頁應用程式：執行身分「我」、存取權「任何人」。
 * 注意：網頁應用程式公開可呼叫，因此務必使用高強度 CLOUD_TOKEN。
 */
const BOOK_NAMES = ["個人","家庭","道場","佛堂","社團（美和）","社團（屏東大學）"];
const TAB_CONFIG = "系統設定";
const TAB_TX = "交易紀錄";

function setupSixBooks() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty("SIXBOOKS_SHEET_ID");
  let ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create("六帳本記帳資料庫");
    props.setProperty("SIXBOOKS_SHEET_ID", ss.getId());
  }
  let config = ss.getSheetByName(TAB_CONFIG) || ss.insertSheet(TAB_CONFIG);
  config.clear();
  config.getRange(1,1,1,2).setValues([["key","json"]]);
  config.getRange(2,1,1,2).setValues([["config", JSON.stringify({
    books: BOOK_NAMES.map((name,i)=>({name,opening:0,icon:["👤","🏠","🪷","🏛️","🍵","🎓"][i]})),
    accounts:["現金","銀行帳戶","電子支付"],
    cats:{
      "收入":["薪資收入","獎金／兼職","利息／投資收益","捐款／收入","社團補助","活動收入","其他收入"],
      "支出":["餐飲","交通","住宿／水電","生活用品","醫療保健","教育／學習","休閒娛樂","設備／器材","場地／租金","活動支出","文宣／印刷","供品／法會","修繕／維護","行政／雜支","其他支出"]
    },
    budgets:[]
  })]]);
  let tx = ss.getSheetByName(TAB_TX) || ss.insertSheet(TAB_TX);
  tx.clear();
  tx.getRange(1,1,1,3).setValues([["id","json","updatedAt"]]);
  [config,tx].forEach(sh=>sh.setFrozenRows(1));
  return ss.getUrl();
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const callback = String(p.callback || "");
  let result;
  try {
    const expected = PropertiesService.getScriptProperties().getProperty("CLOUD_TOKEN");
    if (!expected || p.token !== expected) throw new Error("存取碼錯誤或尚未設定");
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      const ss = SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty("SIXBOOKS_SHEET_ID"));
      if (p.action === "getAll") {
        const cfgSheet=ss.getSheetByName(TAB_CONFIG), txSheet=ss.getSheetByName(TAB_TX);
        const cfgRows=cfgSheet.getLastRow()>1?cfgSheet.getRange(2,1,cfgSheet.getLastRow()-1,2).getValues():[];
        const cfgRow=cfgRows.find(r=>r[0]==="config");
        const config=cfgRow?JSON.parse(cfgRow[1]):{};
        const rows=txSheet.getLastRow()>1?txSheet.getRange(2,1,txSheet.getLastRow()-1,3).getValues():[];
        const tx=rows.filter(r=>r[0]).map(r=>JSON.parse(r[1]));
        result={ok:true,data:{...config,tx:tx}};
      } else if (p.action === "setConfig") {
        const config=JSON.parse(p.payload || "{}");
        const sh=ss.getSheetByName(TAB_CONFIG);
        sh.getRange(2,1,1,2).setValues([["config",JSON.stringify(config)]]);
        result={ok:true,message:"設定已儲存"};
      } else if (p.action === "putTx") {
        const item=JSON.parse(p.payload || "{}");
        if (!item.id || !item.date || !item.book || !item.type || !(Number(item.amount)>0)) throw new Error("交易資料欄位不完整");
        const sh=ss.getSheetByName(TAB_TX);
        const last=sh.getLastRow();
        const ids=last>1?sh.getRange(2,1,last-1,1).getValues().flat():[];
        const index=ids.indexOf(item.id);
        const row=[item.id,JSON.stringify(item),new Date()];
        if(index>=0) sh.getRange(index+2,1,1,3).setValues([row]);
        else sh.appendRow(row);
        result={ok:true,message:"交易已儲存"};
      } else {
        throw new Error("不支援的操作");
      }
    } finally {
      lock.releaseLock();
    }
  } catch(err) {
    result={ok:false,error:String(err && err.message || err)};
  }
  const body=JSON.stringify(result).replace(/</g,"\\u003c");
  if (callback && /^[A-Za-z0-9_$]+$/.test(callback)) {
    return ContentService.createTextOutput(callback+"("+body+");").setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}
