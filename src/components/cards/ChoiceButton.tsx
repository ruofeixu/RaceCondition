import { useTranslation } from 'react-i18next';
import type { Choice } from '@/types';
import { Tooltip } from '@/components/ui';

interface ChoiceButtonProps {
  choice: Choice;
  selected: boolean;
  disabled?: boolean;
  locked?: boolean;
  displayText?: string;
  onSelect: () => void;
}

/** 事件选项按钮。 */
export function ChoiceButton({
  choice,
  selected,
  disabled,
  locked,
  displayText,
  onSelect,
}: ChoiceButtonProps) {
  const { t } = useTranslation();
  const isDisabled = disabled || locked;
  const button = (
    <button
      onClick={onSelect}
      disabled={isDisabled}
      className={`w-full rounded border px-4 py-3 text-left text-sm transition ${
        selected
          ? 'border-accent bg-accent/10 text-accent'
          : 'border-neutral-700 text-ink hover:border-neutral-500 hover:bg-white/5'
      } ${locked ? 'glitch-locked' : ''} disabled:cursor-not-allowed disabled:opacity-40`}
    >
      <div className="flex items-center justify-between gap-2">
        <span>{displayText ?? choice.text}</span>
        {locked ? (
          <span className="shrink-0 font-mono text-xs text-danger">⛔</span>
        ) : choice.cost?.cash ? (
          <span className="shrink-0 font-mono text-xs text-warn">
            -${choice.cost.cash}M
          </span>
        ) : null}
      </div>
    </button>
  );

  if (locked) {
    return (
      <Tooltip content={t('choice.errPermissionDenied')}>
        <div className="w-full">{button}</div>
      </Tooltip>
    );
  }

  return choice.hint ? (
    <Tooltip content={choice.hint}>
      <div className="w-full">{button}</div>
    </Tooltip>
  ) : (
    button
  );
}
