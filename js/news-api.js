(function () {
  const API_CONFIG = {
    API_URL: "http://localhost:8080/Bwork/BworkServlet",
    IMAGES_BASE_URL: "http://localhost:8080/licensing-new/img",
    DEFAULT_IMAGE: "../images/brand/logo.png",

    PS_ACTION: "PSPublicAction",
    PK_PROJECTS: 14,
    ACTION_CLASS: "com.primasys.damgov.license.PSLicensePublicFunctions",
  };

  const CATEGORY_MAP = {
    "1": "news",
    "2": "activity",
    "3": "decision",
  };

  function resolveType(row) {
    const code = String(row.CATEGORY ?? "").trim();
    if (CATEGORY_MAP[code]) return CATEGORY_MAP[code];

    const name = String(row.CATEGORY_NAME ?? "").trim();
    if (name.includes("أنشطة") || name.includes("نشاط")) return "activity";
    if (name.includes("قرار")) return "decision";
    return "news";
  }

function resolveImage(row) {
    const filePath = row.FILE_PATH;
    if (!filePath || typeof filePath !== "string") {
      return API_CONFIG.DEFAULT_IMAGE;
    }

    const cleanPath = filePath.trim().replace(/\\/g, "/").replace(/^\/+/, "");
    if (!cleanPath) return API_CONFIG.DEFAULT_IMAGE;

    if (/^https?:\/\//i.test(cleanPath)) return cleanPath;
    const base = API_CONFIG.IMAGES_BASE_URL.replace(/\/+$/, "");
    return `${base}/${cleanPath}`;

  }

  function mapNewsItem(row) {
    return {
      id: String(row.PK ?? row.PK_DOC ?? ""),
      docId: String(row.PK_DOC ?? ""),
      title: row.NEWS_TITLE || row.NEWS_FULL_TITLE || "",
      fullTitle: row.NEWS_FULL_TITLE || row.NEWS_TITLE || "",
      desc: row.NEWS_SUMMARY || "",
      body: row.NEWS_DESC || row.NEWS_SUMMARY || "",
      date: row.NEWS_DATE || "",
      image: resolveImage(row),
      caption: row.IMAGE_COMMENT || "",
      type: resolveType(row),
      categoryName: row.CATEGORY_NAME || "",
    };
  }

function mapNewsItem(row) {
    return {
      id: String(row.PK ?? row.PK_DOC ?? ""),
      docId: String(row.PK_DOC ?? ""),
      title: row.NEWS_TITLE || row.NEWS_FULL_TITLE || "",
      fullTitle: row.NEWS_FULL_TITLE || row.NEWS_TITLE || "",
      desc: row.NEWS_SUMMARY || "",
      body: row.NEWS_DESC || row.NEWS_SUMMARY || "",
      date: row.NEWS_DATE || "",
      image: resolveImage(row),
      caption: row.IMAGE_COMMENT || "",
      type: resolveType(row),
      categoryName: row.CATEGORY_NAME || "",
    };
  }

  async function fetchNews() {
    const response = await fetch(API_CONFIG.API_URL, {
      method: "POST",
      mode: "cors",
      credentials: "include",
      headers: {
        accept: "*/*",
        "content-type": "application/json;charset=UTF-8",
        "ps-action": API_CONFIG.PS_ACTION,
      },
      body: JSON.stringify({
        function: "list-items",
        PK_PROJECTS: API_CONFIG.PK_PROJECTS,
        "action-class": API_CONFIG.ACTION_CLASS,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const rows = Array.isArray(data?.tabledata) ? data.tabledata : [];

    return rows
      .map(mapNewsItem)
      .filter((item) => item.id)
      .sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  window.NewsAPI = {
    config: API_CONFIG,
    fetchNews,
  };
})();