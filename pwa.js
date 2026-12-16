if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./service-worker.js').catch(error => {
        console.warn('Offline app setup failed.', error);
    });
}

const installApp = document.getElementById('install-app');
let installPrompt;

window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installPrompt = event;
    installApp.hidden = false;
});

installApp.onclick = async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    installApp.hidden = true;
    await prompt.prompt();
};

window.addEventListener('appinstalled', () => {
    installApp.hidden = true;
    installPrompt = null;
});
