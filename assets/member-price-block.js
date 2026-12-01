/* Member price block. Markup and options: snippets/member-price-block.liquid.
   State comes from a cookie: "member" | "non_member" | missing = guest. */
(function () {
  function getCookie(name) {
    var match = document.cookie.match('(?:^|; )' + name.replace(/[.$?*|{}()[\]\\/+^]/g, '\\$&') + '=([^;]*)');
    return match ? decodeURIComponent(match[1]) : null;
  }

  function init(root) {
    if (root.dataset.ready) return; // already set up (theme editor can re-run boot)
    root.dataset.ready = 'true';

    var status = getCookie(root.dataset.statusCookie);
    var tier = getCookie(root.dataset.tierCookie);
    var state = status === 'member' ? 'member' : status === 'non_member' ? 'non_member' : 'guest';
    var variants = JSON.parse(root.querySelector('[data-variants]').textContent);
    root.dataset.state = state;

    // Show only the link for this state (none for members)
    root.querySelectorAll('[data-show]').forEach(function (link) {
      link.hidden = link.dataset.show !== state;
    });
    var tierBadge = root.querySelector('[data-tier]');
    if (state === 'member' && tier) {
      tierBadge.textContent = tier + ' member';
      tierBadge.hidden = false;
    }

    // Fill in the price for a variant; hide the block if there is no saving
    function showVariant(id) {
      var v = variants[id];
      if (!v) return; // a variant of some other product
      root.querySelector('[data-amount]').textContent = v.price;
      root.querySelector('[data-save]').textContent = 'Save ' + v.save;
      root.hidden = !v.show;
    }
    showVariant(root.dataset.variantId);
    // Themes keep the chosen variant in a field named "id" and fire "change" on it
    document.addEventListener('change', function (e) {
      if (e.target.name === 'id') showVariant(e.target.value);
    });

    if (state === 'member' && root.dataset.buttonSelector) swapButton(root);
    document.dispatchEvent(new CustomEvent('member-price:ready', { detail: { state: state, tier: tier } }));
  }

  // Members: relabel the theme's Add to Cart and flag the cart line for the pricing backend
  function swapButton(root) {
    var button = document.querySelector(root.dataset.buttonSelector);
    if (!button || !button.form) return;
    var label = button.querySelector('span') || button; // Dawn keeps the text in a <span>
    var text = root.dataset.buyLabel;

    function relabel() {
      if (!button.disabled && label.textContent.trim() !== text) label.textContent = text;
    }
    relabel();
    // Themes rewrite the label on variant change ("Add to cart" / "Sold out"): put ours back
    new MutationObserver(relabel).observe(label, { childList: true, characterData: true, subtree: true });

    var flag = document.createElement('input');
    flag.type = 'hidden';
    flag.name = 'properties[_member_pricing]';
    flag.value = 'true';
    button.form.appendChild(flag);
  }

  function boot() {
    document.querySelectorAll('[data-member-price]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot); // theme editor re-renders sections
  window.MemberPrice = { init: init };
})();
