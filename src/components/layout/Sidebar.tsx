import { useEffect } from 'react';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { Badge } from '@/components/ui/Badge';
import { ROLE_META } from '@/config/constants';
import { getNavigationForRole } from '@/config/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { cn } from '@/utils/cn';
import { SidebarItem } from './SidebarItem';

export function Sidebar() {
  const { role } = useAuth();
  const {
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileDrawerOpen,
    closeMobileDrawer,
  } = useLayout();

  const navGroups = role ? getNavigationForRole(role) : [];
  const roleMeta = role ? ROLE_META[role] : null;

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMobileDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen, closeMobileDrawer]);

  const renderNavContent = (isCollapsed: boolean, onItemSelect?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand header */}
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-slate-200/80 px-4 dark:border-slate-800/80',
          isCollapsed ? 'justify-center px-2' : 'justify-between'
        )}
      >
        <BrandLogo collapsed={isCollapsed} showSlogan={!isCollapsed} />
        {onItemSelect && (
          <button
            type="button"
            onClick={closeMobileDrawer}
            aria-label="Đóng menu điều hướng"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 lg:hidden dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Scrollable navigation list */}
      <nav
        aria-label="Menu chính"
        className="eh-scrollbar flex-1 space-y-6 overflow-x-hidden overflow-y-auto px-3 py-5"
      >
        {navGroups.map((group) => (
          <div key={group.id} className="space-y-1.5">
            {!isCollapsed ? (
              <p className="eh-eyebrow px-3 pb-1">{group.label}</p>
            ) : (
              <div
                className="mx-auto my-2 h-px w-6 bg-slate-200 dark:bg-slate-800"
                aria-hidden="true"
              />
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <SidebarItem
                  key={item.id}
                  item={item}
                  collapsed={isCollapsed}
                  onSelect={onItemSelect}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom role status & desktop collapse button */}
      <div className="shrink-0 space-y-2.5 border-t border-slate-200/80 p-3 dark:border-slate-800/80">
        {!isCollapsed && roleMeta && (
          <div className="flex items-center justify-between rounded-lg bg-slate-100/70 px-3 py-2 dark:bg-slate-900/60">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Vai trò
            </span>
            <Badge variant={roleMeta.badgeVariant} size="sm" dot>
              {roleMeta.shortLabel}
            </Badge>
          </div>
        )}

        <button
          type="button"
          onClick={toggleSidebarCollapsed}
          title={isCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar'}
          aria-label={isCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar'}
          className={cn(
            'hidden w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-brand-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:flex dark:border-slate-700/70 dark:bg-surface-darkcard dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-cyanbrand-400',
            isCollapsed && 'justify-center px-0'
          )}
        >
          {isCollapsed ? (
            <PanelLeftOpen className="h-4 w-4 shrink-0" />
          ) : (
            <>
              <PanelLeftClose className="h-4 w-4 shrink-0" />
              <span>Thu gọn Sidebar</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop & Laptop fixed-height Sidebar */}
      <aside
        className={cn(
          'hidden border-r border-slate-200/80 bg-surface-light transition-[width] duration-200 ease-out lg:flex lg:flex-col lg:shrink-0 dark:bg-surface-dark',
          sidebarCollapsed ? 'lg:w-[78px]' : 'lg:w-[272px]'
        )}
      >
        {renderNavContent(sidebarCollapsed)}
      </aside>

      {/* Mobile & Tablet Drawer */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Điều hướng ENGLISH HUB"
        >
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm transition-opacity"
            onClick={closeMobileDrawer}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-slate-200 bg-surface-light shadow-elevated dark:border-slate-800 dark:bg-surface-dark">
            {renderNavContent(false, closeMobileDrawer)}
          </aside>
        </div>
      )}
    </>
  );
}
