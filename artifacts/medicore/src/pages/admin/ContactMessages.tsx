import { useListContactMessages, useDeleteContactMessage } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListContactMessagesQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminContactMessages() {
  const { data, isLoading } = useListContactMessages();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteMutation = useDeleteContactMessage({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListContactMessagesQueryKey() });
        toast({ title: "Success", description: "Message deleted" });
      }
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Contact Messages</h1>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Sender</th>
                  <th className="px-6 py-4">Subject</th>
                  <th className="px-6 py-4">Message</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr> : 
                  data?.messages.map(m => (
                    <tr key={m.id}>
                      <td className="px-6 py-4 whitespace-nowrap">{formatDate(m.createdAt)}</td>
                      <td className="px-6 py-4">{m.name}<br/><span className="text-xs text-muted-foreground">{m.email}</span></td>
                      <td className="px-6 py-4 font-medium">{m.subject}</td>
                      <td className="px-6 py-4 max-w-xs truncate" title={m.message}>{m.message}</td>
                      <td className="px-6 py-4 text-right">
                        <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if(confirm("Delete?")) deleteMutation.mutate({ id: m.id }) }}>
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
