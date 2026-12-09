(() => {
  const I18N = window.LAMAT_I18N;
  const LANGS = ["nl", "fr", "en"];
  const CONTACT_EMAIL = "hallo@lamatconnect.be";

  const nodes = document.querySelectorAll("[data-i18n]");
  I18N.nl = {};
  nodes.forEach((node) => {
    I18N.nl[node.dataset.i18n] = node.innerHTML;
  });

  let lang = "nl";
  let billing = "monthly";

  function formatEuro(value) {
    const decimals = Number.isInteger(value) ? 0 : 2;
    return new Intl.NumberFormat(I18N.meta[lang].locale, {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(value).replace("€\u00a0", "€");
  }

  function renderPrices() {
    const meta = I18N.meta[lang];
    document.querySelectorAll(".plan").forEach((plan) => {
      const amount = plan.querySelector(".plan__amount");
      const per = plan.querySelector(".plan__per");
      const note = plan.querySelector(".plan__billing");
      const monthly = Number(amount.dataset.monthly);

      if (billing === "yearly") {
        const yearly = monthly * 10;
        amount.textContent = formatEuro(yearly);
        per.textContent = meta.perYear;
        note.textContent = meta.setupFree;
      } else {
        amount.textContent = formatEuro(monthly);
        per.textContent = meta.perMonth;
        note.textContent = note.dataset.planSetup === "free" ? meta.setupFree : meta.setupPaid;
      }
    });
  }

  function setLang(next) {
    lang = LANGS.includes(next) ? next : "nl";
    const dict = I18N[lang];
    nodes.forEach((node) => {
      const value = dict[node.dataset.i18n];
      if (value !== undefined) node.innerHTML = value;
    });

    document.documentElement.lang = lang;
    document.title = I18N.meta[lang].title;
    document.querySelector('meta[name="description"]').content = I18N.meta[lang].description;
    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });

    renderPrices();
    try {
      localStorage.setItem("lamat-lang", lang);
    } catch {}
  }

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });

  document.querySelectorAll("[data-billing]").forEach((btn) => {
    btn.addEventListener("click", () => {
      billing = btn.dataset.billing;
      document.querySelectorAll("[data-billing]").forEach((other) => {
        other.classList.toggle("is-active", other === btn);
      });
      renderPrices();
    });
  });

  document.getElementById("contact-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.target);
    const body = [
      `Naam: ${data.get("name")}`,
      `Restaurant: ${data.get("restaurant")}`,
      `E-mail: ${data.get("email")}`,
      `Telefoon: ${data.get("phone") || "-"}`,
      "",
      data.get("message") || ""
    ].join("\n");
    const subject = encodeURIComponent(I18N.meta[lang].mailSubject);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(body)}`;
  });

  document.getElementById("year").textContent = new Date().getFullYear();

  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  let stored = null;
  try {
    stored = localStorage.getItem("lamat-lang");
  } catch {}
  setLang(fromUrl || stored || "nl");
})();
