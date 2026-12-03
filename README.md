# Yu-Gi-Oh! Deck Builder

Build, test and share Yu-Gi-Oh! decks in the browser. Search the full card
database, drag cards into the Main, Extra and Side Deck, check the deck against
the TCG, OCG or GOAT banlist, draw test hands, compute opening-hand odds and
share the result as a link, a card list or an image.

**Live demo:** https://henrymedeiros.github.io/yugioh-deck-builder-v2/

![The deck builder with the demo deck loaded](.github/screenshots/deck.webp)

> Unofficial fan project, not affiliated with Konami. Yu-Gi-Oh! is a trademark
> of Konami. Card data and images come from the [YGOPRODeck API](https://ygoprodeck.com/api-guide/).

## Features

- **Card search** by name or text, with filters (type, attribute, level, ATK/DEF, archetype, format) and a binder-style grid that shows banlist marks and copies already in your deck.
- **Legal decks:** TCG, OCG and GOAT banlists; illegal adds are refused with the reason, and the deck lists any remaining problems.
- **Main, Extra and Side Deck,** with a deck bar for the 40-card minimum and the monster/spell/trap balance.
- **Test hands** (going first or second) and **opening-hand odds** for your starters.
- **Deck prices** from TCGplayer, Cardmarket or CoolStuffInc.
- **Save and share:** saved decks, `.ydk` import/export (EDOPro, YGO Omega), share links, card lists and deck images.
- **Offline** once installed, in English or Portuguese.

<table>
  <tr>
    <td><img src=".github/screenshots/empty.webp" alt="Empty deck with slots and a start panel"></td>
    <td><img src=".github/screenshots/dealing.webp" alt="The demo deck being dealt into its slots"></td>
  </tr>
  <tr>
    <td>An empty deck shows its 40 slots and how to start.</td>
    <td>Loading a deck deals the cards into their slots (about 2.2 s for 44 cards).</td>
  </tr>
</table>

## Technical highlights

- **Accessible drag and drop:** works by mouse or keyboard, with live drop feedback and screen reader announcements (Lighthouse accessibility 100).
- **Rules as pure, tested functions** shared by clicks, drops and keys; deck state in a reducer.
- **Height-driven layout** with CSS container queries, so the whole deck fits without scrolling.
- **Server-free sharing:** decks encoded in the URL; deck images drawn on `<canvas>`.
- **Offline-first PWA** with precaching and runtime caches for card data and images.
- **Custom UI** (menus, dialogs, toasts, deal animation) and **CI/CD** with 91 tests on every push.

## Measured

Production build served locally, Lighthouse 12 in headless Edge, 3 December 2026.

| | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| Desktop | 99 | 100 | 100 | 100 | 0.7 s | 0.8 s | 0 ms | 0.001 |
| Mobile (simulated 4G, slow CPU) | 77 | 100 | 100 | 100 | 3.8 s | 4.2 s | 40 ms | 0 |

- Total transfer on first load: 590 KiB, most of it the JavaScript bundle (React 19 and the app).
- Search: 0.84–1.35 s from typing to the first results across 5 searches, of which 350 ms is the
  input debounce and the rest is the YGOPRODeck API.
- Two Lighthouse findings were fixed along the way: the Google Fonts stylesheet blocked the first
  paint (the font is now bundled, which also makes it work offline), and the faintest gray was
  4.4:1 on black (now 4.9:1).

## Built with

| | |
|---|---|
| **UI** | React 19, Context API with a reducer for the deck, custom hooks |
| **Build** | Vite 8, PWA with Workbox (vite-plugin-pwa) |
| **Styling** | SCSS, Tailwind CSS 4, CSS container queries, self-hosted variable font (Archivo) |
| **Data** | YGOPRODeck REST API (axios), localStorage for saved decks and a card cache |
| **Tests** | Vitest, 91 tests on the deck rules, banlist, file formats, probability and more |
| **CI/CD** | GitHub Actions: tests and build on every push, deploy to GitHub Pages from `main` |

```
src/
  lib/          pure logic, no React: deck rules, banlist, ydk/ydke, sorting,
                probability, prices, storage, deck image (all tested)
  contexts/     deck (reducer), format, preferences, selected card, search
  hooks/        deck library, autosave, loading decks, file import, roving focus
  components/   UI; ui/ holds the shared menu, modal, confirm dialog and toasts
  i18n/         English and Portuguese text
```

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # 91 tests
npm run build    # production build in dist/
```

Pushes to `main` run the tests and deploy to GitHub Pages (`.github/workflows/deploy.yml`).
