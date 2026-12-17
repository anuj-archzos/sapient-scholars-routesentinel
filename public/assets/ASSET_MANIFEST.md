# ASSET_MANIFEST — Quillmont Paper Co. (RouteSentinel office theme)

Generated 17 December 2026. **78 files**, all SVG except one CSS file, **264 KB** in total.

## Licence and attribution (applies to every file below)

| Field | Value |
|---|---|
| Creator | Original artwork created for the RouteSentinel project with Claude (Anthropic), 17 Dec 2026 |
| Source URL | None. Drawn from scratch in code (Python → SVG), no third-party images, fonts or tracing |
| Licence | Project-owned original work. Use, modify and redistribute freely within RouteSentinel |
| Attribution required | None |
| Third-party brands | None. "Quillmont Paper Co." is an invented company. No Dunder Mifflin / NBC / *The Office* names, logos, characters, screenshots or promotional images are used |

**Fonts.** The SVGs don't embed any fonts. Wordmarks use the stacks `Georgia, 'Times New Roman', serif` and `Helvetica, Arial, sans-serif`. Key wordmarks set `textLength` so they keep their width in any browser.

**Fictional data.** The tracking ID `RS-2026-00417`, the unit numbers `RS-03/05/07`, the "12 days" counter and the role avatars are all invented demo content. The avatars are faceless and stand for job roles, not real people or TV characters.

## Usage notes

- **Status colours.** The map markers (`truck-map-marker`, `van-map-marker`, `pin-*`) and the icons use `currentColor`. Inline them, or use them as CSS `mask-image`, then set `color: var(--qp-status-delayed)` and so on. Vehicle markers point **north**, so rotate them by the vehicle's heading.
- **Icons.** 24 px, 1.75 stroke. Either import one file or use the sprite: `<svg><use href="/assets/icons/sprite.svg#i-truck"/></svg>`.
- **Backgrounds** tile with `background-repeat: repeat`. `paper-texture.svg` is the page background, set via `--qp-bg-paper` in `branding/design-tokens.css`.
- **Scenes** are 1600×900 (16:9) and the hero is 1920×800. Use `object-fit: cover` and keep the important content in the centre two-thirds. In Next.js, serve them with `<Image src=… unoptimized>` or a plain `<img>`, because next/image doesn't rasterise SVG.
- **Optimisation.** Everything except the icon sprite went through svgo (multipass), keeping IDs, `role` and ARIA attributes. The sprite isn't minified because svgo removes hidden `<symbol>` content.

## File inventory

### `office/reception/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `reception/reception-front-desk.svg` | Reception area with brand wall and curved front counter | 1600×900 | 11.7 KB | Office Home hero / Reception card |

### `office/bullpen/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `bullpen/bullpen-open-plan-desks.svg` | Open-plan bullpen with desks, cubicle panels, bulletin and sales boards | 1600×900 | 34.6 KB | Employee Workspace header |
| `bullpen/avatars/regional-manager.svg` | Fictional role avatar: Regional Manager | 160×160 | 0.8 KB | Employee directory cards |
| `bullpen/avatars/assistant-manager.svg` | Fictional role avatar: Assistant Regional Manager | 160×160 | 0.8 KB | Employee directory cards |
| `bullpen/avatars/receptionist.svg` | Fictional role avatar: Reception | 160×160 | 0.9 KB | Employee directory cards |
| `bullpen/avatars/sales-rep.svg` | Fictional role avatar: Sales | 160×160 | 0.7 KB | Employee directory cards |
| `bullpen/avatars/warehouse-manager.svg` | Fictional role avatar: Warehouse Manager | 160×160 | 0.8 KB | Employee directory cards |
| `bullpen/avatars/logistics-coordinator.svg` | Fictional role avatar: Logistics Coordinator | 160×160 | 0.9 KB | Employee directory cards |
| `bullpen/notice-board.svg` | Cork notice board with pinned notices | 420×280 | 10.0 KB | Office Home 'notices' widget |

### `office/manager-office/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `manager-office/regional-manager-office.svg` | Regional manager's office with executive desk and team award | 1600×900 | 17.6 KB | Manager / Daily Operations Report header |

### `office/conference-room/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `conference-room/conference-room-whiteboard.svg` | Conference room with whiteboard route sketch and on-time chart | 1600×900 | 13.3 KB | Conference Room analytics header |

### `office/warehouse/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `warehouse/warehouse-paper-racks.svg` | Warehouse with pallet racks, reams, forklift and dock door | 1600×900 | 55.3 KB | Warehouse inventory header |

### `logistics/trucks/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `trucks/box-truck-side.svg` | Branded box truck, side view (facing right) | 560×340 | 3.0 KB | Vehicle detail panel, dispatch cards |
| `trucks/box-truck-rear-open.svg` | Box truck rear with roll-up door open, loaded | 340×360 | 7.3 KB | Shipment 'loading' state |
| `trucks/box-truck-rear-closed.svg` | Box truck rear with roll-up door closed | 340×360 | 1.9 KB | Shipment 'in transit' state |
| `trucks/delivery-van-side.svg` | Branded delivery van, side view (facing right) | 460×270 | 2.3 KB | Vehicle detail panel for vans |
| `trucks/truck-map-marker.svg` | Top-down truck marker for the live map (currentColor, points north) | 64×64 | 0.7 KB | Map vehicle markers |
| `trucks/van-map-marker.svg` | Top-down van marker for the live map (currentColor, points north) | 64×64 | 0.6 KB | Map vehicle markers |

### `logistics/paper-boxes/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `paper-boxes/carton-closed.svg` | Single taped kraft carton with label | 200×160 | 0.9 KB | Order line items, empty states |
| `paper-boxes/carton-pallet-stack.svg` | Pallet stacked with cartons | 320×260 | 4.3 KB | Warehouse 'boxes awaiting dispatch' |
| `paper-boxes/paper-ream.svg` | Three stacked wrapped reams of paper | 240×160 | 1.5 KB | Inventory SKU rows |
| `paper-boxes/ream-shelf-stack.svg` | Pallet of paper reams (assorted stock colours) | 240×260 | 4.7 KB | Inventory hero / low-stock cards |

### `logistics/packaging/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `packaging/pallet-shrink-wrapped.svg` | Shrink-wrapped pallet ready to ship | 320×260 | 4.5 KB | Orders ready for delivery |
| `packaging/shipping-label.svg` | Fictional shipping label (decorative barcode, sample tracking ID) | 400×260 | 6.8 KB | Shipment detail header |
| `packaging/packing-tape.svg` | Packing tape roll | 130×130 | 0.5 KB | Shipment preparation step |
| `packaging/stamp-fragile.svg` | Rubber-stamp status badge: FRAGILE | 240×100 | 0.6 KB | Shipment status overlays |
| `packaging/stamp-priority.svg` | Rubber-stamp status badge: PRIORITY | 240×100 | 0.6 KB | Shipment status overlays |
| `packaging/stamp-delivered.svg` | Rubber-stamp status badge: DELIVERED | 240×100 | 0.6 KB | Shipment status overlays |
| `packaging/stamp-delayed.svg` | Rubber-stamp status badge: DELAYED | 240×100 | 0.6 KB | Shipment status overlays |

### `logistics/delivery/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `delivery/loading-dock-dispatch.svg` | Loading dock with trucks backed in and pallets awaiting dispatch | 1600×900 | 18.0 KB | Scranton Operations / Dispatch header |
| `delivery/pin-origin.svg` | Map pin: warehouse / origin (currentColor) | 48×48 | 0.5 KB | Map markers |
| `delivery/pin-destination.svg` | Map pin: customer destination (currentColor) | 48×48 | 0.4 KB | Map markers |
| `delivery/pin-stop.svg` | Map pin: intermediate stop (currentColor) | 48×48 | 0.4 KB | Map markers |
| `delivery/pin-incident.svg` | Map pin: incident / delay (currentColor) | 48×48 | 0.4 KB | Map markers |
| `delivery/proof-of-delivery-clipboard.svg` | Proof-of-delivery clipboard with checklist and signature | 200×230 | 2.1 KB | Delivered state, tracking history |

### `backgrounds/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `branch-exterior-hero.svg` | Wide hero banner of the Scranton branch exterior | 1920×800 | 11.0 KB | Office Home top hero |
| `paper-texture.svg` | Tileable warm paper grain | 400×400 | 0.6 KB | body / page background (background-repeat) |
| `wood-grain.svg` | Tileable wood grain | 400×400 | 4.5 KB | Desk-surface cards, header strips |
| `cork-board.svg` | Tileable cork texture | 300×300 | 0.6 KB | Notice board component |
| `graph-paper.svg` | Tileable green graph paper | 200×200 | 0.9 KB | Conference Room analytics panels |
| `carpet-tile.svg` | Tileable office carpet tile | 120×120 | 16.0 KB | Footer / floor strip |
| `drop-ceiling.svg` | Tileable drop-ceiling strip with light panel | 320×160 | 0.6 KB | Top nav decoration |

### `icons/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `reception.svg` | Icon: reception (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `bullpen.svg` | Icon: bullpen (24px stroke, currentColor) | 24×24 | 0.4 KB | Navigation, cards, status chips |
| `manager-office.svg` | Icon: manager office (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `conference-room.svg` | Icon: conference room (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `warehouse.svg` | Icon: warehouse (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `dispatch.svg` | Icon: dispatch (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `truck.svg` | Icon: truck (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `van.svg` | Icon: van (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `box.svg` | Icon: box (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `paper-ream.svg` | Icon: paper ream (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `pallet.svg` | Icon: pallet (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `clipboard.svg` | Icon: clipboard (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `employee.svg` | Icon: employee (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `directory.svg` | Icon: directory (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `alert.svg` | Icon: alert (24px stroke, currentColor) | 24×24 | 0.2 KB | Navigation, cards, status chips |
| `map-pin.svg` | Icon: map pin (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `route.svg` | Icon: route (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `stapler.svg` | Icon: stapler (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `mug.svg` | Icon: mug (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `sticky-note.svg` | Icon: sticky note (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `calendar.svg` | Icon: calendar (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `chart.svg` | Icon: chart (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `phone.svg` | Icon: phone (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `desk-bell.svg` | Icon: desk bell (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `inventory.svg` | Icon: inventory (24px stroke, currentColor) | 24×24 | 0.4 KB | Navigation, cards, status chips |
| `delay.svg` | Icon: delay (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `delivered.svg` | Icon: delivered (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `decision.svg` | Icon: decision (24px stroke, currentColor) | 24×24 | 0.3 KB | Navigation, cards, status chips |
| `sprite.svg` | All icons as one sprite (<use href="/assets/icons/sprite.svg#i-truck"/>) | 24×24 | 4.7 KB | Reusable <Icon> component |

### `branding/`

| File | Description | Size (viewBox) | Weight | Where it's used |
|---|---|---|---|---|
| `quillmont-mark.svg` | Logo mark (square, full colour) | 64×64 | 0.7 KB | Nav bar, loading states |
| `quillmont-mark-mono.svg` | Logo mark, single colour (currentColor) | 64×64 | 0.6 KB | Footer, dark surfaces |
| `favicon.svg` | Favicon (SVG) | 64×64 | 0.6 KB | app/icon.svg or <link rel=icon> |
| `quillmont-logo-horizontal.svg` | Horizontal logo lockup (light backgrounds) | 330×80 | 1.0 KB | Header, Office Home |
| `quillmont-logo-horizontal-dark.svg` | Horizontal logo lockup (dark/green backgrounds) | 330×80 | 1.1 KB | Sidebar, footer |
| `worlds-best-team-badge.svg` | 'World's Best Paper Logistics Team' badge | 200×200 | 1.1 KB | Office Home team summary |
| `design-tokens.css` | CSS custom properties for the palette, status colours and type | — | 1.0 KB | globals.css import |

## Optional: licensed photographs to download yourself

This build environment blocks Unsplash, Pexels and Wikimedia, so none of the files above are photographs. If you'd like real office photography as well, or instead, the pages below were checked on 17 Dec 2026. Each one shows a free licence that allows commercial use. **Open each page and confirm the licence before you download.** Save the file into the matching folder with a descriptive name, then add a row to the inventory above.

| Use for | Page | Creator | Licence (per page) |
|---|---|---|---|
| Reception | https://unsplash.com/photos/modern-hallway-with-sunlight-potted-plants-and-a-long-counter-5h0ZlhGzBB0 | Hyewon Hwang | Unsplash License |
| Conference room | https://unsplash.com/photos/oval-brown-wooden-conference-table-and-chairs-inside-conference-room-GWe0dlVD9e0 | Benjamin Child | Unsplash License |
| Conference room / boardroom | https://unsplash.com/photos/photo-of-dining-table-and-chairs-inside-room-eHD8Y1Znfpk | see page (Sunday Digital, Munich) | Unsplash License |
| Warehouse | https://unsplash.com/photos/a-large-warehouse-filled-with-lots-of-boxes--aCrA9FmT8Y | Alberto Rodríguez | Unsplash License |
| Warehouse | https://pexels.com/photo/4483610 | see page | Pexels License |
| Delivery trucks | https://unsplash.com/photos/a-line-of-delivery-trucks-parked-on-the-side-of-the-road-qKiFB78AHQ4 | Danny Greenberg | Unsplash License |
| Delivery / unloading | https://unsplash.com/photos/man-unloading-yellow-crates-from-a-van-on-a-street-kSeB-cD-Fk8 | Zhen Yao | Unsplash License (confirm on page) |
| Truck illustration | https://unsplash.com/illustrations/orange-truck-with-open-cargo-bay-and-boxes-FkKc5tOjk04 | Public domain vectors | Public Domain & Unsplash License |

Rules for photos:
- **Avoid anything marked "Unsplash+"** (many Getty Images results). It needs a paid licence.
- Check every photo for third-party logos, readable signage, licence plates and recognisable faces. Crop or reject if you find any.
- Neither licence requires attribution, but credit the creator in this file anyway (e.g. "Photo by Benjamin Child on Unsplash").
- Before committing, export at a 1600 px long edge as WebP at quality 75–80 (`cwebp -q 78 -resize 1600 0 in.jpg -o out.webp`).

## Known limitations

- There are no photographs (see above). The art is a flat-vector illustration style.
- Signage text uses system fonts, so it looks slightly different on each OS. `textLength` keeps the wordmarks the same width.
- The scenes contain no people, on purpose, so the rooms read like an office before opening time. Only the six role avatars show figures.
- `paper-texture`, `wood-grain` and `cork-board` use SVG `feTurbulence`. They render well in all modern browsers, but some non-browser tools (rsvg, older design apps) flatten them.
