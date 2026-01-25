'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, Users } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TeacherSchedulePage() {
  const { user } = useUser();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(true);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [selectedWeek, setSelectedWeek] = useState('current');

  useEffect(() => {
    if (user) {
      fetchSchedule();
    }
  }, [user]);

  const fetchSchedule = async () => {
    try {
      const { data: teacher } = await supabase
        .from('teachers')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (teacher) {
        const { data } = await supabase
          .from('timetable_entries')
          .select(`
            *,
            course:courses(name, code, credits),
            classroom:classrooms(name, building, capacity),
            time_slot:time_slots(start_time, end_time, name),
            program_level:program_levels(name, level_number, program:programs(name, code))
          `)
          .eq('teacher_id', teacher.id)
          .order('day_of_week')
          .order('time_slot(start_time)');

        setSchedule(data || []);
      }
    } catch (error) {
      console.error('Error fetching schedule:', error);
    } finally {
      setLoading(false);
    }
  };

  const getScheduleForDay = (day: string) => {
    return schedule.filter((entry) => entry.day_of_week === day);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-6 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary mb-2">My Teaching Schedule</h1>
          <p className="text-muted-foreground">
            View your weekly teaching timetable
          </p>
        </div>
        <Select value={selectedWeek} onValueChange={setSelectedWeek}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Select week" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="current">Current Week</SelectItem>
            <SelectItem value="next">Next Week</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Weekly Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {DAYS.map((day) => {
          const daySchedule = getScheduleForDay(day);
          const isToday = new Date().toLocaleString('en-US', { weekday: 'long' }) === day;

          return (
            <Card key={day} className={isToday ? 'ring-2 ring-primary' : ''}>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center justify-between">
                  {day}
                  {isToday && <Badge variant="default" className="text-xs">Today</Badge>}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {daySchedule.length === 0 ? (
                  <p className="text-xs text-muted-foreground text-center py-4">
                    No classes
                  </p>
                ) : (
                  daySchedule.map((entry) => (
                    <div
                      key={entry.id}
                      className="p-2 bg-primary/10 rounded-lg border-l-4 border-primary"
                    >
                      <p className="font-medium text-xs">{entry.course?.code}</p>
                      <p className="text-xs text-muted-foreground truncate">
                        {entry.course?.name}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {entry.time_slot?.start_time?.slice(0, 5)} - {entry.time_slot?.end_time?.slice(0, 5)}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {entry.classroom?.name}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        {entry.program_level?.program?.code} L{entry.program_level?.level_number}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Weekly Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">{schedule.length}</p>
              <p className="text-sm text-muted-foreground">Total Classes</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">{schedule.length * 2}</p>
              <p className="text-sm text-muted-foreground">Teaching Hours</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">
                {new Set(schedule.map(s => s.course?.id)).size}
              </p>
              <p className="text-sm text-muted-foreground">Different Courses</p>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <p className="text-2xl font-bold">
                {new Set(schedule.map(s => s.classroom?.id)).size}
              </p>
              <p className="text-sm text-muted-foreground">Different Rooms</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
