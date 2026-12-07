/**
 * Plan math, payment-link lookup, and the short labels shared by
 * the homepage, the order page, the setup page, and the chat assistant.
 */
(function (global) {
  "use strict";

  var PLANS = ["starter", "standard", "premium"];

  var LABELS = {
    zh: {
      plan_starter: "入门版",
      plan_standard: "标准版",
      plan_premium: "专业版",
      first_year: "第一年，含开通",
      renewal: "第二年起每年",
      first_invoice: "第一年应付",
      yearly_equiv: "折合每月约",
      per_month: "/月",
      sst: "价格不含 SST / GST。",
      currency_MYR: "马来西亚（RM）",
      currency_SGD: "新加坡（S$）"
    },
    en: {
      plan_starter: "Starter",
      plan_standard: "Standard",
      plan_premium: "Premium",
      first_year: "First year, including setup",
      renewal: "Then each year from year 2",
      first_invoice: "First-year total",
      yearly_equiv: "Works out to about",
      per_month: "/mo",
      sst: "Prices exclude SST / GST.",
      currency_MYR: "Malaysia (RM)",
      currency_SGD: "Singapore (S$)"
    },
    ms: {
      plan_starter: "Asas",
      plan_standard: "Standard",
      plan_premium: "Premium",
      first_year: "Tahun pertama, termasuk pemasangan",
      renewal: "Kemudian setiap tahun dari tahun ke-2",
      first_invoice: "Jumlah tahun pertama",
      yearly_equiv: "Bersamaan lebih kurang",
      per_month: "/bulan",
      sst: "Harga tidak termasuk SST / GST.",
      currency_MYR: "Malaysia (RM)",
      currency_SGD: "Singapura (S$)"
    }
  };

  function cfg() {
    return global.VIPKAD_CONFIG || { pricing: {}, payments: { links: {} } };
  }

  function lang() {
    return global.VipKadLocale ? global.VipKadLocale.getLang() : "zh";
  }

  function label(code, key) {
    var pack = LABELS[code] || LABELS.en;
    if (pack[key] != null) return pack[key];
    if (LABELS.en[key] != null) return LABELS.en[key];
    return "";
  }

  function formatMoney(currency, amount) {
    var table = cfg().pricing[currency] || cfg().pricing.MYR || { symbol: "RM" };
    var rounded = Math.round(Number(amount) * 100) / 100;
    var text = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
    return table.symbol + " " + text;
  }

  function isPlan(name) {
    return PLANS.indexOf(name) !== -1;
  }

  function normalizeSelection(input) {
    var source = input || {};
    var currency = (global.VipKadLocale && global.VipKadLocale.normalizeCurrency(source.currency)) ||
      (global.VipKadLocale ? global.VipKadLocale.getCurrency() : "MYR");
    if (!cfg().pricing[currency]) currency = "MYR";
    var rawPlan = String(source.plan || source.tier || "").toLowerCase();
    var plan;
    if (isPlan(rawPlan)) {
      plan = rawPlan;
    } else if (rawPlan === "early" || rawPlan === "earlybird" || rawPlan === "early-bird" || rawPlan === "founding") {
      // Old seed-offer links now open the recommended Standard plan.
      plan = "standard";
    } else {
      plan = "standard";
    }
    return { plan: plan, tier: plan, currency: currency, billing: "yearly", early: false };
  }

  function quote(input) {
    var sel = normalizeSelection(input);
    var table = cfg().pricing[sel.currency];
    var price = table[sel.plan];
    var firstYearAmount = price.firstYear;
    var renewalAmount = price.renewal;
    return {
      plan: sel.plan,
      tier: sel.plan,
      early: false,
      billing: "yearly",
      currency: sel.currency,
      symbol: table.symbol,
      firstYearAmount: firstYearAmount,
      renewalAmount: renewalAmount,
      firstAmount: firstYearAmount,
      firstYearText: formatMoney(sel.currency, firstYearAmount),
      renewalText: formatMoney(sel.currency, renewalAmount),
      firstText: formatMoney(sel.currency, firstYearAmount),
      perMonthText: formatMoney(sel.currency, Math.round(firstYearAmount / 12))
    };
  }

  function priceTable() {
    var out = {};
    ["MYR", "SGD"].forEach(function (currency) {
      var table = cfg().pricing[currency];
      out[currency] = {};
      PLANS.forEach(function (plan) {
        out[currency][plan] = {
          firstYear: formatMoney(currency, table[plan].firstYear),
          renewal: formatMoney(currency, table[plan].renewal)
        };
      });
    });
    return out;
  }

  function applyTokens(url, sel, code) {
    return String(url)
      .replaceAll("{plan}", sel.plan)
      .replaceAll("{tier}", sel.plan)
      .replaceAll("{billing}", "yearly")
      .replaceAll("{currency}", sel.currency)
      .replaceAll("{lang}", code || lang())
      .replaceAll("{early}", "0");
  }

  function safeHttps(url) {
    if (!url) return "";
    try {
      var parsed = new URL(String(url).trim(), global.location.href);
      if (parsed.protocol !== "https:") return "";
      return parsed.href;
    } catch (err) {
      return "";
    }
  }

  function lookupLink(links, plan, currency) {
    var node = links && links[plan];
    if (!node) return "";
    if (typeof node[currency] === "string") return node[currency];
    if (node.yearly && typeof node.yearly[currency] === "string") return node.yearly[currency];
    return "";
  }

  function paymentLink(selection) {
    var sel = normalizeSelection(selection);
    var links = (cfg().payments && cfg().payments.links) || {};
    var raw = lookupLink(links, sel.plan, sel.currency);
    if (raw == null || !String(raw).trim()) return "";
    return safeHttps(applyTokens(String(raw).trim(), sel, lang()));
  }

  function orderHref(partial) {
    var source = partial || {};
    var currency = (global.VipKadLocale && global.VipKadLocale.normalizeCurrency(source.currency)) ||
      (global.VipKadLocale ? global.VipKadLocale.getCurrency() : "MYR");
    var params = new URLSearchParams({
      lang: lang(),
      currency: currency || "MYR"
    });
    if (source.plan) {
      var sel = normalizeSelection(source);
      params.set("plan", sel.plan);
      params.set("currency", sel.currency);
    }
    return "./order.html?" + params.toString();
  }

  function setupHref(partial, options) {
    var sel = normalizeSelection(partial || { plan: "standard" });
    var paid = options && (options.paid === true || options.paid === "1" || options.paid === 1);
    var params = new URLSearchParams({
      lang: lang(),
      currency: sel.currency,
      plan: sel.plan,
      paid: paid ? "1" : "0"
    });
    return "./setup.html?" + params.toString();
  }

  function planName(selection, code) {
    var sel = normalizeSelection(selection);
    var pack = code || lang();
    if (sel.plan === "starter") return label(pack, "plan_starter");
    if (sel.plan === "premium") return label(pack, "plan_premium");
    return label(pack, "plan_standard");
  }

  function plans() {
    return PLANS.slice();
  }

  global.VipKadCatalog = {
    label: label,
    formatMoney: formatMoney,
    normalizeSelection: normalizeSelection,
    quote: quote,
    priceTable: priceTable,
    paymentLink: paymentLink,
    orderHref: orderHref,
    setupHref: setupHref,
    safeHttps: safeHttps,
    planName: planName,
    plans: plans
  };
})(window);
