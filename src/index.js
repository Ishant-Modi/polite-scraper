const fetchWithCache = require('./fetcher/fetchWithCache');
const parseCataloguePage = require('./parser/catalogueParser');
const settings = require('./config/settings');

async function discoverCataloguePages() {
  const bookLinksSet = new Set();
  let discoveredCount = 0;
  let pageUrl = `${settings.BASE_URL}/catalogue/page-1.html`;
  let pageCount = 0;

  while (pageUrl && pageCount < 3) {
    pageCount++;
    const cacheFilename = `catalogue-page-${pageCount}.html`;
    const html = await fetchWithCache(pageUrl, cacheFilename);

    const { bookLinks, nextUrl } = parseCataloguePage(html, pageUrl);
    discoveredCount += bookLinks.length;
    bookLinks.forEach((link) => bookLinksSet.add(link));

    pageUrl = pageCount < 3 ? nextUrl : null;
  }

  console.log(`catalogue_pages=${pageCount}`);
  console.log(`discovered=${discoveredCount}`);
  console.log(`unique_urls=${bookLinksSet.size}`);

  return [...bookLinksSet];
}

async function main() {
  await discoverCataloguePages();
}

main();