'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabase } from '@/lib/supabase/hooks';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, BookOpen, Clock, Bell, GraduationCap, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { syncUserToSupabase } from '@/app/actions/sync-user';
import { StudentOnboardingModal } from '@/components/student-onboarding-modal';

export default function StudentDashboard() {
  const { user, isLoaded } = useUser();
  const supabase = useSupabase();
  const router = useRouter();
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);
  const [upcomingCourses, setUpcomingCourses] = useState<any[]>([]);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (isLoaded && !user) {
      router.push('/sign-in');
    }
  }, [user, isLoaded, router]);

  useEffect(() => {
    if (user) {
      // Sync user to Supabase before fetching data
      syncUserToSupabase()
        .then(() => {
          fetchStudentData();
        })
        .catch((error) => {
          console.error('Sync error:', error);
        });
    }
  }, [user]);

  const fetchStudentData = async () => {
    try {
      // Fetch student profile
      const { data: student } = await supabase
        .from('students')
        .select(`
          *,
          program:programs(name, code),
          program_level:program_levels(name, level_number)
        `)
        .eq('user_id', user?.id)
        .single();

      if (!student) {
        // No student record - show onboarding modal
        setShowOnboarding(true);
        setLoading(false);
        return;
      }

      setStudentData(student);

      if (student) {
        // Fetch today's schedule
        const today = new Date().toLocaleString('en-US', { weekday: 'long' });
        const { data: schedule } = await supabase
          .from('timetable_entries')
          .select(`
            *,
            course:courses(name, code, credits),
            teacher:teachers(user_id, users(full_name)),
            classroom:classrooms(name, building),
            time_slot:time_slots(start_time, end_time, name)
          `)
          .eq('program_level_id', student.program_level_id)
          .eq('day_of_week', today)
          .order('time_slot(start_time)');

        setTodaySchedule(schedule || []);

        // Fetch enrolled courses
        const { data: enrollments } = await supabase
          .from('enrollments')
          .select(`
            *,
            course:courses(name, code, credits, description)
          `)
          .eq('student_id', student.id)
          .eq('status', 'enrolled')
          .limit(5);

        setUpcomingCourses(enrollments || []);
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <StudentOnboardingModal 
        open={showOnboarding} 
        onComplete={() => {
          setShowOnboarding(false);
          fetchStudentData();
        }}
      />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Welcome back, {user?.emailAddresses?.[0]?.emailAddress?.split('@')[0] || 'Student'}!
        </h1>
        <p className="text-muted-foreground">
          {studentData ? (
            <>
              {studentData.program?.name} - Level {studentData.program_level?.level_number}
            </>
          ) : (
            'Complete your profile to get started'
          )}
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
            <CardTitle className="text-sm font-medium">Enrolled Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingCourses.length}</div>
            <p className="text-xs text-muted-foreground">
              active this semester
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {upcomingCourses.reduce((sum, e) => sum + (e.course?.credits || 0), 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              credits enrolled
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Notifications</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground">
              unread messages
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Today's Schedule */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/student/timetable">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {todaySchedule.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No classes scheduled for today</p>
                <p className="text-sm">Enjoy your day off!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {todaySchedule.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-start gap-4 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex flex-col items-center justify-center w-16 text-center">
                      <Clock className="h-4 w-4 text-muted-foreground mb-1" />
                      <span className="text-sm font-medium">
                        {entry.time_slot?.start_time?.slice(0, 5)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {entry.time_slot?.end_time?.slice(0, 5)}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold truncate">{entry.course?.name}</h4>
                        <Badge variant="secondary" className="text-xs">
                          {entry.course?.code}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {entry.classroom?.name} • {entry.classroom?.building}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Enrolled Courses */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>My Courses</CardTitle>
                <CardDescription>Current semester enrollments</CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/student/courses">
                  View All <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {upcomingCourses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <BookOpen className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No courses enrolled yet</p>
                <p className="text-sm">Contact your advisor to enroll</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingCourses.map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold truncate">{enrollment.course?.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {enrollment.course?.code} • {enrollment.course?.credits} credits
                        </p>
                      </div>
                      <Badge variant={enrollment.status === 'enrolled' ? 'default' : 'secondary'}>
                        {enrollment.status}
                      </Badge>
                    </div>
                    {enrollment.course?.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {enrollment.course.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Frequently used features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/student/timetable">
                <Calendar className="h-6 w-6 mb-2" />
                View Timetable
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/student/courses">
                <BookOpen className="h-6 w-6 mb-2" />
                My Courses
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" asChild>
              <Link href="/student/profile">
                <GraduationCap className="h-6 w-6 mb-2" />
                My Profile
              </Link>
            </Button>
            <Button variant="outline" className="h-20 flex-col" disabled>
              <Bell className="h-6 w-6 mb-2" />
              Notifications
              <Badge variant="secondary" className="mt-1 text-xs">Soon</Badge>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
