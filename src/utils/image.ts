/**
 * Redimensiona proporcionalmente um arquivo de imagem no navegador usando <canvas>,
 * limitando a largura máxima (padrão 600px) e retornando um Data URL JPEG leve (qualidade 0.82).
 */
export function resizeImageFile(
  file: File,
  maxWidth = 600,
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(
        new Error('Selecione um arquivo de imagem válido (JPG, PNG ou WEBP).'),
      );
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);

      const scale = image.width > maxWidth ? maxWidth / image.width : 1;
      const targetWidth = Math.max(1, Math.round(image.width * scale));
      const targetHeight = Math.max(1, Math.round(image.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext('2d');
      if (!context) {
        reject(new Error('Não foi possível processar a imagem no navegador.'));
        return;
      }

      // Preenche fundo branco para evitar áreas pretas ao converter PNG transparente em JPEG.
      context.fillStyle = '#FFFFFF';
      context.fillRect(0, 0, targetWidth, targetHeight);
      context.drawImage(image, 0, 0, targetWidth, targetHeight);

      const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
      resolve(optimizedDataUrl);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Não foi possível carregar o arquivo de imagem selecionado.'));
    };

    image.src = objectUrl;
  });
}
