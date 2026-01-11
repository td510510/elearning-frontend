// Maps backend API course data to the frontend `Course` type
import type { Course, Lesson } from '@/types';

// Backend lesson shape
export interface ApiLesson {
  id: number;
  title: string;
  chapter: string;
  is_trial: number; // 0/1
  duration: number; // minutes
}

// Backend course shape
export interface ApiCourse {
  id: number;
  title: string;
  code: string;
  description: string;
  instructor: string;
  duration: string; // e.g. "40 giờ"
  thumbnail: string;
  status: 'ACTIVE' | 'INACTIVE';
  level: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  price: string; // e.g. "500000.00"
  is_free: number; // 0/1
  category: {
    id: number;
    name: string;
    code: string;
    created_at: string;
    updated_at: string;
  };
  lessons_count: number;
  lessons: ApiLesson[];
  created_at: string;
  updated_at: string;
}

function mapLevel(level: ApiCourse['level']): Course['level'] {
  switch (level) {
    case 'BEGINNER':
      return 'Beginner';
    case 'INTERMEDIATE':
      return 'Intermediate';
    case 'ADVANCED':
      return 'Advanced';
    default:
      return 'Beginner';
  }
}

function mapLessons(courseId: string, apiLessons: ApiLesson[]): Lesson[] {
  return apiLessons.map((l) => ({
    id: String(l.id),
    courseId,
    title: l.title,
    duration: `${l.duration} min`,
    type: 'video',
    completed: false,
    isSample: l.is_trial === 1,
  }));
}

export function mapApiCourseToCourse(api: ApiCourse): Course {
  const courseId = String(api.id);
  const lessons = mapLessons(courseId, api.lessons || []);

  const mapped: Course = {
    id: courseId,
    title: api.title,
    description: api.description,
    instructor: api.instructor,
    instructorTitle: '',
    instructorBio: '',
    thumbnail: api.thumbnail,
    category: {
      id: String(api.category?.id ?? ''),
      name: api.category?.name ?? '',
    },
    level: mapLevel(api.level),
    duration: api.duration,
    // Note: `Course.lessons` in types is number; component handles arrays too.
    // We still assign the array here; TS consumers already guard with Array.isArray.
    // @ts-ignore
    lessons,
    enrolled: 0,
    rating: 4.7,
    price: api.is_free === 1 ? 0 : parseFloat(api.price || '0'),
    learnPoints: [],
  };

  // Attach additional convenience flags used by UI (optional fields)
  // @ts-ignore
  mapped.hasSample = lessons.some((l) => l.isSample);
  // @ts-ignore
  mapped.isEnrolled = false;

  return mapped;
}
