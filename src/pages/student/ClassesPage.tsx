import { useEffect, useState } from 'react';
import { CheckCircle2, GraduationCap, UserCheck, Users } from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Modal,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { classService } from '@/services/userService';
import { describeApiError } from '@/services/apiClient';
import { pushAuditLog } from '@/repositories';
import type { ManagedUser } from '@/types/people';
import type { Classroom } from '@/types';
import { cn } from '@/utils/cn';

export function ClassesPage() {
  const {
    user,
    classes,
    classesStatus,
    classesError,
    reloadClasses,
    activeClass,
    setActiveClassId,
  } = useAuth();
  const { showToast } = useToast();
  const [detailClass, setDetailClass] = useState<Classroom | null>(null);

  const [detailStudents, setDetailStudents] = useState<ManagedUser[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [studentsReloadKey, setStudentsReloadKey] = useState(0);

  useEffect(() => {
    if (!detailClass) {
      setDetailStudents([]);
      setStudentsError(null);
      return;
    }
    let alive = true;
    setStudentsLoading(true);
    setStudentsError(null);
    classService
      .listStudents(detailClass.id)
      .then((result) => {
        if (!alive) return;
        setDetailStudents(result);
      })
      .catch((err) => {
        if (!alive) return;
        setDetailStudents([]);
        setStudentsError(describeApiError(err));
      })
      .finally(() => {
        if (alive) setStudentsLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [detailClass, studentsReloadKey]);

  const handleSetActive = (cls: Classroom) => {
    if (!activeClass || cls.id === activeClass.id) return;
    setActiveClassId(cls.id);
    pushAuditLog({
      actor: user?.name ?? 'Người dùng',
      actorRole: 'STUDENT',
      action: 'update',
      entity: 'Class',
      entityId: cls.id,
      summary: `Đặt lớp "${cls.name}" (${cls.code}) làm lớp đang học.`,
    });
    showToast({
      variant: 'success',
      title: 'Đã đặt lớp đang học',
      description: `${cls.code} · ${cls.name}`,
    });
  };

  const classesLoading = classesStatus === 'idle' || classesStatus === 'loading';

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Classes"
        description="Danh sách lớp học phần đang tham gia, giảng viên phụ trách và thành viên trong lớp."
        badge={<Badge variant="primary">{classes.length} lớp</Badge>}
      />

      {classesLoading ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : classesStatus === 'error' ? (
        <ErrorState
          title="Không thể tải danh sách lớp học"
          description={classesError ?? 'Không tải được lớp học của bạn.'}
          errorCode="CLASSES_ERROR"
          onRetry={() => void reloadClasses()}
        />
      ) : classes.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="h-6 w-6" />}
          title="Bạn chưa được xếp vào lớp học nào"
          description="Khi quản trị viên xếp bạn vào một lớp, thông tin lớp sẽ hiển thị tại đây."
          action={
            <Button variant="outline" size="sm" onClick={() => void reloadClasses()}>
              Tải lại
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {classes.map((cls) => {
            const isActive = Boolean(activeClass && cls.id === activeClass.id);
            return (
              <Card
                key={cls.id}
                variant={isActive ? 'elevated' : 'default'}
                className={cn(isActive && 'border-brand-300 dark:border-brand-700')}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-xl',
                        isActive
                          ? 'bg-brand-600 text-white'
                          : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300'
                      )}
                    >
                      <GraduationCap className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {cls.code}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{cls.semester}</p>
                    </div>
                  </div>
                  {isActive && (
                    <Badge variant="success" size="sm" icon={<CheckCircle2 className="h-3.5 w-3.5" />}>
                      Đang học
                    </Badge>
                  )}
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {cls.name}
                </h3>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="eh-eyebrow">Giảng viên</dt>
                    <dd className="mt-1 text-slate-700 dark:text-slate-200">{cls.instructor}</dd>
                  </div>
                  <div>
                    <dt className="eh-eyebrow">Trình độ</dt>
                    <dd className="mt-1 text-slate-700 dark:text-slate-200">{cls.level}</dd>
                  </div>
                </dl>

                <div className="mt-4 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <Users className="h-3.5 w-3.5" />
                  {cls.memberCount} thành viên
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <Button variant="ghost" size="sm" onClick={() => setDetailClass(cls)}>
                    Xem chi tiết
                  </Button>
                  <Button
                    variant={isActive ? 'outline' : 'primary'}
                    size="sm"
                    leftIcon={<UserCheck className="h-4 w-4" />}
                    disabled={isActive}
                    onClick={() => handleSetActive(cls)}
                  >
                    {isActive ? 'Lớp hiện tại' : 'Đặt làm lớp đang học'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={Boolean(detailClass)}
        onClose={() => setDetailClass(null)}
        title={detailClass ? `${detailClass.code} · ${detailClass.name}` : ''}
        description={detailClass?.semester}
        size="lg"
      >
        {detailClass && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
              <div>
                <span className="eh-eyebrow">Giảng viên</span>
                <p className="mt-1 text-slate-700 dark:text-slate-200">{detailClass.instructor}</p>
              </div>
              <div>
                <span className="eh-eyebrow">Trình độ</span>
                <p className="mt-1 text-slate-700 dark:text-slate-200">{detailClass.level}</p>
              </div>
              <div>
                <span className="eh-eyebrow">Thành viên</span>
                <p className="mt-1 text-slate-700 dark:text-slate-200">
                  {detailClass.memberCount} sinh viên
                </p>
              </div>
            </div>

            <hr className="eh-rule" aria-hidden="true" />

            <div>
              <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                Sinh viên trong lớp
              </h4>
              {studentsLoading ? (
                <div className="mt-3 space-y-2.5" aria-busy="true">
                  <CardSkeleton />
                  <CardSkeleton />
                </div>
              ) : studentsError ? (
                <div className="mt-3">
                  <ErrorState
                    title="Không thể tải danh sách sinh viên"
                    description={studentsError}
                    onRetry={() => setStudentsReloadKey((key) => key + 1)}
                  />
                </div>
              ) : detailStudents.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                  Chưa có dữ liệu danh sách sinh viên cho lớp này.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {detailStudents.map((student) => (
                    <li key={student.id} className="flex items-center gap-3 py-2.5">
                      <Avatar name={student.name} size="sm" status={student.onlineStatus} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                          {student.name}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {student.code} · {student.department}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
