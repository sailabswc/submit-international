const $=id=>document.getElementById(id);let off;
async function check(){ $('status').textContent='Checking…';const s=await window.submitSetup.status();$('status').textContent=s.running?'Ollama is running. '+(s.modelReady?'Starter model is ready.':'Starter model is not downloaded yet.'):(s.installed?'Ollama is installed but its local service is not responding. Start Ollama and check again.':'Ollama was not detected. Install it to continue.');return s;}
$('check').onclick=check;
$('install').onclick=async()=>{await window.submitSetup.openInstaller();$('status').textContent='Official Ollama download page opened. Complete its installer, then select Check again.';};
$('pull').onclick=async()=>{try{$('log').textContent='Starting model download…';const r=await window.submitSetup.pullModel();$('log').textContent+='\nDownload complete: '+r.model;await check();}catch(e){$('log').textContent+='\n'+e.message;}};
$('cancel').onclick=()=>window.submitSetup.cancelPull();
off=window.submitSetup.onPullProgress(t=>{$('log').textContent=( $('log').textContent+'\n'+t).slice(-10000);$('log').scrollTop=$('log').scrollHeight;});
check();
