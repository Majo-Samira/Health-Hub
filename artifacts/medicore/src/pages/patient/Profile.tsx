import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function PatientProfile() {
  const { user } = useAuth();
  
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">My Profile</h1>
        <Card>
          <CardHeader><CardTitle>Profile Info</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-sm text-muted-foreground block">First Name</span>{user?.firstName}</div>
              <div><span className="text-sm text-muted-foreground block">Last Name</span>{user?.lastName}</div>
              <div><span className="text-sm text-muted-foreground block">Email</span>{user?.email}</div>
              <div><span className="text-sm text-muted-foreground block">Role</span>{user?.role}</div>
            </div>
            <p className="text-sm text-muted-foreground mt-4 italic">To edit profile, please contact the receptionist.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
