import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { useSettingsStore } from '@/stores';
import i18n from '@/utils/i18n';
import type { GlitchIntensity } from '@/engine';

interface SettingsScreenProps {
  onBack: () => void;
}

const GLITCH_OPTIONS: { value: GlitchIntensity; labelKey: string }[] = [
  { value: 'off', labelKey: 'settings.glitch.off' },
  { value: 'low', labelKey: 'settings.glitch.low' },
  { value: 'full', labelKey: 'settings.glitch.full' },
];

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { t } = useTranslation();
  const settings = useSettingsStore();

  const setLanguage = (lang: 'zh-CN' | 'en-US') => {
    settings.setLanguage(lang);
    void i18n.changeLanguage(lang);
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col gap-6 p-8">
      <h1 className="font-mono text-2xl text-accent">{t('menu.settings')}</h1>

      <Row label={t('settings.language')}>
        <div className="flex gap-2">
          <Toggle
            active={settings.language === 'zh-CN'}
            onClick={() => setLanguage('zh-CN')}
          >
            中文
          </Toggle>
          <Toggle
            active={settings.language === 'en-US'}
            onClick={() => setLanguage('en-US')}
          >
            English
          </Toggle>
        </div>
      </Row>

      <Row label={t('settings.sound')}>
        <Toggle
          active={settings.sound}
          onClick={() => settings.setSound(!settings.sound)}
        >
          {settings.sound ? t('settings.on') : t('settings.off')}
        </Toggle>
      </Row>

      <Row label={t('settings.glitch')}>
        <div className="flex gap-2">
          {GLITCH_OPTIONS.map((o) => (
            <Toggle
              key={o.value}
              active={settings.glitchIntensity === o.value}
              onClick={() => settings.setGlitchIntensity(o.value)}
            >
              {t(o.labelKey)}
            </Toggle>
          ))}
        </div>
      </Row>

      <Row label={t('settings.highContrast')}>
        <Toggle
          active={settings.highContrast}
          onClick={() => settings.setHighContrast(!settings.highContrast)}
        >
          {settings.highContrast ? t('settings.on') : t('settings.off')}
        </Toggle>
      </Row>

      <Button variant="ghost" className="mt-4 self-start" onClick={onBack}>
        {t('settings.back')}
      </Button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
      <span className="text-sm text-neutral-300">{label}</span>
      {children}
    </div>
  );
}

function Toggle({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded border px-3 py-1 font-mono text-xs transition ${
        active
          ? 'border-accent text-accent'
          : 'border-neutral-700 text-neutral-400 hover:border-neutral-500'
      }`}
    >
      {children}
    </button>
  );
}
