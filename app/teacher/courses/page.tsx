'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { useUser } from '@clerk/nextjs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { BookOpen, Users, Clock, Search, GraduationCap } from 'lucide-react';

export default function TeacherCoursesPage() {
  const supabase = useSupabase();
  const { user } = useUser();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (user) {
      fetchCourses();
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      // Get teacher ID first
      const { data: teacherData } = await supabase
        .from('teachers')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (!teacherData) {
        setLoading(false);
        return;
      }

      // Get all courses assigned to this teacher via timetable entries
      const { data, error } = await supabase
        .from('timetable_entries')
        .select(`
          course_id,
          class_id,
          courses:course_id(
            id,
            code,
            name,
            description,
            credits,
            program_id,
            level_id
          ),
          classes:class_id(id, name, effectif)
        `)
        .eq('teacher_id', teacherData.id);

      if (error) throw error;

      // Fetch programs and levels for display
      const { data: programsData } = await supabase.from('programs').select('id, name');
      const { data: levelsData } = await supabase.from('levels').select('id, level_number, name');
      
      const programsMap = new Map(programsData?.map(p => [p.id, p]) || []);
      const levelsMap = new Map(levelsData?.map(l => [l.id, l]) || []);

      // Deduplicate courses and aggregate class info
      const courseMap = new Map();
      data?.forEach((entry: any) => {
        const course = entry.courses;
        const cls = entry.classes;
        if (course) {
          const courseId = course.id;
          if (!courseMap.has(courseId)) {
            courseMap.set(courseId, {
              ...course,
              program: programsMap.get(course.program_id),
              level: levelsMap.get(course.level_id),
              classes: [],
              totalStudents: 0
            });
          }
          if (cls && !courseMap.get(courseId).classes.find((c: any) => c.id === cls.id)) {
            courseMap.get(courseId).classes.push(cls);
            courseMap.get(courseId).totalStudents += cls.effectif || 0;
          }
        }
      });

      setCourses(Array.from(courseMap.values()));
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(
    (course) =>
      course.name?.toLowerCase().includes(search.toLowerCase()) ||
      course.code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary">My Courses</h1>
        <p className="text-muted-foreground">Courses assigned to you this semester</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{courses.length}</p>
                <p className="text-sm text-muted-foreground">Total Courses</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {courses.reduce((sum, c) => sum + (c.totalStudents || 0), 0)}
                </p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {courses.reduce((sum, c) => sum + (c.credits || 0), 0)}
                </p>
                <p className="text-sm text-muted-foreground">Total Credits</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search courses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Course Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <CardContent className="pt-6">
                <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredCourses.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <div className="text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No courses assigned</h3>
              <p className="text-muted-foreground">
                You don't have any courses assigned to you this semester.
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => (
            <Card key={course.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <Badge variant="outline" className="mb-2">{course.code}</Badge>
                    <CardTitle className="text-lg">{course.name}</CardTitle>
                  </div>
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {course.description || 'No description available'}
                </p>
                
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span>{course.program?.name || 'N/A'}</span>
                    <Badge variant="secondary" className="ml-auto">
                      Level {course.level?.level_number || 'N/A'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{course.totalStudents} students</span>
                    <Badge variant="outline" className="ml-auto">
                      {course.credits} credits
                    </Badge>
                  </div>
                  
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-2">Classes:</p>
                    <div className="flex flex-wrap gap-2">
                      {course.classes.length > 0 ? (
                        course.classes.map((cls: any) => (
                          <Badge key={cls.id} variant="secondary">
                            {cls.name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">No classes assigned</span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
