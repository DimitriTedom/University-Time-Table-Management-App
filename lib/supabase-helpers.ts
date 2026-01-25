// =====================================================
// HELPER FUNCTIONS POUR SUPABASE
// =====================================================

import { supabase } from './supabase'
import type { Database } from './database.types'

type Tables = Database['public']['Tables']

// =====================================================
// USERS
// =====================================================

export async function getUserById(userId: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) throw error
  return data
}

export async function getUserByEmail(email: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single()

  if (error) throw error
  return data
}

export async function updateUser(
  userId: string,
  updates: Tables['users']['Update']
) {
  const { data, error } = await supabase
    .from('users')
    .update(updates)
    .eq('id', userId)
    .select()
    .single()

  if (error) throw error
  return data
}

// =====================================================
// DEPARTMENTS
// =====================================================

export async function getAllDepartments() {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name')

  if (error) throw error
  return data
}

export async function getDepartmentById(departmentId: string) {
  const { data, error } = await supabase
    .from('departments')
    .select('*, users!departments_head_id_fkey(*)')
    .eq('id', departmentId)
    .single()

  if (error) throw error
  return data
}

// =====================================================
// PROGRAMS
// =====================================================

export async function getAllPrograms() {
  const { data, error } = await supabase
    .from('programs')
    .select('*, departments(*)')
    .order('level')
    .order('name')

  if (error) throw error
  return data
}

export async function getProgramsByDepartment(departmentId: string) {
  const { data, error } = await supabase
    .from('programs')
    .select('*')
    .eq('department_id', departmentId)
    .order('level')

  if (error) throw error
  return data
}

export async function getProgramById(programId: string) {
  const { data, error } = await supabase
    .from('programs')
    .select('*, departments(*)')
    .eq('id', programId)
    .single()

  if (error) throw error
  return data
}

// =====================================================
// COURSES
// =====================================================

export async function getAllCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select('*, programs(*, departments(*))')
    .order('name')

  if (error) throw error
  return data
}

export async function getCoursesByProgram(programId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('program_id', programId)
    .order('semester')
    .order('name')

  if (error) throw error
  return data
}

export async function getCourseById(courseId: string) {
  const { data, error } = await supabase
    .from('courses')
    .select('*, programs(*, departments(*))')
    .eq('id', courseId)
    .single()

  if (error) throw error
  return data
}

// =====================================================
// TEACHERS
// =====================================================

export async function getAllTeachers() {
  const { data, error } = await supabase
    .from('teachers')
    .select('*, users(*), departments(*)')
    .order('users(full_name)')

  if (error) throw error
  return data
}

export async function getTeacherById(teacherId: string) {
  const { data, error } = await supabase
    .from('teachers')
    .select('*, users(*), departments(*)')
    .eq('id', teacherId)
    .single()

  if (error) throw error
  return data
}

export async function getTeacherByUserId(userId: string) {
  const { data, error } = await supabase
    .from('teachers')
    .select('*, users(*), departments(*)')
    .eq('user_id', userId)
    .single()

  if (error) throw error
  return data
}

// =====================================================
// STUDENTS
// =====================================================

export async function getAllStudents() {
  const { data, error } = await supabase
    .from('students')
    .select('*, users(*), programs(*, departments(*))')
    .order('users(full_name)')

  if (error) throw error
  return data
}

export async function getStudentById(studentId: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*, users(*), programs(*, departments(*))')
    .eq('id', studentId)
    .single()

  if (error) throw error
  return data
}

export async function getStudentByUserId(userId: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*, users(*), programs(*, departments(*))')
    .eq('user_id', userId)
    .single()

  if (error) throw error
  return data
}

export async function getStudentsByProgram(programId: string) {
  const { data, error } = await supabase
    .from('students')
    .select('*, users(*)')
    .eq('program_id', programId)
    .order('users(full_name)')

  if (error) throw error
  return data
}

// =====================================================
// CLASSROOMS
// =====================================================

export async function getAllClassrooms() {
  const { data, error } = await supabase
    .from('classrooms')
    .select('*')
    .order('building')
    .order('name')

  if (error) throw error
  return data
}

export async function getClassroomById(classroomId: string) {
  const { data, error } = await supabase
    .from('classrooms')
    .select('*')
    .eq('id', classroomId)
    .single()

  if (error) throw error
  return data
}

export async function getAvailableClassrooms(
  timeSlotId: string,
  academicYearId: string,
  capacity?: number
) {
  let query = supabase
    .from('classrooms')
    .select('*')
    .order('capacity')

  if (capacity) {
    query = query.gte('capacity', capacity)
  }

  const { data: classrooms, error: classroomsError } = await query

  if (classroomsError) throw classroomsError

  // Filter by checking availability using the PostgreSQL function
  const availableClassrooms = []
  for (const classroom of classrooms || []) {
    const { data: isAvailable } = await supabase.rpc('is_classroom_available', {
      p_classroom_id: classroom.id,
      p_time_slot_id: timeSlotId,
      p_academic_year_id: academicYearId,
    })

    if (isAvailable) {
      availableClassrooms.push(classroom)
    }
  }

  return availableClassrooms
}

// =====================================================
// ACADEMIC YEARS
// =====================================================

export async function getCurrentAcademicYear() {
  const { data, error } = await supabase
    .from('academic_years')
    .select('*')
    .eq('is_current', true)
    .single()

  if (error) throw error
  return data
}

export async function getAllAcademicYears() {
  const { data, error } = await supabase
    .from('academic_years')
    .select('*')
    .order('start_date', { ascending: false })

  if (error) throw error
  return data
}

// =====================================================
// TIME SLOTS
// =====================================================

export async function getAllTimeSlots() {
  const { data, error } = await supabase
    .from('time_slots')
    .select('*')
    .order('day_of_week')
    .order('start_time')

  if (error) throw error
  return data
}

export async function getTimeSlotsByDay(dayOfWeek: number) {
  const { data, error } = await supabase
    .from('time_slots')
    .select('*')
    .eq('day_of_week', dayOfWeek)
    .order('start_time')

  if (error) throw error
  return data
}

// =====================================================
// SCHEDULES
// =====================================================

export async function getScheduleById(scheduleId: string) {
  const { data, error } = await supabase
    .from('schedules')
    .select(`
      *,
      courses(*),
      teachers(*, users(*)),
      classrooms(*),
      time_slots(*),
      programs(*),
      academic_years(*)
    `)
    .eq('id', scheduleId)
    .single()

  if (error) throw error
  return data
}

export async function getSchedulesByProgram(
  programId: string,
  academicYearId: string
) {
  const { data, error } = await supabase
    .from('schedules')
    .select(`
      *,
      courses(*),
      teachers(*, users(*)),
      classrooms(*),
      time_slots(*)
    `)
    .eq('program_id', programId)
    .eq('academic_year_id', academicYearId)
    .eq('status', 'scheduled')
    .order('time_slots(day_of_week)')
    .order('time_slots(start_time)')

  if (error) throw error
  return data
}

export async function getStudentSchedule(
  studentId: string,
  academicYearId: string
) {
  const { data, error } = await supabase.rpc('get_student_schedule', {
    p_student_id: studentId,
    p_academic_year_id: academicYearId,
  })

  if (error) throw error
  return data
}

export async function getTeacherSchedule(
  teacherId: string,
  academicYearId: string
) {
  const { data, error } = await supabase.rpc('get_teacher_schedule', {
    p_teacher_id: teacherId,
    p_academic_year_id: academicYearId,
  })

  if (error) throw error
  return data
}

export async function createSchedule(
  schedule: Tables['schedules']['Insert']
) {
  const { data, error } = await supabase
    .from('schedules')
    .insert(schedule)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateSchedule(
  scheduleId: string,
  updates: Tables['schedules']['Update']
) {
  const { data, error } = await supabase
    .from('schedules')
    .update(updates)
    .eq('id', scheduleId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteSchedule(scheduleId: string) {
  const { error } = await supabase
    .from('schedules')
    .delete()
    .eq('id', scheduleId)

  if (error) throw error
}

// =====================================================
// SCHEDULE CONFLICTS
// =====================================================

export async function getUnresolvedConflicts() {
  const { data, error } = await supabase
    .from('schedule_conflicts')
    .select(`
      *,
      schedule1:schedules!schedule_conflicts_schedule1_id_fkey(*),
      schedule2:schedules!schedule_conflicts_schedule2_id_fkey(*)
    `)
    .eq('resolution_status', 'pending')
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function resolveConflict(
  conflictId: string,
  resolvedBy: string
) {
  const { data, error } = await supabase
    .from('schedule_conflicts')
    .update({
      resolution_status: 'resolved',
      resolved_at: new Date().toISOString(),
      resolved_by: resolvedBy,
    })
    .eq('id', conflictId)
    .select()
    .single()

  if (error) throw error
  return data
}

// =====================================================
// NOTIFICATIONS
// =====================================================

export async function getUserNotifications(userId: string, unreadOnly = false) {
  let query = supabase
    .from('notifications')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (unreadOnly) {
    query = query.eq('is_read', false)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

export async function markNotificationAsRead(notificationId: string) {
  const { data, error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('id', notificationId)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function markAllNotificationsAsRead(userId: string) {
  const { error } = await supabase
    .from('notifications')
    .update({ is_read: true })
    .eq('user_id', userId)
    .eq('is_read', false)

  if (error) throw error
}

// =====================================================
// STATISTICS
// =====================================================

export async function getScheduleStatistics(academicYearId: string) {
  const { data, error } = await supabase.rpc('get_schedule_statistics', {
    p_academic_year_id: academicYearId,
  })

  if (error) throw error
  return data?.[0]
}

// =====================================================
// COURSE ASSIGNMENTS
// =====================================================

export async function getCourseAssignments(academicYearId: string) {
  const { data, error } = await supabase
    .from('course_assignments')
    .select(`
      *,
      courses(*),
      teachers(*, users(*))
    `)
    .eq('academic_year_id', academicYearId)

  if (error) throw error
  return data
}

export async function assignTeacherToCourse(
  courseId: string,
  teacherId: string,
  academicYearId: string,
  assignmentType: 'titular' | 'assistant' | 'substitute' = 'titular'
) {
  const { data, error } = await supabase
    .from('course_assignments')
    .insert({
      course_id: courseId,
      teacher_id: teacherId,
      academic_year_id: academicYearId,
      assignment_type: assignmentType,
    })
    .select()
    .single()

  if (error) throw error
  return data
}
