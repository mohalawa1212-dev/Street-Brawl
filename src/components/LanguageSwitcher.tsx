import { LANGUAGE_LIST, type Language } from '../game/i18n';

interface LanguageSwitcherProps {
  value: Language;
  onChange: (lang: Language) => void;
  compact?: boolean;
}

export function LanguageSwitcher({ value, onChange, compact = false }: LanguageSwitcherProps) {
  return (
    <div
      dir="ltr"
      className={`inline-flex items-center gap-1 rounded-lg bg-[#FFF7E6] ${
        compact ? 'p-0.5 comic-panel-sm' : 'p-1 comic-panel'
      }`}
      role="group"
      aria-label="Language"
    >
      {LANGUAGE_LIST.map((lang) => {
        const active = lang.id === value;
        return (
          <button
            key={lang.id}
            type="button"
            onClick={() => onChange(lang.id)}
            title={lang.nativeLabel}
            className={`rounded-md font-extrabold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              compact ? 'px-2 py-1 text-[11px]' : 'px-3 py-1 text-xs'
            } ${
              active
                ? 'bg-[#141118] text-[#FACC15]'
                : 'text-[#141118] hover:bg-[#FDE68A]'
            }`}
          >
            {lang.shortLabel}
          </button>
        );
      })}
    </div>
  );
}
