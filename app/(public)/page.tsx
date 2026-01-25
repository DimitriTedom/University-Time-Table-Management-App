'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar, Clock, MapPin, Users, ArrowRight, BookOpen, GraduationCap } from 'lucide-react';
import { DEPARTMENTS, PROGRAMS, ACADEMIC_LEVELS, MOCK_TIMETABLE_ICT_L2, COLORS } from '@/lib/constants';

export default function HomePage() {
  const [selectedDepartment, setSelectedDepartment] = useState<string>('');
  const [selectedProgram, setSelectedProgram] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<string>('');

  const filteredPrograms = selectedDepartment
    ? PROGRAMS.filter(p => p.departmentId === selectedDepartment)
    : [];

  const canViewTimetable = selectedDepartment && selectedProgram && selectedLevel;

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-amber-50 border-b">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="max-w-4xl mx-auto text-center">
            <Badge className="mb-4 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
              <GraduationCap className="h-3 w-3 mr-1" />
              University of Yaoundé 1
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-primary mb-6 leading-tight">
              Your Academic Schedule,
              <br />
              <span className="text-accent">Simplified</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Access your timetable, track your courses, and stay organized throughout the semester.
              Built for students, teachers, and administrators.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/sign-up">
                  Get Started <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#explore">Explore Timetables</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-20 right-10 hidden lg:block">
          <div className="w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        </div>
        <div className="absolute bottom-20 left-10 hidden lg:block">
          <div className="w-96 h-96 bg-accent/5 rounded-full blur-3xl"></div>
        </div>
      </section>

      {/* Timetable Explorer Section */}
      <section id="explore" className="py-16 md:py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
                Explore Timetables
              </h2>
              <p className="text-muted-foreground text-lg">
                Select your department, program, and level to view your class schedule
              </p>
            </div>

            {/* Filter Card */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Find Your Timetable
                </CardTitle>
                <CardDescription>
                  Choose your academic details to access your schedule
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-3">
                  {/* Department Select */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Department
                    </label>
                    <Select value={selectedDepartment} onValueChange={(value) => {
                      setSelectedDepartment(value);
                      setSelectedProgram('');
                      setSelectedLevel('');
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPARTMENTS.map((dept) => (
                          <SelectItem key={dept.id} value={dept.id}>
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Program Select */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Program
                    </label>
                    <Select 
                      value={selectedProgram} 
                      onValueChange={(value) => {
                        setSelectedProgram(value);
                        setSelectedLevel('');
                      }}
                      disabled={!selectedDepartment}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select program" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredPrograms.map((program) => (
                          <SelectItem key={program.id} value={program.id}>
                            {program.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Level Select */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Level
                    </label>
                    <Select 
                      value={selectedLevel} 
                      onValueChange={setSelectedLevel}
                      disabled={!selectedProgram}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {ACADEMIC_LEVELS.map((level) => (
                          <SelectItem key={level} value={level}>
                            {level}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* View Timetable Button */}
                {canViewTimetable ? (
                  <Button className="w-full" size="lg" asChild>
                    <Link href={`/timetable/${selectedProgram}-${selectedLevel}`}>
                      View Timetable <Calendar className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button className="w-full" size="lg" disabled>
                    View Timetable
                  </Button>
                )}
              </CardContent>
            </Card>

            {/* Preview Section (if ICT-L2 is selected) */}
            {selectedDepartment === 'ict' && selectedProgram === 'ict-software' && selectedLevel === 'L2' && (
              <div className="mt-8">
                <Card className="shadow-lg bg-gradient-to-br from-blue-50 to-amber-50/30">
                  <CardHeader>
                    <CardTitle className="text-primary">ICT L2 - This Week</CardTitle>
                    <CardDescription>Quick preview of your schedule</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3">
                      {MOCK_TIMETABLE_ICT_L2.slice(0, 3).map((session, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 p-3 bg-white rounded-lg border shadow-sm hover:shadow-md transition-shadow"
                        >
                          <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <BookOpen className="h-6 w-6 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-semibold text-foreground">{session.courseName}</h4>
                                <p className="text-sm text-muted-foreground">{session.courseCode}</p>
                              </div>
                              <Badge 
                                variant="secondary"
                                style={{ backgroundColor: COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes] + '20' }}
                              >
                                {session.type}
                              </Badge>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {session.day} - {session.timeSlot}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {session.classroom}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                {session.teacher}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <Button className="w-full mt-4" variant="outline" asChild>
                      <Link href="/timetable/ict-software-L2">
                        View Full Timetable <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-blue-50/50 via-white to-amber-50/50 border-t">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
                Everything You Need
              </h2>
              <p className="text-muted-foreground text-lg">
                Powerful features to manage your academic schedule efficiently
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Calendar className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Real-time Updates</CardTitle>
                  <CardDescription>
                    Get instant notifications about schedule changes and updates
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                    <Clock className="h-6 w-6 text-accent" />
                  </div>
                  <CardTitle>Smart Filtering</CardTitle>
                  <CardDescription>
                    Easily filter by department, program, and level to find your classes
                  </CardDescription>
                </CardHeader>
              </Card>

              <Card className="shadow-sm hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 rounded-lg bg-green-500/10 flex items-center justify-center mb-4">
                    <Users className="h-6 w-6 text-green-600" />
                  </div>
                  <CardTitle>Role-based Access</CardTitle>
                  <CardDescription>
                    Customized views for students, teachers, and administrators
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
