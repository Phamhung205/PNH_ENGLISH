import { BookMarked, Check, ChevronDown } from 'lucide-react';
import { Dropdown } from '@/components/ui/Dropdown';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

export function ClassSelector() {
  const { classes, activeClass, setActiveClassId } = useAuth();
  const { showToast } = useToast();

  return (
    <Dropdown
      align="right"
      menuWidthClass="w-72 sm:w-80"
      header={
        <div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            Chọn lớp học phần
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Nội dung bài tập và bảng xếp hạng đồng bộ theo lớp.
          </p>
        </div>
      }
      trigger={
        <button
          type="button"
          className="inline-flex h-9 max-w-[140px] sm:max-w-[230px] items-center gap-1.5 sm:gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-brand-300 hover:bg-brand-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/80 dark:bg-surface-darkcard dark:text-slate-200 dark:hover:border-brand-700 dark:hover:bg-slate-800"
          title={`${activeClass.code} — ${activeClass.name}`}
        >
          <BookMarked className="h-3.5 w-3.5 shrink-0 text-brand-600 dark:text-cyanbrand-400" />
          <span className="truncate font-semibold">{activeClass.code}</span>
          <span className="hidden xl:inline truncate text-slate-400 dark:text-slate-500">
            · {activeClass.level}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
        </button>
      }
    >
      <div className="py-1 space-y-0.5">
        {classes.map((cls) => {
          const isSelected = cls.id === activeClass.id;
          return (
            <button
              key={cls.id}
              type="button"
              onClick={() => {
                if (cls.id === activeClass.id) return;
                setActiveClassId(cls.id);
                showToast({
                  variant: 'success',
                  title: `Đã chuyển sang lớp ${cls.code}`,
                  description: `${cls.name} (${cls.instructor})`,
                });
              }}
              className={cn(
                'flex w-full items-start justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition-colors',
                isSelected
                  ? 'bg-brand-50/90 text-brand-800 dark:bg-brand-950/70 dark:text-brand-200'
                  : 'hover:bg-slate-100/80 dark:hover:bg-slate-800/70'
              )}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold">{cls.code}</span>
                  <span className="rounded-md bg-cyanbrand-50 px-1.5 py-0.5 text-[10px] font-medium text-cyanbrand-700 dark:bg-cyanbrand-950 dark:text-cyanbrand-300">
                    {cls.level}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                  {cls.name}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                  {cls.instructor} · {cls.semester}
                </p>
              </div>
              {isSelected && (
                <Check className="mt-1 h-4 w-4 shrink-0 text-brand-600 dark:text-cyanbrand-400" />
              )}
            </button>
          );
        })}
      </div>
    </Dropdown>
  );
}
