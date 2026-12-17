const DAYS=["Minggu","Senin","Selasa","Rabu","Kamis","Jumat","Sabtu"];
const MARKETS=["Legi","Pahing","Pon","Wage","Kliwon"];
const DAY_NEPTU=[5,4,3,7,8,6,9]; // Minggu..Sabtu
const MARKET_NEPTU=[5,9,7,4,8];
const MONTHS=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const JAWA_MONTHS=["Sura","Sapar","Mulud","Bakda Mulud","Jumadilawal","Jumadilakir","Rejeb","Ruwah","Pasa","Sawal","Sela","Besar"];
const JAWA_YEARS=["Alip","Ehe","Jimawal","Je","Dal","Be","Wawu","Jimakir"];
const EVENTS=[{name:"1 Sura / Tahun Baru Jawa",desc:"Awal tahun dalam kalender Jawa; tanggal Masehi berubah setiap tahun.",icon:"☾"},{name:"10 Sura",desc:"Tanggal yang memiliki beragam tradisi dan amalan di sejumlah daerah.",icon:"✺"},{name:"Maulid / Muludan",desc:"Peringatan Maulid Nabi; tradisi Sekaten dan Grebeg Maulud berbeda menurut daerah.",icon:"✧"},{name:"Malam Selikuran",desc:"Tradisi pada malam ke-21 Ramadan di sejumlah wilayah Jawa.",icon:"灯"},{name:"Ruwahan / Nyadran",desc:"Tradisi ziarah dan doa menjelang Ramadan; tanggal mengikuti kebiasaan setempat.",icon:"❀"},{name:"Grebeg",desc:"Upacara keraton yang jadwalnya mengikuti kalender dan ketetapan penyelenggara.",icon:"♛"}];
let shown=new Date(); shown=new Date(shown.getFullYear(),shown.getMonth(),1);
let selected=new Date(); selected.setHours(12,0,0,0);
const $=id=>document.getElementById(id);
const dateOnly=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),12);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
// Pasaran is anchored to Jumat Legi, 17 August 1945; keep the offset in sync with that reference.
function weton(d){const wd=d.getDay();const daysSince=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);const market=((daysSince+3)%5+5)%5;return {day:DAYS[wd],market:MARKETS[market],dayValue:DAY_NEPTU[wd],marketValue:MARKET_NEPTU[market],neptu:DAY_NEPTU[wd]+MARKET_NEPTU[market]};}
// Tabular Islamic calendar conversion (civil arithmetic). This is not Indonesian rukyat/official Kemenag data.
function islamicToJD(y,m,d){return d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439-1;}
function jdToIslamic(jd){let y=Math.floor((30*(jd-1948439)+10646)/10631);let m=Math.min(12,Math.ceil((jd-(29+islamicToJD(y,1,1)))/29.5)+1);m=Math.max(1,m);while(m>1&&islamicToJD(y,m,1)>jd)m--;while(m<12&&islamicToJD(y,m+1,1)<=jd)m++;let day=jd-islamicToJD(y,m,1)+1;return {day,month:m,year:y};}
const HIJRI_MONTHS=["Muharam","Safar","Rabiulawal","Rabiulakhir","Jumadilawal","Jumadilakhir","Rajab","Syakban","Ramadan","Syawal","Zulkaidah","Zulhijah"];
const hijriLookups=new Map();
const hijriPending=new Map();
const HIJRI_SOURCE_URL="https://sihat.kemenag.go.id/kalender-hijriah";
function gregorianJD(d){let a=Math.floor((14-(d.getMonth()+1))/12),y=d.getFullYear()+4800-a,m=d.getMonth()+1+12*a-3;return d.getDate()+Math.floor((153*m+2)/5)+365*y+Math.floor(y/4)-Math.floor(y/100)+Math.floor(y/400)-32045;}
function jawaYearApprox(d){if(window.Petungan?.konversiTahunMasehiKeTahunJawa){try{return Petungan.konversiTahunMasehiKeTahunJawa(d.getFullYear());}catch(e){}}return d.getFullYear()-78;}
function jawaApprox(d){const h=jdToIslamic(gregorianJD(d));const jy=h.year+512;const names=HIJRI_MONTHS;return {day:h.day,month:JAWA_MONTHS[h.month-1],year:jy,yearName:JAWA_YEARS[((jy-1555)%8+8)%8],hijri:h,approx:true};}
function wukuLabel(){return "Belum tervalidasi";}
function dateInfo(d){const w=weton(d),j=jawaApprox(d);return {...w,j};}
function fmtLong(d){return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;}
function renderTopbarSummary(){const today=new Date(),i=dateInfo(today);$("summary-weekday").textContent=i.day;$("summary-date").textContent=`${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`;$("summary-weton").textContent=`${i.day} ${i.market}`;$("summary-meta").textContent=`Pasaran ${i.market} • Neptu ${i.neptu}`;}
function renderCalendar(){const y=shown.getFullYear(),m=shown.getMonth();$("month-label").textContent=`${MONTHS[m]} ${y}`;const first=new Date(y,m,1),start=new Date(y,m,1-first.getDay());const grid=$("calendar-grid");grid.innerHTML="";for(let n=0;n<42;n++){const d=new Date(start);d.setDate(start.getDate()+n);const same=d.getMonth()===m;const today=iso(d)===iso(new Date()),sel=iso(d)===iso(selected);const info=weton(d);const b=document.createElement("button");b.className="day-cell"+(!same?" muted":"")+(today?" today":"")+(sel?" selected":"");b.innerHTML=`<span class="day-num">${d.getDate()}</span><span class="day-market">${info.market}</span>`;b.addEventListener("click",()=>{selected=dateOnly(d);renderCalendar();renderDetail();});grid.appendChild(b);}renderDetail();}
function tabularHijriLabel(h){return `${h.day} ${HIJRI_MONTHS[h.month-1]} ${h.year} H`;}
async function getOfficialHijri(dateStr){
  if(hijriLookups.has(dateStr))return hijriLookups.get(dateStr);
  if(hijriPending.has(dateStr))return hijriPending.get(dateStr);
  const request=(async()=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(`api/hijriah.php?date=${encodeURIComponent(dateStr)}`,{headers:{Accept:"application/json"},cache:"no-store",signal:controller.signal});
      if(!response.ok)throw new Error(`Hijri proxy returned ${response.status}`);
      const data=await response.json();
      if(!data.ok||data.date!==dateStr||!Number.isInteger(data.day)||data.day<1||data.day>30||!Number.isInteger(data.year)||typeof data.month!=="string")throw new Error("Invalid Hijri response");
      const result={label:`${data.day} ${data.month} ${data.year} H`,source:data.source||"Kalender Hijriah Indonesia · Kemenag"};
      hijriLookups.set(dateStr,result);
      return result;
    }finally{clearTimeout(timer);}
  })();
  hijriPending.set(dateStr,request);
  try{return await request;}catch(error){console.warn("Data SIHAT tidak tersedia; memakai perkiraan tabular.",error);return null;}finally{hijriPending.delete(dateStr);}
}
async function updateHijriDisplay(dateStr,fallback,targets,isCurrent){
  const result=await getOfficialHijri(dateStr);
  if(!isCurrent())return;
  const value=$(targets.value),label=$(targets.label),source=$(targets.source);
  if(result){value.textContent=result.label;label.textContent="Hijriah Indonesia (Kemenag)";source.href=HIJRI_SOURCE_URL;source.textContent="Sumber: SIHAT Kemenag";source.hidden=false;}
  else{value.textContent=tabularHijriLabel(fallback);label.textContent="Hijriah (perkiraan tabular)";source.removeAttribute("href");source.textContent="Data SIHAT tidak tersedia";source.hidden=false;}
}
function renderDetail(){const i=dateInfo(selected),dateStr=iso(selected);$("detail-greg").textContent=fmtLong(selected);$("detail-jawa").textContent=`${i.day} ${i.market} • ${i.j.day} ${i.j.month} ${i.j.year}`;$("detail-weton").textContent=`${i.day} ${i.market}`;$("detail-neptu").textContent=i.neptu;$("detail-year").textContent=`${i.j.year} (${i.j.yearName})`;$("detail-hijri").textContent="Memuat data SIHAT…";$("detail-hijri-label").textContent="Hijriah Indonesia (Kemenag)";$("detail-event").textContent="Tidak ada penanda hari khusus";updateHijriDisplay(dateStr,i.j.hijri,{value:"detail-hijri",label:"detail-hijri-label",source:"detail-hijri-source"},()=>iso(selected)===dateStr);}
function calcWeton(dateStr){if(!dateStr)return;const d=dateOnly(new Date(dateStr+"T12:00:00"));const i=dateInfo(d);$("weton-result").classList.remove("hidden");$("weton-title").textContent=`${i.day} ${i.market}`;$("weton-number").textContent=i.neptu;$("weton-explain").textContent=`Neptu ${i.day} (${i.dayValue}) + ${i.market} (${i.marketValue}) = ${i.neptu}.`;$("day-value").textContent=i.dayValue;$("market-value").textContent=i.marketValue;$("wuku-value").textContent=wukuLabel();$("jyear-value").textContent=i.j.year;}
function convert(dateStr){if(!dateStr)return;const d=dateOnly(new Date(dateStr+"T12:00:00"));const i=dateInfo(d);$("conversion-greg").textContent=fmtLong(d);$("conversion-jawa").textContent=`${i.j.day} ${i.j.month} ${i.j.year} ${i.j.yearName}`;$("conversion-weton").textContent=`${i.day} ${i.market} • Neptu ${i.neptu}`;$("conversion-hijri").textContent="Memuat data SIHAT…";$("conversion-hijri-label").textContent="Hijriah Indonesia (Kemenag)";updateHijriDisplay(dateStr,i.j.hijri,{value:"conversion-hijri",label:"conversion-hijri-label",source:"conversion-hijri-source"},()=>$("convert-date").value===dateStr);}
function match(){const a=$("date-one").value,b=$("date-two").value;if(!a||!b)return;const x=weton(dateOnly(new Date(a+"T12:00:00"))),y=weton(dateOnly(new Date(b+"T12:00:00")));const total=x.neptu+y.neptu;const remainder=total%8;const labels=["Pegat","Ratu","Jodoh","Topo","Tinari","Padu","Sujanan","Pesthi"];const descriptions=["Dalam tradisi petungan, kategori ini dimaknai sebagai tantangan yang perlu dihadapi bersama.","Dimaknai sebagai pasangan yang dihormati atau disegani.","Dimaknai memiliki kecocokan dan ikatan yang kuat.","Dimaknai perlu melewati proses dan kesabaran.","Dimaknai membawa keberuntungan menurut kepercayaan tradisional.","Dimaknai perlu menjaga komunikasi agar tidak sering berselisih.","Dimaknai perlu menjaga kepercayaan dan keterbukaan.","Dimaknai sebagai hubungan yang tenteram dan harmonis."];$("match-score").textContent=`${x.neptu} + ${y.neptu} = ${total}`;$("match-title").textContent=labels[remainder];$("match-desc").textContent=descriptions[remainder];$("match-method").textContent=`${x.day} ${x.market} (${x.neptu}) + ${y.day} ${y.market} (${y.neptu}); kategori dihitung dari sisa total ÷ 8. Tradisi petungan memiliki variasi rumus antar daerah.`;}
function showView(name){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$("view-"+name).classList.add("active");document.querySelectorAll(".nav-item").forEach(v=>v.classList.toggle("active",v.dataset.view===name));const titles={calendar:"Kalender",weton:"Cek Weton",convert:"Konversi Tanggal",match:"Kecocokan Weton",events:"Hari Penting"};$("page-title").textContent=titles[name];$("topbar-summary").hidden=name!=="calendar";}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("prev-month").onclick=()=>{shown.setMonth(shown.getMonth()-1);renderCalendar();};$("next-month").onclick=()=>{shown.setMonth(shown.getMonth()+1);renderCalendar();};
$("today-btn").onclick=()=>{selected=dateOnly(new Date());shown=new Date(selected.getFullYear(),selected.getMonth(),1);renderTopbarSummary();renderCalendar();};
$("calc-weton").onclick=()=>calcWeton($("birth-date").value);$("convert-btn").onclick=()=>convert($("convert-date").value);$("match-btn").onclick=match;
$("detail-to-weton").onclick=()=>{showView("weton");$("birth-date").value=iso(selected);calcWeton(iso(selected));};
$("event-list").innerHTML=EVENTS.map(e=>`<div class="event-item"><div class="event-icon">${e.icon}</div><div><b>${e.name}</b><small>${e.desc}</small></div></div>`).join("");
const today=iso(new Date());$("birth-date").value=today;$("convert-date").value=today;$("date-one").value=today;
renderTopbarSummary();renderCalendar();convert(today);
