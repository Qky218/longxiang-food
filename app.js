/* 龙祥街食鉴 — 交互脚本（无依赖） */
(function () {
  "use strict";

  var grid = document.getElementById("shop-grid");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".shop"));
  var countEl = document.getElementById("count");
  var emptyEl = document.getElementById("empty");
  var randomBtn = document.getElementById("random-btn");

  var state = { scene: "all", price: "all" };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- 展开 / 收起 ---------------- */
  function setOpen(card, open) {
    var head = card.querySelector(".shop-head");
    var body = card.querySelector(".shop-body");
    if (!head || !body) return;
    head.setAttribute("aria-expanded", open ? "true" : "false");
    body.hidden = !open;
    card.classList.toggle("is-open", open);
  }

  function isOpen(card) {
    var head = card.querySelector(".shop-head");
    return head ? head.getAttribute("aria-expanded") === "true" : false;
  }

  cards.forEach(function (card) {
    var head = card.querySelector(".shop-head");
    if (!head) return;
    head.addEventListener("click", function () {
      setOpen(card, !isOpen(card));
    });
  });

  /* ---------------- 筛选 ---------------- */
  function matches(card) {
    var sceneOk =
      state.scene === "all" ||
      (card.dataset.scene || "").split(/\s+/).indexOf(state.scene) > -1;
    var priceOk = state.price === "all" || card.dataset.price === state.price;
    return sceneOk && priceOk;
  }

  function applyFilters() {
    var shown = 0;
    cards.forEach(function (card) {
      var ok = matches(card);
      card.hidden = !ok;
      if (ok) shown++;
      else if (isOpen(card)) setOpen(card, false);
    });
    if (countEl) countEl.textContent = String(shown);
    if (emptyEl) emptyEl.hidden = shown !== 0;
  }

  function wireChips(containerId, key) {
    var box = document.getElementById(containerId);
    if (!box) return;
    box.addEventListener("click", function (e) {
      var btn = e.target.closest(".chip-btn");
      if (!btn || !box.contains(btn)) return;
      box.querySelectorAll(".chip-btn").forEach(function (b) {
        b.classList.toggle("is-on", b === btn);
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      state[key] = btn.dataset[key];
      applyFilters();
    });
  }

  wireChips("scene-chips", "scene");
  wireChips("price-chips", "price");

  /* ---------------- 跳到某家店 ---------------- */
  function focusCard(card) {
    if (!card) return;
    if (card.hidden) {
      state.scene = "all";
      state.price = "all";
      document.querySelectorAll("#scene-chips .chip-btn").forEach(function (b) {
        b.classList.toggle("is-on", b.dataset.scene === "all");
      });
      document.querySelectorAll("#price-chips .chip-btn").forEach(function (b) {
        b.classList.toggle("is-on", b.dataset.price === "all");
      });
      applyFilters();
    }
    setOpen(card, true);
    card.classList.remove("flash");
    // force reflow so the animation can replay
    void card.offsetWidth;
    card.classList.add("flash");
    window.setTimeout(function () {
      card.classList.remove("flash");
    }, 1600);
    card.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center"
    });
    var head = card.querySelector(".shop-head");
    if (head) window.setTimeout(function () { head.focus({ preventScroll: true }); }, reduceMotion ? 0 : 420);
  }

  document.querySelectorAll(".t-link").forEach(function (btn) {
    btn.addEventListener("click", function () {
      focusCard(document.getElementById(btn.dataset.target));
    });
  });

  /* ---------------- 今晚吃什么 ---------------- */
  if (randomBtn) {
    randomBtn.addEventListener("click", function () {
      var pool = cards.filter(function (c) { return !c.hidden; });
      if (!pool.length) {
        if (emptyEl) emptyEl.hidden = false;
        return;
      }
      var pick = pool[Math.floor(Math.random() * pool.length)];
      focusCard(pick);
    });
  }

  /* ---------------- 导航高亮 ---------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav a"));
  var sections = navLinks
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          navLinks.forEach(function (a) {
            var on = a.getAttribute("href") === "#" + entry.target.id;
            if (on) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------------- 首屏图片加载失败兜底 ---------------- */
  document.querySelectorAll("img").forEach(function (img) {
    img.addEventListener("error", function () {
      img.style.display = "none";
      var holder = img.closest(".shop-thumb");
      if (holder) holder.style.background = "repeating-linear-gradient(45deg,#201916,#201916 10px,#1a1412 10px,#1a1412 20px)";
    });
  });

  applyFilters();
})();
