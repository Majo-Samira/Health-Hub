import { useListAppointments, useUpdateAppointment } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";
import { getListAppointmentsQueryKey } from "@workspace/api-client-react";

export default function PatientAppointments() {
  const { user } = useAuth();
  const { data, isLoading } = useListAppointments({ patientId: user?.patientId || undefined });
  const queryClient = useQueryClient();
  const updateMutation = useUpdateAppointment({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() }) }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">My Appointments</h1>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr><th className="px-6 py-4">Date/Time</th><th className="px-6 py-4">Doctor</th><th className="px-6 py-4">Reason</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr> : 
                  data?.appointments.map(apt => (
                    <tr key={apt.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{formatDate(apt.appointmentDate)}<br/><span className="text-xs text-muted-foreground">{apt.appointmentTime}</span></td>
                      <td className="px-6 py-4">Dr. {apt.doctorName}<br/><span className="text-xs text-muted-foreground">{apt.specialization}</span></td>
                      <td className="px-6 py-4">{apt.reason || '-'}</td>
                      <td className="px-6 py-4"><StatusBadge status={apt.status} /></td>
                      <td className="px-6 py-4 text-right">
                        {apt.status === 'pending' && (
                          <Button variant="outline" size="sm" className="text-destructive" onClick={() => { if(confirm("Cancel appointment?")) updateMutation.mutate({ id: apt.id, data: { status: 'cancelled' }})}}>Cancel</Button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
