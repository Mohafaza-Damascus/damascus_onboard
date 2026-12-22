(() => {
  "use strict";

  const records = Array.isArray(window.DAMASCUS_GATES_RECORDS)
  ? window.DAMASCUS_GATES_RECORDS
  : [];

  const page = document.querySelector(".gates-directory-page");
  if (!page) return;

  const grid = document.getElementById("gd-card-grid");
  const searchInput = document.getElementById("gd-search");
  const clearSearchButton = document.getElementById("gd-clear-search");
  const eraSelect = document.getElementById("gd-era");
  const directionSelect = document.getElementById("gd-direction");
  const statusSelect = document.getElementById("gd-status");
  const scopeSelect = document.getElementById("gd-scope");
  const countOutput = document.getElementById("gd-results-count");
  const emptyState = document.getElementById("gd-empty-state");
  const resetButton = document.getElementById("gd-reset");
  const emptyResetButton = document.getElementById("gd-empty-reset");

  if (!grid || !searchInput || !eraSelect || !directionSelect || !statusSelect || !scopeSelect) return;

  const normalize = (value) => String(value ?? "")
    .normalize("NFKC")
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .toLowerCase()
    .trim();

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

  const statusClassFor = (record) => {
    if (record.statusGroup === "مغلق أو مسدود" || record.statusGroup === "مزال أو مرتبط بروايات إزالة") return "cg-status--closed";
    if (record.statusGroup === "قائم مع تغييرات") return "cg-status--changed";
    return "cg-status--uncertain";
  };

const renderCard = (record) => {
    const eraTags = record.eras
      .map((era) => `<span class="gd-tag gd-tag--era">${escapeHTML(era)}</span>`)
      .join("");
    const directions = record.directions.map(escapeHTML).join("، ");

    return `
      <a
        class="cg-card gd-card"
        data-gate-id="${escapeHTML(record.id)}"
        href="damascus-gate-details.html?id=${encodeURIComponent(record.id)}"
        aria-label="تفاصيل ${escapeHTML(record.title)}"
      >
        <div class="cg-card__topline">
          <span class="cg-status ${statusClassFor(record)}">${escapeHTML(record.status)}</span>
        </div>
        <p class="cg-card__location">${escapeHTML(record.location)}</p>
        <h3 class="cg-card__title">${escapeHTML(record.title)}</h3>
        <p class="cg-card__summary">${escapeHTML(record.summary)}</p>

        <div class="gd-card__tags" aria-label="تصنيفات المدخل">
          <span class="gd-tag">${escapeHTML(record.scope)}</span>
          <span class="gd-tag">${directions}</span>
          ${eraTags}
        </div>

        <span class="cg-card__arrow" aria-hidden="true">←</span>
      </a>
    `;
  };

  grid.innerHTML = records.map(renderCard).join("");

  const cards = Array.from(grid.querySelectorAll(".gd-card"));
  const recordById = new Map(records.map((record) => [record.id, record]));

  grid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-detail-toggle]");
    if (!button) return;

    const detailsId = button.getAttribute("aria-controls");
    const details = detailsId ? document.getElementById(detailsId) : null;
    if (!details) return;

    const willOpen = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", String(willOpen));
    details.hidden = !willOpen;
    const mark = button.querySelector(".gd-card__toggle-mark");
    if (mark) mark.textContent = willOpen ? "×" : "+";
  });

  const matches = (record, query, era, direction, status, scope) => {
    if (era && !record.eras.includes(era)) return false;
    if (direction && !record.directions.includes(direction)) return false;
    if (status && record.statusGroup !== status) return false;
    if (scope && record.scope !== scope) return false;

    if (query) {
      const searchable = normalize([
        record.title,
        ...(record.aliases || []),
        record.location,
        record.status,
        record.scope,
        record.summary,
        ...(record.eras || []),
        ...(record.directions || []),
        ...(record.details || []),
        record.note,
        record.source,
      ].join(" "));
      if (!searchable.includes(query)) return false;
    }

    return true;
  };

  function update() {
    const query = normalize(searchInput.value);
    const era = eraSelect.value;
    const direction = directionSelect.value;
    const status = statusSelect.value;
    const scope = scopeSelect.value;
    let visibleCount = 0;

    cards.forEach((card) => {
      const record = recordById.get(card.dataset.gateId);
      const visible = !!record && matches(record, query, era, direction, status, scope);
      card.hidden = !visible;
      if (visible) visibleCount++;
    });

    emptyState.hidden = visibleCount !== 0;
    clearSearchButton.hidden = searchInput.value.length === 0;
  }

  function resetFilters() {
    searchInput.value = "";
    eraSelect.value = "";
    directionSelect.value = "";
    statusSelect.value = "";
    scopeSelect.value = "";
    update();
    searchInput.focus();
  }

  [searchInput, eraSelect, directionSelect, statusSelect, scopeSelect].forEach((control) => {
    control.addEventListener(control === searchInput ? "input" : "change", update);
  });

  resetButton?.addEventListener("click", resetFilters);
  emptyResetButton?.addEventListener("click", resetFilters);
  clearSearchButton?.addEventListener("click", () => {
    searchInput.value = "";
    update();
    searchInput.focus();
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -28px 0px" });

    cards.forEach((card) => {
      card.classList.add("cg-reveal");
      observer.observe(card);
    });
  }

  page.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href").slice(1);
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    });
  });

  update();
})();
