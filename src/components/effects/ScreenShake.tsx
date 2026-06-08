import { useEffect, useState, type ReactNode } from 'react';

interface ScreenShakeProps {
  /** 触发抖动的依赖项变化时抖一次（如 incident 发生） */
  trigger: unknown;
  enabled: boolean;
  children: ReactNode;
}

/** 屏幕抖动（incident / 严重事件时短暂触发，§9）。 */
export function ScreenShake({ trigger, enabled, children }: ScreenShakeProps) {
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setShaking(true);
    const t = setTimeout(() => setShaking(false), 400);
    return () => clearTimeout(t);
  }, [trigger, enabled]);

  return (
    <div
      style={
        shaking
          ? { animation: 'glitch-shift 0.1s 4 steps(1)' }
          : undefined
      }
    >
      {children}
    </div>
  );
}
