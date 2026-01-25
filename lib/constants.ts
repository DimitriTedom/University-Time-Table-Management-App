// Brand Colors & Design Tokens
export const COLORS = {
  primary: {
    blue: '#1E3A8A', // Academic Blue
    amber: '#F59E0B', // Golden Amber
    mint: '#10B981', // Fresh Mint
  },
  status: {
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  },
  classroomTypes: {
    Lecture: '#3B82F6',
    Practical: '#F59E0B',
    Tutorial: '#10B981',
  },
} as const;

// User Roles
export const USER_ROLES = {
  ADMIN: 'admin',
  TEACHER: 'teacher',
  STUDENT: 'student',
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

// Academic Levels
export const ACADEMIC_LEVELS = ['L1', 'L2', 'L3', 'M1', 'M2'] as const;
export type AcademicLevel = typeof ACADEMIC_LEVELS[number];

// Days of Week
export const DAYS_OF_WEEK = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

// Time Slots (Default University Hours)
export const TIME_SLOTS = ['08:00-10:00', '10:00-12:00', '12:00-14:00', '14:00-16:00', '16:00-18:00'] as const;

// Navigation Items
export const PUBLIC_NAV_ITEMS = [
  { label: 'Home', href: '/', icon: 'home' },
  { label: 'Timetable', href: '/timetable', icon: 'calendar' },
] as const;

export const STUDENT_NAV_ITEMS = [
  { label: 'Dashboard', href: '/student/dashboard', icon: 'dashboard' },
  { label: 'My Timetable', href: '/student/timetable', icon: 'calendar' },
  { label: 'Profile', href: '/student/profile', icon: 'user' },
] as const;

export const TEACHER_NAV_ITEMS = [
  { label: 'Dashboard', href: '/teacher/dashboard', icon: 'dashboard' },
  { label: 'My Schedule', href: '/teacher/schedule', icon: 'calendar' },
  { label: 'My Courses', href: '/teacher/courses', icon: 'book' },
  { label: 'Availability', href: '/teacher/availability', icon: 'clock' },
] as const;

export const ADMIN_NAV_ITEMS = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: 'dashboard' },
  { label: 'Schedules', href: '/admin/schedules', icon: 'calendar' },
  { label: 'Courses', href: '/admin/courses', icon: 'book' },
  { label: 'Users', href: '/admin/users', icon: 'users' },
  { label: 'Classrooms', href: '/admin/classrooms', icon: 'building' },
  { label: 'Settings', href: '/admin/settings', icon: 'settings' },
] as const;

// Departments
export const DEPARTMENTS = [
  { id: 'ict', name: 'Information and Communication Technology' },
  { id: 'math', name: 'Mathematics' },
  { id: 'physics', name: 'Physics' },
] as const;

// Programs
export const PROGRAMS = [
  { id: 'ict-software', name: 'Software Engineering', departmentId: 'ict' },
  { id: 'ict-network', name: 'Networks & Telecommunications', departmentId: 'ict' },
  { id: 'math-pure', name: 'Pure Mathematics', departmentId: 'math' },
  { id: 'math-applied', name: 'Applied Mathematics', departmentId: 'math' },
  { id: 'physics-general', name: 'General Physics', departmentId: 'physics' },
] as const;

// Mock Data for ICT-L2 (Semester 1, 2025/2026)
export const MOCK_TIMETABLE_ICT_L2 = [
    // Monday
    {
      day: 'monday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT201',
      courseName: 'Data Structures & Algorithms',
      teacher: 'Dr. Kamga Emmanuel',
      classroom: 'LAB-301',
      capacity: 40,
      type: 'Lecture',
    },
    {
      day: 'monday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT202',
      courseName: 'Database Management Systems',
      teacher: 'Prof. Nkeng Marie',
      classroom: 'AMP-A',
      capacity: 120,
      type: 'Lecture',
    },
    {
      day: 'monday',
      timeSlot: '14:00-16:00',
      courseCode: 'ICT203',
      courseName: 'Web Development',
      teacher: 'Mr. Foka Jean',
      classroom: 'LAB-302',
      capacity: 35,
      type: 'Practical',
    },
    // Tuesday
    {
      day: 'tuesday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT204',
      courseName: 'Operating Systems',
      teacher: 'Dr. Tchuente Maurice',
      classroom: 'SALLE-B101',
      capacity: 60,
      type: 'Lecture',
    },
    {
      day: 'tuesday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT201',
      courseName: 'Data Structures & Algorithms',
      teacher: 'Dr. Kamga Emmanuel',
      classroom: 'LAB-303',
      capacity: 40,
      type: 'Practical',
    },
    {
      day: 'tuesday',
      timeSlot: '14:00-16:00',
      courseCode: 'ICT205',
      courseName: 'Computer Networks',
      teacher: 'Eng. Mbah Pascal',
      classroom: 'SALLE-C201',
      capacity: 50,
      type: 'Lecture',
    },
    // Wednesday
    {
      day: 'wednesday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT202',
      courseName: 'Database Management Systems',
      teacher: 'Prof. Nkeng Marie',
      classroom: 'LAB-304',
      capacity: 35,
      type: 'Practical',
    },
    {
      day: 'wednesday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT206',
      courseName: 'Software Engineering',
      teacher: 'Dr. Eyong Tah',
      classroom: 'AMP-B',
      capacity: 100,
      type: 'Lecture',
    },
    // Thursday
    {
      day: 'thursday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT204',
      courseName: 'Operating Systems',
      teacher: 'Dr. Tchuente Maurice',
      classroom: 'LAB-301',
      capacity: 40,
      type: 'Practical',
    },
    {
      day: 'thursday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT205',
      courseName: 'Computer Networks',
      teacher: 'Eng. Mbah Pascal',
      classroom: 'LAB-305',
      capacity: 35,
      type: 'Practical',
    },
    {
      day: 'thursday',
      timeSlot: '14:00-16:00',
      courseCode: 'ICT207',
      courseName: 'Mathematics for Computing',
      teacher: 'Dr. Atangana Paul',
      classroom: 'SALLE-A102',
      capacity: 80,
      type: 'Lecture',
    },
    // Friday
    {
      day: 'friday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT206',
      courseName: 'Software Engineering',
      teacher: 'Dr. Eyong Tah',
      classroom: 'LAB-302',
      capacity: 35,
      type: 'Practical',
    },
    {
      day: 'friday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT203',
      courseName: 'Web Development',
      teacher: 'Mr. Foka Jean',
      classroom: 'AMP-C',
      capacity: 90,
      type: 'Lecture',
    },
    {
      day: 'friday',
      timeSlot: '14:00-16:00',
      courseCode: 'ICT208',
      courseName: 'Professional Ethics',
      teacher: 'Dr. Ndi Aloysius',
      classroom: 'SALLE-B102',
      capacity: 60,
      type: 'Lecture',
    },
    // Saturday
    {
      day: 'saturday',
      timeSlot: '08:00-10:00',
      courseCode: 'ICT207',
      courseName: 'Mathematics for Computing',
      teacher: 'Dr. Atangana Paul',
      classroom: 'LAB-303',
      capacity: 40,
      type: 'Tutorial',
    },
    {
      day: 'saturday',
      timeSlot: '10:00-12:00',
      courseCode: 'ICT209',
      courseName: 'Technical Communication',
      teacher: 'Mrs. Njoya Grace',
      classroom: 'SALLE-C202',
      capacity: 50,
      type: 'Lecture',
    },
] as const;

// Classroom Type Colors
export const CLASSROOM_TYPE_COLORS = {
  Lecture: 'bg-blue-100 text-blue-800 border-blue-200',
  Practical: 'bg-amber-100 text-amber-800 border-amber-200',
  Tutorial: 'bg-mint-100 text-mint-800 border-mint-200',
} as const;

// Course Type Icons
export const COURSE_TYPE_ICONS = {
  Lecture: '📚',
  Practical: '💻',
  Tutorial: '📝',
} as const;
