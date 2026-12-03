// Terapkan tema sebelum React render supaya tidak berkedip.
(function () {
  try {
    var t = localStorage.getItem('raesya-theme') || 'system';
    var dark = t === 'dark' || (t === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();
