import type { ClassEnrollment, ManagedClass, ManagedUser } from '@/types';

const NOW = '2026-09-01T08:00:00+07:00';

export const MOCK_MANAGED_CLASSES: ManagedClass[] = [
  {
    id: 'cls-eng101',
    code: 'ENG101-A',
    name: 'Academic English Foundation',
    semester: 'HK1 · 2026–2027',
    instructor: 'ThS. Trần Hoàng Nam',
    instructorId: 'tea-01',
    level: 'B1 Intermediate',
    memberCount: 8,
    description: 'Lớp nền tảng tiếng Anh học thuật cho sinh viên năm nhất khối kỹ thuật.',
    archived: false,
    createdAt: NOW,
  },
  {
    id: 'cls-eng204',
    code: 'ENG204-B',
    name: 'IELTS Academic Writing & Reading',
    semester: 'HK1 · 2026–2027',
    instructor: 'Cô Phạm Thu Hà',
    instructorId: 'tea-02',
    level: 'B2 Upper-Intermediate',
    memberCount: 6,
    description: 'Lớp luyện thi IELTS học thuật, tập trung Writing Task 1 & 2 và Reading.',
    archived: false,
    createdAt: NOW,
  },
  {
    id: 'cls-eng302',
    code: 'ENG302-IT',
    name: 'English for Computer Science',
    semester: 'HK1 · 2026–2027',
    instructor: 'ThS. Nguyễn Quốc Bảo',
    instructorId: 'tea-03',
    level: 'B2–C1 Specialized',
    memberCount: 6,
    description: 'Tiếng Anh chuyên ngành Công nghệ thông tin cho sinh viên K22–K23.',
    archived: false,
    createdAt: NOW,
  },
  {
    id: 'cls-eng105',
    code: 'ENG105-C',
    name: 'Business English Essentials',
    semester: 'HK1 · 2026–2027',
    instructor: 'ThS. Trần Hoàng Nam',
    instructorId: 'tea-01',
    level: 'B2 Intermediate',
    memberCount: 5,
    description: 'Tiếng Anh thương mại cho sinh viên khối Kinh tế – Quản trị.',
    archived: false,
    createdAt: NOW,
  },
];

interface StudentSeed {
  id: string;
  name: string;
  code: string;
  email: string;
  department: string;
  className: string;
  status?: ManagedUser['status'];
  onlineStatus?: ManagedUser['onlineStatus'];
}

const STUDENT_SEEDS: StudentSeed[] = [
  { id: 'stu-01', name: 'Nguyễn Minh Anh', code: 'SV2210482', email: 'minhanh.nguyen@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG101-A', onlineStatus: 'online' },
  { id: 'stu-02', name: 'Trần Gia Huy', code: 'SV2210510', email: 'giahuy.tran@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG101-A', onlineStatus: 'online' },
  { id: 'stu-03', name: 'Phạm Khánh Linh', code: 'SV2210633', email: 'khanhlinh.pham@univ.edu.vn', department: 'Khoa Kinh tế · K22', className: 'ENG101-A', onlineStatus: 'busy' },
  { id: 'stu-04', name: 'Lê Hoàng Phúc', code: 'SV2210701', email: 'hoangphuc.le@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG101-A', onlineStatus: 'offline' },
  { id: 'stu-05', name: 'Vũ Thanh Mai', code: 'SV2210725', email: 'thanhmai.vu@univ.edu.vn', department: 'Khoa Ngoại ngữ · K22', className: 'ENG101-A', onlineStatus: 'online' },
  { id: 'stu-06', name: 'Đặng Quốc Hưng', code: 'SV2210812', email: 'quochung.dang@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG101-A', onlineStatus: 'offline' },
  { id: 'stu-07', name: 'Bùi Thảo Nhi', code: 'SV2210904', email: 'thaonhi.bui@univ.edu.vn', department: 'Khoa Kinh tế · K22', className: 'ENG101-A', onlineStatus: 'online' },
  { id: 'stu-08', name: 'Hoàng Nhật Minh', code: 'SV2210955', email: 'nhatminh.hoang@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG101-A', status: 'locked', onlineStatus: 'offline' },
  { id: 'stu-09', name: 'Ngô Bảo Châu', code: 'SV2220103', email: 'baochau.ngo@univ.edu.vn', department: 'Khoa Ngoại ngữ · K22', className: 'ENG204-B', onlineStatus: 'online' },
  { id: 'stu-10', name: 'Đỗ Tuấn Kiệt', code: 'SV2220218', email: 'tuankiet.do@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG204-B', onlineStatus: 'busy' },
  { id: 'stu-11', name: 'Trịnh Mai Phương', code: 'SV2220330', email: 'maiphuong.trinh@univ.edu.vn', department: 'Khoa Kinh tế · K22', className: 'ENG204-B', onlineStatus: 'online' },
  { id: 'stu-12', name: 'Lý Gia Bảo', code: 'SV2220401', email: 'giabao.ly@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K22', className: 'ENG204-B', onlineStatus: 'offline' },
  { id: 'stu-13', name: 'Phan Anh Thư', code: 'SV2220555', email: 'anhthu.phan@univ.edu.vn', department: 'Khoa Ngoại ngữ · K22', className: 'ENG204-B', onlineStatus: 'online' },
  { id: 'stu-14', name: 'Dương Hải Yến', code: 'SV2220612', email: 'haiyen.duong@univ.edu.vn', department: 'Khoa Kinh tế · K22', className: 'ENG204-B', status: 'pending', onlineStatus: 'offline' },
  { id: 'stu-15', name: 'Cao Minh Quân', code: 'SV2230107', email: 'minhquan.cao@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'online' },
  { id: 'stu-16', name: 'Tạ Khánh Vy', code: 'SV2230221', email: 'khanhvy.ta@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'online' },
  { id: 'stu-17', name: 'Mai Đức Anh', code: 'SV2230344', email: 'ducanh.mai@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'busy' },
  { id: 'stu-18', name: 'Hồ Ngọc Diệp', code: 'SV2230412', email: 'ngocdiep.ho@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'offline' },
  { id: 'stu-19', name: 'Trương Văn Khánh', code: 'SV2230590', email: 'vankhanh.truong@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'online' },
  { id: 'stu-20', name: 'Nguyễn Thùy Dương', code: 'SV2230601', email: 'thuyduong.nguyen@univ.edu.vn', department: 'Khoa Công nghệ Thông tin · K23', className: 'ENG302-IT', onlineStatus: 'online' },
  { id: 'stu-21', name: 'Võ Hoàng Nam', code: 'SV2240125', email: 'hoangnam.vo@univ.edu.vn', department: 'Khoa Kinh tế · K24', className: 'ENG105-C', onlineStatus: 'online' },
  { id: 'stu-22', name: 'Đinh Bích Ngọc', code: 'SV2240233', email: 'bichngoc.dinh@univ.edu.vn', department: 'Khoa Kinh tế · K24', className: 'ENG105-C', onlineStatus: 'offline' },
  { id: 'stu-23', name: 'Lương Quốc Trung', code: 'SV2240305', email: 'quoctrung.luong@univ.edu.vn', department: 'Khoa Kinh tế · K24', className: 'ENG105-C', onlineStatus: 'busy' },
  { id: 'stu-24', name: 'Sung Thị Hoa', code: 'SV2240418', email: 'thihoa.sung@univ.edu.vn', department: 'Khoa Kinh tế · K24', className: 'ENG105-C', onlineStatus: 'online' },
  { id: 'stu-25', name: 'Kiều Minh Triết', code: 'SV2240502', email: 'minhtriet.kieu@univ.edu.vn', department: 'Khoa Kinh tế · K24', className: 'ENG105-C', onlineStatus: 'offline' },
];

export const MOCK_DIRECTORY_USERS: ManagedUser[] = [
  {
    id: 'adm-01',
    name: 'Lê Thảo Vy',
    email: 'vy.le.admin@englishhub.edu.vn',
    role: 'ADMIN',
    code: 'ADM-001',
    department: 'Trung tâm Điều hành EdTech',
    university: 'Đại học Quốc gia',
    status: 'active',
    onlineStatus: 'busy',
    lastActiveIso: NOW,
    createdAt: NOW,
  },
  {
    id: 'adm-02',
    name: 'Nguyễn Đức Toàn',
    email: 'toan.nguyen.admin@englishhub.edu.vn',
    role: 'ADMIN',
    code: 'ADM-002',
    department: 'Phòng Học liệu số',
    university: 'Đại học Quốc gia',
    status: 'active',
    onlineStatus: 'online',
    lastActiveIso: NOW,
    createdAt: NOW,
  },
  {
    id: 'tea-01',
    name: 'ThS. Trần Hoàng Nam',
    email: 'nam.tran@univ.edu.vn',
    role: 'TEACHER',
    code: 'GV-ENG-014',
    department: 'Bộ môn Tiếng Anh Học thuật',
    university: 'Đại học Quốc gia',
    status: 'active',
    onlineStatus: 'online',
    lastActiveIso: NOW,
    createdAt: NOW,
  },
  {
    id: 'tea-02',
    name: 'Cô Phạm Thu Hà',
    email: 'ha.pham@univ.edu.vn',
    role: 'TEACHER',
    code: 'GV-ENG-021',
    department: 'Bộ môn Tiếng Anh Học thuật',
    university: 'Đại học Quốc gia',
    status: 'active',
    onlineStatus: 'online',
    lastActiveIso: NOW,
    createdAt: NOW,
  },
  {
    id: 'tea-03',
    name: 'ThS. Nguyễn Quốc Bảo',
    email: 'bao.nguyen@univ.edu.vn',
    role: 'TEACHER',
    code: 'GV-ENG-033',
    department: 'Bộ môn Tiếng Anh Chuyên ngành',
    university: 'Đại học Quốc gia',
    status: 'active',
    onlineStatus: 'offline',
    lastActiveIso: NOW,
    createdAt: NOW,
  },
  ...STUDENT_SEEDS.map<ManagedUser>((student) => ({
    id: student.id,
    name: student.name,
    email: student.email,
    role: 'STUDENT',
    code: student.code,
    department: student.department,
    university: 'Đại học Quốc gia',
    className: student.className,
    status: student.status ?? 'active',
    onlineStatus: student.onlineStatus ?? 'offline',
    lastActiveIso: NOW,
    createdAt: NOW,
  })),
];

export const MOCK_ENROLLMENTS: ClassEnrollment[] = STUDENT_SEEDS.map((student) => {
  const matchedClass = MOCK_MANAGED_CLASSES.find((cls) => cls.code === student.className);
  return {
    classId: matchedClass?.id ?? MOCK_MANAGED_CLASSES[0].id,
    studentId: student.id,
    joinedAt: NOW,
  };
});

export function getStudentsOfClass(classId: string): ManagedUser[] {
  const ids = MOCK_ENROLLMENTS.filter((item) => item.classId === classId).map(
    (item) => item.studentId
  );
  return MOCK_DIRECTORY_USERS.filter((user) => ids.includes(user.id));
}
