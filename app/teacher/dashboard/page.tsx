'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, BookOpen, Users, Bell, Settings } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';

export default function TeacherDashboard() {
  const { user, isLoaded } = useUser();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(true);
  const [teacherData, setTeacherData] = useState<any>(null);
  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);
  const [weeklyHours, setWeeklyHours] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);

  useEffect(() => {
    if (user) {
      fetchTeacherData();
    }
  }, [user]);

  const fetchTeacherData = async () => {
    try {
      // Fetch teacher profile
      const { data: teacher } = await supabase
        .from('teachers')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      setTeacherData(teacher);

      if (teacher) {
        // Fetch today's schedule
        const today = new Date().toLocaleString('en-US', { weekday: 'long' });
        const { data: schedule } = await supabase
          .from('timetable_entries')
          .select(`
            *,
            course:courses(name, code),
            classroom:classrooms(name, building),
            time_slot:time_slots(start_time, end_time, name),
            program_level:program_levels(name, level_number, program:programs(name, code))
          `)
          .eq('teacher_id', teacher.id)
          .eq('day_of_week', today)
          .order('time_slot(start_time)');

        setTodaySchedule(schedule || []);

        // Count weekly hours
        const { count: entries } = await supabase
          .from('timetable_entries')
          .select('*', { count: 'exact', head: true })
          .eq('teacher_id', teacher.id);

        setWeeklyHours((entries || 0) * 2); // Assuming 2-hour slots

        // Count total courses
        const { data: courses } = await supabase
          .from('teacher_assignments')
          .select('course_id')
          .eq('teacher_id', teacher.id);

        setTotalCourses(courses?.length || 0);
      }
    } catch (error) {
      console.error('Error fetching teacher data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Welcome, {user?.firstName || 'Teacher'}!
        </h1>
        <p className="text-muted-foreground">
          Manage your schedule and preferences
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todaySchedule.length}</div>
            <p className="text-xs text-muted-foreground">
              {todaySchedule.length === 0 ? 'No classes today' : 'classes scheduled'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{weeklyHours}</div>
            <p className="text-xs text-muted-foreground">hours of teaching</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCourses}</div>
            <p className="text-xs text-muted-foreground">courses assigned</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Preferences</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button asChild size="sm" className="w-full">
              <Link href="/teacher/desiderata">Set Preferences</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your teaching schedule</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/teacher/schedule">
                <Calendar className="mr-2 h-4 w-4" />
                View Full Schedule
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/teacher/desiderata">
                <Clock className="mr-2 h-4 w-4" />
                Submit Time Preferences
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/teacher/courses">
                <BookOpen className="mr-2 h-4 w-4" />
                My Courses
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {todaySchedule.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No classes scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todaySchedule.map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div>
                      <p className="font-medium">{entry.course?.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {entry.time_slot?.start_time?.slice(0, 5)} - {entry.time_slot?.end_time?.slice(0, 5)}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">{entry.classroom?.name}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {entry.program_level?.program?.code} - Level {entry.program_level?.level_number}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
