const fetchWithCache = require('./fetcher/fetchWithCache');
const settings = require('./config/settings');

async function main() {
  const url = `${settings.BASE_URL}/catalogue/page-1.html`;
  await fetchWithCache(url, 'catalogue-page-1.html');
}

main();