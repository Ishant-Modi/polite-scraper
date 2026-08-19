const fs = require('fs');
const path = require('path');
const settings = require('../config/settings');
const stats = require('./stats');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function doFetch(url) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), settings.TIMEOUT_MS);

  try {
    return await fetch(url, {
      headers: { 'User-Agent': settings.USER_AGENT },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

async function fetchWithCache(url, cacheFilename) {
  const cachePath = path.join(settings.CACHE_DIR, cacheFilename);

  if (fs.existsSync(cachePath)) {
    const html = fs.readFileSync(cachePath, 'utf-8');
    console.log(`CACHE HIT ${url} (${html.length} bytes)`);
    stats.cacheHits++;
    return html;
  }

  let response;
  try {
    response = await doFetch(url);
  } catch (err) {
    console.log(`RETRY (network/timeout) ${url}`);
    await delay(1000);
    response = await doFetch(url);
  }

  if (response.status === 404 || response.status === 403) {
    throw new Error(`status ${response.status} (not retrying)`);
  }

  if (response.status >= 500) {
    console.log(`RETRY (${response.status}) ${url}`);
    await delay(1000);
    response = await doFetch(url);
  }

  if (response.status !== 200) {
    throw new Error(`status ${response.status}`);
  }

  const html = await response.text();

  fs.mkdirSync(settings.CACHE_DIR, { recursive: true });
  fs.writeFileSync(cachePath, html, 'utf-8');

  console.log(`FETCH ${url} (${html.length} bytes)`);
  stats.pagesFetched++;

  await delay(settings.DELAY_MS);

  return html;
}

module.exports = fetchWithCache;