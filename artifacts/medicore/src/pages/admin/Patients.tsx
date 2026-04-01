import { useState } from "react";
import { useListPatients, useCreatePatient, useUpdatePatient, useDeletePatient } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListPatientsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDate } from "@/lib/utils";

export default function AdminPatients() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useListPatients({ search: search.length > 2 ? search : undefined });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const deleteMutation = useDeletePatient({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPatientsQueryKey() });
        toast({ title: "Success", description: "Patient deleted." });
      },
      onError: (e) => toast({ title: "Error", description: e.message, variant: "destructive" })
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Patients Directory</h1>
            <p className="text-muted-foreground mt-1">Manage hospital patients</p>
          </div>
        </div>

        <Card className="border-border/50 shadow-sm">
          <CardContent className="p-0">
            <div className="p-4 border-b border-border/50 flex items-center gap-4 bg-muted/20">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search patients..." className="pl-9 bg-white" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Patient Name</th>
                    <th className="px-6 py-4 font-semibold">Contact Info</th>
                    <th className="px-6 py-4 font-semibold">Gender / Blood Group</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {isLoading ? (
                    <tr><td colSpan={5} className="text-center py-12"><div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto"></div></td></tr>
                  ) : data?.patients.length === 0 ? (
                    <tr><td colSpan={5} className="text-center py-12 text-muted-foreground">No patients found.</td></tr>
                  ) : (
                    data?.patients.map(p => (
                      <tr key={p.id} className="hover:bg-muted/20">
                        <td className="px-6 py-4 font-medium">{p.firstName} {p.lastName}</td>
                        <td className="px-6 py-4">
                          <div>{p.phone}</div>
                          <div className="text-xs text-muted-foreground">{p.email}</div>
                        </td>
                        <td className="px-6 py-4 capitalize">{p.gender} {p.bloodGroup ? `/ ${p.bloodGroup}` : ''}</td>
                        <td className="px-6 py-4"><StatusBadge status={p.status} type="user" /></td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Button variant="ghost" size="icon" onClick={() => {
                            if(confirm("Delete patient?")) deleteMutation.mutate({ id: p.id });
                          }}>
                            <Trash2 size={16} className="text-destructive" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
