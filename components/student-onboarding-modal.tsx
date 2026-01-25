'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@supabase/supabase-js';

interface StudentOnboardingModalProps {
  open: boolean;
  onComplete: () => void;
}

export function StudentOnboardingModal({ open, onComplete }: StudentOnboardingModalProps) {
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState<any[]>([]);
  const [programs, setPrograms] = useState<any[]>([]);
  const [programLevels, setProgramLevels] = useState<any[]>([]);
  
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedProgram, setSelectedProgram] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedDepartment) {
      fetchPrograms(selectedDepartment);
    }
  }, [selectedDepartment]);

  useEffect(() => {
    if (selectedProgram) {
      fetchProgramLevels(selectedProgram);
    }
  }, [selectedProgram]);

  const fetchDepartments = async () => {
    const { data } = await supabase
      .from('departments')
      .select('*')
      .order('name');
    setDepartments(data || []);
  };

  const fetchPrograms = async (departmentId: string) => {
    const { data } = await supabase
      .from('programs')
      .select('*')
      .eq('department_id', departmentId)
      .order('name');
    setPrograms(data || []);
    setSelectedProgram('');
    setProgramLevels([]);
  };

  const fetchProgramLevels = async (programId: string) => {
    const { data } = await supabase
      .from('program_levels')
      .select('*')
      .eq('program_id', programId)
      .order('level_number');
    setProgramLevels(data || []);
    setSelectedLevel('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLevel || !user) return;

    setLoading(true);
    try {
      // Generate student number (format: UY1-YEAR-SEQUENCE)
      const year = new Date().getFullYear();
      const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
      const studentNumber = `UY1-${year}-${randomNum}`;

      const { error } = await supabase
        .from('students')
        .insert({
          user_id: user.id,
          student_number: studentNumber,
          program_level_id: selectedLevel,
        });

      if (error) throw error;

      onComplete();
    } catch (error) {
      console.error('Error creating student profile:', error);
      alert('Failed to create profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-[500px]" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            Please select your program to get started
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="program">Program</Label>
            <Select 
              value={selectedProgram} 
              onValueChange={setSelectedProgram}
              disabled={!selectedDepartment}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select program" />
              </SelectTrigger>
              <SelectContent>
                {programs.map((prog) => (
                  <SelectItem key={prog.id} value={prog.id}>
                    {prog.name} ({prog.code})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="level">Level</Label>
            <Select 
              value={selectedLevel} 
              onValueChange={setSelectedLevel}
              disabled={!selectedProgram}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {programLevels.map((level) => (
                  <SelectItem key={level.id} value={level.id}>
                    {level.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={!selectedLevel || loading}
          >
            {loading ? 'Creating Profile...' : 'Complete Setup'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
