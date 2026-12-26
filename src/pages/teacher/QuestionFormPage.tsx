import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, Save, Send, Trash2, X } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  ErrorState,
  Input,
  Select,
  TableSkeleton,
} from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import { useAuth } from '@/contexts/AuthContext';
import {
  bookRepository,
  chapterRepository,
  nextQuestionId,
  pushAuditLog,
  questionRepository,
  uid,
  unitRepository,
} from '@/repositories';
import { DIFFICULTY_LABELS, QUESTION_TYPE_LABELS } from '@/types';
import type { Difficulty, Question, QuestionOption, QuestionStatus, QuestionType } from '@/types';

const OPTION_TYPES: QuestionType[] = ['multiple_choice', 'true_false', 'vocabulary', 'grammar', 'reading'];

function defaultOptions(type: QuestionType): QuestionOption[] {
  if (type === 'true_false') {
    return [
      { id: uid('opt'), label: 'True', isCorrect: true },
      { id: uid('opt'), label: 'False', isCorrect: false },
    ];
  }
  return [
    { id: uid('opt'), label: '', isCorrect: true },
    { id: uid('opt'), label: '', isCorrect: false },
  ];
}

interface FormErrors {
  content?: string;
  options?: string;
  answer?: string;
  topic?: string;
}

export function QuestionFormPage() {
  const { questionId } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user, role } = useAuth();
  const teacherId = user?.id ?? '';
  const teacherName = user?.name ?? 'Người dùng';
  const actorRoleLabel = role === 'ADMIN' ? 'Quản trị viên' : 'Giảng viên';

  const questionCollection = useCollection(questionRepository);
  const books = useCollection(bookRepository);
  const chapters = useCollection(chapterRepository);
  const units = useCollection(unitRepository);

  const isEditing = Boolean(questionId);
  const editing = useMemo(
    () => questionCollection.items.find((item) => item.id === questionId),
    [questionCollection.items, questionId]
  );

  const [type, setType] = useState<QuestionType>('multiple_choice');
  const [content, setContent] = useState('');
  const [passage, setPassage] = useState('');
  const [options, setOptions] = useState<QuestionOption[]>(defaultOptions('multiple_choice'));
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [acceptedAnswers, setAcceptedAnswers] = useState('');
  const [keyword, setKeyword] = useState('');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [topic, setTopic] = useState('');
  const [bookId, setBookId] = useState('');
  const [chapterId, setChapterId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [sourcePage, setSourcePage] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const isOptionType = OPTION_TYPES.includes(type);

  useEffect(() => {
    if (!isEditing || !editing || initialized) return;
    setType(editing.type);
    setContent(editing.content);
    setPassage(editing.passage ?? '');
    setOptions(editing.options.length ? editing.options : defaultOptions(editing.type));
    setCorrectAnswer(editing.correctAnswer ?? '');
    setAcceptedAnswers((editing.acceptedAnswers ?? []).join('\n'));
    setKeyword(editing.keyword ?? '');
    setExplanation(editing.explanation);
    setDifficulty(editing.difficulty);
    setTopic(editing.topic);
    setBookId(editing.bookId ?? '');
    setChapterId(editing.chapterId ?? '');
    setUnitId(editing.unitId ?? '');
    setTags(editing.tags);
    setSourcePage(editing.sourcePage ?? '');
    setImageUrl(editing.imageUrl ?? '');
    setInitialized(true);
  }, [isEditing, editing, initialized]);

  const chapterOptions = useMemo(
    () => chapters.items.filter((item) => !bookId || item.bookId === bookId),
    [chapters.items, bookId]
  );
  const unitOptions = useMemo(
    () => units.items.filter((item) => !chapterId || item.chapterId === chapterId),
    [units.items, chapterId]
  );

  const handleTypeChange = (nextType: QuestionType) => {
    setType(nextType);
    if (OPTION_TYPES.includes(nextType)) {
      const isEmpty = options.length === 0 || options.every((opt) => !opt.label.trim());
      if (nextType === 'true_false' || isEmpty) {
        setOptions(defaultOptions(nextType));
      }
    }
  };

  const updateOption = (id: string, patch: Partial<QuestionOption>) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, ...patch } : opt)));
  };

  const markCorrect = (id: string) => {
    setOptions((prev) => prev.map((opt) => ({ ...opt, isCorrect: opt.id === id })));
  };

  const addOption = () => {
    setOptions((prev) => [...prev, { id: uid('opt'), label: '', isCorrect: false }]);
  };

  const removeOption = (id: string) => {
    setOptions((prev) => (prev.length <= 2 ? prev : prev.filter((opt) => opt.id !== id)));
  };

  const addTag = () => {
    const value = tagInput.trim();
    if (!value || tags.includes(value)) return;
    setTags((prev) => [...prev, value]);
    setTagInput('');
  };

  const validate = (): boolean => {
    const next: FormErrors = {};
    if (!content.trim()) next.content = 'Vui lòng nhập nội dung câu hỏi.';
    if (!topic.trim()) next.topic = 'Vui lòng nhập chủ đề.';
    if (isOptionType) {
      const valid = options.filter((opt) => opt.label.trim());
      if (valid.length < 2) next.options = 'Cần ít nhất 2 lựa chọn có nội dung.';
      else if (!valid.some((opt) => opt.isCorrect)) next.options = 'Chọn một đáp án đúng.';
    } else if (!correctAnswer.trim()) {
      next.answer = 'Vui lòng nhập đáp án đúng.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildAnswerFields = () => ({
    options: isOptionType ? options.filter((opt) => opt.label.trim()) : [],
    correctAnswer: isOptionType ? undefined : correctAnswer.trim(),
    acceptedAnswers: isOptionType
      ? undefined
      : acceptedAnswers
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
    keyword: type === 'sentence_transformation' ? keyword.trim() || undefined : undefined,
    passage: type === 'reading' ? passage.trim() || undefined : undefined,
  });

  const handleSave = async (targetStatus: QuestionStatus) => {
    if (!validate()) {
      showToast({ variant: 'warning', title: 'Thiếu thông tin', description: 'Kiểm tra lại các trường bắt buộc.' });
      return;
    }
    setSaving(true);
    const now = new Date().toISOString();
    try {
      if (isEditing && editing) {
        const nextVersion = editing.version + 1;
        await questionCollection.update(editing.id, {
          type,
          content: content.trim(),
          imageUrl: imageUrl.trim() || undefined,
          ...buildAnswerFields(),
          explanation: explanation.trim(),
          difficulty,
          topic: topic.trim(),
          bookId: bookId || undefined,
          chapterId: chapterId || undefined,
          unitId: unitId || undefined,
          tags,
          sourcePage: sourcePage.trim() || undefined,
          status: targetStatus,
          updatedAt: now,
          version: nextVersion,
          versions: [
            ...editing.versions,
            {
              version: nextVersion,
              status: targetStatus,
              updatedAt: now,
              updatedBy: teacherName,
              note: targetStatus === 'Pending' ? 'Gửi duyệt' : 'Cập nhật',
            },
          ],
        });
        pushAuditLog({
          actor: teacherName,
          actorRole: actorRoleLabel,
          action: 'update',
          entity: 'Câu hỏi',
          entityId: editing.id,
          summary: `Cập nhật câu hỏi ${editing.id}`,
        });
        showToast({ variant: 'success', title: 'Đã lưu câu hỏi', description: editing.id });
      } else {
        const newId = nextQuestionId(questionCollection.items);
        const question: Question = {
          id: newId,
          type,
          content: content.trim(),
          imageUrl: imageUrl.trim() || undefined,
          ...buildAnswerFields(),
          explanation: explanation.trim(),
          difficulty,
          topic: topic.trim(),
          bookId: bookId || undefined,
          chapterId: chapterId || undefined,
          unitId: unitId || undefined,
          tags,
          sourcePage: sourcePage.trim() || undefined,
          status: targetStatus,
          createdBy: teacherId,
          createdByName: teacherName,
          updatedAt: now,
          version: 1,
          versions: [
            {
              version: 1,
              status: targetStatus,
              updatedAt: now,
              updatedBy: teacherName,
              note: 'Khởi tạo câu hỏi',
            },
          ],
          reviewHistory: [],
          deleted: false,
          timesUsed: 0,
        };
        await questionCollection.create(question);
        pushAuditLog({
          actor: teacherName,
          actorRole: actorRoleLabel,
          action: 'create',
          entity: 'Câu hỏi',
          entityId: newId,
          summary: `Tạo câu hỏi mới ${newId}`,
        });
        showToast({ variant: 'success', title: 'Đã tạo câu hỏi', description: newId });
      }
      navigate('/teacher/question-bank');
    } finally {
      setSaving(false);
    }
  };

  if (questionCollection.isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title={isEditing ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi'} />
        <TableSkeleton rows={5} />
      </div>
    );
  }

  if (questionCollection.error) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title={isEditing ? 'Chỉnh sửa câu hỏi' : 'Tạo câu hỏi'} />
        <ErrorState
          title="Không thể tải dữ liệu câu hỏi"
          description={questionCollection.error}
          errorCode="QUESTION_FORM_ERROR"
          onRetry={() => void questionCollection.reload()}
        />
      </div>
    );
  }

  if (isEditing && !editing) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chỉnh sửa câu hỏi" />
        <EmptyState
          title="Không tìm thấy câu hỏi"
          description={`Câu hỏi "${questionId}" không tồn tại hoặc đã bị xóa.`}
          action={
            <Button variant="primary" size="sm" onClick={() => navigate('/teacher/question-bank')}>
              Quay lại ngân hàng câu hỏi
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={isEditing ? `Chỉnh sửa ${questionId}` : 'Tạo câu hỏi mới'}
        description="Soạn thảo câu hỏi và lưu vào ngân hàng câu hỏi trong phạm vi giảng dạy."
        badge={editing ? <Badge variant="outline">{editing.status}</Badge> : <Badge variant="primary">Bản nháp</Badge>}
        actions={
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/teacher/question-bank')}
          >
            Quay lại
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Nội dung" title="Câu hỏi" />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Loại câu hỏi"
                  value={type}
                  onChange={(event) => handleTypeChange(event.target.value as QuestionType)}
                  options={(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((key) => ({
                    value: key,
                    label: QUESTION_TYPE_LABELS[key],
                  }))}
                />
                <Select
                  label="Độ khó"
                  value={difficulty}
                  onChange={(event) => setDifficulty(event.target.value as Difficulty)}
                  options={(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                    value: key,
                    label: DIFFICULTY_LABELS[key],
                  }))}
                />
              </div>

              {type === 'reading' && (
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Đoạn văn (passage)
                  </label>
                  <textarea
                    value={passage}
                    onChange={(event) => setPassage(event.target.value)}
                    rows={5}
                    placeholder="Dán đoạn văn đọc hiểu tại đây..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Nội dung câu hỏi <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  rows={3}
                  placeholder="Nhập nội dung câu hỏi..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
                {errors.content && <p className="text-xs text-rose-600 dark:text-rose-400">{errors.content}</p>}
              </div>
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader
                eyebrow="Đáp án"
                title={isOptionType ? 'Lựa chọn trả lời' : 'Đáp án điền / biến đổi'}
                description={isOptionType ? 'Đánh dấu vào ô tròn để chọn đáp án đúng.' : undefined}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              {isOptionType ? (
                <>
                  {errors.options && (
                    <p className="text-xs text-rose-600 dark:text-rose-400">{errors.options}</p>
                  )}
                  <div className="space-y-2.5">
                    {options.map((opt) => (
                      <div key={opt.id} className="flex items-center gap-3">
                        <button
                          type="button"
                          aria-label="Chọn đáp án đúng"
                          onClick={() => markCorrect(opt.id)}
                          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            opt.isCorrect
                              ? 'border-brand-500 bg-brand-500 text-white'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {opt.isCorrect && <span className="h-2 w-2 rounded-full bg-white" />}
                        </button>
                        <Input
                          value={opt.label}
                          onChange={(event) => updateOption(opt.id, { label: event.target.value })}
                          placeholder="Nội dung lựa chọn"
                        />
                        {type !== 'true_false' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Xóa lựa chọn"
                            disabled={options.length <= 2}
                            onClick={() => removeOption(opt.id)}
                            className="text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  {type !== 'true_false' && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Plus className="h-3.5 w-3.5" />}
                      onClick={addOption}
                    >
                      Thêm lựa chọn
                    </Button>
                  )}
                </>
              ) : (
                <div className="space-y-4">
                  <Input
                    label="Đáp án đúng"
                    value={correctAnswer}
                    onChange={(event) => setCorrectAnswer(event.target.value)}
                    error={errors.answer}
                    placeholder="VD: verified"
                  />
                  <div className="space-y-1.5">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                      Danh sách đáp án chấp nhận (mỗi dòng một đáp án)
                    </label>
                    <textarea
                      value={acceptedAnswers}
                      onChange={(event) => setAcceptedAnswers(event.target.value)}
                      rows={3}
                      placeholder={'verified\nvalidated\nconfirmed'}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                    />
                  </div>
                  {type === 'sentence_transformation' && (
                    <Input
                      label="Từ khóa (keyword)"
                      value={keyword}
                      onChange={(event) => setKeyword(event.target.value)}
                      placeholder="VD: CONSEQUENTLY"
                    />
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Giải thích" title="Lời giải & ghi chú" />
            </CardHeader>
            <CardContent>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Giải thích đáp án
                </label>
                <textarea
                  value={explanation}
                  onChange={(event) => setExplanation(event.target.value)}
                  rows={3}
                  placeholder="Giải thích vì sao đáp án đúng..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-4">
          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Phân loại" title="Thuộc tính" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Chủ đề"
                value={topic}
                onChange={(event) => setTopic(event.target.value)}
                error={errors.topic}
                placeholder="VD: Grammar, Vocabulary..."
              />
              <Select
                label="Giáo trình"
                value={bookId}
                onChange={(event) => {
                  setBookId(event.target.value);
                  setChapterId('');
                  setUnitId('');
                }}
                options={[
                  { value: '', label: 'Không gán giáo trình' },
                  ...books.items.map((book) => ({ value: book.id, label: book.title })),
                ]}
              />
              <Select
                label="Chương"
                value={chapterId}
                onChange={(event) => {
                  setChapterId(event.target.value);
                  setUnitId('');
                }}
                options={[
                  { value: '', label: 'Không gán chương' },
                  ...chapterOptions.map((chapter) => ({ value: chapter.id, label: chapter.title })),
                ]}
              />
              <Select
                label="Unit"
                value={unitId}
                onChange={(event) => setUnitId(event.target.value)}
                options={[
                  { value: '', label: 'Không gán unit' },
                  ...unitOptions.map((unit) => ({ value: unit.id, label: unit.title })),
                ]}
              />
              <div className="grid grid-cols-1 gap-4">
                <Input
                  label="Trang nguồn"
                  value={sourcePage}
                  onChange={(event) => setSourcePage(event.target.value)}
                  placeholder="VD: p. 34"
                />
                <Input
                  label="Đường dẫn hình ảnh (tùy chọn)"
                  value={imageUrl}
                  onChange={(event) => setImageUrl(event.target.value)}
                  placeholder="https://..."
                />
              </div>
            </CardContent>
          </Card>

          <Card padding="lg">
            <CardHeader>
              <SectionHeader eyebrow="Thẻ" title="Tags" />
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {tags.length === 0 && (
                  <span className="text-xs text-slate-400 dark:text-slate-500">Chưa có thẻ nào.</span>
                )}
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {tag}
                    <button
                      type="button"
                      aria-label={`Xóa thẻ ${tag}`}
                      onClick={() => setTags((prev) => prev.filter((item) => item !== tag))}
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <Input
                value={tagInput}
                onChange={(event) => setTagInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Nhập thẻ rồi nhấn Enter"
                rightElement={
                  <Button variant="ghost" size="sm" onClick={addTag} aria-label="Thêm thẻ">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                }
              />
            </CardContent>
          </Card>

          <Card variant="muted" padding="lg">
            <div className="flex flex-col gap-2.5">
              <Button
                variant="primary"
                fullWidth
                loading={saving}
                leftIcon={<Send className="h-4 w-4" />}
                onClick={() => void handleSave('Pending')}
              >
                Lưu & Gửi duyệt
              </Button>
              <Button
                variant="outline"
                fullWidth
                loading={saving}
                leftIcon={<Save className="h-4 w-4" />}
                onClick={() => void handleSave(isEditing && editing ? editing.status : 'Draft')}
              >
                {isEditing ? 'Lưu thay đổi' : 'Lưu nháp'}
              </Button>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Câu hỏi sẽ được lưu vào ngân hàng. Trạng thái mặc định là “Draft”, gửi duyệt để chuyển sang “Pending”.
              </p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
