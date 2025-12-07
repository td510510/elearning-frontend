export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorTitle: string;
  instructorBio: string;
  thumbnail: string;
  category: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  lessons: number;
  enrolled: number;
  rating: number;
  price: number;
  isEnrolled?: boolean;
  progress?: number;
  hasSample?: boolean;
  learnPoints: string[];
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  duration: string;
  type: 'video' | 'reading' | 'quiz';
  completed: boolean;
  content?: string;
  isSample?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  enrolledCourses: number;
  completedCourses: number;
  totalHours: number;
  joinDate: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'inactive';
}

export interface Category {
  id: string;
  name: string;
  description: string;
  courseCount: number;
  icon: string;
  status: 'active' | 'inactive';
}

export interface Video {
  id: string;
  title: string;
  courseId: string;
  lessonId: string;
  duration: string;
  size: string;
  format: string;
  uploadDate: string;
  status: 'processing' | 'ready' | 'error';
  views: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  courses: { id: string; title: string; price: number }[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod: string;
  orderDate: string;
}

export interface CartItem {
  courseId: string;
  course: Course;
}

export const courses: Course[] = [
  {
    id: '1',
    title: 'Complete Web Development Bootcamp',
    description: 'Master web development with HTML, CSS, JavaScript, React, Node.js and more. Build real-world projects and launch your career.',
    instructor: 'Sarah Johnson',
    instructorTitle: 'Senior Instructor',
    instructorBio: 'Expert full-stack developer with 15 years of experience in building scalable web applications. Former Lead Engineer at TechCorp.',
    thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
    category: 'Web Development',
    level: 'Beginner',
    duration: '40 hours',
    lessons: 156,
    enrolled: 12453,
    rating: 4.8,
    price: 89.99,
    isEnrolled: true,
    progress: 45,
    hasSample: true,
    learnPoints: [
      'Master HTML5, CSS3, and modern JavaScript (ES6+)',
      'Build responsive real-world websites and applications',
      'Understand React.js core concepts and hooks',
      'Backend development with Node.js and Express',
      'Database management with MongoDB and SQL',
      'Deploy applications to cloud platforms like Heroku'
    ]
  },
  {
    id: '2',
    title: 'Data Science & Machine Learning',
    description: 'Learn Python, statistics, machine learning algorithms, and data visualization. Work on real-world datasets.',
    instructor: 'Dr. Michael Chen',
    instructorTitle: 'Principal Data Scientist',
    instructorBio: 'PhD in Computer Science with focus on AI. Published author and researcher in deep learning methodologies.',
    thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80',
    category: 'Data Science',
    level: 'Intermediate',
    duration: '50 hours',
    lessons: 203,
    enrolled: 8932,
    rating: 4.9,
    price: 119.99,
    isEnrolled: true,
    progress: 23,
    hasSample: true,
    learnPoints: [
      'Python programming for Data Science and Analysis',
      'Statistical analysis and hypothesis testing',
      'Machine Learning algorithms from scratch',
      'Deep Learning with TensorFlow and Keras',
      'Data Visualization with Matplotlib and Seaborn',
      'Natural Language Processing fundamentals'
    ]
  },
  {
    id: '3',
    title: 'UI/UX Design Masterclass',
    description: 'Design beautiful and user-friendly interfaces. Learn Figma, user research, prototyping, and design systems.',
    instructor: 'Emma Williams',
    instructorTitle: 'Lead Product Designer',
    instructorBio: 'Award-winning designer with a portfolio spanning fintech, healthcare, and e-commerce consumer apps.',
    thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
    category: 'Design',
    level: 'Beginner',
    duration: '30 hours',
    lessons: 98,
    enrolled: 15234,
    rating: 4.7,
    price: 79.99,
    isEnrolled: false,
    hasSample: true,
    learnPoints: [
      'Master Figma for UI design and prototyping',
      'Conduct effective User Research and Usability Testing',
      'Create comprehensive Design Systems and Style Guides',
      'Understand Color Theory and Typography in digital design',
      'Design responsive interfaces for Mobile and Web',
      'Build a professional Design Portfolio'
    ]
  },
  {
    id: '4',
    title: 'Mobile App Development with React Native',
    description: 'Build cross-platform mobile apps for iOS and Android using React Native and JavaScript.',
    instructor: 'David Martinez',
    instructorTitle: 'Mobile Architecture Specialist',
    instructorBio: 'Mobile development expert who has shipped 20+ apps to App Store and Google Play. Passionate about clean architecture.',
    thumbnail: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&q=80',
    category: 'Mobile Development',
    level: 'Intermediate',
    duration: '35 hours',
    lessons: 124,
    enrolled: 6721,
    rating: 4.6,
    price: 99.99,
    isEnrolled: true,
    progress: 67,
    hasSample: true,
    learnPoints: [
      'Build native mobile apps for iOS and Android',
      'Master React Native core components and APIs',
      'Implement Navigation with React Navigation',
      'Handle State Management with Redux and Context',
      'Integrate native device features (Camera, Maps, Location)',
      'Publish apps to Apple App Store and Google Play'
    ]
  },
  {
    id: '5',
    title: 'Digital Marketing Complete Course',
    description: 'Master SEO, social media marketing, content marketing, email marketing, and analytics.',
    instructor: 'Lisa Anderson',
    instructorTitle: 'Marketing Director',
    instructorBio: 'Helping businesses grow their online presence for over a decade. Specialist in growth hacking and viral marketing campaigns.',
    thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80',
    category: 'Marketing',
    level: 'Beginner',
    duration: '25 hours',
    lessons: 87,
    enrolled: 11098,
    rating: 4.5,
    price: 69.99,
    isEnrolled: false,
    hasSample: false,
    learnPoints: [
      'Develop comprehensive Digital Marketing strategies',
      'Master SEO to improve website ranking',
      'Run effective Social Media campaigns (FB, IG, LinkedIn)',
      'Create engaging Content Marketing plans',
      'Analyze performance with Google Analytics',
      'Implement Email Marketing automation'
    ]
  },
  {
    id: '6',
    title: 'Cloud Computing with AWS',
    description: 'Learn Amazon Web Services, cloud architecture, deployment, and DevOps practices.',
    instructor: 'James Wilson',
    instructorTitle: 'Senior Cloud Architect',
    instructorBio: 'AWS Certified Solutions Architect with background in enterprise infrastructure migration and scaling globally distributed systems.',
    thumbnail: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&q=80',
    category: 'Cloud Computing',
    level: 'Advanced',
    duration: '45 hours',
    lessons: 167,
    enrolled: 5432,
    rating: 4.8,
    price: 129.99,
    isEnrolled: false,
    hasSample: true,
    learnPoints: [
      'Understand Cloud Computing core concepts',
      'Master AWS services (EC2, S3, RDS, Lambda)',
      'Design highly available and scalable architectures',
      'Implement Security and IAM best practices',
      'Deploy Serverless applications',
      'Prepare for AWS Solutions Architect certification'
    ]
  },
];

export const lessons: Lesson[] = [
  // Course 1 lessons
  { id: '1-1', courseId: '1', title: 'Introduction to Web Development', duration: '15 min', type: 'video', completed: true, isSample: true },
  { id: '1-2', courseId: '1', title: 'HTML Basics', duration: '45 min', type: 'video', completed: true },
  { id: '1-3', courseId: '1', title: 'CSS Fundamentals', duration: '60 min', type: 'video', completed: true },
  { id: '1-4', courseId: '1', title: 'HTML & CSS Quiz', duration: '20 min', type: 'quiz', completed: false },
  { id: '1-5', courseId: '1', title: 'JavaScript Basics', duration: '90 min', type: 'video', completed: false },
  { id: '1-6', courseId: '1', title: 'DOM Manipulation', duration: '75 min', type: 'video', completed: false },
  // Course 2 lessons
  { id: '2-1', courseId: '2', title: 'Introduction to Data Science', duration: '20 min', type: 'video', completed: true, isSample: true },
  { id: '2-2', courseId: '2', title: 'Python for Data Science', duration: '120 min', type: 'video', completed: true },
  { id: '2-3', courseId: '2', title: 'Data Analysis with Pandas', duration: '90 min', type: 'video', completed: false },
  { id: '2-4', courseId: '2', title: 'Statistics Fundamentals', duration: '60 min', type: 'reading', completed: false },
  // Course 4 lessons
  { id: '4-1', courseId: '4', title: 'React Native Setup', duration: '30 min', type: 'video', completed: true },
  { id: '4-2', courseId: '4', title: 'Components and Props', duration: '45 min', type: 'video', completed: true },
  { id: '4-3', courseId: '4', title: 'Navigation in React Native', duration: '60 min', type: 'video', completed: true },
  { id: '4-4', courseId: '4', title: 'State Management', duration: '75 min', type: 'video', completed: false },
];

export const users: User[] = [
  {
    id: '1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80',
    enrolledCourses: 3,
    completedCourses: 1,
    totalHours: 45,
    joinDate: '2024-01-15',
    role: 'student',
    status: 'active',
  },
  {
    id: '2',
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&q=80',
    enrolledCourses: 5,
    completedCourses: 2,
    totalHours: 78,
    joinDate: '2023-11-20',
    role: 'student',
    status: 'active',
  },
  {
    id: '3',
    name: 'Robert Johnson',
    email: 'robert.j@example.com',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
    enrolledCourses: 2,
    completedCourses: 0,
    totalHours: 12,
    joinDate: '2024-02-10',
    role: 'student',
    status: 'active',
  },
  {
    id: '4',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@example.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
    enrolledCourses: 0,
    completedCourses: 0,
    totalHours: 0,
    joinDate: '2023-09-05',
    role: 'instructor',
    status: 'active',
  },
  {
    id: '5',
    name: 'Michael Brown',
    email: 'michael.b@example.com',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
    enrolledCourses: 1,
    completedCourses: 0,
    totalHours: 5,
    joinDate: '2024-03-01',
    role: 'student',
    status: 'inactive',
  },
];

export const categories: Category[] = [
  {
    id: '1',
    name: 'Web Development',
    description: 'Learn to build websites and web applications',
    courseCount: 45,
    icon: '🌐',
    status: 'active',
  },
  {
    id: '2',
    name: 'Data Science',
    description: 'Master data analysis, ML, and AI',
    courseCount: 32,
    icon: '📊',
    status: 'active',
  },
  {
    id: '3',
    name: 'Design',
    description: 'UI/UX, graphic design, and more',
    courseCount: 28,
    icon: '🎨',
    status: 'active',
  },
  {
    id: '4',
    name: 'Mobile Development',
    description: 'Build iOS and Android apps',
    courseCount: 21,
    icon: '📱',
    status: 'active',
  },
  {
    id: '5',
    name: 'Marketing',
    description: 'Digital marketing and SEO',
    courseCount: 18,
    icon: '📈',
    status: 'active',
  },
  {
    id: '6',
    name: 'Cloud Computing',
    description: 'AWS, Azure, and cloud architecture',
    courseCount: 15,
    icon: '☁️',
    status: 'inactive',
  },
];

export const videos: Video[] = [
  {
    id: 'v1',
    title: 'Introduction to Web Development',
    courseId: '1',
    lessonId: '1-1',
    duration: '15:32',
    size: '245 MB',
    format: 'MP4',
    uploadDate: '2024-01-15',
    status: 'ready',
    views: 12453,
  },
  {
    id: 'v2',
    title: 'HTML Basics Part 1',
    courseId: '1',
    lessonId: '1-2',
    duration: '45:18',
    size: '687 MB',
    format: 'MP4',
    uploadDate: '2024-01-16',
    status: 'ready',
    views: 11234,
  },
  {
    id: 'v3',
    title: 'CSS Fundamentals',
    courseId: '1',
    lessonId: '1-3',
    duration: '60:25',
    size: '892 MB',
    format: 'MP4',
    uploadDate: '2024-01-17',
    status: 'processing',
    views: 0,
  },
  {
    id: 'v4',
    title: 'Introduction to Data Science',
    courseId: '2',
    lessonId: '2-1',
    duration: '20:45',
    size: '312 MB',
    format: 'MP4',
    uploadDate: '2024-02-01',
    status: 'ready',
    views: 8932,
  },
];

export const orders: Order[] = [
  {
    id: 'ORD-001',
    userId: '1',
    userName: 'John Smith',
    userEmail: 'john.smith@example.com',
    courses: [
      { id: '1', title: 'Complete Web Development Bootcamp', price: 89.99 },
      { id: '2', title: 'Data Science & Machine Learning', price: 119.99 },
    ],
    total: 209.98,
    status: 'completed',
    paymentMethod: 'Credit Card',
    orderDate: '2024-01-15',
  },
  {
    id: 'ORD-002',
    userId: '2',
    userName: 'Emily Davis',
    userEmail: 'emily.davis@example.com',
    courses: [
      { id: '3', title: 'UI/UX Design Masterclass', price: 79.99 },
    ],
    total: 79.99,
    status: 'completed',
    paymentMethod: 'PayPal',
    orderDate: '2024-02-10',
  },
  {
    id: 'ORD-003',
    userId: '3',
    userName: 'Robert Johnson',
    userEmail: 'robert.j@example.com',
    courses: [
      { id: '4', title: 'Mobile App Development with React Native', price: 99.99 },
    ],
    total: 99.99,
    status: 'pending',
    paymentMethod: 'Credit Card',
    orderDate: '2024-03-01',
  },
  {
    id: 'ORD-004',
    userId: '1',
    userName: 'John Smith',
    userEmail: 'john.smith@example.com',
    courses: [
      { id: '5', title: 'Digital Marketing Complete Course', price: 69.99 },
    ],
    total: 69.99,
    status: 'refunded',
    paymentMethod: 'Credit Card',
    orderDate: '2024-02-20',
  },
];

export interface Certificate {
  id: string;
  courseTitle: string;
  instructor: string;
  completionDate: string;
  certificateId: string;
  grade: string;
  studentName: string;
}

export const certificates: Certificate[] = [
  {
    id: '1',
    courseTitle: 'Complete Web Development Bootcamp',
    instructor: 'Sarah Johnson',
    completionDate: 'December 15, 2024',
    certificateId: 'CERT-WD-2024-001',
    grade: 'A',
    studentName: 'Alex Smith',
  },
  {
    id: '2',
    courseTitle: 'UI/UX Design Masterclass',
    instructor: 'Emma Williams',
    completionDate: 'November 20, 2024',
    certificateId: 'CERT-UX-2024-002',
    grade: 'A+',
    studentName: 'Alex Smith',
  },
];
