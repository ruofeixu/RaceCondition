import { useCallback, useEffect, useRef } from 'react';
import type { Ending, GameState } from '@/types';
import { quarterLabel } from '@/engine';

interface ShareCardProps {
  ending: Ending;
  state: GameState;
}

const W = 1080;
const H = 1080;

const COLORS = {
  bg: '#0a0a0a',
  panel: '#111111',
  ink: '#e5e5e5',
  sub: '#8a8a8a',
  faint: '#5a5a5a',
  accent: '#00ff9d',
  warn: '#ff6b6b',
  danger: '#ff003c',
  info: '#4ecdc4',
} as const;

const RARITY_COLOR: Record<Ending['rarity'], string> = {
  common: COLORS.sub,
  uncommon: COLORS.info,
  rare: COLORS.accent,
  secret: COLORS.danger,
};

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  for (const rawLine of text.split('\n')) {
    if (rawLine.trim() === '') {
      lines.push('');
      continue;
    }
    let current = '';
    // 中文按字符断行，英文按词；这里统一逐字符累积，兼顾中英
    for (const ch of rawLine) {
      const test = current + ch;
      if (ctx.measureText(test).width > maxWidth && current !== '') {
        lines.push(current);
        current = ch;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function riskColor(risk: number): string {
  if (risk >= 90) return COLORS.danger;
  if (risk >= 70) return COLORS.warn;
  return COLORS.accent;
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  ending: Ending,
  state: GameState,
) {
  const p = state.player;
  const g = state.global;

  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, W, H);

  // 细边框
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  const PAD = 80;

  // 顶栏：标题与结局编号
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.accent;
  ctx.font = '600 30px "JetBrains Mono", monospace';
  ctx.fillText('RACE CONDITION', PAD, 130);

  ctx.fillStyle = RARITY_COLOR[ending.rarity];
  ctx.font = '500 26px "JetBrains Mono", monospace';
  const tag = `${ending.id} · ${ending.rarity.toUpperCase()}`;
  ctx.textAlign = 'right';
  ctx.fillText(tag, W - PAD, 130);
  ctx.textAlign = 'left';

  // 分隔线
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PAD, 160);
  ctx.lineTo(W - PAD, 160);
  ctx.stroke();

  // 结局大标题
  ctx.fillStyle = COLORS.ink;
  ctx.font = '700 96px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText(ending.title, PAD, 290);

  ctx.fillStyle = COLORS.sub;
  ctx.font = '400 36px Inter, "Noto Sans SC", sans-serif';
  ctx.fillText(ending.nameZh, PAD, 345);

  // 分享文案（取首段，自动换行）
  ctx.fillStyle = COLORS.faint;
  ctx.font = '400 30px Inter, "Noto Sans SC", sans-serif';
  const firstPara = ending.shareCardText.split('\n').filter(Boolean)[0] ?? '';
  const paraLines = wrapText(ctx, firstPara, W - PAD * 2).slice(0, 3);
  let py = 420;
  for (const line of paraLines) {
    ctx.fillText(line, PAD, py);
    py += 44;
  }

  // 统计区
  const statsTop = 560;
  const stats: { label: string; value: string; color: string }[] = [
    { label: '到达', value: quarterLabel(state.currentTurn), color: COLORS.ink },
    {
      label: '能力',
      value: String(Math.round(p.capability)),
      color: COLORS.info,
    },
    {
      label: '对齐',
      value: String(Math.round(p.alignment)),
      color: COLORS.accent,
    },
    {
      label: '治理',
      value: String(Math.round(p.governance)),
      color: COLORS.info,
    },
    {
      label: '公信力',
      value: String(Math.round(p.publicTrust)),
      color: COLORS.ink,
    },
    {
      label: '全球风险',
      value: String(Math.round(g.globalRiskIndex)),
      color: riskColor(g.globalRiskIndex),
    },
  ];

  const cols = 3;
  const cellW = (W - PAD * 2) / cols;
  const cellH = 150;
  stats.forEach((s, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = PAD + col * cellW;
    const y = statsTop + row * cellH;

    ctx.fillStyle = COLORS.panel;
    ctx.fillRect(x, y, cellW - 20, cellH - 20);

    ctx.fillStyle = COLORS.faint;
    ctx.font = '400 26px "JetBrains Mono", monospace';
    ctx.fillText(s.label, x + 24, y + 50);

    ctx.fillStyle = s.color;
    ctx.font = '700 64px "JetBrains Mono", monospace';
    ctx.fillText(s.value, x + 24, y + 110);
  });

  // 底栏
  ctx.strokeStyle = '#2a2a2a';
  ctx.beginPath();
  ctx.moveTo(PAD, H - 130);
  ctx.lineTo(W - PAD, H - 130);
  ctx.stroke();

  ctx.fillStyle = COLORS.faint;
  ctx.font = '400 24px "JetBrains Mono", monospace';
  ctx.fillText(`SEED ${state.seed}`, PAD, H - 90);

  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.sub;
  ctx.fillText('一场关于 AI 军备竞赛的推演', W - PAD, H - 90);
  ctx.textAlign = 'left';
}

/**
 * 结局分享卡（§10.5）。
 * 用 Canvas 2D 绘制，画布本身即预览（单一数据源），可一键导出 PNG。
 * 零外部依赖。
 */
export function ShareCard({ ending, state }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawCard(ctx, ending, state);
  }, [ending, state]);

  const handleDownload = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `race-condition-${ending.id}-${state.seed}.png`;
      a.click();
      URL.revokeObjectURL(url);
    }, 'image/png');
  }, [ending.id, state.seed]);

  const handleCopyText = useCallback(() => {
    void navigator.clipboard?.writeText(ending.shareCardText);
  }, [ending.shareCardText]);

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        className="w-full max-w-md self-center rounded-lg border border-neutral-800"
        aria-label={`${ending.title} 分享卡`}
      />
      <div className="flex gap-3 self-center">
        <button
          type="button"
          onClick={handleDownload}
          className="rounded border border-accent/50 px-4 py-2 font-mono text-xs text-accent hover:bg-accent/10"
        >
          下载分享卡 (PNG)
        </button>
        <button
          type="button"
          onClick={handleCopyText}
          className="rounded border border-neutral-700 px-4 py-2 font-mono text-xs text-neutral-300 hover:border-neutral-500"
        >
          复制文案
        </button>
      </div>
    </div>
  );
}
