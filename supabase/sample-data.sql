-- Sample Courses for Computer Science Program
-- Level 1 Courses
INSERT INTO courses (code, name, description, credits, program_id, level) VALUES
('CSC101', 'Introduction to Computer Science', 'Basic concepts of computer science and programming', 3, (SELECT id FROM programs WHERE code = 'BCS'), 1),
('MAT101', 'Mathematics I', 'Calculus and analytical geometry', 4, (SELECT id FROM programs WHERE code = 'BCS'), 1),
('PHY101', 'Physics I', 'Mechanics and thermodynamics', 3, (SELECT id FROM programs WHERE code = 'BCS'), 1),
('CSC102', 'Programming Fundamentals', 'Introduction to programming with Python', 3, (SELECT id FROM programs WHERE code = 'BCS'), 1),
('ENG101', 'English Communication', 'Academic writing and communication skills', 2, (SELECT id FROM programs WHERE code = 'BCS'), 1);

-- Level 2 Courses
INSERT INTO courses (code, name, description, credits, program_id, level) VALUES
('CSC201', 'Data Structures', 'Arrays, linked lists, trees, and graphs', 4, (SELECT id FROM programs WHERE code = 'BCS'), 2),
('CSC202', 'Object-Oriented Programming', 'OOP concepts with Java', 3, (SELECT id FROM programs WHERE code = 'BCS'), 2),
('MAT201', 'Discrete Mathematics', 'Logic, sets, and combinatorics', 3, (SELECT id FROM programs WHERE code = 'BCS'), 2),
('CSC203', 'Database Systems', 'Relational databases and SQL', 3, (SELECT id FROM programs WHERE code = 'BCS'), 2),
('CSC204', 'Computer Architecture', 'Computer organization and assembly language', 3, (SELECT id FROM programs WHERE code = 'BCS'), 2);

-- Level 3 Courses
INSERT INTO courses (code, name, description, credits, program_id, level) VALUES
('CSC301', 'Algorithm Analysis', 'Algorithm design and complexity analysis', 4, (SELECT id FROM programs WHERE code = 'BCS'), 3),
('CSC302', 'Operating Systems', 'Process management and memory allocation', 3, (SELECT id FROM programs WHERE code = 'BCS'), 3),
('CSC303', 'Software Engineering', 'Software development methodologies', 3, (SELECT id FROM programs WHERE code = 'BCS'), 3),
('CSC304', 'Computer Networks', 'Network protocols and architectures', 3, (SELECT id FROM programs WHERE code = 'BCS'), 3),
('CSC305', 'Artificial Intelligence', 'Machine learning and AI fundamentals', 4, (SELECT id FROM programs WHERE code = 'BCS'), 3);

-- Sample Timetable Entries for Level 1 Computer Science
-- Monday
INSERT INTO timetable_entries (
  course_id,
  program_level_id,
  time_slot_id,
  classroom_id,
  day_of_week,
  academic_year_id,
  semester_id
) VALUES
(
  (SELECT id FROM courses WHERE code = 'CSC101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '08:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 101'),
  'Monday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
),
(
  (SELECT id FROM courses WHERE code = 'MAT101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '10:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 102'),
  'Monday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
);

-- Tuesday
INSERT INTO timetable_entries (
  course_id,
  program_level_id,
  time_slot_id,
  classroom_id,
  day_of_week,
  academic_year_id,
  semester_id
) VALUES
(
  (SELECT id FROM courses WHERE code = 'CSC102'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '08:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Lab 201'),
  'Tuesday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
),
(
  (SELECT id FROM courses WHERE code = 'PHY101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '14:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 103'),
  'Tuesday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
);

-- Wednesday
INSERT INTO timetable_entries (
  course_id,
  program_level_id,
  time_slot_id,
  classroom_id,
  day_of_week,
  academic_year_id,
  semester_id
) VALUES
(
  (SELECT id FROM courses WHERE code = 'CSC101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '10:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 101'),
  'Wednesday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
),
(
  (SELECT id FROM courses WHERE code = 'ENG101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '14:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 104'),
  'Wednesday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
);

-- Thursday
INSERT INTO timetable_entries (
  course_id,
  program_level_id,
  time_slot_id,
  classroom_id,
  day_of_week,
  academic_year_id,
  semester_id
) VALUES
(
  (SELECT id FROM courses WHERE code = 'MAT101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '08:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 102'),
  'Thursday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
),
(
  (SELECT id FROM courses WHERE code = 'CSC102'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '14:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Lab 201'),
  'Thursday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
);

-- Friday
INSERT INTO timetable_entries (
  course_id,
  program_level_id,
  time_slot_id,
  classroom_id,
  day_of_week,
  academic_year_id,
  semester_id
) VALUES
(
  (SELECT id FROM courses WHERE code = 'PHY101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '08:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 103'),
  'Friday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
),
(
  (SELECT id FROM courses WHERE code = 'ENG101'),
  (SELECT id FROM program_levels WHERE program_id = (SELECT id FROM programs WHERE code = 'BCS') AND level_number = 1),
  (SELECT id FROM time_slots WHERE start_time = '10:00:00'),
  (SELECT id FROM classrooms WHERE name = 'Room 104'),
  'Friday',
  (SELECT id FROM academic_years WHERE year_start = 2024),
  (SELECT id FROM semesters WHERE name = 'Fall 2024')
);
