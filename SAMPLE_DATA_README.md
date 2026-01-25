# Sample Data Setup Instructions

This file contains instructions for populating the database with sample courses and timetable entries.

## Running the Sample Data

1. Go to your Supabase project dashboard: https://pgdqwnqzwkyuzduaswwt.supabase.co
2. Navigate to **SQL Editor** from the left sidebar
3. Click **New query**
4. Copy and paste the contents of `supabase/sample-data.sql`
5. Click **Run** to execute

## What Gets Added

### Courses (15 total)

**Level 1 (5 courses):**
- CSC101: Introduction to Computer Science (3 credits)
- MAT101: Mathematics I (4 credits)
- PHY101: Physics I (3 credits)
- CSC102: Programming Fundamentals (3 credits)
- ENG101: English Communication (2 credits)

**Level 2 (5 courses):**
- CSC201: Data Structures (4 credits)
- CSC202: Object-Oriented Programming (3 credits)
- MAT201: Discrete Mathematics (3 credits)
- CSC203: Database Systems (3 credits)
- CSC204: Computer Architecture (3 credits)

**Level 3 (5 courses):**
- CSC301: Algorithm Analysis (4 credits)
- CSC302: Operating Systems (3 credits)
- CSC303: Software Engineering (3 credits)
- CSC304: Computer Networks (3 credits)
- CSC305: Artificial Intelligence (4 credits)

### Timetable Entries (10 entries for Level 1)

Sample weekly schedule for Computer Science Level 1:

**Monday:**
- 08:00 - CSC101 (Room 101)
- 10:00 - MAT101 (Room 102)

**Tuesday:**
- 08:00 - CSC102 (Lab 201)
- 14:00 - PHY101 (Room 103)

**Wednesday:**
- 10:00 - CSC101 (Room 101)
- 14:00 - ENG101 (Room 104)

**Thursday:**
- 08:00 - MAT101 (Room 102)
- 14:00 - CSC102 (Lab 201)

**Friday:**
- 08:00 - PHY101 (Room 103)
- 10:00 - ENG101 (Room 104)

## Testing the Student Enrollment Flow

After running the sample data:

1. **Sign up** with a new account (or use an existing one)
2. The **Student Onboarding Modal** will appear automatically
3. Select:
   - Department: Computer Science
   - Program: Bachelor of Computer Science (BCS)
   - Level: Level 1
4. Click **Complete Profile**
5. Your student record will be created
6. The dashboard will refresh and show:
   - Today's schedule (if today is Monday-Friday)
   - Total courses available
   - Your student number (format: UY1-2026-XXXX)

## Troubleshooting

**Issue:** "No courses showing on dashboard"
- Verify sample data was inserted by checking the `courses` table in Supabase
- Check that `timetable_entries` has records for your program level
- Make sure you selected Level 1 during onboarding (sample data is for Level 1)

**Issue:** "Timetable is empty"
- Check today's day of week - timetable only shows entries for the current day
- Verify `timetable_entries` table has records for your day

**Issue:** "Modal won't close after completing profile"
- Check browser console for errors
- Verify student record was created in `students` table
- Refresh the page

## Next Steps

You can add more data:
- Create additional courses for Level 2 and 3
- Add timetable entries for other days and levels
- Create enrollments to link students to courses
- Add teacher assignments to courses
