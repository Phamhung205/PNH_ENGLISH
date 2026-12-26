import { Badge } from '@/components/ui';
import { STATUS_META } from '../constants';
import type { A2Status } from '../types';

export interface StatusBadgeProps {
  status: A2Status;
  size?: 'sm' | 'md';
  dot?: boolean;
}

/** Huy hiệu trạng thái câu hỏi dùng chung cho bảng và form. */
export function StatusBadge({ status, size = 'sm', dot = true }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <Badge variant={meta.variant} size={size} dot={dot}>
      {meta.label}
    </Badge>
  );
}
