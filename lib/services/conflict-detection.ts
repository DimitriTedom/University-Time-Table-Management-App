import { SupabaseClient } from '@supabase/supabase-js';

export interface Conflict {
  id?: string;
  conflict_type: 'room' | 'teacher' | 'class';
  entry1_id: string;
  entry2_id: string;
  details: string;
  status?: 'pending' | 'resolved' | 'ignored';
}

export class ConflictDetectionService {
  constructor(private supabase: SupabaseClient) {}

  async detectAll(): Promise<Conflict[]> {
    try {
      const { data, error } = await this.supabase.rpc('detect_timetable_conflicts');
      
      if (error) throw error;
      
      return data || [];
    } catch (error) {
      console.error('Error detecting conflicts:', error);
      return [];
    }
  }

  async detectRoomConflicts(): Promise<Conflict[]> {
    try {
      const { data, error } = await this.supabase
        .from('timetable_entries')
        .select('id, room_id, day_of_week, start_time, end_time, room:rooms(name)')
        .not('room_id', 'is', null)
        .order('day_of_week')
        .order('start_time');

      if (error) throw error;

      const conflicts: Conflict[] = [];
      const entries = data || [];

      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          if (
            entries[i].room_id === entries[j].room_id &&
            entries[i].day_of_week === entries[j].day_of_week &&
            entries[i].start_time === entries[j].start_time
          ) {
            conflicts.push({
              conflict_type: 'room',
              entry1_id: entries[i].id,
              entry2_id: entries[j].id,
              details: `Room ${(entries[i].room as any).name} is double-booked`,
            });
          }
        }
      }

      return conflicts;
    } catch (error) {
      console.error('Error detecting room conflicts:', error);
      return [];
    }
  }

  async detectTeacherConflicts(): Promise<Conflict[]> {
    try {
      const { data, error } = await this.supabase
        .from('timetable_entries')
        .select('id, teacher_id, day_of_week, start_time, end_time, teacher:teachers(user:users(full_name))')
        .not('teacher_id', 'is', null)
        .order('day_of_week')
        .order('start_time');

      if (error) throw error;

      const conflicts: Conflict[] = [];
      const entries = data || [];

      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          if (
            entries[i].teacher_id === entries[j].teacher_id &&
            entries[i].day_of_week === entries[j].day_of_week &&
            entries[i].start_time === entries[j].start_time
          ) {
            conflicts.push({
              conflict_type: 'teacher',
              entry1_id: entries[i].id,
              entry2_id: entries[j].id,
              details: 'Teacher has overlapping classes',
            });
          }
        }
      }

      return conflicts;
    } catch (error) {
      console.error('Error detecting teacher conflicts:', error);
      return [];
    }
  }

  async detectClassConflicts(): Promise<Conflict[]> {
    try {
      const { data, error } = await this.supabase
        .from('timetable_entries')
        .select('id, class_id, day_of_week, start_time, end_time, class:classes(name)')
        .not('class_id', 'is', null)
        .order('day_of_week')
        .order('start_time');

      if (error) throw error;

      const conflicts: Conflict[] = [];
      const entries = data || [];

      for (let i = 0; i < entries.length; i++) {
        for (let j = i + 1; j < entries.length; j++) {
          if (
            entries[i].class_id === entries[j].class_id &&
            entries[i].day_of_week === entries[j].day_of_week &&
            entries[i].start_time === entries[j].start_time
          ) {
            conflicts.push({
              conflict_type: 'class',
              entry1_id: entries[i].id,
              entry2_id: entries[j].id,
              details: `Class ${(entries[i].class as any).name} has overlapping sessions`,
            });
          }
        }
      }

      return conflicts;
    } catch (error) {
      console.error('Error detecting class conflicts:', error);
      return [];
    }
  }

  async recordConflict(conflict: Conflict): Promise<void> {
    try {
      const { error } = await this.supabase.from('conflicts').insert({
        conflict_type: conflict.conflict_type,
        entry1_id: conflict.entry1_id,
        entry2_id: conflict.entry2_id,
        status: 'pending',
      });

      if (error) throw error;
    } catch (error) {
      console.error('Error recording conflict:', error);
      throw error;
    }
  }

  async resolveConflict(conflictId: string, notes?: string): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('conflicts')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          notes,
        })
        .eq('id', conflictId);

      if (error) throw error;
    } catch (error) {
      console.error('Error resolving conflict:', error);
      throw error;
    }
  }
}
