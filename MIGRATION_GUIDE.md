# Database Migration Guide

## Migration: Add Missing Tables

**File**: `supabase/migrations/20260125000000_add_missing_tables.sql`

This migration adds all the missing tables needed for the complete timetable management system.

## What This Migration Does

### 1. New Tables Created

- **`levels`** - Simplified reference to academic levels (L1, L2, L3)
- **`classes`** - Actual student groups within a level (e.g., L1-CS-A, L2-MATH-B)
- **`rooms`** - Classroom/room management
- **`desiderata`** - Teacher time preferences (preferred/available/unavailable slots)
- **`audit_logs`** - Complete audit trail of all changes
- **`settings`** - System configuration and preferences
- **`conflicts`** - Timetable conflict tracking and resolution

### 2. Enhanced Existing Tables

- **`timetable_entries`** - Added columns:
  - `day_of_week` - Direct day reference
  - `start_time` / `end_time` - Time slot times
  - `teacher_id` - Direct teacher assignment
  - `class_id` - Class assignment
  - `room_id` - Room assignment
  - `course_type` - CM (Lecture), TD (Tutorial), TP (Practical)

### 3. New Functions

- **`detect_timetable_conflicts()`** - Automatically detects scheduling conflicts
- **`get_teacher_availability()`** - Retrieves teacher time preferences
- **`create_audit_log()`** - Trigger function for automatic audit logging

### 4. Security

- Row Level Security (RLS) enabled on all new tables
- Proper policies for teachers, students, and admins
- Audit logging for critical operations

## How to Apply This Migration

### Option 1: Via Supabase Dashboard (Recommended)

1. Open your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Click **"+ New Query"**
4. Copy the entire content from:
   ```
   supabase/migrations/20260125000000_add_missing_tables.sql
   ```
5. Paste into the SQL Editor
6. Click **"Run"** or press `Ctrl+Enter`

### Option 2: Via Supabase CLI

```bash
# Make sure you're in the project directory
cd /path/to/University-Time-Table-Management-App

# Link to your Supabase project (if not already linked)
supabase link --project-ref your-project-ref

# Apply the migration
supabase db push
```

## Post-Migration

### Verify Tables Were Created

Run this SQL to check:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
  AND table_name IN ('levels', 'classes', 'rooms', 'desiderata', 'audit_logs', 'settings', 'conflicts')
ORDER BY table_name;
```

You should see all 7 new tables listed.

### Check Sample Data

```sql
-- Check levels
SELECT * FROM levels ORDER BY level_number;

-- Check classes
SELECT c.*, l.name as level_name, p.name as program_name
FROM classes c
JOIN levels l ON c.level_id = l.id
JOIN programs p ON c.program_id = p.id;

-- Check rooms
SELECT * FROM rooms ORDER BY name;

-- Check settings
SELECT * FROM settings ORDER BY category, key;
```

### Test Conflict Detection

```sql
-- Detect all conflicts
SELECT * FROM detect_timetable_conflicts();
```

## Sample Data Included

The migration includes:

- **3 Levels**: Level 1, Level 2, Level 3
- **3 Classes**: L1-CS-A, L2-CS-A, L3-CS-A (for Computer Science program)
- **6 Rooms**: Various lecture halls, labs, and amphitheaters
- **6 Settings**: Default system configuration

## Breaking Changes

⚠️ **Important**: This migration modifies the `timetable_entries` table structure.

If you have existing timetable entries, you may need to update your queries to use the new columns:

```sql
-- Old query (using time_slots table)
SELECT * FROM timetable_entries te
JOIN time_slots ts ON te.time_slot_id = ts.id;

-- New query (direct columns)
SELECT * FROM timetable_entries
WHERE day_of_week = 'monday' 
  AND start_time = '07:00';
```

## Rollback

If you need to rollback this migration:

```sql
-- Drop new tables
DROP TABLE IF EXISTS conflicts CASCADE;
DROP TABLE IF EXISTS settings CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS desiderata CASCADE;
DROP TABLE IF EXISTS rooms CASCADE;
DROP TABLE IF EXISTS classes CASCADE;
DROP TABLE IF EXISTS levels CASCADE;

-- Drop new enum
DROP TYPE IF EXISTS course_type;

-- Remove added columns from timetable_entries
ALTER TABLE timetable_entries 
  DROP COLUMN IF EXISTS day_of_week,
  DROP COLUMN IF EXISTS start_time,
  DROP COLUMN IF EXISTS end_time,
  DROP COLUMN IF EXISTS teacher_id,
  DROP COLUMN IF EXISTS class_id,
  DROP COLUMN IF EXISTS room_id,
  DROP COLUMN IF EXISTS course_type;

-- Drop functions
DROP FUNCTION IF EXISTS detect_timetable_conflicts();
DROP FUNCTION IF EXISTS get_teacher_availability(UUID);
DROP FUNCTION IF EXISTS create_audit_log();
```

## Next Steps

After applying this migration:

1. ✅ Update your frontend to use the new table names
2. ✅ Test conflict detection functionality
3. ✅ Configure system settings as needed
4. ✅ Set up teacher time preferences
5. ✅ Create classes for the current academic year
6. ✅ Add rooms/classrooms to the system

## Support

If you encounter any issues:

1. Check the Supabase logs for detailed error messages
2. Verify all previous migrations have been applied
3. Ensure you have proper database permissions
4. Review the RLS policies if you get permission errors
