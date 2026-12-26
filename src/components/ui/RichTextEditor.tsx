import { useEffect, useRef } from 'react';
import { Bold, Italic, List, ListOrdered, Underline } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeightClass?: string;
  className?: string;
}

interface ToolButton {
  id: string;
  label: string;
  icon: typeof Bold;
  command: string;
  arg?: string;
}

const TOOLS: ToolButton[] = [
  { id: 'bold', label: 'Đậm', icon: Bold, command: 'bold' },
  { id: 'italic', label: 'Nghiêng', icon: Italic, command: 'italic' },
  { id: 'underline', label: 'Gạch chân', icon: Underline, command: 'underline' },
  { id: 'ul', label: 'Danh sách', icon: List, command: 'insertUnorderedList' },
  { id: 'ol', label: 'Danh sách số', icon: ListOrdered, command: 'insertOrderedList' },
];

/** Simple contentEditable rich text editor with a formatting toolbar. */
export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Bắt đầu viết nội dung...',
  minHeightClass = 'min-h-[220px]',
  className,
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) {
      ref.current.innerHTML = value;
    }
    // Only sync when external value changes identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const exec = (command: string, arg?: string) => {
    document.execCommand(command, false, arg);
    if (ref.current) onChange(ref.current.innerHTML);
  };

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-surface-darkcard',
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50/70 px-2 py-1.5 dark:border-slate-800 dark:bg-slate-900/50">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.id}
              type="button"
              title={tool.label}
              aria-label={tool.label}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => exec(tool.command, tool.arg)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-white hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyanbrand-400"
            >
              <Icon className="h-4 w-4" />
            </button>
          );
        })}
      </div>
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label="Trình soạn thảo văn bản"
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(event) => onChange((event.target as HTMLDivElement).innerHTML)}
        className={cn(
          'px-4 py-3 text-sm leading-relaxed text-slate-800 outline-none dark:text-slate-100 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&:empty]:before:text-slate-400 [&:empty]:before:content-[attr(data-placeholder)] dark:[&:empty]:before:text-slate-500',
          minHeightClass
        )}
      />
    </div>
  );
}
