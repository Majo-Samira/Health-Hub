import { useListUsers, useDeleteUser } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListUsersQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminReceptionists() {
  const { data, isLoading } = useListUsers({ role: "receptionist" });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const deleteMutation = useDeleteUser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListUsersQueryKey({ role: "receptionist" }) });
        toast({ title: "Success", description: "Receptionist deleted" });
      }
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-display font-bold">Receptionists</h1>
          <Button>Add Receptionist (API)</Button>
        </div>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={4} className="p-8 text-center">Loading...</td></tr> : 
                  data?.users.map(u => (
                    <tr key={u.id}>
                      <td className="px-6 py-4 font-medium">{u.firstName} {u.lastName}</td>
                      <td className="px-6 py-4">{u.email}</td>
                      <td className="px-6 py-4"><StatusBadge status={u.status} type="user" /></td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if(confirm("Delete?")) deleteMutation.mutate({ id: u.id }) }}>
                          <Trash2 size={16} />
                        </Button>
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
