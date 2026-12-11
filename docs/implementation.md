# Sticky Product Gallery — Implementation Notes

## Integration options

### Self-contained product template

Add the section to a product template and let it render the whole product page.
This is the fastest way to demo the behavior.

### Inside an existing product section

Keep the theme's product form and reuse only the gallery grid and the sticky CSS.
In that case:

1. copy the `.spg__gallery`, `.spg__thumbs` and `.spg__media` markup;
2. keep `data-media-id` on each media item and `data-spg-thumb` on each thumbnail;
3. initialize `StickyProduct` only if the custom element is present;
4. reuse the theme's variant picker instead of the demo one.

The custom element is intentionally self-contained, so it can be removed without
affecting the rest of the theme.

## Variant → media mapping

Variant JSON does not include `featured_media` in all API versions, so the section
renders a small map:

```liquid
"{{ variant.id }}": {{ variant.featured_media.id | default: product.featured_media.id | json }}
```

The controller reads `this.variantMedia[variant.id]` and scrolls to that media item
on option change. If a merchant has not assigned variant media, the map falls back
to the product featured media, so the gallery does not jump unexpectedly.

## Variant resolution

The controller matches `variant.options` against the selected radio values by
position. It does not parse the variant title, which merchants can rename.

## Cart behavior

The form works without JavaScript:

```html
<form action="/cart/add" method="post">
  <input type="hidden" name="id" value="...">
  <input type="number" name="quantity" value="1">
  <button type="submit">Add to cart</button>
</form>
```

With JavaScript, submit is intercepted and sent with `Accept: application/json`.
On success:

- `/cart.js` is fetched;
- every `[data-cart-count]` element is updated;
- a `cart:updated` event is dispatched with `{ cart }`.

The cart drawer or mini-cart should listen for `cart:updated`:

```js
document.addEventListener('cart:updated', (event) => {
  renderCart(event.detail.cart);
});
```

## Performance

- The first media item is `loading="eager"`; the rest are lazy.
- `image_tag` generates `srcset` and `sizes`.
- Images reserve space with `aspect-ratio`, preventing CLS.
- The sticky column is CSS-only; there is no scroll listener.
- IntersectionObserver updates thumbnails instead of reading layout on scroll.

## Known limitations

- Videos are rendered by Shopify's `video_tag`; the gallery does not autoplay them.
- 3D models require Shopify's model viewer script in the theme.
- Sticky is disabled below 990px to avoid trapping content.
- The demo uses `Intl.NumberFormat`; if the store uses a custom money format with
  different separators, replace `formatMoney` with the theme's formatter.
- Quick view, bundles and subscriptions are out of scope.

## QA checklist

- [ ] Every variant combination resolves or shows "sold out".
- [ ] The URL updates with `?variant=`.
- [ ] The selected thumbnail follows the scroll position.
- [ ] Clicking a thumbnail scrolls to the image.
- [ ] Add to cart works with quantity > 1.
- [ ] Error state is visible for an invalid request.
- [ ] Mobile media snaps horizontally.
- [ ] Keyboard: radios, thumbnails and add button are reachable.
- [ ] `shopify theme check` passes.
