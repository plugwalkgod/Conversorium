import { cookies } from 'next/headers';
import { DEFAULT_LANG } from './i18n';

// Language chosen by the visitor (saved in the "lang" cookie). English by default.
export async function getServerLang() {
  const jar = await cookies();
  return jar.get('lang')?.value === 'es' ? 'es' : DEFAULT_LANG;
}

// Builds page metadata in the visitor's language.
export function localizedMetadata(en, es) {
  return async () => ((await getServerLang()) === 'es' ? es : en);
}
