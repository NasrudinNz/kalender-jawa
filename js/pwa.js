const installButton=document.getElementById("install-app");
const installHelp=document.getElementById("install-help");
const installHelpText=document.getElementById("install-help-text");
let installPrompt=null;

function isStandalone(){
  return window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
}

function isAppleMobile(){
  return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
}

function showInstallButton(){
  if(!isStandalone())installButton.hidden=false;
}

window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt=event;
  showInstallButton();
});

window.addEventListener("appinstalled",()=>{
  installPrompt=null;
  installButton.hidden=true;
});

installButton.addEventListener("click",async()=>{
  if(installPrompt){
    installPrompt.prompt();
    const {outcome}=await installPrompt.userChoice;
    if(outcome==="accepted")installButton.hidden=true;
    installPrompt=null;
    return;
  }

  if(isAppleMobile()){
    installHelpText.textContent="Di Safari, ketuk tombol Bagikan, lalu pilih ‘Tambahkan ke Layar Utama’.";
  }else if(!window.isSecureContext||!("serviceWorker" in navigator)){
    installHelpText.textContent="Agar bisa dipasang, buka aplikasi melalui HTTPS atau localhost di browser yang mendukung aplikasi web. Halaman file lokal tidak dapat dipasang.";
  }else{
    installHelpText.textContent="Buka menu browser, lalu pilih ‘Instal aplikasi’ atau ‘Tambahkan ke layar utama’.";
  }
  installHelp.showModal();
});

document.getElementById("install-help-close").addEventListener("click",()=>installHelp.close());

showInstallButton();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(error=>console.warn("Service worker gagal didaftarkan:",error)));
}
