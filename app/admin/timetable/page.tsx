'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, Pencil, Trash2, Search, Calendar, Clock, MapPin, User } from 'lucide-react';
import { toast } from 'sonner';

const TIME_SLOTS = [
  { id: '1', label: '07:00 - 10:00', start: '07:00', end: '10:00' },
  { id: '2', label: '10:00 - 13:00', start: '10:00', end: '13:00' },
  { id: '3', label: '13:00 - 16:00', start: '13:00', end: '16:00' },
  { id: '4', label: '16:00 - 19:00', start: '16:00', end: '19:00' },
  { id: '5', label: '19:00 - 22:00', start: '19:00', end: '22:00' },
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function TimetablePage() {
  const supabase = useSupabase();
  const [entries, setEntries] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDay, setFilterDay] = useState<string>('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<any>(null);
  const [formData, setFormData] = useState({
    course_id: '',
    teacher_id: '',
    room_id: '',
    class_id: '',
    day_of_week: '',
    time_slot: '',
    course_type: 'CM'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [entriesRes, coursesRes, teachersRes, roomsRes, classesRes] = await Promise.all([
        supabase.from('timetable_entries').select(`
          *,
          course:courses(id, code, name),
          teacher:teachers(id, user:users(full_name)),
          room:rooms(id, name, building, capacity),
          class:classes(id, name)
        `).order('day_of_week').order('start_time'),
        supabase.from('courses').select('*').order('name'),
        supabase.from('teachers').select('*, user:users(full_name)').order('id'),
        supabase.from('rooms').select('*').order('name'),
        supabase.from('classes').select('*').order('name'),
      ]);

      if (entriesRes.error) throw entriesRes.error;
      setEntries(entriesRes.data || []);
      setCourses(coursesRes.data || []);
      setTeachers(teachersRes.data || []);
      setRooms(roomsRes.data || []);
      setClasses(classesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to load timetable data');
    } finally {
      setLoading(false);
    }
  };

  const checkConflicts = async () => {
    const timeSlot = TIME_SLOTS.find(t => t.id === formData.time_slot);
    if (!timeSlot) return { hasConflict: false };

    // Check room conflict
    const { data: roomConflict } = await supabase
      .from('timetable_entries')
      .select('id')
      .eq('room_id', formData.room_id)
      .eq('day_of_week', parseInt(formData.day_of_week))
      .eq('start_time', timeSlot.start)
      .neq('id', editingEntry?.id || '');

    if (roomConflict && roomConflict.length > 0) {
      return { hasConflict: true, type: 'room', message: 'Room is already booked for this time slot' };
    }

    // Check teacher conflict
    const { data: teacherConflict } = await supabase
      .from('timetable_entries')
      .select('id')
      .eq('teacher_id', formData.teacher_id)
      .eq('day_of_week', parseInt(formData.day_of_week))
      .eq('start_time', timeSlot.start)
      .neq('id', editingEntry?.id || '');

    if (teacherConflict && teacherConflict.length > 0) {
      return { hasConflict: true, type: 'teacher', message: 'Teacher is already assigned for this time slot' };
    }

    // Check class conflict
    const { data: classConflict } = await supabase
      .from('timetable_entries')
      .select('id')
      .eq('class_id', formData.class_id)
      .eq('day_of_week', parseInt(formData.day_of_week))
      .eq('start_time', timeSlot.start)
      .neq('id', editingEntry?.id || '');

    if (classConflict && classConflict.length > 0) {
      return { hasConflict: true, type: 'class', message: 'Class already has a session at this time' };
    }

    return { hasConflict: false };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check for conflicts
    const conflict = await checkConflicts();
    if (conflict.hasConflict) {
      toast.error(conflict.message);
      return;
    }

    const timeSlot = TIME_SLOTS.find(t => t.id === formData.time_slot);
    if (!timeSlot) {
      toast.error('Invalid time slot');
      return;
    }

    try {
      const payload = {
        course_id: formData.course_id,
        teacher_id: formData.teacher_id,
        room_id: formData.room_id,
        class_id: formData.class_id,
        day_of_week: parseInt(formData.day_of_week),
        start_time: timeSlot.start,
        end_time: timeSlot.end,
        course_type: formData.course_type
      };

      if (editingEntry) {
        const { error } = await supabase
          .from('timetable_entries')
          .update(payload)
          .eq('id', editingEntry.id);
        if (error) throw error;
        toast.success('Timetable entry updated successfully');
      } else {
        const { error } = await supabase
          .from('timetable_entries')
          .insert([payload]);
        if (error) throw error;
        toast.success('Timetable entry created successfully');
      }
      setIsDialogOpen(false);
      setEditingEntry(null);
      resetForm();
      fetchData();
    } catch (error: any) {
      console.error('Error saving entry:', error);
      toast.error(error.message || 'Failed to save entry');
    }
  };

  const resetForm = () => {
    setFormData({
      course_id: '',
      teacher_id: '',
      room_id: '',
      class_id: '',
      day_of_week: '',
      time_slot: '',
      course_type: 'CM'
    });
  };

  const handleEdit = (entry: any) => {
    const timeSlot = TIME_SLOTS.find(t => t.start === entry.start_time);
    setEditingEntry(entry);
    setFormData({
      course_id: entry.course_id,
      teacher_id: entry.teacher_id,
      room_id: entry.room_id,
      class_id: entry.class_id || '',
      day_of_week: entry.day_of_week?.toString() || '',
      time_slot: timeSlot?.id || '',
      course_type: entry.course_type || 'CM'
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this entry?')) return;
    try {
      const { error } = await supabase.from('timetable_entries').delete().eq('id', id);
      if (error) throw error;
      toast.success('Entry deleted successfully');
      fetchData();
    } catch (error: any) {
      console.error('Error deleting entry:', error);
      toast.error(error.message || 'Failed to delete entry');
    }
  };

  const filteredEntries = entries.filter((entry) => {
    const matchesSearch = 
      entry.course?.name?.toLowerCase().includes(search.toLowerCase()) ||
      entry.teacher?.user?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      entry.room?.name?.toLowerCase().includes(search.toLowerCase());
    const matchesDay = filterDay === 'all' || entry.day_of_week?.toString() === filterDay;
    return matchesSearch && matchesDay;
  });

  const getCourseTypeBadge = (type: string) => {
    switch (type) {
      case 'CM': return <Badge className="bg-blue-500">CM</Badge>;
      case 'TD': return <Badge className="bg-green-500">TD</Badge>;
      case 'TP': return <Badge className="bg-purple-500">TP</Badge>;
      default: return <Badge>{type}</Badge>;
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Timetable Management</h1>
          <p className="text-muted-foreground">Create and manage schedule entries</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingEntry(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Add Entry</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingEntry ? 'Edit Entry' : 'Create Timetable Entry'}</DialogTitle>
              <DialogDescription>
                Add a new class session to the timetable
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Course (UE)</Label>
                    <Select
                      value={formData.course_id}
                      onValueChange={(value) => setFormData({ ...formData, course_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select course" />
                      </SelectTrigger>
                      <SelectContent>
                        {courses.map((course) => (
                          <SelectItem key={course.id} value={course.id}>
                            {course.code} - {course.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Course Type</Label>
                    <Select
                      value={formData.course_type}
                      onValueChange={(value) => setFormData({ ...formData, course_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CM">CM (Lecture)</SelectItem>
                        <SelectItem value="TD">TD (Tutorial)</SelectItem>
                        <SelectItem value="TP">TP (Practical)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Teacher</Label>
                    <Select
                      value={formData.teacher_id}
                      onValueChange={(value) => setFormData({ ...formData, teacher_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select teacher" />
                      </SelectTrigger>
                      <SelectContent>
                        {teachers.map((teacher) => (
                          <SelectItem key={teacher.id} value={teacher.id}>
                            {teacher.user?.full_name || 'Unknown'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Room</Label>
                    <Select
                      value={formData.room_id}
                      onValueChange={(value) => setFormData({ ...formData, room_id: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select room" />
                      </SelectTrigger>
                      <SelectContent>
                        {rooms.map((room) => (
                          <SelectItem key={room.id} value={room.id}>
                            {room.name} ({room.building}) - {room.capacity} seats
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Class</Label>
                  <Select
                    value={formData.class_id}
                    onValueChange={(value) => setFormData({ ...formData, class_id: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classes.map((cls) => (
                        <SelectItem key={cls.id} value={cls.id}>
                          {cls.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Day</Label>
                    <Select
                      value={formData.day_of_week}
                      onValueChange={(value) => setFormData({ ...formData, day_of_week: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select day" />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((day, index) => (
                          <SelectItem key={index} value={(index + 1).toString()}>
                            {day}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Time Slot</Label>
                    <Select
                      value={formData.time_slot}
                      onValueChange={(value) => setFormData({ ...formData, time_slot: value })}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_SLOTS.map((slot) => (
                          <SelectItem key={slot.id} value={slot.id}>
                            {slot.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button type="submit">{editingEntry ? 'Update' : 'Create'}</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{entries.length}</p>
                <p className="text-sm text-muted-foreground">Total Entries</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Clock className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{entries.length * 3}</p>
                <p className="text-sm text-muted-foreground">Hours Scheduled</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <MapPin className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{new Set(entries.map(e => e.room_id)).size}</p>
                <p className="text-sm text-muted-foreground">Rooms Used</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <User className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{new Set(entries.map(e => e.teacher_id)).size}</p>
                <p className="text-sm text-muted-foreground">Teachers Assigned</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-4">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search entries..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterDay} onValueChange={setFilterDay}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by day" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Days</SelectItem>
                {DAYS.map((day, index) => (
                  <SelectItem key={index} value={(index + 1).toString()}>
                    {day}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Course</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Teacher</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Day</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">
                      No timetable entries found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEntries.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="font-medium">
                        <div>
                          <p className="font-semibold">{entry.course?.code}</p>
                          <p className="text-sm text-muted-foreground">{entry.course?.name}</p>
                        </div>
                      </TableCell>
                      <TableCell>{getCourseTypeBadge(entry.course_type)}</TableCell>
                      <TableCell>{entry.teacher?.user?.full_name || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          {entry.room?.name} ({entry.room?.building})
                        </div>
                      </TableCell>
                      <TableCell>{entry.class?.name || '-'}</TableCell>
                      <TableCell>{DAYS[entry.day_of_week - 1] || '-'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          {entry.start_time} - {entry.end_time}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(entry)}>
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
