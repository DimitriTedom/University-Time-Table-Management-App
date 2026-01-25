'use client';

import { useEffect, useState } from 'react';
import { useUser, useSupabase } from '@/lib/supabase/hooks';
import { syncUserToSupabase } from '@/app/actions/sync-user';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Mail, Phone, GraduationCap, Calendar, Save } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';

export default function StudentProfile() {
  const { user, loading: userLoading } = useUser();
  const supabase = useSupabase();
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [studentData, setStudentData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
  });

  useEffect(() => {
    if (!userLoading && !user) {
      router.push('/sign-in');
    }
  }, [user, userLoading, router]);

  useEffect(() => {
    if (user) {
      syncUserToSupabase().then(() => {
        fetchProfileData();
      });
    }
  }, [user]);

  const fetchProfileData = async () => {
    try {
      // Fetch user data
      const { data: userInfo } = await supabase
        .from('users')
        .select('*')
        .eq('id', user?.id)
        .single();

      setUserData(userInfo);
      setFormData({
        full_name: userInfo?.full_name || '',
        phone: userInfo?.phone || '',
      });

      // Fetch student data
      const { data: student } = await supabase
        .from('students')
        .select(`
          *,
          program:programs(name, code),
          program_level:program_levels(level_name, level_code)
        `)
        .eq('user_id', user?.id)
        .single();

      setStudentData(student);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: formData.full_name,
          phone: formData.phone,
        })
        .eq('id', user?.id);

      if (error) throw error;

      toast.success('Profile updated successfully');
      fetchProfileData();
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getUserInitials = () => {
    if (!userData?.full_name) return user?.email?.charAt(0).toUpperCase() || 'U';
    return userData.full_name
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (userLoading || loading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-12 w-64 mb-8" />
        <div className="grid gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">My Profile</h1>
        <p className="text-muted-foreground">
          Manage your personal information and academic details
        </p>
      </div>

      {/* Profile Card */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <CardTitle className="text-2xl mb-1">
                {userData?.full_name || 'Complete Your Profile'}
              </CardTitle>
              <CardDescription className="text-base">
                {user?.email}
              </CardDescription>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="default">{userData?.role || 'student'}</Badge>
                {studentData && (
                  <Badge variant="outline">{studentData.student_id}</Badge>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Personal Information */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Personal Information
          </CardTitle>
          <CardDescription>
            Update your personal details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full Name</Label>
              <Input
                id="full_name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={user?.email || ''}
                disabled
                className="bg-muted"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+237 6XX XXX XXX"
            />
          </div>
          <div className="flex justify-end">
            <Button onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" />
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Academic Information */}
      {studentData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5" />
              Academic Information
            </CardTitle>
            <CardDescription>
              Your current academic details
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-muted-foreground text-sm">Student ID</Label>
                <p className="text-base font-medium mt-1">{studentData.student_id}</p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Status</Label>
                <div className="mt-1">
                  <Badge variant={studentData.status === 'active' ? 'default' : 'secondary'}>
                    {studentData.status}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <Label className="text-muted-foreground text-sm">Program</Label>
                <p className="text-base font-medium mt-1">
                  {studentData.program?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {studentData.program?.code}
                </p>
              </div>
              <div>
                <Label className="text-muted-foreground text-sm">Level</Label>
                <p className="text-base font-medium mt-1">
                  {studentData.program_level?.level_name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {studentData.program_level?.level_code}
                </p>
              </div>
            </div>
            <div>
              <Label className="text-muted-foreground text-sm">Enrollment Year</Label>
              <p className="text-base font-medium mt-1">
                {studentData.enrollment_year}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
