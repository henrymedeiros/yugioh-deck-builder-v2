# Yu-Gi-Oh! Deck Builder

Build, test and share Yu-Gi-Oh! decks in the browser. Search the full card
database, drag cards into the Main, Extra and Side Deck, check the deck against
the TCG, OCG or GOAT banlist, draw test hands, compute opening-hand odds and
share the result as a link, a card list or an image.

**Live demo:** https://henrymedeiros.github.io/yugioh-deck-builder-v2/

![The deck builder with the demo deck loaded](.github/screenshots/deck.webp)

> Unofficial fan project, not affiliated with Konami. Yu-Gi-Oh! is a trademark
> of Konami. Card data and images come from the [YGOPRODeck API](https://ygoprodeck.com/api-guide/).

## What it does

| | |
|---|---|
| **Search** | By name or card text, with filters for type, attribute, level/rank/link, ATK/DEF (≥ = ≤), archetype, scale and "released in this format". Results load page by page as you scroll; the filters live in the URL, so a search can be bookmarked. |
| **Build** | Click to add, right-click for the Side Deck, or drag. Every action has a keyboard path (arrow keys move, Enter adds or removes, S swaps with the Side Deck, Alt+arrows reorder). |
| **Banlist** | TCG, OCG and GOAT lists. Forbidden cards and copies over the Limited/Semi-Limited count are refused as you add them, with the reason; the deck shows its problems as a numbered list. |
| **Deck at a glance** | A 0–60 bar with a tick at 40, split into monsters, spells and traps in their frame colors, plus counts and price per zone (TCGplayer, Cardmarket or CoolStuffInc). |
| **Tools** | Test hand (5 cards going first, 6 going second) and a probability calculator for opening hands (hypergeometric, several conditions at once). |
| **Save and share** | Decks are saved in the browser. Import and export `.ydk`; copy a share link (the deck is encoded in the URL hash, no server), a text list, or download the deck as a PNG. |
| **Offline** | Installable PWA. The app opens offline; card data and images are cached as they are used. |
| **Languages** | English and Portuguese, including card names and text when the API has a translation. |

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

## Highlights

- **Accessible by keyboard and screen reader:** drag and drop has a full keyboard path
  (roving focus across the card grids), every action is announced, dialogs trap focus, and
  Lighthouse scores accessibility at 100.
- **Rules as tested functions:** one function, `checkAddInFormat(deck, card, zone, format)`,
  decides whether a card can go somewhere and why. Clicks, drops, keys and the drag preview all
  use it, and it is covered by unit tests.
- **Layout that never scrolls:** the deck column sizes itself from the window height with CSS
  container units, so the full Main, Extra and Side Deck always fit on screen.
- **Works offline:** installable PWA with precached app files and runtime caches for card data
  (network first) and images (cache first, quota-safe).
- **No server needed to share:** share links carry the deck in the URL hash in the ydke format
  used by EDOPro and YGO Omega; deck images are drawn on a canvas in the browser.
- **Designed, not assembled:** a custom black-and-white interface with its own menus, dialogs,
  toasts, scrollbars and a card-dealing animation (respects reduced motion).

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # 91 tests
npm run build    # production build in dist/
```

Pushes to `main` run the tests and deploy to GitHub Pages (`.github/workflows/deploy.yml`).
