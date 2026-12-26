import { CalendarClock, CheckCircle2, ClipboardList, Play } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, type BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import type {
  AssignmentStatus,
  AssignmentType,
  UpcomingAssignmentDto,
} from '@/types/dashboard';

export interface AssignmentDetailModalProps {
  assignment: UpcomingAssignmentDto | null;
  open: boolean;
  isMutating?: boolean;
  onClose: () => void;
  onChangeStatus: (
    assignmentId: string,
    nextStatus: AssignmentStatus
  ) => Promise<void>;
}

const ROUTE_BY_TYPE: Record<AssignmentType, string> = {
  Quiz: '/quiz',
  Writing: '/writing',
  Exam: '/exams',
};

const STATUS_LABEL: Record<
  AssignmentStatus,
  { label: string; variant: BadgeVariant }
> = {
  due_soon: { label: 'Sắp đến hạn', variant: 'danger' },
  in_progress: { label: 'Đang làm dở', variant: 'warning' },
  not_started: { label: 'Chưa bắt đầu', variant: 'default' },
  completed: { label: 'Đã hoàn thành', variant: 'success' },
};

export function AssignmentDetailModal({
  assignment,
  open,
  isMutating = false,
  onClose,
  onChangeStatus,
}: AssignmentDetailModalProps) {
  const navigate = useNavigate();

  if (!assignment) return null;

  const targetRoute = ROUTE_BY_TYPE[assignment.type];
  const statusMeta = STATUS_LABEL[assignment.status];

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title={assignment.title}
      description={`Lớp ${assignment.classCode} · ${assignment.durationOrLimit}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {assignment.status !== 'completed' && (
            <Button
              variant="secondary"
              disabled={isMutating}
              onClick={async () => {
                await onChangeStatus(assignment.id, 'completed');
                onClose();
              }}
              leftIcon={<CheckCircle2 className="h-4 w-4" />}
            >
              Đánh dấu hoàn thành
            </Button>
          )}
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              navigate(targetRoute);
            }}
            leftIcon={<Play className="h-4 w-4 fill-current" />}
          >
            {assignment.status === 'completed' ? 'Xem trong module' : 'Bắt đầu làm bài'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" size="sm">
            {assignment.type}
          </Badge>
          <Badge variant={statusMeta.variant} size="sm" dot>
            {statusMeta.label}
          </Badge>
          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
            <CalendarClock className="h-3.5 w-3.5" />
            Hạn nộp: {assignment.dueLabel}
          </span>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <ClipboardList className="h-4 w-4 text-brand-600 dark:text-cyanbrand-400" />
            <span>Mô tả & Yêu cầu bài tập</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {assignment.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 px-3.5 py-2.5 text-xs dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">
            Lưu nhanh trạng thái cục bộ:
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              disabled={isMutating || assignment.status === 'in_progress'}
              onClick={() => void onChangeStatus(assignment.id, 'in_progress')}
            >
              Đang làm dở
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={isMutating || assignment.status === 'not_started'}
              onClick={() => void onChangeStatus(assignment.id, 'not_started')}
            >
              Đặt lại
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
