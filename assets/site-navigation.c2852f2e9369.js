'use strict';

(() => {
  const nav = document.querySelector('.site-nav');
  const toggle = nav.querySelector('.menu-toggle');
  const series = nav.querySelector('details');
  const expanded = () => toggle.getAttribute('aria-expanded') === 'true';
  const close = () => {
    toggle.setAttribute('aria-expanded', 'false');
    if (series) series.open = false;
  };

  toggle.hidden = false;
  toggle.addEventListener('click', () => {
    if (expanded()) close();
    else toggle.setAttribute('aria-expanded', 'true');
  });
  const dismiss = event => {
    if (!nav.contains(event.target)) close();
    else if (series?.open && !series.contains(event.target)) series.open = false;
  };
  document.addEventListener('click', dismiss);
  document.addEventListener('focusin', dismiss);
  nav.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  nav.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (series?.open) {
      series.open = false;
      series.querySelector('summary').focus();
    } else if (expanded()) {
      close();
      toggle.focus();
    }
  });
  matchMedia('(min-width: 851px)').addEventListener('change', close);
  window.addEventListener('pageshow', close);
})();