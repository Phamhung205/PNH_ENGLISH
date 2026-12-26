import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  FileText,
  Headphones,
  MoreHorizontal,
  Pencil,
  PenTool,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  Button,
  ConfirmationDialog,
  Dropdown,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  Select,
  Table,
  type TableColumn,
} from '@/components/ui';
import { PageHeader, StatTile } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import { useA2Questions } from '../hooks/useA2Questions';
import { useA2Tests } from '../hooks/useA2Tests';
import { StatusBadge } from '../components';
import {
  LEVELS,
  QUESTION_TYPES,
  STATUS_ORDER,
  TOPIC_TAGS,
  getQuestionTypeMeta,
  getQuestionTypesForSkill,
} from '../constants';
import { formatDateTime } from '../utils/format';
import type { A2Question, A2Skill, A2Status, QuestionTypeCode } from '../types';

const PAGE_SIZE = 8;

type SortField = 'updatedAt' | 'title' | 'id';

const ALL = '__all__';

export function QuestionBankListPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const {
    questions,
    isLoading,
    error,
    reload,
    stats,
    deleteQuestions,
    changeStatus,
    setStatusForMany,
    duplicateOne,
    role,
  } = useA2Questions();
  const { items: tests } = useA2Tests();

  const base = role === 'ADMIN' ? '/admin/question-bank' : '/teacher/question-bank';
  const isAdmin = role === 'ADMIN';

  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState<A2Skill | typeof ALL>(ALL);
  const [partFilter, setPartFilter] = useState<string>(ALL);
  const [typeFilter, setTypeFilter] = useState<QuestionTypeCode | typeof ALL>(ALL);
  const [testFilter, setTestFilter] = useState<string>(ALL);
  const [levelFilter, setLevelFilter] = useState<string>(ALL);
  const [tagFilter, setTagFilter] = useState<string>(ALL);
  const [statusFilter, setStatusFilter] = useState<A2Status | typeof ALL>(ALL);
  const [sortField, setSortField] = useState<SortField>('updatedAt');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [pendingDelete, setPendingDelete] = useState<string[]>([]);

  const testNameMap = useMemo(
    () => Object.fromEntries(tests.map((test) => [test.id, test.name])),
    [tests]
  );

  const partOptions = useMemo(() => {
    const parts = Array.from(new Set(QUESTION_TYPES.map((item) => item.part))).sort(
      (a, b) => a - b
    );
    return parts.map((part) => ({ value: String(part), label: `Part ${part}` }));
  }, []);

  const typeOptions = useMemo(() => {
    const list = skillFilter === ALL ? QUESTION_TYPES : getQuestionTypesForSkill(skillFilter);
    return list.map((item) => ({ value: item.code, label: item.label }));
  }, [skillFilter]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    const result = questions.filter((item) => {
      if (skillFilter !== ALL && item.skill !== skillFilter) return false;
      if (partFilter !== ALL && String(item.part) !== partFilter) return false;
      if (typeFilter !== ALL && item.questionType !== typeFilter) return false;
      if (testFilter !== ALL && item.testId !== testFilter) return false;
      if (levelFilter !== ALL && item.level !== levelFilter) return false;
      if (tagFilter !== ALL && !item.tags.includes(tagFilter)) return false;
      if (statusFilter !== ALL && item.status !== statusFilter) return false;
      if (keyword) {
        const haystack = `${item.id} ${item.title} ${item.description ?? ''} ${item.tags.join(' ')}`.toLowerCase();
        if (!haystack.includes(keyword)) return false;
      }
      return true;
    });

    const dir = sortDir === 'asc' ? 1 : -1;
    return result.sort((a, b) => {
      if (sortField === 'title') return a.title.localeCompare(b.title) * dir;
      if (sortField === 'id') return a.id.localeCompare(b.id) * dir;
      return a.updatedAt.localeCompare(b.updatedAt) * dir;
    });
  }, [
    questions,
    search,
    skillFilter,
    partFilter,
    typeFilter,
    testFilter,
    levelFilter,
    tagFilter,
    statusFilter,
    sortField,
    sortDir,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const pageIds = pageRows.map((row) => row.id);
  const allPageSelected = pageIds.length > 0 && pageIds.every((id) => selected.includes(id));

  function toggleRow(id: string) {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function togglePage() {
    if (allPageSelected) {
      setSelected((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelected((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  }

  async function handleDuplicate(id: string) {
    const created = await duplicateOne(id);
    if (created) {
      showToast({ title: 'Đã nhân bản câu hỏi', description: created.id, variant: 'success' });
    }
  }

  async function handleStatus(id: string, status: A2Status) {
    await changeStatus(id, status);
    showToast({ title: `Đã chuyển trạng thái → ${status}`, variant: 'success' });
  }

  async function handleBulkStatus(status: A2Status) {
    await setStatusForMany(selected, status);
    showToast({
      title: `Đã cập nhật ${selected.length} câu hỏi`,
      description: `Trạng thái mới: ${status}`,
      variant: 'success',
    });
    setSelected([]);
  }

  async function confirmDelete() {
    await deleteQuestions(pendingDelete);
    showToast({
      title: `Đã xóa ${pendingDelete.length} câu hỏi`,
      variant: 'success',
    });
    setSelected((prev) => prev.filter((id) => !pendingDelete.includes(id)));
    setPendingDelete([]);
  }

  function resetFilters() {
    setSearch('');
    setSkillFilter(ALL);
    setPartFilter(ALL);
    setTypeFilter(ALL);
    setTestFilter(ALL);
    setLevelFilter(ALL);
    setTagFilter(ALL);
    setStatusFilter(ALL);
    setPage(1);
  }

  const columns: TableColumn<A2Question>[] = [
    {
      key: 'select',
        header: '',
        widthClass: 'w-10',
        render: (row) => (
          <input
            type="checkbox"
            aria-label={`Chọn ${row.id}`}
            checked={selected.includes(row.id)}
            onChange={() => toggleRow(row.id)}
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800"
          />
        ),
      },
      {
        key: 'id',
        header: 'ID',
        render: (row) => (
          <span className="font-mono text-xs font-medium text-slate-600 dark:text-slate-300">
            {row.id}
          </span>
        ),
      },
      {
        key: 'title',
        header: 'Nội dung',
        render: (row) => (
          <button
            type="button"
            onClick={() => navigate(`${base}/${row.id}`)}
            className="max-w-[16rem] truncate text-left font-medium text-slate-800 hover:text-brand-700 dark:text-slate-100 dark:hover:text-brand-300"
          >
            {row.title || <span className="italic text-slate-400">Chưa đặt tiêu đề</span>}
          </button>
        ),
      },
      {
        key: 'skill',
        header: 'Skill',
        render: (row) => <span className="text-sm text-slate-600 dark:text-slate-300">{row.skill}</span>,
      },
      {
        key: 'part',
        header: 'Part',
        align: 'center',
        render: (row) => <span className="text-sm text-slate-600 dark:text-slate-300">{row.part}</span>,
      },
      {
        key: 'type',
        header: 'Question Type',
        render: (row) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {getQuestionTypeMeta(row.questionType).shortLabel}
          </span>
        ),
      },
      {
        key: 'test',
        header: 'Test',
        render: (row) =>
          row.testId ? (
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {testNameMap[row.testId] ?? row.testId}
            </span>
          ) : (
            <span className="text-xs italic text-slate-400">Chưa gắn</span>
          ),
      },
      {
        key: 'level',
        header: 'Level',
        render: (row) => <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{row.level}</span>,
      },
      {
        key: 'tags',
        header: 'Tags',
        render: (row) =>
          row.tags.length ? (
            <div className="flex max-w-[12rem] flex-wrap gap-1">
              {row.tags.slice(0, 2).map((tag) => (
                <span
                  key={tag}
                  className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  {tag}
                </span>
              ))}
              {row.tags.length > 2 && (
                <span className="text-[11px] text-slate-400">+{row.tags.length - 2}</span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        key: 'status',
        header: 'Status',
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: 'updatedAt',
        header: 'Updated At',
        render: (row) => (
          <span className="whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
            {formatDateTime(row.updatedAt)}
          </span>
        ),
      },
      {
        key: 'actions',
        header: 'Actions',
        align: 'right',
        render: (row) => (
          <Dropdown
            trigger={
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
                <MoreHorizontal className="h-4 w-4" />
              </span>
            }
            items={[
              {
                id: 'view',
                label: 'Xem chi tiết',
                icon: <Eye className="h-4 w-4" />,
                onClick: () => navigate(`${base}/${row.id}`),
              },
              {
                id: 'edit',
                label: 'Chỉnh sửa',
                icon: <Pencil className="h-4 w-4" />,
                onClick: () => navigate(`${base}/${row.id}/edit`),
              },
              {
                id: 'duplicate',
                label: 'Nhân bản',
                icon: <Copy className="h-4 w-4" />,
                onClick: () => void handleDuplicate(row.id),
              },
              ...(row.status === 'Draft' || row.status === 'Rejected'
                ? [
                    {
                      id: 'submit',
                      label: 'Gửi duyệt',
                      icon: <Send className="h-4 w-4" />,
                      onClick: () => void handleStatus(row.id, 'Pending'),
                    },
                  ]
                : []),
              ...(isAdmin && row.status === 'Pending'
                ? [
                    {
                      id: 'approve',
                      label: 'Phê duyệt',
                      icon: <CheckCircle2 className="h-4 w-4" />,
                      onClick: () => void handleStatus(row.id, 'Approved'),
                    },
                    {
                      id: 'reject',
                      label: 'Từ chối',
                      icon: <XCircle className="h-4 w-4" />,
                      onClick: () => void handleStatus(row.id, 'Rejected'),
                    },
                  ]
                : []),
              ...(row.status !== 'Archived'
                ? [
                    {
                      id: 'archive',
                      label: 'Lưu trữ',
                      icon: <Archive className="h-4 w-4" />,
                      dividerBefore: true,
                      onClick: () => void handleStatus(row.id, 'Archived'),
                    },
                  ]
                : []),
              {
                id: 'delete',
                label: 'Xóa câu hỏi',
                icon: <Trash2 className="h-4 w-4" />,
                danger: true,
                dividerBefore: true,
                onClick: () => setPendingDelete([row.id]),
              },
            ]}
          />
        ),
      },
  ];

  const statTiles = [
    { label: 'Tổng câu hỏi', value: stats.total, icon: <FileText className="h-4 w-4" /> },
    { label: 'Reading', value: stats.reading, icon: <BookOpen className="h-4 w-4" /> },
    { label: 'Writing', value: stats.writing, icon: <PenTool className="h-4 w-4" /> },
    { label: 'Listening', value: stats.listening, icon: <Headphones className="h-4 w-4" /> },
    { label: 'Đã duyệt', value: stats.approved, icon: <CheckCircle2 className="h-4 w-4" /> },
    { label: 'Chờ duyệt', value: stats.pending, icon: <Clock className="h-4 w-4" /> },
    { label: 'Nháp', value: stats.draft, icon: <Pencil className="h-4 w-4" /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Question Bank — A2 Key"
        description="Ngân hàng câu hỏi theo cấu trúc Cambridge A2 Key (KET): tạo, chỉnh sửa, xem trước và duyệt 12 dạng bài."
        actions={
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate(`${base}/create`)}
          >
            Thêm câu hỏi
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
        {statTiles.map((tile) => (
          <StatTile key={tile.label} label={tile.label} value={tile.value} icon={tile.icon} />
        ))}
      </div>

      <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-surface-darkcard">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Tìm theo ID, tiêu đề, tag…"
              inputSize="sm"
            />
          </div>
          <Select
            containerClassName="lg:col-span-2"
            selectSize="sm"
            value={skillFilter}
            onChange={(event) => {
              setSkillFilter(event.target.value as A2Skill | typeof ALL);
              setTypeFilter(ALL);
              setPage(1);
            }}
            options={[
              { value: ALL, label: 'Mọi Skill' },
              { value: 'Reading', label: 'Reading' },
              { value: 'Writing', label: 'Writing' },
              { value: 'Listening', label: 'Listening' },
            ]}
          />
          <Select
            containerClassName="lg:col-span-1"
            selectSize="sm"
            value={partFilter}
            onChange={(event) => {
              setPartFilter(event.target.value);
              setPage(1);
            }}
            options={[{ value: ALL, label: 'Mọi Part' }, ...partOptions]}
          />
          <Select
            containerClassName="lg:col-span-2"
            selectSize="sm"
            value={typeFilter}
            onChange={(event) => {
              setTypeFilter(event.target.value as QuestionTypeCode | typeof ALL);
              setPage(1);
            }}
            options={[{ value: ALL, label: 'Mọi dạng bài' }, ...typeOptions]}
          />
          <Select
            containerClassName="lg:col-span-2"
            selectSize="sm"
            value={testFilter}
            onChange={(event) => {
              setTestFilter(event.target.value);
              setPage(1);
            }}
            options={[
              { value: ALL, label: 'Mọi bộ đề' },
              ...tests.map((test) => ({ value: test.id, label: test.name })),
            ]}
          />
          <Select
            containerClassName="lg:col-span-1"
            selectSize="sm"
            value={levelFilter}
            onChange={(event) => {
              setLevelFilter(event.target.value);
              setPage(1);
            }}
            options={[{ value: ALL, label: 'Level' }, ...LEVELS.map((l) => ({ value: l, label: l }))]}
          />
          <Select
            containerClassName="lg:col-span-3"
            selectSize="sm"
            value={tagFilter}
            onChange={(event) => {
              setTagFilter(event.target.value);
              setPage(1);
            }}
            options={[{ value: ALL, label: 'Mọi Topic Tag' }, ...TOPIC_TAGS.map((t) => ({ value: t, label: t }))]}
          />
          <Select
            containerClassName="lg:col-span-2"
            selectSize="sm"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as A2Status | typeof ALL);
              setPage(1);
            }}
            options={[
              { value: ALL, label: 'Mọi trạng thái' },
              ...STATUS_ORDER.map((s) => ({ value: s, label: s })),
            ]}
          />
          <Select
            containerClassName="lg:col-span-3"
            selectSize="sm"
            value={`${sortField}:${sortDir}`}
            onChange={(event) => {
              const [field, dir] = event.target.value.split(':');
              setSortField(field as SortField);
              setSortDir(dir as 'asc' | 'desc');
            }}
            options={[
              { value: 'updatedAt:desc', label: 'Sắp xếp: Mới cập nhật' },
              { value: 'updatedAt:asc', label: 'Sắp xếp: Cũ nhất' },
              { value: 'title:asc', label: 'Sắp xếp: Tiêu đề A→Z' },
              { value: 'id:asc', label: 'Sắp xếp: ID tăng dần' },
            ]}
          />
          <div className="flex items-center lg:col-span-4">
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Xóa bộ lọc
            </Button>
          </div>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-200 bg-brand-50/70 px-4 py-2.5 dark:border-brand-800/70 dark:bg-brand-950/40">
          <span className="text-sm font-medium text-brand-800 dark:text-brand-200">
            Đã chọn {selected.length} câu hỏi
          </span>
          <div className="flex items-center gap-2">
            <Dropdown
              trigger={
                <Button variant="outline" size="sm">
                  Đổi trạng thái
                </Button>
              }
              items={STATUS_ORDER.map((status) => ({
                id: status,
                label: status,
                onClick: () => void handleBulkStatus(status),
              }))}
            />
            <Button
              variant="danger"
              size="sm"
              leftIcon={<Trash2 className="h-4 w-4" />}
              onClick={() => setPendingDelete(selected)}
            >
              Xóa
            </Button>
          </div>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setSelected([])}>
            Bỏ chọn
          </Button>
        </div>
      )}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={togglePage}
            className="text-xs font-medium text-slate-500 hover:text-brand-700 dark:text-slate-400 dark:hover:text-brand-300"
          >
            {allPageSelected ? 'Bỏ chọn trang này' : 'Chọn tất cả trang này'}
          </button>
          <span className="text-xs text-slate-400">{filtered.length} kết quả</span>
        </div>

        {isLoading ? (
          <div className="rounded-xl border border-slate-200/90 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-surface-darkcard dark:text-slate-400">
            Đang tải ngân hàng câu hỏi…
          </div>
        ) : error ? (
          <ErrorState
            title="Không thể tải ngân hàng câu hỏi"
            description={error}
            onRetry={() => void reload()}
          />
        ) : questions.length === 0 ? (
          <EmptyState
            title="Chưa có câu hỏi nào"
            description="Ngân hàng câu hỏi A2 Key hiện chưa có dữ liệu. Hãy tạo câu hỏi mới hoặc liên hệ quản trị viên."
          />
        ) : (
          <Table
            columns={columns}
            data={pageRows}
            rowKey={(row) => row.id}
            emptyTitle="Không có câu hỏi phù hợp"
            emptyDescription="Thử thay đổi bộ lọc hoặc thêm câu hỏi mới cho ngân hàng A2 Key."
          />
        )}

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={PAGE_SIZE}
          onPageChange={setPage}
        />
      </div>

      <ConfirmationDialog
        open={pendingDelete.length > 0}
        onClose={() => setPendingDelete([])}
        onConfirm={() => void confirmDelete()}
        title={pendingDelete.length > 1 ? `Xóa ${pendingDelete.length} câu hỏi?` : 'Xóa câu hỏi này?'}
        description="Hành động này không thể hoàn tác. Câu hỏi sẽ bị xóa khỏi ngân hàng A2 Key."
        confirmLabel="Xóa"
        variant="danger"
      />
    </div>
  );
}
