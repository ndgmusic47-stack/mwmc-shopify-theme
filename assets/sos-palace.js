/* Sultan of Statues — Modern Palace header behaviour.
   Self-contained; does not touch Savor's own scripts. */
(function () {
  'use strict';

  function initDropdowns(root) {
    var items = root.querySelectorAll('[data-sos-dropdown]');
    Array.prototype.forEach.call(items, function (item) {
      var trigger = item.querySelector('[data-sos-dropdown-trigger]');
      if (!trigger) return;

      function open(state) {
        item.setAttribute('data-open', state ? 'true' : 'false');
        trigger.setAttribute('aria-expanded', state ? 'true' : 'false');
      }

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        open(item.getAttribute('data-open') !== 'true');
      });
      item.addEventListener('mouseenter', function () { open(true); });
      item.addEventListener('mouseleave', function () { open(false); });
      item.addEventListener('focusout', function (e) {
        if (!item.contains(e.relatedTarget)) open(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') open(false);
      });
    });
  }

  function initDrawer(root) {
    var drawer = root.querySelector('[data-sos-drawer]');
    if (!drawer) return;
    var openers = root.querySelectorAll('[data-sos-drawer-open]');
    var closers = drawer.querySelectorAll('[data-sos-drawer-close]');
    var lastFocus = null;

    function setState(state) {
      drawer.setAttribute('data-open', state ? 'true' : 'false');
      drawer.setAttribute('aria-hidden', state ? 'false' : 'true');
      document.documentElement.style.overflow = state ? 'hidden' : '';
      if (state) {
        lastFocus = document.activeElement;
        var first = drawer.querySelector('a, button');
        if (first) first.focus();
      } else if (lastFocus) {
        lastFocus.focus();
      }
    }

    Array.prototype.forEach.call(openers, function (el) {
      el.addEventListener('click', function () { setState(true); });
    });
    Array.prototype.forEach.call(closers, function (el) {
      el.addEventListener('click', function () { setState(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.getAttribute('data-open') === 'true') setState(false);
    });
  }

  function boot() {
    var headers = document.querySelectorAll('[data-sos-header]');
    Array.prototype.forEach.call(headers, function (root) {
      if (root.dataset.sosReady === 'true') return;
      root.dataset.sosReady = 'true';
      initDropdowns(root);
      initDrawer(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // Re-bind when the Shopify theme editor re-renders a section.
  document.addEventListener('shopify:section:load', boot);
})();

/* Collection controls progressively enhance the pre-rendered product links. */
(function () {
  function boot() {
    document.querySelectorAll('[data-sos-catalogue]').forEach(function (catalogue) {
      var tools = catalogue.querySelector('[data-sos-catalogue-tools]');
      if (!tools || tools.dataset.ready) return;
      var grid = catalogue.querySelector('.sos-grid');
      var cards = Array.from(grid.querySelectorAll('[data-sos-retail-card]'));
      if (!cards.length) return;
      var studio = tools.querySelector('[data-sos-studio]');
      var sort = tools.querySelector('[data-sos-sort]');
      var stock = tools.querySelector('[data-sos-in-stock]');
      var count = tools.querySelector('[data-sos-count]');
      Array.from(new Set(cards.map(function (card) { return card.dataset.studio; })))
        .filter(Boolean).sort().forEach(function (name) { studio.add(new Option(name, name)); });

      function update() {
        var ordered = cards.slice();
        if (sort.value) ordered.sort(function (a, b) {
          return (Number(a.dataset.price) - Number(b.dataset.price)) * (sort.value === 'low' ? 1 : -1);
        });
        var visible = 0;
        ordered.forEach(function (card) {
          card.hidden = (studio.value && card.dataset.studio !== studio.value) ||
            (stock.checked && card.dataset.available !== 'true');
          if (!card.hidden) visible += 1;
          grid.append(card);
        });
        count.textContent = visible ? visible + (visible === 1 ? ' statue' : ' statues') : 'No statues match these filters.';
      }

      tools.dataset.ready = 'true';
      tools.hidden = false;
      tools.addEventListener('change', update);
      update();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  document.addEventListener('shopify:section:load', boot);
})();

/* ---------------------------------------------------------------------------
   Product gallery.

   Progressive enhancement: the markup ships every photograph stacked, which
   is what a crawler and a no-JS visitor get. This adds .is-ready, which
   collapses the stack to a single frame with thumbnails, arrows, a counter
   and a lightbox.

   The stacked version was the reason a nine-photograph piece pushed its own
   name 2,184px down a 390px phone and its buy button to 2.7 screens.
--------------------------------------------------------------------------- */
(function () {
  function initGallery(root) {
    var shots = [].slice.call(root.querySelectorAll('[data-sos-shot]'));
    if (shots.length === 0) return;

    var thumbs = [].slice.call(root.querySelectorAll('[data-sos-gal-go]'));
    var countEl = root.querySelector('[data-sos-gal-count]');
    var prev = root.querySelector('[data-sos-gal-prev]');
    var next = root.querySelector('[data-sos-gal-next]');
    var zoom = root.querySelector('[data-sos-gal-zoom]');
    var index = 0;

    root.classList.add('is-ready');

    function show(i) {
      index = (i + shots.length) % shots.length;
      shots.forEach(function (f, n) { f.classList.toggle('is-active', n === index); });
      thumbs.forEach(function (t, n) {
        var on = n === index;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-current', on ? 'true' : 'false');
        /* Keep the active thumbnail in view — with nine of them the strip
           scrolls, and arrowing past the fifth otherwise left the highlight
           off-screen. */
        if (on && t.scrollIntoView) {
          try { t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (err) { /* older browsers */ }
        }
      });
      if (countEl) countEl.textContent = (index + 1) + ' / ' + shots.length;
    }

    thumbs.forEach(function (t) {
      t.addEventListener('click', function () { show(parseInt(t.dataset.sosGalGo, 10) || 0); });
    });
    if (prev) prev.addEventListener('click', function () { show(index - 1); });
    if (next) next.addEventListener('click', function () { show(index + 1); });

    /* Arrow keys while the gallery has focus within it. */
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
    });

    /* Swipe. Horizontal intent only, so a vertical scroll is never hijacked. */
    var x0 = null, y0 = null;
    var stage = root.querySelector('.sos-product__stage');
    if (stage) {
      stage.addEventListener('touchstart', function (e) {
        x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        var dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { show(index + (dx < 0 ? 1 : -1)); }
        x0 = null; y0 = null;
      }, { passive: true });
    }

    /* Lightbox. <dialog> gives Escape, the backdrop and focus handling. */
    var dialog = null;
    function renderZoom() {
      var img = shots[index].querySelector('img');
      var big = dialog.querySelector('img');
      big.src = img.currentSrc || img.src;
      big.alt = img.alt || '';
      var status = dialog.querySelector('[data-sos-zoom-count]');
      if (status) status.textContent = (index + 1) + ' / ' + shots.length;
    }

    function stepZoom(direction) {
      show(index + direction);
      renderZoom();
    }

    function openZoom() {
      if (!shots[index].querySelector('img')) return;
      if (!dialog) {
        dialog = document.createElement('dialog');
        dialog.className = 'sos-gal__dialog';
        dialog.innerHTML =
          '<button type="button" class="sos-gal__close" aria-label="Close">&times;</button>' +
          '<img class="sos-gal__dialogImg" alt="">' +
          (shots.length > 1
            ? '<div class="sos-gal__dialog-controls"><button type="button" class="sos-btn" data-sos-zoom-prev>Previous</button><span data-sos-zoom-count aria-live="polite"></span><button type="button" class="sos-btn" data-sos-zoom-next>Next</button></div>'
            : '');
        dialog.setAttribute('aria-label', 'Enlarged product photographs');
        if (shots.length > 1) {
          dialog.querySelector('[data-sos-zoom-prev]').addEventListener('click', function () { stepZoom(-1); });
          dialog.querySelector('[data-sos-zoom-next]').addEventListener('click', function () { stepZoom(1); });
          dialog.addEventListener('keydown', function (event) {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            stepZoom(event.key === 'ArrowLeft' ? -1 : 1);
          });
          var start = null;
          var enlarged = dialog.querySelector('img');
          enlarged.addEventListener('touchstart', function (event) {
            var point = event.touches[0];
            start = event.touches.length === 1 ? [point.clientX, point.clientY] : null;
          }, { passive: true });
          enlarged.addEventListener('touchcancel', function () { start = null; });
          enlarged.addEventListener('touchend', function (event) {
            if (!start) return;
            var point = event.changedTouches[0];
            var dx = point.clientX - start[0];
            var dy = point.clientY - start[1];
            start = null;
            if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy)) stepZoom(dx < 0 ? 1 : -1);
          }, { passive: true });
        }
        document.body.appendChild(dialog);
        dialog.querySelector('.sos-gal__close').addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });
      }
      renderZoom();
      if (typeof dialog.showModal === 'function') { dialog.showModal(); } else { dialog.setAttribute('open', ''); }
    }
    if (zoom) zoom.addEventListener('click', openZoom);
    shots.forEach(function (f) {
      var img = f.querySelector('img');
      if (!img) return;
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', openZoom);
    });

    show(0);
  }

  function boot() {
    [].forEach.call(document.querySelectorAll('[data-sos-gallery]'), function (root) {
      if (root.dataset.sosGalReady === 'true') return;
      root.dataset.sosGalReady = 'true';
      initGallery(root);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
  document.addEventListener('shopify:section:load', boot);
})();

/* ---------------------------------------------------------------------------
   Trustpilot widgets.

   The bootstrap script auto-initialises only on first load, so a widget that
   arrives later — a Shopify section reload in the theme editor, or a second
   placement injected after boot — renders as an empty box. This initialises
   every widget explicitly once the script is available, and again after any
   section reload.
--------------------------------------------------------------------------- */
(function () {
  function initAll() {
    if (!window.Trustpilot || typeof window.Trustpilot.loadFromElement !== 'function') return false;
    var found = document.querySelectorAll('.trustpilot-widget');
    if (!found.length) return true;
    [].forEach.call(found, function (el) {
      try { window.Trustpilot.loadFromElement(el, true); } catch (e) { /* widget stays as its fallback link */ }
    });
    return true;
  }

  /* The bootstrap is async, so poll briefly rather than racing it. Gives up
     after ~10s and leaves the fallback Trustpilot link in place. */
  function waitThenInit() {
    if (initAll()) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      if (initAll() || tries > 40) clearInterval(timer);
    }, 250);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', waitThenInit);
  } else {
    waitThenInit();
  }
  document.addEventListener('shopify:section:load', waitThenInit);
})();

/* Desktop exit prompt. Always keep the social links available in the footer. */
(function () {
  var dialog = document.querySelector('[data-sos-social-exit]');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  var storageKey = 'sos-social-prompt-seen';
  try { if (sessionStorage.getItem(storageKey)) return; } catch (error) { /* private browser */ }

  var readyAt = Date.now() + 8000;
  var close = dialog.querySelector('[data-sos-social-close]');
  close.addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) {
    if (event.target !== dialog) return;
    var bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });

  document.addEventListener('mouseout', function onExit(event) {
    if (event.relatedTarget || event.clientY > 4 || Date.now() < readyAt) return;
    var modals = Array.from(document.querySelectorAll('dialog[open], [role="dialog"][aria-modal="true"]'));
    if (modals.some(function (modal) {
      return !modal.closest('[hidden], [aria-hidden="true"]') && modal.getClientRects().length > 0;
    })) return;
    if (document.activeElement && document.activeElement.matches('input, textarea, select, [contenteditable="true"]')) return;
    document.removeEventListener('mouseout', onExit);
    dialog.showModal();
    try { sessionStorage.setItem(storageKey, '1'); } catch (error) { /* once on this page */ }
  });
})();
