import { useEffect, useRef } from 'react';
import { Menu, PanelLeft } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ThemeSelector } from '@/components/common/ThemeSelector';
import { Breadcrumb } from '@/components/ui/Breadcrumb';
import { SearchInput } from '@/components/ui/SearchInput';
import { findNavItemByPath, getRoleHome } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { useToast } from '@/hooks/useToast';
import type { BreadcrumbItem } from '@/types';
import { cn } from '@/utils/cn';
import { ClassSelector } from './ClassSelector';
import { NotificationMenu } from './NotificationMenu';
import { UserMenu } from './UserMenu';

export function Header() {
  const location = useLocation();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const { role } = useAuth();
  const {
    openMobileDrawer,
    toggleSidebarCollapsed,
    searchQuery,
    setSearchQuery,
  } = useLayout();

  const currentNav = findNavItemByPath(location.pathname);
  const roleHome = role ? getRoleHome(role) : '/';

  const breadcrumbItems: BreadcrumbItem[] = currentNav
    ? location.pathname === roleHome
      ? [{ label: currentNav.label }]
      : [{ label: 'Dashboard', path: roleHome }, { label: currentNav.label }]
    : [{ label: 'Dashboard', path: roleHome }, { label: 'Trang hiện tại' }];

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && searchQuery.trim()) {
      showToast({
        variant: 'info',
        title: `Tìm kiếm: "${searchQuery.trim()}"`,
        description:
          'Thanh tìm kiếm toàn cục đã sẵn sàng kết nối API tìm kiếm học liệu.',
      });
    }
  };

  const iconButtonClass =
    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-slate-700/70 dark:bg-surface-darkcard dark:text-slate-300 dark:hover:bg-slate-800';

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200/80 bg-surface-light/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-surface-dark/85">
      <div className="flex h-16 items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        {/* Left: Sidebar toggle + Breadcrumb */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={openMobileDrawer}
            aria-label="Mở menu điều hướng"
            className={cn(iconButtonClass, 'lg:hidden')}
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label="Đóng/mở Sidebar"
            title="Đóng/mở Sidebar"
            className={cn(iconButtonClass, 'hidden lg:inline-flex')}
          >
            <PanelLeft className="h-4 w-4" />
          </button>

          <Breadcrumb items={breadcrumbItems} className="hidden sm:block" />
          <span className="truncate font-serif text-base font-semibold text-slate-900 sm:hidden dark:text-slate-50">
            {currentNav?.label ?? 'English Hub'}
          </span>
        </div>

        {/* Center: Global Search on md+ */}
        <div className="hidden max-w-md flex-1 px-2 md:flex">
          <SearchInput
            ref={searchInputRef}
            value={searchQuery}
            onChange={setSearchQuery}
            onKeyDown={handleSearchKeyDown}
            shortcutHint="Ctrl K"
            inputSize="sm"
            placeholder="Tìm học liệu, quiz, từ vựng..."
          />
        </div>

        {/* Right: Class Selector + Theme + Notifications + Account */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">
            <ClassSelector />
          </div>
          <ThemeSelector />
          <NotificationMenu />
          <UserMenu />
        </div>
      </div>

      {/* Mobile compact search + class selector row */}
      <div className="flex items-center gap-2 border-t border-slate-200/70 px-3 py-2 md:hidden dark:border-slate-800/70">
        <div className="min-w-0 flex-1">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            onKeyDown={handleSearchKeyDown}
            inputSize="sm"
            placeholder="Tìm học liệu, bài tập..."
          />
        </div>
        <div className="shrink-0 sm:hidden">
          <ClassSelector />
        </div>
      </div>
    </header>
  );
}
