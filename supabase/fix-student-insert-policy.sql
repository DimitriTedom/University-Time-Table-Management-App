-- Fix RLS policy to allow students to create their own profile
-- Drop existing restrictive policy if needed and add insert policy

-- Allow authenticated users to insert their own student record
CREATE POLICY "Users can create own student profile" ON students
  FOR INSERT
  WITH CHECK (user_id = (auth.jwt()->>'sub')::text);

-- Update the view policy to use the correct auth function
DROP POLICY IF EXISTS "Students can view own data" ON students;
CREATE POLICY "Students can view own data" ON students
  FOR SELECT
  USING (user_id = (auth.jwt()->>'sub')::text);
