(function () {
  "use strict";

  var SERVICE_META = {
    all: { en: "All Services", ar: "كل الخدمات" },
    "preventive-maintenance": { en: "Preventive Maintenance", ar: "الصيانة الوقائية" },
    "emergency-response": { en: "Emergency Response", ar: "الاستجابة الطارئة" },
    "premium-fitout": { en: "Premium Fit-Out", ar: "التشطيب الفاخر" },
    "gypsum-ceiling": { en: "Gypsum & Ceiling", ar: "الجبس والأسقف" },
    "light-construction": { en: "Light Construction", ar: "المقاولات الخفيفة" },
    "facade-repair": { en: "Facade Repair", ar: "إصلاح الواجهات" },
    "mep-integration": { en: "MEP Integration", ar: "تكامل الأعمال الكهروميكانيكية" },
    "renovation-redesign": { en: "Renovation & Redesign", ar: "التجديد وإعادة التصميم" }
  };

  var CATEGORY_META = {
    all: { en: "All Categories", ar: "كل الأقسام" },
    maintenance: { en: "Maintenance", ar: "الصيانة" },
    finishing: { en: "Finishing", ar: "التشطيبات" },
    construction: { en: "Construction", ar: "المقاولات" },
    mep: { en: "MEP", ar: "الأعمال الكهروميكانيكية" },
    renovation: { en: "Renovation", ar: "التجديد" }
  };

  function q(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return (value || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function prefersReducedMotion() {
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function isArabic() {
    return (document.documentElement.lang || "en").toLowerCase() === "ar";
  }

  function setNodeText(node, value, mode) {
    if (!node) return;
    if ((mode || "text") === "html") node.innerHTML = value;
    else node.textContent = value;
  }

  function applyI18n(root) {
    qa("[data-i18n-en]", root).forEach(function (node) {
      var mode = node.dataset.i18nMode || "text";
      var value = isArabic() ? (node.dataset.i18nAr || node.dataset.i18nEn || "") : (node.dataset.i18nEn || "");
      setNodeText(node, value, mode);
    });

    qa("[data-ph-en]", root).forEach(function (node) {
      node.placeholder = isArabic() ? (node.dataset.phAr || node.dataset.phEn || "") : (node.dataset.phEn || "");
    });

    qa("[data-title-en]", root).forEach(function (node) {
      node.title = isArabic() ? (node.dataset.titleAr || node.dataset.titleEn || "") : (node.dataset.titleEn || "");
    });

    var titleOwner = q("[data-page-title-en]");
    if (titleOwner) {
      document.title = isArabic()
        ? (titleOwner.dataset.pageTitleAr || titleOwner.dataset.pageTitleEn || document.title)
        : (titleOwner.dataset.pageTitleEn || document.title);
    }
  }

  function setI18n(node, en, ar, mode) {
    if (!node) return;
    node.dataset.i18nEn = en || "";
    node.dataset.i18nAr = ar || en || "";
    if (mode) node.dataset.i18nMode = mode;
    applyI18n(node);
  }

  function setupLangObserver() {
    var target = document.documentElement;
    if (!target || !window.MutationObserver) return;

    var observer = new MutationObserver(function (changes) {
      for (var i = 0; i < changes.length; i += 1) {
        if (changes[i].type === "attributes" && changes[i].attributeName === "lang") {
          applyI18n(document);
          break;
        }
      }
    });

    observer.observe(target, { attributes: true, attributeFilter: ["lang"] });
  }

  function initComparisons(root) {
    qa("[data-compare]", root).forEach(function (block) {
      var range = q("[data-compare-range]", block);
      var afterWrap = q("[data-after-wrap]", block);
      var divider = q("[data-compare-divider]", block);
      if (!range || !afterWrap || !divider) return;

      function sync(value) {
        var v = Math.max(0, Math.min(100, value));
        afterWrap.style.width = v + "%";
        divider.style.left = v + "%";
      }

      sync(parseInt(range.value || "50", 10));
      range.addEventListener("input", function () {
        sync(parseInt(range.value || "50", 10));
      });
    });
  }

  function applyFilterState(state, tokenRef) {
    var reduced = prefersReducedMotion();
    var toShow = [];
    var toHide = [];
    var currentToken = tokenRef ? tokenRef.value : 0;

    function isValid() {
      return !tokenRef || tokenRef.value === currentToken;
    }

    state.forEach(function (item) {
      var card = item.card;
      var show = !!item.show;
      if (!card) return;

      card.classList.remove("codex-filter-enter", "codex-filter-active", "codex-filter-leave");

      if (show) {
        if (card.classList.contains("is-hidden")) toShow.push(card);
        else card.classList.remove("is-hidden");
      } else {
        if (!card.classList.contains("is-hidden")) toHide.push(card);
        else card.classList.add("is-hidden");
      }
    });

    if (reduced) {
      state.forEach(function (item) {
        item.card.classList.toggle("is-hidden", !item.show);
      });
      return;
    }

    toShow.forEach(function (card) {
      card.classList.remove("is-hidden");
      card.classList.add("codex-filter-enter");
    });

    if (toShow.length) {
      requestAnimationFrame(function () {
        if (!isValid()) return;
        toShow.forEach(function (card) {
          card.classList.add("codex-filter-active");
        });
      });
      window.setTimeout(function () {
        if (!isValid()) return;
        toShow.forEach(function (card) {
          card.classList.remove("codex-filter-enter", "codex-filter-active");
        });
      }, 210);
    }

    toHide.forEach(function (card) {
      card.classList.add("codex-filter-leave");
    });

    if (toHide.length) {
      window.setTimeout(function () {
        if (!isValid()) return;
        toHide.forEach(function (card) {
          card.classList.add("is-hidden");
          card.classList.remove("codex-filter-leave");
        });
      }, 170);
    }
  }

  function initServicesPage() {
    var page = q("[data-services-page]");
    if (!page) return;

    var chips = qa("[data-service-filter]", page);
    var cards = qa("[data-service-card]", page);
    var search = q("#services-search", page);
    var status = q("#services-match", page);
    var empty = q("#services-empty", page);
    var renderState = { value: 0 };

    qa("[data-service-link]", page).forEach(function (link) {
      var card = link.closest("[data-service-card]");
      if (!card) return;
      var service = card.dataset.service || "";
      var category = card.dataset.category || "";
      link.href = "project_portfolio_showcase.html?service=" + encodeURIComponent(service) + "&category=" + encodeURIComponent(category);
    });

    var activeCategory = "all";

    function setActiveChip(next) {
      activeCategory = next || "all";
      chips.forEach(function (chip) {
        chip.classList.toggle("is-active", (chip.dataset.serviceFilter || "") === activeCategory);
      });
    }

    function render() {
      var query = normalize(search ? search.value : "");
      var visible = 0;
      renderState.value += 1;
      var state = [];

      cards.forEach(function (card) {
        var category = card.dataset.category || "";
        var searchSpace = normalize((card.dataset.tags || "") + " " + card.textContent);
        var matchesCategory = activeCategory === "all" || category === activeCategory;
        var matchesSearch = !query || searchSpace.indexOf(query) !== -1;
        var show = matchesCategory && matchesSearch;

        state.push({ card: card, show: show });
        if (show) visible += 1;
      });

      applyFilterState(state, renderState);
      if (empty) empty.hidden = visible !== 0;
      setI18n(
        status,
        visible + " services match your current filters.",
        "يوجد " + visible + " خدمة مطابقة للفلاتر الحالية."
      );
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setActiveChip(chip.dataset.serviceFilter || "all");
        render();
      });
    });

    if (search) {
      search.addEventListener("input", render);
    }

    var params = new URLSearchParams(window.location.search || "");
    var fromCategory = (params.get("category") || "").toLowerCase();
    if (fromCategory && CATEGORY_META[fromCategory]) setActiveChip(fromCategory);
    else setActiveChip("all");

    render();
  }

  function initProjectsPage() {
    var page = q("[data-projects-page]");
    if (!page) return;

    var chips = qa("[data-project-filter]", page);
    var cards = qa("[data-project-card]", page);
    var serviceSelect = q("#project-service-filter", page);
    var search = q("#project-search", page);
    var status = q("#projects-status", page);
    var focus = q("#projects-focus", page);
    var empty = q("#projects-empty", page);

    var heroTitle = q("#projects-hero-title", page);
    var heroDesc = q("#projects-hero-desc", page);
    var heroLoc = q("#projects-hero-location", page);
    var heroBefore = q("#hero-before-image", page);
    var heroAfter = q("#hero-after-image", page);
    var renderState = { value: 0 };

    var activeCategory = "all";

    function updateHero(card) {
      if (!card) return;

      setI18n(heroTitle, card.dataset.titleEn || "", card.dataset.titleAr || card.dataset.titleEn || "");
      setI18n(heroDesc, card.dataset.storyEn || "", card.dataset.storyAr || card.dataset.storyEn || "");
      setI18n(heroLoc, card.dataset.locationEn || "", card.dataset.locationAr || card.dataset.locationEn || "");

      if (heroBefore && card.dataset.before) heroBefore.src = card.dataset.before;
      if (heroAfter && card.dataset.after) heroAfter.src = card.dataset.after;
    }

    function updateFocusLabel() {
      var selectedService = serviceSelect ? serviceSelect.value : "all";
      if (selectedService && selectedService !== "all") {
        var srv = SERVICE_META[selectedService] || SERVICE_META.all;
        setI18n(focus, "Service Focus: " + srv.en, "التركيز الحالي: " + srv.ar);
        return;
      }

      if (activeCategory !== "all") {
        var cat = CATEGORY_META[activeCategory] || CATEGORY_META.all;
        setI18n(focus, "Category Focus: " + cat.en, "التركيز الحالي: " + cat.ar);
        return;
      }

      setI18n(focus, "Service Focus: All Contracting Services", "التركيز الحالي: جميع خدمات المقاولات");
    }

    function render() {
      var selectedService = serviceSelect ? serviceSelect.value : "all";
      var query = normalize(search ? search.value : "");
      var visible = 0;
      var firstVisible = null;
      renderState.value += 1;
      var state = [];

      cards.forEach(function (card) {
        var category = card.dataset.category || "";
        var service = card.dataset.service || "";
        var searchSpace = normalize((card.dataset.tags || "") + " " + card.textContent);

        var matchesCategory = activeCategory === "all" || category === activeCategory;
        var matchesService = selectedService === "all" || service === selectedService;
        var matchesSearch = !query || searchSpace.indexOf(query) !== -1;
        var show = matchesCategory && matchesService && matchesSearch;

        state.push({ card: card, show: show });

        if (show) {
          visible += 1;
          if (!firstVisible) firstVisible = card;
        }
      });

      applyFilterState(state, renderState);
      if (empty) empty.hidden = visible !== 0;
      setI18n(status, visible + " projects match your filters.", "يوجد " + visible + " مشروعًا يطابق الفلاتر.");
      updateFocusLabel();
      updateHero(firstVisible);
    }

    function setActiveCategory(next) {
      activeCategory = next || "all";
      chips.forEach(function (chip) {
        chip.classList.toggle("is-active", (chip.dataset.projectFilter || "") === activeCategory);
      });
    }

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setActiveCategory(chip.dataset.projectFilter || "all");
        render();
      });
    });

    if (serviceSelect) {
      serviceSelect.addEventListener("change", render);
    }

    if (search) {
      search.addEventListener("input", render);
    }

    var params = new URLSearchParams(window.location.search || "");
    var fromCategory = (params.get("category") || "").toLowerCase();
    var fromService = (params.get("service") || "").toLowerCase();

    if (fromCategory && CATEGORY_META[fromCategory]) setActiveCategory(fromCategory);
    else setActiveCategory("all");

    if (serviceSelect && fromService) {
      var options = qa("option", serviceSelect);
      var match = options.find(function (opt) {
        return (opt.value || "").toLowerCase() === fromService;
      });
      if (match) serviceSelect.value = match.value;
    }

    initComparisons(page);
    render();
  }

  function init() {
    applyI18n(document);
    setupLangObserver();
    initServicesPage();
    initProjectsPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();

