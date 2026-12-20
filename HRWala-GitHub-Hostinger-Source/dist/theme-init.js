(function () {
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.colorScheme = "light";
  try {
    localStorage.removeItem("hrwala-theme");
  } catch {}
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#0144ab");
})();
