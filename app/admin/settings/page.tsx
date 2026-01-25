'use client';

import { useEffect, useState } from 'react';
import { useSupabase } from '@/lib/supabase/hooks';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Settings as SettingsIcon, 
  Calendar, 
  Clock, 
  Save, 
  RefreshCw,
  GraduationCap,
  Building2,
  Bell
} from 'lucide-react';
import { toast } from 'sonner';

export default function SettingsPage() {
  const supabase = useSupabase();
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({
    // Academic Settings
    academicYear: '2024/2025',
    currentSemester: '1',
    semesterStartDate: '2024-09-16',
    semesterEndDate: '2025-01-31',
    
    // Schedule Settings
    weekStartDay: 'monday',
    firstTimeSlot: '07:00',
    lastTimeSlot: '22:00',
    slotDuration: '3',
    
    // Features
    enableDesiderata: true,
    desiderataDeadline: '2024-09-01',
    autoConflictDetection: true,
    allowRoomOverbooking: false,
    
    // Notifications
    emailNotifications: true,
    conflictAlerts: true,
    publicationAlerts: true,
    
    // Institution
    institutionName: 'University of Yaoundé I',
    facultyName: 'Faculty of Science',
    departmentDefault: 'Computer Science'
  });

  const handleSave = async () => {
    setLoading(true);
    try {
      // In production, this would save to a settings table
      // For now, we'll simulate a save
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    // Reset to defaults
    setSettings({
      academicYear: '2024/2025',
      currentSemester: '1',
      semesterStartDate: '2024-09-16',
      semesterEndDate: '2025-01-31',
      weekStartDay: 'monday',
      firstTimeSlot: '07:00',
      lastTimeSlot: '22:00',
      slotDuration: '3',
      enableDesiderata: true,
      desiderataDeadline: '2024-09-01',
      autoConflictDetection: true,
      allowRoomOverbooking: false,
      emailNotifications: true,
      conflictAlerts: true,
      publicationAlerts: true,
      institutionName: 'University of Yaoundé I',
      facultyName: 'Faculty of Science',
      departmentDefault: 'Computer Science'
    });
    toast.info('Settings reset to defaults');
  };

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-primary">Settings</h1>
          <p className="text-muted-foreground">Configure system settings and preferences</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleReset}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            <Save className="mr-2 h-4 w-4" />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Academic Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              <CardTitle>Academic Settings</CardTitle>
            </div>
            <CardDescription>Configure academic year and semester settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Academic Year</Label>
                <Select
                  value={settings.academicYear}
                  onValueChange={(value) => setSettings({ ...settings, academicYear: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2023/2024">2023/2024</SelectItem>
                    <SelectItem value="2024/2025">2024/2025</SelectItem>
                    <SelectItem value="2025/2026">2025/2026</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Current Semester</Label>
                <Select
                  value={settings.currentSemester}
                  onValueChange={(value) => setSettings({ ...settings, currentSemester: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Semester 1</SelectItem>
                    <SelectItem value="2">Semester 2</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Semester Start Date</Label>
                <Input
                  type="date"
                  value={settings.semesterStartDate}
                  onChange={(e) => setSettings({ ...settings, semesterStartDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Semester End Date</Label>
                <Input
                  type="date"
                  value={settings.semesterEndDate}
                  onChange={(e) => setSettings({ ...settings, semesterEndDate: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedule Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              <CardTitle>Schedule Settings</CardTitle>
            </div>
            <CardDescription>Configure timetable structure and time slots</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Week Start Day</Label>
                <Select
                  value={settings.weekStartDay}
                  onValueChange={(value) => setSettings({ ...settings, weekStartDay: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monday">Monday</SelectItem>
                    <SelectItem value="sunday">Sunday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>First Time Slot</Label>
                <Select
                  value={settings.firstTimeSlot}
                  onValueChange={(value) => setSettings({ ...settings, firstTimeSlot: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="06:00">06:00</SelectItem>
                    <SelectItem value="07:00">07:00</SelectItem>
                    <SelectItem value="08:00">08:00</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Last Time Slot</Label>
                <Select
                  value={settings.lastTimeSlot}
                  onValueChange={(value) => setSettings({ ...settings, lastTimeSlot: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20:00">20:00</SelectItem>
                    <SelectItem value="21:00">21:00</SelectItem>
                    <SelectItem value="22:00">22:00</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Slot Duration (hours)</Label>
              <Select
                value={settings.slotDuration}
                onValueChange={(value) => setSettings({ ...settings, slotDuration: value })}
              >
                <SelectTrigger className="w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 hour</SelectItem>
                  <SelectItem value="2">2 hours</SelectItem>
                  <SelectItem value="3">3 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Feature Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <SettingsIcon className="h-5 w-5 text-primary" />
              <CardTitle>Feature Settings</CardTitle>
            </div>
            <CardDescription>Enable or disable system features</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Label>Enable Desiderata System</Label>
                <p className="text-sm text-muted-foreground">
                  Allow teachers to submit time preferences
                </p>
              </div>
              <Switch
                checked={settings.enableDesiderata}
                onCheckedChange={(checked) => setSettings({ ...settings, enableDesiderata: checked })}
              />
            </div>
            
            {settings.enableDesiderata && (
              <div className="space-y-2 pl-4 border-l-2 border-primary">
                <Label>Desiderata Deadline</Label>
                <Input
                  type="date"
                  value={settings.desiderataDeadline}
                  onChange={(e) => setSettings({ ...settings, desiderataDeadline: e.target.value })}
                  className="w-[200px]"
                />
              </div>
            )}

            <Separator />

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto Conflict Detection</Label>
                <p className="text-sm text-muted-foreground">
                  Automatically detect scheduling conflicts
                </p>
              </div>
              <Switch
                checked={settings.autoConflictDetection}
                onCheckedChange={(checked) => setSettings({ ...settings, autoConflictDetection: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Allow Room Overbooking</Label>
                <p className="text-sm text-muted-foreground">
                  Allow scheduling more students than room capacity
                </p>
              </div>
              <Switch
                checked={settings.allowRoomOverbooking}
                onCheckedChange={(checked) => setSettings({ ...settings, allowRoomOverbooking: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              <CardTitle>Notification Settings</CardTitle>
            </div>
            <CardDescription>Configure system notifications</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Email Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Send email notifications for important updates
                </p>
              </div>
              <Switch
                checked={settings.emailNotifications}
                onCheckedChange={(checked) => setSettings({ ...settings, emailNotifications: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Conflict Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Notify when scheduling conflicts are detected
                </p>
              </div>
              <Switch
                checked={settings.conflictAlerts}
                onCheckedChange={(checked) => setSettings({ ...settings, conflictAlerts: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Publication Alerts</Label>
                <p className="text-sm text-muted-foreground">
                  Notify when timetables are published
                </p>
              </div>
              <Switch
                checked={settings.publicationAlerts}
                onCheckedChange={(checked) => setSettings({ ...settings, publicationAlerts: checked })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Institution Settings */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <CardTitle>Institution Settings</CardTitle>
            </div>
            <CardDescription>Configure institution details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Institution Name</Label>
              <Input
                value={settings.institutionName}
                onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Faculty Name</Label>
                <Input
                  value={settings.facultyName}
                  onChange={(e) => setSettings({ ...settings, facultyName: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Default Department</Label>
                <Input
                  value={settings.departmentDefault}
                  onChange={(e) => setSettings({ ...settings, departmentDefault: e.target.value })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Info */}
        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Version:</span>
                <span className="ml-2 font-medium">1.0.0</span>
              </div>
              <div>
                <span className="text-muted-foreground">Environment:</span>
                <Badge variant="outline" className="ml-2">Development</Badge>
              </div>
              <div>
                <span className="text-muted-foreground">Database:</span>
                <Badge variant="outline" className="ml-2 bg-green-50 text-green-700">Connected</Badge>
              </div>
              <div>
                <span className="text-muted-foreground">Last Updated:</span>
                <span className="ml-2 font-medium">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
