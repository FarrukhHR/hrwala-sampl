(function () {
  let theme = 'light';
  try { if (localStorage.getItem('hrwala-theme') === 'dark') theme = 'dark'; } catch {}
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#101b2d" : "#0144ab");
})();
