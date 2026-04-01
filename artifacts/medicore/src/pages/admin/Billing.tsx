import { useState } from "react";
import { useListBills, useUpdateBill } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListBillsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function AdminBilling() {
  const [statusFilter, setStatusFilter] = useState<any>("all");
  const { data, isLoading } = useListBills({ status: statusFilter === "all" ? undefined : statusFilter });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const updateMutation = useUpdateBill({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
        toast({ title: "Success", description: "Payment recorded." });
      }
    }
  });

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-display font-bold">Billing & Payments</h1>
        <Card>
          <CardContent className="p-0">
            <div className="p-4 border-b flex gap-4 bg-muted/20">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px] bg-white"><SelectValue placeholder="Filter by status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="unpaid">Unpaid</SelectItem>
                  <SelectItem value="partially_paid">Partially Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-6 py-4">Receipt # / Date</th>
                    <th className="px-6 py-4">Patient / Doctor</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4">Paid / Balance</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {isLoading ? <tr><td colSpan={6} className="p-4 text-center">Loading...</td></tr> : 
                   data?.bills.map(b => (
                     <tr key={b.id}>
                       <td className="px-6 py-4 font-mono">{b.receiptNumber}<br/><span className="text-muted-foreground text-xs">{formatDate(b.createdAt)}</span></td>
                       <td className="px-6 py-4">{b.patientName}<br/><span className="text-muted-foreground text-xs">Dr. {b.doctorName}</span></td>
                       <td className="px-6 py-4 font-medium">{formatCurrency(b.totalAmount)}</td>
                       <td className="px-6 py-4 text-xs">Paid: {formatCurrency(b.amountPaid)}<br/>Bal: {formatCurrency(b.balance)}</td>
                       <td className="px-6 py-4"><StatusBadge status={b.paymentStatus} type="payment" /></td>
                       <td className="px-6 py-4">
                         {b.balance > 0 && (
                           <Button size="sm" onClick={() => {
                             const amt = prompt(`Enter amount to pay for ${b.receiptNumber} (Balance: ${b.balance})`);
                             if (amt && !isNaN(Number(amt))) {
                               updateMutation.mutate({ id: b.id, data: { amountPaid: b.amountPaid + Number(amt) } });
                             }
                           }}>Pay</Button>
                         )}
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
