import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { FieldShell } from './FieldShell';
import { IMAGE_ACCEPT, fileToMediaRef, reindexMedia, revokeMedia, validateFile } from '../utils/media';
import type { MediaRef } from '../types';

export interface MediaImageUploaderProps {
  value: MediaRef[];
  onChange: (next: MediaRef[]) => void;
  error?: string;
  label?: string;
  hint?: string;
  max?: number;
  disabled?: boolean;
}

/** Tải nhiều ảnh lên (data URL) kèm xem trước, sắp xếp và xoá. */
export function MediaImageUploader({
  value,
  onChange,
  error,
  label = 'Hình ảnh',
  hint,
  max = 5,
  disabled,
}: MediaImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const atLimit = value.length >= max;

  const handleFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setLocalError(null);
    const incoming = Array.from(list).slice(0, Math.max(0, max - value.length));
    const accepted: MediaRef[] = [];
    for (const file of incoming) {
      const validationError = validateFile(file, 'image');
      if (validationError) {
        setLocalError(validationError);
        continue;
      }
      accepted.push(await fileToMediaRef(file, 'image', value.length + accepted.length));
    }
    if (accepted.length) onChange(reindexMedia([...value, ...accepted]));
  };

  const removeAt = (index: number) => {
    const target = value[index];
    revokeMedia(target);
    onChange(reindexMedia(value.filter((_, idx) => idx !== index)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= value.length) return;
    const next = [...value];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(reindexMedia(next));
  };

  return (
    <FieldShell label={label} error={error ?? localError ?? undefined} hint={hint ?? `Tối đa ${max} ảnh.`}>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((media, index) => (
          <div
            key={media.id}
            className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <img
              src={media.url}
              alt={media.fileName}
              className="h-28 w-full object-cover"
              loading="lazy"
            />
            <span className="absolute left-1.5 top-1.5 rounded-md bg-slate-900/70 px-1.5 py-0.5 text-[11px] font-semibold text-white">
              {String.fromCharCode(65 + index)}
            </span>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-slate-900/70 px-1.5 py-1 opacity-0 transition-opacity group-hover:opacity-100">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  aria-label="Di chuyển sang trái"
                  disabled={disabled || index === 0}
                  onClick={() => move(index, -1)}
                  className="rounded p-1 text-white hover:bg-white/20 disabled:opacity-40"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Di chuyển sang phải"
                  disabled={disabled || index === value.length - 1}
                  onClick={() => move(index, 1)}
                  className="rounded p-1 text-white hover:bg-white/20 disabled:opacity-40"
                >
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
              <button
                type="button"
                aria-label="Xoá ảnh"
                disabled={disabled}
                onClick={() => removeAt(index)}
                className="rounded p-1 text-white hover:bg-rose-500/80 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {!atLimit && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="flex h-28 flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 text-slate-500 transition-colors hover:border-brand-400 hover:bg-brand-50/40 hover:text-brand-600 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-500"
          >
            {value.length === 0 ? (
              <UploadCloud className="h-5 w-5" />
            ) : (
              <ImagePlus className="h-5 w-5" />
            )}
            <span className="text-xs font-medium">Thêm ảnh</span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="hidden"
        onChange={(event) => {
          void handleFiles(event.target.files);
          event.target.value = '';
        }}
      />
    </FieldShell>
  );
}
