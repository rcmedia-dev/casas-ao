// Menu mobile (HOME-03)
(function () {
  var btn = document.querySelector("#menuBtn");
  var panel = document.querySelector("#menuPanel");
  if (!btn || !panel) return;
  function set(open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    panel.classList.toggle("hidden", !open);
    if (open) { var l = panel.querySelector("a"); if (l) l.focus(); }
  }
  btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") { set(false); btn.focus(); }
  });
})();
