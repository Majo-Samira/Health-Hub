import { useGetDoctorDashboard, useUpdateAppointment } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetDoctorDashboardQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatCard } from "@/components/ui/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { StatusBadge } from "@/components/ui/status-badge";
import { Calendar, CheckCircle, Clock, FileText } from "lucide-react";

export default function DoctorDashboard() {
  const { data, isLoading } = useGetDoctorDashboard();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateApt = useUpdateAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetDoctorDashboardQueryKey() });
        toast({ title: "Updated" });
      }
    }
  });

  if (isLoading) return <DashboardLayout><div className="p-8 text-center">Loading...</div></DashboardLayout>;
  if (!data) return <DashboardLayout><div className="p-8 text-center text-red-500">Failed to load</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Doctor Dashboard</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Today's Appointments" value={data.todayAppointments} icon={<Calendar size={24}/>} iconBgColor="bg-blue-100 text-blue-600" />
          <StatCard title="Pending Approvals" value={data.pendingAppointments} icon={<Clock size={24}/>} iconBgColor="bg-yellow-100 text-yellow-600" />
          <StatCard title="Completed Today" value={data.completedConsultations} icon={<CheckCircle size={24}/>} iconBgColor="bg-green-100 text-green-600" />
          <StatCard title="Total Prescriptions" value={data.totalPrescriptions} icon={<FileText size={24}/>} iconBgColor="bg-purple-100 text-purple-600" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle>Upcoming Appointments</CardTitle></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                  <tr><th className="p-4 text-left">Patient</th><th className="p-4 text-left">Time</th><th className="p-4 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y">
                  {data.upcomingAppointments.slice(0, 5).map(apt => (
                    <tr key={apt.id}>
                      <td className="p-4">{apt.patientName}</td>
                      <td className="p-4">{apt.appointmentTime} ({formatDate(apt.appointmentDate)})</td>
                      <td className="p-4 text-right">
                        {apt.status === 'pending' ? (
                          <div className="flex gap-2 justify-end">
                            <Button size="sm" onClick={() => updateApt.mutate({ id: apt.id, data: { status: 'approved' }})}>Approve</Button>
                            <Button size="sm" variant="outline" className="text-destructive" onClick={() => updateApt.mutate({ id: apt.id, data: { status: 'rejected' }})}>Reject</Button>
                          </div>
                        ) : <StatusBadge status={apt.status} />}
                      </td>
                    </tr>
                  ))}
                  {data.upcomingAppointments.length === 0 && <tr><td colSpan={3} className="p-4 text-center">No upcoming appointments</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Recent Prescriptions</CardTitle></CardHeader>
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-muted-foreground text-xs uppercase">
                  <tr><th className="p-4 text-left">Patient</th><th className="p-4 text-left">Date</th><th className="p-4 text-left">Diagnosis</th></tr>
                </thead>
                <tbody className="divide-y">
                  {data.recentPrescriptions.slice(0, 5).map(p => (
                    <tr key={p.id}>
                      <td className="p-4">{p.patientName}</td>
                      <td className="p-4">{formatDate(p.prescriptionDate)}</td>
                      <td className="p-4 truncate max-w-[150px]">{p.diagnosis}</td>
                    </tr>
                  ))}
                  {data.recentPrescriptions.length === 0 && <tr><td colSpan={3} className="p-4 text-center">No recent prescriptions</td></tr>}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
