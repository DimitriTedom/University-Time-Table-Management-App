'use client';

import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, MapPin, Users, BookOpen, Download, Share2 } from 'lucide-react';
import { MOCK_TIMETABLE_ICT_L2, DAYS_OF_WEEK, TIME_SLOTS, COLORS } from '@/lib/constants';
import { toast } from 'sonner';

interface TimetablePageProps {
  params: {
    classId: string;
  };
}

export default function TimetablePage({ params }: TimetablePageProps) {
  const { classId } = params;

  // For now, only support ICT-L2 with mock data
  if (classId !== 'ict-software-L2') {
    notFound();
  }

  const timetable = MOCK_TIMETABLE_ICT_L2;

  // Group sessions by day and time
  const getTimetableGrid = () => {
    const grid: Record<string, Record<string, typeof timetable[number] | null>> = {};
    
    DAYS_OF_WEEK.forEach(day => {
      grid[day] = {};
      TIME_SLOTS.forEach(slot => {
        grid[day][slot] = null;
      });
    });

    timetable.forEach(session => {
      grid[session.day as string][session.timeSlot as string] = session as any;
    });

    return grid;
  };

  const grid = getTimetableGrid();

  const handleDownload = () => {
    toast.success('Downloading timetable as PDF...');
    // TODO: Implement PDF download
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ICT L2 Timetable',
          text: 'Check out my class timetable',
          url: window.location.href,
        });
        toast.success('Shared successfully!');
      } catch (error) {
        toast.error('Failed to share');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/50 via-white to-amber-50/50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
                ICT L2 - Timetable
              </h1>
              <p className="text-muted-foreground">
                Software Engineering • Level 2 • 2025-2026
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              <Calendar className="h-3 w-3 mr-1" />
              {timetable.length} sessions/week
            </Badge>
            <Badge variant="secondary" className="bg-accent/10 text-accent">
              <BookOpen className="h-3 w-3 mr-1" />
              {new Set(timetable.map(s => s.courseCode)).size} courses
            </Badge>
          </div>
        </div>

        {/* Desktop Grid View */}
        <div className="hidden lg:block">
          <Card className="shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="border p-3 text-left font-semibold text-sm min-w-[100px]">
                      Time
                    </th>
                    {DAYS_OF_WEEK.map((day, idx) => (
                      <th key={idx} className="border p-3 text-left font-semibold text-sm min-w-[180px] capitalize">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {TIME_SLOTS.map((slot, slotIdx) => (
                    <tr key={slotIdx}>
                      <td className="border p-3 bg-muted/30 font-medium text-sm whitespace-nowrap">
                        {slot}
                      </td>
                      {DAYS_OF_WEEK.map((day, dayIdx) => {
                        const session = grid[day]?.[slot];
                        return (
                          <td key={`${dayIdx}-${slotIdx}`} className="border p-2 align-top">{session ? (
                              <div
                                className="p-3 rounded-lg h-full min-h-[100px] flex flex-col justify-between hover:shadow-md transition-shadow cursor-pointer"
                                style={{
                                  backgroundColor: COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes] + '15',
                                  borderLeft: `4px solid ${COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes]}`
                                }}
                              >
                                <div>
                                  <div className="font-semibold text-sm mb-1 text-foreground">
                                    {session.courseName}
                                  </div>
                                  <div className="text-xs text-muted-foreground mb-2">
                                    {session.courseCode}
                                  </div>
                                  <Badge 
                                    variant="secondary" 
                                    className="text-xs mb-2"
                                    style={{ 
                                      backgroundColor: COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes] + '30',
                                    }}
                                  >
                                    {session.type}
                                  </Badge>
                                </div>
                                <div className="space-y-1 text-xs text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-3 w-3" />
                                    <span>{session.classroom}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Users className="h-3 w-3" />
                                    <span className="truncate">{session.teacher}</span>
                                  </div>
                                </div>
                              </div>
                            ) : null}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Mobile List View */}
        <div className="lg:hidden space-y-4">
          {DAYS_OF_WEEK.map(day => {
            const daySessions = timetable.filter(s => s.day === day);
            if (daySessions.length === 0) return null;

            return (
              <Card key={day} className="shadow-md">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    {day}
                  </CardTitle>
                  <CardDescription>{daySessions.length} sessions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {daySessions.map((session, index) => (
                    <div key={index}>
                      <div
                        className="p-4 rounded-lg"
                        style={{
                          backgroundColor: COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes] + '10',
                          borderLeft: `4px solid ${COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes]}`
                        }}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-foreground">{session.courseName}</h4>
                            <p className="text-sm text-muted-foreground">{session.courseCode}</p>
                          </div>
                          <Badge 
                            variant="secondary"
                            style={{ 
                              backgroundColor: COLORS.classroomTypes[session.type as keyof typeof COLORS.classroomTypes] + '30',
                            }}
                          >
                            {session.type}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            <span>{session.timeSlot}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            <span>{session.classroom}</span>
                          </div>
                          <div className="col-span-2 flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            <span>{session.teacher}</span>
                          </div>
                        </div>
                      </div>
                      {index < daySessions.length - 1 && <Separator className="my-3" />}
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Legend */}
        <Card className="mt-8 shadow-md">
          <CardHeader>
            <CardTitle className="text-lg">Class Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {Object.entries(COLORS.classroomTypes).map(([type, color]) => (
                <div key={type} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: color }}
                  ></div>
                  <span className="text-sm capitalize">{type}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
