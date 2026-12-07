(function () {
  "use strict";

  var selection = { plan: "standard", tier: "standard", currency: "MYR" };

  function t(key) {
    var code = VipKadLocale.getLang();
    var shared = VipKadCatalog.label(code, key);
    if (shared) return shared;
    var dict = (window.VIPKAD_FLOW_I18N && VIPKAD_FLOW_I18N[code]) || VIPKAD_FLOW_I18N.en;
    if (dict[key] != null) return dict[key];
    if (VIPKAD_FLOW_I18N.en[key] != null) return VIPKAD_FLOW_I18N.en[key];
    return key;
  }

  function applyCopy() {
    document.title = t("order_doc_title");
    document.documentElement.lang = VipKadLocale.htmlLang();
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var value = t(el.getAttribute("data-i18n"));
      if (value) el.textContent = value;
    });
    var wa = VIPKAD_CONFIG.brand.whatsapp;
    var prefill = {
      zh: "你好，我在 VipKad 自助下单页，想先问一下上线的事。",
      en: "Hi, I’m on the VipKad order page and have a question before I continue.",
      ms: "Hai, saya di halaman pesan VipKad dan ada soalan sebelum teruskan."
    };
    document.querySelectorAll("a[data-wa]").forEach(function (anchor) {
      anchor.href = "https://wa.me/" + wa + "?text=" + encodeURIComponent(prefill[VipKadLocale.getLang()] || prefill.en);
    });
    VipKadLocale.syncSwitchers();
  }

  function readSelection() {
    var params = new URLSearchParams(location.search);
    var currency = VipKadLocale.normalizeCurrency(params.get("currency") || params.get("cur")) || VipKadLocale.getCurrency();
    selection = VipKadCatalog.normalizeSelection({
      plan: params.get("plan") || "standard",
      currency: currency
    });
    VipKadLocale.setCurrency(selection.currency);
  }

  function currentQuote() {
    return VipKadCatalog.quote(selection);
  }

  function selectPlan(plan) {
    selection = VipKadCatalog.normalizeSelection({
      plan: plan,
      currency: selection.currency
    });
    render();
  }

  function render() {
    var quote = currentQuote();
    var code = VipKadLocale.getLang();
    document.querySelectorAll(".plan").forEach(function (card) {
      var on = card.dataset.plan === quote.plan;
      card.classList.toggle("is-selected", on);
      card.setAttribute("aria-checked", String(on));
    });

    VipKadCatalog.plans().forEach(function (plan) {
      var q = VipKadCatalog.quote({ plan: plan, currency: quote.currency });
      var price = document.querySelector('[data-price="' + plan + '"]');
      var term = document.querySelector('[data-term="' + plan + '"]');
      var setup = document.querySelector('[data-setup="' + plan + '"]');
      if (price) price.textContent = q.firstYearText;
      if (term) term.textContent = VipKadCatalog.label(code, "first_year");
      if (setup) setup.textContent = VipKadCatalog.label(code, "renewal") + " " + q.renewalText;
    });

    var lines = document.getElementById("breakdown-lines");
    lines.replaceChildren();
    addLine(lines, VipKadCatalog.label(code, "first_invoice"), quote.firstYearText, "", true);
    addLine(lines, VipKadCatalog.label(code, "yearly_equiv"), quote.perMonthText + VipKadCatalog.label(code, "per_month"), "");
    addLine(lines, VipKadCatalog.label(code, "renewal"), quote.renewalText, "");
    var note = document.createElement("p");
    note.className = "breakdown-foot";
    note.textContent = VipKadCatalog.label(code, "sst");
    lines.appendChild(note);

    var link = VipKadCatalog.paymentLink(quote);
    var payNote = document.getElementById("pay-note");
    var continueBtn = document.getElementById("continue-order");
    payNote.textContent = link ? t("pay_ready") : t("pay_missing");
    continueBtn.textContent = link ? t("pay_cta") : t("setup_cta");
    document.getElementById("already-paid").href = VipKadCatalog.setupHref(quote, { paid: true });

    document.getElementById("sticky-total").textContent = quote.firstYearText;
    document.getElementById("sticky-sub").textContent = VipKadCatalog.planName(quote, code) + " · " + VipKadCatalog.label(code, "first_year");
    document.getElementById("sticky-continue").textContent = t("sticky_continue");
    syncUrl();
  }

  function addLine(list, name, value, was, emphasize) {
    var row = document.createElement("div");
    row.className = "rowline" + (emphasize ? " is-total" : "");
    var dt = document.createElement("dt");
    dt.textContent = name;
    var dd = document.createElement("dd");
    if (was) {
      var old = document.createElement("s");
      old.textContent = was;
      dd.appendChild(old);
      dd.appendChild(document.createTextNode(" "));
    }
    var strong = document.createElement("strong");
    strong.textContent = value;
    dd.appendChild(strong);
    row.appendChild(dt);
    row.appendChild(dd);
    list.appendChild(row);
  }

  function syncUrl() {
    var params = new URLSearchParams({
      lang: VipKadLocale.getLang(),
      currency: selection.currency,
      plan: selection.plan
    });
    history.replaceState(null, "", "./order.html?" + params.toString());
  }

  function continueOrder() {
    var quote = currentQuote();
    var link = VipKadCatalog.paymentLink(quote);
    if (link) {
      window.location.assign(link);
      return;
    }
    window.location.assign(VipKadCatalog.setupHref(quote, { paid: false }));
  }

  function boot() {
    readSelection();
    applyCopy();
    render();
    VipKadLocale.bindSwitchers(function () {
      selection.currency = VipKadLocale.getCurrency();
      applyCopy();
      render();
    });
    document.querySelectorAll(".plan").forEach(function (card) {
      function choose() { selectPlan(card.dataset.plan); }
      card.addEventListener("click", choose);
      card.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          choose();
        }
      });
    });
    document.getElementById("continue-order").addEventListener("click", continueOrder);
    document.getElementById("sticky-continue").addEventListener("click", continueOrder);
  }

  document.addEventListener("DOMContentLoaded", boot);
})();
