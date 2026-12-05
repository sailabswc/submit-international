const $ = (id) => document.getElementById(id);
const panels = [...document.querySelectorAll('.step-panel')];
const stepItems = [...document.querySelectorAll('.stepper li')];
let currentStep = 0;
let ollamaStatus = null;
let backendReady = false;

function showStep(index) {
  currentStep = Math.max(0, Math.min(index, panels.length - 1));
  panels.forEach((panel, panelIndex) => {
    panel.hidden = panelIndex !== currentStep;
  });
  stepItems.forEach((item, itemIndex) => {
    if (itemIndex === currentStep) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
    item.classList.toggle('complete', itemIndex < currentStep);
  });
  $('back').disabled = currentStep === 0;
  $('next').hidden = currentStep === panels.length - 1;
  $('stepStatus').textContent = `Step ${currentStep + 1} of ${panels.length}`;
  if (currentStep === 2 && !ollamaStatus) checkOllama();
  (currentStep === panels.length - 1 ? $('launch') : $('next')).focus();
}

async function checkOllama() {
  $('status').textContent = 'Checking local Ollama service…';
  $('check').disabled = true;
  try {
    ollamaStatus = await window.submitSetup.status();
    $('status').textContent = ollamaStatus.running
      ? `Ollama is running. ${ollamaStatus.modelReady ? 'The starter model is ready.' : 'The starter model is not downloaded yet.'}`
      : ollamaStatus.installed
        ? 'Ollama is installed, but its local service is not responding. Start Ollama and check again.'
        : 'Ollama was not detected. You can install it or continue without AI.';
    $('pull').disabled = !ollamaStatus.running || ollamaStatus.modelReady;
    $('aiHelp').textContent = ollamaStatus.modelReady
      ? `Ready to use ${ollamaStatus.model}. AI responses can be inaccurate and should be checked.`
      : 'Ollama is optional. SubMIT can open without it.';
    if (ollamaStatus.modelReady) $('log').textContent = `Ready: ${ollamaStatus.model}`;
  } catch (error) {
    ollamaStatus = null;
    $('status').textContent = `Could not check Ollama: ${error.message}`;
  } finally {
    $('check').disabled = false;
  }
}

$('back').addEventListener('click', () => showStep(currentStep - 1));
$('next').addEventListener('click', () => showStep(currentStep + 1));

$('check').addEventListener('click', checkOllama);
$('install').addEventListener('click', async () => {
  try {
    await window.submitSetup.openInstaller();
    $('status').textContent = 'The official Ollama download page is open. Complete its installer, then select Check again.';
  } catch (error) {
    $('status').textContent = error.message;
  }
});

$('pull').addEventListener('click', async () => {
  $('pull').disabled = true;
  $('log').textContent = 'Starting the model download…';
  try {
    const result = await window.submitSetup.pullModel();
    $('log').textContent += `\nDownload complete: ${result.model}`;
    ollamaStatus = null;
    await checkOllama();
  } catch (error) {
    $('log').textContent += `\n${error.message}`;
    $('pull').disabled = false;
  }
});

$('cancel').addEventListener('click', async () => {
  try {
    await window.submitSetup.cancelPull();
    $('log').textContent += '\nDownload cancellation requested.';
  } catch (error) {
    $('log').textContent += `\n${error.message}`;
  }
});

$('launch').addEventListener('click', async () => {
  $('launch').disabled = true;
  $('launchStatus').textContent = 'Starting the local SubMIT service…';
  try {
    await window.submitSetup.launchApp();
    backendReady = true;
    $('launchStatus').textContent = 'The local service is ready.';
    $('readyPanel').hidden = false;
    $('launch').textContent = 'Service started';
    $('openApp').focus();
  } catch (error) {
    $('launchStatus').textContent = `Could not start SubMIT: ${error.message}`;
    $('launch').disabled = false;
  }
});

$('openApp').addEventListener('click', () => {
  if (backendReady) window.location.href = 'http://127.0.0.1:5100/';
});

window.submitSetup.onPullProgress((text) => {
  $('log').textContent = (`${$('log').textContent}\n${text}`).slice(-10000);
  $('log').scrollTop = $('log').scrollHeight;
});

showStep(0);
