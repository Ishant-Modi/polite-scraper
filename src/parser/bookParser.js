const cheerio = require('cheerio');

function parseBookPage(html, url, sourcePage) {
  const $ = cheerio.load(html);

  const title = $('.product_main h1').text().trim();
  const priceText = $('.product_main .price_color').first().text().trim();
  const availabilityText = $('.product_main .availability').text().replace(/\s+/g, ' ').trim();

  const ratingClass = $('.product_main p.star-rating').attr('class') || '';
  const ratingText = ratingClass.replace('star-rating', '').trim() || null;

  const descriptionEl = $('#product_description').next('p');
  const description = descriptionEl.length ? descriptionEl.text().trim() : null;

  return {
    title,
    product_url: url,
    price_text: priceText,
    availability_text: availabilityText,
    rating_text: ratingText,
    description,
    source_page: sourcePage,
    fetched_at: new Date().toISOString(),
  };
}

module.exports = parseBookPage;