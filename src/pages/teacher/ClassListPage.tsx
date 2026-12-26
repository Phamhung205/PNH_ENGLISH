import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, GraduationCap, Search, UserRound, Users } from 'lucide-react';
import { PageHeader, StatTile } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  SearchInput,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { classRepository } from '@/repositories';

export function ClassListPage() {
  const { items, isLoading, error, reload } = useCollection(classRepository);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return items;
    return items.filter(
      (cls) =>
        cls.code.toLowerCase().includes(normalized) ||
        cls.name.toLowerCase().includes(normalized) ||
        cls.instructor.toLowerCase().includes(normalized) ||
        cls.semester.toLowerCase().includes(normalized)
    );
  }, [items, query]);

  const totalStudents = useMemo(
    () => items.reduce((sum, cls) => sum + cls.memberCount, 0),
    [items]
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý lớp học"
        description="Danh sách lớp học phần bạn phụ trách, số lượng sinh viên và tiến độ giảng dạy."
        badge={<Badge variant="primary">{items.length} lớp</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Tổng số lớp"
          value={items.length}
          description="Lớp học phần đang quản lý"
          icon={<GraduationCap className="h-4 w-4" />}
        />
        <StatTile
          label="Tổng sinh viên"
          value={totalStudents}
          description="Sinh viên trong tất cả các lớp"
          icon={<Users className="h-4 w-4" />}
        />
        <StatTile
          label="Giảng viên phụ trách"
          value={new Set(items.map((cls) => cls.instructorId)).size}
          description="Số giảng viên xuất hiện trong danh sách"
          icon={<UserRound className="h-4 w-4" />}
        />
      </div>

      <div className="max-w-md">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Tìm theo mã lớp, tên lớp, giảng viên..."
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải danh sách lớp"
          description={error}
          errorCode="CLASS_LIST_ERROR"
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Search className="h-6 w-6" />}
          title="Không tìm thấy lớp phù hợp"
          description={
            query
              ? 'Hãy thử điều chỉnh từ khóa tìm kiếm của bạn.'
              : 'Chưa có lớp học phần nào được phân công.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((cls) => (
            <Card key={cls.id} variant="elevated" padding="lg" className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eh-eyebrow">{cls.code}</p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-slate-900 dark:text-slate-100">
                    {cls.name}
                  </h3>
                </div>
                <Badge variant="cyan" size="sm">
                  {cls.level}
                </Badge>
              </div>

              <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {cls.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <UserRound className="h-3.5 w-3.5" />
                  {cls.instructor}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" />
                  {cls.memberCount} sinh viên
                </span>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-xs text-slate-400 dark:text-slate-500">{cls.semester}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                  onClick={() => navigate(`/teacher/classes/${cls.id}`)}
                >
                  Chi tiết
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
