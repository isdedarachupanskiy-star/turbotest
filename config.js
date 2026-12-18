/* Public TurboTest settings. This file is shared with the Worker for tariff amounts. */
globalThis.TURBOTEST_CONFIG = Object.freeze({
  API_URL: 'https://turbotest-bot.turbotest-bot-worker.workers.dev',
  BOT_USERNAME: 'turbotest_uz_bot',
  SITE_URL: 'https://isdedarachupanskiy-star.github.io/turbotest/',
  FREE_TICKETS: 3,
  FREE_VIDEO_TICKET: 1,
  FREE_VIDEO_COUNT: 3,
  CARD_NUMBER: '9860600415051546',
  CARDHOLDER: 'AMIRXON K',
  PRO_PROMO: Object.freeze({
    code: 'pro_newyear_2026',
    duration: 'month3',
    price: 29990,
    months: 3,
    endsAt: null
  }),
  TARIFFS: [
    { code: 'tariff_7', days: 7, label: '7 дней', price: 10000, oldPrice: null, discount: 0, duration: 'days7', badge: '' },
    { code: 'tariff_14', days: 14, label: '14 дней', price: 17000, oldPrice: null, discount: 0, duration: 'days14', badge: '' },
    { code: 'tariff_30', days: 30, label: '1 месяц', price: 29000, oldPrice: 58000, discount: 50, duration: 'month1', badge: 'popular' },
    { code: 'tariff_90', days: 90, label: '3 месяца', price: 49000, oldPrice: 163000, discount: 70, duration: 'month3', badge: 'value' }
  ]
});
