import type { Classroom } from '@/types';
import { MOCK_MANAGED_CLASSES } from './people';

export const MOCK_CLASSES: Classroom[] = MOCK_MANAGED_CLASSES.map((cls) => ({
  id: cls.id,
  code: cls.code,
  name: cls.name,
  semester: cls.semester,
  instructor: cls.instructor,
  level: cls.level,
  memberCount: cls.memberCount,
}));
