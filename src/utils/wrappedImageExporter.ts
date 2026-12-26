import type { TripSummary } from './tripAnalytics';

export interface WrappedCardInput {
  readonly excursionName: string;
  readonly date: string;
  readonly summary: TripSummary;
  readonly wishlistEnabled: boolean;
}

const CANVAS_WIDTH = 1080;
const CANVAS_HEIGHT = 1920;

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number): void {
  const half = size / 2;
  ctx.save();
  ctx.translate(cx - half, cy - half);
  const scale = size / 192;
  ctx.scale(scale, scale);

  drawRoundedRect(ctx, 0, 0, 192, 192, 46);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(36, 116);
  ctx.bezierCurveTo(60, 54, 114, 48, 156, 108);
  ctx.strokeStyle = '#F97316';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(36, 136);
  ctx.bezierCurveTo(62, 118, 86, 150, 112, 134);
  ctx.bezierCurveTo(130, 123, 144, 128, 156, 136);
  ctx.strokeStyle = '#14B8A6';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(132, 58, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE68A';
  ctx.fill();
  ctx.restore();
}

export async function renderWrappedCanvasBlob(input: WrappedCardInput): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo inicializar el lienzo.');
  }

  // Fondo vertical degradado de alta definicion (1080x1920)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  bgGrad.addColorStop(0, '#0B1220');
  bgGrad.addColorStop(0.5, '#0F2537');
  bgGrad.addColorStop(1, '#0A333A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const glowCoral = ctx.createRadialGradient(920, 260, 20, 920, 260, 560);
  glowCoral.addColorStop(0, 'rgba(249,115,22,0.34)');
  glowCoral.addColorStop(1, 'rgba(249,115,22,0)');
  ctx.fillStyle = glowCoral;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const glowTeal = ctx.createRadialGradient(140, 1560, 40, 140, 1560, 620);
  glowTeal.addColorStop(0, 'rgba(20,184,166,0.32)');
  glowTeal.addColorStop(1, 'rgba(20,184,166,0)');
  ctx.fillStyle = glowTeal;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  // Anillos geometricos sutiles
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(540, 860, 440, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(540, 860, 560, 0, Math.PI * 2);
  ctx.stroke();

  // Emblema + cabecera
  drawEmblem(ctx, 540, 220, 128);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#5EEAD4';
  ctx.font = '700 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('RESUMEN DE LA JORNADA', 540, 350);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 66px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(input.excursionName.slice(0, 26), 540, 434);

  ctx.fillStyle = 'rgba(226,232,240,0.72)';
  ctx.font = '600 30px "Space Grotesk", sans-serif';
  ctx.fillText(input.date, 540, 488);

  // Metricas principales
  const metrics = [
    {
      value: `${input.summary.uniqueVisitedCount}`,
      label: `de ${input.summary.totalCatalogCount} juegos`,
    },
    {
      value: `${input.summary.totalRidesCount}`,
      label: 'subidas totales',
    },
    {
      value: input.summary.overallAverage !== null
        ? input.summary.overallAverage.toFixed(1)
        : '-',
      label: 'promedio',
    },
  ];

  drawRoundedRect(ctx, 84, 570, 912, 236, 40);
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.stroke();

  metrics.forEach((metric, index) => {
    const x = 84 + 152 + index * 304;
    ctx.fillStyle = index === 1 ? '#FB923C' : index === 2 ? '#5EEAD4' : '#FFFFFF';
    ctx.font = '700 84px "Space Grotesk", sans-serif';
    ctx.fillText(metric.value, x, 696);

    ctx.fillStyle = 'rgba(226,232,240,0.75)';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(metric.label, x, 750);
  });

  // Top 3
  let cursorY = 910;
  if (input.summary.topRides.length > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(226,232,240,0.6)';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MEJOR PUNTUADOS', 96, cursorY);
    cursorY += 36;

    input.summary.topRides.slice(0, 3).forEach((item, index) => {
      drawRoundedRect(ctx, 84, cursorY, 912, 114, 28);
      ctx.fillStyle = index === 0 ? 'rgba(249,115,22,0.18)' : 'rgba(255,255,255,0.06)';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = index === 0 ? '#FDE68A' : 'rgba(255,255,255,0.65)';
      ctx.font = '700 40px "Space Grotesk", sans-serif';
      ctx.fillText(`${index + 1}`, 148, cursorY + 70);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(item.ride.name.slice(0, 24), 210, cursorY + 70);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#5EEAD4';
      ctx.font = '700 44px "Space Grotesk", sans-serif';
      ctx.fillText(item.score.toFixed(1), 948, cursorY + 72);

      cursorY += 136;
    });
  }

  // Destacado mas repetido
  if (input.summary.mostRepeated) {
    cursorY += 34;
    drawRoundedRect(ctx, 84, cursorY, 912, 134, 32);
    ctx.fillStyle = 'rgba(20,184,166,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(94,234,212,0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#99F6E4';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MÁS REPETIDO', 128, cursorY + 52);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 40px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(input.summary.mostRepeated.ride.name.slice(0, 22), 128, cursorY + 102);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 54px "Space Grotesk", sans-serif';
    ctx.fillText(`x${input.summary.mostRepeated.visitCount}`, 948, cursorY + 88);
    cursorY += 168;
  }

  // Wishlist (si esta habilitada)
  if (input.wishlistEnabled && input.summary.wishlistItems.length > 0 && cursorY < 1600) {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(248,250,252,0.85)';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      `Wishlist completada: ${input.summary.wishlistCompleted}/${input.summary.wishlistItems.length}`,
      540,
      Math.max(cursorY + 46, 1600),
    );
  }

  // Pie de pagina minimalista
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Parque de la Costa', 540, 1790);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('No se pudo exportar la imagen.'));
      }
    }, 'image/png');
  });
}

export async function downloadWrappedImage(input: WrappedCardInput): Promise<void> {
  const blob = await renderWrappedCanvasBlob(input);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `parque-de-la-costa-${input.date}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
