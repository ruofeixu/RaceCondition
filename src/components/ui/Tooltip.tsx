import { useState, type ReactNode } from 'react';

interface TooltipProps {
  content: ReactNode;
  children: ReactNode;
}

/** 悬停提示。给方向感但不暴露具体数值（§11.4）。 */
export function Tooltip({ content, children }: TooltipProps) {
  const [show, setShow] = useState(false);
  if (!content) return <>{children}</>;
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <span className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-56 -translate-x-1/2 rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-xs text-neutral-300 shadow-lg">
          {content}
        </span>
      )}
    </span>
  );
}
