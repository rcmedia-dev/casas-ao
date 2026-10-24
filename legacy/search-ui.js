// Pesquisa (HOME-04): tabs, combobox ARIA, URL partilhavel
(function () {
  var mode = "sale";
  var tabC = document.querySelector("#tabComprar");
  var tabA = document.querySelector("#tabArrendar");
  var form = document.querySelector("#searchForm");
  var preco = document.querySelector("#preco");
  if (!form) return;
  var SALE = [["", "Qualquer"], ["20000000", "ate 20 M Kz"], ["50000000", "ate 50 M Kz"], ["80000000", "ate 80 M Kz"], ["150000000", "ate 150 M Kz"]];
  var RENT = [["", "Qualquer"], ["100000", "ate 100 mil Kz"], ["250000", "ate 250 mil Kz"], ["500000", "ate 500 mil Kz"], ["1000000", "ate 1 M Kz"]];
  function fill() {
    var o = mode === "sale" ? SALE : RENT;
    preco.innerHTML = o.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + "</option>"; }).join("");
  }
  function paint() {
    tabC.setAttribute("aria-selected", String(mode === "sale"));
    tabA.setAttribute("aria-selected", String(mode === "rent"));
    tabC.classList.toggle("text-white", mode === "sale");
    tabA.classList.toggle("text-white", mode === "rent");
    tabC.style.background = mode === "sale" ? "var(--azul-principal)" : "";
    tabA.style.background = mode === "rent" ? "var(--azul-principal)" : "";
    fill();
  }
  tabC.addEventListener("click", function () { mode = "sale"; paint(); });
  tabA.addEventListener("click", function () { mode = "rent"; paint(); });
  fill();
  function norm(s) { return (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var input = document.querySelector("#onde");
  var box = document.querySelector("#sugs");
  var noSug = document.querySelector("#noSug");
  var locId = document.querySelector("#locId");
  var items = [], active = -1;
  function close() { box.classList.add("hidden"); input.setAttribute("aria-expanded", "false"); active = -1; }
  function pick(k) { var l = items[k]; if (!l) return; input.value = l.label; locId.value = l.id; close(); }
  window.CASASAO_PICK = pick;
  window.CASASAO_ITEMS = function () { return items; };
  function render(q) {
    var nq = norm(q);
    var locs = window.CASASAO_DATA.locs;
    items = locs.filter(function (l) {
      return norm(l.label).indexOf(nq) >= 0 || l.aliases.some(function (a) { return norm(a).indexOf(nq) >= 0; });
    }).slice(0, 6);
    box.innerHTML = items.map(function (l, k) {
      return '<li id="sug-' + k + '" role="option" aria-selected="false" class="px-3 py-3 cursor-pointer hover:bg-alt min-h-[44px]">' + l.label + ' <span class="text-sm text-secund">· ' + l.n + " anúncios</span></li>";
    }).join("");
    noSug.classList.toggle("hidden", items.length > 0);
    box.classList.remove("hidden");
    input.setAttribute("aria-expanded", "true");
    if (!items.length) box.innerHTML = "";
    Array.prototype.forEach.call(box.querySelectorAll("li"), function (li, k) {
      li.addEventListener("click", function () { pick(k); });
    });
  }
  input.addEventListener("input", function () { locId.value = ""; active = -1; render(input.value.trim()); });
  input.addEventListener("focus", function () { render(input.value.trim()); });
  input.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { close(); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!items.length) return;
      active = e.key === "ArrowDown" ? (active + 1) % items.length : (active - 1 + items.length) % items.length;
      Array.prototype.forEach.call(box.querySelectorAll("li"), function (li, k) { li.setAttribute("aria-selected", String(k === active)); });
      input.setAttribute("aria-activedescendant", "sug-" + active);
    } else if (e.key === "Enter" && active >= 0) { e.preventDefault(); pick(active); }
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("#onde,#sugs")) close(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var base = mode === "sale" ? "/comprar" : "/arrendar";
    var p = new URLSearchParams();
    if (locId.value) p.set("localizacao", locId.value);
    if (document.querySelector("#cat").value) p.set("categoria", document.querySelector("#cat").value);
    if (preco.value) p.set("preco_max", preco.value);
    var url = base + (p.toString() ? "?" + p.toString() : "");
    try { history.replaceState(null, "", url); } catch (err) {}
    window.CASASAO_MODE = mode;
    window.dataLayer.push({ event: "search_submitted", transaction_type: mode });
    window.CASASAO_RESULTS({ mode: mode, loc: locId.value, cat: document.querySelector("#cat").value, max: preco.value ? +preco.value : null });
    document.querySelector("#resultados").scrollIntoView();
  });
})();
