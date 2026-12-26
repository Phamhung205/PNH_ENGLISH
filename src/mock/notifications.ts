import type { NotificationItem } from '@/types';

export const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'noti-1',
    title: 'Bài Quiz Unit 4 đã mở',
    message: 'Academic Collocations & Linking Words hiện đã sẵn sàng để luyện tập.',
    timeAgo: '10 phút trước',
    read: false,
    type: 'info',
    link: '/quiz',
  },
  {
    id: 'noti-2',
    title: 'Nhận xét bài Writing Essay #2',
    message: 'Giảng viên đã phản hồi cấu trúc đoạn thân bài và từ vựng học thuật.',
    timeAgo: '2 giờ trước',
    read: false,
    type: 'success',
    link: '/writing',
  },
  {
    id: 'noti-3',
    title: 'Lịch thi thử giữa kỳ ENG101-A',
    message: 'Kiểm tra hệ thống trước 19:00 thứ Sáu tuần này tại mục Exams.',
    timeAgo: 'Hôm qua',
    read: true,
    type: 'warning',
    link: '/exams',
  },
];
