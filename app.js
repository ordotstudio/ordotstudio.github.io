(function () {
  "use strict";
  var P = window.PROJECTS || [];
  var CATS = [["all", "All"], ["branding", "Branding"], ["package", "Package"], ["editorial", "Editorial"], ["promotion", "Promotion"]];
  var $ = function (s) { return document.querySelector(s); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  // ── 첫 화면 A/B ── (?hero=b 로 B, ?compare 로 비교 버튼 표시)
  var qs = new URLSearchParams(location.search);
  var hero = qs.get("hero") === "b" ? "b" : "a";
  document.body.dataset.hero = hero;
  if (qs.has("compare")) {
    var cmp = $("#compare");
    cmp.hidden = false;
    var mark = function () { cmp.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.set === document.body.dataset.hero)); }); };
    cmp.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      document.body.dataset.hero = b.dataset.set; mark(); window.scrollTo(0, 0);
    });
    mark();
  }

  // ── 카테고리 + 그리드 ──
  var filters = $("#filters"), grid = $("#grid"), current = "all";
  filters.innerHTML = CATS.map(function (c) {
    var n = c[0] === "all" ? P.length : P.filter(function (p) { return p.cat === c[0]; }).length;
    return '<button class="filter" type="button" data-cat="' + c[0] + '" aria-pressed="false">' + c[1] + " <span>" + n + "</span></button>";
  }).join("");

  function render() {
    var list = current === "all" ? P : P.filter(function (p) { return p.cat === current; });
    filters.querySelectorAll(".filter").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === current)); });
    $("#work-title").textContent = current === "all" ? "All Work" : CATS.filter(function (c) { return c[0] === current; })[0][1];
    $("#work-count").textContent = list.length + " Projects";
    grid.innerHTML = list.map(function (p, i) {
      return '<li style="animation-delay:' + Math.min(i, 9) * 45 + 'ms"><button class="tile" type="button" data-slug="' + p.slug + '" aria-label="' + esc(p.name) + ' 보기">' +
        '<div class="tile-img"><img src="' + p.cover + '" alt="" loading="' + (i < 6 ? "eager" : "lazy") + '" decoding="async" width="1000" height="1000"></div>' +
        '<div class="tile-cap"><span class="tile-name">' + esc(p.name) + '</span><span class="tile-cat">' + p.catLabel + "</span></div>" +
        '<span class="tile-scope">' + esc(p.scope) + "</span></button></li>";
    }).join("");
  }
  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".filter"); if (!b) return;
    current = b.dataset.cat; render();
    var top = $("#work").getBoundingClientRect().top + window.scrollY;
    if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" });
  });
  var fromGrid = false;  // 그리드에서 열었으면 뒤로가기로 닫고, 링크로 바로 들어왔으면 작업 목록으로
  grid.addEventListener("click", function (e) {
    var t = e.target.closest(".tile"); if (t) { fromGrid = true; location.hash = "#/work/" + t.dataset.slug; }
  });
  render();

  // ── 상세 (#/work/<slug>) ──
  var detail = $("#detail"), body = $("#detail-body"), lastFocus = null, savedY = 0;
  function open(slug) {
    var i = P.findIndex(function (p) { return p.slug === slug; });
    if (i < 0) return close();
    var p = P[i], prev = P[(i - 1 + P.length) % P.length], next = P[(i + 1) % P.length];
    body.innerHTML =
      '<header class="detail-head"><div><p class="detail-cat">' + p.catLabel + '</p><h1 class="detail-title" id="detail-title">' + esc(p.name) + "</h1>" +
      '<p class="detail-en">' + esc(p.en) + '</p></div><p class="detail-scope"><b>Scope</b>' + esc(p.scope) + "</p></header>" +
      '<div class="detail-imgs">' + p.images.map(function (im, k) {
        var tall = im.h > im.w * 2.2 ? ' class="tall"' : "";
        return "<img" + tall + ' src="' + im.src + '" width="' + im.w + '" height="' + im.h + '" alt="' + esc(p.name) + " " + (k + 1) + '" loading="' + (k < 2 ? "eager" : "lazy") + '" decoding="async">';
      }).join("") + "</div>" +
      '<nav class="detail-nav" aria-label="다른 작업"><button type="button" data-go="' + prev.slug + '"><small>← Prev</small><strong>' + esc(prev.name) + "</strong></button>" +
      '<button type="button" data-go="' + next.slug + '"><small>Next →</small><strong>' + esc(next.name) + "</strong></button></nav>";
    if (detail.hidden) { lastFocus = document.activeElement; savedY = window.scrollY; }
    detail.hidden = false; detail.scrollTop = 0;
    document.body.classList.add("lock");
    document.title = p.name + " · ordot project";
    $("#detail-back").focus({ preventScroll: true });
  }
  function close() {
    if (detail.hidden) return;
    detail.hidden = true; document.body.classList.remove("lock");
    document.title = "ordot project · 오르닷프로젝트";
    window.scrollTo(0, savedY);
    if (lastFocus) lastFocus.focus({ preventScroll: true });
  }
  function route() {
    var m = location.hash.match(/^#\/work\/([\w-]+)/);
    if (m) open(m[1]); else close();
  }
  $("#detail-back").addEventListener("click", function () {
    if (fromGrid) { fromGrid = false; history.back(); }
    else { history.replaceState(null, "", location.pathname + location.search); route(); }
  });
  body.addEventListener("click", function (e) { var b = e.target.closest("[data-go]"); if (b) location.hash = "#/work/" + b.dataset.go; });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !detail.hidden) $("#detail-back").click(); });
  window.addEventListener("hashchange", route);
  route();
})();
