import { useMemo } from 'react';
import { ArrowLeft, Check, Layers, Star } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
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
import { WORD_STATE_LABELS } from '@/types';
import type { WordLearnState, VocabProgress, VocabWord } from '@/types';

type ProgressRecord = VocabProgress & { id: string };

const STATE_VARIANT: Record<WordLearnState, 'default' | 'cyan' | 'warning' | 'success'> = {
  new: 'default',
  learning: 'cyan',
  reviewing: 'warning',
  mastered: 'success',
};

export function VocabularySetDetailPage() {
  const { setId } = useParams<{ setId: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { user } = useAuth();

  const {
    items: sets,
    isLoading: setsLoading,
    error: setsError,
    reload: reloadSets,
  } = useCollection(vocabSetRepository);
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

  const set = useMemo(() => sets.find((item) => item.id === setId) ?? null, [sets, setId]);

  const setWords = useMemo<VocabWord[]>(() => {
    if (!set) return [];
    const byId = new Map(words.map((word) => [word.id, word]));
    return set.wordIds
      .map((wordId) => byId.get(wordId))
      .filter((word): word is VocabWord => Boolean(word));
  }, [set, words]);

  const progressMap = useMemo(() => {
    const map: Record<string, ProgressRecord> = {};
    progressItems.forEach((item) => {
      map[item.wordId] = item;
    });
    return map;
  }, [progressItems]);

  const isLoading = setsLoading || wordsLoading;
  const loadError = setsError ?? wordsError ?? progressError;

  const handleRetry = () => {
    void reloadSets();
    void reloadWords();
    void reloadProgress();
  };

  const toggleFavorite = async (word: VocabWord) => {
    const existing = progressMap[word.id];
    const now = new Date().toISOString();
    try {
      if (existing) {
        await updateProgress(existing.id, { favorite: !existing.favorite });
        showToast({
          variant: 'success',
          title: existing.favorite ? 'Đã bỏ yêu thích' : 'Đã thêm vào yêu thích',
          description: word.word,
        });
      } else {
        await createProgress({
          id: word.id,
          wordId: word.id,
          state: 'new',
          favorite: true,
          reviewCount: 0,
          lastReviewedIso: now,
        });
        showToast({ variant: 'success', title: 'Đã thêm vào yêu thích', description: word.word });
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể cập nhật từ vựng',
        description: err instanceof Error ? err.message : 'Đã xảy ra lỗi.',
      });
      return;
    }
    pushAuditLog({
      actor: user?.name ?? 'Người dùng',
      actorRole: 'STUDENT',
      action: 'update',
      entity: 'Vocabulary word',
      entityId: word.id,
      summary: `Cập nhật trạng thái yêu thích cho từ "${word.word}".`,
    });
  };

  const markMastered = async (word: VocabWord) => {
    const existing = progressMap[word.id];
    const now = new Date().toISOString();
    try {
      if (existing) {
        await updateProgress(existing.id, {
          state: 'mastered',
          reviewCount: existing.reviewCount + 1,
          lastReviewedIso: now,
        });
      } else {
        await createProgress({
          id: word.id,
          wordId: word.id,
          state: 'mastered',
          favorite: false,
          reviewCount: 1,
          lastReviewedIso: now,
        });
      }
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Không thể cập nhật tiến độ từ vựng',
        description: err instanceof Error ? err.message : 'Đã xảy ra lỗi.',
      });
      return;
    }
    pushAuditLog({
      actor: user?.name ?? 'Người dùng',
      actorRole: 'STUDENT',
      action: 'update',
      entity: 'Vocabulary word',
      entityId: word.id,
      summary: `Đánh dấu "${word.word}" là đã thuộc.`,
    });
    showToast({ variant: 'success', title: 'Đã đánh dấu đã thuộc', description: word.word });
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in" aria-busy="true">
        <PageHeader title="Chi tiết bộ từ vựng" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chi tiết bộ từ vựng" />
        <ErrorState
          title="Không thể tải bộ từ vựng"
          description={loadError}
          onRetry={handleRetry}
        />
      </div>
    );
  }

  if (!set) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader title="Chi tiết bộ từ vựng" />
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="Không tìm thấy bộ từ vựng"
          description="Bộ từ có thể đã bị xoá hoặc đường dẫn không hợp lệ."
          action={
            <Button variant="outline" size="sm" onClick={() => navigate('/student/vocabulary')}>
              Về danh sách bộ từ
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title={set.title}
        description={set.description}
        badge={
          <>
            <Badge variant="cyan" size="sm">
              {set.level}
            </Badge>
            <Badge variant="outline" size="sm">
              {set.topic}
            </Badge>
          </>
        }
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

      {setWords.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="Bộ từ chưa có từ vựng"
          description="Bộ từ này hiện chưa có từ nào được thêm vào."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {setWords.map((word) => {
            const record = progressMap[word.id];
            const state: WordLearnState = record?.state ?? 'new';
            const favorite = record?.favorite ?? false;
            return (
              <Card key={word.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                      {word.word}
                    </h3>
                    <p className="mt-0.5 font-serif text-sm text-slate-500 dark:text-slate-400">
                      {word.ipa}
                    </p>
                  </div>
                  <Badge variant={STATE_VARIANT[state]} size="sm">
                    {WORD_STATE_LABELS[state]}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="outline" size="sm">
                    {word.partOfSpeech}
                  </Badge>
                  <span className="text-sm font-medium text-cyanbrand-700 dark:text-cyanbrand-300">
                    {word.meaning}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-slate-50/80 p-3 dark:bg-slate-900/50">
                  <p className="font-serif text-sm italic text-slate-700 dark:text-slate-200">
                    “{word.example}”
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{word.exampleVi}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    Ôn tập {record?.reviewCount ?? 0} lần
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={favorite ? 'secondary' : 'ghost'}
                      size="sm"
                      leftIcon={
                        <Star
                          className="h-4 w-4"
                          fill={favorite ? 'currentColor' : 'none'}
                        />
                      }
                      onClick={() => void toggleFavorite(word)}
                    >
                      {favorite ? 'Bỏ thích' : 'Yêu thích'}
                    </Button>
                    <Button
                      variant={state === 'mastered' ? 'outline' : 'primary'}
                      size="sm"
                      leftIcon={<Check className="h-4 w-4" />}
                      disabled={state === 'mastered'}
                      onClick={() => void markMastered(word)}
                    >
                      Đã thuộc
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
