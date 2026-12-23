export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://astroorbi.com";

export const BOT_USERNAME =
  process.env.NEXT_PUBLIC_BOT_USERNAME ?? "AstroOrbBot";

export const SITE_NAME = "AstroOrbi";

/**
 * Сквозная атрибуция (ТЗ §2): каждый deep-link формируется как
 * t.me/<bot>?startapp=web_{page_slug}_{cta_id} — открывает сразу Mini App (без чата
 * с ботом и кнопки «Старт»), источник доезжает до оплаты.
 * Параметр у Telegram ограничен 64 символами [A-Za-z0-9_-].
 */
export function deepLink(pageSlug: string, ctaId: string): string {
  const start = `web_${pageSlug}_${ctaId}`
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 64);
  return miniAppLink(start);
}

/** Тарифы — зеркалят SUBSCRIPTION_PRICES бэкенда (не менять в одностороннем порядке). */
export const PRICING = {
  standard: { m1: 199, m6: 159, m12: 99, orbs: 250 },
  premium: { m1: 399, m6: 359, m12: 179, orbs: 550 },
} as const;

/** OG-блок страницы: url обязателен для корректного шеринга (og:url). */
export function pageOg(path: string, locale: "ru" | "en" = "ru") {
  const en = locale === "en";
  return {
    url: path,
    siteName: SITE_NAME,
    type: "website" as const,
    locale: en ? "en_US" : "ru_RU",
    images: [
      {
        url: en ? "/og-en.png" : "/og.png",
        width: 1200,
        height: 630,
        alt: en ? "AstroOrbi — AI astrologer in Telegram" : "AstroOrbi — AI-астролог в Telegram",
      },
    ],
  };
}

/** Прямая ссылка в мини-апп со start-параметром (t.me/<bot>?startapp=...) */
export function miniAppLink(startapp: string): string {
  return `https://t.me/${BOT_USERNAME}?startapp=${startapp}`;
}
