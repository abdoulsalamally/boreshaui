import sharp from 'sharp';

export const MAX_IMAGE_UPLOAD_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_IMAGE_PIXELS = 40_000_000;
const MAX_IMAGE_DIMENSION = 2_000;
const SUPPORTED_IMAGE_FORMATS = new Set([
  'jpeg',
  'png',
  'webp',
  'gif',
  'avif',
]);

export async function compressImage(file: File): Promise<File> {
  if (!file || file.size === 0 || file.size > MAX_IMAGE_UPLOAD_SIZE) {
    throw new Error('Image must be non-empty and no larger than 5MB');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const image = sharp(buffer, {
    limitInputPixels: MAX_IMAGE_PIXELS,
    failOn: 'error',
  });
  const metadata = await image.metadata();

  if (
    !metadata.format ||
    !SUPPORTED_IMAGE_FORMATS.has(metadata.format) ||
    !metadata.width ||
    !metadata.height ||
    metadata.width * metadata.height > MAX_IMAGE_PIXELS
  ) {
    throw new Error('Unsupported or invalid image');
  }

  const compressedBuffer = await sharp(buffer, {
    limitInputPixels: MAX_IMAGE_PIXELS,
    failOn: 'error',
  })
    .rotate()
    .resize({
      width: MAX_IMAGE_DIMENSION,
      height: MAX_IMAGE_DIMENSION,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .webp({ quality: 80 })
    .toBuffer();

  return new File([compressedBuffer], 'design.webp', { type: 'image/webp' });
}

export async function getImageBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const base64 = Buffer.from(buffer).toString('base64');
  return `data:${file.type};base64,${base64}`;
}
