const path = require('path');

module.exports = {
  BASE_URL: 'https://books.toscrape.com',
  USER_AGENT: 'FlyRankInternshipA9/1.0 (+https://github.com/YOUR_USERNAME/polite-scraper)',
  TIMEOUT_MS: 8000,
  DELAY_MS: 500,
  CACHE_DIR: path.join(__dirname, '..', '..', 'cache'),
  OUTPUT_DIR: path.join(__dirname, '..', '..', 'output'),
};