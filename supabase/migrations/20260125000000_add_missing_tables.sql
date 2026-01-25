-- =====================================================
-- Add Missing Tables for Complete Functionality
-- Migration to bridge frontend and backend
-- =====================================================

-- =====================================================
-- HELPER FUNCTION: Get Current User ID from JWT
-- =====================================================
-- This function extracts the user ID from Clerk's JWT token
CREATE OR REPLACE FUNCTION user_id()
RETURNS TEXT AS $$
BEGIN
  -- For Clerk integration, user ID is in the 'sub' claim
  RETURN NULLIF(current_setting('request.jwt.claims', true)::json->>'sub', '');
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add course_type enum for CM, TD, TP
CREATE TYPE course_type AS ENUM ('CM', 'TD', 'TP');

-- =====================================================
-- LEVELS TABLE (simplified program levels reference)
-- =====================================================
CREATE TABLE IF NOT EXISTS levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- e.g., "Level 1", "Level 2", "Level 3"
  level_number INTEGER NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- CLASSES TABLE (actual student groups within a level)
-- =====================================================
CREATE TABLE IF NOT EXISTS classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE, -- e.g., "L1-CS-A", "L2-MATH-B"
  level_id UUID REFERENCES levels(id) ON DELETE CASCADE,
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  effectif INTEGER DEFAULT 0, -- number of students
  academic_year_id UUID REFERENCES academic_years(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ROOMS TABLE (alias/view for classrooms)
-- =====================================================
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  building TEXT,
  capacity INTEGER,
  room_type TEXT, -- 'lecture', 'lab', 'amphitheater'
  is_available BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- DESIDERATA TABLE (teacher time preferences)
-- =====================================================
CREATE TABLE IF NOT EXISTS desiderata (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id UUID REFERENCES teachers(id) ON DELETE CASCADE,
  day_of_week day_of_week NOT NULL,
  time_slot_id INTEGER NOT NULL, -- 1-5 for the 5 time slots
  preference TEXT CHECK (preference IN ('preferred', 'available', 'unavailable')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(teacher_id, day_of_week, time_slot_id)
);

-- =====================================================
-- ENHANCED TIMETABLE ENTRIES
-- =====================================================
-- Add columns to existing timetable_entries
ALTER TABLE timetable_entries 
  ADD COLUMN IF NOT EXISTS day_of_week day_of_week,
  ADD COLUMN IF NOT EXISTS start_time TIME,
  ADD COLUMN IF NOT EXISTS end_time TIME,
  ADD COLUMN IF NOT EXISTS teacher_id UUID REFERENCES teachers(id),
  ADD COLUMN IF NOT EXISTS class_id UUID REFERENCES classes(id),
  ADD COLUMN IF NOT EXISTS room_id UUID REFERENCES rooms(id),
  ADD COLUMN IF NOT EXISTS course_type course_type DEFAULT 'CM';

-- =====================================================
-- AUDIT LOG TABLE (for history tracking)
-- =====================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT REFERENCES users(id),
  action TEXT NOT NULL, -- 'create', 'update', 'delete'
  table_name TEXT NOT NULL,
  record_id TEXT,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- SETTINGS TABLE (system configuration)
-- =====================================================
CREATE TABLE IF NOT EXISTS settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  category TEXT, -- 'academic', 'schedule', 'notification', 'feature'
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  updated_by TEXT REFERENCES users(id)
);

-- =====================================================
-- CONFLICTS TABLE (timetable conflicts tracking)
-- =====================================================
CREATE TABLE IF NOT EXISTS conflicts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conflict_type TEXT NOT NULL, -- 'room', 'teacher', 'class'
  entry1_id UUID REFERENCES timetable_entries(id) ON DELETE CASCADE,
  entry2_id UUID REFERENCES timetable_entries(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'pending', -- 'pending', 'resolved', 'ignored'
  resolved_by TEXT REFERENCES users(id),
  resolved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_classes_level ON classes(level_id);
CREATE INDEX IF NOT EXISTS idx_classes_program ON classes(program_id);
CREATE INDEX IF NOT EXISTS idx_rooms_name ON rooms(name);
CREATE INDEX IF NOT EXISTS idx_desiderata_teacher ON desiderata(teacher_id);
CREATE INDEX IF NOT EXISTS idx_desiderata_day ON desiderata(day_of_week);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table ON audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_settings_key ON settings(key);
CREATE INDEX IF NOT EXISTS idx_conflicts_status ON conflicts(status);
CREATE INDEX IF NOT EXISTS idx_timetable_day ON timetable_entries(day_of_week);
CREATE INDEX IF NOT EXISTS idx_timetable_teacher ON timetable_entries(teacher_id);
CREATE INDEX IF NOT EXISTS idx_timetable_class ON timetable_entries(class_id);
CREATE INDEX IF NOT EXISTS idx_timetable_room ON timetable_entries(room_id);

-- =====================================================
-- ROW LEVEL SECURITY
-- =====================================================
ALTER TABLE levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE desiderata ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE conflicts ENABLE ROW LEVEL SECURITY;

-- Public read access for reference tables
CREATE POLICY "Everyone can view levels" ON levels FOR SELECT USING (true);
CREATE POLICY "Everyone can view classes" ON classes FOR SELECT USING (true);
CREATE POLICY "Everyone can view rooms" ON rooms FOR SELECT USING (true);

-- Admin management
CREATE POLICY "Admins can manage levels" ON levels FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage classes" ON classes FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage rooms" ON rooms FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- Desiderata policies
CREATE POLICY "Teachers can view own desiderata" ON desiderata FOR SELECT USING (
  EXISTS (SELECT 1 FROM teachers WHERE teachers.id = desiderata.teacher_id AND teachers.user_id = user_id())
);
CREATE POLICY "Teachers can manage own desiderata" ON desiderata FOR ALL USING (
  EXISTS (SELECT 1 FROM teachers WHERE teachers.id = desiderata.teacher_id AND teachers.user_id = user_id())
);
CREATE POLICY "Admins can view all desiderata" ON desiderata FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- Audit logs policies
CREATE POLICY "Admins can view audit logs" ON audit_logs FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- Settings policies
CREATE POLICY "Everyone can view settings" ON settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage settings" ON settings FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- Conflicts policies
CREATE POLICY "Admins can view conflicts" ON conflicts FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);
CREATE POLICY "Admins can manage conflicts" ON conflicts FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE users.id = user_id() AND users.role IN ('admin', 'department_head'))
);

-- =====================================================
-- TRIGGERS
-- =====================================================

-- Auto-update settings timestamp
CREATE TRIGGER update_settings_updated_at BEFORE UPDATE ON settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Audit log trigger function
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (user_id, action, table_name, record_id, old_data, new_data)
  VALUES (
    user_id(),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id::text, OLD.id::text),
    CASE WHEN TG_OP = 'DELETE' THEN row_to_json(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN row_to_json(NEW) ELSE NULL END
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply audit logging to critical tables
CREATE TRIGGER audit_timetable_entries AFTER INSERT OR UPDATE OR DELETE ON timetable_entries
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_courses AFTER INSERT OR UPDATE OR DELETE ON courses
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

CREATE TRIGGER audit_classes AFTER INSERT OR UPDATE OR DELETE ON classes
  FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- =====================================================
-- SAMPLE DATA
-- =====================================================

-- Insert levels
INSERT INTO levels (name, level_number) VALUES
  ('Level 1', 1),
  ('Level 2', 2),
  ('Level 3', 3)
ON CONFLICT (level_number) DO NOTHING;

-- Insert sample classes (linking to existing program)
INSERT INTO classes (name, level_id, program_id, effectif, academic_year_id)
SELECT 
  'L1-CS-A',
  l.id,
  p.id,
  45,
  ay.id
FROM levels l
CROSS JOIN programs p
CROSS JOIN academic_years ay
WHERE l.level_number = 1 
  AND p.code = 'BCS'
  AND ay.is_current = true
ON CONFLICT (name) DO NOTHING;

INSERT INTO classes (name, level_id, program_id, effectif, academic_year_id)
SELECT 
  'L2-CS-A',
  l.id,
  p.id,
  42,
  ay.id
FROM levels l
CROSS JOIN programs p
CROSS JOIN academic_years ay
WHERE l.level_number = 2 
  AND p.code = 'BCS'
  AND ay.is_current = true
ON CONFLICT (name) DO NOTHING;

INSERT INTO classes (name, level_id, program_id, effectif, academic_year_id)
SELECT 
  'L3-CS-A',
  l.id,
  p.id,
  38,
  ay.id
FROM levels l
CROSS JOIN programs p
CROSS JOIN academic_years ay
WHERE l.level_number = 3 
  AND p.code = 'BCS'
  AND ay.is_current = true
ON CONFLICT (name) DO NOTHING;

-- Insert sample rooms
INSERT INTO rooms (name, building, capacity, room_type) VALUES
  ('A101', 'Building A', 50, 'lecture'),
  ('A102', 'Building A', 30, 'lab'),
  ('A103', 'Building A', 50, 'lecture'),
  ('B201', 'Building B', 100, 'amphitheater'),
  ('B202', 'Building B', 80, 'amphitheater'),
  ('C301', 'Building C', 40, 'lab')
ON CONFLICT (name) DO NOTHING;

-- Insert default settings
INSERT INTO settings (key, value, category, description) VALUES
  ('academic.default_credits', '3', 'academic', 'Default credits per course'),
  ('academic.max_credits_per_semester', '30', 'academic', 'Maximum credits allowed per semester'),
  ('schedule.time_slot_duration', '180', 'schedule', 'Duration of each time slot in minutes'),
  ('schedule.days_per_week', '6', 'schedule', 'Number of teaching days per week'),
  ('notification.email_enabled', 'true', 'notification', 'Enable email notifications'),
  ('feature.auto_conflict_detection', 'true', 'feature', 'Automatically detect scheduling conflicts')
ON CONFLICT (key) DO NOTHING;

-- =====================================================
-- UTILITY FUNCTIONS
-- =====================================================

-- Function to detect conflicts
CREATE OR REPLACE FUNCTION detect_timetable_conflicts()
RETURNS TABLE (
  conflict_id UUID,
  conflict_type TEXT,
  entry1_id UUID,
  entry2_id UUID,
  details TEXT
) AS $$
BEGIN
  RETURN QUERY
  -- Room conflicts
  SELECT 
    gen_random_uuid() as conflict_id,
    'room' as conflict_type,
    t1.id as entry1_id,
    t2.id as entry2_id,
    'Room ' || r.name || ' is double-booked' as details
  FROM timetable_entries t1
  JOIN timetable_entries t2 ON t1.room_id = t2.room_id 
    AND t1.day_of_week = t2.day_of_week
    AND t1.start_time = t2.start_time
    AND t1.id < t2.id
  JOIN rooms r ON t1.room_id = r.id
  WHERE t1.room_id IS NOT NULL
  
  UNION ALL
  
  -- Teacher conflicts
  SELECT 
    gen_random_uuid(),
    'teacher',
    t1.id,
    t2.id,
    'Teacher has overlapping classes' as details
  FROM timetable_entries t1
  JOIN timetable_entries t2 ON t1.teacher_id = t2.teacher_id 
    AND t1.day_of_week = t2.day_of_week
    AND t1.start_time = t2.start_time
    AND t1.id < t2.id
  WHERE t1.teacher_id IS NOT NULL
  
  UNION ALL
  
  -- Class conflicts
  SELECT 
    gen_random_uuid(),
    'class',
    t1.id,
    t2.id,
    'Class has overlapping sessions' as details
  FROM timetable_entries t1
  JOIN timetable_entries t2 ON t1.class_id = t2.class_id 
    AND t1.day_of_week = t2.day_of_week
    AND t1.start_time = t2.start_time
    AND t1.id < t2.id
  WHERE t1.class_id IS NOT NULL;
END;
$$ LANGUAGE plpgsql;

-- Function to get teacher availability
CREATE OR REPLACE FUNCTION get_teacher_availability(p_teacher_id UUID)
RETURNS TABLE (
  day_of_week day_of_week,
  time_slot_id INTEGER,
  preference TEXT,
  is_available BOOLEAN
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.day_of_week,
    d.time_slot_id,
    d.preference,
    CASE WHEN d.preference != 'unavailable' THEN true ELSE false END as is_available
  FROM desiderata d
  WHERE d.teacher_id = p_teacher_id;
END;
$$ LANGUAGE plpgsql;
