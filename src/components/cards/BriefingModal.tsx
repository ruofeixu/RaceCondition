import { useTranslation } from 'react-i18next';
import { Modal } from '@/components/ui';
import { apForTurn } from '@/engine';

interface BriefingModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * 首回合最小化新手引导（§阶段 4）。
 * 仅在第 1 回合且无历史记录时显示，介绍 AP / 事件 / 不可逆性 / Elena。
 */
export function BriefingModal({ open, onClose }: BriefingModalProps) {
  const { t } = useTranslation();
  const ap = apForTurn(1);

  const sections = [
    { title: t('briefing.ap.title'), body: t('briefing.ap.body', { ap }) },
    { title: t('briefing.events.title'), body: t('briefing.events.body') },
    {
      title: t('briefing.irreversible.title'),
      body: t('briefing.irreversible.body'),
    },
    { title: 'Elena', body: t('briefing.elena.body') },
  ];

  return (
    <Modal open={open} onClose={onClose} dismissable={false}>
      <div className="flex flex-col gap-5">
        <div>
          <h2 className="font-mono text-lg tracking-widest text-accent">
            {t('briefing.title')}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            {t('briefing.intro')}
          </p>
        </div>

        {sections.map((s) => (
          <div key={s.title} className="border-l-2 border-neutral-700 pl-4">
            <h3 className="font-mono text-xs tracking-widest text-neutral-300 uppercase">
              {s.title}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-neutral-400">
              {s.body}
            </p>
          </div>
        ))}

        <button
          type="button"
          onClick={onClose}
          className="mt-2 w-full rounded border border-accent py-2.5 font-mono text-sm text-accent transition-colors hover:bg-accent/10"
        >
          {t('briefing.start')}
        </button>
      </div>
    </Modal>
  );
}
