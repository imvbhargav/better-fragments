import { brandPortrait, type SharePreview } from './social';

type CardContent = Pick<SharePreview, 'title' | 'description' | 'label' | 'credits' | 'cover'> & { hostname: string };

function loadImage(path: string) {
  return new Promise<HTMLImageElement | undefined>((resolve) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => resolve(image);
    image.onerror = () => resolve(undefined);
    image.src = path;
  });
}

function drawImage(ctx: CanvasRenderingContext2D, image: HTMLImageElement,
  x: number, y: number, width: number, height: number, radius: number) {
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const cropWidth = width / scale;
  const cropHeight = height / scale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.clip();
  ctx.drawImage(image, (image.naturalWidth - cropWidth) / 2, (image.naturalHeight - cropHeight) / 2,
    cropWidth, cropHeight, x, y, width, height);
  ctx.restore();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number, maxLines: number) {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const joined = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(joined).width > width) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) break;
    } else {
      line = joined;
    }
  }
  const overflow = lines.length === maxLines;
  if (!overflow && line) lines.push(line);
  return lines.map((value, index) => {
    if ((overflow && index === maxLines - 1) || ctx.measureText(value).width > width) {
      const characters = Array.from(value);
      while (characters.length && ctx.measureText(`${characters.join('').trimEnd()}…`).width > width) characters.pop();
      return `${characters.join('').trimEnd()}…`;
    }
    return value;
  });
}

export async function renderShareCard(canvas: HTMLCanvasElement, content: CardContent) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable');

  const styles = getComputedStyle(canvas);
  const token = (name: string) => styles.getPropertyValue(name).trim();
  const sans = token('--sans');
  const reading = token('--reading');
  const creditsFont = `550 33px ${sans}`;
  const [logo, cover] = await Promise.all([
    loadImage(brandPortrait),
    content.cover ? loadImage(content.cover) : undefined,
    document.fonts.load(`750 72px ${sans}`, `${content.title} ${content.label} Between Fragments`),
    document.fonts.load(`400 42px ${reading}`, content.description),
    content.credits ? document.fonts.load(creditsFont, content.credits) : undefined
  ]);

  const { width, height } = canvas;
  const accent = token('--accent');
  const frame = 12;
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(frame, frame, width - 2 * frame, height - 2 * frame, 30);
  ctx.clip();
  ctx.fillStyle = token('--bg');
  ctx.fillRect(0, 0, width, height);
  if (cover) {
    drawImage(ctx, cover, frame, frame, width - 2 * frame, height - 2 * frame, 30);
    const shade = ctx.createLinearGradient(0, frame, 0, height - frame);
    shade.addColorStop(0, 'rgba(17, 17, 16, .66)');
    shade.addColorStop(.26, 'rgba(17, 17, 16, .33)');
    shade.addColorStop(.5, 'rgba(17, 17, 16, .83)');
    shade.addColorStop(1, 'rgba(17, 17, 16, .98)');
    ctx.fillStyle = shade;
    ctx.fillRect(frame, frame, width - 2 * frame, height - 2 * frame);
  }
  ctx.textBaseline = 'top';

  const inset = 74;
  const textWidth = width - 2 * inset;
  const headingFont = `750 82px ${sans}`;
  const excerptFont = `400 43px ${reading}`;
  const titleLineHeight = 84;
  const creditsLineHeight = 38;
  const excerptLineHeight = 47;
  ctx.font = headingFont;
  const titleLines = wrapText(ctx, content.title, textWidth, 2);
  ctx.font = creditsFont;
  const creditsLines = content.credits ? wrapText(ctx, content.credits, textWidth, 2) : [];
  ctx.font = excerptFont;
  const excerptLines = wrapText(ctx, content.description, textWidth, 3);
  const excerptTop = height - 96 - excerptLines.length * excerptLineHeight;
  const creditsTop = excerptTop - 18 - creditsLines.length * creditsLineHeight;
  const titleTop = creditsTop - titleLines.length * titleLineHeight - (creditsLines.length ? 8 : 0);

  if (logo) drawImage(ctx, logo, inset, 61, 54, 54, 14);
  ctx.fillStyle = token('--ink');
  ctx.font = `750 38px ${sans}`;
  ctx.fillText('Between Fragments', logo ? inset + 72 : inset, 67);

  ctx.fillStyle = accent;
  ctx.font = `750 36px ${sans}`;
  const [label] = wrapText(ctx, content.label, textWidth, 1);
  if (label) ctx.fillText(label, inset, titleTop - 50);

  ctx.fillStyle = token('--ink');
  ctx.font = headingFont;
  titleLines.forEach((line, index) => ctx.fillText(line, inset, titleTop + index * titleLineHeight));

  ctx.fillStyle = token('--muted');
  ctx.font = creditsFont;
  creditsLines.forEach((line, index) => ctx.fillText(line, inset, creditsTop + index * creditsLineHeight));

  ctx.font = excerptFont;
  excerptLines.forEach((line, index) => ctx.fillText(line, inset, excerptTop + index * excerptLineHeight));

  ctx.fillStyle = accent;
  ctx.fillRect(inset, height - 63, 46, 4);
  ctx.font = `600 31px ${sans}`;
  ctx.fillStyle = token('--muted');
  const [hostname] = wrapText(ctx, content.hostname, textWidth - 64, 1);
  if (hostname) ctx.fillText(hostname, inset + 64, height - 80);
  ctx.restore();
}
