'use client';

import { useState, useEffect } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, User, BookOpen, GraduationCap } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function PublicTimetablePage() {
  const supabase = useSupabase();
  const [programs, setPrograms] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [timeSlots, setTimeSlots] = useState<any[]>([]);
  const [timetable, setTimetable] = useState<any[]>([]);
  const [selectedProgram, setSelectedProgram] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [loadingTimetable, setLoadingTimetable] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedProgram && selectedLevel) {
      fetchTimetable();
    }
  }, [selectedProgram, selectedLevel]);

  const fetchInitialData = async () => {
    try {
      // Fetch programs
      const { data: programsData } = await supabase
        .from('programs')
        .select('*')
        .order('name');
      setPrograms(programsData || []);

      // Fetch program levels
      const { data: levelsData } = await supabase
        .from('program_levels')
        .select('*')
        .order('level_code');
      setLevels(levelsData || []);

      // Fetch time slots
      const { data: slotsData } = await supabase
        .from('time_slots')
        .select('*')
        .order('start_time');
      setTimeSlots(slotsData || []);
    } catch (error) {
      console.error('Error fetching initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTimetable = async () => {
    setLoadingTimetable(true);
    try {
      const { data } = await supabase
        .from('timetable_entries')
        .select(`
          *,
          course:courses(name, code, credits),
          teacher:teachers(user_id, users(full_name)),
          classroom:classrooms(name, building, code),
          time_slot:time_slots(id, start_time, end_time, name)
        `)
        .eq('program_level_id', selectedLevel)
        .order('day_of_week');

      setTimetable(data || []);
    } catch (error) {
      console.error('Error fetching timetable:', error);
    } finally {
      setLoadingTimetable(false);
    }
  };

  const getTimetableEntry = (day: string, timeSlotId: string) => {
    return timetable.find(
      (entry) => entry.day_of_week === day && entry.time_slot_id === timeSlotId
    );
  };

  const getColorForDay = (dayIndex: number) => {
    const colors = [
      'bg-blue-100 border-blue-500 dark:bg-blue-950',
      'bg-purple-100 border-purple-500 dark:bg-purple-950',
      'bg-amber-100 border-amber-500 dark:bg-amber-950',
      'bg-green-100 border-green-500 dark:bg-green-950',
      'bg-orange-100 border-orange-500 dark:bg-orange-950',
      'bg-pink-100 border-pink-500 dark:bg-pink-950',
    ];
    return colors[dayIndex % colors.length];
  };

  const selectedProgramData = programs.find(p => p.id === selectedProgram);
  const selectedLevelData = levels.find(l => l.id === selectedLevel);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Skeleton className="h-12 w-96 mb-8" />
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <Skeleton className="h-12" />
          <Skeleton className="h-12" />
        </div>
        <Skeleton className="h-[600px]" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary mb-3">
          University Timetable Explorer
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Browse class schedules by program and level. Select your program and level to view the weekly timetable.
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5" />
            Select Program & Level
          </CardTitle>
          <CardDescription>
            Choose your program and academic level to view the timetable
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">Program</label>
              <Select value={selectedProgram} onValueChange={setSelectedProgram}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a program" />
                </SelectTrigger>
                <SelectContent>
                  {programs.map((program) => (
                    <SelectItem key={program.id} value={program.id}>
                      {program.name} ({program.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Level</label>
              <Select 
                value={selectedLevel} 
                onValueChange={setSelectedLevel}
                disabled={!selectedProgram}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a level" />
                </SelectTrigger>
                <SelectContent>
                  {levels.map((level) => (
                    <SelectItem key={level.id} value={level.id}>
                      {level.level_name} ({level.level_code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {selectedProgramData && selectedLevelData && (
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">Selected:</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant="default" className="text-sm">
                  {selectedProgramData.name}
                </Badge>
                <Badge variant="secondary" className="text-sm">
                  {selectedLevelData.level_name}
                </Badge>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Timetable Display */}
      {!selectedProgram || !selectedLevel ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Calendar className="h-16 w-16 text-muted-foreground/50 mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Program Selected</h3>
            <p className="text-muted-foreground text-center max-w-md mb-6">
              Please select a program and level above to view the weekly timetable.
            </p>
            <div className="flex gap-3">
              <Button asChild>
                <Link href="/sign-up">Create Account</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : loadingTimetable ? (
        <Skeleton className="h-[600px]" />
      ) : (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Weekly Timetable</CardTitle>
                <CardDescription>
                  {selectedProgramData?.name} - {selectedLevelData?.level_name}
                </CardDescription>
              </div>
              <div className="text-sm text-muted-foreground">
                <Calendar className="h-4 w-4 inline mr-2" />
                {new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {timetable.length === 0 ? (
              <div className="text-center py-16 px-4">
                <BookOpen className="h-16 w-16 text-muted-foreground/50 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Timetable Available</h3>
                <p className="text-muted-foreground">
                  The timetable for this program level hasn't been published yet.
                </p>
              </div>
            ) : (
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
                                <div className={`p-3 rounded-lg border-l-4 ${getColorForDay(dayIndex)} h-full`}>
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
            )}
          </CardContent>
        </Card>
      )}

      {/* Call to Action */}
      {selectedProgram && selectedLevel && timetable.length > 0 && (
        <Card className="mt-6 bg-primary/5 border-primary/20">
          <CardContent className="flex flex-col md:flex-row items-center justify-between gap-4 py-6">
            <div>
              <h3 className="font-semibold text-lg mb-1">Want to save your timetable?</h3>
              <p className="text-sm text-muted-foreground">
                Create an account to access personalized features and notifications
              </p>
            </div>
            <div className="flex gap-3">
              <Button asChild>
                <Link href="/sign-up">Create Account</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/sign-in">Sign In</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      {timetable.length > 0 && (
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
                <span className="text-sm">Classroom Location</span>
              </div>
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Course Code</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
