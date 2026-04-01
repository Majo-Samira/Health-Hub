import { useListBills, useUpdateBill } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { getListBillsQueryKey } from "@workspace/api-client-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatusBadge } from "@/components/ui/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatDate, formatCurrency } from "@/lib/utils";
import { Printer } from "lucide-react";

export default function ReceptionistBilling() {
  const { data, isLoading } = useListBills();
  const queryClient = useQueryClient();
  const updateMutation = useUpdateBill({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() }) }
  });

  const printReceipt = (b: any) => {
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <html><head><title>Receipt ${b.receiptNumber}</title><style>body{font-family:sans-serif;padding:20px;}</style></head>
      <body>
        <h2>MediCore Hospital - Receipt</h2>
        <p><strong>Receipt #:</strong> ${b.receiptNumber}</p>
        <p><strong>Date:</strong> ${formatDate(b.createdAt)}</p>
        <p><strong>Patient:</strong> ${b.patientName}</p>
        <p><strong>Doctor:</strong> Dr. ${b.doctorName}</p>
        <hr/>
        <p>Total Amount: ${formatCurrency(b.totalAmount)}</p>
        <p>Amount Paid: ${formatCurrency(b.amountPaid)}</p>
        <p>Balance: ${formatCurrency(b.balance)}</p>
        <p>Status: ${b.paymentStatus}</p>
        <hr/>
        <button onclick="window.print()">Print</button>
      </body></html>
    `);
    win.document.close();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-display font-bold">Billing</h1>
          <Button>Create Bill (API)</Button>
        </div>
        <Card>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                <tr><th className="px-6 py-4">Receipt</th><th className="px-6 py-4">Patient</th><th className="px-6 py-4">Total</th><th className="px-6 py-4">Balance</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th></tr>
              </thead>
              <tbody className="divide-y">
                {isLoading ? <tr><td colSpan={6} className="p-4 text-center">Loading...</td></tr> : 
                 data?.bills.map(b => (
                   <tr key={b.id}>
                     <td className="px-6 py-4 font-mono">{b.receiptNumber}</td>
                     <td className="px-6 py-4">{b.patientName}</td>
                     <td className="px-6 py-4">{formatCurrency(b.totalAmount)}</td>
                     <td className="px-6 py-4">{formatCurrency(b.balance)}</td>
                     <td className="px-6 py-4"><StatusBadge status={b.paymentStatus} type="payment" /></td>
                     <td className="px-6 py-4 text-right space-x-2">
                       {b.balance > 0 && <Button size="sm" onClick={() => {
                         const amt = prompt(`Enter payment amount (Balance: ${b.balance})`);
                         if(amt && !isNaN(Number(amt))) updateMutation.mutate({ id: b.id, data: { amountPaid: b.amountPaid + Number(amt) }});
                       }}>Pay</Button>}
                       <Button variant="outline" size="icon" onClick={() => printReceipt(b)}><Printer size={16}/></Button>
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
