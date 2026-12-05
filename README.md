# OptOut Helper

A free, private checklist for taking your name, address and phone number off people-search and data broker sites.

Enter your name and state. OptOut Helper gives you a checklist of 15 people-search sites. Each one has the official opt-out link, a prefilled "find my listing" link, short steps, what the site asks for, how long it takes, and tips. It also writes a removal letter that cites your state's privacy law (where we could verify one) and tracks your progress.

It's a static page: plain HTML, CSS and JavaScript. There is no build step, no backend and no dependencies.

> Built with [Grok](https://grok.com) (via Grok Bot), by Chris Deeds ([SafeguardStudio](https://github.com/SafeguardStudio)).

## Why I built it

I went through this myself: removing a name, address and phone number from a dozen people-search sites. Every site has a different form, some need each listing URL submitted separately, some confirm by email or an automated phone call, and some rate-limit you or have gone offline. I wanted one place that lists the real opt-out pages, says what each one needs, and keeps track of what's done, so the next person doesn't have to dig it all up.

## Privacy promise

- **No backend.** Nothing you type is sent to a server. There isn't one.
- **No tracking.** No analytics, cookies, ads, web fonts or third-party scripts.
- **Enforced by the page itself.** `index.html` ships a Content Security Policy (`default-src 'none'`, `connect-src 'none'`, `form-action 'none'`) so the page can't make network requests even by mistake.
- **Local only.** Your name, state, checkmarks and letter details are saved in your browser's `localStorage` so progress survives a refresh. "Clear saved data" deletes them.
- **Links leave the page.** When you click a search or opt-out link you are on the broker's site (or Google, for the "via Google" links), and that site sees what you type there.

## Features

- Checklist of 15 sites with checkboxes (saved locally) and a progress bar.
- Per site: official opt-out URL, search link prefilled with your name/city/state (direct where the URL format is known, a Google `site:` search otherwise), steps, what it asks for, processing time, tips, and when and how the link was checked.
- Request letter generator: fills in your name, location, the listing URLs you paste and your state's law, with a copy button and a `mailto:` button.
- Extras: Do Not Call Registry, a separate email for confirmations, an `.ics` recheck reminder (generated in the browser, with no name in it), California DROP, and Google's removal tools.

### Sites covered

Spokeo, Whitepages, BeenVerified, TruePeopleSearch, FastPeopleSearch, Intelius (PeopleConnect suite), Instant Checkmate, TruthFinder, Radaris, MyLife, PeopleFinders, USPhoneBook, ThatsThem, Nuwber, SearchPeopleFree.

Left out: **ClustrMaps.** Its domain and opt-out page (`clustrmaps.com/bl/opt-out`) did not load when checked on Dec 5, 2026, and independent trackers reported the same in Oct-Nov 2026. It's listed in a "currently unreachable" note in the app instead.

Flagged as uncertain in the app: **Radaris** (reports conflict about whether its removal page still works after a 2026 New Jersey court order) and **Nuwber** (went offline in Oct 2026 and later appeared behind a Cloudflare block page).

### States with law citations in the letter

| State | Law | Citation |
| --- | --- | --- |
| Nevada | Nevada privacy law on sale of covered information | NRS 603A.345 (operators) and NRS 603A.346 (data brokers); 60-day response |
| California | CCPA and the Delete Act | Cal. Civ. Code §§ 1798.105, 1798.120; Delete Act, § 1798.99.80 et seq. (DROP: § 1798.99.86) |
| Virginia | VCDPA | Va. Code § 59.1-577 |
| Colorado | CPA | C.R.S. § 6-1-1306 |
| Connecticut | CTDPA | Conn. Gen. Stat. § 42-518 |
| Texas | TDPSA | Tex. Bus. & Com. Code § 541.051 |
| Oregon | OCPA | ORS 646A.574 |

Every other state gets a generic request with no citation. Many other states have privacy laws too, but I only cite ones I checked against the statute text or an official source (links are in `data.js`). Nevada's law only covers opting out of *sale*, and the letter says so rather than claiming a deletion right. Brokers often argue that public-record data is outside these laws, though many still honor opt-outs as a courtesy. This is not legal advice.

## How the links were verified

Checked Dec 5, 2026 with `curl` and a headless Chromium. Several brokers block automated visitors (HTTP 403 or a challenge page). For those, the app marks the link "Bot-protected: couldn't auto-check", and the steps come from public write-ups by people who opened the page in a normal browser (mainly [Data Broker Files](https://databrokerfiles.com), plus PeopleConnect's own terms, California's data broker registry and each broker's own pages where readable). Nothing was submitted to any broker. No 404s were found; the only site dropped was ClustrMaps, which is offline. Sites change often, so each broker's own page is the source of truth.

## Run it

No install needed.

```bash
git clone <this repo>
cd optout-helper
python3 -m http.server 8000   # or: npx serve
# open http://localhost:8000
```

You can also open `index.html` directly, but a local server is closer to how GitHub Pages serves it.

### Deploy on GitHub Pages

Push to a repo, then Settings, Pages, deploy from the `main` branch root.

## Project layout

```
index.html   page structure and the Content Security Policy
styles.css   light and dark themes, responsive layout
data.js      sites, states and verified law citations
app.js       checklist, progress, letter generator, reminder (no network calls)
```

To add a site, add an entry to `SITES` in `data.js` (opt-out URL, steps, what it asks for, time, tips, a search builder or `null`) and add its domain to `DOMAINS` in `app.js`.

## License

[MIT](LICENSE) © 2026 Christopher Deeds
