import { useEffect, useState } from 'react';

interface TextScrambleProps {
  text: string;
  /** 0 表示不扰乱；越高扰乱越频繁（对应崩坏阶段） */
  intensity: number;
}

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01';

/**
 * 文字乱码效果（§9.3 阶段 1-2）。
 * 偶发地把个别字符替换为乱码再瞬间恢复。
 */
export function TextScramble({ text, intensity }: TextScrambleProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (intensity <= 0) {
      setDisplay(text);
      return;
    }
    const interval = setInterval(
      () => {
        // 随机决定本次是否扰乱
        if (Math.random() > intensity * 0.15) {
          setDisplay(text);
          return;
        }
        const chars = text.split('');
        const n = Math.max(1, Math.floor(chars.length * 0.12 * intensity));
        for (let i = 0; i < n; i++) {
          const idx = Math.floor(Math.random() * chars.length);
          chars[idx] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(chars.join(''));
        // 瞬间恢复
        setTimeout(() => setDisplay(text), 80);
      },
      Math.max(400, 1500 / intensity),
    );
    return () => clearInterval(interval);
  }, [text, intensity]);

  return <span>{display}</span>;
}
