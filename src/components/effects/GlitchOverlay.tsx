import { useEffect } from 'react';
import type { GlitchStage } from '@/engine';

interface GlitchOverlayProps {
  stage: GlitchStage;
}

/**
 * 全局崩坏叠加层（§9）。
 * 把当前阶段写入 <body data-glitch-stage>，由 glitch.css 驱动视觉效果，
 * 并在阶段 3+ 叠加扫描线。
 */
export function GlitchOverlay({ stage }: GlitchOverlayProps) {
  useEffect(() => {
    document.body.setAttribute('data-glitch-stage', String(stage));
    return () => {
      document.body.removeAttribute('data-glitch-stage');
    };
  }, [stage]);

  if (stage < 3) return null;
  return <div className="glitch-scanlines" aria-hidden />;
}
