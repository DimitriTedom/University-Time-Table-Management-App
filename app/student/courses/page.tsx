'use client';

import { useEffect, useState } from 'react';
import { useUser, useSupabase } from '@/lib/supabase/hooks';
import { syncUserToSupabase } from '@/app/actions/sync-user';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BookOpen, GraduationCap, Clock, Calendar } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';

export default function StudentCourses() {
  const { user, loading: userLoading } = useUser();
  const supabase = useSupabase();
  const router = useRouter();
  const [studentData, setStudentData] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (user) {
      syncUserToSupabase().then(() => {
        fetchCoursesData();
      });
    }
  }, [user]);

  const fetchCoursesData = async () => {
    try {
      // Fetch student profile
      const { data: student } = await supabase
        .from('students')
        .select(`
          *,
          program:programs(name, code),
          program_level:program_levels(level_name, level_code)
        `)
        .eq('user_id', user?.id)
        .single();

      setStudentData(student);

      if (student) {
        // Fetch enrollments with course details
        const { data: enrollmentData } = await supabase
          .from('enrollments')
          .select(`
            *,
            course:courses(
              id,
              name,
              code,
              description,
              credits,
              is_mandatory,
              semester_type
            ),
            semester:semesters(name, type, is_current)
          `)
          .eq('student_id', student.id)
          .order('created_at', { ascending: false });

        setEnrollments(enrollmentData || []);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalCredits = enrollments
    .filter(e => e.status === 'enrolled')
    .reduce((sum, e) => sum + (e.course?.credits || 0), 0);

  const completedCredits = enrollments
    .filter(e => e.status === 'completed')
    .reduce((sum, e) => sum + (e.course?.credits || 0), 0);

  if (userLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid gap-6">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">My Courses</h1>
        <p className="text-muted-foreground">
          {studentData?.program?.name} - {studentData?.program_level?.level_name}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enrollments.length}</div>
            <p className="text-xs text-muted-foreground">
              All time enrollments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Credits</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCredits}</div>
            <p className="text-xs text-muted-foreground">
              credits enrolled this semester
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCredits}</div>
            <p className="text-xs text-muted-foreground">
              credits completed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Course List */}
      {enrollments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BookOpen className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Courses Enrolled</h3>
            <p className="text-muted-foreground text-center max-w-md">
              You haven't enrolled in any courses yet. Contact your academic advisor to register for courses.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Active Courses */}
          {enrollments.filter(e => e.status === 'enrolled').length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">Active Courses</h2>
              <div className="grid gap-4">
                {enrollments
                  .filter(e => e.status === 'enrolled')
                  .map((enrollment) => (
                    <Card key={enrollment.id} className="hover:shadow-md transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-lg">
                                {enrollment.course?.name}
                              </CardTitle>
                              <Badge variant="default">{enrollment.course?.code}</Badge>
                              {enrollment.course?.is_mandatory && (
                                <Badge variant="outline">Mandatory</Badge>
                              )}
                            </div>
                            <CardDescription>
                              {enrollment.semester?.name} • {enrollment.course?.credits} Credits
                            </CardDescription>
                          </div>
                          <Badge 
                            variant={enrollment.status === 'enrolled' ? 'default' : 'secondary'}
                          >
                            {enrollment.status}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {enrollment.course?.description && (
                          <p className="text-sm text-muted-foreground mb-4">
                            {enrollment.course.description}
                          </p>
                        )}
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span>{enrollment.course?.credits} Credits</span>
                          </div>
                          {enrollment.course?.semester_type && (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>{enrollment.course.semester_type} Semester</span>
                            </div>
                          )}
                        </div>
                        {enrollment.grade && (
                          <div className="mt-4 pt-4 border-t">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium">Grade</span>
                              <Badge variant="secondary">{enrollment.grade}</Badge>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
              </div>
            </div>
          )}

          {/* Completed Courses */}
          {enrollments.filter(e => e.status === 'completed').length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold mb-4">Completed Courses</h2>
              <div className="grid gap-4">
                {enrollments
                  .filter(e => e.status === 'completed')
                  .map((enrollment) => (
                    <Card key={enrollment.id} className="opacity-75">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <CardTitle className="text-lg">
                                {enrollment.course?.name}
                              </CardTitle>
                              <Badge variant="secondary">{enrollment.course?.code}</Badge>
                            </div>
                            <CardDescription>
                              {enrollment.semester?.name} • {enrollment.course?.credits} Credits
                            </CardDescription>
                          </div>
                          <Badge variant="outline">Completed</Badge>
                        </div>
                      </CardHeader>
                      {enrollment.grade && (
                        <CardContent>
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">Final Grade</span>
                            <Badge variant="default" className="text-base">
                              {enrollment.grade}
                            </Badge>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
