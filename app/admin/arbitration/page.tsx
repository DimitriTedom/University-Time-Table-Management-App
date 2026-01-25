'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { AlertTriangle, CheckCircle, Clock, Users, MapPin, BookOpen } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = [
  { id: 1, label: '08:00 - 10:00', start: '08:00', end: '10:00' },
  { id: 2, label: '10:00 - 12:00', start: '10:00', end: '12:00' },
  { id: 3, label: '12:00 - 14:00', start: '12:00', end: '14:00' },
  { id: 4, label: '14:00 - 16:00', start: '14:00', end: '16:00' },
  { id: 5, label: '16:00 - 18:00', start: '16:00', end: '18:00' },
];

interface Conflict {
  id: string;
  type: 'room' | 'teacher';
  day: string;
  timeSlot: string;
  entries: any[];
  description: string;
}

export default function ArbitrationPage() {
  const supabase = useSupabase();
  const [loading, setLoading] = useState(true);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [timetableEntries, setTimetableEntries] = useState<any[]>([]);
  const [teacherPreferences, setTeacherPreferences] = useState<any[]>([]);
  const [selectedProgram, setSelectedProgram] = useState('');
  const [programs, setPrograms] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedProgram) {
      fetchTimetableEntries();
    }
  }, [selectedProgram]);

  const fetchInitialData = async () => {
    try {
      const [programsRes, roomsRes, teachersRes, prefsRes] = await Promise.all([
        supabase.from('programs').select('*').order('name'),
        supabase.from('classrooms').select('*').order('name'),
        supabase.from('teachers').select('*, user:users(full_name)').order('id'),
        supabase.from('desiderata').select('*, teacher:teachers(id, user:users(full_name))'),
      ]);

      setPrograms(programsRes.data || []);
      setRooms(roomsRes.data || []);
      setTeachers(teachersRes.data || []);
      setTeacherPreferences(prefsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimetableEntries = async () => {
    try {
      // Fetch timetable entries
      const { data } = await supabase
        .from('timetable_entries')
        .select(`
          *,
          course:courses(name, code),
          classroom:classrooms(name, capacity),
          teacher:teachers(id, user:users(full_name)),
          time_slot:time_slots(start_time, end_time),
          program_level:program_levels(name, level_number, program_id),
          room:rooms(name, capacity),
          class:classes(name)
        `)
        .order('day_of_week');

      setTimetableEntries(data || []);
      
      // Use the database conflict detection function
      await detectConflictsFromDB();
    } catch (error) {
      console.error('Error fetching timetable:', error);
    }
  };

  const detectConflictsFromDB = async () => {
    try {
      // Call the API route that uses the database function
      const response = await fetch('/api/timetable/conflicts');
      const { conflicts: dbConflicts } = await response.json();
      
      // Transform conflicts to match UI format
      const formattedConflicts: Conflict[] = (dbConflicts || []).map((c: any) => ({
        id: c.conflict_id,
        type: c.conflict_type as 'room' | 'teacher',
        day: '', // Will be filled from entries
        timeSlot: '',
        entries: [{ id: c.entry1_id }, { id: c.entry2_id }],
        description: c.details,
      }));

      setConflicts(formattedConflicts);
    } catch (error) {
      console.error('Error detecting conflicts:', error);
      // Fallback to client-side detection
      detectConflicts(timetableEntries);
    }
  };

  const detectConflicts = (entries: any[]) => {
    const newConflicts: Conflict[] = [];
    
    // Group entries by day and time slot
    const grouped = new Map<string, any[]>();
    entries.forEach((entry) => {
      const key = `${entry.day_of_week}-${entry.time_slot?.start_time}`;
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      grouped.get(key)?.push(entry);
    });

    // Check for conflicts
    grouped.forEach((group, key) => {
      const [day, time] = key.split('-');
      
      // Room conflicts
      const roomGroups = new Map<string, any[]>();
      group.forEach((entry) => {
        const roomId = entry.classroom?.id;
        if (roomId) {
          if (!roomGroups.has(roomId)) {
            roomGroups.set(roomId, []);
          }
          roomGroups.get(roomId)?.push(entry);
        }
      });

      roomGroups.forEach((roomEntries, roomId) => {
        if (roomEntries.length > 1) {
          newConflicts.push({
            id: `room-${key}-${roomId}`,
            type: 'room',
            day,
            timeSlot: time,
            entries: roomEntries,
            description: `Room ${roomEntries[0].classroom?.name} is double-booked`,
          });
        }
      });

      // Teacher conflicts
      const teacherGroups = new Map<string, any[]>();
      group.forEach((entry) => {
        const teacherId = entry.teacher?.id;
        if (teacherId) {
          if (!teacherGroups.has(teacherId)) {
            teacherGroups.set(teacherId, []);
          }
          teacherGroups.get(teacherId)?.push(entry);
        }
      });

      teacherGroups.forEach((teacherEntries, teacherId) => {
        if (teacherEntries.length > 1) {
          newConflicts.push({
            id: `teacher-${key}-${teacherId}`,
            type: 'teacher',
            day,
            timeSlot: time,
            entries: teacherEntries,
            description: `${teacherEntries[0].teacher?.user?.full_name || 'Teacher'} has multiple classes`,
          });
        }
      });
    });

    setConflicts(newConflicts);
  };

  const resolveConflict = async (conflict: Conflict, entryToMove: any, newRoom?: string, newTimeSlot?: number) => {
    try {
      const updates: any = {};
      if (newRoom) updates.classroom_id = newRoom;
      if (newTimeSlot) updates.time_slot_id = newTimeSlot;

      const { error } = await supabase
        .from('timetable_entries')
        .update(updates)
        .eq('id', entryToMove.id);

      if (error) throw error;

      toast.success('Conflict resolved successfully');
      fetchTimetableEntries();
    } catch (error: any) {
      console.error('Error resolving conflict:', error);
      toast.error(error.message || 'Failed to resolve conflict');
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Arbitration & Conflict Management</h1>
        <p className="text-muted-foreground">
          Resolve scheduling conflicts and manage teacher preferences
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-500" />
              Active Conflicts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{conflicts.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              Teacher Preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teacherPreferences.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-green-500" />
              Available Rooms
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rooms.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-purple-500" />
              Teachers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teachers.length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Conflicts List */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            Scheduling Conflicts
          </CardTitle>
          <CardDescription>
            Review and resolve scheduling conflicts
          </CardDescription>
        </CardHeader>
        <CardContent>
          {conflicts.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <p className="text-lg font-medium">No conflicts detected!</p>
              <p className="text-muted-foreground">All timetable entries are properly scheduled.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {conflicts.map((conflict) => (
                <Card key={conflict.id} className="border-red-200 bg-red-50 dark:bg-red-950">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={conflict.type === 'room' ? 'destructive' : 'secondary'}>
                        {conflict.type === 'room' ? 'Room Conflict' : 'Teacher Conflict'}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {conflict.day} at {conflict.timeSlot}
                      </span>
                    </div>
                    <CardTitle className="text-base">{conflict.description}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {conflict.entries.map((entry, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 bg-background rounded">
                          <div>
                            <p className="font-medium">{entry.course?.code} - {entry.course?.name}</p>
                            <p className="text-sm text-muted-foreground">
                              Room: {entry.classroom?.name} | Teacher: {entry.teacher?.user?.full_name || 'TBA'}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Select onValueChange={(value) => resolveConflict(conflict, entry, value)}>
                              <SelectTrigger className="w-32">
                                <SelectValue placeholder="Move to room" />
                              </SelectTrigger>
                              <SelectContent>
                                {rooms.map((room) => (
                                  <SelectItem key={room.id} value={room.id}>
                                    {room.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Teacher Preferences Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-500" />
            Teacher Preferences (Désidératas)
          </CardTitle>
          <CardDescription>
            View submitted time preferences from teachers
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 border bg-muted text-left">Teacher</th>
                  {DAYS.map((day) => (
                    <th key={day} className="p-2 border bg-muted text-center text-sm">
                      {day.slice(0, 3)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {teachers.map((teacher) => {
                  const prefs = teacherPreferences.filter((p) => p.teacher_id === teacher.id);
                  return (
                    <tr key={teacher.id}>
                      <td className="p-2 border font-medium text-sm">
                        {teacher.user?.full_name || 'Unknown'}
                      </td>
                      {DAYS.map((day) => {
                        const dayPrefs = prefs.filter((p) => p.day_of_week === day);
                        return (
                          <td key={day} className="p-2 border text-center">
                            {dayPrefs.length > 0 ? (
                              <div className="flex flex-wrap gap-1 justify-center">
                                {dayPrefs.map((pref, idx) => (
                                  <Badge
                                    key={idx}
                                    variant={pref.preference === 'preferred' ? 'default' : 'outline'}
                                    className="text-xs"
                                  >
                                    {pref.time_slot_id}
                                  </Badge>
                                ))}
                              </div>
                            ) : (
                              <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
