-- =====================================================
-- University Timetable Management System - Complete Schema
-- With Clerk Authentication Integration
-- =====================================================

-- Drop everything first to ensure clean slate
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
GRANT ALL ON SCHEMA public TO postgres;
GRANT ALL ON SCHEMA public TO public;

-- =====================================================
-- CLERK AUTHENTICATION SETUP
-- =====================================================

-- Create function to get current user ID from Clerk JWT
CREATE OR REPLACE FUNCTION public.user_id() RETURNS TEXT AS $$
  SELECT NULLIF(
    current_setting('request.jwt.claims', true)::json->>'sub',
    ''
  )::text;
$$ LANGUAGE SQL STABLE;

-- =====================================================
-- CUSTOM TYPES
-- =====================================================

CREATE TYPE user_role AS ENUM ('student', 'teacher', 'admin', 'department_head');
CREATE TYPE semester_type AS ENUM ('fall', 'spring', 'summer');
CREATE TYPE day_of_week AS ENUM ('monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday');
CREATE TYPE notification_type AS ENUM ('timetable_change', 'course_update', 'system_announcement');

-- =====================================================
-- CORE TABLES
-- =====================================================

-- Users table (Clerk authentication)
CREATE TABLE users (
  id TEXT PRIMARY KEY DEFAULT user_id(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role user_role DEFAULT 'student',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Academic years
CREATE TABLE academic_years (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- e.g., "2023-2024"
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Semesters
CREATE TABLE semesters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  academic_year_id UUID REFERENCES academic_years(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type semester_type NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(academic_year_id, type)
);

-- Departments
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Programs (e.g., Computer Science, Mathematics)
CREATE TABLE programs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  duration_years INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Program levels (e.g., Level 1, Level 2, Level 3)
CREATE TABLE program_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  level_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(program_id, level_number)
);

-- Students
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT (auth.jwt()->>'sub')::text REFERENCES users(id) ON DELETE CASCADE,
  student_number TEXT UNIQUE NOT NULL,
  program_level_id UUID REFERENCES program_levels(id),
  enrollment_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teachers
CREATE TABLE teachers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT (auth.jwt()->>'sub')::text REFERENCES users(id) ON DELETE CASCADE,
  employee_number TEXT UNIQUE NOT NULL,
  department_id UUID REFERENCES departments(id),
  title TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Classrooms
CREATE TABLE classrooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  building TEXT,
  floor INTEGER,
  capacity INTEGER,
  type TEXT, -- e.g., "lecture", "lab", "amphitheater"
  facilities TEXT[], -- e.g., ["projector", "whiteboard", "computers"]
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Time slots
CREATE TABLE time_slots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day day_of_week NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(day, start_time, end_time)
);

-- Courses
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_level_id UUID REFERENCES program_levels(id),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  credits INTEGER DEFAULT 3,
  semester_id UUID REFERENCES semesters(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teacher assignments (which teacher teaches which course)
CREATE TABLE teacher_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(course_id, teacher_id)
);

-- Student enrollments
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  semester_id UUID REFERENCES semesters(id),
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(student_id, course_id, semester_id)
);

-- Timetable entries
CREATE TABLE timetable_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  classroom_id UUID REFERENCES classrooms(id),
  time_slot_id UUID REFERENCES time_slots(id),
  semester_id UUID REFERENCES semesters(id),
  weeks TEXT[], -- e.g., ["1-6", "8-12"] to specify which weeks this entry applies
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(classroom_id, time_slot_id, semester_id) -- Prevent double booking
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT DEFAULT (auth.jwt()->>'sub')::text REFERENCES users(id) ON DELETE CASCADE,
  type notification_type NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_students_user_id ON students(user_id);
CREATE INDEX idx_students_program_level ON students(program_level_id);
CREATE INDEX idx_teachers_user_id ON teachers(user_id);
CREATE INDEX idx_teachers_department ON teachers(department_id);
CREATE INDEX idx_courses_program_level ON courses(program_level_id);
CREATE INDEX idx_courses_semester ON courses(semester_id);
CREATE INDEX idx_enrollments_student ON enrollments(student_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_timetable_course ON timetable_entries(course_id);
CREATE INDEX idx_timetable_classroom ON timetable_entries(classroom_id);
CREATE INDEX idx_timetable_time_slot ON timetable_entries(time_slot_id);
CREATE INDEX idx_timetable_semester ON timetable_entries(semester_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_read ON notifications(is_read);

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE teachers ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
ALTER TABLE program_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE classrooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE time_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_assignments ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Service role can manage users" ON users
  FOR ALL
  USING (
    current_setting('request.jwt.claims', true)::json->>'role' = 'service_role'
  );

CREATE POLICY "Users can view own profile" ON users
  FOR SELECT
  USING (user_id() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE
  USING (user_id() = id)
  WITH CHECK (user_id() = id);

CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT
  WITH CHECK (user_id() = id);

-- Students table policies
CREATE POLICY "Service role can manage students" ON students
  FOR ALL
  USING (
    current_setting('request.jwt.claims', true)::json->>'role' = 'service_role'
  );

CREATE POLICY "Students can view own data" ON students
  FOR SELECT
  USING (user_id = (auth.jwt()->>'sub')::text);

CREATE POLICY "Users can create own student profile" ON students
  FOR INSERT
  WITH CHECK (user_id = (auth.jwt()->>'sub')::text);

CREATE POLICY "Admins can manage students" ON students
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

-- Teachers table policies
CREATE POLICY "Service role can manage teachers" ON teachers
  FOR ALL
  USING (
    current_setting('request.jwt.claims', true)::json->>'role' = 'service_role'
  );

CREATE POLICY "Teachers can view own data" ON teachers
  FOR SELECT
  USING (user_id = user_id());

CREATE POLICY "Admins can manage teachers" ON teachers
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

-- Enrollments table policies
CREATE POLICY "Students can view own enrollments" ON enrollments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.id = enrollments.student_id
      AND students.user_id = user_id()
    )
  );

CREATE POLICY "Admins can manage enrollments" ON enrollments
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

CREATE POLICY "Teachers can view enrollments for their courses" ON enrollments
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM teacher_assignments ta
      JOIN teachers t ON t.id = ta.teacher_id
      WHERE ta.course_id = enrollments.course_id
      AND t.user_id = user_id()
    )
  );

-- Courses table policies
CREATE POLICY "Everyone can view courses" ON courses
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage courses" ON courses
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

-- Timetable entries policies
CREATE POLICY "Everyone can view timetable entries" ON timetable_entries
  FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage timetable entries" ON timetable_entries
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

-- Notifications policies
CREATE POLICY "Users can view own notifications" ON notifications
  FOR SELECT
  USING (user_id = user_id());

CREATE POLICY "Users can update own notifications" ON notifications
  FOR UPDATE
  USING (user_id = user_id())
  WITH CHECK (user_id = user_id());

CREATE POLICY "Admins can create notifications" ON notifications
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = user_id()
      AND users.role IN ('admin', 'department_head')
    )
  );

-- Public read-only access for reference tables
CREATE POLICY "Everyone can view academic years" ON academic_years FOR SELECT USING (true);
CREATE POLICY "Everyone can view semesters" ON semesters FOR SELECT USING (true);
CREATE POLICY "Everyone can view departments" ON departments FOR SELECT USING (true);
CREATE POLICY "Everyone can view programs" ON programs FOR SELECT USING (true);
CREATE POLICY "Everyone can view program levels" ON program_levels FOR SELECT USING (true);
CREATE POLICY "Everyone can view classrooms" ON classrooms FOR SELECT USING (true);
CREATE POLICY "Everyone can view time slots" ON time_slots FOR SELECT USING (true);
CREATE POLICY "Everyone can view teacher assignments" ON teacher_assignments FOR SELECT USING (true);

-- Admin-only management for reference tables
CREATE POLICY "Admins can manage academic years" ON academic_years FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage semesters" ON semesters FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage departments" ON departments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage programs" ON programs FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage program levels" ON program_levels FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage classrooms" ON classrooms FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage time slots" ON time_slots FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage teacher assignments" ON teacher_assignments FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- =====================================================
-- FUNCTIONS AND TRIGGERS
-- =====================================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_timetable_entries_updated_at BEFORE UPDATE ON timetable_entries
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- SAMPLE DATA (Optional - for testing)
-- =====================================================

-- Insert sample academic year
INSERT INTO academic_years (name, start_date, end_date, is_current)
VALUES ('2023-2024', '2023-09-01', '2024-08-31', true);

-- Insert sample semesters
INSERT INTO semesters (academic_year_id, name, type, start_date, end_date, is_current)
SELECT 
  id,
  'Fall 2023',
  'fall',
  '2023-09-01',
  '2024-01-31',
  false
FROM academic_years WHERE name = '2023-2024';

INSERT INTO semesters (academic_year_id, name, type, start_date, end_date, is_current)
SELECT 
  id,
  'Spring 2024',
  'spring',
  '2024-02-01',
  '2024-08-31',
  true
FROM academic_years WHERE name = '2023-2024';

-- Insert sample departments
INSERT INTO departments (name, code, description) VALUES
  ('Computer Science', 'CS', 'Department of Computer Science and Information Technology'),
  ('Mathematics', 'MATH', 'Department of Mathematics and Statistics'),
  ('Physics', 'PHY', 'Department of Physics');

-- Insert sample programs
INSERT INTO programs (department_id, name, code, description, duration_years)
SELECT 
  d.id,
  'Bachelor of Computer Science',
  'BCS',
  'Undergraduate program in Computer Science',
  3
FROM departments d WHERE d.code = 'CS';

-- Insert program levels
INSERT INTO program_levels (program_id, level_number, name)
SELECT 
  p.id,
  1,
  'Level 1'
FROM programs p WHERE p.code = 'BCS';

INSERT INTO program_levels (program_id, level_number, name)
SELECT 
  p.id,
  2,
  'Level 2'
FROM programs p WHERE p.code = 'BCS';

INSERT INTO program_levels (program_id, level_number, name)
SELECT 
  p.id,
  3,
  'Level 3'
FROM programs p WHERE p.code = 'BCS';

-- Insert sample classrooms
INSERT INTO classrooms (name, building, floor, capacity, type, facilities) VALUES
  ('A101', 'Building A', 1, 50, 'lecture', ARRAY['projector', 'whiteboard']),
  ('A102', 'Building A', 1, 30, 'lab', ARRAY['projector', 'computers', 'whiteboard']),
  ('B201', 'Building B', 2, 100, 'amphitheater', ARRAY['projector', 'microphone', 'whiteboard']);

-- Insert sample time slots
INSERT INTO time_slots (day, start_time, end_time) VALUES
  ('monday', '08:00', '10:00'),
  ('monday', '10:00', '12:00'),
  ('monday', '14:00', '16:00'),
  ('tuesday', '08:00', '10:00'),
  ('tuesday', '10:00', '12:00'),
  ('wednesday', '08:00', '10:00'),
  ('wednesday', '10:00', '12:00'),
  ('thursday', '08:00', '10:00'),
  ('thursday', '10:00', '12:00'),
  ('friday', '08:00', '10:00'),
  ('friday', '10:00', '12:00');
