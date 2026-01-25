'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Save, RefreshCw } from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIME_SLOTS = [
  { id: 1, label: '08:00 - 10:00', start: '08:00', end: '10:00' },
  { id: 2, label: '10:00 - 12:00', start: '10:00', end: '12:00' },
  { id: 3, label: '12:00 - 14:00', start: '12:00', end: '14:00' },
  { id: 4, label: '14:00 - 16:00', start: '14:00', end: '16:00' },
  { id: 5, label: '16:00 - 18:00', start: '16:00', end: '18:00' },
];

interface DesiderataSlot {
  day: string;
  slotId: number;
  preference: 'preferred' | 'available' | 'unavailable';
}

export default function DesiderataPage() {
  const { user } = useUser();
  const supabase = useSupabase();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [teacherId, setTeacherId] = useState<string | null>(null);
  const [selections, setSelections] = useState<Map<string, 'preferred' | 'available' | 'unavailable'>>(new Map());

  useEffect(() => {
    if (user) {
      fetchTeacherAndPreferences();
    }
  }, [user]);

  const fetchTeacherAndPreferences = async () => {
    try {
      // Get teacher ID
      const { data: teacher } = await supabase
        .from('teachers')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (teacher) {
        setTeacherId(teacher.id);

        // Fetch existing preferences
        const { data: prefs } = await supabase
          .from('desiderata')
          .select('*')
          .eq('teacher_id', teacher.id);

        if (prefs) {
          const newSelections = new Map<string, 'preferred' | 'available' | 'unavailable'>();
          prefs.forEach((pref: any) => {
            const key = `${pref.day_of_week}-${pref.time_slot_id}`;
            newSelections.set(key, pref.preference);
          });
          setSelections(newSelections);
        }
      }
    } catch (error) {
      console.error('Error fetching preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSlot = (day: string, slotId: number) => {
    const key = `${day}-${slotId}`;
    const current = selections.get(key);
    
    const newSelections = new Map(selections);
    
    if (!current || current === 'unavailable') {
      newSelections.set(key, 'available');
    } else if (current === 'available') {
      newSelections.set(key, 'preferred');
    } else {
      newSelections.set(key, 'unavailable');
    }
    
    setSelections(newSelections);
  };

  const getSlotStyle = (day: string, slotId: number) => {
    const key = `${day}-${slotId}`;
    const pref = selections.get(key);
    
    switch (pref) {
      case 'preferred':
        return 'bg-green-500 hover:bg-green-600 text-white';
      case 'available':
        return 'bg-blue-500 hover:bg-blue-600 text-white';
      default:
        return 'bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-300';
    }
  };

  const getSlotLabel = (day: string, slotId: number) => {
    const key = `${day}-${slotId}`;
    const pref = selections.get(key);
    
    switch (pref) {
      case 'preferred':
        return 'Preferred';
      case 'available':
        return 'Available';
      default:
        return 'Click to select';
    }
  };

  const savePreferences = async () => {
    if (!teacherId) {
      toast.error('Teacher profile not found');
      return;
    }

    setSaving(true);
    try {
      // Delete existing preferences
      await supabase
        .from('desiderata')
        .delete()
        .eq('teacher_id', teacherId);

      // Insert new preferences
      const prefs: any[] = [];
      selections.forEach((preference, key) => {
        const [day, slotId] = key.split('-');
        if (preference !== 'unavailable') {
          prefs.push({
            teacher_id: teacherId,
            day_of_week: day,
            time_slot_id: parseInt(slotId),
            preference,
          });
        }
      });

      if (prefs.length > 0) {
        const { error } = await supabase
          .from('desiderata')
          .insert(prefs);

        if (error) throw error;
      }

      toast.success('Preferences saved successfully!');
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  const resetPreferences = () => {
    setSelections(new Map());
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-96 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">Time Preferences (Désidératas)</h1>
        <p className="text-muted-foreground">
          Click on time slots to set your availability. Click multiple times to cycle through preferences.
        </p>
      </div>

      {/* Legend */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm">Preferred</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <span className="text-sm">Not Selected</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Weekly Schedule</CardTitle>
          <CardDescription>
            Select your preferred teaching times for the week
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-2 border bg-muted text-left">Time</th>
                  {DAYS.map((day) => (
                    <th key={day} className="p-2 border bg-muted text-center min-w-[120px]">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TIME_SLOTS.map((slot) => (
                  <tr key={slot.id}>
                    <td className="p-2 border font-medium text-sm">{slot.label}</td>
                    {DAYS.map((day) => (
                      <td key={`${day}-${slot.id}`} className="p-1 border">
                        <button
                          onClick={() => toggleSlot(day, slot.id)}
                          className={`w-full h-16 rounded transition-colors ${getSlotStyle(day, slot.id)}`}
                        >
                          <span className="text-xs font-medium">
                            {getSlotLabel(day, slot.id)}
                          </span>
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button onClick={savePreferences} disabled={saving}>
          <Save className="mr-2 h-4 w-4" />
          {saving ? 'Saving...' : 'Save Preferences'}
        </Button>
        <Button variant="outline" onClick={resetPreferences}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Reset
        </Button>
      </div>
    </div>
  );
}
