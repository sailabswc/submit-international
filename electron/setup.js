const $ = (id) => document.getElementById(id);

async function check() {
  $('status').textContent = 'Checking…';
  $('check').disabled = true;
  try {
    const status = await window.submitSetup.status();
    $('status').textContent = status.running
      ? `Ollama is running. ${status.modelReady ? 'Starter model is ready.' : 'Starter model is not downloaded yet.'}`
      : status.installed
        ? 'Ollama is installed but its local service is not responding. Start Ollama and check again.'
        : 'Ollama was not detected. You can install it now or continue without AI.';
    $('pull').disabled = !status.running || status.modelReady;
    if (status.modelReady) $('log').textContent = `Ready: ${status.model}`;
    return status;
  } catch (error) {
    $('status').textContent = `Could not check Ollama: ${error.message}`;
    return null;
  } finally {
    $('check').disabled = false;
  }
}

$('check').onclick = check;
$('install').onclick = async () => {
  try {
    await window.submitSetup.openInstaller();
    $('status').textContent = 'Official Ollama download page opened. Complete its installer, then select Check again.';
  } catch (error) {
    $('status').textContent = error.message;
  }
};
$('pull').onclick = async () => {
  $('pull').disabled = true;
  try {
    $('log').textContent = 'Starting model download…';
    const result = await window.submitSetup.pullModel();
    $('log').textContent += `\nDownload complete: ${result.model}`;
    await check();
  } catch (error) {
    $('log').textContent += `\n${error.message}`;
    $('pull').disabled = false;
  }
};
$('cancel').onclick = () => window.submitSetup.cancelPull();
$('launch').onclick = async () => {
  $('launch').disabled = true;
  $('launchStatus').textContent = 'Starting the local SubMIT service…';
  try {
    await window.submitSetup.launchApp();
    $('launchStatus').textContent = 'Service ready. Opening SubMIT…';
    window.location.href = 'http://127.0.0.1:5000/';
  } catch (error) {
    $('launchStatus').textContent = `Could not start SubMIT: ${error.message}`;
    $('launch').disabled = false;
  }
};

window.submitSetup.onPullProgress((text) => {
  $('log').textContent = (`${$('log').textContent}\n${text}`).slice(-10000);
  $('log').scrollTop = $('log').scrollHeight;
});
check();
