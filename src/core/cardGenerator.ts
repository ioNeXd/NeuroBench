import type { LocaleDictionary } from './i18n';
import { PILLAR_ORDER, type AccountProfile, type PeriodSummary } from './types';

export function generateShareableCardDataUrl(
  account: AccountProfile,
  summary: PeriodSummary,
  dict: LocaleDictionary,
): string {
  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background obsidian gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#07090E');
  bg.addColorStop(1, '#0F172A');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Outer crisp hairline border
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, width - 56, height - 56);

  // Header brand emblem (calibrated hexagonal neural prism)
  const lx0 = 84;
  const ly0 = 78;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const px = lx0 + Math.cos(a) * 16;
    const py = ly0 + Math.sin(a) * 16;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.strokeStyle = '#06B6D4';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lx0, ly0, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = '#E6EDF5';
  ctx.fill();

  const uiFont =
    account.fontMode === 'hyperlegible'
      ? '"Atkinson Hyperlegible", "Plus Jakarta Sans", system-ui, sans-serif'
      : '"Plus Jakarta Sans", system-ui, sans-serif';
  const monoFont = '"JetBrains Mono", monospace';

  ctx.fillStyle = '#06B6D4';
  ctx.font = `700 22px ${uiFont}`;
  ctx.fillText('NEUROBENCH', 112, 86);

  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 18px ${monoFont}`;
  const dateStr = new Date().toLocaleDateString(dict.meta.htmlLang);
  ctx.fillText(
    `${account.displayName}  ·  ${dict.windows[summary.window]}  ·  ${dateStr}`,
    68,
    120,
  );

  // Main KPI block (left)
  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 18px ${uiFont}`;
  ctx.fillText(dict.hub.overallAverage, 68, 200);

  ctx.fillStyle = '#F1F5F9';
  ctx.font = `700 112px ${monoFont}`;
  const avgText = summary.overallAverage !== null ? String(Math.round(summary.overallAverage)) : '--';
  const avgTextWidth = ctx.measureText(avgText).width;
  ctx.fillText(avgText, 64, 314);

  ctx.fillStyle = '#64748B';
  ctx.font = `600 30px ${monoFont}`;
  ctx.fillText('/ 100', 64 + avgTextWidth + 16, 314);

  if (summary.deltaOverall !== null) {
    const sign = summary.deltaOverall >= 0 ? '+' : '';
    ctx.fillStyle = summary.deltaOverall >= 0 ? '#10B981' : '#F43F5E';
    ctx.font = `600 20px ${monoFont}`;
    ctx.fillText(`${sign}${summary.deltaOverall} pts ${dict.hub.vsPrevious}`, 68, 360);
  }

  // Pillar list on bottom left
  let py = 420;
  ctx.font = `500 16px ${uiFont}`;
  for (let i = 0; i < PILLAR_ORDER.length; i++) {
    const pillar = PILLAR_ORDER[i];
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 68 + col * 265;
    const y = py + row * 48;
    const val = summary.pillarAverages[pillar];

    ctx.fillStyle = '#94A3B8';
    ctx.fillText(dict.pillars[pillar], x, y);
    ctx.fillStyle = val !== null ? '#F1F5F9' : '#475569';
    ctx.font = `700 18px ${monoFont}`;
    ctx.fillText(val !== null ? `${val}` : '--', x, y + 22);
    ctx.font = `500 16px ${uiFont}`;
  }

  // Hexagonal Radar Chart (right side)
  const cx = 885;
  const cy = 325;
  const radius = 190;

  for (let ring = 1; ring <= 4; ring++) {
    const r = (radius * ring) / 4;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = ring === 4 ? '#334155' : '#1E293B';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Radial spokes + labels
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (radius + 32);
    const ly = cy + Math.sin(angle) * (radius + 26);
    ctx.fillStyle = '#CBD5E1';
    ctx.font = `600 14px ${uiFont}`;
    ctx.textAlign = 'center';
    ctx.fillText(dict.pillars[PILLAR_ORDER[i]].split(' ')[0], lx, ly + 5);
  }
  ctx.textAlign = 'left';

  // Data polygon
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const val = summary.pillarAverages[PILLAR_ORDER[i]] ?? 0;
    const r = (radius * Math.max(8, val)) / 100;
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(6, 182, 212, 0.24)';
  ctx.fill();
  ctx.strokeStyle = '#06B6D4';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Footer
  ctx.fillStyle = '#64748B';
  ctx.font = `500 14px ${monoFont}`;
  ctx.fillText(
    `${dict.hub.sessionsInPeriod}: ${summary.totalAttempts}  ·  ${dict.hub.activeStreak}: ${summary.streakDays} ${dict.hub.days}`,
    68,
    576,
  );

  return canvas.toDataURL('image/png');
}

export function downloadShareableCard(
  account: AccountProfile,
  summary: PeriodSummary,
  dict: LocaleDictionary,
): void {
  const url = generateShareableCardDataUrl(account, summary, dict);
  if (!url) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = `neurobench-${account.displayName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${summary.window}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function buildTextSummary(
  account: AccountProfile,
  summary: PeriodSummary,
  dict: LocaleDictionary,
): string {
  const avg = summary.overallAverage !== null ? `${summary.overallAverage}/100` : '--';
  const lines = [
    `NeuroBench · ${account.displayName} (${dict.windows[summary.window]})`,
    `${dict.hub.overallAverage}: ${avg} | ${dict.hub.sessionsInPeriod}: ${summary.totalAttempts}`,
    ...PILLAR_ORDER.map((p) => {
      const val = summary.pillarAverages[p];
      return `- ${dict.pillars[p]}: ${val !== null ? `${val}/100` : '--'}`;
    }),
  ];
  return lines.join('\n');
}
