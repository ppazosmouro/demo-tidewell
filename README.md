# Tidewell — Variant-Aware Hydration Buy Box

> Fictional, clean-room Shopify demo. No client code, copy, assets, names,
> domains or commercial data are included. The visual system is original; only
> the interaction pattern is inspired by the reference storefront.

A hydration product page with a two-column layout: stacked, ratio-locked product
media on the left and a sticky buy box on the right. Colour variants are tied to
their own media, so choosing a finish updates the gallery as well as the price.

## Problem

Drinkware is sold in several finishes, but customers cannot tell which image
belongs to the selected colour. A long gallery plus a distant buy box makes
variant selection slower on mobile.

## Solution

The product section is themed for hydration and configured for variant-aware
media. Each variant can carry its own featured image, and the section reorders
the gallery when the option changes. Tabs, accordions and a quantity stepper keep
the buy box compact.

## Features

- Variant-aware media: each colour shows its own image.
- Sticky buy box on desktop with a configurable offset.
- Image swatches for colour options with a live label.
- Rating summary, sale price and regular price blocks.
- Quantity stepper wired to the add-to-cart form.
- Trust icons, hydration tabs and a specs accordion.
- Cart AJAX add-to-cart with a polite status message.
- Alternate product template included.

## Technologies

- Shopify Liquid and section schema
- Online Store 2.0 blocks and JSON templates (where applicable)
- CSS custom properties, Grid and Flexbox
- Vanilla JavaScript and Web Components
- Shopify Cart AJAX API (product and bundle demos)
- Shopify Admin GraphQL and REST APIs, signed webhooks (integration kit)
- Shopify CLI and Theme Check

## Repository contents

```text
demo-tidewell/
├─ .gitignore
├─ .theme-check.yml
├─ LICENSE
├─ assets/sticky-product-gallery.css
├─ assets/sticky-product-gallery.js
├─ docs/demo-data.md
├─ docs/implementation.md
├─ docs/screenshots/README.md
├─ locales/en.default.json
├─ sections/main-product-sticky.liquid
├─ templates/product.sticky-gallery.json
```

## Installation

1. Copy `sections/main-product-sticky.liquid` into your theme's `sections/` folder.
2. Copy `assets/` into your theme's `assets/` folder.
3. Copy `templates/product.sticky-gallery.json` into your theme's `templates/` folder.
4. In Shopify admin, open a product and set its theme template to **sticky-gallery**.
5. Alternatively, add the section to an existing product template and hide the theme's default product section so the buy box is not duplicated.

## Demo content

| Product | Price | Options | Setup note |
|---------|-------|---------|------------|
| 32oz Insulated Bottle | $42 | Sand / Ocean / Forest | One image per colour; 1:1 ratio. |
| 24oz Travel Bottle | $36 | Sand / Ocean | One image per colour. |
| Sport Cap | $12 | Black / White | Accessory; one image per colour. |
| Bottle Sling | $24 | Sand / Ocean | Accessory; one image per colour. |
| Straw Lid | $14 | Black / Clear | Accessory; one image per colour. |

- Create colour variants and assign a different product image to each one.
- Assign the `product.sticky-gallery` template to the demo products.
- Set the media ratio to 1:1 for a bottle-centric crop.
- Keep vendor visible so the brand name appears in the buy box.

See [`docs/demo-data.md`](./docs/demo-data.md) for the complete setup.

## Testing on a real development store

```bash
# 1. Authenticate the Shopify CLI
shopify auth login

# 2. Create or choose a development store, then pull a theme
shopify theme pull --store your-store.myshopify.com --path ./theme

# 3. Copy this repository's sections, assets, snippets, blocks and templates
#    into ./theme, then preview:
shopify theme dev --store your-store.myshopify.com --path ./theme

# 4. Validate the theme
shopify theme check --path ./theme
```

The repository itself is a module, not a complete theme, so `shopify theme dev`
must run against a theme checkout that contains a layout and templates.
`shopify theme check` can run in the repository directly.

## Live preview

[Open the product page preview on the development store](https://test-dev-fbkmpaiv.myshopify.com/products/32oz-insulated-bottle?preview_theme_id=146251382847) — the storefront is password-protected; request access to view the preview.

---

## Screenshots

Capture on the neutral development store. Do not show client names, domains,
accounts or customer data.

| State | What to show | Status |
|-------|--------------|--------|
| Product page, Sand | Default colour and gallery | pending |
| Product page, Ocean | Variant media switched | pending |
| Product page, Forest | Third colour and price | pending |
| Mobile product | Thumbnails and options | pending |

The full capture and privacy checklist is in
[`docs/screenshots/README.md`](./docs/screenshots/README.md).

## Team contributions

- Liquid and schema: _to complete_
- CSS and responsive implementation: _to complete_
- JavaScript and interaction: _to complete_
- Accessibility and QA: _to complete_
- Documentation and demo data: _to complete_

## Results

No client metrics are claimed. Measure this module on a neutral development
store and record the URL, date, device profile and commit:

- Variant selection completion rate.
- Add-to-cart rate by colour.
- LCP for the first gallery image.
- INP after switching variants.

## Accessibility notes

- Variant changes are reflected in the gallery, not only the price.
- Thumbnails are buttons with `aria-current`.
- Sticky is disabled on mobile to avoid trapping content.
- Status messages are announced politely.

## Confidentiality

- No client names, domains, logos, product photos, copy or commercial data.
- No client theme code or configuration.
- No customer, order or analytics data.
- All brands, products, prices and testimonials are fictional.

## License

MIT. See [`LICENSE`](./LICENSE).
