import type { MediaKind, MediaRef } from '../types';
import { uid } from '@/repositories/mockStore';

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const AUDIO_ACCEPT = 'audio/mpeg,audio/wav,audio/x-wav,audio/mp3';

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20MB

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateFile(file: File, kind: MediaKind): string | null {
  if (kind === 'image') {
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      return 'Chỉ hỗ trợ ảnh JPG, PNG hoặc WebP.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return `Ảnh vượt quá ${formatFileSize(MAX_IMAGE_BYTES)}.`;
    }
    return null;
  }
  if (!/^audio\/(mpeg|mp3|wav|x-wav)$/.test(file.type)) {
    return 'Chỉ hỗ trợ audio MP3 hoặc WAV.';
  }
  if (file.size > MAX_AUDIO_BYTES) {
    return `Audio vượt quá ${formatFileSize(MAX_AUDIO_BYTES)}.`;
  }
  return null;
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không thể đọc tệp.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Chuyển File thành MediaRef cho môi trường mock.
 * - Ảnh: dùng data URL (nhỏ, lưu được vào localStorage).
 * - Audio: dùng object URL chỉ sống trong phiên (tránh nhồi tệp lớn vào localStorage).
 */
export async function fileToMediaRef(
  file: File,
  kind: MediaKind,
  order = 0
): Promise<MediaRef> {
  const url = kind === 'image' ? await readAsDataUrl(file) : URL.createObjectURL(file);
  return {
    id: uid('media'),
    kind,
    fileName: file.name,
    sizeLabel: formatFileSize(file.size),
    url,
    order,
  };
}

/** Giải phóng object URL khi không còn sử dụng (chỉ áp dụng cho audio/blob). */
export function revokeMedia(media: MediaRef | null | undefined): void {
  if (media && media.kind === 'audio' && media.url.startsWith('blob:')) {
    URL.revokeObjectURL(media.url);
  }
}

export function reindexMedia(items: MediaRef[]): MediaRef[] {
  return items.map((item, index) => ({ ...item, order: index }));
}
