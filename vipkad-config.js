/**
 * VipKad site configuration.
 *
 * Drop payment links, the notification endpoint, and an optional AI
 * chat endpoint here. Leave a value empty to keep the built-in path.
 * Never put API keys, webhook secrets, or Stripe secret keys in this file.
 * Anything here is shipped to the browser.
 */
window.VIPKAD_CONFIG = {
  brand: {
    name: "VipKad",
    email: "hello@vipkad.com",
    whatsapp: "60167799222",
    site: "https://vipkad.com"
  },

  /**
   * Prices are the single source of truth for the homepage, the order
   * page, the setup summary, and the chat assistant.
   * firstYear is the all-in price for year 1, including setup.
   * renewal is the yearly price from year 2 onward.
   */
  pricing: {
    MYR: {
      symbol: "RM",
      starter: { firstYear: 299, renewal: 249 },
      standard: { firstYear: 599, renewal: 399 },
      premium: { firstYear: 899, renewal: 599 }
    },
    SGD: {
      symbol: "S$",
      starter: { firstYear: 99, renewal: 79 },
      standard: { firstYear: 199, renewal: 129 },
      premium: { firstYear: 299, renewal: 189 }
    }
  },

  /**
   * Stripe Payment Links or HitPay checkout URLs.
   * Leave "" until the link exists. The order page then skips payment
   * and continues straight into onboarding.
   *
   * A URL may include tokens, replaced at click time:
   *   {plan} {tier} {currency} {lang}
   *
   * Success redirect to paste into Stripe or HitPay
   * (swap the tokens for the link you created):
   *   https://vipkad.com/setup.html?plan={plan}&currency={currency}&lang={lang}&paid=1
   *
   * Examples:
   *   "https://buy.stripe.com/test_..."
   *   "https://secure.hit-pay.com/payment-request/@vipkad/..."
   */
  payments: {
    links: {
      starter: { MYR: "", SGD: "" },
      standard: { MYR: "", SGD: "" },
      premium: { MYR: "", SGD: "" }
    }
  },

  /**
   * Where onboarding briefs and chat support tickets are posted.
   *
   * mode:
   *   "formsubmit" — JSON POST to a FormSubmit ajax URL (default).
   *   "json"       — JSON POST to your own webhook.
   *   "form"       — multipart POST, including logo and hero files.
   *
   * The first FormSubmit request to a new address sends an activation
   * email to hello@vipkad.com. Until that link is clicked, the browser
   * still confirms the order locally and offers a JSON download.
   */
  notify: {
    endpoint: "https://formsubmit.co/ajax/hello@vipkad.com",
    mode: "formsubmit"
  },

  /**
   * Optional live chat model. Leave endpoint "" to use the built-in
   * trilingual assistant (works on GitHub Pages with no server).
   *
   * When set, the widget POSTs:
   *   { lang, currency, page, message, history: [{ role, content }] }
   * and expects:
   *   { reply: string, actions?: [{ label, href }] }
   *
   * Put the model behind your own URL. Do not add an API key here.
   * If the endpoint errors, the widget answers with the built-in assistant.
   */
  chat: {
    endpoint: ""
  }
};
