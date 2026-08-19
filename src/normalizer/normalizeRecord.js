function priceTextToNumber(priceText) {
  if (!priceText) return null;
  const cleaned = priceText.replace(/[^\d.]/g, '');
  const value = parseFloat(cleaned);
  return Number.isNaN(value) ? null : value;
}

function normalizeRecord(raw) {
  return {
    title: raw.title,
    product_url: raw.product_url,
    price_text: raw.price_text,
    price_gbp: priceTextToNumber(raw.price_text),
    availability_text: raw.availability_text,
    rating_text: raw.rating_text,
    description: raw.description,
    source_page: raw.source_page,
    fetched_at: raw.fetched_at,
  };
}

module.exports = normalizeRecord;