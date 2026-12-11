/**
 * <sticky-product> — product gallery + variant + AJAX cart controller.
 *
 * The custom element wraps the section markup. It progressively enhances the
 * native product form, so the form still posts to /cart/add without JavaScript.
 */
class StickyProduct extends HTMLElement {
  connectedCallback() {
    if (this.initialized) return;

    this.form = this.querySelector('[data-spg-form]');
    this.variantInput = this.querySelector('[data-spg-variant-id]');
    this.priceCurrent = this.querySelector('[data-spg-price-current]');
    this.priceCompare = this.querySelector('[data-spg-price-compare]');
    this.sku = this.querySelector('[data-spg-sku] span');
    this.addButton = this.querySelector('[data-spg-add]');
    this.addText = this.querySelector('[data-spg-add-text]');
    this.status = this.querySelector('[data-spg-status]');
    this.mediaContainer = this.querySelector('[data-spg-media]');
    this.mediaItems = Array.from(this.querySelectorAll('[data-media-id]'));
    this.thumbs = Array.from(this.querySelectorAll('[data-spg-thumb]'));
    this.options = Array.from(this.querySelectorAll('[data-spg-option]'));
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const variantsNode = this.querySelector('[data-spg-variants]');
    if (!variantsNode) return;

    try {
      this.variants = JSON.parse(variantsNode.textContent);
      const variantMediaNode = this.querySelector('[data-spg-variant-media]');
      this.variantMedia = variantMediaNode ? JSON.parse(variantMediaNode.textContent) : {};
    } catch (error) {
      console.error('[sticky-product] Invalid variant JSON', error);
      return;
    }

    this.moneyFormatter = new Intl.NumberFormat(document.documentElement.lang || 'en', {
      style: 'currency',
      currency: window.Shopify?.currency?.active || 'USD',
    });

    this.bindOptions();
    this.bindThumbs();
    this.bindForm();
    this.observeMedia();
    this.syncVariant({ scrollToMedia: false });

    this.initialized = true;
  }

  disconnectedCallback() {
    this.observer?.disconnect();
  }

  getSelectedOptions() {
    const selected = [];
    this.options.forEach((input) => {
      if (!input.checked) return;
      selected[Number(input.dataset.optionPosition) - 1] = input.value;
    });
    return selected;
  }

  getVariant() {
    if (this.options.length === 0) {
      const currentId = Number(this.variantInput?.value);
      return this.variants.find((variant) => variant.id === currentId) || this.variants[0];
    }

    const selected = this.getSelectedOptions();
    return this.variants.find(
      (variant) =>
        variant.options.length === selected.length &&
        variant.options.every((option, index) => option === selected[index])
    );
  }

  bindOptions() {
    this.options.forEach((input) => {
      input.addEventListener('change', () => this.syncVariant({ scrollToMedia: true }));
    });
  }

  bindThumbs() {
    this.thumbs.forEach((thumb) => {
      thumb.addEventListener('click', () => this.scrollToMedia(thumb.dataset.spgThumb));
    });
  }

  bindForm() {
    if (!this.form) return;

    this.form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!this.addButton || this.addButton.disabled) return;

      const originalLabel = this.addText?.textContent ?? 'Add to cart';
      this.setBusy(true);
      this.setStatus('Adding to cart…');

      try {
        const response = await fetch(this.form.action, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: new FormData(this.form),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.description || data.message || 'The product could not be added.');
        }

        this.setStatus('Added to cart.');
        await this.refreshCart();

        this.dispatchEvent(
          new CustomEvent('cart:updated', {
            bubbles: true,
            detail: { cart: await this.getCart() },
          })
        );
      } catch (error) {
        this.setStatus(error.message || 'Something went wrong. Please try again.');
      } finally {
        this.setBusy(false);
        if (this.addText) this.addText.textContent = originalLabel;
      }
    });
  }

  setBusy(isBusy) {
    if (!this.addButton) return;
    this.addButton.setAttribute('aria-busy', String(isBusy));

    if (isBusy) {
      this.addButton.disabled = true;
      if (this.addText) this.addText.textContent = 'Adding…';
    } else {
      const variant = this.getVariant();
      this.addButton.disabled = !variant?.available;
      if (this.addText) this.addText.textContent = variant?.available ? 'Add to cart' : 'Sold out';
    }
  }

  setStatus(message) {
    if (this.status) this.status.textContent = message;
  }

  async getCart() {
    const response = await fetch('/cart.js', { headers: { Accept: 'application/json' } });
    return response.json();
  }

  async refreshCart() {
    try {
      const cart = await this.getCart();
      document.querySelectorAll('[data-cart-count]').forEach((element) => {
        element.textContent = cart.item_count;
      });
      return cart;
    } catch (error) {
      console.warn('[sticky-product] Could not refresh cart', error);
      return null;
    }
  }

  observeMedia() {
    if (!('IntersectionObserver' in window) || this.mediaItems.length < 2) return;

    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          this.setActiveThumb(entry.target.dataset.mediaId);
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0 }
    );

    this.mediaItems.forEach((item) => this.observer.observe(item));
  }

  setActiveThumb(mediaId) {
    this.thumbs.forEach((thumb) => {
      const isActive = thumb.dataset.spgThumb === String(mediaId);
      thumb.classList.toggle('is-active', isActive);
      if (isActive) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
  }

  scrollToMedia(mediaId) {
    const item = this.mediaItems.find((media) => media.dataset.mediaId === String(mediaId));
    if (!item) return;

    const behavior = this.reducedMotion.matches ? 'auto' : 'smooth';

    if (window.matchMedia('(max-width: 989px)').matches && this.mediaContainer) {
      this.mediaContainer.scrollTo({
        left: item.offsetLeft,
        behavior,
      });
      return;
    }

    const top = item.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior });
  }

  syncVariant({ scrollToMedia = false } = {}) {
    const variant = this.getVariant();
    if (!variant) return;

    if (this.variantInput) this.variantInput.value = variant.id;
    if (this.priceCurrent) this.priceCurrent.textContent = this.formatMoney(variant.price);

    if (this.priceCompare) {
      const hasComparePrice =
        variant.compare_at_price && variant.compare_at_price > variant.price;
      this.priceCompare.hidden = !hasComparePrice;
      this.priceCompare.textContent = hasComparePrice
        ? this.formatMoney(variant.compare_at_price)
        : '';
    }

    if (this.addButton) this.addButton.disabled = !variant.available;
    if (this.addText) this.addText.textContent = variant.available ? 'Add to cart' : 'Sold out';
    if (this.sku) this.sku.textContent = variant.sku || '—';

    this.updateUrl(variant.id);

    if (scrollToMedia) {
      const mediaId = this.variantMedia?.[variant.id];
      if (mediaId) {
        this.scrollToMedia(mediaId);
        this.setActiveThumb(mediaId);
      }
    }
  }

  updateUrl(variantId) {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('variant', variantId);
      window.history.replaceState({}, '', url);
    } catch (error) {
      // History API can be restricted in some embedded previews; ignore.
    }
  }

  formatMoney(cents) {
    return this.moneyFormatter.format(cents / 100);
  }
}

if (!customElements.get('sticky-product')) {
  customElements.define('sticky-product', StickyProduct);
}
