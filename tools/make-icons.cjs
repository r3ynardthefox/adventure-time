// Usage: serve the repo root on :8765, then `node tools/make-icons.cjs`
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://127.0.0.1:8765/tools/make-icons.html');
  await p.waitForFunction(() => window.ready);
  for (const size of [180, 192, 512]) {
    const url = await p.evaluate((s) => window.render(s), size);
    fs.writeFileSync(path.join(__dirname, '..', 'icons', `icon-${size}.png`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close(); console.log('icons written');
})();
