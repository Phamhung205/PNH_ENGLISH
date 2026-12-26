import { ArrowRight, BookOpen, CalendarDays, Flame, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { Classroom, UserProfile } from '@/types';

export interface WelcomeSectionProps {
  user: UserProfile;
  activeClass: Classroom;
  streakDays: number;
  dailyGoalPercent: number;
}

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 18) return 'Good Afternoon';
  return 'Good Evening';
}

function formatCurrentDate(date: Date): string {
  return new Intl.DateTimeFormat('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

const HERO_IMAGE =
  'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' +
  encodeURIComponent(
    'editorial photograph of a bright university library desk, open English academic textbooks and handwritten notes, warm natural window light, minimalist composition, muted warm ivory tones, shallow depth of field'
  ) +
  '&image_size=landscape_4_3';

export function WelcomeSection({
  user,
  activeClass,
  streakDays,
  dailyGoalPercent,
}: WelcomeSectionProps) {
  const navigate = useNavigate();
  const now = new Date();
  const greeting = getTimeGreeting(now);
  const formattedDate = formatCurrentDate(now);
  const firstName = user.name.split(' ').slice(-1)[0];

  return (
    <section
      aria-label="Chào mừng sinh viên"
      className="overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-slate-800 dark:bg-surface-darkcard"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Editorial text column (asymmetric: 7/12) */}
        <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="eh-eyebrow">{formattedDate}</span>
              <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-3.5 w-3.5" />
                {activeClass.semester}
              </span>
            </div>

            <h1 className="font-serif text-3xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-4xl lg:text-[2.75rem] dark:text-slate-50">
              {greeting}, <span className="text-brand-700 dark:text-cyanbrand-400">{firstName}</span>.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-500 sm:text-base dark:text-slate-400">
              Sẵn sàng cho phiên học hôm nay tại lớp{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {activeClass.name}
              </span>
              . Duy trì nhịp độ luyện tập đều đặn để chạm mốc mục tiêu học kỳ.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Badge variant="outline" size="sm">
                {activeClass.code} · {activeClass.level}
              </Badge>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                GV phụ trách: {activeClass.instructor}
              </span>
            </div>
          </div>

          {/* Editorial metrics row */}
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-slate-200/90 bg-slate-200/90 sm:max-w-md dark:border-slate-800 dark:bg-slate-800">
            <div className="bg-white p-4 dark:bg-surface-darkcard">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <Flame className="h-3.5 w-3.5 text-amber-500" />
                Chuỗi học tập
              </span>
              <p className="mt-2 eh-figure text-2xl text-slate-900 dark:text-slate-50">
                {streakDays}
                <span className="ml-1 text-sm font-medium text-slate-400">ngày</span>
              </p>
            </div>
            <div className="bg-white p-4 dark:bg-surface-darkcard">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">
                <Target className="h-3.5 w-3.5 text-cyanbrand-500" />
                Mục tiêu tuần
              </span>
              <p className="mt-2 eh-figure text-2xl text-slate-900 dark:text-slate-50">
                {dailyGoalPercent}
                <span className="ml-0.5 text-sm font-medium text-slate-400">%</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="lg"
              onClick={() => navigate('/learning-books')}
              rightIcon={<ArrowRight className="h-4 w-4" />}
            >
              Continue Learning
            </Button>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
              <BookOpen className="h-3.5 w-3.5" />
              {activeClass.memberCount} thành viên trong lớp
            </span>
          </div>
        </div>

        {/* Image column (5/12) */}
        <div className="relative min-h-[220px] border-t border-slate-200/90 lg:col-span-5 lg:border-l lg:border-t-0 dark:border-slate-800">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900"
          />
          <img
            src={HERO_IMAGE}
            alt="Không gian học tập học thuật tại thư viện đại học"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/35 to-transparent lg:bg-gradient-to-r lg:from-white/40 lg:to-transparent dark:lg:from-surface-darkcard/40"
          />
          <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-white/25 bg-slate-950/45 px-3.5 py-2.5 backdrop-blur-sm">
            <p className="text-[11px] font-medium uppercase tracking-eyebrow text-white/80">
              Học kỳ hiện tại
            </p>
            <p className="mt-0.5 font-serif text-sm text-white">
              {activeClass.name}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
