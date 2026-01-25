'use client';

import { useEffect, useState } from 'react';
import { useUser, useSupabase } from '@/lib/supabase/hooks';
import { syncUserToSupabase } from '@/app/actions/sync-user';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, MapPin, User } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const COLORS = {
  primary: 'bg-blue-100 border-blue-500 dark:bg-blue-950',
  secondary: 'bg-purple-100 border-purple-500 dark:bg-purple-950',
  accent: 'bg-amber-100 border-amber-500 dark:bg-amber-950',
  success: 'bg-green-100 border-green-500 dark:bg-green-950',
  warning: 'bg-orange-100 border-orange-500 dark:bg-orange-950',
};

export default function StudentTimetable() {
  const { user, loading: userLoading } = useUser();
  const supabase = useSupabase();
  const router = useRouter();
  const [studentData, setStudentData] = useState<any>(null);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState('current');

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (user) {
      syncUserToSupabase().then(() => {
        fetchTimetableData();
      });
    }
  }, [user]);

  const fetchTimetableData = async () => {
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
        // Fetch timetable entries
        const { data: entries } = await supabase
          .from('timetable_entries')
          .select(`
            *,
            course:courses(name, code, credits),
            teacher:teachers(user_id, users(full_name)),
            classroom:classrooms(name, building, code),
            time_slot:time_slots(id, start_time, end_time, name)
          `)
          .eq('program_level_id', student.program_level_id)
          .order('day_of_week');

        setTimetable(entries || []);

        // Fetch all time slots
        const { data: slots } = await supabase
          .from('time_slots')
          .select('*')
          .order('start_time');

        setTimeSlots(slots || []);
      }
    } catch (error) {
      console.error('Error fetching timetable:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTimetableEntry = (day: string, timeSlotId: string) => {
    return timetable.find(
      (entry) => entry.day_of_week === day && entry.time_slot_id === timeSlotId
    );
  };

  const getColorForCourse = (index: number) => {
    const colors = Object.values(COLORS);
    return colors[index % colors.length];
  };

  if (userLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-12 w-64 mb-8" />
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  if (!studentData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Complete Your Profile</CardTitle>
            <CardDescription>
              Please complete your student profile to view your timetable
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">My Timetable</h1>
        <p className="text-muted-foreground">
          {studentData.program?.name} - {studentData.program_level?.level_name}
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 mb-6">
        <Select value={selectedWeek} onValueChange={setSelectedWeek}>
          <SelectTrigger className="w-[200px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Week</SelectItem>
            <SelectItem value="next">Next Week</SelectItem>
          </SelectContent>
        </Select>

        <div className="ml-auto text-sm text-muted-foreground">
          <Calendar className="h-4 w-4 inline mr-2" />
          {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* Timetable Grid */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="p-3 text-left font-semibold min-w-[100px] sticky left-0 bg-muted/50">
                    Time
                  </th>
                  {DAYS.map((day) => (
                    <th key={day} className="p-3 text-center font-semibold min-w-[200px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {timeSlots.map((slot) => (
                  <tr key={slot.id} className="border-b hover:bg-muted/30 transition-colors">
                    <td className="p-3 border-r font-medium text-sm sticky left-0 bg-background">
                      <div className="flex flex-col">
                        <span>{slot.start_time?.slice(0, 5)}</span>
                        <span className="text-xs text-muted-foreground">
                          {slot.end_time?.slice(0, 5)}
                        </span>
                      </div>
                    </td>
                    {DAYS.map((day, dayIndex) => {
                      const entry = getTimetableEntry(day, slot.id);
                      return (
                        <td key={`${day}-${slot.id}`} className="p-2 border-r">
                          {entry ? (
                            <div className={`p-3 rounded-lg border-l-4 ${getColorForCourse(dayIndex)} h-full`}>
                              <div className="font-semibold text-sm mb-1">
                                {entry.course?.name}
                              </div>
                              <Badge variant="secondary" className="text-xs mb-2">
                                {entry.course?.code}
                              </Badge>
                              <div className="space-y-1 text-xs text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <User className="h-3 w-3" />
                                  <span className="truncate">
                                    {entry.teacher?.users?.full_name || 'TBA'}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  <span className="truncate">
                                    {entry.classroom?.name}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="h-full min-h-[80px] flex items-center justify-center text-muted-foreground/30">
                              -
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Legend */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="text-base">Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Class Duration</span>
            </div>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Instructor</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">Classroom</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
