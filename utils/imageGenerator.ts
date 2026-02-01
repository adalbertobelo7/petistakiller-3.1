
export function generateStoriesImage(text: string, _unusedIsLight: boolean): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject("Canvas context not found");

    // Fundo sempre escuro para manter a cor das letras consistente (Amarelo)
    const gradient = ctx.createLinearGradient(0, 0, 0, 1920);
    gradient.addColorStop(0, '#1a1a1a');
    gradient.addColorStop(1, '#050505');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1080, 1920);

    // Barras decorativas
    ctx.fillStyle = '#0059B2'; // Azul
    ctx.fillRect(0, 0, 1080, 30);
    ctx.fillStyle = '#FFD700'; // Amarelo
    ctx.fillRect(0, 1890, 1080, 30);

    // Estilização do texto (Sempre Amarelo)
    const textColor = '#FFD700'; 
    const maxW = 860;
    const fontBase = 82;
    ctx.font = `black ${fontBase}px "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Sombra para impacto
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 6;

    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    words.forEach(word => {
      const testLine = currentLine + word + ' ';
      if (ctx.measureText(testLine).width > maxW && currentLine !== '') {
        lines.push(currentLine.trim());
        currentLine = word + ' ';
      } else {
        currentLine = testLine;
      }
    });
    lines.push(currentLine.trim());

    const lineH = fontBase * 1.3;
    const totalH = lines.length * lineH;
    const startY = 1920 / 2 - totalH / 2 + lineH / 2;

    lines.forEach((line, i) => {
      ctx.fillText(line.toUpperCase(), 540, startY + i * lineH);
    });

    // Logo / Branding
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    ctx.font = 'bold 52px "Segoe UI", sans-serif';
    ctx.fillStyle = '#0059B2';
    ctx.fillText('🇧🇷 PETISTAKILLER 3.1', 540, 1750);
    
    ctx.font = '36px "Segoe UI", sans-serif';
    ctx.fillStyle = '#666';
    ctx.fillText('WWW.PETISTAKILLER.APP', 540, 1810);

    canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject("Blob conversion failed");
    }, 'image/png');
  });
}

export async function shareToStories(text: string, isLight: boolean) {
  try {
    const blob = await generateStoriesImage(text, isLight);
    const file = new File([blob], 'petistakiller.png', { type: 'image/png' });
    
    const shareData: any = {
      title: 'PetistaKiller 3.1',
      text: text,
      files: [file]
    };

    if (navigator.canShare && navigator.canShare(shareData)) {
      await navigator.share(shareData);
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `petistakiller-argumento.png`;
      a.click();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error("Sharing failed", error);
  }
}
