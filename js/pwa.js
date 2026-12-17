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

function canShowInstallButton(){
  return !isStandalone()&&(isAppleMobile()||(window.isSecureContext&&"serviceWorker" in navigator));
}

function updateInstallButton(){
  installButton.hidden=!canShowInstallButton();
}

function showInstallHelp(){
  if(isAppleMobile()){
    installHelpText.textContent="Di Safari, ketuk tombol Bagikan, lalu pilih ‘Tambahkan ke Layar Utama’.";
  }else{
    installHelpText.textContent="Buka menu browser, lalu pilih ‘Instal aplikasi’ atau ‘Tambahkan ke layar utama’.";
  }
  installHelp.showModal();
}

window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();
  installPrompt=event;
  updateInstallButton();
});

window.addEventListener("appinstalled",()=>{
  installPrompt=null;
  installButton.hidden=true;
});

installButton.addEventListener("click",async()=>{
  if(!installPrompt){
    showInstallHelp();
    return;
  }

  const prompt=installPrompt;
  installPrompt=null;
  updateInstallButton();

  try{
    await prompt.prompt();
    const {outcome}=await prompt.userChoice;
    if(outcome==="accepted")installButton.hidden=true;
  }catch(error){
    console.error("Prompt pemasangan aplikasi gagal:",error);
    showInstallHelp();
  }
});

document.getElementById("install-help-close").addEventListener("click",()=>installHelp.close());

updateInstallButton();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){
  window.addEventListener("load",()=>navigator.serviceWorker.register("./service-worker.js").catch(error=>console.warn("Service worker gagal didaftarkan:",error)));
}
