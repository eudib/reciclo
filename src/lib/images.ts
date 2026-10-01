"use client";

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;

export class ImageError extends Error {}

async function loadImage(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new ImageError("Não deu para abrir essa imagem. Tente outra."));
      el.src = url;
    });
  } finally {
    // A imagem já foi decodificada quando onload dispara
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

function checkFile(file: File) {
  if (!file.type.startsWith("image/")) throw new ImageError("Esse arquivo não é uma imagem. Use JPG, PNG ou WEBP.");
  if (file.size > MAX_IMAGE_BYTES) throw new ImageError("A imagem passa de 15 MB. Escolha uma menor.");
}

/**
 * Reduz a foto para caber no armazenamento do navegador sem perder o que importa:
 * lado maior de até 1280px em JPEG. Uma foto de celular de 4 MB vira uns 150 KB.
 */
export async function compressImage(file: File, maxSide = 1280, quality = 0.8): Promise<string> {
  checkFile(file);
  const img = await loadImage(file);
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // PNG transparente não fica preto no JPEG
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Recorta o centro em quadrado, para fotos de perfil. */
export async function squareImage(file: File, side = 320): Promise<string> {
  checkFile(file);
  const img = await loadImage(file);
  const s = Math.min(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement("canvas");
  canvas.width = side;
  canvas.height = side;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, side, side);
  return canvas.toDataURL("image/jpeg", 0.86);
}

export function imageFilesFrom(list: FileList | DataTransferItemList | null | undefined): File[] {
  if (!list) return [];
  const out: File[] = [];
  for (const item of Array.from(list as ArrayLike<File | DataTransferItem>)) {
    if (item instanceof File) {
      if (item.type.startsWith("image/")) out.push(item);
    } else if (item.kind === "file" && item.type.startsWith("image/")) {
      const f = item.getAsFile();
      if (f) out.push(f);
    }
  }
  return out;
}
