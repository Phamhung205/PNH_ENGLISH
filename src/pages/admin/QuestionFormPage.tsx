import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ImagePlus, Plus, Save, Trash2, Wand2 } from 'lucide-react';
import { PageHeader, SectionHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  Input,
  RichTextEditor,
  Select,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import { bookRepository, nextQuestionId, pushAuditLog, questionRepository, unitRepository } from '@/repositories';
import {
  DIFFICULTY_LABELS,
  QUESTION_TYPE_LABELS,
  type Difficulty,
  type Question,
  type QuestionOption,
  type QuestionType,
} from '@/types';

const OPTION_TYPES: QuestionType[] = ['multiple_choice', 'vocabulary', 'reading', 'true_false'];
const ACCEPT_TYPES: QuestionType[] = ['fill_blank', 'grammar', 'sentence_transformation'];

function makeOptions(labels: string[]): QuestionOption[] {
  return labels.map((label, index) => ({
    id: `opt-${String.fromCharCode(97 + index)}`,
    label,
    isCorrect: index === 0,
  }));
}

export function QuestionFormPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorId = currentAdmin?.id ?? '';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { items: questions, create } = useCollection(questionRepository);
  const { items: books } = useCollection(bookRepository);
  const { items: units } = useCollection(unitRepository);

  const [type, setType] = useState<QuestionType>('multiple_choice');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [options, setOptions] = useState<QuestionOption[]>(makeOptions(['', '']));
  const [correctAnswer, setCorrectAnswer] = useState('');
  const [acceptedAnswers, setAcceptedAnswers] = useState('');
  const [keyword, setKeyword] = useState('');
  const [passage, setPassage] = useState('');
  const [explanation, setExplanation] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [topic, setTopic] = useState('');
  const [bookId, setBookId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [tags, setTags] = useState('');
  const [sourcePage, setSourcePage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const showOptions = OPTION_TYPES.includes(type);
  const showKeyword = type === 'sentence_transformation';
  const showAccept = ACCEPT_TYPES.includes(type);
  const showPassage = type === 'reading' || type === 'mixed';

  const filteredUnits = useMemo(
    () => (bookId ? units.filter((unit) => unit.bookId === bookId) : units),
    [units, bookId]
  );

  const chapterId = useMemo(() => {
    const unit = units.find((item) => item.id === unitId);
    return unit?.chapterId;
  }, [units, unitId]);

  const handleTypeChange = (nextType: QuestionType) => {
    setType(nextType);
    if (nextType === 'true_false') {
      setOptions(makeOptions(['True', 'False']));
    } else if (OPTION_TYPES.includes(nextType) && options.length < 2) {
      setOptions(makeOptions(['', '']));
    }
  };

  const updateOption = (id: string, patch: Partial<QuestionOption>) => {
    setOptions((prev) => prev.map((opt) => (opt.id === id ? { ...opt, ...patch } : opt)));
  };

  const setCorrectOption = (id: string) => {
    setOptions((prev) => prev.map((opt) => ({ ...opt, isCorrect: opt.id === id })));
  };

  const addOption = () => {
    setOptions((prev) => [
      ...prev,
      { id: `opt-${String.fromCharCode(97 + prev.length)}`, label: '', isCorrect: false },
    ]);
  };

  const removeOption = (id: string) => {
    setOptions((prev) => (prev.length > 2 ? prev.filter((opt) => opt.id !== id) : prev));
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!content.trim()) next.content = 'Vui lòng nhập nội dung câu hỏi.';
    if (!topic.trim()) next.topic = 'Vui lòng nhập chủ đề.';
    if (showOptions) {
      const labels = options.map((opt) => opt.label.trim()).filter(Boolean);
      if (labels.length < 2) next.options = 'Cần ít nhất 2 lựa chọn có nội dung.';
      else if (!options.some((opt) => opt.isCorrect)) next.options = 'Chọn một đáp án đúng.';
    }
    if (showAccept && !correctAnswer.trim() && !showOptions) {
      next.correctAnswer = 'Vui lòng nhập đáp án đúng.';
    }
    if (showKeyword && !keyword.trim()) next.keyword = 'Vui lòng nhập từ khóa.';
    if (!explanation.trim()) next.explanation = 'Vui lòng nhập giải thích đáp án.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) {
      showToast({ variant: 'warning', title: 'Vui lòng kiểm tra lại biểu mẫu' });
      return;
    }
    setSaving(true);
    const now = new Date().toISOString();
    const id = nextQuestionId(questions);
    const parsedAnswers = acceptedAnswers
      .split(/[\n,]/)
      .map((value) => value.trim())
      .filter(Boolean);
    const question: Question = {
      id,
      type,
      content: content.trim(),
      imageUrl: imageUrl.trim() || undefined,
      options: showOptions
        ? options
            .filter((opt) => opt.label.trim())
            .map((opt, index) => ({
              id: `opt-${String.fromCharCode(97 + index)}`,
              label: opt.label.trim(),
              isCorrect: opt.isCorrect,
            }))
        : [],
      correctAnswer: correctAnswer.trim() || undefined,
      acceptedAnswers: parsedAnswers.length ? parsedAnswers : undefined,
      keyword: showKeyword ? keyword.trim() || undefined : undefined,
      passage: showPassage ? passage.trim() || undefined : undefined,
      explanation: explanation.trim(),
      difficulty,
      topic: topic.trim(),
      bookId: bookId || undefined,
      chapterId,
      unitId: unitId || undefined,
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      sourcePage: sourcePage.trim() || undefined,
      status: 'Draft',
      createdBy: actorId,
      createdByName: actorName,
      updatedAt: now,
      version: 1,
      versions: [
        { version: 1, status: 'Draft', updatedAt: now, updatedBy: actorName, note: 'Khởi tạo câu hỏi' },
      ],
      reviewHistory: [],
      deleted: false,
      timesUsed: 0,
    };
    try {
      await create(question);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Câu hỏi',
        entityId: id,
        summary: `Tạo câu hỏi ${id} (${QUESTION_TYPE_LABELS[type]}) trong ngân hàng câu hỏi.`,
      });
      showToast({ variant: 'success', title: 'Đã tạo câu hỏi', description: id });
      navigate('/admin/question-bank');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Tạo câu hỏi mới"
        description="Khởi tạo câu hỏi trong ngân hàng toàn hệ thống. Câu hỏi được lưu ở trạng thái Bản nháp để chờ duyệt."
        badge={<Badge variant="warning">Draft</Badge>}
        actions={
          <>
            <Button
              variant="outline"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => navigate('/admin/question-bank')}
            >
              Quay lại
            </Button>
            <Button
              leftIcon={<Save className="h-4 w-4" />}
              loading={saving}
              onClick={() => void handleSubmit()}
            >
              Lưu câu hỏi
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card padding="lg">
            <SectionHeader eyebrow="Nội dung" title="Câu hỏi & đáp án" as="h3" />

            <div className="mt-5 space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Select
                  label="Loại câu hỏi"
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
                  options={(Object.keys(QUESTION_TYPE_LABELS) as QuestionType[]).map((key) => ({
                    value: key,
                    label: QUESTION_TYPE_LABELS[key],
                  }))}
                />
                <Select
                  label="Độ khó"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                  options={(Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
                    value: key,
                    label: DIFFICULTY_LABELS[key],
                  }))}
                />
              </div>

              <div>
                <p className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Nội dung câu hỏi
                </p>
                <RichTextEditor
                  value={content}
                  onChange={setContent}
                  placeholder="Nhập nội dung câu hỏi, có thể định dạng..."
                  minHeightClass="min-h-[150px]"
                />
                {errors.content && <p className="mt-1 text-xs text-rose-600">{errors.content}</p>}
              </div>

              {showPassage && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="passage"
                    className="block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Đoạn văn / Reading passage
                  </label>
                  <textarea
                    id="passage"
                    value={passage}
                    onChange={(e) => setPassage(e.target.value)}
                    rows={4}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                    placeholder="Dán đoạn đọc hiểu tại đây..."
                  />
                </div>
              )}

              {showOptions && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Lựa chọn trả lời</p>
                    <Button variant="ghost" size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={addOption}>
                      Thêm lựa chọn
                    </Button>
                  </div>
                  <div className="space-y-2.5">
                    {options.map((opt, index) => (
                      <div key={opt.id} className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setCorrectOption(opt.id)}
                          aria-label="Đánh dấu đáp án đúng"
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                            opt.isCorrect
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-400'
                              : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-400'
                          }`}
                        >
                          {opt.isCorrect ? <Check className="h-4 w-4" /> : String.fromCharCode(65 + index)}
                        </button>
                        <Input
                          value={opt.label}
                          onChange={(e) => updateOption(opt.id, { label: e.target.value })}
                          placeholder={`Lựa chọn ${String.fromCharCode(65 + index)}`}
                        />
                        {options.length > 2 && (
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label="Xóa lựa chọn"
                            onClick={() => removeOption(opt.id)}
                          >
                            <Trash2 className="h-4 w-4 text-rose-500" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  {errors.options && <p className="text-xs text-rose-600">{errors.options}</p>}
                </div>
              )}

              {showKeyword && (
                <Input
                  label="Từ khóa bắt buộc"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  error={errors.keyword}
                  placeholder="Ví dụ: CONSEQUENTLY"
                />
              )}

              {showAccept && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input
                    label="Đáp án đúng"
                    value={correctAnswer}
                    onChange={(e) => setCorrectAnswer(e.target.value)}
                    error={errors.correctAnswer}
                    placeholder="Đáp án chuẩn"
                  />
                  <Input
                    label="Đáp án chấp nhận (cách nhau bởi dấu phẩy)"
                    value={acceptedAnswers}
                    onChange={(e) => setAcceptedAnswers(e.target.value)}
                    placeholder="verified, validated, confirmed"
                  />
                </div>
              )}

              <div>
                <p className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
                  Giải thích đáp án
                </p>
                <RichTextEditor
                  value={explanation}
                  onChange={setExplanation}
                  placeholder="Giải thích vì sao đáp án đúng, kèm kiến thức liên quan..."
                  minHeightClass="min-h-[120px]"
                />
                {errors.explanation && <p className="mt-1 text-xs text-rose-600">{errors.explanation}</p>}
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card padding="lg">
            <SectionHeader eyebrow="Phân loại" title="Liên kết học liệu" as="h3" />
            <div className="mt-5 space-y-4">
              <Input
                label="Chủ đề"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                error={errors.topic}
                placeholder="Ví dụ: Grammar"
              />
              <Select
                label="Giáo trình"
                value={bookId}
                onChange={(e) => {
                  setBookId(e.target.value);
                  setUnitId('');
                }}
                placeholder="Chọn giáo trình"
                options={[{ value: '', label: 'Không gắn giáo trình' }, ...books.map((b) => ({ value: b.id, label: b.title }))]}
              />
              <Select
                label="Unit"
                value={unitId}
                onChange={(e) => {
                  setUnitId(e.target.value);
                  const unit = units.find((item) => item.id === e.target.value);
                  if (unit && !topic.trim()) setTopic(unit.topic);
                }}
                placeholder="Chọn Unit"
                options={[{ value: '', label: 'Không gắn Unit' }, ...filteredUnits.map((u) => ({ value: u.id, label: u.title }))]}
              />
              <Input
                label="Nguồn trang"
                value={sourcePage}
                onChange={(e) => setSourcePage(e.target.value)}
                placeholder="Ví dụ: p. 34"
              />
              <Input
                label="Tags (cách nhau bởi dấu phẩy)"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="verb-form, academic"
              />
              <Input
                label="Ảnh minh họa (URL)"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                leftIcon={<ImagePlus className="h-4 w-4" />}
                placeholder="https://..."
              />
            </div>
          </Card>

          <Card variant="muted" padding="lg">
            <div className="flex items-start gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
                <Wand2 className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-800 dark:text-slate-100">Ghi chú quy trình</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Câu hỏi mới được lưu ở trạng thái <span className="font-medium">Draft</span>. Sau khi hoàn thiện,
                  chuyển sang <span className="font-medium">Pending</span> để quản trị viên phê duyệt trước khi đưa vào
                  Quiz &amp; Exam.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
