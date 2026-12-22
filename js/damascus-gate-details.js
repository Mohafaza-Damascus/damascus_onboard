(() => {
  "use strict";

  const createText = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  };

  const statusClassFor = (record) => {
    if (record.statusClass) return record.statusClass;
    if (
      record.statusGroup === "مغلق أو مسدود" ||
      record.statusGroup === "مزال أو مرتبط بروايات إزالة"
    ) {
      return "cg-status--closed";
    }
    if (record.statusGroup === "قائم مع تغييرات") return "cg-status--changed";
    return "cg-status--uncertain";
  };

  const initDetailPage = () => {
    const page = document.querySelector(".cg-detail-page");
    if (!page) return;

    const records = Array.isArray(window.DAMASCUS_GATES_RECORDS)
      ? window.DAMASCUS_GATES_RECORDS
      : [];

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const record = id ? records.find((item) => item.id === id) : null;

    if (!record) {
      document.title = "المدخل غير موجود | أبواب دمشق";
      const title = document.getElementById("cg-detail-title");
      const summary = document.getElementById("cg-detail-summary");
      const article = document.querySelector(".cg-detail-article");
      const references = document.querySelector(".cg-references");

      if (title) title.textContent = "لم يتم العثور على المدخل";
      if (summary) summary.textContent = "الرابط غير صحيح أو أن المدخل المطلوب غير متاح.";
      if (article) article.hidden = true;
      if (references) references.hidden = true;
      return;
    }

    document.title = `${record.title} | أبواب دمشق عبر العصور`;
    document.getElementById("cg-detail-title").textContent = record.title;
    document.getElementById("cg-detail-summary").textContent = record.summary;
    document.getElementById("cg-detail-location").textContent = record.location;

    const status = document.getElementById("cg-detail-status");
    status.textContent = record.status;
    status.className = `cg-status ${statusClassFor(record)}`;

    document.getElementById("cg-detail-record-title").textContent = record.title;

    const tagsContainer = document.getElementById("cg-detail-tags");
    if (tagsContainer) {
      if (record.scope) tagsContainer.appendChild(createText("span", "gd-tag", record.scope));
      if (Array.isArray(record.directions) && record.directions.length) {
        tagsContainer.appendChild(createText("span", "gd-tag", record.directions.join("، ")));
      }
      if (Array.isArray(record.eras)) {
        record.eras.forEach((era) => {
          tagsContainer.appendChild(createText("span", "gd-tag gd-tag--era", era));
        });
      }
    }

    const body = document.getElementById("cg-detail-body");
    (record.details || []).forEach((paragraph) => {
      body.appendChild(createText("p", "cg-detail-paragraph", paragraph));
    });

    if (Array.isArray(record.aliases) && record.aliases.length > 0) {
      const group = document.createElement("div");
      group.className = "cg-detail-name-group";
      group.appendChild(createText("h3", "cg-detail-subtitle", "أسماء وتسميات مرتبطة"));
      const chips = document.createElement("div");
      chips.className = "cg-name-chips";
      record.aliases.forEach((alias) => chips.appendChild(createText("span", "", alias)));
      group.appendChild(chips);
      body.appendChild(group);
    }

    if (record.note) {
      const note = document.createElement("aside");
      note.className = "cg-note cg-detail-note";
      note.appendChild(createText("strong", "", "تنبيه توثيقي"));
      note.appendChild(createText("p", "", record.note));
      body.appendChild(note);
    }

    const referenceList = document.getElementById("cg-reference-list");
    if (record.source) {
      const parts = record.source
        .split("؛")
        .map((s) => s.trim())
        .filter(Boolean);
      parts.forEach((part) => referenceList.appendChild(createText("li", "", part)));
    }
    if (record.page) {
      referenceList.appendChild(
        createText("li", "", `صفحة الدراسة: ${record.page}.`)
      );
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDetailPage, { once: true });
  } else {
    initDetailPage();
  }
})();