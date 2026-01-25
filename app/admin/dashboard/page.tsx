'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Building2, 
  GraduationCap, 
  Users, 
  BookOpen, 
  Home, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp
} from 'lucide-react';
import Link from 'next/link';

export default function AdminDashboard() {
  const supabase = useSupabase();
  const [stats, setStats] = useState({
    departments: 0,
    programs: 0,
    students: 0,
    teachers: 0,
    courses: 0,
    rooms: 0,
    timetableEntries: 0,
    conflicts: 0,
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
  }, []);

  const fetchStats = async () => {
    try {
      const [
        { count: departments },
        { count: programs },
        { count: students },
        { count: teachers },
        { count: courses },
        { count: rooms },
        { count: timetableEntries },
      ] = await Promise.all([
        supabase.from('departments').select('*', { count: 'exact', head: true }),
        supabase.from('programs').select('*', { count: 'exact', head: true }),
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('teachers').select('*', { count: 'exact', head: true }),
        supabase.from('courses').select('*', { count: 'exact', head: true }),
        supabase.from('classrooms').select('*', { count: 'exact', head: true }),
        supabase.from('timetable_entries').select('*', { count: 'exact', head: true }),
      ]);

      setStats({
        departments: departments || 0,
        programs: programs || 0,
        students: students || 0,
        teachers: teachers || 0,
        courses: courses || 0,
        rooms: rooms || 0,
        timetableEntries: timetableEntries || 0,
        conflicts: 0, // TODO: Calculate actual conflicts
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentActivity = async () => {
    // This would typically fetch from an audit log table
    setRecentActivity([
      { id: 1, action: 'Timetable updated', user: 'Admin', time: '5 minutes ago' },
      { id: 2, action: 'New course added', user: 'Admin', time: '1 hour ago' },
      { id: 3, action: 'Teacher preferences submitted', user: 'Dr. Smith', time: '2 hours ago' },
    ]);
  };

  const statCards = [
    { name: 'Departments', value: stats.departments, icon: Building2, href: '/admin/departments', color: 'text-blue-500' },
    { name: 'Programs', value: stats.programs, icon: GraduationCap, href: '/admin/programs', color: 'text-green-500' },
    { name: 'Students', value: stats.students, icon: Users, href: '/admin/students', color: 'text-purple-500' },
    { name: 'Teachers', value: stats.teachers, icon: Users, href: '/admin/teachers', color: 'text-orange-500' },
    { name: 'Courses', value: stats.courses, icon: BookOpen, href: '/admin/courses', color: 'text-pink-500' },
    { name: 'Rooms', value: stats.rooms, icon: Home, href: '/admin/rooms', color: 'text-cyan-500' },
    { name: 'Timetable Entries', value: stats.timetableEntries, icon: Calendar, href: '/admin/timetable', color: 'text-yellow-500' },
    { name: 'Conflicts', value: stats.conflicts, icon: AlertTriangle, href: '/admin/arbitration', color: 'text-red-500' },
  ];

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of the university timetable management system
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map((stat) => (
          <Link key={stat.name} href={stat.href}>
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/admin/timetable/new">
                <Calendar className="mr-2 h-4 w-4" />
                Create Timetable Entry
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/admin/courses/new">
                <BookOpen className="mr-2 h-4 w-4" />
                Add New Course
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/admin/arbitration">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Resolve Conflicts
              </Link>
            </Button>
            <Button asChild className="w-full justify-start" variant="outline">
              <Link href="/admin/teachers">
                <Users className="mr-2 h-4 w-4" />
                Manage Teachers
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest changes in the system</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-center gap-4">
                  <div className="w-2 h-2 bg-primary rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">
                      by {activity.user} • {activity.time}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="link" className="mt-4 p-0" asChild>
              <Link href="/admin/history">View all activity →</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Semester Progress */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Semester Progress</CardTitle>
          <CardDescription>Academic Year 2025-2026, Semester 1</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className="font-medium">Complete</span>
              </div>
              <p className="text-2xl font-bold text-green-600">3</p>
              <p className="text-sm text-muted-foreground">class timetables finalized</p>
            </div>
            <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                <span className="font-medium">In Progress</span>
              </div>
              <p className="text-2xl font-bold text-yellow-600">5</p>
              <p className="text-sm text-muted-foreground">timetables being created</p>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-950 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className="font-medium">Conflicts</span>
              </div>
              <p className="text-2xl font-bold text-red-600">{stats.conflicts}</p>
              <p className="text-sm text-muted-foreground">scheduling conflicts to resolve</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
