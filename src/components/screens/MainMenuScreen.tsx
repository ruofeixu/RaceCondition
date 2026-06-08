import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui';
import { useGameStore } from '@/stores';
import { hasSave } from '@/utils/persist';

interface MainMenuScreenProps {
  onPlay: () => void;
  onSettings: () => void;
}

export function MainMenuScreen({ onPlay, onSettings }: MainMenuScreenProps) {
  const { t } = useTranslation();
  const newGame = useGameStore((s) => s.newGame);
  const continueGame = useGameStore((s) => s.continueGame);
  const canContinue = hasSave();

  const handleNew = () => {
    newGame();
    onPlay();
  };

  const handleContinue = () => {
    if (continueGame()) onPlay();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-10 p-6">
      <div className="text-center">
        <h1 className="font-mono text-5xl font-bold tracking-tighter text-accent">
          {t('app.title')}
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-400">
          {t('app.tagline')}
        </p>
      </div>

      <div className="flex w-56 flex-col gap-3">
        <Button variant="primary" onClick={handleNew}>
          {t('menu.newGame')}
        </Button>
        {canContinue && (
          <Button variant="ghost" onClick={handleContinue}>
            {t('menu.continue')}
          </Button>
        )}
        <Button variant="ghost" onClick={onSettings}>
          {t('menu.settings')}
        </Button>
      </div>

      <p className="max-w-sm text-center text-[11px] leading-relaxed text-neutral-600">
        {t('menu.disclaimer')}
      </p>
    </div>
  );
}
