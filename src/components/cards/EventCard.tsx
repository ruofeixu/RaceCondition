import { useTranslation } from 'react-i18next';
import type { GameEvent } from '@/types';
import { ChoiceButton } from './ChoiceButton';
import { TextScramble } from '@/components/effects';
import { glitchText, type GlitchStage } from '@/engine';

interface EventCardProps {
  event: GameEvent;
  selectedChoiceId?: string;
  glitchStage: number;
  playerCash: number;
  lockedChoiceIds?: Set<string>;
  hiddenChoiceIds?: Set<string>;
  onChoose: (choiceId: string) => void;
}

const TYPE_KEYS: Record<GameEvent['type'], string> = {
  company: 'event.type.company',
  global: 'event.type.global',
  incident: 'event.type.incident',
  negotiation: 'event.type.negotiation',
  meta: '',
};

const TYPE_COLOR: Record<GameEvent['type'], string> = {
  company: 'text-info',
  global: 'text-accent',
  incident: 'text-danger',
  negotiation: 'text-[#a78bfa]',
  meta: 'text-neutral-500',
};

/** 事件卡（§11.3）。 */
export function EventCard({
  event,
  selectedChoiceId,
  glitchStage,
  playerCash,
  lockedChoiceIds,
  hiddenChoiceIds,
  onChoose,
}: EventCardProps) {
  const { t } = useTranslation();
  const paragraphs = event.description.split('\n').filter(Boolean);
  const stage = glitchStage as GlitchStage;
  const titleText = glitchText(event.title, stage, `${event.id}:title`);
  const typeKey = TYPE_KEYS[event.type];

  return (
    <div className="glitch-target flex flex-col gap-4 rounded-lg border border-neutral-800 bg-neutral-950/80 p-5">
      <div className="flex items-center gap-2">
        {typeKey && (
          <span
            className={`font-mono text-[11px] uppercase tracking-widest ${TYPE_COLOR[event.type]}`}
          >
            {t(typeKey)}
          </span>
        )}
        <h3 className="text-lg text-ink">
          {event.type === 'meta' ? (
            <TextScramble text={titleText} intensity={Math.max(1, glitchStage)} />
          ) : (
            titleText
          )}
        </h3>
      </div>

      <div className="flex flex-col gap-2 text-sm leading-relaxed text-neutral-300">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        {event.choices
          .filter((choice) => !hiddenChoiceIds?.has(choice.id))
          .map((choice) => {
            const tooExpensive =
              choice.cost?.cash !== undefined && choice.cost.cash > playerCash;
            return (
              <ChoiceButton
                key={choice.id}
                choice={choice}
                selected={selectedChoiceId === choice.id}
                disabled={tooExpensive}
                locked={lockedChoiceIds?.has(choice.id)}
                displayText={glitchText(
                  choice.text,
                  stage,
                  `${event.id}:${choice.id}`,
                )}
                onSelect={() => onChoose(choice.id)}
              />
            );
          })}
      </div>
    </div>
  );
}
