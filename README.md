# Planner

A personal, mobile-first daily planner that runs in the browser and installs on an Android phone as an app (PWA).

**Version 0.1, local-only.** Everything you enter stays in the browser on that one device. There is no login, no sync and no server-side data. Use **Settings → Export backup** regularly.

## What it does

- **Home:** date, weather for your city, a daily horoscope (just for fun), a Today list (deadlines, tasks, renewals, bills) and cards for every section
- **Daily health:** steps, exercise, water, fruit and drinks, meals, sleep, bowel movement, a private "Unnatural" dropdown, and daily spending paid by cash, UPI (per bank) or credit card, with budgets
- **Daily log:** a typed or spoken diary, Add deadline, search, and a library of quotes, people, ideas, places, a clean diary and reading notes
- **Projects:** goal → milestones → tasks, with deadlines, progress bars and an archive
- **Money → Finance:** cash, banks (rough), stocks and mutual funds (quantity only), digital gold, FD, RD, credit cards with "Bill paid", mandates, and insurance with details kept locked
- **Money → Regular payments:** documents (dates only), mobile recharge, Wi-Fi, rent and hostel year grids, money in, fees, and events/trips with reimbursements
- **Weekly check-in:** 10 guided steps, including a "bring your own AI" round trip for the week's log (download a self-contained .txt file, give it to any AI, upload its reply)
- **Summary:** last week, month, year or custom dates, with charts and a PDF via the browser's print dialog
- **Settings:** nickname, city, sign, day/night theme, text size, targets, backup export/import, CSV export

## Privacy rules

- No real name, date of birth, phone numbers, ID numbers, card or account numbers, addresses, photos or audio are stored.
- Data never leaves the device, except when you download a file yourself. Weather requests send only the city name.
- Fonts and icons are bundled. No analytics or trackers.

## Host it (Render, free static site)

1. Push these files to a **private** GitHub repository.
2. On Render: **New → Static Site**, then connect the repository.
3. Settings:
   - **Build command:** leave empty
   - **Publish directory:** `.`
4. Open the `onrender.com` link on your phone in Chrome, then use **⋮ → Add to Home screen / Install app**.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app (built, self-contained) |
| `manifest.webmanifest`, `icons/` | Lets Android install it as an app |
| `sw.js` | Offline support (caches the app, not your data) |
| `src/` | Source code, split by section |
| `build.py`, `sw.template.js`, `package.json` | Rebuild `index.html` after editing `src/` |

## Rebuild after changes (optional)

```bash
npm install                     # fetches the Nunito font and Tabler icons
pip install fonttools brotli    # for icon subsetting
python3 build.py                # writes index.html and sw.js
```

## Roadmap

- v0.2: login, end-to-end encrypted sync (phone and desktop), live stock, fund and gold prices
- v0.3: standalone Android APK with on-device reminders (nightly entry 10 pm, weekly check-in)
