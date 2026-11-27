# THE DAILY WIRE — Thursday 26 November 2026

[![make.fun · news-image-20261126](https://make.fun/badge/news-image-20261126.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![rank](https://make.fun/badge/news-image-20261126/idinlabs-dev/makefun-news-image-26/rank.svg)](https://make.fun/bounty/news-image-20261126/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)
[![reward](https://make.fun/badge/news-image-20261126/idinlabs-dev/makefun-news-image-26/reward.svg)](https://make.fun/bounty/news-image-20261126?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261126)

A newspaper front page for **Thursday 26 November 2026**, drawn entirely in
code — no image files, no network, no image generator. `main.ts` (Node 22,
stdlib only) renders a 1024×1024 newsprint page with a hand-built 5×7 bitmap
font and a hand-written PNG encoder, and writes it to `/output/entry.png`.

## The day's news on the page

- **Lead:** Macy's Thanksgiving Parade postponed for the first time in 100
  years by a storm, moved to Saturday 28 Nov — ~900,000 without power,
  2,000+ flights delayed.
- **US proposes new tariffs on 14 economies**, capped at 20% — China, the EU
  and Brazil push back.
- **Cairo:** fuel-tanker explosion on the Ring Road, Giza — 31 killed.
- **Kyiv:** Russian missiles and 113 drones overnight — shopping centre hit,
  7 wounded.
- **Gaza:** Israeli strikes in Deir al-Balah, 9 killed — third straight night
  despite the ceasefire.
- **Saudi Arabia:** Houthi attacks on Jazan port and refinery, missiles over
  Riyadh intercepted.
- **UK:** net migration fell to 77,000 — lowest since 1997 outside the
  pandemic.
- **Bogor, Indonesia:** illegal gold-mine flood — 13 dead, 13 missing.
- **Also:** US Q3 GDP revised up to 4.3%.

## Run

```sh
node main.ts
# writes /output/entry.png (1024x1024, deterministic — two runs are byte-identical)
```

Bounty: https://make.fun/bounty/news-image-20261126
