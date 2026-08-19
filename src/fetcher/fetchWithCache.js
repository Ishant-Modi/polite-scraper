const fs = require('fs');
const path = require('path');
const settings = require('../config/settings');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithCache(url, cacheFilename) {
  const cachePath = path.join(settings.CACHE_DIR, cacheFilename);

  if (fs.existsSync(cachePath)) {
    const html = fs.readFileSync(cachePath, 'utf-8');
    console.log(`CACHE HIT ${url} (${html.length} bytes)`);
    return html;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), settings.TIMEOUT_MS);

  let response;
  try {
    response = await fetch(url, {
      headers: { 'User-Agent': settings.USER_AGENT },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (response.status !== 200) {
    throw new Error(`Fetch failed for ${url}: status ${response.status}`);
  }

  const html = await response.text();

  fs.mkdirSync(settings.CACHE_DIR, { recursive: true });
  fs.writeFileSync(cachePath, html, 'utf-8');

  console.log(`FETCH ${url} (${html.length} bytes)`);

  await delay(settings.DELAY_MS);

  return html;
}

module.exports = fetchWithCache;