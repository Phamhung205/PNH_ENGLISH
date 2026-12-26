import { useMemo, useState } from 'react';
import { ArrowRight, BookMarked, Layers, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Badge,
  Button,
  Card,
  CardSkeleton,
  EmptyState,
  ErrorState,
  SearchInput,
  Select,
} from '@/components/ui';
import { useCollection } from '@/hooks/useCollection';
import { vocabProgressRepository, vocabSetRepository } from '@/repositories';
import { ENGLISH_LEVELS } from '@/types';
import type { EnglishLevel, VocabSet } from '@/types';

function levelVariant(level: EnglishLevel): 'primary' | 'cyan' | 'default' {
  if (level === 'C1' || level === 'C2') return 'primary';
  if (level === 'B1' || level === 'B2') return 'cyan';
  return 'default';
}

export function VocabularySetsPage() {
  const navigate = useNavigate();
  const { items: sets, isLoading, error: setsError, reload: reloadSets } = useCollection(vocabSetRepository);
  const { items: progress, error: progressError, reload: reloadProgress } = useCollection(vocabProgressRepository);
  const error = setsError ?? progressError;
  const reload = async () => {
    await reloadSets();
    await reloadProgress();
  };
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState<'all' | EnglishLevel>('all');

  const progressByWord = useMemo(() => {
    const map: Record<string, string> = {};
    progress.forEach((item) => {
      map[item.wordId] = item.state;
    });
    return map;
  }, [progress]);

  const totalWords = useMemo(
    () => sets.reduce((sum, set) => sum + set.wordIds.length, 0),
    [sets]
  );
  const masteredWords = useMemo(
    () => progress.filter((item) => item.state === 'mastered').length,
    [progress]
  );
  const masteredPercent = totalWords > 0 ? Math.round((masteredWords / totalWords) * 100) : 0;

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return sets
      .filter((set) => level === 'all' || set.level === level)
      .filter(
        (set) =>
          !keyword ||
          set.title.toLowerCase().includes(keyword) ||
          set.topic.toLowerCase().includes(keyword)
      );
  }, [sets, level, query]);

  const masteredInSet = (set: VocabSet): number =>
    set.wordIds.filter((wordId) => progressByWord[wordId] === 'mastered').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Vocabulary"
        description="Hệ thống từ vựng học thuật theo chủ đề, kèm tiến độ học và ôn tập ngắt quãng."
        badge={<Badge variant="primary">{sets.length} bộ từ</Badge>}
        actions={
          <Button
            size="sm"
            leftIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => navigate('/student/vocabulary/review')}
          >
            Ôn tập
          </Button>
        }
      />

      <Card variant="muted" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950/70 dark:text-brand-400">
            <BookMarked className="h-5 w-5" />
          </span>
          <div>
            <span className="eh-eyebrow">Tiến độ tổng</span>
            <p className="mt-1 font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {masteredWords}
              <span className="text-sm font-medium text-slate-400 dark:text-slate-500">
                /{totalWords} từ đã thuộc
              </span>
            </p>
          </div>
        </div>
        <div className="w-full sm:max-w-sm">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-brand-600 dark:bg-brand-500"
              style={{ width: `${masteredPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Đã nắm vững {masteredPercent}% tổng số từ
          </p>
        </div>
      </Card>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-md">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Tìm bộ từ vựng..."
            inputSize="sm"
          />
        </div>
        <div className="w-full sm:w-48">
          <Select
            selectSize="sm"
            value={level}
            onChange={(event) => setLevel(event.target.value as 'all' | EnglishLevel)}
            options={[
              { value: 'all', label: 'Tất cả trình độ' },
              ...ENGLISH_LEVELS.map((item) => ({ value: item, label: item })),
            ]}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3" aria-busy="true">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      ) : error ? (
        <ErrorState
          title="Không thể tải bộ từ vựng"
          description={error}
          onRetry={() => void reload()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-6 w-6" />}
          title="Không tìm thấy bộ từ vựng"
          description="Hãy thử điều chỉnh từ khóa hoặc bộ lọc trình độ."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((set) => {
            const mastered = masteredInSet(set);
            const percent = Math.round((mastered / set.wordIds.length) * 100);
            return (
              <Card key={set.id} className="flex flex-col">
                <div className="flex items-center justify-between gap-3">
                  <Badge variant={levelVariant(set.level)} size="sm">
                    {set.level}
                  </Badge>
                  <span className="eh-eyebrow">{set.topic}</span>
                </div>

                <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                  {set.title}
                </h3>
                <p className="mt-2 line-clamp-2 font-serif text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {set.description}
                </p>

                <hr className="eh-rule my-4" aria-hidden="true" />

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{set.wordIds.length} từ</span>
                  <span>
                    {mastered} đã thuộc · {percent}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-cyanbrand-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/student/vocabulary/review')}
                  >
                    Ôn tập
                  </Button>
                  <Button
                    size="sm"
                    rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                    onClick={() => navigate(`/student/vocabulary/${set.id}`)}
                  >
                    Xem bộ từ
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
