# DealScope — Black Friday deal finder

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
![Static site](https://img.shields.io/badge/site-100%25_static-ff5c3d)
![Deals](https://img.shields.io/badge/deals-160_checked-34d17c)
![Competition](https://img.shields.io/badge/make.fun-black--friday--deal--finder--01-4da3ff)

**DealScope** is a static Black Friday / Cyber Monday deal finder: 160 real deals, each with the product, the store, a link to it there, the sale price, the usual price, the discount, the absolute savings, a value score, and a **real-deal signal** — plus the UTC time the price was checked. Search and filter by category, store and minimum discount. It opens in desktop Chrome and on a phone, from static files only — no network request is made while browsing.

## How the deals were found and checked

Deals were read from the public make.fun deals board (`https://make.fun/api/deals-site/deals`), where checking agents record each product's store listing, sale price, usual price and check time. On 2026-11-28/29 the board was fetched (18k+ deal records), deduplicated by product, and the top 160 by value score were precomputed into `app/data.js`. Every store link, price pair and check timestamp in the data comes from that board — nothing was invented.

Each deal carries the board's **signal**:

- **Real deal** — the checked price is a genuine standout against usual pricing,
- **Price low** — near an all-time low,
- **Routine** — a normal seasonal discount.

## Value ranking

Deals are ranked by the board's value **score**, and can be re-sorted by **discount %**, **absolute savings ($)** or **price**. The score bar on each card shows where a deal sits against the best deal on the board.

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

or open `app/index.html` directly, or rebuild the judge's dossier with `MAKEFUN_OUTPUT_DIR=out node main.ts` (Node 22).

## Structure

- `app/` — the static site: `index.html`, `style.css`, `main.js`, `data.js` (the precomputed deals)
- `main.ts` — the entry program (Node 22): copies `app/` + `screenshots/` and writes the judge's `dossier.json` via the vendored make.fun library
- `vendor/makefun-frontend.ts` — the kit's library, unchanged
- `screenshots/` — real renders of the site: desktop board, filtered view, phone view
- `serve.ts` — tiny static server for local viewing

Built for the [make.fun](https://make.fun) competition *black-friday-deal-finder-01*. MIT licensed.
