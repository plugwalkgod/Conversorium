'use client';
import { createContext, useCallback, useContext, useState } from 'react';
import { useRouter } from 'next/navigation';

const LangContext = createContext({ lang: 'en', setLang: () => {}, t: en => en });

export function LangProvider({ initial, children }) {
  const [lang, setLangState] = useState(initial);
  const router = useRouter();
  const setLang = useCallback(l => {
    document.cookie = 'lang=' + l + '; path=/; max-age=31536000; samesite=lax';
    document.documentElement.lang = l;
    setLangState(l);
    router.refresh();
  }, [router]);
  const t = useCallback((en, es) => (lang === 'es' ? es : en), [lang]);
  return <LangContext.Provider value={{ lang, setLang, t }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);
