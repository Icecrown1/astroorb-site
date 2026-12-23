import { calcNatal } from "@/lib/natal";
import { moonForBirth, type MoonDayResult } from "@/lib/moon";
import { composeNatalSummary } from "@/lib/interpret";
import type { Sign } from "@/lib/zodiac";
import type { Locale } from "@/lib/i18n";

export interface HeroResult {
  /** Один знак; два — если Солнце сменило знак именно в этот день. */
  sun: Sign[];
  moon: MoonDayResult;
  /** null, если знак без времени рождения не определить. */
  sunText: string | null;
  moonText: string | null;
}

/** Солнце и Луна только по дате. Если знак менялся в этот день, честно отдаём оба. */
export function heroCalc(dateISO: string, tzHours: number, locale: Locale): HeroResult {
  const sunAt = (time: string) => calcNatal(dateISO, time, tzHours, 0, 0, true).sun.sign;
  const start = sunAt("00:00");
  const end = sunAt("23:59");
  const sun = start.slug === end.slug ? [start] : [start, end];
  const moon = moonForBirth(dateISO, null, tzHours);
  const text = composeNatalSummary(start, moon.kind === "single" ? moon.sign : start, null, locale);
  return {
    sun,
    moon,
    sunText: sun.length === 1 ? text.sun : null,
    moonText: moon.kind === "single" ? text.moon : null,
  };
}
