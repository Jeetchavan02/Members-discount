# Member price block

A cream row under the product price: crown | Member Price | ₹799 | Save ₹100 | link.

| Cookie `mp_status` | What shows |
| --- | --- |
| missing (guest) | price row + "Login to unlock →" |
| `non_member` | price row + "Purchase membership →" |
| `member` | price row + tier badge (cookie `mp_tier`), no link; Add to Cart reads "Buy at Member Price" |

## Screenshots

![All three states on desktop](screenshots/1-desktop-states.png)
![All three states on mobile](screenshots/2-mobile-states.png)

## Files

| File | What it is |
| --- | --- |
| `snippets/member-price-block.liquid` | The block. Render it anywhere a product is known. All options are listed at the top. |
| `sections/member-price-block.liquid` | Wrapper for blog posts and landing pages: pick a product, it renders the snippet. Never touches an Add to Cart button. |
| `assets/member-price-block.js` | Reads the cookies, shows the right state, updates the price on variant change, relabels Add to Cart for members. |
| `assets/member-price-block.css` | Styles. Colours are CSS variables at the top. |
| `preview.html` | Local preview with a state switcher, variants and a Dawn-like button. |

## Install in a theme

1. Copy `snippets/`, `sections/` and `assets/` into the theme (same folder names).
2. **Product page**: Online Store → Themes → Customize → Products → Default product.
   In the product info column, add a **Custom liquid** block, drag it under **Price**, and paste:
   ```liquid
   {% render 'member-price-block', product: product, membership_url: '/pages/membership' %}
   ```
   (Or put the same line in `sections/main-product.liquid` under the price block.)
3. **Blog post**: Customize → Blog posts → Add section → **Member price** → pick the product.
4. Member prices: create a **money** metafield `custom.member_price` on variants (or products).
   Without it the block uses `fallback_discount` (11 %) as a placeholder.

## Change for the real store

- Cookie names: `status_cookie` / `tier_cookie` defaults at the top of the snippet.
- Button: if Add to Cart doesn't change for members, pass `button_selector: '#the-button-id'`.

## Preview locally

```bash
python3 -m http.server 8765
```
Then open http://localhost:8765/preview.html (cookies don't work on `file://`).

## Not done yet

- Real member price at checkout: needs the pricing backend. The block only adds
  `properties[_member_pricing]=true` to the cart line and fires `member-price:ready`.
- Tier-specific prices (one price per tier).
- Testing on a real store (metafield read, button swap on that theme).
