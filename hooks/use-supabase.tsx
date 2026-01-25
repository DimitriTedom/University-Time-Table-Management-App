'use client'

// =====================================================
// REACT HOOKS POUR SUPABASE
// =====================================================

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import * as helpers from '@/lib/supabase-helpers'

type Tables = Database['public']['Tables']

// =====================================================
// HOOK GENERIQUE
// =====================================================

export function useSupabaseQuery<T>(
  queryFn: () => Promise<T>,
  deps: any[] = []
) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        setError(null)
        const result = await queryFn()
        setData(result)
      } catch (err) {
        setError(err as Error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, deps)

  return { data, loading, error, refetch: () => queryFn() }
}

// =====================================================
// USERS
// =====================================================

export function useUser(userId: string) {
  return useSupabaseQuery(() => helpers.getUserById(userId), [userId])
}

export function useCurrentUser() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        const userData = await helpers.getUserById(data.user.id)
        setUser(userData)
      }
      setLoading(false)
    }

    getUser()

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const userData = await helpers.getUserById(session.user.id)
          setUser(userData)
        } else {
          setUser(null)
        }
      }
    )

    return () => {
      authListener.subscription.unsubscribe()
    }
  }, [])

  return { user, loading }
}

// =====================================================
// DEPARTMENTS
// =====================================================

export function useDepartments() {
  return useSupabaseQuery(() => helpers.getAllDepartments(), [])
}

export function useDepartment(departmentId: string) {
  return useSupabaseQuery(
    () => helpers.getDepartmentById(departmentId),
    [departmentId]
  )
}

// =====================================================
// PROGRAMS
// =====================================================

export function usePrograms() {
  return useSupabaseQuery(() => helpers.getAllPrograms(), [])
}

export function useProgram(programId: string) {
  return useSupabaseQuery(() => helpers.getProgramById(programId), [programId])
}

export function useProgramsByDepartment(departmentId: string) {
  return useSupabaseQuery(
    () => helpers.getProgramsByDepartment(departmentId),
    [departmentId]
  )
}

// =====================================================
// COURSES
// =====================================================

export function useCourses() {
  return useSupabaseQuery(() => helpers.getAllCourses(), [])
}

export function useCourse(courseId: string) {
  return useSupabaseQuery(() => helpers.getCourseById(courseId), [courseId])
}

export function useCoursesByProgram(programId: string) {
  return useSupabaseQuery(
    () => helpers.getCoursesByProgram(programId),
    [programId]
  )
}

// =====================================================
// TEACHERS
// =====================================================

export function useTeachers() {
  return useSupabaseQuery(() => helpers.getAllTeachers(), [])
}

export function useTeacher(teacherId: string) {
  return useSupabaseQuery(() => helpers.getTeacherById(teacherId), [teacherId])
}

export function useTeacherByUserId(userId: string) {
  return useSupabaseQuery(
    () => helpers.getTeacherByUserId(userId),
    [userId]
  )
}

// =====================================================
// STUDENTS
// =====================================================

export function useStudents() {
  return useSupabaseQuery(() => helpers.getAllStudents(), [])
}

export function useStudent(studentId: string) {
  return useSupabaseQuery(() => helpers.getStudentById(studentId), [studentId])
}

export function useStudentByUserId(userId: string) {
  return useSupabaseQuery(
    () => helpers.getStudentByUserId(userId),
    [userId]
  )
}

export function useStudentsByProgram(programId: string) {
  return useSupabaseQuery(
    () => helpers.getStudentsByProgram(programId),
    [programId]
  )
}

// =====================================================
// CLASSROOMS
// =====================================================

export function useClassrooms() {
  return useSupabaseQuery(() => helpers.getAllClassrooms(), [])
}

export function useClassroom(classroomId: string) {
  return useSupabaseQuery(
    () => helpers.getClassroomById(classroomId),
    [classroomId]
  )
}

// =====================================================
// ACADEMIC YEARS
// =====================================================

export function useCurrentAcademicYear() {
  return useSupabaseQuery(() => helpers.getCurrentAcademicYear(), [])
}

export function useAcademicYears() {
  return useSupabaseQuery(() => helpers.getAllAcademicYears(), [])
}

// =====================================================
// TIME SLOTS
// =====================================================

export function useTimeSlots() {
  return useSupabaseQuery(() => helpers.getAllTimeSlots(), [])
}

export function useTimeSlotsByDay(dayOfWeek: number) {
  return useSupabaseQuery(
    () => helpers.getTimeSlotsByDay(dayOfWeek),
    [dayOfWeek]
  )
}

// =====================================================
// SCHEDULES
// =====================================================

export function useSchedule(scheduleId: string) {
  return useSupabaseQuery(
    () => helpers.getScheduleById(scheduleId),
    [scheduleId]
  )
}

export function useSchedulesByProgram(
  programId: string,
  academicYearId: string
) {
  return useSupabaseQuery(
    () => helpers.getSchedulesByProgram(programId, academicYearId),
    [programId, academicYearId]
  )
}

export function useStudentSchedule(
  studentId: string,
  academicYearId: string
) {
  return useSupabaseQuery(
    () => helpers.getStudentSchedule(studentId, academicYearId),
    [studentId, academicYearId]
  )
}

export function useTeacherSchedule(
  teacherId: string,
  academicYearId: string
) {
  return useSupabaseQuery(
    () => helpers.getTeacherSchedule(teacherId, academicYearId),
    [teacherId, academicYearId]
  )
}

// =====================================================
// SCHEDULE CONFLICTS
// =====================================================

export function useUnresolvedConflicts() {
  return useSupabaseQuery(() => helpers.getUnresolvedConflicts(), [])
}

// =====================================================
// NOTIFICATIONS
// =====================================================

export function useNotifications(userId: string, unreadOnly = false) {
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const data = await helpers.getUserNotifications(userId, unreadOnly)
        setNotifications(data || [])
      } catch (error) {
        console.error('Error fetching notifications:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()

    // Subscribe to new notifications
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        async (payload) => {
          console.log('Notification change:', payload)
          fetchNotifications()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId, unreadOnly])

  return { notifications, loading }
}

// =====================================================
// STATISTICS
// =====================================================

export function useScheduleStatistics(academicYearId: string) {
  return useSupabaseQuery(
    () => helpers.getScheduleStatistics(academicYearId),
    [academicYearId]
  )
}

// =====================================================
// COURSE ASSIGNMENTS
// =====================================================

export function useCourseAssignments(academicYearId: string) {
  return useSupabaseQuery(
    () => helpers.getCourseAssignments(academicYearId),
    [academicYearId]
  )
}

// =====================================================
// REALTIME SUBSCRIPTIONS
// =====================================================

export function useRealtimeSubscription<T extends Tables[keyof Tables]['Row']>(
  table: keyof Tables,
  callback: (payload: any) => void
) {
  useEffect(() => {
    const channel = supabase
      .channel(`${String(table)}_changes`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: String(table),
        },
        callback
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [table, callback])
}
