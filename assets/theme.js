/* runs before first paint: restores the saved theme */
(function () {
  var d = document.documentElement;
  try {
    var t = localStorage.getItem('theme');
    if (t === 'light' || t === 'dark') d.dataset.theme = t;
  } catch (e) {}
  var m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = d.dataset.theme === 'light' ? '#f4f4f4' : '#000000';
})();
