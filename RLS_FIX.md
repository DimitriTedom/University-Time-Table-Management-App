# 🔧 Quick Fix: Run This SQL in Supabase Dashboard

## Steps:
1. Go to: https://pgdqwnqzwkyuzduaswwt.supabase.co/project/pgdqwnqzwkyuzduaswwt/sql/new
2. Copy and paste the SQL below
3. Click **RUN**

## SQL to Execute:

```sql
-- Allow authenticated users to create their own student profile
CREATE POLICY "Users can create own student profile" ON students
  FOR INSERT
  WITH CHECK (user_id = (auth.jwt()->>'sub')::text);

-- Fix the existing view policy to use correct auth function
DROP POLICY IF EXISTS "Students can view own data" ON students;
CREATE POLICY "Students can view own data" ON students
  FOR SELECT
  USING (user_id = (auth.jwt()->>'sub')::text);
```

## What This Fixes:
- Allows authenticated users to insert their own student record during onboarding
- Fixes the view policy to properly check user ownership
- Resolves the "42501: new row violates row-level security policy" error

## After Running:
1. Refresh your browser
2. Try completing the student profile again
3. The "Creating Profile..." should succeed
