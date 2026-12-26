import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Layers,
  LayoutGrid,
  MonitorSmartphone,
  Palette,
  PanelLeft,
  Sparkles,
  SunMoon,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common';
import {
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardSkeleton,
  Dropdown,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Table,
  TableSkeleton,
  Tabs,
  type TableColumn,
} from '@/components/ui';
import { APP_BRAND, ROLE_META } from '@/config/constants';
import { useAuth } from '@/contexts/AuthContext';
import { useLayout } from '@/contexts/LayoutContext';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { useDisclosure } from '@/hooks/useDisclosure';
import {
  DEMO_AVATAR_TEAM,
  DEMO_LAYOUT_MODULES,
  type DemoModuleRow,
} from '@/pages/design-system/demoData';

const PAGE_SIZE = 5;

export function DashboardDemoPage() {
  const navigate = useNavigate();
  const { user, role, activeClass, unreadCount } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const {
    sidebarCollapsed,
    toggleSidebarCollapsed,
    openMobileDrawer,
    searchQuery,
  } = useLayout();
  const { showToast } = useToast();
  const demoModal = useDisclosure(false);

  const [activeTab, setActiveTab] = useState<'layout' | 'design-system'>('layout');
  const [currentPage, setCurrentPage] = useState(1);

  // Design System interactive playground state
  const [sampleInput, setSampleInput] = useState('');
  const [sampleSearch, setSampleSearch] = useState('');
  const [sampleLevel, setSampleLevel] = useState('b1');
  const [showSkeletonPreview, setShowSkeletonPreview] = useState(false);

  const totalPages = Math.ceil(DEMO_LAYOUT_MODULES.length / PAGE_SIZE);
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return DEMO_LAYOUT_MODULES.slice(start, start + PAGE_SIZE);
  }, [currentPage]);

  // All hooks must run before any early return.
  if (!user || !role || !activeClass) {
    return null;
  }

  const moduleColumns: TableColumn<DemoModuleRow>[] = [
    {
      key: 'moduleName',
      header: 'Trang / Module',
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">
            {row.moduleName}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{row.route}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Phân nhóm',
      render: (row) => <Badge variant="outline">{row.category}</Badge>,
    },
    {
      key: 'access',
      header: 'Vai trò truy cập',
      render: (row) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {row.access}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Trạng thái khung',
      render: (row) => (
        <Badge
          variant={
            row.status === 'Ready'
              ? 'success'
              : row.status === 'Role Scoped'
                ? 'cyan'
                : 'primary'
          }
          dot
        >
          {row.status}
        </Badge>
      ),
    },
    {
      key: 'action',
      header: 'Kiểm tra chuyển trang',
      align: 'right',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(row.route)}
          rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
        >
          Mở trang
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Demo — Global Layout & Design System"
        description={`${APP_BRAND.name} (${APP_BRAND.slogan}) · Trang demo kiểm thử Sidebar, Header, phân quyền 3 vai trò, Dark Mode và bộ thành phần dùng chung.`}
        badge={
          <Badge variant="cyan" dot>
            {APP_BRAND.version}
          </Badge>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleTheme}
              leftIcon={<SunMoon className="h-4 w-4" />}
            >
              {theme === 'dark' ? 'Bật Light Mode' : 'Bật Dark Mode'}
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={demoModal.open}
              leftIcon={<Sparkles className="h-4 w-4" />}
            >
              Mở Modal Demo
            </Button>
          </>
        }
      />

      {/* Mode Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          activeTab={activeTab}
          onChange={(id) => setActiveTab(id as 'layout' | 'design-system')}
          items={[
            {
              id: 'layout',
              label: 'Kiểm thử Global Layout',
              icon: <LayoutGrid className="h-4 w-4" />,
            },
            {
              id: 'design-system',
              label: 'Design System (17 UI Components)',
              icon: <Palette className="h-4 w-4" />,
              badge: 17,
            },
          ]}
        />
      </div>

      {activeTab === 'layout' ? (
        <div className="space-y-6">
          {/* Live Layout & Context Verification Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Tài khoản hiện tại
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {user.name}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant={ROLE_META[role].badgeVariant} size="sm" dot>
                      {role}
                    </Badge>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {user.studentCode}
                    </span>
                  </div>
                </div>
                <Avatar name={user.name} size="md" status={user.status} />
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Lớp học đang chọn (Header)
                  </p>
                  <p className="mt-1 truncate font-display text-base font-semibold text-slate-900 dark:text-white">
                    {activeClass.code}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    {activeClass.name}
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400">
                  <BookOpen className="h-4 w-4" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Trạng thái Sidebar & Responsive
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {sidebarCollapsed ? 'Đang thu gọn (Rail)' : 'Đang mở rộng'}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={toggleSidebarCollapsed}
                      className="hidden lg:inline-flex items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-cyanbrand-400"
                    >
                      <PanelLeft className="h-3.5 w-3.5" />
                      Đổi trạng thái
                    </button>
                    <button
                      type="button"
                      onClick={openMobileDrawer}
                      className="inline-flex lg:hidden items-center gap-1 text-xs font-medium text-brand-600 hover:underline dark:text-cyanbrand-400"
                    >
                      <MonitorSmartphone className="h-3.5 w-3.5" />
                      Mở Drawer Mobile
                    </button>
                  </div>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyanbrand-50 text-cyanbrand-600 dark:bg-cyanbrand-950 dark:text-cyanbrand-400">
                  <Layers className="h-4 w-4" />
                </div>
              </div>
            </Card>

            <Card>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Header Search & Thông báo
                  </p>
                  <p className="mt-1 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {unreadCount} chưa đọc
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                    Từ khóa: {searchQuery ? `"${searchQuery}"` : 'Chưa nhập'}
                  </p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400">
                  <Bell className="h-4 w-4" />
                </div>
              </div>
            </Card>
          </div>

          {/* Checklist + Role Info */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                action={
                  <Badge variant="primary" size="sm">
                    Live Navigation Check
                  </Badge>
                }
              >
                <CardTitle>Kiểm thử điều hướng các trang trong Global Layout</CardTitle>
                <CardDescription>
                  Thử mở từng route bên dưới để kiểm tra điều hướng trong Global Layout.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4">
                <Table
                  columns={moduleColumns}
                  data={paginatedRows}
                  rowKey={(row) => row.id}
                />
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={DEMO_LAYOUT_MODULES.length}
                  pageSize={PAGE_SIZE}
                  onPageChange={setCurrentPage}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Checklist nghiệm thu Layout</CardTitle>
                <CardDescription>
                  Xác nhận nhanh trước khi phát triển từng trang chức năng.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  'Logo ENGLISH HUB & slogan đồng nhất',
                  'Sidebar thu gọn trên Desktop & Drawer trên Mobile',
                  'Header đủ Breadcrumb, Search, Lớp học, Thông báo, Tài khoản',
                  'Light Mode & Dark Mode lưu trạng thái',
                  'Phân quyền menu 3 vai trò Student, Teacher, Admin',
                  'Cuộn độc lập Sidebar & Main Content, không tràn ngang',
                ].map((label) => (
                  <div
                    key={label}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                    <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {label}
                    </span>
                  </div>
                ))}

                <div className="pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onClick={() => setActiveTab('design-system')}
                  >
                    Xem toàn bộ 17 Design System UI
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        /* Tab 2: Design System Interactive Showcase */
        <div className="space-y-6">
          {/* 1. Buttons & Badges & Avatars */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Button & Badge</CardTitle>
                <CardDescription>
                  Các biến thể nút bấm và nhãn trạng thái theo bộ nhận diện Blue + Cyan.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <Button
                    variant="primary"
                    onClick={() =>
                      showToast({
                        variant: 'success',
                        title: 'Primary Action',
                        description: 'Toast Notification hoạt động ổn định.',
                      })
                    }
                  >
                    Primary
                  </Button>
                  <Button variant="secondary">Secondary</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="danger">Danger</Button>
                  <Button variant="primary" loading>
                    Loading
                  </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="default">Default</Badge>
                  <Badge variant="primary" dot>
                    Primary
                  </Badge>
                  <Badge variant="cyan" dot>
                    Cyan Accent
                  </Badge>
                  <Badge variant="success">Completed</Badge>
                  <Badge variant="warning">Pending</Badge>
                  <Badge variant="danger">Overdue</Badge>
                  <Badge variant="outline">B2 Academic</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Avatar, Dropdown & Breadcrumb</CardTitle>
                <CardDescription>
                  Hiển thị người dùng, nhóm thành viên, menu thả xuống và điều hướng phân cấp.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Avatar name="Nguyễn Minh Anh" size="sm" status="online" />
                    <Avatar name="Trần Hoàng Nam" size="md" status="busy" />
                    <Avatar name="Lê Thảo Vy" size="lg" status="offline" />
                  </div>
                  <AvatarGroup items={DEMO_AVATAR_TEAM} max={3} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50">
                  <Breadcrumb
                    items={[
                      { label: 'Learning Books', path: '/learning-books' },
                      { label: 'Unit 4: Academic Writing' },
                    ]}
                  />
                  <Dropdown
                    trigger={
                      <Button
                        variant="outline"
                        size="sm"
                        rightIcon={<ChevronDown className="h-3.5 w-3.5" />}
                      >
                        Tác vụ nhanh
                      </Button>
                    }
                    items={[
                      {
                        id: 'toast-info',
                        label: 'Gửi Toast Info',
                        onClick: () =>
                          showToast({
                            variant: 'info',
                            title: 'Thông tin hệ thống',
                            description: 'Dropdown menu hoạt động chính xác.',
                          }),
                      },
                      {
                        id: 'toast-warn',
                        label: 'Gửi Toast Warning',
                        onClick: () =>
                          showToast({
                            variant: 'warning',
                            title: 'Cảnh báo mẫu',
                            description: 'Kiểm tra hiển thị cảnh báo Dark/Light Mode.',
                          }),
                      },
                      {
                        id: 'toast-err',
                        label: 'Gửi Toast Error',
                        danger: true,
                        dividerBefore: true,
                        onClick: () =>
                          showToast({
                            variant: 'error',
                            title: 'Lỗi mô phỏng',
                            description: 'Kiểm tra thông báo lỗi cho người dùng.',
                          }),
                      },
                    ]}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 2. Form Inputs, Select, SearchInput & Tabs */}
          <Card>
            <CardHeader>
              <CardTitle>Input, Search Input, Select & Underline Tabs</CardTitle>
              <CardDescription>
                Bộ nhập liệu đồng nhất chiều cao, trạng thái focus và thông báo lỗi.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Input
                  label="Tên bộ từ vựng"
                  placeholder="Ví dụ: IELTS Band 7.5 Vocabulary"
                  value={sampleInput}
                  onChange={(e) => setSampleInput(e.target.value)}
                  helperText="Hỗ trợ tiếng Việt và tiếng Anh."
                />
                <div className="space-y-1.5">
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Search Input
                  </span>
                  <SearchInput
                    value={sampleSearch}
                    onChange={setSampleSearch}
                    shortcutHint="Ctrl K"
                    placeholder="Lọc thành phần..."
                  />
                </div>
                <Select
                  label="Trình độ mục tiêu"
                  value={sampleLevel}
                  onChange={(e) => setSampleLevel(e.target.value)}
                  options={[
                    { value: 'a2', label: 'A2 Elementary' },
                    { value: 'b1', label: 'B1 Intermediate' },
                    { value: 'b2', label: 'B2 Upper-Intermediate' },
                    { value: 'c1', label: 'C1 Advanced' },
                  ]}
                />
              </div>

              <Tabs
                variant="underline"
                activeTab="all"
                onChange={() => {}}
                items={[
                  { id: 'all', label: 'Tất cả thành phần', badge: 17 },
                  { id: 'forms', label: 'Biểu mẫu & Nhập liệu', badge: 4 },
                  { id: 'feedback', label: 'Phản hồi & Trạng thái', badge: 5 },
                ]}
              />
            </CardContent>
          </Card>

          {/* 3. Loading Skeleton, Empty State, Error State & Modal Trigger */}
          <Card>
            <CardHeader
              action={
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSkeletonPreview((prev) => !prev)}
                  >
                    {showSkeletonPreview ? 'Ẩn Skeleton' : 'Xem Skeleton'}
                  </Button>
                  <Button variant="primary" size="sm" onClick={demoModal.open}>
                    Kiểm tra Modal
                  </Button>
                </div>
              }
            >
              <CardTitle>Loading Skeleton, Empty State & Error State</CardTitle>
              <CardDescription>
                Các trạng thái chờ tải dữ liệu, danh sách trống và phục hồi khi gặp lỗi.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {showSkeletonPreview && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <CardSkeleton />
                  <TableSkeleton rows={3} />
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <EmptyState
                  title="Chưa có bài tập được chọn"
                  description="Empty State hiển thị nhất quán khi người dùng chưa có dữ liệu hoặc bộ lọc không khớp."
                  action={
                    <Button
                      size="sm"
                      onClick={() =>
                        showToast({
                          variant: 'info',
                          title: 'Hành động từ Empty State',
                        })
                      }
                    >
                      Khám phá ngay
                    </Button>
                  }
                />

                <ErrorState
                  title="Không thể tải dữ liệu mẫu"
                  description="Error State cung cấp thông tin rõ ràng cùng nút thử lại ngay tại chỗ."
                  errorCode="ERR_DEMO_503"
                  onRetry={() =>
                    showToast({
                      variant: 'success',
                      title: 'Đã kích hoạt thử lại',
                      description: 'Callback onRetry hoạt động bình thường.',
                    })
                  }
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Demo Modal */}
      <Modal
        open={demoModal.isOpen}
        onClose={demoModal.close}
        title="Modal Component — ENGLISH HUB"
        description="Kiểm tra backdrop blur, phím Escape, cuộn nội dung và Dark Mode."
        footer={
          <>
            <Button variant="outline" onClick={demoModal.close}>
              Đóng
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                demoModal.close();
                showToast({
                  variant: 'success',
                  title: 'Đã xác nhận từ Modal',
                  description: 'Modal và Toast phối hợp hoạt động mượt mà.',
                });
              }}
            >
              Xác nhận
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300">
          <p>
            Đây là thành phần <strong>Modal</strong> thuộc Design System của{' '}
            <strong>ENGLISH HUB</strong>. Modal tự động khóa cuộn nền, hỗ trợ nhấn{' '}
            <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-xs dark:border-slate-700 dark:bg-slate-800">
              Esc
            </kbd>{' '}
            để đóng và giữ độ tương phản tốt trên cả Light/Dark Mode.
          </p>
          <Input
            label="Ghi chú kiểm thử nhanh"
            placeholder="Nhập nội dung bất kỳ để kiểm tra focus bên trong Modal..."
          />
        </div>
      </Modal>
    </div>
  );
}
