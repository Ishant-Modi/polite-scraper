const fetchWithCache = require('./fetcher/fetchWithCache');
const parseCataloguePage = require('./parser/catalogueParser');
const parseBookPage = require('./parser/bookParser');
const normalizeRecord = require('./normalizer/normalizeRecord');
const validateRecord = require('./validator/validateRecord');
const writeOutput = require('./storage/writeOutput');
const settings = require('./config/settings');

async function discoverCataloguePages() {
  const bookMap = new Map();
  let discoveredCount = 0;
  let pageUrl = `${settings.BASE_URL}/catalogue/page-1.html`;
  let pageCount = 0;

  while (pageUrl && pageCount < 3) {
    pageCount++;
    const cacheFilename = `catalogue-page-${pageCount}.html`;
    const html = await fetchWithCache(pageUrl, cacheFilename);

    const { bookLinks, nextUrl } = parseCataloguePage(html, pageUrl);
    discoveredCount += bookLinks.length;
    bookLinks.forEach((link) => {
      if (!bookMap.has(link)) {
        bookMap.set(link, pageUrl);
      }
    });

    pageUrl = pageCount < 3 ? nextUrl : null;
  }

  console.log(`catalogue_pages=${pageCount}`);
  console.log(`discovered=${discoveredCount}`);
  console.log(`unique_urls=${bookMap.size}`);

  return bookMap;
}

function slugFromUrl(url) {
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 2] || 'book';
}

async function extractBookRecords(bookMap) {
  const records = [];

  for (const [bookUrl, sourcePage] of bookMap) {
    const cacheFilename = `book-${slugFromUrl(bookUrl)}.html`;
    const html = await fetchWithCache(bookUrl, cacheFilename);
    records.push(parseBookPage(html, bookUrl, sourcePage));
  }

  console.log(`detail_pages=${records.length}`);

  return records;
}

async function main() {
  const bookMap = await discoverCataloguePages();
  const rawRecords = await extractBookRecords(bookMap);

  const validRecordsMap = new Map();
  const invalidRecords = [];

  for (const raw of rawRecords) {
    const normalized = normalizeRecord(raw);
    const { valid, data, reason } = validateRecord(normalized);

    if (valid) {
      validRecordsMap.set(data.product_url, data);
    } else {
      invalidRecords.push({ ...normalized, reason });
    }
  }

  const validRecords = [...validRecordsMap.values()];
  writeOutput(validRecords, invalidRecords);

  console.log(`valid_records=${validRecords.length}`);
  console.log(`invalid_records=${invalidRecords.length}`);
}

main();