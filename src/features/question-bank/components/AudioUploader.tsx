import { useRef, useState } from 'react';
import { Music, RefreshCw, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui';
import { FieldShell } from './FieldShell';
import { AUDIO_ACCEPT, fileToMediaRef, revokeMedia, validateFile } from '../utils/media';
import type { MediaRef } from '../types';

export interface AudioUploaderProps {
  value: MediaRef | null;
  onChange: (next: MediaRef | null) => void;
  error?: string;
  label?: string;
  hint?: string;
  disabled?: boolean;
}

/**
 * Tải một tệp audio cho đề hoặc câu hỏi. Audio dùng object URL trong phiên
 * (không nhồi tệp lớn vào localStorage).
 */
export function AudioUploader({
  value,
  onChange,
  error,
  label = 'Tệp audio',
  hint,
  disabled,
}: AudioUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleFile = async (file?: File | null) => {
    if (!file) return;
    setLocalError(null);
    const validationError = validateFile(file, 'audio');
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    revokeMedia(value);
    const media = await fileToMediaRef(file, 'audio');
    onChange(media);
  };

  const clear = () => {
    revokeMedia(value);
    onChange(null);
  };

  return (
    <FieldShell label={label} error={error ?? localError ?? undefined} hint={hint ?? 'Hỗ trợ MP3, WAV – tối đa 20MB.'}>
      {value ? (
        <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-surface-darkcard">
          <div className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
                <Music className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                  {value.fileName}
                </span>
                <span className="block text-xs text-slate-400">{value.sizeLabel}</span>
              </span>
            </span>
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
                onClick={() => inputRef.current?.click()}
              >
                Thay
              </Button>
              <button
                type="button"
                aria-label="Xoá audio"
                disabled={disabled}
                onClick={clear}
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          <audio controls src={value.url} className="mt-3 w-full">
            <track kind="captions" />
          </audio>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-7 text-center transition-colors hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-500"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
            <UploadCloud className="h-5 w-5" />
          </span>
          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
            Kéo thả hoặc bấm để chọn tệp audio
          </span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={AUDIO_ACCEPT}
        className="hidden"
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
    </FieldShell>
  );
}
