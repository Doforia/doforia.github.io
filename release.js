/* Keep public Demo download buttons aligned with GitHub Releases.
   The HTML contains a verified working fallback for offline/rate-limited visitors. */
(async () => {
  const endpoint = "https://api.github.com/repos/gotadot/doforia-demo-downloads/releases/latest";
  const root = 'https://github.com/gotadot/doforia-demo-downloads/releases/download/';
  const versions = [...document.querySelectorAll('[data-demo-version]')];
  const buttons = [...document.querySelectorAll('[data-demo-download]')];
  if (!versions.length || !buttons.length) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(endpoint, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } });
    if (!response.ok) return;
    const release = await response.json();
    const tag = /^v(\d+\.\d+\.\d+)$/.exec(release.tag_name || '');
    if (!tag || release.draft || release.prerelease || !Array.isArray(release.assets)) return;
    const version = tag[1];
    const fallback = versions[0].textContent.trim().split('.').map(Number);
    const next = version.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if (next[i] < fallback[i]) return;
      if (next[i] > fallback[i]) break;
    }
    const name = 'Doforia-Plus-Demo-' + version + '-Windows-x64-Setup.exe';
    const url = root + tag[0] + '/' + name;
    if (!release.assets.some(asset => asset.name === name && asset.browser_download_url === url && asset.state === 'uploaded' && asset.size > 0)) return;
    buttons.forEach(button => { button.href = url; });
    versions.forEach(label => { label.textContent = version; });
  } catch (_) {
    // Leave the last verified installer and its matching version intact.
  } finally {
    clearTimeout(timeout);
  }
})();
