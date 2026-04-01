import { useListAppointments, useUpdateAppointment } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useQueryClient } from "@tanstack/react-query";
import { getListAppointmentsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function DoctorAppointments() {
  const { user } = useAuth();
  const [statusFilter, setStatusFilter] = useState<any>("all");
  const { data, isLoading } = useListAppointments({ doctorId: user?.doctorId || undefined, status: statusFilter === "all" ? undefined : statusFilter });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateMutation = useUpdateAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        toast({ title: "Updated", description: "Appointment status updated." });
      }
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">My Appointments</h1>
        <Card>
          <CardContent className="p-0">
            <div className="p-4 border-b bg-muted/20">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px] bg-white"><SelectValue placeholder="Filter Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-6 py-4">Date/Time</th>
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Reason</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {isLoading ? <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr> : 
                    data?.appointments.map(apt => (
                      <tr key={apt.id}>
                        <td className="px-6 py-4 whitespace-nowrap">{formatDate(apt.appointmentDate)}<br/><span className="text-xs text-muted-foreground">{apt.appointmentTime}</span></td>
                        <td className="px-6 py-4 font-medium">{apt.patientName}</td>
                        <td className="px-6 py-4">{apt.reason || '-'}</td>
                        <td className="px-6 py-4"><StatusBadge status={apt.status} /></td>
                        <td className="px-6 py-4 text-right">
                          <Select value={apt.status} onValueChange={(val: any) => updateMutation.mutate({ id: apt.id, data: { status: val } })}>
                            <SelectTrigger className="w-[120px] h-8 text-xs inline-flex"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="approved">Approve</SelectItem>
                              <SelectItem value="completed">Complete</SelectItem>
                              <SelectItem value="rejected">Reject</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
