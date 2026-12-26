export interface DemoModuleRow {
  id: string;
  moduleName: string;
  route: string;
  category: 'Learning' | 'Assessment' | 'Analytics' | 'Account';
  access: string;
  status: 'Ready' | 'Layout Ready' | 'Role Scoped';
}

export const DEMO_LAYOUT_MODULES: DemoModuleRow[] = [
  {
    id: 'mod-1',
    moduleName: 'Dashboard Demo',
    route: '/dashboard',
    category: 'Analytics',
    access: 'Student · Teacher · Admin',
    status: 'Ready',
  },
  {
    id: 'mod-2',
    moduleName: 'Learning Books',
    route: '/learning-books',
    category: 'Learning',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-3',
    moduleName: 'Quiz Practice',
    route: '/quiz',
    category: 'Assessment',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-4',
    moduleName: 'Exams Portal',
    route: '/exams',
    category: 'Assessment',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-5',
    moduleName: 'Writing Studio',
    route: '/writing',
    category: 'Learning',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-6',
    moduleName: 'Vocabulary Builder',
    route: '/vocabulary',
    category: 'Learning',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-7',
    moduleName: 'Progress Tracker',
    route: '/progress',
    category: 'Analytics',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-8',
    moduleName: 'Class Leaderboard',
    route: '/leaderboard',
    category: 'Analytics',
    access: 'Student · Teacher · Admin',
    status: 'Layout Ready',
  },
  {
    id: 'mod-9',
    moduleName: 'Class Management',
    route: '/teacher/classes',
    category: 'Learning',
    access: 'Teacher · Admin',
    status: 'Role Scoped',
  },
  {
    id: 'mod-10',
    moduleName: 'Users & Roles',
    route: '/admin/users',
    category: 'Account',
    access: 'Admin Only',
    status: 'Role Scoped',
  },
];

export const DEMO_AVATAR_TEAM = [
  { name: 'Nguyễn Minh Anh', status: 'online' as const },
  { name: 'Trần Gia Huy', status: 'online' as const },
  { name: 'Phạm Khánh Linh', status: 'busy' as const },
  { name: 'Lê Hoàng Phúc', status: 'offline' as const },
];
