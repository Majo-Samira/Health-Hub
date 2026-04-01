import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DoctorProfile() {
  const { user } = useAuth();
  
  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-3xl font-display font-bold">Doctor Profile</h1>
        <Card>
          <CardHeader><CardTitle>Profile Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><span className="text-sm text-muted-foreground block">Name</span>Dr. {user?.firstName} {user?.lastName}</div>
              <div><span className="text-sm text-muted-foreground block">Email</span>{user?.email}</div>
            </div>
            <p className="text-sm text-muted-foreground italic">Contact admin to update specializations and fees.</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
