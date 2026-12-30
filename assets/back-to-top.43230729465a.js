'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const button = document.querySelector('.back-to-top');
  const headerLink = document.querySelector('body > header .brand');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function update() {
    const hidden = window.scrollY < window.innerHeight;
    if (button.hidden !== hidden) button.hidden = hidden;
  }

  button.addEventListener('click', () => {
    // ボタンが消えた後も、キーボード操作をページの先頭から続けられるようにする。
    headerLink.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  update();
});