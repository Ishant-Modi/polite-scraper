# Polite Scraper — Books to Scrape

A small, polite scraping pipeline that downloads the first three catalogue pages of
[Books to Scrape](https://books.toscrape.com), visits all 60 book pages, turns messy HTML into
clean, validated JSON records, survives a broken page without crashing, and ends every run with
an honest report. Built for the **FlyRank Backend Track internship — Week 5, Assignment A9
(The polite scraper)**.

## Target classification

- **Site:** books.toscrape.com ("Books to Scrape") — a public practice sandbox. The site's own
  homepage states: "We love being scraped! ... This is a demo website for web scraping purposes."
- **Scope:** the first 3 catalogue pages only (`/catalogue/page-1.html` through `page-3.html`),
  and the ~60 individual book pages linked from them.
- **Data collected:** title, product URL, price, availability, star rating, description,
  source page, and fetch timestamp — all publicly displayed product listing text, no personal
  or account data.
- **robots.txt result:** requesting `https://books.toscrape.com/robots.txt` returns a 404 —
  no robots file found. A missing file is not permission by itself, but combined with the site's
  explicit invitation to be scraped, this target is appropriate for this assignment.

I will not reuse this code on another site without checking its rules and terms first.

## Stack

- Node.js 20+ (built-in `fetch`)
- Cheerio — HTML parsing
- Zod — schema validation

## Architecture

The pipeline is organized so each folder matches one stage of the assignment — fetch, extract,
normalize, validate, store, report — each a self-contained layer:

```
src/
  config/settings.js         # user-agent, timeout, delay, target URLs, file paths
  fetcher/
    fetchWithCache.js          # polite fetch: user-agent, timeout, retry rules, cache
    stats.js                    # shared counters: pages fetched, cache hits
  parser/
    catalogueParser.js           # extracts book links + "next" link from a catalogue page
    bookParser.js                 # extracts the 8 raw fields from a book detail page
  normalizer/normalizeRecord.js   # price_text → price_gbp, keeps both
  validator/
    bookSchema.js                  # Zod schema for a finished record
    validateRecord.js               # validates a record, returns pass/fail + reason
  storage/writeOutput.js            # writes books.json, errors.json, run-report.json
  index.js                          # orchestrates the full pipeline
```

## Install & run

```cmd
git clone https://github.com/Ishant-Modi/polite-scraper
cd polite-scraper
npm install
node src/index.js
```

This produces:
- `output/books.json` — 60 validated, unique records
- `output/errors.json` — any records that failed validation, with a reason
- `output/run-report.json` — counts and timing for the run

Re-running the same command reads from `cache/` instead of re-fetching, and produces the same
60 records (no duplicates).

## Record schema

Each record in `output/books.json`:

| Field | Type | Notes |
|---|---|---|
| `title` | string | |
| `product_url` | string (URL) | canonical identity — used to dedupe |
| `price_text` | string | raw text, e.g. `"£51.77"` |
| `price_gbp` | number | parsed from `price_text` |
| `availability_text` | string | e.g. `"In stock (22 available)"` |
| `rating_text` | string \| null | e.g. `"Three"` |
| `description` | string \| null | `null` when the book has no description |
| `source_page` | string (URL) | which catalogue page this book was discovered on |
| `fetched_at` | string (ISO timestamp) | when the detail page was fetched |

## Politeness rules

- Every real request sends an identifying user-agent (`FlyRankInternshipA9/1.0 (+repo link)`).
- Every request has an 8-second timeout — nothing waits forever.
- Successful, non-cached fetches are followed by a 500ms delay before the next request. Cached
  pages are read from disk instantly, with no delay, since they never leave the machine.
- A network error, timeout, or 5xx response is retried once after a 1-second wait. A 404 or 403
  is never retried — the page doesn't exist, or the site said no.
- Every fetched page is cached to disk (`cache/`) and reused on subsequent runs during
  development, so the live site is only actually hit once per page.

## Sample run report

```json
{
  "start_time": "2026-08-19T19:22:02.508Z",
  "duration_ms": 336,
  "pages_fetched": 0,
  "cache_hits": 63,
  "valid_records": 60,
  "invalid_records": 0,
  "failed_pages": 0,
  "failed_page_details": []
}
```

(This run was fully served from cache — 3 catalogue pages + 60 book pages = 63 cache hits.)

The assignment needed no browser: the book data (title, price, availability, description) is
already present in the raw HTML the server returns, so Cheerio can parse it directly — spinning
up a browser like Playwright here would only add cost, with no extra data to gain.

## Ethics note

I only scrape sites that explicitly welcome it, like this sandbox — where a real API exists, I'd
use that instead of scraping. I never bypass logins, paywalls, or explicit blocks, and I only
collect the specific fields a task actually needs, not everything a page happens to expose.

## Known limitation

This scraper assumes the fixed HTML structure and CSS class names observed on Books to Scrape at
the time of writing (e.g. `.product_main`, `.price_color`, `#product_description`). A site
redesign, or a target that renders its content with JavaScript instead of static HTML, would
break these selectors and require reworking the parser layer.

## Not implemented

Stretch goals and the optional AI-rematch bonus stage were not attempted for this assignment.