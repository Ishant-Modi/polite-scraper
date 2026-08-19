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