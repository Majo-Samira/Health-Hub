import { useState } from "react";
import { useListAppointments, useUpdateAppointment, useDeleteAppointment } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { getListAppointmentsQueryKey } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminAppointments() {
  const [statusFilter, setStatusFilter] = useState<any>("all");
  const { data, isLoading } = useListAppointments({ status: statusFilter === "all" ? undefined : statusFilter });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateMutation = useUpdateAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        toast({ title: "Success", description: "Appointment updated." });
      }
    }
  });

  const deleteMutation = useDeleteAppointment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
        toast({ title: "Success", description: "Appointment deleted." });
      }
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage all hospital appointments</p>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="p-4 border-b flex gap-4 bg-muted/20">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[200px] bg-white"><SelectValue placeholder="Filter by status" /></SelectTrigger>
                  <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-6 py-4">Date/Time</th>
                    <th className="px-6 py-4">Patient</th>
                    <th className="px-6 py-4">Doctor</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {isLoading ? <tr><td colSpan={5} className="p-4 text-center">Loading...</td></tr> : 
                   data?.appointments.map(apt => (
                     <tr key={apt.id}>
                       <td className="px-6 py-4 whitespace-nowrap">{formatDate(apt.appointmentDate)}<br/><span className="text-muted-foreground text-xs">{apt.appointmentTime}</span></td>
                       <td className="px-6 py-4">{apt.patientName}</td>
                       <td className="px-6 py-4">{apt.doctorName}<br/><span className="text-muted-foreground text-xs">{apt.specialization}</span></td>
                       <td className="px-6 py-4"><StatusBadge status={apt.status} /></td>
                       <td className="px-6 py-4 text-right space-x-2">
                         <Select value={apt.status} onValueChange={(val: any) => updateMutation.mutate({ id: apt.id, data: { status: val } })}>
                           <SelectTrigger className="w-[120px] inline-flex h-8 text-xs"><SelectValue /></SelectTrigger>
                           <SelectContent>
                             <SelectItem value="pending">Pending</SelectItem>
                             <SelectItem value="approved">Approve</SelectItem>
                             <SelectItem value="completed">Complete</SelectItem>
                             <SelectItem value="cancelled">Cancel</SelectItem>
                           </SelectContent>
                         </Select>
                         <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => { if(confirm("Delete?")) deleteMutation.mutate({ id: apt.id }) }}>Delete</Button>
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
