import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Eye, Layers, RotateCcw, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Select,
} from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/useToast';
import { useCollection } from '@/hooks/useCollection';
import {
  pushAuditLog,
  vocabProgressRepository,
  vocabSetRepository,
  vocabWordRepository,
} from '@/repositories';
import type { VocabProgress, VocabWord } from '@/types';

type Stage = 'setup' | 'review' | 'done';
type ProgressRecord = VocabProgress & { id: string };

export function VocabularyReviewPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const { items: sets, isLoading: setsLoading, error: setsError, reload: reloadSets } = useCollection(vocabSetRepository);
  const {
    items: words,
    isLoading: wordsLoading,
    error: wordsError,
    reload: reloadWords,
  } = useCollection(vocabWordRepository);
  const {
    items: progressItems,
    create: createProgress,
    update: updateProgress,
    error: progressError,
    reload: reloadProgress,
  } = useCollection(vocabProgressRepository);

  const [setId, setSetId] = useState<'all' | string>('all');
  const [stage, setStage] = useState<Stage>('setup');
  const [queue, setQueue] = useState<VocabWord[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [remembered, setRemembered] = useState(0);
  const [forgotten, setForgotten] = useState(0);

  const isLoading = setsLoading || wordsLoading;
  const error = setsError ?? wordsError ?? progressError;

  const handleRetry = () => {
    void reloadSets();
    void reloadWords();
    void reloadProgress();
  };

  const progressMap = useMemo(() => {
    const map: Record<string, ProgressRecord> = {};
    progressItems.forEach((item) => {
      map[item.wordId] = item;
    });
    return map;
  }, [progressItems]);

  const availableWords = useMemo<VocabWord[]>(() => {
    if (setId === 'all') return words;
    const set = sets.find((item) => item.id === setId);
    if (!set) return [];
    const byId = new Map(words.map((word) => [word.id, word]));
    return set.wordIds
      .map((wordId) => byId.get(wordId))
      .filter((word): word is VocabWord => Boolean(word));
  }, [setId, sets, words]);

  const startReview = () => {
    if (availableWords.length === 0) {
      showToast({
        variant: 'warning',
        title: 'Không có từ để ôn',
        description: 'Bộ từ đã chọn hiện chưa có từ vựng nào.',
      });
      return;
    }
    setQueue([...availableWords]);
    setIndex(0);
    setFlipped(false);
    setRemembered(0);
    setForgotten(0);
    setStage('review');
  };

  const handleAnswer = async (didRemember: boolean) => {
    const word = queue[index];
    if (!word) return;
    const existing = progressMap[word.id];
    const now = new Date().toISOString();
    const nextState = didRemember ? 'mastered' : 'reviewing';

    try {
      if (existing) {
        await updateProgress(existing.id, {
          state: nextState,
          reviewCount: existing.reviewCount + 1,
          lastReviewedIso: now,
        });
      } else {
        await createProgress({
          id: word.id,
          wordId: word.id,
          state: nextState,
          favorite: false,
          reviewCount: 1,
          lastReviewedIso: now,
        });
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể lưu kết quả ôn tập',
        description: err instanceof Error ? err.message : 'Đã xảy ra lỗi.',
      });
      return;
    }

    const totalRemembered = remembered + (didRemember ? 1 : 0);
    const totalForgotten = forgotten + (didRemember ? 0 : 1);

    pushAuditLog({
      actor: user?.name ?? 'Người dùng',
      actorRole: 'STUDENT',
      action: 'update',
      entity: 'Vocabulary word',
      entityId: word.id,
      summary: `${didRemember ? 'Đã nhớ' : 'Chưa nhớ'} từ "${word.word}".`,
    });

    if (index + 1 >= queue.length) {
      setRemembered(totalRemembered);
      setForgotten(totalForgotten);
      setStage('done');
      const accuracy = Math.round((totalRemembered / queue.length) * 100);
      showToast({
        variant: 'success',
        title: 'Hoàn thành phiên ôn tập',
        description: `Nhớ ${totalRemembered}/${queue.length} từ · độ chính xác ${accuracy}%.`,
      });
      return;
    }

    setRemembered(totalRemembered);
    setForgotten(totalForgotten);
    setIndex((prev) => prev + 1);
    setFlipped(false);
  };

  const currentWord = queue[index];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Ôn tập từ vựng"
        description="Phiên flashcard ngắt quãng: lật thẻ để kiểm tra nghĩa và tự đánh giá mức độ ghi nhớ."
        badge={<Badge variant="cyan">Flashcard</Badge>}
        actions={
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/student/vocabulary')}
          >
            Quay lại
          </Button>
        }
      />

      {isLoading ? (
        <div className="mx-auto max-w-2xl" aria-busy="true">
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải dữ liệu ôn tập"
          description={error}
          onRetry={handleRetry}
        />
      ) : stage === 'setup' ? (
        <Card className="mx-auto max-w-xl">
          <span className="eh-eyebrow">Thiết lập phiên ôn</span>
          <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Chọn bộ từ vựng để bắt đầu
          </h2>
          <div className="mt-4">
            <Select
              label="Bộ từ vựng"
              value={setId}
              onChange={(event) => setSetId(event.target.value)}
              options={[
                { value: 'all', label: 'Tất cả từ vựng' },
                ...sets.map((set) => ({ value: set.id, label: set.title })),
              ]}
            />
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Sẽ ôn <strong>{availableWords.length}</strong> từ trong phiên này.
          </p>
          <div className="mt-5">
            <Button
              fullWidth
              leftIcon={<Layers className="h-4 w-4" />}
              onClick={startReview}
              disabled={availableWords.length === 0}
            >
              Bắt đầu ôn tập
            </Button>
          </div>
          {availableWords.length === 0 && (
            <EmptyState
              className="mt-4"
              title="Chưa có từ vựng"
              description="Bộ từ này chưa có từ nào để ôn tập."
            />
          )}
        </Card>
      ) : stage === 'review' && currentWord ? (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>
              Tiến trình {index + 1}/{queue.length}
            </span>
            <span>
              Đã nhớ {remembered} · Chưa nhớ {forgotten}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-500 transition-all"
              style={{ width: `${((index + 1) / queue.length) * 100}%` }}
            />
          </div>

          <Card
            variant="elevated"
            className="flex min-h-[280px] cursor-pointer flex-col items-center justify-center text-center"
            onClick={() => setFlipped((prev) => !prev)}
          >
            {!flipped ? (
              <>
                <span className="eh-eyebrow">Mặt trước</span>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {currentWord.word}
                </h2>
                <p className="mt-2 font-serif text-base text-slate-500 dark:text-slate-400">
                  {currentWord.ipa}
                </p>
                <Badge variant="outline" size="sm" className="mt-3">
                  {currentWord.partOfSpeech}
                </Badge>
                <p className="mt-6 inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
                  <Eye className="h-3.5 w-3.5" />
                  Nhấn để xem nghĩa
                </p>
              </>
            ) : (
              <>
                <span className="eh-eyebrow">Mặt sau</span>
                <p className="mt-4 font-serif text-xl text-cyanbrand-700 dark:text-cyanbrand-300">
                  {currentWord.meaning}
                </p>
                <div className="mt-5 max-w-md rounded-xl bg-slate-50/80 p-4 dark:bg-slate-900/50">
                  <p className="font-serif text-sm italic text-slate-700 dark:text-slate-200">
                    “{currentWord.example}”
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {currentWord.exampleVi}
                  </p>
                </div>
              </>
            )}
          </Card>

          <div className="flex items-center justify-center gap-3">
            <Button
              variant="danger"
              leftIcon={<X className="h-4 w-4" />}
              onClick={() => void handleAnswer(false)}
            >
              Chưa nhớ
            </Button>
            <Button
              leftIcon={<Check className="h-4 w-4" />}
              onClick={() => void handleAnswer(true)}
            >
              Đã nhớ
            </Button>
          </div>
        </div>
      ) : (
        <Card variant="elevated" className="mx-auto max-w-xl text-center">
          <span className="eh-eyebrow">Hoàn thành</span>
          <h2 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Phiên ôn tập đã kết thúc
          </h2>
          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl bg-emerald-50/70 p-4 dark:bg-emerald-950/30">
              <p className="eh-figure text-2xl text-emerald-600 dark:text-emerald-400">{remembered}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Đã nhớ</p>
            </div>
            <div className="rounded-xl bg-rose-50/70 p-4 dark:bg-rose-950/30">
              <p className="eh-figure text-2xl text-rose-600 dark:text-rose-400">{forgotten}</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Chưa nhớ</p>
            </div>
            <div className="rounded-xl bg-slate-50/70 p-4 dark:bg-slate-900/50">
              <p className="eh-figure text-2xl text-slate-900 dark:text-slate-100">
                {queue.length > 0 ? Math.round((remembered / queue.length) * 100) : 0}%
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Độ chính xác</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="outline"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={() => setStage('setup')}
            >
              Ôn lại
            </Button>
            <Button onClick={() => navigate('/student/vocabulary')}>Về danh sách bộ từ</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
