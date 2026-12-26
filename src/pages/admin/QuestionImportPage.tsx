import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileSpreadsheet, Sparkles, UploadCloud, Wand2 } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  FileUpload,
  Input,
  Select,
} from '@/components/ui';
import type { UploadedFileMeta } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import {
  aiJobRepository,
  bookRepository,
  nextQuestionId,
  pushAuditLog,
  questionRepository,
  uid,
  unitRepository,
} from '@/repositories';
import type {
  Difficulty,
  Question,
  QuestionStatus,
  QuestionType,
} from '@/types';

const FORMAT_OPTIONS = [
  { value: 'csv', label: 'CSV (.csv)' },
  { value: 'json', label: 'JSON (.json)' },
  { value: 'excel', label: 'Excel (.xlsx)' },
];

const SAMPLE_TEMPLATES: Array<{ type: QuestionType; content: string; explanation: string; difficulty: Difficulty; topic: string; tags: string[] }> = [
  {
    type: 'multiple_choice',
    content: 'Choose the correct option to complete the sentence: The study ___ a strong correlation between reading habits and vocabulary size.',
    explanation: 'Chủ ngữ số ít "The study" đi với động từ số ít "reveals".',
    difficulty: 'Medium',
    topic: 'Grammar',
    tags: ['verb-agreement', 'academic'],
  },
  {
    type: 'vocabulary',
    content: 'The word "compelling" in the passage most nearly means:',
    explanation: '"compelling" nghĩa là thuyết phục, hấp dẫn.',
    difficulty: 'Medium',
    topic: 'Vocabulary',
    tags: ['academic-word-list'],
  },
  {
    type: 'reading',
    content: 'According to the passage, what mainly contributes to long-term retention?',
    explanation: 'Đoạn văn nhấn mạnh việc ôn tập ngắt quãng giúp ghi nhớ lâu dài.',
    difficulty: 'Easy',
    topic: 'Reading Skills',
    tags: ['reading', 'inference'],
  },
  {
    type: 'fill_blank',
    content: 'Complete the sentence: The researchers ___ their findings in a peer-reviewed journal last year.',
    explanation: 'Thì quá khứ đơn với chủ ngữ số nhiều: "published".',
    difficulty: 'Easy',
    topic: 'Grammar',
    tags: ['tense'],
  },
  {
    type: 'true_false',
    content: 'A thesis statement should typically appear in the introduction of an academic essay.',
    explanation: 'Đúng. Thesis statement thường nằm ở cuối phần mở bài.',
    difficulty: 'Easy',
    topic: 'Writing Task 2',
    tags: ['essay-structure'],
  },
];

export function QuestionImportPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items: questions, create: createQuestion } = useCollection(questionRepository);
  const { create: createJob } = useCollection(aiJobRepository);
  const { items: books } = useCollection(bookRepository);
  const { items: units } = useCollection(unitRepository);

  const [files, setFiles] = useState<UploadedFileMeta[]>([]);
  const [format, setFormat] = useState('csv');
  const [bookId, setBookId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [initStatus, setInitStatus] = useState<QuestionStatus>('Draft');
  const [useAi, setUseAi] = useState(false);
  const [questionCount, setQuestionCount] = useState('5');
  const [importing, setImporting] = useState(false);

  const filteredUnits = useMemo(
    () => (bookId ? units.filter((unit) => unit.bookId === bookId) : units),
    [units, bookId]
  );

  const selectedUnit = useMemo(() => units.find((u) => u.id === unitId), [units, unitId]);

  const handleImport = async () => {
    if (files.length === 0) {
      showToast({ variant: 'warning', title: 'Vui lòng chọn ít nhất một tệp để import' });
      return;
    }
    const count = Math.min(Math.max(Number.parseInt(questionCount, 10) || 5, 1), 10);
    setImporting(true);
    const now = new Date().toISOString();
    try {
      await createJob({
        id: uid('job'),
        type: 'question_generation',
        status: useAi ? 'queued' : 'completed',
        inputName: files[0].name,
        progress: useAi ? 0 : 100,
        submittedBy: actorName,
        submittedAt: now,
        completedAt: useAi ? undefined : now,
        resultSummary: useAi
          ? 'Đang chờ xử lý sinh câu hỏi bằng AI (mô phỏng).'
          : `Đã import ${count} câu hỏi từ tệp ${files[0].name}.`,
        retryCount: 0,
      });

      const startId = nextQuestionId(questions);
      const startNumber = Number.parseInt(startId.replace(/[^0-9]/g, ''), 10);
      for (let i = 0; i < count; i += 1) {
        const template = SAMPLE_TEMPLATES[i % SAMPLE_TEMPLATES.length];
        const id = `Q-${String(startNumber + i).padStart(4, '0')}`;
        const question: Question = {
          id,
          type: template.type,
          content: template.content,
          options: [],
          explanation: template.explanation,
          difficulty: template.difficulty,
          topic: selectedUnit?.topic ?? template.topic,
          bookId: bookId || undefined,
          chapterId: selectedUnit?.chapterId,
          unitId: unitId || undefined,
          tags: template.tags,
          sourcePage: files[0].name,
          status: initStatus,
          createdBy: actorId,
          createdByName: actorName,
          updatedAt: now,
          version: 1,
          versions: [
            {
              version: 1,
              status: initStatus,
              updatedAt: now,
              updatedBy: actorName,
              note: `Import từ ${files[0].name}`,
            },
          ],
          reviewHistory: [],
          deleted: false,
          timesUsed: 0,
        };
        await createQuestion(question);
      }

      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'import',
        entity: 'Câu hỏi',
        entityId: files[0].name,
        summary: `Nhập ${count} câu hỏi từ tệp "${files[0].name}" (${format.toUpperCase()}).`,
      });
      showToast({
        variant: 'success',
        title: `Đã import ${count} câu hỏi`,
        description: files[0].name,
      });
      navigate('/admin/question-bank');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Import câu hỏi"
        description="Nhập câu hỏi hàng loạt từ tệp CSV/JSON/Excel, gắn vào giáo trình và Unit mong muốn."
        badge={<Badge variant="cyan">Hàng loạt</Badge>}
        actions={
          <Button
            variant="outline"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/admin/question-bank')}
          >
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card padding="lg">
            <SectionHeader eyebrow="Bước 1" title="Chọn tệp nguồn" as="h3" />
            <div className="mt-5">
              <FileUpload
                accept=".csv,.json,.xlsx,.xls"
                hint="Hỗ trợ CSV, JSON, Excel — tối đa 10MB mỗi tệp (mô phỏng)."
                onFiles={setFiles}
              />
            </div>
            {files.length > 0 && (
              <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  Đã chọn <span className="font-semibold">{files.length}</span> tệp
                </span>
                <Badge variant="outline">{format.toUpperCase()}</Badge>
              </div>
            )}
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Bước 2" title="Cấu hình import" as="h3" />
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Select
                label="Định dạng tệp"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                options={FORMAT_OPTIONS}
              />
              <Select
                label="Trạng thái khởi tạo"
                value={initStatus}
                onChange={(e) => setInitStatus(e.target.value as QuestionStatus)}
                options={[
                  { value: 'Draft', label: 'Bản nháp (Draft)' },
                  { value: 'Pending', label: 'Chờ duyệt (Pending)' },
                ]}
              />
              <Select
                label="Giáo trình đích"
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  setUnitId('');
                }}
                placeholder="Chọn giáo trình"
                options={[{ value: '', label: 'Không gắn giáo trình' }, ...books.map((b) => ({ value: b.id, label: b.title }))]}
              />
              <Select
                label="Unit đích"
                value={unitId}
                onChange={(e) => setUnitId(e.target.value)}
                placeholder="Chọn Unit"
                options={[{ value: '', label: 'Không gắn Unit' }, ...filteredUnits.map((u) => ({ value: u.id, label: u.title }))]}
              />
              <Input
                label="Số câu hỏi mẫu cần tạo"
                type="number"
                min={1}
                max={10}
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                helperText="1 – 10 câu hỏi mẫu sẽ được sinh từ tệp đã chọn."
              />
            </div>
          </Card>

          <Card padding="lg">
            <SectionHeader eyebrow="Tùy chọn" title="Tự sinh câu hỏi bằng AI" as="h3" />
            <div className="mt-5 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyanbrand-50 text-cyanbrand-600 dark:bg-cyanbrand-950/70 dark:text-cyanbrand-400">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    Sinh câu hỏi tự động từ nội dung tài liệu
                  </p>
                  <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Chỉ mô phỏng: hệ thống tạo một AI job loại “Sinh câu hỏi” ở trạng thái chờ xử lý và tự động sinh
                    câu hỏi mẫu dựa trên tệp đã chọn. Không gọi AI thật trong giai đoạn này.
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={useAi}
                onClick={() => setUseAi((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  useAi ? 'bg-cyanbrand-600 dark:bg-cyanbrand-500' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    useAi ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card variant="elevated" padding="lg">
            <SectionHeader eyebrow="Tóm tắt" title="Tổng quan import" as="h3" />
            <dl className="mt-5 space-y-3.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Tệp đã chọn</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{files.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Định dạng</dt>
                <dd className="font-medium text-slate-800 dark:text-slate-100">{format.toUpperCase()}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Giáo trình</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">
                  {books.find((b) => b.id === bookId)?.title ?? '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Unit</dt>
                <dd className="text-right font-medium text-slate-800 dark:text-slate-100">
                  {selectedUnit?.title ?? '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">Trạng thái khởi tạo</dt>
                <dd>
                  <Badge variant={initStatus === 'Pending' ? 'warning' : 'default'}>
                    {initStatus === 'Pending' ? 'Chờ duyệt' : 'Bản nháp'}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-slate-500 dark:text-slate-400">AI sinh câu hỏi</dt>
                <dd>
                  <Badge variant={useAi ? 'cyan' : 'outline'}>{useAi ? 'Bật' : 'Tắt'}</Badge>
                </dd>
              </div>
            </dl>

            <Button
              fullWidth
              className="mt-5"
              leftIcon={useAi ? <Wand2 className="h-4 w-4" /> : <UploadCloud className="h-4 w-4" />}
              loading={importing}
              onClick={() => void handleImport()}
            >
              Bắt đầu import
            </Button>
          </Card>

          <Card variant="muted" padding="lg">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                <FileSpreadsheet className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Mẹo chuẩn bị tệp</p>
                <ul className="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  <li>• Một dòng cho mỗi câu hỏi, kèm cột loại, độ khó, đáp án.</li>
                  <li>• Đặt tên cột thống nhất để hệ thống ánh xạ chính xác.</li>
                  <li>• Kiểm tra encoding UTF-8 trước khi import.</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
