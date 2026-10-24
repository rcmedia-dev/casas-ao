// Cartoes + grelhas + resultados + consentimento (HOME-06/07/08/13/15)
(function () {
  function fmt(n) { return new Intl.NumberFormat("pt-AO").format(n); }
  function price(a, p) { return p === "month" ? fmt(a) + " Kz/mês" : fmt(a) + " Kz"; }
  function feats(f) {
    f = f || {};
    var out = [];
    if (f.bedrooms > 0) out.push(f.bedrooms + " quartos");
    if (f.bathrooms > 0) out.push(f.bathrooms + " WC");
    if (f.area_m2 > 0) out.push(fmt(f.area_m2) + " m²");
    return out.join(" · ");
  }
  var favs = new Set(JSON.parse(localStorage.getItem("ca-favs") || "[]"));
  function card(l) {
    var fav = favs.has(l.id);
    var f = feats(l.features);
    var pat = l.sponsored ? '<span class="absolute top-2 left-2 text-xs font-semibold px-2 py-1 rounded-s" style="background:var(--cor-patrocinado-fundo);color:var(--cor-patrocinado-texto)">Patrocinado</span>' : "";
    return '<article class="bg-white rounded-l border border-borda overflow-hidden flex flex-col">'
      + '<div class="relative"><img src="' + l.cover_image.url + '" alt="' + l.cover_image.alt + '" width="800" height="533" loading="lazy" decoding="async" class="w-full h-48 object-cover">'
      + '<button data-fav="' + l.id + '" aria-pressed="' + fav + '" aria-label="Favorito: ' + l.title + '" class="absolute top-2 right-2 w-11 h-11 rounded-pill bg-white/95 text-lg">' + (fav ? "♥" : "♡") + "</button>" + pat + "</div>"
      + '<div class="p-4 flex flex-col gap-1 grow"><p class="font-extrabold text-lg">' + price(l.price.amount, l.price.period) + "</p>"
      + '<h3 class="font-semibold clamp2">' + l.title + "</h3>"
      + '<p class="text-sm text-secund">' + l.location.label + "</p>"
      + (f ? '<p class="text-sm text-secund">' + f + "</p>" : "") + "</div></article>";
  }
  window.CASASAO_RESULTS = function (f) {
    var period = f.mode === "sale" ? "total" : "month";
    var out = window.CASASAO_DATA.listings.filter(function (l) { return l.price.period === period; });
    if (f.loc) out = out.filter(function (l) { return l.location.id === f.loc; });
    if (f.cat) out = out.filter(function (l) { return l.category === f.cat; });
    if (f.max) out = out.filter(function (l) { return l.price.amount <= f.max; });
    document.querySelector("#resultados").classList.remove("hidden");
    document.querySelector("#resMeta").textContent = out.length
      ? out.length + " resultado(s) — " + (f.mode === "sale" ? "compra" : "arrendamento")
      : "Sem resultados — ajusta os filtros.";
    document.querySelector("#resGrid").innerHTML = out.map(card).join("") || '<p class="text-secund">Sem resultados. <a href="/comprar">Ver todos</a>.</p>';
  };
  document.addEventListener("DOMContentLoaded", function () {
    var locs = window.CASASAO_DATA.locs;
    document.querySelector("#locGrid").innerHTML = locs.filter(function (l) { return l.featured; }).map(function (l) {
      return '<button data-loc="' + l.id + '" class="text-left rounded-l overflow-hidden border border-borda bg-white">'
        + '<img src="' + l.img + '" alt="Imóveis em ' + l.label + '" width="600" height="400" loading="lazy" decoding="async" class="w-full h-28 object-cover">'
        + '<span class="block p-3"><span class="font-bold">' + l.label + "</span>"
        + '<span class="block text-sm text-secund">' + fmt(l.n) + " anúncios</span></span></button>";
    }).join("");
    document.querySelector("#featGrid").innerHTML = window.CASASAO_DATA.listings.map(card).join("");
    var box = document.querySelector("#cookie");
    if (!localStorage.getItem("ca-consent")) box.classList.remove("hidden");
    document.querySelector("#okCookie").addEventListener("click", function () { localStorage.setItem("ca-consent", "yes"); box.classList.add("hidden"); });
    document.querySelector("#noCookie").addEventListener("click", function () { localStorage.setItem("ca-consent", "no"); box.classList.add("hidden"); });
    document.querySelector("#dlgClose").addEventListener("click", function () {
      var w = document.querySelector("#dlgWrap"); w.classList.add("hidden"); w.classList.remove("flex");
    });
  });
  document.addEventListener("click", function (e) {
    var fb = e.target.closest("[data-fav]");
    if (fb) {
      var id = fb.dataset.fav, on = !favs.has(id);
      if (on) favs.add(id); else favs.delete(id);
      localStorage.setItem("ca-favs", JSON.stringify(Array.from(favs)));
      fb.setAttribute("aria-pressed", String(on));
      fb.textContent = on ? "♥" : "♡";
      window.dataLayer.push({ event: "favorite_toggled", id: id });
      return;
    }
    var loc = e.target.closest("[data-loc]");
    if (loc) {
      var found = window.CASASAO_DATA.locs.filter(function (l) { return l.id === loc.dataset.loc; })[0];
      if (found) {
        document.querySelector("#onde").value = found.label;
        document.querySelector("#locId").value = found.id;
        window.CASASAO_RESULTS({ mode: "sale", loc: found.id, cat: "", max: null });
        document.querySelector("#resultados").scrollIntoView();
      }
    }
  });
})();
