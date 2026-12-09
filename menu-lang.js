(() => {
  const I18N = window.LAMAT_I18N;
  const LANGS = ["nl", "fr", "en"];
  const nodes = document.querySelectorAll("[data-i18n]");
  const nl = {};

  function read(node) {
    return node.tagName === "META" ? node.getAttribute("content") : node.innerHTML;
  }

  function write(node, value) {
    if (node.tagName === "META") node.setAttribute("content", value);
    else if (node.tagName === "TITLE") node.textContent = value;
    else node.innerHTML = value;
  }

  nodes.forEach((node) => {
    nl[node.dataset.i18n] = read(node);
  });

  function setLang(next) {
    const lang = LANGS.includes(next) ? next : "nl";
    const dict = lang === "nl" ? nl : I18N[lang];
    nodes.forEach((node) => {
      const value = dict[node.dataset.i18n];
      if (value !== undefined) write(node, value);
    });
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
    try {
      localStorage.setItem("lamat-lang", lang);
    } catch {}
  }

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });

  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  let stored = null;
  try {
    stored = localStorage.getItem("lamat-lang");
  } catch {}
  setLang(fromUrl || stored || "nl");
})();
