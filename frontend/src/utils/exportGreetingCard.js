function extractGradientColors(gradientString, fallbackStart, fallbackEnd) {
  if (!gradientString) {
    return [fallbackStart, fallbackEnd];
  }
  const matches = gradientString.match(/#[0-9A-Fa-f]{6}/g);
  if (matches && matches.length >= 2) {
    return [matches[0], matches[1]];
  }
  if (matches && matches.length === 1) {
    return [matches[0], matches[0]];
  }
  return [fallbackStart, fallbackEnd];
}

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = text.split('\n');
  const lines = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }

    let currentLine = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const testLine = `${currentLine} ${words[i]}`;
      if (ctx.measureText(testLine).width <= maxWidth) {
        currentLine = testLine;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }

  return lines;
}

export function downloadGreetingCardAsPng({
  card,
  recipientName,
  message,
  senderName,
  fontOption,
  textColor,
  backgroundOption,
}) {
  const width = 1000;
  const height = 1280;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const theme = card.theme || {};
  const activeGradient = backgroundOption.gradient || theme.gradient;
  const [startColor, endColor] = extractGradientColors(
    activeGradient,
    backgroundOption.startColor || '#FFF3E6',
    backgroundOption.endColor || '#FDE2D2'
  );
  const borderColor = backgroundOption.borderColor || theme.borderColor || '#E8D5C4';
  const accentColor = theme.accent || '#D96B43';
  const resolvedTextColor = textColor || theme.textColor || '#26232B';
  const categoryName = (card.category?.name || 'GREETING').toUpperCase();

  // Outer card gradient background
  const bgGradient = ctx.createLinearGradient(0, 0, width, height);
  bgGradient.addColorStop(0, startColor);
  bgGradient.addColorStop(1, endColor);
  drawRoundedRect(ctx, 24, 24, width - 48, height - 48, 44);
  ctx.fillStyle = bgGradient;
  ctx.fill();

  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  ctx.stroke();

  // Inner dashed decorative frame
  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = borderColor;
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 32);
  ctx.stroke();
  ctx.restore();

  // Category tag pill
  ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
  const pillTextWidth = ctx.measureText(categoryName).width;
  const pillWidth = pillTextWidth + 52;
  drawRoundedRect(ctx, 100, 100, pillWidth, 50, 25);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.fill();

  ctx.fillStyle = accentColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(categoryName, 126, 126);

  // Top-right ornament
  ctx.font = '40px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(theme.ornament || '✨', width - 104, 128);

  // Center emoji & card title
  ctx.textAlign = 'center';
  ctx.font = '88px system-ui, sans-serif';
  ctx.fillText(theme.emoji || '💌', width / 2, 265);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(card.title, width / 2, 355, width - 180);

  // Letter card box
  const boxX = 104;
  const boxY = 420;
  const boxW = width - 208;
  const boxH = 620;
  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();

  // Salutation
  const displayRecipient = recipientName.trim() || 'Dear Friend';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = resolvedTextColor;
  ctx.font = `bold 34px ${fontOption.canvasFont}`;
  ctx.fillText(`Dear ${displayRecipient},`, boxX + 48, boxY + 52, boxW - 96);

  // Personalized message
  const displayMessage = message.trim() || card.defaultMessage;
  ctx.font = `${fontOption.canvasSize}px ${fontOption.canvasFont}`;
  const lines = wrapTextLines(ctx, displayMessage, boxW - 96);
  const lineHeight = Math.round(fontOption.canvasSize * 1.55);
  let cursorY = boxY + 124;

  for (const line of lines) {
    if (cursorY + lineHeight > boxY + boxH - 36) break;
    ctx.fillText(line, boxX + 48, cursorY);
    cursorY += lineHeight;
  }

  // Signature
  const displaySender = senderName.trim() || 'Someone who cares';
  ctx.textAlign = 'right';
  ctx.fillStyle = resolvedTextColor;
  ctx.globalAlpha = 0.78;
  ctx.font = '24px system-ui, -apple-system, sans-serif';
  ctx.fillText('With warmest wishes,', width - 110, 1086);

  ctx.globalAlpha = 1;
  ctx.fillStyle = accentColor;
  ctx.font = 'italic bold 42px Georgia, serif';
  ctx.fillText(displaySender, width - 110, 1126, width - 220);

  // Trigger browser download
  const safeFileName = card.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const link = document.createElement('a');
  link.download = `${safeFileName || 'greeting'}-card.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
