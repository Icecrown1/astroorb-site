"use client";

import { useEffect, useRef, useState } from "react";
import CTA from "@/components/CTA";
import { trackGoal } from "@/lib/track";
import { ctaPage, type Locale } from "@/lib/i18n";
import type { HeroResult } from "@/lib/heroCalc";
import type { Sign } from "@/lib/zodiac";

const TEXT = {
  ru: {
    date: "Дата рождения",
    build: "Рассчитать бесплатно",
    wait: "Считаем…",
    note: "Без регистрации. Дата остаётся в вашем браузере.",
    sun: "Солнце",
    moon: "Луна",
    or: "или",
    switched: "В этот день светило сменило знак. Точный знак покажет время рождения.",
    more: "Ещё 8 планет, дома и асцендент — в полной карте",
    open: "Открыть полную карту",
    errDate: "Укажите дату рождения: год от 1900 и не позже сегодняшнего дня.",
    errLoad: "Не удалось загрузить расчёт. Проверьте интернет и нажмите ещё раз.",
  },
  en: {
    date: "Date of birth",
    build: "Calculate free",
    wait: "Calculating…",
    note: "No sign-up. The date stays in your browser.",
    sun: "Sun",
    moon: "Moon",
    or: "or",
    switched: "It changed signs that day. Your birth time will show the exact one.",
    more: "8 more planets, houses and the ascendant are in the full chart",
    open: "Open the full chart",
    errDate: "Enter your birth date: year 1900 or later, not in the future.",
    errLoad: "Couldn't load the calculator. Check your connection and try again.",
  },
} as const;

/** Первый экран главной: дата → Солнце и Луна на месте → полная карта в Mini App. */
export default function HeroCalculator({ locale = "ru" }: { locale?: Locale }) {
  const t = TEXT[locale];
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<HeroResult | null>(null);
  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!result || !resultRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    resultRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
  }, [result]);

  async function build(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setError("");
    const [y, m, d] = date.split("-").map(Number);
    const noon = new Date(y, m - 1, d, 12);
    const today = new Date();
    today.setHours(23, 59, 59, 999);
    if (!date || !(y >= 1900) || noon > today) {
      setResult(null);
      setError(t.errDate);
      return;
    }
    setBusy(true);
    try {
      // Астрономия и тексты грузятся только по нажатию, чтобы не утяжелять главную.
      const { heroCalc } = await import("@/lib/heroCalc");
      setResult(heroCalc(date, -noon.getTimezoneOffset() / 60, locale));
      trackGoal("hero_calc", { locale });
    } catch {
      setError(t.errLoad);
    } finally {
      setBusy(false);
    }
  }

  const name = (s: Sign) => `${s.symbol} ${locale === "en" ? s.en.name : s.ru}`;
  const moon = result && (result.moon.kind === "single" ? [result.moon.sign] : [result.moon.before, result.moon.after]);

  return (
    <div className="shell">
      <div className="core p-5 md:p-6">
        <form onSubmit={build} className="flex flex-col gap-4 sm:flex-row sm:items-end">
          <label className="block min-w-0 flex-1">
            <span className="text-xs uppercase tracking-[0.18em] text-muted">{t.date}</span>
            {/* ym-disable-keys: Вебвизор Метрики не записывает введённую дату */}
            <input
              type="date"
              value={date}
              min="1900-01-01"
              onChange={(e) => setDate(e.target.value)}
              className="ym-disable-keys mt-2 min-h-[50px] w-full rounded-xl border border-hairline bg-void px-4 py-3 text-ink outline-none transition-colors duration-200 focus:border-iris/60"
            />
          </label>
          <button
            type="submit"
            disabled={busy}
            className="min-h-[50px] rounded-full bg-iris px-6 py-3 font-semibold text-void transition-[transform,box-shadow] duration-300 ease-out-strong hover:shadow-[0_8px_40px_-8px_rgba(142,123,255,0.55)] active:scale-[0.98] disabled:opacity-80"
          >
            {busy ? t.wait : t.build}
          </button>
        </form>
        {error ? (
          <p role="alert" className="mt-3 text-sm text-stellar">{error}</p>
        ) : (
          <p className="mt-3 text-xs text-muted">{t.note}</p>
        )}

        <div aria-live="polite">
          {result && moon && (
            <div ref={resultRef} className="mt-5 scroll-mb-6 scroll-mt-24 space-y-3 border-t border-hairline pt-5">
              <Card label={t.sun} value={result.sun.map(name).join(` ${t.or} `)} text={result.sunText ?? t.switched} />
              <Card label={t.moon} value={moon.map(name).join(` ${t.or} `)} text={result.moonText ?? t.switched} />
              <p className="pt-1 text-sm text-ink">{t.more}</p>
              <CTA page={ctaPage(locale, "natal")} cta="home_calc">{t.open}</CTA>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Card({ label, value, text }: { label: string; value: string; text: string }) {
  return (
    <div className="rounded-2xl border border-hairline bg-void/60 p-4">
      <p className="text-[11px] uppercase tracking-[0.18em] text-muted">{label}</p>
      <p className="mt-1 font-display text-lg">{value}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
    </div>
  );
}
