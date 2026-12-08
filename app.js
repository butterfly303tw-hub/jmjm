const names=["個人","家庭","道場","佛堂","社團（美和）","社團（屏東大學）"],icons=["👤","🏠","🪷","🏛️","🍵","🎓"],defaults={收入:["薪資收入","獎金／兼職","利息／投資收益","捐款／收入","社團補助","活動收入","其他收入"],支出:["餐飲","交通","住宿／水電","生活用品","醫療保健","教育／學習","休閒娛樂","設備／器材","場地／租金","活動支出","文宣／印刷","供品／法會","修繕／維護","行政／雜支","其他支出"]};let D=JSON.parse(localStorage.getItem("sixbooks")||"null")||{books:names.map((n,i)=>({name:n,opening:0,icon:icons[i]})),accounts:["現金","銀行帳戶","電子支付"],cats:defaults,tx:[],budgets:[]};D.tx.forEach((t,i)=>{if(!t.id)t.id="tx_"+Date.now()+"_"+i});const $=x=>document.getElementById(x),today=()=>new Date().toISOString().slice(0,10),fmt=n=>"NT$ "+Math.round(n||0).toLocaleString("zh-TW"),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));function save(){localStorage.setItem("sixbooks",JSON.stringify(D));render();if(window.cloudAuto)cloudSaveLocal()}function total(type,from,to,book){return D.tx.filter(t=>t.type===type&&t.date>=from&&t.date<to&&(!book||t.book===book)).reduce((a,t)=>a+t.amount,0)}function bal(book){let b=D.books.find(x=>x.name===book);return (b?.opening||0)+D.tx.filter(t=>t.book===book).reduce((s,t)=>s+(t.type==="收入"?t.amount:t.type==="支出"?-t.amount:t.type==="轉帳"?(t.transfer||0)*t.amount:0),0)}function month(){let n=new Date;return [new Date(n.getFullYear(),n.getMonth(),1).toISOString().slice(0,10),new Date(n.getFullYear(),n.getMonth()+1,1).toISOString().slice(0,10)]}
function render(){let [f,to]=month(),i=total("收入",f,to),e=total("支出",f,to);$("income").textContent=fmt(i);$("expense").textContent=fmt(e);$("net").textContent=fmt(i-e);$("totalBalance").textContent=fmt(D.books.reduce((sum,b)=>sum+bal(b.name),0));$("books").innerHTML=D.books.map(b=>`<button class="book" onclick="filterBook('${esc(b.name)}')">${b.icon} ${esc(b.name)}<b>${fmt(bal(b.name))}</b><small>本月收入 ${fmt(total("收入",f,to,b.name))} · 支出 ${fmt(total("支出",f,to,b.name))}</small></button>`).join("");$("fb").innerHTML='<option value="">全部帳本</option>'+D.books.map(b=>`<option>${esc(b.name)}</option>`).join("");$("book").innerHTML=D.books.map(b=>`<option>${esc(b.name)}</option>`).join("");$("account").innerHTML=D.accounts.map(a=>`<option>${esc(a)}</option>`).join("");list();reports()}
function filterBook(b){$("fb").value=b;document.querySelector('[data-page="list"]').click()}
function list(){let arr=D.tx.filter(t=>(!$("fb").value||t.book===$("fb").value)&&(!$("ft").value||t.type===$("ft").value)).sort((a,b)=>b.date.localeCompare(a.date));$("txs").innerHTML=arr.length?arr.map(t=>`<div class="tx"><div><b>${esc(t.note)}</b><small>${esc(t.book)} · ${esc(t.category||"轉帳")} · ${t.date}</small></div><b class="${t.type==="收入"?"pos":t.type==="支出"?"neg":""}">${t.type==="支出"?"−":t.type==="收入"?"+":""}${fmt(t.amount)}</b></div>`).join(""):'<p>尚無紀錄</p>'}
function reports(){let y=new Date().getFullYear();$("yi").textContent=fmt(total("收入",y+"-01-01",(y+1)+"-01-01"));$("ye").textContent=fmt(total("支出",y+"-01-01",(y+1)+"-01-01"));let v=Array.from({length:12},(_,m)=>({m:m+1,i:total("收入",`${y}-${String(m+1).padStart(2,"0")}-01`,new Date(y,m+1,1).toISOString().slice(0,10)),e:total("支出",`${y}-${String(m+1).padStart(2,"0")}-01`,new Date(y,m+1,1).toISOString().slice(0,10))})),mx=Math.max(1,...v.flatMap(x=>[x.i,x.e]));$("bars").innerHTML=v.map(x=>`<div class="bar"><div class="pair"><i class="inc" style="height:${x.i/mx*105}px"></i><i class="exp" style="height:${x.e/mx*105}px"></i></div>${x.m}月</div>`).join("");let cs=D.cats.支出.map(c=>[c,D.tx.filter(t=>t.type==="支出"&&t.category===c&&t.date.startsWith(y)).reduce((s,t)=>s+t.amount,0)]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);$("cats").innerHTML=cs.map(x=>`<p>${esc(x[0])}　<b>${fmt(x[1])}</b></p>`).join("")||"本年度尚無資料"}
function openForm(t){$("form").reset();$("type").value=t;$("date").value=today();$("mt").textContent="新增"+t;fillCats();$("modal").classList.add("open")}function closeModal(){$("modal").classList.remove("open")}function fillCats(){$("cat").innerHTML=(D.cats[$("type").value]||[]).map(c=>`<option>${esc(c)}</option>`).join("")}
$("form").onsubmit=e=>{e.preventDefault();D.tx.push({id:"tx_"+Date.now()+"_"+Math.random().toString(36).slice(2,8),book:$("book").value,type:$("type").value,date:$("date").value,category:$("cat").value,amount:+$("amount").value,method:$("method").value,account:$("account").value,note:$("note").value,memo:$("memo").value});save();closeModal();toast("紀錄已儲存")};$("fb").onchange=list;$("ft").onchange=list;function toast(s){$("toast").textContent=s;$("toast").style.display="block";setTimeout(()=>$("toast").style.display="none",1800)}
document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("sel",x===b));document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===b.dataset.page))});
function admin(title,html,fn){$("at").textContent=title;$("abody").innerHTML=html;$("adminmodal").classList.add("open");if(fn)fn()}function amclose(){$("adminmodal").classList.remove("open")}
function manageBooks(){admin("帳本與期初餘額",D.books.map((b,i)=>`<label>帳本 ${i+1}<input id="bn${i}" value="${esc(b.name)}"><input id="bo${i}" type="number" value="${b.opening}" placeholder="期初餘額"></label>`).join("")+'<button class="primary" onclick="saveBooks()">儲存設定</button>')}function saveBooks(){D.books.forEach((b,i)=>{b.name=$("bn"+i).value;b.opening=+$("bo"+i).value||0});save();amclose()}
function manageAccounts(){admin("帳戶管理",D.accounts.map((a,i)=>`<p>${esc(a)} <button onclick="D.accounts.splice(${i},1);save();manageAccounts()">刪除</button></p>`).join("")+'<input id="newa" placeholder="新增帳戶"><button class="primary" onclick="D.accounts.push($('+"'newa'"+').value);save();manageAccounts()">新增</button>')}
function manageCats(){admin("分類管理",'<select id="ct"><option>收入</option><option>支出</option></select><input id="cn" placeholder="新增分類"><button class="primary" onclick="D.cats[$('+"'ct'"+').value].push($('+"'cn'"+').value);save();manageCats()">新增分類</button>'+["收入","支出"].map(t=>`<h3>${t}</h3>`+D.cats[t].map((c,i)=>`<p>${esc(c)} <button onclick="D.cats['${t}'].splice(${i},1);save();manageCats()">刪除</button></p>`).join("")).join(""))}
function manageBudgets(){admin("每月預算",'<label>月份<input id="bm" type="month" value="'+today().slice(0,7)+'"></label><label>帳本<select id="bb">'+D.books.map(b=>`<option>${esc(b.name)}</option>`).join("")+'</select></label><label>支出分類<select id="bc">'+D.cats.支出.map(c=>`<option>${esc(c)}</option>`).join("")+'</select></label><label>預算金額<input id="ba" type="number"></label><button class="primary" onclick="D.budgets.push({month:$('+"'bm'"+').value,book:$('+"'bb'"+').value,cat:$('+"'bc'"+').value,amount:+$('+"'ba'"+').value});save();manageBudgets()">儲存預算</button>'+D.budgets.map(b=>{let actual=D.tx.filter(t=>t.type==="支出"&&t.book===b.book&&t.category===b.cat&&t.date.startsWith(b.month)).reduce((s,t)=>s+t.amount,0);return `<p>${b.month} ${esc(b.book)} ${esc(b.cat)}：預算 ${fmt(b.amount)}／實支 ${fmt(actual)}／差額 ${fmt(b.amount-actual)}</p>`}).join(""))}
function transfer(){admin("帳本轉帳",'<label>轉出帳本<select id="tf">'+D.books.map(b=>`<option>${esc(b.name)}</option>`).join("")+'</select></label><label>轉入帳本<select id="tt">'+D.books.map(b=>`<option>${esc(b.name)}</option>`).join("")+'</select></label><label>日期<input id="td" type="date" value="'+today()+'"></label><label>金額<input id="ta" type="number"></label><button class="primary" onclick="doTransfer()">確認轉帳</button>')}function doTransfer(){let f=$("tf").value,t=$("tt").value,a=+$("ta").value,d=$("td").value;if(f===t||a<=0)return toast("請確認帳本及金額");D.tx.push({id:"tx_"+Date.now()+"_out",book:f,type:"轉帳",transfer:-1,date:d,amount:a,note:"轉出至 "+t},{id:"tx_"+Date.now()+"_in",book:t,type:"轉帳",transfer:1,date:d,amount:a,note:"由 "+f+" 轉入"});save();amclose()}
function backup(){admin("資料備份／還原",'<button class="primary" onclick="exportData()">匯出 JSON 備份</button><input type="file" id="restore" accept="application/json"><button class="primary" onclick="restoreData()">匯入還原</button>')}function exportData(){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([JSON.stringify(D)],{type:"application/json"}));a.href=u;a.download="六帳本備份.json";a.click();URL.revokeObjectURL(u)}function restoreData(){let f=$("restore").files[0];if(!f)return toast("請選擇備份檔");f.text().then(s=>{D=JSON.parse(s);save();amclose()})}
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});let promptInstall;$("install").hidden=true;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptInstall=e;$("install").hidden=false});$("install").onclick=()=>promptInstall?.prompt();render();
// ---- Google Apps Script cloud sync (JSONP) ----
const CLOUD_KEY="sixbooks_cloud_settings";
let cloudAuto=false;
function cloudConfig(){try{return JSON.parse(localStorage.getItem(CLOUD_KEY)||"{}")}catch(e){return {}}}
function cloudSettings(){
 const c=cloudConfig();
 admin("雲端同步設定",`<p class="notice">先部署隨附的 Google Apps Script，取得「網頁應用程式網址」與自訂存取碼，再貼在下方。雲端同步採手動執行，避免未確認時覆寫資料。</p>
 <label>Apps Script 網頁應用程式網址<input id="cloudUrl" type="url" placeholder="https://script.google.com/macros/s/.../exec" value="${esc(c.url||"")}"></label>
 <label>自訂存取碼<input id="cloudToken" type="password" placeholder="請輸入部署時設定的存取碼" value="${esc(c.token||"")}"></label>
 <div class="actions"><button class="primary" onclick="saveCloudSettings()">儲存設定</button><button onclick="cloudSync()">立即同步</button></div>
 <p id="cloudStatus" class="notice">同步前請先備份本機資料。首次同步可選擇上傳或下載。</p>
 <div class="actions"><button onclick="cloudUpload()">本機資料 → 雲端</button><button onclick="cloudDownload()">雲端資料 → 本機</button></div>`);
}
function saveCloudSettings(){
 const url=$("cloudUrl").value.trim(),token=$("cloudToken").value.trim();
 if(url&&!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/.test(url))return toast("請確認 Apps Script 網址格式");
 localStorage.setItem(CLOUD_KEY,JSON.stringify({url,token}));toast("雲端設定已儲存");amclose();
}
function jsonp(params){
 return new Promise((resolve,reject)=>{
  const c=cloudConfig();if(!c.url||!c.token)return reject(new Error("尚未設定雲端網址與存取碼"));
  const cb="sixbooks_cb_"+Math.random().toString(36).slice(2),s=document.createElement("script");
  const timer=setTimeout(()=>{cleanup();reject(new Error("連線逾時，請檢查部署網址與網路"))},20000);
  function cleanup(){clearTimeout(timer);delete window[cb];s.remove()}
  window[cb]=data=>{cleanup();if(data&&data.ok)resolve(data);else reject(new Error(data?.error||"雲端操作失敗"))};
  params.token=c.token;params.callback=cb;
  s.onerror=()=>{cleanup();reject(new Error("無法連線 Apps Script"))};
  s.src=c.url+"?"+new URLSearchParams(params).toString();document.body.appendChild(s);
 });
}
async function cloudUpload(){
 if(!confirm("將目前這台裝置的六帳本資料上傳至雲端？雲端既有資料會以本機資料為準。建議先下載備份。"))return;
 try{
  const cfg={books:D.books,accounts:D.accounts,cats:D.cats,budgets:D.budgets};
  await jsonp({action:"setConfig",payload:JSON.stringify(cfg)});
  for(const t of D.tx){if(!t.id)t.id="tx_"+Date.now()+"_"+Math.random().toString(36).slice(2,8);await jsonp({action:"putTx",payload:JSON.stringify(t)})}
  localStorage.setItem("sixbooks",JSON.stringify(D));toast("本機資料已上傳雲端");
 }catch(e){toast("同步失敗："+e.message)}
}
async function cloudDownload(){
 if(!confirm("以雲端資料取代目前這台裝置的資料？建議先下載本機備份。"))return;
 try{
  const r=await jsonp({action:"getAll"});
  if(!r.data)throw new Error("雲端尚無資料");
  D={...D,...r.data};D.tx=D.tx||[];D.budgets=D.budgets||[];D.books=D.books||[];D.accounts=D.accounts||[];D.cats=D.cats||defaults;
  localStorage.setItem("sixbooks",JSON.stringify(D));render();toast("已從雲端下載資料");amclose();
 }catch(e){toast("下載失敗："+e.message)}
}
async function cloudSync(){
 try{
  const r=await jsonp({action:"getAll"});
  if(!r.data) return cloudUpload();
  const localCount=D.tx.length,cloudCount=(r.data.tx||[]).length;
  admin("同步資料確認",`<p>本機紀錄：${localCount} 筆</p><p>雲端紀錄：${cloudCount} 筆</p><p class="notice">為避免資料遺失，請選擇資料方向。上傳會以本機資料為準；下載會以雲端資料取代本機資料。</p><div class="actions"><button class="primary" onclick="cloudUpload()">上傳本機</button><button onclick="cloudDownload()">下載雲端</button></div>`);
 }catch(e){toast("連線失敗："+e.message)}
}
async function cloudSaveLocal(){/* Deliberately no background writes; manual sync prevents accidental overwrite. */}
