import { useState } from 'react';
import { cn } from '@/utils/cn';

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarStatus = 'online' | 'offline' | 'busy';

export interface AvatarProps {
  name: string;
  src?: string;
  size?: AvatarSize;
  status?: AvatarStatus;
  className?: string;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-9 w-9 text-xs',
  lg: 'h-11 w-11 text-sm',
  xl: 'h-14 w-14 text-base',
};

const STATUS_DOT_CLASSES: Record<AvatarStatus, string> = {
  online: 'bg-emerald-500',
  busy: 'bg-amber-500',
  offline: 'bg-slate-400',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function Avatar({ name, src, size = 'md', status, className }: AvatarProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className={cn(
            'rounded-full object-cover ring-2 ring-white dark:ring-surface-darkcard',
            SIZE_CLASSES[size]
          )}
        />
      ) : (
        <span
          aria-label={name}
          className={cn(
            'inline-flex select-none items-center justify-center rounded-full bg-brand-600 font-semibold text-white ring-2 ring-white dark:bg-brand-500 dark:ring-surface-darkcard',
            SIZE_CLASSES[size]
          )}
        >
          {getInitials(name)}
        </span>
      )}
      {status && (
        <span
          title={status}
          className={cn(
            'absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-white dark:ring-surface-darkcard',
            STATUS_DOT_CLASSES[status]
          )}
        />
      )}
    </div>
  );
}

export function AvatarGroup({
  items,
  max = 4,
  size = 'sm',
}: {
  items: Array<{ name: string; src?: string; status?: AvatarStatus }>;
  max?: number;
  size?: AvatarSize;
}) {
  const visible = items.slice(0, max);
  const overflow = items.length - visible.length;

  return (
    <div className="flex items-center -space-x-2">
      {visible.map((item, idx) => (
        <Avatar key={`${item.name}-${idx}`} {...item} size={size} />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            'inline-flex items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-600 ring-2 ring-white dark:bg-slate-800 dark:text-slate-300 dark:ring-surface-darkcard',
            SIZE_CLASSES[size]
          )}
        >
          +{overflow}
        </span>
      )}
    </div>
  );
}
