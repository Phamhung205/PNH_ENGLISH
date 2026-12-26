import { useMemo, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  BookOpen,
  Layers,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  CardSkeleton,
  ConfirmationDialog,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  SearchInput,
  Select,
  Tabs,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useCollection } from '@/hooks/useCollection';
import { useToast } from '@/hooks/useToast';
import {
  bookRepository,
  chapterRepository,
  pushAuditLog,
  uid,
  unitRepository,
} from '@/repositories';
import {
  DIFFICULTY_LABELS,
  ENGLISH_LEVELS,
  type Book,
  type Chapter,
  type Difficulty,
  type EnglishLevel,
  type Unit,
} from '@/types';

interface BookForm {
  title: string;
  author: string;
  publisher: string;
  level: EnglishLevel;
  category: string;
  description: string;
  coverUrl: string;
}

interface ChapterForm {
  id: string;
  title: string;
  order: number;
  description: string;
}

interface UnitForm {
  id: string;
  chapterId: string;
  title: string;
  order: number;
  topic: string;
  description: string;
  durationMinutes: number;
  difficulty: Difficulty;
  objectives: string;
}

type DeleteTarget =
  | { kind: 'book'; id: string; label: string }
  | { kind: 'chapter'; id: string; label: string }
  | { kind: 'unit'; id: string; label: string }
  | null;

const EMPTY_BOOK_FORM: BookForm = {
  title: '',
  author: '',
  publisher: '',
  level: 'B1',
  category: '',
  description: '',
  coverUrl: '',
};

const LEVEL_OPTIONS = ENGLISH_LEVELS.map((level) => ({ value: level, label: level }));
const DIFFICULTY_OPTIONS = (Object.keys(DIFFICULTY_LABELS) as Difficulty[]).map((key) => ({
  value: key,
  label: DIFFICULTY_LABELS[key],
}));

function nextOrder(items: Array<{ order: number }>): number {
  return items.length === 0 ? 1 : Math.max(...items.map((item) => item.order)) + 1;
}

function BookCover({ book }: { book: Book }) {
  const [broken, setBroken] = useState(false);
  if (!book.coverUrl || broken) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        <BookOpen className="h-8 w-8" />
      </div>
    );
  }
  return (
    <img
      src={book.coverUrl}
      alt={book.title}
      loading="lazy"
      onError={() => setBroken(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function BookManagementPage() {
  const { user: currentAdmin, role: actorRole } = useAuth();
  const actorName = currentAdmin?.name ?? 'Quản trị viên';
  const actorRoleLabel =
    actorRole === 'ADMIN' ? 'Quản trị viên' : actorRole === 'TEACHER' ? 'Giảng viên' : 'Người dùng';
  const { showToast } = useToast();

  const books = useCollection(bookRepository);
  const chapters = useCollection(chapterRepository);
  const units = useCollection(unitRepository);

  const [query, setQuery] = useState('');
  const [archivedFilter, setArchivedFilter] = useState<'all' | 'active' | 'archived'>('all');

  const [bookFormOpen, setBookFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [bookForm, setBookForm] = useState<BookForm>(EMPTY_BOOK_FORM);
  const [savingBook, setSavingBook] = useState(false);

  const [contentBook, setContentBook] = useState<Book | null>(null);
  const [contentTab, setContentTab] = useState<'chapters' | 'units'>('chapters');
  const [chapterForm, setChapterForm] = useState<ChapterForm | null>(null);
  const [unitForm, setUnitForm] = useState<UnitForm | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const isLoading = books.isLoading || chapters.isLoading || units.isLoading;
  const error = books.error ?? chapters.error ?? units.error;

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return books.items.filter((book) => {
      if (archivedFilter === 'active' && book.archived) return false;
      if (archivedFilter === 'archived' && !book.archived) return false;
      if (!normalized) return true;
      return (
        book.title.toLowerCase().includes(normalized) ||
        book.author.toLowerCase().includes(normalized) ||
        book.category.toLowerCase().includes(normalized)
      );
    });
  }, [books.items, query, archivedFilter]);

  const bookChapters = useMemo(
    () =>
      contentBook
        ? chapters.items
            .filter((chapter) => chapter.bookId === contentBook.id)
            .sort((a, b) => a.order - b.order)
        : [],
    [chapters.items, contentBook]
  );

  const bookUnits = useMemo(
    () =>
      contentBook
        ? units.items
            .filter((unit) => unit.bookId === contentBook.id)
            .sort((a, b) => a.order - b.order)
        : [],
    [units.items, contentBook]
  );

  const reloadAll = () => {
    void Promise.all([books.reload(), chapters.reload(), units.reload()]);
  };

  const openCreateBook = () => {
    setEditingBook(null);
    setBookForm(EMPTY_BOOK_FORM);
    setBookFormOpen(true);
  };

  const openEditBook = (book: Book) => {
    setEditingBook(book);
    setBookForm({
      title: book.title,
      author: book.author,
      publisher: book.publisher,
      level: book.level,
      category: book.category,
      description: book.description,
      coverUrl: book.coverUrl ?? '',
    });
    setBookFormOpen(true);
  };

  const handleSaveBook = async () => {
    if (!bookForm.title.trim() || !bookForm.author.trim()) {
      showToast({
        variant: 'warning',
        title: 'Thiếu thông tin',
        description: 'Vui lòng nhập tên giáo trình và tác giả.',
      });
      return;
    }
    setSavingBook(true);
    try {
      const nowIso = new Date().toISOString();
      if (editingBook) {
        await books.update(editingBook.id, {
          title: bookForm.title.trim(),
          author: bookForm.author.trim(),
          publisher: bookForm.publisher.trim(),
          level: bookForm.level,
          category: bookForm.category.trim(),
          description: bookForm.description.trim(),
          coverUrl: bookForm.coverUrl.trim() || undefined,
          updatedAt: nowIso,
        });
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: 'update',
          entity: 'Giáo trình',
          entityId: editingBook.id,
          summary: `Cập nhật giáo trình "${bookForm.title.trim()}".`,
        });
        showToast({ variant: 'success', title: 'Đã cập nhật giáo trình', description: bookForm.title.trim() });
      } else {
        const newBook: Book = {
          id: uid('book'),
          title: bookForm.title.trim(),
          author: bookForm.author.trim(),
          publisher: bookForm.publisher.trim(),
          level: bookForm.level,
          category: bookForm.category.trim() || 'General English',
          description: bookForm.description.trim(),
          coverUrl: bookForm.coverUrl.trim() || undefined,
          archived: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        await books.create(newBook);
        pushAuditLog({
          actor: actorName,
          actorRole: actorRoleLabel,
          action: 'create',
          entity: 'Giáo trình',
          entityId: newBook.id,
          summary: `Tạo giáo trình "${newBook.title}".`,
        });
        showToast({ variant: 'success', title: 'Đã tạo giáo trình', description: newBook.title });
      }
      setBookFormOpen(false);
    } finally {
      setSavingBook(false);
    }
  };

  const toggleArchiveBook = async (book: Book) => {
    const nextArchived = !book.archived;
    await books.update(book.id, { archived: nextArchived, updatedAt: new Date().toISOString() });
    pushAuditLog({
      actor: actorName,
      actorRole: actorRoleLabel,
      action: 'update',
      entity: 'Giáo trình',
      entityId: book.id,
      summary: `${nextArchived ? 'Lưu trữ' : 'Khôi phục'} giáo trình "${book.title}".`,
    });
    showToast({
      variant: nextArchived ? 'warning' : 'success',
      title: nextArchived ? 'Đã lưu trữ giáo trình' : 'Đã khôi phục giáo trình',
      description: book.title,
    });
  };

  const openContent = (book: Book) => {
    setContentBook(book);
    setContentTab('chapters');
    setChapterForm(null);
    setUnitForm(null);
  };

  const startAddChapter = () => {
    setContentTab('chapters');
    setChapterForm({
      id: '',
      title: '',
      order: nextOrder(bookChapters),
      description: '',
    });
  };

  const startEditChapter = (chapter: Chapter) => {
    setChapterForm({
      id: chapter.id,
      title: chapter.title,
      order: chapter.order,
      description: chapter.description,
    });
  };

  const saveChapter = async () => {
    if (!contentBook || !chapterForm) return;
    if (!chapterForm.title.trim()) {
      showToast({ variant: 'warning', title: 'Thiếu tên chương' });
      return;
    }
    if (chapterForm.id) {
      await chapters.update(chapterForm.id, {
        title: chapterForm.title.trim(),
        order: chapterForm.order,
        description: chapterForm.description.trim(),
      });
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Chương',
        entityId: chapterForm.id,
        summary: `Cập nhật chương "${chapterForm.title.trim()}" của giáo trình "${contentBook.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã cập nhật chương' });
    } else {
      const newChapter: Chapter = {
        id: uid('ch'),
        bookId: contentBook.id,
        title: chapterForm.title.trim(),
        order: chapterForm.order,
        description: chapterForm.description.trim(),
      };
      await chapters.create(newChapter);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Chương',
        entityId: newChapter.id,
        summary: `Thêm chương "${newChapter.title}" vào giáo trình "${contentBook.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã thêm chương' });
    }
    setChapterForm(null);
  };

  const startAddUnit = () => {
    setContentTab('units');
    setUnitForm({
      id: '',
      chapterId: bookChapters[0]?.id ?? '',
      title: '',
      order: nextOrder(bookUnits),
      topic: '',
      description: '',
      durationMinutes: 45,
      difficulty: 'Easy',
      objectives: '',
    });
  };

  const startEditUnit = (unit: Unit) => {
    setUnitForm({
      id: unit.id,
      chapterId: unit.chapterId,
      title: unit.title,
      order: unit.order,
      topic: unit.topic,
      description: unit.description,
      durationMinutes: unit.durationMinutes,
      difficulty: unit.difficulty,
      objectives: unit.objectives.join('\n'),
    });
  };

  const saveUnit = async () => {
    if (!contentBook || !unitForm) return;
    if (!unitForm.title.trim() || !unitForm.chapterId) {
      showToast({
        variant: 'warning',
        title: 'Thiếu thông tin Unit',
        description: 'Cần có tên Unit và chương trực thuộc.',
      });
      return;
    }
    const objectives = unitForm.objectives
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    if (unitForm.id) {
      await units.update(unitForm.id, {
        chapterId: unitForm.chapterId,
        title: unitForm.title.trim(),
        order: unitForm.order,
        topic: unitForm.topic.trim(),
        description: unitForm.description.trim(),
        durationMinutes: unitForm.durationMinutes,
        difficulty: unitForm.difficulty,
        objectives,
      });
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'update',
        entity: 'Unit',
        entityId: unitForm.id,
        summary: `Cập nhật Unit "${unitForm.title.trim()}" của giáo trình "${contentBook.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã cập nhật Unit' });
    } else {
      const newUnit: Unit = {
        id: uid('unit'),
        bookId: contentBook.id,
        chapterId: unitForm.chapterId,
        title: unitForm.title.trim(),
        order: unitForm.order,
        topic: unitForm.topic.trim(),
        description: unitForm.description.trim(),
        durationMinutes: unitForm.durationMinutes,
        objectives,
        difficulty: unitForm.difficulty,
      };
      await units.create(newUnit);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'create',
        entity: 'Unit',
        entityId: newUnit.id,
        summary: `Thêm Unit "${newUnit.title}" vào giáo trình "${contentBook.title}".`,
      });
      showToast({ variant: 'success', title: 'Đã thêm Unit' });
    }
    setUnitForm(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;

    if (target.kind === 'book') {
      const relatedChapters = chapters.items.filter((chapter) => chapter.bookId === target.id);
      const relatedUnits = units.items.filter((unit) => unit.bookId === target.id);
      await books.remove(target.id);
      await Promise.all(relatedChapters.map((chapter) => chapters.remove(chapter.id)));
      await Promise.all(relatedUnits.map((unit) => units.remove(unit.id)));
      if (contentBook?.id === target.id) setContentBook(null);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'delete',
        entity: 'Giáo trình',
        entityId: target.id,
        summary: `Xóa giáo trình "${target.label}" cùng chương và Unit liên quan.`,
      });
      showToast({ variant: 'success', title: 'Đã xóa giáo trình', description: target.label });
    } else if (target.kind === 'chapter') {
      const relatedUnits = units.items.filter((unit) => unit.chapterId === target.id);
      await chapters.remove(target.id);
      await Promise.all(relatedUnits.map((unit) => units.remove(unit.id)));
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'delete',
        entity: 'Chương',
        entityId: target.id,
        summary: `Xóa chương "${target.label}" cùng các Unit trực thuộc.`,
      });
      showToast({ variant: 'success', title: 'Đã xóa chương', description: target.label });
    } else {
      await units.remove(target.id);
      pushAuditLog({
        actor: actorName,
        actorRole: actorRoleLabel,
        action: 'delete',
        entity: 'Unit',
        entityId: target.id,
        summary: `Xóa Unit "${target.label}".`,
      });
      showToast({ variant: 'success', title: 'Đã xóa Unit', description: target.label });
    }
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Quản lý giáo trình"
        description="Quản lý giáo trình, chương và Unit học tập của toàn bộ hệ thống ENGLISH HUB."
        badge={<Badge variant="primary">{books.items.length} giáo trình</Badge>}
        actions={
          <Button leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateBook}>
            Tạo giáo trình
          </Button>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="w-full sm:w-72">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Tìm theo tên, tác giả, danh mục..."
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              aria-label="Lọc theo trạng thái"
              value={archivedFilter}
              onChange={(event) =>
                setArchivedFilter(event.target.value as 'all' | 'active' | 'archived')
              }
              options={[
                { value: 'all', label: 'Mọi trạng thái' },
                { value: 'active', label: 'Đang lưu hành' },
                { value: 'archived', label: 'Đã lưu trữ' },
              ]}
            />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {chapters.items.length} chương · {units.items.length} Unit
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      ) : error ? (
        <ErrorState description={error} onRetry={reloadAll} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-6 w-6" />}
          title="Không tìm thấy giáo trình"
          description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc trạng thái."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((book) => (
            <div
              key={book.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-soft transition-colors hover:border-brand-300 dark:border-slate-800 dark:bg-surface-darkcard dark:hover:border-brand-700"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                <BookCover book={book} />
                <div className="absolute left-3 top-3 flex gap-2">
                  <Badge variant="primary">{book.level}</Badge>
                  {book.archived && <Badge variant="default">Đã lưu trữ</Badge>}
                </div>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                      {book.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {book.author} · {book.publisher}
                    </p>
                  </div>
                  <Dropdown
                    align="right"
                    trigger={
                      <Button variant="ghost" size="sm" aria-label="Thao tác giáo trình">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    }
                    items={[
                      {
                        id: 'content',
                        label: 'Quản lý nội dung',
                        icon: <Layers className="h-4 w-4" />,
                        onClick: () => openContent(book),
                      },
                      {
                        id: 'edit',
                        label: 'Sửa giáo trình',
                        icon: <Pencil className="h-4 w-4" />,
                        onClick: () => openEditBook(book),
                      },
                      {
                        id: 'archive',
                        label: book.archived ? 'Khôi phục' : 'Lưu trữ',
                        icon: book.archived ? (
                          <ArchiveRestore className="h-4 w-4" />
                        ) : (
                          <Archive className="h-4 w-4" />
                        ),
                        dividerBefore: true,
                        onClick: () => void toggleArchiveBook(book),
                      },
                      {
                        id: 'delete',
                        label: 'Xóa giáo trình',
                        icon: <Trash2 className="h-4 w-4" />,
                        danger: true,
                        onClick: () =>
                          setDeleteTarget({ kind: 'book', id: book.id, label: book.title }),
                      },
                    ]}
                  />
                </div>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {book.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <Badge variant="cyan" size="sm">
                    {book.category}
                  </Badge>
                  <Button variant="outline" size="sm" leftIcon={<Layers className="h-3.5 w-3.5" />} onClick={() => openContent(book)}>
                    Nội dung
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={bookFormOpen}
        onClose={() => setBookFormOpen(false)}
        title={editingBook ? 'Sửa giáo trình' : 'Tạo giáo trình'}
        description="Thông tin cơ bản của giáo trình số."
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setBookFormOpen(false)} disabled={savingBook}>
              Hủy
            </Button>
            <Button onClick={() => void handleSaveBook()} loading={savingBook}>
              {editingBook ? 'Lưu thay đổi' : 'Tạo giáo trình'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Tên giáo trình"
            value={bookForm.title}
            onChange={(event) => setBookForm((prev) => ({ ...prev, title: event.target.value }))}
            placeholder="Academic English Foundation"
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Tác giả"
              value={bookForm.author}
              onChange={(event) =>
                setBookForm((prev) => ({ ...prev, author: event.target.value }))
              }
              placeholder="Dr. Laura Mitchell"
            />
            <Input
              label="Nhà xuất bản"
              value={bookForm.publisher}
              onChange={(event) =>
                setBookForm((prev) => ({ ...prev, publisher: event.target.value }))
              }
              placeholder="Cambridge University Press"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label="Trình độ"
              value={bookForm.level}
              onChange={(event) =>
                setBookForm((prev) => ({ ...prev, level: event.target.value as EnglishLevel }))
              }
              options={LEVEL_OPTIONS}
            />
            <Input
              label="Danh mục"
              value={bookForm.category}
              onChange={(event) =>
                setBookForm((prev) => ({ ...prev, category: event.target.value }))
              }
              placeholder="Academic English"
            />
          </div>
          <Input
            label="Ảnh bìa (URL)"
            value={bookForm.coverUrl}
            onChange={(event) =>
              setBookForm((prev) => ({ ...prev, coverUrl: event.target.value }))
            }
            placeholder="Để trống nếu chưa có ảnh bìa"
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Mô tả
            </label>
            <textarea
              value={bookForm.description}
              onChange={(event) =>
                setBookForm((prev) => ({ ...prev, description: event.target.value }))
              }
              rows={3}
              placeholder="Mô tả nội dung giáo trình..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
            />
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(contentBook)}
        onClose={() => setContentBook(null)}
        title="Quản lý nội dung giáo trình"
        description={contentBook ? `${contentBook.title} · ${contentBook.level}` : ''}
        size="xl"
      >
        {contentBook && (
          <div className="space-y-5">
            <Tabs
              items={[
                { id: 'chapters', label: 'Chương', badge: bookChapters.length },
                { id: 'units', label: 'Unit', badge: bookUnits.length },
              ]}
              activeTab={contentTab}
              onChange={(id) => setContentTab(id as 'chapters' | 'units')}
              variant="underline"
            />

            {contentTab === 'chapters' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Sắp xếp chương theo thứ tự giảng dạy.
                  </p>
                  <Button size="sm" leftIcon={<Plus className="h-3.5 w-3.5" />} onClick={startAddChapter}>
                    Thêm chương
                  </Button>
                </div>

                {chapterForm && (
                  <div className="space-y-3 rounded-xl border border-brand-200/70 bg-brand-50/40 p-4 dark:border-brand-800/60 dark:bg-brand-950/30">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                      <div className="sm:col-span-3">
                        <Input
                          label="Tên chương"
                          value={chapterForm.title}
                          onChange={(event) =>
                            setChapterForm((prev) =>
                              prev ? { ...prev, title: event.target.value } : prev
                            )
                          }
                        />
                      </div>
                      <Input
                        label="Thứ tự"
                        type="number"
                        value={chapterForm.order}
                        onChange={(event) =>
                          setChapterForm((prev) =>
                            prev ? { ...prev, order: Number(event.target.value) || 1 } : prev
                          )
                        }
                      />
                    </div>
                    <Input
                      label="Mô tả"
                      value={chapterForm.description}
                      onChange={(event) =>
                        setChapterForm((prev) =>
                          prev ? { ...prev, description: event.target.value } : prev
                        )
                      }
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setChapterForm(null)}>
                        Hủy
                      </Button>
                      <Button size="sm" onClick={() => void saveChapter()}>
                        {chapterForm.id ? 'Lưu chương' : 'Thêm chương'}
                      </Button>
                    </div>
                  </div>
                )}

                {bookChapters.length === 0 ? (
                  <EmptyState title="Chưa có chương" description="Thêm chương đầu tiên cho giáo trình này." />
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bookChapters.map((chapter) => (
                      <li key={chapter.id} className="flex items-center gap-3 py-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {chapter.order}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {chapter.title}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {chapter.description}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Sửa chương"
                          onClick={() => startEditChapter(chapter)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Xóa chương"
                          onClick={() =>
                            setDeleteTarget({ kind: 'chapter', id: chapter.id, label: chapter.title })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-rose-500" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {contentTab === 'units' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Mỗi Unit thuộc một chương và có thời lượng, độ khó riêng.
                  </p>
                  <Button
                    size="sm"
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                    onClick={startAddUnit}
                    disabled={bookChapters.length === 0}
                  >
                    Thêm Unit
                  </Button>
                </div>

                {unitForm && (
                  <div className="space-y-3 rounded-xl border border-cyanbrand-200/70 bg-cyanbrand-50/40 p-4 dark:border-cyanbrand-800/60 dark:bg-cyanbrand-950/30">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <Input
                        label="Tên Unit"
                        value={unitForm.title}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev ? { ...prev, title: event.target.value } : prev
                          )
                        }
                      />
                      <Select
                        label="Chương"
                        value={unitForm.chapterId}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev ? { ...prev, chapterId: event.target.value } : prev
                          )
                        }
                        options={bookChapters.map((chapter) => ({
                          value: chapter.id,
                          label: `Chương ${chapter.order} · ${chapter.title}`,
                        }))}
                        placeholder="Chọn chương"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <Input
                        label="Chủ đề"
                        value={unitForm.topic}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev ? { ...prev, topic: event.target.value } : prev
                          )
                        }
                      />
                      <Input
                        label="Thời lượng (phút)"
                        type="number"
                        value={unitForm.durationMinutes}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev
                              ? { ...prev, durationMinutes: Number(event.target.value) || 0 }
                              : prev
                          )
                        }
                      />
                      <Select
                        label="Độ khó"
                        value={unitForm.difficulty}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev ? { ...prev, difficulty: event.target.value as Difficulty } : prev
                          )
                        }
                        options={DIFFICULTY_OPTIONS}
                      />
                    </div>
                    <Input
                      label="Thứ tự"
                      type="number"
                      value={unitForm.order}
                      onChange={(event) =>
                        setUnitForm((prev) =>
                          prev ? { ...prev, order: Number(event.target.value) || 1 } : prev
                        )
                      }
                    />
                    <div className="space-y-1.5">
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                        Mục tiêu (mỗi dòng một mục tiêu)
                      </label>
                      <textarea
                        value={unitForm.objectives}
                        onChange={(event) =>
                          setUnitForm((prev) =>
                            prev ? { ...prev, objectives: event.target.value } : prev
                          )
                        }
                        rows={3}
                        placeholder={'Nắm vững từ vựng chủ đề\nLuyện tập kỹ năng đọc hiểu'}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-slate-700 dark:bg-surface-darkcard dark:text-slate-100"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setUnitForm(null)}>
                        Hủy
                      </Button>
                      <Button size="sm" onClick={() => void saveUnit()}>
                        {unitForm.id ? 'Lưu Unit' : 'Thêm Unit'}
                      </Button>
                    </div>
                  </div>
                )}

                {bookUnits.length === 0 ? (
                  <EmptyState title="Chưa có Unit" description="Thêm Unit đầu tiên cho giáo trình này." />
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bookUnits.map((unit) => (
                      <li key={unit.id} className="flex items-center gap-3 py-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {unit.order}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                            {unit.title}
                          </p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {unit.topic} · {unit.durationMinutes} phút ·{' '}
                            {DIFFICULTY_LABELS[unit.difficulty]}
                          </p>
                        </div>
                        <Badge variant="outline" size="sm">
                          {unit.objectives.length} mục tiêu
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Sửa Unit"
                          onClick={() => startEditUnit(unit)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Xóa Unit"
                          onClick={() =>
                            setDeleteTarget({ kind: 'unit', id: unit.id, label: unit.title })
                          }
                        >
                          <Trash2 className="h-4 w-4 text-rose-500" />
                        </Button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleDelete()}
        title="Xác nhận xóa"
        description={
          deleteTarget
            ? deleteTarget.kind === 'book'
              ? `Giáo trình "${deleteTarget.label}" cùng toàn bộ chương và Unit liên quan sẽ bị xóa.`
              : deleteTarget.kind === 'chapter'
                ? `Chương "${deleteTarget.label}" cùng các Unit trực thuộc sẽ bị xóa.`
                : `Unit "${deleteTarget.label}" sẽ bị xóa khỏi giáo trình.`
            : ''
        }
        confirmLabel="Xóa"
        variant="danger"
      />
    </div>
  );
}
