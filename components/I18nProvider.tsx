"use client";

import { ReactNode, useMemo } from "react";
import { I18nContext, dictionaries } from "@/lib/i18n";
import { useSession } from "@/lib/store";

export function I18nProvider({ children }: { children: ReactNode }) {
  const lang = useSession((s) => s.lang);
  const setLang = useSession((s) => s.setLang);

  const value = useMemo(
    () => ({
      lang,
      t: dictionaries[lang],
      setLang,
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
