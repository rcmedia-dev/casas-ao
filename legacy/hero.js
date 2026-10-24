// Hero slider (HOME-05): autoplay 7s, pausa, reduced-motion, teclado
(function () {
  var slides = Array.prototype.slice.call(document.querySelectorAll("#slides .hero-slide"));
  if (!slides.length) return;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var counter = document.querySelector("#counter");
  var pauseBtn = document.querySelector("#pauseBtn");
  var i = 0, timer = null, paused = reduced;
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { s.hidden = k !== i; });
    counter.textContent = (i + 1) + " / " + slides.length;
  }
  function play() { stop(); if (paused) return; timer = setInterval(function () { show(i + 1); }, 7000); }
  function stop() { if (timer) clearInterval(timer); timer = null; }
  function setPaused(p) {
    paused = p;
    pauseBtn.setAttribute("aria-pressed", String(p));
    pauseBtn.setAttribute("aria-label", p ? "Retomar rotação" : "Pausar rotação");
    pauseBtn.textContent = p ? "Retomar" : "Pausar";
    if (p) stop(); else play();
  }
  document.querySelector("#nextSlide").addEventListener("click", function () { show(i + 1); });
  document.querySelector("#prevSlide").addEventListener("click", function () { show(i - 1); });
  Array.prototype.forEach.call(document.querySelectorAll(".dot"), function (d) {
    d.addEventListener("click", function () { show(+d.dataset.goto); });
  });
  pauseBtn.addEventListener("click", function () { setPaused(!paused); });
  var hero = document.querySelector("#hero");
  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", function () { if (!paused) play(); });
  hero.addEventListener("focusin", stop);
  hero.addEventListener("focusout", function () { if (!paused) play(); });
  document.addEventListener("keydown", function (e) {
    if (!hero.contains(document.activeElement)) return;
    if (e.key === "ArrowRight") show(i + 1);
    if (e.key === "ArrowLeft") show(i - 1);
  });
  if (reduced) setPaused(true);
  show(0); play();
})();
