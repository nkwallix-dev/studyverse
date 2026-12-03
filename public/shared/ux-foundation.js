/* Legacy trainers still use window scrolling on narrow screens. */
window.studyverseScrollTo = function (...args) {
  const panel = document.querySelector('body.ux-verse:not(.ux-verse-native):not(.source-screen) :is(#main, #pages)');
  if (panel && matchMedia('(min-width: 1001px)').matches) {
    panel.scrollTo(...args);
  } else {
    window.scrollTo(...args);
  }
};
