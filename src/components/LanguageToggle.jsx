import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';

/**
 * Crisp top-bar EN / DE language toggle button supporting dark, winter-advent, and light 2027 themes.
 */
export default function LanguageToggle({ variant = 'light' }) {
  const { lang, setLang } = useLanguage();

  const containerCls =
    variant === 'dark'
      ? 'bg-white/10 border-white/20 text-white'
      : variant === 'advent'
        ? 'bg-white/90 border-[#cde0ef] text-[#0c2138]'
        : 'bg-[#f1f5f9] border-[#cbd5e1] text-[#0f172a]';

  const activeCls =
    variant === 'dark'
      ? 'bg-[#d4a548] text-[#0b172a] font-bold shadow-xs'
      : variant === 'advent'
        ? 'bg-[#0c2138] text-[#f2d68d] font-bold shadow-xs'
        : 'bg-[#1d4ed8] text-white font-bold shadow-xs';

  const inactiveCls =
    variant === 'dark'
      ? 'text-[#cbd5e1] hover:text-white'
      : 'text-[#64748b] hover:text-[#0f172a]';

  return (
    <div
      role="group"
      aria-label={lang === 'en' ? 'Switch language' : 'Sprache wechseln'}
      className={`inline-flex items-center gap-0.5 p-0.5 rounded-lg border text-xs select-none ${containerCls}`}
    >
      <Globe className="w-3.5 h-3.5 mx-1.5 opacity-75 shrink-0" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer leading-none ${
          lang === 'en' ? activeCls : inactiveCls
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('de')}
        aria-pressed={lang === 'de'}
        className={`px-2 py-1 rounded-md transition-colors cursor-pointer leading-none ${
          lang === 'de' ? activeCls : inactiveCls
        }`}
      >
        DE
      </button>
    </div>
  );
}
