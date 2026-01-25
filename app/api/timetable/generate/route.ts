import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Simple timetable generation algorithm
export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const body = await request.json();
    const { class_id, semester_id } = body;

    if (!class_id || !semester_id) {
      return NextResponse.json(
        { error: 'class_id and semester_id are required' },
        { status: 400 }
      );
    }

    // Get class details
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .select('*, level:levels(*), program:programs(*)')
      .eq('id', class_id)
      .single();

    if (classError) throw classError;

    // Get courses for this class's level
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('*, teacher_assignments(teacher:teachers(*))')
      .eq('program_level_id', classData.level.id);

    if (coursesError) throw coursesError;

    // Get available rooms
    const { data: rooms, error: roomsError } = await supabase
      .from('rooms')
      .select('*')
      .eq('is_available', true);

    if (roomsError) throw roomsError;

    // Get available time slots
    const timeSlots = [
      { day: 'monday', start: '07:00', end: '10:00' },
      { day: 'monday', start: '10:00', end: '13:00' },
      { day: 'monday', start: '13:00', end: '16:00' },
      { day: 'tuesday', start: '07:00', end: '10:00' },
      { day: 'tuesday', start: '10:00', end: '13:00' },
      { day: 'tuesday', start: '13:00', end: '16:00' },
      { day: 'wednesday', start: '07:00', end: '10:00' },
      { day: 'wednesday', start: '10:00', end: '13:00' },
      { day: 'thursday', start: '07:00', end: '10:00' },
      { day: 'thursday', start: '10:00', end: '13:00' },
      { day: 'friday', start: '07:00', end: '10:00' },
      { day: 'friday', start: '10:00', end: '13:00' },
      { day: 'saturday', start: '07:00', end: '10:00' },
    ];

    const generatedEntries = [];
    let slotIndex = 0;

    // Simple algorithm: Assign each course to a time slot
    for (const course of courses) {
      if (slotIndex >= timeSlots.length) {
        slotIndex = 0; // Wrap around if we run out of slots
      }

      const slot = timeSlots[slotIndex];
      const room = rooms[slotIndex % rooms.length]; // Round-robin room assignment
      const teacher = course.teacher_assignments?.[0]?.teacher;

      const entry = {
        course_id: course.id,
        class_id: class_id,
        room_id: room.id,
        teacher_id: teacher?.id,
        day_of_week: slot.day,
        start_time: slot.start,
        end_time: slot.end,
        semester_id: semester_id,
        course_type: 'CM', // Default to lecture
      };

      generatedEntries.push(entry);
      slotIndex++;
    }

    // Insert generated entries
    const { data: inserted, error: insertError } = await supabase
      .from('timetable_entries')
      .insert(generatedEntries)
      .select();

    if (insertError) throw insertError;

    // Check for conflicts
    const { data: conflicts } = await supabase.rpc('detect_timetable_conflicts');

    return NextResponse.json({
      success: true,
      entries: inserted,
      conflicts: conflicts || [],
      message: `Generated ${inserted?.length || 0} timetable entries`,
    });
  } catch (error) {
    console.error('Error generating timetable:', error);
    return NextResponse.json(
      { error: 'Failed to generate timetable' },
      { status: 500 }
    );
  }
}
