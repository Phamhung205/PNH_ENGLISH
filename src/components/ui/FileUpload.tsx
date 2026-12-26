import { useRef, useState, type DragEvent } from 'react';
import { FileText, UploadCloud, X } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface UploadedFileMeta {
  id: string;
  name: string;
  sizeLabel: string;
}

export interface FileUploadProps {
  onFiles?: (files: UploadedFileMeta[]) => void;
  accept?: string;
  hint?: string;
  className?: string;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** File picker that tracks selection locally; parent decides how to persist. */
export function FileUpload({ onFiles, accept, hint, className }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [files, setFiles] = useState<UploadedFileMeta[]>([]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const next = Array.from(list).map((file, index) => ({
      id: `${file.name}-${Date.now()}-${index}`,
      name: file.name,
      sizeLabel: formatSize(file.size),
    }));
    const merged = [...files, ...next];
    setFiles(merged);
    onFiles?.(merged);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragOver(false);
    addFiles(event.dataTransfer.files);
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition-colors',
          dragOver
            ? 'border-brand-500 bg-brand-50/60 dark:border-brand-400 dark:bg-brand-950/30'
            : 'border-slate-300 bg-slate-50/60 hover:border-brand-400 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-900/40 dark:hover:border-brand-500'
        )}
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
          <UploadCloud className="h-5 w-5" />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
          Kéo thả tệp vào đây hoặc bấm để chọn
        </p>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {hint ?? 'Hỗ trợ PDF, DOCX, TXT — tối đa 10MB mỗi tệp (mô phỏng).'}
        </p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          className="hidden"
          onChange={(event) => addFiles(event.target.files)}
        />
      </div>

      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 dark:border-slate-800 dark:bg-surface-darkcard"
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate text-sm text-slate-700 dark:text-slate-200">{file.name}</span>
                <span className="shrink-0 text-xs text-slate-400">{file.sizeLabel}</span>
              </span>
              <button
                type="button"
                aria-label={`Xóa ${file.name}`}
                onClick={() => {
                  const next = files.filter((item) => item.id !== file.id);
                  setFiles(next);
                  onFiles?.(next);
                }}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
