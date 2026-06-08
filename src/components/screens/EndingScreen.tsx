import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import { ENDINGS } from '@/data/endings';
import { Button } from '@/components/ui';
import { ShareCard } from '@/components/cards';

interface EndingScreenProps {
  onRestart: () => void;
}

export function EndingScreen({ onRestart }: EndingScreenProps) {
  const { t } = useTranslation();
  const state = useGameStore((s) => s.state);
  const abandonGame = useGameStore((s) => s.abandonGame);

  const ending = useMemo(
    () => ENDINGS.find((e) => e.id === state?.endingId),
    [state?.endingId],
  );

  if (!state || !ending) return null;

  const timeline = ending.timelineHighlights(state);

  const handleRestart = () => {
    abandonGame();
    onRestart();
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col gap-8 p-8">
      <div>
        <div className="font-mono text-xs uppercase tracking-widest text-neutral-500">
          {ending.id} · {ending.rarity}
        </div>
        <h1 className="mt-2 text-3xl text-ink">{ending.title}</h1>
        <div className="mt-1 text-sm text-neutral-500">{ending.nameZh}</div>
      </div>

      <div className="flex flex-col gap-3 border-l-2 border-neutral-700 pl-5 text-base leading-relaxed text-neutral-300">
        {ending.body.split('\n').filter(Boolean).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {/* 时间线回顾（§10.4） */}
      <section>
        <h2 className="mb-3 font-mono text-sm tracking-widest text-accent">
          {t('ending.timeline')}
        </h2>
        <ul className="flex flex-col gap-2">
          {timeline.map((h, i) => (
            <li key={i} className="text-sm text-neutral-400">
              — {h}
            </li>
          ))}
        </ul>
      </section>

      {/* 相关研究 */}
      <section>
        <h2 className="mb-3 font-mono text-sm tracking-widest text-accent">
          {t('ending.research')}
        </h2>
        <ul className="flex flex-col gap-2">
          {ending.relatedResearch.map((r, i) => (
            <li key={i} className="text-sm">
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-info underline-offset-2 hover:underline"
              >
                {r.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 分享卡片（§10.5）：Canvas 渲染，可导出 PNG */}
      <section>
        <h2 className="mb-3 font-mono text-sm tracking-widest text-accent">
          {t('ending.share')}
        </h2>
        <ShareCard ending={ending} state={state} />
      </section>

      <Button variant="primary" className="self-start" onClick={handleRestart}>
        {t('ending.restart')}
      </Button>
    </div>
  );
}
