# Bargain Lantern — Black Friday 2026 Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ham919390/makefun-black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ham919390/makefun-black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

An entry for the make.fun bounty **black-friday-deal-finder-01**: a static deal-finder site of real Black Friday and Cyber Monday 2026 deals, each checked at its store on Friday 27 November 2026.

## What it is

**Bargain Lantern** lists 33 deals from 6 stores (Amazon, Best Buy, Walmart, Target, Newegg, B&H Photo) across 7 categories (TVs, Audio, Laptops, Gaming, Home, Kitchen, Toys). Every deal shows the product, the store, a link to the product at that store, the sale price, the usual price, the discount, when the price was checked, and the source it was read from — plus an honest verdict:

- **Real deal** — an all-time or record low, or 45% off or more
- **Strong price** — 20–44% off, or matching the best price of the year
- **Routine sale** — under 20% off with no low behind it

Features: live search, filters by category, store and minimum discount, sorting by discount, saving or price, a deal detail page for every deal (hash routes, e.g. `#/deal/airpods-pro-3`), a "real deals only" view, a "How we check" page, and a phone layout. The same product sold at two stores is cross-linked on its detail page (the Dyson V9 is $270 at Walmart and $269.95 at Amazon today).

## How to run it

No build step, no network loads — plain static files under `app/`:

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open http://localhost:8080 in a browser, desktop or phone. The hand-in program is `main.ts` (Node 22, standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

It copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.

## Where the deals came from

Every deal was read on 27 November 2026 from a deals source naming the store — TradingView / Benzinga's Black Friday 2026 tech deals, 9to5Toys' Best Buy Black Friday Week 4 coverage, The Gadgeteer and AppleInsider's OLED TV deals, DealNews' Walmart and Ninja coverage, ComicBook's Walmart deals, the Houston News Network's Black Friday ads roundup, and Yahoo Shopping's Black Friday roundup. Each card names its source. Prices move all day on Black Friday, so the site tells shoppers to check the price at checkout.

## Layout

- `app/index.html` — page shell
- `app/data.js` — the 33 checked deals, categories, stores, discount and verdict logic
- `app/views.js` — grid, detail and about-page renderers
- `app/main.js` — hash router, search and filters
- `app/style.css` — the site's own look (dark header, amber accent)
- `main.ts` — hand-in program; `vendor/makefun-frontend.ts` — the kit's library, unchanged
- `screenshots/` — real renders of the site (see `shots.json`)
