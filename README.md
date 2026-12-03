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

## How it's built

React 19, Vite 8, Context API for state, SCSS with a few Tailwind utilities, Vitest.

```
src/
  lib/          pure logic, no React: deck rules, banlist, ydk/ydke, sorting,
                probability, prices, storage, deck image, deal timing (all tested)
  contexts/     deck (reducer), format, preferences, selected card, search
  hooks/        deck library, autosave, loading decks, file import, roving focus
  components/   UI; ui/ holds the shared menu, modal, confirm dialog and toasts
  i18n/         English and Portuguese text
```

The rules live in `lib/` as plain functions so they can be tested without a browser:
`checkAddInFormat(deck, card, zone, format)` answers "can this card go here?" with a reason,
and the same function drives clicks, drops, keyboard actions and the drag preview.

## Decisions

- **The deck never scrolls.** The middle column takes its width from the window height
  (a CSS size container and `cqh` units), so 4 rows of 10 cards plus the Extra and Side rows
  always fit. Past 40 cards the grid becomes 12 × 5. The side panels are capped and the three
  columns center on wide screens.
- **Rules are refused, not just reported.** Adding a Forbidden card or one copy too many is
  blocked at the moment of the action, with a toast saying why, instead of letting the deck
  go invalid and listing it later. Problems that can still happen (a short Main Deck, a format
  change) are listed as a numbered list.
- **Share links need no server.** The deck goes in the URL hash in the ydke format used by
  EDOPro and YGO Omega, so links work on a static host and never reach a server log.
- **Prices in BRL were left out.** Brazilian stores (Liga Yu-Gi-Oh, MYP Cards) have no public
  API and block automated access; converting US prices would show numbers no store charges.
- **Color only where it means something.** Black, white and hairlines; card frame colors appear
  only in counts and the deck bar, red and yellow only in banlist marks.
- **Browser dialogs replaced.** `window.confirm` was replaced by an app dialog whose focus starts
  on Cancel, so Enter never deletes anything.

## When things fail

| Failure | What happens |
|---|---|
| The card API is down or slow | Search says it couldn't reach the database; offline, the last answers come from the cache. |
| A shared or saved deck has cards the API no longer returns | The deck loads without them and a warning says how many were missing. |
| The app is opened from a share link while another deck was being edited | That deck is first saved to My Decks as "(autosaved)"; in an open tab, the app asks before replacing it. |
| An invalid `.ydk` file | An error toast; the current deck is untouched. |
| Image cache over the storage quota | Card images are opaque responses that count as large; the cache is capped at 250 and purged on quota errors. |

## Known limits

- **Phones:** the three-column layout needs a desktop or tablet width. A phone layout (tabs for
  deck, search and card) is the next step.
- **Search results** are paged, not virtualized; very long scrolls keep every loaded card in the DOM.
- **Share previews:** links don't show a deck image when pasted in chat apps; that needs a server
  to render Open Graph images.

## Run it

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # 91 tests
npm run build    # production build in dist/
```

Pushes to `main` run the tests and deploy to GitHub Pages (`.github/workflows/deploy.yml`).
