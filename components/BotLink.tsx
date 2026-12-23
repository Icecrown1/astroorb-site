"use client";

import { deepLink } from "@/lib/site";
import { trackCta } from "@/lib/track";

/** Текстовая ссылка в Mini App: та же метка и та же цель, что у кнопки CTA. */
export default function BotLink({
  page,
  cta,
  className,
  children,
}: {
  page: string;
  cta: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a href={deepLink(page, cta)} onClick={() => trackCta(page, cta)} className={className}>
      {children}
    </a>
  );
}
